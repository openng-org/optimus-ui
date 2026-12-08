import * as ts from 'typescript';

import { isComponentMetadataLiteral } from './component-decorator';
import { editTag, findOpeningTags, type OpeningTag, removeAttributeEdit } from './template-tags';

interface Edit {
    start: number;
    end: number;
    replacement: string;
}

export interface SelectorInputRemoval {
    /** The element selector these input names should be removed from, e.g. 'p-toast'. */
    selector: string;
    /** Dead input names to remove from that selector's opening tags. */
    names: readonly string[];
    /**
     * Whether programmatic reads/writes of these names elsewhere are reported for manual review.
     * Defaults to true; set to false for names that are too common on unrelated APIs (other
     * components' inputs, DOM properties) for a selector-agnostic search to be useful.
     */
    reportLeftovers?: boolean;
}

export interface InputRemovalResult {
    text: string;
    changed: boolean;
    removed: string[];
}

/**
 * Removes the attributes and property bindings for the given input names from a single opening tag: a plain
 * attribute (`name="..."`, `name='...'`, `name=unquoted` or bare `name`) or a property binding in its bracket form
 * (`[name]="..."`) or canonical form (`bind-name="..."`). Attributes come from Angular's template parser (see
 * `findOpeningTags`), so a name that only appears inside another attribute's value or in a comment between the
 * attributes is never removed.
 */
function removeAttributesFromTag(html: string, tag: OpeningTag, names: readonly string[]): { text: string; removed: string[] } {
    const removed: string[] = [];
    const edits: Edit[] = [];
    for (const name of names) {
        const forms = new Set([name, `[${name}]`, `bind-${name}`]);
        for (const attribute of tag.attributes) {
            if (forms.has(attribute.name)) {
                edits.push(removeAttributeEdit(html, tag, attribute));
                removed.push(name);
            }
        }
    }
    return { text: edits.length === 0 ? html.slice(tag.start, tag.end) : editTag(html, tag, edits), removed };
}

/**
 * Removes dead input attribute/property bindings, scoped per-selector, from an HTML fragment (a
 * standalone template file or the body of an inline component template).
 */
export function removeDeadInputsInHtml(html: string, groups: readonly SelectorInputRemoval[]): InputRemovalResult {
    const edits: Edit[] = [];
    const removed: string[] = [];

    // a Set, so a name listed by two groups for the same selector is removed once, not edited twice
    const namesBySelector = new Map<string, Set<string>>();
    for (const group of groups) {
        const names = namesBySelector.get(group.selector) ?? new Set<string>();
        group.names.forEach((name) => names.add(name));
        namesBySelector.set(group.selector, names);
    }
    for (const tag of findOpeningTags(html)) {
        const names = namesBySelector.get(tag.name);
        if (!names) {
            continue;
        }
        const result = removeAttributesFromTag(html, tag, [...names]);
        if (result.removed.length > 0) {
            edits.push({ start: tag.start, end: tag.end, replacement: result.text });
            removed.push(...result.removed);
        }
    }

    if (edits.length === 0) {
        return { text: html, changed: false, removed };
    }
    edits.sort((a, b) => b.start - a.start);
    let text = html;
    for (const edit of edits) {
        text = text.slice(0, edit.start) + edit.replacement + text.slice(edit.end);
    }
    return { text, changed: true, removed };
}

/**
 * Re-encodes `value` as the body of a string-literal-like node matching `node`'s original quote
 * style: a `NoSubstitutionTemplateLiteral` (backtick) is escaped for backticks, `\` and `${`; a
 * regular string literal is escaped for its own quote character (`'` or `"`, whichever `node` used)
 * plus `\` and line breaks. Pairs with `node.text`, which TypeScript already decodes for us — so a
 * round trip through `.text` and this function preserves the literal's real content exactly, unlike
 * slicing the raw source text (which still carries escapes like `\"`).
 */
function encodeLiteralBody(node: ts.StringLiteralLike, value: string): string {
    if (ts.isNoSubstitutionTemplateLiteral(node)) {
        const escaped = value.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
        return `\`${escaped}\``;
    }
    const quote = node.getText()[0];
    const escaped = value.replace(/\\/g, '\\\\').replace(new RegExp(quote, 'g'), `\\${quote}`).replace(/\r/g, '\\r').replace(/\n/g, '\\n');
    return `${quote}${escaped}${quote}`;
}

/**
 * Same removal, applied only inside the `template: \`...\`` string literal of an `@Component`
 * decorator in a TypeScript source file, so unrelated string literals elsewhere in the file are
 * never touched.
 *
 * Uses `initializer.text` — TypeScript's own decoded value of the string literal — rather than
 * slicing the raw source text between its quotes, since the raw text still carries the literal's
 * original escape sequences (e.g. `\"`). Treating those escapes as literal HTML content can
 * desynchronize the quote-tracking in `removeDeadInputsInHtml`/`findOpeningTags` and cause the
 * opening tag to be skipped entirely. The rewritten value is re-escaped for the literal's original
 * quote style by `encodeLiteralBody` before being written back.
 */
export function removeDeadInputsInTypeScript(fileName: string, text: string, groups: readonly SelectorInputRemoval[]): InputRemovalResult {
    const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const edits: Edit[] = [];
    const removed: string[] = [];

    const visit = (node: ts.Node): void => {
        if (ts.isPropertyAssignment(node) && isDirectComponentTemplateProperty(node)) {
            const initializer = node.initializer;
            if (ts.isStringLiteralLike(initializer)) {
                const body = initializer.text;
                const result = removeDeadInputsInHtml(body, groups);
                if (result.changed) {
                    edits.push({ start: initializer.getStart(sourceFile), end: initializer.getEnd(), replacement: encodeLiteralBody(initializer, result.text) });
                    removed.push(...result.removed);
                }
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);

    if (edits.length === 0) {
        return { text, changed: false, removed };
    }
    edits.sort((a, b) => b.start - a.start);
    let result = text;
    for (const edit of edits) {
        result = result.slice(0, edit.start) + edit.replacement + result.slice(edit.end);
    }
    return { text: result, changed: true, removed };
}

function isTemplateProperty(node: ts.PropertyAssignment): boolean {
    const name = node.name;
    return (ts.isIdentifier(name) || ts.isStringLiteral(name)) && name.text === 'template';
}

/**
 * True only for a `template` property that is a *direct* member of the object literal passed to
 * `@Component(...)` (also under an alias or a namespace import of `@angular/core`) — not a `template` property nested deeper in that same argument (e.g. inside a
 * `providers: [{ useValue: { template: ... } }]` entry), and not a `template` property belonging to
 * some other decorator whose argument shape happens to also have one.
 */
function isDirectComponentTemplateProperty(node: ts.PropertyAssignment): boolean {
    if (!isTemplateProperty(node)) {
        return false;
    }
    return ts.isObjectLiteralExpression(node.parent) && isComponentMetadataLiteral(node.parent);
}

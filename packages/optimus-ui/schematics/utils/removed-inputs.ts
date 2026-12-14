import * as ts from 'typescript';

import { isDirectComponentTemplateProperty } from './component-decorator';
import { literalSourceEdits } from './string-literal';
import { applyEdits, type Edit, findOpeningTags, matchesSelector, type OpeningTag, removeAttributeEdit } from './template-tags';

export interface SelectorInputRemoval {
    /** The element selector (`p-toast`) or attribute selector (`[pOrganizationChartNode]`) these input names should be removed from. */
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
 * attributes is never removed. The `i18n-name` marker of a removed attribute is removed with it.
 */
function removeAttributesFromTag(html: string, tag: OpeningTag, names: readonly string[]): { edits: Edit[]; removed: string[] } {
    const removed: string[] = [];
    const edits: Edit[] = [];
    for (const name of names) {
        const forms = new Set([name, `[${name}]`, `bind-${name}`]);
        const matches = tag.attributes.filter((attribute) => forms.has(attribute.name));
        for (const attribute of matches) {
            edits.push(removeAttributeEdit(html, tag, attribute));
            removed.push(name);
        }
        // the i18n marker of a removed attribute would mark nothing
        if (matches.length > 0) {
            for (const attribute of tag.attributes.filter((attribute) => attribute.name === `i18n-${name}`)) {
                edits.push(removeAttributeEdit(html, tag, attribute));
            }
        }
    }
    return { edits, removed };
}

/**
 * Removes dead input attribute/property bindings, scoped per-selector, from an HTML fragment (a
 * standalone template file or the body of an inline component template). A tag inside an `ngNonBindable` element
 * is left alone: Angular doesn't compile it, so its attributes are inert markup, not inputs.
 */
export function removeDeadInputsInHtml(html: string, groups: readonly SelectorInputRemoval[]): InputRemovalResult {
    const { edits, removed } = findDeadInputEdits(html, groups);
    return { text: applyEdits(html, edits), changed: edits.length > 0, removed };
}

function findDeadInputEdits(html: string, groups: readonly SelectorInputRemoval[]): { edits: Edit[]; removed: string[] } {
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
        // a tag inside `ngNonBindable` isn't compiled, so its attributes are inert markup, not inputs
        if (tag.insideNonBindable) {
            continue;
        }
        // a Set, so a name listed for two selectors the same tag matches is removed once
        const names = new Set<string>();
        for (const [selector, selectorNames] of namesBySelector) {
            if (matchesSelector(tag, selector)) {
                selectorNames.forEach((name) => names.add(name));
            }
        }
        if (names.size === 0) {
            continue;
        }
        const result = removeAttributesFromTag(html, tag, [...names]);
        edits.push(...result.edits);
        removed.push(...result.removed);
    }
    return { edits, removed };
}

/**
 * Same removal, applied only inside the `template: \`...\`` string literal of an `@Component`
 * decorator in a TypeScript source file, so unrelated string literals elsewhere in the file are
 * never touched.
 *
 * Uses `initializer.text` — TypeScript's own decoded value of the string literal — rather than
 * slicing the raw source text between its quotes, since the raw text still carries the literal's
 * original escape sequences (e.g. `\"`), which Angular's template parser would misread. The edits
 * made in the decoded value are mapped back into the literal by `literalSourceEdits`, so the rest of
 * the literal keeps its escapes and line breaks as written.
 */
export function removeDeadInputsInTypeScript(fileName: string, text: string, groups: readonly SelectorInputRemoval[]): InputRemovalResult {
    const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const edits: Edit[] = [];
    const removed: string[] = [];

    const visit = (node: ts.Node): void => {
        if (ts.isPropertyAssignment(node) && isDirectComponentTemplateProperty(node)) {
            const initializer = node.initializer;
            if (ts.isStringLiteralLike(initializer)) {
                const result = findDeadInputEdits(initializer.text, groups);
                if (result.edits.length > 0) {
                    edits.push(...literalSourceEdits(initializer, sourceFile, result.edits));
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
    return { text: applyEdits(text, edits), changed: true, removed };
}

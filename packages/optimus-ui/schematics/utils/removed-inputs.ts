import * as ts from 'typescript';

import { isComponentMetadataLiteral } from './component-decorator';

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
 * Finds the character ranges of every opening tag (`<selector ...>` or `<selector .../>`) for the
 * given tag name in an HTML fragment. Tracks quote state so a `>` inside a quoted attribute value
 * doesn't prematurely end a tag.
 */
function findOpeningTags(html: string, selector: string): Array<{ start: number; end: number }> {
    const tags: Array<{ start: number; end: number }> = [];
    const openRegex = new RegExp(`<${escapeRegExp(selector)}(?=[\\s/>])`, 'g');
    let match: RegExpExecArray | null;
    while ((match = openRegex.exec(html))) {
        const start = match.index;
        let i = start;
        let quote: string | null = null;
        while (i < html.length) {
            const ch = html[i];
            if (quote) {
                // HTML attribute values have no escapes: a backslash is an ordinary character
                if (ch === quote) {
                    quote = null;
                }
            } else if (ch === '"' || ch === "'") {
                quote = ch;
            } else if (ch === '>') {
                break;
            }
            i++;
        }
        if (i >= html.length) {
            continue;
        }
        tags.push({ start, end: i + 1 });
        openRegex.lastIndex = i + 1;
    }
    return tags;
}

/**
 * Finds the opening tags of every entry's selector and drops a tag that starts inside an earlier
 * one, such as tag markup in an attribute value (`title="<p-message ...>"`). The tags come back in
 * document order and never overlap, so each one can be replaced independently.
 */
function findOuterOpeningTags<T>(html: string, entries: readonly T[], selectorOf: (entry: T) => string): Array<{ start: number; end: number; entry: T }> {
    const tags = entries.flatMap((entry) => findOpeningTags(html, selectorOf(entry)).map((tag) => ({ ...tag, entry })));
    tags.sort((a, b) => a.start - b.start);
    const outer: Array<{ start: number; end: number; entry: T }> = [];
    for (const tag of tags) {
        if (outer.length === 0 || tag.start >= outer[outer.length - 1].end) {
            outer.push(tag);
        }
    }
    return outer;
}

/**
 * Matches an attribute for `name` on an opening tag: a plain attribute (`name="..."`, `name='...'`,
 * `name=unquoted`, or bare `name`) or a property binding, in either its bracket form
 * (`[name]="..."`) or its canonical form (`bind-name="..."`). Requires a
 * leading `\s` so it never matches mid-word (e.g. `name` inside `data-name`), and a lookahead
 * confirming a real attribute boundary (whitespace, `/`, or `>`) follows the match. Intended to be
 * run against a tag whose quoted attribute values have already been masked (see
 * `maskQuotedValues`) — otherwise this pattern's optional, unquoted-friendly value branch can also
 * match plain text that merely appears inside a *different* attribute's quoted value.
 */
function attrRemovalRegex(name: string): RegExp {
    const escaped = escapeRegExp(name);
    const quotedValue = `(["'])(?:(?!\\1)[\\s\\S])*\\1`;
    const unquotedValue = `[^\\s/>"']+`;
    return new RegExp(`\\s(?:bind-${escaped}|\\[?${escaped}\\]?)(?:\\s*=\\s*(?:${quotedValue}|${unquotedValue}))?(?=[\\s/>])`, 'g');
}

/**
 * Returns a copy of `tag` the same length as the input, with the interior of every quoted
 * attribute value replaced by a placeholder character that cannot match `\s`, a word character, or
 * `[\s/>"']`. The result is never used as output — only to find safe match offsets for
 * `attrRemovalRegex`, which are then applied against the original, unmasked text — so a dead input
 * name that merely appears as literal text inside another attribute's quoted value (e.g.
 * `[tooltip]="'toggle the showTransformOptions flag'"`) can never be mistaken for a real attribute
 * occurrence and stripped out of that unrelated value.
 */
function maskQuotedValues(tag: string): string {
    const MASK = '\0';
    const out = tag.split('');
    let quote: string | null = null;
    let i = 0;
    while (i < out.length) {
        const ch = out[i];
        if (quote) {
            if (ch === quote) {
                quote = null;
                i++;
                continue;
            }
            out[i] = MASK;
            i++;
            continue;
        }
        if (ch === '"' || ch === "'") {
            quote = ch;
        }
        i++;
    }
    return out.join('');
}

/**
 * Removes attribute/property bindings for the given input names from a single opening tag's text.
 * Matches are located against a quote-masked copy of the tag (see `maskQuotedValues`) so a match
 * can never land inside another attribute's quoted value, then applied as edits against the
 * original, unmasked text so every attribute's real value is preserved exactly.
 */
function removeAttributesFromTag(tag: string, names: readonly string[]): { text: string; removed: string[] } {
    const masked = maskQuotedValues(tag);
    const removed: string[] = [];
    const edits: Edit[] = [];

    for (const name of names) {
        const regex = attrRemovalRegex(name);
        let match: RegExpExecArray | null;
        while ((match = regex.exec(masked))) {
            edits.push({ start: match.index, end: match.index + match[0].length, replacement: '' });
            removed.push(name);
            regex.lastIndex = match.index + match[0].length;
        }
    }

    if (edits.length === 0) {
        return { text: tag, removed };
    }
    edits.sort((a, b) => b.start - a.start);
    let text = tag;
    for (const edit of edits) {
        text = text.slice(0, edit.start) + edit.replacement + text.slice(edit.end);
    }
    return { text, removed };
}

/**
 * Removes dead input attribute/property bindings, scoped per-selector, from an HTML fragment (a
 * standalone template file or the body of an inline component template).
 */
export function removeDeadInputsInHtml(html: string, groups: readonly SelectorInputRemoval[]): InputRemovalResult {
    const edits: Edit[] = [];
    const removed: string[] = [];

    for (const tag of findOuterOpeningTags(html, groups, (group) => group.selector)) {
        const original = html.slice(tag.start, tag.end);
        const result = removeAttributesFromTag(original, tag.entry.names);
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

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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

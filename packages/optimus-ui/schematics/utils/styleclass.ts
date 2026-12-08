import * as ts from 'typescript';

import { isComponentMetadataLiteral } from './component-decorator';
import { sourcePositionOfLiteralOffset } from './string-literal';
import { editTag, findOpeningTags, type OpeningTag, removeAttributeEdit, type TagAttribute } from './template-tags';

interface Edit {
    start: number;
    end: number;
    replacement: string;
}

export interface StyleClassResult {
    text: string;
    changed: boolean;
    /** Number of `styleClass`/`[styleClass]` occurrences rewritten. */
    rewritten: number;
    /**
     * 1-based line numbers, in the returned `text`, of opening tags left unrewritten because the tag
     * already had a conflicting `class`/`[class]` binding that a rewrite could not merge automatically.
     */
    conflictLines: number[];
}

interface HtmlScanResult extends Omit<StyleClassResult, 'conflictLines'> {
    /** Offsets, in the scanned `html`, of the conflicting opening tags. */
    conflictOffsets: number[];
    /** The same tags' offsets in the returned `text`, after earlier tags were rewritten. */
    rewrittenConflictOffsets: number[];
}

/** The first attribute named `name` that has a value, or null. Bare attributes (`class`) are left alone. */
function findAttr(attributes: readonly RenamedAttribute[], name: string): RenamedAttribute | null {
    return attributes.find((attribute) => attribute.currentName === name && attribute.value !== null) ?? null;
}

interface RenamedAttribute extends TagAttribute {
    /** The attribute's name once the edits made so far are applied. */
    currentName: string;
}

/**
 * Rewrites `styleClass`/`[styleClass]`/`bind-styleClass` on a single opening tag into
 * `class`/`[class]`/`bind-class`:
 *
 * - `styleClass="x"` with no existing `class` attribute becomes `class="x"`; with an existing
 *   static `class="y"` the two are merged into `class="y x"`.
 * - `[styleClass]="expr"` with no existing `[class]` binding becomes `[class]="expr"`, and
 *   `bind-styleClass="expr"` (the canonical-form equivalent of `[styleClass]`) becomes
 *   `bind-class="expr"` the same way.
 * - `[styleClass]="expr"` (or `bind-styleClass`) alongside an existing `[class]`/`bind-class`
 *   binding is left in place and reported as a conflict — merging two arbitrary expressions isn't
 *   safe to do automatically.
 * - A static `styleClass="x"` alongside an existing `[class]`/`bind-class` binding (or vice versa)
 *   is also left as a conflict, since a static/bound pair can't be merged into either single
 *   attribute either.
 *
 * Attributes come from Angular's template parser (see `findOpeningTags`), so values may be quoted
 * (`name="x"`/`name='x'`) or unquoted (`name=x`), and text inside another attribute's value or in a
 * comment between the attributes is never taken for an attribute. Any rewritten or merged output is
 * always written back quoted, since a merged value generally contains a space and can't safely stay
 * unquoted.
 */
function rewriteTag(html: string, tag: OpeningTag): { text: string; rewritten: number; conflict: boolean } {
    const attributes: RenamedAttribute[] = tag.attributes.map((attribute) => ({ ...attribute, currentName: attribute.name }));
    const edits: Edit[] = [];
    let rewritten = 0;
    let conflict = false;
    const valueOf = (attribute: TagAttribute): string => html.slice(attribute.value!.start, attribute.value!.end);
    // rename `attribute` and write its value back quoted, keeping the text between the name and the value (`=`, spaces)
    const rename = (attribute: RenamedAttribute, name: string): void => {
        const quote = attribute.quote ?? '"';
        const valueStart = attribute.value!.start - (attribute.quote ? 1 : 0);
        edits.push({ start: attribute.start, end: attribute.end, replacement: `${name}${html.slice(attribute.nameEnd, valueStart)}${quote}${valueOf(attribute)}${quote}` });
        attribute.currentName = name;
        rewritten++;
    };
    const hasBoundClass = (): boolean => findAttr(attributes, '[class]') !== null || findAttr(attributes, 'bind-class') !== null;

    for (const [from, to] of [
        ['[styleClass]', '[class]'],
        ['bind-styleClass', 'bind-class']
    ]) {
        const bound = findAttr(attributes, from);
        if (bound) {
            if (hasBoundClass() || findAttr(attributes, 'class')) {
                conflict = true;
            } else {
                rename(bound, to);
            }
        }
    }

    const staticStyleClass = findAttr(attributes, 'styleClass');
    if (staticStyleClass) {
        if (hasBoundClass()) {
            conflict = true;
        } else {
            const existingStaticClass = findAttr(attributes, 'class');
            if (existingStaticClass) {
                const merged = `${valueOf(existingStaticClass)} ${valueOf(staticStyleClass)}`.trim();
                const quote = pickQuote(merged, existingStaticClass.quote ?? '"');
                if (quote === null) {
                    return { text: editTag(html, tag, edits), rewritten, conflict: true };
                }
                // remove the styleClass attribute outright, then merge its value into the existing class attribute
                edits.push(removeAttributeEdit(html, tag, staticStyleClass));
                edits.push({ start: existingStaticClass.value!.start - (existingStaticClass.quote ? 1 : 0), end: existingStaticClass.end, replacement: `${quote}${merged}${quote}` });
                rewritten++;
            } else {
                rename(staticStyleClass, 'class');
            }
        }
    }

    return { text: editTag(html, tag, edits), rewritten, conflict };
}

/**
 * Returns `preferred` if `value` doesn't contain it, otherwise the other HTML quote character if
 * `value` doesn't contain that one, otherwise `null` — `value` can't be safely quoted either way.
 */
function pickQuote(value: string, preferred: string): string | null {
    const alternative = preferred === '"' ? "'" : '"';
    if (!value.includes(preferred)) {
        return preferred;
    }
    return value.includes(alternative) ? null : alternative;
}

function lineOf(text: string, offset: number): number {
    let line = 1;
    for (let i = 0; i < offset && i < text.length; i++) {
        if (text[i] === '\n') {
            line++;
        }
    }
    return line;
}

/**
 * Rewrites `styleClass`/`[styleClass]` into `class`/`[class]` on every opening tag matching one of
 * the given selectors within an HTML fragment (a standalone template file or the body of an inline
 * component template). Reports 1-based line numbers (relative to the rewritten fragment, which a
 * rewrite of an earlier tag may have lengthened or shortened) of any tags left unrewritten due to a
 * `class`/`[class]` conflict.
 */
export function rewriteStyleClassInHtml(html: string, selectors: readonly string[]): StyleClassResult {
    const { conflictOffsets, rewrittenConflictOffsets, ...result } = scanStyleClassInHtml(html, selectors);
    return { ...result, conflictLines: rewrittenConflictOffsets.map((offset) => lineOf(result.text, offset)) };
}

function scanStyleClassInHtml(html: string, selectors: readonly string[]): HtmlScanResult {
    const edits: Edit[] = [];
    let rewritten = 0;
    const conflictOffsets: number[] = [];

    const wanted = new Set(selectors);
    for (const tag of findOpeningTags(html)) {
        if (!wanted.has(tag.name)) {
            continue;
        }
        const result = rewriteTag(html, tag);
        if (result.rewritten > 0) {
            edits.push({ start: tag.start, end: tag.end, replacement: result.text });
            rewritten += result.rewritten;
        }
        if (result.conflict) {
            conflictOffsets.push(tag.start);
        }
    }

    if (edits.length === 0) {
        return { text: html, changed: false, rewritten, conflictOffsets, rewrittenConflictOffsets: conflictOffsets };
    }

    // a conflicting tag keeps its own start; only edits that end before it move it
    const rewrittenConflictOffsets = conflictOffsets.map((offset) => edits.reduce((shifted, edit) => (edit.end <= offset ? shifted + edit.replacement.length - (edit.end - edit.start) : shifted), offset));
    edits.sort((a, b) => b.start - a.start);
    let text = html;
    for (const edit of edits) {
        text = text.slice(0, edit.start) + edit.replacement + text.slice(edit.end);
    }
    return { text, changed: true, rewritten, conflictOffsets, rewrittenConflictOffsets };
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
 * Same rewrite, applied only inside the `template: \`...\`` string literal of an `@Component`
 * decorator in a TypeScript source file, so unrelated string literals elsewhere in the file are
 * never touched. Conflict line numbers are relative to the whole rewritten TypeScript file:
 * re-encoding a literal can change its line count (an escaped `\n` in a template literal is
 * written back as a line break, a line continuation is dropped), which moves every later line.
 *
 * Uses `initializer.text` — TypeScript's own decoded value of the string literal — rather than
 * slicing the raw source text between its quotes, since the raw text still carries the literal's
 * original escape sequences (e.g. `\"`). Treating those escapes as literal HTML content can
 * desynchronize the quote-tracking in `rewriteStyleClassInHtml`/`findOpeningTags` and cause the
 * opening tag to be skipped entirely. The rewritten value is re-escaped for the literal's original
 * quote style by `encodeLiteralBody` before being written back.
 */
export function rewriteStyleClassInTypeScript(fileName: string, text: string, selectors: readonly string[]): StyleClassResult {
    const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const edits: Edit[] = [];
    let rewritten = 0;
    const scans: TemplateScan[] = [];
    for (const initializer of findDirectComponentTemplateLiterals(sourceFile)) {
        const result = scanStyleClassInHtml(initializer.text, selectors);
        if (result.changed) {
            edits.push({ start: initializer.getStart(sourceFile), end: initializer.getEnd(), replacement: encodeLiteralBody(initializer, result.text) });
            rewritten += result.rewritten;
        }
        scans.push({ initializer, conflictOffsets: result.conflictOffsets });
    }

    if (edits.length === 0) {
        return { text, changed: false, rewritten, conflictLines: conflictLinesOf(sourceFile, scans) };
    }
    edits.sort((a, b) => b.start - a.start);
    let result = text;
    for (const edit of edits) {
        result = result.slice(0, edit.start) + edit.replacement + result.slice(edit.end);
    }
    // Locate the conflicts in the rewritten file, at the tag starts of the saved templates: a second
    // scan may still find something to rewrite (a tag with a second static styleClass), but nothing is
    // rewritten again, so offsets shifted by such a rewrite would point into the wrong text.
    const rewrittenFile = ts.createSourceFile(fileName, result, ts.ScriptTarget.Latest, true);
    const rescans = findDirectComponentTemplateLiterals(rewrittenFile).map((initializer) => ({ initializer, conflictOffsets: scanStyleClassInHtml(initializer.text, selectors).conflictOffsets }));
    return { text: result, changed: true, rewritten, conflictLines: conflictLinesOf(rewrittenFile, rescans) };
}

interface TemplateScan {
    initializer: ts.StringLiteralLike;
    conflictOffsets: readonly number[];
}

function findDirectComponentTemplateLiterals(sourceFile: ts.SourceFile): ts.StringLiteralLike[] {
    const literals: ts.StringLiteralLike[] = [];
    const visit = (node: ts.Node): void => {
        if (ts.isPropertyAssignment(node) && isDirectComponentTemplateProperty(node) && ts.isStringLiteralLike(node.initializer)) {
            literals.push(node.initializer);
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return literals;
}

function conflictLinesOf(sourceFile: ts.SourceFile, scans: readonly TemplateScan[]): number[] {
    return scans.flatMap(({ initializer, conflictOffsets }) => conflictOffsets.map((offset) => sourceFile.getLineAndCharacterOfPosition(sourcePositionOfLiteralOffset(initializer, sourceFile, offset)).line + 1));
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

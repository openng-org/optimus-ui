import * as ts from 'typescript';

import { isComponentMetadataLiteral } from './component-decorator';
import { literalSourceEdits, sourcePositionsOfLiteralOffsets } from './string-literal';
import { applyEdits, type Edit, findOpeningTags, type OpeningTag, removeAttributeEdit, type TagAttribute } from './template-tags';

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
    /** The edits that turn the scanned `html` into `text`. */
    edits: Edit[];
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
 * - A tag with the same `styleClass`/`[styleClass]`/`bind-styleClass` twice is left as a conflict:
 *   Angular accepts it, but which value applies isn't for the migration to guess.
 * - An `i18n-styleClass` marker is renamed to `i18n-class` along with a renamed static `styleClass`
 *   (the message id depends on the text, so existing translations still apply). A merge with an
 *   `i18n-styleClass` or `i18n-class` marker on the tag is left as a conflict instead, since the
 *   merged value would be a different message and lose its translation; so is a rename that would
 *   leave two `i18n-class` markers.
 *
 * Attributes come from Angular's template parser (see `findOpeningTags`), so values may be quoted
 * (`name="x"`/`name='x'`) or unquoted (`name=x`), and text inside another attribute's value or in a
 * comment between the attributes is never taken for an attribute. A rename replaces only the
 * attribute's name, and a merge appends to the existing value, so the rest of the tag stays as written.
 * An unquoted value is always quoted, since a merged value generally contains a space and can't safely
 * stay unquoted.
 */
function rewriteTag(html: string, tag: OpeningTag): { edits: Edit[]; rewritten: number; conflict: boolean } {
    const attributes: RenamedAttribute[] = tag.attributes.map((attribute) => ({ ...attribute, currentName: attribute.name }));
    const edits: Edit[] = [];
    let rewritten = 0;
    let conflict = false;
    const valueOf = (attribute: TagAttribute): string => html.slice(attribute.value!.start, attribute.value!.end);
    // rename `attribute` and quote an unquoted value; the rest of the attribute is left as written
    const rename = (attribute: RenamedAttribute, name: string): void => {
        edits.push({ start: attribute.start, end: attribute.nameEnd, replacement: name });
        if (!attribute.quote) {
            // an unquoted value never contains a quote
            edits.push({ start: attribute.value!.start, end: attribute.value!.start, replacement: '"' }, { start: attribute.value!.end, end: attribute.value!.end, replacement: '"' });
        }
        attribute.currentName = name;
        rewritten++;
    };
    const hasBoundClass = (): boolean => findAttr(attributes, '[class]') !== null || findAttr(attributes, 'bind-class') !== null;
    const i18nMarker = (name: string): RenamedAttribute | null => attributes.find((attribute) => attribute.currentName === `i18n-${name}`) ?? null;

    // Angular accepts the same input twice on a tag; which value applies isn't for the migration to guess
    if (['styleClass', '[styleClass]', 'bind-styleClass'].some((name) => attributes.filter((attribute) => attribute.currentName === name && attribute.value !== null).length > 1)) {
        return { edits, rewritten, conflict: true };
    }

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
            const styleClassMarker = i18nMarker('styleClass');
            if (existingStaticClass && (styleClassMarker || i18nMarker('class'))) {
                // a merged value is a different message, which would lose its translation
                conflict = true;
            } else if (styleClassMarker && i18nMarker('class')) {
                conflict = true;
            } else if (existingStaticClass) {
                const merged = `${valueOf(existingStaticClass)} ${valueOf(staticStyleClass)}`.trim();
                const quote = pickQuote(merged, existingStaticClass.quote ?? '"');
                if (quote === null) {
                    return { edits, rewritten, conflict: true };
                }
                // remove the styleClass attribute outright, then merge its value into the existing class attribute
                edits.push(removeAttributeEdit(html, tag, staticStyleClass));
                const classValue = valueOf(existingStaticClass);
                if (quote === existingStaticClass.quote && merged === `${classValue} ${valueOf(staticStyleClass)}`) {
                    // the existing value stays as written; only the styleClass value is appended
                    edits.push({ start: existingStaticClass.value!.end, end: existingStaticClass.value!.end, replacement: ` ${valueOf(staticStyleClass)}` });
                } else {
                    edits.push({ start: existingStaticClass.value!.start - (existingStaticClass.quote ? 1 : 0), end: existingStaticClass.end, replacement: `${quote}${merged}${quote}` });
                }
                rewritten++;
            } else {
                rename(staticStyleClass, 'class');
                if (styleClassMarker) {
                    // the message id depends on the text, not on the attribute name, so translations still apply
                    edits.push({ start: styleClassMarker.start, end: styleClassMarker.nameEnd, replacement: 'i18n-class' });
                    styleClassMarker.currentName = 'i18n-class';
                }
            }
        }
    }

    return { edits, rewritten, conflict };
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
    const { conflictOffsets, rewrittenConflictOffsets, edits, ...result } = scanStyleClassInHtml(html, selectors);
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
        edits.push(...result.edits);
        rewritten += result.rewritten;
        if (result.conflict) {
            conflictOffsets.push(tag.start);
        }
    }

    if (edits.length === 0) {
        return { text: html, changed: false, rewritten, conflictOffsets, rewrittenConflictOffsets: conflictOffsets, edits };
    }

    // a conflicting tag keeps its own start; only edits that end before it move it
    const rewrittenConflictOffsets = conflictOffsets.map((offset) => edits.reduce((shifted, edit) => (edit.end <= offset ? shifted + edit.replacement.length - (edit.end - edit.start) : shifted), offset));
    return { text: applyEdits(html, edits), changed: true, rewritten, conflictOffsets, rewrittenConflictOffsets, edits };
}

/**
 * Same rewrite, applied only inside the `template: \`...\`` string literal of an `@Component`
 * decorator in a TypeScript source file, so unrelated string literals elsewhere in the file are
 * never touched. Conflict line numbers are relative to the whole rewritten TypeScript file: an edit
 * can change the line count of a literal (a merged class value written back with a line break),
 * which moves every later line.
 *
 * Uses `initializer.text` — TypeScript's own decoded value of the string literal — rather than
 * slicing the raw source text between its quotes, since the raw text still carries the literal's
 * original escape sequences (e.g. `\"`), which Angular's template parser would misread. The edits
 * made in the decoded value are mapped back into the literal by `literalSourceEdits`, so the rest of
 * the literal keeps its escapes and line breaks as written.
 */
export function rewriteStyleClassInTypeScript(fileName: string, text: string, selectors: readonly string[]): StyleClassResult {
    const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const edits: Edit[] = [];
    let rewritten = 0;
    const scans: TemplateScan[] = [];
    for (const initializer of findDirectComponentTemplateLiterals(sourceFile)) {
        const result = scanStyleClassInHtml(initializer.text, selectors);
        if (result.changed) {
            edits.push(...literalSourceEdits(initializer, sourceFile, result.edits));
            rewritten += result.rewritten;
        }
        scans.push({ initializer, conflictOffsets: result.conflictOffsets });
    }

    if (edits.length === 0) {
        return { text, changed: false, rewritten, conflictLines: conflictLinesOf(sourceFile, scans) };
    }
    const result = applyEdits(text, edits);
    // Locate the conflicts in the rewritten file by scanning its saved templates again: a conflicting
    // tag is left unchanged, so the second scan reports it at its offset in the rewritten text.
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
    return scans.flatMap(({ initializer, conflictOffsets }) => sourcePositionsOfLiteralOffsets(initializer, sourceFile, conflictOffsets).map((position) => sourceFile.getLineAndCharacterOfPosition(position).line + 1));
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

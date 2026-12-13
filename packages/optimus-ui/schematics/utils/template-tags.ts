import { Element, ExpansionCase, HtmlParser, RecursiveVisitor, splitNsName, visitAll } from '@angular/compiler';

export interface Span {
    start: number;
    end: number;
}

export interface TagAttribute extends Span {
    /** The name as written, e.g. `styleClass`, `[styleClass]` or `bind-styleClass`. `start`/`end` cover the name through the value's closing quote. */
    name: string;
    /** End of the name. */
    nameEnd: number;
    /** The value without its quotes, or null for a bare attribute (`disabled`). */
    value: Span | null;
    /** The quote around the value, or null when the value is unquoted (`name=x`) or missing. */
    quote: '"' | "'" | null;
}

export interface OpeningTag extends Span {
    /** The tag name without a namespace, e.g. `p-toast` (also inside `<svg>`, where Angular reads `:svg:p-toast`). */
    name: string;
    /** The tag's attributes in document order, as Angular's parser reads them. */
    attributes: readonly TagAttribute[];
    /** The comments between the tag's attributes (`// …` or `/* … *\/`). */
    comments: readonly Span[];
    /**
     * Whether the tag is inside an element that carries `ngNonBindable`. Angular doesn't compile the content of such an
     * element: a tag there is a plain element, with no component or directive on it, and its attributes are inert. The
     * element that carries `ngNonBindable` is compiled as usual, so its own tag is not inside.
     */
    insideNonBindable: boolean;
}

/** A replacement of `[start, end)` in the template. */
export interface Edit extends Span {
    replacement: string;
}

/**
 * Finds every opening tag (`<name ...>` or `<name .../>`) of an Angular template in document order, with its
 * attributes, using Angular's own template parser (set up as in Angular's `ng update` migrations). The template is
 * read exactly as Angular reads it: tag-like text in an attribute value, an interpolation, control-flow block
 * parameters, an `@let` expression, an HTML comment or the content of a raw-text element (`<textarea>`, `<title>`,
 * `<style>`, `<script>`) is never taken for a tag or an attribute, and a comment between attributes is neither an
 * attribute nor the end of the tag. Tags inside control-flow blocks and ICU cases are included. A commented-out tag is
 * not a tag, so it is not returned.
 *
 * All offsets index into `html`. A template Angular can't parse (an unterminated tag, an unquoted value with a `/`,
 * an unclosed block) doesn't compile, and the parser's recovery would only guess at its tags and attributes, so no
 * tags are returned for it and the migrations leave it unchanged. They report it instead (see `isSkippedTemplate`).
 */
export function findOpeningTags(html: string): OpeningTag[] {
    const { rootNodes, errors } = parseTemplate(html);
    if (errors.length > 0) {
        return [];
    }
    const collector = new OpeningTagCollector(html);
    visitAll(collector, rootNodes);
    return collector.tags;
}

/** Whether `tag` matches an element selector (`p-overlay`) or an attribute selector (`[pMenubarSub]`). */
export function matchesSelector(tag: OpeningTag, selector: string): boolean {
    if (!selector.startsWith('[')) {
        return tag.name === selector;
    }
    const name = selector.slice(1, -1);
    return tag.attributes.some((attribute) => attribute.name === name || attribute.name === `[${name}]` || attribute.name === `bind-${name}`);
}

/**
 * Whether `html` is a template that the migrations leave unchanged because Angular can't parse it (see
 * `findOpeningTags`), while it mentions one of `selectors` and one of `names`, so it may hold a tag a migration would
 * otherwise rewrite. Such a template is reported for manual review. The mentions are plain text matches, so a template
 * that can't hold such a tag (most plain HTML pages) isn't reported. An attribute selector (`[pMenubarSub]`) is
 * matched by its name.
 */
export function isSkippedTemplate(html: string, selectors: readonly string[], names: readonly string[]): boolean {
    const mentionsAny = (words: readonly string[]): boolean => words.some((word) => html.includes(word));
    return mentionsAny(selectors.map((selector) => selector.replace(/^\[(.*)\]$/, '$1'))) && mentionsAny(names) && parseTemplate(html).errors.length > 0;
}

function parseTemplate(html: string): ReturnType<HtmlParser['parse']> {
    return new HtmlParser().parse(html, '', {
        // ICU cases can contain tags
        tokenizeExpansionForms: true,
        tokenizeBlocks: true,
        // keep `\r\n`, so offsets match the template text
        preserveLineEndings: true
    });
}

class OpeningTagCollector extends RecursiveVisitor {
    readonly tags: OpeningTag[] = [];
    private insideNonBindable = false;

    constructor(private readonly html: string) {
        super();
    }

    override visitElement(element: Element, context: unknown): void {
        this.tags.push({
            start: element.startSourceSpan.start.offset,
            end: element.startSourceSpan.end.offset,
            name: splitNsName(element.name)[1],
            attributes: element.attrs.map((attribute) => {
                const nameSpan = attribute.keySpan ?? attribute.sourceSpan;
                const value = attribute.valueSpan ? { start: attribute.valueSpan.start.offset, end: attribute.valueSpan.end.offset } : null;
                const before = value ? this.html[value.start - 1] : '';
                const quote = value && (before === '"' || before === "'") && this.html[value.end] === before ? before : null;
                return {
                    name: this.html.slice(nameSpan.start.offset, nameSpan.end.offset),
                    start: nameSpan.start.offset,
                    nameEnd: nameSpan.end.offset,
                    end: value ? value.end + (quote ? 1 : 0) : nameSpan.end.offset,
                    value,
                    quote
                };
            }),
            comments: (element.comments ?? []).map((comment) => ({ start: comment.sourceSpan.start.offset, end: comment.sourceSpan.end.offset })),
            insideNonBindable: this.insideNonBindable
        });
        const outer = this.insideNonBindable;
        // Angular matches the attribute by its exact name, with or without a value (see `preparseElement`)
        this.insideNonBindable ||= element.attrs.some((attribute) => attribute.name === 'ngNonBindable');
        super.visitElement(element, context);
        this.insideNonBindable = outer;
    }

    // the base visitor doesn't descend into ICU cases
    override visitExpansionCase(expansionCase: ExpansionCase, context: unknown): void {
        visitAll(this, expansionCase.expression, context);
    }
}

/**
 * An edit that removes `attribute` together with the whitespace in front of it (one character, or a CRLF line
 * break), so no gap is left between its neighbours. The line break that ends a `//` comment in front of the
 * attribute is kept, since the comment would otherwise run on to the end of the tag. With `allWhitespace`, the
 * whole run of whitespace in front of the attribute is removed instead (up to such a line break). When anything
 * but whitespace or the end of the tag directly follows the attribute (the next attribute in `a="1"b="2"`, or a
 * comment), the whitespace in front is kept, since the tag name or the previous attribute would otherwise run into
 * it.
 */
export function removeAttributeEdit(html: string, tag: OpeningTag, attribute: TagAttribute, { allWhitespace = false } = {}): Edit {
    let start = attribute.start;
    if (attribute.end >= tag.end || /^(?:\s|>|\/>)/.test(html.slice(attribute.end, attribute.end + 2))) {
        while (start > tag.start && /\s/.test(html[start - 1]) && !endsLineComment(html, tag, start - 1)) {
            start -= html[start - 1] === '\n' && html[start - 2] === '\r' ? 2 : 1;
            if (!allWhitespace) {
                break;
            }
        }
    }
    return { start, end: attribute.end, replacement: '' };
}

/** Whether the line break at `offset` ends a `//` comment between the tag's attributes (`\r\n` counts as one). */
function endsLineComment(html: string, tag: OpeningTag, offset: number): boolean {
    return (html[offset] === '\n' || html[offset] === '\r') && tag.comments.some((comment) => html.startsWith('//', comment.start) && comment.end <= offset && /^\r?$/.test(html.slice(comment.end, offset)));
}

/** Applies non-overlapping `edits` to `text`. */
export function applyEdits(text: string, edits: readonly Edit[]): string {
    let result = text;
    for (const edit of [...edits].sort((x, y) => y.start - x.start)) {
        result = result.slice(0, edit.start) + edit.replacement + result.slice(edit.end);
    }
    return result;
}

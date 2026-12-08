import { Element, ExpansionCase, HtmlParser, RecursiveVisitor, visitAll } from '@angular/compiler';

export interface Span {
    start: number;
    end: number;
}

export interface OpeningTag {
    /** Offset of the `<`. */
    start: number;
    /** Offset just after the closing `>`. */
    end: number;
    /** The tag name as Angular reads it, e.g. `p-toast`. */
    name: string;
    /** The comments between the tag's attributes (`// …` or `/* … *\/`), as offsets into the template. */
    comments: readonly Span[];
}

/**
 * Finds every opening tag (`<name ...>` or `<name .../>`) of an Angular template in document order, using Angular's
 * own template parser (the same `HtmlParser` setup Angular's `ng update` migrations use), so the template is read
 * exactly as Angular reads it: tag-like text in an attribute value, an interpolation, control-flow block parameters,
 * an `@let` expression, an HTML comment or the content of a raw-text element (`<textarea>`, `<title>`, `<style>`,
 * `<script>`) is never taken for a tag, and a comment between attributes doesn't end the tag. Tags inside control-flow
 * blocks and ICU cases are included. A commented-out tag is not a tag, so it is not returned.
 *
 * The parser recovers from template errors, so a tag that follows an error is still found.
 */
export function findOpeningTags(html: string): OpeningTag[] {
    const { rootNodes } = new HtmlParser().parse(html, '', {
        // ICU cases can contain tags
        tokenizeExpansionForms: true,
        tokenizeBlocks: true,
        // keep `\r\n`, so offsets match the template text
        preserveLineEndings: true
    });
    const collector = new OpeningTagCollector();
    visitAll(collector, rootNodes);
    return collector.tags;
}

class OpeningTagCollector extends RecursiveVisitor {
    readonly tags: OpeningTag[] = [];

    override visitElement(element: Element, context: unknown): void {
        this.tags.push({
            start: element.startSourceSpan.start.offset,
            end: element.startSourceSpan.end.offset,
            name: element.name,
            comments: (element.comments ?? []).map((comment) => ({ start: comment.sourceSpan.start.offset, end: comment.sourceSpan.end.offset }))
        });
        super.visitElement(element, context);
    }

    // the base visitor doesn't descend into ICU cases
    override visitExpansionCase(expansionCase: ExpansionCase, context: unknown): void {
        visitAll(this, expansionCase.expression, context);
    }
}

const COMMENT_PLACEHOLDER = /(\d+)/g;

/**
 * Runs `edit` on the text of `tag` with every comment between its attributes replaced by a placeholder, then puts
 * the comments back into the edited text. The attribute patterns of the migrations work on the tag text, so a
 * commented-out attribute (`// styleClass="old"`) or a quote in a comment (`// it's`) can then neither be edited nor
 * confuse their quote tracking. The placeholder has no whitespace or quotes, and `edit` only changes attributes, so
 * every placeholder survives the edit.
 */
export function editOutsideTagComments<T extends { text: string }>(html: string, tag: OpeningTag, edit: (text: string) => T): T {
    if (tag.comments.length === 0) {
        return edit(html.slice(tag.start, tag.end));
    }
    let text = '';
    let last = tag.start;
    tag.comments.forEach((comment, index) => {
        text += `${html.slice(last, comment.start)}${index}`;
        last = comment.end;
    });
    text += html.slice(last, tag.end);
    const result = edit(text);
    return { ...result, text: result.text.replace(COMMENT_PLACEHOLDER, (_match, index: string) => html.slice(tag.comments[Number(index)].start, tag.comments[Number(index)].end)) };
}

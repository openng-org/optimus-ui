export interface OpeningTag {
    /** Offset of the `<`. */
    start: number;
    /** Offset just after the closing `>`. */
    end: number;
    /** The tag name as written, e.g. `p-toast`. */
    name: string;
}

const TAG_NAME = /<([A-Za-z][^\s/>]*)/y;
/**
 * The parameter list of a control-flow block. Only the block names Angular's template lexer knows open a block
 * (`SUPPORTED_BLOCKS` in `@angular/compiler`); any other `@word`, such as `contact@host (`, is plain text.
 */
const BLOCK_PARAMETERS = /@(?:if|else(?:\s+if)?|for|switch|case|default|empty|defer|placeholder|loading|boundary|error|content)(?![A-Za-z0-9_])\s*\(/y;
/** The start of an `@let` declaration up to its `=`; the value runs to the `;` that ends it. */
const LET_DECLARATION = /@let\s+[A-Za-z$_][A-Za-z0-9$_]*\s*=/y;
/** Elements whose content Angular's lexer reads as text up to their closing tag (raw text and escapable raw text). */
const RAW_TEXT_ELEMENTS = new Set(['script', 'style', 'textarea', 'title']);

/**
 * Finds every opening tag (`<name ...>` or `<name .../>`) of an Angular template in document order, reading the
 * template from the start the way the template parser does: a `<` only opens a tag in text, never inside an
 * attribute value of another tag, control-flow block parameters (`@if (a<b)`), an `@let` expression or the content
 * of a raw-text element (`<textarea>`, `<title>`, `<style>`, `<script>`). Callers then filter the tags by name, so
 * tag-like text in an attribute value can neither be rewritten nor hide a real tag that follows it.
 *
 * Inside a tag, quote state is tracked so a `>` inside a quoted attribute value doesn't end the tag. HTML
 * attribute values have no escapes, so a backslash is an ordinary character. Interpolations and `@let` values end
 * where Angular's lexer ends them: at a delimiter outside a quoted string, and an interpolation also at the next
 * tag start. An unclosed `@let` or block parameter list skips only its opening characters, so a typo cannot hide
 * the rest of the template.
 *
 * An HTML comment is raw text to Angular: `{{`, `@let` and blocks inside it mean nothing, and a quote inside it
 * cannot reach past its `-->`. A commented-out tag is still found, as before, as long as it ends inside the
 * comment.
 */
export function findOpeningTags(html: string): OpeningTag[] {
    const tags: OpeningTag[] = [];
    let i = 0;

    while (i < html.length) {
        const ch = html[i];

        if (ch === '{' && html[i + 1] === '{') {
            i = skipInterpolation(html, i);
            continue;
        }

        if (ch === '@') {
            LET_DECLARATION.lastIndex = i;
            if (LET_DECLARATION.test(html)) {
                i = skipLetValue(html, i, LET_DECLARATION.lastIndex);
                continue;
            }

            BLOCK_PARAMETERS.lastIndex = i;
            const block = BLOCK_PARAMETERS.exec(html);
            if (block) {
                i = skipParentheses(html, i + block[0].length - 1);
                continue;
            }
        }

        if (ch === '<') {
            if (html.startsWith('<!--', i)) {
                const close = html.indexOf('-->', i + 4);
                collectCommentTags(html, i + 4, close < 0 ? html.length : close, tags);
                i = close < 0 ? html.length : close + 3;
                continue;
            }

            const read = readTag(html, i, html.length);
            if (read) {
                if (read.tag) {
                    tags.push(read.tag);
                }
                i = read.tag ? skipRawText(html, read.tag) : read.next;
                continue;
            }
        }

        i++;
    }

    return tags;
}

/**
 * Returns the offset to continue scanning at after `tag`. The content of a raw-text element is text up to its
 * closing tag (`</name>`, in any case, with optional whitespace), as in Angular's lexer, so it is skipped together
 * with that closing tag. Without a closing tag, scanning continues after `tag`, so a typo cannot hide the rest of the
 * template.
 */
function skipRawText(html: string, tag: OpeningTag): number {
    if (!RAW_TEXT_ELEMENTS.has(tag.name.toLowerCase())) {
        return tag.end;
    }
    const close = new RegExp(`</\\s*${tag.name}\\s*>`, 'ig');
    close.lastIndex = tag.end;
    const match = close.exec(html);
    return match ? match.index + match[0].length : tag.end;
}

/** Collects the opening tags in `[from, to)`, a comment body, where text has no interpolations or blocks. */
function collectCommentTags(html: string, from: number, to: number, tags: OpeningTag[]): void {
    let i = from;
    while (i < to) {
        const read = html[i] === '<' ? readTag(html, i, to) : null;
        if (read) {
            if (read.tag) {
                tags.push(read.tag);
            }
            i = read.next;
            continue;
        }
        i++;
    }
}

/**
 * Reads the opening tag at `at`, whose `>` must lie before `limit`. Returns null when no tag name follows the `<`.
 * An unterminated tag has no `tag` and only its name is skipped, rather than risk consuming the rest of the document.
 */
function readTag(html: string, at: number, limit: number): { tag?: OpeningTag; next: number } | null {
    TAG_NAME.lastIndex = at;
    const match = TAG_NAME.exec(html);
    if (!match) {
        return null;
    }
    const nameEnd = at + match[0].length;
    const end = findTagEnd(html, nameEnd, limit);
    return end < 0 ? { next: nameEnd } : { tag: { start: at, end, name: match[1] }, next: end };
}

/** Returns the offset just after the `>` that ends the tag whose attributes start at `from`, or -1. */
function findTagEnd(html: string, from: number, limit: number): number {
    let quote: string | null = null;
    for (let i = from; i < limit; i++) {
        const ch = html[i];
        if (quote) {
            if (ch === quote) {
                quote = null;
            }
        } else if (ch === '"' || ch === "'") {
            quote = ch;
        } else if (ch === '>') {
            return i + 1;
        }
    }
    return -1;
}

/** A quote of a template expression, as Angular's lexer counts them. */
function isQuote(ch: string): boolean {
    return ch === '"' || ch === "'" || ch === '`';
}

/** Whether a tag, closing tag, comment or declaration starts at `i`, the way Angular's lexer decides it. */
function isTagStart(html: string, i: number): boolean {
    return html[i] === '<' && /[A-Za-z/!?]/.test(html[i + 1] ?? '');
}

/**
 * Returns the offset where the interpolation opened at `open` ends, as Angular's lexer reads it: just after the
 * first `}}` outside a quoted string (a backslash escapes the next character, and quotes don't count after a `//`
 * comment), or at the next tag start, which ends an unclosed interpolation.
 */
function skipInterpolation(html: string, open: number): number {
    let quote: string | null = null;
    let inComment = false;
    for (let i = open + 2; i < html.length; i++) {
        if (isTagStart(html, i)) {
            return i;
        }
        if (quote === null) {
            if (html.startsWith('}}', i)) {
                return i + 2;
            }
            if (html.startsWith('//', i)) {
                inComment = true;
                i++;
                continue;
            }
        }
        const ch = html[i];
        if (ch === '\\') {
            i++;
        } else if (ch === quote) {
            quote = null;
        } else if (!inComment && quote === null && isQuote(ch)) {
            quote = ch;
        }
    }
    return html.length;
}

/**
 * Returns the offset just after the `;` that ends the `@let` declaration at `at`, whose value starts at `from`.
 * As in Angular's lexer, a `;` inside a quoted string doesn't end it, and a backslash inside a string escapes the
 * next character. Without a `;`, skips only the `@let`.
 */
function skipLetValue(html: string, at: number, from: number): number {
    for (let i = from; i < html.length; i++) {
        const ch = html[i];
        if (ch === ';') {
            return i + 1;
        }
        if (isQuote(ch)) {
            for (i++; i < html.length && html[i] !== ch; i++) {
                if (html[i] === '\\') {
                    i++;
                }
            }
        }
    }
    return at + '@let'.length;
}

/**
 * Returns the offset just after the `)` matching the `(` at `open`, skipping quoted strings. Unbalanced parentheses
 * skip only the `(`, so a typo cannot hide the rest of the template.
 */
function skipParentheses(html: string, open: number): number {
    let depth = 0;
    let quote: string | null = null;
    for (let i = open; i < html.length; i++) {
        const ch = html[i];
        if (quote) {
            if (ch === '\\') {
                // a block parameter is a TypeScript-like expression, where a backslash escapes the next character
                i++;
            } else if (ch === quote) {
                quote = null;
            }
        } else if (isQuote(ch)) {
            quote = ch;
        } else if (ch === '(') {
            depth++;
        } else if (ch === ')') {
            depth--;
            if (depth === 0) {
                return i + 1;
            }
        }
    }
    return open + 1;
}

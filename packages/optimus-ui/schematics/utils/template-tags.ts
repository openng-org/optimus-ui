export interface OpeningTag {
    /** Offset of the `<`. */
    start: number;
    /** Offset just after the closing `>`. */
    end: number;
    /** The tag name as written, e.g. `p-toast`. */
    name: string;
}

const TAG_NAME = /<([A-Za-z][^\s/>]*)/y;
const BLOCK_PARAMETERS = /@[A-Za-z]+(?:\s+if)?\s*\(/y;

/**
 * Finds every opening tag (`<name ...>` or `<name .../>`) of an Angular template in document order, reading the
 * template from the start the way the template parser does: a `<` only opens a tag in text, never inside an
 * attribute value of another tag, an interpolation (`{{ a<b }}`), control-flow block parameters (`@if (a<b)`) or
 * an `@let` expression. Callers then filter the tags by name, so tag-like text in an attribute value can neither
 * be rewritten nor hide a real tag that follows it.
 *
 * Inside a tag, quote state is tracked so a `>` inside a quoted attribute value doesn't end the tag. HTML
 * attribute values have no escapes, so a backslash is an ordinary character. Comments are scanned like text, so a
 * commented-out tag is still found, as before. An unclosed `{{`, `@let` or block parameter list skips only its
 * opening characters.
 */
export function findOpeningTags(html: string): OpeningTag[] {
    const tags: OpeningTag[] = [];
    let i = 0;

    while (i < html.length) {
        const ch = html[i];

        if (ch === '{' && html[i + 1] === '{') {
            const close = html.indexOf('}}', i + 2);
            i = close < 0 ? i + 2 : close + 2;
            continue;
        }

        if (ch === '@') {
            if (html.startsWith('@let', i) && /\s/.test(html[i + 4] ?? '')) {
                const close = html.indexOf(';', i);
                i = close < 0 ? i + 4 : close + 1;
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
            TAG_NAME.lastIndex = i;
            const tag = TAG_NAME.exec(html);
            if (tag) {
                const end = findTagEnd(html, i + tag[0].length);
                if (end < 0) {
                    // Unterminated tag: skip it rather than risk consuming the rest of the document.
                    i += tag[0].length;
                    continue;
                }
                tags.push({ start: i, end, name: tag[1] });
                i = end;
                continue;
            }
        }

        i++;
    }

    return tags;
}

/** Returns the offset just after the `>` that ends the tag whose attributes start at `from`, or -1. */
function findTagEnd(html: string, from: number): number {
    let quote: string | null = null;
    for (let i = from; i < html.length; i++) {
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
        } else if (ch === '"' || ch === "'" || ch === '`') {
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

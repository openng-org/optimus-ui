import * as ts from 'typescript';

/**
 * The position in the source file of the character at `offset` in the decoded value
 * (`literal.text`) of a string literal or a template literal without substitutions.
 *
 * The decoded value and the source text between the quotes differ in length wherever the literal
 * uses an escape sequence (`\n`, `\"`, `\u{1F600}`, ...), a line continuation (a backslash before a
 * line break), or, in a template literal, a CRLF or CR line break, which decodes to a single LF.
 * Offsets into the decoded value therefore cannot be added to the literal's start directly; doing
 * so would report the wrong source line for anything found in the decoded value.
 */
export function sourcePositionOfLiteralOffset(literal: ts.StringLiteralLike, sourceFile: ts.SourceFile, offset: number): number {
    const start = literal.getStart(sourceFile) + 1;
    const raw = sourceFile.text.slice(start, literal.getEnd() - 1);
    let rawIndex = 0;
    let decoded = 0;
    while (rawIndex < raw.length) {
        const [rawLength, decodedLength] = measureLiteralUnit(raw, rawIndex);
        // stop at the unit that produces the character, past any line continuation (which produces none) before it
        if (decoded >= offset && decodedLength > 0) {
            break;
        }
        rawIndex += rawLength;
        decoded += decodedLength;
    }
    return start + rawIndex;
}

/** The source length and decoded length (in UTF-16 code units) of the literal unit at `index`. */
function measureLiteralUnit(raw: string, index: number): [number, number] {
    const char = raw[index];
    if (char === '\r') {
        return raw[index + 1] === '\n' ? [2, 1] : [1, 1];
    }
    if (char !== '\\') {
        return [1, 1];
    }
    const next = raw[index + 1];
    switch (next) {
        case '\r':
            return raw[index + 2] === '\n' ? [3, 0] : [2, 0];
        case '\n':
        case ' ':
        case ' ':
            return [2, 0];
        case 'x':
            return [4, 1];
        case 'u': {
            if (raw[index + 2] !== '{') {
                return [6, 1];
            }
            const close = raw.indexOf('}', index + 3);
            if (close === -1) {
                return [2, 1];
            }
            const codePoint = parseInt(raw.slice(index + 3, close), 16);
            return [close - index + 1, codePoint > 0xffff ? 2 : 1];
        }
        default: {
            // legacy octal escapes in string literals: up to three digits when the first is 0-3, else up to two
            const octal = /^(?:[0-3][0-7]{0,2}|[4-7][0-7]?)/.exec(raw.slice(index + 1, index + 4));
            return [1 + (octal ? octal[0].length : 1), 1];
        }
    }
}

/**
 * Re-encodes `value` as the body of a string-literal-like node matching `node`'s original quote
 * style: a `NoSubstitutionTemplateLiteral` (backtick) is escaped for backticks, `\` and `${`; a
 * regular string literal is escaped for its own quote character (`'` or `"`, whichever `node` used)
 * plus `\` and line breaks. Pairs with `node.text`, which TypeScript already decodes for us — so a
 * round trip through `.text` and this function preserves the literal's real content exactly, unlike
 * slicing the raw source text (which still carries escapes like `\"`).
 */
export function encodeLiteralBody(node: ts.StringLiteralLike, value: string): string {
    if (ts.isNoSubstitutionTemplateLiteral(node)) {
        const escaped = value.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
        return `\`${escaped}\``;
    }
    const quote = node.getText()[0];
    const escaped = value.replace(/\\/g, '\\\\').replace(new RegExp(quote, 'g'), `\\${quote}`).replace(/\r/g, '\\r').replace(/\n/g, '\\n');
    return `${quote}${escaped}${quote}`;
}

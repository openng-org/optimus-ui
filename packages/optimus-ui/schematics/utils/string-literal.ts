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
    return sourcePositionsOfLiteralOffsets(literal, sourceFile, [offset])[0];
}

/**
 * `sourcePositionOfLiteralOffset` for several offsets, in one pass through the literal: the offsets are mapped in
 * ascending order, each continuing where the previous one stopped. Returns the positions in the order of `offsets`.
 */
export function sourcePositionsOfLiteralOffsets(literal: ts.StringLiteralLike, sourceFile: ts.SourceFile, offsets: readonly number[]): number[] {
    const start = literal.getStart(sourceFile) + 1;
    const raw = sourceFile.text.slice(start, literal.getEnd() - 1);
    const positions = new Array<number>(offsets.length);
    let rawIndex = 0;
    let decoded = 0;
    for (const index of offsets.map((_, i) => i).sort((a, b) => offsets[a] - offsets[b])) {
        while (rawIndex < raw.length) {
            const [rawLength, decodedLength] = measureLiteralUnit(raw, rawIndex);
            // stop at the unit that produces the character, past any line continuation (which produces none) before it
            if (decoded >= offsets[index] && decodedLength > 0) {
                break;
            }
            rawIndex += rawLength;
            decoded += decodedLength;
        }
        positions[index] = start + rawIndex;
    }
    return positions;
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
 * Turns edits at offsets of the decoded value of `literal` (a string literal or a template literal without
 * substitutions) into edits of the source file. Only the replacement text is encoded for the literal's quote style
 * (escaping `\`, the quote and, in a string literal, line breaks; in a template literal, the backtick and `${`). The
 * rest of the literal keeps its escape sequences and line breaks (CRLF too) as written.
 */
export function literalSourceEdits(literal: ts.StringLiteralLike, sourceFile: ts.SourceFile, edits: readonly LiteralEdit[]): LiteralEdit[] {
    const quote = sourceFile.text[literal.getStart(sourceFile)];
    const encode = (value: string): string =>
        ts.isNoSubstitutionTemplateLiteral(literal) ? value.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') : value.replace(/\\/g, '\\\\').replace(new RegExp(quote, 'g'), `\\${quote}`).replace(/\r/g, '\\r').replace(/\n/g, '\\n');
    const positions = sourcePositionsOfLiteralOffsets(
        literal,
        sourceFile,
        edits.flatMap((edit) => [edit.start, edit.end])
    );
    return edits.map((edit, i) => ({ start: positions[2 * i], end: positions[2 * i + 1], replacement: encode(edit.replacement) }));
}

export interface LiteralEdit {
    start: number;
    end: number;
    replacement: string;
}

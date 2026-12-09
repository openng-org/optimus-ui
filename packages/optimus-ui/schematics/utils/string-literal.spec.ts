import * as ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { sourcePositionOfLiteralOffset, sourcePositionsOfLiteralOffsets } from './string-literal';

/** Parses `const x = <literal>;` and returns the source position of each decoded offset of `marker`. */
const positionOf = (literal: string, marker: string): { position: number; expected: number } => {
    const text = `const x = ${literal};`;
    const sourceFile = ts.createSourceFile('x.ts', text, ts.ScriptTarget.Latest, true);
    const statement = sourceFile.statements[0] as ts.VariableStatement;
    const initializer = statement.declarationList.declarations[0].initializer as ts.StringLiteralLike;
    return { position: sourcePositionOfLiteralOffset(initializer, sourceFile, initializer.text.indexOf(marker)), expected: text.indexOf(marker) };
};

describe('sourcePositionOfLiteralOffset', () => {
    it.each([
        ['a literal without escapes', `'<p>MARK</p>'`],
        ['escaped quotes and backslashes', `'a\\'b\\\\c MARK'`],
        ['an escaped newline', `'\\n<p>MARK</p>'`],
        ['hex and unicode escapes', `'\\x41\\u0042 MARK'`],
        ['a code point escape outside the BMP', `'\\u{1F600} MARK'`],
        ['a legacy octal escape', `'\\101\\0 MARK'`],
        ['a line continuation', `'a\\\nMARK'`],
        ['a line continuation with CRLF', `'a\\\r\nMARK'`],
        ['a template literal with LF line breaks', '`\n<p>\nMARK</p>`'],
        ['a template literal with CRLF line breaks', '`\r\n<p>\r\nMARK</p>`'],
        ['a template literal with CR line breaks', '`\r<p>\rMARK</p>`'],
        ['an escaped dollar and backtick in a template literal', '`\\${a}\\` MARK`']
    ])('maps an offset after %s', (_, literal) => {
        const { position, expected } = positionOf(literal, 'MARK');
        expect(position).toBe(expected);
    });
});

describe('sourcePositionsOfLiteralOffsets', () => {
    it('maps unsorted and repeated offsets in one pass like the single-offset mapping', () => {
        const text = 'const x = `a\\x41\r\nb\\\r\nc\\u{1F600}d\\`e`;';
        const sourceFile = ts.createSourceFile('x.ts', text, ts.ScriptTarget.Latest, true);
        const initializer = (sourceFile.statements[0] as ts.VariableStatement).declarationList.declarations[0].initializer as ts.StringLiteralLike;
        const offsets = [initializer.text.length, 3, 0, 3, 7, 1, 5];
        expect(sourcePositionsOfLiteralOffsets(initializer, sourceFile, offsets)).toEqual(offsets.map((offset) => sourcePositionOfLiteralOffset(initializer, sourceFile, offset)));
    });
});

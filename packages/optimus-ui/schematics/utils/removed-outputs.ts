import * as ts from 'typescript';

import { encodeLiteralBody } from './string-literal';
import { editTag, findOpeningTags, removeAttributeEdit } from './template-tags';

interface Edit {
    start: number;
    end: number;
    replacement: string;
}

export interface RemovalResult {
    text: string;
    changed: boolean;
    removed: string[];
}

/**
 * Removes `(name)="..."` event bindings, and their canonical form `on-name="..."`, for the given
 * output names from an HTML fragment (a
 * standalone template file or the body of an inline component template), on any element: an
 * output can come from a directive (e.g. `pMenubarSub` on a plain `<ul>`), not only from a
 * component selector. Bindings are found through Angular's template parser (see
 * `findOpeningTags`), so text that only looks like a binding (in another attribute's value, in
 * element text or in a comment) is never removed. The whitespace in front of a removed binding is
 * removed with it, so no gap is left between the surrounding attributes.
 */
export function removeBindings(html: string, names: readonly string[]): RemovalResult {
    const bindings = new Map<string, string>(
        names.flatMap((name) => [
            [`(${name})`, name],
            [`on-${name}`, name]
        ])
    );
    const removed: string[] = [];
    const edits: Edit[] = [];
    for (const tag of findOpeningTags(html)) {
        const tagEdits: Edit[] = [];
        for (const attribute of tag.attributes) {
            const name = bindings.get(attribute.name);
            if (name !== undefined) {
                tagEdits.push(removeAttributeEdit(html, tag, attribute, { allWhitespace: true }));
                removed.push(name);
            }
        }
        if (tagEdits.length > 0) {
            edits.push({ start: tag.start, end: tag.end, replacement: editTag(html, tag, tagEdits) });
        }
    }
    let text = html;
    for (const edit of edits.sort((x, y) => y.start - x.start)) {
        text = text.slice(0, edit.start) + edit.replacement + text.slice(edit.end);
    }
    return { text, changed: removed.length > 0, removed };
}

/**
 * Same removal, applied only inside the `template: \`...\`` string literal of an `@Component`
 * decorator in a TypeScript source file — mirrors utils/primeflex.ts's translateTypeScript so
 * unrelated string literals elsewhere in the file are never touched.
 */
export function removeBindingsInTypeScript(fileName: string, text: string, names: readonly string[]): RemovalResult {
    const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const edits: Edit[] = [];
    const removed: string[] = [];

    const visit = (node: ts.Node): void => {
        if (ts.isPropertyAssignment(node) && isTemplateProperty(node) && isInsideDecorator(node)) {
            const initializer = node.initializer;
            if (ts.isStringLiteralLike(initializer)) {
                // the decoded value, not the source text: escapes like `\"` would confuse the template parser
                const result = removeBindings(initializer.text, names);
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

/**
 * Finds references to the given (removed) output names that a binding-removal pass does not
 * rewrite automatically: TypeScript property access (e.g. `.subscribe(...)`/`.emit(...)` on a
 * queried/injected component instance) and object-literal properties of the same name (config
 * callbacks that mirrored the output, e.g. `OverlayOptions.onAnimationStart`). Returns the
 * 1-based line number of each reference found.
 */
export function findLeftoversInTypeScript(fileName: string, text: string, names: readonly string[]): number[] {
    const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const targetNames = new Set(names);
    const lines: number[] = [];

    const record = (node: ts.Node): void => {
        lines.push(sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1);
    };

    const visit = (node: ts.Node): void => {
        if (ts.isPropertyAccessExpression(node) && targetNames.has(node.name.text)) {
            record(node);
        } else if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) && isTargetPropertyName(node.name, targetNames)) {
            record(node);
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return lines;
}

function isTemplateProperty(node: ts.PropertyAssignment): boolean {
    const name = node.name;
    return (ts.isIdentifier(name) || ts.isStringLiteral(name)) && name.text === 'template';
}

function isInsideDecorator(node: ts.Node): boolean {
    let current: ts.Node | undefined = node.parent;
    while (current) {
        if (ts.isDecorator(current)) {
            return true;
        }
        current = current.parent;
    }
    return false;
}

function isTargetPropertyName(name: ts.PropertyName, targetNames: ReadonlySet<string>): boolean {
    return (ts.isIdentifier(name) || ts.isStringLiteral(name)) && targetNames.has(name.text);
}

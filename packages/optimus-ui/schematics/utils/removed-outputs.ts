import * as ts from 'typescript';

import { isDirectComponentTemplateProperty } from './component-decorator';
import { literalSourceEdits } from './string-literal';
import { applyEdits, type Edit, findOpeningTags, type OpeningTag, removeAttributeEdit } from './template-tags';

export interface RemovalResult {
    text: string;
    changed: boolean;
    removed: string[];
}

/**
 * Removes `(name)="..."` event bindings, and their canonical form `on-name="..."`, for the given
 * output names from an HTML fragment (a standalone template file or the body of an inline
 * component template), on the elements that match one of `selectors`: an element name
 * (`p-overlay`) or an attribute (`[pMenubarSub]`, which also matches `[pMenubarSub]="..."` and
 * `bind-pMenubarSub`), since an output can come from a directive on a plain element. Other
 * elements keep their bindings: the same output names are still live elsewhere (the menu subs of
 * ContextMenu/MegaMenu/PanelMenu/TieredMenu, ToastItem), and may be on the user's own components.
 * Bindings are found through Angular's template parser (see
 * `findOpeningTags`), so text that only looks like a binding (in another attribute's value, in
 * element text or in a comment) is never removed. The whitespace in front of a removed binding is
 * removed with it, so no gap is left between the surrounding attributes.
 */
export function removeBindings(html: string, names: readonly string[], selectors: readonly string[]): RemovalResult {
    const { edits, removed } = findBindingEdits(html, names, selectors);
    return { text: applyEdits(html, edits), changed: edits.length > 0, removed };
}

function findBindingEdits(html: string, names: readonly string[], selectors: readonly string[]): { edits: Edit[]; removed: string[] } {
    const bindings = new Map<string, string>(
        names.flatMap((name) => [
            [`(${name})`, name],
            [`on-${name}`, name]
        ])
    );
    const removed: string[] = [];
    const edits: Edit[] = [];
    for (const tag of findOpeningTags(html)) {
        if (!selectors.some((selector) => matchesSelector(tag, selector))) {
            continue;
        }
        for (const attribute of tag.attributes) {
            const name = bindings.get(attribute.name);
            if (name !== undefined) {
                edits.push(removeAttributeEdit(html, tag, attribute, { allWhitespace: true }));
                removed.push(name);
            }
        }
    }
    return { edits, removed };
}

/**
 * Same removal, applied only inside the `template` string literal that is a direct member of the
 * `@Component(...)` metadata in a TypeScript source file, so unrelated string literals elsewhere in
 * the file (a `template` in a provider's `useValue`, or in another decorator) are never touched.
 *
 * Uses `initializer.text` — TypeScript's own decoded value of the string literal — rather than
 * slicing the raw source text between its quotes, since the raw text still carries the literal's
 * original escape sequences (e.g. `\"`), which Angular's template parser would misread. The edits
 * made in the decoded value are mapped back into the literal by `literalSourceEdits`, so the rest of
 * the literal keeps its escapes and line breaks as written.
 */
export function removeBindingsInTypeScript(fileName: string, text: string, names: readonly string[], selectors: readonly string[]): RemovalResult {
    const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const edits: Edit[] = [];
    const removed: string[] = [];

    const visit = (node: ts.Node): void => {
        if (ts.isPropertyAssignment(node) && isDirectComponentTemplateProperty(node)) {
            const initializer = node.initializer;
            if (ts.isStringLiteralLike(initializer)) {
                const result = findBindingEdits(initializer.text, names, selectors);
                if (result.edits.length > 0) {
                    edits.push(...literalSourceEdits(initializer, sourceFile, result.edits));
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
    return { text: applyEdits(text, edits), changed: true, removed };
}

/** A function or method that takes a member name as a string, and the index of that argument. */
export interface NameArgumentCall {
    name: string;
    argument: number;
    /** When set, only calls made on this object match: `Reflect.get(...)`, not any `get(...)`. */
    receiver?: string;
}

/**
 * Calls that name a member of the object they are given, in spies and stubs (`spyOn(obj, 'name')`,
 * `vi.spyOn`/`jest.spyOn`, `spyOnProperty`, `sinon.stub`/`sinon.spy`/`sinon.replace`,
 * `jest.replaceProperty`) and in reflection (`Reflect.get/set/has/deleteProperty/defineProperty/
 * getOwnPropertyDescriptor`, `Object.defineProperty/getOwnPropertyDescriptor`).
 */
export const MEMBER_NAME_CALLS: readonly NameArgumentCall[] = [
    { name: 'spyOn', argument: 1 },
    { name: 'spyOnProperty', argument: 1 },
    { name: 'stub', argument: 1 },
    { name: 'spy', argument: 1 },
    { name: 'replaceProperty', argument: 1 },
    { name: 'replace', argument: 1, receiver: 'sinon' },
    ...['get', 'set', 'has', 'deleteProperty', 'defineProperty', 'getOwnPropertyDescriptor'].map((name) => ({ name, argument: 1, receiver: 'Reflect' })),
    ...['defineProperty', 'getOwnPropertyDescriptor'].map((name) => ({ name, argument: 1, receiver: 'Object' }))
];

export interface LeftoverOptions {
    /**
     * Functions and methods that take a member name as a string (`setInput`, `inputBinding`,
     * `outputBinding`, `spyOn`): a call with one of the removed names as a string literal in that
     * argument is reported too.
     */
    nameArgumentCalls?: readonly NameArgumentCall[];
}

/**
 * Finds references to the given (removed) input/output names that a binding-removal pass does not
 * rewrite automatically: TypeScript property access (e.g. `.subscribe(...)`/`.emit(...)` on a
 * queried/injected component instance), element access with a string-literal key (`x['name']`),
 * object-literal properties, methods and accessors of the same name, including string-literal
 * computed keys (config callbacks that mirrored the output, e.g. `OverlayOptions.onAnimationStart`),
 * class fields of the same name (e.g. on a mock), object destructuring of the name
 * (`const { name } = x`, `const { name: alias } = x`, also in parameters), `'name' in x`, the
 * method names of `createSpyObj(..., ['name'])`, and calls listed in `options.nameArgumentCalls`
 * that pass the name as a string literal in the listed argument. Class methods and accessors are
 * not reported: apps commonly name their own event handlers after an output. A literal key or
 * argument is also recognized when wrapped in a type assertion, parentheses or a non-null
 * assertion (`'name' as never`). A key or argument that is not a literal (`x[key]`) cannot be
 * resolved statically and is not reported.
 * Returns the 1-based line numbers that hold a reference — the line of the name itself, also inside
 * a call chain split over several lines or behind a wrapper — each line once, in ascending order.
 */
export function findLeftoversInTypeScript(fileName: string, text: string, names: readonly string[], options: LeftoverOptions = {}): number[] {
    const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const targetNames = new Set(names);
    const nameArgumentCalls = options.nameArgumentCalls ?? [];
    const lines = new Set<number>();

    const record = (node: ts.Node | undefined): void => {
        if (node !== undefined) {
            lines.add(sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1);
        }
    };

    const visit = (node: ts.Node): void => {
        if (ts.isPropertyAccessExpression(node)) {
            record(targetNames.has(node.name.text) ? node.name : undefined);
        } else if (ts.isElementAccessExpression(node)) {
            record(targetNameLiteral(node.argumentExpression, targetNames));
        } else if (ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node) || ts.isPropertyDeclaration(node)) {
            record(targetPropertyName(node.name, targetNames));
        } else if ((ts.isMethodDeclaration(node) || ts.isGetAccessorDeclaration(node) || ts.isSetAccessorDeclaration(node)) && ts.isObjectLiteralExpression(node.parent)) {
            record(targetPropertyName(node.name, targetNames));
        } else if (ts.isBindingElement(node)) {
            record(targetBindingElementName(node, targetNames));
        } else if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.InKeyword) {
            record(targetNameLiteral(node.left, targetNames));
        } else if (ts.isCallExpression(node)) {
            record(targetNameArgument(node, nameArgumentCalls, targetNames));
            if (callee(node.expression).name === 'createSpyObj') {
                for (const argument of node.arguments) {
                    const list = skipOuterExpressions(argument);
                    if (ts.isArrayLiteralExpression(list)) {
                        list.elements.forEach((element) => record(targetNameLiteral(element, targetNames)));
                    }
                }
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return Array.from(lines).sort((a, b) => a - b);
}

/** Whether `tag` matches an element selector (`p-overlay`) or an attribute selector (`[pMenubarSub]`). */
function matchesSelector(tag: OpeningTag, selector: string): boolean {
    if (!selector.startsWith('[')) {
        return tag.name === selector;
    }
    const name = selector.slice(1, -1);
    return tag.attributes.some((attribute) => attribute.name === name || attribute.name === `[${name}]` || attribute.name === `bind-${name}`);
}

/** The node naming one of `targetNames` in a property name: the identifier, the string literal, or the literal of a computed key. */
function targetPropertyName(name: ts.PropertyName, targetNames: ReadonlySet<string>): ts.Node | undefined {
    if (ts.isComputedPropertyName(name)) {
        return targetNameLiteral(name.expression, targetNames);
    }
    return (ts.isIdentifier(name) || ts.isStringLiteral(name)) && targetNames.has(name.text) ? name : undefined;
}

/**
 * The string literal (or template literal without substitutions) naming one of `targetNames`,
 * also behind `as`, `<T>`, `satisfies`, `!` or parentheses (`'name' as never`).
 */
function targetNameLiteral(node: ts.Expression, targetNames: ReadonlySet<string>): ts.StringLiteralLike | undefined {
    const literal = skipOuterExpressions(node);
    return ts.isStringLiteralLike(literal) && targetNames.has(literal.text) ? literal : undefined;
}

function skipOuterExpressions(node: ts.Expression): ts.Expression {
    while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isTypeAssertionExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node)) {
        node = node.expression;
    }
    return node;
}

/**
 * The node naming one of `targetNames` when `element` destructures it from an object: `{ name }`,
 * `{ name: alias }`, `{ 'name': alias }`, `{ ['name']: alias }`. Rest elements and array
 * destructuring name no member.
 */
function targetBindingElementName(element: ts.BindingElement, targetNames: ReadonlySet<string>): ts.Node | undefined {
    if (!ts.isObjectBindingPattern(element.parent) || element.dotDotDotToken !== undefined) {
        return undefined;
    }
    const name = element.propertyName ?? element.name;
    return ts.isObjectBindingPattern(name) || ts.isArrayBindingPattern(name) ? undefined : targetPropertyName(name, targetNames);
}

/** The string literal in `call` that names one of `targetNames`, if `call` is one of `calls`. */
function targetNameArgument(call: ts.CallExpression, calls: readonly NameArgumentCall[], targetNames: ReadonlySet<string>): ts.StringLiteralLike | undefined {
    const { name, receiver } = callee(call.expression);
    for (const entry of calls) {
        if (entry.name === name && (entry.receiver === undefined || entry.receiver === receiver) && call.arguments.length > entry.argument) {
            const literal = targetNameLiteral(call.arguments[entry.argument], targetNames);
            if (literal !== undefined) {
                return literal;
            }
        }
    }
    return undefined;
}

/**
 * The name a call is made through, and the identifier it is called on, if any: `setInput` on `ref`
 * for `ref.setInput(...)`, `ref['setInput'](...)` and `(ref.setInput)(...)`; `spyOn` for
 * `spyOn(...)` and `(0, spyOn)(...)`.
 */
function callee(expression: ts.Expression): { name: string; receiver?: string } {
    expression = skipOuterExpressions(expression);
    if (ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.CommaToken) {
        return callee(expression.right);
    }
    if (ts.isIdentifier(expression)) {
        return { name: expression.text };
    }
    let name = '';
    if (ts.isPropertyAccessExpression(expression)) {
        name = expression.name.text;
    } else if (ts.isElementAccessExpression(expression)) {
        const key = skipOuterExpressions(expression.argumentExpression);
        name = ts.isStringLiteralLike(key) ? key.text : '';
    } else {
        return { name };
    }
    const object = skipOuterExpressions(expression.expression);
    return { name, receiver: ts.isIdentifier(object) ? object.text : undefined };
}

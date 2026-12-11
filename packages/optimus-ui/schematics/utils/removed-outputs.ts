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
}

/**
 * Calls that name a member of the object they are given: `spyOn(obj, 'name')`, `vi.spyOn(obj, 'name')`,
 * `spyOnProperty(obj, 'name')`, `sinon.stub(obj, 'name')`, `sinon.spy(obj, 'name')`,
 * `jest.replaceProperty(obj, 'name', value)`.
 */
export const SPY_CALLS: readonly NameArgumentCall[] = [
    { name: 'spyOn', argument: 1 },
    { name: 'spyOnProperty', argument: 1 },
    { name: 'stub', argument: 1 },
    { name: 'spy', argument: 1 },
    { name: 'replaceProperty', argument: 1 }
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
 * object-literal properties of the same name, including string-literal computed keys (config
 * callbacks that mirrored the output, e.g. `OverlayOptions.onAnimationStart`), object
 * destructuring of the name (`const { name } = x`, `const { name: alias } = x`, also in
 * parameters), and calls listed in `options.nameArgumentCalls` that pass the name as a string
 * literal in the listed argument. A literal key or argument is also recognized when wrapped in a
 * type assertion, parentheses or a non-null assertion (`'name' as never`). A key or argument that
 * is not a literal (`x[key]`) cannot be resolved statically and is not reported.
 * Returns the 1-based line numbers that hold a reference — the line of the name itself, also inside
 * a call chain split over several lines — each line once, in ascending order.
 */
export function findLeftoversInTypeScript(fileName: string, text: string, names: readonly string[], options: LeftoverOptions = {}): number[] {
    const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const targetNames = new Set(names);
    const nameArgumentCalls = options.nameArgumentCalls ?? [];
    const lines = new Set<number>();

    const record = (node: ts.Node): void => {
        lines.add(sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1);
    };

    const visit = (node: ts.Node): void => {
        if (ts.isPropertyAccessExpression(node) && targetNames.has(node.name.text)) {
            record(node.name);
        } else if (ts.isElementAccessExpression(node) && isTargetNameLiteral(node.argumentExpression, targetNames)) {
            record(node.argumentExpression);
        } else if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) && isTargetPropertyName(node.name, targetNames)) {
            record(node.name);
        } else if (ts.isBindingElement(node) && isTargetBindingElement(node, targetNames)) {
            record(node.propertyName ?? node.name);
        } else if (ts.isCallExpression(node)) {
            const argument = targetNameArgument(node, nameArgumentCalls, targetNames);
            if (argument !== undefined) {
                record(argument);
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

function isTargetPropertyName(name: ts.PropertyName, targetNames: ReadonlySet<string>): boolean {
    if (ts.isComputedPropertyName(name)) {
        return isTargetNameLiteral(name.expression, targetNames);
    }
    return (ts.isIdentifier(name) || ts.isStringLiteral(name)) && targetNames.has(name.text);
}

/**
 * Whether `node` is a string literal (or a template literal without substitutions) naming one of
 * `targetNames`, also behind `as`, `<T>`, `satisfies`, `!` or parentheses (`'name' as never`).
 */
function isTargetNameLiteral(node: ts.Expression, targetNames: ReadonlySet<string>): boolean {
    const literal = skipOuterExpressions(node);
    return ts.isStringLiteralLike(literal) && targetNames.has(literal.text);
}

function skipOuterExpressions(node: ts.Expression): ts.Expression {
    while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isTypeAssertionExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node)) {
        node = node.expression;
    }
    return node;
}

/**
 * Whether `element` destructures one of `targetNames` from an object: `{ name }`, `{ name: alias }`,
 * `{ 'name': alias }`, `{ ['name']: alias }`. Rest elements and array destructuring name no member.
 */
function isTargetBindingElement(element: ts.BindingElement, targetNames: ReadonlySet<string>): boolean {
    if (!ts.isObjectBindingPattern(element.parent) || element.dotDotDotToken !== undefined) {
        return false;
    }
    const name = element.propertyName ?? element.name;
    return !ts.isObjectBindingPattern(name) && !ts.isArrayBindingPattern(name) && isTargetPropertyName(name, targetNames);
}

/** The argument of `call` that names one of `targetNames` as a string literal, if `call` is one of `calls`. */
function targetNameArgument(call: ts.CallExpression, calls: readonly NameArgumentCall[], targetNames: ReadonlySet<string>): ts.Expression | undefined {
    const name = calleeName(call.expression);
    const entry = calls.find((candidate) => candidate.name === name && call.arguments.length > candidate.argument && isTargetNameLiteral(call.arguments[candidate.argument], targetNames));
    return entry === undefined ? undefined : call.arguments[entry.argument];
}

/**
 * The name a call is made through: `setInput` for `ref.setInput(...)`, `ref['setInput'](...)` and
 * `(ref.setInput)(...)`, `spyOn` for `spyOn(...)` and `(0, spyOn)(...)`.
 */
function calleeName(callee: ts.Expression): string {
    callee = skipOuterExpressions(callee);
    if (ts.isBinaryExpression(callee) && callee.operatorToken.kind === ts.SyntaxKind.CommaToken) {
        return calleeName(callee.right);
    }
    if (ts.isIdentifier(callee)) {
        return callee.text;
    }
    if (ts.isPropertyAccessExpression(callee)) {
        return callee.name.text;
    }
    if (ts.isElementAccessExpression(callee)) {
        const key = skipOuterExpressions(callee.argumentExpression);
        return ts.isStringLiteralLike(key) ? key.text : '';
    }
    return '';
}

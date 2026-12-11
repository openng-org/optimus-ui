import * as ts from 'typescript';

interface ComponentImportBindings {
    names: Set<string>;
    namespaces: Set<string>;
}

const bindingsCache = new WeakMap<ts.SourceFile, ComponentImportBindings>();

/**
 * The local names under which a source file imports Angular's `Component` decorator: named
 * imports, including aliases (`import { Component as NgComponent } from '@angular/core'`), and
 * namespace imports (`import * as ng from '@angular/core'`, used as `@ng.Component`).
 */
function getComponentImportBindings(sourceFile: ts.SourceFile): ComponentImportBindings {
    const cached = bindingsCache.get(sourceFile);
    if (cached) {
        return cached;
    }
    const bindings: ComponentImportBindings = { names: new Set(), namespaces: new Set() };
    for (const statement of sourceFile.statements) {
        if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier) || statement.moduleSpecifier.text !== '@angular/core') {
            continue;
        }
        const namedBindings = statement.importClause?.namedBindings;
        if (!namedBindings) {
            continue;
        }
        if (ts.isNamespaceImport(namedBindings)) {
            bindings.namespaces.add(namedBindings.name.text);
            continue;
        }
        for (const element of namedBindings.elements) {
            if ((element.propertyName ?? element.name).text === 'Component') {
                bindings.names.add(element.name.text);
            }
        }
    }
    bindingsCache.set(sourceFile, bindings);
    return bindings;
}

function bindingDeclaresName(name: ts.BindingName, text: string): boolean {
    if (ts.isIdentifier(name)) {
        return name.text === text;
    }
    return name.elements.some((element) => !ts.isOmittedExpression(element) && bindingDeclaresName(element.name, text));
}

function variableListDeclaresName(list: ts.Node | undefined, text: string): boolean {
    return !!list && ts.isVariableDeclarationList(list) && list.declarations.some((declaration) => bindingDeclaresName(declaration.name, text));
}

function statementDeclaresName(statement: ts.Statement, text: string): boolean {
    if (ts.isVariableStatement(statement)) {
        return variableListDeclaresName(statement.declarationList, text);
    }
    if (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement) || ts.isEnumDeclaration(statement)) {
        return statement.name?.text === text;
    }
    return false;
}

/**
 * True when a `var` anywhere in `node` (hoisted to the enclosing function) declares `text`. Nested functions and
 * classes are skipped, also when `node` itself is one (an arrow function whose body is a class expression).
 */
function declaresHoistedVar(node: ts.Node, text: string): boolean {
    let found = false;
    const visit = (child: ts.Node): void => {
        if (found || ts.isFunctionLike(child) || ts.isClassLike(child)) {
            return;
        }
        if (ts.isVariableDeclarationList(child) && !(child.flags & ts.NodeFlags.BlockScoped) && child.declarations.some((declaration) => bindingDeclaresName(declaration.name, text))) {
            found = true;
            return;
        }
        ts.forEachChild(child, visit);
    };
    visit(node);
    return found;
}

/**
 * True when `text` is declared again between `node` and the top level of its file (a parameter, a
 * `var` of the enclosing function, a local variable, function or class, a named function or class
 * expression, a declaration in any clause of an enclosing `switch`, a loop or catch binding), so it
 * no longer refers to the import.
 */
function isShadowed(node: ts.Node, text: string): boolean {
    let child: ts.Node = node;
    for (let scope: ts.Node | undefined = node.parent; scope && !ts.isSourceFile(scope); child = scope, scope = scope.parent) {
        if (ts.isFunctionLike(scope) && scope.parameters.some((parameter) => bindingDeclaresName(parameter.name, text))) {
            return true;
        }
        // the body's `var`s are not in scope for the parameter list (a default value, for example)
        if (ts.isFunctionLike(scope) && 'body' in scope && scope.body === child && declaresHoistedVar(scope.body, text)) {
            return true;
        }
        // the name of a class expression is not in scope for the decorators of that class
        if ((ts.isFunctionExpression(scope) || (ts.isClassExpression(scope) && !ts.isDecorator(child))) && scope.name?.text === text) {
            return true;
        }
        if ((ts.isBlock(scope) || ts.isModuleBlock(scope)) && scope.statements.some((statement) => statementDeclaresName(statement, text))) {
            return true;
        }
        if (ts.isCaseBlock(scope) && scope.clauses.some((clause) => clause.statements.some((statement) => statementDeclaresName(statement, text)))) {
            return true;
        }
        if ((ts.isForStatement(scope) || ts.isForOfStatement(scope) || ts.isForInStatement(scope)) && variableListDeclaresName(scope.initializer, text)) {
            return true;
        }
        if (ts.isCatchClause(scope) && scope.variableDeclaration && bindingDeclaresName(scope.variableDeclaration.name, text)) {
            return true;
        }
    }
    return false;
}

/**
 * True when `expression` (the callee of a decorator call) refers to Angular's `Component`: the
 * plain `Component` identifier, a local alias of it imported from `@angular/core`, or `Component`
 * accessed on a namespace import of `@angular/core`, in each case unless a local declaration
 * shadows the name. The plain identifier is accepted whatever module it comes from, so a
 * `Component` re-exported through an app's own barrel still counts.
 */
export function isComponentDecoratorExpression(expression: ts.LeftHandSideExpression): boolean {
    const bindings = getComponentImportBindings(expression.getSourceFile());
    if (ts.isIdentifier(expression)) {
        return (expression.text === 'Component' || bindings.names.has(expression.text)) && !isShadowed(expression, expression.text);
    }
    return ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.expression) && expression.name.text === 'Component' && bindings.namespaces.has(expression.expression.text) && !isShadowed(expression, expression.expression.text);
}

/**
 * Strips the parentheses and `as` casts around a decorator argument, the same wrappers Angular's
 * compiler strips before it requires an object literal: `@Component(({ ... }))` and
 * `@Component({ ... } as any)` compile like `@Component({ ... })`. Other wrappers (`satisfies`,
 * `<any>`, `!`) are kept, because the compiler rejects them.
 */
function unwrapMetadataExpression(expression: ts.Expression): ts.Expression {
    while (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression)) {
        expression = expression.expression;
    }
    return expression;
}

/**
 * True when `objectLiteral` is the metadata of a `@Component(...)` decorator: its first argument,
 * directly or inside the parentheses and `as` casts that Angular's compiler strips.
 */
export function isComponentMetadataLiteral(objectLiteral: ts.ObjectLiteralExpression): boolean {
    let argument: ts.Node = objectLiteral;
    while (ts.isParenthesizedExpression(argument.parent) || (ts.isAsExpression(argument.parent) && argument.parent.expression === argument)) {
        argument = argument.parent;
    }
    const call = argument.parent;
    return ts.isCallExpression(call) && call.arguments[0] === argument && ts.isDecorator(call.parent) && call.parent.expression === call && isComponentDecoratorExpression(call.expression);
}

/**
 * True only for a `template` property that is a *direct* member of the object literal passed to
 * `@Component(...)` (also under an alias or a namespace import of `@angular/core`) — not a
 * `template` property nested deeper in that same argument (e.g. inside a
 * `providers: [{ useValue: { template: ... } }]` entry), and not a `template` property belonging
 * to some other decorator whose argument shape happens to also have one.
 */
export function isDirectComponentTemplateProperty(node: ts.PropertyAssignment): boolean {
    const name = node.name;
    if (!(ts.isIdentifier(name) || ts.isStringLiteral(name)) || name.text !== 'template') {
        return false;
    }
    return ts.isObjectLiteralExpression(node.parent) && isComponentMetadataLiteral(node.parent);
}

/**
 * Finds the inline `template` members of `@Component(...)` decorators (also under an alias or a
 * namespace import) that the template-rewriting migrations cannot scan: a shorthand `template`
 * member, or a `template` property whose initializer is not a plain string literal (a constant
 * reference, a concatenation, a template literal with substitutions, ...). Angular's compiler
 * resolves these forms at build time, but the migrations only read string literals.
 *
 * Spread members, computed keys and a decorator argument that is not an object literal are not
 * reported: the Angular compiler ignores spread and computed members when it reads the metadata
 * and rejects a non-literal argument, so a template supplied that way does not build. Only a
 * `template` that is a direct member of the object literal passed to `@Component(...)` counts;
 * parentheses and `as` casts around that literal are looked through, as the compiler does. The
 * template-rewriting migrations use the same scope (`isDirectComponentTemplateProperty`).
 * Detection is purely syntactic: identifiers are never resolved and expressions are never
 * evaluated. Returns the 1-based line on which each reported `template` member starts.
 */
export function findNonLiteralComponentTemplates(fileName: string, text: string): number[] {
    // Every form of the decorator (plain, aliased import, namespace access) spells `Component`.
    if (!text.includes('Component')) {
        return [];
    }
    const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const lines: number[] = [];
    const visit = (node: ts.Node): void => {
        if (ts.isDecorator(node) && ts.isCallExpression(node.expression) && isComponentDecoratorExpression(node.expression.expression)) {
            const argument = node.expression.arguments[0];
            const metadata = argument === undefined ? undefined : unwrapMetadataExpression(argument);
            const unscannable = metadata !== undefined && ts.isObjectLiteralExpression(metadata) ? metadata.properties.find(isUnscannableTemplateMember) : undefined;
            if (unscannable) {
                lines.push(sourceFile.getLineAndCharacterOfPosition(unscannable.getStart(sourceFile)).line + 1);
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return lines;
}

/**
 * Finds the inline `template` string literals that the template-rewriting migrations scan (a direct member of the
 * metadata of a `@Component(...)` decorator, see `isDirectComponentTemplateProperty`) whose decoded value matches
 * `predicate`. Returns the 1-based line on which each matching `template` member starts.
 */
export function findComponentTemplateLiterals(fileName: string, text: string, predicate: (template: string) => boolean): number[] {
    if (!text.includes('Component')) {
        return [];
    }
    const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const lines: number[] = [];
    const visit = (node: ts.Node): void => {
        if (ts.isPropertyAssignment(node) && isDirectComponentTemplateProperty(node) && ts.isStringLiteralLike(node.initializer) && predicate(node.initializer.text)) {
            lines.push(sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1);
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return lines;
}

function isUnscannableTemplateMember(member: ts.ObjectLiteralElementLike): boolean {
    if (!ts.isPropertyAssignment(member) && !ts.isShorthandPropertyAssignment(member)) {
        return false;
    }
    const name = member.name;
    if (!(ts.isIdentifier(name) || ts.isStringLiteral(name)) || name.text !== 'template') {
        return false;
    }
    return ts.isShorthandPropertyAssignment(member) || !ts.isStringLiteralLike(member.initializer);
}

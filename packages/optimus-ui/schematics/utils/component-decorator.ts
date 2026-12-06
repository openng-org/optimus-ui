import * as ts from 'typescript';

interface ComponentImportBindings {
    names: Set<string>;
    namespaces: Set<string>;
    /** True when the local name `Component` is imported from a module other than `@angular/core`. */
    foreignComponent: boolean;
}

const bindingsCache = new WeakMap<ts.SourceFile, ComponentImportBindings>();

/**
 * The local names under which a source file imports Angular's `Component` decorator: named
 * imports, including aliases (`import { Component as NgComponent } from '@angular/core'`), and
 * namespace imports (`import * as ng from '@angular/core'`, used as `@ng.Component`). Also notes
 * whether the bare name `Component` is bound to another library's export (e.g. a Vue or Stencil
 * `Component` decorator), in which case it does not refer to Angular's.
 */
function getComponentImportBindings(sourceFile: ts.SourceFile): ComponentImportBindings {
    const cached = bindingsCache.get(sourceFile);
    if (cached) {
        return cached;
    }
    const bindings: ComponentImportBindings = { names: new Set(), namespaces: new Set(), foreignComponent: false };
    for (const statement of sourceFile.statements) {
        if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) {
            continue;
        }
        const importClause = statement.importClause;
        const namedBindings = importClause?.namedBindings;
        if (statement.moduleSpecifier.text !== '@angular/core') {
            const importsComponent =
                importClause?.name?.text === 'Component' ||
                (namedBindings !== undefined && ts.isNamespaceImport(namedBindings) && namedBindings.name.text === 'Component') ||
                (namedBindings !== undefined && ts.isNamedImports(namedBindings) && namedBindings.elements.some((element) => element.name.text === 'Component'));
            bindings.foreignComponent ||= importsComponent;
            continue;
        }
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
 * True when `expression` (the callee of a decorator call) refers to Angular's `Component`: a local
 * name or alias of it imported from `@angular/core`, `Component` accessed on a namespace import of
 * `@angular/core`, or the plain `Component` identifier unless the file imports that name from
 * another module, in each case unless a local declaration shadows the name.
 */
export function isComponentDecoratorExpression(expression: ts.LeftHandSideExpression): boolean {
    const bindings = getComponentImportBindings(expression.getSourceFile());
    if (ts.isIdentifier(expression)) {
        return (bindings.names.has(expression.text) || (expression.text === 'Component' && !bindings.foreignComponent)) && !isShadowed(expression, expression.text);
    }
    return ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.expression) && expression.name.text === 'Component' && bindings.namespaces.has(expression.expression.text) && !isShadowed(expression, expression.expression.text);
}

/**
 * Finds the places in `@Component(...)` decorators (also under an alias or a namespace import)
 * where an inline template may be supplied in a form the template-rewriting migrations cannot
 * scan. The rewriters only handle a `template` property, written as a plain name or a string key
 * directly in the object literal passed to `@Component(...)`, whose initializer is a string literal.
 * A decorator is reported when it has:
 * - a `template` property whose initializer is not a string literal (a constant reference, a
 *   concatenation, a template literal with substitutions, ...), or a shorthand `template` member
 * - a computed key that is `'template'` or cannot be known statically
 * - a spread member, which may carry a `template`
 * - an argument that is not an object literal (`@Component(CONFIG)`)
 *
 * remove-dead-outputs rewrites `template` properties in a wider scope (any decorator, at any
 * depth); outside `@Component` this detector stays silent. Detection is purely syntactic:
 * identifiers are never resolved and expressions are never evaluated. Returns one 1-based line per
 * reported decorator: the line of its first unscannable member, or of its argument.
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
            const metadata = node.expression.arguments[0];
            const unscannable = metadata === undefined ? undefined : ts.isObjectLiteralExpression(metadata) ? metadata.properties.find(isUnscannableTemplateMember) : metadata;
            if (unscannable) {
                lines.push(sourceFile.getLineAndCharacterOfPosition(unscannable.getStart(sourceFile)).line + 1);
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return lines;
}

function isUnscannableTemplateMember(member: ts.ObjectLiteralElementLike): boolean {
    if (ts.isSpreadAssignment(member)) {
        return true;
    }
    if (!ts.isPropertyAssignment(member) && !ts.isShorthandPropertyAssignment(member)) {
        return false;
    }
    const name = member.name;
    if (ts.isComputedPropertyName(name)) {
        const key = name.expression;
        return ts.isStringLiteralLike(key) ? key.text === 'template' : !ts.isNumericLiteral(key);
    }
    if (!(ts.isIdentifier(name) || ts.isStringLiteral(name)) || name.text !== 'template') {
        return false;
    }
    return ts.isShorthandPropertyAssignment(member) || !ts.isStringLiteralLike(member.initializer);
}

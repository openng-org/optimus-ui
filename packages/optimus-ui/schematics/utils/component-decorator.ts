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
 * True when `text` is declared again between `node` and the top level of its file (a parameter, a
 * local variable, function or class, a loop or catch binding), so it no longer refers to the import.
 */
function isShadowed(node: ts.Node, text: string): boolean {
    for (let scope: ts.Node | undefined = node.parent; scope && !ts.isSourceFile(scope); scope = scope.parent) {
        if (ts.isFunctionLike(scope) && scope.parameters.some((parameter) => bindingDeclaresName(parameter.name, text))) {
            return true;
        }
        if (ts.isFunctionExpression(scope) && scope.name?.text === text) {
            return true;
        }
        if ((ts.isBlock(scope) || ts.isModuleBlock(scope) || ts.isCaseClause(scope) || ts.isDefaultClause(scope)) && scope.statements.some((statement) => statementDeclaresName(statement, text))) {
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
 * shadows the name.
 */
export function isComponentDecoratorExpression(expression: ts.LeftHandSideExpression): boolean {
    const bindings = getComponentImportBindings(expression.getSourceFile());
    if (ts.isIdentifier(expression)) {
        return (expression.text === 'Component' || bindings.names.has(expression.text)) && !isShadowed(expression, expression.text);
    }
    return ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.expression) && expression.name.text === 'Component' && bindings.namespaces.has(expression.expression.text) && !isShadowed(expression, expression.expression.text);
}

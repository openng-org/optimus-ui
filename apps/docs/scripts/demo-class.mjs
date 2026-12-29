import ts from 'typescript';

// Members that only feed the docs page
const DOC_ONLY_MEMBERS = new Set(['code', 'extFiles', 'routeFiles']);

// Initializers that say too little about the type. In strict mode `[]` would be `never[]` and `null` only `null`.
const LITERAL_TYPES = {
    [ts.SyntaxKind.ArrayLiteralExpression]: 'any[]',
    [ts.SyntaxKind.ObjectLiteralExpression]: 'any',
    [ts.SyntaxKind.NullKeyword]: 'any'
};

function walk(node, visit) {
    visit(node);
    ts.forEachChild(node, (child) => walk(child, visit));
}

/** Names read as `this.name` inside a node */
function thisReferences(node) {
    const names = new Set();

    walk(node, (n) => {
        if (ts.isPropertyAccessExpression(n) && n.expression.kind === ts.SyntaxKind.ThisKeyword) names.add(n.name.text);
    });

    return names;
}

/** `x` in `a.x`, `{ x: 1 }` or a member called `x`, which cannot refer to an import */
function isPropertyName(node) {
    const { parent } = node;

    return (ts.isPropertyAccessExpression(parent) || ts.isPropertyAssignment(parent) || ts.isClassElement(parent) || ts.isTypeElement(parent)) && parent.name === node;
}

function identifiers(node) {
    const names = new Set();

    walk(node, (n) => {
        if (ts.isIdentifier(n) && !isPropertyName(n)) names.add(n.text);
    });

    return names;
}

/** Identifiers that nothing in the code declares, so they have to come from an import */
function undeclaredIdentifiers(code) {
    const sourceFile = ts.createSourceFile('demo.ts', code, ts.ScriptTarget.Latest, true);
    const host = { ...ts.createCompilerHost({}), getSourceFile: (name) => (name === 'demo.ts' ? sourceFile : undefined) };
    const checker = ts.createProgram(['demo.ts'], { noLib: true, noResolve: true, types: [] }, host).getTypeChecker();
    const names = new Set();

    walk(sourceFile, (n) => {
        if (!ts.isIdentifier(n) || isPropertyName(n)) return;
        const symbol = ts.isShorthandPropertyAssignment(n.parent) ? checker.getShorthandAssignmentValueSymbol(n.parent) : checker.getSymbolAtLocation(n);

        if (!symbol?.declarations?.length) names.add(n.text);
    });

    return names;
}

/** Named imports by path, and the names of the other forms (default, `* as x`, `a as b`), which are not copied */
function readImports(sourceFile) {
    const imports = new Map();
    const unsupported = new Set();

    for (const { importClause, moduleSpecifier } of sourceFile.statements.filter(ts.isImportDeclaration)) {
        const bindings = importClause?.namedBindings;

        if (importClause?.name) unsupported.add(importClause.name.text);
        if (bindings && ts.isNamespaceImport(bindings)) unsupported.add(bindings.name.text);

        for (const { name, propertyName } of bindings?.elements ?? []) {
            if (propertyName) unsupported.add(name.text);
            else imports.set(name.text, moduleSpecifier.text);
        }
    }

    return { imports, unsupported };
}

function modifiersText(node) {
    return (ts.getModifiers(node) ?? []).map((modifier) => `${modifier.getText()} `).join('');
}

/** `private cd: ChangeDetectorRef` in a constructor becomes `private cd = inject(ChangeDetectorRef);` */
function injectedParameter(parameter) {
    const injectDecorator = (ts.getDecorators(parameter) ?? []).map((d) => d.expression).find((e) => ts.isCallExpression(e) && e.expression.getText() === 'Inject');
    const token = injectDecorator ? injectDecorator.arguments[0].getText() : parameter.type?.getText();

    return { name: parameter.name.getText(), text: `${modifiersText(parameter)}${parameter.name.getText()} = inject(${token});`, node: parameter, isInjection: true };
}

function isInjectCall(node) {
    return !!node && ts.isCallExpression(node) && node.expression.getText() === 'inject';
}

function field(property) {
    const literalType = !property.type && property.initializer && LITERAL_TYPES[property.initializer.kind];
    const name = property.name.getText();
    const text = literalType ? `${modifiersText(property)}${name}: ${literalType} = ${property.initializer.getText()};` : property.getText();

    return { name, text, node: property, isInjection: isInjectCall(property.initializer), isEmpty: !property.initializer };
}

/** Providers listed in `@Component`, as written */
function readProviders(componentDecorator) {
    const metadata = componentDecorator.expression.arguments[0];
    const providers = metadata.properties.find((p) => p.name?.getText() === 'providers')?.initializer;

    if (!providers) return [];

    return (ts.isArrayLiteralExpression(providers) ? [...providers.elements] : [providers]).map((e) => e.getText());
}

/**
 * Read the parts of a doc component that belong in its demo: the class members, the declarations above the
 * class and the imports they use. Members are copied from the syntax tree, so their text stays as written.
 *
 * @param {string} content source of the doc file
 * @param {object} options
 * @param {string} options.template template of the demo, to know which members it uses
 * @param {(path: string) => boolean} options.isAvailable whether the demo project can import from a path
 * @throws if the demo needs something that cannot be copied
 */
export function extractDemoClass(content, { template = '', isAvailable = () => true } = {}) {
    const sourceFile = ts.createSourceFile('doc.ts', content, ts.ScriptTarget.Latest, true);
    const componentDecoratorOf = (node) => (ts.getDecorators(node) ?? []).find((d) => ts.isCallExpression(d.expression) && d.expression.expression.getText() === 'Component');
    const component = sourceFile.statements.find((s) => ts.isClassDeclaration(s) && componentDecoratorOf(s));

    if (!component) return null;

    const { imports, unsupported } = readImports(sourceFile);
    const isUnavailable = (name) => imports.has(name) && !isAvailable(imports.get(name));
    const constructorNode = component.members.find((m) => ts.isConstructorDeclaration(m) && m.body);
    const methods = component.members.filter((m) => ts.isMethodDeclaration(m) || ts.isAccessor(m));
    const candidates = [...(constructorNode?.parameters ?? []).map(injectedParameter), ...component.members.filter(ts.isPropertyDeclaration).map(field)];

    // Drop what the demo cannot have: docs data, and members built on something only the docs app provides
    const dropped = new Set(DOC_ONLY_MEMBERS);
    let fields = candidates;

    for (let count = -1; count !== fields.length;) {
        count = fields.length;
        fields = fields.filter(({ name, node }) => {
            const keep = !dropped.has(name) && ![...identifiers(node)].some(isUnavailable) && ![...thisReferences(node)].some((reference) => dropped.has(reference));

            if (!keep) dropped.add(name);

            return keep;
        });
    }

    // `loadDemoData` is called by the docs page when the demo becomes visible. The demo does that in `ngOnInit`.
    const ngOnInit = methods.find((m) => m.name.getText() === 'ngOnInit') ?? methods.find((m) => m.name.getText() === 'loadDemoData');
    const constructorBody = constructorNode?.body.statements.length ? constructorNode.body : null;
    const otherMethods = methods.filter((m) => m !== ngOnInit);

    // Drop injected values and empty fields that nothing in the demo uses
    const used = new Set(template.match(/[$\w-]+/g)); // with `-`, so `p-table` is not a use of `table`

    for (const node of [ngOnInit, constructorBody, ...otherMethods, ...fields.map((f) => f.node)]) {
        if (node) thisReferences(node).forEach((name) => used.add(name));
    }

    fields = fields.filter((f) => used.has(f.name) || !(f.isInjection || f.isEmpty));

    const methodNames = new Set(otherMethods.map((m) => m.name.getText()));
    const interfaces = component.heritageClauses?.filter((c) => c.token === ts.SyntaxKind.ImplementsKeyword).flatMap((c) => c.types.map((t) => t.getText())) ?? [];
    const implemented = [...(ngOnInit ? ['OnInit'] : []), ...interfaces.filter((name) => name !== 'OnInit' && methodNames.has(`ng${name}`))];
    const declarations = sourceFile.statements.filter((s) => !ts.isImportDeclaration(s) && !ts.isClassDeclaration(s)).map((s) => s.getText());

    // The hook has to be public, so only `async` is copied
    const isAsync = ngOnInit?.modifiers?.some((m) => m.kind === ts.SyntaxKind.AsyncKeyword);
    const sections = [
        fields.map((f) => `    ${f.text}`).join('\n'),
        constructorBody && `    constructor() ${constructorBody.getText()}`,
        ngOnInit && `    ${isAsync ? 'async ' : ''}ngOnInit() ${ngOnInit.body.getText()}`,
        ...otherMethods.map((m) => `    ${m.getText()}`)
    ];
    const body = sections.filter(Boolean).join('\n\n');
    const providers = readProviders(componentDecoratorOf(component));

    // Resolve imports from the emitted code, so nothing unused is imported. The class has no name, as a name could hide an import.
    const classCode = `${declarations.join('\n')}\nexport default class {\n${body}\n}`;
    const undeclaredInClass = undeclaredIdentifiers(classCode);
    const undeclared = undeclaredIdentifiers(`${classCode}\n[${providers.join(', ')}];`);
    const usedNames = [...new Set([...undeclared, ...implemented])];

    // Fail here instead of writing a demo that does not compile
    const parameters = (constructorNode?.parameters ?? []).map((p) => p.name.getText());
    const references = [ngOnInit, constructorBody, ...otherMethods, ...fields.map((f) => f.node)].filter(Boolean).flatMap((node) => [...thisReferences(node)]);
    const classNames = sourceFile.statements.filter(ts.isClassDeclaration).map((s) => s.name?.text);
    const problems = [
        ...usedNames.filter((name) => unsupported.has(name)).map((name) => `the import of '${name}' is not a plain named import`),
        ...usedNames.filter(isUnavailable).map((name) => `'${name}' does not exist in the demo project`),
        ...usedNames.filter((name) => classNames.includes(name)).map((name) => `the class '${name}' of the doc file is not copied`),
        ...[...new Set(references)].filter((name) => dropped.has(name)).map((name) => `'this.${name}' is used, but the demo does not have it`),
        ...parameters.filter((name) => undeclaredInClass.has(name)).map((name) => `the constructor reads '${name}' without 'this.'`)
    ];

    if (problems.length > 0) throw new Error(`Cannot copy the class to a demo: ${problems.join('; ')}`);

    const usedImports = new Map(usedNames.filter((name) => imports.has(name)).map((name) => [name, imports.get(name)]));

    // The source may use the constructor instead of `inject`, and may leave out `implements OnInit`
    if (usedNames.includes('inject')) usedImports.set('inject', '@angular/core');
    if (ngOnInit) usedImports.set('OnInit', '@angular/core');

    return { body, declarations, implemented, imports: usedImports, providers };
}

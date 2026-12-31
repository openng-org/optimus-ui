import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractDemoClass } from './demo-class.mjs';

function extract(members, { imports = '', implemented = '', providers = '', ...options } = {}) {
    const content = `import { ChangeDetectorRef, Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MessageService } from '@openng/optimus-ui/api';
import { Table, TableModule } from '@openng/optimus-ui/table';
${imports}
@Component({ template: \`\`, providers: [${providers}] })
export class BasicDoc ${implemented} {
${members}
}`;

    return extractDemoClass(content, options);
}

describe('extractDemoClass', () => {
    it('keeps decorators, union types and multiline initializers', () => {
        const { body, imports } = extract(
            `    @ViewChild('dt') dt!: Table;

    position: 'left' | 'right' = 'left';

    tabs = [
        { title: 'One' }
    ];`,
            { template: '#dt' }
        );

        assert.equal(
            body,
            `    @ViewChild('dt') dt!: Table;
    position: 'left' | 'right' = 'left';
    tabs: any[] = [
        { title: 'One' }
    ];`
        );
        assert.equal(imports.get('Table'), '@openng/optimus-ui/table');
        assert.equal(imports.get('ViewChild'), '@angular/core');
        assert.equal(imports.has('TableModule'), false);
    });

    it('keeps fields declared after the constructor', () => {
        const { body } = extract(`    constructor() {}

    visible: boolean = false;`);

        assert.equal(body, '    visible: boolean = false;');
    });

    it('injects the constructor parameters that the demo uses', () => {
        const { body, imports } = extract(
            `    constructor(
        private cd: ChangeDetectorRef,
        public messageService: MessageService,
        @Inject(DOCUMENT) private document: Document
    ) {}

    show() {
        this.document.title = '{';
        this.cd.markForCheck();
    }`,
            { imports: "import { DOCUMENT } from '@angular/common';" }
        );

        assert.equal(
            body,
            `    private cd = inject(ChangeDetectorRef);
    private document = inject(DOCUMENT);

    show() {
        this.document.title = '{';
        this.cd.markForCheck();
    }`
        );
        assert.equal(imports.get('inject'), '@angular/core');
        assert.equal(imports.has('MessageService'), false);
    });

    it('does not read part of a tag name as a used member', () => {
        const { body } = extract('    table: Table;', { template: '<p-table />' });

        assert.equal(body, '');
    });

    it('drops docs data and the members that depend on the docs app', () => {
        const { body, imports } = extract(
            `    configService = inject(AppConfigService);

    themeEffect = effect(() => this.configService.theme());

    label: string = 'Save';

    code: Code = { typescript: '' };`,
            {
                imports: `import { AppConfigService } from '@/service/appconfigservice';
import { Code } from '@/domain/code';`,
                isAvailable: (path) => !path.startsWith('@/')
            }
        );

        assert.equal(body, "    label: string = 'Save';");
        assert.deepEqual([...imports], []);
    });

    it('turns loadDemoData into ngOnInit', () => {
        const { body, implemented, imports } = extract(`    loadDemoData() {
        this.items = [1];
    }

    items: number[];`);

        assert.equal(
            body,
            `    items: number[];

    ngOnInit() {
        this.items = [1];
    }`
        );
        assert.deepEqual(implemented, ['OnInit']);
        assert.equal(imports.get('OnInit'), '@angular/core');
    });

    it('keeps an async ngOnInit async, and makes it public', () => {
        const { body } = extract(`    protected async ngOnInit() {
        await fetch('/items');
    }`);

        assert.equal(
            body,
            `    async ngOnInit() {
        await fetch('/items');
    }`
        );
    });

    it('does not read a local name as an import or a constructor parameter', () => {
        const { body, imports } = extract(
            `    constructor(private cd: ChangeDetectorRef) {
        [1].forEach((cd) => console.log({ cd }));
        this.cd.markForCheck();
    }

    setTheme(Aura: string) {
        return Aura;
    }`,
            { imports: "import Aura from '@openng/optimus-ui-themes/aura';" }
        );

        assert.match(body, /private cd = inject\(ChangeDetectorRef\);/);
        assert.match(body, /setTheme\(Aura: string\)/);
        assert.deepEqual([...imports.keys()].sort(), ['ChangeDetectorRef', 'inject']);
    });

    it('fails when the demo needs something that cannot be copied', () => {
        const options = {
            imports: `import Aura from '@openng/optimus-ui-themes/aura';
import { Button as Btn } from '@openng/optimus-ui/button';
import * as utils from '@openng/optimus-ui/utils';
import { AppConfigService } from '@/service/appconfigservice';`,
            isAvailable: (path) => !path.startsWith('@/')
        };

        assert.throws(() => extract('    theme = Aura;', options), /import of 'Aura' is not a plain named import/);
        assert.throws(() => extract('    type = Btn;', options), /import of 'Btn' is not a plain named import/);
        assert.throws(() => extract('    id = utils.uuid();', options), /import of 'utils' is not a plain named import/);
        assert.throws(() => extract('    toggle(service: AppConfigService) {}', options), /'AppConfigService' does not exist in the demo project/);
        assert.throws(() => extract('    config = inject(AppConfigService);\n\n    toggle() {\n        this.config.toggle();\n    }', options), /'this.config' is used, but the demo does not have it/);
        assert.throws(() => extract('    constructor(private cd: ChangeDetectorRef) {\n        cd.markForCheck();\n    }'), /constructor reads 'cd' without 'this.'/);
    });

    it('does not confuse an import called Demo with the class it analyzes', () => {
        const members = `    select(demo: Demo) {
        return demo.selector;
    }`;
        const imports = "import { Demo } from '@/domain/democode';";

        assert.equal(extract(members, { imports }).imports.get('Demo'), '@/domain/democode');
        assert.throws(() => extract(members, { imports, isAvailable: (path) => !path.startsWith('@/') }), /'Demo' does not exist in the demo project/);
    });

    it('fails when a provider cannot be copied', () => {
        const options = {
            imports: `import { Foo as Bar } from '@openng/optimus-ui/api';
import { AppConfigService } from '@/service/appconfigservice';

class LocalService {}
`,
            isAvailable: (path) => !path.startsWith('@/')
        };

        assert.throws(() => extract('', { ...options, providers: 'Bar' }), /import of 'Bar' is not a plain named import/);
        assert.throws(() => extract('', { ...options, providers: 'AppConfigService' }), /'AppConfigService' does not exist in the demo project/);
        assert.throws(() => extract('', { ...options, providers: 'LocalService' }), /the class 'LocalService' of the doc file is not copied/);
        assert.throws(() => extract('', { ...options, providers: '{ provide: MessageService, useClass: LocalService }' }), /the class 'LocalService' of the doc file is not copied/);
    });

    it('copies providers that are not a plain name', () => {
        const { imports, providers } = extract('', { imports: "const TOKEN = 'token';\n", providers: 'MessageService, { provide: TOKEN, useValue: 1 }' });

        assert.deepEqual(providers, ['MessageService', '{ provide: TOKEN, useValue: 1 }']);
        assert.deepEqual([...imports.keys()], ['MessageService']);
    });

    it('puts injected parameters first and keeps the order of the other fields', () => {
        const { body } = extract(`    token = MessageService;

    service = inject(this.token);

    constructor(private cd: ChangeDetectorRef) {
        this.service.clear();
        this.cd.markForCheck();
    }`);

        assert.deepEqual(body.split('\n').slice(0, 3), ['    private cd = inject(ChangeDetectorRef);', '    token = MessageService;', '    service = inject(this.token);']);
    });

    it('does not read a provider as a constructor parameter', () => {
        const { providers } = extract(
            `    constructor(private token: MessageService) {
        this.token.clear();
    }`,
            { imports: "import { token } from '@openng/optimus-ui/api';", providers: 'token' }
        );

        assert.deepEqual(providers, ['token']);
    });

    it('keeps providers that are listed twice', () => {
        const provider = "{ provide: 'token', useValue: 1, multi: true }";

        assert.deepEqual(extract('', { providers: `${provider}, ${provider}` }).providers, [provider, provider]);
    });

    it('keeps accessors, empty methods, async methods and implemented hooks', () => {
        const members = `    get size(): number {
        return 1;
    }

    empty() {}

    async load(url: string): Promise<void> {
        await fetch(url);
    }

    ngOnDestroy() {
        this.empty();
    }`;
        const { body, implemented, imports } = extract(members, { imports: "import { OnDestroy } from '@angular/core';", implemented: 'implements OnInit, OnDestroy' });

        assert.equal(body, members);
        assert.deepEqual(implemented, ['OnDestroy']);
        assert.equal(imports.get('OnDestroy'), '@angular/core');
    });

    it('returns the interfaces above the class and the providers', () => {
        const { declarations, imports, providers } = extractDemoClass(`import { Component } from '@angular/core';
import { MessageService } from '@openng/optimus-ui/api';
import { Product } from '@/domain/product';

interface Row {
    product: Product;
}

@Component({ template: \`\`, providers: [MessageService] })
export class BasicDoc {}`);

        assert.deepEqual(declarations, ['interface Row {\n    product: Product;\n}']);
        assert.deepEqual(providers, ['MessageService']);
        assert.deepEqual([...imports.keys()].sort(), ['MessageService', 'Product']);
    });

    it('returns null without a component', () => {
        assert.equal(extractDemoClass('export class Plain {}'), null);
    });
});

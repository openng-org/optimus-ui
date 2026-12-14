import { describe, expect, it } from 'vitest';
import { createAppTree, createMigrationRunner } from './helpers';

describe('remove-dead-outputs', () => {
    describe('Overlay onAnimationStart/onAnimationDone', () => {
        it('removes an (onAnimationStart) binding from a standalone template file', async () => {
            const runner = createMigrationRunner();
            const tree = createAppTree({
                '/src/app/app.html': `<p-overlay [visible]="visible" (onAnimationStart)="onStart($event)" (onShow)="onShow()">content</p-overlay>\n`
            });
            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            const html = result.readContent('/src/app/app.html');
            expect(html).not.toContain('onAnimationStart');
            expect(html).toContain('(onShow)="onShow()"');
            expect(html).toContain('<p-overlay [visible]="visible" (onShow)="onShow()">content</p-overlay>');
        });

        it('removes an (onAnimationDone) binding, single- or double-quoted', async () => {
            const runner = createMigrationRunner();
            const tree = createAppTree({
                '/src/app/app.html': `<p-overlay (onAnimationDone)='onDone($event)'></p-overlay>\n`
            });
            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            expect(result.readContent('/src/app/app.html')).toBe(`<p-overlay></p-overlay>\n`);
        });

        it('removes both bindings inside an inline component template', async () => {
            const runner = createMigrationRunner();
            const tree = createAppTree({
                '/src/app/card.component.ts':
                    `import { Component } from '@angular/core';\n` +
                    '@Component({\n' +
                    "    selector: 'app-card',\n" +
                    '    template: `<p-overlay (onAnimationStart)="a()" (onAnimationDone)="b()" [visible]="true"></p-overlay>`\n' +
                    '})\n' +
                    `export class CardComponent {\n` +
                    `    a() {}\n` +
                    `    b() {}\n` +
                    `}\n`
            });
            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            const ts = result.readContent('/src/app/card.component.ts');
            expect(ts).not.toContain('onAnimationStart');
            expect(ts).not.toContain('onAnimationDone');
            expect(ts).toContain('<p-overlay [visible]="true"></p-overlay>');
            // The (now-orphaned) handler methods are left in place — removing dead template
            // bindings is safe, but deciding whether the handler code is still needed is not.
            expect(ts).toContain('a() {}');
            expect(ts).toContain('b() {}');
        });

        it('reports a leftover for a programmatic .subscribe() call, without modifying the file', async () => {
            const runner = createMigrationRunner();
            const content =
                `import { Component, ViewChild } from '@angular/core';\n` +
                `import { Overlay } from '@openng/optimus-ui/overlay';\n\n` +
                `@Component({ selector: 'app-x', template: '' })\n` +
                `export class XComponent {\n` +
                `    @ViewChild(Overlay) overlay!: Overlay;\n\n` +
                `    ngAfterViewInit() {\n` +
                `        this.overlay.onAnimationStart.subscribe((e) => console.log(e));\n` +
                `    }\n` +
                `}\n`;
            const tree = createAppTree({ '/src/app/x.component.ts': content });

            const warnings: string[] = [];
            runner.logger.subscribe((entry) => {
                if (entry.level === 'warn') {
                    warnings.push(entry.message);
                }
            });

            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            expect(result.readContent('/src/app/x.component.ts')).toBe(content);
            const combined = warnings.join('\n');
            expect(combined).toContain('Overlay onAnimationStart/onAnimationDone');
            expect(combined).toContain('pick the right one');
            expect(combined).toContain('still a live output of ToastItem (p-toastItem)');
            expect(combined).toContain('Toast, Image, Popover and DynamicDialog');
            expect(combined).not.toMatch(/ $/m);
            expect(combined).toContain('/src/app/x.component.ts:9');
        });

        it('reports string-literal element accesses and outputBinding() calls, without modifying the file', async () => {
            const runner = createMigrationRunner();
            const content =
                `import { Component, outputBinding, ViewChild } from '@angular/core';\n` +
                `import { Overlay } from '@openng/optimus-ui/overlay';\n\n` +
                `@Component({ selector: 'app-x', template: '' })\n` +
                `export class XComponent {\n` +
                `    @ViewChild(Overlay) overlay!: Overlay;\n\n` +
                `    ngAfterViewInit() {\n` +
                `        this.overlay['onAnimationStart'].subscribe((e) => console.log(e));\n` +
                `        const bindings = [outputBinding('onAnimationDone', () => {})];\n` +
                `        console.log(bindings);\n` +
                `    }\n` +
                `}\n`;
            const tree = createAppTree({ '/src/app/x.component.ts': content });

            const warnings: string[] = [];
            runner.logger.subscribe((entry) => {
                if (entry.level === 'warn') {
                    warnings.push(entry.message);
                }
            });

            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            expect(result.readContent('/src/app/x.component.ts')).toBe(content);
            const combined = warnings.join('\n');
            expect(combined).toContain('/src/app/x.component.ts:9');
            expect(combined).toContain('/src/app/x.component.ts:10');
            expect(combined).not.toContain('/src/app/x.component.ts:11');
        });

        it('reports object destructuring and spies of a removed output', async () => {
            const runner = createMigrationRunner();
            const content =
                `import { Overlay } from '@openng/optimus-ui/overlay';\n\n` +
                `export function check(overlay: Overlay) {\n` +
                `    const { onAnimationStart } = overlay;\n` +
                `    vi.spyOn(overlay, 'onAnimationDone');\n` +
                `    vi.spyOn(overlay, 'onShow');\n` +
                `    return onAnimationStart;\n` +
                `}\n`;
            const tree = createAppTree({ '/src/app/check.ts': content });

            const warnings: string[] = [];
            runner.logger.subscribe((entry) => {
                if (entry.level === 'warn') {
                    warnings.push(entry.message);
                }
            });

            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            expect(result.readContent('/src/app/check.ts')).toBe(content);
            const combined = warnings.join('\n');
            expect(combined).toContain('/src/app/check.ts:4');
            expect(combined).toContain('/src/app/check.ts:5');
            expect(combined).not.toContain('/src/app/check.ts:6');
            expect(combined).not.toContain('/src/app/check.ts:7');
        });

        it('reports triggerEventHandler() calls and lists a line with several references once', async () => {
            const runner = createMigrationRunner();
            const content =
                `import { DebugElement } from '@angular/core';\n` +
                `import { Overlay } from '@openng/optimus-ui/overlay';\n\n` +
                `export function check(overlayDe: DebugElement, overlay: Overlay) {\n` +
                `    overlayDe.triggerEventHandler('onAnimationStart', {});\n` +
                `    overlayDe.triggerEventHandler('click', {});\n` +
                `    overlay['onAnimationDone'] = overlay.onAnimationDone;\n` +
                `}\n`;
            const tree = createAppTree({ '/src/app/check.ts': content });

            const warnings: string[] = [];
            runner.logger.subscribe((entry) => {
                if (entry.level === 'warn') {
                    warnings.push(entry.message);
                }
            });

            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            expect(result.readContent('/src/app/check.ts')).toBe(content);
            const combined = warnings.join('\n');
            expect(combined).toContain('Found 2 line(s) with references');
            expect(combined).toContain('/src/app/check.ts:5');
            expect(combined).not.toContain('/src/app/check.ts:6');
            expect(combined.split('/src/app/check.ts:7').length - 1).toBe(1);
        });

        it('reports the line of the removed name inside a call chain split over several lines', async () => {
            const runner = createMigrationRunner();
            const content =
                `import { ComponentFixture } from '@angular/core/testing';\n` +
                `import { By } from '@angular/platform-browser';\n\n` +
                `export function check(fixture: ComponentFixture<unknown>) {\n` +
                `    fixture.debugElement\n` +
                `        .query(By.css('p-overlay'))\n` +
                `        .triggerEventHandler('onAnimationStart', {});\n` +
                `    fixture.componentInstance\n` +
                `        .overlay\n` +
                `        .onAnimationDone.subscribe();\n` +
                `}\n`;
            const tree = createAppTree({ '/src/app/check.ts': content });

            const warnings: string[] = [];
            runner.logger.subscribe((entry) => {
                if (entry.level === 'warn') {
                    warnings.push(entry.message);
                }
            });

            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            expect(result.readContent('/src/app/check.ts')).toBe(content);
            const combined = warnings.join('\n');
            expect(combined).toContain('/src/app/check.ts:7');
            expect(combined).toContain('/src/app/check.ts:10');
            for (const line of [5, 6, 8, 9]) {
                expect(combined).not.toContain(`/src/app/check.ts:${line}`);
            }
        });

        it('reports a leftover for an OverlayOptions.onAnimationStart config callback', async () => {
            const runner = createMigrationRunner();
            const content = `export const overlayOptions = {\n    onAnimationStart: (e: unknown) => console.log(e),\n    onShow: () => {}\n};\n`;
            const tree = createAppTree({ '/src/app/options.ts': content });

            const warnings: string[] = [];
            runner.logger.subscribe((entry) => {
                if (entry.level === 'warn') {
                    warnings.push(entry.message);
                }
            });

            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            expect(result.readContent('/src/app/options.ts')).toBe(content);
            expect(warnings.join('\n')).toContain('/src/app/options.ts:2');
        });

        it('reports outputs metadata entries and mock fields, but not handler fields', async () => {
            const runner = createMigrationRunner();
            const content =
                `import { Directive, EventEmitter } from '@angular/core';\n\n` +
                `@Directive({\n` +
                `    selector: '[appFade]',\n` +
                `    outputs: ['onAnimationStart', 'onAnimationDone: fadeDone', 'other'],\n` +
                `    hostDirectives: [{ directive: Wrapper, outputs: [\n` +
                `        'onAnimationDone'\n` +
                `    ] }]\n` +
                `})\n` +
                `export class FadeDirective {\n` +
                `    onAnimationStart = new EventEmitter<void>();\n` +
                `    onAnimationDone = (event: AnimationEvent) => console.log(event);\n` +
                `    other = function () {};\n` +
                `}\n`;
            const tree = createAppTree({ '/src/app/fade.ts': content });

            const warnings: string[] = [];
            runner.logger.subscribe((entry) => {
                if (entry.level === 'warn') {
                    warnings.push(entry.message);
                }
            });

            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            expect(result.readContent('/src/app/fade.ts')).toBe(content);
            const combined = warnings.join('\n');
            for (const line of [5, 7, 11]) {
                expect(combined).toContain(`/src/app/fade.ts:${line}`);
            }
            for (const line of [6, 12, 13]) {
                expect(combined).not.toContain(`/src/app/fade.ts:${line}`);
            }
        });
    });

    describe('MenubarSub menuFocus/menuBlur/menuKeydown', () => {
        it('removes (menuFocus)/(menuBlur)/(menuKeydown) bindings from a hand-assembled <ul pMenubarSub>', async () => {
            const runner = createMigrationRunner();
            const tree = createAppTree({
                '/src/app/app.html': `<ul pMenubarSub [items]="items" (menuFocus)="onFocus($event)" (menuBlur)="onBlur($event)" (menuKeydown)="onKey($event)" (itemClick)="onItemClick($event)"></ul>\n`
            });
            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            const html = result.readContent('/src/app/app.html');
            expect(html).not.toContain('menuFocus');
            expect(html).not.toContain('menuBlur');
            expect(html).not.toContain('menuKeydown');
            expect(html).toContain('(itemClick)="onItemClick($event)"');
        });

        it('does not report programmatic references, since menuFocus/menuBlur/menuKeydown are still live on other menu subs', async () => {
            const runner = createMigrationRunner();
            const content =
                `import { Component, ViewChild } from '@angular/core';\n` +
                `import { ContextMenuSub } from '@openng/optimus-ui/contextmenu';\n` +
                `import { MenubarSub } from '@openng/optimus-ui/menubar';\n\n` +
                `@Component({ selector: 'app-x', template: '' })\n` +
                `export class XComponent {\n` +
                `    @ViewChild(MenubarSub) sub!: MenubarSub;\n` +
                `    @ViewChild(ContextMenuSub) contextSub!: ContextMenuSub;\n\n` +
                `    ngAfterViewInit() {\n` +
                `        this.sub.menuKeydown.subscribe((e) => console.log(e));\n` +
                `        spyOn(this.contextSub, 'menuFocus');\n` +
                `    }\n` +
                `}\n`;
            const tree = createAppTree({ '/src/app/x.component.ts': content });

            const warnings: string[] = [];
            runner.logger.subscribe((entry) => {
                if (entry.level === 'warn') {
                    warnings.push(entry.message);
                }
            });

            const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
            expect(result.readContent('/src/app/x.component.ts')).toBe(content);
            const combined = warnings.join('\n');
            expect(combined).not.toContain('MenubarSub menuFocus/menuBlur/menuKeydown');
            expect(combined).not.toContain('/src/app/x.component.ts');
        });
    });

    it('does not rewrite non-template string literals in TypeScript', async () => {
        const runner = createMigrationRunner();
        const content = `export const label = '(onAnimationStart)="x" (menuFocus)="y"';\n`;
        const tree = createAppTree({ '/src/app/config.ts': content });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/config.ts')).toBe(content);
    });

    it('does not touch node_modules or dist', async () => {
        const runner = createMigrationRunner();
        const content = `<p-overlay (onAnimationStart)="x()"></p-overlay>\n`;
        const tree = createAppTree({
            '/node_modules/pkg/tpl.html': content,
            '/dist/app/tpl.html': content
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/node_modules/pkg/tpl.html')).toBe(content);
        expect(result.readContent('/dist/app/tpl.html')).toBe(content);
    });

    it('reports a non-literal inline component template once, not once per output group', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { Component } from '@angular/core';\n\n` +
            `const TEMPLATE = '<p-overlay (onAnimationStart)="onStart($event)"></p-overlay>';\n\n` +
            `@Component({\n` +
            `    selector: 'app-x',\n` +
            `    template: TEMPLATE\n` +
            `})\n` +
            `export class XComponent {}\n`;
        const tree = createAppTree({ '/src/app/x.component.ts': content });
        const infos: string[] = [];
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'info') {
                infos.push(entry.message);
            } else if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/x.component.ts')).toBe(content);
        const combined = warnings.join('\n');
        expect(combined).toContain('could not be scanned');
        expect(combined).toContain('bindings of the removed outputs');
        expect(combined.split('/src/app/x.component.ts:7').length - 1).toBe(1);
        expect(infos.join('\n')).not.toContain('No bindings for the removed outputs were found to remove.');
    });

    it('reports nothing on a workspace with no usage of the removed outputs', async () => {
        const runner = createMigrationRunner();
        const infos: string[] = [];
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'info') {
                infos.push(entry.message);
            } else if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        await runner.runSchematic('remove-dead-outputs', {}, createAppTree());
        expect(infos.join('\n')).toContain('No bindings for the removed outputs were found to remove.');
        expect(warnings.join('\n')).toBe('');
    });

    it('leaves a binding in a commented-out tag alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<!-- <p-overlay (onAnimationStart)="a()"></p-overlay> -->\n<p-overlay (onAnimationStart)="a()"></p-overlay>\n`
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<!-- <p-overlay (onAnimationStart)="a()"></p-overlay> -->\n<p-overlay></p-overlay>\n`);
    });

    it('leaves a template that Angular cannot parse unchanged and reports it', async () => {
        // the opening tag is never terminated
        const html = `<p-overlay (onAnimationStart)="a()"\n<p-overlay (onAnimationDone)="b()"></p-overlay>\n`;
        const component = `import { Component } from '@angular/core';\n@Component({ selector: 'x', template: '<ul pMenubarSub (menuFocus)="f()"' })\nexport class X {}\n`;
        const runner = createMigrationRunner();
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        const tree = createAppTree({
            '/src/app/app.html': html,
            '/src/app/x.component.ts': component
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(html);
        expect(result.readContent('/src/app/x.component.ts')).toBe(component);
        expect(warnings).toEqual([
            "Found 2 template(s) that could not be scanned because Angular's template parser reports an error in them — fix the error, then check them manually for bindings of the removed outputs and delete them:",
            '  /src/app/app.html',
            '  /src/app/x.component.ts:2'
        ]);
    });

    it('leaves binding-like text inside another attribute value alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-overlay title='use (onAnimationStart)="a()"' (onAnimationDone)="b()"></p-overlay>\n`
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-overlay title='use (onAnimationStart)="a()"'></p-overlay>\n`);
    });

    it('leaves binding-like text in element content alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p>Bind (onAnimationStart)="a()" no more</p>\n`
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p>Bind (onAnimationStart)="a()" no more</p>\n`);
    });

    it('removes a binding with an unquoted value', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-overlay (onAnimationStart)=a()></p-overlay>\n`
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-overlay></p-overlay>\n`);
    });

    it('keeps the line break that ends a // comment in front of a removed binding', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-overlay // dead\n(onAnimationStart)="a()"></p-overlay>\n`
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-overlay // dead\n></p-overlay>\n`);
    });

    it('removes a binding from an inline template whose quotes are escaped in the string literal', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` + '@Component({\n' + "    selector: 'app-card',\n" + '    template: "<p-overlay title=\\"x\\" (onAnimationStart)=\\"a()\\"></p-overlay>"\n' + '})\n' + `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toContain('    template: "<p-overlay title=\\"x\\"></p-overlay>"\n');
    });

    it('removes the canonical on- form of a binding', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-overlay on-onAnimationStart="a()" (onShow)="s()"></p-overlay>\n<ul pMenubarSub on-menuFocus="f()"></ul>\n`
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-overlay (onShow)="s()"></p-overlay>\n<ul pMenubarSub></ul>\n`);
    });

    it('keeps the space in front of a removed binding that the next attribute directly follows', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': '<p-overlay (onAnimationStart)="a()"key="k"></p-overlay>\n'
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe('<p-overlay key="k"></p-overlay>\n');
    });

    it('keeps the CRLF line breaks and escapes of an inline template it edits', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                "import { Component } from '@angular/core';\r\n@Component({\r\n    selector: 'app-card',\r\n    template: `<p-overlay\r\n    (onAnimationStart)=\"a()\">\r\n<div>\\t</div></p-overlay>`\r\n})\r\nexport class CardComponent {}\r\n"
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toBe(
            "import { Component } from '@angular/core';\r\n@Component({\r\n    selector: 'app-card',\r\n    template: `<p-overlay>\r\n<div>\\t</div></p-overlay>`\r\n})\r\nexport class CardComponent {}\r\n"
        );
    });

    it('leaves bindings alone inside ngNonBindable, but removes them from the element that carries it', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html':
                `<div ngNonBindable>\n    <p-overlay (onAnimationStart)="a()"></p-overlay>\n    <ul [pMenubarSub]="items" on-menuKeydown="k()"></ul>\n</div>\n` +
                `<p-overlay ngNonBindable (onAnimationDone)="b()"><p-overlay (onAnimationStart)="a()"></p-overlay></p-overlay>\n` +
                `<p-overlay (onAnimationStart)="a()"></p-overlay>\n`
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(
            `<div ngNonBindable>\n    <p-overlay (onAnimationStart)="a()"></p-overlay>\n    <ul [pMenubarSub]="items" on-menuKeydown="k()"></ul>\n</div>\n` +
                `<p-overlay ngNonBindable><p-overlay (onAnimationStart)="a()"></p-overlay></p-overlay>\n` +
                `<p-overlay></p-overlay>\n`
        );
    });

    it('leaves bindings alone inside ngNonBindable in an inline component template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` +
                '@Component({\n' +
                "    selector: 'app-card',\n" +
                '    template: `<pre ngNonBindable><p-overlay (onAnimationDone)="b()"></p-overlay></pre><p-overlay (onAnimationDone)="b()"></p-overlay>`\n' +
                '})\n' +
                `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toContain('<pre ngNonBindable><p-overlay (onAnimationDone)="b()"></p-overlay></pre><p-overlay></p-overlay>');
    });

    it('removes bindings only from the elements that lost the outputs', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html':
                '<app-wrapper (onAnimationStart)="t()" on-menuFocus="f()"></app-wrapper>\n<ul pContextMenuSub (menuFocus)="f()"></ul>\n<p-menubarSub (menuBlur)="b()"></p-menubarSub>\n<ul [pMenubarSub]="items" (menuKeydown)="k()"></ul>\n'
        });
        const result = await runner.runSchematic('remove-dead-outputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe('<app-wrapper (onAnimationStart)="t()" on-menuFocus="f()"></app-wrapper>\n<ul pContextMenuSub (menuFocus)="f()"></ul>\n<p-menubarSub></p-menubarSub>\n<ul [pMenubarSub]="items"></ul>\n');
    });

    it('leaves a template string outside the component metadata alone', async () => {
        const source =
            `import { Component } from '@angular/core';\n` +
            '@Component({\n' +
            "    selector: 'app-card',\n" +
            '    template: `<p-overlay (onAnimationStart)="a()"></p-overlay>`,\n' +
            '    providers: [\n' +
            '        { provide: A, useValue: { template: "<p-overlay (onAnimationStart)=\\"a()\\"></p-overlay>" } },\n' +
            '        { provide: B, useValue: { template: \'<p-overlay (onAnimationDone)="b()"></p-overlay>\' } }\n' +
            '    ]\n' +
            '})\n' +
            'export class CardComponent {}\n' +
            '@Custom({ template: `<p-overlay (onAnimationStart)="c()"></p-overlay>` })\n' +
            'export class Other {}\n';
        const runner = createMigrationRunner();
        const result = await runner.runSchematic('remove-dead-outputs', {}, createAppTree({ '/src/app/card.component.ts': source }));
        expect(result.readContent('/src/app/card.component.ts')).toBe(source.replace('    template: `<p-overlay (onAnimationStart)="a()"></p-overlay>`', '    template: `<p-overlay></p-overlay>`'));
    });
});

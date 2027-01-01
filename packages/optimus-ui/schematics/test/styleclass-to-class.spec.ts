import { describe, expect, it } from 'vitest';
import { createAppTree, createMigrationRunner } from './helpers';
import { TEXT_BEFORE_LISTED_TAG_CASES } from './template-tag-cases';

const runWithWarnings = async (files: Record<string, string>): Promise<{ read: (path: string) => string; warnings: string }> => {
    const runner = createMigrationRunner();
    const warnings: string[] = [];
    runner.logger.subscribe((entry) => {
        if (entry.level === 'warn') {
            warnings.push(entry.message);
        }
    });
    const result = await runner.runSchematic('styleclass-to-class', {}, createAppTree(files));
    return { read: (path) => result.readContent(path), warnings: warnings.join('\n') };
};

describe('styleclass-to-class', () => {
    it('rewrites a static styleClass to class when there is no existing class attribute', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast styleClass="my-toast"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="my-toast"></p-toast>\n`);
    });

    it('merges a static styleClass into an existing static class attribute', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast class="existing" styleClass="my-toast"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="existing my-toast"></p-toast>\n`);
    });

    it('rewrites an unquoted static styleClass to a quoted class when there is no existing class attribute', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast styleClass=my-toast></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="my-toast"></p-toast>\n`);
    });

    it('merges a quoted static styleClass into an existing unquoted class attribute', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast class=existing styleClass="my-toast"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="existing my-toast"></p-toast>\n`);
    });

    it('merges an unquoted static styleClass into an existing quoted class attribute', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast class="existing" styleClass=my-toast></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="existing my-toast"></p-toast>\n`);
    });

    it('rewrites a bound [styleClass] to [class] when there is no existing class binding', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast [styleClass]="myClass"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast [class]="myClass"></p-toast>\n`);
    });

    it('rewrites an unquoted bound [styleClass] to a quoted [class] when there is no existing class binding', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast [styleClass]=myClass></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast [class]="myClass"></p-toast>\n`);
    });

    it('leaves [styleClass] in place and reports a conflict when [class] is already bound', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast [class]="otherClass" [styleClass]="myClass"></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
        expect(warnings.join('\n')).toContain('/src/app/app.html:1');
    });

    it('reports an inline template conflict at its source line in a CRLF file', async () => {
        const plain = 'import { Component } from \'@angular/core\';\r\n@Component({\r\n    template: `\r\n<p-toast class="x" [styleClass]="cls"></p-toast>`\r\n})\r\nexport class PlainComponent {}\r\n';
        const wrapped = 'import { Component } from \'@angular/core\';\r\n@Component(({\r\n    template: `\r\n<p-toast class="x" [styleClass]="cls"></p-toast>`\r\n}) as any)\r\nexport class WrappedComponent {}\r\n';
        const runner = createMigrationRunner();
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        await runner.runSchematic('styleclass-to-class', {}, createAppTree({ '/src/app/plain.component.ts': plain, '/src/app/wrapped.component.ts': wrapped }));
        const combined = warnings.join('\n');
        expect(combined).toContain('/src/app/plain.component.ts:4');
        expect(combined).toContain('/src/app/wrapped.component.ts:4');
        expect(combined).not.toContain('/src/app/plain.component.ts:3');
        expect(combined).not.toContain('/src/app/wrapped.component.ts:3');
    });

    it('reports an inline template conflict at the line of the tag after a line continuation', async () => {
        const plain = 'import { Component } from \'@angular/core\';\n@Component({\n    template: \'text \\\n<p-toast class="x" [styleClass]="cls"></p-toast>\'\n})\nexport class PlainComponent {}\n';
        const wrapped = plain.replace('@Component({', '@Component(({').replace('})\nexport', '}) as any)\nexport').replace('PlainComponent', 'WrappedComponent');
        const { warnings } = await runWithWarnings({ '/src/app/plain.component.ts': plain, '/src/app/wrapped.component.ts': wrapped });
        expect(warnings).toContain('/src/app/plain.component.ts:4');
        expect(warnings).toContain('/src/app/wrapped.component.ts:4');
        expect(warnings).not.toContain('/src/app/plain.component.ts:3');
        expect(warnings).not.toContain('/src/app/wrapped.component.ts:3');
    });

    it('reports an inline template conflict at its line in the rewritten file when an earlier template changes its line count', async () => {
        const source = `import { Component } from '@angular/core';

@Component(({
    selector: 'app-first',
    // the styleClass value appended to the class value is written with a real line break, one line more than before
    template: \`<p-toast class="a" styleClass="b\\nc"></p-toast>\`
}) as any)
export class FirstComponent {}

@Component({
    selector: 'app-second',
    template: 'first \\
second \\
<p-toast styleClass="c"></p-toast>'
})
export class SecondComponent {}

@Component({
    selector: 'app-third',
    template: '<p-toast class="x" [styleClass]="cls"></p-toast>'
})
export class ThirdComponent {}
`;
        const { read, warnings } = await runWithWarnings({ '/src/app/app.component.ts': source });
        const output = read('/src/app/app.component.ts');
        const conflictLine = output.split('\n').findIndex((line) => line.includes('[styleClass]="cls"')) + 1;
        expect(output).not.toBe(source);
        expect(conflictLine).not.toBe(source.split('\n').findIndex((line) => line.includes('[styleClass]="cls"')) + 1);
        expect(warnings).toContain(`/src/app/app.component.ts:${conflictLine}`);
    });

    it('reports an inline template conflict at its line when an earlier tag in the saved template was rewritten', async () => {
        const source = `import { Component } from '@angular/core';

@Component({
    selector: 'app-inline',
    template: \`<p-toast styleClass="a-long-static-class-that-the-rewrite-moves"></p-toast>
<p-toast class="x" [styleClass]="cls"></p-toast>\`
})
export class InlineComponent {}
`;
        const { read, warnings } = await runWithWarnings({ '/src/app/app.component.ts': source });
        const output = read('/src/app/app.component.ts');
        expect(output).toContain('<p-toast class="a-long-static-class-that-the-rewrite-moves"></p-toast>');
        expect(warnings).toContain('/src/app/app.component.ts:6');
        expect(warnings).not.toContain('/src/app/app.component.ts:5');
    });

    it('reports a template file conflict at its line in the rewritten file when an earlier rewrite removes a line break', async () => {
        const html = `<p-toast class="a"\nstyleClass="b"></p-toast>\n<p-toast class="x" [styleClass]="cls"></p-toast>\n`;
        const { read, warnings } = await runWithWarnings({ '/src/app/app.html': html });
        const output = read('/src/app/app.html');
        expect(output).toBe(`<p-toast class="a b"></p-toast>\n<p-toast class="x" [styleClass]="cls"></p-toast>\n`);
        expect(warnings).toContain('/src/app/app.html:2');
        expect(warnings).not.toContain('/src/app/app.html:3');
    });

    it('does not rewrite styleClass text that only appears inside a different attribute value', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast aria-label='styleClass="do not edit"'></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('does not touch styleClass on selectors outside MIGRATED_SELECTORS', async () => {
        const runner = createMigrationRunner();
        const content = `<p-button styleClass="my-button"></p-button>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('leaves styleClass alone inside ngNonBindable', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<div ngNonBindable>\n    <p-tag value="New" styleClass="highlight"></p-tag>\n</div>\n<p-tag value="Live" styleClass="highlight"></p-tag>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<div ngNonBindable>\n    <p-tag value="New" styleClass="highlight"></p-tag>\n</div>\n<p-tag value="Live" class="highlight"></p-tag>\n`);
    });

    it('leaves styleClass alone at any depth inside ngNonBindable, also in blocks, ICU cases and with a value on ngNonBindable', async () => {
        const runner = createMigrationRunner();
        const content =
            `<section ngNonBindable="">\n` +
            `    <div><p-toast [styleClass]="cls"></p-toast></div>\n` +
            `    @if (show) { <p-tag styleClass="a"></p-tag> }\n` +
            `    <span i18n>{count, plural, =1 {<p-tag styleClass="b"></p-tag>} other {x}}</span>\n` +
            `</section>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('rewrites styleClass on the element that carries ngNonBindable, which Angular still compiles', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tag ngNonBindable styleClass="highlight"><p-tag styleClass="inner"></p-tag></p-tag>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-tag ngNonBindable class="highlight"><p-tag styleClass="inner"></p-tag></p-tag>\n`);
    });

    it('does not report a conflict inside ngNonBindable', async () => {
        const html = `<div ngNonBindable><p-toast class="x" [styleClass]="cls"></p-toast></div>\n<p-toast styleClass="y"></p-toast>\n`;
        const { read, warnings } = await runWithWarnings({ '/src/app/app.html': html });
        expect(read('/src/app/app.html')).toBe(`<div ngNonBindable><p-toast class="x" [styleClass]="cls"></p-toast></div>\n<p-toast class="y"></p-toast>\n`);
        expect(warnings).not.toContain('/src/app/app.html');
    });

    it('leaves styleClass alone inside ngNonBindable in an inline component template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` +
                '@Component({\n' +
                "    selector: 'app-card',\n" +
                '    template: `<pre ngNonBindable><p-toast styleClass="demo"></p-toast></pre><p-toast styleClass="live"></p-toast>`\n' +
                '})\n' +
                `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toContain('<pre ngNonBindable><p-toast styleClass="demo"></p-toast></pre><p-toast class="live"></p-toast>');
    });

    it('rewrites styleClass inside an inline component template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` + '@Component({\n' + "    selector: 'app-card',\n" + '    template: `<p-toast styleClass="my-toast" [life]="3000"></p-toast>`\n' + '})\n' + `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        const ts = result.readContent('/src/app/card.component.ts');
        expect(ts).toContain('<p-toast class="my-toast" [life]="3000"></p-toast>');
        expect(ts).not.toContain('styleClass');
    });

    it('rewrites styleClass inside the inline template of a component whose decorator is imported under an alias', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts': `import { Component as NgComponent } from '@angular/core';\n@NgComponent({\n    selector: 'app-card',\n    template: \`<p-toast styleClass="my-toast"></p-toast>\`\n})\nexport class CardComponent {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toContain('<p-toast class="my-toast"></p-toast>');
    });

    it('rewrites styleClass inside the inline template of component metadata wrapped in parentheses or as casts', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/paren.component.ts': `import { Component } from '@angular/core';\n@Component(({ selector: 'app-paren', template: '<p-toast styleClass="my-toast"></p-toast>' }))\nexport class ParenComponent {}\n`,
            '/src/app/cast.component.ts': `import { Component } from '@angular/core';\n@Component({ selector: 'app-cast', template: '<p-toast styleClass="my-toast"></p-toast>' } as any)\nexport class CastComponent {}\n`,
            '/src/app/nested.component.ts': `import { Component } from '@angular/core';\n@Component((({ selector: 'app-nested', template: '<p-toast styleClass="my-toast"></p-toast>' }) as any))\nexport class NestedComponent {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        for (const path of ['/src/app/paren.component.ts', '/src/app/cast.component.ts', '/src/app/nested.component.ts']) {
            expect(result.readContent(path)).toContain('<p-toast class="my-toast"></p-toast>');
        }
    });

    it('rewrites styleClass inside the inline template of a component whose decorator is re-exported through an app barrel', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts': `import { Component } from '@shared/angular';\n@Component({\n    selector: 'app-card',\n    template: \`<p-toast styleClass="my-toast"></p-toast>\`\n})\nexport class CardComponent {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toContain('<p-toast class="my-toast"></p-toast>');
    });

    it('rewrites styleClass inside the inline template of a component decorated through a namespace import', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts': `import * as ng from '@angular/core';\n@ng.Component({\n    selector: 'app-card',\n    template: \`<p-toast styleClass="my-toast"></p-toast>\`\n})\nexport class CardComponent {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toContain('<p-toast class="my-toast"></p-toast>');
    });

    it('follows an alias or namespace inside a function, unless a local declaration shadows the name', async () => {
        const runner = createMigrationRunner();
        const nested = `import { Component as NgComponent } from '@angular/core';
export function createCard() {
    @NgComponent({ selector: 'app-card', template: \`<p-toast styleClass="my-toast"></p-toast>\` })
    class CardComponent {}
    return CardComponent;
}
`;
        const shadowedAlias = `import { Component as NgComponent } from '@angular/core';
export function createCard(NgComponent: (meta: object) => ClassDecorator) {
    @NgComponent({ selector: 'app-card', template: \`<p-toast styleClass="my-toast"></p-toast>\` })
    class CardComponent {}
    return CardComponent;
}
`;
        const shadowedNamespace = `import * as ng from '@angular/core';
export function createCard() {
    const ng = { Component: (meta: object): ClassDecorator => () => undefined };
    @ng.Component({ selector: 'app-card', template: \`<p-toast styleClass="my-toast"></p-toast>\` })
    class CardComponent {}
    return CardComponent;
}
`;
        // a named class expression, a var hoisted from a nested block, and a declaration in another case clause
        const classExpression = `import * as ng from '@angular/core';
export const Holder = class ng {
    static create() {
        @ng.Component({ selector: 'app-card', template: \`<p-toast styleClass="my-toast"></p-toast>\` })
        class CardComponent {}
        return CardComponent;
    }
};
`;
        const hoistedVar = `import { Component as NgComponent } from '@angular/core';
export function createCard(useLocal: boolean) {
    @NgComponent({ selector: 'app-card', template: \`<p-toast styleClass="my-toast"></p-toast>\` })
    class CardComponent {}
    if (useLocal) {
        var NgComponent = (meta: object): ClassDecorator => () => undefined;
    }
    return CardComponent;
}
`;
        const switchClause = `import * as ng from '@angular/core';
export function createCard(kind: string) {
    switch (kind) {
        case 'local':
            const ng = { Component: (meta: object): ClassDecorator => () => undefined };
            break;
        default: {
            @ng.Component({ selector: 'app-card', template: \`<p-toast styleClass="my-toast"></p-toast>\` })
            class CardComponent {}
            return CardComponent;
        }
    }
    return undefined;
}
`;
        const tree = createAppTree({
            '/src/app/nested.ts': nested,
            '/src/app/shadowed-alias.ts': shadowedAlias,
            '/src/app/shadowed-namespace.ts': shadowedNamespace,
            '/src/app/class-expression.ts': classExpression,
            '/src/app/hoisted-var.ts': hoistedVar,
            '/src/app/switch-clause.ts': switchClause
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/nested.ts')).toContain('<p-toast class="my-toast"></p-toast>');
        expect(result.readContent('/src/app/shadowed-alias.ts')).toBe(shadowedAlias);
        expect(result.readContent('/src/app/shadowed-namespace.ts')).toBe(shadowedNamespace);
        expect(result.readContent('/src/app/class-expression.ts')).toBe(classExpression);
        expect(result.readContent('/src/app/hoisted-var.ts')).toBe(hoistedVar);
        expect(result.readContent('/src/app/switch-clause.ts')).toBe(switchClause);
    });

    it('still rewrites a decorator that a var in a separate scope does not shadow', async () => {
        const runner = createMigrationRunner();
        // a var in the static block of a class expression that is an arrow function's body
        const arrowClass = `import * as ng from '@angular/core';
export const makeCard = () =>
    class {
        static {
            var ng = 0;
        }
        static create() {
            @ng.Component({ selector: 'app-card', template: \`<p-toast styleClass="my-toast"></p-toast>\` })
            class CardComponent {}
            return CardComponent;
        }
    };
`;
        // a var in the function body, while the decorator is in a default parameter value
        const defaultParameter = `import { Component as NgComponent } from '@angular/core';
export function createCard(
    make = () => {
        @NgComponent({ selector: 'app-card', template: \`<p-toast styleClass="my-toast"></p-toast>\` })
        class CardComponent {}
        return CardComponent;
    }
) {
    if (false) {
        var NgComponent = 0;
    }
    return make();
}
`;
        const tree = createAppTree({ '/src/app/arrow-class.ts': arrowClass, '/src/app/default-parameter.ts': defaultParameter });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/arrow-class.ts')).toContain('<p-toast class="my-toast"></p-toast>');
        expect(result.readContent('/src/app/default-parameter.ts')).toContain('<p-toast class="my-toast"></p-toast>');
    });

    it('does not rewrite a template property of a decorator aliased from another @angular/core export', async () => {
        const runner = createMigrationRunner();
        const content = `import { Directive as NgComponent } from '@angular/core';\n@NgComponent({\n    selector: '[appCard]',\n    template: \`<p-toast styleClass="my-toast"></p-toast>\`\n})\nexport class CardDirective {}\n`;
        const tree = createAppTree({ '/src/app/card.directive.ts': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/card.directive.ts')).toBe(content);
    });

    it('does not rewrite non-template string literals in TypeScript', async () => {
        const runner = createMigrationRunner();
        const content = `export const label = '<p-toast styleClass="x"></p-toast>';\n`;
        const tree = createAppTree({ '/src/app/config.ts': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/config.ts')).toBe(content);
    });

    it('rewrites styleClass inside a double-quoted inline template whose HTML attributes need escaped quotes', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` + '@Component({\n' + "    selector: 'app-card',\n" + '    template: "<p-toast styleClass=\\"my-toast\\" [life]=\\"3000\\"></p-toast>"\n' + '})\n' + `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        const ts = result.readContent('/src/app/card.component.ts');
        expect(ts).toContain('template: "<p-toast class=\\"my-toast\\" [life]=\\"3000\\"></p-toast>"');
        expect(ts).not.toContain('styleClass');
    });

    it('rewrites styleClass inside a single-quoted inline template whose HTML attributes need escaped quotes', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` + '@Component({\n' + "    selector: 'app-card',\n" + "    template: '<p-toast styleClass=\\'my-toast\\' [life]=\\'3000\\'></p-toast>'\n" + '})\n' + `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        const ts = result.readContent('/src/app/card.component.ts');
        expect(ts).toContain("template: '<p-toast class=\\'my-toast\\' [life]=\\'3000\\'></p-toast>'");
        expect(ts).not.toContain('styleClass');
    });

    it('does not rewrite a `template` property nested inside providers metadata', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { Component } from '@angular/core';\n` +
            '@Component({\n' +
            "    selector: 'app-card',\n" +
            "    template: '<p-toast></p-toast>',\n" +
            "    providers: [{ provide: 'TPL', useValue: { template: '<p-toast styleClass=\"x\"></p-toast>' } }]\n" +
            '})\n' +
            `export class CardComponent {}\n`;
        const tree = createAppTree({ '/src/app/card.component.ts': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toBe(content);
    });

    it('does not rewrite a `template` property belonging to a non-Component decorator', async () => {
        const runner = createMigrationRunner();
        const content = `function CustomDecorator(config: { template: string }) {\n` + '    return () => {};\n' + '}\n\n' + '@CustomDecorator({ template: \'<p-toast styleClass="x"></p-toast>\' })\n' + `export class NotAComponent {}\n`;
        const tree = createAppTree({ '/src/app/not-a-component.ts': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/not-a-component.ts')).toBe(content);
    });

    describe('non-literal inline templates', () => {
        const runWithLogs = async (files: Record<string, string>) => {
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
            const result = await runner.runSchematic('styleclass-to-class', {}, createAppTree(files));
            return { read: (path: string) => result.readContent(path), infos: infos.join('\n'), warnings: warnings.join('\n') };
        };

        const occurrences = (haystack: string, needle: string) => haystack.split(needle).length - 1;

        it('reports each non-literal or shorthand component template for manual review, without modifying the file', async () => {
            const files: Record<string, string> = {
                '/src/app/const.component.ts': `import { Component } from '@angular/core';

const TEMPLATE = '<p-toast [styleClass]="cls"></p-toast>';

@Component({
    selector: 'app-const',
    template: TEMPLATE
})
export class ConstComponent {}
`,
                '/src/app/imported.template.ts': `export const TEMPLATE = '<p-toast [styleClass]="cls"></p-toast>';\n`,
                '/src/app/imported.component.ts': `import { Component } from '@angular/core';
import { TEMPLATE } from './imported.template';

@Component({
    selector: 'app-imported',
    template: TEMPLATE
})
export class ImportedComponent {}
`,
                '/src/app/concat.component.ts': `import { Component } from '@angular/core';

@Component({
    selector: 'app-concat',
    template:
        '<p-toast ' + '[styleClass]="cls"></p-toast>'
})
export class ConcatComponent {}
`,
                '/src/app/substitution.component.ts': `import { Component } from '@angular/core';

const extra = '<span></span>';

@Component({
    selector: 'app-substitution',
    template: \`<p-toast [styleClass]="cls"></p-toast>\${extra}\`
})
export class SubstitutionComponent {}
`,
                '/src/app/shorthand.component.ts': `import { Component } from '@angular/core';

const template = '<p-toast [styleClass]="cls"></p-toast>';

@Component({ selector: 'app-shorthand', template })
export class ShorthandComponent {}
`,
                '/src/app/aliased.component.ts': `import { Component as NgComponent } from '@angular/core';

const TEMPLATE = '<p-toast [styleClass]="cls"></p-toast>';

@NgComponent({
    selector: 'app-aliased',
    template: TEMPLATE
})
export class AliasedComponent {}
`,
                '/src/app/several.component.ts': `import { Component } from '@angular/core';

const BASE = { selector: 'app-several' };
const TEMPLATE = '<p-toast [styleClass]="cls"></p-toast>';

@Component({
    ...BASE,
    template: TEMPLATE
})
export class SeveralComponent {}
`
            };
            const { read, infos, warnings } = await runWithLogs(files);

            for (const [path, content] of Object.entries(files)) {
                expect(read(path)).toBe(content);
            }
            expect(warnings).toContain('inline component template(s) that could not be scanned');
            for (const entry of [
                '/src/app/const.component.ts:7',
                '/src/app/imported.component.ts:6',
                '/src/app/concat.component.ts:5',
                '/src/app/substitution.component.ts:7',
                '/src/app/shorthand.component.ts:5',
                '/src/app/aliased.component.ts:7',
                '/src/app/several.component.ts:8'
            ]) {
                expect(occurrences(warnings, entry)).toBe(1);
            }
            expect(warnings).toContain('Found 7 inline component template(s)');
            expect(warnings).not.toContain('/src/app/several.component.ts:7');
            expect(warnings).not.toContain('/src/app/imported.template.ts');
            expect(warnings).not.toContain('already binds class/[class]');
            expect(infos).not.toContain('No usages of styleClass on the migrated selectors were found to rewrite.');
        });

        it('does not report string-literal templates, non-Component decorators, nested template properties, plain constants or metadata Angular cannot compile', async () => {
            const { warnings } = await runWithLogs({
                '/src/app/literal.component.ts': `import { Component } from '@angular/core';\n@Component({ selector: 'app-literal', template: '<p-toast></p-toast>' })\nexport class LiteralComponent {}\n`,
                '/src/app/backtick.component.ts': `import { Component } from '@angular/core';\n@Component({ selector: 'app-backtick', template: \`<p-toast></p-toast>\` })\nexport class BacktickComponent {}\n`,
                '/src/app/card.directive.ts': `import { Directive as NgComponent } from '@angular/core';\nconst TEMPLATE = '<p-toast [styleClass]="cls"></p-toast>';\n@NgComponent({ selector: '[appCard]', template: TEMPLATE })\nexport class CardDirective {}\n`,
                '/src/app/providers.component.ts': `import { Component } from '@angular/core';\nconst TPL = '<p-toast [styleClass]="cls"></p-toast>';\n@Component({ selector: 'app-providers', template: '<p-toast></p-toast>', providers: [{ provide: 'TPL', useValue: { template: TPL } }] })\nexport class ProvidersComponent {}\n`,
                '/src/app/custom.ts': `const TPL = '<p-toast [styleClass]="cls"></p-toast>';\nfunction CustomDecorator(config: { template: string }) {\n    return () => {};\n}\n@CustomDecorator({ template: TPL })\nexport class NotAComponent {}\n`,
                '/src/app/config.ts': `export const label = '<p-toast styleClass="x"></p-toast>';\n`,
                '/src/app/computed-selector.component.ts': `import { Component } from '@angular/core';\n@Component({ ['selector']: 'app-computed-selector', template: '<p-toast></p-toast>', [0]: true })\nexport class ComputedSelectorComponent {}\n`,
                '/src/app/overridden.component.ts': `import { Component } from '@angular/core';\nconst BASE = { selector: 'app-overridden', template: '<p-toast [styleClass]="cls"></p-toast>' };\n@Component({ ...BASE, template: '<p-toast></p-toast>' })\nexport class OverriddenComponent {}\n`,
                '/src/app/no-metadata.component.ts': `import { Component } from '@angular/core';\n@Component()\nexport class NoMetadataComponent {}\n`,
                '/src/app/spread.component.ts': `import { Component } from '@angular/core';\nconst BASE = { template: '<p-toast [styleClass]="cls"></p-toast>' };\n@Component({ ...BASE, selector: 'app-spread' })\nexport class SpreadComponent {}\n`,
                '/src/app/spread-url.component.ts': `import { Component } from '@angular/core';\nconst SHARED_META = { standalone: true };\n@Component({ ...SHARED_META, selector: 'app-spread-url', templateUrl: './spread-url.component.html' })\nexport class SpreadUrlComponent {}\n`,
                '/src/app/metadata.component.ts': `import { Component } from '@angular/core';\nconst METADATA = { selector: 'app-metadata', template: '<p-toast [styleClass]="cls"></p-toast>' };\n@Component(METADATA)\nexport class MetadataComponent {}\n`,
                '/src/app/computed.component.ts': `import { Component } from '@angular/core';\n@Component({ selector: 'app-computed', ['template']: '<p-toast [styleClass]="cls"></p-toast>' })\nexport class ComputedComponent {}\n`
            });
            expect(warnings).toBe('');
        });

        it('looks through the parentheses and as casts Angular strips from component metadata, but not through satisfies', async () => {
            const template = `const TEMPLATE = '<p-toast [styleClass]="cls"></p-toast>';`;
            const files = {
                '/src/app/paren.component.ts': `import { Component } from '@angular/core';\n${template}\n@Component(({ selector: 'app-paren', template: TEMPLATE }))\nexport class ParenComponent {}\n`,
                '/src/app/cast.component.ts': `import { Component } from '@angular/core';\n${template}\n@Component({ selector: 'app-cast', template: TEMPLATE } as any)\nexport class CastComponent {}\n`,
                '/src/app/nested.component.ts': `import { Component } from '@angular/core';\n${template}\n@Component(({ selector: 'app-nested', template: TEMPLATE }) as any)\nexport class NestedComponent {}\n`,
                '/src/app/satisfies.component.ts': `import { Component } from '@angular/core';\n${template}\n@Component({ selector: 'app-satisfies', template: TEMPLATE } satisfies object)\nexport class SatisfiesComponent {}\n`
            };
            const { read, warnings } = await runWithLogs(files);

            for (const [path, content] of Object.entries(files)) {
                expect(read(path)).toBe(content);
            }
            for (const entry of ['/src/app/paren.component.ts:3', '/src/app/cast.component.ts:3', '/src/app/nested.component.ts:3']) {
                expect(occurrences(warnings, entry)).toBe(1);
            }
            expect(warnings).toContain('Found 3 inline component template(s)');
            expect(warnings).not.toContain('/src/app/satisfies.component.ts');
        });
    });

    it('does not touch node_modules or dist', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast styleClass="x"></p-toast>\n`;
        const tree = createAppTree({
            '/node_modules/pkg/tpl.html': content,
            '/dist/app/tpl.html': content
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/node_modules/pkg/tpl.html')).toBe(content);
        expect(result.readContent('/dist/app/tpl.html')).toBe(content);
    });

    it('rewrites a static styleClass to class on p-message', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-message severity="error" styleClass="my-message"></p-message>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-message severity="error" class="my-message"></p-message>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-message', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-message [styleClass]="myClass"></p-message>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-message [class]="myClass"></p-message>\n`);
    });

    it('rewrites a static styleClass to class on p-tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tag severity="success" styleClass="my-tag"></p-tag>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-tag severity="success" class="my-tag"></p-tag>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tag [styleClass]="myClass"></p-tag>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-tag [class]="myClass"></p-tag>\n`);
    });

    it('merges styleClass into an existing static class on p-tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tag class="existing" styleClass="my-tag"></p-tag>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-tag class="existing my-tag"></p-tag>\n`);
    });

    it('rewrites a static styleClass to class on p-skeleton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-skeleton width="10rem" styleClass="mb-2"></p-skeleton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-skeleton width="10rem" class="mb-2"></p-skeleton>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-skeleton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-skeleton [styleClass]="myClass"></p-skeleton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-skeleton [class]="myClass"></p-skeleton>\n`);
    });

    it('merges styleClass into an existing static class on p-skeleton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-skeleton class="existing" styleClass="mb-2"></p-skeleton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-skeleton class="existing mb-2"></p-skeleton>\n`);
    });

    it('rewrites a static styleClass to class on p-card', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-card header="Title" styleClass="my-card"></p-card>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-card header="Title" class="my-card"></p-card>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-card', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-card [styleClass]="myClass"></p-card>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-card [class]="myClass"></p-card>\n`);
    });

    it('merges styleClass into an existing static class on p-card', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-card class="flex-1" styleClass="border shadow-none"></p-card>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-card class="flex-1 border shadow-none"></p-card>\n`);
    });

    it('rewrites a static styleClass to class on p-radiobutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-radiobutton name="group" styleClass="my-radio"></p-radiobutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-radiobutton name="group" class="my-radio"></p-radiobutton>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-radiobutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-radiobutton [styleClass]="myClass"></p-radiobutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-radiobutton [class]="myClass"></p-radiobutton>\n`);
    });

    it('merges styleClass into an existing static class on p-radiobutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-radiobutton class="existing" styleClass="my-radio"></p-radiobutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-radiobutton class="existing my-radio"></p-radiobutton>\n`);
    });

    it('rewrites styleClass on the p-radioButton and p-radio-button aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-radioButton styleClass="a"></p-radioButton>\n<p-radio-button [styleClass]="b"></p-radio-button>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-radioButton class="a"></p-radioButton>\n<p-radio-button [class]="b"></p-radio-button>\n`);
    });

    it('rewrites a static styleClass to class on p-progressbar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressbar [value]="50" styleClass="h-1"></p-progressbar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressbar [value]="50" class="h-1"></p-progressbar>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-progressBar and p-progress-bar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressBar [styleClass]="barClass"></p-progressBar>\n<p-progress-bar [styleClass]="otherClass" />\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressBar [class]="barClass"></p-progressBar>\n<p-progress-bar [class]="otherClass" />\n`);
    });

    it('merges styleClass into an existing static class on p-progressbar in an inline template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.ts': `@Component({ template: \`<p-progressbar class="w-full" styleClass="!h-1.5 !rounded-full" />\` })\nexport class App {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.ts')).toBe(`@Component({ template: \`<p-progressbar class="w-full !h-1.5 !rounded-full" />\` })\nexport class App {}\n`);
    });

    it('rewrites a static styleClass to class on p-divider', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-divider layout="vertical" styleClass="m-0"></p-divider>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-divider layout="vertical" class="m-0"></p-divider>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-divider', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-divider [styleClass]="myClass"></p-divider>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-divider [class]="myClass"></p-divider>\n`);
    });

    it('merges styleClass into an existing static class on p-divider', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-divider class="existing" styleClass="m-0"></p-divider>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-divider class="existing m-0"></p-divider>\n`);
    });

    it('rewrites a static styleClass to class on p-progressspinner', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressspinner strokeWidth="4" styleClass="my-spinner"></p-progressspinner>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressspinner strokeWidth="4" class="my-spinner"></p-progressspinner>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-progressspinner', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressspinner [styleClass]="myClass"></p-progressspinner>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressspinner [class]="myClass"></p-progressspinner>\n`);
    });

    it('merges styleClass into an existing static class on p-progressspinner', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressspinner class="existing" styleClass="my-spinner"></p-progressspinner>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressspinner class="existing my-spinner"></p-progressspinner>\n`);
    });

    it('rewrites styleClass on the p-progressSpinner and p-progress-spinner aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressSpinner styleClass="a"></p-progressSpinner>\n<p-progress-spinner [styleClass]="b"></p-progress-spinner>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressSpinner class="a"></p-progressSpinner>\n<p-progress-spinner [class]="b"></p-progress-spinner>\n`);
    });

    it('rewrites a static styleClass to class on p-toolbar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toolbar styleClass="my-toolbar"></p-toolbar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toolbar class="my-toolbar"></p-toolbar>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-toolbar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toolbar [styleClass]="myClass"></p-toolbar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toolbar [class]="myClass"></p-toolbar>\n`);
    });

    it('merges styleClass into an existing static class on p-toolbar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toolbar class="existing" styleClass="my-toolbar"></p-toolbar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toolbar class="existing my-toolbar"></p-toolbar>\n`);
    });

    it('rewrites a static styleClass to class on p-timeline', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-timeline [value]="events" align="alternate" styleClass="customized-timeline"></p-timeline>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-timeline [value]="events" align="alternate" class="customized-timeline"></p-timeline>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-timeline', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-timeline [value]="events" [styleClass]="myClass"></p-timeline>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-timeline [value]="events" [class]="myClass"></p-timeline>\n`);
    });

    it('merges styleClass into an existing static class on p-timeline', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-timeline class="existing" styleClass="customized-timeline"></p-timeline>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-timeline class="existing customized-timeline"></p-timeline>\n`);
    });

    it('rewrites a static styleClass to class on p-chip', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-chip label="Action" styleClass="my-chip"></p-chip>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-chip label="Action" class="my-chip"></p-chip>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-chip', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-chip [styleClass]="myClass"></p-chip>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-chip [class]="myClass"></p-chip>\n`);
    });

    it('merges styleClass into an existing static class on p-chip', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-chip class="existing" styleClass="my-chip"></p-chip>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-chip class="existing my-chip"></p-chip>\n`);
    });

    it('switches quotes when the merged class value contains the existing class quote character', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-chip class='a' styleClass="it's"></p-chip>\n<p-chip class=b styleClass='say-"hi"'></p-chip>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-chip class="a it's"></p-chip>\n<p-chip class='b say-"hi"'></p-chip>\n`);
    });

    it('leaves styleClass in place and reports a conflict when the merged class value contains both quote characters', async () => {
        const runner = createMigrationRunner();
        const content = `<p-chip label="x"\n    class='it"s' styleClass="it's"></p-chip>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
        expect(warnings.join('\n')).toContain('/src/app/app.html:1');
    });

    it('rewrites a static styleClass to class on p-avatar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-avatar label="JD" styleClass="my-avatar"></p-avatar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-avatar label="JD" class="my-avatar"></p-avatar>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-avatar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-avatar [styleClass]="myClass"></p-avatar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-avatar [class]="myClass"></p-avatar>\n`);
    });

    it('rewrites a static styleClass to class on p-splitter', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-splitter layout="vertical" styleClass="my-splitter"></p-splitter>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-splitter layout="vertical" class="my-splitter"></p-splitter>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-splitter', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-splitter [styleClass]="myClass"></p-splitter>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-splitter [class]="myClass"></p-splitter>\n`);
    });

    it('merges styleClass into an existing static class on p-splitter', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-splitter class="mb-8" styleClass="my-splitter"></p-splitter>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-splitter class="mb-8 my-splitter"></p-splitter>\n`);
    });

    it('rewrites a static styleClass to class on p-inputgroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputgroup styleClass="my-group"></p-inputgroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputgroup class="my-group"></p-inputgroup>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-inputgroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputgroup [styleClass]="myClass"></p-inputgroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputgroup [class]="myClass"></p-inputgroup>\n`);
    });

    it('merges styleClass into an existing static class on p-inputgroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputgroup class="existing" styleClass="my-group"></p-inputgroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputgroup class="existing my-group"></p-inputgroup>\n`);
    });

    it('rewrites styleClass on the p-inputGroup and p-input-group aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputGroup styleClass="a"></p-inputGroup>\n<p-input-group [styleClass]="b"></p-input-group>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputGroup class="a"></p-inputGroup>\n<p-input-group [class]="b"></p-input-group>\n`);
    });

    it('rewrites the canonical bind-styleClass form to bind-class on p-inputgroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputgroup bind-styleClass="myClass"></p-inputgroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputgroup bind-class="myClass"></p-inputgroup>\n`);
    });

    it('reports a conflict instead of rewriting bind-styleClass alongside an existing class binding', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputgroup [class]="existing" bind-styleClass="myClass"></p-inputgroup>\n`
        });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputgroup [class]="existing" bind-styleClass="myClass"></p-inputgroup>\n`);
        expect(warnings.join('\n')).toContain('/src/app/app.html:1');
    });

    it('rewrites a static styleClass to class on p-togglebutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-togglebutton onLabel="On" styleClass="my-toggle"></p-togglebutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-togglebutton onLabel="On" class="my-toggle"></p-togglebutton>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-togglebutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-togglebutton [styleClass]="myClass"></p-togglebutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-togglebutton [class]="myClass"></p-togglebutton>\n`);
    });

    it('merges styleClass into an existing static class on p-togglebutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-togglebutton class="existing" styleClass="my-toggle"></p-togglebutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-togglebutton class="existing my-toggle"></p-togglebutton>\n`);
    });

    it('rewrites styleClass on the p-toggleButton and p-toggle-button aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toggleButton styleClass="a"></p-toggleButton>\n<p-toggle-button [styleClass]="b"></p-toggle-button>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toggleButton class="a"></p-toggleButton>\n<p-toggle-button [class]="b"></p-toggle-button>\n`);
    });

    it('rewrites a static styleClass to class on p-iconfield', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-iconfield styleClass="my-iconfield"><input pInputText /></p-iconfield>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-iconfield class="my-iconfield"><input pInputText /></p-iconfield>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-iconfield', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-iconfield [styleClass]="myClass"><input pInputText /></p-iconfield>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-iconfield [class]="myClass"><input pInputText /></p-iconfield>\n`);
    });

    it('merges styleClass into an existing static class on p-iconfield', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-iconfield class="mb-8" styleClass="my-iconfield"><input pInputText /></p-iconfield>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-iconfield class="mb-8 my-iconfield"><input pInputText /></p-iconfield>\n`);
    });

    it('rewrites a static styleClass to class on p-inputicon', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputicon styleClass="my-inputicon" class="pi pi-user"></p-inputicon>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputicon class="pi pi-user my-inputicon"></p-inputicon>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-inputicon', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputicon [styleClass]="myClass"></p-inputicon>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputicon [class]="myClass"></p-inputicon>\n`);
    });

    it('merges styleClass into an existing static class on p-inputicon', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputicon class="pi pi-user" styleClass="my-inputicon"></p-inputicon>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputicon class="pi pi-user my-inputicon"></p-inputicon>\n`);
    });

    it('rewrites a static styleClass to class on p-terminal', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-terminal styleClass="my-terminal" prompt="$"></p-terminal>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-terminal class="my-terminal" prompt="$"></p-terminal>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-terminal', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-terminal [styleClass]="myClass"></p-terminal>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-terminal [class]="myClass"></p-terminal>\n`);
    });

    it('merges styleClass into an existing static class on p-terminal', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-terminal class="mb-8" styleClass="my-terminal"></p-terminal>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-terminal class="mb-8 my-terminal"></p-terminal>\n`);
    });

    it('rewrites a static styleClass to class on p-metergroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-metergroup [value]="value" styleClass="my-metergroup"></p-metergroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-metergroup [value]="value" class="my-metergroup"></p-metergroup>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-meterGroup and p-meter-group', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-meterGroup [value]="value" [styleClass]="myClass"></p-meterGroup>\n<p-meter-group [value]="value" [styleClass]="myClass"></p-meter-group>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-meterGroup [value]="value" [class]="myClass"></p-meterGroup>\n<p-meter-group [value]="value" [class]="myClass"></p-meter-group>\n`);
    });

    it('merges styleClass into an existing static class on p-metergroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-metergroup class="mb-8" styleClass="my-metergroup" [value]="value"></p-metergroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-metergroup class="mb-8 my-metergroup" [value]="value"></p-metergroup>\n`);
    });

    it('rewrites a static styleClass to class on p-dock', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-dock [model]="items" styleClass="my-dock"></p-dock>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-dock [model]="items" class="my-dock"></p-dock>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-dock', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-dock [model]="items" [styleClass]="myClass"></p-dock>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-dock [model]="items" [class]="myClass"></p-dock>\n`);
    });

    it('merges styleClass into an existing static class on p-dock', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-dock class="mb-8" styleClass="my-dock" [model]="items"></p-dock>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-dock class="mb-8 my-dock" [model]="items"></p-dock>\n`);
    });

    it('rewrites a static styleClass to class on p-accordion', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-accordion styleClass="my-accordion" [multiple]="true"></p-accordion>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-accordion class="my-accordion" [multiple]="true"></p-accordion>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-accordion, but not on its panels', async () => {
        const runner = createMigrationRunner();
        const content = `<p-accordion [styleClass]="myClass"><p-accordion-panel styleClass="x"></p-accordion-panel></p-accordion>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-accordion [class]="myClass"><p-accordion-panel styleClass="x"></p-accordion-panel></p-accordion>\n`);
    });

    it('merges styleClass into an existing static class on p-accordion', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-accordion class="mb-8" styleClass="my-accordion"></p-accordion>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-accordion class="mb-8 my-accordion"></p-accordion>\n`);
    });

    it('rewrites a static styleClass to class on p-scrollpanel', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-scrollpanel styleClass="my-scrollpanel" [step]="10"></p-scrollpanel>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-scrollpanel class="my-scrollpanel" [step]="10"></p-scrollpanel>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on the p-scrollPanel and p-scroll-panel aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-scrollPanel [styleClass]="myClass"></p-scrollPanel>\n<p-scroll-panel [styleClass]="myClass"></p-scroll-panel>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-scrollPanel [class]="myClass"></p-scrollPanel>\n<p-scroll-panel [class]="myClass"></p-scroll-panel>\n`);
    });

    it('merges styleClass into an existing static class on p-scrollpanel', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-scrollpanel class="mb-8" styleClass="my-scrollpanel"></p-scrollpanel>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-scrollpanel class="mb-8 my-scrollpanel"></p-scrollpanel>\n`);
    });

    it('rewrites a static styleClass to class on p-inputnumber', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputnumber [(ngModel)]="value" styleClass="w-full"></p-inputnumber>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputnumber [(ngModel)]="value" class="w-full"></p-inputnumber>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-inputNumber', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputNumber [(ngModel)]="value" [styleClass]="myClass"></p-inputNumber>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputNumber [(ngModel)]="value" [class]="myClass"></p-inputNumber>\n`);
    });

    it('merges styleClass into an existing static class on p-input-number', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-input-number class="mb-8" styleClass="w-full" [(ngModel)]="value"></p-input-number>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-input-number class="mb-8 w-full" [(ngModel)]="value"></p-input-number>\n`);
    });

    it('rewrites a static styleClass to class on p-slider', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-slider [(ngModel)]="value" styleClass="w-56"></p-slider>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-slider [(ngModel)]="value" class="w-56"></p-slider>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-slider', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-slider [(ngModel)]="value" [styleClass]="myClass" [range]="true"></p-slider>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-slider [(ngModel)]="value" [class]="myClass" [range]="true"></p-slider>\n`);
    });

    it('merges styleClass into an existing static class on p-slider', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-slider class="mb-8" styleClass="w-56" [(ngModel)]="value"></p-slider>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-slider class="mb-8 w-56" [(ngModel)]="value"></p-slider>\n`);
    });

    it('rewrites a static styleClass to class on p-image', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-image [src]="src" styleClass="shadow-md"></p-image>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-image [src]="src" class="shadow-md"></p-image>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-image', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-image [src]="src" [styleClass]="myClass" [preview]="true"></p-image>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-image [src]="src" [class]="myClass" [preview]="true"></p-image>\n`);
    });

    it('merges styleClass into an existing static class on p-image', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-image class="mb-8" styleClass="shadow-md" [src]="src"></p-image>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-image class="mb-8 shadow-md" [src]="src"></p-image>\n`);
    });

    it('rewrites a static styleClass to class on p-autocomplete', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-autocomplete [(ngModel)]="value" [suggestions]="items" styleClass="w-full"></p-autocomplete>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-autocomplete [(ngModel)]="value" [suggestions]="items" class="w-full"></p-autocomplete>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-autoComplete, leaving inputStyleClass and panelStyleClass alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-autoComplete [suggestions]="items" [styleClass]="myClass" inputStyleClass="my-input" panelStyleClass="my-panel"></p-autoComplete>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-autoComplete [suggestions]="items" [class]="myClass" inputStyleClass="my-input" panelStyleClass="my-panel"></p-autoComplete>\n`);
    });

    it('merges styleClass into an existing static class on p-auto-complete', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-auto-complete class="mb-8" styleClass="w-full" [suggestions]="items"></p-auto-complete>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-auto-complete class="mb-8 w-full" [suggestions]="items"></p-auto-complete>\n`);
    });

    it('rewrites a static styleClass to class on p-inplace', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inplace styleClass="my-inplace"></p-inplace>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inplace class="my-inplace"></p-inplace>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-inplace', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inplace [styleClass]="myClass" [closable]="true"></p-inplace>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inplace [class]="myClass" [closable]="true"></p-inplace>\n`);
    });

    it('merges styleClass into an existing static class on p-inplace', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inplace class="mb-4" styleClass="my-inplace"></p-inplace>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inplace class="mb-4 my-inplace"></p-inplace>\n`);
    });

    it('rewrites a static styleClass to class on p-splitbutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-splitbutton label="Save" styleClass="w-full"></p-splitbutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-splitbutton label="Save" class="w-full"></p-splitbutton>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-splitButton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-splitButton label="Save" [styleClass]="myClass" [model]="items"></p-splitButton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-splitButton label="Save" [class]="myClass" [model]="items"></p-splitButton>\n`);
    });

    it('merges styleClass into an existing static class on p-split-button, leaving menuStyleClass alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-split-button class="mb-8" styleClass="w-full" menuStyleClass="my-menu" label="Save"></p-split-button>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-split-button class="mb-8 w-full" menuStyleClass="my-menu" label="Save"></p-split-button>\n`);
    });

    it('rewrites a static styleClass to class on p-paginator', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-paginator [rows]="10" [totalRecords]="120" styleClass="my-paginator"></p-paginator>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-paginator [rows]="10" [totalRecords]="120" class="my-paginator"></p-paginator>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-paginator', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-paginator [rows]="10" [styleClass]="myClass" (onPageChange)="onPage($event)"></p-paginator>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-paginator [rows]="10" [class]="myClass" (onPageChange)="onPage($event)"></p-paginator>\n`);
    });

    it('merges styleClass into an existing static class on p-paginator', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-paginator class="mb-8" styleClass="my-paginator" [rows]="10"></p-paginator>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-paginator class="mb-8 my-paginator" [rows]="10"></p-paginator>\n`);
    });

    it('rewrites a static styleClass to class on p-carousel, leaving indicatorStyleClass alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-carousel [value]="products" styleClass="my-carousel" indicatorStyleClass="my-indicator"></p-carousel>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-carousel [value]="products" class="my-carousel" indicatorStyleClass="my-indicator"></p-carousel>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-carousel', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-carousel [value]="products" [styleClass]="myClass" [numVisible]="3"></p-carousel>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-carousel [value]="products" [class]="myClass" [numVisible]="3"></p-carousel>\n`);
    });

    it('merges styleClass into an existing static class on p-carousel', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-carousel class="mb-8" styleClass="my-carousel" [value]="products"></p-carousel>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-carousel class="mb-8 my-carousel" [value]="products"></p-carousel>\n`);
    });

    it('rewrites a static styleClass to class on p-password', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-password [(ngModel)]="value" styleClass="w-full"></p-password>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-password [(ngModel)]="value" class="w-full"></p-password>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-password, leaving inputStyleClass alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-password [(ngModel)]="value" [styleClass]="myClass" inputStyleClass="my-input"></p-password>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-password [(ngModel)]="value" [class]="myClass" inputStyleClass="my-input"></p-password>\n`);
    });

    it('merges styleClass into an existing static class on p-password', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-password class="mb-8" styleClass="w-full" [(ngModel)]="value"></p-password>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-password class="mb-8 w-full" [(ngModel)]="value"></p-password>\n`);
    });

    it('rewrites a static styleClass to class on p-knob', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-knob styleClass="my-knob" [size]="150" />\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-knob class="my-knob" [size]="150" />\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-knob', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-knob [styleClass]="myClass"></p-knob>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-knob [class]="myClass"></p-knob>\n`);
    });

    it('merges styleClass into an existing static class on p-knob', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-knob class="mb-8" styleClass="my-knob"></p-knob>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-knob class="mb-8 my-knob"></p-knob>\n`);
    });

    it('rewrites a static styleClass to class on p-badge', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-badge value="2" severity="danger" styleClass="my-badge"></p-badge>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-badge value="2" severity="danger" class="my-badge"></p-badge>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-badge', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-badge [value]="count" [styleClass]="myClass"></p-badge>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-badge [value]="count" [class]="myClass"></p-badge>\n`);
    });

    it('merges styleClass into an existing static class on p-badge', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-badge class="existing" styleClass="my-badge"></p-badge>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-badge class="existing my-badge"></p-badge>\n`);
    });

    it('rewrites a static styleClass to class on p-panel', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-panel header="Details" styleClass="my-panel"></p-panel>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-panel header="Details" class="my-panel"></p-panel>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-panel', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-panel header="Details" [styleClass]="myClass" [toggleable]="true"></p-panel>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-panel header="Details" [class]="myClass" [toggleable]="true"></p-panel>\n`);
    });

    it('merges styleClass into an existing static class on p-panel, while p-panelmenu is rewritten by its own entry', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-panel class="mb-8" styleClass="my-panel" header="Details"></p-panel>\n<p-panelmenu styleClass="my-menu"></p-panelmenu>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-panel class="mb-8 my-panel" header="Details"></p-panel>\n<p-panelmenu class="my-menu"></p-panelmenu>\n`);
    });

    it('rewrites a static styleClass to class on p-multiselect', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-multiselect [(ngModel)]="value" [options]="cities" styleClass="w-full md:w-80"></p-multiselect>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-multiselect [(ngModel)]="value" [options]="cities" class="w-full md:w-80"></p-multiselect>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-multiSelect, leaving panelStyleClass and tooltipStyleClass alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-multiSelect [options]="cities" [styleClass]="myClass" panelStyleClass="my-panel" tooltipStyleClass="my-tip"></p-multiSelect>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-multiSelect [options]="cities" [class]="myClass" panelStyleClass="my-panel" tooltipStyleClass="my-tip"></p-multiSelect>\n`);
    });

    it('merges styleClass into an existing static class on p-multi-select', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-multi-select class="mb-8" styleClass="w-full" [options]="cities"></p-multi-select>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-multi-select class="mb-8 w-full" [options]="cities"></p-multi-select>\n`);
    });

    it('rewrites a static styleClass to class on p-dataview, leaving paginatorStyleClass and gridStyleClass alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-dataview [value]="products" styleClass="my-dataview" paginatorStyleClass="my-paginator" gridStyleClass="my-grid"></p-dataview>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-dataview [value]="products" class="my-dataview" paginatorStyleClass="my-paginator" gridStyleClass="my-grid"></p-dataview>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-dataView', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-dataView [value]="products" [styleClass]="myClass" layout="grid"></p-dataView>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-dataView [value]="products" [class]="myClass" layout="grid"></p-dataView>\n`);
    });

    it('merges styleClass into an existing static class on p-data-view', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-data-view class="mb-8" styleClass="my-dataview" [value]="products"></p-data-view>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-data-view class="mb-8 my-dataview" [value]="products"></p-data-view>\n`);
    });

    it('rewrites a static styleClass to class on p-tree', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tree [value]="nodes" styleClass="w-full"></p-tree>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-tree [value]="nodes" class="w-full"></p-tree>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-tree', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tree [value]="nodes" [styleClass]="myClass"></p-tree>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-tree [value]="nodes" [class]="myClass"></p-tree>\n`);
    });

    it('merges styleClass into an existing static class on p-tree', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tree class="mb-8" styleClass="w-full" [value]="nodes"></p-tree>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-tree class="mb-8 w-full" [value]="nodes"></p-tree>\n`);
    });

    it('leaves styleClass alone on p-treeselect, whose selector only starts with p-tree', async () => {
        const runner = createMigrationRunner();
        const source = `<p-treeselect [options]="nodes" styleClass="w-full"></p-treeselect>\n`;
        const tree = createAppTree({ '/src/app/app.html': source });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(source);
    });

    it('rewrites a static styleClass to class on p-listbox', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-listbox [options]="cities" [(ngModel)]="city" styleClass="w-full"></p-listbox>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-listbox [options]="cities" [(ngModel)]="city" class="w-full"></p-listbox>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-listBox', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-listBox [options]="cities" [styleClass]="myClass"></p-listBox>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-listBox [options]="cities" [class]="myClass"></p-listBox>\n`);
    });

    it('merges styleClass into an existing static class on p-list-box', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-list-box class="mb-8" styleClass="w-full" [options]="cities"></p-list-box>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-list-box class="mb-8 w-full" [options]="cities"></p-list-box>\n`);
    });

    it('rewrites a static styleClass to class on p-orderlist', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-orderlist [value]="products" styleClass="w-full"></p-orderlist>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-orderlist [value]="products" class="w-full"></p-orderlist>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-orderList', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-orderList [value]="products" [styleClass]="myClass"></p-orderList>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-orderList [value]="products" [class]="myClass"></p-orderList>\n`);
    });

    it('merges styleClass into an existing static class on p-order-list', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-order-list class="mb-8" styleClass="w-full" [value]="products"></p-order-list>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-order-list class="mb-8 w-full" [value]="products"></p-order-list>\n`);
    });

    it('leaves styleClass alone on p-picklist, which keeps the input', async () => {
        const runner = createMigrationRunner();
        const source = `<p-picklist [(source)]="source" [(target)]="target" styleClass="w-full"></p-picklist>\n`;
        const tree = createAppTree({ '/src/app/app.html': source });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(source);
    });

    it('rewrites a static styleClass to class on p-table', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-table [value]="products" styleClass="mt-4"></p-table>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-table [value]="products" class="mt-4"></p-table>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-table', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-table [value]="products" [styleClass]="myClass"></p-table>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-table [value]="products" [class]="myClass"></p-table>\n`);
    });

    it('merges styleClass into an existing static class on p-table', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-table class="mb-8" styleClass="mt-4" [value]="products"></p-table>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-table class="mb-8 mt-4" [value]="products"></p-table>\n`);
    });

    it('leaves tableStyleClass and paginatorStyleClass on p-table untouched', async () => {
        const runner = createMigrationRunner();
        const html = `<p-table [value]="products" tableStyleClass="min-w-full" paginatorStyleClass="my-paginator"></p-table>\n`;
        const tree = createAppTree({ '/src/app/app.html': html });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(html);
    });

    it('rewrites a static styleClass to class on p-datepicker', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-datepicker [(ngModel)]="date" styleClass="w-full"></p-datepicker>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-datepicker [(ngModel)]="date" class="w-full"></p-datepicker>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-datePicker', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-datePicker [(ngModel)]="date" [styleClass]="myClass"></p-datePicker>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-datePicker [(ngModel)]="date" [class]="myClass"></p-datePicker>\n`);
    });

    it('merges styleClass into an existing static class on p-date-picker', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-date-picker class="mb-8" styleClass="w-full" [(ngModel)]="date"></p-date-picker>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-date-picker class="mb-8 w-full" [(ngModel)]="date"></p-date-picker>\n`);
    });

    it('rewrites a static styleClass to class on p-blockui', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-blockui styleClass="my-blockui"></p-blockui>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-blockui class="my-blockui"></p-blockui>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-blockui', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-blockui [styleClass]="myClass"></p-blockui>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-blockui [class]="myClass"></p-blockui>\n`);
    });

    it('merges styleClass into an existing static class on p-blockui', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-blockui class="mb-8" styleClass="my-blockui"></p-blockui>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-blockui class="mb-8 my-blockui"></p-blockui>\n`);
    });

    it('rewrites a static styleClass to class on p-select', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-select [(ngModel)]="value" [options]="cities" styleClass="w-full md:w-56"></p-select>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-select [(ngModel)]="value" [options]="cities" class="w-full md:w-56"></p-select>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-select, but not on p-selectbutton or panelStyleClass', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-select [options]="cities" [styleClass]="myClass" panelStyleClass="my-panel"></p-select>\n<p-selectbutton [options]="cities" styleClass="keep"></p-selectbutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-select [options]="cities" [class]="myClass" panelStyleClass="my-panel"></p-select>\n<p-selectbutton [options]="cities" styleClass="keep"></p-selectbutton>\n`);
    });

    it('merges styleClass into an existing static class on p-select', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-select class="mb-8" styleClass="w-full" [options]="cities"></p-select>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-select class="mb-8 w-full" [options]="cities"></p-select>\n`);
    });

    it('rewrites a static styleClass to class on p-menubar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-menubar [model]="items" styleClass="w-full"></p-menubar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-menubar [model]="items" class="w-full"></p-menubar>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-menubar, but not on p-menubarSub', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-menubar [model]="items" [styleClass]="myClass"></p-menubar>\n<p-menubarSub styleClass="keep"></p-menubarSub>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-menubar [model]="items" [class]="myClass"></p-menubar>\n<p-menubarSub styleClass="keep"></p-menubarSub>\n`);
    });

    it('merges styleClass into an existing static class on p-menubar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-menubar class="mb-8" styleClass="w-full" [model]="items"></p-menubar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-menubar class="mb-8 w-full" [model]="items"></p-menubar>\n`);
    });

    it('rewrites a static styleClass to class on p-editor', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-editor [(ngModel)]="text" styleClass="my-editor"></p-editor>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-editor [(ngModel)]="text" class="my-editor"></p-editor>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-editor', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-editor [(ngModel)]="text" [styleClass]="myClass" [readonly]="true"></p-editor>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-editor [(ngModel)]="text" [class]="myClass" [readonly]="true"></p-editor>\n`);
    });

    it('merges styleClass into an existing static class on p-editor', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-editor class="mb-8" styleClass="my-editor" [(ngModel)]="text"></p-editor>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-editor class="mb-8 my-editor" [(ngModel)]="text"></p-editor>\n`);
    });

    it('rewrites a static styleClass to class on p-organizationchart', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-organizationchart [value]="data" styleClass="my-chart"></p-organizationchart>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-organizationchart [value]="data" class="my-chart"></p-organizationchart>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-organizationChart', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-organizationChart [value]="data" [styleClass]="myClass" selectionMode="single"></p-organizationChart>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-organizationChart [value]="data" [class]="myClass" selectionMode="single"></p-organizationChart>\n`);
    });

    it('merges styleClass into an existing static class on p-organization-chart', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-organization-chart class="mb-8" styleClass="my-chart" [value]="data"></p-organization-chart>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-organization-chart class="mb-8 my-chart" [value]="data"></p-organization-chart>\n`);
    });

    it('rewrites a static styleClass to class on p-panelmenu', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-panelmenu [model]="items" styleClass="w-full md:w-80"></p-panelmenu>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-panelmenu [model]="items" class="w-full md:w-80"></p-panelmenu>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-panelMenu', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-panelMenu [model]="items" [styleClass]="myClass"></p-panelMenu>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-panelMenu [model]="items" [class]="myClass"></p-panelMenu>\n`);
    });

    it('merges styleClass into an existing static class on p-panel-menu', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-panel-menu class="mb-8" styleClass="w-full" [model]="items"></p-panel-menu>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-panel-menu class="mb-8 w-full" [model]="items"></p-panel-menu>\n`);
    });

    it('rewrites a static styleClass to class on p-cascadeselect', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-cascadeselect [(ngModel)]="value" [options]="countries" styleClass="w-56"></p-cascadeselect>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-cascadeselect [(ngModel)]="value" [options]="countries" class="w-56"></p-cascadeselect>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-cascadeSelect, leaving panelStyleClass alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-cascadeSelect [options]="countries" [styleClass]="myClass" panelStyleClass="my-panel"></p-cascadeSelect>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-cascadeSelect [options]="countries" [class]="myClass" panelStyleClass="my-panel"></p-cascadeSelect>\n`);
    });

    it('merges styleClass into an existing static class on p-cascade-select', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-cascade-select class="mb-8" styleClass="w-56" [options]="countries"></p-cascade-select>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-cascade-select class="mb-8 w-56" [options]="countries"></p-cascade-select>\n`);
    });

    it('rewrites a static styleClass to class on p-treetable', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-treetable [value]="files" styleClass="mt-4"></p-treetable>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-treetable [value]="files" class="mt-4"></p-treetable>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on the p-treeTable and p-tree-table aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-treeTable [value]="files" [styleClass]="a"></p-treeTable>\n<p-tree-table [value]="files" [styleClass]="b"></p-tree-table>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-treeTable [value]="files" [class]="a"></p-treeTable>\n<p-tree-table [value]="files" [class]="b"></p-tree-table>\n`);
    });

    it('merges styleClass into an existing static class on p-treetable', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-treetable class="mb-8" styleClass="mt-4" [value]="files"></p-treetable>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-treetable class="mb-8 mt-4" [value]="files"></p-treetable>\n`);
    });

    it('leaves tableStyleClass and paginatorStyleClass alone on p-treetable', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-treetable [value]="files" tableStyleClass="w-full" [paginatorStyleClass]="pagerClass"></p-treetable>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-treetable [value]="files" tableStyleClass="w-full" [paginatorStyleClass]="pagerClass"></p-treetable>\n`);
    });

    it('rewrites a static styleClass to class on p-megamenu', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-megamenu [model]="items" styleClass="w-full"></p-megamenu>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-megamenu [model]="items" class="w-full"></p-megamenu>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-megaMenu, but not on its p-megaMenuSub', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-megaMenu [model]="items" [styleClass]="myClass"></p-megaMenu>\n<p-megaMenuSub styleClass="keep"></p-megaMenuSub>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-megaMenu [model]="items" [class]="myClass"></p-megaMenu>\n<p-megaMenuSub styleClass="keep"></p-megaMenuSub>\n`);
    });

    it('merges styleClass into an existing static class on p-mega-menu', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-mega-menu class="mb-8" styleClass="w-full" [model]="items"></p-mega-menu>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-mega-menu class="mb-8 w-full" [model]="items"></p-mega-menu>\n`);
    });

    it('rewrites a static styleClass to class on p-toggleswitch', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toggleswitch styleClass="my-toggle"></p-toggleswitch>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toggleswitch class="my-toggle"></p-toggleswitch>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-toggleswitch', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toggleswitch [styleClass]="myClass"></p-toggleswitch>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toggleswitch [class]="myClass"></p-toggleswitch>\n`);
    });

    it('rewrites styleClass on ToggleSwitch selector aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toggleSwitch styleClass="camel"></p-toggleSwitch>\n<p-toggle-switch styleClass="kebab"></p-toggle-switch>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toggleSwitch class="camel"></p-toggleSwitch>\n<p-toggle-switch class="kebab"></p-toggle-switch>\n`);
    });

    it('rewrites styleClass on p-colorpicker', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-colorpicker [styleClass]="myClass"></p-colorpicker>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-colorpicker [class]="myClass"></p-colorpicker>\n`);
    });

    it('merges styleClass into an existing static class on p-colorpicker', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-colorpicker class="existing" styleClass="my-colorpicker"></p-colorpicker>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-colorpicker class="existing my-colorpicker"></p-colorpicker>\n`);
    });

    it('rewrites styleClass on the p-colorPicker and p-color-picker aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-colorPicker styleClass="a"></p-colorPicker>\n<p-color-picker [styleClass]="b"></p-color-picker>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-colorPicker class="a"></p-colorPicker>\n<p-color-picker [class]="b"></p-color-picker>\n`);
    });

    it('rewrites a static styleClass to class on p-checkbox', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-checkbox [binary]="true" styleClass="my-checkbox"></p-checkbox>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-checkbox [binary]="true" class="my-checkbox"></p-checkbox>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-checkbox', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-checkbox [styleClass]="myClass"></p-checkbox>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-checkbox [class]="myClass"></p-checkbox>\n`);
    });

    it('merges styleClass into an existing static class on p-checkbox', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-checkbox class="existing" styleClass="my-checkbox"></p-checkbox>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-checkbox class="existing my-checkbox"></p-checkbox>\n`);
    });

    it('rewrites styleClass on the p-checkBox and p-check-box aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-checkBox styleClass="a"></p-checkBox>\n<p-check-box [styleClass]="b"></p-check-box>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-checkBox class="a"></p-checkBox>\n<p-check-box [class]="b"></p-check-box>\n`);
    });

    it('reports nothing on a workspace with no usage of styleClass on the migrated selectors', async () => {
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
        await runner.runSchematic('styleclass-to-class', {}, createAppTree());
        expect(infos.join('\n')).toContain('No usages of styleClass on the migrated selectors were found to rewrite.');
        expect(warnings.join('\n')).toBe('');
    });

    it('treats a backslash before the closing quote of an attribute value as an ordinary character', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast data-path="C:\\dir\\" styleClass="my-toast"></p-toast>\n<p-toast styleClass="second"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast data-path="C:\\dir\\" class="my-toast"></p-toast>\n<p-toast class="second"></p-toast>\n`);
    });

    it("leaves a listed tag inside another listed tag's attribute value alone instead of editing both", async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast title="<p-message styleClass='inner'>" styleClass="outer"></p-toast>\n<p-message styleClass="after"></p-message>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast title="<p-message styleClass='inner'>" class="outer"></p-toast>\n<p-message class="after"></p-message>\n`);
    });

    it("rewrites a real tag that follows tag-like text inside another element's attribute value", async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<div title="<p-toast "></div>\n<p-message styleClass="after"></p-message>\n">\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<div title="<p-toast "></div>\n<p-message class="after"></p-message>\n">\n`);
    });

    it('does not take a comparison in an interpolation or a control-flow block for a tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<span>{{ a < b }}</span>\n@if (a<b) {\n<p-message styleClass="first"></p-message>\n}\n<p-toast styleClass="second"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<span>{{ a < b }}</span>\n@if (a<b) {\n<p-message class="first"></p-message>\n}\n<p-toast class="second"></p-toast>\n`);
    });

    it.each(TEXT_BEFORE_LISTED_TAG_CASES)('rewrites a listed tag that follows %s', async (_description, template) => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': template(' styleClass="live"')
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(template(' class="live"'));
    });

    it('leaves a commented-out listed tag alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<!-- <p-message styleClass="old"></p-message> -->\n<p-toast styleClass="live"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<!-- <p-message styleClass="old"></p-message> -->\n<p-toast class="live"></p-toast>\n`);
    });

    it('leaves a template that Angular cannot parse unchanged and reports it', async () => {
        // Angular ends an unquoted value at the `/`, so the first tag is never terminated
        const html = `<p-toast styleClass=w-1/2></p-toast>\n<p-message styleClass="m"></p-message>\n`;
        const component = `import { Component } from '@angular/core';\n@Component({\n    selector: 'app-root',\n    template: '<p-toast styleClass=w-1/2></p-toast>'\n})\nexport class AppComponent {}\n`;
        const { read, warnings } = await runWithWarnings({
            '/src/app/app.html': html,
            '/src/app/app.component.ts': component
        });
        expect(read('/src/app/app.html')).toBe(html);
        expect(read('/src/app/app.component.ts')).toBe(component);
        expect(warnings).toContain("Found 2 template(s) that could not be scanned because Angular's template parser reports an error in them");
        expect(warnings).toContain('  /src/app/app.html');
        expect(warnings).toContain('  /src/app/app.component.ts:4');
    });

    it('does not report a template that Angular cannot parse when it does not mention styleClass', async () => {
        const { warnings } = await runWithWarnings({
            '/src/app/app.html': `<p-toast class=w-1/2></p-toast>\n`,
            '/src/index.html': `<div styleClass=w-1/2></div>\n`
        });
        expect(warnings).toBe('');
    });

    it('leaves a commented-out styleClass between the attributes of a listed tag alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast // styleClass="old"\n    class="a" styleClass="b"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast // styleClass="old"\n    class="a b"></p-toast>\n`);
    });

    it('keeps the line break that ends a // comment in front of a merged styleClass', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast class="a" // c\nstyleClass="b"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="a b" // c\n></p-toast>\n`);
    });

    it('rewrites styleClass next to an escaped quote inside an interpolation in another attribute value', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast title="{{ 'inch\\"' }}" styleClass="x"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast title="{{ 'inch\\"' }}" class="x"></p-toast>\n`);
    });

    it('merges into an unquoted class value followed directly by a comment without taking in the comment', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast class=a/* c */ styleClass="b"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="a b"/* c */></p-toast>\n`);
    });

    it('rewrites a styleClass that directly follows a comment', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast /* c */styleClass="x"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast /* c */class="x"></p-toast>\n`);
    });

    it("rewrites an unquoted styleClass value in front of a self-closing tag's slash", async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast styleClass=my-toast/>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="my-toast"/>\n`);
    });

    it('leaves tag-like text inside an unrelated quoted attribute value alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<div [innerHTML]="'<p-toast styleClass=foo></p-toast>'"></div>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<div [innerHTML]="'<p-toast styleClass=foo></p-toast>'"></div>\n`);
    });

    it('keeps a character reference in an unquoted styleClass value, which Angular decodes', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast styleClass=w-1&#47;2></p-toast>\n<p-message class=a styleClass=w-1&sol;2></p-message>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="w-1&#47;2"></p-toast>\n<p-message class="a w-1&sol;2"></p-message>\n`);
    });

    it('keeps the space in front of a merged styleClass that the class attribute directly follows', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': '<p-toast styleClass="b"class="a"></p-toast>\n'
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe('<p-toast class="a b"></p-toast>\n');
    });

    it('removes a CRLF line break in front of a merged styleClass whole', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': '<p-toast class="a"\r\nstyleClass="b"></p-toast>\r\n'
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe('<p-toast class="a b"></p-toast>\r\n');
    });

    it('keeps the CRLF line breaks and escapes of an inline template it edits', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                "import { Component } from '@angular/core';\r\n@Component({\r\n    selector: 'app-card',\r\n    template: `<p-toast\r\n    styleClass=\"a\">\r\n<div>\\t</div></p-toast>`\r\n})\r\nexport class CardComponent {}\r\n"
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toBe(
            "import { Component } from '@angular/core';\r\n@Component({\r\n    selector: 'app-card',\r\n    template: `<p-toast\r\n    class=\"a\">\r\n<div>\\t</div></p-toast>`\r\n})\r\nexport class CardComponent {}\r\n"
        );
    });

    it('renames styleClass in an inline template without rewriting the text between its name and value', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts': "import { Component } from '@angular/core';\r\n@Component({\r\n    selector: 'app-card',\r\n    template: `<p-toast\r\n  styleClass\r\n  =\"a\\tb\"></p-toast>`\r\n})\r\nexport class CardComponent {}\r\n"
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toBe(
            "import { Component } from '@angular/core';\r\n@Component({\r\n    selector: 'app-card',\r\n    template: `<p-toast\r\n  class\r\n  =\"a\\tb\"></p-toast>`\r\n})\r\nexport class CardComponent {}\r\n"
        );
    });

    it('keeps the escapes of an existing class value it merges into', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts': 'import { Component } from \'@angular/core\';\r\n@Component({\r\n    selector: \'app-card\',\r\n    template: `<p-toast class="\\u0062" styleClass="a"></p-toast>`\r\n})\r\nexport class CardComponent {}\r\n'
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toBe(
            "import { Component } from '@angular/core';\r\n@Component({\r\n    selector: 'app-card',\r\n    template: `<p-toast class=\"\\u0062 a\"></p-toast>`\r\n})\r\nexport class CardComponent {}\r\n"
        );
    });

    it('leaves a tag with two static styleClass attributes alone and reports a conflict', async () => {
        const { read, warnings } = await runWithWarnings({ '/src/app/app.html': '<p-message styleClass="ok"></p-message>\n<p-toast styleClass="a" class="b" styleClass="c"></p-toast>\n' });
        expect(read('/src/app/app.html')).toBe('<p-message styleClass="ok"></p-message>\n<p-toast styleClass="a" class="b" styleClass="c"></p-toast>\n'.replace('styleClass="ok"', 'class="ok"'));
        expect(warnings).toContain('/src/app/app.html:2');
    });

    it('leaves a tag with two [styleClass] bindings alone and reports a conflict', async () => {
        const { read, warnings } = await runWithWarnings({ '/src/app/app.html': '<p-message styleClass="ok"></p-message>\n<p-toast [styleClass]="a" [styleClass]="b"></p-toast>\n' });
        expect(read('/src/app/app.html')).toBe('<p-message styleClass="ok"></p-message>\n<p-toast [styleClass]="a" [styleClass]="b"></p-toast>\n'.replace('styleClass="ok"', 'class="ok"'));
        expect(warnings).toContain('/src/app/app.html:2');
    });

    it('leaves a tag with two bind-styleClass bindings alone and reports a conflict', async () => {
        const { read, warnings } = await runWithWarnings({ '/src/app/app.html': '<p-message styleClass="ok"></p-message>\n<p-toast bind-styleClass="a" bind-styleClass="b"></p-toast>\n' });
        expect(read('/src/app/app.html')).toBe('<p-message styleClass="ok"></p-message>\n<p-toast bind-styleClass="a" bind-styleClass="b"></p-toast>\n'.replace('styleClass="ok"', 'class="ok"'));
        expect(warnings).toContain('/src/app/app.html:2');
    });

    it('leaves a tag with both [styleClass] and bind-styleClass alone and reports a conflict', async () => {
        const { read, warnings } = await runWithWarnings({ '/src/app/app.html': '<p-message styleClass="ok"></p-message>\n<p-toast [styleClass]="a" bind-styleClass="b"></p-toast>\n' });
        expect(read('/src/app/app.html')).toBe('<p-message styleClass="ok"></p-message>\n<p-toast [styleClass]="a" bind-styleClass="b"></p-toast>\n'.replace('styleClass="ok"', 'class="ok"'));
        expect(warnings).toContain('/src/app/app.html:2');
    });

    it('leaves a tag with a styleClass and a bare styleClass alone and reports a conflict', async () => {
        const { read, warnings } = await runWithWarnings({ '/src/app/app.html': '<p-message styleClass="ok"></p-message>\n<p-toast styleClass="a" styleClass></p-toast>\n' });
        expect(read('/src/app/app.html')).toBe('<p-message styleClass="ok"></p-message>\n<p-toast styleClass="a" styleClass></p-toast>\n'.replace('styleClass="ok"', 'class="ok"'));
        expect(warnings).toContain('/src/app/app.html:2');
    });

    it('leaves a styleClass with an i18n-styleClass marker alone and reports a conflict when it would merge into class', async () => {
        const { read, warnings } = await runWithWarnings({ '/src/app/app.html': '<p-message styleClass="ok"></p-message>\n<p-toast class="b" styleClass="a" i18n-styleClass></p-toast>\n' });
        expect(read('/src/app/app.html')).toBe('<p-message styleClass="ok"></p-message>\n<p-toast class="b" styleClass="a" i18n-styleClass></p-toast>\n'.replace('styleClass="ok"', 'class="ok"'));
        expect(warnings).toContain('/src/app/app.html:2');
    });

    it('leaves a styleClass alone and reports a conflict when it would merge into a class with an i18n-class marker', async () => {
        const { read, warnings } = await runWithWarnings({ '/src/app/app.html': '<p-message styleClass="ok"></p-message>\n<p-toast i18n-class class="b" styleClass="a"></p-toast>\n' });
        expect(read('/src/app/app.html')).toBe('<p-message styleClass="ok"></p-message>\n<p-toast i18n-class class="b" styleClass="a"></p-toast>\n'.replace('styleClass="ok"', 'class="ok"'));
        expect(warnings).toContain('/src/app/app.html:2');
    });

    it('leaves a styleClass alone and reports a conflict when renaming its i18n marker would duplicate i18n-class', async () => {
        const { read, warnings } = await runWithWarnings({ '/src/app/app.html': '<p-message styleClass="ok"></p-message>\n<p-toast i18n-class i18n-styleClass styleClass="a"></p-toast>\n' });
        expect(read('/src/app/app.html')).toBe('<p-message styleClass="ok"></p-message>\n<p-toast i18n-class i18n-styleClass styleClass="a"></p-toast>\n'.replace('styleClass="ok"', 'class="ok"'));
        expect(warnings).toContain('/src/app/app.html:2');
    });

    it('renames the i18n-styleClass marker of a renamed styleClass to i18n-class and keeps its value', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': '<p-toast i18n-styleClass="toast style|shown on the toast@@toastStyle" styleClass="Hello"></p-toast>\n'
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe('<p-toast i18n-class="toast style|shown on the toast@@toastStyle" class="Hello"></p-toast>\n');
    });

    it('leaves the i18n-styleClass marker of a bound [styleClass] alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': '<p-toast i18n-styleClass [styleClass]="v"></p-toast>\n'
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe('<p-toast i18n-styleClass [class]="v"></p-toast>\n');
    });

    it('renames the i18n-styleClass marker in an inline template and reports a duplicate styleClass at its line', async () => {
        const source =
            'import { Component } from \'@angular/core\';\n@Component({\n    selector: \'app-x\',\n    template: `<p-toast i18n-styleClass styleClass="a"></p-toast>\n<p-toast styleClass="b" styleClass="c"></p-toast>`\n})\nexport class X {}\n';
        const { read, warnings } = await runWithWarnings({ '/src/app/x.component.ts': source });
        expect(read('/src/app/x.component.ts')).toBe(source.replace('i18n-styleClass styleClass="a"', 'i18n-class class="a"'));
        expect(warnings).toContain('/src/app/x.component.ts:5');
    });

    it('renames [styleClass] and reports a conflict for a static styleClass next to it, which the binding overrides', async () => {
        const html = `<p-message styleClass="ok"></p-message>\n<p-toast [styleClass]="'w-fit'" styleClass="w-0"></p-toast>\n`;
        const { read, warnings } = await runWithWarnings({ '/src/app/app.html': html });
        expect(read('/src/app/app.html')).toBe(`<p-message class="ok"></p-message>\n<p-toast [class]="'w-fit'" styleClass="w-0"></p-toast>\n`);
        expect(warnings).toContain('/src/app/app.html:2');
    });
});

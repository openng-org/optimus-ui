import { describe, expect, it } from 'vitest';
import { createAppTree, createMigrationRunner } from './helpers';

const run = async (source: string): Promise<string> => {
    const runner = createMigrationRunner();
    const tree = createAppTree({ '/src/app/app.component.ts': source });
    const result = await runner.runSchematic('config-overlay-options-signal', {}, tree);
    return result.readContent('/src/app/app.component.ts');
};

const runWithWarnings = async (files: Record<string, string>): Promise<{ read: (path: string) => string; warnings: string }> => {
    const runner = createMigrationRunner();
    const tree = createAppTree(files);
    const warnings: string[] = [];
    runner.logger.subscribe((entry) => {
        if (entry.level === 'warn') {
            warnings.push(entry.message);
        }
    });
    const result = await runner.runSchematic('config-overlay-options-signal', {}, tree);
    return { read: (path) => result.readContent(path), warnings: warnings.join('\n') };
};

describe('config-overlay-options-signal', () => {
    it('rewrites an assignment on an inject(Optimus) property to .set()', async () => {
        const output = await run(`import { inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

export class AppComponent {
    config = inject(Optimus);

    constructor() {
        this.config.overlayOptions = { mode: 'modal', responsive: { breakpoint: '640px' } };
    }
}
`);
        expect(output).toContain(`this.config.overlayOptions.set({ mode: 'modal', responsive: { breakpoint: '640px' } });`);
        expect(output).not.toContain('overlayOptions = {');
    });

    it('rewrites reads on a constructor parameter typed Optimus to () calls', async () => {
        const output = await run(`import { Optimus } from '@openng/optimus-ui/config';

export class AppComponent {
    constructor(private primeng: Optimus) {}

    mode() {
        const merged = { ...this.primeng.overlayOptions, target: '@parent' };
        return this.primeng.overlayOptions?.mode ?? this.primeng.overlayOptions.responsive?.direction;
    }
}
`);
        expect(output).toContain(`{ ...this.primeng.overlayOptions(), target: '@parent' }`);
        expect(output).toContain(`this.primeng.overlayOptions()?.mode ?? this.primeng.overlayOptions().responsive?.direction`);
    });

    it('handles a local variable and a direct inject(Optimus) chain', async () => {
        const output = await run(`import { inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

export function setup() {
    const optimus: Optimus = inject(Optimus);
    optimus.overlayOptions = { autoZIndex: false };
    return inject(Optimus).overlayOptions.baseZIndex;
}
`);
        expect(output).toContain(`optimus.overlayOptions.set({ autoZIndex: false });`);
        expect(output).toContain(`inject(Optimus).overlayOptions().baseZIndex`);
    });

    it('leaves already-migrated call sites alone', async () => {
        const source = `import { inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

export class AppComponent {
    config = inject(Optimus);

    update() {
        this.config.overlayOptions.set({ mode: 'modal' });
        this.config.overlayOptions.update((options) => ({ ...options, target: '@parent' }));
        return this.config.overlayOptions().mode;
    }
}
`;
        expect(await run(source)).toBe(source);
    });

    it('does not touch overlayOptions on a receiver that is not the Optimus service', async () => {
        const source = `import { viewChild } from '@angular/core';
import { Select } from '@openng/optimus-ui/select';

export class AppComponent {
    select = viewChild.required(Select);
    settings = { overlayOptions: { mode: 'modal' } };

    apply() {
        this.select().overlayOptions = this.settings.overlayOptions;
    }
}
`;
        expect(await run(source)).toBe(source);
    });

    it('reports a config-looking receiver it cannot prove is the service instead of rewriting it', async () => {
        const runner = createMigrationRunner();
        const source = `export class AppComponent {
    constructor(private config: any) {}

    apply() {
        this.config.overlayOptions = { mode: 'modal' };
    }
}
`;
        const tree = createAppTree({ '/src/app/app.component.ts': source });
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        const result = await runner.runSchematic('config-overlay-options-signal', {}, tree);
        expect(result.readContent('/src/app/app.component.ts')).toBe(source);
        expect(warnings.join('\n')).toContain('/src/app/app.component.ts:5');
    });

    it('reports compound assignments for manual review instead of rewriting them', async () => {
        const runner = createMigrationRunner();
        const source = `import { inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

export class AppComponent {
    config = inject(Optimus);

    apply() {
        this.config.overlayOptions ??= {};
    }
}
`;
        const tree = createAppTree({ '/src/app/app.component.ts': source });
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        const result = await runner.runSchematic('config-overlay-options-signal', {}, tree);
        expect(result.readContent('/src/app/app.component.ts')).toBe(source);
        expect(warnings.join('\n')).toContain('/src/app/app.component.ts:8');
    });

    it('rewrites an assignment whose value spreads the current options', async () => {
        const output = await run(`import { inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

export class AppComponent {
    config = inject(Optimus);

    apply() {
        this.config.overlayOptions = { ...this.config.overlayOptions, mode: 'modal' };
        this.config.overlayOptions = this.config.overlayOptions;
    }
}
`);
        expect(output).toContain(`this.config.overlayOptions.set({ ...this.config.overlayOptions(), mode: 'modal' });`);
        expect(output).toContain(`this.config.overlayOptions.set(this.config.overlayOptions());`);
    });

    it('unwraps casts and non-null assertions on the receiver and the inject() initializer', async () => {
        const output = await run(`import { inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

export class AppComponent {
    config = inject(Optimus) as Optimus;

    mode() {
        return (this.config!).overlayOptions?.mode;
    }
}
`);
        expect(output).toContain(`(this.config!).overlayOptions()?.mode`);
    });

    it('reports nested member writes and delete instead of mutating the signal value in place', async () => {
        const source = `import { inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

export class AppComponent {
    config = inject(Optimus);

    apply() {
        this.config.overlayOptions.hideOnEscape = false;
        this.config.overlayOptions.responsive!.direction = 'top';
        delete this.config.overlayOptions.listener;
        const same = (this.config.overlayOptions = {});
    }
}
`;
        const { read, warnings } = await runWithWarnings({ '/src/app/app.component.ts': source });
        expect(read('/src/app/app.component.ts')).toBe(source);
        expect(warnings).toContain('/src/app/app.component.ts:8');
        expect(warnings).toContain('/src/app/app.component.ts:9');
        expect(warnings).toContain('/src/app/app.component.ts:10');
        expect(warnings).toContain('/src/app/app.component.ts:11');
    });

    it('resolves bindings by scope, so a same-named variable elsewhere in the file is left alone', async () => {
        const source = `import { inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

export class AppComponent {
    config = inject(Optimus);

    mode() {
        return this.config.overlayOptions.mode;
    }
}

export function apply(config: { overlayOptions: object }) {
    config.overlayOptions = {};
}
`;
        const { read, warnings } = await runWithWarnings({ '/src/app/app.component.ts': source });
        const output = read('/src/app/app.component.ts');
        expect(output).toContain(`return this.config.overlayOptions().mode;`);
        expect(output).toContain(`    config.overlayOptions = {};`);
        expect(warnings).toContain('/src/app/app.component.ts:13');
    });

    it('reports template bindings that read the property in .html files and inline templates', async () => {
        const { read, warnings } = await runWithWarnings({
            '/src/app/app.html': `<p-select [overlayOptions]="config.overlayOptions"></p-select>\n<p-select [overlayOptions]="config.overlayOptions()"></p-select>\n`,
            '/src/app/inline.component.ts': `import { Component, inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

@Component({
    selector: 'app-inline',
    template: \`
        <p-select [overlayOptions]="primeng.overlayOptions"></p-select>
    \`
})
export class InlineComponent {
    primeng = inject(Optimus);
}
`
        });
        expect(read('/src/app/app.html')).toContain(`[overlayOptions]="config.overlayOptions"`);
        expect(warnings).toContain('/src/app/app.html:1');
        expect(warnings).not.toContain('/src/app/app.html:2');
        expect(warnings).toContain('/src/app/inline.component.ts:7');
    });

    it('reports template bindings in the inline template of a component whose decorator is imported under an alias or a namespace', async () => {
        const inline = (imports: string, decorator: string) => `${imports}
import { Optimus } from '@openng/optimus-ui/config';

@${decorator}({
    selector: 'app-inline',
    template: \`
        <p-select [overlayOptions]="primeng.overlayOptions"></p-select>
    \`
})
export class InlineComponent {
    primeng = inject(Optimus);
}
`;
        const { warnings } = await runWithWarnings({
            '/src/app/aliased.component.ts': inline(`import { Component as NgComponent, inject } from '@angular/core';`, 'NgComponent'),
            '/src/app/namespaced.component.ts': inline(`import * as ng from '@angular/core';\nimport { inject } from '@angular/core';`, 'ng.Component')
        });
        expect(warnings).toContain('/src/app/aliased.component.ts:7');
        expect(warnings).toContain('/src/app/namespaced.component.ts:8');
    });

    it('reports a non-literal inline component template under its own header, not as an overlayOptions access', async () => {
        const source = `import { Component, inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

const TEMPLATE = '<p-select [overlayOptions]="primeng.overlayOptions"></p-select>';

@Component({
    selector: 'app-inline',
    template: TEMPLATE
})
export class InlineComponent {
    primeng = inject(Optimus);
}
`;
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
        const result = await runner.runSchematic('config-overlay-options-signal', {}, createAppTree({ '/src/app/inline.component.ts': source }));
        expect(result.readContent('/src/app/inline.component.ts')).toBe(source);
        const combined = warnings.join('\n');
        expect(combined).toContain('could not be scanned');
        expect(combined).toContain('/src/app/inline.component.ts:8');
        expect(combined).not.toContain('overlayOptions access(es)');
        expect(infos.join('\n')).toContain('No programmatic usages of Optimus.overlayOptions were found to rewrite.');
    });

    it('reports a non-literal inline component template whose class inherits the Optimus service from a base class in another file', async () => {
        const { warnings } = await runWithWarnings({
            '/src/app/base.ts': `import { inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

export abstract class Base {
    config = inject(Optimus);
}
`,
            '/src/app/child.component.ts': `import { Component } from '@angular/core';
import { Base } from './base';

const TEMPLATE = '<p-select [overlayOptions]="config.overlayOptions"></p-select>';

@Component({
    selector: 'app-child',
    template: TEMPLATE
})
export class ChildComponent extends Base {}
`
        });
        expect(warnings).toContain('could not be scanned');
        expect(warnings).toContain('/src/app/child.component.ts:8');
    });

    it('reports a non-literal inline component template that reaches the Optimus service through an aliased re-export', async () => {
        const { warnings } = await runWithWarnings({
            '/src/app/config.ts': `export { Optimus as AppConfig } from '@openng/optimus-ui/config';
`,
            '/src/app/aliased.component.ts': `import { Component, inject } from '@angular/core';
import { AppConfig } from './config';

const TEMPLATE = '<p-select [overlayOptions]="config.overlayOptions"></p-select>';

@Component({
    selector: 'app-aliased',
    template: TEMPLATE
})
export class AliasedComponent {
    config = inject(AppConfig);
}
`
        });
        expect(warnings).toContain('could not be scanned');
        expect(warnings).toContain('/src/app/aliased.component.ts:8');
    });

    it('reports a non-literal inline component template at its line in the rewritten file', async () => {
        const source = `import { Component, inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

export function setup() {
    const optimus: Optimus = inject(Optimus);
    optimus.overlayOptions =
        { autoZIndex: false };
}

const TEMPLATE = '<p-select [overlayOptions]="primeng.overlayOptions"></p-select>';

@Component({
    selector: 'app-inline',
    template: TEMPLATE
})
export class InlineComponent {
    primeng = inject(Optimus);
}
`;
        const { read, warnings } = await runWithWarnings({ '/src/app/inline.component.ts': source });
        const output = read('/src/app/inline.component.ts');
        expect(output).toContain('optimus.overlayOptions.set({ autoZIndex: false });');
        const templateLine = output.split('\n').findIndex((line) => line.includes('template: TEMPLATE')) + 1;
        expect(templateLine).toBe(13);
        expect(warnings).toContain(`/src/app/inline.component.ts:${templateLine}`);
        expect(warnings).not.toContain('/src/app/inline.component.ts:14');
    });

    it('reports an inline template access at its source line when an escaped newline precedes it', async () => {
        const plain = `import { Component } from '@angular/core';
@Component({ template: '\\n<p-select [overlayOptions]="config.overlayOptions"></p-select>' })
export class PlainComponent {}
`;
        const wrapped = `import { Component } from '@angular/core';
@Component(({ template: '\\n<p-select [overlayOptions]="config.overlayOptions"></p-select>' }) as any)
export class WrappedComponent {}
`;
        const { warnings } = await runWithWarnings({ '/src/app/plain.component.ts': plain, '/src/app/wrapped.component.ts': wrapped });
        expect(warnings).toContain('/src/app/plain.component.ts:2');
        expect(warnings).toContain('/src/app/wrapped.component.ts:2');
        expect(warnings).not.toContain('/src/app/plain.component.ts:3');
        expect(warnings).not.toContain('/src/app/wrapped.component.ts:3');
    });

    it('reports leftovers at their lines in the rewritten file when a multi-line assignment above them loses a line break', async () => {
        const source = `import { Component, inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';

export function setup() {
    const optimus: Optimus = inject(Optimus);
    optimus.overlayOptions =
        { autoZIndex: false };
    optimus.overlayOptions ??= { autoZIndex: true };
}

@Component({
    selector: 'app-inline',
    template: '<p-select [overlayOptions]="primeng.overlayOptions"></p-select>'
})
export class InlineComponent {
    primeng = inject(Optimus);
}
`;
        const { read, warnings } = await runWithWarnings({ '/src/app/inline.component.ts': source });
        const lines = read('/src/app/inline.component.ts').split('\n');
        const compoundLine = lines.findIndex((line) => line.includes('??=')) + 1;
        const templateLine = lines.findIndex((line) => line.includes('template:')) + 1;
        expect([compoundLine, templateLine]).toEqual([7, 12]);
        expect(warnings).toContain('/src/app/inline.component.ts:7');
        expect(warnings).toContain('/src/app/inline.component.ts:12');
        expect(warnings).not.toContain('/src/app/inline.component.ts:8');
        expect(warnings).not.toContain('/src/app/inline.component.ts:13');
    });

    it('counts lines like TypeScript when the rewritten file uses CR-only line endings', async () => {
        const source = [
            `import { inject } from '@angular/core';`,
            `import { Optimus } from '@openng/optimus-ui/config';`,
            ``,
            `export function setup() {`,
            `    const optimus: Optimus = inject(Optimus);`,
            `    optimus.overlayOptions =`,
            `        { autoZIndex: false };`,
            `    optimus.overlayOptions ??= { autoZIndex: true };`,
            `}`,
            ``
        ].join('\r');
        const { read, warnings } = await runWithWarnings({ '/src/app/setup.ts': source });
        expect(read('/src/app/setup.ts')).toContain('optimus.overlayOptions.set({ autoZIndex: false });');
        expect([...warnings.matchAll(/\/src\/app\/setup\.ts:(\d+)/g)].map((match) => Number(match[1]))).toEqual([7]);
    });

    it('skips node_modules and dist', async () => {
        const source = `import { inject } from '@angular/core';
import { Optimus } from '@openng/optimus-ui/config';
export const config = inject(Optimus);
config.overlayOptions = {};
`;
        const { read, warnings } = await runWithWarnings({ '/node_modules/lib/index.ts': source, '/dist/app/main.ts': source });
        expect(read('/node_modules/lib/index.ts')).toBe(source);
        expect(read('/dist/app/main.ts')).toBe(source);
        expect(warnings).toBe('');
    });
});

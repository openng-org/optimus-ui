import { describe, expect, it } from 'vitest';
import { createAppTree, createMigrationRunner } from './helpers';
import { removeDeadInputsInHtml } from '../utils/removed-inputs';
import { TEXT_BEFORE_LISTED_TAG_CASES } from './template-tag-cases';

describe('remove-dead-inputs', () => {
    it('removes showTransformOptions/hideTransformOptions/showTransitionOptions/hideTransitionOptions from p-toast', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast showTransformOptions="translateY(100%)" [hideTransformOptions]="hideTf" showTransitionOptions="300ms" hideTransitionOptions="250ms" [life]="3000"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        const html = result.readContent('/src/app/app.html');
        expect(html).not.toContain('TransformOptions');
        expect(html).not.toContain('TransitionOptions');
        expect(html).toBe(`<p-toast [life]="3000"></p-toast>\n`);
    });

    it('removes the same inputs from p-toastItem', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toastItem [showTransformOptions]="a" [hideTransformOptions]="b" [message]="msg"></p-toastItem>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toastItem [message]="msg"></p-toastItem>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-message', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-message showTransitionOptions="300ms" [hideTransitionOptions]="hideTf" [severity]="'info'"></p-message>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        const html = result.readContent('/src/app/app.html');
        expect(html).not.toContain('TransitionOptions');
        expect(html).toBe(`<p-message [severity]="'info'"></p-message>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-overlay', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-overlay [(visible)]="visible" showTransitionOptions=".12s ease" [hideTransitionOptions]="hideTf"></p-overlay>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        const html = result.readContent('/src/app/app.html');
        expect(html).not.toContain('TransitionOptions');
        expect(html).toBe(`<p-overlay [(visible)]="visible"></p-overlay>\n`);
    });

    it('removes autofocus/inputId from p-togglebutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-togglebutton autofocus inputId="toggle" [(ngModel)]="checked"></p-togglebutton>\n<p-togglebutton [autofocus]="focus" [inputId]="id" onLabel="On"></p-togglebutton>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-togglebutton [(ngModel)]="checked"></p-togglebutton>\n<p-togglebutton onLabel="On"></p-togglebutton>\n`);
    });

    it('removes autofocus/inputId from the p-toggleButton and p-toggle-button aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toggleButton [autofocus]="true"></p-toggleButton>\n<p-toggle-button inputId="toggle"></p-toggle-button>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toggleButton></p-toggleButton>\n<p-toggle-button></p-toggle-button>\n`);
    });

    it('keeps autofocus/inputId on other selectors and does not report their programmatic usages', async () => {
        const runner = createMigrationRunner();
        const html = `<p-radiobutton autofocus inputId="radio"></p-radiobutton>\n`;
        const ts = `import { Component } from '@angular/core';

@Component({ selector: 'app-x', template: '' })
export class XComponent {
    focus(el: HTMLInputElement) {
        return el.autofocus;
    }
}
`;
        const tree = createAppTree({ '/src/app/app.html': html, '/src/app/x.component.ts': ts });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(html);
        expect(result.readContent('/src/app/x.component.ts')).toBe(ts);
        expect(warnings.join('\n')).toBe('');
    });

    it('removes transitionOptions from p-fieldset, but not from other selectors', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-fieldset legend="L" transitionOptions="300ms"></p-fieldset>\n<p-fieldset [transitionOptions]="t" [toggleable]="true"></p-fieldset>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-fieldset legend="L"></p-fieldset>\n<p-fieldset [toggleable]="true"></p-fieldset>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-scrolltop and its aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-scrolltop [threshold]="100" showTransitionOptions=".3s" [hideTransitionOptions]="hide"></p-scrolltop>\n<p-scrollTop showTransitionOptions=".3s" target="parent"></p-scrollTop>\n<p-scroll-top [showTransitionOptions]="show" hideTransitionOptions=".3s" />\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-scrolltop [threshold]="100"></p-scrolltop>\n<p-scrollTop target="parent"></p-scrollTop>\n<p-scroll-top />\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`);
    });

    it('removes transitionOptions from p-accordion, but not from its panels or other selectors', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-accordion value="0" transitionOptions="300ms"></p-accordion>\n<p-accordion [transitionOptions]="t" [multiple]="true"><p-accordion-panel value="0"></p-accordion-panel></p-accordion>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-accordion value="0"></p-accordion>\n<p-accordion [multiple]="true"><p-accordion-panel value="0"></p-accordion-panel></p-accordion>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-popover', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-popover #op showTransitionOptions=".3s" [hideTransitionOptions]="hide" [dismissable]="true"></p-popover>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-popover #op [dismissable]="true"></p-popover>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-autocomplete and its aliases, but not from p-dialog', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-autocomplete [suggestions]="items" showTransitionOptions=".3s" [hideTransitionOptions]="hide"></p-autocomplete>\n<p-autoComplete [suggestions]="items" showTransitionOptions=".3s"></p-autoComplete>\n<p-auto-complete [suggestions]="items" [hideTransitionOptions]="hide"></p-auto-complete>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(
            `<p-autocomplete [suggestions]="items"></p-autocomplete>\n<p-autoComplete [suggestions]="items"></p-autoComplete>\n<p-auto-complete [suggestions]="items"></p-auto-complete>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        );
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-password, but not from an input with pPassword or p-dialog', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-password [(ngModel)]="value" showTransitionOptions=".3s" [hideTransitionOptions]="hide" [feedback]="false"></p-password>\n<input pPassword showTransitionOptions=".3s" />\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-password [(ngModel)]="value" [feedback]="false"></p-password>\n<input pPassword showTransitionOptions=".3s" />\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`);
    });

    it('removes transitionOptions from p-panel, but not from other selectors', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-panel header="Details" transitionOptions="300ms"></p-panel>\n<p-panel [transitionOptions]="t" [toggleable]="true"></p-panel>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-panel header="Details"></p-panel>\n<p-panel [toggleable]="true"></p-panel>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`);
    });

    it('removes transitionOptions from p-drawer, but not from other selectors', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-drawer [(visible)]="visible" transitionOptions="300ms" position="right"></p-drawer>\n<p-drawer [transitionOptions]="t" header="Menu"></p-drawer>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-drawer [(visible)]="visible" position="right"></p-drawer>\n<p-drawer header="Menu"></p-drawer>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-datepicker, but not from other selectors', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-datepicker [(ngModel)]="date" showTransitionOptions="150ms" hideTransitionOptions="100ms"></p-datepicker>\n<p-datePicker [showTransitionOptions]="show" [showIcon]="true"></p-datePicker>\n<p-date-picker [hideTransitionOptions]="hide"></p-date-picker>\n<p-select showTransitionOptions="150ms"></p-select>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-datepicker [(ngModel)]="date"></p-datepicker>\n<p-datePicker [showIcon]="true"></p-datePicker>\n<p-date-picker></p-date-picker>\n<p-select showTransitionOptions="150ms"></p-select>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-tieredmenu and its aliases, but not from p-contextmenu', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tieredmenu #menu [model]="items" [popup]="true" showTransitionOptions=".3s" [hideTransitionOptions]="hide"></p-tieredmenu>\n<p-tieredMenu [model]="items" showTransitionOptions=".3s"></p-tieredMenu>\n<p-tiered-menu [model]="items" [hideTransitionOptions]="hide"></p-tiered-menu>\n<p-contextmenu [model]="items" showTransitionOptions=".3s"></p-contextmenu>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(
            `<p-tieredmenu #menu [model]="items" [popup]="true"></p-tieredmenu>\n<p-tieredMenu [model]="items"></p-tieredMenu>\n<p-tiered-menu [model]="items"></p-tiered-menu>\n<p-contextmenu [model]="items" showTransitionOptions=".3s"></p-contextmenu>\n`
        );
    });

    it('removes transitionOptions from p-panelmenu and its aliases, but not from other selectors', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-panelmenu [model]="items" transitionOptions="300ms"></p-panelmenu>\n<p-panelMenu [transitionOptions]="t" [model]="items"></p-panelMenu>\n<p-panel-menu [model]="items" [multiple]="true" transitionOptions="300ms"></p-panel-menu>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(
            `<p-panelmenu [model]="items"></p-panelmenu>\n<p-panelMenu [model]="items"></p-panelMenu>\n<p-panel-menu [model]="items" [multiple]="true"></p-panel-menu>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`
        );
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-galleria', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-galleria [value]="images" showTransitionOptions=".3s" [hideTransitionOptions]="hide" [numVisible]="5"></p-galleria>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-galleria [value]="images" [numVisible]="5"></p-galleria>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-image', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-image [src]="src" showTransitionOptions=".3s" [hideTransitionOptions]="hide" [preview]="true"></p-image>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-image [src]="src" [preview]="true"></p-image>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-splitbutton and its aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-splitbutton label="Save" showTransitionOptions=".3s" [model]="items"></p-splitbutton>\n<p-splitButton label="Save" [hideTransitionOptions]="hide"></p-splitButton>\n<p-split-button showTransitionOptions=".3s" hideTransitionOptions=".1s" label="Save"></p-split-button>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(
            `<p-splitbutton label="Save" [model]="items"></p-splitbutton>\n<p-splitButton label="Save"></p-splitButton>\n<p-split-button label="Save"></p-split-button>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        );
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-menu, but not from p-menubar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-menu #menu [model]="items" [popup]="true" showTransitionOptions=".3s" [hideTransitionOptions]="hide"></p-menu>\n<p-menubar [model]="items" showTransitionOptions=".3s"></p-menubar>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-menu #menu [model]="items" [popup]="true"></p-menu>\n<p-menubar [model]="items" showTransitionOptions=".3s"></p-menubar>\n`);
    });

    it('removes removeStyleClass from p-fileupload and its alias', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-fileupload name="demo[]" removeStyleClass="my-remove" [multiple]="true"></p-fileupload>\n<p-fileUpload [removeStyleClass]="cls" url="/api/upload" />\n<p-fileupload cancelStyleClass="my-cancel"></p-fileupload>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-fileupload name="demo[]" [multiple]="true"></p-fileupload>\n<p-fileUpload url="/api/upload" />\n<p-fileupload cancelStyleClass="my-cancel"></p-fileupload>\n`);
    });

    it('removes root/first/last only from tags carrying the pOrganizationChartNode attribute selector', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<table pOrganizationChartNode [node]="node" [root]="true" first last="false" [collapsible]="true"></table>\n<table pOrganizationChartNode bind-first="isFirst" [node]="child"></table>\n<my-list [root]="true" first last></my-list>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<table pOrganizationChartNode [node]="node" [collapsible]="true"></table>\n<table pOrganizationChartNode [node]="child"></table>\n<my-list [root]="true" first last></my-list>\n`);
    });

    it('removes root/first/last from a pOrganizationChartNode tag in an inline component template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.component.ts': `import { Component } from '@angular/core';\n@Component({ selector: 'app-root', template: '<table pOrganizationChartNode [node]="node" [root]="true"></table>' })\nexport class AppComponent {}\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.component.ts')).toContain(`template: '<table pOrganizationChartNode [node]="node"></table>'`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-confirmpopup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-confirmpopup key="delete" showTransitionOptions=".3s" [hideTransitionOptions]="hide" [autoZIndex]="false"></p-confirmpopup>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-confirmpopup key="delete" [autoZIndex]="false"></p-confirmpopup>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-colorpicker and its aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-colorpicker showTransitionOptions=".3s" [hideTransitionOptions]="hide" format="rgb"></p-colorpicker>\n<p-colorPicker bind-showTransitionOptions="show"></p-colorPicker>\n<p-color-picker hideTransitionOptions=".1s"></p-color-picker>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-colorpicker format="rgb"></p-colorpicker>\n<p-colorPicker></p-colorPicker>\n<p-color-picker></p-color-picker>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`);
    });

    it('removes type only from tags carrying the pTemplate attribute selector', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tree [value]="nodes"><ng-template pTemplate="url" type="custom" let-node><a [href]="node.data">{{ node.label }}</a></ng-template><ng-template pTemplate [type]="kind" let-node>{{ node.label }}</ng-template></p-tree>\n<input type="text" />\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(
            `<p-tree [value]="nodes"><ng-template pTemplate="url" let-node><a [href]="node.data">{{ node.label }}</a></ng-template><ng-template pTemplate let-node>{{ node.label }}</ng-template></p-tree>\n<input type="text" />\n`
        );
    });

    it('does not report type as a leftover, since the name is too common elsewhere', async () => {
        const runner = createMigrationRunner();
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        const tree = createAppTree({ '/src/app/app.component.ts': `const type = this.template.type;\nthis.button.type = 'submit';\n` });
        await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(warnings.join('\n')).toBe('');
    });

    it('removes labelPosition/min/max from p-meterGroupLabel and its alias', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-meterGroupLabel [value]="value" labelPosition="end" [min]="0" [max]="max" labelOrientation="vertical"></p-meterGroupLabel>\n<p-metergrouplabel [value]="value" [labelPosition]="position" min="0" />\n<p-metergroup [value]="value" labelPosition="start" [min]="0" [max]="200"></p-metergroup>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(
            `<p-meterGroupLabel [value]="value" labelOrientation="vertical"></p-meterGroupLabel>\n<p-metergrouplabel [value]="value" />\n<p-metergroup [value]="value" labelPosition="start" [min]="0" [max]="200"></p-metergroup>\n`
        );
    });

    it('does not report labelPosition/min/max as leftovers, since they are still live on other components', async () => {
        const runner = createMigrationRunner();
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        const tree = createAppTree({ '/src/app/app.component.ts': `const max = this.meterGroup.max;\nthis.slider.min = 0;\n` });
        await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(warnings.join('\n')).toBe('');
    });

    it('removes autofocus from p-checkbox and its aliases, but not from other selectors', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-checkbox autofocus [binary]="true"></p-checkbox>\n<p-checkBox [autofocus]="focus"></p-checkBox>\n<p-check-box autofocus></p-check-box>\n<p-radiobutton autofocus></p-radiobutton>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-checkbox [binary]="true"></p-checkbox>\n<p-checkBox></p-checkBox>\n<p-check-box></p-check-box>\n<p-radiobutton autofocus></p-radiobutton>\n`);
    });

    it('removes a bind-autofocus binding from p-checkbox', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-checkbox bind-autofocus="focus" [binary]="true"></p-checkbox>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-checkbox [binary]="true"></p-checkbox>\n`);
    });

    it('removes trackBy from p-dataview and its aliases, but not from other selectors', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-dataview [value]="products" [trackBy]="trackById"></p-dataview>\n<p-dataView trackBy="id" layout="grid"></p-dataView>\n<p-data-view bind-trackBy="trackById"></p-data-view>\n<p-tree [value]="nodes" [trackBy]="trackById"></p-tree>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-dataview [value]="products"></p-dataview>\n<p-dataView layout="grid"></p-dataView>\n<p-data-view></p-data-view>\n<p-tree [value]="nodes" [trackBy]="trackById"></p-tree>\n`);
    });

    it('does not report trackBy as a leftover, since it is still live on other components', async () => {
        const runner = createMigrationRunner();
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        const tree = createAppTree({ '/src/app/app.component.ts': `const trackBy = this.dataView.trackBy;\nthis.tree.trackBy = (index: number, node: any) => node.key;\n` });
        await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(warnings).toEqual([]);
    });

    it('does not report transitionOptions as a leftover, since it is still live on other components', async () => {
        const runner = createMigrationRunner();
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        const tree = createAppTree({ '/src/app/app.component.ts': `this.dialog.transitionOptions = '150ms';\n` });
        await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(warnings).toEqual([]);
    });

    it('leaves dead inputs alone inside ngNonBindable, but removes them from the element that carries it', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html':
                `<div ngNonBindable>\n    <p-toast showTransitionOptions="300ms" [life]="3000"></p-toast>\n    @if (show) { <table pOrganizationChartNode [root]="true"></table> }\n</div>\n` +
                `<p-message ngNonBindable showTransitionOptions="300ms"><p-toast hideTransitionOptions="250ms"></p-toast></p-message>\n` +
                `<p-toast showTransitionOptions="300ms" [life]="3000"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(
            `<div ngNonBindable>\n    <p-toast showTransitionOptions="300ms" [life]="3000"></p-toast>\n    @if (show) { <table pOrganizationChartNode [root]="true"></table> }\n</div>\n` +
                `<p-message ngNonBindable><p-toast hideTransitionOptions="250ms"></p-toast></p-message>\n` +
                `<p-toast [life]="3000"></p-toast>\n`
        );
    });

    it('leaves dead inputs alone inside ngNonBindable in an inline component template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.component.ts': `import { Component } from '@angular/core';\n@Component({ selector: 'app-root', template: '<pre ngNonBindable><p-toast showTransitionOptions="300ms"></p-toast></pre><p-toast showTransitionOptions="300ms"></p-toast>' })\nexport class AppComponent {}\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.component.ts')).toContain(`template: '<pre ngNonBindable><p-toast showTransitionOptions="300ms"></p-toast></pre><p-toast></p-toast>'`);
    });

    it('does not remove a similarly-named attribute on an unrelated selector', async () => {
        const runner = createMigrationRunner();
        const content = `<p-other showTransformOptions="x"></p-other>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('does not remove a bare attribute name that only shares a suffix (data-showTransformOptions)', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast data-showTransformOptions="x" [life]="3000"></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('does not corrupt a dead input name that only appears as text inside a different attribute value', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast [tooltip]="'toggle the showTransformOptions flag'" [life]="3000"></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('removes the canonical bind- form of a dead input binding', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast bind-showTransformOptions="transform" bind-hideTransitionOptions="'250ms'" position="top-right"></p-toast>\n<p-galleria [value]="images" bind-showTransitionOptions="duration"></p-galleria>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast position="top-right"></p-toast>\n<p-galleria [value]="images"></p-galleria>\n`);
    });

    it('removes the canonical bind- form inside an inline component template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.ts': `import { Component } from '@angular/core';\n@Component({ template: \`<p-message bind-showTransitionOptions="duration" severity="info"></p-message>\` })\nexport class App {\n    duration = '300ms';\n}\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.ts')).toContain('<p-message severity="info"></p-message>');
    });

    it('removes a dead input inside the inline template of a component whose decorator is imported under an alias', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.ts': `import { Component as NgComponent } from '@angular/core';\n@NgComponent({ template: \`<p-message showTransitionOptions="300ms" severity="info"></p-message>\` })\nexport class App {}\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.ts')).toContain('<p-message severity="info"></p-message>');
    });

    it('removes a dead input inside the inline template of component metadata wrapped in parentheses and an as cast', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.ts': `import { Component } from '@angular/core';\n@Component(({ template: \`<p-message showTransitionOptions="300ms" severity="info"></p-message>\` }) as any)\nexport class App {}\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.ts')).toContain('<p-message severity="info"></p-message>');
    });

    it('removes a dead input inside the inline template of a component decorated through a namespace import', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.ts': `import * as ng from '@angular/core';\n@ng.Component({ template: \`<p-message showTransitionOptions="300ms" severity="info"></p-message>\` })\nexport class App {}\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.ts')).toContain('<p-message severity="info"></p-message>');
    });

    it('does not remove an attribute that only ends with the bind- form (data-bind-showTransformOptions)', async () => {
        const runner = createMigrationRunner();
        const original = `<p-toast data-bind-showTransformOptions="x" bind-showTransformOptionsExtra="y"></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': original });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(original);
    });

    it('removes an unquoted bare-value attribute (showTransformOptions=translateY)', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast showTransformOptions=translateY [life]="3000"></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast [life]="3000"></p-toast>\n`);
    });

    it('removes the bindings inside an inline component template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` +
                '@Component({\n' +
                "    selector: 'app-card',\n" +
                '    template: `<p-toast showTransformOptions="translateY(100%)" [life]="3000"></p-toast>`\n' +
                '})\n' +
                `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        const ts = result.readContent('/src/app/card.component.ts');
        expect(ts).not.toContain('showTransformOptions');
        expect(ts).toContain('<p-toast [life]="3000"></p-toast>');
    });

    it('reports a leftover for a programmatic property access, without modifying the file', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { Component, ViewChild } from '@angular/core';\n` +
            `import { Toast } from '@openng/optimus-ui/toast';\n\n` +
            `@Component({ selector: 'app-x', template: '' })\n` +
            `export class XComponent {\n` +
            `    @ViewChild(Toast) toast!: Toast;\n\n` +
            `    ngAfterViewInit() {\n` +
            `        console.log(this.toast.showTransformOptions);\n` +
            `    }\n` +
            `}\n`;
        const tree = createAppTree({ '/src/app/x.component.ts': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/x.component.ts')).toBe(content);
        const combined = warnings.join('\n');
        expect(combined).toContain('showTransformOptions');
        expect(combined).toContain('/src/app/x.component.ts:9');
    });

    it('names only the removed inputs that were found when reporting leftovers', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { Component, ViewChild } from '@angular/core';\n` +
            `import { FileUpload } from '@openng/optimus-ui/fileupload';\n\n` +
            `@Component({ selector: 'app-x', template: '' })\n` +
            `export class XComponent {\n` +
            `    @ViewChild(FileUpload) fileUpload!: FileUpload;\n\n` +
            `    ngAfterViewInit() {\n` +
            `        console.log(this.fileUpload.removeStyleClass);\n` +
            `    }\n` +
            `}\n`;
        const tree = createAppTree({ '/src/app/x.component.ts': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/x.component.ts')).toBe(content);
        const combined = warnings.join('\n');
        expect(combined).toContain('removed removeStyleClass inputs');
        expect(combined).not.toContain('showTransformOptions');
        expect(combined).toContain('/src/app/x.component.ts:9');
    });

    it('reports string-literal element accesses, computed keys and setInput()/inputBinding() calls, but not computed keys it cannot resolve', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { Component, inputBinding, signal, ViewChild } from '@angular/core';\n` +
            `import { FileUpload } from '@openng/optimus-ui/fileupload';\n\n` +
            `@Component({ selector: 'app-x', template: '' })\n` +
            `export class XComponent {\n` +
            `    @ViewChild(FileUpload) fileUpload!: FileUpload;\n\n` +
            `    run(ref: any, key: string) {\n` +
            `        console.log(this.fileUpload['removeStyleClass']);\n` +
            `        console.log(this.fileUpload[\`removeStyleClass\`]);\n` +
            `        ref.setInput('removeStyleClass', 'x');\n` +
            `        const bindings = [inputBinding('removeStyleClass', signal('x'))];\n` +
            `        const props = { ['removeStyleClass']: 'x' };\n` +
            `        console.log(this.fileUpload[key], bindings, props);\n` +
            `        ref.setInput('styleClass', 'x');\n` +
            `    }\n` +
            `}\n`;
        const tree = createAppTree({ '/src/app/x.component.ts': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/x.component.ts')).toBe(content);
        const combined = warnings.join('\n');
        expect(combined).toContain('Found 5 line(s) with references to the removed removeStyleClass inputs');
        for (const line of [9, 10, 11, 12, 13]) {
            expect(combined).toContain(`/src/app/x.component.ts:${line}`);
        }
        expect(combined).not.toContain('/src/app/x.component.ts:14');
        expect(combined).not.toContain('/src/app/x.component.ts:15');
    });

    it('reports object destructuring and spies of a removed input, but not array destructuring or rest elements', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { FileUpload } from '@openng/optimus-ui/fileupload';\n\n` +
            `export function check(fileUpload: FileUpload, values: string[]) {\n` +
            `    const { removeStyleClass } = fileUpload;\n` +
            `    const { removeStyleClass: cls, 'removeStyleClass': quoted } = fileUpload;\n` +
            `    const { options: { removeStyleClass: nested } } = { options: fileUpload };\n` +
            `    spyOn(fileUpload, 'removeStyleClass');\n` +
            `    vi.spyOn(fileUpload, 'removeStyleClass');\n` +
            `    jasmine.createSpy('removeStyleClass');\n` +
            `    const [first] = values;\n` +
            `    const { ...rest } = fileUpload;\n` +
            `    return [removeStyleClass, cls, quoted, nested, first, rest];\n` +
            `}\n\n` +
            `export function fromParameter({ removeStyleClass }: FileUpload = {} as FileUpload) {\n` +
            `    return removeStyleClass;\n` +
            `}\n`;
        const tree = createAppTree({ '/src/app/check.ts': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/check.ts')).toBe(content);
        const combined = warnings.join('\n');
        for (const line of [4, 5, 6, 7, 8, 15]) {
            expect(combined).toContain(`/src/app/check.ts:${line}`);
        }
        expect(combined.split('/src/app/check.ts:5').length - 1).toBe(1);
        expect(combined).toContain('Found 6 line(s) with references');
        for (const line of [9, 10, 11, 12, 16]) {
            expect(combined).not.toContain(`/src/app/check.ts:${line}`);
        }
    });

    it('reports a removed input name behind a type assertion', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { ComponentRef } from '@angular/core';\n` +
            `import { FileUpload } from '@openng/optimus-ui/fileupload';\n\n` +
            `export function check(ref: ComponentRef<FileUpload>, fileUpload: FileUpload) {\n` +
            `    ref.setInput('removeStyleClass' as any, 'x');\n` +
            `    jest.spyOn(fileUpload, 'removeStyleClass' as never);\n` +
            `    console.log(fileUpload[<keyof FileUpload>('removeStyleClass')]);\n` +
            `    console.log(fileUpload['removeStyleClass' satisfies string]!);\n` +
            `}\n`;
        const tree = createAppTree({ '/src/app/check.ts': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/check.ts')).toBe(content);
        const combined = warnings.join('\n');
        for (const line of [5, 6, 7, 8]) {
            expect(combined).toContain(`/src/app/check.ts:${line}`);
        }
    });

    it('reports twoWayBinding(), more spy helpers and calls through a bracket or comma callee', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { ComponentRef, signal, twoWayBinding } from '@angular/core';\n` +
            `import { FileUpload } from '@openng/optimus-ui/fileupload';\n\n` +
            `export function check(ref: ComponentRef<FileUpload>, fileUpload: FileUpload) {\n` +
            `    const bindings = [twoWayBinding('removeStyleClass', signal('x'))];\n` +
            `    sinon.stub(fileUpload, 'removeStyleClass');\n` +
            `    sinon.spy(fileUpload, 'removeStyleClass');\n` +
            `    jest.replaceProperty(fileUpload, 'removeStyleClass', 'x');\n` +
            `    ref['setInput']('removeStyleClass', 'x');\n` +
            `    (0, spyOn)(fileUpload, 'removeStyleClass');\n` +
            `    (ref.setInput)('removeStyleClass', 'x');\n` +
            `    sinon.spy(() => 'removeStyleClass');\n` +
            `    return bindings;\n` +
            `}\n`;
        const tree = createAppTree({ '/src/app/check.ts': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/check.ts')).toBe(content);
        const combined = warnings.join('\n');
        for (const line of [5, 6, 7, 8, 9, 10, 11]) {
            expect(combined).toContain(`/src/app/check.ts:${line}`);
        }
        expect(combined).not.toContain('/src/app/check.ts:12');
    });

    it('reports the line of a wrapped name literal, not the line of its wrapper', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { ComponentRef } from '@angular/core';\n` +
            `import { FileUpload } from '@openng/optimus-ui/fileupload';\n\n` +
            `export function check(ref: ComponentRef<FileUpload>, fileUpload: FileUpload) {\n` +
            `    ref.setInput((\n` +
            `        'removeStyleClass'\n` +
            `    ), 'x');\n` +
            `    console.log(fileUpload[(\n` +
            `        'removeStyleClass' as keyof FileUpload\n` +
            `    )]);\n` +
            `    const props = { [(\n` +
            `        'removeStyleClass'\n` +
            `    )]: 'x' };\n` +
            `    return props;\n` +
            `}\n`;
        const tree = createAppTree({ '/src/app/check.ts': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/check.ts')).toBe(content);
        const combined = warnings.join('\n');
        for (const line of [6, 9, 12]) {
            expect(combined).toContain(`/src/app/check.ts:${line}`);
        }
        for (const line of [5, 8, 11]) {
            expect(combined).not.toContain(`/src/app/check.ts:${line}`);
        }
    });

    it('reports in checks, createSpyObj method names, reflection, object-literal methods/accessors and class fields, but not class methods', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { FileUpload } from '@openng/optimus-ui/fileupload';\n\n` +
            `export function check(fileUpload: FileUpload, cache: Map<string, unknown>, text: string) {\n` +
            `    console.log('removeStyleClass' in fileUpload);\n` +
            `    jasmine.createSpyObj('FileUpload', ['upload', 'removeStyleClass']);\n` +
            `    Reflect.get(fileUpload, 'removeStyleClass');\n` +
            `    Object.defineProperty(fileUpload, 'removeStyleClass', { value: 'x' });\n` +
            `    sinon.replace(fileUpload, 'removeStyleClass', 'x');\n` +
            `    const config = { removeStyleClass() { return 'x'; }, get ['removeStyleClass']() { return 'x'; } };\n` +
            `    text.replace(text, 'removeStyleClass');\n` +
            `    (cache as any).get(text, 'removeStyleClass');\n` +
            `    return config;\n` +
            `}\n\n` +
            `export class MockFileUpload {\n` +
            `    removeStyleClass = 'x';\n` +
            `    styleClass = 'y';\n` +
            `    onRemove() {}\n` +
            `}\n\n` +
            `export class Host {\n` +
            `    removeStyleClass() {}\n` +
            `}\n`;
        const tree = createAppTree({ '/src/app/check.ts': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/check.ts')).toBe(content);
        const combined = warnings.join('\n');
        for (const line of [4, 5, 6, 7, 8, 9, 16]) {
            expect(combined).toContain(`/src/app/check.ts:${line}`);
        }
        for (const line of [10, 11, 17, 18, 22]) {
            expect(combined).not.toContain(`/src/app/check.ts:${line}`);
        }
    });

    it('reports sandbox replacements, qualified reflection, own-property checks and inputs metadata entries', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { Component } from '@angular/core';\n` +
            `import { FileUpload } from '@openng/optimus-ui/fileupload';\n\n` +
            `export function check(fileUpload: FileUpload, sandbox: sinon.SinonSandbox, text: string) {\n` +
            `    sandbox.replace(fileUpload, 'removeStyleClass', 'x');\n` +
            `    sandbox.replaceGetter(fileUpload, 'removeStyleClass', () => 'x');\n` +
            `    globalThis.Reflect.get(fileUpload, 'removeStyleClass');\n` +
            `    window.Object.defineProperty(fileUpload, 'removeStyleClass', { value: 'x' });\n` +
            `    Object.hasOwn(fileUpload, 'removeStyleClass');\n` +
            `    fileUpload.hasOwnProperty('removeStyleClass');\n` +
            `    Object.prototype.hasOwnProperty.call(fileUpload, 'removeStyleClass');\n` +
            `    text.replace(text, 'removeStyleClass');\n` +
            `    globalThis.cache.get(text, 'removeStyleClass');\n` +
            `    Object.prototype.hasOwnProperty.call('removeStyleClass', text);\n` +
            `}\n\n` +
            `@Component({ selector: 'app-upload', template: '', inputs: ['removeStyleClass: upload'] })\n` +
            `export class UploadComponent {}\n`;
        const tree = createAppTree({ '/src/app/check.ts': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/check.ts')).toBe(content);
        const combined = warnings.join('\n');
        for (const line of [5, 6, 7, 8, 9, 10, 11, 17]) {
            expect(combined).toContain(`/src/app/check.ts:${line}`);
        }
        for (const line of [12, 13, 14]) {
            expect(combined).not.toContain(`/src/app/check.ts:${line}`);
        }
    });

    it('does not report showTransitionOptions/hideTransitionOptions, since they are still live on other components', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { ComponentRef, SimpleChanges } from '@angular/core';\n` +
            `import { ConfirmPopup } from '@openng/optimus-ui/confirmpopup';\n` +
            `import { Toast } from '@openng/optimus-ui/toast';\n\n` +
            `export function check(ref: ComponentRef<ConfirmPopup>, changes: SimpleChanges, toast: Toast) {\n` +
            `    ref.setInput('showTransitionOptions', '150ms');\n` +
            `    console.log(changes['hideTransitionOptions'], toast.showTransitionOptions);\n` +
            `    console.log(toast.showTransformOptions);\n` +
            `}\n`;
        const tree = createAppTree({ '/src/app/check.ts': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/check.ts')).toBe(content);
        const combined = warnings.join('\n');
        expect(combined).toContain('Found 1 line(s) with references to the removed showTransformOptions inputs');
        expect(combined).toContain('/src/app/check.ts:8');
        expect(combined).not.toContain('/src/app/check.ts:6');
        expect(combined).not.toContain('/src/app/check.ts:7');
    });

    it('reports a non-literal inline component template for manual review, without modifying the file', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { Component } from '@angular/core';\n\n` +
            `const TEMPLATE = '<p-splitbutton label="Save" [showTransitionOptions]="opts"></p-splitbutton>';\n\n` +
            `@Component({\n` +
            `    selector: 'app-x',\n` +
            `    template: TEMPLATE\n` +
            `})\n` +
            `export class XComponent {}\n`;
        const constant = `export const label = '<p-toast showTransformOptions="x"></p-toast>';\n`;
        const tree = createAppTree({ '/src/app/x.component.ts': content, '/src/app/config.ts': constant });

        const infos: string[] = [];
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'info') {
                infos.push(entry.message);
            } else if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/x.component.ts')).toBe(content);
        const combined = warnings.join('\n');
        expect(combined).toContain('could not be scanned');
        expect(combined).toContain('bindings of the removed inputs');
        expect(combined).toContain('/src/app/x.component.ts:7');
        expect(combined).not.toContain('/src/app/config.ts');
        expect(infos.join('\n')).not.toContain('No bindings for the removed inputs were found to remove.');
    });

    it('does not rewrite non-template string literals in TypeScript', async () => {
        const runner = createMigrationRunner();
        const content = `export const label = '<p-toast showTransformOptions="x"></p-toast>';\n`;
        const tree = createAppTree({ '/src/app/config.ts': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/config.ts')).toBe(content);
    });

    it('removes a dead input inside a double-quoted inline template whose HTML attributes need escaped quotes', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` +
                '@Component({\n' +
                "    selector: 'app-card',\n" +
                '    template: "<p-toast showTransformOptions=\\"translateY(100%)\\" [life]=\\"3000\\"></p-toast>"\n' +
                '})\n' +
                `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        const ts = result.readContent('/src/app/card.component.ts');
        expect(ts).not.toContain('showTransformOptions');
        expect(ts).toContain('template: "<p-toast [life]=\\"3000\\"></p-toast>"');
    });

    it('does not rewrite a `template` property nested inside providers metadata', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { Component } from '@angular/core';\n` +
            '@Component({\n' +
            "    selector: 'app-card',\n" +
            '    template: \'<p-toast [life]="3000"></p-toast>\',\n' +
            "    providers: [{ provide: 'TPL', useValue: { template: '<p-toast showTransformOptions=\"x\"></p-toast>' } }]\n" +
            '})\n' +
            `export class CardComponent {}\n`;
        const tree = createAppTree({ '/src/app/card.component.ts': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toBe(content);
    });

    it('does not rewrite a `template` property belonging to a non-Component decorator', async () => {
        const runner = createMigrationRunner();
        const content = `function CustomDecorator(config: { template: string }) {\n` + '    return () => {};\n' + '}\n\n' + '@CustomDecorator({ template: \'<p-toast showTransformOptions="x"></p-toast>\' })\n' + `export class NotAComponent {}\n`;
        const tree = createAppTree({ '/src/app/not-a-component.ts': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/not-a-component.ts')).toBe(content);
    });

    it('does not touch node_modules or dist', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast showTransformOptions="x"></p-toast>\n`;
        const tree = createAppTree({
            '/node_modules/pkg/tpl.html': content,
            '/dist/app/tpl.html': content
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/node_modules/pkg/tpl.html')).toBe(content);
        expect(result.readContent('/dist/app/tpl.html')).toBe(content);
    });

    it('reports nothing on a workspace with no usage of the removed inputs', async () => {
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
        await runner.runSchematic('remove-dead-inputs', {}, createAppTree());
        expect(infos.join('\n')).toContain('No bindings for the removed inputs were found to remove.');
        expect(warnings.join('\n')).toBe('');
    });

    it('treats a backslash before the closing quote of an attribute value as an ordinary character', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast data-path="C:\\dir\\" showTransitionOptions=".3s"></p-toast>\n<p-toast hideTransitionOptions=".2s"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast data-path="C:\\dir\\"></p-toast>\n<p-toast></p-toast>\n`);
    });

    it("leaves a listed tag inside another listed tag's attribute value alone instead of editing both", async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast title="<p-message showTransitionOptions='.1s'>" showTransitionOptions=".3s"></p-toast>\n<p-message hideTransitionOptions=".2s"></p-message>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast title="<p-message showTransitionOptions='.1s'>"></p-toast>\n<p-message></p-message>\n`);
    });

    it("removes bindings from a real tag that follows tag-like text inside another element's attribute value", async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<div title="<p-toast "></div>\n<p-message showTransitionOptions=".3s"></p-message>\n">\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<div title="<p-toast "></div>\n<p-message></p-message>\n">\n`);
    });

    it('does not take a comparison in an interpolation or a control-flow block for a tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<span>{{ a < b }}</span>\n@if (a<b) {\n<p-message showTransitionOptions=".3s"></p-message>\n}\n<p-toast hideTransitionOptions=".2s"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<span>{{ a < b }}</span>\n@if (a<b) {\n<p-message></p-message>\n}\n<p-toast></p-toast>\n`);
    });

    it.each(TEXT_BEFORE_LISTED_TAG_CASES)('removes bindings from a listed tag that follows %s', async (_description, template) => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': template(' showTransitionOptions=".3s"')
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(template(''));
    });

    it('removes a name once when two groups list it for the same selector', () => {
        const groups = [
            { selector: 'p-toast', names: ['showTransitionOptions'] },
            { selector: 'p-toast', names: ['showTransitionOptions', 'hideTransitionOptions'] }
        ];
        const result = removeDeadInputsInHtml(`<p-toast showTransitionOptions=".3s" hideTransitionOptions=".2s" key="k"></p-toast>\n`, groups);
        expect(result.text).toBe(`<p-toast key="k"></p-toast>\n`);
        expect(result.removed).toEqual(['showTransitionOptions', 'hideTransitionOptions']);
    });

    it('leaves a commented-out listed tag alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<!-- <p-message showTransitionOptions=".1s"></p-message> -->\n<p-toast showTransitionOptions=".3s"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<!-- <p-message showTransitionOptions=".1s"></p-message> -->\n<p-toast></p-toast>\n`);
    });

    it('leaves a template that Angular cannot parse unchanged and reports it', async () => {
        // the unclosed @if block is a template error
        const html = `@if (a) {\n<p-toast showTransitionOptions=".3s"></p-toast>\n`;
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
        const tree = createAppTree({
            '/src/app/app.html': html
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(html);
        expect(warnings).toEqual([
            "Found 1 template(s) that could not be scanned because Angular's template parser reports an error in them — fix the error, then check them manually for bindings of the removed inputs and delete them:",
            '  /src/app/app.html'
        ]);
        expect(infos.join('\n')).not.toContain('No bindings for the removed inputs were found to remove.');
    });

    it('leaves a commented-out dead input between the attributes of a listed tag alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast /* showTransitionOptions=".1s" */ key="k" hideTransitionOptions=".2s"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast /* showTransitionOptions=".1s" */ key="k"></p-toast>\n`);
    });

    it('keeps the line break that ends a // comment in front of a removed input', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast // note\nshowTransitionOptions=".3s"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast // note\n></p-toast>\n`);
    });

    it('removes a dead input next to an escaped quote inside an interpolation in another attribute value', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast title="{{ 'inch\\"' }}" showTransitionOptions=".3s"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast title="{{ 'inch\\"' }}"></p-toast>\n`);
    });

    it('leaves a dead input name inside an interpolation string in another attribute value alone', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast title="{{ '\\" showTransitionOptions x' }}" key="k"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast title="{{ '\\" showTransitionOptions x' }}" key="k"></p-toast>\n`);
    });

    it('keeps a comment that directly follows a removed unquoted value', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast showTransitionOptions=.3s/* keep */ key="k"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast /* keep */ key="k"></p-toast>\n`);
    });

    it('removes a dead input that directly follows a comment', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast /* c */showTransitionOptions=".3s"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast /* c */></p-toast>\n`);
    });

    it('removes a dead input that a comment directly follows', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast showTransitionOptions=".3s"/* c */ key="k"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast /* c */ key="k"></p-toast>\n`);
    });

    it('keeps the space in front of a removed input that the next attribute directly follows', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': '<p-toast showTransitionOptions=".3s"key="k"></p-toast>\n'
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe('<p-toast key="k"></p-toast>\n');
    });

    it('removes a CRLF line break in front of a removed input whole', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': '<p-toast key="k"\r\nshowTransitionOptions=".3s"></p-toast>\r\n'
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe('<p-toast key="k"></p-toast>\r\n');
    });

    it('keeps the CRLF line breaks and escapes of an inline template it edits', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                'import { Component } from \'@angular/core\';\r\n@Component({\r\n    selector: \'app-card\',\r\n    template: `<p-toast key="k" showTransitionOptions=".3s">\r\n<div>\\t</div></p-toast>`\r\n})\r\nexport class CardComponent {}\r\n'
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toBe(
            "import { Component } from '@angular/core';\r\n@Component({\r\n    selector: 'app-card',\r\n    template: `<p-toast key=\"k\">\r\n<div>\\t</div></p-toast>`\r\n})\r\nexport class CardComponent {}\r\n"
        );
    });

    it('keeps the space in front of a removed input that a // comment directly follows', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': '<p-toast showTransitionOptions="x"// c\n></p-toast>\n'
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe('<p-toast // c\n></p-toast>\n');
    });

    it('removes the i18n marker of a removed input with it', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': '<p-toast i18n-showTransitionOptions="m|d" showTransitionOptions=".3s" key="k"></p-toast>\n<p-toast [showTransitionOptions]="v" i18n-showTransitionOptions></p-toast>\n'
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe('<p-toast key="k"></p-toast>\n<p-toast></p-toast>\n');
    });

    it('leaves an i18n marker alone when the tag has no attribute to remove', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': '<p-toast i18n-showTransitionOptions key="k"></p-toast>\n<p-dialog i18n-showTransitionOptions showTransitionOptions=".3s"></p-dialog>\n'
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe('<p-toast i18n-showTransitionOptions key="k"></p-toast>\n<p-dialog i18n-showTransitionOptions showTransitionOptions=".3s"></p-dialog>\n');
    });
});

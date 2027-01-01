import { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import { findComponentTemplateLiterals, findNonLiteralComponentTemplates } from '../../utils/component-decorator';
import { SKIP_DIRS } from '../../utils/package-json';
import { rewriteStyleClassInHtml, rewriteStyleClassInTypeScript } from '../../utils/styleclass';
import { isSkippedTemplate } from '../../utils/template-tags';

/**
 * Selectors whose `styleClass`/`[styleClass]` input was dropped in favor of binding the native
 * `class`/`[class]` attribute directly. Extend this list as more components make the same switch.
 */
export const MIGRATED_SELECTORS: readonly string[] = [
    'p-toast',
    'p-message',
    'p-tag',
    'p-skeleton',
    'p-card',
    'p-radiobutton',
    'p-radioButton',
    'p-radio-button',
    'p-progressBar',
    'p-progressbar',
    'p-progress-bar',
    'p-divider',
    'p-progressspinner',
    'p-progressSpinner',
    'p-progress-spinner',
    'p-toolbar',
    'p-timeline',
    'p-chip',
    'p-avatar',
    'p-splitter',
    'p-inputgroup',
    'p-inputGroup',
    'p-input-group',
    'p-togglebutton',
    'p-toggleButton',
    'p-toggle-button',
    'p-iconfield',
    'p-iconField',
    'p-icon-field',
    'p-inputicon',
    'p-inputIcon',
    'p-terminal',
    'p-metergroup',
    'p-meterGroup',
    'p-meter-group',
    'p-dock',
    'p-accordion',
    'p-scroll-panel',
    'p-scrollPanel',
    'p-scrollpanel',
    'p-inputnumber',
    'p-inputNumber',
    'p-input-number',
    'p-slider',
    'p-image',
    'p-autocomplete',
    'p-autoComplete',
    'p-auto-complete',
    'p-inplace',
    'p-splitbutton',
    'p-splitButton',
    'p-split-button',
    'p-paginator',
    'p-carousel',
    'p-password',
    'p-knob',
    'p-badge',
    'p-panel',
    'p-multiselect',
    'p-multiSelect',
    'p-multi-select',
    'p-dataview',
    'p-dataView',
    'p-data-view',
    'p-tree',
    'p-table',
    'p-datepicker',
    'p-datePicker',
    'p-date-picker',
    'p-blockUI',
    'p-blockui',
    'p-block-ui',
    'p-select',
    'p-menubar',
    'p-editor',
    'p-organizationchart',
    'p-organizationChart',
    'p-organization-chart',
    'p-panelmenu',
    'p-panelMenu',
    'p-panel-menu',
    'p-cascadeselect',
    'p-cascadeSelect',
    'p-cascade-select',
    'p-treeTable',
    'p-treetable',
    'p-tree-table',
    'p-megamenu',
    'p-megaMenu',
    'p-mega-menu',
    'p-toggleswitch',
    'p-toggleSwitch',
    'p-toggle-switch',
    'p-colorPicker',
    'p-colorpicker',
    'p-color-picker',
    'p-checkbox',
    'p-checkBox',
    'p-check-box',
    'p-listbox',
    'p-listBox',
    'p-list-box',
    'p-orderlist',
    'p-orderList',
    'p-order-list'
];

/**
 * Rewrites `styleClass="x"` to `class="x"` (merging into an existing static `class` attribute) and
 * `[styleClass]="expr"` to `[class]="expr"` on the selectors in {@link MIGRATED_SELECTORS}, whose
 * `styleClass` input was removed in this version in favor of the native `class` attribute — Angular
 * merges a component's native `class`/`[class]` bindings with its host bindings automatically, so
 * `styleClass` no longer served a purpose these selectors couldn't already get for free.
 *
 * A tag that already has a `[class]`/`class` binding of its own (in a way that can't be merged
 * automatically — e.g. `[styleClass]` alongside an existing `[class]` expression) is left
 * unrewritten and reported for manual review, since combining two arbitrary expressions isn't safe
 * to do automatically.
 *
 * A tag inside an `ngNonBindable` element is left unchanged: Angular doesn't compile it, so it isn't the
 * component and its `styleClass` is an inert attribute that a rewrite would turn into a real `class`.
 *
 * An inline component `template` that is not a plain string literal (a constant reference, a
 * concatenation, a template literal with substitutions, a shorthand `template` member) cannot be
 * scanned, so it is reported for manual review instead. So is a template that Angular can't parse: it doesn't
 * compile, and it is left unchanged.
 */
export default function (): Rule {
    return (tree: Tree, context: SchematicContext) => {
        let filesChanged = 0;
        let attrsRewritten = 0;
        const conflicts: string[] = [];
        const unscannedTemplates: string[] = [];
        const skippedTemplates: string[] = [];
        const isSkipped = (template: string): boolean => isSkippedTemplate(template, MIGRATED_SELECTORS, ['styleClass']);

        tree.visit((path) => {
            if (SKIP_DIRS.test(path)) {
                return;
            }
            if (path.endsWith('.html')) {
                const original = tree.read(path)?.toString();
                if (original === undefined) {
                    return;
                }
                const result = rewriteStyleClassInHtml(original, MIGRATED_SELECTORS);
                if (result.changed) {
                    tree.overwrite(path, result.text);
                    filesChanged++;
                    attrsRewritten += result.rewritten;
                    context.logger.info(`${path}: rewrote ${result.rewritten} styleClass usage(s) to class`);
                }
                for (const line of result.conflictLines) {
                    conflicts.push(`${path}:${line}`);
                }
                if (isSkipped(original)) {
                    skippedTemplates.push(path);
                }
            } else if (path.endsWith('.ts') || path.endsWith('.mts')) {
                const original = tree.read(path)?.toString();
                if (original === undefined) {
                    return;
                }
                const result = rewriteStyleClassInTypeScript(path, original, MIGRATED_SELECTORS);
                if (result.changed) {
                    tree.overwrite(path, result.text);
                    filesChanged++;
                    attrsRewritten += result.rewritten;
                    context.logger.info(`${path}: rewrote ${result.rewritten} styleClass usage(s) to class in inline template`);
                }
                for (const line of result.conflictLines) {
                    conflicts.push(`${path}:${line}`);
                }
                for (const line of findNonLiteralComponentTemplates(path, result.text)) {
                    unscannedTemplates.push(`${path}:${line}`);
                }
                for (const line of findComponentTemplateLiterals(path, result.text, isSkipped)) {
                    skippedTemplates.push(`${path}:${line}`);
                }
            }
        });

        if (attrsRewritten > 0) {
            context.logger.info(`Rewrote ${attrsRewritten} styleClass usage(s) to class across ${filesChanged} file(s).`);
        } else if (unscannedTemplates.length === 0 && skippedTemplates.length === 0) {
            context.logger.info('No usages of styleClass on the migrated selectors were found to rewrite.');
        }

        if (conflicts.length > 0) {
            context.logger.warn(`Found ${conflicts.length} styleClass usage(s) that need manual review — the same element already binds class/[class] in a way that could not be merged automatically:`);
            for (const conflict of conflicts) {
                context.logger.warn(`  ${conflict}`);
            }
        }

        if (unscannedTemplates.length > 0) {
            context.logger.warn(
                `Found ${unscannedTemplates.length} inline component template(s) that could not be scanned because they are not a plain string literal — check them manually for styleClass/[styleClass] on the migrated selectors and replace it with class/[class]:`
            );
            for (const template of unscannedTemplates) {
                context.logger.warn(`  ${template}`);
            }
        }

        if (skippedTemplates.length > 0) {
            context.logger.warn(
                `Found ${skippedTemplates.length} template(s) that could not be scanned because Angular's template parser reports an error in them — fix the error, then check them manually for styleClass/[styleClass] on the migrated selectors and replace it with class/[class]:`
            );
            for (const template of skippedTemplates) {
                context.logger.warn(`  ${template}`);
            }
        }

        return tree;
    };
}

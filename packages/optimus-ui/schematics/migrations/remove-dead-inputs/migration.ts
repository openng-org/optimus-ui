import { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import { findComponentTemplateLiterals, findNonLiteralComponentTemplates } from '../../utils/component-decorator';
import { SKIP_DIRS } from '../../utils/package-json';
import { findLeftoversInTypeScript, type LeftoverOptions, MEMBER_NAME_CALLS } from '../../utils/removed-outputs';
import { removeDeadInputsInHtml, removeDeadInputsInTypeScript, SelectorInputRemoval } from '../../utils/removed-inputs';
import { isSkippedTemplate } from '../../utils/template-tags';

/**
 * Inputs removed in this version, scoped per-selector: `showTransformOptions`/
 * `hideTransformOptions`/`showTransitionOptions`/`hideTransitionOptions` on Toast/ToastItem had
 * already stopped doing anything once the show/hide animation moved to the shared Motion
 * directive, which does not take transform/transition options through the toast API.
 * `showTransitionOptions`/`hideTransitionOptions` on Message were dead for the same reason: the
 * show/hide animation is driven by `motionOptions`, which has no transition-options equivalent.
 * `showTransitionOptions`/`hideTransitionOptions` on Overlay were stored but never read: its
 * show/hide animation is driven by `motionOptions` too. `autofocus`/`inputId` on ToggleButton were
 * declared but never read: the host element is never focused on load and never gets an `id` from
 * them. `transitionOptions` on Fieldset was dead because its toggle animation is driven by
 * `motionOptions` too. `autofocus` on Checkbox was declared but never read: its input element is
 * never focused on load. `trackBy` on DataView was declared but never read: DataView renders no items
 * itself, it passes the whole list to the `list`/`grid` templates. These names are inputs on many other components (e.g. `transitionOptions` on
 * Dialog), so their programmatic usages are not reported as leftovers.
 * `showTransitionOptions`/`hideTransitionOptions` on ScrollTop were deprecated and never read: its
 * show/hide animation is driven by `motionOptions` as well. `labelPosition`/`min`/`max` on
 * MeterGroupLabel were bound by MeterGroup but never read: the label takes its percentages from the
 * parent MeterGroup. These names are live inputs on MeterGroup and other components, so their
 * programmatic usages are not reported as leftovers.
 * `showTransitionOptions`/`hideTransitionOptions` on Galleria were deprecated and never read: its
 * show/hide animation is driven by `motionOptions` as well.
 * `transitionOptions` on Accordion was deprecated and never read: its toggle animation is driven by
 * `motionOptions` too. Like on Fieldset, its programmatic usages are not reported as leftovers.
 * `showTransitionOptions`/`hideTransitionOptions` on Popover were deprecated and never read: its
 * show/hide animation is driven by `motionOptions` as well.
 * `showTransitionOptions`/`hideTransitionOptions` on Image were deprecated and never read: its
 * preview animation is driven by `motionOptions` and `maskMotionOptions`.
 * `showTransitionOptions`/`hideTransitionOptions` on AutoComplete were deprecated and never read: its
 * overlay animation is driven by `motionOptions` as well.
 * `showTransitionOptions`/`hideTransitionOptions` on SplitButton were deprecated and never read: its
 * menu animation is driven by `motionOptions` as well.
 * `showTransitionOptions`/`hideTransitionOptions` on Password were deprecated and never read: its
 * overlay animation is driven by `motionOptions` as well.
 *
 * `transitionOptions` on Panel was deprecated and never read, for the same reason, and is not
 * reported as a leftover either.
 *
 * `transitionOptions` on Drawer was deprecated and never read, for the same reason, and is not
 * reported as a leftover either.
 *
 * `showTransitionOptions`/`hideTransitionOptions` on DatePicker were deprecated and never read: its
 * show/hide animation is driven by `motionOptions` as well.
 *
 * `showTransitionOptions`/`hideTransitionOptions` on Menu were deprecated and never read: its
 * popup animation is driven by `motionOptions` as well.
 *
 * `removeStyleClass` on FileUpload was declared but never read: it was never applied to any element.
 *
 * `root`/`first`/`last` on OrganizationChartNode were declared but never bound or read. The node is an
 * attribute directive (`[pOrganizationChartNode]`), so they are removed only from tags that carry it. These
 * names are far too common elsewhere for their programmatic usages to be reported as leftovers.
 *
 * `showTransitionOptions`/`hideTransitionOptions` on TieredMenu were deprecated and never read: its
 * popup animation is driven by `motionOptions` as well.
 *
 * `transitionOptions` on PanelMenu was deprecated and never read: it was only handed down to its
 * lists, which ignored it. Like on Panel and Drawer, its programmatic usages are not reported as leftovers.
 *
 * `showTransitionOptions`/`hideTransitionOptions` on ConfirmPopup were deprecated and never read: its
 * show/hide animation is driven by `motionOptions` as well.
 *
 * `type` on PrimeTemplate was declared but never read. The template is an attribute directive (`[pTemplate]`),
 * so it is removed only from tags that carry it. The name is far too common elsewhere for its programmatic
 * usages to be reported as leftovers.
 *
 * `showTransitionOptions`/`hideTransitionOptions` on ColorPicker were deprecated and never read: its
 * overlay animation is driven by `motionOptions` as well.
 *
 * `showTransitionOptions`/`hideTransitionOptions` are still options of `OverlayOptions`, so, like
 * `transitionOptions`, their programmatic usages are not reported as leftovers: a selector-agnostic
 * search cannot tell a dead usage from a live one, and the advice to delete it would break the live ones.
 */
const REMOVED_INPUT_GROUPS: readonly SelectorInputRemoval[] = [
    { selector: 'p-toast', names: ['showTransformOptions', 'hideTransformOptions'] },
    { selector: 'p-toast', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-toastItem', names: ['showTransformOptions', 'hideTransformOptions'] },
    { selector: 'p-toastItem', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-message', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-overlay', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-togglebutton', names: ['autofocus', 'inputId'], reportLeftovers: false },
    { selector: 'p-toggleButton', names: ['autofocus', 'inputId'], reportLeftovers: false },
    { selector: 'p-toggle-button', names: ['autofocus', 'inputId'], reportLeftovers: false },
    { selector: 'p-fieldset', names: ['transitionOptions'], reportLeftovers: false },
    { selector: 'p-scrolltop', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-scrollTop', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-scroll-top', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-meterGroupLabel', names: ['labelPosition', 'min', 'max'], reportLeftovers: false },
    { selector: 'p-metergrouplabel', names: ['labelPosition', 'min', 'max'], reportLeftovers: false },
    { selector: 'p-galleria', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-accordion', names: ['transitionOptions'], reportLeftovers: false },
    { selector: 'p-popover', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-image', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-autocomplete', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-autoComplete', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-auto-complete', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-splitbutton', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-splitButton', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-split-button', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-password', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-panel', names: ['transitionOptions'], reportLeftovers: false },
    { selector: 'p-drawer', names: ['transitionOptions'], reportLeftovers: false },
    { selector: 'p-datepicker', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-datePicker', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-date-picker', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-menu', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-fileupload', names: ['removeStyleClass'] },
    { selector: 'p-fileUpload', names: ['removeStyleClass'] },
    { selector: '[pOrganizationChartNode]', names: ['root', 'first', 'last'], reportLeftovers: false },
    { selector: 'p-tieredmenu', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-tieredMenu', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-tiered-menu', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-panelmenu', names: ['transitionOptions'], reportLeftovers: false },
    { selector: 'p-panelMenu', names: ['transitionOptions'], reportLeftovers: false },
    { selector: 'p-panel-menu', names: ['transitionOptions'], reportLeftovers: false },
    { selector: 'p-confirmpopup', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: '[pTemplate]', names: ['type'], reportLeftovers: false },
    { selector: 'p-colorpicker', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-colorPicker', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-color-picker', names: ['showTransitionOptions', 'hideTransitionOptions'], reportLeftovers: false },
    { selector: 'p-checkbox', names: ['autofocus'], reportLeftovers: false },
    { selector: 'p-checkBox', names: ['autofocus'], reportLeftovers: false },
    { selector: 'p-check-box', names: ['autofocus'], reportLeftovers: false },
    { selector: 'p-dataview', names: ['trackBy'], reportLeftovers: false },
    { selector: 'p-dataView', names: ['trackBy'], reportLeftovers: false },
    { selector: 'p-data-view', names: ['trackBy'], reportLeftovers: false }
];

/** A removed input can also be named as a string in `ComponentRef.setInput()`, `inputBinding()`, `twoWayBinding()`, a spy or reflection. */
const LEFTOVER_OPTIONS: LeftoverOptions = {
    nameArgumentCalls: [{ name: 'setInput', argument: 0 }, { name: 'inputBinding', argument: 0 }, { name: 'twoWayBinding', argument: 0 }, ...MEMBER_NAME_CALLS]
};

/**
 * Removes usages of inputs that stopped doing anything before being deleted from
 * @openng/optimus-ui in this version: Toast/ToastItem's showTransformOptions, hideTransformOptions,
 * showTransitionOptions and hideTransitionOptions, dead since the show/hide animation moved to the
 * shared Motion directive (which has no equivalent transform/transition-options input); and
 * Message's showTransitionOptions/hideTransitionOptions, dead for the same reason; Overlay's
 * showTransitionOptions/hideTransitionOptions, stored but never read; ToggleButton's autofocus
 * and inputId, declared but never read; Fieldset's transitionOptions; ScrollTop's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; MeterGroupLabel's
 * labelPosition, min and max, bound but never read; Galleria's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; Accordion's
 * transitionOptions, deprecated and never read; Popover's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; Image's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; AutoComplete's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; SplitButton's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; Password's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; Drawer's
 * transitionOptions, deprecated and never read; DatePicker's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; Menu's
 * showTransitionOptions/hideTransitionOptions, deprecated and never read; FileUpload's
 * removeStyleClass, declared but never read; OrganizationChartNode's root, first and last,
 * declared but never bound or read; TieredMenu's showTransitionOptions/hideTransitionOptions,
 * deprecated and never read; PanelMenu's transitionOptions, deprecated and never read;
 * ConfirmPopup's showTransitionOptions/hideTransitionOptions, deprecated and never read;
 * ColorPicker's showTransitionOptions/hideTransitionOptions, deprecated and never read;
 * Checkbox's autofocus, declared but never read; and DataView's trackBy, declared but never read.
 *
 * `name="..."`/`[name]="..."`/`bind-name="..."` template bindings on `p-toast`/`p-toastItem`/`p-message`/`p-overlay`/`p-togglebutton`/`p-fieldset`/`p-scrolltop`/`p-meterGroupLabel`/`p-galleria`/`p-accordion`/`p-popover`/`p-image`/`p-autocomplete`/`p-splitbutton`/`p-password`/`p-panel`/`p-drawer`/`p-datepicker`/`p-menu`/`p-fileupload`/`p-tieredmenu`/`p-panelmenu`/`p-confirmpopup`/`p-colorpicker`/`p-checkbox`/`p-dataview` and on tags carrying `[pOrganizationChartNode]` are removed
 * automatically — safe to delete outright, since the values they passed were already unused.
 * For the groups that report leftovers — Toast/ToastItem's showTransformOptions/hideTransformOptions
 * and FileUpload's removeStyleClass — programmatic reads/writes of the same property name elsewhere
 * (e.g. on a `@ViewChild`-queried instance, through `x.name`, `x['name']` or `const { name } = x`),
 * and `setInput('name', ...)`, `inputBinding('name', ...)`, `twoWayBinding('name', ...)`,
 * `spyOn(x, 'name')` and `Reflect.get(x, 'name')` calls, are reported for manual review instead of
 * being rewritten automatically. The other names are still inputs on other components (or, like `root`/`first`/`last`, far
 * too common), so their groups set `reportLeftovers: false` and their programmatic usages are not reported.
 *
 * An inline component `template` that is not a plain string literal (a constant reference, a
 * concatenation, a template literal with substitutions, a shorthand `template` member) cannot be
 * scanned, so it is reported for manual review instead. So is a template that Angular can't parse: it doesn't
 * compile, and it is left unchanged.
 */
export default function (): Rule {
    return (tree: Tree, context: SchematicContext) => {
        let filesChanged = 0;
        let attrsRemoved = 0;
        const leftovers: string[] = [];
        const leftoverNames = new Set<string>();
        const unscannedTemplates: string[] = [];
        const skippedTemplates: string[] = [];
        const isSkipped = (template: string): boolean =>
            isSkippedTemplate(
                template,
                REMOVED_INPUT_GROUPS.map((group) => group.selector),
                REMOVED_INPUT_GROUPS.flatMap((group) => group.names)
            );

        tree.visit((path) => {
            if (SKIP_DIRS.test(path)) {
                return;
            }
            if (path.endsWith('.html')) {
                const original = tree.read(path)?.toString();
                if (original === undefined) {
                    return;
                }
                const result = removeDeadInputsInHtml(original, REMOVED_INPUT_GROUPS);
                if (result.changed) {
                    tree.overwrite(path, result.text);
                    filesChanged++;
                    attrsRemoved += result.removed.length;
                    context.logger.info(`${path}: removed ${result.removed.join(', ')} binding(s)`);
                }
                if (isSkipped(original)) {
                    skippedTemplates.push(path);
                }
            } else if (path.endsWith('.ts') || path.endsWith('.mts')) {
                const original = tree.read(path)?.toString();
                if (original === undefined) {
                    return;
                }
                const result = removeDeadInputsInTypeScript(path, original, REMOVED_INPUT_GROUPS);
                let text = original;
                if (result.changed) {
                    text = result.text;
                    tree.overwrite(path, text);
                    filesChanged++;
                    attrsRemoved += result.removed.length;
                    context.logger.info(`${path}: removed ${result.removed.join(', ')} binding(s) from inline template`);
                }
                const allNames = Array.from(new Set(REMOVED_INPUT_GROUPS.filter((group) => group.reportLeftovers !== false).flatMap((group) => group.names)));
                const lines = findLeftoversInTypeScript(path, text, allNames, LEFTOVER_OPTIONS);
                for (const line of lines) {
                    leftovers.push(`${path}:${line}`);
                }
                if (lines.length > 0) {
                    for (const name of allNames) {
                        if (findLeftoversInTypeScript(path, text, [name], LEFTOVER_OPTIONS).length > 0) {
                            leftoverNames.add(name);
                        }
                    }
                }
                for (const line of findNonLiteralComponentTemplates(path, text)) {
                    unscannedTemplates.push(`${path}:${line}`);
                }
                for (const line of findComponentTemplateLiterals(path, text, isSkipped)) {
                    skippedTemplates.push(`${path}:${line}`);
                }
            }
        });

        if (attrsRemoved > 0) {
            context.logger.info(`Removed ${attrsRemoved} dead input template binding(s) across ${filesChanged} file(s) — they had already stopped doing anything.`);
        } else if (unscannedTemplates.length === 0 && skippedTemplates.length === 0) {
            context.logger.info('No bindings for the removed inputs were found to remove.');
        }

        if (leftovers.length > 0) {
            context.logger.warn(`Found ${leftovers.length} line(s) with references to the removed ${Array.from(leftoverNames).join('/')} inputs that need manual review — these had already stopped doing anything and can likely be deleted:`);
            for (const leftover of leftovers) {
                context.logger.warn(`  ${leftover}`);
            }
        }

        if (unscannedTemplates.length > 0) {
            context.logger.warn(`Found ${unscannedTemplates.length} inline component template(s) that could not be scanned because they are not a plain string literal — check them manually for bindings of the removed inputs and delete them:`);
            for (const template of unscannedTemplates) {
                context.logger.warn(`  ${template}`);
            }
        }

        if (skippedTemplates.length > 0) {
            context.logger.warn(
                `Found ${skippedTemplates.length} template(s) that could not be scanned because Angular's template parser reports an error in them — fix the error, then check them manually for bindings of the removed inputs and delete them:`
            );
            for (const template of skippedTemplates) {
                context.logger.warn(`  ${template}`);
            }
        }

        return tree;
    };
}

import { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import { findComponentTemplateLiterals, findNonLiteralComponentTemplates } from '../../utils/component-decorator';
import { SKIP_DIRS } from '../../utils/package-json';
import { findLeftoversInTypeScript, type LeftoverOptions, removeBindings, removeBindingsInTypeScript, MEMBER_NAME_CALLS } from '../../utils/removed-outputs';
import { isSkippedTemplate } from '../../utils/template-tags';

/**
 * A set of outputs removed together in this version, and the events/template bindings they
 * correspond to. Each group is auto-removed from templates independently, and reports its own
 * `leftoverGuidance` for references a template-binding removal can't safely rewrite (a
 * `.subscribe()`/`.emit()` call, or a config-object property of the same name).
 */
interface RemovedOutputGroup {
    /** Human-readable label used in the summary log line. */
    label: string;
    /** Output property names in this group, e.g. ['onAnimationStart', 'onAnimationDone']. */
    names: readonly string[];
    /**
     * Selectors of the component or directive that lost the outputs: an element name or an attribute
     * (`[pMenubarSub]`). Bindings on other elements are left alone, since the same names are still
     * live outputs elsewhere.
     */
    selectors: readonly string[];
    /** Appended after "Found N line(s) with references to ..." when reporting leftovers for this group. */
    leftoverGuidance?: string;
    /**
     * Whether programmatic references to these names are reported for manual review. Defaults to
     * true; set to false when the names are still live outputs elsewhere, so a selector-agnostic
     * search would mostly flag live usages.
     */
    reportLeftovers?: boolean;
}

const REMOVED_OUTPUT_GROUPS: readonly RemovedOutputGroup[] = [
    {
        label: 'Overlay onAnimationStart/onAnimationDone',
        names: ['onAnimationStart', 'onAnimationDone'],
        selectors: ['p-overlay'],
        leftoverGuidance:
            'These split into onOverlayBeforeEnter/onOverlayAfterEnter (show) and onOverlayBeforeLeave/onOverlayAfterLeave (hide) ' +
            'with no automatic 1:1 replacement — review each and pick the right one. onAnimationStart is still a live output of ToastItem (p-toastItem) ' +
            'and a method of Toast, Image, Popover and DynamicDialog, and may be the name of your own handler: leave references to those as they are:'
    },
    {
        label: 'MenubarSub menuFocus/menuBlur/menuKeydown',
        names: ['menuFocus', 'menuBlur', 'menuKeydown'],
        selectors: ['p-menubarSub', 'p-menubarsub', '[pMenubarSub]'],
        reportLeftovers: false
    }
];

/** A removed output can also be named as a string in `outputBinding()`, `DebugElement.triggerEventHandler()`, a spy or reflection. */
const LEFTOVER_OPTIONS: LeftoverOptions = {
    nameArgumentCalls: [{ name: 'outputBinding', argument: 0 }, { name: 'triggerEventHandler', argument: 0 }, ...MEMBER_NAME_CALLS]
};

/**
 * Removes outputs (and their template bindings) that stopped doing anything before being deleted
 * from @openng/optimus-ui in this version:
 *
 * - Overlay.onAnimationStart/onAnimationDone (and the matching OverlayOptions config callbacks):
 *   dead since Overlay's animation lifecycle moved to onOverlayBeforeEnter/onOverlayAfterEnter/
 *   onOverlayBeforeLeave/onOverlayAfterLeave.
 * - MenubarSub.menuFocus/menuBlur/menuKeydown: never wired to anything — MenubarSub is applied as
 *   an attribute directive directly on Menubar's own <ul>, which already binds focus/blur/keydown
 *   natively on that same element.
 *
 * `(name)="..."` template bindings and their canonical form `on-name="..."` are removed from
 * the elements matching each group's `selectors` automatically — safe to delete outright, since the handlers they called were already dead code. Programmatic `.subscribe()`/`.emit()` call sites
 * (through `x.name`, `x['name']` or `const { name } = x`), `outputBinding('name', ...)`,
 * `triggerEventHandler('name', ...)` and `spyOn(x, 'name')` calls and (for Overlay)
 * `OverlayOptions` config-callback properties of the same name are reported for
 * manual review instead of being rewritten automatically — see each group's `leftoverGuidance`.
 * The leftover guidance for Overlay notes that onAnimationStart is still a live output of
 * ToastItem and a method of Toast, Image, Popover and DynamicDialog, which the name-based search
 * also finds.
 *
 * Programmatic references to menuFocus/menuBlur/menuKeydown are not reported: they are still live
 * outputs of the ContextMenu, TieredMenu, MegaMenu and PanelMenu subs, which their menus handle, so
 * a selector-agnostic search would mostly flag live usages, and the advice to remove them would
 * break those menus' keyboard and focus handling.
 *
 * An inline component `template` that is not a plain string literal (a constant reference, a
 * concatenation, a template literal with substitutions, a shorthand `template` member) cannot be
 * scanned, so it is reported for manual review instead. So is a template that Angular can't parse: it doesn't
 * compile, and it is left unchanged.
 */
export default function (): Rule {
    return (tree: Tree, context: SchematicContext) => {
        let filesChanged = 0;
        let bindingsRemoved = 0;
        const leftoversByGroup = new Map<RemovedOutputGroup, string[]>();
        const unscannedTemplates: string[] = [];
        const skippedTemplates: string[] = [];
        const isSkipped = (template: string): boolean =>
            isSkippedTemplate(
                template,
                REMOVED_OUTPUT_GROUPS.flatMap((group) => group.selectors),
                REMOVED_OUTPUT_GROUPS.flatMap((group) => group.names)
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
                let text = original;
                let changed = false;
                for (const group of REMOVED_OUTPUT_GROUPS) {
                    const result = removeBindings(text, group.names, group.selectors);
                    if (result.changed) {
                        text = result.text;
                        changed = true;
                        bindingsRemoved += result.removed.length;
                        context.logger.info(`${path}: removed ${result.removed.join(', ')} binding(s)`);
                    }
                }
                if (changed) {
                    tree.overwrite(path, text);
                    filesChanged++;
                }
                if (isSkipped(original)) {
                    skippedTemplates.push(path);
                }
            } else if (path.endsWith('.ts') || path.endsWith('.mts')) {
                const original = tree.read(path)?.toString();
                if (original === undefined) {
                    return;
                }
                let text = original;
                let changed = false;
                for (const group of REMOVED_OUTPUT_GROUPS) {
                    const result = removeBindingsInTypeScript(path, text, group.names, group.selectors);
                    if (result.changed) {
                        text = result.text;
                        changed = true;
                        bindingsRemoved += result.removed.length;
                        context.logger.info(`${path}: removed ${result.removed.join(', ')} binding(s) from inline template`);
                    }
                }
                if (changed) {
                    tree.overwrite(path, text);
                    filesChanged++;
                }
                for (const group of REMOVED_OUTPUT_GROUPS) {
                    if (group.reportLeftovers === false) {
                        continue;
                    }
                    const lines = findLeftoversInTypeScript(path, text, group.names, LEFTOVER_OPTIONS);
                    if (lines.length === 0) {
                        continue;
                    }
                    const entries = leftoversByGroup.get(group) ?? [];
                    for (const line of lines) {
                        entries.push(`${path}:${line}`);
                    }
                    leftoversByGroup.set(group, entries);
                }
                for (const line of findNonLiteralComponentTemplates(path, text)) {
                    unscannedTemplates.push(`${path}:${line}`);
                }
                for (const line of findComponentTemplateLiterals(path, text, isSkipped)) {
                    skippedTemplates.push(`${path}:${line}`);
                }
            }
        });

        if (bindingsRemoved > 0) {
            context.logger.info(`Removed ${bindingsRemoved} dead output template binding(s) across ${filesChanged} file(s) — they had already stopped firing.`);
        } else if (unscannedTemplates.length === 0 && skippedTemplates.length === 0) {
            context.logger.info('No bindings for the removed outputs were found to remove.');
        }

        for (const group of REMOVED_OUTPUT_GROUPS) {
            const leftovers = leftoversByGroup.get(group);
            if (!leftovers || leftovers.length === 0) {
                continue;
            }
            context.logger.warn(`Found ${leftovers.length} line(s) with references to ${group.label} that need manual review.${group.leftoverGuidance === undefined ? '' : ` ${group.leftoverGuidance}`}`);
            for (const leftover of leftovers) {
                context.logger.warn(`  ${leftover}`);
            }
        }

        if (unscannedTemplates.length > 0) {
            context.logger.warn(`Found ${unscannedTemplates.length} inline component template(s) that could not be scanned because they are not a plain string literal — check them manually for bindings of the removed outputs and delete them:`);
            for (const template of unscannedTemplates) {
                context.logger.warn(`  ${template}`);
            }
        }

        if (skippedTemplates.length > 0) {
            context.logger.warn(
                `Found ${skippedTemplates.length} template(s) that could not be scanned because Angular's template parser reports an error in them — fix the error, then check them manually for bindings of the removed outputs and delete them:`
            );
            for (const template of skippedTemplates) {
                context.logger.warn(`  ${template}`);
            }
        }

        return tree;
    };
}

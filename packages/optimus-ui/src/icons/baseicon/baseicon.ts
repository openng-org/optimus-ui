import { booleanAttribute, ChangeDetectionStrategy, Component, computed, HostAttributeToken, inject, Input, ViewEncapsulation } from '@angular/core';
import { cn } from '@openng/optimus-ui-utils';
import { BaseComponent } from '@openng/optimus-ui/basecomponent';
import type { IconDef, IconName, IconPath } from '@openng/optimus-ui/config';
import { BaseIconStyle } from './style/baseiconstyle';

/**
 * The template shared by every icon: it renders the paths of the resolved icon, filled with the text colour.
 */
export const ICON_TEMPLATE = `
    @for (path of icon().paths; track $index) {
        <svg:path [attr.d]="pathData(path)" [attr.fill-rule]="pathFillRule(path)" fill="currentColor" />
    }
`;

const NO_ICON: IconDef = { viewBox: '0 0 14 14', paths: [] };

@Component({
    template: ICON_TEMPLATE,
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [BaseIconStyle],
    host: {
        width: '14',
        height: '14',
        fill: 'none',
        xmlns: 'http://www.w3.org/2000/svg',
        '[attr.viewBox]': 'viewBox ?? icon().viewBox',
        '[class]': 'getClassNames()'
    }
})
export class BaseIcon extends BaseComponent {
    @Input({ transform: booleanAttribute }) spin: boolean = false;
    @Input() viewBox: string | undefined;

    _componentStyle = inject(BaseIconStyle);

    /**
     * The built-in artwork of the icon. Subclasses with their own template keep the default: no paths in a 14x14 box.
     */
    protected readonly builtin: IconDef = NO_ICON;

    private readonly iconName = inject(new HostAttributeToken('data-p-icon'), { optional: true }) as IconName | null;

    /** The global icon from the `icons` config when there is one, the built-in icon otherwise. */
    protected readonly icon = computed<IconDef>(() => (this.iconName && this.config.icons()?.[this.iconName]) || this.builtin);

    protected pathData(path: IconPath): string {
        return typeof path === 'string' ? path : path.d;
    }

    protected pathFillRule(path: IconPath): string | null {
        return typeof path === 'string' ? null : path.fillRule;
    }

    getClassNames() {
        return cn('p-icon', {
            'p-icon-spin': this.spin
        });
    }
}

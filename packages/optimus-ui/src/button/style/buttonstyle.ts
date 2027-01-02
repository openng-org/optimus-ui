import { Injectable } from '@angular/core';
import { style as button_style } from '@openng/optimus-ui-styles/button';
import { BaseStyle } from '@openng/optimus-ui/base';

const style = /*css*/ `
${button_style}

/* For Optimus: icons without a position class, such as #icon templates that do not bind class, cannot be ordered, so order the label and badge around them instead. */
.p-button:is(.p-button-vertical, :dir(ltr)):not(:has(> .p-button-icon:not(.p-button-loading-icon, .p-hidden))) > .p-button-label-before-icon,
.p-button:is(.p-button-vertical, :dir(ltr)):not(:has(> .p-button-icon:not(.p-button-loading-icon, .p-hidden))) > .p-button-label-before-icon ~ .p-badge,
.p-button:dir(rtl):not(:has(> .p-button-icon)) > .p-button-label-after-icon,
.p-button:dir(rtl):not(:has(> .p-button-icon)) > .p-button-label-after-icon ~ .p-badge {
    order: -1;
}

/* For Optimus: pButtonIcon can come after pButtonLabel in the markup. */
.p-button-vertical > .p-button-label ~ .p-button-icon-top {
    order: -1;
}
`;

const label = (instance) => instance.label || instance.buttonProps?.label;

const iconPos = (instance) => instance.iconPos || instance.buttonProps?.iconPos || 'left';

const iconPosClass = (instance) => (label(instance) ? `p-button-icon-${iconPos(instance)}` : undefined);

// The icon input renders an icon with a position class. Templates and projected icons may not have one, so the label gets a class to order it around them.
const labelPosClass = (instance) => {
    const loading = instance.loading || instance.buttonProps?.loading;
    const iconTemplate = instance.iconTemplate || instance._iconTemplate;
    const template = loading ? instance.loadingIconTemplate || instance._loadingIconTemplate : !instance.icon && iconTemplate;
    const projected = !instance.icon && !instance.buttonProps?.icon && !iconTemplate;

    switch (iconPos(instance)) {
        case 'right':
        case 'bottom':
            return template || projected ? 'p-button-label-before-icon' : undefined;
        case 'left':
            return template ? 'p-button-label-after-icon' : undefined;
        default:
            return undefined;
    }
};

const classes = {
    root: ({ instance }) => [
        'p-button p-component',
        {
            'p-button-icon-only': instance.hasIcon && !label(instance) && !instance.badge && !instance.buttonProps?.badge,
            'p-button-vertical': (iconPos(instance) === 'top' || iconPos(instance) === 'bottom') && label(instance),
            'p-button-loading': instance.loading || instance.buttonProps?.loading,
            'p-button-link': instance.link || instance.buttonProps?.link,
            [`p-button-${instance.severity || instance.buttonProps?.severity}`]: instance.severity || instance.buttonProps?.severity,
            'p-button-raised': instance.raised || instance.buttonProps?.raised,
            'p-button-rounded': instance.rounded || instance.buttonProps?.rounded,
            'p-button-text': instance.text || instance.variant === 'text' || instance.buttonProps?.text || instance.buttonProps?.variant === 'text',
            'p-button-outlined': instance.outlined || instance.variant === 'outlined' || instance.buttonProps?.outlined || instance.buttonProps?.variant === 'outlined',
            'p-button-sm': instance.size === 'small' || instance.buttonProps?.size === 'small',
            'p-button-lg': instance.size === 'large' || instance.buttonProps?.size === 'large',
            'p-button-plain': instance.plain || instance.buttonProps?.plain,
            'p-button-fluid': instance.hasFluid
        }
    ],
    loadingIcon: 'p-button-loading-icon',
    icon: ({ instance }) => ['p-button-icon', iconPosClass(instance), instance.icon || instance.buttonProps?.icon],
    spinnerIcon: ({ instance }) => ['p-button-loading-icon', 'p-button-icon', iconPosClass(instance)],
    label: ({ instance }) => ['p-button-label', labelPosClass(instance)]
};

@Injectable()
export class ButtonStyle extends BaseStyle {
    name = 'button';

    style = style;

    classes = classes;
}

/**
 *
 * Button is an extension to standard button element with icons and theming.
 *
 * [Live Demo](https://optimus.openng.org/button/)
 *
 * @module buttonstyle
 *
 */
export enum ButtonClasses {
    /**
     * Class name of the root element
     */
    root = 'p-button',
    /**
     * Class name of the loading icon element
     */
    loadingIcon = 'p-button-loading-icon',
    /**
     * Class name of the icon element
     */
    icon = 'p-button-icon',
    /**
     * Class name of the label element
     */
    label = 'p-button-label'
}

export interface ButtonStyle extends BaseStyle {}

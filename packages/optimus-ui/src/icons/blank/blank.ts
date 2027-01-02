import { Component } from '@angular/core';
import type { IconDef } from '@openng/optimus-ui/config';
import { BaseIcon, ICON_TEMPLATE } from '@openng/optimus-ui/icons/baseicon';

const BLANK: IconDef = {
    viewBox: '0 0 14 14',
    paths: []
};

@Component({
    selector: '[data-p-icon="blank"]',
    standalone: true,
    template: ICON_TEMPLATE
})
export class BlankIcon extends BaseIcon {
    protected override readonly builtin = BLANK;
}

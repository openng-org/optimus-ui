import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToggleSwitchModule } from '@openng/optimus-ui/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'sizes-doc',
    standalone: true,
    imports: [FormsModule, ToggleSwitchModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>ToggleSwitch provides <i>small</i> and <i>large</i> sizes as alternatives to the base.</p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-6">
            <div class="flex items-center gap-2">
                <p-toggleswitch [(ngModel)]="small" inputId="size_small" size="small" />
                <label for="size_small" class="text-sm">Small</label>
            </div>
            <div class="flex items-center gap-2">
                <p-toggleswitch [(ngModel)]="normal" inputId="size_normal" />
                <label for="size_normal">Normal</label>
            </div>
            <div class="flex items-center gap-2">
                <p-toggleswitch [(ngModel)]="large" inputId="size_large" size="large" />
                <label for="size_large" class="text-lg">Large</label>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class SizesDoc {
    small = false;
    normal = false;
    large = false;
}

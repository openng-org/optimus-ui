import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                ProgressBar components uses <i>progressbar</i> role along with <i>aria-valuemin</i>, <i>aria-valuemax</i>, <i>aria-valuenow</i> and <i>aria-valuetext</i> attributes. <i>aria-valuetext</i> is the value followed by the unit, for example
                50%, and is left out when there is no value. Use the <i>aria-valuetext</i> property, as <i>aria-valuetext="2 of 4 tasks"</i> or <i>[aria-valuetext]="text"</i>, to describe the value in other words. An
                <i>[attr.aria-valuetext]</i> binding is overwritten by the component. Value to describe the component can be defined using<i>aria-labelledby</i> and <i>aria-label</i> props.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>Not applicable.</p>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<span id="label_status">Status</span>
<p-progressbar aria-labelledby="label_status" />

<p-progressbar aria-label="Status" />`
    };
}

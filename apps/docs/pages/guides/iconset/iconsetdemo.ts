import { IconSetGenerateDoc } from '@/doc/guides/iconset/generate-doc';
import { IconSetHowItWorksDoc } from '@/doc/guides/iconset/howitworks-doc';
import { IconSetPrepareDoc } from '@/doc/guides/iconset/prepare-doc';
import { IconSetScriptDoc } from '@/doc/guides/iconset/script-doc';
import { IconSetUsageDoc } from '@/doc/guides/iconset/usage-doc';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    selector: 'iconset-demo',
    standalone: true,
    imports: [AppDoc],
    template: `<app-doc docTitle="Custom Icon Set - Optimus UI" header="Custom Icon Set" description="Replace the built-in icons of Optimus UI with your own SVG icons." [docs]="docs" docType="page"></app-doc>`
})
export class IconSetDemoComponent {
    docs = [
        {
            id: 'prepare',
            label: 'Prepare the SVG Files',
            component: IconSetPrepareDoc
        },
        {
            id: 'script',
            label: 'Add the Script',
            component: IconSetScriptDoc
        },
        {
            id: 'generate',
            label: 'Generate the Icons',
            component: IconSetGenerateDoc
        },
        {
            id: 'usage',
            label: 'Use the Icons',
            component: IconSetUsageDoc
        },
        {
            id: 'howitworks',
            label: 'How It Works',
            component: IconSetHowItWorksDoc
        }
    ];
}

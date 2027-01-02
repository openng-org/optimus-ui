import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';

@Component({
    selector: 'iconset-howitworks-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                For each file, SVGO turns shapes into paths, applies transforms to the path data and rounds the coordinates to 2 decimals. The script then keeps the <i>viewBox</i> and the filled paths, including their <i>fill-rule</i>, and skips
                invisible frames, clip paths and definitions. A file without a <i>viewBox</i> gets one from its <i>width</i> and <i>height</i>.
            </p>
            <p class="mt-4">The result is plain path data, so Optimus UI draws your icons the same way as its own: no SVG markup is parsed or injected, and the icons keep the size, classes and colour of the built-in ones.</p>
        </app-docsectiontext>
    `
})
export class IconSetHowItWorksDoc {}

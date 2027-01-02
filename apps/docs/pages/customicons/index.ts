import { FontAwesomeDoc } from '@/doc/customicons/fontawesome-doc';
import { GlobalIconsDoc } from '@/doc/customicons/global-doc';
import { ImageDoc } from '@/doc/customicons/image-doc';
import { MaterialDoc } from '@/doc/customicons/material-doc';
import { SVGDoc } from '@/doc/customicons/svg-doc';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    standalone: true,
    imports: [AppDoc],
    template: ` <app-doc
        docTitle="Custom Icons - Optimus UI"
        header="Custom Icons"
        description="The built-in icons can be replaced globally, and Optimus UI components can be used with any icon library using the templating features."
        [docs]="docs"
        docType="page"
    ></app-doc>`
})
export class CustomIconsDemo {
    docs = [
        {
            id: 'global',
            label: 'Global',
            component: GlobalIconsDoc
        },
        {
            id: 'material',
            label: 'Material',
            component: MaterialDoc
        },
        {
            id: 'fontawesome',
            label: 'Font Awesome',
            component: FontAwesomeDoc
        },
        {
            id: 'svg',
            label: 'SVG',
            component: SVGDoc
        },
        {
            id: 'image',
            label: 'Image',
            component: ImageDoc
        }
    ];
}

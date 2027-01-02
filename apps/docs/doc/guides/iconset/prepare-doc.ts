import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'iconset-prepare-doc',
    standalone: true,
    imports: [RouterModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Put the SVG files in one folder and name each file after the built-in icon it replaces, such as <i>chevron-down.svg</i> or <i>times.svg</i>. The names are the <i>data-p-icon</i> values of the icons, listed by the <i>IconName</i> type.
                Only the icons you want to change need a file; the others stay built-in.
            </p>
            <p class="mt-4">The icons follow the text colour like the built-in ones, so each SVG has to be a single-colour shape:</p>
            <ul class="list-disc pl-6 leading-loose">
                <li>Filled paths and shapes, such as circles and rectangles, are supported. Groups and transforms are fine. Rounded rectangles need to be converted to paths first.</li>
                <li>Strokes need to be converted to outlines first, for example with <i>Outline stroke</i> in Figma or <i>Stroke to Path</i> in Inkscape.</li>
                <li>Colours are ignored. Images, text and gradients are not supported.</li>
            </ul>
        </app-docsectiontext>
    `
})
export class IconSetPrepareDoc {}

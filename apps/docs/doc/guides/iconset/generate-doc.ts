import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'iconset-generate-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>Run the script with the SVG folder and the file to write. Run it again whenever an SVG changes.</p>
        </app-docsectiontext>
        <app-code [code]="command" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p class="mt-4">
                The generated file contains one entry per SVG file, with its <i>viewBox</i> and its paths. If a file cannot be converted, the script stops with the file name and the reason, for example
                <i>check.svg: strokes are not supported, convert them to outlines first</i>.
            </p>
        </app-docsectiontext>
        <app-code [code]="output" [hideToggleCode]="true"></app-code>
    `
})
export class IconSetGenerateDoc {
    command: Code = {
        command: `node build-icons.mjs src/assets/icons src/app/icons.ts`
    };

    output: Code = {
        typescript: `import type { IconsConfig } from '@openng/optimus-ui/config';

export const icons: IconsConfig = {
    "chevron-down": {
        "viewBox": "0 0 24 24",
        "paths": [
            "m4.6 8.3 7.4 7.4 7.4-7.4 1.4 1.4-8.8 8.8-8.8-8.8z"
        ]
    },
    "info-circle": {
        "viewBox": "0 0 24 24",
        "paths": [
            {
                "d": "M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20m0 2a8 8 0 1 1 0 16 8 8 0 1 1 0-16",
                "fillRule": "evenodd"
            },
            "M11 10h2v7h-2zm1-3.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 1 0 0-2.4"
        ]
    }
};`
    };
}

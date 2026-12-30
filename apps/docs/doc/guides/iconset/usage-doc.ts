import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'iconset-usage-doc',
    standalone: true,
    imports: [RouterModule, AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>Pass the generated map to <i>provideOptimus</i>. Every component then renders your icons in place of the built-in ones. See <a routerLink="/customicons" fragment="global">Custom Icons</a> for how the <i>icons</i> option works.</p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class IconSetUsageDoc {
    code: Code = {
        typescript: `import { icons } from './icons';

provideOptimus({
    icons
});`
    };
}

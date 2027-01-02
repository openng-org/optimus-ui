import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'icons-doc',
    standalone: true,
    imports: [RouterModule, AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>The <i>icons</i> property replaces the artwork of built-in icons in every component, as path data keyed by the icon name. See the <a routerLink="/customicons" fragment="global">custom icons</a> documentation for details.</p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class IconsDoc {
    code: Code = {
        typescript: `provideOptimus({
    icons: {
        'chevron-down': {
            viewBox: '0 0 24 24',
            paths: ['M4.6 8.3 12 15.7l7.4-7.4 1.4 1.4-8.8 8.8-8.8-8.8z']
        }
    }
})`
    };
}

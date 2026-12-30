import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';

@Component({
    selector: 'global-icons-doc',
    standalone: true,
    imports: [RouterModule, AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                The built-in icons, such as <i>chevron-down</i>, <i>times</i> or <i>spinner</i>, can be replaced in every component at once with the <i>icons</i> property of <i>provideOptimus</i>. Each entry is keyed by the icon name used in its
                <i>data-p-icon</i> selector and defines a <i>viewBox</i> and a list of <i>paths</i>; a path is either the path data or an object with <i>d</i> and <i>fillRule: 'evenodd'</i>. Paths are filled with the text colour, the icon keeps its
                size and classes, and icons without an entry stay built-in.
            </p>
            <p>
                The icons are given as path data, not SVG markup, so nothing is parsed or injected as HTML. To generate the map from your SVG files, follow the <a routerLink="/guides/iconset">Custom Icon Set</a> guide. A per-instance icon template,
                such as <i>#dropdownicon</i>, still takes precedence over the configured icon; the sections below show how to replace an icon of a single component with any icon library. The icons can also be changed at runtime with
                <i>Optimus.icons.set()</i>; a new value replaces the previous map as a whole.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class GlobalIconsDoc {
    code: Code = {
        typescript: `provideOptimus({
    icons: {
        'chevron-down': {
            viewBox: '0 0 24 24',
            paths: ['M4.6 8.3 12 15.7l7.4-7.4 1.4 1.4-8.8 8.8-8.8-8.8z']
        },
        times: {
            viewBox: '0 0 24 24',
            paths: ['M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z']
        },
        'info-circle': {
            viewBox: '0 0 24 24',
            paths: [{ d: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 1 1 0-16z', fillRule: 'evenodd' }, 'M11 10h2v7h-2zm0-3h2v2h-2z']
        }
    }
})`
    };
}

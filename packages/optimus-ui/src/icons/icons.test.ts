import { Component, provideZonelessChangeDetection, reflectComponentType, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Optimus, provideOptimus, type IconName, type IconsConfig } from '@openng/optimus-ui/config';
import * as icons from '@openng/optimus-ui/icons';
import { BaseIcon } from '@openng/optimus-ui/icons/baseicon';
import { FilterFillIcon } from '@openng/optimus-ui/icons/filterfill';
import { Select } from '@openng/optimus-ui/select';

// Every IconName, checked by the compiler: a missing or unknown name fails to compile.
const ICON_NAMES: Record<IconName, true> = {
    'angle-double-down': true,
    'angle-double-left': true,
    'angle-double-right': true,
    'angle-double-up': true,
    'angle-down': true,
    'angle-left': true,
    'angle-right': true,
    'angle-up': true,
    'arrow-down': true,
    'arrow-down-left': true,
    'arrow-down-right': true,
    'arrow-left': true,
    'arrow-right': true,
    'arrow-up': true,
    ban: true,
    bars: true,
    blank: true,
    calendar: true,
    'caret-left': true,
    'caret-right': true,
    check: true,
    'chevron-down': true,
    'chevron-left': true,
    'chevron-right': true,
    'chevron-up': true,
    'exclamation-triangle': true,
    eye: true,
    eyeslash: true,
    filter: true,
    'filter-fill': true,
    'filter-slash': true,
    home: true,
    'info-circle': true,
    minus: true,
    pencil: true,
    plus: true,
    refresh: true,
    search: true,
    'search-minus': true,
    'search-plus': true,
    'sort-alt': true,
    'sort-amount-down': true,
    'sort-amount-up-alt': true,
    spinner: true,
    star: true,
    'star-fill': true,
    'th-large': true,
    times: true,
    'times-circle': true,
    trash: true,
    undo: true,
    upload: true,
    'window-maximize': true,
    'window-minimize': true
};

describe('Icons', () => {
    const iconComponents = [...Object.entries(icons), ['FilterFillIcon', FilterFillIcon]] as [string, Type<unknown>][];

    function render(icon: Type<unknown>): SVGElement {
        const fixture = TestBed.createComponent(icon);

        fixture.detectChanges();

        return fixture.nativeElement;
    }

    function pathData(element: Element): (string | null)[] {
        return Array.from(element.querySelectorAll('path'), (path) => path.getAttribute('d'));
    }

    describe('built-in', () => {
        it.each(iconComponents.filter(([name]) => name !== 'BlankIcon'))('%s should render its paths in the 14x14 box, filled with the text colour', (_name, icon) => {
            const element = render(icon);
            const paths = Array.from(element.querySelectorAll('path'));

            expect(element.getAttribute('viewBox')).toBe('0 0 14 14');
            expect(paths.length).toBeGreaterThan(0);
            paths.forEach((path) => {
                expect(path.getAttribute('d')).toBeTruthy();
                expect(path.getAttribute('fill')).toBe('currentColor');
            });
        });

        it.each(iconComponents)('%s should not render elements with an id', (_name, icon) => {
            expect(render(icon).querySelectorAll('[id]').length).toBe(0);
        });

        it('should render an empty BlankIcon', () => {
            const element = render(icons.BlankIcon);

            expect(element.getAttribute('viewBox')).toBe('0 0 14 14');
            expect(element.children.length).toBe(0);
        });

        it('should set fill-rule only on the paths that need it', () => {
            expect(render(icons.SearchIcon).querySelector('path')?.getAttribute('fill-rule')).toBe('evenodd');
            expect(render(icons.ChevronDownIcon).querySelector('path')?.hasAttribute('fill-rule')).toBe(false);
        });
    });

    it('should list every built-in icon in IconName', () => {
        const selectorNames = iconComponents.map(([, icon]) => reflectComponentType(icon)!.selector.match(/data-p-icon="([^"]+)"/)![1]);

        expect(Object.keys(ICON_NAMES).sort()).toEqual(selectorNames.sort());
    });

    describe('subclass with its own template', () => {
        @Component({
            selector: '[data-p-icon="custom-app-icon"]',
            standalone: true,
            template: `<svg:circle cx="7" cy="7" r="6" fill="currentColor" />`
        })
        class CustomAppIcon extends BaseIcon {}

        @Component({
            standalone: true,
            imports: [CustomAppIcon],
            template: `<svg data-p-icon="custom-app-icon" viewBox="0 0 24 24"></svg>`
        })
        class CustomAppIconHost {}

        it('should keep rendering its template in the 14x14 box', () => {
            const element = render(CustomAppIcon);

            expect(element.getAttribute('viewBox')).toBe('0 0 14 14');
            expect(element.querySelector('circle')).toBeTruthy();
            expect(element.classList).toContain('p-icon');
        });

        it('should preserve a static viewBox supplied at the use site', async () => {
            const fixture = TestBed.createComponent(CustomAppIconHost);

            await fixture.whenStable();

            expect(fixture.nativeElement.querySelector('svg').getAttribute('viewBox')).toBe('0 0 24 24');
        });
    });

    describe('global icons config', () => {
        const customIcons: IconsConfig = {
            'chevron-down': { viewBox: '0 0 32 32', paths: ['M1 1h30v30H1z', { d: 'M4 4h24v24H4z', fillRule: 'evenodd' }] },
            times: { viewBox: '0 0 24 24', paths: ['M2 2h20v20H2z'] }
        };

        @Component({
            standalone: true,
            imports: [icons.ChevronDownIcon, icons.ChevronUpIcon, icons.SpinnerIcon],
            template: `
                <svg data-p-icon="chevron-down" class="down"></svg>
                <svg data-p-icon="chevron-up" class="up"></svg>
                <svg data-p-icon="spinner" class="spinner" [spin]="true"></svg>
            `
        })
        class IconsHost {}

        function setup(config: IconsConfig | undefined) {
            TestBed.configureTestingModule({
                imports: [IconsHost],
                providers: [provideZonelessChangeDetection(), provideOptimus({ icons: config })]
            });
        }

        async function renderHost(): Promise<HTMLElement> {
            const fixture = TestBed.createComponent(IconsHost);

            await fixture.whenStable();

            return fixture.nativeElement;
        }

        it('should replace the artwork of a configured icon', async () => {
            setup(customIcons);

            const down = (await renderHost()).querySelector('svg.down')!;
            const paths = down.querySelectorAll('path');

            expect(down.getAttribute('viewBox')).toBe('0 0 32 32');
            expect(pathData(down)).toEqual(['M1 1h30v30H1z', 'M4 4h24v24H4z']);
            expect(paths[0].hasAttribute('fill-rule')).toBe(false);
            expect(paths[1].getAttribute('fill-rule')).toBe('evenodd');
            paths.forEach((path) => expect(path.getAttribute('fill')).toBe('currentColor'));
        });

        it('should keep the size, fill and classes of the icon host', async () => {
            setup({ spinner: { viewBox: '0 0 24 24', paths: ['M0 0h24v24H0z'] } });

            const spinner = (await renderHost()).querySelector('svg.spinner')!;

            expect(spinner.getAttribute('width')).toBe('14');
            expect(spinner.getAttribute('height')).toBe('14');
            expect(spinner.getAttribute('fill')).toBe('none');
            expect(spinner.classList).toContain('p-icon');
            expect(spinner.classList).toContain('p-icon-spin');
            expect(spinner.classList).toContain('spinner');
        });

        it('should keep the built-in artwork of the icons without an entry', async () => {
            setup(undefined);
            const builtinUp = pathData((await renderHost()).querySelector('svg.up')!);

            TestBed.resetTestingModule();
            setup(customIcons);
            const up = (await renderHost()).querySelector('svg.up')!;

            expect(up.getAttribute('viewBox')).toBe('0 0 14 14');
            expect(pathData(up)).toEqual(builtinUp);
        });

        it('should update the rendered icons when the config changes', async () => {
            setup(undefined);
            const fixture = TestBed.createComponent(IconsHost);
            await fixture.whenStable();

            TestBed.inject(Optimus).icons.set(customIcons);
            await fixture.whenStable();

            expect(pathData(fixture.nativeElement.querySelector('svg.down'))).toEqual(['M1 1h30v30H1z', 'M4 4h24v24H4z']);
        });
    });

    describe('in a component', () => {
        const chevron: IconsConfig = { 'chevron-down': { viewBox: '0 0 32 32', paths: ['M1 1h30v30H1z'] } };

        @Component({
            standalone: true,
            imports: [Select, FormsModule],
            template: `<p-select [options]="options" [(ngModel)]="value" />`
        })
        class SelectHost {
            options = ['A', 'B'];
            value: string | undefined;
        }

        @Component({
            standalone: true,
            imports: [Select, FormsModule],
            template: `
                <p-select [options]="options" [(ngModel)]="value">
                    <ng-template #dropdownicon><i class="custom-dropdown-icon"></i></ng-template>
                </p-select>
            `
        })
        class SelectTemplateHost {
            options = ['A', 'B'];
            value: string | undefined;
        }

        async function renderSelect(host: Type<unknown>): Promise<HTMLElement> {
            TestBed.configureTestingModule({
                imports: [host],
                providers: [provideZonelessChangeDetection(), provideOptimus({ icons: chevron })]
            });

            const fixture = TestBed.createComponent(host);
            await fixture.whenStable();

            return fixture.nativeElement;
        }

        it('should render the configured icon in place of the built-in one', async () => {
            const icon = (await renderSelect(SelectHost)).querySelector('svg[data-p-icon="chevron-down"]')!;

            expect(icon.getAttribute('viewBox')).toBe('0 0 32 32');
            expect(pathData(icon)).toEqual(['M1 1h30v30H1z']);
        });

        it('should prefer a per-instance icon template over the configured icon', async () => {
            const element = await renderSelect(SelectTemplateHost);

            expect(element.querySelector('.custom-dropdown-icon')).toBeTruthy();
            expect(element.querySelector('svg[data-p-icon="chevron-down"]')).toBeNull();
        });
    });
});

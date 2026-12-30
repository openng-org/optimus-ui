import { Component, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import * as icons from '@openng/optimus-ui/icons';
import { BaseIcon } from '@openng/optimus-ui/icons/baseicon';
import { FilterFillIcon } from '@openng/optimus-ui/icons/filterfill';

describe('Icons', () => {
    const iconComponents = [...Object.entries(icons), ['FilterFillIcon', FilterFillIcon]] as [string, Type<unknown>][];

    function render(icon: Type<unknown>): SVGElement {
        const fixture = TestBed.createComponent(icon);

        fixture.detectChanges();

        return fixture.nativeElement;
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

    describe('subclass with its own template', () => {
        @Component({
            selector: '[data-p-icon="custom-app-icon"]',
            standalone: true,
            template: `<svg:circle cx="7" cy="7" r="6" fill="currentColor" />`
        })
        class CustomAppIcon extends BaseIcon {}

        it('should keep rendering its template in the 14x14 box', () => {
            const element = render(CustomAppIcon);

            expect(element.getAttribute('viewBox')).toBe('0 0 14 14');
            expect(element.querySelector('circle')).toBeTruthy();
            expect(element.classList).toContain('p-icon');
        });
    });
});

import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import * as icons from '@openng/optimus-ui/icons';

describe('Icons', () => {
    const iconComponents = Object.entries(icons) as [string, Type<unknown>][];

    function render(icon: Type<unknown>): HTMLElement {
        const fixture = TestBed.createComponent(icon);

        fixture.detectChanges();

        return fixture.nativeElement;
    }

    function clipPathIds(element: HTMLElement): string[] {
        return Array.from(element.querySelectorAll('clipPath'), (clipPath) => clipPath.id);
    }

    it.each(iconComponents)('%s should reference the id of its own clipPath', (_name, icon) => {
        const element = render(icon);
        const references = Array.from(element.querySelectorAll('[clip-path]'), (clipped) => clipped.getAttribute('clip-path'));

        expect(references).toEqual(clipPathIds(element).map((id) => `url(#${id})`));
    });

    it('should give every instance of an icon its own clipPath id', () => {
        const [firstId] = clipPathIds(render(icons.SearchIcon));
        const [secondId] = clipPathIds(render(icons.SearchIcon));

        expect(firstId).toBeTruthy();
        expect(secondId).toBeTruthy();
        expect(firstId).not.toBe(secondId);
    });
});

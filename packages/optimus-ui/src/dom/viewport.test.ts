import { absolutePosition, getViewport, nestedPosition, relativePosition } from '@openng/optimus-ui-utils/dom';
import { DomHandler } from './domhandler';

// Classic (non-overlay) scrollbars take layout space: window.innerWidth includes the vertical scrollbar,
// documentElement.clientWidth does not. Headless browsers often use overlay scrollbars, so the scrollbar
// is simulated by shrinking documentElement.clientWidth/clientHeight. See issue #1926.
const SCROLLBAR = 16;

describe('Viewport and scrollbars', () => {
    let clientWidth: number;
    let clientHeight: number;
    let target: HTMLElement;
    let element: HTMLElement;

    beforeEach(() => {
        clientWidth = window.innerWidth - SCROLLBAR;
        clientHeight = window.innerHeight - SCROLLBAR;
        vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(clientWidth);
        vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(clientHeight);
    });

    afterEach(() => {
        target?.remove();
        element?.remove();
    });

    const createTarget = (left: number, width: number) => {
        target = document.createElement('div');
        Object.assign(target.style, { position: 'fixed', top: '10px', left: `${left}px`, width: `${width}px`, height: '20px' });
        document.body.appendChild(target);
        return target;
    };

    const createElement = (width: number, parent: HTMLElement) => {
        element = document.createElement('div');
        Object.assign(element.style, { position: 'absolute', width: `${width}px`, height: '50px' });
        parent.appendChild(element);
        return element;
    };

    it('getViewport should exclude the page scrollbars', () => {
        expect(getViewport()).toEqual({ width: clientWidth, height: clientHeight });
    });

    it('DomHandler.getViewport should exclude the page scrollbars', () => {
        expect(DomHandler.getViewport()).toEqual({ width: clientWidth, height: clientHeight });
    });

    it('relativePosition should keep an overlay at the right edge out from under the vertical scrollbar', () => {
        createTarget(clientWidth - 100, 100);
        createElement(200, target);

        relativePosition(element, target, false);

        expect(element.getBoundingClientRect().right).toBeLessThanOrEqual(clientWidth);
    });

    it('relativePosition should align an RTL overlay to the right edge of its target when it fits', () => {
        createTarget(clientWidth - 130, 120);
        target.dir = 'rtl';
        createElement(200, target);

        relativePosition(element, target, false);

        expect(element.getBoundingClientRect().right).toBe(target.getBoundingClientRect().right);
    });

    it('relativePosition should shift an RTL overlay right when it would cross the left edge', () => {
        createTarget(10, 120);
        target.dir = 'rtl';
        createElement(200, target);

        relativePosition(element, target, false);

        expect(element.getBoundingClientRect().left).toBe(0);
    });

    it('relativePosition should align an oversized RTL overlay with the right edge of the viewport', () => {
        createTarget(10, 120);
        target.dir = 'rtl';
        createElement(clientWidth + 20, target);

        relativePosition(element, target, false);

        expect(element.getBoundingClientRect().right).toBe(clientWidth);
    });

    it('relativePosition should clamp an RTL overlay when the target is inside a wider containing block', () => {
        const container = createTarget(0, clientWidth);
        container.dir = 'rtl';
        const anchor = document.createElement('div');
        Object.assign(anchor.style, { position: 'absolute', left: '10px', width: '120px' });
        container.appendChild(anchor);
        createElement(200, container);

        relativePosition(element, anchor, false);

        expect(element.getBoundingClientRect().left).toBe(0);
    });

    it.each(['ltr', 'rtl'])('relativePosition should align with the target inside a bordered, scrolled %s container', (dir) => {
        const container = createTarget(20, clientWidth - 50);
        container.dir = dir;
        Object.assign(container.style, { overflow: 'hidden', border: '4px solid transparent' });
        const spacer = document.createElement('div');
        spacer.style.width = '200%';
        const anchor = document.createElement('div');
        Object.assign(anchor.style, { position: 'absolute', left: '100px', width: '120px' });
        container.append(spacer, anchor);
        createElement(160, container);
        container.scrollLeft = dir === 'rtl' ? -24 : 24;
        expect(Math.abs(container.scrollLeft)).toBe(24);

        relativePosition(element, anchor, false);

        const edge = dir === 'rtl' ? 'right' : 'left';
        expect(element.getBoundingClientRect()[edge]).toBe(anchor.getBoundingClientRect()[edge]);
    });

    it('relativePosition should not apply a translated body offset twice', () => {
        const { transform, margin } = document.body.style;

        try {
            Object.assign(document.body.style, { margin: '0', transform: 'translateX(30px)' });
            createTarget(0, 120);
            target.style.position = 'absolute';
            createElement(100, document.body);

            relativePosition(element, target, false);

            expect(element.getBoundingClientRect().left).toBe(target.getBoundingClientRect().left);
        } finally {
            Object.assign(document.body.style, { transform, margin });
        }
    });

    it('relativePosition should align a scaled RTL overlay on repeated positioning', () => {
        createTarget(10, 120);
        target.dir = 'rtl';
        Object.assign(target.style, { transform: 'scale(2)', transformOrigin: 'left top' });
        createElement(100, target);
        element.style.insetInlineStart = '17px';

        relativePosition(element, target, false);
        relativePosition(element, target, false);

        expect(element.getBoundingClientRect().right).toBe(target.getBoundingClientRect().right);
    });

    it.each([
        ['ltr', 'scaleX(-1)'],
        ['rtl', 'rotate(180deg)']
    ])('relativePosition should align the %s overlay inside a parent with %s', (dir, transform) => {
        const container = createTarget(0, clientWidth);
        container.dir = dir;
        container.style.transform = transform;
        const anchor = document.createElement('div');
        Object.assign(anchor.style, { position: 'absolute', insetInlineEnd: '14px', width: '100px' });
        container.appendChild(anchor);
        createElement(200, container);
        element.style.insetInlineStart = '0px';

        relativePosition(element, anchor, false);

        const rect = element.getBoundingClientRect();
        expect(dir === 'rtl' ? clientWidth - rect.right : rect.left).toBe(14);
        expect(rect.left).toBeGreaterThanOrEqual(0);
        expect(rect.right).toBeLessThanOrEqual(clientWidth);
    });

    it.each(['nested reflections', 'individual scale'])('relativePosition should use the rendered direction with %s', (mode) => {
        const outer = createTarget(0, clientWidth);
        const parent = document.createElement('div');
        const anchor = document.createElement('div');
        const nested = mode === 'nested reflections';

        parent.style.position = 'relative';
        if (nested) {
            outer.style.transform = 'scaleX(-1)';
            parent.style.transform = 'scaleX(-1)';
        } else {
            parent.style.scale = '-1 1';
        }

        Object.assign(anchor.style, { position: 'absolute', [nested ? 'left' : 'right']: '14px', width: '100px' });
        outer.appendChild(parent);
        parent.appendChild(anchor);
        createElement(200, parent);
        element.style.insetInlineStart = nested ? '214px' : '0px';

        relativePosition(element, anchor, false);

        expect(element.getBoundingClientRect().left).toBe(14);
    });

    it('relativePosition should account for scale when a hidden RTL overlay exceeds the viewport', () => {
        createTarget(10, 120);
        target.dir = 'rtl';
        Object.assign(target.style, { transform: 'scale(2)', transformOrigin: 'left top' });
        createElement(clientWidth / 2 + 20, target);
        element.style.display = 'none';

        relativePosition(element, target, false);

        expect(element.style.display).toBe('none');
        expect(element.style.visibility).toBe('');
        element.style.display = 'block';
        expect(element.getBoundingClientRect().right).toBe(clientWidth);
    });

    it.each(['content-box', 'border-box'])('relativePosition should retain subpixel precision with a scaled %s parent', (boxSizing) => {
        createTarget(10, 120.4);
        target.dir = 'rtl';
        Object.assign(target.style, { boxSizing, padding: '3px', border: '2px solid transparent', transform: 'scale(2)', transformOrigin: 'left top' });
        createElement(50, target);
        element.style.insetInlineStart = '100px';

        relativePosition(element, target, false);

        expect(element.getBoundingClientRect().right).toBeCloseTo(target.getBoundingClientRect().right, 1);
    });

    it.each(['ltr', 'rtl'])('relativePosition should fit a previously positioned auto-width %s panel on the first call', (dir) => {
        const container = createTarget(dir === 'rtl' ? -800 : 0, clientWidth + 800);
        container.dir = dir;
        const anchor = document.createElement('div');
        Object.assign(anchor.style, { position: 'absolute', insetInlineStart: `${clientWidth - 64}px`, width: '40px' });
        container.appendChild(anchor);
        createElement(0, container);
        Object.assign(element.style, { width: 'auto', maxWidth: '300px', overflowWrap: 'anywhere', insetInlineStart: `${clientWidth + 600}px` });
        element.textContent = 'W'.repeat(100);
        expect(element.offsetWidth).toBe(200);

        relativePosition(element, anchor, false);

        const rect = element.getBoundingClientRect();
        expect(rect.width).toBe(300);
        expect(dir === 'rtl' ? rect.left : clientWidth - rect.right).toBe(0);
    });

    it('relativePosition should align an auto-width panel that shrinks as it moves towards the edge', () => {
        const container = createTarget(0, clientWidth - 40);
        const anchor = document.createElement('div');
        Object.assign(anchor.style, { position: 'absolute', left: `${clientWidth - 80}px`, width: '40px' });
        container.appendChild(anchor);
        createElement(0, container);
        Object.assign(element.style, { width: 'auto', maxWidth: '200px', overflowWrap: 'anywhere', insetInlineStart: '0px' });
        element.textContent = 'W'.repeat(100);

        relativePosition(element, anchor, false);

        expect(element.getBoundingClientRect().left).toBe(anchor.getBoundingClientRect().left);
    });

    it.each([-1, -1.25])('relativePosition should keep a growing auto-width panel aligned under scaleX(%s)', (scale) => {
        const container = createTarget(0, clientWidth);
        container.style.transform = `scaleX(${scale})`;
        const anchor = document.createElement('div');
        Object.assign(anchor.style, { position: 'absolute', right: '14px', width: '100px' });
        container.appendChild(anchor);
        createElement(0, container);
        const maxWidth = scale === -1 ? 200 : clientWidth + 30;
        Object.assign(element.style, { width: 'auto', maxWidth: `${maxWidth}px`, overflowWrap: 'anywhere', insetInlineStart: `${clientWidth - 164}px` });
        element.textContent = 'W'.repeat(100);
        expect(element.offsetWidth).toBe(164);

        relativePosition(element, anchor, false);

        expect(element.offsetWidth).toBe(maxWidth);
        expect(element.getBoundingClientRect().left).toBeCloseTo(Math.max(0, anchor.getBoundingClientRect().left), 1);
    });

    it('absolutePosition should flip an overlay whose right edge would fall under the vertical scrollbar', () => {
        // the overlay ends between clientWidth and innerWidth: visible area is exceeded, window is not
        createTarget(clientWidth - 190, 100);
        createElement(200, document.body);

        absolutePosition(element, target, false);

        expect(element.getBoundingClientRect().right).toBeLessThanOrEqual(clientWidth);
    });
    describe('nestedPosition', () => {
        // Note: headless Chromium has overlay scrollbars, so calculateScrollbarWidth() returns 0 here (and caches it).
        // These tests pin the expected positions; with a classic 16px scrollbar, subtracting
        // calculateScrollbarWidth() on top of getViewport() again would make the first and third tests fail.
        let item: HTMLElement;

        // the positions below are viewport-relative: a page left scrolled by an earlier test must not leak in
        beforeEach(() => window.scrollTo(0, 0));

        afterEach(() => item?.remove());

        // <li fixed at left> <a width=itemWidth/> <ul width=sublistWidth/> </li>
        const createItem = (left: number, itemWidth: number, sublistWidth: number) => {
            item = document.createElement('li');
            Object.assign(item.style, { position: 'fixed', top: '10px', left: `${left}px`, width: `${itemWidth}px`, height: '20px', listStyle: 'none' });
            const link = document.createElement('a');
            Object.assign(link.style, { display: 'block', width: `${itemWidth}px`, height: '20px' });
            const sublist = document.createElement('ul');
            Object.assign(sublist.style, { position: 'absolute', width: `${sublistWidth}px`, height: '50px', margin: '0', padding: '0' });
            item.append(link, sublist);
            document.body.appendChild(item);
            return sublist;
        };

        it('should not flip a submenu that fits in the visible area', () => {
            // the submenu ends 8px before clientWidth: it is fully visible, it must not be flipped
            const sublist = createItem(clientWidth - 150 - 8, 50, 100);

            nestedPosition(sublist, 1);

            expect(sublist.style.insetInlineStart).toBe('100%');
        });

        it('should flip a submenu that would end under the vertical scrollbar', () => {
            const sublist = createItem(clientWidth - 150 + 8, 50, 100);

            nestedPosition(sublist, 1);

            expect(sublist.style.insetInlineStart).toBe('-100%');
        });

        it('should align a too wide submenu with the visible right edge', () => {
            const sublist = createItem(50, 100, clientWidth - 20);

            nestedPosition(sublist, 2);

            // inset-inline-start is relative to the parent item (the containing block), not to the viewport
            expect(sublist.getBoundingClientRect().right).toBe(clientWidth);
        });

        describe('with the page scrolled horizontally', () => {
            const SCROLL_X = 40;
            let spacer: HTMLElement;

            beforeEach(() => {
                // make the document wider than the window so it can scroll horizontally
                spacer = document.createElement('div');
                Object.assign(spacer.style, { width: `${window.innerWidth * 3}px`, height: '1px' });
                document.body.appendChild(spacer);
                window.scrollTo(SCROLL_X, 0);
            });

            afterEach(() => {
                spacer.remove();
                window.scrollTo(0, 0);
            });

            it('should scroll the page for the setup', () => {
                expect(window.scrollX).toBe(SCROLL_X);
            });

            it('should not flip a submenu that fits in the visible area', () => {
                const sublist = createItem(clientWidth - 150 - 8, 50, 100);

                nestedPosition(sublist, 1);

                expect(sublist.style.insetInlineStart).toBe('100%');
            });

            it('should align a too wide submenu with the visible right edge', () => {
                const sublist = createItem(50, 100, clientWidth - 20);

                nestedPosition(sublist, 2);

                expect(sublist.getBoundingClientRect().right).toBe(clientWidth);
            });
        });
    });
});

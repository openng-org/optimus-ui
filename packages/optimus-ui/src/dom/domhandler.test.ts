import { DomHandler } from './domhandler';

// Headless Chromium hides scrollbars, so a classic scrollbar is simulated: an element with
// `overflow: scroll` loses 12px of client width and 8px of client height to its scrollbars.
const SCROLLBAR_WIDTH = 12;
const SCROLLBAR_HEIGHT = 8;

describe('DomHandler scrollbar size', () => {
    const resetCache = () => {
        (DomHandler as any).calculatedScrollbarWidth = null;
        (DomHandler as any).calculatedScrollbarHeight = null;
    };

    const scrolls = (element: Element) => (element as HTMLElement).style.overflow === 'scroll';

    beforeEach(() => {
        resetCache();
        vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
        vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(100);
        vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
            return scrolls(this) ? 100 - SCROLLBAR_WIDTH : 100;
        });
        vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (this: Element) {
            return scrolls(this) ? 100 - SCROLLBAR_HEIGHT : 100;
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
        resetCache();
    });

    it('should measure the width of a vertical scrollbar', () => {
        expect(DomHandler.calculateScrollbarWidth()).toBe(SCROLLBAR_WIDTH);
    });

    it('should measure the height of a horizontal scrollbar', () => {
        expect(DomHandler.calculateScrollbarHeight()).toBe(SCROLLBAR_HEIGHT);
    });

    it('should keep the width and the height in separate caches', () => {
        expect(DomHandler.calculateScrollbarHeight()).toBe(SCROLLBAR_HEIGHT);
        expect(DomHandler.calculateScrollbarWidth()).toBe(SCROLLBAR_WIDTH);
        expect(DomHandler.calculateScrollbarHeight()).toBe(SCROLLBAR_HEIGHT);
    });

    it('should measure each size only once', () => {
        const appendChild = vi.spyOn(document.body, 'appendChild');

        DomHandler.calculateScrollbarWidth();
        DomHandler.calculateScrollbarWidth();
        DomHandler.calculateScrollbarHeight();
        DomHandler.calculateScrollbarHeight();

        expect(appendChild).toHaveBeenCalledTimes(2);
    });

    it('should remove the measuring element from the page', () => {
        const count = document.body.childElementCount;

        DomHandler.calculateScrollbarWidth();
        DomHandler.calculateScrollbarHeight();

        expect(document.body.childElementCount).toBe(count);
    });
});

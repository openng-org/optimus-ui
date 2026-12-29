import getCSSVariableByRegex from './getCSSVariableByRegex';
import getHiddenElementDimensions from './getHiddenElementDimensions';
import getViewport from './getViewport';
import getWindowScrollLeft from './getWindowScrollLeft';
import isRTL from './isRTL';

export default function relativePosition(element: HTMLElement, target: HTMLElement, gutter: boolean = true, fixedOrigin: 'top' | 'bottom' | undefined = undefined): void {
    if (element) {
        const offsetParent = element.offsetParent;
        const elementDimensions = offsetParent ? { width: element.offsetWidth, height: element.offsetHeight } : getHiddenElementDimensions(element);
        const targetHeight = target.offsetHeight;
        const targetOffset = target.getBoundingClientRect();
        const viewport = getViewport();
        let top,
            origin = fixedOrigin ?? 'top';

        if (!fixedOrigin && targetOffset.top + targetHeight + elementDimensions.height > viewport.height) {
            top = -1 * elementDimensions.height;
            origin = 'bottom';

            if (targetOffset.top + top < 0) {
                top = -1 * targetOffset.top;
            }
        } else {
            top = targetHeight;
        }

        // Measure from the same edge as inset-inline-start. Oversized overlays stay at the viewport's inline start.
        const rtl = isRTL(element);
        const targetStart = rtl ? viewport.width - targetOffset.right : targetOffset.left;
        const maxStart = Math.max(0, viewport.width - elementDimensions.width);
        const start = Math.min(Math.max(0, targetStart), maxStart);

        // The target can be a sibling of the overlay. Insets use the containing block's padding edge.
        let parentStart = targetStart;

        if (offsetParent === element.ownerDocument.body && getComputedStyle(offsetParent).position === 'static') {
            parentStart = rtl ? getWindowScrollLeft() : -getWindowScrollLeft();
        } else if (offsetParent) {
            const parentRect = offsetParent === target ? targetOffset : offsetParent.getBoundingClientRect();
            const parentLeft = parentRect.left + offsetParent.clientLeft - offsetParent.scrollLeft;

            parentStart = rtl ? viewport.width - parentLeft - offsetParent.clientWidth : parentLeft;
        }

        element.style.top = top + 'px';
        element.style.insetInlineStart = start - parentStart + 'px';
        element.style.transformOrigin = origin;

        if (gutter) {
            const gutterValue = getCSSVariableByRegex(/-anchor-gutter$/)?.value;

            element.style.marginTop = origin === 'bottom' ? `calc(${gutterValue ?? '2px'} * -1)` : (gutterValue ?? '');
        }
    }
}

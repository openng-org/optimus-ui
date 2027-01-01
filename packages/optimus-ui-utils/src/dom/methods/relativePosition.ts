import getCSSVariableByRegex from './getCSSVariableByRegex';
import getHiddenElementDimensions from './getHiddenElementDimensions';
import getViewport from './getViewport';
import isRTL from './isRTL';

export default function relativePosition(element: HTMLElement, target: HTMLElement, gutter: boolean = true, fixedOrigin: 'top' | 'bottom' | undefined = undefined): void {
    if (element) {
        const elementDimensions = element.offsetParent ? { width: element.offsetWidth, height: element.offsetHeight } : getHiddenElementDimensions(element);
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

        const start = isRTL(element) ? viewport.width - targetOffset.right : targetOffset.left;
        const inset = Math.max(0, Math.min(start, viewport.width - elementDimensions.width)) - start;

        element.style.top = top + 'px';
        element.style.insetInlineStart = inset + 'px';
        element.style.transformOrigin = origin;

        if (gutter) {
            const gutterValue = getCSSVariableByRegex(/-anchor-gutter$/)?.value;

            element.style.marginTop = origin === 'bottom' ? `calc(${gutterValue ?? '2px'} * -1)` : (gutterValue ?? '');
        }
    }
}

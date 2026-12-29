import getCSSVariableByRegex from './getCSSVariableByRegex';
import getViewport from './getViewport';
import isRTL from './isRTL';

function measureOverlay(element: HTMLElement) {
    const { display, visibility } = element.style;
    const style = getComputedStyle(element);
    const hidden = style.display === 'none';

    if (hidden) {
        element.style.visibility = 'hidden';
        element.style.display = 'block';
    }

    try {
        const parent = element.offsetParent;
        const parentWidth = parent instanceof HTMLElement ? parent.offsetWidth : 0;
        const visualWidth = parent && parentWidth ? parent.getBoundingClientRect().width : 0;
        const scale = visualWidth && Math.round(visualWidth) !== parentWidth ? visualWidth / parentWidth : 1;

        return { rect: element.getBoundingClientRect(), height: element.offsetHeight, inset: parseFloat(style.insetInlineStart) || 0, scale };
    } finally {
        if (hidden) {
            element.style.display = display;
            element.style.visibility = visibility;
        }
    }
}

export default function relativePosition(element: HTMLElement, target: HTMLElement, gutter: boolean = true, fixedOrigin: 'top' | 'bottom' | undefined = undefined): void {
    if (element) {
        const { rect, height, inset, scale } = measureOverlay(element);
        const targetHeight = target.offsetHeight;
        const targetOffset = target.getBoundingClientRect();
        const viewport = getViewport();
        let top,
            origin = fixedOrigin ?? 'top';

        if (!fixedOrigin && targetOffset.top + targetHeight + height > viewport.height) {
            top = -1 * height;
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
        const maxStart = Math.max(0, viewport.width - rect.width);
        const start = Math.min(Math.max(0, targetStart), maxStart);

        // The measured edge includes the containing block's translation, borders and scroll.
        // Convert only the remaining distance from viewport pixels to local CSS pixels.
        const currentStart = rtl ? viewport.width - rect.right : rect.left;

        element.style.top = top + 'px';
        element.style.insetInlineStart = inset + (start - currentStart) / scale + 'px';
        element.style.transformOrigin = origin;

        if (gutter) {
            const gutterValue = getCSSVariableByRegex(/-anchor-gutter$/)?.value;

            element.style.marginTop = origin === 'bottom' ? `calc(${gutterValue ?? '2px'} * -1)` : (gutterValue ?? '');
        }
    }
}

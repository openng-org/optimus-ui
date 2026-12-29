import getCSSVariableByRegex from './getCSSVariableByRegex';
import getViewport from './getViewport';
import isRTL from './isRTL';

function inlineScale(parent: Element | null): number {
    if (!(parent instanceof HTMLElement) || !parent.offsetWidth) return 1;

    const rendered = parent.getBoundingClientRect().width;

    if (!rendered) return 1;

    // offsetWidth is rounded. Recover the fractional border-box width before comparing it to the rendered box.
    const style = getComputedStyle(parent);
    let width = parseFloat(style.width);

    if (style.boxSizing !== 'border-box') {
        width += parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
    }

    // For axis-aligned transforms, the rendered width loses the direction of the parent's local x axis.
    const reversed = style.transform !== 'none' && new DOMMatrixReadOnly(style.transform).a < 0;

    return (reversed ? -rendered : rendered) / (width || parent.offsetWidth);
}

function positionInline(element: HTMLElement, target: DOMRect, viewportWidth: number): number {
    const { display, visibility } = element.style;
    const style = getComputedStyle(element);
    const hidden = style.display === 'none';

    if (hidden) {
        element.style.visibility = 'hidden';
        element.style.display = 'block';
    }

    try {
        const rtl = isRTL(element);
        const scale = inlineScale(element.offsetParent);
        const rect = element.getBoundingClientRect();
        const inset = parseFloat(style.insetInlineStart) || 0;
        const current = rtl ? viewportWidth - rect.right : rect.left;
        const anchor = rtl ? viewportWidth - target.right : target.left;
        const clamp = (width: number) => Math.max(0, Math.min(anchor, viewportWidth - width));
        const place = (start: number) => {
            // The rendered edge already accounts for the containing block's translation, borders and scroll.
            element.style.insetInlineStart = inset + (start - current) / scale + 'px';
        };

        const start = clamp(rect.width);

        place(start);

        // An auto-width panel can grow or shrink when its inset changes.
        if (start !== current) {
            const width = element.getBoundingClientRect().width;
            const next = clamp(width);

            if (scale < 0 && width !== rect.width) {
                // A mirrored inset controls the visible end. Measure with that end at the viewport edge.
                place(viewportWidth - rect.width);
                let measured = element.getBoundingClientRect().width;

                if (measured > viewportWidth) {
                    // An oversized panel needs room beyond the viewport to align its start.
                    place(viewportWidth);
                    measured = element.getBoundingClientRect().width;
                }

                place(clamp(measured) + measured - rect.width);
            } else if (next !== start) {
                // Measure at the corresponding limit so a stale width can't cause another partial correction.
                place(next < start ? 0 : Math.min(anchor, viewportWidth));
                place(clamp(element.getBoundingClientRect().width));
            }
        }

        return element.offsetHeight;
    } finally {
        if (hidden) {
            element.style.display = display;
            element.style.visibility = visibility;
        }
    }
}

export default function relativePosition(element: HTMLElement, target: HTMLElement, gutter: boolean = true, fixedOrigin: 'top' | 'bottom' | undefined = undefined): void {
    if (element) {
        const targetHeight = target.offsetHeight;
        const targetOffset = target.getBoundingClientRect();
        const viewport = getViewport();
        const height = positionInline(element, targetOffset, viewport.width);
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

        element.style.top = top + 'px';
        element.style.transformOrigin = origin;

        if (gutter) {
            const gutterValue = getCSSVariableByRegex(/-anchor-gutter$/)?.value;

            element.style.marginTop = origin === 'bottom' ? `calc(${gutterValue ?? '2px'} * -1)` : (gutterValue ?? '');
        }
    }
}

type HideStrategy = 'display' | 'visibility';

/**
 * Marks a hidden element. The motion core CSS hides it, so the inline styles of the element are never touched.
 */
const HIDDEN_ATTRIBUTE = 'data-p-motion-hidden';

export function hideElement(element: HTMLElement, strategy: HideStrategy) {
    element?.setAttribute(HIDDEN_ATTRIBUTE, strategy);
}

export function showElement(element: HTMLElement) {
    element?.removeAttribute(HIDDEN_ATTRIBUTE);
}

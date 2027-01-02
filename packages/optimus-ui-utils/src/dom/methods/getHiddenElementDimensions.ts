export default function getHiddenElementDimensions(element?: HTMLElement): { width: number; height: number } {
    const dimensions: { width: number; height: number } = { width: 0, height: 0 };

    if (element) {
        const [visibility, display, displayPriority] = [element.style.visibility, element.style.display, element.style.getPropertyPriority('display')];
        const rect = element.getBoundingClientRect();

        // Temporarily hide the element to get its dimensions, `!important` also overrides `display: none !important` rules
        element.style.visibility = 'hidden';
        element.style.setProperty('display', 'block', 'important');
        dimensions.width = rect.width || element.offsetWidth;
        dimensions.height = rect.height || element.offsetHeight;
        element.style.setProperty('display', display, displayPriority);
        element.style.visibility = visibility;
    }

    return dimensions;
}

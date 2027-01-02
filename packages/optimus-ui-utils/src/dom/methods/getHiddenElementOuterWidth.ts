export default function getHiddenElementOuterWidth(element: HTMLElement): number {
    if (element) {
        const [visibility, display, displayPriority] = [element.style.visibility, element.style.display, element.style.getPropertyPriority('display')];

        // Temporarily hide the element to get its outer width, `!important` also overrides `display: none !important` rules
        element.style.visibility = 'hidden';
        element.style.setProperty('display', 'block', 'important');
        const elementWidth = element.offsetWidth;

        element.style.setProperty('display', display, displayPriority);
        element.style.visibility = visibility;

        return elementWidth;
    }

    return 0;
}

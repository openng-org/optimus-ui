function ZIndexUtils() {
    let zIndexes: any = [];

    const generateZIndex = (key, baseZIndex, passive = false) => {
        let lastZIndex = zIndexes.length > 0 ? zIndexes[zIndexes.length - 1] : { key, value: baseZIndex };
        let newZIndex = lastZIndex.value + (lastZIndex.key === key ? 0 : baseZIndex) + 2;

        zIndexes.push({ key, value: newZIndex, passive });

        return newZIndex;
    };

    const revertZIndex = (zIndex) => {
        zIndexes = zIndexes.filter((obj) => obj.value !== zIndex);
    };

    // Passive layers, such as a toast, are stacked like any other but never own keys like Escape.
    const getCurrentZIndex = () => zIndexes.findLast((obj) => !obj.passive)?.value ?? 0;

    const getZIndex = (el) => {
        return el ? parseInt(el.style.zIndex, 10) || 0 : 0;
    };

    return {
        get: getZIndex,
        set: (key, el, baseZIndex, passive = false) => {
            if (el) {
                el.style.zIndex = String(generateZIndex(key, baseZIndex, passive));
            }
        },
        clear: (el) => {
            if (el) {
                revertZIndex(getZIndex(el));
                el.style.zIndex = '';
            }
        },
        getCurrent: () => getCurrentZIndex(),
        generateZIndex,
        revertZIndex
    };
}

export default ZIndexUtils();

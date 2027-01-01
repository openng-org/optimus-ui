## Breaking change: `ColorPicker`

- **Removed**: `styleClass` input (deprecated since v20; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

    **Before**

    ```html
    <p-colorpicker [(ngModel)]="color" styleClass="my-colorpicker"></p-colorpicker>
    <p-colorpicker [(ngModel)]="color" [styleClass]="myClass"></p-colorpicker>
    ```

    **After**

    ```html
    <p-colorpicker [(ngModel)]="color" class="my-colorpicker"></p-colorpicker>
    <p-colorpicker [(ngModel)]="color" [class]="myClass"></p-colorpicker>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-colorpicker`, `p-colorPicker` and `p-color-picker`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (`@deprecated` since v21.0.0 and dead — nothing read them; the overlay animation is driven by `motionOptions`).

    **Before**

    ```html
    <p-colorpicker [(ngModel)]="color" showTransitionOptions="150ms" [hideTransitionOptions]="hideOptions"></p-colorpicker>
    ```

    **After**

    ```html
    <p-colorpicker [(ngModel)]="color"></p-colorpicker>
    ```

    Removing the bindings is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-colorpicker`, `p-colorPicker` and `p-color-picker`. `showTransitionOptions`/`hideTransitionOptions` are still options of `OverlayOptions`, so programmatic usages are not reported and need a manual check.

- **Removed**: `$pcColorPicker` property (dead — nothing in the library read it; it only exposed a parent `ColorPicker` injected through the private `COLORPICKER_INSTANCE` token, which was removed with it) and the `overlay`, `shown`, `documentHueMoveListener` and `scrollHandler` properties (dead — `overlay`, `shown` and `documentHueMoveListener` were never assigned or read, and `scrollHandler` was never assigned, so the cleanup that read it in `onDestroy()` never ran).

    **Before**

    ```ts
    const parent = colorPicker.$pcColorPicker;
    ```

    **After**

    ```ts
    // No replacement: delete the usage.
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `onOverlayClick()`, `validateRGB()` and `validateHEX()` methods and the `overlayService` property (dead — nothing called the methods: the template never bound `onOverlayClick()`, and only `validateHSB()` is used; `overlayService` was only read by `onOverlayClick()`).

    **Before**

    ```ts
    const hex = colorPicker.validateHEX('f0f');
    ```

    **After**

    ```ts
    // No replacement: delete the usage, or pad the string yourself.
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `inline`, `format`, `tabindex`, `inputId`, `autoZIndex`, `autofocus` and `defaultColor` are now signal inputs, and `colorSelectorViewChild`, `colorHandleViewChild`, `hueViewChild` and `hueHandleViewChild` are now signal queries. The `colorSelector`, `colorHandle`, `hue` and `hueHandle` `@ViewChild` setters that filled them were removed. `value`, `inputBgColor`, `overlayVisible`, `colorDragging`, `hueDragging`, `documentMousemoveListener` and `documentMouseupListener` are now `signal()`s. Template bindings (`format="rgb"`, `[inline]="true"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. The `p-colorpicker-dragging` class now leaves the host as soon as a mouse drag ends; before, it could stay until the next change detection.

    **Before**

    ```ts
    if (colorPicker.inline) {
        const hue = colorPicker.hueViewChild?.nativeElement;
    }
    const hsb = colorPicker.value;
    colorPicker.format = 'rgb';
    ```

    **After**

    ```ts
    if (colorPicker.inline()) {
        const hue = colorPicker.hueViewChild()?.nativeElement;
    }
    const hsb = colorPicker.value();
    // Bind the input in the template instead: <p-colorpicker format="rgb" />
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the `ariaLabel` getter is now a `computed()`, so reading it from code requires a call. It also follows `setTranslation()` now: before, the preview kept the old translated label until something else re-rendered the component.

    **Before**

    ```ts
    const label = colorPicker.ariaLabel;
    ```

    **After**

    ```ts
    const label = colorPicker.ariaLabel();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the host pass-through attributes are applied by the `Bind` host directive from a signal-tracked source registered with `setAttrsSource()` instead of `onAfterViewChecked()`, which was removed from the class.
- **Changed (breaking)**: the root/host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

- **Fixed**: `[autoZIndex]="false"` now turns off the z-index management of the panel; before, the input had no effect. `overlayOptions.autoZIndex` still works. `overlayViewChild` is now typed as the `Overlay` it always returned, not as an `ElementRef`.
- **Changed**: with `format="hsb"`, the component keeps its own copy of the bound object, and every emitted value is a new object. Changing the bound object in place (`model.h = 120`) no longer changes the picker; write a value through the form or the binding instead.

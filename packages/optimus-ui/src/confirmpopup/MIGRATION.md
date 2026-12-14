## Breaking change: `ConfirmPopup`

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (`@deprecated` since v21.0.0 and dead — nothing read them; the show/hide animation is driven by `motionOptions`).

    **Before**

    ```html
    <p-confirmpopup key="delete" showTransitionOptions="150ms" [hideTransitionOptions]="hideOptions"></p-confirmpopup>
    ```

    **After**

    ```html
    <p-confirmpopup key="delete"></p-confirmpopup>
    ```

    Removing the bindings is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-confirmpopup`. `showTransitionOptions`/`hideTransitionOptions` are still live inputs on other components (e.g. ColorPicker), so programmatic usages are not reported and need a manual check.

- **Removed**: `$pcConfirmPopup` property (dead — nothing in the library read it; it only exposed a parent `ConfirmPopup` injected through the private `CONFIRMPOPUP_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = confirmPopup.$pcConfirmPopup;
    ```

    **After**

    ```ts
    // No replacement: delete the usage.
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `key`, `defaultFocus`, `autoZIndex`, `baseZIndex`, `style` and `styleClass` are now signal inputs, `_contentTemplate`, `_acceptIconTemplate`, `_rejectIconTemplate` and `_headlessTemplate` are now `computed()`s, and `confirmation`, `container`, `autoFocusAccept`, `autoFocusReject`, `documentClickListener`, `documentResizeListener` and `scrollHandler` are now `signal()`s. Template bindings (`key="delete"`, `[autoZIndex]="false"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

    **Before**

    ```ts
    const message = confirmPopup.confirmation?.message;
    confirmPopup.defaultFocus = 'reject';
    ```

    **After**

    ```ts
    const message = confirmPopup.confirmation()?.message;
    // Bind the input in the template instead: <p-confirmpopup defaultFocus="reject" />
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the `acceptButtonLabel` and `rejectButtonLabel` getters are now `computed()`s, so reading them from code requires a call. They also follow `setTranslation()` now: before, an open popup kept showing the old translated labels.

    **Before**

    ```ts
    const label = confirmPopup.acceptButtonLabel;
    ```

    **After**

    ```ts
    const label = confirmPopup.acceptButtonLabel();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`, and the host pass-through attributes are no longer refreshed from `onAfterViewChecked()`. Both hooks were removed from the class.
- **Changed (breaking)**: the host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

## Breaking change: `DynamicDialog`

- **Changed**: the state members of the `DynamicDialog` component are now `signal()`s and must be called: `visible`, `componentRef`, `container`, `maximized`, `dragging`, `resizing`, `ariaLabelledBy`, `styleElement`, `lastPageX`, `lastPageY` and the listener handles. This includes the instance returned by `DialogService.getInstance()`. `DynamicDialogRef`, `DynamicDialogConfig`, `DialogService` and the getters that read the config (`position`, `maximizable`, `closable`, …) are unchanged, as are `childComponentType` and `inputValues`, which the service assigns.

    **Before**

    ```ts
    const instance = dialogService.getInstance(ref);
    const child = instance.componentRef?.instance;
    if (instance.maximized) {
        // ...
    }
    ```

    **After**

    ```ts
    const instance = dialogService.getInstance(ref);
    const child = instance.componentRef()?.instance;
    if (instance.maximized()) {
        // ...
    }
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: the `_style`, `contentViewChild`, `footerViewChild`, `headerViewChild` and `maskViewChild` properties (dead — never assigned by the component and never read), the `$pcDynamicDialog` property (dead — nothing in the library read it; the private `DYNAMIC_DIALOG_INSTANCE` token was removed with it), and the `onAfterViewChecked()` hook; the root/host pass-through attributes are applied by the `Bind` host directive from a signal-tracked source.

- **Changed (breaking)**: the root/host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

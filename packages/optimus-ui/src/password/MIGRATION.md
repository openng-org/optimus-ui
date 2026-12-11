## Breaking change: `Password`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). `inputStyleClass` is unaffected.

    **Before**

    ```html
    <p-password [(ngModel)]="value" styleClass="w-full"></p-password> <p-password [(ngModel)]="value" [styleClass]="myClass"></p-password>
    ```

    **After**

    ```html
    <p-password [(ngModel)]="value" class="w-full"></p-password> <p-password [(ngModel)]="value" [class]="myClass"></p-password>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-password`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (`@deprecated` since v21.0.0 and dead — nothing read them; the overlay animation is driven by `motionOptions`).

    **Before**

    ```html
    <p-password [(ngModel)]="value" showTransitionOptions="150ms" [hideTransitionOptions]="hideOptions"></p-password>
    ```

    **After**

    ```html
    <p-password [(ngModel)]="value"></p-password>
    ```

    Removing the bindings is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-password`. `showTransitionOptions`/`hideTransitionOptions` are still live inputs on other components (e.g. ConfirmPopup), so programmatic usages are not reported.

- **Changed**: every other input is now a signal input; the `_contentTemplate`, `_headerTemplate`, `_footerTemplate`, `_clearIconTemplate`, `_hideIconTemplate` and `_showIconTemplate` template fields are now `computed()`s; and `value`, `focused`, `overlayVisible`, `unmasked`, `meter`, `infoText`, `mediumCheckRegExp` and `strongCheckRegExp` are now `signal()`s. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`password.unmasked()` instead of `password.unmasked`), including inside `pt` callbacks that receive `instance`; the inputs can no longer be assigned. `clear()`, `onMaskToggle()`, `testStrength()` and `updateUI()` are unchanged. As before, the two strength expressions are built once from `mediumRegex` and `strongRegex` when the component initializes.

    **Before**

    ```ts
    if (password.unmasked) {
        password.onMaskToggle();
    }
    const strength = password.meter?.strength;
    ```

    **After**

    ```ts
    if (password.unmasked()) {
        password.onMaskToggle();
    }
    const strength = password.meter()?.strength;
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: the `resizeListener` and `scrollHandler` properties (dead — never assigned and never read), the `translationSubscription` property (the subscription now ends with the component through `takeUntilDestroyed()`), the `$pcPassword` property (dead — nothing in the library read it; the private `PASSWORD_INSTANCE` token was removed with it), and the `onAfterContentInit()`, `onAfterViewChecked()` and `onDestroy()` hooks. The `pTemplate` templates are resolved by `computed()`s and the host pass-through attributes are registered once through `Bind.setAttrsSource()`.
- **Changed (breaking)**: the root/host pass-through attributes of `Password` are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).
- **Fixed**: blurring the input now always closes the overlay. Before, an overlay that was open when `feedback` turned `false` stayed visible.

## Breaking change: `PasswordDirective`

- **Changed**: `promptLabel`, `weakLabel`, `mediumLabel`, `strongLabel`, `feedback` and `showPassword` are now signal inputs, and the `panel`, `content`, `meter`, `label`, `info`, `scrollHandler` and `documentResizeListener` properties are now `signal()`s. Reading them from code requires a call, and the inputs can no longer be assigned; bind `[showPassword]` in the template to switch the input between `text` and `password`.

    **Before**

    ```ts
    passwordDirective.showPassword = true;
    const overlay = passwordDirective.panel;
    ```

    **After**

    ```html
    <input pPassword [showPassword]="visible" />
    ```

    ```ts
    const overlay = passwordDirective.panel();
    ```

    This depends on the call site, so it is not suited to an automated codemod.

- **Removed**: the `filled` property (dead — never assigned and never read) and the `$pcPasswordDirective` property (dead — nothing read it; the private `PASSWORD_DIRECTIVE_INSTANCE` token was removed with it). The `input`, `focus`, `blur` and `keyup` listeners moved from `@HostListener` to the host metadata, and the host pass-through attributes are registered once through `Bind.setAttrsSource()`.
- **Changed (breaking)**: the root/host pass-through attributes of `PasswordDirective` are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).
- **Changed**: the meter's strength class and width now come from the new `strength` signal (`'weak'`, `'medium'`, `'strong'`, or `null` while the value is empty) instead of the label text, so custom or translated `weakLabel`/`mediumLabel`/`strongLabel` values (including ones with spaces) get the right class and width. `getWidth()` and `strengthClass()` now take that strength instead of a lowercased label. Emptying the value resets the class, the width and the text to `promptLabel`.
- **Fixed**: a panel that was open when `feedback` turned `false` is now removed on blur, together with its scroll and resize listeners, and destroying the panel also clears `content` and `label`.

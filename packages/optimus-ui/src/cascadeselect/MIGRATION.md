## Breaking change: `CascadeSelect`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). `panelStyleClass` is unaffected.

    **Before**

    ```html
    <p-cascadeselect [(ngModel)]="value" [options]="countries" styleClass="w-56"></p-cascadeselect> <p-cascadeselect [(ngModel)]="value" [options]="countries" [styleClass]="myClass"></p-cascadeselect>
    ```

    **After**

    ```html
    <p-cascadeselect [(ngModel)]="value" [options]="countries" class="w-56"></p-cascadeselect> <p-cascadeselect [(ngModel)]="value" [options]="countries" [class]="myClass"></p-cascadeselect>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-cascadeselect`, `p-cascadeSelect` and `p-cascade-select`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Changed**: `id` is now a signal input and no longer holds the generated id. When no `id` is bound, the id used for the list and its options is generated as before; read the effective value from `$id()`.

    **Before**

    ```ts
    const selectId = cascadeSelect.id;
    ```

    **After**

    ```ts
    const selectId = cascadeSelect.$id();
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Changed**: `value` is now a signal input and is no longer overwritten by the component. The value that follows every model update, and that the `value` template receives, is the `_value` signal.

    **Before**

    ```ts
    const current = cascadeSelect.value;
    ```

    **After**

    ```ts
    const current = cascadeSelect._value();
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Changed**: every other input (`options`, `optionLabel`, `optionValue`, `optionGroupLabel`, `optionGroupChildren`, `optionDisabled`, `placeholder`, `dataKey`, `inputId`, `tabindex`, `ariaLabel`, `ariaLabelledBy`, `inputLabel`, `showClear`, `panelStyle`, `panelStyleClass`, `overlayOptions`, `autofocus`, `loading`, `loadingIcon`, `breakpoint`, `focusOnHover`, `selectOnFocus`, `autoOptionFocus`, `searchLocale` and the message inputs) is now a signal input; the `_valueTemplate`, `_optionTemplate`, `_headerTemplate`, `_footerTemplate`, `_triggerIconTemplate`, `_loadingIconTemplate`, `_groupIconTemplate` and `_clearIconTemplate` template fields are now `computed()`s; and `focused`, `overlayVisible`, `clicked`, `dirty`, `searchValue`, `searchTimeout`, `initialized`, `processedOptions`, `query` and `matchMediaListener` are now signals. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`ref.member()` instead of `ref.member`), including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. `show()`, `hide()`, `clear()`, the message getters, `focusedOptionId` and `label()` are unchanged.

    **Before**

    ```ts
    if (cascadeSelect.overlayVisible) {
        cascadeSelect.hide();
    }
    pt = { root: ({ instance }) => ({ class: { clearable: instance.showClear } }) };
    ```

    **After**

    ```ts
    if (cascadeSelect.overlayVisible()) {
        cascadeSelect.hide();
    }
    pt = { root: ({ instance }) => ({ class: { clearable: instance.showClear() } }) };
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: the `selectionPath` property (dead — never read), the `$pcCascadeSelect` property (dead — nothing in the library read it; the private `CASCADESELECT_INSTANCE` token was removed with it), and the `onAfterContentInit()` hook. `onAfterViewChecked()` no longer sets the pass-through attributes; it only ends the tracking of a form control connected during the update. `onChanges()` is kept, but only notes that the `options` array or `optionGroupChildren` was replaced, and moves the expanded groups and the focus of an open panel to the new options. The model is then reset to `null` in a microtask after the update when its value is not among the new options (a group with the same value does not count), unless a form value arrives in the same update: a control connected together with the new options (`[formControl]`, `formControlName`, or a replaced parent `[formGroup]`) or a changed `[(ngModel)]` binding keeps its value, and the select shows it. Before, a replaced `[formGroup]` lost its value and a changed `ngModel` binding was set to `null` (with `NG0100` in development mode). A control that its form directive detached is not notified of the reset, and a blur that reaches the control while a reset is pending is forwarded again after it. The reset of the first `options` value still happens in `onInit()`. `processedOptions` is no longer built there; it is a `linkedSignal()` over `options` and `optionGroupChildren`. The `pTemplate` templates are resolved by `computed()`s.
- **Changed**: the root/host pass-through attributes are registered with `Bind.setAttrsSource()` instead of being set from `onAfterViewChecked()`.
- **Changed (breaking)**: the root/host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

- **Fixed**: with `selectOnFocus` and `autoOptionFocus` and no initial value, the first option is now selected on init when it is not a group (a group is still only opened). Before, it was only focused and the model stayed empty. The selected value now also reaches a bound `[formControl]`, `formControlName` or `[(ngModel)]`, and the control stays pristine; before, the initial empty value of the form would have overwritten it. A non-empty initial form value is kept, and a later `reset()` or `setValue(null)` does not select the first option again.

## Breaking change: `CascadeSelectSub`

- **Changed**: every input (`selectId`, `activeOptionPath`, `optionDisabled`, `focusedOptionId`, `options`, `optionGroupChildren`, `optionTemplate`, `groupicon`, `level`, `optionLabel`, `optionValue`, `optionGroupLabel`, `dirty` and `root`) is now a signal input.

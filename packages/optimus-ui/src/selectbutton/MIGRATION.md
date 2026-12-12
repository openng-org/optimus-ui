## Breaking change: `SelectButton`

- **Removed**: `$pcSelectButton` property (dead — nothing in the library read it; it only exposed a parent `SelectButton` injected through the private `SELECTBUTTON_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = selectButton.$pcSelectButton;
  ```

  **After**

  Delete the usage; `SelectButton` no longer exposes a parent select button and there is no direct replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `options`, `optionLabel`, `optionValue`, `optionDisabled`, `unselectable`, `tabindex`, `multiple`, `allowEmpty`, `styleClass`, `ariaLabelledBy`, `dataKey` and `autofocus` are now signal inputs, `value` and `focusedIndex` are now `signal()`s, and `equalityKey`, `dataP`, `getAllowEmpty` and `_itemTemplate` are now `computed()`s. Template bindings (`[options]="items"`, `[multiple]="true"`, `[(ngModel)]="value"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.value ? 'has-value' : '' }) };
  const options = selectButton.options;
  selectButton.multiple = true;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.value() ? 'has-value' : '' }) };
  const options = selectButton.options();
  // bind it in the template instead: [multiple]="true"
  ```

  Reads on a `SelectButton` instance (`.value` → `.value()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: binding `unselectable` no longer writes to `allowEmpty`. The value the component actually applies is exposed as the read-only signal `$allowEmpty()`: it follows whichever of `unselectable` and `allowEmpty` changed last, as the `unselectable` setter did, and is `allowEmpty` when `unselectable` is not bound. A signal input does not know the order in which bindings are written, so when both change in the same change detection pass `allowEmpty` decides (the result the setter gave when `[allowEmpty]` was bound after `[unselectable]`). Creation follows the same rule, counted from the input defaults (`unselectable` is `false`, `allowEmpty` is `true`). A bound `[allowEmpty]="true"` cannot be told apart from the default, so `[unselectable]="true" [allowEmpty]="true"` starts as `false`, where the setter gave `true` when `[allowEmpty]` was bound last.

  **Before**
  ```ts
  selectButton.unselectable = true;
  const canClear = selectButton.allowEmpty; // false
  ```

  **After**
  ```ts
  // with [unselectable]="true" bound in the template
  const canClear = selectButton.$allowEmpty(); // false
  ```

  `allowEmpty()` now only returns the bound input. Code that read `allowEmpty` to know whether the selection can be cleared has to read `$allowEmpty()` instead; this needs manual judgment, so it is not suited to an automated codemod.

- **Changed**: a click on a selected option is refused by the value its toggle button receives (`getAllowEmpty()`), no longer by a separate `unselectable` check that could disagree with it. `getAllowEmpty()` derives from `$allowEmpty()`, and in `multiple` mode it also reads `unselectable`. With `unselectable` set to `true`, the button could turn off while the value stayed selected: when `allowEmpty` was set to `true` after it, and in `multiple` mode with more than one option selected. When `allowEmpty` was set to `true` after `unselectable`, the option is now deselected. In `multiple` mode, a bound `[unselectable]="true"` keeps every selected option selected as before, unless `allowEmpty` was set to `true` after it, and its button now stays on as well. Changing `allowEmpty` to `false` does not lift this lock, and neither does `[allowEmpty]="true"` bound at creation, which starts `$allowEmpty()` as `false` (see the creation rule above).
- **Changed**: the `pTemplate` item template is resolved by a `computed()` instead of `onAfterContentInit()`, and the root/host pass-through attributes are no longer refreshed from `onAfterViewChecked()`. Both hooks were removed from the class.
- **Changed (breaking)**: the root/host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

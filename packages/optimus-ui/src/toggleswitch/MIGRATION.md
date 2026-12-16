## Breaking change: `ToggleSwitch`

- **Removed**: `styleClass` input (deprecated since v20; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

  **Before**
  ```html
  <p-toggleswitch styleClass="my-toggle"></p-toggleswitch>
  <p-toggleswitch [styleClass]="myClass"></p-toggleswitch>
  ```

  **After**
  ```html
  <p-toggleswitch class="my-toggle"></p-toggleswitch>
  <p-toggleswitch [class]="myClass"></p-toggleswitch>
  ```

  This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-toggleswitch`, `p-toggleSwitch` and `p-toggle-switch`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `$pcToggleSwitch` property (dead — nothing in the library read it; it only exposed a parent `ToggleSwitch` injected through the private `TOGGLESWITCH_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = toggleSwitch.$pcToggleSwitch;
  ```

  **After**

  Delete the usage; `ToggleSwitch` no longer exposes its parent toggle switch and there is no direct replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `tabindex`, `inputId`, `readonly`, `trueValue`, `falseValue`, `ariaLabel`, `ariaLabelledBy` and `autofocus` are now signal inputs. Template bindings (`[trueValue]="x"`, `inputId="x"`) are unchanged, but reading them from code now requires a call, including inside `pt` callbacks that receive `instance`.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.readonly ? 'is-readonly' : '' }) };
  const onValue = toggleSwitch.trueValue;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.readonly() ? 'is-readonly' : '' }) };
  const onValue = toggleSwitch.trueValue();
  ```

  Signal inputs are read-only from code, so assignments such as `toggleSwitch.readonly = true` no longer compile. Set them through a template binding, or with `componentRef.setInput('readonly', true)` for a component created dynamically.

  **Before**
  ```ts
  toggleSwitch.readonly = true;
  ```

  **After**
  ```html
  <p-toggleswitch [readonly]="isReadonly"></p-toggleswitch>
  ```

  A non-numeric or missing `tabindex` (for example `tabindex=""` or `[tabindex]="undefined"`) now resolves to `undefined` and no `tabindex` attribute is rendered on the input, instead of `NaN`.

- **Changed**: `focused` is now a signal; `checked`, `dataP` and `_handleTemplate` are now `computed()` (`toggleSwitch.focused` → `toggleSwitch.focused()`). `checked()` was already called as a method, so existing callers keep working. The `onAfterContentInit` and `onAfterViewChecked` methods were removed; templates projected with `pTemplate` are read from the content query.

  Writes to `focused` become `toggleSwitch.focused.set(true)` instead of `toggleSwitch.focused = true`.

  `checked` and `dataP` are now instance fields, not prototype members. A subclass that overrides them with a `checked()` method or a `dataP` getter no longer compiles (TS2425 / TS2611). Override the field with a `computed()` instead.

  **Before**
  ```ts
  class LooseToggleSwitch extends ToggleSwitch {
      override checked() {
          return String(this.modelValue()) === String(this.trueValue());
      }
  }
  ```

  **After**
  ```ts
  class LooseToggleSwitch extends ToggleSwitch {
      override readonly checked = computed(() => String(this.modelValue()) === String(this.trueValue()));
  }
  ```

  Reads on a `ToggleSwitch` instance (`.focused` → `.focused()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: `ToggleSwitchChangeEvent` is now generic, `ToggleSwitchChangeEvent<T = boolean>`, and `checked` is typed `T`. `onChange` has always emitted the written value (`trueValue` or `falseValue`), not a boolean, so the old `checked: boolean` type was wrong whenever custom values were used. Runtime behavior is unchanged, and code that uses the default `true`/`false` values needs no change. `onChange` is declared as `ToggleSwitchChangeEvent<any>`, so a handler can name the value type it expects.

  **Before**
  ```ts
  onToggle(event: ToggleSwitchChangeEvent) {
      const value = event.checked as unknown as 'Y' | 'N';
  }
  ```

  **After**
  ```ts
  onToggle(event: ToggleSwitchChangeEvent<'Y' | 'N'>) {
      const value = event.checked;
  }
  ```

- **Changed (breaking)**: the root/host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

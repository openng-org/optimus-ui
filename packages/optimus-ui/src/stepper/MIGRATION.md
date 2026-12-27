## Breaking change: `Stepper`

- **Changed**: the root/host pass-through attributes of `Stepper`, `StepList`, `StepperSeparator`, `StepItem`, `Step`, `StepPanels` and `StepPanel` are applied by the `Bind` host directive from a signal-tracked source registered with `setAttrsSource()` instead of `onAfterViewChecked()`, which was removed from the seven classes.

- **Changed (breaking)**: the root/host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

- **Changed (breaking)**: `linear` of `Stepper` and `disabled` of `Step` are now coerced with Angular's `booleanAttribute` instead of a truthiness check. An attribute without a value now means `true`, and the string `"false"` now means `false`. Bindings to a `boolean`, `null` or `undefined` are unchanged; any other value, such as `0`, now means `true`.

  **Before**
  ```html
  <p-stepper linear></p-stepper>          <!-- false -->
  <p-stepper linear="false"></p-stepper>  <!-- true -->
  ```

  **After**
  ```html
  <p-stepper linear></p-stepper>          <!-- true -->
  <p-stepper linear="false"></p-stepper>  <!-- false -->
  ```

  Whether the old result was intended needs manual judgment, so this is not suited to an automated codemod.

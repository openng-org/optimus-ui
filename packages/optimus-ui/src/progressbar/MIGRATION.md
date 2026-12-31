## Breaking change: `ProgressBar`

- **Changed (breaking)**: the root/host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

- **Changed**: the root element no longer has `aria-level`, which is not valid on `role="progressbar"`. The value with its unit is now exposed as `aria-valuetext` (for example `45 MB`), and only when a value is set. Update tests or selectors that read `aria-level`. Set the new `aria-valuetext` input to describe the value in other words, as `aria-valuetext="2 of 4 tasks"` or `[aria-valuetext]="text"`. An `[attr.aria-valuetext]` binding is replaced by the default text.

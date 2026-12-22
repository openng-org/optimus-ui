## Breaking change: `Tabs`

- **Changed**: the root/host pass-through attributes of `Tabs`, `TabList`, `Tab`, `TabPanels` and `TabPanel` are applied by the `Bind` host directive from a signal-tracked source registered with `setAttrsSource()` instead of `onAfterViewChecked()`, which was removed from the five classes.

- **Changed (breaking)**: the root/host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

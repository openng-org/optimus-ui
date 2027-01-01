## Breaking change: `Motion`

- **Changed**: the root/host pass-through attributes and the attributes of `options.root` are applied by the `Bind` host directive from a signal-tracked source registered with `setAttrsSource()` instead of `onAfterViewChecked()`, which was removed from the class. The order is unchanged: `options.root` wins over the pass-through attributes.

- **Changed (breaking)**: these attributes update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking). This applies to `options` as well: pass a new object instead of mutating `options.root` in place.

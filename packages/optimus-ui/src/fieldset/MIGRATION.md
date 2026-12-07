## Breaking change: `Fieldset`

- **Changed (breaking)**: the host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking). The root pass-through attributes are unchanged: they are still applied by the `[pBind]` binding in the template.

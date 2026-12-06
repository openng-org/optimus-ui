## PassThrough reactivity (breaking)

Components migrated to the Signals API no longer push their root/host pass-through attributes (`pt.root`/`pt.host` and the `data-pc-*` attributes) to the `Bind` host directive after every render. Each component registers them once as a source:

```ts
this.bindDirectiveInstance.setAttrsSource(() => this.ptms(['host', 'root']));
```

`Bind` evaluates the source in an effect. The attributes are therefore part of the server-rendered HTML, and they update only when a signal the source reads changes; they are no longer re-evaluated after every render.

They still update when:

- a new `pt` object is passed to the component;
- the global `pt`/`ptOptions` configuration changes;
- a pass-through function reads signals, of the component (e.g. `instance.value()`) or of your application.

They go stale silently when:

1. a pass-through function reads plain (non-signal) fields of your application;
2. the `pt` object is mutated in place: the reference stays the same, so the input does not change;
3. a pass-through function reads plain state of the component or its parent (e.g. `params.parent`);
4. a pass-through function depends on time or randomness.

Also:

- pass-through functions are called far less often, so code that relies on a call per change detection (counting, logging) behaves differently;
- components that are not migrated to Signals yet still re-evaluate their root/host pass-through after every change detection, so the behaviour differs between migrated and unmigrated components until the migration is complete;
- once a component has registered a source, `bindDirectiveInstance.setAttrs(...)` no longer changes its root/host attributes or event handlers. Precedence: registered source > `setAttrs()` > the `pBind` input; nothing is merged.

Pass-through functions must read signals to stay reactive, and the `pt` object must be replaced instead of mutated.

The components that register a source list this change in their own `MIGRATION.md` with a link to this section.

## Removed attributes

A key that disappears from the attributes is now removed from the element, the same as a key set to `null`. Before, it stayed on the element. A key set to `undefined` counts as missing: it no longer removes an attribute `Bind` did not set.

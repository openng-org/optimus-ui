## Breaking change: `PrimeTemplate`

- **Changed**: the `name` input of the `pTemplate` directive is now a signal input. The `pTemplate="..."` template binding is unchanged, but reading `name` from code now requires a call, and the input can no longer be assigned. `getType()` is unchanged.

    **Before**

    ```ts
    const name = template.name;
    ```

    **After**

    ```ts
    const name = template.name();
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Removed**: `type` input (dead — nothing in the library read it).

    **Before**

    ```html
    <ng-template pTemplate="item" type="custom">...</ng-template>
    ```

    **After**

    Remove the `type` binding; it had no effect.

    The `remove-dead-inputs` migration (`ng update`) deletes the `type` binding from tags that carry `pTemplate`. Programmatic usages are not reported, since the name is too common elsewhere: delete them by hand.

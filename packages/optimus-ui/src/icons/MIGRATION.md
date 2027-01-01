## Breaking change: `BaseIcon`

- **Changed**: the `spin` input of every icon (`BaseIcon` and the icon components that extend it) is now a signal input, and `getClassNames` is now a `computed()`. The `[spin]` template binding is unchanged, but the input can no longer be assigned, and a subclass can no longer override `getClassNames` with a method.

    **Before**

    ```ts
    const spinning = icon.spin;
    icon.spin = true;
    ```

    **After**

    ```ts
    const spinning = icon.spin();
    // Bind the input in the template instead: <svg data-p-icon="spinner" [spin]="true" />
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: `pathId` field of the 29 icons that draw a clip path, such as `SpinnerIcon`, `SearchIcon` and `TrashIcon` (it held `url(#<id>)` and was also bound as the `<clipPath>` id, so the reference never matched; each icon now keeps the raw id in a protected `clipId` field).

    **Before**

    ```ts
    const clipPathUrl = icon.pathId;
    ```

    **After**

    Delete the usage; there is no direct replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

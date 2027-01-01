## Breaking change: `@openng/optimus-ui/utils`

- **Removed**: `transformToBoolean` and `transformToNumber` (nothing in the library uses them anymore). Use `booleanAttribute` and `numberAttribute` from `@angular/core`.

  **Before**
  ```ts
  import { transformToBoolean } from '@openng/optimus-ui/utils';

  disabled = input(false, { transform: transformToBoolean });
  ```

  **After**
  ```ts
  import { booleanAttribute } from '@angular/core';

  disabled = input(false, { transform: booleanAttribute });
  ```

  The replacements coerce differently: `booleanAttribute` turns `''` into `true` and `'false'` into `false`, and `numberAttribute` returns `NaN` for a string that is only partly numeric, such as `'42px'`. Check the affected values, so this is not suited to an automated codemod.

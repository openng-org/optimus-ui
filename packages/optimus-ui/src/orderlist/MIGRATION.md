## Breaking change: `OrderList`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

    **Before**

    ```html
    <p-orderlist [value]="products" styleClass="w-full"></p-orderlist> <p-orderlist [value]="products" [styleClass]="myClass"></p-orderlist>
    ```

    **After**

    ```html
    <p-orderlist [value]="products" class="w-full"></p-orderlist> <p-orderlist [value]="products" [class]="myClass"></p-orderlist>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-orderlist`, `p-orderList` and `p-order-list`. A static `class` next to a static `styleClass` is merged into one `class` attribute. A tag that mixes a binding with the other attribute — `[styleClass]` next to `class` or `[class]`, or `styleClass` next to `[class]` — is reported for manual review instead of being rewritten, because two class expressions cannot be merged safely. Remove the old input by hand and keep both values; a static `class` and a `[class]` binding can sit on the same tag:

    **Before**
    ```html
    <p-orderlist [value]="products" class="base" [styleClass]="extra"></p-orderlist>
    <p-orderlist [value]="products" [class]="extra" styleClass="base"></p-orderlist>
    ```

    **After**
    ```html
    <p-orderlist [value]="products" class="base" [class]="extra"></p-orderlist>
    <p-orderlist [value]="products" class="base" [class]="extra"></p-orderlist>
    ```

    When both were bindings (`[class]="a" [styleClass]="b"`), combine them in one expression. For two strings join them with a space, `[class]="a + ' ' + b"`, which keeps a value such as `"mt-4 px-2"` as two classes; an array entry is a single class name, so `[class]="[a, b]"` is only right when each value is one class. Arrays and objects have to be normalized to one form before they are combined.

- **Removed**: `$pcOrderList` property (dead — nothing in the library read it; it only exposed a parent `OrderList` injected through the private `ORDERLIST_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = orderList.$pcOrderList;
    ```

    **After**

    Delete the usage; there is no direct replacement. The closest member is `$parentInstance`, inherited from `BaseComponent`, which is the nearest ancestor that provides `PARENT_INSTANCE` (an ancestor that does not provide it is skipped, so this can be an outer component or `undefined`). Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `itemTouched` property (dead — declared but never assigned or read) and `_value` (superseded — it was the backing field of the `value` input).

    **Before**

    ```ts
    const items = orderList._value;
    ```

    **After**

    ```ts
    const items = orderList.value();
    ```

- **Changed**: every input (`header`, `tabindex`, `ariaLabel`, `ariaLabelledBy`, `listStyle`, `responsive`, `filterBy`, `filterPlaceholder`, `filterLocale`, `metaKeySelection`, `dragdrop`, `controlsPosition`, `ariaFilterLabel`, `filterMatchMode`, `breakpoint`, `stripedRows`, `disabled`, `trackBy`, `scrollHeight`, `autoOptionFocus`, `dataKey`, `buttonProps`, `moveUpButtonProps`, `moveTopButtonProps`, `moveDownButtonProps`, `moveBottomButtonProps`, `selection`, `value`) is now a signal input. `movedUp`, `movedDown`, `styleElement`, `filterValue` and `visibleOptions` are now `signal()`s. `_itemTemplate`, `_emptyMessageTemplate`, `_emptyFilterMessageTemplate`, `_filterTemplate`, `_headerTemplate`, `_moveUpIconTemplate`, `_moveTopIconTemplate`, `_moveDownIconTemplate`, `_moveBottomIconTemplate`, `_filterIconTemplate` and `filterOptions` are now `computed()`s. Input bindings in templates (`[dragdrop]="true"`, `filterBy="name"`) are unchanged. Reading these members now requires a call, from code, from a template that reads them through a component reference, and inside `pt` callbacks that receive `instance`; the signal inputs can no longer be assigned. The state signals are written with `.set()`; a plain assignment on an untyped receiver would silently replace the signal.

    **Before**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.dragdrop ? 'is-draggable' : '' }) };
    const items = orderList.value;
    const same = orderList.trackBy(0, item);
    orderList.filterValue = 'abc';
    orderList.value = products;
    ```

    **After**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.dragdrop() ? 'is-draggable' : '' }) };
    const items = orderList.value();
    const same = orderList.trackBy()(0, item);
    orderList.filterValue.set('abc');
    ```

    ```html
    <p-orderlist [value]="products"></p-orderlist>
    ```

    Reads on an `OrderList` instance (`.dragdrop` → `.dragdrop()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe. `trackBy` holds a function, so calling it takes two pairs of parentheses. The array bound to `value` is still reordered in place by the move buttons and by drag and drop.

- **Changed**: `selection` no longer returns the selection made in the list. It is a plain input now and keeps the value the parent bound; the working copy is `d_selection`, now a `linkedSignal()` that follows the input and takes the input's value again whenever the parent binds a new one. `d_selection()` starts as `[]` and is reset to `[]` whenever the input changes to `undefined` (it used to become `undefined` when `[selection]` was bound to `undefined`). While the input stays `undefined` — an unbound `selection`, for example — `d_selection()` still holds whatever the user selects in the list.

    **Before**

    ```ts
    const selected = orderList.selection;
    orderList.selection = [item];
    ```

    **After**

    ```ts
    const selected = orderList.d_selection();
    orderList.d_selection.set([item]);
    ```

    Which of the two a read means depends on the call site, so this needs manual judgment and is not suited to an automated codemod.

- **Changed**: the work the `value` setter did (filter the new value again while a filter text is active, otherwise copy it into `visibleOptions` while `dragdrop` is on) now happens in an `effect()`, so it runs during the change detection that follows the binding change instead of synchronously inside the setter. The effect does nothing while `value` has never been set, which matches a component whose `value` was not bound. A first `[value]` binding that is explicitly `undefined` cannot be told apart from an unbound one, so with `dragdrop` on `visibleOptions()` stays `undefined` there instead of becoming `[]`; both mean "nothing to show" and `getVisibleOptions()` returns `null` either way. When a filter text is left over but `filterBy` has been cleared, the effect now clears the filter text instead of filtering by a missing field (which threw). Code that replaced `value` and read `visibleOptions` on the next line must wait for change detection.

- **Changed**: `getVisibleOptions()` only returns the separate `visibleOptions()` list while a filter text is active or `dragdrop` is on, the two cases in which the component keeps that list up to date; otherwise it returns the current `value()`. It used to keep returning the last list after drag and drop was switched off. Switching `dragdrop` on again copies the current `value()` into that list, also when `value` did not change in between.

- **Changed**: `filterOptions` is defined whenever `filterBy` is set, instead of only when `filterBy` was already set during `onInit()`; it is `undefined` again when `filterBy` is cleared, and the same object is returned until `filterBy` changes. Its `filter` callback (and `onFilterKeyup()`) accepts the filter text as a plain string as well as the keyboard event, and clears the filter when called with no argument; a string or no argument used to throw. The `onFilterEvent` output then has `originalEvent: undefined` (the `OrderListFilterEvent.originalEvent` type is optional now).

- **Changed**: the `onAfterContentInit()` and `onAfterViewChecked()` hooks were removed from the class: the `pTemplate` templates are resolved by `computed()`s, so they now follow templates added or removed after content init. The pass-through attributes are registered once through `Bind.setAttrsSource()`.
- **Changed (breaking)**: the root/host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

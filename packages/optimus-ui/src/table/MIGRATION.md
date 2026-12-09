## Breaking change: `Table`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

  **Before**
  ```html
  <p-table [value]="products" styleClass="mt-4"></p-table>
  <p-table [value]="products" [styleClass]="myClass"></p-table>
  ```

  **After**
  ```html
  <p-table [value]="products" class="mt-4"></p-table>
  <p-table [value]="products" [class]="myClass"></p-table>
  ```

  This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-table`. `tableStyleClass` and `paginatorStyleClass` are different inputs and are not touched. A component inside the table follows its own selector's rules: a `p-paginator` is in the migration's selector list, so its `styleClass` becomes `class` as well, and a component that isn't listed keeps its `styleClass`. A static `class` next to a static `styleClass` is merged into one `class` attribute. A tag that mixes a binding with the other attribute — `[styleClass]` next to `class` or `[class]`, or `styleClass` next to `[class]` — is reported for manual review instead of being rewritten, because two class expressions cannot be merged safely. Remove the old input by hand and keep both values; a static `class` and a `[class]` binding can sit on the same tag:

  **Before**
  ```html
  <p-table [value]="products" class="base" [styleClass]="extra"></p-table>
  <p-table [value]="products" [class]="extra" styleClass="base"></p-table>
  ```

  **After**
  ```html
  <p-table [value]="products" class="base" [class]="extra"></p-table>
  <p-table [value]="products" class="base" [class]="extra"></p-table>
  ```

  When both were bindings (`[class]="a" [styleClass]="b"`), combine them in one expression. For two strings join them with a space, `[class]="a + ' ' + b"`, which keeps a value such as `"mt-4 px-2"` as two classes; an array entry is a single class name, so `[class]="[a, b]"` is only right when each value is one class. Arrays and objects have to be normalized to one form before they are combined.

- **Changed**: every input of `Table` and of its companion directives and components (`TableBody`, `FrozenColumn`, `SortableColumn`, `SortIcon`, `SelectableRow`, `SelectableRowDblClick`, `ContextMenuRow`, `RowToggler`, `ResizableColumn`, `ReorderableColumn`, `EditableColumn`, `EditableRow`, `TableRadioButton`, `TableCheckbox`, `TableHeaderCheckbox`, `ReorderableRow`, `ColumnFilter` and `ColumnFilterFormElement`) is now a signal input, and every output is an `output()`. Input bindings in templates do not change. Code that reads a member through a component reference — in a class or in a template (`#dt`) — has to call it, and an input can no longer be assigned.

  **Before**
  ```ts
  const mode = this.table.selectionMode;
  this.table.loading = true;
  ```
  ```html
  <p-table #dt [value]="products"></p-table>
  <span>{{ dt.dataKey }}</span>
  ```

  **After**
  ```ts
  const mode = this.table.selectionMode();
  this.loading = true; // the field bound with [loading]="loading"
  ```
  ```html
  <p-table #dt [value]="products" [loading]="loading"></p-table>
  <span>{{ dt.dataKey() }}</span>
  ```

  Reads are a mechanical `x` → `x()` change once the receiver is known to be one of these classes, which makes them a candidate for a `ts-morph` codemod; assignments need a binding and have to be moved by hand.

- **Changed**: the inputs that the component also writes itself now expose two members: the input (the value that is bound) and a linked signal with the current value. The linked signal follows the input and keeps what the component wrote (a header click, a page change, a filter, `reset()`, a row click, restored state) until the input changes again, exactly as the old setter-backed and mutated properties did.

  | Input | Current value |
  |---|---|
  | `value()` | `_value()` (the bound array, sorted in place; the filtered rows are in `filteredValue()`) |
  | `columns()` | `_columns()` (in the restored order for a stateful table with reorderable columns) |
  | `first()` | `_first()` |
  | `rows()` | `_rows()` |
  | `totalRecords()` | `_totalRecords()` |
  | `sortField()` | `_sortField()` |
  | `sortOrder()` | `_sortOrder()` |
  | `multiSortMeta()` | `_multiSortMeta()` |
  | `selection()` | `_selection()` |
  | `selectAll()` | `_selectAll()` |
  | `filters()` | `_filters()` |
  | `expandedRowKeys()` | `_expandedRowKeys()` |
  | `contextMenuSelection()` | `_contextMenuSelection()` |
  | `operator()` of `ColumnFilter` | `_operator()` |

  **Before**
  ```ts
  const field = this.table.sortField; // 'price' after the user clicked the Price header
  const globalFilter = this.table.filters['global'];
  this.table.first = 0;
  ```
  ```html
  <input [value]="dt.filters['global']?.value" (input)="dt.filterGlobal($event.target.value, 'contains')" />
  ```

  **After**
  ```ts
  const field = this.table._sortField();
  const globalFilter = this.table._filters()['global'];
  this.table._first.set(0);
  ```
  ```html
  <input [value]="dt._filters()['global']?.value" (input)="dt.filterGlobal($event.target.value, 'contains')" />
  ```

  `_value`, `_columns`, `_first`, `_rows`, `_sortField`, `_sortOrder`, `_multiSortMeta`, `_selection` and `_selectAll` already existed as plain fields; they are signals now. `_totalRecords` changed its meaning: it used to hold the `totalRecords` that was bound at creation, which the table falls back to after filtering. That value is now `initialTotalRecords()`, and `_totalRecords()` is the current total like the other members of the table. Which member to read depends on whether the bound or the current value is wanted, so this is not suited to an automated codemod.

- **Removed**: `TableBody._value` and `FrozenColumn._frozen` (superseded — they only stored the value of an input that the component never writes; read `value()` and `frozen()` instead).

- **Changed**: the `pTemplate` fields are `computed()` signals and cannot be assigned: on `Table` `headerTemplate`, `headerGroupedTemplate`, `bodyTemplate`, `loadingBodyTemplate`, `captionTemplate`, `footerTemplate`, `footerGroupedTemplate`, `summaryTemplate`, `colGroupTemplate`, `expandedRowTemplate`, `groupHeaderTemplate`, `groupFooterTemplate`, `frozenExpandedRowTemplate`, `frozenBodyTemplate`, `emptyMessageTemplate`, `paginatorLeftTemplate`, `paginatorRightTemplate`, `paginatorDropdownItemTemplate`, `loadingIconTemplate`, `reorderIndicatorUpIconTemplate`, `reorderIndicatorDownIconTemplate`, `sortIconTemplate`, `checkboxIconTemplate`, `headerCheckboxIconTemplate`, `paginatorDropdownIconTemplate` and the four `paginator…PageLinkIconTemplate` fields; on `CellEditor` `inputTemplate` and `outputTemplate`; on `ColumnFilter` `_headerTemplate`, `_filterTemplate`, `_footerTemplate`, `_filterIconTemplate`, `_removeRuleIconTemplate`, `_addRuleIconTemplate` and `_clearFilterIconTemplate`. `onAfterContentInit()` was removed from `Table`, `CellEditor` and `ColumnFilter`. A `pTemplate` that appears after the first render (inside an `@if`) is now picked up; it used to be ignored.

  **Before**
  ```ts
  const body = this.table.bodyTemplate;
  ```

  **After**
  ```ts
  const body = this.table.bodyTemplate();
  ```

- **Changed**: the properties that hold the component's state are signals. On `Table`: `filteredValue`, `selectionKeys`, `anchorRowIndex`, `rangeRowIndex`, `editingCell`, `editingCellData`, `editingCellField`, `editingCellRowIndex`, `selfClick`, `documentEditListener`, `preventSelectionSetterPropagation`, `filterTimeout`, `initialized`, `rowTouched`, `restoringSort`, `restoringFilter`, `stateRestored`, `columnOrderStateRestored`, `columnWidthsState`, `tableWidthState`, `lastResizerHelperX`, `reorderIconWidth`, `reorderIconHeight`, `draggedColumn`, `draggedRowIndex`, `droppedRowIndex`, `rowDragging`, `dropPosition`, `resizeColumnElement`, `columnResizing`, `overlaySubscription`, `styleElement`, `responsiveStyleElement`, `virtualScrollViewportHeight` and `_initialColWidths`. On the companions: `sorted` and `sortOrder` of `SortableColumn`; `sortOrder` of `SortIcon`; `selected` of `SelectableRow`, `SelectableRowDblClick` and `ContextMenuRow`; `checked` and `resolvedAriaLabel` of `TableRadioButton`, `TableCheckbox` and `TableHeaderCheckbox`; the listener handles of `FrozenColumn`, `ResizableColumn`, `ReorderableColumn`, `ReorderableRow` and `EditableColumn`; and `overlay`, `overlayVisible`, `renderOverlay`, `overlayId`, `overlaySubscription`, `scrollHandler`, `documentClickListener`, `documentResizeListener`, `overlayEventListener`, `selfClick`, `matchModes`, `operatorOptions`, `showMenuButton` and `isShowOperator` of `ColumnFilter`. `TableBody.dataP` is a `computed()` signal.

  **Before**
  ```ts
  const rows = this.table.filteredValue;
  this.table.editingCell = null;
  ```

  **After**
  ```ts
  const rows = this.table.filteredValue();
  this.table.editingCell.set(null);
  ```

- **Removed**: the `subscription` fields and the `onDestroy()` methods that only unsubscribed them on `TableBody`, `SortableColumn`, `SortIcon`, `SelectableRow`, `SelectableRowDblClick`, `ContextMenuRow`, `TableRadioButton`, `TableCheckbox` and `TableHeaderCheckbox` (`selectionChangeSubscription`, `valueChangeSubscription`), and `resetSubscription` and `translationSubscription` of `ColumnFilter`; `onAfterViewChecked()` and `ngAfterViewChecked()` of `Table`, and `onAfterViewChecked()` of `TableHeaderCheckbox`, `ColumnFilter` and `ColumnFilterFormElement` (superseded — the subscriptions end with the component through `takeUntilDestroyed()`, and the pass-through attributes are registered once through `Bind.setAttrsSource()`); and `ColumnFilterFormElement.onInit()`, which only assigned `filterCallback` — that callback is now created with the instance. Nothing has to be called instead. `ReorderableRow` and `ReorderableRowHandle` keep `onAfterViewChecked()`, because they exist once per row.
- **Changed (breaking)**: the root/host pass-through attributes of `Table` and the `headerCheckbox`, `columnFilter` and `columnFilterFormElement` pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

- **Unchanged**: `TableService` keeps its RxJS subjects and its public API. They are event notifications with several subscribers and no current value, not state. `Table.onChanges()` and `EditableColumn.onChanges()` stay: the first change of `value`, `sortField` and the other inputs has to be handled before `ngOnInit` emits the first `onLazyLoad`, so that a stateful lazy table loads with the restored sort, page and filters, and an effect would only run after `ngOnInit`.

### Behaviour notes

- Binding only `[selectAll]` no longer overwrites the selection. The old `selectAll` setter wrote the bound boolean into the selection, so changing `[selectAll]` on its own deselected the rows shown as selected until `[selection]` changed again. `selectAll` now only drives the header checkbox (`_selectAll()`), as `onChanges()` already did.
- A left-frozen column (`pFrozenColumn` with the default `alignFrozen="left"`) now gets the `p-datatable-frozen-column-left` class. The style read a property that did not exist (`alignFrozenLeft`), so the class was never set. The theme has no rule for it; it is a marker for custom CSS.
- The paginator icon templates (`#paginatordropdownicon`, `#paginatorfirstpagelinkicon`, `#paginatorpreviouspagelinkicon`, `#paginatorlastpagelinkicon`, `#paginatornextpagelinkicon` and their `pTemplate` forms) are passed to `p-paginator` through its named template slots instead of `pTemplate`. A template that appears after the first render is now shown; the paginator used to read its `pTemplate`s once and ignore it.
- `FrozenColumn` recalculates its sticky position once more at creation, also when `[frozen]` is not bound (the old setter only ran for a bound value). The result is the same.
- A programmatic call that changes the state (`onPageChange()`, `sortSingle()`, `reset()`, `clear()`) now refreshes the view of an `OnPush` host on its own, because the state it writes is read as signals. `_filter()` still calls `markForCheck()`, so calling it after mutating the bound rows in place keeps refreshing the view.

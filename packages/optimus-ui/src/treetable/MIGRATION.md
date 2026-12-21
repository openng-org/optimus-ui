# TreeTable migration notes

## Row checkbox is no longer a Tab stop

The native checkbox input inside each row checkbox (`p-treeTableCheckbox`)
now correctly receives `tabindex="-1"`: the binding was `[tabIndex]`, which
does not reach the Checkbox component's `tabindex` input (input names are
case-sensitive), so every row checkbox stayed in the tab order.

Keyboard users now tab onto the row only — one tab stop per row. In
checkbox selection mode, Space/Enter on a focused row toggles that node's
checkbox, including rows that use only `[ttRow]` (previously that path
required `[ttSelectableRow]`).

## Breaking change: `DatePicker`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). `inputStyleClass`, `panelStyleClass`, `todayButtonStyleClass` and `clearButtonStyleClass` are unaffected.

    **Before**

    ```html
    <p-datepicker [(ngModel)]="date" styleClass="w-full md:w-56"></p-datepicker> <p-datepicker [(ngModel)]="date" [styleClass]="myClass"></p-datepicker>
    ```

    **After**

    ```html
    <p-datepicker [(ngModel)]="date" class="w-full md:w-56"></p-datepicker> <p-datepicker [(ngModel)]="date" [class]="myClass"></p-datepicker>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-datepicker`, `p-datePicker` and `p-date-picker`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten. The migrations rewrite external HTML templates and `template` string literals written directly in `@Component`; they do not follow a template held in a constant (`template: PICKER_TEMPLATE`), so make the edits shown above by hand there.

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (deprecated since v21.0.0). Nothing read them: the show and hide animation is driven by `motionOptions`.

    **Before**

    ```html
    <p-datepicker [(ngModel)]="date" showTransitionOptions="150ms" hideTransitionOptions="100ms"></p-datepicker>
    ```

    **After**

    ```html
    <p-datepicker [(ngModel)]="date"></p-datepicker>
    ```

    The bindings had no effect, so they are deleted outright by the `remove-dead-inputs` migration (`ng update`), which now covers `p-datepicker`, `p-datePicker` and `p-date-picker`. `showTransitionOptions`/`hideTransitionOptions` are still options of `OverlayOptions`, so programmatic usages are not reported. The migrations rewrite external HTML templates and `template` string literals written directly in `@Component`; they do not follow a template held in a constant (`template: PICKER_TEMPLATE`), so make the edits shown above by hand there.

- **Changed**: every input is now a signal input. Input bindings in templates are unchanged, but reading an input now requires a call, both from code and from a template that reads it through a reference to the component (`datePicker.inline()` instead of `datePicker.inline`), including inside `pt` callbacks that receive `instance`; the inputs can no longer be assigned.

    **Before**

    ```ts
    datePicker.minDate = new Date();
    const mode = datePicker.selectionMode;
    ```

    **After**

    ```ts
    fixture.componentRef.setInput('minDate', new Date()); // or bind [minDate] in the template
    const mode = datePicker.selectionMode();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: the backing fields of the former accessor inputs: `_dateFormat`, `_hourFormat`, `_minDate`, `_maxDate`, `_disabledDates`, `_disabledDays`, `_showTime`, `_responsiveOptions`, `_numberOfMonths`, `_firstDayOfWeek`, `_view` and `_defaultDate`. Read the input instead (`datePicker.minDate()`).

- **Changed**: what the accessor inputs did when they were set now runs in effects, after the change detection pass in which the binding changed instead of during the binding itself:
    - `dateFormat`, `hourFormat`: the input field is formatted again. Not on creation, as before.
    - `minDate`, `maxDate`, `disabledDates`, `disabledDays`: the months are built again. Not on creation, as before.
    - `showTime`: the time is initialised if it was not yet, and the input field is formatted again. On creation this runs only when `showTime` is bound to a value, as before, but now after `onInit()` instead of before it. Because a form control may already have written its value by then, the time is taken from the date the value stands for (by selection mode: the end of a range, or its start while the end is not picked; the last date of a multiple selection, also when it holds two dates; this is the date the time editor edits), falling back to `defaultDate`, then to now. Opening the popup shows the month of the same date and takes the time from it; it used to open on the second date when the value held exactly two, on the first otherwise, and on today for a range with only the start picked.
    - `responsiveOptions`, `numberOfMonths`: the responsive style element is created again. Not on creation, where `onInit()` creates it.
    - `firstDayOfWeek`: the week days are built again. On creation this runs only when `firstDayOfWeek` is bound to a value. `onInit()` now builds the week days for every `view`, not only for `view="date"`, so a month or year picker that later switches to the date view has its week day headings (the month grid itself is built by the `view` change, see below).
    - `defaultDate`: the calendar moves to the new date while the value holds no date (`null`, or an empty or unpicked selection). Not on creation, as before. While the picker has a value, a new `defaultDate` no longer moves the calendar away from it (the setter used to move it in any case); opening the popup (`updateUI()`) applies the same rule and now also treats an empty selection as blank, and it keeps the calendar on the value when a form control and `defaultDate` are replaced in the same change detection pass. The time editor uses the same date: while the value holds no date, editing the time starts from `defaultDate` and commits to that day (it used to start from now, so the first time edit could commit a day the popup did not show), and the `minDate`/`maxDate` time limits are checked against it. An invalid date (`new Date(NaN)`) in the value or in `defaultDate` is treated as no date.
    - `view`: `currentView` is a `linkedSignal()` that follows `view` and can still be changed by `setCurrentView()`. When the bound `view` changes to `date`, the month grid is built for the current month and year; `onInit()` builds it only for `view="date"`, so a month or year picker switched to the date view used to show no days.

    Code that set one of these inputs and read the result in the same synchronous block needs a change detection pass in between (`fixture.detectChanges()` or `await fixture.whenStable()` in a test).

- **Changed**: after a month, year or decade navigation the focus moves once, after the new view has rendered, and only while the popup is open or the picker is inline. An inline picker moves the focus only after a keyboard or button navigation: a `navForward()`/`navBackward()` call from code leaves the focus where it is, as before. The month and year views no longer also move it from a `setTimeout()`: that second call found the navigation already handled and moved the tab stop back to the first cell (ArrowLeft on January ended on January instead of December). An `onMonthChange` listener that closes the popup no longer gets the focus moved into the closing panel.

- **Changed**: the keyboard tab stop is on the selected day, month or year (else today, else the first enabled cell) in every view, for popup and inline pickers, and it is restored without moving the focus when the cells are re-created. Page Up and Page Down go to the last day of the target month when it is shorter, and to an enabled day of that month when the same day is disabled. The arrow keys skip disabled months and years, and do not move to a year or decade that has nothing to select.

- **Changed**: `navigateToMonth()` takes the keyboard event as its first parameter, `navigateToMonth(event, prev, groupIndex, focusKey?)`, instead of reading the global `event`.

- **Changed**: the state of the component is now held in `signal()`s: `value`, `months`, `weekDays`, `currentMonth`, `currentYear`, `currentHour`, `currentMinute`, `currentSecond`, `pm`, `currentView`, `overlayVisible`, `overlay`, `overlayMinWidth`, `inputFieldValue`, `focus`, `yearOptions`, `navigationState`, `mask`, `responsiveStyleElement`, `scrollHandler`, `timePickerTimer`, `initialized`, `isKeydown`, `isMonthNavigate`, `preventFocus`, `_focusKey` and the listener handles (`documentClickListener`, `documentResizeListener`, `maskClickListener`, `animationEndListener`). The `pTemplate` template fields (`_dateTemplate`, `_headerTemplate`, `_footerTemplate`, `_disabledDateTemplate`, `_decadeTemplate`, `_inputIconTemplate`, `_buttonBarTemplate` and the icon templates) are now `computed()`s. Reading any of these members requires a call. Only the state signals can be written, through `.set()`; the template members are read-only and follow the `pTemplate`/`#template` declarations and the template inputs, so a custom template is supplied that way instead of being assigned. The methods (`toggle()`, `showOverlay()`, `hideOverlay()`, `clear()`, `updateModel()`, `updateInputfield()`, `formatDate()`, `parseDate()`, …) are unchanged.

    **Before**

    ```ts
    if (datePicker.overlayVisible) {
        datePicker.hideOverlay();
    }
    const month = datePicker.currentMonth;
    datePicker.currentView = 'month';
    ```

    **After**

    ```ts
    if (datePicker.overlayVisible()) {
        datePicker.hideOverlay();
    }
    const month = datePicker.currentMonth();
    datePicker.currentView.set('month');
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: `contentViewChild` is now a signal query (`datePicker.contentViewChild()?.nativeElement`), and the `content` setter that received the panel element was removed. Its logic runs in an effect on the query.

- **Changed**: `attributeSelector`, `panelId` and `ticksTo1970` are set when the component is constructed instead of in `onInit()`. `ticksTo1970` used to be set only for `view="date"`, so the `!` date format now also works in the month and year views.

- **Removed**: members that nothing assigned or read: `dates`, `calendarElement`, `selectElement`, `todayElement`, `focusElement`, `preventDocumentListener`, `_yearRange`, `_locale` and its `locale` getter, a stray `p` field, `translationSubscription` (the subscription now ends with the component through `takeUntilDestroyed()`), and `$pcDatePicker`.

- **Removed**: the `onAfterContentInit()` and `onAfterViewChecked()` hooks. The first only filled the `pTemplate` fields; the second set the host pass-through attributes, which are now registered once through `Bind.setAttrsSource()`.
- **Changed (breaking)**: the root/host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

- **Fixed**: a custom `decade` template now receives the years of the shown decade as `$implicit`. Before, it received the `yearPickerValues` method, which threw when called from the template. `DatePickerDecadeTemplateContext.$implicit` is now typed `number[]` instead of `() => number[]`.

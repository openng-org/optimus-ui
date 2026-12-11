## Breaking change: `FileUpload`

- **Changed**: `files` is now a read-only signal input and no longer holds the selected files. Its getter used to return the internal list; the selected files now live in `_files`. Binding `[files]` still validates the given files and replaces the selection, but this now happens in an `effect()` during the next change detection instead of synchronously when the input is set: code that calls `setInput('files', …)` and reads `_files()` or `msgs()` right away sees the previous selection until change detection runs.

    **Before**

    ```ts
    const selected = fileUpload.files;
    fileUpload.files = [];
    ```

    **After**

    ```ts
    const selected = fileUpload._files();
    fileUpload.clear();
    ```

    `clear()` is not side-effect free like the old assignment was: it also emits `onClear`, clears the validation messages (`msgs`) and resets the native file input. There is no public way to empty the selection without these side effects; account for them if an `(onClear)` handler or the messages matter.

    Template bindings (`[files]="files"`) and the `files` passed to the header, content and file-label templates are unchanged. Programmatic reads depend on which value is wanted, so this is not suited to an automated codemod.

- **Changed**: the lists the component exposes are now replaced instead of mutated in place. Selecting or removing a file used to `push`/`splice` the same array; `_files`, `uploadedFiles` and `msgs` now receive a new array on every change. An array obtained earlier (from `onSelect`'s `currentFiles`, from a template context, or from `_files()`) is a snapshot and no longer reflects later selections or removals.

    **Before**

    ```ts
    const files = fileUpload.files; // later reflected removals
    ```

    **After**

    ```ts
    const files = fileUpload._files(); // read again after a change
    ```

    This depends on how the list is used, so it is not suited to an automated codemod.

- **Changed**: every other input (`name`, `url`, `method`, `multiple`, `accept`, `disabled`, `auto`, `withCredentials`, `maxFileSize`, the six `invalid…Message…` texts, `style`, `styleClass`, `previewWidth`, `chooseLabel`, `uploadLabel`, `cancelLabel`, `chooseIcon`, `uploadIcon`, `cancelIcon`, `showUploadButton`, `showCancelButton`, `mode`, `headers`, `customUpload`, `fileLimit`, `uploadStyleClass`, `cancelStyleClass`, `chooseStyleClass`, `chooseButtonProps`, `uploadButtonProps` and `cancelButtonProps`) is now a signal input; the nine `pTemplate` template fields (`_headerTemplate`, `_contentTemplate`, `_toolbarTemplate`, `_chooseIconTemplate`, `_uploadIconTemplate`, `_cancelIconTemplate`, `_emptyTemplate`, `_fileTemplate`, `_fileLabelTemplate`) are now `computed()`s; and `_files`, `uploadedFiles`, `msgs`, `progress`, `uploading`, `uploadedFileCount` and `dragOverListener` are now `signal()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. `upload()`, `clear()`, `remove()`, `choose()` and the other methods are unchanged.

    **Before**

    ```ts
    const percent = fileUpload.progress;
    const done = fileUpload.uploadedFiles;
    ```

    **After**

    ```ts
    const percent = fileUpload.progress();
    const done = fileUpload.uploadedFiles();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`, and the host pass-through attributes are no longer applied from `onAfterViewChecked()`. Both hooks were removed from the class.
- **Changed (breaking)**: the host pass-through attributes are now part of the server-rendered HTML and update only through signals; see [PassThrough reactivity](../bind/MIGRATION.md#passthrough-reactivity-breaking).

- **Removed**: the `removeStyleClass` input (dead — it was never applied to any element).

    **Before**

    ```html
    <p-fileupload removeStyleClass="my-remove" />
    ```

    **After**

    Remove the `removeStyleClass` binding; style the remove button through `pt` instead. Removing the bindings is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-fileupload`. Programmatic reads or writes of `removeStyleClass` are reported for manual review instead of being rewritten.

- **Removed**: the `focus` field and the `onFocus()`/`onBlur()` methods (dead — `focus` was only ever written, never read), and the IE11 workaround `isIE11()`, `clearIEInput()` and `duplicateIEEvent` (dead — IE11 is not supported by Angular). The `dragHighlight` field was removed as well (dead — it was set on drag over but never read or reset); the highlight is still reflected by the `p-fileupload-highlight` class and the `data-p-highlight` attribute of the content element.

    **Before**

    ```ts
    const highlighted = fileUpload.dragHighlight;
    ```

    **After**

    ```ts
    const highlighted = fileUpload.content()?.nativeElement.getAttribute('data-p-highlight') === 'true';
    ```

    These members had no effect on the component, so code that read or called them can drop those reads and calls; this is not suited to an automated codemod.

import { booleanAttribute, computed, DestroyRef, Directive, input, signal } from '@angular/core';
import { AbstractControl, ControlValueAccessor, NgControl, NgModel } from '@angular/forms';
import { isEmpty, isNotEmpty } from '@openng/optimus-ui-utils';
import { BaseModelHolder } from '@openng/optimus-ui/basemodelholder';

@Directive({ standalone: true })
export class BaseEditableHolder<PT = any> extends BaseModelHolder<PT> implements ControlValueAccessor {
    /**
     * There must be a value (if set).
     * @defaultValue false
     * @group Props
     */
    required = input(undefined, { transform: booleanAttribute });
    /**
     * When present, it specifies that the component should have invalid state style.
     * @defaultValue false
     * @group Props
     */
    invalid = input(undefined, { transform: booleanAttribute });
    /**
     * When present, it specifies that the component should have disabled state style.
     * @defaultValue false
     * @group Props
     */
    disabled = input(undefined, { transform: booleanAttribute });
    /**
     * When present, it specifies that the name of the input.
     * @defaultValue undefined
     * @group Props
     */
    name = input<string | undefined>();

    _disabled = signal<boolean>(false);

    $disabled = computed(() => this.disabled() || this._disabled());

    onModelChange: Function = () => {};

    onModelTouched: Function = () => {};

    private autoSelectedValue: { value: any; ngControl: NgControl; pendingFormWrites: number } | null = null;

    private formConnected = false;

    writeDisabledState(value: boolean) {
        this._disabled.set(value);
    }

    writeControlValue(value: any, setModelValue?: (value: any) => void) {
        // NOOP - this method should be overridden in the derived classes
    }

    protected keepAutoSelectedValue(autoSelect: () => void) {
        const value = this.modelValue();

        autoSelect();

        const ngControl = this.injector.get(NgControl, null, { self: true, optional: true });

        if (ngControl && this.modelValue() !== value && isNotEmpty(this.modelValue())) {
            this.autoSelectedValue = { value: this.modelValue(), ngControl, pendingFormWrites: this.formConnected ? 0 : ngControl instanceof NgModel ? 2 : 1 };
            this.injector.get(DestroyRef).onDestroy(() => (this.autoSelectedValue = null));
            Promise.resolve().then(() => Promise.resolve().then(() => this.pushAutoSelectedValue()));
        }
    }

    private pushAutoSelectedValue() {
        const autoSelected = this.autoSelectedValue;
        this.autoSelectedValue = null;

        if (!autoSelected || this.modelValue() !== autoSelected.value) {
            return;
        }

        const { value, ngControl } = autoSelected;
        const { control } = ngControl;

        if (control instanceof AbstractControl) {
            if (isNotEmpty(control.value)) {
                return;
            }

            control.setValue(value, { emitModelToViewChange: false });
            ngControl.viewToModelUpdate(control.value);
        } else {
            this.onModelChange(value);
        }

        this.cd.markForCheck();
    }

    /**** Angular ControlValueAccessors ****/
    writeValue(value: any) {
        if (this.autoSelectedValue && isEmpty(value) && this.autoSelectedValue.pendingFormWrites-- > 0) {
            return;
        }

        this.autoSelectedValue = null;
        this.writeControlValue(value, this.writeModelValue.bind(this));
    }

    registerOnChange(fn: Function) {
        this.onModelChange = fn;
        this.formConnected = true;
    }

    registerOnTouched(fn: Function) {
        this.onModelTouched = fn;
    }

    setDisabledState(val: boolean) {
        this.writeDisabledState(val);
        this.cd.markForCheck();
    }
}

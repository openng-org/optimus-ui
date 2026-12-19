import { booleanAttribute, computed, Directive, input, signal } from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';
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

    private autoSelectedValue: { value: any } | null = null;

    writeDisabledState(value: boolean) {
        this._disabled.set(value);
    }

    writeControlValue(value: any, setModelValue?: (value: any) => void) {
        // NOOP - this method should be overridden in the derived classes
    }

    protected keepAutoSelectedValue(autoSelect: () => void) {
        const value = this.modelValue();

        autoSelect();

        if (this.modelValue() !== value && isNotEmpty(this.modelValue())) {
            this.autoSelectedValue = { value: this.modelValue() };
            Promise.resolve().then(() => Promise.resolve().then(() => this.pushAutoSelectedValue()));
        }
    }

    private pushAutoSelectedValue() {
        const autoSelected = this.autoSelectedValue;
        this.autoSelectedValue = null;

        if (!autoSelected || this.modelValue() !== autoSelected.value) {
            return;
        }

        const control = this.injector.get(NgControl, null, { self: true, optional: true })?.control;
        const pristine = control?.pristine;

        this.onModelChange(autoSelected.value);
        pristine && control?.markAsPristine();
        this.cd.markForCheck();
    }

    /**** Angular ControlValueAccessors ****/
    writeValue(value: any) {
        if (this.autoSelectedValue && isEmpty(value)) {
            return;
        }

        this.autoSelectedValue = null;
        this.writeControlValue(value, this.writeModelValue.bind(this));
    }

    registerOnChange(fn: Function) {
        this.onModelChange = fn;
    }

    registerOnTouched(fn: Function) {
        this.onModelTouched = fn;
    }

    setDisabledState(val: boolean) {
        this.writeDisabledState(val);
        this.cd.markForCheck();
    }
}

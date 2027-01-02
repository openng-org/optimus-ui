import { booleanAttribute, computed, Directive, inject, input, numberAttribute } from '@angular/core';
import { BaseEditableHolder } from '@openng/optimus-ui/baseeditableholder';
import { Fluid } from '@openng/optimus-ui/fluid';

/**
 * Angular Signal Forms (`[formField]`) writes the field's `pattern` state, a `readonly RegExp[]`, into this input.
 * The form validates those expressions itself and they have no native attribute equivalent, so only a string pattern is kept.
 */
function toPatternAttribute(pattern: unknown): string | null | undefined {
    return typeof pattern === 'string' || pattern == null ? (pattern as string | null | undefined) : undefined;
}

/**
 * Angular Signal Forms (`[formField]`) writes the field's `min` and `max` state into these inputs, typed as the field value,
 * e.g. a `Date` for a date field. Only numeric bounds have a meaning here: numeric strings become numbers so a string never
 * reaches the model through a clamped value, every other bound is dropped.
 */
function toNumericBound(bound: unknown): number | null | undefined {
    if (bound == null) {
        return bound as null | undefined;
    }

    const numericBound = numberAttribute(bound);

    return Number.isNaN(numericBound) ? undefined : numericBound;
}

@Directive({ standalone: true })
export class BaseInput<PT = any> extends BaseEditableHolder<PT> {
    pcFluid: Fluid | null = inject(Fluid, { optional: true, host: true, skipSelf: true });

    /**
     * Spans 100% width of the container when enabled.
     * @defaultValue false
     * @group Props
     */
    fluid = input(undefined, { transform: booleanAttribute });
    /**
     * Specifies the input variant of the component.
     * @defaultValue 'outlined'
     * @group Props
     */
    variant = input<'filled' | 'outlined' | undefined>();
    /**
     * Specifies the size of the component.
     * @defaultValue undefined
     * @group Props
     */
    size = input<'large' | 'small' | undefined>();
    /**
     * Specifies the visible width of the input element in characters.
     * @defaultValue undefined
     * @group Props
     */
    inputSize = input<number | null | undefined>();
    /**
     * Specifies the value must match the pattern.
     * @defaultValue undefined
     * @group Props
     */
    pattern = input<string | null | undefined, unknown>(undefined, { transform: toPatternAttribute });
    /**
     * The value must be greater than or equal to the value.
     * @defaultValue undefined
     * @group Props
     */
    min = input<number | null | undefined, unknown>(undefined, { transform: toNumericBound });
    /**
     * The value must be less than or equal to the value.
     * @defaultValue undefined
     * @group Props
     */
    max = input<number | null | undefined, unknown>(undefined, { transform: toNumericBound });
    /**
     * Unless the step is set to the any literal, the value must be min + an integral multiple of the step.
     * @defaultValue undefined
     * @group Props
     */
    step = input<number | null | undefined>();
    /**
     * The number of characters (code points) must not be less than the value of the attribute, if non-empty.
     * @defaultValue undefined
     * @group Props
     */
    minlength = input<number | null | undefined>();
    /**
     * The number of characters (code points) must not exceed the value of the attribute.
     * @defaultValue undefined
     * @group Props
     */
    maxlength = input<number | null | undefined>();

    $variant = computed(() => this.variant() || this.config.inputStyle() || this.config.inputVariant());

    get hasFluid() {
        return this.fluid() ?? !!this.pcFluid;
    }
}

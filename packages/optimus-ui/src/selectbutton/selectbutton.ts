import { CommonModule, isPlatformBrowser } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, forwardRef, inject, input, linkedSignal, NgModule, numberAttribute, signal, TemplateRef, ViewEncapsulation, contentChild, contentChildren, effect, output } from '@angular/core';
import { FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { equals, resolveFieldData } from '@openng/optimus-ui-utils';
import { PrimeTemplate, SharedModule } from '@openng/optimus-ui/api';
import { PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { BaseEditableHolder } from '@openng/optimus-ui/baseeditableholder';
import { Bind, BindModule } from '@openng/optimus-ui/bind';
import { ToggleButton } from '@openng/optimus-ui/togglebutton';
import { SelectButtonChangeEvent, SelectButtonItemTemplateContext, SelectButtonOptionClickEvent, SelectButtonPassThrough } from '@openng/optimus-ui/types/selectbutton';
import { SelectButtonStyle } from './style/selectbuttonstyle';

const UNSELECTABLE_DEFAULT = false;

const ALLOW_EMPTY_DEFAULT = true;

export const SELECTBUTTON_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SelectButton),
    multi: true
};
/**
 * SelectButton is used to choose single or multiple items from a list using buttons.
 * @group Components
 */
@Component({
    selector: 'p-selectButton, p-selectbutton, p-select-button',
    imports: [ToggleButton, FormsModule, CommonModule, SharedModule, BindModule],
    template: `
        @for (option of options(); track getOptionLabel(option); let i = $index) {
            <p-togglebutton
                [tabindex]="tabindex()"
                [class]="styleClass()"
                [ngModel]="isSelected(option)"
                [ngModelOptions]="{ standalone: true }"
                [onLabel]="this.getOptionLabel(option)"
                [offLabel]="this.getOptionLabel(option)"
                [disabled]="$disabled() || isOptionDisabled(option)"
                (onChange)="onOptionSelect($event, option, i)"
                [allowEmpty]="getAllowEmpty()"
                [size]="size()"
                [fluid]="fluid()"
                [pt]="ptm('pcToggleButton')"
                [unstyled]="unstyled()"
            >
                @if (itemTemplate() || _itemTemplate()) {
                    <ng-template #content>
                        <ng-container *ngTemplateOutlet="itemTemplate() || _itemTemplate(); context: { $implicit: option, index: i }"></ng-container>
                    </ng-template>
                }
            </p-togglebutton>
        }
    `,
    providers: [SELECTBUTTON_VALUE_ACCESSOR, SelectButtonStyle, { provide: PARENT_INSTANCE, useExisting: SelectButton }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.role]': '"group"',
        '[attr.aria-labelledby]': 'ariaLabelledBy()',
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class SelectButton extends BaseEditableHolder<SelectButtonPassThrough> {
    componentName = 'SelectButton';
    /**
     * An array of selectitems to display as the available options.
     * @group Props
     */
    readonly options = input<any[] | undefined>(undefined);
    /**
     * Name of the label field of an option.
     * @group Props
     */
    readonly optionLabel = input<string | undefined>(undefined);
    /**
     * Name of the value field of an option.
     * @group Props
     */
    readonly optionValue = input<string | undefined>(undefined);
    /**
     * Name of the disabled field of an option.
     * @group Props
     */
    readonly optionDisabled = input<string | undefined>(undefined);
    /**
     * Whether selection can not be cleared.
     * @group Props
     */
    readonly unselectable = input<boolean, unknown>(UNSELECTABLE_DEFAULT, { transform: booleanAttribute });

    /**
     * Index of the element in tabbing order.
     * @group Props
     */
    readonly tabindex = input<number, unknown>(0, { transform: (value: unknown) => numberAttribute(value, 0) });
    /**
     * When specified, allows selecting multiple values.
     * @group Props
     */
    readonly multiple = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Whether selection can be cleared.
     * @group Props
     */
    readonly allowEmpty = input<boolean, unknown>(ALLOW_EMPTY_DEFAULT, { transform: booleanAttribute });

    private readonly _allowEmpty = linkedSignal<{ unselectable: boolean; allowEmpty: boolean }, boolean>({
        source: () => ({ unselectable: this.unselectable(), allowEmpty: this.allowEmpty() }),
        computation: (source, previous) => {
            const last = previous ?? { source: { unselectable: UNSELECTABLE_DEFAULT, allowEmpty: ALLOW_EMPTY_DEFAULT }, value: ALLOW_EMPTY_DEFAULT };

            if (source.allowEmpty !== last.source.allowEmpty) {
                return source.allowEmpty;
            }

            if (source.unselectable !== last.source.unselectable) {
                return !source.unselectable;
            }

            return last.value;
        }
    });

    readonly $allowEmpty = this._allowEmpty.asReadonly();
    /**
     * Style class of the component.
     * @group Props
     */
    readonly styleClass = input<string | undefined>(undefined);
    /**
     * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>(undefined);
    /**
     * A property to uniquely identify a value in options.
     * @group Props
     */
    readonly dataKey = input<string | undefined>(undefined);
    /**
     * When present, it specifies that the component should automatically get focus on load.
     * @group Props
     */
    readonly autofocus = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Specifies the size of the component.
     * @defaultValue undefined
     * @group Props
     */
    size = input<'large' | 'small' | undefined>();
    /**
     * Spans 100% width of the container when enabled.
     * @defaultValue undefined
     * @group Props
     */
    fluid = input(undefined, { transform: booleanAttribute });
    /**
     * Callback to invoke on input click.
     * @param {SelectButtonOptionClickEvent} event - Custom click event.
     * @group Emits
     */
    readonly onOptionClick = output<SelectButtonOptionClickEvent>();
    /**
     * Callback to invoke on selection change.
     * @param {SelectButtonChangeEvent} event - Custom change event.
     * @group Emits
     */
    readonly onChange = output<SelectButtonChangeEvent>();
    /**
     * Custom item template.
     * @param {SelectButtonItemTemplateContext} context - item context.
     * @see {@link SelectButtonItemTemplateContext}
     * @group Templates
     */
    readonly itemTemplate = contentChild<TemplateRef<SelectButtonItemTemplateContext>>('item', { descendants: false });

    _itemTemplate = computed<TemplateRef<SelectButtonItemTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'item')
                .at(-1)?.template
    );

    equalityKey = computed(() => (this.optionValue() ? null : this.dataKey()));

    // every write notifies: a control may write the same array again after changing it in place
    value = signal<any>(undefined, { equal: () => false });

    focusedIndex = signal<number>(0);

    _componentStyle = inject(SelectButtonStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        this.bindDirectiveInstance.setAttrsSource(() => this.ptms(['host', 'root']));

        // read on every change, so a change is not lost while no option reads it
        effect(() => this.$allowEmpty());
    }

    onAfterViewInit() {
        if (isPlatformBrowser(this.platformId) && this.autofocus()) {
            setTimeout(() => {
                if (this.autofocus() && !this.$disabled()) {
                    this.el.nativeElement.querySelector(':scope > p-togglebutton:not([data-p-disabled="true"])')?.focus();
                }
            });
        }
    }

    getAllowEmpty = computed(() => {
        if (this.multiple()) {
            // a bound unselectable locks every selected option, unless allowEmpty was set to true after it
            if (this.unselectable() && !this.$allowEmpty()) {
                return false;
            }
            return this.$allowEmpty() || this.value()?.length !== 1;
        }
        return this.$allowEmpty();
    });

    getOptionLabel(option: any) {
        return this.optionLabel() ? resolveFieldData(option, this.optionLabel()) : option.label != undefined ? option.label : option;
    }

    getOptionValue(option: any) {
        return this.optionValue() ? resolveFieldData(option, this.optionValue()) : this.optionLabel() || option.value === undefined ? option : option.value;
    }

    isOptionDisabled(option: any) {
        return this.optionDisabled() ? resolveFieldData(option, this.optionDisabled()) : option.disabled !== undefined ? option.disabled : false;
    }

    onOptionSelect(event, option, index) {
        if (this.$disabled() || this.isOptionDisabled(option)) {
            return;
        }

        let selected = this.isSelected(option);

        if (selected && !this.getAllowEmpty()) {
            return;
        }

        let optionValue = this.getOptionValue(option);
        let newValue;

        if (this.multiple()) {
            if (selected) newValue = this.value().filter((val) => !equals(val, optionValue, this.equalityKey() || undefined));
            else newValue = this.value() ? [...this.value(), optionValue] : [optionValue];
        } else {
            newValue = selected ? null : optionValue;
        }

        this.focusedIndex.set(index);
        this.value.set(newValue);
        this.writeModelValue(this.value());
        this.onModelChange(this.value());

        this.onChange.emit({
            originalEvent: event,
            value: this.value()
        });

        this.onOptionClick.emit({
            originalEvent: event,
            option: option,
            index: index
        });
    }

    changeTabIndexes(event, direction) {
        let firstTabableChild, index;

        for (let i = 0; i <= this.el.nativeElement.children.length - 1; i++) {
            if (this.el.nativeElement.children[i].getAttribute('tabindex') === String(this.tabindex())) firstTabableChild = { elem: this.el.nativeElement.children[i], index: i };
        }

        if (!firstTabableChild) {
            return;
        }

        if (direction === 'prev') {
            if (firstTabableChild.index === 0) index = this.el.nativeElement.children.length - 1;
            else index = firstTabableChild.index - 1;
        } else {
            if (firstTabableChild.index === this.el.nativeElement.children.length - 1) index = 0;
            else index = firstTabableChild.index + 1;
        }

        this.focusedIndex.set(index);
        this.el.nativeElement.children[index].focus();
    }

    onFocus(event: Event, index: number) {
        this.focusedIndex.set(index);
    }

    onBlur() {
        this.onModelTouched();
    }

    removeOption(option: any): void {
        const optionValue = this.getOptionValue(option);

        if (this.multiple()) {
            const current = Array.isArray(this.value()) ? this.value() : [];
            const newValue = current.filter((val: any) => !equals(val, optionValue, this.equalityKey() || undefined));

            if (newValue.length === current.length) {
                return;
            }

            this.value.set(newValue);
        } else {
            if (this.value() == null || !equals(this.value(), optionValue, this.equalityKey() || undefined)) {
                return;
            }

            this.value.set(null);
        }

        this.writeModelValue(this.value());
        this.onModelChange(this.value());
    }

    isSelected(option: any) {
        let selected = false;
        const optionValue = this.getOptionValue(option);

        if (this.multiple()) {
            if (this.value() && Array.isArray(this.value())) {
                for (let val of this.value()) {
                    if (equals(val, optionValue, this.equalityKey() || undefined)) {
                        selected = true;
                        break;
                    }
                }
            }
        } else {
            selected = equals(this.getOptionValue(option), this.value(), this.equalityKey() || undefined);
        }

        return selected;
    }

    readonly templates = contentChildren(PrimeTemplate);

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        this.value.set(value);
        setModelValue(this.value());
    }

    dataP = computed(() =>
        this.cn({
            invalid: this.invalid()
        })
    );
}

@NgModule({
    imports: [SelectButton, SharedModule],
    exports: [SelectButton, SharedModule]
})
export class SelectButtonModule {}

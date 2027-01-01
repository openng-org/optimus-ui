import { CommonModule } from '@angular/common';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    ContentChild,
    ContentChildren,
    ElementRef,
    EventEmitter,
    forwardRef,
    inject,
    InjectionToken,
    Injector,
    Input,
    NgModule,
    numberAttribute,
    Output,
    QueryList,
    signal,
    SimpleChanges,
    TemplateRef,
    ViewChild,
    ViewEncapsulation
} from '@angular/core';
import { NG_VALUE_ACCESSOR, NgControl } from '@angular/forms';
import { getSelection } from '@openng/optimus-ui-utils';
import { PrimeTemplate, SharedModule } from '@openng/optimus-ui/api';
import { AutoFocus } from '@openng/optimus-ui/autofocus';
import { PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { BaseInput } from '@openng/optimus-ui/baseinput';
import { Bind, BindModule } from '@openng/optimus-ui/bind';
import { AngleDownIcon, AngleUpIcon, TimesIcon } from '@openng/optimus-ui/icons';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Nullable } from '@openng/optimus-ui/ts-helpers';
import type { InputNumberInputEvent, InputNumberPassThrough } from '@openng/optimus-ui/types/inputnumber';
import { InputNumberStyle } from './style/inputnumberstyle';

const INPUTNUMBER_INSTANCE = new InjectionToken<InputNumber>('INPUTNUMBER_INSTANCE');

export const INPUTNUMBER_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => InputNumber),
    multi: true
};
/**
 * InputNumber is an input component to provide numerical input.
 * @group Components
 */
@Component({
    selector: 'p-inputNumber, p-inputnumber, p-input-number',
    standalone: true,
    imports: [CommonModule, InputText, AutoFocus, TimesIcon, AngleUpIcon, AngleDownIcon, SharedModule, BindModule],
    template: `
        <input
            pInputText
            #input
            [attr.id]="inputId"
            role="spinbutton"
            [class]="cn(cx('pcInputText'), inputStyleClass)"
            [value]="formattedValue()"
            [ngStyle]="inputStyle"
            [variant]="$variant()"
            [invalid]="invalid()"
            [attr.aria-valuemin]="min()"
            [attr.aria-valuemax]="max()"
            [attr.aria-valuenow]="value"
            [attr.placeholder]="placeholder"
            [attr.aria-label]="ariaLabel"
            [attr.aria-labelledby]="ariaLabelledBy"
            [attr.aria-describedby]="ariaDescribedBy"
            [attr.title]="title"
            [pSize]="size()"
            [attr.size]="inputSize()"
            [attr.name]="name()"
            [attr.autocomplete]="autocomplete"
            [attr.maxlength]="maxlength()"
            [attr.minlength]="minlength()"
            [attr.tabindex]="tabindex"
            [attr.aria-required]="ariaRequired"
            [attr.min]="min()"
            [attr.max]="max()"
            [attr.step]="step() ?? 1"
            [attr.required]="required() ? '' : undefined"
            [attr.readonly]="readonly ? '' : undefined"
            [attr.disabled]="$disabled() ? '' : undefined"
            inputmode="decimal"
            (input)="onUserInput($event)"
            (keydown)="onInputKeyDown($event)"
            (keypress)="onInputKeyPress($event)"
            (paste)="onPaste($event)"
            (click)="onInputClick()"
            (focus)="onInputFocus($event)"
            (blur)="onInputBlur($event)"
            [pt]="ptm('pcInputText')"
            [unstyled]="unstyled()"
            [pAutoFocus]="autofocus"
            [fluid]="hasFluid"
            [attr.data-p]="dataP"
        />
        @if (buttonLayout !== 'vertical' && showClear && value) {
            @if (!clearIconTemplate && !_clearIconTemplate) {
                <svg data-p-icon="times" [pBind]="ptm('clearIcon')" [class]="cx('clearIcon')" (click)="clear()" />
            }
            @if (clearIconTemplate || _clearIconTemplate) {
                <span [pBind]="ptm('clearIcon')" (click)="clear()" [class]="cx('clearIcon')">
                    <ng-template *ngTemplateOutlet="clearIconTemplate || _clearIconTemplate"></ng-template>
                </span>
            }
        }
        @if (showButtons && buttonLayout === 'stacked') {
            <span [pBind]="ptm('buttonGroup')" [class]="cx('buttonGroup')" [attr.data-p]="dataP">
                <button
                    type="button"
                    [pBind]="ptm('incrementButton')"
                    [class]="cn(cx('incrementButton'), incrementButtonClass)"
                    [attr.disabled]="$disabled() ? '' : undefined"
                    tabindex="-1"
                    (mousedown)="onUpButtonMouseDown($event)"
                    (mouseup)="onUpButtonMouseUp()"
                    (mouseleave)="onUpButtonMouseLeave()"
                    (keydown)="onUpButtonKeyDown($event)"
                    (keyup)="onUpButtonKeyUp()"
                    [attr.aria-hidden]="true"
                    [attr.data-p]="dataP"
                >
                    @if (incrementButtonIcon) {
                        <span [pBind]="ptm('incrementButtonIcon')" [ngClass]="incrementButtonIcon"></span>
                    }
                    @if (!incrementButtonIcon) {
                        @if (!incrementButtonIconTemplate && !_incrementButtonIconTemplate) {
                            <svg data-p-icon="angle-up" [pBind]="ptm('incrementButtonIcon')" />
                        }
                        <ng-template *ngTemplateOutlet="incrementButtonIconTemplate || _incrementButtonIconTemplate"></ng-template>
                    }
                </button>
                <button
                    type="button"
                    [pBind]="ptm('decrementButton')"
                    [class]="cn(cx('decrementButton'), decrementButtonClass)"
                    [attr.disabled]="$disabled() ? '' : undefined"
                    tabindex="-1"
                    [attr.aria-hidden]="true"
                    (mousedown)="onDownButtonMouseDown($event)"
                    (mouseup)="onDownButtonMouseUp()"
                    (mouseleave)="onDownButtonMouseLeave()"
                    (keydown)="onDownButtonKeyDown($event)"
                    (keyup)="onDownButtonKeyUp()"
                    [attr.data-p]="dataP"
                >
                    @if (decrementButtonIcon) {
                        <span [pBind]="ptm('decrementButtonIcon')" [ngClass]="decrementButtonIcon"></span>
                    }
                    @if (!decrementButtonIcon) {
                        @if (!decrementButtonIconTemplate && !_decrementButtonIconTemplate) {
                            <svg data-p-icon="angle-down" [pBind]="ptm('decrementButtonIcon')" />
                        }
                        <ng-template *ngTemplateOutlet="decrementButtonIconTemplate || _decrementButtonIconTemplate"></ng-template>
                    }
                </button>
            </span>
        }
        @if (showButtons && buttonLayout !== 'stacked') {
            <button
                type="button"
                [pBind]="ptm('incrementButton')"
                [class]="cn(cx('incrementButton'), incrementButtonClass)"
                [attr.disabled]="$disabled() ? '' : undefined"
                tabindex="-1"
                [attr.aria-hidden]="true"
                (mousedown)="onUpButtonMouseDown($event)"
                (mouseup)="onUpButtonMouseUp()"
                (mouseleave)="onUpButtonMouseLeave()"
                (keydown)="onUpButtonKeyDown($event)"
                (keyup)="onUpButtonKeyUp()"
                [attr.data-p]="dataP"
            >
                @if (incrementButtonIcon) {
                    <span [pBind]="ptm('incrementButtonIcon')" [ngClass]="incrementButtonIcon"></span>
                }
                @if (!incrementButtonIcon) {
                    @if (!incrementButtonIconTemplate && !_incrementButtonIconTemplate) {
                        <svg data-p-icon="angle-up" [pBind]="ptm('incrementButtonIcon')" />
                    }
                    <ng-template *ngTemplateOutlet="incrementButtonIconTemplate || _incrementButtonIconTemplate"></ng-template>
                }
            </button>
        }
        @if (showButtons && buttonLayout !== 'stacked') {
            <button
                type="button"
                [pBind]="ptm('decrementButton')"
                [class]="cn(cx('decrementButton'), decrementButtonClass)"
                [attr.disabled]="$disabled() ? '' : undefined"
                tabindex="-1"
                [attr.aria-hidden]="true"
                (mousedown)="onDownButtonMouseDown($event)"
                (mouseup)="onDownButtonMouseUp()"
                (mouseleave)="onDownButtonMouseLeave()"
                (keydown)="onDownButtonKeyDown($event)"
                (keyup)="onDownButtonKeyUp()"
                [attr.data-p]="dataP"
            >
                @if (decrementButtonIcon) {
                    <span [pBind]="ptm('decrementButtonIcon')" [ngClass]="decrementButtonIcon"></span>
                }
                @if (!decrementButtonIcon) {
                    @if (!decrementButtonIconTemplate && !_decrementButtonIconTemplate) {
                        <svg data-p-icon="angle-down" [pBind]="ptm('decrementButtonIcon')" />
                    }
                    <ng-template *ngTemplateOutlet="decrementButtonIconTemplate || _decrementButtonIconTemplate"></ng-template>
                }
            </button>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [INPUTNUMBER_VALUE_ACCESSOR, InputNumberStyle, { provide: INPUTNUMBER_INSTANCE, useExisting: InputNumber }, { provide: PARENT_INSTANCE, useExisting: InputNumber }],
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '[attr.data-p]': 'dataP'
    },
    hostDirectives: [Bind]
})
export class InputNumber extends BaseInput<InputNumberPassThrough> {
    componentName = 'InputNumber';

    $pcInputNumber: InputNumber | undefined = inject(INPUTNUMBER_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    _componentStyle = inject(InputNumberStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Displays spinner buttons.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showButtons: boolean = false;
    /**
     * Whether to format the value.
     * When disabled, values use a plain decimal point. Paste treats text such as `1.234` as a decimal, even in locales where the dot groups thousands.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) format: boolean = true;
    /**
     * Layout of the buttons, valid values are "stacked" (default), "horizontal" and "vertical".
     * @group Props
     */
    @Input() buttonLayout: string = 'stacked';
    /**
     * Identifier of the focus input to match a label defined for the component.
     * @group Props
     */
    @Input() inputId: string | undefined;
    /**
     * Style class of the component.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Advisory information to display on input.
     * @group Props
     */
    @Input() placeholder: string | undefined;
    /**
     * Specifies tab order of the element.
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number | undefined;
    /**
     * Title text of the input text.
     * @group Props
     */
    @Input() title: string | undefined;
    /**
     * Specifies one or more IDs in the DOM that labels the input field.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Specifies one or more IDs in the DOM that describes the input field.
     * @group Props
     */
    @Input() ariaDescribedBy: string | undefined;
    /**
     * Used to define a string that labels the input element.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Used to indicate that user input is required on an element before a form can be submitted.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) ariaRequired: boolean | undefined;
    /**
     * Used to define a string that autocomplete attribute the current element.
     * @group Props
     */
    @Input() autocomplete: string | undefined;
    /**
     * Style class of the increment button.
     * @group Props
     */
    @Input() incrementButtonClass: string | undefined;
    /**
     * Style class of the decrement button.
     * @group Props
     */
    @Input() decrementButtonClass: string | undefined;
    /**
     * Style class of the increment button.
     * @group Props
     */
    @Input() incrementButtonIcon: string | undefined;
    /**
     * Style class of the decrement button.
     * @group Props
     */
    @Input() decrementButtonIcon: string | undefined;
    /**
     * When present, it specifies that an input field is read-only.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) readonly: boolean | undefined;
    /**
     * Determines whether the input field is empty.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) allowEmpty: boolean = true;
    /**
     * Locale to be used in formatting.
     * @group Props
     */
    @Input() locale: string | undefined;
    /**
     * The locale matching algorithm to use. Possible values are "lookup" and "best fit"; the default is "best fit". See Locale Negotiation for details.
     * @group Props
     */
    @Input() localeMatcher: any;
    /**
     * Defines the behavior of the component, valid values are "decimal" and "currency".
     * @group Props
     */
    @Input() mode: string | any = 'decimal';
    /**
     * Allow either the comma or period key on the keyboard to act as a decimal
     * @group Props
     */
    @Input({ transform: booleanAttribute }) anyDecimal: boolean = true;
    /**
     * The currency to use in currency formatting. Possible values are the ISO 4217 currency codes, such as "USD" for the US dollar, "EUR" for the euro, or "CNY" for the Chinese RMB. There is no default value; if the style is "currency", the currency property must be provided.
     * @group Props
     */
    @Input() currency: string | undefined;
    /**
     * How to display the currency in currency formatting. Possible values are "symbol" to use a localized currency symbol such as €, ü"code" to use the ISO currency code, "name" to use a localized currency name such as "dollar"; the default is "symbol".
     * @group Props
     */
    @Input() currencyDisplay: string | undefined | any;
    /**
     * Whether to use grouping separators, such as thousands separators or thousand/lakh/crore separators.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) useGrouping: boolean = true;
    /**
     * The minimum number of fraction digits to use. Possible values are from 0 to 20; the default for plain number and percent formatting is 0; the default for currency formatting is the number of minor unit digits provided by the ISO 4217 currency code list (2 if the list doesn't provide that information).
     * @group Props
     */
    @Input({ transform: (value: unknown) => numberAttribute(value, undefined) }) minFractionDigits: number | undefined;
    /**
     * The maximum number of fraction digits to use. Possible values are from 0 to 20; the default for plain number formatting is the larger of minimumFractionDigits and 3; the default for currency formatting is the larger of minimumFractionDigits and the number of minor unit digits provided by the ISO 4217 currency code list (2 if the list doesn't provide that information).
     * With formatting enabled, typing a decimal separator requires a maximum greater than zero.
     * With formatting disabled, fraction digits are unrestricted unless a maximum is set.
     * @group Props
     */
    @Input({ transform: (value: unknown) => numberAttribute(value, undefined) }) maxFractionDigits: number | undefined;
    /**
     * Text to display before the value.
     * @group Props
     */
    @Input() prefix: string | undefined;
    /**
     * Text to display after the value.
     * @group Props
     */
    @Input() suffix: string | undefined;
    /**
     * Inline style of the input field.
     * @group Props
     */
    @Input() inputStyle: any;
    /**
     * Style class of the input field.
     * @group Props
     */
    @Input() inputStyleClass: string | undefined;
    /**
     * When enabled, a clear icon is displayed to clear the value.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showClear: boolean = false;
    /**
     * When present, it specifies that the component should automatically get focus on load.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autofocus: boolean | undefined;
    /**
     * Callback to invoke on input.
     * @param {InputNumberInputEvent} event - Custom input event.
     * @group Emits
     */
    @Output() onInput: EventEmitter<InputNumberInputEvent> = new EventEmitter<InputNumberInputEvent>();
    /**
     * Callback to invoke when the component receives focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onFocus: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Callback to invoke when the component loses focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onBlur: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Callback to invoke on input key press.
     * @param {KeyboardEvent} event - Keyboard event.
     * @group Emits
     */
    @Output() onKeyDown: EventEmitter<KeyboardEvent> = new EventEmitter<KeyboardEvent>();
    /**
     * Callback to invoke when clear token is clicked.
     * @group Emits
     */
    @Output() onClear: EventEmitter<void> = new EventEmitter<void>();

    /**
     * Custom clear icon template.
     * @group Templates
     */
    @ContentChild('clearicon', { descendants: false }) clearIconTemplate: Nullable<TemplateRef<void>>;
    /**
     * Custom increment button icon template.
     * @group Templates
     */
    @ContentChild('incrementbuttonicon', { descendants: false }) incrementButtonIconTemplate: Nullable<TemplateRef<void>>;

    /**
     * Custom decrement button icon template.
     * @group Templates
     */
    @ContentChild('decrementbuttonicon', { descendants: false }) decrementButtonIconTemplate: Nullable<TemplateRef<void>>;

    @ContentChildren(PrimeTemplate) templates!: QueryList<PrimeTemplate>;

    @ViewChild('input') input!: ElementRef<HTMLInputElement>;

    _clearIconTemplate: TemplateRef<void> | undefined;

    _incrementButtonIconTemplate: TemplateRef<void> | undefined;

    _decrementButtonIconTemplate: TemplateRef<void> | undefined;

    value: Nullable<number>;

    private _focused = signal<Nullable<boolean>>(undefined);

    private readonly fractionEdit = signal<{ text: string; value: number } | undefined>(undefined);

    get focused(): Nullable<boolean> {
        return this._focused();
    }

    set focused(value: Nullable<boolean>) {
        this._focused.set(value);
    }

    initialized: Nullable<boolean>;

    groupChar: string = '';

    prefixChar: string = '';

    suffixChar: string = '';

    isSpecialChar: Nullable<boolean>;

    timer: any;

    lastValue: Nullable<string>;

    _numeral: any;

    private numerals: string[] = [];

    private minusChar = '-';

    numberFormat: any;

    _decimal: any;

    _anyDecimal: RegExp;

    _decimalChar: string = '';

    _group: any;

    _minusSign: any;

    _currency: Nullable<RegExp | string>;

    _prefix: Nullable<RegExp>;

    _suffix: Nullable<RegExp>;

    _index: number | any;

    private readonly plainDecimal = /\./g;

    private get inputDecimal(): RegExp {
        return this.format ? this._decimal : this.plainDecimal;
    }

    private ngControl: NgControl | null = null;

    constructor(public readonly injector: Injector) {
        super();
    }

    onChanges(simpleChange: SimpleChanges) {
        const props = ['locale', 'localeMatcher', 'mode', 'currency', 'currencyDisplay', 'useGrouping', 'minFractionDigits', 'maxFractionDigits', 'prefix', 'suffix'];
        const formatOptionsChanged = props.some((prop) => !!simpleChange[prop]);
        if (formatOptionsChanged || simpleChange['format']) {
            this.fractionEdit.set(undefined);
        }
        if (formatOptionsChanged) {
            this.updateConstructParser();
        }
    }

    onInit() {
        this.ngControl = this.injector.get(NgControl, null, { optional: true });

        this.constructParser();

        this.initialized = true;
    }

    onAfterContentInit() {
        this.templates.forEach((item) => {
            switch (item.getType()) {
                case 'clearicon':
                    this._clearIconTemplate = item.template;
                    break;

                case 'incrementbuttonicon':
                    this._incrementButtonIconTemplate = item.template;
                    break;

                case 'decrementbuttonicon':
                    this._decrementButtonIconTemplate = item.template;
                    break;
            }
        });
    }

    getOptions() {
        // Validate fraction digits according to Intl.NumberFormat specifications
        // Handle potential NaN, Infinity, or invalid values
        const validateFractionDigits = (value: number | undefined, min: number, max: number) => {
            if (value == null || isNaN(value) || !isFinite(value)) {
                return undefined;
            }
            return Math.max(min, Math.min(max, Math.floor(value)));
        };

        const minFractionDigits = validateFractionDigits(this.minFractionDigits, 0, 20);
        const maxFractionDigits = validateFractionDigits(this.maxFractionDigits, 0, 100);

        // Ensure minFractionDigits <= maxFractionDigits
        const validatedMinFractionDigits = minFractionDigits != null && maxFractionDigits != null && minFractionDigits > maxFractionDigits ? maxFractionDigits : minFractionDigits;

        return {
            localeMatcher: this.localeMatcher,
            style: this.mode,
            currency: this.currency,
            currencyDisplay: this.currencyDisplay,
            useGrouping: this.useGrouping,
            minimumFractionDigits: validatedMinFractionDigits,
            maximumFractionDigits: maxFractionDigits
        };
    }

    constructParser() {
        const options = this.getOptions();
        // Remove any properties with undefined or invalid values to let Intl.NumberFormat use defaults
        const cleanOptions = Object.fromEntries(Object.entries(options).filter(([_key, value]) => value !== undefined));
        this.numberFormat = new Intl.NumberFormat(this.locale, cleanOptions);
        const numerals = [...new Intl.NumberFormat(this.locale, { useGrouping: false }).format(9876543210)].reverse();
        this.numerals = numerals;
        const index = new Map(numerals.map((d, i) => [d, i]));
        this._numeral = new RegExp(`[${numerals.join('')}]`, 'g');
        this._group = this.getGroupingExpression();
        this._minusSign = this.getMinusSignExpression();
        this._currency = this.getCurrencyExpression();
        this._decimal = this.getDecimalExpression();
        this._decimalChar = this.getDecimalChar();
        this._anyDecimal = /[.,]/g;
        this._suffix = this.getSuffixExpression();
        this._prefix = this.getPrefixExpression();
        this._index = (d: any) => index.get(d);
    }

    updateConstructParser() {
        if (this.initialized) {
            this.constructParser();
        }
    }

    escapeRegExp(text: string): string {
        return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
    }

    getDecimalExpression(): RegExp {
        const decimalChar = this.getDecimalChar();
        return new RegExp(`[${decimalChar}]`, 'g');
    }
    getDecimalChar(): string {
        const formatter = new Intl.NumberFormat(this.locale, { ...this.getOptions(), useGrouping: false });
        return formatter.formatToParts(1.1).find((part) => part.type === 'decimal')?.value ?? '';
    }

    getGroupingExpression(): RegExp {
        const formatter = new Intl.NumberFormat(this.locale, { useGrouping: true });
        this.groupChar = formatter.format(1000000).trim().replace(this._numeral, '').charAt(0);
        return new RegExp(`[${this.groupChar}]`, 'g');
    }

    getMinusSignExpression(): RegExp {
        const formatter = new Intl.NumberFormat(this.locale, { useGrouping: false });
        this.minusChar = formatter.formatToParts(-1).find((part) => part.type === 'minusSign')?.value ?? '-';
        return new RegExp(this.escapeRegExp(this.minusChar), 'g');
    }

    getCurrencyExpression(): RegExp {
        if (this.currency) {
            const formatter = new Intl.NumberFormat(this.locale, {
                style: 'currency',
                currency: this.currency,
                currencyDisplay: this.currencyDisplay,
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            });
            return new RegExp(`[${formatter.format(1).replace(/\s/g, '').replace(this._numeral, '').replace(this._group, '')}]`, 'g');
        }

        return new RegExp(`[]`, 'g');
    }

    getPrefixExpression(): RegExp {
        if (this.prefix) {
            this.prefixChar = this.prefix;
        } else {
            const formatter = new Intl.NumberFormat(this.locale, {
                style: this.mode,
                currency: this.currency,
                currencyDisplay: this.currencyDisplay
            });
            this.prefixChar = formatter.format(1).split(this.numerals[1])[0];
        }

        return new RegExp(`${this.escapeRegExp(this.prefixChar || '')}`, 'g');
    }

    getSuffixExpression(): RegExp {
        if (this.suffix) {
            this.suffixChar = this.suffix;
        } else {
            const formatter = new Intl.NumberFormat(this.locale, {
                style: this.mode,
                currency: this.currency,
                currencyDisplay: this.currencyDisplay,
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            });
            this.suffixChar = formatter.format(1).split(this.numerals[1])[1];
        }

        return new RegExp(`${this.escapeRegExp(this.suffixChar || '')}`, 'g');
    }

    formatValue(value: any) {
        if (value != null) {
            if (value === '-') {
                // Minus sign
                return value;
            }

            if (this.format) {
                let formatter = new Intl.NumberFormat(this.locale, this.getOptions());
                let formattedValue = formatter.format(value);
                const model = Number(value);

                if (this.prefix && !this.isOmittedAffix(this.prefix, model)) {
                    formattedValue = this.prefix + formattedValue;
                }

                if (this.suffix && !this.isOmittedAffix(this.suffix, model)) {
                    formattedValue = formattedValue + this.suffix;
                }

                return formattedValue;
            }

            return value.toString();
        }

        return '';
    }

    parseValue(text: any, localized = this.format, displayedModel?: Nullable<number>): any {
        return this.parseInputValue(text, localized, displayedModel);
    }

    private parseInputValue(text: string, localized: boolean, displayedModel?: Nullable<number>, allowMisplacedAffix = false) {
        let filteredText = text.trim();

        if (localized) {
            const suffix = this.suffix;
            const prefix = this.prefix;
            const suffixRegex = this.getParseAffix(suffix, this._suffix, 'suffix', displayedModel, allowMisplacedAffix);
            const prefixRegex = this.getParseAffix(prefix, this._prefix, 'prefix', displayedModel, allowMisplacedAffix);
            const currencyRegex = this._currency ? new RegExp(this._currency as RegExp | string, '') : /(?:)/;

            filteredText = (prefix || suffix ? filteredText : text).replace(suffixRegex, '').replace(prefixRegex, '').trim().replace(/\s/g, '').replace(currencyRegex, '').replace(this._group, '').replace(this._decimal, '.');
        }

        filteredText = filteredText
            .replace(/\p{Bidi_Control}/gu, '')
            .replace(this._minusSign, '-')
            .replace(this._numeral, this._index);

        if (filteredText) {
            if (filteredText === '-')
                // Minus sign
                return filteredText;

            let parsedValue = +filteredText;
            return isNaN(parsedValue) ? null : parsedValue;
        }

        return null;
    }

    private getParseAffix(configured: string | undefined, fallback: RegExp | string | null | undefined, boundary: 'prefix' | 'suffix', model: Nullable<number>, allowMisplacedAffix: boolean): RegExp {
        if (this.isOmittedAffix(configured, model)) {
            return /(?:)/;
        }
        if (!configured || allowMisplacedAffix) {
            return new RegExp(fallback ?? '', '');
        }

        return boundary === 'prefix' ? new RegExp('^' + this.escapeRegExp(configured.trimStart())) : new RegExp(this.escapeRegExp(configured.trimEnd()) + '$');
    }

    private parseCommittedValue(text: string) {
        const value = this.parseValue(text, this.format, this.value);
        if (value !== null) {
            return value;
        }

        // Autofill and other direct edits can leave configured affixes outside their usual position.
        return this.format ? this.parseInputValue(text, true, this.value, true) : this.parseValue(text, true);
    }

    repeat(event: Event, interval: number | null, dir: number) {
        if (this.readonly) {
            return;
        }

        let i = interval || 500;

        this.clearTimer();
        this.timer = setTimeout(() => {
            this.repeat(event, 40, dir);
        }, i);

        this.spin(event, dir);
    }

    spin(event: Event, dir: number) {
        let step = (this.step() ?? 1) * dir;
        let currentValue = this.parseCommittedValue(this.input?.nativeElement.value) || 0;
        let newValue = this.validateValue((currentValue as number) + step);
        const max = this.maxlength();
        if (max && max < this.formatValue(newValue).length) {
            return;
        }

        this.updateInput(newValue, null, 'spin', null);
        this.updateModel(event, newValue);

        this.handleOnInput(event, currentValue, newValue);
    }

    clear() {
        this.fractionEdit.set(undefined);
        this.value = null;
        this.onModelChange(this.value);
        this.onClear.emit();
    }

    onUpButtonMouseDown(event: MouseEvent) {
        if (event.button === 2) {
            this.clearTimer();
            return;
        }

        if (!this.$disabled()) {
            this.input?.nativeElement.focus();
            this.repeat(event, null, 1);
            event.preventDefault();
        }
    }

    onUpButtonMouseUp() {
        if (!this.$disabled()) {
            this.clearTimer();
        }
    }

    onUpButtonMouseLeave() {
        if (!this.$disabled()) {
            this.clearTimer();
        }
    }

    onUpButtonKeyDown(event: KeyboardEvent) {
        if (event.keyCode === 32 || event.keyCode === 13) {
            this.repeat(event, null, 1);
        }
    }

    onUpButtonKeyUp() {
        if (!this.$disabled()) {
            this.clearTimer();
        }
    }

    onDownButtonMouseDown(event: MouseEvent) {
        if (event.button === 2) {
            this.clearTimer();
            return;
        }
        if (!this.$disabled()) {
            this.input?.nativeElement.focus();
            this.repeat(event, null, -1);
            event.preventDefault();
        }
    }

    onDownButtonMouseUp() {
        if (!this.$disabled()) {
            this.clearTimer();
        }
    }

    onDownButtonMouseLeave() {
        if (!this.$disabled()) {
            this.clearTimer();
        }
    }

    onDownButtonKeyUp() {
        if (!this.$disabled()) {
            this.clearTimer();
        }
    }

    onDownButtonKeyDown(event: KeyboardEvent) {
        if (event.keyCode === 32 || event.keyCode === 13) {
            this.repeat(event, null, -1);
        }
    }

    onUserInput(event: Event) {
        if (this.readonly) {
            return;
        }

        if (this.isSpecialChar) {
            (event.target as HTMLInputElement).value = this.lastValue as string;
        }
        this.isSpecialChar = false;
    }

    onInputKeyDown(event: KeyboardEvent) {
        if (this.readonly) {
            return;
        }

        this.lastValue = (event.target as HTMLInputElement).value;
        if ((event as KeyboardEvent).shiftKey || (event as KeyboardEvent).altKey) {
            this.isSpecialChar = true;
            return;
        }

        let selectionStart = (event.target as HTMLInputElement).selectionStart as number;
        let selectionEnd = (event.target as HTMLInputElement).selectionEnd as number;
        let inputValue = (event.target as HTMLInputElement).value as string;
        let newValueStr: any = null;

        if (event.altKey) {
            event.preventDefault();
        }

        switch (event.key) {
            case 'ArrowUp':
                this.spin(event, 1);
                event.preventDefault();
                break;

            case 'ArrowDown':
                this.spin(event, -1);
                event.preventDefault();
                break;

            case 'ArrowLeft':
                for (let index = selectionStart; index <= inputValue.length; index++) {
                    const previousCharIndex = index === 0 ? 0 : index - 1;
                    if (this.isNumeralChar(inputValue.charAt(previousCharIndex))) {
                        this.input.nativeElement.setSelectionRange(index, index);
                        break;
                    }
                }
                break;

            case 'ArrowRight':
                for (let index = selectionEnd; index >= 0; index--) {
                    if (this.isNumeralChar(inputValue.charAt(index))) {
                        this.input.nativeElement.setSelectionRange(index, index);
                        break;
                    }
                }
                break;

            case 'Tab':
            case 'Enter':
                this.fractionEdit.set(undefined);
                newValueStr = this.validateValue(this.parseCommittedValue(this.input.nativeElement.value));
                this.input.nativeElement.value = this.formatValue(newValueStr);
                this.input.nativeElement.setAttribute('aria-valuenow', newValueStr);
                this.updateModel(event, newValueStr);
                break;

            case 'Backspace': {
                event.preventDefault();

                if (selectionStart === selectionEnd) {
                    if (!this.isEditableIndex(inputValue, selectionStart - 1)) {
                        break;
                    }

                    const deleteChar = inputValue.charAt(selectionStart - 1);
                    const { decimalCharIndex, decimalCharIndexWithoutPrefix } = this.getDecimalCharIndexes(inputValue);

                    if (this.isNumeralChar(deleteChar)) {
                        const decimalLength = this.getDecimalLength(inputValue);

                        if (this.format && this._group.test(deleteChar)) {
                            this._group.lastIndex = 0;
                            newValueStr = inputValue.slice(0, selectionStart - 2) + inputValue.slice(selectionStart - 1);
                        } else if (this.inputDecimal.test(deleteChar)) {
                            this.inputDecimal.lastIndex = 0;

                            if (decimalLength) {
                                this.input?.nativeElement.setSelectionRange(selectionStart - 1, selectionStart - 1);
                            } else {
                                newValueStr = inputValue.slice(0, selectionStart - 1) + inputValue.slice(selectionStart);
                            }
                        } else if (decimalCharIndex > 0 && selectionStart > decimalCharIndex) {
                            const insertedText = this.isDecimalMode() && (this.minFractionDigits || 0) < decimalLength ? '' : '0';
                            newValueStr = inputValue.slice(0, selectionStart - 1) + insertedText + inputValue.slice(selectionStart);
                        } else if (decimalCharIndexWithoutPrefix === 1) {
                            newValueStr = inputValue.slice(0, selectionStart - 1) + '0' + inputValue.slice(selectionStart);
                            newValueStr = (this.parseValue(newValueStr, this.format, this.value) as number) > 0 ? newValueStr : '';
                        } else {
                            newValueStr = inputValue.slice(0, selectionStart - 1) + inputValue.slice(selectionStart);
                        }
                    } else if (this.mode === 'currency' && this._currency && deleteChar.search(this._currency as RegExp) != -1) {
                        newValueStr = inputValue.slice(1);
                    }

                    this.updateValue(event, newValueStr, null, 'delete-single');
                } else {
                    newValueStr = this.deleteRange(inputValue, selectionStart, selectionEnd);
                    this.updateValue(event, newValueStr, null, 'delete-range');
                }

                break;
            }

            case 'Delete':
                event.preventDefault();

                if (selectionStart === selectionEnd) {
                    if (!this.isEditableIndex(inputValue, selectionStart)) {
                        break;
                    }
                    const deleteChar = inputValue.charAt(selectionStart);
                    const { decimalCharIndex, decimalCharIndexWithoutPrefix } = this.getDecimalCharIndexes(inputValue);

                    if (this.isNumeralChar(deleteChar)) {
                        const decimalLength = this.getDecimalLength(inputValue);

                        if (this.format && this._group.test(deleteChar)) {
                            this._group.lastIndex = 0;
                            newValueStr = inputValue.slice(0, selectionStart) + inputValue.slice(selectionStart + 2);
                        } else if (this.inputDecimal.test(deleteChar)) {
                            this.inputDecimal.lastIndex = 0;

                            if (decimalLength) {
                                this.input?.nativeElement.setSelectionRange(selectionStart + 1, selectionStart + 1);
                            } else {
                                newValueStr = inputValue.slice(0, selectionStart) + inputValue.slice(selectionStart + 1);
                            }
                        } else if (decimalCharIndex > 0 && selectionStart > decimalCharIndex) {
                            const insertedText = this.isDecimalMode() && (this.minFractionDigits || 0) < decimalLength ? '' : '0';
                            newValueStr = inputValue.slice(0, selectionStart) + insertedText + inputValue.slice(selectionStart + 1);
                        } else if (decimalCharIndexWithoutPrefix === 1) {
                            newValueStr = inputValue.slice(0, selectionStart) + '0' + inputValue.slice(selectionStart + 1);
                            newValueStr = (this.parseValue(newValueStr, this.format, this.value) as number) > 0 ? newValueStr : '';
                        } else {
                            newValueStr = inputValue.slice(0, selectionStart) + inputValue.slice(selectionStart + 1);
                        }
                    }

                    this.updateValue(event, newValueStr as string, null, 'delete-back-single');
                } else {
                    newValueStr = this.deleteRange(inputValue, selectionStart, selectionEnd);
                    this.updateValue(event, newValueStr, null, 'delete-range');
                }
                break;

            case 'Home':
                if (this.min()) {
                    this.updateModel(event, this.min());
                    event.preventDefault();
                }
                break;

            case 'End':
                if (this.max()) {
                    this.updateModel(event, this.max());
                    event.preventDefault();
                }
                break;

            default:
                break;
        }

        this.onKeyDown.emit(event);
    }

    onInputKeyPress(event: KeyboardEvent) {
        if (this.readonly) {
            return;
        }

        let code = event.which || event.keyCode;
        if (code == 13) {
            return;
        }
        event.preventDefault();

        let char = String.fromCharCode(code);
        let isDecimalSign = this.isDecimalSign(char);
        const isMinusSign = this.isMinusSign(char);

        // If the key is any decimal, and if anyDecimal is enabled, set it to the correct decimal for the locale
        if (!isDecimalSign && this.anyDecimal && this.isDecimalSign(char, true)) {
            isDecimalSign = true;
            char = this.format ? this._decimalChar : '.';
            code = char.charCodeAt(0);
        } else if (!this.format && (isDecimalSign || char === '.')) {
            char = '.';
            isDecimalSign = true;
        }
        const isDigit = /^[0-9]$/.test(char.replace(this._numeral, this._index));
        if (!this.format && !isDigit && !isMinusSign && !isDecimalSign) {
            return;
        }

        const { value, selectionStart, selectionEnd } = this.input.nativeElement;
        const selectedValue = value.substring(selectionStart as number, selectionEnd as number);
        const selectedValueParsed = this.parseValue(selectedValue);
        const selectedValueStr = selectedValueParsed != null ? selectedValueParsed.toString() : '';

        if (selectionStart !== selectionEnd && selectedValueStr.length > 0) {
            this.insert(event, char, { isDecimalSign, isMinusSign });
            return;
        }

        const max = this.maxlength();

        if (max) {
            const editableValue = this.format ? value : value.trim();
            const { end } = this.getEditableBounds(editableValue);
            const candidate = editableValue.slice(0, end) + char + editableValue.slice(end);
            const length = this.parseValue(candidate, this.format, this.value)?.toString().length ?? 0;
            if (length > max) {
                return;
            }
        }

        if ((this.format ? 48 <= code && code <= 57 : isDigit) || isMinusSign || isDecimalSign) {
            this.insert(event, char, { isDecimalSign, isMinusSign });
        }
    }

    onPaste(event: ClipboardEvent) {
        if (!this.$disabled() && !this.readonly) {
            event.preventDefault();
            let data = (event.clipboardData || (this.document as any).defaultView['clipboardData']).getData('Text');
            if (this.inputId === 'integeronly' && /[^\d-]/.test(data)) {
                return;
            }
            if (data) {
                if (this.maxlength()) {
                    data = data.toString().substring(0, this.maxlength());
                }

                const decimal = this._decimalChar;
                const localized = this.format || (decimal !== '' && decimal !== '.' && data.includes(decimal));
                const filteredData = localized ? this.parseValue(data, true) : (this.parseValue(data, false) ?? this.parseValue(data, true));
                if (filteredData != null) {
                    const text = filteredData.toString();
                    if (this.format || this.fitsFractionLimit(text, this.input.nativeElement.value)) {
                        this.insert(event, text);
                    }
                }
            }
        }
    }

    allowMinusSign() {
        const min = this.min();

        return min == null || min < 0;
    }

    isMinusSign(char: string) {
        if (this._minusSign.test(char) || char === '-') {
            this._minusSign.lastIndex = 0;
            return true;
        }

        return false;
    }

    isDecimalSign(char: string, any = false) {
        if (any && this.anyDecimal && this._anyDecimal.test(char)) {
            this._anyDecimal.lastIndex = 0;
            return true;
        }
        if (this._decimal.test(char)) {
            this._decimal.lastIndex = 0;
            return true;
        }

        return false;
    }

    isDecimalMode() {
        return this.mode === 'decimal';
    }

    getDecimalCharIndexes(val: string) {
        if (!this.format) {
            const index = val.indexOf('.');
            return { decimalCharIndex: index, decimalCharIndexWithoutPrefix: index };
        }

        const decimalCharIndex = this.getDisplayedDecimalIndex(val);
        const filteredVal = val
            .slice(this.getDisplayedPrefixEnd(val), this.getDisplayedSuffixStart(val))
            .trim()
            .replace(/\s/g, '')
            .replace(this._currency as RegExp, '');
        const decimalCharIndexWithoutPrefix = filteredVal.search(this._decimal);
        this._decimal.lastIndex = 0;

        return { decimalCharIndex, decimalCharIndexWithoutPrefix };
    }

    getCharIndexes(val: string) {
        const decimalCharIndex = this.getDisplayedDecimalIndex(val);
        const minusCharIndex = val.search(this._minusSign);
        this._minusSign.lastIndex = 0;

        if (!this.format) {
            return { decimalCharIndex, minusCharIndex, suffixCharIndex: -1, currencyCharIndex: -1 };
        }

        const suffixCharIndex = this.getDisplayedSuffixStart(val) ?? -1;
        const currencyCharIndex = val.search(this._currency as RegExp);
        (this._currency as RegExp).lastIndex = 0;

        return { decimalCharIndex, minusCharIndex, suffixCharIndex, currencyCharIndex };
    }

    insert(event: Event, text: string, sign = { isDecimalSign: false, isMinusSign: false }) {
        const minusCharIndexOnText = text.search(this._minusSign);
        this._minusSign.lastIndex = 0;
        if (!this.allowMinusSign() && (minusCharIndexOnText !== -1 || text.startsWith('-'))) {
            return;
        }

        const input = this.input.nativeElement;
        const inputValue = this.format ? input.value : input.value.trim();
        const bounds = this.getEditableBounds(inputValue);
        let selectionStart = input.selectionStart ?? 0;
        let selectionEnd = input.selectionEnd ?? 0;

        if (inputValue !== input.value) {
            const leadingWhitespace = input.value.length - input.value.trimStart().length;
            selectionStart = Math.min(inputValue.length, Math.max(0, selectionStart - leadingWhitespace));
            selectionEnd = Math.min(inputValue.length, Math.max(0, selectionEnd - leadingWhitespace));
            input.value = inputValue;
            input.setSelectionRange(selectionStart, selectionEnd);
        }

        if (selectionStart === selectionEnd) {
            const caret = Math.max(bounds.start, Math.min(selectionStart, bounds.end));
            if (caret !== selectionStart) {
                input.setSelectionRange(caret, caret);
                selectionStart = selectionEnd = caret;
            }
        }

        const { decimalCharIndex, minusCharIndex, suffixCharIndex, currencyCharIndex } = this.getCharIndexes(inputValue);
        let newValueStr;

        if (sign.isMinusSign) {
            if (selectionStart === 0 || selectionStart === bounds.start) {
                newValueStr = inputValue;
                if (minusCharIndex === -1 || selectionEnd !== selectionStart) {
                    newValueStr = this.insertText(inputValue, text, selectionStart, selectionEnd);
                }

                this.updateValue(event, newValueStr, text, 'insert');
            }
        } else if (sign.isDecimalSign) {
            const limit = this.getOptions().maximumFractionDigits;
            const allowFraction = this.format ? !!limit : limit !== 0;
            if (decimalCharIndex > 0 && selectionStart === decimalCharIndex) {
                this.updateValue(event, inputValue, text, 'insert');
            } else if (decimalCharIndex > selectionStart && decimalCharIndex < selectionEnd) {
                newValueStr = this.insertText(inputValue, text, selectionStart, selectionEnd);
                this.updateValue(event, newValueStr, text, 'insert');
            } else if (decimalCharIndex === -1 && allowFraction) {
                newValueStr = this.insertText(inputValue, text, selectionStart, selectionEnd);
                this.updateValue(event, newValueStr, text, 'insert');
            }
        } else {
            const maxFractionDigits = this.numberFormat.resolvedOptions().maximumFractionDigits;
            const operation = selectionStart !== selectionEnd ? 'range-insert' : 'insert';

            if (decimalCharIndex > 0 && selectionStart > decimalCharIndex) {
                if (/^[0-9]+$/.test(text.replace(this._numeral, this._index)) && (!this.format || selectionStart + text.length - (decimalCharIndex + 1) <= maxFractionDigits)) {
                    const charIndex = currencyCharIndex >= selectionStart ? currencyCharIndex - 1 : suffixCharIndex >= selectionStart ? suffixCharIndex : inputValue.length;

                    const remainderStart = selectionStart === selectionEnd ? selectionStart + text.length : selectionEnd;
                    newValueStr = inputValue.slice(0, selectionStart) + text + inputValue.slice(remainderStart, charIndex) + inputValue.slice(charIndex);
                    const fitsFraction = this.format ? this.getDecimalLength(newValueStr) <= maxFractionDigits : this.fitsFractionLimit(newValueStr, inputValue);
                    if (fitsFraction) {
                        this.updateValue(event, newValueStr, text, operation);
                    }
                }
            } else {
                newValueStr = this.insertText(inputValue, text, selectionStart, selectionEnd);
                this.updateValue(event, newValueStr, text, operation);
            }
        }
    }

    private fitsFractionLimit(text: string, previousValue: string) {
        const limit = this.getOptions().maximumFractionDigits;
        if (limit == null) {
            return true;
        }

        const fractionDigits = (value: string) => {
            const normalized = value.trim().replace(this._numeral, this._index);
            const match = /^[+-]?(?:[0-9]+(?:\.([0-9]*))?|\.([0-9]+))(?:e([+-]?[0-9]+))?$/i.exec(normalized);
            return match ? (match[1] ?? match[2] ?? '').length - Number(match[3] ?? 0) : 0;
        };
        return fractionDigits(text) <= Math.max(limit, fractionDigits(previousValue));
    }

    insertText(value: string, text: string, start: number, end: number) {
        let textSplit = text === '.' ? text : text.split('.');

        if (textSplit.length === 2) {
            if (!this.format) {
                const inserted = value.slice(0, start) + text + value.slice(end);
                return this.parseValue(inserted) !== null && this.fitsFractionLimit(inserted, value) ? inserted : null;
            }

            if (start === 0 && end === value.length) {
                return this.formatValue(text);
            }

            const bounds = this.getEditableBounds(value);
            const editableStart = Math.max(start, bounds.start);
            const editableEnd = Math.min(end, bounds.end);
            const decimalCharIndex = value.slice(editableStart, editableEnd).search(this.inputDecimal);
            if (decimalCharIndex <= 0) {
                return value;
            }

            const formatted = this.formatValue(text);
            const replacement = this.getEditableBounds(formatted, Number(text));
            const candidate = value.slice(0, editableStart) + formatted.slice(replacement.start, replacement.end) + value.slice(editableEnd);
            const maxFractionDigits = this.numberFormat.resolvedOptions().maximumFractionDigits;
            return this.getDecimalLength(candidate) <= maxFractionDigits ? candidate : null;
        } else if (end - start === value.length) {
            return this.formatValue(text);
        } else if (start === 0) {
            return text + value.slice(end);
        } else if (end === value.length) {
            return value.slice(0, start) + text;
        } else {
            return value.slice(0, start) + text + value.slice(end);
        }
    }

    deleteRange(value: string, start: number, end: number) {
        if (start === 0 && end === value.length) {
            return '';
        }

        const bounds = this.getEditableBounds(value);
        const editableStart = Math.max(start, bounds.start);
        const editableEnd = Math.min(end, bounds.end);
        return editableStart < editableEnd ? value.slice(0, editableStart) + value.slice(editableEnd) : null;
    }

    initCursor() {
        let selectionStart: any = this.input?.nativeElement.selectionStart;
        let selectionEnd: any = this.input?.nativeElement.selectionEnd;
        let inputValue = this.input?.nativeElement.value;
        let valueLength = inputValue.length;
        let index: any = null;

        // remove prefix
        let prefixLength = (this.prefixChar || '').length;
        inputValue = inputValue.replace(this._prefix as RegExp, '');

        // Will allow selecting whole prefix. But not a part of it.
        // Negative values will trigger clauses after this to fix the cursor position.
        if (selectionStart === selectionEnd || selectionStart !== 0 || selectionEnd < prefixLength) {
            selectionStart -= prefixLength;
        }

        let char = inputValue.charAt(selectionStart);
        if (this.isNumeralChar(char)) {
            return selectionStart + prefixLength;
        }

        //left
        let i = selectionStart - 1;
        while (i >= 0) {
            char = inputValue.charAt(i);
            if (this.isNumeralChar(char)) {
                index = i + prefixLength;
                break;
            } else {
                i--;
            }
        }

        if (index !== null) {
            this.input?.nativeElement.setSelectionRange(index + 1, index + 1);
        } else {
            i = selectionStart;
            while (i < valueLength) {
                char = inputValue.charAt(i);
                if (this.isNumeralChar(char)) {
                    index = i + prefixLength;
                    break;
                } else {
                    i++;
                }
            }

            if (index !== null) {
                this.input?.nativeElement.setSelectionRange(index, index);
            }
        }

        return index || 0;
    }

    onInputClick() {
        const currentValue = this.input?.nativeElement.value;

        if (!this.readonly && currentValue !== getSelection()) {
            this.initCursor();
        }
    }

    isNumeralChar(char: string) {
        if (char.length === 1 && (/^[0-9]$/.test(char) || this._numeral.test(char) || this.inputDecimal.test(char) || (this.format && this._group.test(char)) || this._minusSign.test(char) || char === '-')) {
            this.resetRegex();
            return true;
        }

        return false;
    }

    resetRegex() {
        this.plainDecimal.lastIndex = 0;
        this._numeral.lastIndex = 0;
        this._decimal.lastIndex = 0;
        this._anyDecimal.lastIndex = 0;
        this._group.lastIndex = 0;
        this._minusSign.lastIndex = 0;
    }

    updateValue(event: Event, valueStr: Nullable<string>, insertedValueStr: Nullable<string>, operation: Nullable<string>) {
        if (valueStr != null) {
            const input: HTMLInputElement = this.input.nativeElement;
            const currentValue = input.value;
            const decimalIndex = this.getDisplayedDecimalIndex(currentValue);
            const editsFraction = decimalIndex !== -1 && (input.selectionStart ?? 0) > decimalIndex;
            const range = operation === 'range-insert' ? { start: input.selectionStart ?? 0, end: input.selectionEnd ?? currentValue.length, text: insertedValueStr ?? '' } : undefined;
            const replacesInput = input.selectionStart === 0 && input.selectionEnd === currentValue.length;
            const replacement = replacesInput && insertedValueStr != null ? this.parseValue(insertedValueStr, false) : undefined;
            const displayedModel = replacesInput ? (typeof replacement === 'number' ? replacement : undefined) : this.value;
            let newValue = this.parseValue(valueStr, this.format, displayedModel);
            newValue = !newValue && !this.allowEmpty ? 0 : newValue;
            this.updateInput(newValue, insertedValueStr, operation, valueStr);
            if (editsFraction && this.parseValue(input.value, this.format, newValue) === newValue) {
                const formatted = this.formatValue(newValue);
                const retainsZeros = this.getDecimalLength(input.value, newValue) > this.getDecimalLength(formatted, newValue);
                const retainsDecimal = this.getDisplayedDecimalIndex(input.value, newValue) !== -1 && this.getDisplayedDecimalIndex(formatted, newValue) === -1;
                // Keep the editable fraction through renders while the model holds the numeric value.
                if (retainsZeros || retainsDecimal) {
                    this.fractionEdit.set({ text: input.value, value: newValue });
                }
            }
            this.handleOnInput(event, currentValue, newValue, range);
            if (operation === 'delete-range') {
                const { start, end } = this.getEditableBounds(input.value);
                const caret = Math.min(end, Math.max(start, input.selectionStart ?? start));
                input.setSelectionRange(caret, caret);
            }
        }
    }

    handleOnInput(event: Event, currentValue: string, newValue: any, range?: { start: number; end: number; text: string }) {
        if (this.isValueChanged(currentValue, newValue)) {
            const input: HTMLInputElement = this.input.nativeElement;
            if (!this.fractionEdit()) {
                input.value = this.formatValue(newValue);
                if (range) {
                    this.restoreRangeCaret(input, currentValue, range, newValue);
                }
            }
            input.setAttribute('aria-valuenow', newValue);
            this.updateModel(event, newValue);
            this.onInput.emit({ originalEvent: event, value: newValue, formattedValue: currentValue });
        }
    }

    isValueChanged(currentValue: string, newValue: string) {
        if (newValue === null && currentValue !== null) {
            return true;
        }

        if (newValue != null) {
            let parsedCurrentValue = typeof currentValue === 'string' ? this.parseValue(currentValue, this.format, this.value) : currentValue;
            return newValue !== parsedCurrentValue;
        }

        return false;
    }

    validateValue(value: number | string) {
        if (value === '-' || value == null) {
            return null;
        }
        const min = this.min();
        const max = this.max();

        if (min != null && (value as number) < min) {
            return this.min();
        }

        if (max != null && (value as number) > max) {
            return max;
        }

        return value;
    }

    updateInput(value: any, insertedValueStr: Nullable<string>, operation: Nullable<string>, valueStr: Nullable<string>) {
        this.fractionEdit.set(undefined);
        insertedValueStr = insertedValueStr || '';

        let inputValue = this.input?.nativeElement.value;
        let newValue = this.formatValue(value);
        let currentLength = inputValue.length;

        if (newValue !== valueStr) {
            newValue = this.concatValues(newValue, valueStr as string, value);
        }

        if (currentLength === 0) {
            this.input.nativeElement.value = newValue;
            this.input.nativeElement.setSelectionRange(0, 0);
            const index = this.initCursor();
            const selectionEnd = index + insertedValueStr.length;
            this.input.nativeElement.setSelectionRange(selectionEnd, selectionEnd);
        } else {
            let selectionStart: any = this.input.nativeElement.selectionStart;
            let selectionEnd: any = this.input.nativeElement.selectionEnd;
            const maxlength = this.maxlength();
            if (maxlength && newValue.length > maxlength) {
                newValue = newValue.slice(0, maxlength);
                selectionStart = Math.min(selectionStart, maxlength);
                selectionEnd = Math.min(selectionEnd, maxlength);
            }

            if (maxlength && maxlength < newValue.length) {
                return;
            }

            this.input.nativeElement.value = newValue;
            let newLength = newValue.length;

            if (operation === 'range-insert') {
                this.restoreRangeCaret(this.input.nativeElement, inputValue, { start: selectionStart, end: selectionEnd, text: insertedValueStr }, value);
            } else if (newLength === currentLength) {
                if (operation === 'insert' || operation === 'delete-back-single') this.input.nativeElement.setSelectionRange(selectionEnd + 1, selectionEnd + 1);
                else if (operation === 'delete-single') this.input.nativeElement.setSelectionRange(selectionEnd - 1, selectionEnd - 1);
                else if (operation === 'delete-range' || operation === 'spin') this.input.nativeElement.setSelectionRange(selectionEnd, selectionEnd);
            } else if (operation === 'delete-back-single') {
                let prevChar = inputValue.charAt(selectionEnd - 1);
                let nextChar = inputValue.charAt(selectionEnd);
                let diff = currentLength - newLength;
                const isGroupChar = this.format && this._group.test(nextChar);

                if (isGroupChar && diff === 1) {
                    selectionEnd += 1;
                } else if (!isGroupChar && this.isNumeralChar(prevChar)) {
                    selectionEnd += -1 * diff + 1;
                }

                this._group.lastIndex = 0;
                this.input.nativeElement.setSelectionRange(selectionEnd, selectionEnd);
            } else if (inputValue === '-' && operation === 'insert') {
                this.input.nativeElement.setSelectionRange(0, 0);
                const index = this.initCursor();
                const selectionEnd = index + insertedValueStr.length + 1;
                this.input.nativeElement.setSelectionRange(selectionEnd, selectionEnd);
            } else {
                selectionEnd = selectionEnd + (newLength - currentLength);
                this.input.nativeElement.setSelectionRange(selectionEnd, selectionEnd);
            }
        }

        this.input.nativeElement.setAttribute('aria-valuenow', value);
    }

    private restoreRangeCaret(input: HTMLInputElement, previousValue: string, range: { start: number; end: number; text: string }, model: Nullable<number>) {
        const formatted = this.format;
        const group = formatted ? this.groupChar : '';
        const groupExpr = group ? `(?:${this.escapeRegExp(group)})?` : '';
        const isDigit = (char: string | undefined) => char !== undefined && /^[0-9]$/.test(char);
        const makePattern = (text: string, scope: 'prefix' | 'suffix' | 'numeric') => {
            const normalized = text.replace(this._numeral, this._index);
            const displayed = formatted && scope === 'numeric' ? normalized.replace('.', this._decimalChar).replace('-', this.minusChar) : normalized;
            const chars = Array.from(displayed);
            // Grouping can move across an edit boundary without changing the retained digits.
            const literals = chars.filter((char, index) => {
                if (scope === 'numeric' || char !== group) {
                    return true;
                }

                const afterDigit = isDigit(chars[index - 1]) || (scope === 'suffix' && index === 0);
                const beforeDigit = isDigit(chars[index + 1]) || (scope === 'prefix' && index === chars.length - 1);
                return !(afterDigit && beforeDigit);
            });

            return literals
                .map((char, index) => {
                    // The fractional part can retain ASCII digits after an edit.
                    const localized = formatted && isDigit(char) ? this.numerals[Number(char)] : char;
                    const literal = localized === char ? this.escapeRegExp(char) : `(?:${char}|${this.escapeRegExp(localized)})`;
                    const betweenDigits = isDigit(literals[index - 1]) && isDigit(char);
                    return (betweenDigits ? groupExpr : '') + literal;
                })
                .join('');
        };
        const findEnd = (pattern: string, value: string) => {
            const match = new RegExp(pattern).exec(value);
            return match ? match.index + match[0].length : undefined;
        };

        const previous = this.getEditableBounds(previousValue);
        const { start, end } = this.getEditableBounds(input.value, model);
        const editable = input.value.slice(start, end);
        const prefix = previousValue.slice(previous.start, Math.min(range.start, previous.end));
        const trailingText = previousValue.slice(Math.max(range.end, previous.start), previous.end);
        const parsedPrefix = this.parseValue(previousValue.slice(0, range.start), formatted, this.value);
        const hasDroppedLeadingZero = parsedPrefix === 0 && prefix.search(this.inputDecimal) === -1;
        const prefixEnd = editable.startsWith(prefix) ? prefix.length : (findEnd('^' + makePattern(prefix, 'prefix'), editable) ?? (hasDroppedLeadingZero ? 0 : findEnd(makePattern(parsedPrefix?.toString() ?? '', 'numeric'), editable)));
        const trailingStart = trailingText && editable.endsWith(trailingText) ? editable.length - trailingText.length : formatted && trailingText ? new RegExp(makePattern(trailingText, 'suffix') + '$').exec(editable)?.index : undefined;
        const insertionEnd = trailingStart !== undefined && trailingStart >= (prefixEnd ?? 0) ? trailingStart : editable.length;
        const insertedEnd = prefixEnd === undefined ? undefined : findEnd(makePattern(range.text, 'numeric'), editable.slice(prefixEnd, insertionEnd));
        const caret = start + (prefixEnd !== undefined && insertedEnd !== undefined ? prefixEnd + insertedEnd : insertionEnd);
        input.setSelectionRange(caret, caret);
    }

    concatValues(formatted: string, edited: string, model = this.value) {
        if (!formatted || !edited) {
            return formatted;
        }

        const editedDecimal = this.getDisplayedDecimalIndex(edited);
        if (editedDecimal === -1) {
            return formatted;
        }

        const formattedDecimal = this.getDisplayedDecimalIndex(formatted, model);
        const formattedEnd = this.getDisplayedSuffixStart(formatted, model) ?? formatted.length;
        const editedEnd = this.getDisplayedSuffixStart(edited);
        return formatted.slice(0, formattedDecimal === -1 ? formattedEnd : formattedDecimal) + edited.slice(editedDecimal, editedEnd) + formatted.slice(formattedEnd);
    }

    private isEditableIndex(value: string, index: number): boolean {
        const { start, end } = this.getEditableBounds(value);
        return index >= start && index < end;
    }

    private isOmittedAffix(affix: string | undefined, model: Nullable<number>): boolean {
        // formatValue omits a configured affix when it equals the model.
        return !!affix && model === Number(affix);
    }

    private getEditableBounds(value: string, model = this.value) {
        const start = this.getDisplayedPrefixEnd(value, model);
        const end = this.getDisplayedSuffixStart(value, model) ?? value.length;
        return { start, end };
    }

    private getDisplayedPrefixEnd(value: string, model = this.value): number {
        const prefix = this.format && !this.isOmittedAffix(this.prefix, model) ? this.prefixChar : '';
        return prefix && value.startsWith(prefix) ? prefix.length : 0;
    }

    private getDisplayedDecimalIndex(value: string, model = this.value): number {
        const { start, end } = this.getEditableBounds(value, model);
        const index = value.slice(start, end).search(this.inputDecimal);
        return index === -1 ? -1 : start + index;
    }

    private getDisplayedSuffixStart(value: string, model = this.value): number | undefined {
        const suffix = this.format && !this.isOmittedAffix(this.suffix, model) ? this.suffixChar : '';
        return suffix && value.endsWith(suffix) ? value.length - suffix.length : undefined;
    }

    getDecimalLength(value: string, model = this.value) {
        if (!value) {
            return 0;
        }

        if (!this.format) {
            return value.split('.')[1]?.length ?? 0;
        }

        const { start, end } = this.getEditableBounds(value, model);
        const fraction = value.slice(start, end).split(this.inputDecimal)[1];
        return fraction?.replace(this._numeral, this._index).replace(/\D/g, '').length ?? 0;
    }

    onInputFocus(event: Event) {
        this.focused = true;
        this.onFocus.emit(event);
    }

    onInputBlur(event: Event) {
        this.fractionEdit.set(undefined);
        this.focused = false;

        const newValueNumber = this.validateValue(this.parseCommittedValue(this.input.nativeElement.value));
        const newValueString: any = newValueNumber?.toString();
        this.input.nativeElement.value = this.formatValue(newValueNumber);
        this.input.nativeElement.setAttribute('aria-valuenow', newValueString);
        this.updateModel(event, newValueNumber);
        this.onModelTouched();
        this.onBlur.emit(event);
    }

    formattedValue() {
        const fractionEdit = this.fractionEdit();
        if (fractionEdit && fractionEdit.value === this.value) {
            return fractionEdit.text;
        }
        const val = !this.value && !this.allowEmpty ? 0 : this.value;
        return this.formatValue(val);
    }

    updateModel(event: Event, value: any) {
        const isBlurUpdateOnMode = this.ngControl?.control?.updateOn === 'blur';

        if (this.value !== value) {
            this.value = value;

            if (!(isBlurUpdateOnMode && this.focused)) {
                this.onModelChange(value);
            }
        } else if (isBlurUpdateOnMode) {
            this.onModelChange(value);
        }
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        this.fractionEdit.set(undefined);
        this.value = value ? Number(value) : value;
        setModelValue(value);
        this.cd.markForCheck();
    }

    clearTimer() {
        if (this.timer) {
            clearInterval(this.timer);
        }
    }

    get dataP() {
        return this.cn({
            invalid: this.invalid(),
            disabled: this.$disabled(),
            focus: this.focused,
            fluid: this.hasFluid,
            filled: this.$variant() === 'filled',
            empty: !this.$filled(),
            [this.size() as string]: this.size(),
            [this.buttonLayout]: this.showButtons && this.buttonLayout
        });
    }
}

@NgModule({
    imports: [InputNumber, SharedModule],
    exports: [InputNumber, SharedModule]
})
export class InputNumberModule {}

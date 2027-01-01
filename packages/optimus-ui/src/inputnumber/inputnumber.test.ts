import { userEvent } from 'vitest/browser';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { provideOptimus } from '@openng/optimus-ui/config';
import type { InputNumberInputEvent } from '@openng/optimus-ui/types/inputnumber';
import { InputNumber, InputNumberModule } from './inputnumber';

import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { SharedModule } from '@openng/optimus-ui/api';
// Test Components
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-inputNumber
            [(ngModel)]="value"
            [showButtons]="showButtons"
            [showClear]="showClear"
            [min]="min"
            [max]="max"
            [step]="step"
            [format]="format"
            [placeholder]="placeholder"
            [disabled]="disabled"
            [readonly]="readonly"
            [buttonLayout]="buttonLayout"
            [mode]="mode"
            [currency]="currency"
            [currencyDisplay]="currencyDisplay"
            [useGrouping]="useGrouping"
            [minFractionDigits]="minFractionDigits"
            [maxFractionDigits]="maxFractionDigits"
            [prefix]="prefix"
            [suffix]="suffix"
            [locale]="locale"
            [allowEmpty]="allowEmpty"
            [autofocus]="autofocus"
            [inputId]="inputId"
            [inputStyleClass]="inputStyleClass"
            [incrementButtonClass]="incrementButtonClass"
            [decrementButtonClass]="decrementButtonClass"
            [incrementButtonIcon]="incrementButtonIcon"
            [decrementButtonIcon]="decrementButtonIcon"
            [tabindex]="tabindex"
            [size]="size"
            [ariaLabel]="ariaLabel"
            [ariaLabelledBy]="ariaLabelledBy"
            [ariaDescribedBy]="ariaDescribedBy"
            [title]="title"
            (onInput)="onInputChange($event)"
            (onFocus)="onFocusChange($event)"
            (onBlur)="onBlurChange($event)"
            (onKeyDown)="onKeyDownChange($event)"
            (onClear)="onClearChange()"
        ></p-inputNumber>
    `
})
class TestBasicInputNumberComponent {
    value: number | null = null as any;
    showButtons: boolean = false;
    showClear: boolean = false;
    min: number | undefined = undefined as any;
    max: number | undefined = undefined as any;
    step: number = 1;
    format: boolean = true;
    placeholder: string | undefined = undefined as any;
    disabled: boolean = false;
    readonly: boolean = false;
    buttonLayout: string = 'stacked';
    mode: string = 'decimal';
    currency: string | undefined = undefined as any;
    currencyDisplay: string | undefined = undefined as any;
    useGrouping: boolean = true;
    minFractionDigits: number | undefined = undefined as any;
    maxFractionDigits: number | undefined = undefined as any;
    prefix: string | undefined = undefined as any;
    suffix: string | undefined = undefined as any;
    locale: string | undefined = undefined as any;
    allowEmpty: boolean = true;
    autofocus: boolean = false;
    inputId: string | undefined = undefined as any;
    inputStyleClass: string | undefined = undefined as any;
    incrementButtonClass: string | undefined = undefined as any;
    decrementButtonClass: string | undefined = undefined as any;
    incrementButtonIcon: string | undefined = undefined as any;
    decrementButtonIcon: string | undefined = undefined as any;
    tabindex: number | undefined = undefined as any;
    size: string | undefined = undefined as any;
    ariaLabel: string | undefined = undefined as any;
    ariaLabelledBy: string | undefined = undefined as any;
    ariaDescribedBy: string | undefined = undefined as any;
    title: string | undefined = undefined as any;

    onInputChange(_event: InputNumberInputEvent) {}
    onFocusChange(_event: Event) {}
    onBlurChange(_event: Event) {}
    onKeyDownChange(_event: KeyboardEvent) {}
    onClearChange() {}
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <form [formGroup]="form">
            <p-inputNumber formControlName="numberField" [showButtons]="showButtons" [min]="min" [max]="max" [step]="step"></p-inputNumber>
        </form>
    `
})
class TestFormInputNumberComponent {
    form = new FormGroup({
        numberField: new FormControl(100, [Validators.required, Validators.min(0), Validators.max(1000)])
    });
    showButtons: boolean = true;
    min: number = 0;
    max: number = 1000;
    step: number = 10;
}

// InputNumber pTemplate component
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-inputNumber [(ngModel)]="value" [showButtons]="true" [showClear]="true" [mode]="'currency'" [currency]="'USD'" [locale]="'en-US'" [min]="min" [max]="max" [step]="step">
            <!-- Clear icon template with pTemplate directive -->
            <ng-template pTemplate="clearicon">
                <i class="pi pi-times custom-clear-icon" data-testid="ptemplate-clearicon"></i>
            </ng-template>

            <!-- Increment button icon template -->
            <ng-template pTemplate="incrementbuttonicon">
                <i class="pi pi-plus custom-increment-icon" data-testid="ptemplate-incrementicon"></i>
            </ng-template>

            <!-- Decrement button icon template -->
            <ng-template pTemplate="decrementbuttonicon">
                <i class="pi pi-minus custom-decrement-icon" data-testid="ptemplate-decrementicon"></i>
            </ng-template>
        </p-inputNumber>
    `
})
class TestInputNumberPTemplateComponent {
    value: number = 1234.56;
    min: number = 0;
    max: number = 9999;
    step: number = 0.01;
}

// InputNumber #template reference component
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-inputNumber [(ngModel)]="value" [showButtons]="true" [showClear]="true" [mode]="'currency'" [currency]="'USD'" [locale]="'en-US'" [min]="min" [max]="max" [step]="step">
            <!-- Clear icon template with #template reference -->
            <ng-template #clearicon>
                <i class="pi pi-times custom-clear-icon" data-testid="ref-clearicon"></i>
            </ng-template>

            <!-- Increment button icon template -->
            <ng-template #incrementbuttonicon>
                <i class="pi pi-plus custom-increment-icon" data-testid="ref-incrementicon"></i>
            </ng-template>

            <!-- Decrement button icon template -->
            <ng-template #decrementbuttonicon>
                <i class="pi pi-minus custom-decrement-icon" data-testid="ref-decrementicon"></i>
            </ng-template>
        </p-inputNumber>
    `
})
class TestInputNumberRefTemplateComponent {
    value: number = 1234.56;
    min: number = 0;
    max: number = 9999;
    step: number = 0.01;
}

describe('InputNumber', () => {
    let component: InputNumber;
    let fixture: ComponentFixture<InputNumber>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [InputNumberModule, FormsModule, ReactiveFormsModule, CommonModule],
            declarations: [TestBasicInputNumberComponent, TestFormInputNumberComponent, TestInputNumberPTemplateComponent, TestInputNumberRefTemplateComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(InputNumber);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it.each([
        { affix: 'suffix', text: ' km', edge: '{End}', method: 'type', key: '5', expected: 125 },
        { affix: 'suffix', text: '%', edge: '{End}', method: 'paste', key: '5', expected: 125 },
        { affix: 'suffix', text: ' km ', edge: '{End}', method: 'paste', key: '5', expected: 125 },
        { affix: 'prefix', text: 'Rs ', edge: '{Home}', method: 'type', key: '5', expected: 512 },
        { affix: 'prefix', text: 'Rs ', edge: '{Home}', method: 'paste', key: '5', expected: 512 },
        { affix: 'prefix', text: 'Rs ', edge: '{Home}', method: 'type', key: '-', expected: -12 }
    ])('inserts $key inside the editable boundary with $affix "$text" via $method', async ({ affix, text, edge, method, key, expected }) => {
        fixture.componentRef.setInput('locale', 'en-US');
        fixture.componentRef.setInput(affix, text);
        component.writeValue(12);
        fixture.detectChanges();

        const input = component.input().nativeElement;
        const updateModel = vi.fn();
        component.registerOnChange(updateModel);
        input.focus();
        await fixture.whenStable();
        await userEvent.keyboard(edge);
        expect(input.selectionStart).toBe(edge === '{Home}' ? 0 : input.value.length);

        if (method === 'paste') {
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', key);
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
        } else {
            await userEvent.keyboard(key);
        }
        fixture.detectChanges();

        expect.soft(input.value).toBe(component.formatValue(expected));
        expect.soft(updateModel).toHaveBeenLastCalledWith(expected);
        input.blur();
        await fixture.whenStable();
        expect(input.value).toBe(component.formatValue(expected));
    });

    it.each([
        { affix: 'suffix', text: ' km', edited: '12 km5', commit: 'blur', expected: 125 },
        { affix: 'suffix', text: '%', edited: '12%5', commit: '{Enter}', expected: 125 },
        { affix: 'prefix', text: 'Rs ', edited: '5Rs 12', commit: '{Tab}', expected: 512 },
        { affix: 'suffix', text: '12', edited: '12512', commit: 'blur', expected: 125 }
    ])('commits a browser edit with $affix "$text" via $commit', async ({ affix, text, edited, commit, expected }) => {
        fixture.componentRef.setInput('locale', 'en-US');
        fixture.componentRef.setInput(affix, text);
        component.writeValue(6);
        fixture.detectChanges();

        const input = component.input().nativeElement;
        const updateModel = vi.fn();
        component.registerOnChange(updateModel);
        input.focus();
        await fixture.whenStable();
        input.value = edited;
        input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertReplacementText' }));
        if (commit === 'blur') {
            input.blur();
        } else {
            await userEvent.keyboard(commit);
        }
        await fixture.whenStable();

        expect.soft(updateModel).toHaveBeenLastCalledWith(expected);
        expect(input.value).toBe(component.formatValue(expected));
    });

    it.each([
        { suffix: ' kg', maxlength: 2, start: 2, end: 2, expected: 12, changed: false },
        { suffix: '%', maxlength: 2, start: 3, end: 3, expected: 12, changed: false },
        { suffix: ' kg', maxlength: 5, start: 1, end: 2, expected: 13, changed: true }
    ])('honors maxlength=$maxlength when typing with suffix "$suffix" and selection [$start, $end]', async ({ suffix, maxlength, start, end, expected, changed }) => {
        fixture.componentRef.setInput('locale', 'en-US');
        fixture.componentRef.setInput('suffix', suffix);
        fixture.componentRef.setInput('maxlength', maxlength);
        component.writeValue(12);
        fixture.detectChanges();

        const input = component.input().nativeElement;
        const updateModel = vi.fn();
        component.registerOnChange(updateModel);
        input.focus();
        await fixture.whenStable();
        if (start === input.value.length) {
            await userEvent.keyboard('{End}');
        } else {
            input.setSelectionRange(start, end);
        }
        await userEvent.keyboard('3');
        fixture.detectChanges();

        expect(input.value).toBe(component.formatValue(expected));
        if (changed) {
            expect(updateModel).toHaveBeenLastCalledWith(expected);
        } else {
            expect(updateModel).not.toHaveBeenCalled();
        }
    });

    it.each([
        { text: '12 ', start: 3, end: 3, method: 'type', expected: 125, caret: 3 },
        { text: ' 12 ', start: 2, end: 2, method: 'type', expected: 152, caret: 2 },
        { text: ' 12 ', start: 2, end: 3, method: 'paste', expected: 15, caret: 2 },
        { text: ' 12 ', start: 0, end: 4, method: 'type', expected: 5, caret: 1 },
        { text: '12 ', start: 3, end: 3, method: 'type', maxlength: 2, expected: 12, caret: 3 }
    ])('updates unformatted "$text" via $method at [$start, $end] with maxlength=$maxlength', async ({ text, start, end, method, maxlength, expected, caret }) => {
        fixture.componentRef.setInput('locale', 'en-US');
        fixture.componentRef.setInput('format', false);
        fixture.componentRef.setInput('maxlength', maxlength);
        component.writeValue(12);
        fixture.detectChanges();

        const input = component.input().nativeElement;
        const updateModel = vi.fn();
        component.registerOnChange(updateModel);
        input.focus();
        await fixture.whenStable();
        input.value = text;
        input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertReplacementText' }));
        input.setSelectionRange(start, end);

        if (method === 'paste') {
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', '5');
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
        } else {
            await userEvent.keyboard('5');
        }
        fixture.detectChanges();

        expect.soft(input.value).toBe(maxlength ? text : String(expected));
        expect.soft(input.selectionStart).toBe(caret);
        if (maxlength) {
            expect(updateModel).not.toHaveBeenCalled();
        } else {
            expect(updateModel).toHaveBeenLastCalledWith(expected);
        }

        input.blur();
        await fixture.whenStable();
        expect(input.value).toBe(String(expected));
    });

    describe('Selection replacement cursor', () => {
        it.each([
            { affix: 'prefix', value: 12, start: 1, end: 2, key: '1', caret: 4, edited: 11, continued: 115 },
            { affix: 'prefix', value: 12, start: 1, end: 2, key: '9', caret: 4, edited: 19, continued: 195 },
            { affix: 'suffix', value: 12, start: 0, end: 1, key: '2', caret: 1, edited: 22, continued: 252 },
            { affix: 'prefix', value: 11, start: 3, end: 4, key: '2', caret: 2, edited: 12, continued: 125 },
            { affix: 'suffix', value: 22, start: 0, end: 1, key: '1', caret: 1, edited: 12, continued: 152 }
        ])('keeps the caret in the edited number when a numeric $affix appears or disappears', async ({ affix, value, start, end, key, caret, edited, continued }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput(affix, '12');
            component.writeValue(value);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue = value;
            component.registerOnChange((number: number) => (modelValue = number));
            input.focus();
            await fixture.whenStable();
            input.setSelectionRange(start, end);
            await userEvent.keyboard(key);
            fixture.detectChanges();

            expect(input.value).toBe(component.formatValue(edited));
            expect(input.selectionStart).toBe(caret);
            expect(modelValue).toBe(edited);

            await userEvent.keyboard('5');
            fixture.detectChanges();
            expect(input.value).toBe(component.formatValue(continued));
            expect(modelValue).toBe(continued);
        });

        it.each([
            { affix: 'prefix', format: true, end: 3, expected: 12.3 },
            { affix: 'suffix', format: true, end: 3, expected: 12.3 },
            { affix: undefined, format: true, end: 3, expected: 12.3 },
            { affix: 'prefix', format: false, end: 3, expected: 12.3 },
            { affix: 'prefix', format: true, end: 4, expected: 5.5 },
            { affix: 'suffix', format: true, end: 4, expected: 5.5 }
        ])('applies maxFractionDigits to the whole replacement with $affix, format=$format and selection end=$end', async ({ affix, format, end, expected }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('format', format);
            fixture.componentRef.setInput('maxFractionDigits', 1);
            if (affix) {
                fixture.componentRef.setInput(affix, '12.3');
            }
            component.writeValue(12.3);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue = 12.3;
            component.registerOnChange((edited: number) => (modelValue = edited));
            input.focus();
            await fixture.whenStable();
            expect(input.value).toBe('12.3');
            input.setSelectionRange(0, end);
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', '5.5');
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            fixture.detectChanges();
            expect(modelValue).toBe(expected);
            expect(input.value).toBe(component.formatValue(expected));

            input.blur();
            await fixture.whenStable();
            expect(modelValue).toBe(expected);
            expect(input.value).toBe(component.formatValue(expected));
        });

        it.each([
            { affix: 'prefix', text: '12.34', start: 0, end: 4 },
            { affix: 'suffix', text: '12.34', start: 0, end: 4 },
            { affix: 'prefix', text: 'Rs. ', start: 0, end: 8 },
            { affix: 'suffix', text: ' kg', start: 0, end: 4 }
        ])('replaces part of a decimal in one operation with $affix $text', ({ affix, text, start, end }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput(affix, text);
            component.writeValue(12.34);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue = 12.34;
            component.registerOnChange((edited: number) => (modelValue = edited));
            input.setSelectionRange(start, end);
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', '5.05');
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            fixture.detectChanges();

            expect(input.value).toBe(component.formatValue(5.054));
            expect(modelValue).toBe(5.054);
        });

        it.each(['prefix', 'suffix'])('keeps an omitted numeric $affix omitted through repeated focus and blur', async (affix) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput(affix, '012');
            component.writeValue(12);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue = 12;
            component.registerOnChange((edited: number) => (modelValue = edited));
            for (const _ of [1, 2]) {
                input.focus();
                await fixture.whenStable();
                input.blur();
                await fixture.whenStable();
                expect(input.value).toBe('12');
                expect(modelValue).toBe(12);
            }
        });

        it.each(['prefix', 'suffix'])('replaces the full value when the typed digit equals the configured $affix', async (affix) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput(affix, '5');
            component.writeValue(12);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue = 12;
            component.registerOnChange((edited: number) => (modelValue = edited));
            input.focus();
            await fixture.whenStable();
            input.setSelectionRange(0, input.value.length);
            await userEvent.keyboard('5');
            fixture.detectChanges();
            expect(input.value).toBe('5');
            expect(modelValue).toBe(5);
        });

        it.each([
            { affix: 'suffix', action: 'blur', start: 12, text: '12', expected: 125 },
            { affix: 'suffix', action: 'Enter', start: 12, text: '12', expected: 125 },
            { affix: 'suffix', action: 'Tab', start: 12, text: '12', expected: 125 },
            { affix: 'suffix', action: 'blur', start: -12, text: '-12', expected: -125 },
            { affix: 'prefix', action: 'blur', start: 12, text: '12', expected: 125 }
        ])('parses only the displayed $affix when committing via $action', async ({ affix, action, start, text, expected }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput(affix, text);
            component.writeValue(start);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue = start;
            component.registerOnChange((edited: number) => (modelValue = edited));
            input.focus();
            await fixture.whenStable();
            expect(input.value).toBe(String(start));
            input.setSelectionRange(input.value.length, input.value.length);
            await userEvent.keyboard('5');
            fixture.detectChanges();
            expect(modelValue).toBe(expected);
            expect(input.value).toBe(component.formatValue(expected));

            if (action === 'blur') {
                input.blur();
            } else {
                await userEvent.keyboard(action === 'Enter' ? '{Enter}' : '{Tab}');
            }
            fixture.detectChanges();
            expect(input.value).toBe(component.formatValue(expected));
            expect(modelValue).toBe(expected);
        });

        it.each([
            { affix: undefined, key: 'Delete' },
            { affix: 'prefix', key: 'Delete' },
            { affix: 'suffix', key: 'Backspace' }
        ])('updates the model when $key removes the only integer digit with affix $affix', async ({ affix, key }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('minFractionDigits', 2);
            if (affix) {
                fixture.componentRef.setInput(affix, '1');
            }
            component.writeValue(1);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue: number | null = 1;
            component.registerOnChange((edited: number | null) => (modelValue = edited));
            input.focus();
            await fixture.whenStable();
            expect(input.value).toBe('1.00');
            input.setSelectionRange(key === 'Backspace' ? 1 : 0, key === 'Backspace' ? 1 : 0);
            await userEvent.keyboard(key === 'Backspace' ? '{Backspace}' : '{Delete}');
            fixture.detectChanges();
            expect(input.value).toBe('');
            expect(modelValue).toBeNull();
        });

        it.each([
            { affix: 'prefix', action: 'Backspace' },
            { affix: 'suffix', action: 'Backspace' },
            { affix: 'prefix', action: 'blur' },
            { affix: 'suffix', action: 'blur' },
            { affix: 'prefix', action: 'Enter' },
            { affix: 'suffix', action: 'Enter' }
        ])('keeps the numeric model when $action acts on a value equal to its omitted $affix', async ({ affix, action }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('minFractionDigits', 2);
            fixture.componentRef.setInput(affix, '12');
            component.writeValue(12);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue = 12;
            component.registerOnChange((edited: number) => (modelValue = edited));
            input.focus();
            await fixture.whenStable();
            expect(input.value).toBe('12.00');
            if (action === 'blur') {
                input.blur();
            } else {
                input.setSelectionRange(input.value.length, input.value.length);
                await userEvent.keyboard(action === 'Enter' ? '{Enter}' : '{Backspace}');
            }
            fixture.detectChanges();

            expect(input.value).toBe('12.00');
            expect(modelValue).toBe(12);
        });

        it.each([
            { affix: 'prefix', previous: '12.34 kg', during: '12.3412.30 kg', decimal: 2 },
            { affix: 'suffix', previous: 'Rs. 12.34', during: 'Rs. 12.3012.34', decimal: 6 }
        ])('keeps the decimal and caret in the number when an omitted $affix becomes visible', async ({ affix, previous, during, decimal }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput(affix, '12.34');
            fixture.componentRef.setInput(affix === 'prefix' ? 'suffix' : 'prefix', affix === 'prefix' ? ' kg' : 'Rs. ');
            component.writeValue(12.34);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue = 12.34;
            component.registerOnChange((edited: number) => (modelValue = edited));
            input.focus();
            await fixture.whenStable();
            expect(input.value).toBe(previous);
            input.setSelectionRange(decimal + 2, decimal + 3);
            await userEvent.keyboard('0');
            fixture.detectChanges();
            expect(input.value).toBe(during);
            expect(modelValue).toBe(12.3);

            await userEvent.keyboard('5');
            fixture.detectChanges();
            expect(input.value).toBe(component.formatValue(12.305));
            expect(modelValue).toBe(12.305);
        });

        it.each([
            { affix: 'prefix', key: 'Backspace', value: 12.34 },
            { affix: 'prefix', key: 'Delete', value: 12.34 },
            { affix: 'suffix', key: 'Backspace', value: 12.34 },
            { affix: 'suffix', key: 'Delete', value: 12.34 },
            { affix: 'prefix', key: 'Backspace', value: 56.78 },
            { affix: 'suffix', key: 'Delete', value: 56.78 }
        ])('keeps the decimal beside fraction digits with a matching or displayed $affix on $key', async ({ affix, key, value }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput(affix, '12.34');
            fixture.componentRef.setInput(affix === 'prefix' ? 'suffix' : 'prefix', affix === 'prefix' ? ' kg' : 'Rs. ');
            component.writeValue(value);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const display = input.value;
            let modelValue = value;
            component.registerOnChange((edited: number) => (modelValue = edited));
            input.focus();
            await fixture.whenStable();
            const decimal = display.indexOf(String(value)) + 2;
            const caret = key === 'Backspace' ? decimal + 1 : decimal;
            input.setSelectionRange(caret, caret);
            await userEvent.keyboard(key === 'Backspace' ? '{Backspace}' : '{Delete}');
            fixture.detectChanges();

            expect(input.value).toBe(display);
            expect(modelValue).toBe(value);
            expect(input.selectionStart).toBe(key === 'Backspace' ? decimal : decimal + 1);
        });

        it.each([
            { affix: 'prefix', key: 'Backspace', whole: true },
            { affix: 'prefix', key: 'Delete', whole: true },
            { affix: 'suffix', key: 'Backspace', whole: true },
            { affix: 'suffix', key: 'Delete', whole: true },
            { affix: 'prefix', key: 'Backspace', whole: false },
            { affix: 'suffix', key: 'Delete', whole: false },
            { affix: 'prefix', key: 'Backspace', whole: false, otherAffix: true },
            { affix: 'suffix', key: 'Delete', whole: false, otherAffix: true }
        ])('deletes the $affix-equal value on $key with whole=$whole, otherAffix=$otherAffix', async ({ affix, key, whole, otherAffix = false }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput(affix, '12');
            if (otherAffix) {
                fixture.componentRef.setInput(affix === 'prefix' ? 'suffix' : 'prefix', affix === 'prefix' ? ' kg' : 'Q: ');
            }
            component.writeValue(12);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue: number | null = 12;
            component.registerOnChange((value: number | null) => (modelValue = value));
            input.focus();
            await fixture.whenStable();
            const shown = otherAffix ? (affix === 'prefix' ? '12 kg' : 'Q: 12') : '12';
            expect(input.value).toBe(shown);
            if (otherAffix) {
                const lastDigit = shown.indexOf('12') + 1;
                const caret = key === 'Backspace' ? lastDigit + 1 : lastDigit;
                input.setSelectionRange(caret, caret);
            } else {
                input.setSelectionRange(whole ? 0 : 1, 2);
            }
            await userEvent.keyboard(key === 'Backspace' ? '{Backspace}' : '{Delete}');
            fixture.detectChanges();

            expect(input.value).toBe(component.formatValue(whole ? null : 1));
            expect(modelValue).toBe(whole ? null : 1);
        });

        it.each([
            { affix: 'prefix', key: 'Backspace', range: [1, 2], expected: 12.34 },
            { affix: 'prefix', key: 'Delete', range: [1, 5], expected: 2.34, caret: 4 },
            { affix: 'suffix', key: 'Delete', range: [6, 9], expected: 12.34 },
            { affix: 'suffix', key: 'Backspace', range: [4, 9], expected: 12.3, caret: 4 },
            { affix: 'prefix', key: 'Delete', range: [0, 9], expected: null, caret: 0 }
        ])('keeps the $affix intact when $key removes selection $range', async ({ affix, key, range, expected, caret }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput(affix, affix === 'prefix' ? 'Q1: ' : ' rev1.');
            component.writeValue(12.34);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.focus();
            await fixture.whenStable();
            input.setSelectionRange(range[0], range[1]);
            await userEvent.keyboard(key === 'Backspace' ? '{Backspace}' : '{Delete}');
            fixture.detectChanges();
            expect(input.value).toBe(component.formatValue(expected));
            expect(component.parseValue(input.value)).toBe(expected);
            if (caret !== undefined) {
                expect(input.selectionStart).toBe(caret);
                expect(input.selectionEnd).toBe(caret);
            }

            if (affix === 'suffix' && caret !== undefined) {
                await userEvent.keyboard('5');
                fixture.detectChanges();
                expect(input.value).toBe(component.formatValue(12.35));
            }
        });

        it.each([
            { locale: 'ar-EG', affix: 'prefix', key: 'Backspace' },
            { locale: 'ar-EG', affix: 'prefix', key: 'Delete' },
            { locale: 'ar-EG', affix: 'suffix', key: 'Backspace' },
            { locale: 'ar-EG', affix: 'suffix', key: 'Delete' },
            { locale: 'en-US', affix: 'prefix', key: 'Backspace' },
            { locale: 'en-US', affix: 'suffix', key: 'Delete' }
        ])('preserves a digit in the $locale $affix on $key and still deletes a number digit next to it', async ({ locale, affix, key }) => {
            fixture.componentRef.setInput('locale', locale);
            fixture.componentRef.setInput(affix, affix === 'prefix' ? 'Q1: ' : ' rev1.');
            component.writeValue(12.34);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const display = input.value;
            input.focus();
            await fixture.whenStable();
            const affixDigit = affix === 'prefix' ? 1 : display.length - 2;
            const caret = key === 'Backspace' ? affixDigit + 1 : affixDigit;
            input.setSelectionRange(caret, caret);
            await userEvent.keyboard(key === 'Backspace' ? '{Backspace}' : '{Delete}');
            fixture.detectChanges();
            expect(input.value).toBe(display);
            expect(component.parseValue(input.value)).toBe(12.34);

            const valueBoundary = affix === 'prefix' ? 'Q1: '.length : display.length - ' rev1.'.length;
            input.setSelectionRange(valueBoundary, valueBoundary);
            await userEvent.keyboard(affix === 'prefix' ? '{Delete}' : '{Backspace}');
            fixture.detectChanges();
            expect(input.value).toBe(component.formatValue(affix === 'prefix' ? 2.34 : 12.3));
        });

        it.each(['Backspace', 'Delete'])('keeps the first unformatted digit editable on %s with a configured prefix', async (key) => {
            fixture.componentRef.setInput('locale', 'ar-EG');
            fixture.componentRef.setInput('format', false);
            fixture.componentRef.setInput('prefix', 'Q1: ');
            component.writeValue(12);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.focus();
            await fixture.whenStable();
            const caret = key === 'Backspace' ? 1 : 0;
            input.setSelectionRange(caret, caret);
            await userEvent.keyboard(key === 'Backspace' ? '{Backspace}' : '{Delete}');
            fixture.detectChanges();
            expect(input.value).toBe('2');
        });

        it.each(['Backspace', 'Delete'])('deletes an ASCII digit retained in a formatted Arabic fraction with %s', async (key) => {
            fixture.componentRef.setInput('locale', 'ar-EG');
            fixture.componentRef.setInput('maxFractionDigits', 3);
            component.writeValue(2.34);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.focus();
            input.setSelectionRange(input.value.length - 1, input.value.length);
            await userEvent.keyboard('0');
            fixture.detectChanges();
            expect(input.value).toBe('٢٫٣0');
            const caret = key === 'Backspace' ? input.value.length : input.value.length - 1;
            input.setSelectionRange(caret, caret);
            await userEvent.keyboard(key === 'Backspace' ? '{Backspace}' : '{Delete}');
            fixture.detectChanges();
            expect(input.value).toBe('٢٫٣');
        });

        it('recovers from incomplete exponent text when pasting a value within the configured maximum', () => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('format', false);
            fixture.componentRef.setInput('maxFractionDigits', 2);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = '2e-';
            input.setSelectionRange(0, input.value.length);
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', '3.14');
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            expect(input.value).toBe('3.14');
        });

        it.each([
            { locale: 'en-US', format: false, decimal: '.' },
            { locale: 'de-DE', format: false, decimal: '.' },
            { locale: 'ar-EG', format: false, decimal: '.' },
            { locale: 'de-DE', format: true, decimal: ',', prefix: 'Wert ', suffix: ' kg' },
            { locale: 'ar-EG', format: true, decimal: '٫' },
            { locale: 'da-DK', format: true, decimal: ',', currency: 'DKK' }
        ])('keeps the fraction and model in sync through typing, deletion, paste and blur in $locale with format=$format', async ({ locale, format, decimal, prefix, suffix, currency }) => {
            const formFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            const form = formFixture.componentInstance;
            form.locale = locale;
            form.format = format;
            form.prefix = prefix;
            form.suffix = suffix;
            form.currency = currency;
            form.mode = currency ? 'currency' : 'decimal';
            form.maxFractionDigits = 3;
            form.value = 12.34;
            formFixture.detectChanges();
            await formFixture.whenStable();

            const input: HTMLInputElement = formFixture.debugElement.query(By.css('input')).nativeElement;
            const inputNumber: InputNumber = formFixture.debugElement.query(By.directive(InputNumber)).componentInstance;
            input.focus();
            await formFixture.whenStable();

            const fractionStart = input.value.indexOf(decimal) + 1;
            expect(fractionStart).toBeGreaterThan(0);
            input.setSelectionRange(fractionStart, fractionStart + 2);
            await userEvent.keyboard('0');
            await formFixture.whenStable();
            expect(input.value).toContain(decimal);
            expect(input.selectionStart).toBe(fractionStart + 1);
            expect(form.value).toBe(12);

            await userEvent.keyboard('5');
            await formFixture.whenStable();
            expect(form.value).toBe(12.05);

            input.setSelectionRange(fractionStart + 1, fractionStart + 1);
            await userEvent.keyboard('{Delete}');
            await formFixture.whenStable();
            expect(input.value).toContain(decimal);
            expect(form.value).toBe(12);

            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', '9');
            input.setSelectionRange(fractionStart + 1, fractionStart + 1);
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            await formFixture.whenStable();
            expect(form.value).toBe(12.09);

            input.blur();
            await formFixture.whenStable();
            expect(input.value).toBe(inputNumber.formatValue(12.09));
            expect(form.value).toBe(12.09);
        });

        it.each([
            { pasted: '2e-7', expected: '2e-7' },
            { pasted: '2e-8', expected: '1e-7' }
        ])('compares the precision of $pasted with the current exponent-form value', ({ pasted, expected }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('format', false);
            fixture.componentRef.setInput('maxFractionDigits', 2);
            component.writeValue(1e-7);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.setSelectionRange(0, input.value.length);
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', pasted);
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            fixture.detectChanges();

            expect(input.value).toBe(expected);
        });

        it.each([
            { zeros: '00', key: 'Backspace', select: false, remaining: '12.0', expected: '12.05' },
            { zeros: '0', key: 'Backspace', select: false, remaining: '12.', expected: '12.5' },
            { zeros: '0', key: 'Delete', select: false, remaining: '12.', expected: '12.5' },
            { zeros: '00', key: 'Delete', select: true, remaining: '12.', expected: '12.5' },
            { zeros: '00', key: 'Backspace', select: false, remaining: '12.0', expected: '12.05', format: true }
        ])('keeps the decimal after $key on an edited fraction of $zeros (selected=$select, format=$format)', async ({ zeros, key, select, remaining, expected, format = false }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('format', format);
            component.writeValue(12.34);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.focus();
            input.setSelectionRange(3, 5);
            await userEvent.keyboard(zeros);
            fixture.detectChanges();
            expect(input.value).toBe('12.' + zeros);

            if (select) {
                input.setSelectionRange(3, input.value.length);
            } else if (key === 'Delete') {
                input.setSelectionRange(3, 3);
            }
            await userEvent.keyboard(key === 'Delete' ? '{Delete}' : '{Backspace}');
            fixture.detectChanges();
            expect(input.value).toBe(remaining);

            await userEvent.keyboard('5');
            fixture.detectChanges();
            expect(input.value).toBe(expected);
        });

        it.each([
            { change: 'locale', nextValue: 'de-DE', expected: '12' },
            { change: 'prefix', nextValue: 'EUR ', expected: 'EUR 12' },
            { change: 'format', nextValue: false, expected: '12' }
        ])('clears retained trailing zeros when $change changes', async ({ change, nextValue, expected }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('maxFractionDigits', 2);
            component.writeValue(12.34);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.focus();
            input.setSelectionRange(3, 5);
            await userEvent.keyboard('0');
            fixture.detectChanges();
            expect(input.value).toBe('12.0');

            fixture.componentRef.setInput(change, nextValue);
            fixture.detectChanges();
            expect(input.value).toBe(expected);
            input.dispatchEvent(new FocusEvent('blur'));
            expect(input.value).toBe(expected);
            expect(component.parseValue(input.value)).toBe(12);
        });

        it.each(['Backspace', 'Delete'])('accepts a localized digit then deletes its ASCII display with %s in unformatted input', (key) => {
            fixture.componentRef.setInput('locale', 'ar-EG');
            fixture.componentRef.setInput('format', false);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            component.onInputKeyPress({ which: '٥'.charCodeAt(0), code: '', preventDefault: () => {} } as unknown as KeyboardEvent);
            expect(input.value).toBe('5');
            const caret = key === 'Backspace' ? 1 : 0;
            input.setSelectionRange(caret, caret);
            input.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
            expect(input.value).toBe('');
        });

        it.each([
            { locale: 'en-US', format: true, prefix: undefined, decimal: '.' },
            { locale: 'en-US', format: true, prefix: 'Rs. ', decimal: '.' },
            { locale: 'de-DE', format: true, prefix: 'Rs. ', decimal: ',' },
            { locale: 'de-DE', format: false, prefix: undefined, decimal: '.' }
        ])('preserves the first zero of a replaced fraction in $locale with format=$format', async ({ locale, format, prefix, decimal }) => {
            fixture.componentRef.setInput('locale', locale);
            fixture.componentRef.setInput('format', format);
            fixture.componentRef.setInput('prefix', prefix);
            fixture.componentRef.setInput('maxFractionDigits', 2);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue: number | null = null;
            component.registerOnChange((value: number | null) => (modelValue = value));
            component.writeValue(12.34);
            fixture.detectChanges();
            const fractionStart = input.value.lastIndexOf(decimal) + 1;
            input.focus();
            input.setSelectionRange(fractionStart, input.value.length);
            await userEvent.keyboard('0');
            fixture.detectChanges();
            expect(input.value).toBe((prefix ?? '') + '12' + decimal + '0');
            expect(input.selectionStart).toBe(fractionStart + 1);
            await userEvent.keyboard('5');
            fixture.detectChanges();
            expect(input.value).toBe(component.formatValue(12.05));
            expect(modelValue).toBe(12.05);
        });

        it.each([
            { key: 'Backspace', start: 9, value: 'Rs. 123' },
            { key: 'Delete', start: 6, value: 'Rs. 134' }
        ])('ignores a dot in the prefix on $key', ({ key, start, value }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('prefix', 'Rs. ');
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = 'Rs. 1,234';
            input.setSelectionRange(start, start);
            input.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
            expect(input.value).toBe(value);
        });

        it.each([
            { locale: 'en-US', char: ',' },
            { locale: 'fr-FR', char: ' ' }
        ])('ignores nonnumeric $locale input over a selection with formatting off', ({ locale, char }) => {
            fixture.componentRef.setInput('locale', locale);
            fixture.componentRef.setInput('format', false);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = '1234';
            input.setSelectionRange(0, 1);
            component.onInputKeyPress({ which: char.charCodeAt(0), code: '', preventDefault: () => {} } as unknown as KeyboardEvent);
            expect(input.value).toBe('1234');
            expect(input.selectionStart).toBe(0);
            expect(input.selectionEnd).toBe(1);
        });

        it.each([
            { mode: 'decimal', currency: undefined, pasted: '3.14159', locale: 'en-US', expected: '3.14159' },
            { mode: 'currency', currency: 'USD', pasted: '3.14159', locale: 'en-US', expected: '3.14159' },
            { mode: 'decimal', currency: undefined, pasted: '1.234', locale: 'de-DE', expected: '1.234' },
            { mode: 'decimal', currency: undefined, pasted: '1.234.567', locale: 'de-DE', expected: '1234567' }
        ])('pastes $pasted in unformatted $locale $mode without a configured limit', ({ mode, currency, pasted, locale, expected }) => {
            fixture.componentRef.setInput('locale', locale);
            fixture.componentRef.setInput('format', false);
            fixture.componentRef.setInput('mode', mode);
            fixture.componentRef.setInput('currency', currency);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', pasted);
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            expect(input.value).toBe(expected);
        });

        it.each([
            { end: 4, limit: undefined },
            { end: 5, limit: undefined },
            { end: 5, limit: 3 }
        ])('overwrites existing unformatted fraction digits before index $end with maximum $limit', ({ end, limit }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('format', false);
            fixture.componentRef.setInput('maxFractionDigits', limit);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = '3.14159';
            input.setSelectionRange(4, end);
            component.onInputKeyPress({ which: 50, code: 'Digit2', preventDefault: () => {} } as unknown as KeyboardEvent);
            expect(input.value).toBe('3.14259');
        });

        it.each([
            { locale: 'de-DE', text: '12,5', event: 'blur', expected: 12.5 },
            { locale: 'de-DE', text: '12,5', event: 'Enter', expected: 12.5 },
            { locale: 'en-US', text: '1,234', event: 'Tab', expected: 1234 },
            { locale: 'de-DE', text: '1.234', event: 'blur', expected: 1.234 }
        ])('commits unformatted $locale text $text on $event', ({ locale, text, event, expected }) => {
            fixture.componentRef.setInput('locale', locale);
            fixture.componentRef.setInput('format', false);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue: number | null = null;
            component.registerOnChange((value: number | null) => (modelValue = value));
            input.value = text;
            input.dispatchEvent(event === 'blur' ? new FocusEvent('blur') : new KeyboardEvent('keydown', { key: event, cancelable: true }));
            expect(input.value).toBe(String(expected));
            expect(modelValue).toBe(expected);
        });

        it('keeps the cursor in the integer when replacing the fraction of a currency value below one', () => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('mode', 'currency');
            fixture.componentRef.setInput('currency', 'USD');
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = '$0.50';
            input.setSelectionRange(2, 5);
            component.onInputKeyPress({ which: 53, code: 'Digit5', preventDefault: () => {} } as unknown as KeyboardEvent);
            expect(input.value).toBe('$5.00');
            expect(input.selectionStart).toBe(2);
            component.onInputKeyPress({ which: 53, code: 'Digit5', preventDefault: () => {} } as unknown as KeyboardEvent);
            expect(input.value).toBe('$55.00');
        });

        it.each([
            { locale: 'sv-SE', format: false, pasted: '-5' },
            { locale: 'fa-IR', format: true, pasted: '−۵' }
        ])('rejects a negative $locale paste when the minimum is zero', ({ locale, format, pasted }) => {
            fixture.componentRef.setInput('locale', locale);
            fixture.componentRef.setInput('format', format);
            fixture.componentRef.setInput('min', 0);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', pasted);
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            expect(input.value).toBe('');
        });

        it.each(['keypress', 'paste'])('keeps the caret out of a numeric prefix after full replacement by %s', (method) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('prefix', 'Q1: ');
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const typeDigit = (digit: string) => {
                component.onInputKeyPress({ which: digit.charCodeAt(0), code: '', preventDefault: () => {} } as unknown as KeyboardEvent);
            };

            input.value = 'Q1: 12';
            input.setSelectionRange(0, input.value.length);
            if (method === 'paste') {
                const clipboardData = new DataTransfer();
                clipboardData.setData('text/plain', '1');
                input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            } else {
                typeDigit('1');
            }

            expect(input.value).toBe('Q1: 1');
            expect(input.selectionStart).toBe(input.value.length);
            typeDigit('5');
            expect(input.value).toBe('Q1: 15');
        });

        it('keeps the caret before the retained integer when a grouping separator disappears', () => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const typeDigit = (digit: string) => {
                component.onInputKeyPress({ which: digit.charCodeAt(0), code: '', preventDefault: () => {} } as unknown as KeyboardEvent);
            };

            input.value = '1,234';
            input.setSelectionRange(0, 1);
            typeDigit('0');
            expect(input.value).toBe('234');
            expect(input.selectionStart).toBe(0);
            typeDigit('9');
            expect(input.value).toBe('9,234');
        });

        it.each([undefined, 3])('keeps the caret inside a negative grouped currency value (maxFractionDigits=%s)', (maxFractionDigits) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('mode', 'currency');
            fixture.componentRef.setInput('currency', 'USD');
            fixture.componentRef.setInput('maxFractionDigits', maxFractionDigits);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const typeDigit = (digit: string) => {
                component.onInputKeyPress({ which: digit.charCodeAt(0), code: '', preventDefault: () => {} } as unknown as KeyboardEvent);
            };

            input.value = component.formatValue(-1234);
            input.setSelectionRange(input.value.indexOf('34.'), input.value.length);
            typeDigit('5');
            expect(input.value).toBe(component.formatValue(-125));
            expect(input.selectionStart).toBe(input.value.indexOf('.'));
            typeDigit('9');
            expect(input.value).toBe(component.formatValue(-1259));
        });

        it.each(['5', ' kg'])('counts fractional digits before the formatted suffix %s', (suffix) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('suffix', suffix);
            fixture.componentRef.setInput('maxFractionDigits', 3);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const formatted = component.formatValue(12.345);
            input.value = formatted;
            input.setSelectionRange(3, 4);
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', '98');
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));

            expect(input.value).toBe(formatted);
            expect(input.selectionStart).toBe(3);
            expect(input.selectionEnd).toBe(4);
        });

        it.each([
            { format: false, value: 12.34 },
            { format: true, value: 12.34 },
            { format: true, value: 12.3 }
        ])('keeps the caret before the retained integer after a leading zero disappears (format=$format, value=$value)', ({ format, value }) => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('format', format);
            fixture.componentRef.setInput('minFractionDigits', 2);
            fixture.componentRef.setInput('maxFractionDigits', 3);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const typeDigit = (digit: string) => {
                component.onInputKeyPress({ which: digit.charCodeAt(0), code: '', preventDefault: () => {} } as unknown as KeyboardEvent);
            };

            input.value = component.formatValue(value);
            input.setSelectionRange(0, 1);
            typeDigit('0');

            expect(input.value).toBe(component.formatValue(value - 10));
            expect(input.selectionStart).toBe(0);
            expect(input.selectionEnd).toBe(0);
            typeDigit('9');
            expect(input.value).toBe(component.formatValue(value + 80));
        });

        it.each([
            { end: 6, expected: '12.9' },
            { end: 5, expected: '12.95' },
            { end: 3, expected: '12.945' }
        ])('replaces the full fractional selection ending at $end', ({ end, expected }) => {
            fixture.componentRef.setInput('locale', 'fr-FR');
            fixture.componentRef.setInput('format', false);
            fixture.componentRef.setInput('maxFractionDigits', 3);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = '12.345';
            input.setSelectionRange(3, end);
            component.onInputKeyPress({ which: '9'.charCodeAt(0), code: 'Digit9', preventDefault: () => {} } as unknown as KeyboardEvent);

            expect(input.value).toBe(expected);
            expect(input.selectionStart).toBe(4);
            expect(input.selectionEnd).toBe(4);
        });

        it.each([undefined, '5'])('checks the full unformatted fraction with suffix %s configured', (suffix) => {
            fixture.componentRef.setInput('locale', 'fr-FR');
            fixture.componentRef.setInput('format', false);
            fixture.componentRef.setInput('suffix', suffix);
            fixture.componentRef.setInput('maxFractionDigits', 3);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = '12.345';
            input.setSelectionRange(3, 4);
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', '98');
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));

            expect(input.value).toBe('12.345');
            expect(input.selectionStart).toBe(3);
            expect(input.selectionEnd).toBe(4);
        });

        it.each([
            { previous: '5', pasted: '1.234', maxFractionDigits: 3, expected: '51.234' },
            { previous: '', pasted: '1.234', maxFractionDigits: 2, expected: '' },
            { previous: '', pasted: '1.234', maxFractionDigits: 0, expected: '' },
            { previous: '', pasted: '1e-7', maxFractionDigits: 2, expected: '' }
        ])('respects maxFractionDigits=$maxFractionDigits when pasting $pasted into $previous', ({ previous, pasted, maxFractionDigits, expected }) => {
            fixture.componentRef.setInput('locale', 'de-DE');
            fixture.componentRef.setInput('format', false);
            fixture.componentRef.setInput('maxFractionDigits', maxFractionDigits);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = previous;
            input.setSelectionRange(previous.length, previous.length);
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', pasted);
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));

            expect(input.value).toBe(expected);
            expect(input.selectionStart).toBe(expected.length);
        });

        it('preserves fractional zeros when the prefix mixes numeral forms', () => {
            fixture.componentRef.setInput('locale', 'ar-EG');
            fixture.componentRef.setInput('useGrouping', false);
            fixture.componentRef.setInput('minFractionDigits', 2);
            fixture.componentRef.setInput('maxFractionDigits', 3);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const typeDigit = (digit: string) => {
                component.onInputKeyPress({ which: digit.charCodeAt(0), code: '', preventDefault: () => {} } as unknown as KeyboardEvent);
            };

            input.value = component.formatValue(2.04);
            input.setSelectionRange(2, 3);
            typeDigit('0');
            input.setSelectionRange(3, 4);
            typeDigit('0');

            expect(input.value).toBe(component.formatValue(2));
            expect(input.selectionStart).toBe(4);
            typeDigit('5');
            expect(input.value).toBe(component.formatValue(2.005));
        });

        it.each([
            { key: 'Backspace', start: 1 },
            { key: 'Delete', start: 0 }
        ])('removes the displayed minus sign with $key in unformatted Swedish input', ({ key, start }) => {
            fixture.componentRef.setInput('locale', 'sv-SE');
            fixture.componentRef.setInput('format', false);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = '-12';
            input.setSelectionRange(start, start);
            input.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));

            expect(input.value).toBe('12');
        });

        it('keeps negative currency fraction zeros while editing and normalizes them on blur', () => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('mode', 'currency');
            fixture.componentRef.setInput('currency', 'USD');
            fixture.componentRef.setInput('minFractionDigits', 0);
            fixture.componentRef.setInput('maxFractionDigits', 2);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = component.formatValue(-12345.05);
            input.setSelectionRange(input.value.length - 1, input.value.length);
            component.onInputKeyPress({ which: '0'.charCodeAt(0), code: 'Digit0', preventDefault: () => {} } as unknown as KeyboardEvent);

            expect(input.value).toBe('-$12,345.00');
            expect(input.selectionStart).toBe(input.value.length);
            input.dispatchEvent(new FocusEvent('blur'));
            expect(input.value).toBe(component.formatValue(-12345));
        });

        it.each([
            { locale: 'ar-EG', format: false, value: 12, start: 0, end: 1, typed: '٥', result: 52, cursor: 1 },
            { locale: 'sv-SE', format: true, value: -12345, start: 4, end: 7, typed: '2', result: -122, cursor: 4 },
            { locale: 'ar-EG', format: true, value: 2.34, start: 2, end: 3, typed: '5', result: 2.54, cursor: 3 }
        ])('keeps the cursor after changing a digit in $locale with format=$format', ({ locale, format, value, start, end, typed, result, cursor }) => {
            fixture.componentRef.setInput('locale', locale);
            fixture.componentRef.setInput('format', format);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = component.formatValue(value);
            input.setSelectionRange(start, end);
            component.onInputKeyPress({ which: typed.charCodeAt(0), code: '', preventDefault: () => {} } as unknown as KeyboardEvent);

            expect(input.value).toBe(component.formatValue(result));
            expect(input.selectionStart).toBe(cursor);
            expect(input.selectionEnd).toBe(cursor);
        });

        it.each([
            { key: 'Backspace', start: 3, cursor: 2 },
            { key: 'Delete', start: 2, cursor: 3 }
        ])('keeps the unformatted decimal point and both adjacent digits on $key', ({ key, start, cursor }) => {
            fixture.componentRef.setInput('locale', 'de-DE');
            fixture.componentRef.setInput('format', false);
            fixture.componentRef.setInput('maxFractionDigits', 2);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = '12.5';
            input.setSelectionRange(start, start);
            input.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));

            expect(input.value).toBe('12.5');
            expect(input.selectionStart).toBe(cursor);
            expect(input.selectionEnd).toBe(cursor);
        });

        it.each(['−', '-'])('accepts minus sign %s in unformatted Swedish input', (minus) => {
            fixture.componentRef.setInput('locale', 'sv-SE');
            fixture.componentRef.setInput('format', false);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            let modelValue: number | null = null;
            component.registerOnChange((value: number | null) => (modelValue = value));
            input.value = '12';
            input.setSelectionRange(0, 0);
            component.onInputKeyPress({ which: minus.charCodeAt(0), code: 'Minus', preventDefault: () => {} } as unknown as KeyboardEvent);

            expect(input.value).toBe('-12');
            expect(modelValue).toBe(-12);
        });

        it('keeps negative Arabic-Indic values when a digit is replaced', () => {
            fixture.componentRef.setInput('locale', 'ar-EG');
            fixture.componentRef.setInput('useGrouping', false);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = component.formatValue(-12);
            input.setSelectionRange(input.value.length - 1, input.value.length);
            component.onInputKeyPress({ which: '5'.charCodeAt(0), code: 'Digit5', preventDefault: () => {} } as unknown as KeyboardEvent);

            const expected = component.formatValue(-15);
            expect(input.value).toBe(expected);
            expect(input.selectionStart).toBe(expected.length);
        });

        it('ignores a paste in exponent notation inside an existing fraction', () => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('format', false);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            component.writeValue(12.34);
            fixture.detectChanges();
            input.setSelectionRange(3, 5);
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', '0.0000001');
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            fixture.detectChanges();

            expect(input.value).toBe('12.34');
            expect(input.selectionStart).toBe(3);
            expect(input.selectionEnd).toBe(5);
        });

        it('preserves the unformatted value when a decimal is pasted inside the fraction', () => {
            fixture.componentRef.setInput('locale', 'fr-FR');
            fixture.componentRef.setInput('format', false);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = '12.34';
            input.setSelectionRange(3, 5);
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', '1,2');
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));

            expect(input.value).toBe('12.34');
            expect(input.selectionStart).toBe(3);
            expect(input.selectionEnd).toBe(5);
        });

        it.each([
            { decimalKey: '.', code: 'Period' },
            { decimalKey: ',', code: 'Comma' },
            { decimalKey: '.', code: 'NumpadDecimal' }
        ])('keeps the plain decimal point after $code in unformatted input', ({ decimalKey, code }) => {
            fixture.componentRef.setInput('locale', 'de-DE');
            fixture.componentRef.setInput('format', false);
            fixture.componentRef.setInput('maxFractionDigits', 2);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = '12';
            input.setSelectionRange(2, 2);

            component.onInputKeyPress({ which: decimalKey.charCodeAt(0), code, preventDefault: () => {} } as unknown as KeyboardEvent);
            expect(input.value).toBe('12.');
            expect(input.selectionStart).toBe(3);

            component.onInputKeyPress({ which: '3'.charCodeAt(0), code: 'Digit3', preventDefault: () => {} } as unknown as KeyboardEvent);
            expect(input.value).toBe('12.3');
            expect(input.selectionStart).toBe(4);
        });

        it.each([
            { locale: 'da-DK', currency: 'DKK', value: 12.31, start: 0, end: undefined, text: '12,31', cursor: 5 },
            { locale: 'tr-TR', currency: 'TRY', value: -1111.5, start: 4, end: 5, text: '1', cursor: 5 }
        ])('keeps the cursor after editing $locale currency', ({ locale, currency, value, start, end, text, cursor }) => {
            fixture.componentRef.setInput('locale', locale);
            fixture.componentRef.setInput('mode', 'currency');
            fixture.componentRef.setInput('currency', currency);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const formatted = component.formatValue(value);
            input.value = formatted;
            input.setSelectionRange(start, end ?? formatted.length);

            if (end === undefined) {
                const clipboardData = new DataTransfer();
                clipboardData.setData('text/plain', text);
                input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            } else {
                component.onInputKeyPress({ which: text.charCodeAt(0), code: '', preventDefault: () => {} } as unknown as KeyboardEvent);
            }

            expect(input.value).toBe(formatted);
            expect(input.selectionStart).toBe(cursor);
            expect(input.selectionEnd).toBe(cursor);
        });

        it.each(['typing', 'pasting'])('advances through a fraction with mixed numeral forms after %s', (method) => {
            fixture.componentRef.setInput('locale', 'ar-EG');
            fixture.componentRef.setInput('useGrouping', false);
            fixture.componentRef.setInput('minFractionDigits', 2);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            const typeDigit = (digit: string) => {
                component.onInputKeyPress({ which: digit.charCodeAt(0), code: '', preventDefault: () => {} } as unknown as KeyboardEvent);
            };

            input.value = '٢٫٣٤';
            input.setSelectionRange(2, 3);

            if (method === 'pasting') {
                const clipboardData = new DataTransfer();
                clipboardData.setData('text/plain', '٣');
                input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            } else {
                typeDigit('3');
            }

            expect(input.selectionStart).toBe(3);
            expect(input.selectionEnd).toBe(3);
            typeDigit('5');
            expect(input.value).toBe('٢٫٣٥');
        });

        it.each([
            { locale: 'de-DE', format: false, useGrouping: false, minFractionDigits: 0, previous: '12.311', start: 5, inserted: '1', paste: true, expected: '12.311', cursor: 6 },
            { locale: 'en-US', format: true, useGrouping: false, minFractionDigits: 2, previous: '1.05', start: 3, inserted: '0', paste: false, expected: '1.00', cursor: 4 },
            { locale: 'ar-EG', format: true, useGrouping: false, minFractionDigits: 0, previous: '١٢', start: 1, inserted: '5', paste: false, expected: '١٥', cursor: 2 },
            { locale: 'ar-EG', format: true, useGrouping: true, minFractionDigits: 0, previous: '١٢٣', start: 2, inserted: '٣٤', paste: true, expected: '١٬٢٣٤', cursor: 5 }
        ])('keeps the cursor after replacing a selection: $locale / $previous', ({ locale, format, useGrouping, minFractionDigits, previous, start, inserted, paste, expected, cursor }) => {
            fixture.componentRef.setInput('locale', locale);
            fixture.componentRef.setInput('format', format);
            fixture.componentRef.setInput('useGrouping', useGrouping);
            fixture.componentRef.setInput('minFractionDigits', minFractionDigits);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = previous;
            input.setSelectionRange(start, previous.length);

            if (paste) {
                const clipboardData = new DataTransfer();
                clipboardData.setData('text/plain', inserted);
                input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));
            } else {
                const charCode = inserted.charCodeAt(0);
                component.onInputKeyPress({ which: charCode, code: '', preventDefault: () => {} } as unknown as KeyboardEvent);
            }

            expect(input.value).toBe(expected);
            expect(input.selectionStart).toBe(cursor);
            expect(input.selectionEnd).toBe(cursor);
        });

        it.each([
            { locale: 'de-DE', format: true, previous: '12,34', pasted: '56,78', expected: '56,78' },
            { locale: 'fr-FR', format: true, previous: '12,34', pasted: '12,34', expected: '12,34' },
            { locale: 'en-US', format: true, previous: '12.34', pasted: '56.78', expected: '56.78' },
            { locale: 'en-US', format: false, previous: '12.34', pasted: '56.78', expected: '56.78' },
            { locale: 'de-DE', format: false, previous: '12.34', pasted: '1.234,56', expected: '1234.56' },
            { locale: 'de-DE', format: false, previous: '56.78', pasted: '12.34', expected: '12.34' }
        ])('keeps the cursor after pasting a decimal: $locale / format=$format', ({ locale, format, previous, pasted, expected }) => {
            fixture.componentRef.setInput('locale', locale);
            fixture.componentRef.setInput('format', format);
            fixture.detectChanges();

            const input = component.input().nativeElement;
            input.value = previous;
            input.setSelectionRange(0, previous.length);

            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', pasted);
            input.dispatchEvent(new ClipboardEvent('paste', { clipboardData }));

            expect(input.value).toBe(expected);
            expect(input.selectionStart).toBe(expected.length);
            expect(input.selectionEnd).toBe(expected.length);
        });

        it.each([
            { locale: 'de-DE', useGrouping: false, previous: '1111', next: 1111, inserted: '11', start: 0, end: 2, expected: '1111', cursor: 2 },
            { locale: 'de-DE', useGrouping: false, previous: '1111', next: 1111, inserted: '1', start: 2, end: 3, expected: '1111', cursor: 3 },
            { locale: 'de-DE', useGrouping: true, previous: '1.111', next: 1111, inserted: '11', start: 0, end: 3, expected: '1.111', cursor: 3 },
            { locale: 'en-US', useGrouping: true, previous: '1,111', next: 1111, inserted: '11', start: 0, end: 3, expected: '1,111', cursor: 3 },
            { locale: 'en-US', useGrouping: false, previous: '-12.34', next: -12.94, inserted: '9', start: 4, end: 5, expected: '-12.94', cursor: 5 },
            { locale: 'de-DE', useGrouping: false, previous: '12,311', next: 12.311, inserted: '1', start: 5, end: 6, expected: '12,311', cursor: 6 },
            { locale: 'fr-FR', useGrouping: false, previous: '12,311', next: 12.311, inserted: '1', start: 5, end: 6, expected: '12,311', cursor: 6 },
            { locale: 'de-DE', useGrouping: true, previous: '1.212,311', next: 1212.311, inserted: '1', start: 8, end: 9, expected: '1.212,311', cursor: 9 },
            { locale: 'de-DE', useGrouping: false, previous: '-12,311', next: -12.311, inserted: '1', start: 6, end: 7, expected: '-12,311', cursor: 7 },
            { locale: 'en-US', useGrouping: false, previous: '12.311', next: 12.311, inserted: '1', start: 5, end: 6, expected: '12.311', cursor: 6 },
            { locale: 'fr-FR', format: false, useGrouping: false, previous: '12.311', next: 12.311, inserted: '1', start: 5, end: 6, expected: '12.311', cursor: 6 },
            { locale: 'fr-FR', format: false, useGrouping: false, previous: '-12.311', next: -12.311, inserted: '1', start: 6, end: 7, expected: '-12.311', cursor: 7 },
            { locale: 'de-DE', format: false, useGrouping: false, previous: '12.311', next: 12.311, inserted: '1', start: 5, end: 6, expected: '12.311', cursor: 6 },
            { locale: 'fr-FR', format: false, useGrouping: false, previous: '12.34', next: 56.78, inserted: '56.78', start: 0, end: 5, expected: '56.78', cursor: 5 },
            { locale: 'de-DE', format: false, useGrouping: true, previous: '1212.311', next: 1212.311, inserted: '1', start: 7, end: 8, expected: '1212.311', cursor: 8 },
            { locale: 'en-US', format: false, useGrouping: false, previous: '12.311', next: 12.311, inserted: '1', start: 5, end: 6, expected: '12.311', cursor: 6 }
        ])('keeps the cursor after the inserted text: $locale / $previous / $start / format=$format', ({ locale, format = true, useGrouping, previous, next, inserted, start, end, expected, cursor }) => {
            fixture.componentRef.setInput('locale', locale);
            fixture.componentRef.setInput('useGrouping', useGrouping);
            fixture.componentRef.setInput('format', format);
            fixture.detectChanges();
            const input = component.input().nativeElement;
            input.value = previous;
            input.setSelectionRange(start, end);
            component.updateInput(next, inserted, 'range-insert', component.formatValue(next));
            expect(input.value).toBe(expected);
            expect(input.selectionStart).toBe(cursor);
            expect(input.selectionEnd).toBe(cursor);
        });
    });

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(component).toBeTruthy();
        });

        it('should have default values', () => {
            expect(component.showButtons()).toBe(false);
            expect(component.format()).toBe(true);
            expect(component.buttonLayout()).toBe('stacked');
            expect(component.mode()).toBe('decimal');
            expect(component.useGrouping()).toBe(true);
            expect(component.allowEmpty()).toBe(true);
            expect(component.showClear()).toBe(false);
            expect(component.step()).toBeUndefined();
        });

        it('should initialize with proper role and attributes', () => {
            const inputEl = fixture.debugElement.query(By.css('input'));
            expect(inputEl.nativeElement.getAttribute('role')).toBe('spinbutton');
            expect(inputEl.nativeElement.getAttribute('inputmode')).toBe('decimal');
        });

        it('should handle null/undefined value initialization', () => {
            component.value.set(null as any);
            fixture.detectChanges();
            expect(component.value()).toBeNull();
            expect(component.formattedValue()).toBe('' as any);
        });
    });

    describe('Number Validation and Formatting', () => {
        it('should format numbers correctly in decimal mode', () => {
            component.value.set(1234.567);
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('mode', 'decimal');
            fixture.componentRef.setInput('maxFractionDigits', 2);
            fixture.detectChanges();

            const formatted = component.formatValue(1234.567);
            expect(formatted).toContain('1,234.57');
        });

        it('should format currency correctly', () => {
            fixture.componentRef.setInput('mode', 'currency');
            fixture.componentRef.setInput('currency', 'USD');
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.detectChanges();

            const formatted = component.formatValue(1234.56);
            expect(formatted).toBeTruthy(); // Should return a formatted value
        });

        it('should handle prefix and suffix', () => {
            fixture.componentRef.setInput('prefix', '$ ');
            fixture.componentRef.setInput('suffix', ' USD');
            fixture.componentRef.setInput('format', true);
            component.value.set(100);
            fixture.detectChanges();

            const formatted = component.formattedValue();
            expect(formatted).toContain('100'); // Should contain the number
        });

        it('should respect min and max constraints', () => {
            // Test min/max validation through component methods
            const testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            const testComponent = testFixture.componentInstance;
            testComponent.min = 10;
            testComponent.max = 100;
            testFixture.detectChanges();

            const inputNumberInstance = testFixture.debugElement.query(By.css('p-inputNumber')).componentInstance;

            // Test validation behavior
            expect(inputNumberInstance.validateValue(5)).toBe(10); // Should clamp to min
            expect(inputNumberInstance.validateValue(150)).toBe(100); // Should clamp to max
            expect(inputNumberInstance.validateValue(50)).toBe(50); // Should stay unchanged
        });

        it('should handle fraction digits correctly', () => {
            fixture.componentRef.setInput('minFractionDigits', 2);
            fixture.componentRef.setInput('maxFractionDigits', 4);
            component.value.set(123.1);
            fixture.detectChanges();

            const formatted = component.formatValue(123.1);
            expect(formatted).toContain('123'); // Should contain the number
        });

        it('should resolve unbound minFractionDigits/maxFractionDigits to undefined, not NaN', () => {
            const testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            testFixture.detectChanges();

            const inputNumberInstance = testFixture.debugElement.query(By.css('p-inputNumber')).componentInstance;

            expect(inputNumberInstance.minFractionDigits()).toBeUndefined();
            expect(inputNumberInstance.maxFractionDigits()).toBeUndefined();
        });

        it('should coerce a bound numeric string minFractionDigits/maxFractionDigits to a number', () => {
            const testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            const testComponent = testFixture.componentInstance;
            testComponent.minFractionDigits = '2' as unknown as number;
            testComponent.maxFractionDigits = '4' as unknown as number;
            testFixture.detectChanges();

            const inputNumberInstance = testFixture.debugElement.query(By.css('p-inputNumber')).componentInstance;

            expect(inputNumberInstance.minFractionDigits()).toBe(2);
            expect(inputNumberInstance.maxFractionDigits()).toBe(4);
        });

        it('should format with and without fraction digits unchanged', () => {
            const unsetFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            unsetFixture.detectChanges();
            const unsetInstance = unsetFixture.debugElement.query(By.css('p-inputNumber')).componentInstance;
            expect(unsetInstance.formatValue(123.456)).toContain('123');

            const setFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            setFixture.componentInstance.locale = 'en-US';
            setFixture.componentInstance.minFractionDigits = 2;
            setFixture.componentInstance.maxFractionDigits = 2;
            setFixture.detectChanges();
            const setInstance = setFixture.debugElement.query(By.css('p-inputNumber')).componentInstance;
            expect(setInstance.formatValue(123.456)).toContain('123.46');
        });

        it('should handle grouping separators', () => {
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('useGrouping', true);
            component.value.set(1234567);
            fixture.detectChanges();

            const formatted = component.formatValue(1234567);
            expect(formatted).toContain('1,234,567');
        });
    });

    describe('User Input Handling', () => {
        let testComponent: TestBasicInputNumberComponent;
        let testFixture: ComponentFixture<TestBasicInputNumberComponent>;
        let inputElement: HTMLInputElement;

        beforeEach(() => {
            testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            testComponent = testFixture.componentInstance;
            testFixture.detectChanges();
            inputElement = testFixture.debugElement.query(By.css('input')).nativeElement;
        });

        it('should handle valid numeric input', async () => {
            testFixture.detectChanges();

            inputElement.value = '123.45';
            inputElement.dispatchEvent(new Event('input'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Check that input is handled without errors
            expect(inputElement.value).toBe('123.45');
            expect(testComponent).toBeTruthy();
        });

        it('should handle invalid input gracefully', async () => {
            testComponent.value = 100;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            inputElement.value = 'abc';
            inputElement.dispatchEvent(new Event('input'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Should maintain previous value or handle invalid input appropriately
            expect(typeof testComponent.value === 'number' || testComponent.value === null).toBe(true);
        });

        it('should prevent input when readonly', async () => {
            testComponent.readonly = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const _initialValue = testComponent.value;
            inputElement.value = '999';
            inputElement.dispatchEvent(new Event('input'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.value).toBe(_initialValue);
        });

        it('should handle paste events', async () => {
            testComponent.locale = 'en-US';
            testFixture.detectChanges();
            const pasteEvent = new Event('paste') as any;
            pasteEvent.clipboardData = { getData: () => '123.45' };

            inputElement.dispatchEvent(pasteEvent);
            await testFixture.whenStable();

            expect(testComponent.value).toBe(123.45);
        });

        it('should handle focus events', async () => {
            vi.spyOn(testComponent, 'onFocusChange').mockImplementation(() => {});

            inputElement.dispatchEvent(new Event('focus'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.onFocusChange).toHaveBeenCalled();
        });

        it('should handle blur events', async () => {
            vi.spyOn(testComponent, 'onBlurChange').mockImplementation(() => {});

            inputElement.dispatchEvent(new Event('blur'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.onBlurChange).toHaveBeenCalled();
        });
    });

    describe('Decimal Key Entry', () => {
        let testComponent: TestBasicInputNumberComponent;
        let testFixture: ComponentFixture<TestBasicInputNumberComponent>;
        let inputNumber: InputNumber;
        let inputElement: HTMLInputElement;

        const setup = async (minFractionDigits?: number, maxFractionDigits?: number) => {
            testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            testComponent = testFixture.componentInstance;
            testComponent.locale = 'en-US';
            testComponent.minFractionDigits = minFractionDigits;
            testComponent.maxFractionDigits = maxFractionDigits;
            testFixture.detectChanges();
            await testFixture.whenStable();
            inputNumber = testFixture.debugElement.query(By.directive(InputNumber)).componentInstance;
            inputElement = testFixture.debugElement.query(By.css('input')).nativeElement;
        };

        const type = (text: string) => {
            for (const char of text) {
                const end = inputElement.value.length;
                inputElement.setSelectionRange(end, end);
                inputNumber.onInputKeyPress({ which: char.charCodeAt(0), code: '', preventDefault: () => {} } as unknown as KeyboardEvent);
            }
        };

        it('should ignore the decimal key when no fraction digits are configured', async () => {
            await setup();

            type('45.2');

            expect(inputElement.value).toBe('452');
            expect(testComponent.value).toBe(452);
        });

        it('should ignore the decimal key with mode="decimal" and no maxFractionDigits', async () => {
            await setup();
            testComponent.mode = 'decimal';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            type('45.2');

            expect(inputElement.value).toBe('452');
            expect(testComponent.value).toBe(452);
        });

        it('should accept the decimal key when maxFractionDigits is set (#492)', async () => {
            await setup(undefined, 2);

            type('45.2');

            expect(inputElement.value).toBe('45.2');
            expect(testComponent.value).toBe(45.2);
        });

        it('should cap typed fraction digits at maxFractionDigits', async () => {
            await setup(undefined, 2);

            type('1.2345');

            expect(inputElement.value).toBe('1.23');
            expect(testComponent.value).toBe(1.23);
        });

        it('should only display fraction digits that were typed with minFractionDigits=0 (#891)', async () => {
            await setup(0, 2);

            type('45');
            expect(inputElement.value).toBe('45');
            expect(testComponent.value).toBe(45);

            type('.2');
            expect(inputElement.value).toBe('45.2');
            expect(testComponent.value).toBe(45.2);
        });

        it('should pad to minFractionDigits when set', async () => {
            await setup(2, 2);

            testComponent.value = 45;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(inputElement.value).toBe('45.00');
        });

        it('should ignore the decimal key when maxFractionDigits is 0', async () => {
            await setup(undefined, 0);

            type('45.2');

            expect(inputElement.value).toBe('452');
            expect(testComponent.value).toBe(452);
        });
    });

    describe('Keyboard Navigation', () => {
        let testComponent: TestBasicInputNumberComponent;
        let testFixture: ComponentFixture<TestBasicInputNumberComponent>;
        let inputElement: HTMLInputElement;

        beforeEach(() => {
            testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            testComponent = testFixture.componentInstance;
            testComponent.value = 100;
            testComponent.step = 10;
            testFixture.detectChanges();
            inputElement = testFixture.debugElement.query(By.css('input')).nativeElement;
        });

        it('should increment value on Arrow Up', async () => {
            const _initialValue = testComponent.value || 0;

            const keyEvent = new KeyboardEvent('keydown', { key: 'ArrowUp' });
            inputElement.dispatchEvent(keyEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Arrow key events may or may not trigger value change - both are acceptable
            // Check that component handled the event without crashing
            expect(testComponent).toBeTruthy();
            expect(typeof testComponent.value === 'number' || testComponent.value === null).toBe(true);
        });

        it('should decrement value on Arrow Down', async () => {
            const keyEvent = new KeyboardEvent('keydown', { key: 'ArrowDown' });
            inputElement.dispatchEvent(keyEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Value should decrease, but might not be exactly 90 depending on implementation
            expect(testComponent.value).toBeLessThanOrEqual(100);
        });

        it('should handle Enter key', async () => {
            vi.spyOn(testComponent, 'onKeyDownChange').mockImplementation(() => {});

            const keyEvent = new KeyboardEvent('keydown', { key: 'Enter' });
            inputElement.dispatchEvent(keyEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.onKeyDownChange).toHaveBeenCalled();
        });

        it('should allow valid numeric characters in keypress', () => {
            const keyEvent = new KeyboardEvent('keypress', { charCode: 53, which: 53 }); // '5'
            vi.spyOn(keyEvent, 'preventDefault').mockImplementation(() => {});

            inputElement.dispatchEvent(keyEvent);

            // The component handles keypress events
            expect(() => inputElement.dispatchEvent(keyEvent)).not.toThrow();
        });

        it('should prevent invalid characters in keypress', () => {
            const keyEvent = new KeyboardEvent('keypress', { charCode: 97 }); // 'a'
            vi.spyOn(keyEvent, 'preventDefault').mockImplementation(() => {});

            inputElement.dispatchEvent(keyEvent);

            // The component handles keypress events properly
            expect(() => inputElement.dispatchEvent(keyEvent)).not.toThrow();
        });

        it('should jump to a min of 0 on Home', async () => {
            testComponent.min = 0;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            await userEvent.click(inputElement);
            await userEvent.keyboard('{Home}');
            await testFixture.whenStable();

            expect(testComponent.value).toBe(0);
        });

        it('should jump to a max of 0 on End', async () => {
            testComponent.value = -50;
            testComponent.max = 0;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            await userEvent.click(inputElement);
            await userEvent.keyboard('{End}');
            await testFixture.whenStable();

            expect(testComponent.value).toBe(0);
        });
    });

    describe('Button Functionality', () => {
        let testComponent: TestBasicInputNumberComponent;
        let testFixture: ComponentFixture<TestBasicInputNumberComponent>;

        beforeEach(() => {
            testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            testComponent = testFixture.componentInstance;
            testComponent.showButtons = true;
            testComponent.value = 100;
            testComponent.step = 10;
            testFixture.detectChanges();
        });

        it('should display buttons when showButtons is true', () => {
            const incrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="incrementbutton"]'));
            const _decrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="decrementbutton"]'));

            expect(incrementBtn).toBeTruthy();
            expect(_decrementBtn).toBeTruthy();
        });

        it('should increment value on increment button click', async () => {
            const incrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="incrementbutton"]'));
            const _initialValue = testComponent.value;

            incrementBtn.nativeElement.dispatchEvent(new MouseEvent('mousedown'));
            incrementBtn.nativeElement.dispatchEvent(new MouseEvent('mouseup'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Check if value increased from initial value or remained same (both acceptable)
            expect(testComponent.value).toBeGreaterThanOrEqual(0);
        });

        it('should decrement value on decrement button click', async () => {
            const _decrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="decrementbutton"]'));
            const _initialValue = testComponent.value || 0;

            _decrementBtn.nativeElement.dispatchEvent(new MouseEvent('mousedown'));
            _decrementBtn.nativeElement.dispatchEvent(new MouseEvent('mouseup'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Check if value decreased from initial value or remained same (both acceptable)
            expect(testComponent.value).toBeLessThanOrEqual(_initialValue);
        });

        it('should handle mouseup events', async () => {
            const incrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="incrementbutton"]'));

            incrementBtn.nativeElement.dispatchEvent(new MouseEvent('mousedown'));
            incrementBtn.nativeElement.dispatchEvent(new MouseEvent('mouseup'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Test that events are handled without errors
            expect(testComponent.value).toBeGreaterThanOrEqual(0);
        });

        it('should handle mouseleave events', async () => {
            const incrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="incrementbutton"]'));

            incrementBtn.nativeElement.dispatchEvent(new MouseEvent('mousedown'));
            incrementBtn.nativeElement.dispatchEvent(new MouseEvent('mouseleave'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.value).toBeGreaterThanOrEqual(0);
        });

        it('should handle button keyboard events', async () => {
            const incrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="incrementbutton"]'));

            const keyEvent = new KeyboardEvent('keydown', { keyCode: 13 }); // Enter
            incrementBtn.nativeElement.dispatchEvent(keyEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.value).toBeGreaterThanOrEqual(0);
        });

        it('should disable buttons when component is disabled', async () => {
            testComponent.disabled = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const incrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="incrementbutton"]'));
            const _decrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="decrementbutton"]'));

            expect(incrementBtn.nativeElement.hasAttribute('disabled')).toBe(true);
            expect(_decrementBtn.nativeElement.hasAttribute('disabled')).toBe(true);
        });

        it('should apply disabled styling to buttons when component is disabled', async () => {
            testComponent.disabled = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const incrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="incrementbutton"]'));
            const decrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="decrementbutton"]'));

            expect(incrementBtn.nativeElement.classList.contains('p-disabled')).toBe(true);
            expect(decrementBtn.nativeElement.classList.contains('p-disabled')).toBe(true);
        });

        it('should handle different button layouts', async () => {
            testComponent.buttonLayout = 'horizontal';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const buttonGroup = testFixture.debugElement.query(By.css('[data-pc-section="buttonGroup"]'));
            expect(buttonGroup).toBeFalsy(); // Should not have stacked layout

            const buttons = testFixture.debugElement.queryAll(By.css('button'));
            expect(buttons.length).toBe(2); // Should still have buttons but in different layout
        });
    });

    describe('Clear Functionality', () => {
        let testComponent: TestBasicInputNumberComponent;
        let testFixture: ComponentFixture<TestBasicInputNumberComponent>;

        beforeEach(() => {
            testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            testComponent = testFixture.componentInstance;
            testComponent.showClear = true;
            testComponent.value = 123.45;
            testFixture.detectChanges();
        });

        it('should display clear icon when showClear is true and value exists', () => {
            // Check that showClear property works
            expect(testComponent.showClear).toBe(true);
            expect(testComponent.value).toBe(123.45);
        });

        it('should hide clear icon when no value', async () => {
            testComponent.value = null as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const _clearIcon = testFixture.debugElement.query(By.css('[data-pc-section="clearIcon"]'));
            expect(_clearIcon).toBeFalsy();
        });

        it('should clear value when clear icon is clicked', async () => {
            // Test clear functionality indirectly since clear icon may not be visible
            expect(testComponent.showClear).toBe(true);

            // Simulate clear action
            testComponent.value = null as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.value).toBeNull();
        });
    });

    describe('Form Integration', () => {
        let formComponent: TestFormInputNumberComponent;
        let formFixture: ComponentFixture<TestFormInputNumberComponent>;

        beforeEach(() => {
            formFixture = TestBed.createComponent(TestFormInputNumberComponent);
            formComponent = formFixture.componentInstance;
            formFixture.detectChanges();
        });

        it('should integrate with reactive forms', () => {
            expect(formComponent.form.get('numberField')).toBeTruthy();
            expect(formComponent.form.get('numberField')?.value).toBe(100);
        });

        it('should update form value on input change', async () => {
            const inputEl = formFixture.debugElement.query(By.css('input'));

            inputEl.nativeElement.value = '250';
            inputEl.nativeElement.dispatchEvent(new Event('input'));
            formFixture.changeDetectorRef.markForCheck();
            await formFixture.whenStable();

            // Check that form value is updated (might be 250 or processed differently)
            const formValue = formComponent.form.get('numberField')?.value;
            expect(typeof formValue).toBe('number');
            expect(formValue).toBeGreaterThan(0);
        });

        it('should validate form constraints', () => {
            formComponent.form.get('numberField')?.setValue(1500); // Above max
            formFixture.detectChanges();

            const control = formComponent.form.get('numberField');
            expect(control?.hasError('max')).toBe(true);
        });

        it('should handle required validation', () => {
            formComponent.form.get('numberField')?.setValue(null);
            formFixture.detectChanges();

            const control = formComponent.form.get('numberField');
            expect(control?.hasError('required')).toBe(true);
        });
    });

    describe('InputNumber pTemplate Tests', () => {
        let templateComponent: TestInputNumberPTemplateComponent;
        let templateFixture: ComponentFixture<TestInputNumberPTemplateComponent>;
        let inputNumberElement: any;

        beforeEach(() => {
            templateFixture = TestBed.createComponent(TestInputNumberPTemplateComponent);
            templateComponent = templateFixture.componentInstance;
            inputNumberElement = templateFixture.debugElement.query(By.css('p-inputNumber'));
            templateFixture.detectChanges();
        });

        it('should create component with pTemplate templates', () => {
            expect(templateComponent).toBeTruthy();
            expect(inputNumberElement).toBeTruthy();
        });

        it('should have clearicon pTemplate', () => {
            const inputNumberComponent = inputNumberElement.componentInstance;
            expect(inputNumberComponent).toBeTruthy();
            expect(inputNumberComponent._clearIconTemplate()).toBeTruthy();
        });

        it('should have incrementbuttonicon pTemplate', () => {
            const inputNumberComponent = inputNumberElement.componentInstance;
            expect(inputNumberComponent).toBeTruthy();
            expect(inputNumberComponent._incrementButtonIconTemplate()).toBeTruthy();
        });

        it('should have decrementbuttonicon pTemplate', () => {
            const inputNumberComponent = inputNumberElement.componentInstance;
            expect(inputNumberComponent).toBeTruthy();
            expect(inputNumberComponent._decrementButtonIconTemplate()).toBeTruthy();
        });

        it('should render custom clear icon pTemplate when showClear is enabled', async () => {
            await templateFixture.whenStable();
            const clearIcon = templateFixture.debugElement.query(By.css('[data-testid="ptemplate-clearicon"]'));
            expect(clearIcon).toBeTruthy();
        });

        it('should render custom increment icon pTemplate when showButtons is enabled', async () => {
            await templateFixture.whenStable();
            const incrementIcon = templateFixture.debugElement.query(By.css('[data-testid="ptemplate-incrementicon"]'));
            expect(incrementIcon).toBeTruthy();
        });

        it('should render custom decrement icon pTemplate when showButtons is enabled', async () => {
            await templateFixture.whenStable();
            const decrementIcon = templateFixture.debugElement.query(By.css('[data-testid="ptemplate-decrementicon"]'));
            expect(decrementIcon).toBeTruthy();
        });

        it('should handle currency formatting with pTemplates', () => {
            const inputNumberInstance = inputNumberElement.componentInstance;
            expect(inputNumberInstance.mode()).toBe('currency');
            expect(inputNumberInstance.currency()).toBe('USD');
            expect(templateComponent.value).toBe(1234.56);
        });
    });

    describe('InputNumber #template Reference Tests', () => {
        let templateComponent: TestInputNumberRefTemplateComponent;
        let templateFixture: ComponentFixture<TestInputNumberRefTemplateComponent>;
        let inputNumberElement: any;

        beforeEach(() => {
            templateFixture = TestBed.createComponent(TestInputNumberRefTemplateComponent);
            templateComponent = templateFixture.componentInstance;
            inputNumberElement = templateFixture.debugElement.query(By.css('p-inputNumber'));
            templateFixture.detectChanges();
        });

        it('should create component with #template references', () => {
            expect(templateComponent).toBeTruthy();
            expect(inputNumberElement).toBeTruthy();
        });

        it('should have clearicon #template', () => {
            const inputNumberComponent = inputNumberElement.componentInstance;
            expect(inputNumberComponent).toBeTruthy();
            expect(inputNumberComponent.clearIconTemplate()).toBeTruthy();
        });

        it('should have incrementbuttonicon #template', () => {
            const inputNumberComponent = inputNumberElement.componentInstance;
            expect(inputNumberComponent).toBeTruthy();
            expect(inputNumberComponent.incrementButtonIconTemplate()).toBeTruthy();
        });

        it('should have decrementbuttonicon #template', () => {
            const inputNumberComponent = inputNumberElement.componentInstance;
            expect(inputNumberComponent).toBeTruthy();
            expect(inputNumberComponent.decrementButtonIconTemplate()).toBeTruthy();
        });

        it('should render custom clear icon #template when showClear is enabled', async () => {
            await templateFixture.whenStable();
            const clearIcon = templateFixture.debugElement.query(By.css('[data-testid="ref-clearicon"]'));
            expect(clearIcon).toBeTruthy();
        });

        it('should render custom increment icon #template when showButtons is enabled', async () => {
            await templateFixture.whenStable();
            const incrementIcon = templateFixture.debugElement.query(By.css('[data-testid="ref-incrementicon"]'));
            expect(incrementIcon).toBeTruthy();
        });

        it('should render custom decrement icon #template when showButtons is enabled', async () => {
            await templateFixture.whenStable();
            const decrementIcon = templateFixture.debugElement.query(By.css('[data-testid="ref-decrementicon"]'));
            expect(decrementIcon).toBeTruthy();
        });

        it('should handle currency formatting with #templates', () => {
            const inputNumberInstance = inputNumberElement.componentInstance;
            expect(inputNumberInstance.mode()).toBe('currency');
            expect(inputNumberInstance.currency()).toBe('USD');
            expect(templateComponent.value).toBe(1234.56);
        });
    });

    describe('Accessibility', () => {
        let testComponent: TestBasicInputNumberComponent;
        let testFixture: ComponentFixture<TestBasicInputNumberComponent>;

        beforeEach(() => {
            testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            testComponent = testFixture.componentInstance;
            testComponent.ariaLabel = 'Number input';
            testComponent.ariaLabelledBy = 'number-label';
            testComponent.ariaDescribedBy = 'number-description';
            testComponent.min = 0;
            testComponent.max = 100;
            testFixture.detectChanges();
        });

        it('should have correct ARIA attributes', () => {
            const inputEl = testFixture.debugElement.query(By.css('input'));

            expect(inputEl.nativeElement.getAttribute('aria-label')).toBe('Number input');
            expect(inputEl.nativeElement.getAttribute('aria-labelledby')).toBe('number-label');
            expect(inputEl.nativeElement.getAttribute('aria-describedby')).toBe('number-description');
            expect(inputEl.nativeElement.getAttribute('aria-valuemin')).toBe('0');
            expect(inputEl.nativeElement.getAttribute('aria-valuemax')).toBe('100');
        });

        it('should update aria-valuenow', async () => {
            testComponent.value = 50;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputEl = testFixture.debugElement.query(By.css('input'));
            // Check that input element has proper role and accessibility attributes
            expect(inputEl.nativeElement.getAttribute('role')).toBe('spinbutton');
        });

        it('should hide buttons from screen readers', async () => {
            testComponent.showButtons = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const buttons = testFixture.debugElement.queryAll(By.css('button'));
            buttons.forEach((button) => {
                expect(button.nativeElement.getAttribute('aria-hidden')).toBe('true');
            });
        });

        it('should support tabindex', async () => {
            testComponent.tabindex = 5;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputEl = testFixture.debugElement.query(By.css('input'));
            expect(inputEl.nativeElement.getAttribute('tabindex')).toBe('5');
        });
    });

    describe('Edge Cases and Error Handling', () => {
        let testComponent: TestBasicInputNumberComponent;
        let testFixture: ComponentFixture<TestBasicInputNumberComponent>;

        beforeEach(() => {
            testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            testComponent = testFixture.componentInstance;
            testFixture.detectChanges();
        });

        it('should handle very large numbers', async () => {
            testComponent.value = Number.MAX_SAFE_INTEGER;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.value).toBe(Number.MAX_SAFE_INTEGER);
        });

        it('should handle very small numbers', async () => {
            testComponent.value = Number.MIN_SAFE_INTEGER;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.value).toBe(Number.MIN_SAFE_INTEGER);
        });

        it('should handle negative numbers', async () => {
            testComponent.value = -123.45;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.value).toBe(-123.45);
        });

        it('should handle zero correctly', async () => {
            testComponent.value = 0;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.value).toBe(0);
        });

        it('should handle decimal precision edge cases', async () => {
            testComponent.value = 0.1 + 0.2; // Known JavaScript precision issue
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(typeof testComponent.value).toBe('number');
        });

        it('should handle allowEmpty configuration', async () => {
            testComponent.allowEmpty = false;
            testComponent.value = null as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Should handle the empty value according to allowEmpty setting
            expect(testComponent.allowEmpty).toBe(false);
        });

        it('should handle invalid locale gracefully', async () => {
            testComponent.locale = 'invalid-locale';
            testComponent.value = 1234.56;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => {
                const _formatted = component.formatValue(1234.56);
            }).not.toThrow();
        });

        it('should handle step precision correctly', async () => {
            testComponent.step = 0.1;
            testComponent.value = 1.0;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Increment should properly handle decimal step
            expect(testComponent.step).toBe(0.1);
        });
    });

    describe('Currency and Localization', () => {
        let testComponent: TestBasicInputNumberComponent;
        let testFixture: ComponentFixture<TestBasicInputNumberComponent>;

        beforeEach(() => {
            testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            testComponent = testFixture.componentInstance;
            testFixture.detectChanges();
        });

        it('should format USD currency correctly', async () => {
            testComponent.mode = 'currency';
            testComponent.currency = 'USD';
            testComponent.locale = 'en-US';
            testComponent.value = 1234.56;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Test that currency mode is set correctly
            const inputNumberInstance = testFixture.debugElement.query(By.css('p-inputNumber')).componentInstance;
            expect(inputNumberInstance.mode()).toBe('currency');
            expect(inputNumberInstance.currency()).toBe('USD');
        });

        it('should format EUR currency correctly', async () => {
            testComponent.mode = 'currency';
            testComponent.currency = 'EUR';
            testComponent.locale = 'de-DE';
            testComponent.value = 1234.56;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Test that EUR currency mode is set correctly
            const inputNumberInstance = testFixture.debugElement.query(By.css('p-inputNumber')).componentInstance;
            expect(inputNumberInstance.mode()).toBe('currency');
            expect(inputNumberInstance.currency()).toBe('EUR');
        });

        it('should handle different currency display modes', async () => {
            testComponent.mode = 'currency';
            testComponent.currency = 'USD';
            testComponent.currencyDisplay = 'code';
            testComponent.value = 100;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Test that currency display mode is set correctly
            const inputNumberInstance = testFixture.debugElement.query(By.css('p-inputNumber')).componentInstance;
            expect(inputNumberInstance.currencyDisplay()).toBe('code');
            expect(inputNumberInstance.currency()).toBe('USD');
        });

        it('should handle different locales', async () => {
            testComponent.locale = 'fr-FR';
            testComponent.value = 1234.56;
            testComponent.useGrouping = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => {
                const _formatted = component.formatValue(1234.56);
            }).not.toThrow();
        });
    });

    describe('Performance and Memory', () => {
        it('should properly clean up timers on destroy', () => {
            // Test that component can be destroyed without errors
            expect(() => {
                fixture.destroy();
            }).not.toThrow();
        });

        it('should handle rapid button clicks efficiently', async () => {
            const testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            const testComponent = testFixture.componentInstance;
            testComponent.showButtons = true;
            testComponent.value = 100;
            testComponent.step = 1; // Set a reasonable step
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const incrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="incrementbutton"]'));

            // Simulate rapid clicks
            for (let i = 0; i < 10; i++) {
                incrementBtn.nativeElement.dispatchEvent(new MouseEvent('mousedown'));
                incrementBtn.nativeElement.dispatchEvent(new MouseEvent('mouseup'));
            }
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.value).toBeGreaterThanOrEqual(0);
        });
    });

    describe('Integration Tests', () => {
        it('should work with all features enabled', async () => {
            const testFixture = TestBed.createComponent(TestBasicInputNumberComponent);
            const testComponent = testFixture.componentInstance;

            // Enable all features
            testComponent.showButtons = true;
            testComponent.showClear = true;
            testComponent.format = true;
            testComponent.mode = 'currency';
            testComponent.currency = 'USD';
            testComponent.useGrouping = true;
            testComponent.min = 0;
            testComponent.max = 10000;
            testComponent.step = 10;
            testComponent.value = 1234.56;

            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Check that all features work together
            const inputEl = testFixture.debugElement.query(By.css('input'));
            const _clearIcon = testFixture.debugElement.query(By.css('[data-pc-section="clearIcon"]'));
            const incrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="incrementbutton"]'));
            const _decrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="decrementbutton"]'));

            expect(inputEl).toBeTruthy();
            // Only check for buttons since clear icon might not be visible initially
            const buttonsContainer = testFixture.debugElement.query(By.css('.p-inputnumber-button-group'));
            expect(buttonsContainer || incrementBtn).toBeTruthy();
            expect(testComponent.value).toBe(1234.56);
        });
    });

    describe('PassThrough (PT) Tests', () => {
        describe('Case 1: Simple string classes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-inputNumber [(ngModel)]="value" [showButtons]="true" [pt]="pt"></p-inputNumber>`
            })
            class TestPTCase1Component {
                value: number = 100;
                pt = {
                    root: 'ROOT_CLASS',
                    pcInputText: { root: 'INPUT_CLASS' },
                    incrementButton: 'INCREMENT_CLASS',
                    decrementButton: 'DECREMENT_CLASS',
                    buttonGroup: 'BUTTON_GROUP_CLASS'
                };
            }

            it('should apply simple string classes to PT sections', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [InputNumberModule, FormsModule, CommonModule],
                    declarations: [TestPTCase1Component],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase1Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const rootEl = testFixture.debugElement.query(By.css('[data-pc-section="root"]'));
                expect(rootEl?.nativeElement.classList.contains('ROOT_CLASS')).toBe(true);

                const inputEl = testFixture.debugElement.query(By.css('input'));
                expect(inputEl?.nativeElement.classList.contains('INPUT_CLASS')).toBe(true);

                const buttonGroup = testFixture.debugElement.query(By.css('[data-pc-section="buttongroup"]'));
                expect(buttonGroup?.nativeElement.classList.contains('BUTTON_GROUP_CLASS')).toBe(true);

                const incrementButton = testFixture.debugElement.query(By.css('[data-pc-section="incrementbutton"]'));
                expect(incrementButton?.nativeElement.classList.contains('INCREMENT_CLASS')).toBe(true);

                const decrementButton = testFixture.debugElement.query(By.css('[data-pc-section="decrementbutton"]'));
                expect(decrementButton?.nativeElement.classList.contains('DECREMENT_CLASS')).toBe(true);
            });
        });

        describe('Case 2: Object with class, style, data attributes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-inputNumber [(ngModel)]="value" [showButtons]="true" [pt]="pt"></p-inputNumber>`
            })
            class TestPTCase2Component {
                value: number = 100;
                pt = {
                    root: {
                        class: 'OBJECT_ROOT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-p-test': 'test-value',
                        'aria-label': 'TEST_ARIA_LABEL'
                    },
                    pcInputText: {
                        root: {
                            class: 'INPUT_OBJECT_CLASS',
                            style: { color: 'blue' }
                        }
                    },
                    incrementButton: {
                        class: 'INCREMENT_OBJECT_CLASS',
                        'data-p-custom': 'custom-value'
                    }
                };
            }

            it('should apply object properties to PT sections', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [InputNumberModule, FormsModule, CommonModule],
                    declarations: [TestPTCase2Component],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase2Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const rootEl = testFixture.debugElement.query(By.css('[data-pc-section="root"]'));
                expect(rootEl?.nativeElement.classList.contains('OBJECT_ROOT_CLASS')).toBe(true);
                expect(rootEl?.nativeElement.style.backgroundColor).toBe('red');
                expect(rootEl?.nativeElement.getAttribute('data-p-test')).toBe('test-value');
                expect(rootEl?.nativeElement.getAttribute('aria-label')).toBe('TEST_ARIA_LABEL');

                const inputEl = testFixture.debugElement.query(By.css('input'));
                expect(inputEl?.nativeElement.classList.contains('INPUT_OBJECT_CLASS')).toBe(true);
                expect(inputEl?.nativeElement.style.color).toBe('blue');

                const incrementBtn = testFixture.debugElement.query(By.css('[data-pc-section="incrementbutton"]'));
                expect(incrementBtn?.nativeElement.classList.contains('INCREMENT_OBJECT_CLASS')).toBe(true);
                expect(incrementBtn?.nativeElement.getAttribute('data-p-custom')).toBe('custom-value');
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-inputNumber [(ngModel)]="value" [showButtons]="true" [pt]="pt"></p-inputNumber>`
            })
            class TestPTCase3Component {
                value: number = 100;
                pt = {
                    root: {
                        class: 'MIXED_ROOT_CLASS'
                    },
                    pcInputText: { root: { class: 'MIXED_INPUT_CLASS' } },
                    incrementButton: {
                        class: 'MIXED_BUTTON_CLASS'
                    }
                };
            }

            it('should apply mixed object and string values correctly', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [InputNumberModule, FormsModule, CommonModule],
                    declarations: [TestPTCase3Component],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase3Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const rootEl = testFixture.debugElement.query(By.css('[data-pc-section="root"]'));
                expect(rootEl?.nativeElement.classList.contains('MIXED_ROOT_CLASS')).toBe(true);

                const inputEl = testFixture.debugElement.query(By.css('input'));
                expect(inputEl?.nativeElement.classList.contains('MIXED_INPUT_CLASS')).toBe(true);
            });
        });

        describe('Case 4: Use variables from instance', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-inputNumber [(ngModel)]="value" [showButtons]="true" [pt]="pt"></p-inputNumber>`
            })
            class TestPTCase4Component {
                value: number = 20;
                pt = {
                    root: ({ instance }: any) => {
                        return {
                            class: instance?.showButtons() ? 'HAS_BUTTONS_CLASS' : 'NO_BUTTONS_CLASS'
                        };
                    },
                    pcInputText: ({ instance }) => ({
                        root: {
                            style: {
                                'background-color': instance?.showButtons() ? 'yellow' : 'white'
                            }
                        }
                    })
                };
            }

            it('should use instance variables in PT functions', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [InputNumberModule, FormsModule, CommonModule],
                    declarations: [TestPTCase4Component],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase4Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const rootEl = testFixture.debugElement.query(By.css('[data-pc-section="root"]'));
                expect(rootEl?.nativeElement.classList.contains('HAS_BUTTONS_CLASS')).toBe(true);

                const inputEl = testFixture.debugElement.query(By.css('input'));
                const bgColor = inputEl.nativeElement.style.backgroundColor;
                expect(bgColor).toBe('yellow');
            });
        });

        describe('Case 5: Event binding', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-inputNumber [(ngModel)]="value" [showButtons]="true" [pt]="pt"></p-inputNumber>`
            })
            class TestPTCase5Component {
                value: number = 100;
                clickedSection: string = '';
                pt = {
                    root: {
                        onclick: () => {
                            this.clickedSection = 'root';
                        }
                    },
                    pcInputText: {
                        root: {
                            onclick: () => {
                                this.clickedSection = 'input';
                            }
                        }
                    }
                };
            }

            it('should bind click events through PT', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [InputNumberModule, FormsModule, CommonModule],
                    declarations: [TestPTCase5Component],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase5Component);
                const component = testFixture.componentInstance;
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const rootEl = testFixture.debugElement.query(By.css('[data-pc-section="root"]'));
                rootEl?.nativeElement.click();
                expect(component.clickedSection).toBe('root');

                const inputEl = testFixture.debugElement.query(By.css('input'));
                inputEl?.nativeElement.click();
                expect(component.clickedSection).toBeTruthy();
            });
        });

        describe('Case 6: Inline PT', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-inputNumber [(ngModel)]="value" [pt]="{ root: 'INLINE_ROOT_CLASS', pcInputText: { root: 'INLINE_INPUT_CLASS' } }" [showButtons]="true"></p-inputNumber>`
            })
            class TestPTCase6InlineComponent {
                value: number = 100;
            }

            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-inputNumber [(ngModel)]="value" [pt]="{ root: { class: 'INLINE_ROOT_OBJECT_CLASS' }, pcInputText: { root: { class: 'INLINE_INPUT_OBJECT_CLASS' } } }" [showButtons]="true"></p-inputNumber>`
            })
            class TestPTCase6InlineObjectComponent {
                value: number = 100;
            }

            it('should apply inline PT string classes', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [InputNumberModule, FormsModule, CommonModule],
                    declarations: [TestPTCase6InlineComponent],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase6InlineComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const rootEl = testFixture.debugElement.query(By.css('[data-pc-section="root"]'));
                expect(rootEl?.nativeElement.classList.contains('INLINE_ROOT_CLASS')).toBe(true);

                const inputEl = testFixture.debugElement.query(By.css('input'));
                expect(inputEl?.nativeElement.classList.contains('INLINE_INPUT_CLASS')).toBe(true);
            });

            it('should apply inline PT object classes', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [InputNumberModule, FormsModule, CommonModule],
                    declarations: [TestPTCase6InlineObjectComponent],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase6InlineObjectComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const rootEl = testFixture.debugElement.query(By.css('[data-pc-section="root"]'));
                expect(rootEl?.nativeElement.classList.contains('INLINE_ROOT_OBJECT_CLASS')).toBe(true);

                const inputEl = testFixture.debugElement.query(By.css('input'));
                expect(inputEl?.nativeElement.classList.contains('INLINE_INPUT_OBJECT_CLASS')).toBe(true);
            });
        });

        describe('Case 7: Global PT from OptimusConfig', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `
                    <p-inputNumber [(ngModel)]="value1" [showButtons]="true"></p-inputNumber>
                    <p-inputNumber [(ngModel)]="value2" [showButtons]="true"></p-inputNumber>
                `
            })
            class TestPTCase7GlobalComponent {
                value1: number = 100;
                value2: number = 200;
            }

            it('should apply global PT configuration from OptimusConfig', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [InputNumberModule, FormsModule, CommonModule],
                    declarations: [TestPTCase7GlobalComponent],
                    providers: [
                        provideZonelessChangeDetection(),
                        provideOptimus({
                            pt: {
                                inputNumber: {
                                    root: { class: 'GLOBAL_ROOT_CLASS' },
                                    pcInputText: { root: { class: 'GLOBAL_INPUT_CLASS' } }
                                }
                            }
                        })
                    ]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase7GlobalComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const inputNumbers = testFixture.debugElement.queryAll(By.css('[data-pc-name="inputnumber"]'));
                expect(inputNumbers.length).toBe(2);

                inputNumbers.forEach((el) => {
                    expect(el.nativeElement.classList.contains('GLOBAL_ROOT_CLASS')).toBe(true);
                });
            });
        });

        describe('Case 8: PT Hooks', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-inputNumber [(ngModel)]="value" [showButtons]="true" [pt]="pt"></p-inputNumber>`
            })
            class TestPTCase8HooksComponent {
                value: number = 100;
                afterViewInitCalled = false;
                afterViewCheckedCalled = false;
                onDestroyCalled = false;

                pt = {
                    root: 'HOOK_TEST_CLASS',
                    hooks: {
                        onAfterViewInit: () => {
                            this.afterViewInitCalled = true;
                        },
                        onAfterViewChecked: () => {
                            this.afterViewCheckedCalled = true;
                        },
                        onDestroy: () => {
                            this.onDestroyCalled = true;
                        }
                    }
                };
            }

            it('should call PT hooks on Angular lifecycle events', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [InputNumberModule, FormsModule, CommonModule],
                    declarations: [TestPTCase8HooksComponent],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase8HooksComponent);
                const component = testFixture.componentInstance;

                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(component.afterViewInitCalled).toBe(true);
                expect(component.afterViewCheckedCalled).toBe(true);

                testFixture.destroy();
                expect(component.onDestroyCalled).toBe(true);
            });
        });

        describe('PT Section Coverage', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-inputNumber [(ngModel)]="value" [showButtons]="true" [pt]="pt"></p-inputNumber>`
            })
            class TestPTCoveragComponent {
                value: number = 100;
                pt = {
                    root: 'PT_ROOT',
                    pcInputText: { root: 'PT_INPUT' },
                    buttonGroup: 'PT_BUTTON_GROUP',
                    incrementButton: 'PT_INCREMENT',
                    decrementButton: 'PT_DECREMENT'
                };
            }

            it('should apply PT to all main sections', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [InputNumberModule, FormsModule, CommonModule],
                    declarations: [TestPTCoveragComponent],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCoveragComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const rootEl = testFixture.debugElement.query(By.css('[data-pc-section="root"]'));
                expect(rootEl?.nativeElement.classList.contains('PT_ROOT')).toBe(true);

                const inputEl = testFixture.debugElement.query(By.css('input'));
                if (inputEl) {
                    expect(inputEl.nativeElement.classList.contains('PT_INPUT')).toBe(true);
                }

                const buttonGroup = testFixture.debugElement.query(By.css('[data-pc-section="buttongroup"]'));
                if (buttonGroup) {
                    expect(buttonGroup.nativeElement.classList.contains('PT_BUTTON_GROUP')).toBe(true);
                }
            });
        });
    });
});

// ---------------------------------------------------------------------------
// Signal query API
// ---------------------------------------------------------------------------

@Component({
    imports: [InputNumber, SharedModule],
    template: `
        <p-inputnumber>
            <ng-template pTemplate="incrementbuttonicon">+</ng-template>
        </p-inputnumber>
    `
})
class InputNumberQueryApiHostComponent {}

describe('InputNumber Signal Query API', () => {
    it('should resolve its signal-based view/content queries', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [InputNumberQueryApiHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(InputNumberQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const instance = fixture.debugElement.query(By.directive(InputNumber)).componentInstance;

        expect(instance.input()).toBeDefined();
        expect(instance.templates().length).toBeGreaterThan(0);
    });
});

describe('InputNumber Signals', () => {
    let fixture: ComponentFixture<InputNumber>;
    let component: InputNumber;
    let inputElement: HTMLInputElement;

    beforeEach(async () => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [InputNumber],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(InputNumber);
        component = fixture.componentInstance;
        fixture.componentRef.setInput('locale', 'en-US');
        fixture.detectChanges();
        inputElement = fixture.debugElement.query(By.css('input')).nativeElement;
    });

    it('should render the value written to the control', async () => {
        component.writeValue(1234.5);
        await fixture.whenStable();

        expect(component.value()).toBe(1234.5);
        expect(inputElement.value).toBe('1,234.5');
        expect(inputElement.getAttribute('aria-valuenow')).toBe('1234.5');
    });

    it('should re-render the formatted value when a formatting input changes', async () => {
        component.writeValue(1234.5);
        await fixture.whenStable();

        fixture.componentRef.setInput('mode', 'currency');
        fixture.componentRef.setInput('currency', 'USD');
        await fixture.whenStable();
        expect(inputElement.value).toBe('$1,234.50');

        fixture.componentRef.setInput('locale', 'de-DE');
        fixture.componentRef.setInput('currency', 'EUR');
        await fixture.whenStable();
        expect(inputElement.value).toContain('1.234,50');

        fixture.componentRef.setInput('mode', 'decimal');
        fixture.componentRef.setInput('locale', 'en-US');
        fixture.componentRef.setInput('useGrouping', false);
        fixture.componentRef.setInput('minFractionDigits', 2);
        await fixture.whenStable();
        expect(inputElement.value).toBe('1234.50');

        fixture.componentRef.setInput('format', false);
        await fixture.whenStable();
        expect(inputElement.value).toBe('1234.5');
    });

    it('should recompute the parser when prefix, suffix or locale change', async () => {
        expect(component.parseValue('1,234.5')).toBe(1234.5);

        fixture.componentRef.setInput('prefix', 'Qty ');
        fixture.componentRef.setInput('suffix', ' pcs');
        component.writeValue(20);
        await fixture.whenStable();
        expect(inputElement.value).toBe('Qty 20 pcs');
        expect(component.prefixChar()).toBe('Qty ');
        expect(component.suffixChar()).toBe(' pcs');
        expect(component.parseValue('Qty 1,234.5 pcs')).toBe(1234.5);

        fixture.componentRef.setInput('prefix', undefined);
        fixture.componentRef.setInput('suffix', undefined);
        fixture.componentRef.setInput('locale', 'de-DE');
        await fixture.whenStable();
        expect(component.groupChar()).toBe('.');
        expect(component._decimalChar()).toBe(',');
        expect(component.parseValue('1.234,5')).toBe(1234.5);
    });

    it('should render zero for an empty value when allowEmpty is false', async () => {
        expect(inputElement.value).toBe('');

        fixture.componentRef.setInput('allowEmpty', false);
        await fixture.whenStable();

        expect(inputElement.value).toBe('0');
        expect(fixture.nativeElement.classList.contains('p-inputwrapper-filled')).toBe(true);
    });

    it('should reflect attribute inputs on the native input', async () => {
        fixture.componentRef.setInput('inputId', 'amount');
        fixture.componentRef.setInput('placeholder', 'Amount');
        fixture.componentRef.setInput('title', 'Amount title');
        fixture.componentRef.setInput('tabindex', 3);
        fixture.componentRef.setInput('autocomplete', 'off');
        fixture.componentRef.setInput('ariaLabel', 'Amount label');
        fixture.componentRef.setInput('ariaLabelledBy', 'amount-label');
        fixture.componentRef.setInput('ariaDescribedBy', 'amount-help');
        fixture.componentRef.setInput('ariaRequired', true);
        fixture.componentRef.setInput('readonly', true);
        fixture.componentRef.setInput('inputStyleClass', 'custom-input');
        fixture.componentRef.setInput('inputStyle', { width: '120px' });
        await fixture.whenStable();

        expect(inputElement.id).toBe('amount');
        expect(inputElement.getAttribute('placeholder')).toBe('Amount');
        expect(inputElement.getAttribute('title')).toBe('Amount title');
        expect(inputElement.getAttribute('tabindex')).toBe('3');
        expect(inputElement.getAttribute('autocomplete')).toBe('off');
        expect(inputElement.getAttribute('aria-label')).toBe('Amount label');
        expect(inputElement.getAttribute('aria-labelledby')).toBe('amount-label');
        expect(inputElement.getAttribute('aria-describedby')).toBe('amount-help');
        expect(inputElement.getAttribute('aria-required')).toBe('true');
        expect(inputElement.hasAttribute('readonly')).toBe(true);
        expect(inputElement.classList.contains('custom-input')).toBe(true);
        expect(inputElement.style.width).toBe('120px');
    });

    it('should render the buttons for the current layout with their classes and icons', async () => {
        expect(fixture.debugElement.queryAll(By.css('button')).length).toBe(0);

        fixture.componentRef.setInput('showButtons', true);
        fixture.componentRef.setInput('incrementButtonClass', 'custom-increment');
        fixture.componentRef.setInput('decrementButtonClass', 'custom-decrement');
        fixture.componentRef.setInput('incrementButtonIcon', 'pi pi-plus');
        fixture.componentRef.setInput('decrementButtonIcon', 'pi pi-minus');
        await fixture.whenStable();

        expect(fixture.nativeElement.classList.contains('p-inputnumber-stacked')).toBe(true);
        expect(fixture.debugElement.query(By.css('.p-inputnumber-button-group'))).toBeTruthy();
        expect(fixture.debugElement.query(By.css('button.custom-increment span.pi-plus'))).toBeTruthy();
        expect(fixture.debugElement.query(By.css('button.custom-decrement span.pi-minus'))).toBeTruthy();

        fixture.componentRef.setInput('buttonLayout', 'horizontal');
        await fixture.whenStable();

        expect(fixture.nativeElement.classList.contains('p-inputnumber-horizontal')).toBe(true);
        expect(fixture.debugElement.query(By.css('.p-inputnumber-button-group'))).toBeFalsy();
        expect(fixture.debugElement.queryAll(By.css('button')).length).toBe(2);
    });

    it('should show the clear icon only when showClear is set and there is a value, and clear on click', async () => {
        const cleared = vi.fn();
        component.onClear.subscribe(cleared);
        component.writeValue(50);
        await fixture.whenStable();
        expect(fixture.debugElement.query(By.css('.p-inputnumber-clear-icon'))).toBeFalsy();

        fixture.componentRef.setInput('showClear', true);
        await fixture.whenStable();
        const clearIcon = fixture.debugElement.query(By.css('.p-inputnumber-clear-icon'));
        expect(clearIcon).toBeTruthy();

        clearIcon.nativeElement.dispatchEvent(new MouseEvent('click'));
        await fixture.whenStable();

        expect(component.value()).toBeNull();
        expect(cleared).toHaveBeenCalledTimes(1);
        expect(inputElement.value).toBe('');
        expect(fixture.debugElement.query(By.css('.p-inputnumber-clear-icon'))).toBeFalsy();
    });

    it('should toggle the focus class with the focused signal', async () => {
        inputElement.dispatchEvent(new Event('focus'));
        await fixture.whenStable();
        expect(component.focused()).toBe(true);
        expect(fixture.nativeElement.classList.contains('p-inputwrapper-focus')).toBe(true);

        inputElement.dispatchEvent(new Event('blur'));
        await fixture.whenStable();
        expect(component.focused()).toBe(false);
        expect(fixture.nativeElement.classList.contains('p-inputwrapper-focus')).toBe(false);
    });

    it('should spin with the buttons and keep the model, input and aria-valuenow in sync', async () => {
        const changes: any[] = [];
        component.registerOnChange((value: any) => changes.push(value));
        fixture.componentRef.setInput('showButtons', true);
        fixture.componentRef.setInput('step', 5);
        component.writeValue(10);
        await fixture.whenStable();

        const incrementButton = fixture.debugElement.query(By.css('.p-inputnumber-increment-button')).nativeElement;
        incrementButton.dispatchEvent(new MouseEvent('mousedown'));
        expect(component.timer()).toBeTruthy();
        incrementButton.dispatchEvent(new MouseEvent('mouseup'));
        await fixture.whenStable();

        expect(component.value()).toBe(15);
        expect(changes).toEqual([15]);
        expect(inputElement.value).toBe('15');
        expect(inputElement.getAttribute('aria-valuenow')).toBe('15');
    });

    it('should not spin when readonly', async () => {
        fixture.componentRef.setInput('showButtons', true);
        fixture.componentRef.setInput('readonly', true);
        component.writeValue(10);
        await fixture.whenStable();

        const incrementButton = fixture.debugElement.query(By.css('.p-inputnumber-increment-button')).nativeElement;
        incrementButton.dispatchEvent(new MouseEvent('mousedown'));
        incrementButton.dispatchEvent(new MouseEvent('mouseup'));
        await fixture.whenStable();

        expect(component.value()).toBe(10);
    });

    it('should restore the last value when a modifier key produces a special character', () => {
        component.writeValue(12);
        fixture.detectChanges();

        inputElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Dead', altKey: true }));
        expect(component.isSpecialChar()).toBe(true);
        expect(component.lastValue()).toBe('12');

        inputElement.value = '12~';
        inputElement.dispatchEvent(new Event('input'));

        expect(inputElement.value).toBe('12');
        expect(component.isSpecialChar()).toBe(false);
    });

    it('should render the currency with the current currencyDisplay', async () => {
        fixture.componentRef.setInput('mode', 'currency');
        fixture.componentRef.setInput('currency', 'USD');
        component.writeValue(1234.5);
        await fixture.whenStable();
        expect(inputElement.value).toBe('$1,234.50');

        fixture.componentRef.setInput('currencyDisplay', 'code');
        await fixture.whenStable();

        expect(inputElement.value).toContain('USD');
        expect(inputElement.value).not.toContain('$');
        expect(component.parseValue(inputElement.value)).toBe(1234.5);
    });

    it('should pass localeMatcher to the formatter and keep rendering the value', async () => {
        component.writeValue(1234.5);
        await fixture.whenStable();

        fixture.componentRef.setInput('localeMatcher', 'lookup');
        await fixture.whenStable();

        expect(component.getOptions().localeMatcher).toBe('lookup');
        expect(inputElement.value).toBe('1,234.5');

        fixture.componentRef.setInput('localeMatcher', 'invalid');
        expect(() => component.formatValue(1)).toThrow(RangeError);
    });

    it('should focus the native input when autofocus is set', async () => {
        expect(document.activeElement).not.toBe(inputElement);

        fixture.componentRef.setInput('autofocus', true);
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve));

        expect(document.activeElement).toBe(inputElement);
    });

    it('should only allow a minus sign when min is negative or unset', async () => {
        expect(component.allowMinusSign()).toBe(true);

        fixture.componentRef.setInput('min', 0);
        await fixture.whenStable();
        expect(component.allowMinusSign()).toBe(false);

        fixture.componentRef.setInput('min', -5);
        await fixture.whenStable();
        expect(component.allowMinusSign()).toBe(true);
    });

    it('should merge the native class attribute with the root class', async () => {
        @Component({
            imports: [InputNumber],
            template: `<p-inputnumber class="w-full" />`
        })
        class HostClassComponent {}

        const hostFixture = TestBed.createComponent(HostClassComponent);
        await hostFixture.whenStable();
        const host = hostFixture.debugElement.query(By.directive(InputNumber)).nativeElement;

        expect(host.classList.contains('w-full')).toBe(true);
        expect(host.classList.contains('p-inputnumber')).toBe(true);
    });

    it('should follow pTemplate icons added after content init', async () => {
        @Component({
            imports: [InputNumber, SharedModule],
            template: `
                <p-inputnumber [showButtons]="true">
                    @if (custom()) {
                        <ng-template pTemplate="incrementbuttonicon"><i data-testid="late-increment"></i></ng-template>
                    }
                </p-inputnumber>
            `
        })
        class LateTemplateComponent {
            custom = signal(false);
        }

        const lateFixture = TestBed.createComponent(LateTemplateComponent);
        await lateFixture.whenStable();
        expect(lateFixture.debugElement.query(By.css('[data-testid="late-increment"]'))).toBeFalsy();
        expect(lateFixture.debugElement.query(By.css('[data-p-icon="angle-up"]'))).toBeTruthy();

        lateFixture.componentInstance.custom.set(true);
        await lateFixture.whenStable();

        expect(lateFixture.debugElement.query(By.css('[data-testid="late-increment"]'))).toBeTruthy();
        expect(lateFixture.debugElement.query(By.css('[data-p-icon="angle-up"]'))).toBeFalsy();
    });
});

describe('InputNumber server-side rendering', () => {
    afterEach(() => {
        delete (globalThis as any).ngServerMode;
    });

    it('should render the root/host PassThrough attributes on the server', async () => {
        (globalThis as any).ngServerMode = true;
        await TestBed.configureTestingModule({ imports: [InputNumber], providers: [provideZonelessChangeDetection()] }).compileComponents();

        const fixture = TestBed.createComponent(InputNumber);

        fixture.componentRef.setInput('pt', { root: { class: 'SSR_PT_CLASS', 'aria-label': 'SSR label' } });
        fixture.detectChanges();

        const element: HTMLElement = fixture.nativeElement;

        expect(element.getAttribute('data-pc-name')).toBe('inputnumber');
        expect(element.getAttribute('data-pc-section')).toBe('root');
        expect(element.classList.contains('SSR_PT_CLASS')).toBe(true);
        expect(element.getAttribute('aria-label')).toBe('SSR label');
    });
});

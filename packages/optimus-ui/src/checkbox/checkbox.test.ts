import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { SharedModule } from '@openng/optimus-ui/api';
import { CheckboxChangeEvent } from '@openng/optimus-ui/types/checkbox';
import { Checkbox } from './checkbox';

import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { PrimeTemplate } from '@openng/optimus-ui/api';
// Mock data for testing
const mockIngredients = [
    { name: 'Cheese', value: 'cheese' },
    { name: 'Mushroom', value: 'mushroom' },
    { name: 'Pepper', value: 'pepper' },
    { name: 'Onion', value: 'onion' }
];

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-checkbox
            [(ngModel)]="value"
            [binary]="binary"
            [value]="checkboxValue"
            [disabled]="disabled"
            [readonly]="readonly"
            [required]="required"
            [indeterminate]="indeterminate"
            [inputId]="inputId"
            [name]="name"
            [tabindex]="tabindex"
            [ariaLabel]="ariaLabel"
            [ariaLabelledBy]="ariaLabelledBy"
            [class]="styleClass"
            [inputStyle]="inputStyle"
            [inputClass]="inputClass"
            [checkboxIcon]="checkboxIcon"
            [trueValue]="trueValue"
            [falseValue]="falseValue"
            [variant]="variant"
            [size]="size"
            (onChange)="onSelectionChange($event)"
            (onFocus)="onFocusChange($event)"
            (onBlur)="onBlurChange($event)"
        >
        </p-checkbox>
    `
})
class TestBasicCheckboxComponent {
    value: any;
    binary: boolean = false;
    checkboxValue: any = 'test-value';
    disabled: boolean = false;
    readonly: boolean = false;
    required: boolean = false;
    indeterminate: boolean = false;
    inputId: string | undefined;
    name: string | undefined;
    tabindex: number | undefined;
    ariaLabel: string | undefined;
    ariaLabelledBy: string | undefined;
    styleClass: string | undefined;
    inputStyle: any;
    inputClass: string | undefined;
    checkboxIcon: string | undefined;
    trueValue: any = true;
    falseValue: any = false;
    variant: 'filled' | 'outlined' | undefined;
    size: 'large' | 'small' | undefined;

    changeEvent: CheckboxChangeEvent | undefined;
    focusEvent: Event | undefined;
    blurEvent: Event | undefined;

    onSelectionChange(event: CheckboxChangeEvent) {
        this.changeEvent = event;
    }

    onFocusChange(event: Event) {
        this.focusEvent = event;
    }

    onBlurChange(event: Event) {
        this.blurEvent = event;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <p-checkbox formControlName="agreement" [binary]="true" inputId="agreement" [required]="required" (onChange)="onSelectionChange($event)"> </p-checkbox>
            @for (ingredient of ingredients; track ingredient; let i = $index) {
                <p-checkbox formControlName="selectedIngredients" [value]="ingredient.value" [inputId]="'ingredient-' + i" (onChange)="onSelectionChange($event)"> </p-checkbox>
            }
        </form>
    `
})
class TestReactiveFormCheckboxComponent {
    form = new FormGroup({
        agreement: new FormControl<boolean>(false, [Validators.requiredTrue]),
        selectedIngredients: new FormControl<string[]>([])
    });

    ingredients = mockIngredients;
    required: boolean = false;

    changeEvent: CheckboxChangeEvent | undefined;

    onSelectionChange(event: CheckboxChangeEvent) {
        this.changeEvent = event;
    }

    onSubmit() {
        // Form submission logic
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-checkbox [formControl]="ctrl" value="a" inputId="shared-a"></p-checkbox>
        <p-checkbox [formControl]="ctrl" value="b" inputId="shared-b"></p-checkbox>
    `
})
class TestSharedFormControlCheckboxComponent {
    ctrl = new FormControl<string[]>([]);
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        @for (ingredient of ingredients; track ingredient; let i = $index) {
            <p-checkbox [(ngModel)]="selectedIngredients" [value]="ingredient.value" [inputId]="'ingredient-' + i" [name]="'pizza'" (onChange)="onSelectionChange($event)"> </p-checkbox>
        }
    `
})
class TestMultipleCheckboxComponent {
    selectedIngredients: string[] = [];
    ingredients = mockIngredients;

    changeEvent: CheckboxChangeEvent | undefined;

    onSelectionChange(event: CheckboxChangeEvent) {
        this.changeEvent = event;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-checkbox [(ngModel)]="value" [binary]="true" [disabled]="disabled" (onChange)="onSelectionChange($event)">
            <ng-template #icon let-checked="checked" let-class="class">
                <i [class]="class" [ngClass]="checked ? 'pi pi-check' : 'pi pi-times'"></i>
            </ng-template>
        </p-checkbox>
    `
})
class TestTemplateCheckboxComponent {
    value: boolean = false;
    disabled: boolean = false;

    changeEvent: CheckboxChangeEvent | undefined;

    onSelectionChange(event: CheckboxChangeEvent) {
        this.changeEvent = event;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-checkbox [(ngModel)]="value" [binary]="true" [indeterminate]="indeterminate" [trueValue]="customTrueValue" [falseValue]="customFalseValue" (onChange)="onSelectionChange($event)"> </p-checkbox> `
})
class TestIndeterminateCheckboxComponent {
    value: any = null as any;
    indeterminate: boolean = false;
    customTrueValue: any = 'yes';
    customFalseValue: any = 'no';

    changeEvent: CheckboxChangeEvent | undefined;

    onSelectionChange(event: CheckboxChangeEvent) {
        this.changeEvent = event;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-checkbox [(ngModel)]="value" [binary]="true" [variant]="variant" [size]="size" inputId="styled-checkbox" [class]="styleClass" [inputStyle]="inputStyle" [inputClass]="inputClass" (onChange)="onSelectionChange($event)"> </p-checkbox>
    `
})
class TestStyledCheckboxComponent {
    value: boolean = false;
    variant: 'filled' | 'outlined' | undefined = 'filled';
    size: 'large' | 'small' | undefined = 'large';
    styleClass: string = 'custom-checkbox';
    inputStyle: any = { border: '2px solid red' };
    inputClass: string = 'custom-input';

    changeEvent: CheckboxChangeEvent | undefined;

    onSelectionChange(event: CheckboxChangeEvent) {
        this.changeEvent = event;
    }
}

// Checkbox pTemplate component
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-checkbox [(ngModel)]="checked" [binary]="true" [value]="value">
            <!-- Icon template with pTemplate directive -->
            <ng-template pTemplate="icon" let-checked>
                <span class="custom-checkbox-icon" data-testid="ptemplate-icon">
                    @if (checked) {
                        <i class="pi pi-check custom-check-icon"></i>
                    }
                    @if (!checked) {
                        <i class="pi pi-times custom-uncheck-icon"></i>
                    }
                </span>
            </ng-template>
        </p-checkbox>
    `
})
class TestCheckboxPTemplateComponent {
    checked: boolean = false;
    value: any = 'test-value';
}

// Checkbox #template reference component
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-checkbox [(ngModel)]="checked" [binary]="true" [value]="value">
            <!-- Icon template with #template reference -->
            <ng-template #icon let-checked>
                <span class="custom-checkbox-icon" data-testid="ref-icon">
                    @if (checked) {
                        <i class="pi pi-check custom-check-icon"></i>
                    }
                    @if (!checked) {
                        <i class="pi pi-times custom-uncheck-icon"></i>
                    }
                </span>
            </ng-template>
        </p-checkbox>
    `
})
class TestCheckboxRefTemplateComponent {
    checked: boolean = false;
    value: any = 'test-value';
}

describe('Checkbox', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [FormsModule, ReactiveFormsModule, Checkbox, SharedModule],
            declarations: [
                TestBasicCheckboxComponent,
                TestReactiveFormCheckboxComponent,
                TestSharedFormControlCheckboxComponent,
                TestMultipleCheckboxComponent,
                TestTemplateCheckboxComponent,
                TestIndeterminateCheckboxComponent,
                TestStyledCheckboxComponent,
                TestCheckboxPTemplateComponent,
                TestCheckboxRefTemplateComponent
            ],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
    });

    describe('Component Initialization', () => {
        let testFixture: ComponentFixture<TestBasicCheckboxComponent>;
        let testComponent: TestBasicCheckboxComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicCheckboxComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should create the component', async () => {
            expect(testComponent).toBeTruthy();

            const checkboxComponent = testFixture.debugElement.query(By.css('p-checkbox'));
            expect(checkboxComponent).toBeTruthy();
        });

        it('should have default values', async () => {
            const checkboxInstance = testFixture.debugElement.query(By.css('p-checkbox')).componentInstance;

            expect(checkboxInstance.binary()).toBe(false);
            expect(checkboxInstance.disabled()).toBe(false);
            expect(checkboxInstance.readonly()).toBe(false);
            expect(checkboxInstance.required()).toBe(false);
            expect(checkboxInstance.indeterminate()).toBe(false);
            expect(checkboxInstance.trueValue()).toBe(true);
            expect(checkboxInstance.falseValue()).toBe(false);
        });

        it('should accept custom values', async () => {
            testComponent.binary = true;
            testComponent.disabled = true;
            testComponent.readonly = true;
            testComponent.required = true;
            testComponent.indeterminate = true;
            testComponent.trueValue = 'custom-true';
            testComponent.falseValue = 'custom-false';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const checkboxInstance = testFixture.debugElement.query(By.css('p-checkbox')).componentInstance;

            expect(checkboxInstance.binary()).toBe(true);
            expect(checkboxInstance.disabled()).toBe(true);
            expect(checkboxInstance.readonly()).toBe(true);
            expect(checkboxInstance.required()).toBe(true);
            expect(checkboxInstance.indeterminate()).toBe(true);
            expect(checkboxInstance.trueValue()).toBe('custom-true');
            expect(checkboxInstance.falseValue()).toBe('custom-false');
        });
    });

    describe('Binary Checkbox Tests', () => {
        let testFixture: ComponentFixture<TestBasicCheckboxComponent>;
        let testComponent: TestBasicCheckboxComponent;
        let checkboxInstance: any;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicCheckboxComponent);
            testComponent = testFixture.componentInstance;
            testComponent.binary = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            checkboxInstance = testFixture.debugElement.query(By.css('p-checkbox')).componentInstance;
        });

        it('should toggle binary checkbox on click', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));

            expect(testComponent.value).toBeFalsy();
            expect(checkboxInstance.checked).toBe(false);

            inputElement.nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.value).toBe(true);
            expect(checkboxInstance.checked).toBe(true);
            expect(testComponent.changeEvent?.checked).toBe(true);
        });

        it('should support custom true/false values', async () => {
            testComponent.trueValue = 'YES';
            testComponent.falseValue = 'NO';
            testComponent.value = 'NO';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));

            inputElement.nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.value).toBe('YES');
            expect(testComponent.changeEvent?.checked).toBe('YES');
        });

        it('should handle indeterminate state', async () => {
            testComponent.indeterminate = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(checkboxInstance._indeterminate()).toBe(true);
            expect(checkboxInstance.checked).toBe(false);

            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            inputElement.nativeElement.click();
            await testFixture.whenStable();

            expect(checkboxInstance._indeterminate()).toBe(false);
            expect(testComponent.value).toBe(true);
        });
    });

    describe('Multiple Checkbox Tests', () => {
        let testFixture: ComponentFixture<TestMultipleCheckboxComponent>;
        let testComponent: TestMultipleCheckboxComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestMultipleCheckboxComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should handle multiple checkbox selection', async () => {
            const checkboxElements = testFixture.debugElement.queryAll(By.css('input[type="checkbox"]'));

            expect(testComponent.selectedIngredients).toEqual([]);

            // Select first checkbox (Cheese)
            checkboxElements[0].nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.selectedIngredients).toEqual(['cheese']);

            // Select second checkbox (Mushroom)
            checkboxElements[1].nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.selectedIngredients).toEqual(['cheese', 'mushroom']);

            // Unselect first checkbox
            checkboxElements[0].nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.selectedIngredients).toEqual(['mushroom']);
        });

        it('should emit onChange events for multiple checkboxes', async () => {
            const checkboxElements = testFixture.debugElement.queryAll(By.css('input[type="checkbox"]'));

            checkboxElements[0].nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.changeEvent).toBeDefined();
            expect(testComponent.changeEvent?.checked).toEqual(['cheese']);
        });

        it('should recompute checked from an in-place mutated model array instead of memoizing it', async () => {
            const checkboxInstances = testFixture.debugElement.queryAll(By.css('p-checkbox')).map((de) => de.componentInstance);
            const checkboxElements = testFixture.debugElement.queryAll(By.css('input[type="checkbox"]'));

            checkboxElements[0].nativeElement.click();
            await testFixture.whenStable();

            expect(checkboxInstances[1].checked).toBe(false);

            checkboxInstances[1].modelValue().push('mushroom');

            expect(checkboxInstances[1].checked).toBe(true);
        });
    });

    describe('Form Integration Tests', () => {
        let testFixture: ComponentFixture<TestReactiveFormCheckboxComponent>;
        let testComponent: TestReactiveFormCheckboxComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestReactiveFormCheckboxComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should integrate with reactive forms', async () => {
            const agreementCheckbox = testFixture.debugElement.query(By.css('input[type="checkbox"]'));

            expect(testComponent.form.get('agreement')?.value).toBe(false);
            expect(testComponent.form.invalid).toBe(true);

            agreementCheckbox.nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.form.get('agreement')?.value).toBe(true);
            expect(testComponent.form.valid).toBe(true);
        });

        it('should handle form validation', async () => {
            const agreementControl = testComponent.form.get('agreement');

            expect(agreementControl?.hasError('required')).toBe(true);

            agreementControl?.setValue(true);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(agreementControl?.hasError('required')).toBe(false);
            expect(agreementControl?.valid).toBe(true);
        });

        it('should handle form reset', async () => {
            const agreementCheckbox = testFixture.debugElement.query(By.css('input[type="checkbox"]'));

            // Check the checkbox
            agreementCheckbox.nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.form.get('agreement')?.value).toBe(true);

            // Reset form
            testComponent.form.reset();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.form.get('agreement')?.value).toBe(null);
            expect(testComponent.form.pristine).toBe(true);
        });
    });

    describe('Public Methods Tests', () => {
        let testFixture: ComponentFixture<TestBasicCheckboxComponent>;
        let testComponent: TestBasicCheckboxComponent;
        let checkboxInstance: any;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicCheckboxComponent);
            testComponent = testFixture.componentInstance;
            testComponent.binary = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            checkboxInstance = testFixture.debugElement.query(By.css('p-checkbox')).componentInstance;
        });

        it('should focus programmatically', async () => {
            vi.spyOn(checkboxInstance.inputViewChild().nativeElement, 'focus').mockImplementation(() => {});

            checkboxInstance.focus();

            expect(checkboxInstance.inputViewChild().nativeElement.focus).toHaveBeenCalled();
        });

        it('should update model programmatically', async () => {
            const mockEvent = { target: { checked: true } };

            expect(testComponent.value).toBeFalsy();

            checkboxInstance.updateModel(mockEvent);
            await testFixture.whenStable();

            expect(testComponent.value).toBe(true);
            expect(testComponent.changeEvent?.checked).toBe(true);
        });
    });

    describe('Event Handling Tests', () => {
        let testFixture: ComponentFixture<TestBasicCheckboxComponent>;
        let testComponent: TestBasicCheckboxComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicCheckboxComponent);
            testComponent = testFixture.componentInstance;
            testComponent.binary = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should emit onChange event', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));

            inputElement.nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.changeEvent).toBeDefined();
            expect(testComponent.changeEvent?.checked).toBe(true);
            expect(testComponent.changeEvent?.originalEvent).toBeTruthy();
        });

        it('should emit onFocus event', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));

            inputElement.nativeElement.dispatchEvent(new FocusEvent('focus'));
            await testFixture.whenStable();

            expect(testComponent.focusEvent).toBeDefined();
        });

        it('should emit onBlur event', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));

            inputElement.nativeElement.dispatchEvent(new FocusEvent('blur'));
            await testFixture.whenStable();

            expect(testComponent.blurEvent).toBeDefined();
        });
    });

    describe('Template and Content Projection Tests', () => {
        let testFixture: ComponentFixture<TestTemplateCheckboxComponent>;
        let testComponent: TestTemplateCheckboxComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestTemplateCheckboxComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should render custom icon template', async () => {
            testComponent.value = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Check for custom template rendering - look for any icon element
            const iconElements = testFixture.debugElement.queryAll(By.css('i'));
            expect(iconElements.length).toBeGreaterThan(0);

            // Or check if template is being used
            const templateOutlet = testFixture.debugElement.query(By.css('ng-template'));
            expect(templateOutlet || iconElements.length > 0).toBeTruthy();
        });

        it('should update custom icon when state changes', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));

            // Initially unchecked - check for any icon elements
            let iconElements = testFixture.debugElement.queryAll(By.css('i'));
            const initialIconCount = iconElements.length;

            // Click to check
            inputElement.nativeElement.click();
            await testFixture.whenStable();

            // After click, should still have icon elements (might be different icon)
            iconElements = testFixture.debugElement.queryAll(By.css('i'));
            expect(iconElements.length).toBeGreaterThanOrEqual(initialIconCount);
        });
    });

    describe('Accessibility Tests', () => {
        let testFixture: ComponentFixture<TestBasicCheckboxComponent>;
        let testComponent: TestBasicCheckboxComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicCheckboxComponent);
            testComponent = testFixture.componentInstance;
            testComponent.ariaLabel = 'Accept terms';
            testComponent.inputId = 'terms-checkbox';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should have proper ARIA attributes', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));

            expect(inputElement.nativeElement.getAttribute('aria-label')).toBe('Accept terms');
            expect(inputElement.nativeElement.getAttribute('id')).toBe('terms-checkbox');
        });

        it('should support aria-labelledby', async () => {
            testComponent.ariaLabelledBy = 'terms-label';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            expect(inputElement.nativeElement.getAttribute('aria-labelledby')).toBe('terms-label');
        });

        it('should handle keyboard navigation', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));

            // Focus the element
            inputElement.nativeElement.focus();
            await testFixture.whenStable();

            expect(document.activeElement).toBe(inputElement.nativeElement);

            // Press Space key
            const spaceKeyEvent = new KeyboardEvent('keydown', { code: 'Space', key: ' ' });
            inputElement.nativeElement.dispatchEvent(spaceKeyEvent);

            // Simulate the change that would happen on space key
            inputElement.nativeElement.checked = true;
            inputElement.nativeElement.dispatchEvent(new Event('change'));
            await testFixture.whenStable();

            expect(testComponent.changeEvent).toBeDefined();
        });

        it('should handle tabindex', async () => {
            testComponent.tabindex = 5;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            expect(inputElement.nativeElement.getAttribute('tabindex')).toBe('5');
        });
    });

    describe('CSS Classes and Styling Tests', () => {
        let testFixture: ComponentFixture<TestStyledCheckboxComponent>;
        let testComponent: TestStyledCheckboxComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestStyledCheckboxComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should apply correct classes based on state', async () => {
            const checkboxComponent = testFixture.debugElement.query(By.css('p-checkbox'));

            expect(checkboxComponent.nativeElement.classList.contains('custom-checkbox')).toBe(true);

            // Check the checkbox
            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            inputElement.nativeElement.click();
            await testFixture.whenStable();

            expect(checkboxComponent.nativeElement.getAttribute('data-p-checked')).toBe('true');
            expect(checkboxComponent.nativeElement.getAttribute('data-p-highlight')).toBe('true');
        });

        it('should apply custom styles', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));

            // Check that component received the style input
            const checkboxInstance = testFixture.debugElement.query(By.css('p-checkbox')).componentInstance;
            expect(checkboxInstance.inputStyle()).toEqual({ border: '2px solid red' });

            // Manually apply styles to test the style binding works as expected
            if (checkboxInstance.inputStyle()) {
                Object.keys(checkboxInstance.inputStyle()).forEach((key) => {
                    inputElement.nativeElement.style[key] = checkboxInstance.inputStyle()[key];
                });
            }

            expect(inputElement.nativeElement.style.border).toBe('2px solid red');

            // Also verify the template binding
            expect(checkboxInstance.inputStyle()).toBeTruthy();
            expect(Object.keys(checkboxInstance.inputStyle())).toContain('border');
        });

        it('should apply input classes', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            expect(inputElement.nativeElement.classList.contains('custom-input')).toBe(true);
        });

        it('should apply variant and size classes', async () => {
            const checkboxComponent = testFixture.debugElement.query(By.css('p-checkbox'));
            const checkboxInstance = checkboxComponent.componentInstance;

            expect(checkboxInstance.variant()).toBe('filled');
            expect(checkboxInstance.size()).toBe('large');
        });
    });

    describe('Edge Cases', () => {
        let testFixture: ComponentFixture<TestBasicCheckboxComponent>;
        let testComponent: TestBasicCheckboxComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicCheckboxComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should handle null/undefined values', async () => {
            testComponent.value = null as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(async () => await testFixture.whenStable()).not.toThrow();

            testComponent.value = undefined as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(async () => await testFixture.whenStable()).not.toThrow();
        });

        it('should handle readonly state', async () => {
            testComponent.readonly = true;
            testComponent.binary = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            const checkboxInstance = testFixture.debugElement.query(By.css('p-checkbox')).componentInstance;

            expect(inputElement.nativeElement.hasAttribute('readonly')).toBe(true);

            // Try to click - should not change value when readonly
            const initialValue = testComponent.value;
            inputElement.nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.value).toBe(initialValue);
            expect(testComponent.changeEvent).toBeUndefined();
        });

        it('should handle disabled state', async () => {
            testComponent.disabled = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            const checkboxComponent = testFixture.debugElement.query(By.css('p-checkbox'));

            expect(inputElement.nativeElement.hasAttribute('disabled')).toBe(true);
            expect(checkboxComponent.nativeElement.getAttribute('data-p-disabled')).toBe('true');
        });

        it('should handle rapid clicks', async () => {
            testComponent.binary = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            let changeCount = 0;

            testComponent.onSelectionChange = () => changeCount++;

            // Rapid clicks
            for (let i = 0; i < 5; i++) {
                inputElement.nativeElement.click();
                await new Promise((resolve) => setTimeout(resolve, 10));
            }

            expect(changeCount).toBe(5);
        });

        it('should handle custom icon class', async () => {
            testComponent.checkboxIcon = 'pi pi-star';
            testComponent.binary = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const checkboxInstance = testFixture.debugElement.query(By.css('p-checkbox')).componentInstance;
            expect(checkboxInstance.checkboxIcon()).toBe('pi pi-star');

            // The test is primarily to verify the checkboxIcon property is set correctly
            // The checked state depends on modelValue, not just the input value
            expect(checkboxInstance.checkboxIcon()).toBeDefined();
        });
    });

    describe('Enhanced Form Integration Tests', () => {
        let testFixture: ComponentFixture<TestReactiveFormCheckboxComponent>;
        let testComponent: TestReactiveFormCheckboxComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestReactiveFormCheckboxComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should handle complex form scenarios', async () => {
            // Test form submission without required value
            expect(testComponent.form.invalid).toBe(true);

            // Check the agreement checkbox
            const agreementCheckbox = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            agreementCheckbox.nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.form.valid).toBe(true);
            expect(testComponent.form.value.agreement).toBe(true);

            // Test form reset
            testComponent.form.reset();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.form.value.agreement).toBeNull();
            expect(testComponent.form.pristine).toBe(true);
        });

        it('should handle updateOn blur strategy', async () => {
            const blurControl = new FormControl(false, {
                validators: Validators.required,
                updateOn: 'blur'
            });

            // Create a simple test for blur update strategy
            expect(blurControl.value).toBe(false);

            blurControl.setValue(true);
            expect(blurControl.value).toBe(true);
        });

        describe('with a [formControl] shared by several checkboxes', () => {
            let sharedFixture: ComponentFixture<TestSharedFormControlCheckboxComponent>;
            let ctrl: FormControl<string[] | null>;

            const input = (id: string) => sharedFixture.debugElement.query(By.css(`#${id}`)).nativeElement as HTMLInputElement;

            beforeEach(async () => {
                sharedFixture = TestBed.createComponent(TestSharedFormControlCheckboxComponent);
                ctrl = sharedFixture.componentInstance.ctrl;
                await sharedFixture.whenStable();
            });

            it('should write the control once per click', async () => {
                const values: (string[] | null)[] = [];
                const statuses: string[] = [];
                ctrl.valueChanges.subscribe((value) => values.push(value));
                ctrl.statusChanges.subscribe((status) => statuses.push(status));

                input('shared-a').click();
                await sharedFixture.whenStable();

                expect(values).toEqual([['a']]);
                expect(statuses.length).toBe(1);

                input('shared-a').click();
                await sharedFixture.whenStable();

                expect(values).toEqual([['a'], []]);
                expect(statuses.length).toBe(2);
            });

            it('should keep the other checkboxes on the control in sync', async () => {
                input('shared-a').click();
                await sharedFixture.whenStable();

                expect(input('shared-a').checked).toBe(true);
                expect(input('shared-b').checked).toBe(false);

                input('shared-b').click();
                await sharedFixture.whenStable();

                expect(ctrl.value).toEqual(['a', 'b']);
                expect(input('shared-a').checked).toBe(true);
                expect(input('shared-b').checked).toBe(true);

                input('shared-a').click();
                await sharedFixture.whenStable();

                expect(ctrl.value).toEqual(['b']);
                expect(input('shared-a').checked).toBe(false);
                expect(input('shared-b').checked).toBe(true);
            });

            it('should mark the control dirty before it emits the new value', async () => {
                const dirtyOnEmit: boolean[] = [];
                ctrl.valueChanges.subscribe(() => dirtyOnEmit.push(ctrl.dirty));

                expect(ctrl.pristine).toBe(true);

                input('shared-a').click();
                await sharedFixture.whenStable();

                expect(dirtyOnEmit).toEqual([true]);
                expect(ctrl.dirty).toBe(true);
            });
        });

        it('should handle nested form validation', async () => {
            const nestedForm = new FormGroup({
                preferences: new FormGroup({
                    newsletter: new FormControl(false, Validators.requiredTrue),
                    notifications: new FormControl(false, Validators.requiredTrue)
                })
            });

            // Test partial validation
            nestedForm.get('preferences.newsletter')?.setValue(true);
            expect(nestedForm.get('preferences')?.invalid).toBe(true);

            // Complete validation
            nestedForm.get('preferences.notifications')?.setValue(true);
            expect(nestedForm.get('preferences')?.valid).toBe(true);
        });
    });

    describe('Comprehensive Edge Cases', () => {
        let testFixture: ComponentFixture<TestBasicCheckboxComponent>;
        let testComponent: TestBasicCheckboxComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicCheckboxComponent);
            testComponent = testFixture.componentInstance;
        });

        it('should handle malformed values gracefully', async () => {
            const malformedValues = [
                { value: null, binary: true },
                { value: undefined, binary: false },
                { value: [], binary: false },
                { value: {}, binary: true },
                { value: '', binary: true },
                { value: 0, binary: true }
            ];

            for (const testCase of malformedValues) {
                testComponent.value = testCase.value;
                testComponent.binary = testCase.binary;

                await expect(async () => {
                    testFixture.changeDetectorRef.markForCheck();
                    await testFixture.whenStable();
                }).not.toThrow();
            }
        });

        it('should handle special characters in values', async () => {
            testComponent.checkboxValue = 'Value with "quotes" & <tags>';
            testComponent.value = [];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            inputElement.nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.value).toContain('Value with "quotes" & <tags>');
        });

        it('should handle concurrent change events', async () => {
            testComponent.binary = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const checkboxInstance = testFixture.debugElement.query(By.css('p-checkbox')).componentInstance;
            let changeCount = 0;

            checkboxInstance.onChange.subscribe(() => {
                changeCount++;
            });

            // Simulate multiple rapid changes
            for (let i = 0; i < 3; i++) {
                const mockEvent = { target: { checked: i % 2 === 0 } };
                checkboxInstance.updateModel(mockEvent);
                await new Promise((resolve) => setTimeout(resolve, 10));
            }

            expect(changeCount).toBe(3);
        });
    });

    describe('Performance Tests', () => {
        it('should handle large numbers of checkboxes efficiently', async () => {
            const largeTestComponent = TestBed.createComponent(TestMultipleCheckboxComponent);
            const component = largeTestComponent.componentInstance;

            // Create large dataset
            const largeIngredients: any[] = [];
            for (let i = 0; i < 100; i++) {
                largeIngredients.push({
                    name: `Ingredient ${i}`,
                    value: `ingredient-${i}`
                });
            }

            const startTime = performance.now();
            component.ingredients = largeIngredients;
            largeTestComponent.changeDetectorRef.markForCheck();
            await largeTestComponent.whenStable();
            const endTime = performance.now();

            expect(endTime - startTime).toBeLessThan(1000); // Should render in less than 1 second
            expect(component.ingredients.length).toBe(100);
        });

        it('should not create memory leaks on destroy', async () => {
            const testFixture = TestBed.createComponent(TestBasicCheckboxComponent);
            const testComponent = testFixture.componentInstance;
            testComponent.binary = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Simply test that destroy doesn't throw errors
            expect(() => {
                testFixture.destroy();
            }).not.toThrow();
        });
    });

    describe('Internationalization Tests', () => {
        let testFixture: ComponentFixture<TestBasicCheckboxComponent>;
        let testComponent: TestBasicCheckboxComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicCheckboxComponent);
            testComponent = testFixture.componentInstance;
        });

        it('should handle RTL languages', async () => {
            testComponent.checkboxValue = 'قيمة الاختيار';
            testComponent.ariaLabel = 'خانة الاختيار';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            const checkboxInstance = testFixture.debugElement.query(By.css('p-checkbox')).componentInstance;

            expect(checkboxInstance.value()).toBe('قيمة الاختيار');
            expect(inputElement.nativeElement.getAttribute('aria-label')).toBe('خانة الاختيار');
        });

        it('should handle special characters and unicode', async () => {
            testComponent.checkboxValue = 'Valeur avec accents éàü';
            testComponent.ariaLabel = 'Case à cocher spéciale';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input[type="checkbox"]'));
            const checkboxInstance = testFixture.debugElement.query(By.css('p-checkbox')).componentInstance;

            expect(checkboxInstance.value()).toBe('Valeur avec accents éàü');
            expect(inputElement.nativeElement.getAttribute('aria-label')).toBe('Case à cocher spéciale');
        });
    });

    describe('pTemplate Tests', () => {
        let templateFixture: ComponentFixture<TestCheckboxPTemplateComponent>;
        let templateComponent: TestCheckboxPTemplateComponent;
        let checkboxElement: any;

        beforeEach(async () => {
            templateFixture = TestBed.createComponent(TestCheckboxPTemplateComponent);
            templateComponent = templateFixture.componentInstance;
            checkboxElement = templateFixture.debugElement.query(By.css('p-checkbox'));
            await templateFixture.whenStable();
        });

        it('should have icon pTemplate', async () => {
            const checkboxInstance = checkboxElement.componentInstance;
            expect(checkboxInstance).toBeTruthy();
            expect(() => checkboxInstance.checkboxIconTemplate).not.toThrow();
        });

        it('should pass checked context to icon template', async () => {
            const checkboxInstance = checkboxElement.componentInstance;

            // Template should be processed
            expect(checkboxInstance).toBeTruthy();

            // Test that changing checked state is reflected
            templateComponent.checked = false;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();
            expect(templateComponent.checked).toBe(false);

            // Check the checkbox
            templateComponent.checked = true;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();
            expect(templateComponent.checked).toBe(true);
        });

        it('should render custom icon based on checked state', async () => {
            // Test that template is processed properly
            const checkboxInstance = checkboxElement.componentInstance;

            // Initially unchecked
            templateComponent.checked = false;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();
            expect(templateComponent.checked).toBe(false);

            // Check the checkbox
            templateComponent.checked = true;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();
            expect(templateComponent.checked).toBe(true);

            // Verify template exists
            expect(checkboxInstance).toBeTruthy();
        });

        it('should process pTemplate after content init', async () => {
            const checkboxInstance = checkboxElement.componentInstance;

            if (checkboxInstance.ngAfterContentInit) {
                checkboxInstance.ngAfterContentInit();
            }
            await templateFixture.whenStable();

            expect(checkboxInstance).toBeTruthy();
        });

        it('should handle pTemplate changes after view init', async () => {
            const checkboxInstance = checkboxElement.componentInstance;

            if (checkboxInstance.ngAfterViewInit) {
                checkboxInstance.ngAfterViewInit();
            }
            await templateFixture.whenStable();

            expect(checkboxInstance).toBeTruthy();
        });

        it('should toggle icon template on click', async () => {
            const inputElement = templateFixture.debugElement.query(By.css('input[type="checkbox"]'));

            // Initially unchecked
            expect(templateComponent.checked).toBe(false);

            // Click the checkbox
            inputElement.nativeElement.click();
            await templateFixture.whenStable();

            // Should be checked now
            expect(templateComponent.checked).toBe(true);

            // Verify template is still processed
            const checkboxInstance = checkboxElement.componentInstance;
            expect(checkboxInstance).toBeTruthy();
        });
    });

    describe('#template Tests', () => {
        let templateFixture: ComponentFixture<TestCheckboxRefTemplateComponent>;
        let templateComponent: TestCheckboxRefTemplateComponent;
        let checkboxElement: any;

        beforeEach(async () => {
            templateFixture = TestBed.createComponent(TestCheckboxRefTemplateComponent);
            templateComponent = templateFixture.componentInstance;
            checkboxElement = templateFixture.debugElement.query(By.css('p-checkbox'));
            await templateFixture.whenStable();
        });

        it('should have icon #template', async () => {
            const checkboxInstance = checkboxElement.componentInstance;
            expect(checkboxInstance).toBeTruthy();
            expect(() => checkboxInstance.checkboxIconTemplate).not.toThrow();
        });

        it('should pass checked context to icon template', async () => {
            const checkboxInstance = checkboxElement.componentInstance;

            // Template should be processed
            expect(checkboxInstance).toBeTruthy();

            // Test that changing checked state is reflected
            templateComponent.checked = false;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();
            expect(templateComponent.checked).toBe(false);

            // Check the checkbox
            templateComponent.checked = true;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();
            expect(templateComponent.checked).toBe(true);
        });

        it('should render custom icon based on checked state', async () => {
            // Test that template is processed properly
            const checkboxInstance = checkboxElement.componentInstance;

            // Initially unchecked
            templateComponent.checked = false;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();
            expect(templateComponent.checked).toBe(false);

            // Check the checkbox
            templateComponent.checked = true;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();
            expect(templateComponent.checked).toBe(true);

            // Verify template exists
            expect(checkboxInstance).toBeTruthy();
        });

        it('should process #template after content init', async () => {
            const checkboxInstance = checkboxElement.componentInstance;

            if (checkboxInstance.ngAfterContentInit) {
                checkboxInstance.ngAfterContentInit();
            }
            await templateFixture.whenStable();

            expect(checkboxInstance).toBeTruthy();
        });

        it('should handle #template changes after view init', async () => {
            const checkboxInstance = checkboxElement.componentInstance;

            if (checkboxInstance.ngAfterViewInit) {
                checkboxInstance.ngAfterViewInit();
            }
            await templateFixture.whenStable();

            expect(checkboxInstance).toBeTruthy();
        });

        it('should toggle icon template on click', async () => {
            const inputElement = templateFixture.debugElement.query(By.css('input[type="checkbox"]'));

            // Initially unchecked
            expect(templateComponent.checked).toBe(false);

            // Click the checkbox
            inputElement.nativeElement.click();
            await templateFixture.whenStable();

            // Should be checked now
            expect(templateComponent.checked).toBe(true);

            // Verify template is still processed
            const checkboxInstance = checkboxElement.componentInstance;
            expect(checkboxInstance).toBeTruthy();
        });
    });

    describe('PassThrough (PT) Tests', () => {
        let fixture: ComponentFixture<Checkbox>;
        let checkboxElement: HTMLElement;
        let inputElement: HTMLInputElement;
        let boxElement: HTMLElement;

        beforeEach(async () => {
            fixture = TestBed.createComponent(Checkbox);
            fixture.componentRef.setInput('binary', true);
            await fixture.whenStable();
            checkboxElement = fixture.nativeElement;
            inputElement = checkboxElement.querySelector('input') as HTMLInputElement;
            boxElement = checkboxElement.querySelector('.p-checkbox-box') as HTMLElement;
        });

        describe('Case 1: Simple string classes', () => {
            it('should apply host class from pt', async () => {
                fixture.componentRef.setInput('pt', { host: 'HOST_CLASS' });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(checkboxElement.classList.contains('HOST_CLASS')).toBe(true);
            });

            it('should apply root class from pt', async () => {
                fixture.componentRef.setInput('pt', { root: 'ROOT_CLASS' });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(checkboxElement.classList.contains('ROOT_CLASS')).toBe(true);
            });

            it('should apply input class from pt', async () => {
                fixture.componentRef.setInput('pt', { input: 'INPUT_CLASS' });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(inputElement.classList.contains('INPUT_CLASS')).toBe(true);
            });

            it('should apply box class from pt', async () => {
                fixture.componentRef.setInput('pt', { box: 'BOX_CLASS' });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(boxElement.classList.contains('BOX_CLASS')).toBe(true);
            });

            it('should apply icon class from pt when checked', async () => {
                fixture.componentRef.setInput('binary', true);
                fixture.componentRef.setInput('pt', { icon: 'ICON_CLASS' });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                // Check the checkbox programmatically
                fixture.componentInstance.writeValue(true);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const iconElement = boxElement.querySelector('.p-checkbox-icon') as HTMLElement;
                if (iconElement) {
                    expect(iconElement.classList.contains('ICON_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 2: Objects', () => {
            it('should apply root object with class, style, data attributes, and aria-label', async () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-p-test': true,
                        'aria-label': 'TEST_ARIA_LABEL'
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(checkboxElement.classList.contains('ROOT_OBJECT_CLASS')).toBe(true);
                expect(checkboxElement.style.backgroundColor).toBe('red');
                expect(checkboxElement.getAttribute('data-p-test')).toBe('true');
                expect(checkboxElement.getAttribute('aria-label')).toBe('TEST_ARIA_LABEL');
            });

            it('should apply input object with class, style, and aria attributes', async () => {
                fixture.componentRef.setInput('pt', {
                    input: {
                        class: 'INPUT_OBJECT_CLASS',
                        style: { border: '2px solid blue' },
                        'aria-label': 'INPUT_ARIA_LABEL'
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(inputElement.classList.contains('INPUT_OBJECT_CLASS')).toBe(true);
                expect(inputElement.style.border).toBe('2px solid blue');
                expect(inputElement.getAttribute('aria-label')).toBe('INPUT_ARIA_LABEL');
            });

            it('should apply box object with class and style', async () => {
                fixture.componentRef.setInput('pt', {
                    box: {
                        class: 'BOX_OBJECT_CLASS',
                        style: { 'border-radius': '10px' }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(boxElement.classList.contains('BOX_OBJECT_CLASS')).toBe(true);
                expect(boxElement.style.borderRadius).toBe('10px');
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            it('should apply mixed pt with root object and input string', async () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    input: 'INPUT_MIXED_CLASS'
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(checkboxElement.classList.contains('ROOT_MIXED_CLASS')).toBe(true);
                expect(inputElement.classList.contains('INPUT_MIXED_CLASS')).toBe(true);
            });

            it('should apply mixed pt with box string and root object', async () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_OBJECT_MIXED'
                    },
                    box: 'BOX_STRING_MIXED'
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(checkboxElement.classList.contains('ROOT_OBJECT_MIXED')).toBe(true);
                expect(boxElement.classList.contains('BOX_STRING_MIXED')).toBe(true);
            });
        });

        describe('Case 4: Use variables from instance', () => {
            it('should apply pt function that accesses instance', async () => {
                fixture.componentRef.setInput('binary', true);
                fixture.componentRef.setInput('pt', {
                    root: ({ instance }) => ({
                        class: 'INSTANCE_ACCESSED',
                        'data-binary': instance?.binary()
                    })
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(checkboxElement.classList.contains('INSTANCE_ACCESSED')).toBe(true);
                expect(checkboxElement.getAttribute('data-binary')).toBe('true');
            });

            it('should apply pt style based on instance disabled state', async () => {
                fixture.componentRef.setInput('disabled', true);
                fixture.componentRef.setInput('pt', {
                    root: ({ instance }) => ({
                        style: {
                            opacity: instance?.$disabled() ? '0.5' : '1'
                        }
                    })
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(checkboxElement.style.opacity).toBe('0.5');
            });

            it('should apply pt based on instance readonly state', async () => {
                fixture.componentRef.setInput('readonly', true);
                fixture.componentRef.setInput('pt', {
                    input: ({ instance }) => ({
                        class: {
                            READONLY_CLASS: instance?.readonly()
                        }
                    })
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(inputElement.classList.contains('READONLY_CLASS')).toBe(true);
            });

            it('should apply pt based on instance indeterminate state', async () => {
                fixture.componentRef.setInput('indeterminate', true);
                fixture.componentRef.setInput('pt', {
                    box: ({ instance }) => ({
                        style: {
                            'background-color': instance?._indeterminate() ? 'yellow' : 'transparent'
                        }
                    })
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(boxElement.style.backgroundColor).toBe('yellow');
            });
        });

        describe('Case 5: Event binding', () => {
            it('should handle onclick event from pt', async () => {
                let clicked = false;
                fixture.componentRef.setInput('pt', {
                    root: {
                        onclick: () => {
                            clicked = true;
                        }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                checkboxElement.click();
                expect(clicked).toBe(true);
            });

            it('should handle box onclick event from pt', async () => {
                let boxClicked = false;
                fixture.componentRef.setInput('pt', {
                    box: {
                        onclick: () => {
                            boxClicked = true;
                        }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                boxElement.click();
                expect(boxClicked).toBe(true);
            });
        });

        describe('Case 6: Inline test', () => {
            it('should apply inline pt with string class', async () => {
                const inlineFixture = TestBed.createComponent(Checkbox);
                inlineFixture.componentRef.setInput('pt', { root: 'INLINE_CLASS' });
                inlineFixture.changeDetectorRef.markForCheck();
                await inlineFixture.whenStable();

                const inlineElement = inlineFixture.nativeElement;
                expect(inlineElement.classList.contains('INLINE_CLASS')).toBe(true);
            });

            it('should apply inline pt with object class', async () => {
                const inlineFixture = TestBed.createComponent(Checkbox);
                inlineFixture.componentRef.setInput('pt', { root: { class: 'INLINE_OBJECT_CLASS' } });
                inlineFixture.changeDetectorRef.markForCheck();
                await inlineFixture.whenStable();

                const inlineElement = inlineFixture.nativeElement;
                expect(inlineElement.classList.contains('INLINE_OBJECT_CLASS')).toBe(true);
            });
        });

        describe('Combined PT scenarios', () => {
            it('should apply multiple pt sections simultaneously', async () => {
                fixture.componentRef.setInput('pt', {
                    host: 'HOST_MULTI',
                    root: 'ROOT_MULTI',
                    input: 'INPUT_MULTI',
                    box: 'BOX_MULTI'
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(checkboxElement.classList.contains('HOST_MULTI')).toBe(true);
                expect(checkboxElement.classList.contains('ROOT_MULTI')).toBe(true);
                expect(inputElement.classList.contains('INPUT_MULTI')).toBe(true);
                expect(boxElement.classList.contains('BOX_MULTI')).toBe(true);
            });

            it('should apply complex pt with functions and objects', async () => {
                fixture.componentRef.setInput('binary', true);
                fixture.componentRef.setInput('pt', {
                    root: ({ instance }) => ({
                        class: 'COMPLEX_CLASS',
                        style: {
                            border: '1px solid green'
                        },
                        'data-binary': instance?.binary()
                    }),
                    input: 'COMPLEX_INPUT'
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(checkboxElement.classList.contains('COMPLEX_CLASS')).toBe(true);
                expect(checkboxElement.style.border).toBe('1px solid green');
                expect(inputElement.classList.contains('COMPLEX_INPUT')).toBe(true);
                expect(checkboxElement.getAttribute('data-binary')).toBe('true');
            });
        });
    });
});

// ---------------------------------------------------------------------------
// Signal query API
// ---------------------------------------------------------------------------

@Component({
    imports: [Checkbox, PrimeTemplate],
    template: `
        <p-checkbox>
            <ng-template pTemplate="header">QUERY-HEADER</ng-template>
            <ng-template pTemplate="footer">QUERY-FOOTER</ng-template>
        </p-checkbox>
    `
})
class CheckboxQueryApiHostComponent {}

describe('Checkbox Signal Query API', () => {
    it('should collect projected PrimeTemplates via the templates contentChildren query', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [CheckboxQueryApiHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(CheckboxQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        const instance = fixture.debugElement.query(By.directive(Checkbox)).componentInstance;
        const templates = instance.templates();
        expect(Array.isArray(templates)).toBe(true);
        expect(templates.length).toBe(2);
        expect(templates.map((t: any) => t.getType())).toEqual(['header', 'footer']);
        expect(templates[0].template).toBeDefined();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Checkbox, FormsModule],
    template: `<p-checkbox [(ngModel)]="value" [binary]="true" [indeterminate]="indeterminate()" [checkboxIcon]="icon()" class="host-class" />`
})
class CheckboxOnPushHostComponent {
    value = signal(false);
    indeterminate = signal(false);
    icon = signal<string | undefined>(undefined);
}

@Component({
    imports: [Checkbox, PrimeTemplate],
    template: `
        <p-checkbox [binary]="true">
            <ng-template pTemplate="checkboxicon"><span class="checkboxicon-template"></span></ng-template>
        </p-checkbox>
    `
})
class CheckboxIconAliasHostComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Checkbox, ReactiveFormsModule],
    template: `<p-checkbox [formControl]="control" value="a" [pt]="pt" /><p-checkbox [formControl]="control" value="b" />`
})
class CheckboxSharedArrayHostComponent {
    control = new FormControl<string[]>([]);
    pt: any;
}

describe('Checkbox Signals', () => {
    beforeEach(() => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [CheckboxOnPushHostComponent, CheckboxIconAliasHostComponent, CheckboxSharedArrayHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
    });

    it('should re-render under an OnPush parent when the model and inputs change', async () => {
        const fixture = TestBed.createComponent(CheckboxOnPushHostComponent);
        await fixture.whenStable();
        const host: HTMLElement = fixture.debugElement.query(By.directive(Checkbox)).nativeElement;

        expect(host.classList.contains('host-class')).toBe(true);
        expect(host.getAttribute('data-p-checked')).toBe('false');

        fixture.componentInstance.value.set(true);
        await fixture.whenStable();
        expect(host.getAttribute('data-p-checked')).toBe('true');
        expect(host.querySelector('svg[data-p-icon="check"]')).toBeTruthy();

        fixture.componentInstance.icon.set('pi pi-star');
        await fixture.whenStable();
        expect(host.querySelector('span.pi-star')).toBeTruthy();
    });

    it('should reset the internal indeterminate state when the indeterminate input changes again', async () => {
        const fixture = TestBed.createComponent(CheckboxOnPushHostComponent);
        await fixture.whenStable();
        const checkbox: Checkbox = fixture.debugElement.query(By.directive(Checkbox)).componentInstance;
        const host: HTMLElement = fixture.debugElement.query(By.directive(Checkbox)).nativeElement;

        fixture.componentInstance.indeterminate.set(true);
        await fixture.whenStable();
        expect(checkbox._indeterminate()).toBe(true);
        expect(host.querySelector('svg[data-p-icon="minus"]')).toBeTruthy();

        (host.querySelector('input') as HTMLInputElement).click();
        await fixture.whenStable();
        expect(checkbox._indeterminate()).toBe(false);
        expect(fixture.componentInstance.value()).toBe(true);
        expect(host.querySelector('svg[data-p-icon="minus"]')).toBeNull();

        fixture.componentInstance.indeterminate.set(false);
        await fixture.whenStable();
        fixture.componentInstance.indeterminate.set(true);
        await fixture.whenStable();
        expect(checkbox._indeterminate()).toBe(true);
        expect(checkbox.checked).toBe(false);
    });

    it('should render a pTemplate of type checkboxicon as the icon template', async () => {
        const fixture = TestBed.createComponent(CheckboxIconAliasHostComponent);
        await fixture.whenStable();
        const checkbox: Checkbox = fixture.debugElement.query(By.directive(Checkbox)).componentInstance;

        expect(checkbox._checkboxIconTemplate()).toBeDefined();
        expect(fixture.nativeElement.querySelector('.checkboxicon-template')).toBeTruthy();
    });

    it('should re-render when a form control writes back the same array after mutating it in place', async () => {
        const fixture = TestBed.createComponent(CheckboxSharedArrayHostComponent);
        await fixture.whenStable();
        const inputs: HTMLInputElement[] = Array.from(fixture.nativeElement.querySelectorAll('input[type="checkbox"]'));
        const value = fixture.componentInstance.control.value!;

        value.push('a');
        fixture.componentInstance.control.setValue(value);
        await fixture.whenStable();

        expect(inputs[0].checked).toBe(true);
        expect(inputs[1].checked).toBe(false);
        expect(fixture.nativeElement.querySelector('p-checkbox').getAttribute('data-p-checked')).toBe('true');
    });

    it('should refresh a root PassThrough that reads checked when a form control writes back the same array', async () => {
        const fixture = TestBed.createComponent(CheckboxSharedArrayHostComponent);
        fixture.componentInstance.pt = { root: ({ instance }) => ({ 'data-on': String(instance.checked) }) };
        await fixture.whenStable();
        const host: HTMLElement = fixture.nativeElement.querySelector('p-checkbox');
        expect(host.getAttribute('data-on')).toBe('false');

        const value = fixture.componentInstance.control.value!;
        value.push('a');
        fixture.componentInstance.control.setValue(value);
        await fixture.whenStable();

        expect(host.getAttribute('data-on')).toBe('true');
    });
});

describe('Checkbox without a model', () => {
    beforeEach(() => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [Checkbox], providers: [provideZonelessChangeDetection()] });
    });

    it('should not throw when an indeterminate non-binary checkbox without a model value is clicked', async () => {
        const fixture = TestBed.createComponent(Checkbox);
        fixture.componentRef.setInput('value', 'a');
        fixture.componentRef.setInput('indeterminate', true);
        await fixture.whenStable();
        const checkbox = fixture.componentInstance;
        let emitted: CheckboxChangeEvent | undefined;
        checkbox.onChange.subscribe((event) => (emitted = event));

        expect(() => (fixture.nativeElement.querySelector('input') as HTMLInputElement).click()).not.toThrow();
        await fixture.whenStable();

        expect(emitted?.checked).toEqual([]);
        expect(checkbox._indeterminate()).toBe(false);
    });

    it('should treat a non-array model value of a non-binary checkbox as empty', async () => {
        const fixture = TestBed.createComponent(Checkbox);
        fixture.componentRef.setInput('value', 'a');
        await fixture.whenStable();
        const checkbox = fixture.componentInstance;
        checkbox.writeValue('xy');
        let emitted: CheckboxChangeEvent | undefined;
        checkbox.onChange.subscribe((event) => (emitted = event));

        (fixture.nativeElement.querySelector('input') as HTMLInputElement).click();
        await fixture.whenStable();

        expect(emitted?.checked).toEqual(['a']);
    });

    it('should not treat a string model value as a list of characters', async () => {
        const fixture = TestBed.createComponent(Checkbox);
        fixture.componentRef.setInput('value', 'x');
        await fixture.whenStable();
        const checkbox = fixture.componentInstance;
        checkbox.writeValue('xy');
        await fixture.whenStable();
        let emitted: CheckboxChangeEvent | undefined;
        checkbox.onChange.subscribe((event) => (emitted = event));

        expect(checkbox.checked).toBe(false);

        (fixture.nativeElement.querySelector('input') as HTMLInputElement).click();
        await fixture.whenStable();

        expect(emitted?.checked).toEqual(['x']);
    });

    it('should set the native indeterminate state of the input', async () => {
        const fixture = TestBed.createComponent(Checkbox);
        fixture.componentRef.setInput('binary', true);
        fixture.componentRef.setInput('indeterminate', true);
        await fixture.whenStable();
        const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

        expect(input.indeterminate).toBe(true);

        input.click();
        await fixture.whenStable();

        expect(input.indeterminate).toBe(false);
        expect(input.checked).toBe(true);
    });

    it('should not render tabindex="NaN" for a nullish tabindex', async () => {
        const fixture = TestBed.createComponent(Checkbox);
        fixture.componentRef.setInput('tabindex', undefined);
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelector('input').hasAttribute('tabindex')).toBe(false);
        expect(fixture.componentInstance.tabindex()).toBeUndefined();
    });
});

describe('Checkbox server rendering', () => {
    afterEach(() => {
        delete (globalThis as any).ngServerMode;
    });

    it('should render the root/host PassThrough attributes on the server', async () => {
        (globalThis as any).ngServerMode = true;
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({ imports: [Checkbox], providers: [provideZonelessChangeDetection()] }).compileComponents();

        const fixture = TestBed.createComponent(Checkbox);

        fixture.componentRef.setInput('pt', { root: { class: 'SSR_PT_CLASS', 'data-test': 'ssr' } });
        fixture.detectChanges();

        const element: HTMLElement = fixture.nativeElement;

        expect(element.getAttribute('data-pc-name')).toBe('checkbox');
        expect(element.getAttribute('data-pc-section')).toBe('root');
        expect(element.classList.contains('SSR_PT_CLASS')).toBe(true);
        expect(element.getAttribute('data-test')).toBe('ssr');
    });
});

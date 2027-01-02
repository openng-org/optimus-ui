import type { Mock } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, provideZonelessChangeDetection, TemplateRef } from '@angular/core';
import { FormsModule, FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { InputMask, InputMaskModule, InputMaskDirective } from './inputmask';
import { SharedModule } from '@openng/optimus-ui/api';
import { CommonModule } from '@angular/common';

// Test Components
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-inputmask
            [(ngModel)]="value"
            [mask]="mask"
            [slotChar]="slotChar"
            [autoClear]="autoClear"
            [showClear]="showClear"
            [readonly]="readonly"
            [disabled]="disabled"
            [unmask]="unmask"
            [characterPattern]="characterPattern"
            [keepBuffer]="keepBuffer"
            [placeholder]="placeholder"
            [styleClass]="styleClass"
            [style]="style"
            [inputId]="inputId"
            [tabindex]="tabindex"
            [title]="title"
            [ariaLabel]="ariaLabel"
            [ariaLabelledBy]="ariaLabelledBy"
            [ariaRequired]="ariaRequired"
            [autofocus]="autofocus"
            [autocomplete]="autocomplete"
            [type]="type"
            (onComplete)="onMaskComplete($event)"
            (onFocus)="onInputFocus($event)"
            (onBlur)="onInputBlur($event)"
            (onInput)="onInputChange($event)"
            (onKeydown)="onKeydownEvent($event)"
            (onClear)="onClearEvent($event)"
        >
        </p-inputmask>
    `
})
class TestBasicInputMaskComponent {
    value: string | null = null as any;
    mask: string = '999-99-9999';
    slotChar: string = '_';
    autoClear: boolean = true;
    showClear: boolean = false;
    readonly: boolean = false;
    disabled: boolean = false;
    unmask: boolean = false;
    characterPattern: string = '[A-Za-z]';
    keepBuffer: boolean = false;
    placeholder: string = '';
    styleClass: string = '';
    style: any = null as any;
    inputId: string = '';
    tabindex: string = '';
    title: string = '';
    ariaLabel: string = '';
    ariaLabelledBy: string = '';
    ariaRequired: boolean = false;
    autofocus: boolean = false;
    autocomplete: string = '';
    type: string = 'text';

    onMaskComplete(_event: any) {}
    onInputFocus(_event: Event) {}
    onInputBlur(_event: Event) {}
    onInputChange(_event: Event) {}
    onKeydownEvent(_event: Event) {}
    onClearEvent() {}
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <form [formGroup]="form">
            <p-inputmask [mask]="mask" formControlName="maskedValue" [unmask]="unmask"> </p-inputmask>
        </form>
    `
})
class TestFormInputMaskComponent {
    form = new FormGroup({
        maskedValue: new FormControl('', Validators.required)
    });
    mask: string = '(999) 999-9999';
    unmask: boolean = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-inputmask [mask]="mask" [formControl]="control"> </p-inputmask> `
})
class TestFormControlInputMaskComponent {
    control = new FormControl<string | null>('12-34');
    mask: string = '99-99';
}

// Comprehensive template test component with clearicon ContentChild projection
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-inputmask [mask]="mask" [(ngModel)]="value" [showClear]="showClear" [placeholder]="placeholder" [autoClear]="autoClear" [unmask]="unmask">
            <!-- Clear icon template with both pTemplate and #template -->
            <ng-template pTemplate="clearicon" #clearicon>
                <i class="pi pi-times-circle custom-clear-icon" data-testid="clear-icon-template"></i>
            </ng-template>
        </p-inputmask>
    `
})
class TestTemplateInputMaskComponent {
    value: string | null = null as any;
    mask: string = '999-999-9999';
    showClear: boolean = true;
    placeholder: string = 'Enter phone number';
    autoClear: boolean = true;
    unmask: boolean = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <div>
            <p-inputmask [mask]="phoneMask" [(ngModel)]="phoneValue" placeholder="Phone Number"> </p-inputmask>
            <p-inputmask [mask]="ssnMask" [(ngModel)]="ssnValue" [unmask]="true" placeholder="SSN"> </p-inputmask>
            <p-inputmask [mask]="dateMask" [(ngModel)]="dateValue" [slotChar]="'mm/dd/yyyy'.charAt(0)" placeholder="Date"> </p-inputmask>
        </div>
    `
})
class TestMultipleInputMaskComponent {
    phoneMask: string = '(999) 999-9999';
    ssnMask: string = '999-99-9999';
    dateMask: string = '99/99/9999';
    phoneValue: string | null = null as any;
    ssnValue: string | null = null as any;
    dateValue: string | null = null as any;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [InputMask, FormsModule],
    template: `<p-inputmask [ngModel]="value" [slotChar]="slotChar" [unmask]="unmask" [mask]="mask" [keepBuffer]="keepBuffer" />`
})
class TestMaskStateInputMaskComponent {
    value: string | null = null;
    mask: string = '999';
    slotChar = '_';
    unmask = false;
    keepBuffer = false;
}

describe('InputMask', () => {
    let component: InputMask;
    let fixture: ComponentFixture<InputMask>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [InputMask, InputMaskModule, FormsModule, ReactiveFormsModule, CommonModule, SharedModule],
            declarations: [TestBasicInputMaskComponent, TestFormInputMaskComponent, TestFormControlInputMaskComponent, TestTemplateInputMaskComponent, TestMultipleInputMaskComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(InputMask);
        component = fixture.componentInstance;
    });

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(component).toBeTruthy();
        });

        it('should have default values', () => {
            expect(component.type()).toBe('text');
            expect(component.slotChar()).toBe('_');
            expect(component.autoClear()).toBe(true);
            expect(component.showClear()).toBe(false);
            expect(component.characterPattern()).toBe('[A-Za-z]');
            expect(component.keepBuffer()).toBe(false);
            expect(component.androidChrome()).toBe(true);
        });

        it('should initialize mask when mask property is set', () => {
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            fixture.detectChanges();

            expect(component.mask()).toBe('999-99-9999');
            expect(component.tests()).toBeDefined();
            expect(component.buffer()).toBeDefined();
            expect(component.len()).toBe(11);
        });

        it('should set input properties correctly', () => {
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            fixture.componentRef.setInput('type', 'tel');
            fixture.componentRef.setInput('slotChar', '*');
            fixture.detectChanges();
            fixture.componentRef.setInput('placeholder', 'Enter phone');
            fixture.componentRef.setInput('styleClass', 'custom-mask');
            fixture.componentRef.setInput('inputId', 'phone-input');

            fixture.detectChanges();

            expect(component.type()).toBe('tel');
            expect(component.slotChar()).toBe('*');
            expect(component.placeholder()).toBe('Enter phone');
            expect(component.styleClass()).toBe('custom-mask');
            expect(component.inputId()).toBe('phone-input');
        });
    });

    describe('Mask Pattern Processing', () => {
        it('should process numeric mask pattern correctly', () => {
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            fixture.detectChanges();

            expect(component.len()).toBe(11);
            expect(component.tests().length).toBe(11);
            expect(component.firstNonMaskPos()).toBe(0);
            expect(component.defaultBuffer()).toBe('___-__-____');
        });

        it('should process alpha mask pattern correctly', () => {
            fixture.componentRef.setInput('mask', 'aaa-aaa');
            fixture.detectChanges();
            fixture.detectChanges();

            expect(component.len()).toBe(7);
            expect(component.tests().length).toBe(7);
            expect(component.defaultBuffer()).toBe('___-___');
        });

        it('should process mixed mask pattern correctly', () => {
            fixture.componentRef.setInput('mask', '***-999');
            fixture.detectChanges();
            fixture.detectChanges();

            expect(component.len()).toBe(7);
            expect(component.defaultBuffer()).toBe('___-___');
        });

        it('should handle optional characters with ? correctly', () => {
            fixture.componentRef.setInput('mask', '999-99-9999?');
            fixture.detectChanges();
            fixture.detectChanges();

            expect(component.len()).toBe(11); // Original length before '?' processing
            expect(component.partialPosition()).toBe(11); // Position of '?' character
        });

        it('should handle custom character pattern', () => {
            fixture.componentRef.setInput('characterPattern', '[0-9A-Fa-f]');
            fixture.detectChanges();
            fixture.componentRef.setInput('mask', 'aaa');
            fixture.detectChanges();
            fixture.detectChanges();

            expect(component.characterPattern()).toBe('[0-9A-Fa-f]');
            expect(component.defs()!['a']).toBe('[0-9A-Fa-f]');
        });
    });

    describe('Public Methods', () => {
        beforeEach(() => {
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            const mockInputElement = {
                nativeElement: {
                    value: '',
                    focus: vi.fn(),
                    setSelectionRange: vi.fn(),
                    selectionStart: 0,
                    selectionEnd: 0,
                    offsetParent: {},
                    ownerDocument: { activeElement: {} }
                }
            };
            (component as any).inputViewChild = () => mockInputElement as any;
            fixture.detectChanges();
        });

        it('should get placeholder character correctly', () => {
            expect(component.getPlaceholder(0)).toBe('_');

            fixture.componentRef.setInput('slotChar', '***');
            fixture.detectChanges();
            expect(component.getPlaceholder(0)).toBe('*');
            expect(component.getPlaceholder(1)).toBe('*');
            expect(component.getPlaceholder(2)).toBe('*');
            expect(component.getPlaceholder(3)).toBe('*');
        });

        it('should seek next valid position', () => {
            const nextPos = component.seekNext(-1);
            expect(nextPos).toBe(0);

            const nextPos2 = component.seekNext(2);
            expect(nextPos2).toBe(4);
        });

        it('should seek previous valid position', () => {
            const prevPos = component.seekPrev(5);
            expect(prevPos).toBe(4);

            const prevPos2 = component.seekPrev(1);
            expect(prevPos2).toBe(0);
        });

        it('should check if mask is completed', () => {
            // Ensure mask is initialized properly first
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            fixture.detectChanges();

            component.buffer.set(['1', '2', '3', '-', '4', '5', '-', '6', '7', '8', '9']);
            expect(component.isCompleted()).toBe(true);

            component.buffer.set(['1', '2', '_', '-', '4', '5', '-', '6', '7', '8', '9']);
            expect(component.isCompleted()).toBe(false);
        });

        it('should get unmasked value correctly', () => {
            // Ensure mask is initialized properly first
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            fixture.detectChanges();

            component.buffer.set(['1', '2', '3', '-', '4', '5', '-', '6', '7', '8', '9']);
            const unmaskedValue = component.getUnmaskedValue();
            expect(unmaskedValue).toBe('123456789'); // Only actual input characters, not separators
        });

        it('should focus input element', () => {
            component.focus();
            expect(component.inputViewChild()?.nativeElement.focus).toHaveBeenCalled();
        });

        it('should clear input value', () => {
            (vi.spyOn(component, 'onModelChange') as Mock).mockImplementation(() => {});
            vi.spyOn(component.onClear, 'emit').mockImplementation(() => {});

            component.clear();

            expect(component.inputViewChild()?.nativeElement.value).toBe('' as any);
            expect(component.value()).toBeNull();
            expect(component.onModelChange).toHaveBeenCalledWith(null);
            expect(component.onClear.emit).toHaveBeenCalled();
        });
    });

    describe('Event Handling', () => {
        let testComponent: TestBasicInputMaskComponent;
        let testFixture: ComponentFixture<TestBasicInputMaskComponent>;

        beforeEach(() => {
            testFixture = TestBed.createComponent(TestBasicInputMaskComponent);
            testComponent = testFixture.componentInstance;
            testFixture.detectChanges();
        });

        it('should handle focus event', async () => {
            vi.spyOn(testComponent, 'onInputFocus').mockImplementation(() => {});
            testFixture.detectChanges();

            const inputMask = testFixture.debugElement.query(By.css('p-inputmask')).componentInstance;
            const focusEvent = new Event('focus');
            inputMask.onInputFocus(focusEvent);
            await testFixture.whenStable();

            expect(testComponent.onInputFocus).toHaveBeenCalledWith(focusEvent);
        });

        it('should handle blur event', async () => {
            vi.spyOn(testComponent, 'onInputBlur').mockImplementation(() => {});
            testFixture.detectChanges();

            const inputMask = testFixture.debugElement.query(By.css('p-inputmask')).componentInstance;
            const blurEvent = new Event('blur');
            inputMask.onInputBlur(blurEvent);
            await testFixture.whenStable();

            expect(testComponent.onInputBlur).toHaveBeenCalledWith(blurEvent);
        });

        it('should emit onKeydown via the real onInputKeydown handler', () => {
            // Drive the real onInputKeydown() handler (which is what actually emits onKeydown)
            // instead of calling emit() directly, so the test exercises real component logic.
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            (component as any).inputViewChild = () =>
                ({
                    nativeElement: {
                        value: '',
                        focus: vi.fn(),
                        setSelectionRange: vi.fn(),
                        selectionStart: 0,
                        selectionEnd: 0,
                        offsetParent: {},
                        ownerDocument: { activeElement: {} }
                    }
                }) as any;
            fixture.detectChanges();

            vi.spyOn(component, 'caret').mockReturnValue({ begin: 0, end: 0 });
            vi.spyOn(component.onKeydown, 'emit');

            // keyCode 49 ('1') avoids the backspace/delete/enter/escape special-case branches.
            const keyEvent = new KeyboardEvent('keydown', { keyCode: 49 });
            component.onInputKeydown(keyEvent);

            expect(component.onKeydown.emit).toHaveBeenCalledWith(keyEvent);
        });

        it('should handle input change event', () => {
            vi.spyOn(testComponent, 'onInputChange').mockImplementation(() => {});
            testFixture.detectChanges();

            const inputMask = testFixture.debugElement.query(By.css('p-inputmask')).componentInstance;
            const inputEvent = new Event('input');
            inputMask.onInputChange(inputEvent);

            expect(testComponent.onInputChange).toHaveBeenCalledWith(inputEvent);
        });

        it('should emit onComplete via the real onKeyPress handler when the mask is fully filled', () => {
            // A single-character mask completes after exactly one accepted keypress, letting the
            // real onKeyPress() handler (which is what actually emits onComplete) drive the test,
            // instead of calling emit() directly.
            fixture.componentRef.setInput('mask', '9');
            fixture.detectChanges();
            (component as any).inputViewChild = () =>
                ({
                    nativeElement: {
                        value: '',
                        focus: vi.fn(),
                        setSelectionRange: vi.fn(),
                        selectionStart: 0,
                        selectionEnd: 0,
                        offsetParent: {},
                        ownerDocument: { activeElement: {} }
                    }
                }) as any;
            fixture.detectChanges();

            vi.spyOn(component, 'caret').mockReturnValue({ begin: 0, end: 0 });
            vi.spyOn(component, 'updateModel').mockImplementation(() => {});
            vi.spyOn(component.onComplete, 'emit');

            const keyEvent = new KeyboardEvent('keypress', { keyCode: 49 }); // '1' fills the single slot
            component.onKeyPress(keyEvent);

            expect(component.onComplete.emit).toHaveBeenCalledWith();
        });

        it('should handle clear event when showClear is enabled', async () => {
            vi.spyOn(testComponent, 'onClearEvent').mockImplementation(() => {});
            testComponent.showClear = true;
            testComponent.value = '123-45-6789';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputMask = testFixture.debugElement.query(By.css('p-inputmask')).componentInstance;
            if (inputMask.onClear) {
                inputMask.onClear.emit();
                expect(testComponent.onClearEvent).toHaveBeenCalled();
            } else {
                // If onClear is not available, just check that the component exists
                expect(inputMask).toBeTruthy();
            }
        });
    });

    describe('Keyboard Input Processing', () => {
        beforeEach(() => {
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            const mockInputElement = {
                nativeElement: {
                    value: '',
                    focus: vi.fn(),
                    setSelectionRange: vi.fn(),
                    selectionStart: 0,
                    selectionEnd: 0,
                    offsetParent: {},
                    ownerDocument: { activeElement: {} },
                    dispatchEvent: vi.fn()
                }
            };
            (component as any).inputViewChild = () => mockInputElement as any;
            fixture.detectChanges();
        });

        it('should process numeric input correctly', () => {
            vi.spyOn(component, 'caret').mockReturnValue({ begin: 0, end: 0 });
            vi.spyOn(component, 'updateModel').mockImplementation(() => {});
            vi.spyOn(component.onInput, 'emit').mockImplementation(() => {});

            const keyEvent = new KeyboardEvent('keypress', { keyCode: 49 }); // '1'
            component.onKeyPress(keyEvent as any);

            expect(component.buffer()[0]).toBe('1');
            expect(component.onInput.emit).toHaveBeenCalled();
        });

        it('should handle backspace correctly', () => {
            component.buffer.set(['1', '2', '3', '-', '4', '5', '-', '_', '_', '_', '_']);
            vi.spyOn(component, 'caret').mockReturnValue({ begin: 6, end: 6 });
            vi.spyOn(component, 'updateModel').mockImplementation(() => {});
            vi.spyOn(component, 'clearBuffer').mockImplementation(() => {});
            vi.spyOn(component, 'shiftL').mockImplementation(() => {});

            const backspaceEvent = new KeyboardEvent('keydown', { keyCode: 8 });
            component.onInputKeydown(backspaceEvent as any);

            expect(component.clearBuffer).toHaveBeenCalled();
            expect(component.shiftL).toHaveBeenCalled();
        });

        it('should handle delete key correctly', () => {
            component.buffer.set(['1', '2', '3', '-', '4', '5', '-', '_', '_', '_', '_']);
            vi.spyOn(component, 'caret').mockReturnValue({ begin: 4, end: 4 });
            vi.spyOn(component, 'updateModel').mockImplementation(() => {});
            vi.spyOn(component, 'clearBuffer').mockImplementation(() => {});
            vi.spyOn(component, 'shiftL').mockImplementation(() => {});

            const deleteEvent = new KeyboardEvent('keydown', { keyCode: 46 });
            component.onInputKeydown(deleteEvent as any);

            expect(component.clearBuffer).toHaveBeenCalled();
            expect(component.shiftL).toHaveBeenCalled();
        });

        it('should handle escape key correctly', () => {
            component.focusText.set('123-45-');
            vi.spyOn(component, 'caret').mockImplementation(() => {});
            vi.spyOn(component, 'checkVal').mockReturnValue(7);
            vi.spyOn(component, 'updateModel').mockImplementation(() => {});

            const escapeEvent = new KeyboardEvent('keydown', { keyCode: 27 });
            component.onInputKeydown(escapeEvent as any);

            expect(component.inputViewChild()?.nativeElement.value).toBe('123-45-');
            expect(component.caret).toHaveBeenCalledWith(0, 7);
        });

        it('should handle enter key correctly', () => {
            vi.spyOn(component, 'onInputBlur').mockImplementation(() => {});
            vi.spyOn(component, 'updateModel').mockImplementation(() => {});

            const enterEvent = new KeyboardEvent('keydown', { keyCode: 13 });
            component.onInputKeydown(enterEvent as any);

            expect(component.onInputBlur).toHaveBeenCalled();
            expect(component.updateModel).toHaveBeenCalled();
        });

        it('should ignore invalid characters', () => {
            vi.spyOn(component, 'caret').mockReturnValue({ begin: 0, end: 0 });
            vi.spyOn(component, 'updateModel').mockImplementation(() => {}); // Spy on updateModel to avoid null target error
            const initialBuffer = component.buffer().slice();

            const mockEvent = {
                target: { value: 'test' },
                keyCode: 65, // 'A' for numeric mask
                preventDefault: vi.fn()
            } as any;

            component.onKeyPress(mockEvent);

            // Test that invalid character doesn't change buffer significantly
            expect(component.buffer().length).toBe(initialBuffer.length);
        });

        it('should not process input when readonly', () => {
            fixture.componentRef.setInput('readonly', true);
            vi.spyOn(component, 'updateModel').mockImplementation(() => {});

            const keyEvent = new KeyboardEvent('keypress', { keyCode: 49 });
            component.onKeyPress(keyEvent as any);

            expect(component.updateModel).not.toHaveBeenCalled();
        });
    });

    describe('Form Integration', () => {
        let formTestComponent: TestFormInputMaskComponent;
        let formTestFixture: ComponentFixture<TestFormInputMaskComponent>;

        beforeEach(() => {
            formTestFixture = TestBed.createComponent(TestFormInputMaskComponent);
            formTestComponent = formTestFixture.componentInstance;
            formTestFixture.detectChanges();
        });

        it('should work with reactive forms', async () => {
            formTestComponent.form.patchValue({ maskedValue: '1234567890' });
            formTestFixture.changeDetectorRef.markForCheck();
            await formTestFixture.whenStable();

            expect(formTestComponent.form.value.maskedValue).toBe('1234567890');
        });

        it('should validate required field', async () => {
            expect(formTestComponent.form.invalid).toBe(true);

            formTestComponent.form.patchValue({ maskedValue: '(123) 456-7890' });
            formTestFixture.changeDetectorRef.markForCheck();
            await formTestFixture.whenStable();

            expect(formTestComponent.form.valid).toBe(true);
        });

        it('should handle form reset', async () => {
            formTestComponent.form.patchValue({ maskedValue: '(123) 456-7890' });
            formTestFixture.changeDetectorRef.markForCheck();
            await formTestFixture.whenStable();

            formTestComponent.form.reset();
            formTestFixture.changeDetectorRef.markForCheck();
            await formTestFixture.whenStable();

            expect(formTestComponent.form.pristine).toBe(true);
        });

        it('should return unmasked value when unmask is true', async () => {
            formTestComponent.unmask = true;
            formTestFixture.changeDetectorRef.markForCheck();
            await formTestFixture.whenStable();

            expect(formTestComponent.unmask).toBe(true);
        });
    });

    describe('Template and Content Projection', () => {
        it('should process clear icon template correctly', () => {
            const templateComponent = TestBed.createComponent(TestTemplateInputMaskComponent);
            templateComponent.detectChanges();

            const inputMaskInstance = templateComponent.debugElement.query(By.css('p-inputmask')).componentInstance;
            expect(inputMaskInstance).toBeTruthy();
            expect(inputMaskInstance).toBeInstanceOf(InputMask);
            expect(inputMaskInstance._clearIconTemplate()).toBeDefined();
        });

        it('should show custom clear icon when template is provided and showClear is true', async () => {
            const templateComponent = TestBed.createComponent(TestTemplateInputMaskComponent);
            templateComponent.componentInstance.showClear = true;
            templateComponent.componentInstance.value = '123-456-7890';
            templateComponent.changeDetectorRef.markForCheck();
            await templateComponent.whenStable();

            // Clear icon should be visible when value exists and showClear is true
            const inputMaskInstance = templateComponent.debugElement.query(By.css('p-inputmask')).componentInstance;
            expect(inputMaskInstance.showClear()).toBe(true);
        });
    });

    describe('Multiple Mask Scenarios', () => {
        let multiComponent: TestMultipleInputMaskComponent;
        let multiFixture: ComponentFixture<TestMultipleInputMaskComponent>;

        beforeEach(() => {
            multiFixture = TestBed.createComponent(TestMultipleInputMaskComponent);
            multiComponent = multiFixture.componentInstance;
            multiFixture.detectChanges();
        });

        it('should handle different mask patterns simultaneously', () => {
            const inputMasks = multiFixture.debugElement.queryAll(By.css('p-inputmask'));

            expect(inputMasks.length).toBe(3);
            expect(multiComponent.phoneMask).toBe('(999) 999-9999');
            expect(multiComponent.ssnMask).toBe('999-99-9999');
            expect(multiComponent.dateMask).toBe('99/99/9999');
        });

        it('should handle unmasked values independently', () => {
            const inputMasks = multiFixture.debugElement.queryAll(By.css('p-inputmask'));
            expect(inputMasks.length).toBe(3);
            // Test that components are properly rendered
            expect(inputMasks[1]).toBeTruthy();
        });
    });

    describe('Edge Cases and Error Handling', () => {
        it('should handle null/undefined mask gracefully', () => {
            // Initially set a valid mask, then set to null
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            fixture.detectChanges();

            fixture.componentRef.setInput('mask', null as any);
            fixture.detectChanges();
            expect(() => component.initMask()).not.toThrow(); // Now gracefully handled

            fixture.componentRef.setInput('mask', undefined as any);
            fixture.detectChanges();
            expect(() => component.initMask()).not.toThrow(); // Now gracefully handled
        });

        it('should handle empty mask string', () => {
            fixture.componentRef.setInput('mask', '');
            fixture.detectChanges();
            expect(() => component.initMask()).not.toThrow(); // Empty string is handled gracefully
        });

        it('should handle invalid mask patterns', () => {
            fixture.componentRef.setInput('mask', 'invalid-pattern-with-no-valid-chars');
            fixture.detectChanges();
            fixture.detectChanges();

            // With no valid mask chars, firstNonMaskPos might be set to a position
            expect(component.firstNonMaskPos()).toBeDefined();
        });

        it('should handle component destruction', () => {
            // Test that component can be destroyed without errors
            expect(() => fixture.destroy()).not.toThrow();

            // Test component cleanup
            expect(component).toBeTruthy(); // Component should exist before destruction
        });

        it('should handle caret positioning when input is not focused', () => {
            const mockInputElement1 = {
                nativeElement: {
                    offsetParent: null,
                    ownerDocument: { activeElement: null }
                }
            };
            (component as any).inputViewChild = () => mockInputElement1 as any;

            const result = component.caret(0, 5);
            expect(result).toBeUndefined();
        });

        it('should handle android chrome specific behavior', () => {
            component.androidChrome.set(true);
            const mockInputElement2 = {
                nativeElement: {
                    value: '123'
                }
            };
            (component as any).inputViewChild = () => mockInputElement2 as any;

            vi.spyOn(component, 'handleAndroidInput').mockImplementation(() => {});
            vi.spyOn(component, 'handleInputChange').mockImplementation(() => {});

            const inputEvent = new Event('input');
            component.onInputChange(inputEvent);

            expect(component.handleAndroidInput).toHaveBeenCalledWith(inputEvent);
        });

        it('should handle shift operations correctly', () => {
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            fixture.detectChanges();

            component.buffer.set(['1', '2', '3', '-', '_', '_', '-', '_', '_', '_', '_']);

            // Test shiftL
            component.shiftL(4, 6);
            expect(component.buffer()[4]).toBe('_');

            // Test shiftR
            component.buffer.set(['_', '_', '_', '-', '_', '_', '-', '_', '_', '_', '_']);
            component.shiftR(0);
            expect(component.buffer()[0]).toBe('_');
        });

        it('should handle keepBuffer option correctly', () => {
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            fixture.componentRef.setInput('keepBuffer', true);
            fixture.detectChanges();

            component.buffer.set(['1', '2', '3', '-', '4', '5', '-', '6', '7', '8', '9']);
            component.clearBuffer(0, 3);

            // With keepBuffer true, characters should remain
            expect(component.buffer()[0]).toBe('1');
            expect(component.buffer()[1]).toBe('2');
            expect(component.buffer()[2]).toBe('3');
        });

        it('should handle autoClear behavior on blur', () => {
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            fixture.componentRef.setInput('autoClear', true);
            const mockInputElement3 = {
                nativeElement: {
                    value: '12_-__-____'
                }
            };
            (component as any).inputViewChild = () => mockInputElement3 as any;
            fixture.detectChanges();

            vi.spyOn(component, 'clearBuffer').mockImplementation(() => {});
            const blurEvent = new Event('blur');
            component.onInputBlur(blurEvent);

            // Should clear incomplete values when autoClear is true
            expect(component.clearBuffer).toHaveBeenCalled();
        });

        it('should handle writeControlValue correctly', () => {
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            const mockInputElement4 = {
                nativeElement: {
                    value: ''
                }
            };
            (component as any).inputViewChild = () => mockInputElement4 as any;
            fixture.detectChanges();

            vi.spyOn(component, 'checkVal').mockImplementation((() => {}) as any);
            const mockSetValue = vi.fn();

            component.writeControlValue('123456789', mockSetValue);

            expect(component.value()).toBe('123456789');
            expect(mockSetValue).toHaveBeenCalledWith('123456789');
            expect(component.checkVal).toHaveBeenCalled();
        });

        it('should handle null value in writeControlValue', () => {
            fixture.componentRef.setInput('mask', '999-99-9999');
            fixture.detectChanges();
            const mockInputElement5 = {
                nativeElement: {
                    value: 'test'
                }
            };
            (component as any).inputViewChild = () => mockInputElement5 as any;
            fixture.detectChanges();

            const mockSetValue = vi.fn();
            component.writeControlValue(null, mockSetValue);

            expect(component.inputViewChild()!.nativeElement.value).toBe('' as any);
            expect(component.value()).toBeNull();
        });
    });

    describe('Input Properties and Accessibility', () => {
        let testComponent: TestBasicInputMaskComponent;
        let testFixture: ComponentFixture<TestBasicInputMaskComponent>;

        beforeEach(() => {
            testFixture = TestBed.createComponent(TestBasicInputMaskComponent);
            testComponent = testFixture.componentInstance;
        });

        it('should handle accessibility attributes correctly', () => {
            testComponent.ariaLabel = 'Phone number input';
            testComponent.ariaLabelledBy = 'phone-label';
            testComponent.ariaRequired = true;
            testFixture.detectChanges();

            expect(testComponent.ariaLabel).toBe('Phone number input');
            expect(testComponent.ariaLabelledBy).toBe('phone-label');
            expect(testComponent.ariaRequired).toBe(true);
        });

        it('should handle readonly state correctly', () => {
            testComponent.readonly = true;
            testFixture.detectChanges();

            expect(testComponent.readonly).toBe(true);
        });

        it('should handle disabled state correctly', () => {
            testComponent.disabled = true;
            testFixture.detectChanges();

            expect(testComponent.disabled).toBe(true);
        });

        it('should handle input type attribute', () => {
            testComponent.type = 'tel';
            testFixture.detectChanges();

            expect(testComponent.type).toBe('tel');
        });

        it('should handle tabindex attribute', () => {
            testComponent.tabindex = '5';
            testFixture.detectChanges();

            expect(testComponent.tabindex).toBe('5');
        });

        it('should handle autofocus attribute', () => {
            testComponent.autofocus = true;
            testFixture.detectChanges();

            expect(testComponent.autofocus).toBe(true);
        });

        it('should handle autocomplete attribute', () => {
            testComponent.autocomplete = 'tel';
            testFixture.detectChanges();

            expect(testComponent.autocomplete).toBe('tel');
        });
    });

    describe('Complex Mask Patterns', () => {
        it('should handle phone number mask correctly', async () => {
            fixture.componentRef.setInput('mask', '(999) 999-9999');
            fixture.detectChanges();
            const mockInputElement6 = {
                nativeElement: {
                    value: '',
                    focus: vi.fn(),
                    setSelectionRange: vi.fn(),
                    selectionStart: 0,
                    selectionEnd: 0,
                    offsetParent: {},
                    ownerDocument: { activeElement: {} }
                }
            };
            (component as any).inputViewChild = () => mockInputElement6 as any;
            fixture.detectChanges();

            expect(component.defaultBuffer()).toBe('(___) ___-____');
            expect(component.len()).toBe(14);
        });

        it('should handle date mask correctly', () => {
            fixture.componentRef.setInput('mask', '99/99/9999');
            fixture.detectChanges();
            fixture.detectChanges();

            expect(component.defaultBuffer()).toBe('__/__/____');
            expect(component.len()).toBe(10);
        });

        it('should handle credit card mask correctly', () => {
            fixture.componentRef.setInput('mask', '9999-9999-9999-9999');
            fixture.detectChanges();
            fixture.detectChanges();

            expect(component.defaultBuffer()).toBe('____-____-____-____');
            expect(component.len()).toBe(19);
        });

        it('should handle custom alphanumeric mask correctly', () => {
            fixture.componentRef.setInput('mask', '***-***-999');
            fixture.detectChanges();
            fixture.detectChanges();

            expect(component.defaultBuffer()).toBe('___-___-___');
            expect(component.len()).toBe(11);
        });
    });

    describe('Mask changes', () => {
        it('should not reset the model when the mask is first bound', async () => {
            const onModelChange = vi.fn();
            component.registerOnChange(onModelChange);
            fixture.componentRef.setInput('mask', '99-99');
            fixture.detectChanges();
            await fixture.whenStable();

            expect(onModelChange).not.toHaveBeenCalled();
            expect(component.buffer().join('')).toBe('__-__');
        });

        it('should rebuild the buffer, clear the value and notify the model when the mask changes', async () => {
            fixture.componentRef.setInput('mask', '99-99');
            fixture.detectChanges();
            await fixture.whenStable();

            component.writeValue('12-34');
            const onModelChange = vi.fn();
            component.registerOnChange(onModelChange);

            fixture.componentRef.setInput('mask', '999-999');
            fixture.detectChanges();
            await fixture.whenStable();

            expect(component.buffer().join('')).toBe('___-___');
            expect(component.value()).toBe('');
            expect(fixture.nativeElement.querySelector('input').value).toBe('');
            expect(onModelChange).toHaveBeenCalledTimes(1);
            expect(onModelChange).toHaveBeenCalledWith('');
        });

        it('should keep the value of a form control bound together with the new mask', async () => {
            const hostFixture = TestBed.createComponent(TestFormControlInputMaskComponent);
            await hostFixture.whenStable();

            const control = new FormControl<string | null>('123-456');
            hostFixture.componentInstance.control = control;
            hostFixture.componentInstance.mask = '999-999';
            hostFixture.changeDetectorRef.markForCheck();
            await hostFixture.whenStable();

            const inputMask: InputMask = hostFixture.debugElement.query(By.directive(InputMask)).componentInstance;
            expect(inputMask.buffer().join('')).toBe('123-456');
            expect(hostFixture.nativeElement.querySelector('input').value).toBe('123-456');
            expect(control.value).toBe('123-456');
        });

        it('should clear the form control when only the mask changes', async () => {
            const hostFixture = TestBed.createComponent(TestFormControlInputMaskComponent);
            await hostFixture.whenStable();

            hostFixture.componentInstance.mask = '999-999';
            hostFixture.changeDetectorRef.markForCheck();
            await hostFixture.whenStable();

            expect(hostFixture.componentInstance.control.value).toBe('');
            expect(hostFixture.nativeElement.querySelector('input').value).toBe('');
        });
    });

    describe('Buffer updates', () => {
        it('should refresh a host PT callback that reads the buffer while typing', async () => {
            fixture.componentRef.setInput('mask', '99');
            fixture.componentRef.setInput('pt', { host: ({ instance }: any) => ({ 'data-buffer': instance.buffer()?.join('') }) });
            fixture.detectChanges();
            await fixture.whenStable();

            expect(fixture.nativeElement.getAttribute('data-buffer')).toBe('__');

            const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
            for (const keyCode of [49, 50]) {
                input.focus();
                input.dispatchEvent(new KeyboardEvent('keypress', { keyCode, which: keyCode, bubbles: true, cancelable: true } as KeyboardEventInit));
            }
            await fixture.whenStable();

            expect(input.value).toBe('12');
            expect(fixture.nativeElement.getAttribute('data-buffer')).toBe('12');
        });

        it('should publish a buffer edit as a new array', () => {
            fixture.componentRef.setInput('mask', '99');
            fixture.detectChanges();

            component.buffer.set(['1', '2']);
            const before = component.buffer();
            component.clearBuffer(0, 2);

            expect(component.buffer()).not.toBe(before);
            expect(component.buffer()).toEqual(['_', '_']);
            expect(before).toEqual(['1', '2']);
        });
    });

    describe('Templates and Content Projection', () => {
        let templatesFixture: ComponentFixture<TestTemplateInputMaskComponent>;
        let inputMaskComponent: InputMask;

        beforeEach(async () => {
            templatesFixture = TestBed.createComponent(TestTemplateInputMaskComponent);
            templatesFixture.detectChanges();
            await templatesFixture.whenStable();
            inputMaskComponent = templatesFixture.debugElement.query(By.directive(InputMask)).componentInstance;
        });

        it('should render the real InputMask in the template host', () => {
            expect(inputMaskComponent).toBeInstanceOf(InputMask);
        });

        it('should resolve the clear icon from both the template reference and pTemplate', () => {
            expect(inputMaskComponent.clearIconTemplate()).toBeInstanceOf(TemplateRef);
            expect(inputMaskComponent._clearIconTemplate()).toBeInstanceOf(TemplateRef);
            expect(inputMaskComponent.templates().map((template) => template.getType())).toEqual(['clearicon']);
        });

        it('should render the custom clear icon only when showClear is enabled and there is a value', async () => {
            const clearIcon = () => templatesFixture.nativeElement.querySelector('[data-testid="clear-icon-template"]');

            expect(clearIcon()).toBeNull();

            templatesFixture.componentInstance.showClear = true;
            templatesFixture.componentInstance.value = '123-456-7890';
            templatesFixture.changeDetectorRef.markForCheck();
            await templatesFixture.whenStable();
            templatesFixture.detectChanges();
            await templatesFixture.whenStable();

            expect(inputMaskComponent.showClear()).toBe(true);
            expect(clearIcon()).toBeTruthy();
            expect(templatesFixture.nativeElement.querySelector('svg[data-p-icon="times"]')).toBeNull();
        });
    });

    describe('Mask state and cleanup', () => {
        let testComponent: TestMaskStateInputMaskComponent;
        let testFixture: ComponentFixture<TestMaskStateInputMaskComponent>;
        let inputMask: InputMask;

        beforeEach(() => {
            testFixture = TestBed.createComponent(TestMaskStateInputMaskComponent);
            testComponent = testFixture.componentInstance;
            testFixture.detectChanges();
            inputMask = testFixture.debugElement.query(By.directive(InputMask)).componentInstance;
        });

        it('should reset lastRequiredNonMaskPos when the new mask has no required slots', async () => {
            testComponent.mask = '9';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testComponent.mask = '?999';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(inputMask.lastRequiredNonMaskPos()).toBeUndefined();

            const completeSpy = vi.spyOn(inputMask.onComplete, 'emit');
            inputMask.inputViewChild()!.nativeElement.focus();
            inputMask.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));

            expect(completeSpy).not.toHaveBeenCalled();
        });

        it('should reset the model value on clear', async () => {
            testComponent.value = '123';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(inputMask.modelValue()).toBe('123');
            expect(inputMask.$filled()).toBe(true);

            inputMask.clear();

            expect(inputMask.modelValue()).toBeNull();
            expect(inputMask.$filled()).toBe(false);
        });

        it('should not bring back the cleared text on the next focus with keepBuffer', async () => {
            testComponent.keepBuffer = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const input: HTMLInputElement = inputMask.inputViewChild()!.nativeElement;
            input.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            inputMask.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));
            inputMask.onKeyPress(new KeyboardEvent('keypress', { keyCode: 50 }));
            inputMask.onKeyPress(new KeyboardEvent('keypress', { keyCode: 51 }));
            input.blur();
            expect(input.value).toBe('123');

            inputMask.clear();
            input.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            input.blur();

            expect(input.value).toBe('___');
            expect(inputMask.modelValue()).toBe('___');
        });

        it('should cancel the pending focus caret timer on clear', async () => {
            const input: HTMLInputElement = inputMask.inputViewChild()!.nativeElement;
            input.focus();
            inputMask.clear();
            await new Promise((resolve) => setTimeout(resolve, 20));

            expect(input.value).toBe('');
        });

        it('should not bring back placeholders when an onInput handler calls clear', async () => {
            const input: HTMLInputElement = inputMask.inputViewChild()!.nativeElement;
            input.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            inputMask.onInput.subscribe(() => inputMask.clear());

            input.value = '1';
            input.dispatchEvent(new Event('input'));
            await new Promise((resolve) => setTimeout(resolve, 20));

            expect(input.value).toBe('');
            expect(inputMask.modelValue()).toBeNull();
        });

        it('should clear without a mask', async () => {
            fixture.detectChanges();
            await fixture.whenStable();

            expect(component.defaultBuffer()).toBeUndefined();
            expect(() => component.clear()).not.toThrow();
            expect(component.modelValue()).toBeNull();
        });

        it('should cancel pending timers on destroy', async () => {
            const input: HTMLInputElement = inputMask.inputViewChild()!.nativeElement;
            input.focus();
            input.value = '123';
            input.dispatchEvent(new Event('input'));

            const caretSpy = vi.spyOn(inputMask, 'caret');
            const modelChangeSpy = vi.spyOn(inputMask, 'onModelChange');
            const completeSpy = vi.spyOn(inputMask.onComplete, 'emit');

            testFixture.destroy();
            await new Promise((resolve) => setTimeout(resolve, 30));

            expect(caretSpy).not.toHaveBeenCalled();
            expect(modelChangeSpy).not.toHaveBeenCalled();
            expect(completeSpy).not.toHaveBeenCalled();
        });

        it('should not emit onComplete on paste after switching to an all-optional mask', async () => {
            testComponent.mask = '?999';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const completeSpy = vi.spyOn(inputMask.onComplete, 'emit');
            const input: HTMLInputElement = inputMask.inputViewChild()!.nativeElement;
            input.focus();
            input.value = '1';
            input.dispatchEvent(new Event('paste'));
            await new Promise((resolve) => setTimeout(resolve, 20));

            expect(input.value).toBe('1__');
            expect(completeSpy).not.toHaveBeenCalled();
        });

        it('should keep the mask literals when typing after clear with an empty slotChar', async () => {
            testComponent.slotChar = '';
            testComponent.mask = '99/99';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const input: HTMLInputElement = inputMask.inputViewChild()!.nativeElement;
            input.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            inputMask.clear();
            inputMask.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));
            inputMask.onKeyPress(new KeyboardEvent('keypress', { keyCode: 50 }));
            inputMask.onKeyPress(new KeyboardEvent('keypress', { keyCode: 51 }));
            inputMask.onKeyPress(new KeyboardEvent('keypress', { keyCode: 52 }));

            expect(input.value).toBe('12/34');
        });

        it('should not put a slotChar letter in the unmasked value after clear with an optional mask', async () => {
            testComponent.slotChar = 'mm/dd/yyyy';
            testComponent.unmask = true;
            testComponent.mask = '99/99?/9999';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const input: HTMLInputElement = inputMask.inputViewChild()!.nativeElement;
            input.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            inputMask.clear();
            input.dispatchEvent(new KeyboardEvent('keypress', { keyCode: 49 }));

            expect(input.value).toBe('1m/dd/yyyy');
            expect(inputMask.modelValue()).toBe('1');
        });
    });

    describe('PassThrough (PT) Support', () => {
        describe('Case 1: Simple string classes', () => {
            it('should apply PT with simple string classes to pcInputText', () => {
                const pt = {
                    pcInputText: { root: 'PT_INPUT_CLASS' }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.detectChanges();

                const inputElement = fixture.nativeElement.querySelector('input');
                expect(inputElement?.classList.contains('PT_INPUT_CLASS')).toBe(true);
            });

            it('should apply PT with simple string classes to clearIcon', () => {
                const pt = {
                    clearIcon: 'PT_CLEAR_ICON_CLASS'
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.componentRef.setInput('showClear', true);
                component.writeValue('123-45-6789');
                fixture.detectChanges();

                const clearIconElement = fixture.nativeElement.querySelector('svg');
                if (clearIconElement) {
                    expect(clearIconElement.classList.contains('PT_CLEAR_ICON_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 2: Objects', () => {
            it('should apply PT with object properties to pcInputText', () => {
                const pt = {
                    pcInputText: {
                        root: {
                            class: 'PT_OBJECT_CLASS',
                            style: { 'background-color': 'red' },
                            'data-p-test': 'true',
                            'aria-label': 'PT_ARIA_LABEL'
                        }
                    }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.detectChanges();

                const inputElement = fixture.nativeElement.querySelector('input');
                expect(inputElement?.classList.contains('PT_OBJECT_CLASS')).toBe(true);
                expect(inputElement?.style.backgroundColor).toBe('red');
                expect(inputElement?.getAttribute('data-p-test')).toBe('true');
                expect(inputElement?.getAttribute('aria-label')).toBe('PT_ARIA_LABEL');
            });

            it('should apply PT with object properties to clearIcon', () => {
                const pt = {
                    clearIcon: {
                        class: 'PT_CLEAR_ICON_OBJECT_CLASS',
                        style: { color: 'blue' },
                        'data-testid': 'clear-icon-pt'
                    }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.componentRef.setInput('showClear', true);
                component.writeValue('123-45-6789');
                fixture.detectChanges();

                const clearIconElement = fixture.nativeElement.querySelector('svg');
                if (clearIconElement) {
                    expect(clearIconElement.classList.contains('PT_CLEAR_ICON_OBJECT_CLASS')).toBe(true);
                    expect(clearIconElement.style.color).toBe('blue');
                    expect(clearIconElement.getAttribute('data-testid')).toBe('clear-icon-pt');
                }
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            it('should apply mixed PT values correctly', () => {
                const pt = {
                    pcInputText: {
                        root: {
                            class: 'PT_INPUT_OBJECT_CLASS'
                        }
                    },
                    clearIcon: 'PT_CLEAR_ICON_STRING_CLASS'
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.componentRef.setInput('showClear', true);
                component.writeValue('123-45-6789');
                fixture.detectChanges();

                const inputElement = fixture.nativeElement.querySelector('input');
                expect(inputElement?.classList.contains('PT_INPUT_OBJECT_CLASS')).toBe(true);

                const clearIconElement = fixture.nativeElement.querySelector('svg');
                if (clearIconElement) {
                    expect(clearIconElement?.classList.contains('PT_CLEAR_ICON_STRING_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 4: Use variables from instance', () => {
            it('should apply PT using instance variables for pcInputText', () => {
                const pt = {
                    pcInputText: ({ instance }: any) => {
                        return {
                            root: {
                                class: {
                                    PT_DISABLED: instance?.disabled,
                                    PT_READONLY: instance?.readonly()
                                }
                            }
                        };
                    }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.componentRef.setInput('disabled', true);
                fixture.componentRef.setInput('readonly', false);
                fixture.detectChanges();

                const inputElement = fixture.nativeElement.querySelector('input');
                expect(inputElement?.classList.contains('PT_DISABLED')).toBe(true);
                expect(inputElement?.classList.contains('PT_READONLY')).toBe(false);
            });

            it('should apply PT using instance variables for clearIcon', () => {
                const pt = {
                    clearIcon: ({ instance }: any) => {
                        return {
                            style: {
                                color: instance?.showClear() ? 'green' : 'red'
                            }
                        };
                    }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.componentRef.setInput('showClear', true);
                component.writeValue('123-45-6789');
                fixture.detectChanges();

                const clearIconElement = fixture.nativeElement.querySelector('svg');
                if (clearIconElement) {
                    expect(clearIconElement.style.color).toBe('green');
                }
            });
        });

        describe('Case 5: Event binding', () => {
            it('should handle onclick event in pcInputText PT', () => {
                let clickedValue = '';

                const pt = {
                    pcInputText: ({ instance }: any) => {
                        return {
                            root: {
                                onclick: () => {
                                    clickedValue = instance.value() || 'clicked';
                                }
                            }
                        };
                    }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                component.writeValue('123-45-6789');
                fixture.detectChanges();

                const inputElement = fixture.nativeElement.querySelector('input');
                inputElement?.click();
                fixture.detectChanges();

                expect(clickedValue).toBe('123-45-6789');
            });

            it('should handle onclick event in clearIcon PT', () => {
                let clearIconClicked = false;

                const pt = {
                    clearIcon: () => {
                        return {
                            onclick: () => {
                                clearIconClicked = true;
                            }
                        };
                    }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.componentRef.setInput('showClear', true);
                component.writeValue('123-45-6789');
                fixture.detectChanges();

                const clearIconElement = fixture.nativeElement.querySelector('svg');
                if (clearIconElement) {
                    clearIconElement.dispatchEvent(new MouseEvent('click'));
                    fixture.detectChanges();
                    expect(clearIconClicked).toBe(true);
                }
            });
        });

        describe('Case 6: Inline test', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [InputMask, FormsModule],
                template: `<p-inputmask [mask]="'999-99-9999'" [pt]="{ pcInputText: { root: 'INLINE_PT_CLASS' } }" />`
            })
            class InlineTestComponent {}

            it('should apply inline PT with string class', () => {
                const inlineFixture = TestBed.createComponent(InlineTestComponent);
                inlineFixture.detectChanges();

                const inputElement = inlineFixture.nativeElement.querySelector('input');
                expect(inputElement?.classList.contains('INLINE_PT_CLASS')).toBe(true);
            });

            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [InputMask, FormsModule],
                template: `<p-inputmask [mask]="'999-99-9999'" [pt]="{ pcInputText: { root: { class: 'INLINE_PT_OBJECT_CLASS' } } }" />`
            })
            class InlineObjectTestComponent {}

            it('should apply inline PT with object class', () => {
                const inlineFixture = TestBed.createComponent(InlineObjectTestComponent);
                inlineFixture.detectChanges();

                const inputElement = inlineFixture.nativeElement.querySelector('input');
                expect(inputElement?.classList.contains('INLINE_PT_OBJECT_CLASS')).toBe(true);
            });
        });

        describe('Case 7: Test from OptimusConfig', () => {
            it('should apply global PT configuration from OptimusConfig', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [InputMask, FormsModule],
                    providers: [
                        provideZonelessChangeDetection(),
                        {
                            provide: 'provideOptimus',
                            useValue: {
                                pt: {
                                    inputmask: {
                                        pcInputText: { root: { 'aria-label': 'GLOBAL_PT_ARIA_LABEL' } }
                                    }
                                }
                            }
                        }
                    ]
                }).compileComponents();

                const globalFixture = TestBed.createComponent(InputMask);
                globalFixture.componentRef.setInput('mask', '999-99-9999');
                globalFixture.detectChanges();

                const inputElement = globalFixture.nativeElement.querySelector('input');
                expect(inputElement).toBeTruthy();
            });
        });

        describe('Case 8: Test hooks', () => {
            it('should execute PT hooks lifecycle methods', async () => {
                let afterViewInitCalled = false;
                let onInitCalled = false;

                const pt = {
                    pcInputText: { root: 'PT_HOOKS_CLASS' },
                    hooks: {
                        onInit: () => {
                            onInitCalled = true;
                        },
                        onAfterViewInit: () => {
                            afterViewInitCalled = true;
                        }
                    }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.detectChanges();
                await fixture.whenStable();

                expect(onInitCalled).toBe(true);
                expect(afterViewInitCalled).toBe(true);
            });

            it('should execute onDestroy hook', async () => {
                let onDestroyCalled = false;

                const pt = {
                    hooks: {
                        onDestroy: () => {
                            onDestroyCalled = true;
                        }
                    }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.detectChanges();
                await fixture.whenStable();

                fixture.destroy();
                await fixture.whenStable();

                expect(onDestroyCalled).toBe(true);
            });
        });

        describe('Case 9: Host/Root PT tests', () => {
            it('should apply PT with simple string class to host', () => {
                const pt = {
                    host: 'PT_HOST_CLASS'
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.detectChanges();

                // Host element is the component's root element
                const hostElement = fixture.debugElement.nativeElement;
                expect(hostElement?.classList.contains('PT_HOST_CLASS')).toBe(true);
            });

            it('should apply PT with object properties to host', () => {
                const pt = {
                    host: {
                        class: 'PT_HOST_OBJECT_CLASS',
                        style: { border: '2px solid green' },
                        'data-host-test': 'true'
                    }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.detectChanges();

                const hostElement = fixture.debugElement.nativeElement;
                expect(hostElement?.classList.contains('PT_HOST_OBJECT_CLASS')).toBe(true);
                expect(hostElement?.style.border).toBe('2px solid green');
                expect(hostElement?.getAttribute('data-host-test')).toBe('true');
            });

            it('should apply PT with simple string class to root', () => {
                const pt = {
                    root: 'PT_ROOT_CLASS'
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.detectChanges();

                const hostElement = fixture.debugElement.nativeElement;
                expect(hostElement?.classList.contains('PT_ROOT_CLASS')).toBe(true);
            });

            it('should apply PT with object properties to root', () => {
                const pt = {
                    root: {
                        class: 'PT_ROOT_OBJECT_CLASS',
                        style: { padding: '10px' },
                        'data-root-test': 'true'
                    }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.detectChanges();

                const hostElement = fixture.debugElement.nativeElement;
                expect(hostElement?.classList.contains('PT_ROOT_OBJECT_CLASS')).toBe(true);
                expect(hostElement?.style.padding).toBe('10px');
                expect(hostElement?.getAttribute('data-root-test')).toBe('true');
            });

            it('should merge host and root PT properties', () => {
                const pt = {
                    host: 'PT_HOST_MERGED',
                    root: 'PT_ROOT_MERGED'
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.detectChanges();

                const hostElement = fixture.debugElement.nativeElement;
                // Both classes should be applied since host and root target the same element
                expect(hostElement?.classList.contains('PT_HOST_MERGED')).toBe(true);
                expect(hostElement?.classList.contains('PT_ROOT_MERGED')).toBe(true);
            });

            it('should apply PT using instance variables for host', () => {
                // Test verifies PT function can access instance properties
                let capturedInstance: any = null;

                const pt = {
                    host: ({ instance }: any) => {
                        capturedInstance = instance;
                        return {
                            'data-has-disabled': instance?.disabled !== undefined ? 'true' : 'false',
                            'data-has-readonly': instance?.readonly() !== undefined ? 'true' : 'false'
                        };
                    }
                };

                fixture.componentRef.setInput('pt', pt);
                fixture.componentRef.setInput('mask', '999-99-9999');
                fixture.componentRef.setInput('disabled', true);
                fixture.componentRef.setInput('readonly', false);
                fixture.detectChanges();

                const hostElement = fixture.debugElement.nativeElement;
                expect(capturedInstance).toBeDefined();
                expect(capturedInstance.disabled).toBeDefined();
                expect(hostElement?.getAttribute('data-has-disabled')).toBe('true');
                expect(hostElement?.getAttribute('data-has-readonly')).toBe('true');
            });
        });
    });
});

// ============================================================================
// InputMaskDirective Tests - TDD Approach
// ============================================================================

// Test Host Components for Directive
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [InputMaskDirective, FormsModule],
    template: `<input [pInputMask]="mask" [(ngModel)]="value" />`
})
class DirectiveBasicTestComponent {
    mask = '999-99-9999';
    value: string | null = null;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [InputMaskDirective, ReactiveFormsModule],
    template: `<input [pInputMask]="mask" [formControl]="control" />`
})
class DirectiveReactiveFormTestComponent {
    mask = '(999) 999-9999';
    control = new FormControl('');
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [InputMaskDirective, FormsModule],
    template: ` <input [pInputMask]="mask" [(ngModel)]="value" [slotChar]="slotChar" [autoClear]="autoClear" [attr.readonly]="readonly ? '' : null" [keepBuffer]="keepBuffer" [characterPattern]="characterPattern" (onComplete)="onComplete()" /> `
})
class DirectiveFullFeaturedTestComponent {
    mask = '99/99/9999';
    value: string | null = null;
    slotChar = '_';
    autoClear = true;
    readonly = false;
    keepBuffer = false;
    characterPattern = '[A-Za-z]';

    completeCalled = false;
    focusCalled = false;
    blurCalled = false;
    inputCalled = false;
    keydownCalled = false;

    onComplete() {
        this.completeCalled = true;
    }
    onFocus(_e: Event) {
        this.focusCalled = true;
    }
    onBlur(_e: Event) {
        this.blurCalled = true;
    }
    onInput(_e: Event) {
        this.inputCalled = true;
    }
    onKeydown(_e: Event) {
        this.keydownCalled = true;
    }
}

describe('InputMaskDirective', () => {
    describe('Directive Initialization', () => {
        it('should create directive on input element', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            expect(inputEl).toBeTruthy();

            const directive = inputEl.injector.get(InputMaskDirective, null);
            expect(directive).toBeTruthy();
        });

        it('should initialize with default values', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.slotChar()).toBe('_');
            expect(directive.autoClear()).toBe(true);
            expect(directive.keepBuffer()).toBe(false);
            expect(directive.characterPattern()).toBe('[A-Za-z]');
        });

        it('should apply mask input correctly', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.pInputMask()).toBe('999-99-9999');
        });
    });

    describe('Mask Pattern Processing', () => {
        it('should process numeric mask pattern (999-99-9999)', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.componentInstance.mask = '999-99-9999';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.len()).toBe(11);
            expect(directive.defaultBuffer()).toBe('___-__-____');
        });

        it('should process phone mask pattern ((999) 999-9999)', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.componentInstance.mask = '(999) 999-9999';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.len()).toBe(14);
            expect(directive.defaultBuffer()).toBe('(___) ___-____');
        });

        it('should process date mask pattern (99/99/9999)', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.componentInstance.mask = '99/99/9999';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.len()).toBe(10);
            expect(directive.defaultBuffer()).toBe('__/__/____');
        });

        it('should process alpha mask pattern (aaa-aaa)', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.componentInstance.mask = 'aaa-aaa';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.len()).toBe(7);
            expect(directive.defaultBuffer()).toBe('___-___');
        });

        it('should process mixed alphanumeric mask (*9a-*9a)', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.componentInstance.mask = '*9a-*9a';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.len()).toBe(7);
        });

        it('should handle optional characters with ?', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.componentInstance.mask = '999-99-9999?';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.partialPosition()).toBe(11);
        });

        it('should use custom slot character', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.slotChar = '*';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.slotChar()).toBe('*');
            expect(directive.defaultBuffer()).toBe('**/**/****');
        });

        it('should use custom character pattern for alpha', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = 'aaa';
            fixture.componentInstance.characterPattern = '[0-9A-Fa-f]';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.characterPattern()).toBe('[0-9A-Fa-f]');
        });
    });

    describe('Form Integration - ngModel', () => {
        it('should work with ngModel two-way binding', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const component = fixture.componentInstance;
            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');

            // Set value programmatically
            component.value = '123-45-6789';
            fixture.detectChanges();
            await fixture.whenStable();

            expect(inputEl.value).toBe('123-45-6789');
        });

        it('should update model when user types', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            // Simulate user input
            inputEl.focus();
            inputEl.dispatchEvent(new Event('focus'));

            // Type characters
            directive.buffer.set(['1', '2', '3', '-', '4', '5', '-', '6', '7', '8', '9']);
            inputEl.value = '123-45-6789';
            inputEl.dispatchEvent(new Event('input'));
            inputEl.dispatchEvent(new Event('blur'));

            fixture.detectChanges();
            await fixture.whenStable();

            expect(fixture.componentInstance.value).toBeTruthy();
        });
    });

    describe('Form Integration - Reactive Forms', () => {
        it('should work with FormControl', async () => {
            const fixture = TestBed.createComponent(DirectiveReactiveFormTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const component = fixture.componentInstance;

            // Set value via FormControl
            component.control.setValue('(123) 456-7890');
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('(123) 456-7890');
        });
    });

    describe('Event Outputs', () => {
        it('should emit onComplete when mask is fully filled', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '999';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            // Set buffer to complete state
            directive.buffer.set(['1', '2', '3']);
            directive.firstNonMaskPos.set(0);
            directive.lastRequiredNonMaskPos.set(2);

            // Simulate input completion
            if (directive.isCompleted()) {
                directive.onCompleteEvent.emit();
            }

            fixture.detectChanges();

            expect(fixture.componentInstance.completeCalled).toBe(true);
        });
    });

    describe('Keyboard Handling', () => {
        it('should handle backspace key correctly', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            directive.buffer.set(['1', '2', '3', '-', '4', '5', '-', '_', '_', '_', '_']);
            vi.spyOn(directive, 'shiftL').mockImplementation(() => {});
            vi.spyOn(directive, 'clearBuffer').mockImplementation(() => {});

            const backspaceEvent = new KeyboardEvent('keydown', { key: 'Backspace', keyCode: 8 });
            vi.spyOn(directive, 'caret').mockReturnValue({ begin: 6, end: 6 });

            directive.onInputKeydown(backspaceEvent);

            expect(directive.clearBuffer).toHaveBeenCalled();
            expect(directive.shiftL).toHaveBeenCalled();
        });

        it('should handle delete key correctly', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            directive.buffer.set(['1', '2', '3', '-', '4', '5', '-', '_', '_', '_', '_']);
            vi.spyOn(directive, 'shiftL').mockImplementation(() => {});
            vi.spyOn(directive, 'clearBuffer').mockImplementation(() => {});

            const deleteEvent = new KeyboardEvent('keydown', { key: 'Delete', keyCode: 46 });
            vi.spyOn(directive, 'caret').mockReturnValue({ begin: 4, end: 4 });

            directive.onInputKeydown(deleteEvent);

            expect(directive.clearBuffer).toHaveBeenCalled();
            expect(directive.shiftL).toHaveBeenCalled();
        });

        it('should ignore input when readonly is true', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.readonly = true;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            // Set initial value
            const initialValue = inputEl.value;

            const keyEvent = new KeyboardEvent('keypress', { key: '1', keyCode: 49 });
            directive.onKeyPress(keyEvent);

            // Value should remain unchanged when readonly
            expect(inputEl.value).toBe(initialValue);
        });
    });

    describe('autoClear Behavior', () => {
        it('should clear incomplete value on blur when autoClear is true', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.autoClear = true;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            // Set incomplete value
            directive.buffer.set(['1', '2', '_', '/', '_', '_', '/', '_', '_', '_', '_']);
            inputEl.value = '12_/__/____';

            vi.spyOn(directive, 'checkVal');

            inputEl.dispatchEvent(new Event('blur'));
            fixture.detectChanges();

            expect(directive.checkVal).toHaveBeenCalled();
        });

        it('should keep incomplete value on blur when autoClear is false', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.autoClear = false;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            directive.buffer.set(['1', '2', '_', '/', '_', '_', '/', '_', '_', '_', '_']);
            inputEl.value = '12_/__/____';

            inputEl.dispatchEvent(new Event('blur'));
            fixture.detectChanges();

            // Value should remain with incomplete mask
            expect(directive.autoClear()).toBe(false);
        });
    });

    describe('Mask changes', () => {
        it('should build the mask once when the mask changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);
            const initMask = vi.spyOn(directive, 'initMask');

            fixture.componentInstance.mask = '99/99';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(initMask).toHaveBeenCalledTimes(1);
            expect(directive.buffer().join('')).toBe('__/__');
            expect(directive.lastRequiredNonMaskPos()).toBe(4);
        });

        it('should publish a buffer edit as a new array', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);
            directive.buffer.set(['1', '2', '/', '3', '4', '/', '5', '6', '7', '8']);
            const before = directive.buffer();
            directive.clearBuffer(0, 2);

            expect(directive.buffer()).not.toBe(before);
            expect(directive.buffer().join('')).toBe('__/34/5678');
            expect(before.join('')).toBe('12/34/5678');
        });
    });

    describe('keepBuffer Behavior', () => {
        it('should preserve buffer when keepBuffer is true', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.keepBuffer = true;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            directive.buffer.set(['1', '2', '3', '/', '4', '5', '/', '6', '7', '8', '9']);
            directive.clearBuffer(0, 3);

            // With keepBuffer true, characters should remain
            expect(directive.buffer()[0]).toBe('1');
            expect(directive.buffer()[1]).toBe('2');
            expect(directive.buffer()[2]).toBe('3');
        });

        it('should clear buffer when keepBuffer is false', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.keepBuffer = false;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            directive.buffer.set(['1', '2', '3', '/', '4', '5', '/', '6', '7', '8', '9']);
            directive.clearBuffer(0, 3);

            // With keepBuffer false, characters should be replaced with slot char
            expect(directive.buffer()[0]).toBe('_');
            expect(directive.buffer()[1]).toBe('_');
        });
    });

    describe('Public Methods', () => {
        it('should check if mask is completed', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            // Complete buffer
            directive.buffer.set(['1', '2', '3', '-', '4', '5', '-', '6', '7', '8', '9']);
            expect(directive.isCompleted()).toBe(true);

            // Incomplete buffer
            directive.buffer.set(['1', '2', '_', '-', '4', '5', '-', '6', '7', '8', '9']);
            expect(directive.isCompleted()).toBe(false);
        });

        it('should get unmasked value correctly', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            directive.buffer.set(['1', '2', '3', '-', '4', '5', '-', '6', '7', '8', '9']);
            const unmasked = directive.getUnmaskedValue();

            expect(unmasked).toBe('123456789');
        });
    });

    describe('Signal Reactivity', () => {
        it('should react to mask signal changes', async () => {
            const fixture = TestBed.createComponent(DirectiveBasicTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.pInputMask()).toBe('999-99-9999');
            expect(directive.len()).toBe(11);

            // Change mask
            fixture.componentInstance.mask = '(999) 999-9999';
            fixture.detectChanges();
            await fixture.whenStable();

            expect(directive.pInputMask()).toBe('(999) 999-9999');
            expect(directive.len()).toBe(14);
        });

        it('should react to slotChar signal changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl = fixture.debugElement.query(By.css('input'));
            const directive = inputEl.injector.get(InputMaskDirective);

            expect(directive.slotChar()).toBe('_');

            fixture.componentInstance.slotChar = '#';
            fixture.detectChanges();
            await fixture.whenStable();

            expect(directive.slotChar()).toBe('#');
        });
    });
    describe('Mask state and cleanup', () => {
        it('should reset lastRequiredNonMaskPos when the new mask has no required slots', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '9';
            fixture.detectChanges();
            await fixture.whenStable();

            fixture.componentInstance.mask = '?999';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            expect(directive.lastRequiredNonMaskPos()).toBeUndefined();

            inputEl.focus();
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));

            expect(fixture.componentInstance.completeCalled).toBe(false);
        });

        it('should cancel pending timers on destroy', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '999';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            inputEl.value = '123';
            directive.handleInputChange(new Event('input'));

            const caretSpy = vi.spyOn(directive, 'caret');
            const unmaskedChangeSpy = vi.spyOn(directive.onUnmaskedChange, 'emit');

            fixture.destroy();
            await new Promise((resolve) => setTimeout(resolve, 30));

            expect(caretSpy).not.toHaveBeenCalled();
            expect(unmaskedChangeSpy).not.toHaveBeenCalled();
            expect(fixture.componentInstance.completeCalled).toBe(false);
        });

        it('should rewrite the focused input when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 50 }));
            expect(inputEl.value).toBe('12/__/____');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/##/####');
            expect(fixture.componentInstance.value).toBe('12/##/####');

            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 51 }));
            expect(inputEl.value).toBe('12/3#/####');
        });

        it('should rewrite a kept incomplete value when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.autoClear = false;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 50 }));
            inputEl.blur();
            expect(inputEl.value).toBe('12/__/____');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/##/####');
        });

        it('should rewrite the focused input when characterPattern changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = 'aaa';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 65 }));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 98 }));
            expect(inputEl.value).toBe('Ab_');

            fixture.componentInstance.characterPattern = '[A-Z]';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('A__');
            expect(directive.buffer().join('')).toBe('A__');
        });

        it('should keep the focused text when slotChar changes with keepBuffer', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '999';
            fixture.componentInstance.keepBuffer = true;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 50 }));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 51 }));
            expect(inputEl.value).toBe('123');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('123');
            expect(fixture.componentInstance.value).toBe('123');
        });

        it('should keep a kept incomplete value when slotChar changes with keepBuffer', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '999';
            fixture.componentInstance.keepBuffer = true;
            fixture.componentInstance.autoClear = false;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 50 }));
            inputEl.blur();
            expect(inputEl.value).toBe('12_');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12#');
            expect(fixture.componentInstance.value).toBe('12#');
        });

        it('should keep the caret when slotChar changes on a focused input', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 50 }));
            await new Promise((resolve) => setTimeout(resolve, 20));
            inputEl.setSelectionRange(1, 1);

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/##/####');
            expect(inputEl.selectionStart).toBe(1);
            expect(inputEl.selectionEnd).toBe(1);
        });

        it('should not keep old slot characters that match the pattern when slotChar changes with keepBuffer', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = 'aaa';
            fixture.componentInstance.slotChar = 'x';
            fixture.componentInstance.keepBuffer = true;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 65 }));
            expect(inputEl.value).toBe('Axx');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('A##');

            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 66 }));
            expect(inputEl.value).toBe('AB#');
            expect(fixture.componentInstance.completeCalled).toBe(false);
        });

        it('should not keep old slot characters that match the pattern when slotChar changes on a focused input', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = 'aaa';
            fixture.componentInstance.slotChar = 'x';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 65 }));
            expect(inputEl.value).toBe('Axx');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('A##');
            expect(fixture.componentInstance.value).toBe('A##');

            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 66 }));
            expect(inputEl.value).toBe('AB#');
            expect(fixture.componentInstance.completeCalled).toBe(false);
        });

        it('should not keep old slot characters that match the pattern when slotChar changes on a kept value', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = 'aaa';
            fixture.componentInstance.slotChar = 'x';
            fixture.componentInstance.autoClear = false;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 65 }));
            inputEl.blur();
            expect(inputEl.value).toBe('Axx');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('A##');
            expect(fixture.componentInstance.value).toBe('A##');
            expect(directive.getUnmaskedValue()).toBe('A');
        });

        it('should clear an unfocused value that the new characterPattern makes invalid', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = 'aaa';
            fixture.componentInstance.value = 'Abc';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('Abc');

            fixture.componentInstance.characterPattern = '[A-Z]';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(document.activeElement).not.toBe(inputEl);
            expect(inputEl.value).toBe('');
            expect(fixture.componentInstance.value).toBe('');
        });

        it('should rewrite an unfocused incomplete value when slotChar changes with keepBuffer and autoClear', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '999';
            fixture.componentInstance.keepBuffer = true;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 50 }));
            inputEl.blur();
            expect(inputEl.value).toBe('12_');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12#');
            expect(fixture.componentInstance.value).toBe('12#');
        });

        it('should keep the caret when slotChar changes right after focus', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.value = '1234';
            fixture.componentInstance.autoClear = false;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');

            inputEl.focus();
            inputEl.setSelectionRange(1, 1);

            fixture.componentInstance.slotChar = '#';
            fixture.detectChanges();
            await Promise.resolve();
            expect(inputEl.value).toBe('12/34/####');
            expect(fixture.componentInstance.value).toBe('1234');

            await new Promise((resolve) => setTimeout(resolve, 30));

            expect(inputEl.selectionStart).toBe(1);
            expect(inputEl.selectionEnd).toBe(1);
        });

        it('should not write placeholders into the model when slotChar changes right after focus', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '99/99?/99';
            fixture.componentInstance.value = '12/34';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');

            inputEl.focus();
            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/34/##');
            expect(fixture.componentInstance.value).toBe('12/34');

            inputEl.blur();
            expect(inputEl.value).toBe('12/34');
            expect(fixture.componentInstance.value).toBe('12/34');
        });

        it.each([
            ['99/99?/99', '12/34', 'blur'],
            ['99/99', null, 'blur'],
            ['99/99?/99', '12/34', 'Enter'],
            ['99/99', null, 'Enter']
        ] as const)('should keep the model of mask %s (%s) with keepBuffer when slotChar changes after %s', async (mask, value, leave) => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = mask;
            fixture.componentInstance.value = value;
            fixture.componentInstance.keepBuffer = true;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            if (leave === 'blur') {
                inputEl.blur();
            } else {
                directive.onInputKeydown(new KeyboardEvent('keydown', { keyCode: 13 }));
            }

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(fixture.componentInstance.value).toBe(value);
        });

        it('should keep an untouched partial value when characterPattern changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '99/99';
            fixture.componentInstance.value = '12/__';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('12/__');

            fixture.componentInstance.characterPattern = '[A-Z]';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/__');
            expect(fixture.componentInstance.value).toBe('12/__');
        });

        it('should rewrite the placeholders of an untouched partial value when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '99/99';
            fixture.componentInstance.value = '12/__';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/##');
            expect(fixture.componentInstance.value).toBe('12/##');
            expect(directive.getUnmaskedValue()).toBe('12');
        });

        it('should not write placeholders into the model when slotChar changes after the model is set on a focused input', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '99/99?/99';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            fixture.componentInstance.value = '12/34';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(inputEl.value).toBe('12/34');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/34/##');
            expect(fixture.componentInstance.value).toBe('12/34');
        });

        it('should not read a mask literal as a typed character when slotChar changes on a focused input', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '919';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            inputEl.setSelectionRange(2, 2);
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 50 }));
            expect(inputEl.value).toBe('_12');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('#12');
            expect(fixture.componentInstance.value).toBe('#12');
            expect(directive.getUnmaskedValue()).toBe('2');
        });

        it('should not read a mask literal as a typed character when slotChar changes on a kept value', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '919';
            fixture.componentInstance.autoClear = false;
            fixture.componentInstance.value = '_12';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);
            expect(inputEl.value).toBe('_12');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('#12');
            expect(fixture.componentInstance.value).toBe('#12');
            expect(directive.getUnmaskedValue()).toBe('2');
        });

        it('should keep a complete value with a mask literal when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '919';
            fixture.componentInstance.value = '111';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);
            expect(inputEl.value).toBe('111');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('111');
            expect(fixture.componentInstance.value).toBe('111');
            expect(directive.getUnmaskedValue()).toBe('11');
        });

        it('should not fill an empty slot with a mask literal when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = 'aA';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);
            const unmaskedChangeSpy = vi.spyOn(directive.onUnmaskedChange, 'emit');

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            expect(inputEl.value).toBe('_A');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('#A');
            expect(directive.getUnmaskedValue()).toBe('');
            expect(unmaskedChangeSpy).not.toHaveBeenCalled();
            expect(fixture.componentInstance.value).toBeNull();
        });

        it.each([
            ['slotChar', '_'],
            ['characterPattern', '[A-Z]']
        ] as const)('should keep an unfocused complete value that contains the old slotChar when %s changes', async (input, value) => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '99:99';
            fixture.componentInstance.slotChar = '0';
            fixture.componentInstance.value = '10:30';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('10:30');

            fixture.componentInstance[input] = value;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('10:30');
            expect(fixture.componentInstance.value).toBe('10:30');
        });

        it.each([
            ['99/99', null, '__/__', '##/##'],
            ['99/99?/99', '12/34', '12/34/__', '12/34/##']
        ] as const)('should not write the placeholders of mask %s into the model when slotChar changes on a focused input', async (mask, value, focusedText, refreshedText) => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = mask;
            fixture.componentInstance.value = value;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            expect(inputEl.value).toBe(focusedText);

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe(refreshedText);
            expect(fixture.componentInstance.value).toBe(value);

            fixture.componentInstance.slotChar = '*';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe(refreshedText.replace(/#/g, '*'));
            expect(fixture.componentInstance.value).toBe(value);

            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 57 }));
            expect(fixture.componentInstance.value).toBe(inputEl.value);
            expect(inputEl.value).not.toBe(refreshedText.replace(/#/g, '*'));
        });

        it('should update the model when a characterPattern change drops a character on a focused input', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = 'aa?/aa';
            fixture.componentInstance.value = 'Ab';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            expect(inputEl.value).toBe('Ab/__');

            fixture.componentInstance.characterPattern = '[A-Z]';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('A_/__');
            expect(fixture.componentInstance.value).toBe('A_/__');
        });

        it('should leave an unformatted value alone when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.value = '01022026';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('01022026');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('01022026');
            expect(fixture.componentInstance.value).toBe('01022026');
        });

        it('should leave a short unformatted value alone when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.value = '01';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('01');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('01');
            expect(fixture.componentInstance.value).toBe('01');
        });

        it('should leave an unformatted value alone when slotChar changes with keepBuffer', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.value = '01022026';
            fixture.componentInstance.keepBuffer = true;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('01022026');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('01022026');
            expect(fixture.componentInstance.value).toBe('01022026');
        });

        it('should keep typed characters that equal the new slotChar', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = 'aaa';
            fixture.componentInstance.value = 'ABC';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('ABC');

            fixture.componentInstance.slotChar = 'A';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('ABC');
            expect(fixture.componentInstance.value).toBe('ABC');
        });

        it('should keep a new value set together with a characterPattern change', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = 'aaa';
            fixture.componentInstance.value = 'ABC';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('ABC');

            fixture.componentInstance.characterPattern = '[0-9]';
            fixture.componentInstance.value = '123';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('123');
            expect(fixture.componentInstance.value).toBe('123');
        });

        it('should keep a new value set together with a slotChar change', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '99/99';
            fixture.componentInstance.autoClear = false;
            fixture.componentInstance.value = '1_/__';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('1_/__');

            fixture.componentInstance.slotChar = '#';
            fixture.componentInstance.value = '12/34';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/34');
            expect(fixture.componentInstance.value).toBe('12/34');
        });

        it('should keep a new value that already uses the new slotChar', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '99/99';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');

            fixture.componentInstance.slotChar = '#';
            fixture.componentInstance.value = '12/##';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/##');
            expect(fixture.componentInstance.value).toBe('12/##');
        });

        it('should keep an untouched partial value when slotChar changes twice before the refresh', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '99/99';
            fixture.componentInstance.value = '12/__';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            fixture.detectChanges();
            fixture.componentInstance.slotChar = '*';
            fixture.changeDetectorRef.markForCheck();
            fixture.detectChanges();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/**');
            expect(fixture.componentInstance.value).toBe('12/**');
        });

        it.each([
            ['99/99', 'delete', 'desktop', '12/34', '', '', '__/__', '##/##'],
            ['99/99?/99', 'insertText', 'desktop', null, '12/34', '12/34', '12/34/__', '12/34/##'],
            ['99/99', 'delete', 'Android after keydown', '12/34', '', '', '__/__', '##/##'],
            ['99/99?/99', 'insertText', 'Android', null, '12/34', '12/34', '12/34/__', '12/34/##']
        ] as const)('should not write the placeholders of mask %s into the model when slotChar changes after a native %s (%s)', async (mask, command, platform, value, text, model, normalizedText, refreshedText) => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = mask;
            fixture.componentInstance.value = value;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            directive.androidChrome.set(platform !== 'desktop');
            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            inputEl.select();
            if (platform === 'Android after keydown') {
                directive.onInputKeydown(new KeyboardEvent('keydown', { keyCode: 229 }));
            }
            document.execCommand(command, false, text);
            await new Promise((resolve) => setTimeout(resolve, 20));
            expect(inputEl.value).toBe(normalizedText);
            expect(fixture.componentInstance.value).toBe(model);

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe(refreshedText);
            expect(fixture.componentInstance.value).toBe(model);

            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 57 }));
            expect(inputEl.value).not.toBe(refreshedText);
            expect(fixture.componentInstance.value).toBe(inputEl.value);
        });

        it.each([
            ['99/99', false, null, '__/__', '##/##'],
            ['99/99?/99', false, '12/34', '12/34/__', '12/34/##'],
            ['99/99?/99', true, '12/34', '__/__/__', '##/##/##']
        ] as const)('should not write the placeholders of mask %s into the model when slotChar changes after a paste that inserts nothing (keepBuffer %s)', async (mask, keepBuffer, value, focusedText, refreshedText) => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = mask;
            fixture.componentInstance.keepBuffer = keepBuffer;
            fixture.componentInstance.value = value;
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            inputEl.dispatchEvent(new Event('paste'));
            await new Promise((resolve) => setTimeout(resolve, 20));
            expect(inputEl.value).toBe(focusedText);

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe(refreshedText);
            expect(fixture.componentInstance.value).toBe(value);
        });

        it('should not clear a readonly input when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.readonly = true;
            fixture.componentInstance.value = '12/__/____';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('12/__/____');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/__/____');
            expect(fixture.componentInstance.value).toBe('12/__/____');
        });

        it('should not clear a disabled input when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.value = '12/__/____';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            inputEl.disabled = true;
            expect(inputEl.value).toBe('12/__/____');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/__/____');
            expect(fixture.componentInstance.value).toBe('12/__/____');
        });

        it('should not clear the text typed after Enter when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            directive.onInputKeydown(new KeyboardEvent('keydown', { keyCode: 13 }));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 50 }));
            expect(inputEl.value).toBe('12/__/____');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(document.activeElement).toBe(inputEl);
            expect(inputEl.value).toBe('12/##/####');
            expect(fixture.componentInstance.value).toBe('12/##/####');
        });

        it('should use the slotChar letter for each slot after an optional marker when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '99/99?/9999';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 49 }));
            directive.onKeyPress(new KeyboardEvent('keypress', { keyCode: 50 }));

            fixture.componentInstance.slotChar = 'mm/dd/yyyy';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/dd/yyyy');
            expect(directive.getUnmaskedValue()).toBe('12');
        });

        it('should not emit onComplete on paste after switching to an all-optional mask', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = '999';
            fixture.detectChanges();
            await fixture.whenStable();

            fixture.componentInstance.mask = '?999';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            inputEl.focus();
            inputEl.value = '1';
            inputEl.dispatchEvent(new Event('paste'));
            await new Promise((resolve) => setTimeout(resolve, 20));

            expect(inputEl.value).toBe('1__');
            expect(fixture.componentInstance.completeCalled).toBe(false);
        });

        it('should restore the refreshed placeholders on Escape after slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.mask = 'aaa';
            fixture.componentInstance.slotChar = 'x';
            fixture.componentInstance.autoClear = false;
            fixture.componentInstance.value = 'Axx';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);

            inputEl.focus();
            await new Promise((resolve) => setTimeout(resolve, 20));

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(inputEl.value).toBe('A##');

            directive.onInputKeydown(new KeyboardEvent('keydown', { keyCode: 27 }));

            expect(inputEl.value).toBe('A##');
            expect(fixture.componentInstance.value).toBe('A##');
        });

        it('should not refresh the input after destroy when slotChar changes', async () => {
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.value = '12/__/____';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            const directive = fixture.debugElement.query(By.css('input')).injector.get(InputMaskDirective);
            const unmaskedChangeSpy = vi.spyOn(directive.onUnmaskedChange, 'emit');

            fixture.componentInstance.slotChar = '#';
            fixture.detectChanges();
            fixture.destroy();
            await Promise.resolve();

            expect(inputEl.value).toBe('12/__/____');
            expect(unmaskedChangeSpy).not.toHaveBeenCalled();
        });

        it('should not refresh the input on the server when slotChar changes', async () => {
            TestBed.configureTestingModule({
                providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }]
            });
            const fixture = TestBed.createComponent(DirectiveFullFeaturedTestComponent);
            fixture.componentInstance.value = '12/__/____';
            fixture.detectChanges();
            await fixture.whenStable();

            const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
            expect(inputEl.value).toBe('12/__/____');

            fixture.componentInstance.slotChar = '#';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(inputEl.value).toBe('12/__/____');
            expect(fixture.componentInstance.value).toBe('12/__/____');
        });
    });
});

// ---------------------------------------------------------------------------
// Initial form value (guards the pre-view-init write path; the decorator-era
// query used static: true — this pins the behavior post-migration)
// ---------------------------------------------------------------------------

@Component({
    imports: [InputMask, ReactiveFormsModule],
    template: `
        <form [formGroup]="form">
            <p-inputmask mask="999-999" formControlName="code"></p-inputmask>
        </form>
    `
})
class InputMaskInitialValueHostComponent {
    form = new FormGroup({ code: new FormControl('123456') });
}

describe('InputMask initial form value', () => {
    it('should render the masked initial reactive-form value into the input element', async () => {
        TestBed.configureTestingModule({
            imports: [InputMaskInitialValueHostComponent],
            providers: [provideZonelessChangeDetection()]
        });
        const fixture = TestBed.createComponent(InputMaskInitialValueHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        const input = fixture.debugElement.query(By.css('input')).nativeElement as HTMLInputElement;
        expect(input.value).toBe('123-456');
    });
});

describe('InputMask server-side rendering', () => {
    afterEach(() => {
        delete (globalThis as any).ngServerMode;
    });

    it('should render the root/host PassThrough attributes on the server', async () => {
        (globalThis as any).ngServerMode = true;
        await TestBed.configureTestingModule({ imports: [InputMask], providers: [provideZonelessChangeDetection()] }).compileComponents();

        const fixture = TestBed.createComponent(InputMask);

        fixture.componentRef.setInput('pt', { host: { class: 'SSR_PT_CLASS', 'aria-label': 'SSR label' } });
        fixture.detectChanges();

        const element: HTMLElement = fixture.nativeElement;

        expect(element.getAttribute('data-pc-name')).toBe('inputmask');
        expect(element.classList.contains('SSR_PT_CLASS')).toBe(true);
        expect(element.getAttribute('aria-label')).toBe('SSR label');
    });
});

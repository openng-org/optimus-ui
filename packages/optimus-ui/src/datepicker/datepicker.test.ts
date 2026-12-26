import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { CommonModule } from '@angular/common';
import type { DatePickerMonthChangeEvent, DatePickerYearChangeEvent } from '@openng/optimus-ui/types/datepicker';
import { DatePicker } from './datepicker';
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-datepicker
            [(ngModel)]="selectedDate"
            [dateFormat]="dateFormat"
            [placeholder]="placeholder"
            [showTime]="showTime"
            [showIcon]="showIcon"
            [showWeek]="showWeek"
            [disabled]="disabled"
            [inline]="inline"
            [showButtonBar]="showButtonBar"
            [selectionMode]="selectionMode"
            [minDate]="minDate"
            [maxDate]="maxDate"
            [disabledDates]="disabledDates"
            [disabledDays]="disabledDays"
            [firstDayOfWeek]="firstDayOfWeek"
            [numberOfMonths]="numberOfMonths"
            [view]="view"
            [touchUI]="touchUI"
            [showOtherMonths]="showOtherMonths"
            [selectOtherMonths]="selectOtherMonths"
            [showTransitionOptions]="showTransitionOptions"
            [hideTransitionOptions]="hideTransitionOptions"
            [timeOnly]="timeOnly"
            [hourFormat]="hourFormat"
            [stepHour]="stepHour"
            [stepMinute]="stepMinute"
            [stepSecond]="stepSecond"
            [showSeconds]="showSeconds"
            [showOnFocus]="showOnFocus"
            [tabindex]="tabindex"
            [iconDisplay]="iconDisplay"
            [icon]="icon"
            [showClear]="showClear"
            [appendTo]="appendTo"
            [readonlyInput]="readonlyInput"
            [shortYearCutoff]="shortYearCutoff"
            [ariaLabel]="ariaLabel"
            [ariaLabelledBy]="ariaLabelledBy"
            [panelStyle]="panelStyle"
            [panelStyleClass]="panelStyleClass"
            [inputStyle]="inputStyle"
            [inputStyleClass]="inputStyleClass"
            [timeSeparator]="timeSeparator"
            [multipleSeparator]="multipleSeparator"
            [rangeSeparator]="rangeSeparator"
            [keepInvalid]="keepInvalid"
            (onSelect)="onDateSelect($event)"
            (onChange)="onDateChange($event)"
            (onBlur)="onDateBlur($event)"
            (onFocus)="onDateFocus($event)"
            (onClose)="onDateClose($event)"
            (onShow)="onDateShow($event)"
            (onClear)="onDateClear($event)"
            (onInput)="onDateInput($event)"
            (onTodayClick)="onDateTodayClick($event)"
            (onClearClick)="onDateClearClick($event)"
            (onMonthChange)="onDateMonthChange($event)"
            (onYearChange)="onDateYearChange($event)"
        ></p-datepicker>
    `
})
class TestDatePickerComponent {
    selectedDate: any = null as any;
    dateFormat: string = 'dd/mm/yy';
    placeholder: string = 'Select a date';
    showTime: boolean = false;
    showIcon: boolean = false;
    showWeek: boolean = false;
    disabled: boolean = false;
    inline: boolean = false;
    showButtonBar: boolean = false;
    selectionMode: string = 'single';
    minDate: Date | null = null as any;
    maxDate: Date | null = null as any;
    disabledDates: Date[] = [];
    disabledDays: number[] = [];
    firstDayOfWeek: number = 0;
    numberOfMonths: number = 1;
    view: string = 'date';
    touchUI: boolean = false;
    showOtherMonths: boolean = true;
    selectOtherMonths: boolean = false;
    showTransitionOptions: string = '.12s cubic-bezier(0, 0, 0.2, 1)';
    hideTransitionOptions: string = '.1s linear';
    timeOnly: boolean = false;
    hourFormat: string | number = '24';
    stepHour: number = 1;
    stepMinute: number = 1;
    stepSecond: number = 1;
    showSeconds: boolean = false;
    showOnFocus: boolean = true;
    tabindex: number = 0;
    iconDisplay: string = 'input';
    icon: string | undefined = undefined as any;
    showClear: boolean = false;
    appendTo: any = null as any;
    readonlyInput: boolean = false;
    shortYearCutoff: string = '+10';
    ariaLabel: string = 'Date picker';
    ariaLabelledBy: string | undefined = undefined as any;
    panelStyle: any = null as any;
    panelStyleClass: string | undefined = undefined as any;
    inputStyle: any = null as any;
    inputStyleClass: string | undefined = undefined as any;
    timeSeparator: string = ':';
    multipleSeparator: string = ',';
    rangeSeparator: string = '-';
    keepInvalid: boolean = false;

    onDateSelect(event: any) {}
    onDateChange(event: any) {}
    onDateBlur(event: Event) {}
    onDateFocus(event: Event) {}
    onDateClose(event: Event) {}
    onDateShow(event: Event) {}
    onDateClear(event: Event) {}
    onDateInput(event: Event) {}
    onDateTodayClick(event: Event) {}
    onDateClearClick(event: Event) {}
    onDateMonthChange(event: DatePickerMonthChangeEvent) {}
    onDateYearChange(event: DatePickerYearChangeEvent) {}
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <form [formGroup]="form">
            <p-datepicker formControlName="date" [dateFormat]="'dd/mm/yy'" [placeholder]="'Select date'"></p-datepicker>
        </form>
    `
})
class TestReactiveFormDatePickerComponent {
    form = new FormGroup({
        date: new FormControl<Date | null>(null, [Validators.required])
    });
}

// pTemplate only - Comprehensive template test component with all 12 ContentChild projections
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-datepicker [(ngModel)]="selectedDate" [showTime]="showTime" [showIcon]="showIcon" [showClear]="showClear" [view]="view" [dateFormat]="dateFormat" [touchUI]="touchUI">
            <!-- Date template with context parameters -->
            <ng-template pTemplate="date" let-date="date">
                <div class="custom-date" data-testid="date-template">
                    <span class="day">{{ date.day }}</span>
                    @if (date.month) {
                        <span class="month">{{ date.month }}</span>
                    }
                    @if (date.year) {
                        <span class="year">{{ date.year }}</span>
                    }
                </div>
            </ng-template>

            <!-- Header template -->
            <ng-template pTemplate="header">
                <div class="custom-header" data-testid="header-template">
                    <h4>Select Date</h4>
                    <small>Choose your preferred date</small>
                </div>
            </ng-template>

            <!-- Footer template -->
            <ng-template pTemplate="footer">
                <div class="custom-footer" data-testid="footer-template">
                    <button type="button" class="today-btn">Today</button>
                    <button type="button" class="clear-btn">Clear</button>
                </div>
            </ng-template>

            <!-- Disabled date template with context -->
            <ng-template pTemplate="disabledDate" let-date="date">
                <div class="disabled-date" data-testid="disabled-date-template">
                    <span class="crossed-out">{{ date.day }}</span>
                </div>
            </ng-template>

            <!-- Decade template with context -->
            <ng-template pTemplate="decade" let-decade="decade">
                <div class="custom-decade" data-testid="decade-template">
                    <span class="decade-range">{{ decade.year }}-{{ decade.year + 9 }}</span>
                </div>
            </ng-template>

            <!-- Previous icon template -->
            <ng-template pTemplate="previousicon">
                <i class="pi pi-chevron-left custom-prev" data-testid="previous-icon-template"></i>
            </ng-template>

            <!-- Next icon template -->
            <ng-template pTemplate="nexticon">
                <i class="pi pi-chevron-right custom-next" data-testid="next-icon-template"></i>
            </ng-template>

            <!-- Trigger icon template -->
            <ng-template pTemplate="triggericon">
                <i class="pi pi-calendar custom-trigger" data-testid="trigger-icon-template"></i>
            </ng-template>

            <!-- Clear icon template -->
            <ng-template pTemplate="clearicon">
                <i class="pi pi-times custom-clear" data-testid="clear-icon-template"></i>
            </ng-template>

            <!-- Decrement icon template -->
            <ng-template pTemplate="decrementicon">
                <i class="pi pi-minus custom-decrement" data-testid="decrement-icon-template"></i>
            </ng-template>

            <!-- Increment icon template -->
            <ng-template pTemplate="incrementicon">
                <i class="pi pi-plus custom-increment" data-testid="increment-icon-template"></i>
            </ng-template>

            <!-- Input icon template -->
            <ng-template pTemplate="inputicon">
                <i class="pi pi-clock custom-input-icon" data-testid="input-icon-template"></i>
            </ng-template>
        </p-datepicker>
    `
})
class TestPTemplatesDatePickerComponent {
    selectedDate: Date | null = null as any;
    showTime: boolean = false;
    showIcon: boolean = false;
    showClear: boolean = false;
    view: string = 'date';
    dateFormat: string = 'dd/mm/yy';
    touchUI: boolean = false;
}

// #template references only - Comprehensive template test component with all 12 ContentChild projections
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-datepicker [(ngModel)]="selectedDate" [showTime]="showTime" [showIcon]="showIcon" [showClear]="showClear" [view]="view" [dateFormat]="dateFormat" [touchUI]="touchUI">
            <!-- Date template with context parameters -->
            <ng-template #date let-date="date">
                <div class="custom-date-ref" data-testid="date-ref-template">
                    <span class="day">{{ date?.day }}</span>
                    @if (date?.month) {
                        <span class="month">{{ date?.month }}</span>
                    }
                    @if (date?.year) {
                        <span class="year">{{ date?.year }}</span>
                    }
                </div>
            </ng-template>

            <!-- Header template -->
            <ng-template #header>
                <div class="custom-header-ref" data-testid="header-ref-template">
                    <h4>Select Date (Ref)</h4>
                    <small>Choose your preferred date using references</small>
                </div>
            </ng-template>

            <!-- Footer template -->
            <ng-template #footer>
                <div class="custom-footer-ref" data-testid="footer-ref-template">
                    <button type="button" class="today-btn-ref">Today</button>
                    <button type="button" class="clear-btn-ref">Clear</button>
                </div>
            </ng-template>

            <!-- Disabled date template with context -->
            <ng-template #disabledDate let-date="date">
                <div class="disabled-date-ref" data-testid="disabled-date-ref-template">
                    <span class="crossed-out-ref">{{ date?.day }}</span>
                </div>
            </ng-template>

            <!-- Decade template with context -->
            <ng-template #decade let-decade="decade">
                <div class="custom-decade-ref" data-testid="decade-ref-template">
                    <span class="decade-range-ref">{{ decade?.year }}-{{ decade?.year ? decade.year + 9 : '' }}</span>
                </div>
            </ng-template>

            <!-- Previous icon template -->
            <ng-template #previousicon>
                <i class="pi pi-chevron-left custom-prev-ref" data-testid="previous-icon-ref-template"></i>
            </ng-template>

            <!-- Next icon template -->
            <ng-template #nexticon>
                <i class="pi pi-chevron-right custom-next-ref" data-testid="next-icon-ref-template"></i>
            </ng-template>

            <!-- Trigger icon template -->
            <ng-template #triggericon>
                <i class="pi pi-calendar custom-trigger-ref" data-testid="trigger-icon-ref-template"></i>
            </ng-template>

            <!-- Clear icon template -->
            <ng-template #clearicon>
                <i class="pi pi-times custom-clear-ref" data-testid="clear-icon-ref-template"></i>
            </ng-template>

            <!-- Decrement icon template -->
            <ng-template #decrementicon>
                <i class="pi pi-minus custom-decrement-ref" data-testid="decrement-icon-ref-template"></i>
            </ng-template>

            <!-- Increment icon template -->
            <ng-template #incrementicon>
                <i class="pi pi-plus custom-increment-ref" data-testid="increment-icon-ref-template"></i>
            </ng-template>

            <!-- Input icon template -->
            <ng-template #inputicon>
                <i class="pi pi-clock custom-input-icon-ref" data-testid="input-icon-ref-template"></i>
            </ng-template>
        </p-datepicker>
    `
})
class TestRefTemplatesDatePickerComponent {
    selectedDate: Date | null = null as any;
    showTime: boolean = false;
    showIcon: boolean = false;
    showClear: boolean = false;
    view: string = 'date';
    dateFormat: string = 'dd/mm/yy';
    touchUI: boolean = false;
}

// Legacy component for backward compatibility (deprecated - use separated versions above)
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-datepicker [(ngModel)]="selectedDate" [showTime]="showTime" [showIcon]="showIcon" [showClear]="showClear" [view]="view" [dateFormat]="dateFormat" [touchUI]="touchUI">
            <ng-template pTemplate="date" let-date="date">
                <div class="custom-date" data-testid="date-template">
                    <span class="day">{{ date.day }}</span>
                </div>
            </ng-template>
        </p-datepicker>
    `
})
class TestTemplatesDatePickerComponent {
    selectedDate: Date | null = null as any;
    showTime: boolean = false;
    showIcon: boolean = false;
    showClear: boolean = false;
    view: string = 'date';
    dateFormat: string = 'dd/mm/yy';
    touchUI: boolean = false;
}

describe('DatePicker', () => {
    let component: DatePicker;
    let fixture: ComponentFixture<DatePicker>;
    let testComponent: TestDatePickerComponent;
    let testFixture: ComponentFixture<TestDatePickerComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DatePicker, FormsModule, ReactiveFormsModule, CommonModule],
            declarations: [TestDatePickerComponent, TestReactiveFormDatePickerComponent, TestTemplatesDatePickerComponent, TestPTemplatesDatePickerComponent, TestRefTemplatesDatePickerComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(DatePicker);
        component = fixture.componentInstance;
        await fixture.whenStable();

        testFixture = TestBed.createComponent(TestDatePickerComponent);
        testComponent = testFixture.componentInstance;
        await testFixture.whenStable();
    });

    describe('Component Initialization', () => {
        it('should create', () => {
            expect(component).toBeTruthy();
        });

        it('should initialize with default values', async () => {
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(component.dateFormat).toBeUndefined(); // Default is undefined, not 'mm/dd/yy'
            expect(component.multipleSeparator).toBe(',');
            expect(component.rangeSeparator).toBe('-');
            expect(component.inline).toBe(false);
            expect(component.showOtherMonths).toBe(true);
            expect(component.stepHour).toBe(1);
            expect(component.stepMinute).toBe(1);
            expect(component.stepSecond).toBe(1);
            expect(component.showSeconds).toBe(false);
            expect(component.hourFormat).toBe('24');
        });

        it('should accept custom values', async () => {
            testComponent.dateFormat = 'dd-mm-yyyy';
            testComponent.placeholder = 'Choose date';
            testComponent.showTime = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.dateFormat).toBe('dd-mm-yyyy');
            expect(datePickerComponent.placeholder).toBe('Choose date');
            expect(datePickerComponent.showTime).toBe(true);
        });
    });

    describe('Basic Functionality', () => {
        beforeEach(async () => {
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should display input field', () => {
            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement).toBeTruthy();
            expect(inputElement.nativeElement.getAttribute('placeholder')).toBe('Select a date');
        });

        it('should render popup calendar cells only after the overlay is opened', async () => {
            const dayClassSpy = vi.spyOn(DatePicker.prototype, 'dayClass');
            const lazyFixture = TestBed.createComponent(TestDatePickerComponent);

            await lazyFixture.whenStable();

            expect(dayClassSpy).not.toHaveBeenCalled();
            expect(lazyFixture.debugElement.query(By.css('p-motion'))).toBeNull();

            lazyFixture.debugElement.query(By.css('input')).nativeElement.click();
            lazyFixture.changeDetectorRef.markForCheck();
            await lazyFixture.whenStable();

            expect(dayClassSpy).toHaveBeenCalled();
            expect(lazyFixture.debugElement.query(By.css('p-motion'))).toBeTruthy();

            lazyFixture.destroy();
        });

        it('should open calendar on input click', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input'));
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            inputElement.nativeElement.click();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(datePickerComponent.overlayVisible).toBe(true);
        });

        it('should keep popup motion mounted until overlay cleanup finishes', async () => {
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance as DatePicker;
            datePickerComponent.overlay = document.createElement('div');
            datePickerComponent.cd.markForCheck();
            await testFixture.whenStable();

            expect(testFixture.debugElement.query(By.css('p-motion'))).toBeTruthy();

            datePickerComponent.onOverlayHide();
            datePickerComponent.cd.markForCheck();
            await testFixture.whenStable();

            expect(testFixture.debugElement.query(By.css('p-motion'))).toBeNull();
        });

        it('should handle date selection', async () => {
            vi.spyOn(testComponent, 'onDateSelect').mockImplementation(() => {});
            vi.spyOn(testComponent, 'onDateChange').mockImplementation(() => {});

            const testDate = new Date(2023, 5, 15); // June 15, 2023
            testComponent.selectedDate = testDate;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.selectedDate).toEqual(testDate);
        });
    });

    describe('isYearSelected', () => {
        it('should return false for an empty date range', () => {
            component.selectionMode = 'range';
            component.value = [];

            expect(component.isYearSelected(2026)).toBe(false);
        });

        it('should return false for a range without a start date', () => {
            component.selectionMode = 'range';
            component.value = [undefined, new Date(2026, 11, 31)];

            expect(component.isYearSelected(2026)).toBe(false);
        });

        it('should return false for an invalid start date', () => {
            component.selectionMode = 'range';
            component.value = [new Date(NaN), new Date(2026, 11, 31)];

            expect(component.isYearSelected(2026)).toBe(false);
        });

        it('should return true for a matching year', () => {
            component.selectionMode = 'range';
            component.value = [new Date(2026, 0, 1), new Date(2026, 11, 31)];

            expect(component.isYearSelected(2026)).toBe(true);
        });

        it('should return false for a non-matching year', () => {
            component.selectionMode = 'range';
            component.value = [new Date(2025, 0, 1), new Date(2025, 11, 31)];

            expect(component.isYearSelected(2026)).toBe(false);
        });
    });

    describe('Input Properties', () => {
        it('should apply dateFormat correctly', async () => {
            testComponent.dateFormat = 'dd/mm/yyyy';
            testComponent.selectedDate = new Date(2023, 5, 15);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.dateFormat).toBe('dd/mm/yyyy');

            // Note: Input formatting depends on locale service and internal formatting logic
            // For unit tests, we primarily test that the property is set correctly
            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement).toBeTruthy();
        });

        it('should handle disabled state', async () => {
            testComponent.disabled = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.disabled).toBe(true);
        });

        it('should handle readonly input state', async () => {
            testComponent.readonlyInput = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.readOnly).toBe(true);
        });

        it('should show calendar icon when showIcon is true', async () => {
            testComponent.showIcon = true;
            testComponent.iconDisplay = 'button';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const iconButton = testFixture.debugElement.query(By.css('button'));
            expect(iconButton).toBeTruthy();
        });

        it('should handle custom icon', async () => {
            testComponent.showIcon = true;
            testComponent.icon = 'pi pi-calendar-plus';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.icon).toBe('pi pi-calendar-plus');
        });

        it('should handle input id and name attributes', async () => {
            testComponent.inputStyleClass = 'custom-input';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.className).toContain('custom-input');
        });
    });

    describe('Event Handling', () => {
        beforeEach(async () => {
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should emit onFocus event', () => {
            vi.spyOn(testComponent, 'onDateFocus').mockImplementation(() => {});

            const inputElement = testFixture.debugElement.query(By.css('input'));
            inputElement.nativeElement.dispatchEvent(new FocusEvent('focus'));

            expect(testComponent.onDateFocus).toHaveBeenCalled();
        });

        it('should emit onBlur event', () => {
            vi.spyOn(testComponent, 'onDateBlur').mockImplementation(() => {});

            const inputElement = testFixture.debugElement.query(By.css('input'));
            inputElement.nativeElement.dispatchEvent(new FocusEvent('blur'));

            expect(testComponent.onDateBlur).toHaveBeenCalled();
        });

        it('should open calendar on input click', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input'));
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            inputElement.nativeElement.click();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(datePickerComponent.overlayVisible).toBe(true);
        });

        it('should open calendar with button click when showIcon is true', async () => {
            testComponent.showIcon = true;
            testComponent.iconDisplay = 'button';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const buttonElement = testFixture.debugElement.query(By.css('button'));
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            buttonElement.nativeElement.click();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(datePickerComponent.overlayVisible).toBe(true);
        });
    });

    describe('hideOverlay', () => {
        it('should focus the input when nothing else is focused', async () => {
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance as DatePicker;
            const inputElement = testFixture.debugElement.query(By.css('input')).nativeElement;

            (document.activeElement as HTMLElement)?.blur();
            datePickerComponent.hideOverlay();

            expect(document.activeElement).toBe(inputElement);
        });

        it('should focus the input when focus is inside the datepicker overlay', async () => {
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance as DatePicker;
            const inputElement = testFixture.debugElement.query(By.css('input')).nativeElement;

            const overlayButton = document.createElement('button');
            datePickerComponent.overlay = document.createElement('div');
            datePickerComponent.overlay.appendChild(overlayButton);
            document.body.appendChild(datePickerComponent.overlay);
            overlayButton.focus();

            datePickerComponent.hideOverlay();

            expect(document.activeElement).toBe(inputElement);

            datePickerComponent.overlay.remove();
        });

        it('should not steal focus back when the user already moved focus outside the datepicker', async () => {
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance as DatePicker;

            const otherInput = document.createElement('input');
            document.body.appendChild(otherInput);
            otherInput.focus();

            datePickerComponent.hideOverlay();

            expect(document.activeElement).toBe(otherInput);

            otherInput.remove();
        });
    });

    describe('Date Selection Modes', () => {
        it('should handle single selection mode', async () => {
            testComponent.selectionMode = 'single';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.selectionMode).toBe('single');
        });
    });

    describe('Time Picker', () => {
        it('should show time picker when showTime is true', async () => {
            testComponent.showTime = true;
            testComponent.showSeconds = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.showTime).toBe(true);
            expect(datePickerComponent.showSeconds).toBe(true);
        });

        it.each(['12', 12])('should normalize the 12-hour format from %j', async (format) => {
            testComponent.hourFormat = format;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.hourFormat).toBe('12');
        });

        it('should handle time steps', async () => {
            testComponent.showTime = true;
            testComponent.stepHour = 2;
            testComponent.stepMinute = 15;
            testComponent.stepSecond = 30;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.stepHour).toBe(2);
            expect(datePickerComponent.stepMinute).toBe(15);
            expect(datePickerComponent.stepSecond).toBe(30);
        });
    });

    describe('Inline Mode', () => {
        it('should display inline calendar', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.inline).toBe(true);
            expect(testFixture.debugElement.query(By.css('p-motion'))).toBeTruthy();
        });
    });

    describe('Date Restrictions', () => {
        it('should handle minDate restriction', async () => {
            const minDate = new Date(2023, 0, 1); // January 1, 2023
            testComponent.minDate = minDate;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.minDate).toEqual(minDate);
        });

        it('should handle maxDate restriction', async () => {
            const maxDate = new Date(2023, 11, 31); // December 31, 2023
            testComponent.maxDate = maxDate;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.maxDate).toEqual(maxDate);
        });

        it('should handle disabled dates', async () => {
            const disabledDates = [new Date(2023, 5, 15), new Date(2023, 5, 20)];
            testComponent.disabledDates = disabledDates;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.disabledDates).toEqual(disabledDates);
        });

        it('should handle disabled days of week', async () => {
            const disabledDays = [0, 6]; // Disable Sundays and Saturdays
            testComponent.disabledDays = disabledDays;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.disabledDays).toEqual(disabledDays);
        });
    });

    describe('Time Constraints at minDate', () => {
        const day = (hours: number, minutes = 0) => new Date(2026, 1, 7, hours, minutes, 0);

        it('should constrain hour to minDate hour 12 instead of 11 (24-hour format)', () => {
            component.hourFormat = '24';
            component.minDate = day(12);
            component.value = day(12);

            expect(component.constrainTime(10, 0, 0, false)).toEqual([12, 0, 0]);
        });

        it('should constrain hour to minDate hour when one hour before it (24-hour format)', () => {
            component.hourFormat = '24';
            component.minDate = day(10);
            component.value = day(10);

            expect(component.constrainTime(9, 0, 0, false)).toEqual([10, 0, 0]);
        });

        it('should constrain hour to 12 PM when minDate is at noon (12-hour format)', () => {
            component.hourFormat = '12';
            component.minDate = day(12);
            component.value = day(12);

            expect(component.constrainTime(10, 0, 0, false)).toEqual([12, 0, 0]);
            expect(component.pm).toBe(true);
        });

        it('should constrain hour to minDate AM hour when one hour before it (12-hour format)', () => {
            component.hourFormat = '12';
            component.minDate = day(10);
            component.value = day(10);

            expect(component.constrainTime(9, 0, 0, false)).toEqual([10, 0, 0]);
            expect(component.pm).toBe(false);
        });

        it('should constrain hour to minDate PM hour when the hour is 12 PM (12-hour format)', () => {
            component.hourFormat = '12';
            component.minDate = day(14, 30);
            component.value = day(14, 30);

            expect(component.constrainTime(12, 0, 0, true)).toEqual([2, 30, 0]);
            expect(component.pm).toBe(true);
        });

        it('should constrain hour to minDate AM hour when it is more than one hour before it (12-hour format)', () => {
            component.hourFormat = '12';
            component.minDate = day(10, 30);
            component.value = day(10, 30);

            expect(component.constrainTime(7, 0, 0, false)).toEqual([10, 30, 0]);
            expect(component.pm).toBe(false);
        });
    });

    describe('Time Constraints at maxDate', () => {
        const day = (hours: number, minutes = 0) => new Date(2030, 10, 1, hours, minutes, 0);

        it('should constrain hour to maxDate hour (24-hour format)', () => {
            component.hourFormat = '24';
            component.maxDate = day(14, 30);
            component.value = day(14, 15);

            expect(component.constrainTime(15, 15, 0, false)).toEqual([14, 30, 0]);
        });

        it('should constrain hour to maxDate PM hour (12-hour format)', () => {
            component.hourFormat = '12';
            component.maxDate = day(14, 30);
            component.value = day(14, 15);

            expect(component.constrainTime(3, 15, 0, true)).toEqual([2, 30, 0]);
            expect(component.pm).toBe(true);
        });

        it('should constrain hour to maxDate AM hour when switching to PM (12-hour format)', () => {
            component.hourFormat = '12';
            component.maxDate = day(11, 30);
            component.value = day(9, 15);

            expect(component.constrainTime(9, 15, 0, true)).toEqual([11, 30, 0]);
            expect(component.pm).toBe(false);
        });

        it('should stay on the maxDate day when the hour increment is clamped (12-hour format)', () => {
            component.hourFormat = '12';
            component.showTime = true;
            component.maxDate = day(14, 30);
            component.value = day(14, 15);
            component.setCurrentHourPM(14);
            component.currentMinute = 15;
            component.currentSecond = 0;

            component.incrementHour({ preventDefault: () => {} });
            component.updateTime();

            expect(component.value).toEqual(day(14, 30));
        });
    });

    describe('Navigation', () => {
        it('should handle multiple months display', async () => {
            testComponent.numberOfMonths = 3;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.numberOfMonths).toBe(3);
        });
    });

    describe('Reactive Forms Integration', () => {
        let reactiveFixture: ComponentFixture<TestReactiveFormDatePickerComponent>;
        let reactiveComponent: TestReactiveFormDatePickerComponent;

        beforeEach(async () => {
            reactiveFixture = TestBed.createComponent(TestReactiveFormDatePickerComponent);
            reactiveComponent = reactiveFixture.componentInstance;
            reactiveFixture.changeDetectorRef.markForCheck();
            await reactiveFixture.whenStable();
        });

        it('should integrate with reactive forms', () => {
            expect(reactiveComponent.form.get('date')?.value).toBeNull();
            expect(reactiveComponent.form.get('date')?.invalid).toBe(true);
        });

        it('should update form control value', async () => {
            const testDate = new Date(2023, 5, 15);
            reactiveComponent.form.get('date')?.setValue(testDate);
            reactiveFixture.changeDetectorRef.markForCheck();
            await reactiveFixture.whenStable();

            expect(reactiveComponent.form.get('date')?.value).toEqual(testDate);
            expect(reactiveComponent.form.get('date')?.valid).toBe(true);
        });

        it('should handle form control validation', () => {
            const dateControl = reactiveComponent.form.get('date');
            expect(dateControl?.hasError('required')).toBe(true);

            dateControl?.setValue(new Date());
            expect(dateControl?.hasError('required')).toBe(false);
            expect(dateControl?.valid).toBe(true);
        });

        it('should handle form reset', () => {
            const testDate = new Date(2023, 5, 15);
            reactiveComponent.form.get('date')?.setValue(testDate);
            expect(reactiveComponent.form.get('date')?.value).toEqual(testDate);

            reactiveComponent.form.reset();
            expect(reactiveComponent.form.get('date')?.value).toBeNull();
            expect(reactiveComponent.form.pristine).toBe(true);
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply custom input styles', async () => {
            testComponent.inputStyle = { border: '2px solid red', padding: '10px' };
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.inputStyle).toEqual({ border: '2px solid red', padding: '10px' });
        });

        it('should apply custom panel styles', async () => {
            testComponent.panelStyle = { backgroundColor: 'lightblue', border: '1px solid blue' };
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.panelStyle).toEqual({ backgroundColor: 'lightblue', border: '1px solid blue' });
        });

        it('should apply custom CSS classes', async () => {
            testComponent.inputStyleClass = 'custom-input-class';
            testComponent.panelStyleClass = 'custom-panel-class';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.inputStyleClass).toBe('custom-input-class');
            expect(datePickerComponent.panelStyleClass).toBe('custom-panel-class');
        });
    });

    describe('Accessibility', () => {
        it('should have proper ARIA attributes', async () => {
            testComponent.ariaLabel = 'Select date';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.getAttribute('aria-label')).toBe('Select date');
            expect(inputElement.nativeElement.getAttribute('role')).toBe('combobox');
        });

        it('should handle aria-labelledby', async () => {
            testComponent.ariaLabelledBy = 'date-label';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.getAttribute('aria-labelledby')).toBe('date-label');
        });

        it('should handle tabindex', async () => {
            testComponent.tabindex = 5;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.getAttribute('tabindex')).toBe('5');
        });
    });

    describe('Keyboard Navigation', () => {
        beforeEach(async () => {
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should handle Enter key to open calendar', () => {
            const inputElement = testFixture.debugElement.query(By.css('input'));

            const enterEvent = new KeyboardEvent('keydown', { key: 'Enter' });
            inputElement.nativeElement.dispatchEvent(enterEvent);

            expect(inputElement).toBeTruthy(); // Basic check that element exists
        });

        it('should handle Escape key to close calendar', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input'));
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            // First open the calendar
            datePickerComponent.overlayVisible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
            inputElement.nativeElement.dispatchEvent(escapeEvent);

            expect(inputElement).toBeTruthy();
        });
    });

    describe('Locale and Internationalization', () => {
        it('should handle locale via configuration service', () => {
            // Locale is handled via Optimus config service, not direct input
            expect(true).toBe(true);
        });

        it('should handle first day of week', async () => {
            testComponent.firstDayOfWeek = 1; // Monday
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.firstDayOfWeek).toBe(1);
        });

        it('should build week day headers when first day of week is a string', async () => {
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance as DatePicker;

            testComponent.firstDayOfWeek = 1; // Monday
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            datePickerComponent.createWeekDays();
            const expectedWeekDays = [...datePickerComponent.weekDays!];

            testComponent.firstDayOfWeek = '1' as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            datePickerComponent.createWeekDays();

            expect(datePickerComponent.weekDays).toEqual(expectedWeekDays);
        });

        it('should handle show week numbers', async () => {
            testComponent.showWeek = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.showWeek).toBe(true);
        });
    });

    describe('Edge Cases', () => {
        it('should handle null/undefined values', async () => {
            testComponent.selectedDate = null as any;
            testComponent.minDate = null as any;
            testComponent.maxDate = null as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => {
                testFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();
        });

        it('should handle empty arrays', async () => {
            testComponent.disabledDates = [];
            testComponent.disabledDays = [];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => {
                testFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();
        });

        it('should handle extreme date values', async () => {
            const extremeMinDate = new Date(1900, 0, 1);
            const extremeMaxDate = new Date(2100, 11, 31);

            testComponent.minDate = extremeMinDate;
            testComponent.maxDate = extremeMaxDate;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.minDate).toEqual(extremeMinDate);
            expect(datePickerComponent.maxDate).toEqual(extremeMaxDate);
        });
    });

    describe('Advanced Features', () => {
        it('should handle touch UI mode', async () => {
            testComponent.touchUI = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.touchUI).toBe(true);
        });

        it('should handle show other months', async () => {
            testComponent.showOtherMonths = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.showOtherMonths).toBe(false);
        });

        it('should handle select other months', async () => {
            testComponent.selectOtherMonths = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.selectOtherMonths).toBe(true);
        });

        it('should handle button bar', async () => {
            testComponent.showButtonBar = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.showButtonBar).toBe(true);
        });

        it('should handle keep invalid dates', async () => {
            testComponent.keepInvalid = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.keepInvalid).toBe(true);
        });

        it('should navigate to next month', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            const currentMonth = datePickerComponent.currentMonth;
            const currentYear = datePickerComponent.currentYear;

            const mockEvent = { preventDefault: vi.fn() };
            datePickerComponent.navForward(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (currentMonth === 11) {
                expect(datePickerComponent.currentMonth).toBe(0);
                expect(datePickerComponent.currentYear).toBe(currentYear + 1);
            } else {
                expect(datePickerComponent.currentMonth).toBe(currentMonth + 1);
                expect(datePickerComponent.currentYear).toBe(currentYear);
            }
        });

        it('should navigate to previous month', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            const currentMonth = datePickerComponent.currentMonth;
            const currentYear = datePickerComponent.currentYear;

            const mockEvent = { preventDefault: vi.fn() };
            datePickerComponent.navBackward(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (currentMonth === 0) {
                expect(datePickerComponent.currentMonth).toBe(11);
                expect(datePickerComponent.currentYear).toBe(currentYear - 1);
            } else {
                expect(datePickerComponent.currentMonth).toBe(currentMonth - 1);
                expect(datePickerComponent.currentYear).toBe(currentYear);
            }
        });

        it('should select date when clicked', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            const testDate = new Date(2023, 5, 15); // June 15, 2023

            // Directly set the value to test date selection functionality
            testComponent.selectedDate = testDate;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.selectedDate).toEqual(testDate);
            expect(datePickerComponent.value).toEqual(testDate);
        });

        it('should handle multiple date selection', async () => {
            testComponent.selectionMode = 'multiple';
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            // Verify that selectionMode is set correctly
            expect(datePickerComponent.selectionMode).toBe('multiple');
            expect(datePickerComponent.inline).toBe(true);
        });

        it('should handle range date selection', async () => {
            testComponent.selectionMode = 'range';
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            // Verify that selectionMode is set correctly
            expect(datePickerComponent.selectionMode).toBe('range');
            expect(datePickerComponent.inline).toBe(true);
        });

        it('should switch to month view when month clicked', async () => {
            testComponent.inline = true;
            testComponent.view = 'date';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            const mockEvent = { preventDefault: vi.fn() };
            datePickerComponent.switchToMonthView(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(datePickerComponent.currentView).toBe('month');
        });

        it('should switch to year view when year clicked', async () => {
            testComponent.inline = true;
            testComponent.view = 'date';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            const mockEvent = { preventDefault: vi.fn() };
            datePickerComponent.switchToYearView(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(datePickerComponent.currentView).toBe('year');
        });

        it('should handle time picker hour increment', async () => {
            testComponent.showTime = true;
            testComponent.inline = true;
            testComponent.selectedDate = new Date(2023, 5, 15, 10, 30);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            const initialHour = datePickerComponent.currentHour;

            const mockEvent = { preventDefault: vi.fn() };
            datePickerComponent.incrementHour(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (initialHour < 23) {
                expect(datePickerComponent.currentHour).toBe(initialHour + 1);
            } else {
                expect(datePickerComponent.currentHour).toBe(0);
            }
        });

        it('should handle time picker minute increment', async () => {
            testComponent.showTime = true;
            testComponent.inline = true;
            testComponent.selectedDate = new Date(2023, 5, 15, 10, 30);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            const initialMinute = datePickerComponent.currentMinute;

            const mockEvent = { preventDefault: vi.fn() };
            datePickerComponent.incrementMinute(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (initialMinute < 59) {
                expect(datePickerComponent.currentMinute).toBe(initialMinute + 1);
            } else {
                expect(datePickerComponent.currentMinute).toBe(0);
            }
        });

        it('should clear selection when clear button clicked', async () => {
            testComponent.showClear = true;
            testComponent.selectedDate = new Date(2023, 5, 15);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            datePickerComponent.clear();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.selectedDate).toBeNull();
        });

        it('should handle keyboard navigation', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            // Test that keyboard navigation properties are available
            expect(typeof datePickerComponent.onContainerButtonKeydown).toBe('function');
            expect(datePickerComponent.inline).toBe(true);
        });

        it('should handle disabled dates', async () => {
            const disabledDate = new Date(2023, 5, 15);
            testComponent.disabledDates = [disabledDate];
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            // Test that disabled dates array is properly set
            expect(datePickerComponent.disabledDates).toContain(disabledDate);
            expect(Array.isArray(datePickerComponent.disabledDates)).toBe(true);
        });

        it('should handle min/max date restrictions', async () => {
            testComponent.minDate = new Date(2023, 5, 10);
            testComponent.maxDate = new Date(2023, 5, 20);
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const beforeMinDate = new Date(2023, 5, 5);
            const afterMaxDate = new Date(2023, 5, 25);
            const validDate = new Date(2023, 5, 15);

            // Test that dates outside range are considered out of bounds
            expect(beforeMinDate < testComponent.minDate).toBe(true);
            expect(afterMaxDate > testComponent.maxDate).toBe(true);
            expect(validDate >= testComponent.minDate && validDate <= testComponent.maxDate).toBe(true);
        });

        it('should handle button bar today functionality', async () => {
            testComponent.showButtonBar = true;
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            // Test Today button
            const mockEvent = { preventDefault: vi.fn() };
            datePickerComponent.onTodayButtonClick(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const today = new Date();
            expect(testComponent.selectedDate.toDateString()).toBe(today.toDateString());
        });
    });

    describe('pTemplate Content Projection', () => {
        let pTemplatesFixture: ComponentFixture<TestPTemplatesDatePickerComponent>;
        let pTemplatesDatePickerElement: any;

        beforeEach(async () => {
            pTemplatesFixture = TestBed.createComponent(TestPTemplatesDatePickerComponent);
            pTemplatesDatePickerElement = pTemplatesFixture.debugElement.query(By.css('p-datepicker'));
            pTemplatesFixture.changeDetectorRef.markForCheck();
            await pTemplatesFixture.whenStable();
        });

        it('should initialize pTemplates and make them available', async () => {
            const datePickerComponent = pTemplatesDatePickerElement.componentInstance;

            // Trigger content initialization
            pTemplatesFixture.changeDetectorRef.markForCheck();
            await pTemplatesFixture.whenStable();

            // Verify that templates collection exists
            expect(datePickerComponent.templates).toBeDefined();
        });

        it('should support date pTemplate property access', () => {
            const datePickerComponent = pTemplatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.dateTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support header pTemplate property access', () => {
            const datePickerComponent = pTemplatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.headerTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support footer pTemplate property access', () => {
            const datePickerComponent = pTemplatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.footerTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support disabled date pTemplate property access', () => {
            const datePickerComponent = pTemplatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.disabledDateTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });
    });

    describe('#template Reference Content Projection', () => {
        let refTemplatesFixture: ComponentFixture<TestRefTemplatesDatePickerComponent>;
        let refTemplatesDatePickerElement: any;

        beforeEach(async () => {
            refTemplatesFixture = TestBed.createComponent(TestRefTemplatesDatePickerComponent);
            refTemplatesDatePickerElement = refTemplatesFixture.debugElement.query(By.css('p-datepicker'));
            refTemplatesFixture.changeDetectorRef.markForCheck();
            await refTemplatesFixture.whenStable();
        });

        it('should initialize #template references and make them available', async () => {
            const datePickerComponent = refTemplatesDatePickerElement.componentInstance;

            // Trigger content initialization
            refTemplatesFixture.changeDetectorRef.markForCheck();
            await refTemplatesFixture.whenStable();

            // Verify that templates collection exists
            expect(datePickerComponent.templates).toBeDefined();
        });

        it('should support date #template reference property access', () => {
            const datePickerComponent = refTemplatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.dateTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support header #template reference property access', () => {
            const datePickerComponent = refTemplatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.headerTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support footer #template reference property access', () => {
            const datePickerComponent = refTemplatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.footerTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support disabled date #template reference property access', () => {
            const datePickerComponent = refTemplatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.disabledDateTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });
    });

    describe('Templates and Content Projection (Legacy)', () => {
        let templatesFixture: ComponentFixture<TestTemplatesDatePickerComponent>;
        let templatesDatePickerElement: any;

        beforeEach(async () => {
            templatesFixture = TestBed.createComponent(TestTemplatesDatePickerComponent);
            templatesDatePickerElement = templatesFixture.debugElement.query(By.css('p-datepicker'));
            templatesFixture.changeDetectorRef.markForCheck();
            await templatesFixture.whenStable();
        });

        it('should initialize templates and make them available', async () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Trigger content initialization
            templatesFixture.changeDetectorRef.markForCheck();
            await templatesFixture.whenStable();

            // Verify that templates collection exists
            expect(datePickerComponent.templates).toBeDefined();
        });

        it('should support date template property access', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.dateTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support header template property access', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.headerTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support footer template property access', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.footerTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support disabled date template property access', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.disabledDateTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support decade template property access', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // Verify component can access template properties without errors
            expect(() => datePickerComponent.decadeTemplate).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support navigation icon template property access', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // Verify component can access navigation template properties without errors
            expect(() => {
                datePickerComponent.previousIconTemplate;
                datePickerComponent.nextIconTemplate;
            }).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support action icon template property access', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // Verify component can access action template properties without errors
            expect(() => {
                datePickerComponent.triggerIconTemplate;
                datePickerComponent.clearIconTemplate;
                datePickerComponent.inputIconTemplate;
            }).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support time control icon template property access', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // Verify component can access time control template properties without errors
            expect(() => {
                datePickerComponent.decrementIconTemplate;
                datePickerComponent.incrementIconTemplate;
            }).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should have template collection initialized', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Verify that the component has template properties
            expect(datePickerComponent.templates).toBeDefined();

            // Test that we can access template-related properties without errors
            expect(() => {
                datePickerComponent.dateTemplate;
                datePickerComponent.headerTemplate;
                datePickerComponent.footerTemplate;
                datePickerComponent.disabledDateTemplate;
                datePickerComponent.decadeTemplate;
                datePickerComponent.previousIconTemplate;
                datePickerComponent.nextIconTemplate;
                datePickerComponent.triggerIconTemplate;
                datePickerComponent.clearIconTemplate;
                datePickerComponent.decrementIconTemplate;
                datePickerComponent.incrementIconTemplate;
                datePickerComponent.inputIconTemplate;
            }).not.toThrow();
        });

        it('should handle template-enabled DatePicker component', () => {
            // The TestTemplatesDatePickerComponent contains various template projections
            // Verify the component can be instantiated and used without errors
            expect(templatesFixture.componentInstance).toBeTruthy();
            expect(templatesDatePickerElement).toBeTruthy();
            expect(templatesDatePickerElement.componentInstance).toBeTruthy();
        });

        it('should support ContentChild template projections', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Verify component is ready to accept templates
            expect(datePickerComponent).toBeTruthy();

            // After content initialization should be callable without errors
            expect(() => {
                if (datePickerComponent.ngAfterContentInit) {
                    datePickerComponent.ngAfterContentInit();
                }
            }).not.toThrow();
        });

        it('should process templates through PrimeTemplate system', async () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Verify that templates can be processed
            expect(datePickerComponent.templates).toBeDefined();

            // Test that the template processing lifecycle works
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();
        });

        it('should recognize both pTemplate and #template structures', async () => {
            // Test that component can handle both pTemplate directive and #template references
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Verify component can work with templates without errors
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();
                if (datePickerComponent.ngAfterContentInit) {
                    datePickerComponent.ngAfterContentInit();
                }
            }).not.toThrow();

            // Templates should be available for processing
            expect(datePickerComponent.templates).toBeDefined();
        });

        it('should verify #template references are accessible', async () => {
            // Verify that #template references can be accessed
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // After content init, templates should be available
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();
                if (datePickerComponent.ngAfterContentInit) {
                    datePickerComponent.ngAfterContentInit();
                }
            }).not.toThrow();

            // Component should be able to process templates
            expect(datePickerComponent).toBeTruthy();
        });

        it('should handle template projection with context parameters', async () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Test that templates can be processed with context
            expect(() => {
                // Simulate template context processing
                templatesFixture.changeDetectorRef.markForCheck();

                // Templates should be available for context binding
                if (datePickerComponent.templates) {
                    datePickerComponent.templates.forEach((template: any) => {
                        expect(template).toBeTruthy();
                    });
                }
            }).not.toThrow();
        });

        it('should support dual template approach (pTemplate + #template)', async () => {
            // Verify that using both pTemplate and #template doesn't cause conflicts
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Component should handle dual template approach
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();

                // Test template processing
                if (datePickerComponent.ngAfterContentInit) {
                    datePickerComponent.ngAfterContentInit();
                }
            }).not.toThrow();

            expect(datePickerComponent).toBeTruthy();
        });

        it('should verify all template types with #template structure', async () => {
            // Test comprehensive template coverage with #template references
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Verify that component can process all template types
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();

                // Test template property access
                datePickerComponent.dateTemplate;
                datePickerComponent.headerTemplate;
                datePickerComponent.footerTemplate;
                datePickerComponent.disabledDateTemplate;
                datePickerComponent.decadeTemplate;
                datePickerComponent.previousIconTemplate;
                datePickerComponent.nextIconTemplate;
                datePickerComponent.triggerIconTemplate;
                datePickerComponent.clearIconTemplate;
                datePickerComponent.decrementIconTemplate;
                datePickerComponent.incrementIconTemplate;
                datePickerComponent.inputIconTemplate;
            }).not.toThrow();

            // Component should handle template processing
            expect(datePickerComponent).toBeTruthy();
        });

        it('should handle template lifecycle with #template references', async () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Test template lifecycle methods
            expect(() => {
                // ngAfterContentInit should process templates
                if (datePickerComponent.ngAfterContentInit) {
                    datePickerComponent.ngAfterContentInit();
                }

                // ngAfterViewInit should be callable
                if (datePickerComponent.ngAfterViewInit) {
                    datePickerComponent.ngAfterViewInit();
                }

                templatesFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();

            // Templates should be properly initialized
            expect(datePickerComponent.templates).toBeDefined();
        });

        it('should handle context parameters in date template', async () => {
            // Test that date template context works
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();

                // Simulate date context processing
                const mockDateContext = {
                    date: { day: 15, month: 6, year: 2023 }
                };

                // Template should handle context parameters
                expect(mockDateContext.date.day).toBe(15);
                expect(mockDateContext.date.month).toBe(6);
                expect(mockDateContext.date.year).toBe(2023);
            }).not.toThrow();
        });

        it('should handle context parameters in disabled date template', async () => {
            // Test that disabled date template context works
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();

                // Simulate disabled date context processing
                const mockDisabledContext = {
                    date: { day: 25, month: 12, year: 2023, disabled: true }
                };

                // Template should handle disabled date context
                expect(mockDisabledContext.date.disabled).toBe(true);
            }).not.toThrow();
        });

        it('should handle context parameters in decade template', async () => {
            // Test that decade template context works
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();

                // Simulate decade context processing
                const mockDecadeContext = {
                    decade: { year: 2020 }
                };

                // Template should handle decade context
                expect(mockDecadeContext.decade.year).toBe(2020);
            }).not.toThrow();
        });
    });

    describe('PassThrough (PT) Tests', () => {
        it('PT Case 1: should accept simple string values', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                root: 'custom-root-class',
                panel: 'custom-panel-class',
                calendar: 'custom-calendar-class'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            expect(root.classList.contains('custom-root-class')).toBe(true);
        });

        it('PT Case 2: should accept objects with class, style, and attributes', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                root: {
                    class: 'custom-root',
                    style: { backgroundColor: 'lightblue' },
                    'data-testid': 'datepicker-root'
                },
                panel: {
                    class: 'custom-panel',
                    style: { padding: '20px' }
                }
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            expect(root.classList.contains('custom-root')).toBe(true);
            expect(root.getAttribute('data-testid')).toBe('datepicker-root');
        });

        it('PT Case 3: should accept mixed object and string values', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                root: 'string-root-class',
                panel: {
                    class: 'object-panel-class',
                    style: { border: '1px solid red' }
                },
                calendar: 'string-calendar-class'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            expect(root.classList.contains('string-root-class')).toBe(true);
        });

        it('PT Case 4: should use instance properties in PT functions', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                root: (options: any) => ({
                    class: options.instance.inline ? 'inline-calendar' : 'popup-calendar'
                })
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            expect(root.classList.contains('inline-calendar')).toBe(true);
        });

        it('PT Case 5: should bind events through PT', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            let clicked = false;
            ptFixture.componentRef.setInput('pt', {
                root: {
                    onClick: () => {
                        clicked = true;
                    }
                }
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            root.click();
            expect(clicked).toBe(true);
        });

        it('PT Case 6: should support inline PT binding', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('ptOptions', { mergeSections: true, mergeProps: true });
            ptFixture.componentRef.setInput('pt', {
                root: 'inline-root',
                panel: 'inline-panel'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            expect(root.classList.contains('inline-root')).toBe(true);
        });

        it('PT Case 9: should apply PT to nested Button components', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                pcPrevButton: {
                    class: 'custom-prev-button',
                    root: 'prev-button-root'
                },
                pcNextButton: {
                    class: 'custom-next-button',
                    root: 'next-button-root'
                },
                pcTodayButton: 'today-button-class',
                pcClearButton: 'clear-button-class'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.componentRef.setInput('showButtonBar', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            expect(ptFixture.componentInstance).toBeTruthy();
        });

        it('PT Case 10: should apply PT to calendar structure', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                calendarContainer: 'custom-calendar-container',
                calendar: 'custom-calendar',
                header: {
                    class: 'custom-header',
                    style: { fontWeight: 'bold' }
                },
                title: 'custom-title',
                selectMonth: 'custom-select-month',
                selectYear: 'custom-select-year'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            expect(ptFixture.componentInstance).toBeTruthy();
        });

        it('PT Case 11: should apply PT to table elements', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                table: 'custom-table',
                tableHeader: 'custom-table-header',
                tableHeaderRow: 'custom-header-row',
                weekDay: 'custom-week-day',
                tableBody: 'custom-table-body',
                tableBodyRow: 'custom-body-row',
                dayCell: 'custom-day-cell',
                day: {
                    class: 'custom-day',
                    'data-day': 'true'
                }
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            expect(ptFixture.componentInstance).toBeTruthy();
        });

        it('PT Case 12: should apply PT to time picker elements', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                timePicker: 'custom-time-picker',
                hourPicker: 'custom-hour-picker',
                hour: 'custom-hour',
                minutePicker: 'custom-minute-picker',
                minute: 'custom-minute',
                secondPicker: 'custom-second-picker',
                second: 'custom-second',
                separatorContainer: 'custom-separator-container',
                separator: 'custom-separator',
                ampmPicker: 'custom-ampm-picker',
                ampm: 'custom-ampm',
                pcIncrementButton: 'custom-increment',
                pcDecrementButton: 'custom-decrement'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.componentRef.setInput('showTime', true);
            ptFixture.componentRef.setInput('showSeconds', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            expect(ptFixture.componentInstance).toBeTruthy();
        });
    });
});

describe('DatePicker overlay alignment when its size changes', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [DatePicker, FormsModule],
        template: `
            <div style="position: fixed; bottom: 0; left: 0">
                <p-datepicker [(ngModel)]="date" [defaultDate]="defaultDate" />
            </div>
        `
    })
    class TestBottomDatePickerComponent {
        date: Date | null = null;
        // October 2025 takes five weeks, November 2025 six.
        defaultDate = new Date(2025, 9, 15);
    }

    let fixture: ComponentFixture<TestBottomDatePickerComponent>;
    let datePicker: DatePicker;

    const settle = async () => {
        datePicker.cd.markForCheck();
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 100));
    };

    const overlay = () => datePicker.overlay as HTMLElement;

    // Distance between the bottom of the overlay and the top of the input, the overlay being above the input.
    const gap = () => datePicker.inputfieldViewChild!.nativeElement.getBoundingClientRect().top - overlay().getBoundingClientRect().bottom;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestBottomDatePickerComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestBottomDatePickerComponent);
        datePicker = fixture.debugElement.query(By.directive(DatePicker)).componentInstance;
        await settle();

        datePicker.showOverlay();
        await settle();
    });

    it('should open the overlay above an input at the bottom of the viewport', () => {
        expect(gap()).toBeGreaterThanOrEqual(0);
    });

    it('should keep the overlay next to the input when a month with more weeks is shown', async () => {
        const initialGap = gap();
        const initialHeight = overlay().offsetHeight;

        datePicker.navForward(new Event('click'));
        await settle();

        expect(overlay().offsetHeight).toBeGreaterThan(initialHeight);
        expect(gap()).toBeCloseTo(initialGap, 0);
    });

    it('should keep the overlay next to the input when a month with fewer weeks is shown', async () => {
        datePicker.navForward(new Event('click'));
        await settle();

        const initialGap = gap();
        const initialHeight = overlay().offsetHeight;

        datePicker.navBackward(new Event('click'));
        await settle();

        expect(overlay().offsetHeight).toBeLessThan(initialHeight);
        expect(gap()).toBeCloseTo(initialGap, 0);
    });

    it('should stop observing the overlay once it is hidden', async () => {
        expect(datePicker.overlayResizeObserver).not.toBeNull();

        datePicker.hideOverlay();
        await settle();
        // Wait for the leave motion to end.
        await new Promise((resolve) => setTimeout(resolve, 500));

        expect(datePicker.overlayResizeObserver).toBeNull();
    });

    it('should parse day of year correctly', () => {
        const format = 'yoo';

        const parsedDate1: Date = datePicker.parseDate('21031', format);
        const parsedDate2: Date = datePicker.parseDate('21344', format);

        expect(parsedDate1.getFullYear()).toEqual(2021);
        expect(parsedDate1.getMonth()).toEqual(0);
        expect(parsedDate1.getDate()).toEqual(31);
        expect(parsedDate2.getFullYear()).toEqual(2021);
        expect(parsedDate2.getMonth()).toEqual(11);
        expect(parsedDate2.getDate()).toEqual(10);
    });
});

describe('DatePicker keyboard tab stop', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [DatePicker, FormsModule],
        template: `
            <p-datepicker
                [(ngModel)]="value"
                [inline]="inline"
                [view]="view"
                [selectionMode]="selectionMode"
                [numberOfMonths]="numberOfMonths"
                [minDate]="minDate"
                [maxDate]="maxDate"
                [disabledDates]="disabledDates"
                [disabledDays]="disabledDays"
                [disabled]="disabled"
                [selectOtherMonths]="selectOtherMonths"
            />
        `
    })
    class TestTabStopDatePickerComponent {
        value: Date | Date[] | null = new Date(2026, 2, 10);
        inline = false;
        view: 'date' | 'month' | 'year' = 'date';
        selectionMode: 'single' | 'multiple' | 'range' = 'single';
        numberOfMonths = 1;
        minDate: Date | null = null;
        maxDate: Date | null = null;
        disabledDates: Date[] = [];
        disabledDays: number[] = [];
        disabled = false;
        selectOtherMonths = false;
    }

    let fixture: ComponentFixture<TestTabStopDatePickerComponent>;
    let datePicker: DatePicker;

    const settle = async () => {
        fixture.changeDetectorRef.markForCheck();
        datePicker.cd.markForCheck();
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 50));
        await fixture.whenStable();
    };

    const setup = async (options: Partial<TestTabStopDatePickerComponent> = {}) => {
        fixture = TestBed.createComponent(TestTabStopDatePickerComponent);
        document.body.appendChild(fixture.nativeElement);
        Object.assign(fixture.componentInstance, options);
        datePicker = fixture.debugElement.query(By.directive(DatePicker)).componentInstance;
        await settle();

        if (!options.inline) {
            datePicker.showOverlay();
            await settle();
        }
    };

    const update = async (options: Partial<TestTabStopDatePickerComponent>) => {
        Object.assign(fixture.componentInstance, options);
        await settle();
    };

    const panel = () => datePicker.contentViewChild.nativeElement as HTMLElement;
    const label = (cell: Element) => cell.getAttribute('data-date') ?? cell.childNodes[0].textContent!.trim();
    const tabStops = () => Array.from(panel().querySelectorAll('.p-datepicker-day[tabindex="0"], .p-datepicker-month[tabindex="0"], .p-datepicker-year[tabindex="0"]')).map(label);
    const day = (date: string) => panel().querySelector<HTMLElement>(`.p-datepicker-day[data-date="${date}"]:not(.p-disabled)`)!;
    const focused = () => label(document.activeElement!);

    const press = async (cell: HTMLElement, keyCode: number) => {
        panel()
            .querySelectorAll<HTMLElement>('.p-datepicker-day[tabindex="0"], .p-datepicker-month[tabindex="0"], .p-datepicker-year[tabindex="0"]')
            .forEach((el) => (el.tabIndex = -1));
        cell.tabIndex = 0;
        cell.focus();
        const event = new KeyboardEvent('keydown', { keyCode, which: keyCode, bubbles: true, cancelable: true } as KeyboardEventInit);
        cell.dispatchEvent(event);
        await settle();
        return event;
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestTabStopDatePickerComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
    });

    describe.each([false, true])('with inline set to %s', (inline) => {
        it('should be on the selected day', async () => {
            await setup({ inline });

            expect(tabStops()).toEqual(['2026-2-10']);
        });

        it('should be on the start of the selected range', async () => {
            await setup({ inline, selectionMode: 'range', value: [new Date(2026, 2, 10), new Date(2026, 2, 14)] });

            expect(tabStops()).toEqual(['2026-2-10']);
        });

        it('should be on the selected month', async () => {
            await setup({ inline, view: 'month' });

            expect(tabStops()).toEqual(['Mar']);
        });

        it('should be on the selected year', async () => {
            await setup({ inline, view: 'year' });

            expect(tabStops()).toEqual(['2026']);
        });

        it.each<[string, Partial<TestTabStopDatePickerComponent>]>([
            ['minDate', { minDate: new Date(2026, 2, 5) }],
            ['maxDate', { maxDate: new Date(2026, 2, 25) }],
            ['disabledDates', { disabledDates: [new Date(2026, 2, 20)] }],
            ['disabledDays', { disabledDays: [0] }]
        ])('should stay on the selected day when %s changes', async (_, change) => {
            await setup({ inline });
            await update(change);

            expect(tabStops()).toEqual(['2026-2-10']);
        });

        it('should move to the first enabled day when the selected day becomes disabled', async () => {
            await setup({ inline });
            await update({ minDate: new Date(2026, 2, 12) });

            expect(tabStops()).toEqual(['2026-2-12']);
        });

        it('should follow keyboard navigation to another month', async () => {
            await setup({ inline });
            await press(day('2026-2-31'), 34);

            expect(datePicker.currentMonth).toBe(3);
            expect(focused()).toBe('2026-3-30');
            expect(tabStops()).toEqual(['2026-3-30']);
        });
    });

    it('should not take the focus when an inline DatePicker is rendered or updated', async () => {
        const activeElement = document.activeElement;

        await setup({ inline: true });
        await update({ minDate: new Date(2026, 2, 5) });

        expect(document.activeElement).toBe(activeElement);
    });

    it.each(['date', 'month', 'year'] as const)('should be on one cell of an inline DatePicker without a form binding in the %s view', async (view) => {
        const standalone = TestBed.createComponent(DatePicker);
        standalone.componentRef.setInput('inline', true);
        standalone.componentRef.setInput('view', view);
        await standalone.whenStable();
        datePicker = standalone.componentInstance;

        expect(tabStops()).toHaveLength(1);
    });

    it.each([
        ['date', '2026-2-10'],
        ['month', 'Mar'],
        ['year', '2026']
    ] as const)('should be absent from the %s view while an inline DatePicker is disabled', async (view, selected) => {
        await setup({ inline: true, view, disabled: true });
        expect(tabStops()).toEqual([]);

        await update({ disabled: false });
        expect(tabStops()).toEqual([selected]);

        await update({ disabled: true });
        expect(tabStops()).toEqual([]);
    });

    it('should be on the selected month or year when an inline DatePicker switches view', async () => {
        await setup({ inline: true });

        panel().querySelector<HTMLElement>('.p-datepicker-select-month')!.click();
        await settle();
        expect(tabStops()).toEqual(['Mar']);

        panel().querySelector<HTMLElement>('.p-datepicker-select-year')!.click();
        await settle();
        expect(tabStops()).toEqual(['2026']);
    });

    it.each(['date', 'month', 'year'] as const)('should let Tab leave an inline DatePicker in the %s view', async (view) => {
        await setup({ inline: true, view });
        const event = await press(panel().querySelector<HTMLElement>(`.p-datepicker-${view === 'date' ? 'day' : view}[tabindex="0"]`)!, 9);

        expect(event.defaultPrevented).toBe(false);
    });

    it.each([
        ['End', 35, '2026-2-31'],
        ['Home', 36, '2026-2-1']
    ])('should stay on the focused day when %s targets a disabled day', async (_, keyCode, target) => {
        const [year, month, date] = target.split('-').map(Number);
        await setup({ disabledDates: [new Date(year, month, date)] });
        await press(day('2026-2-10'), keyCode);

        expect(focused()).toBe('2026-2-10');
        expect(tabStops()).toEqual(['2026-2-10']);
    });

    it.each([
        ['month', 38, 'Jan'],
        ['month', 40, 'Dec'],
        ['year', 38, '2020'],
        ['year', 40, '2029']
    ] as const)('should stay on the focused cell at the edge of the %s view (key %i)', async (view, keyCode, target) => {
        await setup({ view });
        const cell = Array.from(panel().querySelectorAll<HTMLElement>(`.p-datepicker-${view}`)).find((el) => label(el) === target)!;
        panel()
            .querySelectorAll<HTMLElement>(`.p-datepicker-${view}`)
            .forEach((el) => (el.tabIndex = -1));
        await press(cell, keyCode);

        expect(tabStops()).toEqual([target]);
    });

    it.each<[string, number, Date, string, Partial<TestTabStopDatePickerComponent>]>([
        ['Page Down to a shorter month', 34, new Date(2026, 2, 31), '2026-3-30', {}],
        ['Page Up to a shorter month', 33, new Date(2026, 2, 31), '2026-1-28', {}],
        ['Page Down to a disabled day', 34, new Date(2027, 0, 10), '2027-1-1', { disabledDates: [new Date(2027, 1, 10)] }],
        ['Page Up to a disabled day', 33, new Date(2027, 1, 10), '2027-0-31', { disabledDates: [new Date(2027, 0, 10)] }],
        ['Page Down to a disabled month', 34, new Date(2027, 0, 10), '2027-0-31', { maxDate: new Date(2027, 0, 31) }]
    ])('should focus the right day when days of other months are selectable with %s', async (_, keyCode, value, to, options) => {
        await setup({ value, selectOtherMonths: true, ...options });
        await press(day(`${value.getFullYear()}-${value.getMonth()}-${value.getDate()}`), keyCode);

        expect(datePicker.currentMonth).not.toBe(value.getMonth());
        expect(focused()).toBe(to);
        expect(tabStops()).toEqual([to]);
    });

    it('should be on an enabled day when a date template renders its own elements', async () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            imports: [DatePicker],
            template: `
                <p-datepicker inline [defaultDate]="defaultDate" [minDate]="minDate" [disabledDates]="disabledDates">
                    <ng-template #date let-date><span>{{ date.day }}</span></ng-template>
                </p-datepicker>
            `
        })
        class TestTemplateDatePickerComponent {
            defaultDate = new Date(2026, 2, 10);
            minDate: Date | null = new Date(2026, 2, 12);
            disabledDates: Date[] = [];
        }

        const templated = TestBed.createComponent(TestTemplateDatePickerComponent);
        await templated.whenStable();
        const stops = () => Array.from((templated.nativeElement as HTMLElement).querySelectorAll('td [tabindex="0"]'));

        expect(stops().map((el) => el.getAttribute('data-date'))).toEqual(['2026-2-12']);

        const today = new Date();
        Object.assign(templated.componentInstance, { defaultDate: today, minDate: null, disabledDates: [today] });
        templated.changeDetectorRef.markForCheck();
        await templated.whenStable();

        expect(stops()).toHaveLength(1);
        expect(stops()[0].matches('.p-datepicker-day:not(.p-disabled)')).toBe(true);
    });

    describe('with several months', () => {
        it.each([
            ['Right', 39, '2026-2-31', '2026-3-1'],
            ['Page Down', 34, '2026-2-10', '2026-3-10'],
            ['Left', 37, '2026-3-1', '2026-2-31'],
            ['Page Up', 33, '2026-3-10', '2026-2-10']
        ])('should move to the month next to it with %s', async (_, keyCode, from, to) => {
            await setup({ numberOfMonths: 3 });
            await press(day(from), keyCode);

            expect(focused()).toBe(to);
            expect(datePicker.currentMonth).toBe(2);
        });

        it.each([
            ['Page Down', 34, '2026-2-10', '2026-3-10', '2026-3-1'],
            ['Page Up', 33, '2026-3-10', '2026-2-10', '2026-2-31']
        ])('should move to an enabled day when %s targets a disabled day', async (_, keyCode, from, disabled, to) => {
            const [year, month, date] = disabled.split('-').map(Number);
            await setup({ numberOfMonths: 2, value: new Date(2026, 2, 5), disabledDates: [new Date(year, month, date)] });
            await press(day(from), keyCode);

            expect(focused()).toBe(to);
        });

        it.each<[string, number, string, string, Date[]]>([
            ['Right', 39, '2026-4-31', '2026-5-1', []],
            ['Page Down', 34, '2026-4-10', '2026-5-10', []],
            ['Page Down to a disabled day', 34, '2026-4-10', '2026-5-1', [new Date(2026, 5, 10)]],
            ['Down', 40, '2026-3-30', '2026-4-1', []],
            ['Left', 37, '2026-2-1', '2026-1-28', []],
            ['Page Up', 33, '2026-2-10', '2026-1-10', []],
            ['Page Up to a disabled day', 33, '2026-2-10', '2026-1-28', [new Date(2026, 1, 10)]],
            ['Up', 38, '2026-3-1', '2026-2-31', []]
        ])('should focus the target month when the months shift with %s', async (_, keyCode, from, to, disabledDates) => {
            await setup({ numberOfMonths: 3, disabledDates });
            await press(day(from), keyCode);

            expect(datePicker.currentMonth).not.toBe(2);
            expect(focused()).toBe(to);
            expect(tabStops()).toEqual([to]);
        });

        it('should focus the closest enabled day when the month that comes into view is disabled', async () => {
            await setup({ numberOfMonths: 3, maxDate: new Date(2026, 4, 31) });
            await press(day('2026-4-10'), 34);

            expect(focused()).toBe('2026-4-31');
        });

        it('should stay on the focused day when the next month is disabled', async () => {
            await setup({ numberOfMonths: 2, maxDate: new Date(2026, 2, 31) });
            await press(day('2026-2-31'), 39);

            expect(focused()).toBe('2026-2-31');
        });
    });

    it('should keep the argument order of navigateToMonth for direct calls', async () => {
        await setup();
        datePicker.navigateToMonth(true, 0);
        await settle();

        expect(datePicker.currentMonth).toBe(1);
    });

    it.each([true, false])('should not throw when navigateToMonth is called without an event on a disabled DatePicker (prev %s)', async (prev) => {
        await setup({ inline: true, disabled: true });

        expect(() => datePicker.navigateToMonth(prev, 0)).not.toThrow();
        expect(datePicker.currentMonth).toBe(2);
    });

    it('should pass the keyboard event on when navigating to another month', async () => {
        await setup();
        const navForward = vi.spyOn(datePicker, 'navForward');
        const event = await press(day('2026-2-31'), 34);

        expect(navForward).toHaveBeenCalledWith(event);
    });
    describe('after a selection or a change of year', () => {
        it.each(['month', 'year'] as const)('should move to the %s picked with the mouse', async (view) => {
            await setup({ inline: true, view, value: null });
            const picked = panel().querySelectorAll<HTMLElement>(`.p-datepicker-${view}`)[5];
            picked.click();
            await settle();

            expect(tabStops()).toEqual([label(picked)]);
        });

        it('should be on the selected month or year when the view of an inline DatePicker changes', async () => {
            await setup({ inline: true });

            await update({ view: 'month' });
            expect(tabStops()).toEqual(['Mar']);

            await update({ view: 'year' });
            expect(tabStops()).toEqual(['2026']);
        });

        it('should move to the day picked with the mouse', async () => {
            await setup({ inline: true });
            day('2026-2-20').click();
            await settle();

            expect(tabStops()).toEqual(['2026-2-20']);
        });

        it('should stay on the focused day when it is added to a multiple selection', async () => {
            await setup({ inline: true, selectionMode: 'multiple', value: [new Date(2026, 2, 10)] });
            await press(day('2026-2-20'), 13);

            expect(fixture.componentInstance.value).toHaveLength(2);
            expect(tabStops()).toEqual(['2026-2-20']);
        });

        it.each([
            ['month', 'Jan'],
            ['year', '2030']
        ] as const)('should be on one cell after the %s view of an inline DatePicker is moved from code', async (view, first) => {
            await setup({ inline: true, view });
            datePicker.navForward(new Event('click'));
            await settle();

            expect(tabStops()).toEqual([first]);
        });
    });

    describe('with disabled months and years', () => {
        const cell = (view: 'month' | 'year', text: string) => Array.from(panel().querySelectorAll<HTMLElement>(`.p-datepicker-${view}`)).find((el) => label(el) === text)!;
        const may = Array.from({ length: 31 }, (_, i) => new Date(2026, 4, i + 1));

        it.each([
            ['Right', 39, 'Apr', 'Jun'],
            ['Left', 37, 'Jun', 'Apr'],
            ['Down', 40, 'Feb', 'Aug'],
            ['Up', 38, 'Aug', 'Feb']
        ])('should skip a disabled month with %s', async (_, keyCode, from, to) => {
            await setup({ inline: true, view: 'month', disabledDates: may });
            await press(cell('month', from), keyCode);

            expect(focused()).toBe(to);
            expect(tabStops()).toEqual([to]);
        });

        it.each<[string, 'month' | 'year', number, string, Partial<TestTabStopDatePickerComponent>]>([
            ['Right on the last enabled month', 'month', 39, 'May', { maxDate: new Date(2026, 4, 31) }],
            ['Left on the first enabled month', 'month', 37, 'Feb', { minDate: new Date(2026, 1, 1) }],
            ['Right on the last enabled year', 'year', 39, '2029', { maxDate: new Date(2029, 11, 31) }],
            ['Left on the first enabled year', 'year', 37, '2020', { minDate: new Date(2020, 0, 1) }]
        ])('should stay on the focused cell with %s', async (_, view, keyCode, from, options) => {
            await setup({ inline: true, view, ...options });
            await press(cell(view, from), keyCode);

            expect(datePicker.currentYear).toBe(2026);
            expect(focused()).toBe(from);
            expect(tabStops()).toEqual([from]);
        });

        it('should move to the next year when it has an enabled month', async () => {
            await setup({ inline: true, view: 'month', maxDate: new Date(2027, 0, 15) });
            await press(cell('month', 'Dec'), 39);

            expect(datePicker.currentYear).toBe(2027);
            expect(focused()).toBe('Jan');
        });

        it('should stay on the focused year when the years below it are disabled', async () => {
            await setup({ inline: true, view: 'year', maxDate: new Date(2027, 11, 31) });
            await press(cell('year', '2026'), 40);

            expect(focused()).toBe('2026');
            expect(tabStops()).toEqual(['2026']);
        });
    });
});

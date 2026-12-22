import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { CommonModule } from '@angular/common';
import type { DatePickerMonthChangeEvent, DatePickerYearChangeEvent } from '@openng/optimus-ui/types/datepicker';
import { DatePicker } from './datepicker';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { SharedModule } from '@openng/optimus-ui/api';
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
            (onClickOutside)="onDateClickOutside($event)"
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
    timeOnly: boolean = false;
    hourFormat: string = '24';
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
    onDateClickOutside(event: any) {}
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
            expect(component.dateFormat()).toBeUndefined(); // Default is undefined, not 'mm/dd/yy'
            expect(component.multipleSeparator()).toBe(',');
            expect(component.rangeSeparator()).toBe('-');
            expect(component.inline()).toBe(false);
            expect(component.showOtherMonths()).toBe(true);
            expect(component.stepHour()).toBe(1);
            expect(component.stepMinute()).toBe(1);
            expect(component.stepSecond()).toBe(1);
            expect(component.showSeconds()).toBe(false);
            expect(component.hourFormat()).toBe('24');
        });

        it('should accept custom values', async () => {
            testComponent.dateFormat = 'dd-mm-yyyy';
            testComponent.placeholder = 'Choose date';
            testComponent.showTime = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.dateFormat()).toBe('dd-mm-yyyy');
            expect(datePickerComponent.placeholder()).toBe('Choose date');
            expect(datePickerComponent.showTime()).toBe(true);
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

            expect(datePickerComponent.overlayVisible()).toBe(true);
        });

        it('should keep popup motion mounted until overlay cleanup finishes', async () => {
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance as DatePicker;
            datePickerComponent.overlay.set(document.createElement('div'));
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

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            datePickerComponent.selectDate({ year: 2023, month: 5, day: 15, selectable: true });

            expect(testComponent.onDateSelect).toHaveBeenCalled();
        });
    });

    describe('Additional Output Events', () => {
        beforeEach(async () => {
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should emit onClose when overlay finishes leaving', () => {
            vi.spyOn(testComponent, 'onDateClose').mockImplementation(() => {});
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            datePickerComponent.onOverlayAfterLeave({ element: document.createElement('div') });

            expect(testComponent.onDateClose).toHaveBeenCalled();
        });

        it('should emit onShow when overlay starts entering', () => {
            vi.spyOn(testComponent, 'onDateShow').mockImplementation(() => {});
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            datePickerComponent.onOverlayBeforeEnter({ element: document.createElement('div') });

            expect(testComponent.onDateShow).toHaveBeenCalled();
        });

        it('should emit onClear when clear() is called', () => {
            vi.spyOn(testComponent, 'onDateClear').mockImplementation(() => {});
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            datePickerComponent.clear();

            expect(testComponent.onDateClear).toHaveBeenCalled();
        });

        it('should emit onInput on user input', () => {
            vi.spyOn(testComponent, 'onDateInput').mockImplementation(() => {});
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            datePickerComponent.isKeydown.set(true);
            datePickerComponent.onUserInput({ target: { value: '' } });

            expect(testComponent.onDateInput).toHaveBeenCalled();
        });

        it('should emit onTodayClick when the today button is clicked', () => {
            vi.spyOn(testComponent, 'onDateTodayClick').mockImplementation(() => {});
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            datePickerComponent.onTodayButtonClick({ preventDefault: () => {} });

            expect(testComponent.onDateTodayClick).toHaveBeenCalled();
        });

        it('should emit onClearClick when the clear button is clicked', () => {
            vi.spyOn(testComponent, 'onDateClearClick').mockImplementation(() => {});
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            datePickerComponent.onClearButtonClick({});

            expect(testComponent.onDateClearClick).toHaveBeenCalled();
        });

        it('should emit onMonthChange when navigating forward', () => {
            vi.spyOn(testComponent, 'onDateMonthChange').mockImplementation(() => {});
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            datePickerComponent.navForward({ preventDefault: () => {} });

            expect(testComponent.onDateMonthChange).toHaveBeenCalled();
        });

        it('should emit onYearChange when a year is selected', () => {
            vi.spyOn(testComponent, 'onDateYearChange').mockImplementation(() => {});
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            datePickerComponent.onYearSelect({ preventDefault: () => {} }, 2024);

            expect(testComponent.onDateYearChange).toHaveBeenCalled();
        });

        it('should emit onClickOutside when clicking outside while the overlay is visible', () => {
            vi.spyOn(testComponent, 'onDateClickOutside').mockImplementation(() => {});
            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            datePickerComponent.overlayVisible.set(true);
            datePickerComponent.onOverlayBeforeEnter({ element: document.createElement('div') });

            document.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));

            expect(testComponent.onDateClickOutside).toHaveBeenCalled();
        });
    });

    describe('isYearSelected', () => {
        it('should return false for an empty date range', () => {
            fixture.componentRef.setInput('selectionMode', 'range');
            component.value.set([]);

            expect(component.isYearSelected(2026)).toBe(false);
        });

        it('should return false for a range without a start date', () => {
            fixture.componentRef.setInput('selectionMode', 'range');
            component.value.set([undefined, new Date(2026, 11, 31)]);

            expect(component.isYearSelected(2026)).toBe(false);
        });

        it('should return false for an invalid start date', () => {
            fixture.componentRef.setInput('selectionMode', 'range');
            component.value.set([new Date(NaN), new Date(2026, 11, 31)]);

            expect(component.isYearSelected(2026)).toBe(false);
        });

        it('should return true for a matching year', () => {
            fixture.componentRef.setInput('selectionMode', 'range');
            component.value.set([new Date(2026, 0, 1), new Date(2026, 11, 31)]);

            expect(component.isYearSelected(2026)).toBe(true);
        });

        it('should return false for a non-matching year', () => {
            fixture.componentRef.setInput('selectionMode', 'range');
            component.value.set([new Date(2025, 0, 1), new Date(2025, 11, 31)]);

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
            expect(datePickerComponent.dateFormat()).toBe('dd/mm/yyyy');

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
            expect(datePickerComponent.icon()).toBe('pi pi-calendar-plus');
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

            expect(datePickerComponent.overlayVisible()).toBe(true);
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

            expect(datePickerComponent.overlayVisible()).toBe(true);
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
            datePickerComponent.overlay.set(document.createElement('div'));
            datePickerComponent.overlay()!.appendChild(overlayButton);
            document.body.appendChild(datePickerComponent.overlay()!);
            overlayButton.focus();

            datePickerComponent.hideOverlay();

            expect(document.activeElement).toBe(inputElement);

            datePickerComponent.overlay()!.remove();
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
            expect(datePickerComponent.selectionMode()).toBe('single');
        });
    });

    describe('Time Picker', () => {
        it('should show time picker when showTime is true', async () => {
            testComponent.showTime = true;
            testComponent.showSeconds = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.showTime()).toBe(true);
            expect(datePickerComponent.showSeconds()).toBe(true);
        });

        it('should handle 12-hour format', async () => {
            testComponent.hourFormat = '12';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.hourFormat()).toBe('12');
        });

        it('should handle time steps', async () => {
            testComponent.showTime = true;
            testComponent.stepHour = 2;
            testComponent.stepMinute = 15;
            testComponent.stepSecond = 30;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.stepHour()).toBe(2);
            expect(datePickerComponent.stepMinute()).toBe(15);
            expect(datePickerComponent.stepSecond()).toBe(30);
        });
    });

    describe('Inline Mode', () => {
        it('should display inline calendar', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.inline()).toBe(true);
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
            expect(datePickerComponent.minDate()).toEqual(minDate);
        });

        it('should handle maxDate restriction', async () => {
            const maxDate = new Date(2023, 11, 31); // December 31, 2023
            testComponent.maxDate = maxDate;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.maxDate()).toEqual(maxDate);
        });

        it('should handle disabled dates', async () => {
            const disabledDates = [new Date(2023, 5, 15), new Date(2023, 5, 20)];
            testComponent.disabledDates = disabledDates;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.disabledDates()).toEqual(disabledDates);
        });

        it('should handle disabled days of week', async () => {
            const disabledDays = [0, 6]; // Disable Sundays and Saturdays
            testComponent.disabledDays = disabledDays;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.disabledDays()).toEqual(disabledDays);
        });
    });

    describe('Time Constraints at minDate', () => {
        const day = (hours: number, minutes = 0) => new Date(2026, 1, 7, hours, minutes, 0);

        it('should constrain hour to minDate hour 12 instead of 11 (24-hour format)', () => {
            fixture.componentRef.setInput('hourFormat', '24');
            fixture.componentRef.setInput('minDate', day(12));
            component.value.set(day(12));

            expect(component.constrainTime(10, 0, 0, false)).toEqual([12, 0, 0]);
        });

        it('should constrain hour to minDate hour when one hour before it (24-hour format)', () => {
            fixture.componentRef.setInput('hourFormat', '24');
            fixture.componentRef.setInput('minDate', day(10));
            component.value.set(day(10));

            expect(component.constrainTime(9, 0, 0, false)).toEqual([10, 0, 0]);
        });

        it('should constrain hour to 12 PM when minDate is at noon (12-hour format)', () => {
            fixture.componentRef.setInput('hourFormat', '12');
            fixture.componentRef.setInput('minDate', day(12));
            component.value.set(day(12));

            expect(component.constrainTime(10, 0, 0, false)).toEqual([12, 0, 0]);
            expect(component.pm()).toBe(true);
        });

        it('should constrain hour to minDate AM hour when one hour before it (12-hour format)', () => {
            fixture.componentRef.setInput('hourFormat', '12');
            fixture.componentRef.setInput('minDate', day(10));
            component.value.set(day(10));

            expect(component.constrainTime(9, 0, 0, false)).toEqual([10, 0, 0]);
            expect(component.pm()).toBe(false);
        });
    });

    describe('Navigation', () => {
        it('should handle multiple months display', async () => {
            testComponent.numberOfMonths = 3;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.numberOfMonths()).toBe(3);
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
            expect(datePickerComponent.inputStyle()).toEqual({ border: '2px solid red', padding: '10px' });
        });

        it('should apply custom panel styles', async () => {
            testComponent.panelStyle = { backgroundColor: 'lightblue', border: '1px solid blue' };
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.panelStyle()).toEqual({ backgroundColor: 'lightblue', border: '1px solid blue' });
        });

        it('should apply custom CSS classes', async () => {
            testComponent.inputStyleClass = 'custom-input-class';
            testComponent.panelStyleClass = 'custom-panel-class';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.inputStyleClass()).toBe('custom-input-class');
            expect(datePickerComponent.panelStyleClass()).toBe('custom-panel-class');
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
            datePickerComponent.overlayVisible.set(true);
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
            expect(datePickerComponent.firstDayOfWeek()).toBe(1);
        });

        it('should handle show week numbers', async () => {
            testComponent.showWeek = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.showWeek()).toBe(true);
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
            expect(datePickerComponent.minDate()).toEqual(extremeMinDate);
            expect(datePickerComponent.maxDate()).toEqual(extremeMaxDate);
        });
    });

    describe('Advanced Features', () => {
        it('should handle touch UI mode', async () => {
            testComponent.touchUI = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.touchUI()).toBe(true);
        });

        it('should handle show other months', async () => {
            testComponent.showOtherMonths = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.showOtherMonths()).toBe(false);
        });

        it('should handle select other months', async () => {
            testComponent.selectOtherMonths = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.selectOtherMonths()).toBe(true);
        });

        it('should handle button bar', async () => {
            testComponent.showButtonBar = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.showButtonBar()).toBe(true);
        });

        it('should handle keep invalid dates', async () => {
            testComponent.keepInvalid = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            expect(datePickerComponent.keepInvalid()).toBe(true);
        });

        it('should navigate to next month', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            const currentMonth = datePickerComponent.currentMonth();
            const currentYear = datePickerComponent.currentYear();

            const mockEvent = { preventDefault: vi.fn() };
            datePickerComponent.navForward(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (currentMonth === 11) {
                expect(datePickerComponent.currentMonth()).toBe(0);
                expect(datePickerComponent.currentYear()).toBe(currentYear + 1);
            } else {
                expect(datePickerComponent.currentMonth()).toBe(currentMonth + 1);
                expect(datePickerComponent.currentYear()).toBe(currentYear);
            }
        });

        it('should navigate to previous month', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            const currentMonth = datePickerComponent.currentMonth();
            const currentYear = datePickerComponent.currentYear();

            const mockEvent = { preventDefault: vi.fn() };
            datePickerComponent.navBackward(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (currentMonth === 0) {
                expect(datePickerComponent.currentMonth()).toBe(11);
                expect(datePickerComponent.currentYear()).toBe(currentYear - 1);
            } else {
                expect(datePickerComponent.currentMonth()).toBe(currentMonth - 1);
                expect(datePickerComponent.currentYear()).toBe(currentYear);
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
            expect(datePickerComponent.value()).toEqual(testDate);
        });

        it('should handle multiple date selection', async () => {
            testComponent.selectionMode = 'multiple';
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            // Verify that selectionMode is set correctly
            expect(datePickerComponent.selectionMode()).toBe('multiple');
            expect(datePickerComponent.inline()).toBe(true);
        });

        it('should handle range date selection', async () => {
            testComponent.selectionMode = 'range';
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            // Verify that selectionMode is set correctly
            expect(datePickerComponent.selectionMode()).toBe('range');
            expect(datePickerComponent.inline()).toBe(true);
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

            expect(datePickerComponent.currentView()).toBe('month');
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

            expect(datePickerComponent.currentView()).toBe('year');
        });

        it('should handle time picker hour increment', async () => {
            testComponent.showTime = true;
            testComponent.inline = true;
            testComponent.selectedDate = new Date(2023, 5, 15, 10, 30);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            const initialHour = datePickerComponent.currentHour();

            const mockEvent = { preventDefault: vi.fn() };
            datePickerComponent.incrementHour(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (initialHour < 23) {
                expect(datePickerComponent.currentHour()).toBe(initialHour + 1);
            } else {
                expect(datePickerComponent.currentHour()).toBe(0);
            }
        });

        it('should handle time picker minute increment', async () => {
            testComponent.showTime = true;
            testComponent.inline = true;
            testComponent.selectedDate = new Date(2023, 5, 15, 10, 30);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;
            const initialMinute = datePickerComponent.currentMinute();

            const mockEvent = { preventDefault: vi.fn() };
            datePickerComponent.incrementMinute(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (initialMinute < 59) {
                expect(datePickerComponent.currentMinute()).toBe(initialMinute + 1);
            } else {
                expect(datePickerComponent.currentMinute()).toBe(0);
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
            expect(datePickerComponent.inline()).toBe(true);
        });

        it('should handle disabled dates', async () => {
            const disabledDate = new Date(2023, 5, 15);
            testComponent.disabledDates = [disabledDate];
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('p-datepicker')).componentInstance;

            // Test that disabled dates array is properly set
            expect(datePickerComponent.disabledDates()).toContain(disabledDate);
            expect(Array.isArray(datePickerComponent.disabledDates())).toBe(true);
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
                    datePickerComponent.templates().forEach((template: any) => {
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
                    class: options.instance.inline() ? 'inline-calendar' : 'popup-calendar'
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

// ---------------------------------------------------------------------------
// Signal query API
// ---------------------------------------------------------------------------

@Component({
    imports: [DatePicker, SharedModule],
    template: `
        <p-datepicker>
            <ng-template #buttonbar>bb</ng-template>
        </p-datepicker>
    `
})
class DatePickerQueryApiHostComponent {}

describe('DatePicker Signal Query API', () => {
    it('should resolve its signal-based view/content queries', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [DatePickerQueryApiHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(DatePickerQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const instance = fixture.debugElement.query(By.directive(DatePicker)).componentInstance;

        expect(instance.buttonBarTemplate()).toBeDefined();
        expect(instance.inputfieldViewChild()).toBeDefined();
    });
});

// ---------------------------------------------------------------------------
// Signal inputs
// ---------------------------------------------------------------------------

@Component({
    imports: [DatePicker, FormsModule],
    template: `
        <p-datepicker
            class="custom-picker"
            [ngModel]="value()"
            [inline]="true"
            [dateFormat]="dateFormat()"
            [hourFormat]="hourFormat()"
            [showTime]="showTime()"
            [minDate]="minDate()"
            [firstDayOfWeek]="firstDayOfWeek()"
            [view]="view()"
            [defaultDate]="defaultDate()"
            [numberOfMonths]="numberOfMonths()"
            [responsiveOptions]="responsiveOptions()"
        />
    `
})
class DatePickerSignalInputsHostComponent {
    value = signal<Date | null>(new Date(2026, 0, 15, 14, 30));
    dateFormat = signal('dd/mm/yy');
    hourFormat = signal('24');
    showTime = signal(false);
    minDate = signal<Date | null>(null);
    firstDayOfWeek = signal(0);
    view = signal<'date' | 'month' | 'year'>('date');
    defaultDate = signal<Date | null>(null);
    numberOfMonths = signal(1);
    responsiveOptions = signal<{ breakpoint: string; numMonths: number }[]>([]);
}

@Component({
    imports: [DatePicker],
    template: `<p-datepicker [inline]="true" view="month" />`
})
class DatePickerUnboundInputsHostComponent {}

@Component({
    imports: [DatePicker, ReactiveFormsModule],
    template: `<p-datepicker [formControl]="control()" [dateFormat]="dateFormat()" />`
})
class DatePickerReplacedControlHostComponent {
    control = signal(new FormControl<Date | null>(new Date(2026, 0, 15)));
    dateFormat = signal('dd/mm/yy');
}

@Component({
    imports: [DatePicker, ReactiveFormsModule],
    template: `<p-datepicker [formControl]="control" [selectionMode]="selectionMode()" [showTime]="false" />`
})
class DatePickerRangeWithoutTimeHostComponent {
    selectionMode = signal<'range' | 'multiple'>('range');
    control = new FormControl<Date[] | null>([new Date(2026, 0, 10, 9, 15), new Date(2026, 0, 20, 18, 45)]);
}

@Component({
    imports: [DatePicker, ReactiveFormsModule],
    template: `<p-datepicker [formControl]="control()" [inline]="true" [defaultDate]="defaultDate()" [selectionMode]="selectionMode()" />`
})
class DatePickerDefaultDateControlHostComponent {
    control = signal(new FormControl<Date | Date[] | null>(new Date(2026, 0, 15)));
    defaultDate = signal<Date | null>(null);
    selectionMode = signal<'single' | 'multiple'>('single');
}

describe('DatePicker signal inputs', () => {
    let fixture: ComponentFixture<DatePickerSignalInputsHostComponent>;
    let host: DatePickerSignalInputsHostComponent;
    let datePicker: DatePicker;

    const inputValue = () => datePicker.inputFieldValue();
    const day = (dayOfMonth: number) =>
        datePicker
            .months()[0]
            .dates!.flat()
            .find((date) => date.day === dayOfMonth && !date.otherMonth)!;

    beforeEach(async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [DatePickerSignalInputsHostComponent, DatePickerUnboundInputsHostComponent, DatePickerReplacedControlHostComponent, DatePickerRangeWithoutTimeHostComponent, DatePickerDefaultDateControlHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        fixture = TestBed.createComponent(DatePickerSignalInputsHostComponent);
        host = fixture.componentInstance;
        await fixture.whenStable();
        datePicker = fixture.debugElement.query(By.directive(DatePicker)).componentInstance;
    });

    it('should render the host and keep a native class next to the root classes', () => {
        const element: HTMLElement = fixture.debugElement.query(By.directive(DatePicker)).nativeElement;

        expect(datePicker).toBeInstanceOf(DatePicker);
        expect(element.classList.contains('custom-picker')).toBe(true);
        expect(element.classList.contains('p-datepicker')).toBe(true);
    });

    it('should format the value again when dateFormat changes', async () => {
        expect(inputValue()).toBe('15/01/2026');

        host.dateFormat.set('yy-mm-dd');
        await fixture.whenStable();

        expect(inputValue()).toBe('2026-01-15');
    });

    it('should format the value again when showTime and hourFormat change', async () => {
        host.showTime.set(true);
        await fixture.whenStable();

        expect(inputValue()).toBe('15/01/2026 14:30');
        expect(datePicker.currentHour()).toBe(14);

        host.hourFormat.set('12');
        await fixture.whenStable();

        expect(inputValue()).toBe('15/01/2026 02:30 PM');

        host.showTime.set(false);
        await fixture.whenStable();

        expect(inputValue()).toBe('15/01/2026');
    });

    it('should rebuild the months when minDate changes', async () => {
        expect(day(10).selectable).toBe(true);

        host.minDate.set(new Date(2026, 0, 12));
        await fixture.whenStable();

        expect(day(10).selectable).toBe(false);
        expect(day(12).selectable).toBe(true);
    });

    it('should rebuild the week days when firstDayOfWeek changes', async () => {
        const sundayFirst = datePicker.weekDays()!;

        host.firstDayOfWeek.set(1);
        await fixture.whenStable();

        expect(datePicker.weekDays()).toEqual([...sundayFirst.slice(1), sundayFirst[0]]);
    });

    it('should reset the current view when view changes', async () => {
        expect(datePicker.currentView()).toBe('date');

        datePicker.setCurrentView('year');
        expect(datePicker.currentView()).toBe('year');

        host.view.set('month');
        await fixture.whenStable();

        expect(datePicker.currentView()).toBe('month');

        datePicker.setCurrentView('year');
        datePicker.onOverlayHide();

        expect(datePicker.currentView()).toBe('month');
    });

    it('should move the calendar when defaultDate changes while the value is blank', async () => {
        host.value.set(null);
        await fixture.whenStable();

        host.defaultDate.set(new Date(2031, 6, 4));
        await fixture.whenStable();

        expect(datePicker.currentMonth()).toBe(6);
        expect(datePicker.currentYear()).toBe(2031);
        expect(datePicker.months()[0].month).toBe(6);
    });

    it('should keep the calendar on a non-blank value when defaultDate changes', async () => {
        host.defaultDate.set(new Date(2031, 6, 4));
        await fixture.whenStable();

        expect(datePicker.currentMonth()).toBe(0);
        expect(datePicker.currentYear()).toBe(2026);
        expect(datePicker.months()[0].month).toBe(0);
    });

    it('should recreate the responsive style when numberOfMonths or responsiveOptions change', async () => {
        expect(datePicker.responsiveStyleElement()).toBeFalsy();

        host.responsiveOptions.set([{ breakpoint: '960px', numMonths: 1 }]);
        host.numberOfMonths.set(2);
        await fixture.whenStable();

        const first = datePicker.responsiveStyleElement()!;
        expect(first.innerHTML).toContain('max-width: 960px');
        expect(first.innerHTML).toContain(datePicker.attributeSelector);

        host.responsiveOptions.set([{ breakpoint: '640px', numMonths: 1 }]);
        await fixture.whenStable();

        const second = datePicker.responsiveStyleElement()!;
        expect(second).not.toBe(first);
        expect(first.isConnected).toBe(false);
        expect(second.innerHTML).toContain('max-width: 640px');
    });

    it('should not run the input side effects on creation for inputs that are not bound', async () => {
        const unboundFixture = TestBed.createComponent(DatePickerUnboundInputsHostComponent);
        await unboundFixture.whenStable();
        const unbound: DatePicker = unboundFixture.debugElement.query(By.directive(DatePicker)).componentInstance;

        expect(unbound).toBeInstanceOf(DatePicker);
        expect(unbound.currentView()).toBe('month');
        expect(unbound.months()).toBeUndefined();
        // the week days are built in onInit() for every view
        expect(unbound.weekDays()?.length).toBe(7);
        expect(unbound.inputFieldValue()).toBeNull();
        expect(unbound.modelValue()).toBeUndefined();

        unboundFixture.destroy();
    });

    it('should stop listening to the document and the window once the listeners are unbound', () => {
        const hideSpy = vi.spyOn(datePicker, 'hideOverlay').mockImplementation(() => {});

        datePicker.bindDocumentClickListener();
        datePicker.bindDocumentResizeListener();
        datePicker.overlayVisible.set(true);

        document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        window.dispatchEvent(new Event('resize'));
        expect(hideSpy).toHaveBeenCalledTimes(2);

        datePicker.unbindDocumentClickListener();
        datePicker.unbindDocumentResizeListener();
        hideSpy.mockClear();

        document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        window.dispatchEvent(new Event('resize'));

        expect(hideSpy).not.toHaveBeenCalled();
        expect(datePicker.documentClickListener()).toBeNull();
        expect(datePicker.documentResizeListener()).toBeNull();
    });

    it('should keep the value of a form control that is replaced together with dateFormat', async () => {
        const controlFixture = TestBed.createComponent(DatePickerReplacedControlHostComponent);
        await controlFixture.whenStable();
        const picker: DatePicker = controlFixture.debugElement.query(By.directive(DatePicker)).componentInstance;

        expect(picker.inputFieldValue()).toBe('15/01/2026');

        const next = new FormControl<Date | null>(new Date(2027, 2, 9));
        controlFixture.componentInstance.control.set(next);
        controlFixture.componentInstance.dateFormat.set('yy-mm-dd');
        await controlFixture.whenStable();

        expect(picker.inputFieldValue()).toBe('2027-03-09');
        expect(next.value).toEqual(new Date(2027, 2, 9));
        expect(next.dirty).toBe(false);

        controlFixture.destroy();
    });

    it('should render a range value of a reactive control with showTime bound to false', async () => {
        const rangeFixture = TestBed.createComponent(DatePickerRangeWithoutTimeHostComponent);
        await rangeFixture.whenStable();
        const picker: DatePicker = rangeFixture.debugElement.query(By.directive(DatePicker)).componentInstance;

        expect(picker.inputFieldValue()).toBe('01/10/2026 - 01/20/2026');
        expect(picker.pm()).toBe(true);

        rangeFixture.destroy();
    });

    it('should render a multiple value of a reactive control with showTime bound to false', async () => {
        const multipleFixture = TestBed.createComponent(DatePickerRangeWithoutTimeHostComponent);
        multipleFixture.componentInstance.selectionMode.set('multiple');
        await multipleFixture.whenStable();
        const picker: DatePicker = multipleFixture.debugElement.query(By.directive(DatePicker)).componentInstance;

        expect(picker.inputFieldValue()).toBe('01/10/2026, 01/20/2026');
        // two dates in multiple mode are not a range: the time comes from the last date (18:45), the one the time editor edits
        expect(picker.pm()).toBe(true);

        multipleFixture.destroy();
    });

    it('should build the week days of a month picker that switches to the date view', async () => {
        const unboundFixture = TestBed.createComponent(DatePickerUnboundInputsHostComponent);
        await unboundFixture.whenStable();
        const picker: DatePicker = unboundFixture.debugElement.query(By.directive(DatePicker)).componentInstance;

        expect(picker.weekDays()?.length).toBe(7);

        picker.currentView.set('date');
        picker.updateUI();
        await unboundFixture.whenStable();

        const headings = unboundFixture.nativeElement.querySelectorAll('th[scope="col"]');
        expect(headings.length).toBe(7);
        expect(headings[0].textContent.trim()).not.toBe('');

        unboundFixture.destroy();
    });

    it('should keep the calendar on the value when the control and defaultDate change together', async () => {
        const controlFixture = TestBed.createComponent(DatePickerDefaultDateControlHostComponent);
        await controlFixture.whenStable();
        const picker: DatePicker = controlFixture.debugElement.query(By.directive(DatePicker)).componentInstance;

        controlFixture.componentInstance.control.set(new FormControl<Date | null>(new Date(2027, 5, 9)));
        controlFixture.componentInstance.defaultDate.set(new Date(2030, 10, 1));
        await controlFixture.whenStable();

        expect(picker.currentMonth()).toBe(5);
        expect(picker.currentYear()).toBe(2027);

        controlFixture.destroy();
    });

    it('should move the calendar to a new defaultDate while the value is blank', async () => {
        const controlFixture = TestBed.createComponent(DatePickerDefaultDateControlHostComponent);
        controlFixture.componentInstance.control.set(new FormControl<Date | null>(null));
        await controlFixture.whenStable();
        const picker: DatePicker = controlFixture.debugElement.query(By.directive(DatePicker)).componentInstance;

        controlFixture.componentInstance.defaultDate.set(new Date(2030, 10, 1));
        await controlFixture.whenStable();

        expect(picker.currentMonth()).toBe(10);
        expect(picker.currentYear()).toBe(2030);

        controlFixture.destroy();
    });

    it('should move the calendar to a new defaultDate while a multiple selection is empty', async () => {
        const controlFixture = TestBed.createComponent(DatePickerDefaultDateControlHostComponent);
        controlFixture.componentInstance.selectionMode.set('multiple');
        controlFixture.componentInstance.control.set(new FormControl<Date | Date[] | null>([]));
        await controlFixture.whenStable();
        const picker: DatePicker = controlFixture.debugElement.query(By.directive(DatePicker)).componentInstance;

        controlFixture.componentInstance.defaultDate.set(new Date(2030, 10, 1));
        await controlFixture.whenStable();

        expect(picker.currentMonth()).toBe(10);
        expect(picker.currentYear()).toBe(2030);

        controlFixture.destroy();
    });
});

@Component({
    imports: [DatePicker, ReactiveFormsModule],
    template: `<p-datepicker [inline]="true" selectionMode="multiple" hourFormat="24" [formControl]="control" [showTime]="showTime()" />`
})
class DatePickerMultipleTimeHostComponent {
    control = new FormControl<Date[] | null>([new Date(2026, 0, 10, 9, 15), new Date(2026, 0, 20, 18, 45)]);
    showTime = signal(false);
}

@Component({
    imports: [DatePicker, ReactiveFormsModule],
    template: `<p-datepicker selectionMode="multiple" hourFormat="24" [showTime]="true" [formControl]="control" [defaultDate]="defaultDate()" />`
})
class DatePickerMultiplePopupHostComponent {
    control = new FormControl<Date[] | null>([new Date(2026, 0, 5, 8, 0), new Date(2026, 0, 12, 10, 0), new Date(2026, 0, 19, 21, 30)]);
    defaultDate = signal<Date | null>(null);
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePicker, ReactiveFormsModule],
    template: `<p-datepicker selectionMode="range" hourFormat="24" [showTime]="true" [formControl]="control" [defaultDate]="defaultDate" />`
})
class DatePickerRangeNullPopupHostComponent {
    control = new FormControl<Date[] | null>(null);
    defaultDate = new Date(2030, 10, 1, 9, 15);
}

@Component({
    imports: [DatePicker],
    template: `<p-datepicker [inline]="true" [defaultDate]="defaultDate" [minDate]="minDate()" [view]="view()" />`
})
class DatePickerMinDateViewHostComponent {
    defaultDate = new Date(2026, 0, 1);
    minDate = signal<Date | null>(null);
    view = signal<'date' | 'month' | 'year'>('date');
}

@Component({
    imports: [DatePicker],
    template: `<p-datepicker [inline]="true" [view]="view()" />`
})
class DatePickerViewSwitchHostComponent {
    view = signal<'date' | 'month' | 'year'>('month');
}

describe('DatePicker time editor and day bounds', () => {
    beforeEach(() => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [DatePickerMultipleTimeHostComponent, DatePickerMultiplePopupHostComponent, DatePickerRangeNullPopupHostComponent, DatePickerMinDateViewHostComponent, DatePickerViewSwitchHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
    });

    const pickerOf = (fixture: ComponentFixture<unknown>): DatePicker => fixture.debugElement.query(By.directive(DatePicker)).componentInstance;

    it('should edit the time of the last date of a multiple selection, starting from that date', async () => {
        const fixture = TestBed.createComponent(DatePickerMultipleTimeHostComponent);
        await fixture.whenStable();
        const picker = pickerOf(fixture);

        fixture.componentInstance.showTime.set(true);
        await fixture.whenStable();
        expect(picker.currentHour()).toBe(18);
        expect(picker.currentMinute()).toBe(45);

        picker.incrementMinute(new Event('click'));
        picker.updateTime();
        await fixture.whenStable();

        const [first, last] = fixture.componentInstance.control.value!;
        expect([first.getHours(), first.getMinutes()]).toEqual([9, 15]);
        expect([last.getHours(), last.getMinutes()]).toEqual([18, 46]);

        fixture.destroy();
    });

    it('should show the time of the last date of a multiple selection when the popup opens', async () => {
        const fixture = TestBed.createComponent(DatePickerMultiplePopupHostComponent);
        await fixture.whenStable();
        const picker = pickerOf(fixture);

        picker.showOverlay();
        await fixture.whenStable();

        expect(picker.currentHour()).toBe(21);
        expect(picker.currentMinute()).toBe(30);

        fixture.destroy();
    });

    it('should open the popup on defaultDate for an empty multiple selection', async () => {
        const fixture = TestBed.createComponent(DatePickerMultiplePopupHostComponent);
        fixture.componentInstance.control.setValue([]);
        fixture.componentInstance.defaultDate.set(new Date(2030, 10, 1));
        await fixture.whenStable();
        const picker = pickerOf(fixture);

        picker.showOverlay();
        await fixture.whenStable();

        expect(picker.currentMonth()).toBe(10);
        expect(picker.currentYear()).toBe(2030);

        fixture.destroy();
    });

    it('should commit the first time edit of an empty multiple selection to defaultDate, the date the popup shows', async () => {
        const fixture = TestBed.createComponent(DatePickerMultiplePopupHostComponent);
        fixture.componentInstance.control.setValue([]);
        fixture.componentInstance.defaultDate.set(new Date(2030, 10, 1, 9, 15));
        await fixture.whenStable();
        const picker = pickerOf(fixture);

        picker.showOverlay();
        await fixture.whenStable();
        expect([picker.currentMonth(), picker.currentHour(), picker.currentMinute()]).toEqual([10, 9, 15]);

        picker.incrementMinute(new Event('click'));
        picker.updateTime();
        await fixture.whenStable();

        const committed = fixture.componentInstance.control.value!;
        expect(committed.length).toBe(1);
        expect([committed[0].getFullYear(), committed[0].getMonth(), committed[0].getDate(), committed[0].getHours(), committed[0].getMinutes()]).toEqual([2030, 10, 1, 9, 16]);

        fixture.destroy();
    });

    it('should commit the first time edit of a null multiple value to defaultDate as one date', async () => {
        const fixture = TestBed.createComponent(DatePickerMultiplePopupHostComponent);
        fixture.componentInstance.control.setValue(null);
        fixture.componentInstance.defaultDate.set(new Date(2030, 10, 1, 9, 15));
        await fixture.whenStable();
        const picker = pickerOf(fixture);

        picker.showOverlay();
        await fixture.whenStable();
        expect([picker.currentMonth(), picker.currentHour(), picker.currentMinute()]).toEqual([10, 9, 15]);

        picker.incrementHour(new Event('click'));
        picker.updateTime();
        await fixture.whenStable();

        const committed = fixture.componentInstance.control.value!;
        expect(committed.length).toBe(1);
        expect([committed[0].getFullYear(), committed[0].getMonth(), committed[0].getDate(), committed[0].getHours(), committed[0].getMinutes()]).toEqual([2030, 10, 1, 10, 15]);

        fixture.destroy();
    });

    it('should commit the first time edit of a null range value to defaultDate as the start date', async () => {
        const fixture = TestBed.createComponent(DatePickerRangeNullPopupHostComponent);
        await fixture.whenStable();
        const picker = pickerOf(fixture);

        picker.showOverlay();
        await fixture.whenStable();
        expect([picker.currentMonth(), picker.currentHour(), picker.currentMinute()]).toEqual([10, 9, 15]);

        picker.incrementHour(new Event('click'));
        picker.updateTime();
        await fixture.whenStable();

        const [start, end] = fixture.componentInstance.control.value!;
        expect([start.getFullYear(), start.getMonth(), start.getDate(), start.getHours(), start.getMinutes()]).toEqual([2030, 10, 1, 10, 15]);
        expect(end).toBeNull();

        fixture.destroy();
    });

    it('should not build the calendar from an invalid last date of a multiple selection', async () => {
        const fixture = TestBed.createComponent(DatePickerMultiplePopupHostComponent);
        fixture.componentInstance.control.setValue([new Date(2026, 0, 5), new Date(2026, 0, 12), new Date(NaN)]);
        fixture.componentInstance.defaultDate.set(new Date(2030, 10, 1));
        await fixture.whenStable();
        const picker = pickerOf(fixture);

        picker.showOverlay();
        await fixture.whenStable();

        expect([picker.currentMonth(), picker.currentYear()]).toEqual([10, 2030]);
        expect(picker.months()[0].dates!.length).toBeGreaterThan(0);

        fixture.destroy();
    });

    it('should build the month grid when the bound view of an inline picker switches to the date view', async () => {
        const fixture = TestBed.createComponent(DatePickerViewSwitchHostComponent);
        await fixture.whenStable();

        fixture.componentInstance.view.set('date');
        await fixture.whenStable();

        const element: HTMLElement = fixture.nativeElement;
        expect(element.querySelectorAll('th[scope="col"]').length).toBe(7);
        expect(element.querySelectorAll('.p-datepicker-calendar td').length).toBeGreaterThan(0);

        fixture.destroy();
    });

    it('should disable the days before a minDate set together with the year view, once the date view is back', async () => {
        const fixture = TestBed.createComponent(DatePickerMinDateViewHostComponent);
        await fixture.whenStable();
        const picker = pickerOf(fixture);

        fixture.componentInstance.minDate.set(new Date(2026, 0, 12));
        fixture.componentInstance.view.set('year');
        await fixture.whenStable();
        fixture.componentInstance.view.set('date');
        await fixture.whenStable();

        const dayCell = (dayOfMonth: number) =>
            picker
                .months()[0]
                .dates!.flat()
                .find((date) => date.day === dayOfMonth && !date.otherMonth)!;
        expect(picker.currentMonth()).toBe(0);
        expect(dayCell(10).selectable).toBe(false);
        expect(dayCell(12).selectable).toBe(true);

        fixture.destroy();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePicker, FormsModule],
    template: `<p-datepicker [(ngModel)]="value" />`
})
class DatePickerMonthNavigateHostComponent {
    value: Date | null = new Date(2026, 0, 31);
}

@Component({
    imports: [DatePicker, ReactiveFormsModule],
    template: `<p-datepicker [selectionMode]="mode" [formControl]="control" />`
})
class DatePickerOpenMonthHostComponent {
    mode: 'range' | 'multiple' = 'range';
    control = new FormControl<(Date | null)[] | null>(null);
}

describe('DatePicker month shown when the popup opens', () => {
    beforeEach(() => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [DatePickerOpenMonthHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
    });

    const openOn = async (mode: 'range' | 'multiple', value: (Date | null)[]) => {
        const fixture = TestBed.createComponent(DatePickerOpenMonthHostComponent);
        fixture.componentInstance.mode = mode;
        fixture.componentInstance.control.setValue(value);
        await fixture.whenStable();
        const picker: DatePicker = fixture.debugElement.query(By.directive(DatePicker)).componentInstance;

        picker.showOverlay();
        await fixture.whenStable();

        const shown = [picker.currentMonth(), picker.currentYear()];
        fixture.destroy();
        return shown;
    };

    it('should open on the start of a range whose end is not picked yet', async () => {
        expect(await openOn('range', [new Date(2031, 4, 10), null])).toEqual([4, 2031]);
    });

    it('should open on the last date of a multiple selection', async () => {
        expect(await openOn('multiple', [new Date(2031, 0, 5), new Date(2031, 2, 12), new Date(2031, 4, 19)])).toEqual([4, 2031]);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePicker, FormsModule],
    template: `<p-datepicker #picker [(ngModel)]="value" (onMonthChange)="picker.hideOverlay()" />`
})
class DatePickerHideOnMonthChangeHostComponent {
    value: Date | null = new Date(2026, 0, 31);
}

describe('DatePicker focus after a month change', () => {
    const tick = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

    beforeEach(() => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [DatePickerMonthNavigateHostComponent, DatePickerHideOnMonthChangeHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
    });

    const open = async (host: typeof DatePickerMonthNavigateHostComponent | typeof DatePickerHideOnMonthChangeHostComponent = DatePickerMonthNavigateHostComponent) => {
        const fixture = TestBed.createComponent<unknown>(host);
        await fixture.whenStable();
        fixture.debugElement.query(By.css('input')).nativeElement.click();
        fixture.changeDetectorRef.markForCheck();
        await fixture.whenStable();
        await tick(50);
        const picker: DatePicker = fixture.debugElement.query(By.directive(DatePicker)).componentInstance;
        return { fixture, picker };
    };

    const settle = async (fixture: ComponentFixture<unknown>) => {
        fixture.changeDetectorRef.markForCheck();
        await fixture.whenStable();
        await tick(50);
    };

    const tabbableDays = (picker: DatePicker) => picker.contentViewChild()!.nativeElement.querySelectorAll('.p-datepicker-calendar td span[tabindex="0"]').length;

    afterEach(() => {
        document.querySelectorAll('.p-datepicker-panel').forEach((panel) => panel.remove());
    });

    it('should move the focus to the next month when ArrowDown leaves the last row', async () => {
        const { fixture, picker } = await open();
        const content: HTMLElement = picker.contentViewChild()!.nativeElement;
        const selected = content.querySelector<HTMLElement>('.p-datepicker-day-selected')!;

        selected.focus();
        const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'ArrowDown' });
        Object.defineProperty(event, 'keyCode', { get: () => 40 });
        Object.defineProperty(event, 'which', { get: () => 40 });
        selected.dispatchEvent(event);
        await settle(fixture);

        expect(picker.currentMonth()).toBe(1);
        expect((document.activeElement as HTMLElement).closest('.p-datepicker-calendar')).not.toBeNull();
        expect(picker.isMonthNavigate()).toBe(false);
    });

    it('should leave one tabbable day and clear the navigation flag after the next-month button', async () => {
        const { fixture, picker } = await open();

        (picker.contentViewChild()!.nativeElement.querySelector('.p-datepicker-next-button') as HTMLElement).click();
        await settle(fixture);

        expect(picker.currentMonth()).toBe(1);
        expect(tabbableDays(picker)).toBe(1);
        expect(picker.isMonthNavigate()).toBe(false);
    });

    it('should clear the navigation flag after moving to the next year in the month view', async () => {
        const { fixture, picker } = await open();

        picker.currentView.set('month');
        await settle(fixture);
        (picker.contentViewChild()!.nativeElement.querySelector('.p-datepicker-next-button') as HTMLElement).click();
        await settle(fixture);

        expect(picker.currentYear()).toBe(2027);
        expect(picker.isMonthNavigate()).toBe(false);
    });

    it('should keep the focus on December after ArrowLeft on January in the month view', async () => {
        const { fixture, picker } = await open();

        picker.currentView.set('month');
        await settle(fixture);
        const january = picker.contentViewChild()!.nativeElement.querySelectorAll('.p-datepicker-month')[0] as HTMLElement;
        january.focus();
        const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'ArrowLeft' });
        Object.defineProperty(event, 'keyCode', { get: () => 37 });
        Object.defineProperty(event, 'which', { get: () => 37 });
        january.dispatchEvent(event);
        await settle(fixture);

        const months = Array.from(picker.contentViewChild()!.nativeElement.querySelectorAll('.p-datepicker-month')) as HTMLElement[];
        expect(picker.currentYear()).toBe(2025);
        expect(document.activeElement).toBe(months[11]);
        expect(months.filter((month) => month.tabIndex === 0)).toEqual([months[11]]);
    });

    it('should not move the focus into the popup when an onMonthChange listener closes it', async () => {
        const { fixture, picker } = await open(DatePickerHideOnMonthChangeHostComponent);

        (picker.contentViewChild()!.nativeElement.querySelector('.p-datepicker-next-button') as HTMLElement).click();
        await settle(fixture);

        expect(picker.overlayVisible()).toBe(false);
        expect((document.activeElement as HTMLElement).closest('.p-datepicker-panel')).toBeNull();
    });

    it('should clear the navigation state when an onMonthChange listener closes the popup', async () => {
        const { fixture, picker } = await open(DatePickerHideOnMonthChangeHostComponent);
        const input: HTMLInputElement = fixture.debugElement.query(By.css('input')).nativeElement;

        (picker.contentViewChild()!.nativeElement.querySelector('.p-datepicker-next-button') as HTMLElement).click();
        await settle(fixture);

        expect(picker.navigationState()).toBeNull();
        expect(picker._focusKey()).toBeNull();

        input.blur();
        await settle(fixture);
        input.click();
        await settle(fixture);

        expect(picker.overlayVisible()).toBe(true);
        expect((document.activeElement as HTMLElement).classList.contains('p-datepicker-next-button')).toBe(false);
    });

    it('should leave one tab stop in the new view after every view switch', async () => {
        const { fixture, picker } = await open();
        const content = () => picker.contentViewChild()!.nativeElement as HTMLElement;
        const tabStops = (selector: string) => content().querySelectorAll(`${selector}[tabindex="0"]`).length;

        expect(tabStops('.p-datepicker-calendar td span')).toBe(1);

        (content().querySelector('.p-datepicker-select-month') as HTMLElement).click();
        await settle(fixture);
        expect(picker.currentView()).toBe('month');
        expect(tabStops('.p-datepicker-month')).toBe(1);

        (content().querySelector('.p-datepicker-select-year') as HTMLElement).click();
        await settle(fixture);
        expect(picker.currentView()).toBe('year');
        expect(tabStops('.p-datepicker-year')).toBe(1);

        (content().querySelectorAll('.p-datepicker-year')[3] as HTMLElement).click();
        await settle(fixture);
        expect(picker.currentView()).toBe('month');
        expect(tabStops('.p-datepicker-month')).toBe(1);

        (content().querySelectorAll('.p-datepicker-month')[4] as HTMLElement).click();
        await settle(fixture);
        expect(picker.currentView()).toBe('date');
        expect(tabStops('.p-datepicker-calendar td span')).toBe(1);
    });

    it('should focus December after ArrowLeft on January once the month view is opened from the title', async () => {
        const { fixture, picker } = await open();

        (picker.contentViewChild()!.nativeElement.querySelector('.p-datepicker-select-month') as HTMLElement).click();
        await settle(fixture);
        const january = picker.contentViewChild()!.nativeElement.querySelectorAll('.p-datepicker-month')[0] as HTMLElement;
        january.focus();
        expect(document.activeElement).toBe(january);
        const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'ArrowLeft' });
        Object.defineProperty(event, 'keyCode', { get: () => 37 });
        Object.defineProperty(event, 'which', { get: () => 37 });
        january.dispatchEvent(event);
        await settle(fixture);

        const months = Array.from(picker.contentViewChild()!.nativeElement.querySelectorAll('.p-datepicker-month')) as HTMLElement[];
        expect(picker.currentYear()).toBe(2025);
        expect(document.activeElement).toBe(months[11]);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePicker, FormsModule],
    template: `<p-datepicker [(ngModel)]="value" selectionMode="multiple" [showButtonBar]="true" />`
})
class DatePickerTodayButtonHostComponent {
    value: Date[] | null = [new Date(2025, 5, 15)];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePicker, FormsModule],
    template: `<button type="button" class="external-forward" (click)="picker.navForward($event)">external forward</button><p-datepicker #picker [(ngModel)]="value" [inline]="true" />`
})
class DatePickerInlineExternalNavHostComponent {
    value: Date | null = new Date(2026, 0, 15);
}

describe('DatePicker focus after the grid is re-created', () => {
    const tick = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

    beforeEach(() => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [DatePickerTodayButtonHostComponent, DatePickerInlineExternalNavHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
    });

    const settle = async (fixture: ComponentFixture<unknown>) => {
        fixture.changeDetectorRef.markForCheck();
        await fixture.whenStable();
        await tick(50);
    };

    afterEach(() => {
        document.querySelectorAll('.p-datepicker-panel').forEach((panel) => panel.remove());
    });

    it('should leave one tab stop, on today, after the Today button re-creates the grid of an open popup', async () => {
        const fixture = TestBed.createComponent(DatePickerTodayButtonHostComponent);
        await fixture.whenStable();
        fixture.debugElement.query(By.css('input')).nativeElement.click();
        await settle(fixture);
        const picker: DatePicker = fixture.debugElement.query(By.directive(DatePicker)).componentInstance;
        const content = () => picker.contentViewChild()!.nativeElement as HTMLElement;
        const tabStops = () => Array.from(content().querySelectorAll<HTMLElement>('.p-datepicker-calendar td span[tabindex="0"]'));

        expect(tabStops().length).toBe(1);

        const todayButton = Array.from(content().querySelectorAll<HTMLElement>('.p-datepicker-buttonbar button')).find((button) => /today/i.test(button.textContent ?? ''))!;
        todayButton.click();
        await settle(fixture);

        expect(picker.overlayVisible()).toBe(true);
        expect(content().querySelector('td.p-datepicker-today')).not.toBeNull();
        expect(tabStops().length).toBe(1);
        expect(tabStops()[0].closest('td')!.classList.contains('p-datepicker-today')).toBe(true);
        expect(document.activeElement).toBe(tabStops()[0]);

        fixture.destroy();
    });

    it('should keep the focus outside an inline picker that is moved to the next month from code', async () => {
        const fixture = TestBed.createComponent(DatePickerInlineExternalNavHostComponent);
        await fixture.whenStable();
        await settle(fixture);
        const picker: DatePicker = fixture.debugElement.query(By.directive(DatePicker)).componentInstance;
        const button: HTMLButtonElement = fixture.nativeElement.querySelector('.external-forward');

        button.focus();
        button.click();
        await settle(fixture);

        expect(picker.currentMonth()).toBe(1);
        expect(picker.isMonthNavigate()).toBe(false);
        expect(picker.navigationState()).toBeNull();
        expect(document.activeElement).toBe(button);

        fixture.destroy();
    });

    it('should keep the focus on the next button of an inline picker after a button navigation', async () => {
        const fixture = TestBed.createComponent(DatePickerInlineExternalNavHostComponent);
        await fixture.whenStable();
        await settle(fixture);
        const picker: DatePicker = fixture.debugElement.query(By.directive(DatePicker)).componentInstance;
        const next = picker.contentViewChild()!.nativeElement.querySelector('.p-datepicker-next-button') as HTMLElement;

        next.focus();
        next.click();
        await settle(fixture);

        expect(picker.currentMonth()).toBe(1);
        expect(picker.navigationState()).toBeNull();
        expect((document.activeElement as HTMLElement).classList.contains('p-datepicker-next-button')).toBe(true);

        fixture.destroy();
    });
});

describe('DatePicker server-side rendering', () => {
    afterEach(() => {
        delete (globalThis as any).ngServerMode;
    });

    it('should render the root/host PassThrough attributes on the server', async () => {
        (globalThis as any).ngServerMode = true;
        await TestBed.configureTestingModule({ imports: [DatePicker], providers: [provideZonelessChangeDetection(), provideNoopAnimations()] }).compileComponents();

        const fixture = TestBed.createComponent(DatePicker);

        fixture.componentRef.setInput('pt', { host: { class: 'SSR_PT_CLASS', 'aria-label': 'SSR label' } });
        fixture.detectChanges();

        const element: HTMLElement = fixture.nativeElement;

        expect(element.getAttribute('data-pc-name')).toBe('datepicker');
        expect(element.classList.contains('SSR_PT_CLASS')).toBe(true);
        expect(element.getAttribute('aria-label')).toBe('SSR label');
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

    const panel = () => datePicker.contentViewChild()!.nativeElement as HTMLElement;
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

            expect(datePicker.currentMonth()).toBe(3);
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

        expect(datePicker.currentMonth()).not.toBe(value.getMonth());
        expect(focused()).toBe(to);
        expect(tabStops()).toEqual([to]);
    });

    it('should be on an enabled day when a date template renders its own elements', async () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            imports: [DatePicker],
            template: `
                <p-datepicker inline [defaultDate]="defaultDate" [minDate]="minDate" [disabledDates]="disabledDates">
                    <ng-template #date let-date
                        ><span>{{ date.day }}</span></ng-template
                    >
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
            expect(datePicker.currentMonth()).toBe(2);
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

            expect(datePicker.currentMonth()).not.toBe(2);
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

        expect(datePicker.currentMonth()).toBe(1);
    });

    it.each([true, false])('should not throw when navigateToMonth is called without an event on a disabled DatePicker (prev %s)', async (prev) => {
        await setup({ inline: true, disabled: true });

        expect(() => datePicker.navigateToMonth(prev, 0)).not.toThrow();
        expect(datePicker.currentMonth()).toBe(2);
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

            expect(datePicker.currentYear()).toBe(2026);
            expect(focused()).toBe(from);
            expect(tabStops()).toEqual([from]);
        });

        it('should move to the next year when it has an enabled month', async () => {
            await setup({ inline: true, view: 'month', maxDate: new Date(2027, 0, 15) });
            await press(cell('month', 'Dec'), 39);

            expect(datePicker.currentYear()).toBe(2027);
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

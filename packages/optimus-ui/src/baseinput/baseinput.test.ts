import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField, max, maxDate, min, minDate, pattern } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { AutoComplete } from '@openng/optimus-ui/autocomplete';
import { DatePicker } from '@openng/optimus-ui/datepicker';
import { InputNumber } from '@openng/optimus-ui/inputnumber';

interface Booking {
    validFrom: Date | null;
    guests: number | null;
    country: string;
    city: string;
}

@Component({
    imports: [FormField, AutoComplete, DatePicker, InputNumber],
    template: `
        <p-datepicker [formField]="booking.validFrom" />
        <p-inputnumber [formField]="booking.guests" />
        <p-autocomplete class="country" [formField]="booking.country" />
        <p-autocomplete class="city" [formField]="booking.city" />
    `
})
class TestSignalFormBaseInputComponent {
    model = signal<Booking>({ validFrom: null, guests: null, country: '', city: '' });
    booking = form(this.model, (path) => {
        minDate(path.validFrom, new Date(2026, 0, 1));
        maxDate(path.validFrom, new Date(2026, 11, 31));
        min(path.guests, 1);
        max(path.guests, 9);
        pattern(path.country, /^[A-Z]{2}$/);
    });
}

@Component({
    imports: [AutoComplete, InputNumber],
    template: `
        <p-autocomplete pattern="[A-Z]{2}" />
        <p-inputnumber class="numeric-bounds" [min]="1" [max]="9" />
        <p-inputnumber class="string-bounds" min="1" max="9" />
    `
})
class TestPlainBaseInputComponent {}

describe('BaseInput', () => {
    describe('bound with Signal Forms', () => {
        let fixture: ComponentFixture<TestSignalFormBaseInputComponent>;

        beforeEach(async () => {
            await TestBed.configureTestingModule({
                imports: [TestSignalFormBaseInputComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            fixture = TestBed.createComponent(TestSignalFormBaseInputComponent);
            fixture.detectChanges();
            await fixture.whenStable();
        });

        it('should take numeric min and max bounds from the field', () => {
            const inputNumber = fixture.debugElement.query(By.directive(InputNumber)).componentInstance as InputNumber;

            expect(inputNumber.min()).toBe(1);
            expect(inputNumber.max()).toBe(9);
        });

        it('should ignore date bounds, which have no primitive form', () => {
            const datePicker = fixture.debugElement.query(By.directive(DatePicker)).componentInstance as DatePicker;

            expect(datePicker.min()).toBeUndefined();
            expect(datePicker.max()).toBeUndefined();
        });

        it('should not render the regular expressions of the field as a native pattern', () => {
            const countryInput = fixture.debugElement.query(By.css('.country input')).nativeElement as HTMLInputElement;

            expect(countryInput.hasAttribute('pattern')).toBe(false);
        });

        it('should not render an empty native pattern for a field without pattern', () => {
            const cityInput = fixture.debugElement.query(By.css('.city input')).nativeElement as HTMLInputElement;

            expect(cityInput.hasAttribute('pattern')).toBe(false);
        });
    });

    describe('bound without Signal Forms', () => {
        let fixture: ComponentFixture<TestPlainBaseInputComponent>;

        beforeEach(async () => {
            await TestBed.configureTestingModule({
                imports: [TestPlainBaseInputComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            fixture = TestBed.createComponent(TestPlainBaseInputComponent);
            fixture.detectChanges();
            await fixture.whenStable();
        });

        it('should keep a string pattern as native attribute', () => {
            const input = fixture.debugElement.query(By.css('p-autocomplete input')).nativeElement as HTMLInputElement;

            expect(input.getAttribute('pattern')).toBe('[A-Z]{2}');
        });

        it('should keep numeric min and max bounds', () => {
            const inputNumber = fixture.debugElement.query(By.css('.numeric-bounds')).componentInstance as InputNumber;

            expect(inputNumber.min()).toBe(1);
            expect(inputNumber.max()).toBe(9);
        });

        it('should convert numeric string bounds to numbers', () => {
            const inputNumber = fixture.debugElement.query(By.css('.string-bounds')).componentInstance as InputNumber;

            expect(inputNumber.min()).toBe(1);
            expect(inputNumber.max()).toBe(9);
        });
    });
});

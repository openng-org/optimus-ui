import { Component, signal } from '@angular/core';
import { form, FormField, max, maxDate, min, minDate, pattern } from '@angular/forms/signals';
import { AutoComplete } from '@openng/optimus-ui/autocomplete';
import { DatePicker } from '@openng/optimus-ui/datepicker';
import { InputMask } from '@openng/optimus-ui/inputmask';
import { InputNumber } from '@openng/optimus-ui/inputnumber';
import { Password } from '@openng/optimus-ui/password';
import { Select } from '@openng/optimus-ui/select';

interface City {
    name: string;
    code: string;
}

interface Booking {
    validFrom: Date | null;
    guests: number | null;
    city: City | null;
    country: string;
    password: string;
    phone: string;
}

@Component({
    imports: [FormField, AutoComplete, DatePicker, InputMask, InputNumber, Password, Select],
    template: `
        <p-datepicker [formField]="booking.validFrom" />
        <p-inputnumber [formField]="booking.guests" />
        <p-select [formField]="booking.city" [options]="cities" optionLabel="name" />
        <p-autocomplete [formField]="booking.country" />
        <p-password [formField]="booking.password" />
        <p-inputmask [formField]="booking.phone" mask="(999) 999-9999" />
    `
})
export class SignalFormsFieldFixture {
    readonly cities: City[] = [{ name: 'Rome', code: 'RM' }];
    readonly model = signal<Booking>({ validFrom: null, guests: null, city: null, country: '', password: '', phone: '' });
    readonly booking = form(this.model, (path) => {
        minDate(path.validFrom, new Date(2026, 0, 1));
        maxDate(path.validFrom, new Date(2026, 11, 31));
        min(path.guests, 1);
        max(path.guests, 9);
        pattern(path.country, /^[A-Z]{2}$/);
    });
}

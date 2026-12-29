import { TestBed } from '@angular/core/testing';
import { FilterService } from './filterservice';

describe('FilterService', () => {
    let service: FilterService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(FilterService);
    });

    describe('dateAfter', () => {
        const filter = new Date(2026, 0, 15);

        it('should match only dates on a later day', () => {
            expect(service.filters.dateAfter(new Date(2026, 0, 14, 18, 30), filter)).toBe(false);
            expect(service.filters.dateAfter(new Date(2026, 0, 15, 18, 30), filter)).toBe(false);
            expect(service.filters.dateAfter(new Date(2026, 0, 16, 18, 30), filter)).toBe(true);
        });

        it('should not change the time of the filtered rows', () => {
            const rows = [{ date: new Date(2026, 0, 14, 18, 30) }, { date: new Date(2026, 0, 16, 9, 45) }];

            expect(service.filter(rows, ['date'], filter, 'dateAfter')).toEqual([rows[1]]);
            expect(rows.map((row) => row.date)).toEqual([new Date(2026, 0, 14, 18, 30), new Date(2026, 0, 16, 9, 45)]);
        });
    });
});

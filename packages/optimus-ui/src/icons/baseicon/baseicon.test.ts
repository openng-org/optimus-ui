import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpinnerIcon } from '@openng/optimus-ui/icons/spinner';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [SpinnerIcon],
    template: `<svg data-p-icon="spinner" [spin]="spin()"></svg>`
})
class TestSpinIconComponent {
    spin = signal<unknown>(false);
}

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [SpinnerIcon],
    template: `<svg data-p-icon="spinner" spin></svg>`
})
class TestStaticSpinIconComponent {}

describe('BaseIcon', () => {
    let fixture: ComponentFixture<TestSpinIconComponent>;
    let iconElement: SVGElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestSpinIconComponent, TestStaticSpinIconComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestSpinIconComponent);
        fixture.detectChanges();
        iconElement = fixture.nativeElement.querySelector('svg[data-p-icon="spinner"]');
    });

    it('should render the p-icon class without p-icon-spin by default', () => {
        expect(iconElement.classList).toContain('p-icon');
        expect(iconElement.classList).not.toContain('p-icon-spin');
    });

    it('should toggle the p-icon-spin class when spin changes', () => {
        fixture.componentInstance.spin.set(true);
        fixture.detectChanges();
        expect(iconElement.classList).toContain('p-icon-spin');

        fixture.componentInstance.spin.set(false);
        fixture.detectChanges();
        expect(iconElement.classList).not.toContain('p-icon-spin');
    });

    it('should coerce a bound empty string to true', () => {
        fixture.componentInstance.spin.set('');
        fixture.detectChanges();
        expect(iconElement.classList).toContain('p-icon-spin');
    });

    it('should spin when the spin attribute is set without a value', () => {
        const staticFixture = TestBed.createComponent(TestStaticSpinIconComponent);
        staticFixture.detectChanges();
        expect(staticFixture.nativeElement.querySelector('svg[data-p-icon="spinner"]').classList).toContain('p-icon-spin');
    });
});

import { provideHttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileUpload } from '@openng/optimus-ui/fileupload';
import { BadgeModule } from './badge';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true,
    imports: [BadgeModule, FileUpload],
    template: '<p-fileupload pBadge value="4" severity="danger" badgeStyleClass="custom-upload-badge" [mode]="mode" [badgeDisabled]="disabled" />'
})
class TestFileUploadBadgeComponent {
    mode: 'advanced' | 'basic' = 'advanced';
    disabled = false;
}

describe('Badge Directive on FileUpload', () => {
    let fixture: ComponentFixture<TestFileUploadBadgeComponent>;

    const update = async (changes: Partial<TestFileUploadBadgeComponent>) => {
        Object.assign(fixture.componentInstance, changes);
        fixture.changeDetectorRef.markForCheck();
        await fixture.whenStable();
    };

    const host = () => fixture.nativeElement.querySelector('p-fileupload') as HTMLElement;

    const expectBadge = () => {
        const root = host().querySelector(':scope > [data-pc-section="root"]') as HTMLElement;
        const badges = host().querySelectorAll('.p-badge');

        expect(root).toBeTruthy();
        expect(badges.length).toBe(1);
        expect(badges[0].parentElement).toBe(root);
        expect(badges[0].textContent?.trim()).toBe('4');
        expect(badges[0].classList.contains('p-badge-danger')).toBe(true);
        expect(badges[0].classList.contains('custom-upload-badge')).toBe(true);
        expect(root.classList.contains('p-overlay-badge')).toBe(true);
    };

    beforeEach(async () => {
        TestBed.configureTestingModule({
            imports: [TestFileUploadBadgeComponent],
            providers: [provideHttpClient(), provideZonelessChangeDetection()]
        });
        fixture = TestBed.createComponent(TestFileUploadBadgeComponent);
        await fixture.whenStable();
        expectBadge();
    });

    it('should keep the badge when the mode changes', async () => {
        const firstRoot = host().firstElementChild;
        await update({ mode: 'basic' });
        expect(host().firstElementChild).not.toBe(firstRoot);
        expectBadge();

        await update({ mode: 'advanced' });
        expectBadge();

        await update({ disabled: true });
        expect(host().querySelectorAll('.p-badge').length).toBe(0);

        await update({ disabled: false });
        expectBadge();
    });

    it('should restore the badge when it was disabled during a mode change', async () => {
        await update({ disabled: true });
        expect(host().querySelectorAll('.p-badge').length).toBe(0);

        await update({ mode: 'basic' });
        expect(host().querySelectorAll('.p-badge').length).toBe(0);

        await update({ mode: 'advanced' });
        expect(host().querySelectorAll('.p-badge').length).toBe(0);

        await update({ mode: 'basic' });
        await update({ disabled: false });
        expectBadge();
    });
});

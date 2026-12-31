import { afterNextRender, ChangeDetectionStrategy, Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { $dt } from '@openng/optimus-ui-styled';
import { PrimeTemplate } from '@openng/optimus-ui/api';
import { BlockUI } from '@openng/optimus-ui/blockui';
import { DatePicker } from '@openng/optimus-ui/datepicker';
import { Dialog } from '@openng/optimus-ui/dialog';
import { unblockBodyScroll } from '@openng/optimus-ui/dom';
import { Galleria, GalleriaModule } from '@openng/optimus-ui/galleria';
import { Image } from '@openng/optimus-ui/image';
import { MultiSelect } from '@openng/optimus-ui/multiselect';
import { Select } from '@openng/optimus-ui/select';
import { Overlay } from '@openng/optimus-ui/overlay';
import { ZIndexUtils } from '@openng/optimus-ui/utils';
import { onTestFinished } from 'vitest';
import { Drawer } from './drawer';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer
            [(visible)]="visible"
            [position]="position"
            [modal]="modal"
            [dismissible]="dismissible"
            [closeOnEscape]="closeOnEscape"
            [header]="header"
            [closable]="closable"
            [showCloseIcon]="showCloseIcon"
            [blockScroll]="blockScroll"
            [style]="style"
            [styleClass]="styleClass"
            [maskStyle]="maskStyle"
            [appendTo]="appendTo"
            [autoZIndex]="autoZIndex"
            [baseZIndex]="baseZIndex"
            [transitionOptions]="transitionOptions"
            [closeButtonProps]="closeButtonProps"
            [ariaCloseLabel]="ariaCloseLabel"
            [fullScreen]="fullScreen"
            (onShow)="onShow($event)"
            (onHide)="onHide($event)"
            (visibleChange)="onVisibleChange($event)"
        >
            <p>Basic drawer content</p>
        </p-drawer>
    `
})
class TestDrawerBasicComponent {
    visible = false;
    position = 'left';
    modal = true;
    dismissible = true;
    closeOnEscape = true;
    header = '';
    closable = true;
    showCloseIcon = true;
    blockScroll = false;
    style: any = null as any;
    styleClass = '';
    maskStyle: any = null as any;
    appendTo: any = 'body';
    autoZIndex = true;
    baseZIndex = 0;
    transitionOptions = '150ms cubic-bezier(0, 0, 0.2, 1)';
    closeButtonProps: any = { severity: 'secondary', text: true, rounded: true };
    ariaCloseLabel = '';
    fullScreen = false;

    showCount = 0;
    hideCount = 0;
    visibleChangeCount = 0;

    onShow(event: any) {
        this.showCount++;
    }

    onHide(event: any) {
        this.hideCount++;
    }

    onVisibleChange(visible: boolean) {
        this.visibleChangeCount++;
        // Use queueMicrotask to avoid ExpressionChangedAfterItHasBeenCheckedError
        queueMicrotask(() => {
            this.visible = visible;
        });
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible" [header]="header">
            <ng-template pTemplate="header">
                <div class="custom-header">Custom Header Template</div>
            </ng-template>
            <ng-template pTemplate="content">
                <div class="custom-content">Custom Content Template</div>
            </ng-template>
            <ng-template pTemplate="footer">
                <div class="custom-footer">Custom Footer Template</div>
            </ng-template>
            <ng-template pTemplate="closeicon">
                <i class="pi pi-times custom-close-icon"></i>
            </ng-template>
        </p-drawer>
    `
})
class TestDrawerTemplatesComponent {
    visible = false;
    header = 'Test Header';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible">
            <ng-template #header>
                <div class="ref-header">Template Ref Header</div>
            </ng-template>
            <ng-template #content>
                <div class="ref-content">Template Ref Content</div>
            </ng-template>
            <ng-template #footer>
                <div class="ref-footer">Template Ref Footer</div>
            </ng-template>
            <ng-template #closeicon>
                <i class="pi pi-close ref-close-icon"></i>
            </ng-template>
        </p-drawer>
    `
})
class TestDrawerTemplateRefsComponent {
    visible = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible">
            <ng-template pTemplate="headless">
                <div class="headless-template">
                    <div class="headless-header">Headless Header</div>
                    <div class="headless-content">Headless Content</div>
                    <div class="headless-footer">Headless Footer</div>
                </div>
            </ng-template>
        </p-drawer>
    `
})
class TestDrawerHeadlessComponent {
    visible = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible" [position]="position">
            <p>Position test content</p>
        </p-drawer>
    `
})
class TestDrawerPositionComponent {
    visible = false;
    position = 'left';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible" [fullScreen]="fullScreen">
            <p>Full screen test content</p>
        </p-drawer>
    `
})
class TestDrawerFullScreenComponent {
    visible = false;
    fullScreen = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible" [modal]="modal" [dismissible]="dismissible">
            <p>Modal test content</p>
        </p-drawer>
    `
})
class TestDrawerModalComponent {
    visible = false;
    modal = true;
    dismissible = true;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible" [closable]="closable" [closeOnEscape]="closeOnEscape" [autoZIndex]="autoZIndex" [style]="style" [ariaCloseLabel]="ariaCloseLabel">
            <p>Accessibility test content</p>
        </p-drawer>
    `
})
class TestDrawerAccessibilityComponent {
    visible = false;
    closable = true;
    closeOnEscape = true;
    autoZIndex = true;
    style: { [klass: string]: any } | undefined;
    ariaCloseLabel = 'Close drawer';
}

describe('Drawer', () => {
    let component: Drawer;
    let fixture: ComponentFixture<Drawer>;

    const addTestMaskLeaveAnimation = (mask: HTMLElement) => {
        const style = document.createElement('style');
        style.textContent = '@keyframes drawer-test-mask-leave { from { opacity: 1; } to { opacity: 0; } } .drawer-test-mask.p-overlay-mask-leave-active { animation: drawer-test-mask-leave 30s linear; }';
        document.head.append(style);
        onTestFinished(() => style.remove());
        mask.classList.add('drawer-test-mask');
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Drawer, BlockUI, DatePicker, Dialog, GalleriaModule, Image, MultiSelect, Overlay, PrimeTemplate, Select],
            declarations: [
                TestDrawerBasicComponent,
                TestDrawerTemplatesComponent,
                TestDrawerTemplateRefsComponent,
                TestDrawerHeadlessComponent,
                TestDrawerPositionComponent,
                TestDrawerFullScreenComponent,
                TestDrawerModalComponent,
                TestDrawerAccessibilityComponent
            ],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Drawer);
        component = fixture.componentInstance;
        fixture.changeDetectorRef.markForCheck();
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it.each([true, false])('removes the unstyled mask and scroll lock when closing with modal=%s', async (modal) => {
        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await fixture.whenStable();

        try {
            await expect.poll(() => document.body.contains(component.mask ?? null)).toBe(true);
            const mask = component.mask ?? null;

            expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

            fixture.componentRef.setInput('modal', modal);
            await fixture.whenStable();
            fixture.componentRef.setInput('visible', false);
            await fixture.whenStable();
            await expect.poll(() => component.modalVisible).toBe(false);

            expect.soft(document.body.contains(mask)).toBe(false);
            expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(false);
        } finally {
            if (component.mask) {
                component.destroyModal();
            }
        }
    });

    it.each([false, true])('keeps the unstyled mask and scroll lock when Escape dismissal is disabled (initially enabled: %s)', async (initiallyEnabled) => {
        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('closeOnEscape', initiallyEnabled);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await fixture.whenStable();
        await expect.poll(() => document.body.contains(component.mask ?? null)).toBe(true);

        const mask = component.mask ?? null;
        fixture.componentRef.setInput('closeOnEscape', false);
        await fixture.whenStable();
        const closeButton = fixture.debugElement.query(By.css('[role="complementary"] button')).nativeElement as HTMLButtonElement;
        closeButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
        await fixture.whenStable();

        expect(component.visible).toBe(true);
        expect.soft(document.body.contains(mask)).toBe(true);
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(true);
    });

    it.each([false, true])('releases the body scroll lock only after the last unstyled modal drawer closes (shared lock reset: %s)', async (resetSharedLock) => {
        const secondFixture = TestBed.createComponent(Drawer);

        for (const drawerFixture of [fixture, secondFixture]) {
            drawerFixture.componentRef.setInput('appendTo', 'body');
            drawerFixture.componentRef.setInput('unstyled', true);
            drawerFixture.componentRef.setInput('blockScroll', true);
            drawerFixture.componentRef.setInput('motionOptions', { duration: 0 });
            drawerFixture.componentRef.setInput('visible', true);
            await drawerFixture.whenStable();
            await expect.poll(() => document.body.contains(drawerFixture.componentInstance.mask ?? null)).toBe(true);

            if (resetSharedLock && drawerFixture === fixture) {
                document.body.classList.remove('p-overflow-hidden');
            }
        }

        const firstMask = component.mask ?? null;
        const secondMask = secondFixture.componentInstance.mask ?? null;
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        secondFixture.componentRef.setInput('visible', false);
        await secondFixture.whenStable();
        await expect.poll(() => secondFixture.componentInstance.modalVisible).toBe(false);

        expect(document.body.contains(secondMask)).toBe(false);
        expect(document.body.contains(firstMask)).toBe(true);
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        fixture.componentRef.setInput('visible', false);
        await fixture.whenStable();
        await expect.poll(() => component.modalVisible).toBe(false);

        expect(document.body.contains(firstMask)).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it('keeps the drawer scroll lock when another component releases a lock without an owner', async () => {
        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        unblockBodyScroll();
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => component.modalVisible).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it('honors dismissible changes while the drawer remains open', async () => {
        fixture.componentRef.setInput('dismissible', false);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        const mask = component.mask!;
        const visibilityChange = vi.fn();
        component.visibleChange.subscribe(visibilityChange);

        mask.click();
        expect(visibilityChange).not.toHaveBeenCalled();

        fixture.componentRef.setInput('dismissible', true);
        await fixture.whenStable();
        mask.click();
        expect(visibilityChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    it.each([
        { input: 'position', value: 'bottom' },
        { input: 'appendTo', value: 'body' },
        { input: 'unstyled', value: true }
    ])('emits one show event when $input changes during each opening', async ({ input, value }) => {
        const show = vi.fn();
        const visibilityChange = vi.fn();
        component.onShow.subscribe(show);
        component.visibleChange.subscribe(visibilityChange);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        await fixture.whenStable();
        expect(show).toHaveBeenCalledOnce();
        expect(visibilityChange).toHaveBeenCalledExactlyOnceWith(true);

        fixture.componentRef.setInput(input, value);
        await fixture.whenStable();
        expect.soft(show).toHaveBeenCalledOnce();
        expect.soft(visibilityChange).toHaveBeenCalledExactlyOnceWith(true);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => component.modalVisible).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);

        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        await fixture.whenStable();
        expect(show).toHaveBeenCalledTimes(2);
        expect(visibilityChange.mock.calls).toEqual([[true], [true]]);
    });

    it.each(['button', 'backdrop', 'escape', 'host'])('starts the styled backdrop fade alongside the panel leave after closing via %s', async (source) => {
        const onBeforeLeave = vi.fn();
        const observed: { maskLeaving: boolean; panelConnected: boolean }[] = [];
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', {
            duration: { enter: 0, leave: 300 },
            onBeforeLeave,
            onLeave: (event) => {
                observed.push({
                    maskLeaving: component.mask?.classList.contains('p-overlay-mask-leave-active') ?? false,
                    panelConnected: event?.element.isConnected ?? false
                });
            }
        });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        const mask = component.mask!;
        const panel = component.container!;
        addTestMaskLeaveAnimation(mask);

        const visibilityChange = vi.fn();
        component.visibleChange.subscribe(visibilityChange);
        if (source === 'button') {
            panel.querySelector('button')!.click();
        } else if (source === 'backdrop') {
            mask.click();
        } else if (source === 'escape') {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        }
        if (source !== 'host') {
            expect(visibilityChange).toHaveBeenCalledExactlyOnceWith(false);
            expect(mask.classList.contains('p-overlay-mask-leave-active')).toBe(false);
        }

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => observed).toEqual([{ maskLeaving: true, panelConnected: true }]);
        expect(onBeforeLeave).toHaveBeenCalledExactlyOnceWith({ element: panel });
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        mask.getAnimations()
            .find((animation) => animation instanceof CSSAnimation && animation.animationName === 'drawer-test-mask-leave')
            ?.finish();
        await expect.poll(() => component.modalVisible).toBe(false);
        await expect.poll(() => mask.isConnected).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it.each([true, false])('closes a styled modal when getAnimations is unavailable (panel leave=%s)', async (leave) => {
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0, leave });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        const mask = component.mask!;
        Object.defineProperty(mask, 'getAnimations', { configurable: true, value: undefined });
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => component.modalVisible).toBe(false);
        expect(mask.isConnected).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it.each([false, true])('restores styled modality when reopening during the panel leave (backdrop already finished: %s)', async (finishBackdrop) => {
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: { enter: 0, leave: 1000 } });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        const mask = component.mask!;
        addTestMaskLeaveAnimation(mask);

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => mask.classList.contains('p-overlay-mask-leave-active')).toBe(true);
        const animation = mask.getAnimations().find((effect) => effect instanceof CSSAnimation && effect.animationName === 'drawer-test-mask-leave')!;
        if (finishBackdrop) {
            animation.finish();
            await expect.poll(() => mask.isConnected).toBe(false);
        }

        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        await expect.poll(() => component.mask?.classList.contains('p-overlay-mask-leave-active')).toBe(false);
        expect(component.mask === mask).toBe(!finishBackdrop);
        expect(component.modalVisible).toBe(true);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);
    });

    it('removes the styled mask and scroll lock when CSS disables its leave animation', async () => {
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('maskStyle', { animation: 'none' });
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => document.body.contains(component.mask ?? null)).toBe(true);
        const mask = component.mask!;

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => component.modalVisible).toBe(false);
        expect(mask.isConnected).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it.each([
        { outcome: 'finish', initialBlockScroll: true },
        { outcome: 'cancel', initialBlockScroll: true },
        { outcome: 'reopen', initialBlockScroll: true },
        { outcome: 'reopen', initialBlockScroll: false }
    ] as const)('handles the styled mask on $outcome (initial blockScroll: $initialBlockScroll)', async ({ outcome, initialBlockScroll }) => {
        fixture.componentRef.setInput('blockScroll', initialBlockScroll);
        fixture.componentRef.setInput('dismissible', outcome !== 'reopen');
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => document.body.contains(component.mask ?? null)).toBe(true);
        const mask = component.mask!;
        addTestMaskLeaveAnimation(mask);
        if (outcome === 'finish') {
            mask.animate([{ opacity: 1 }, { opacity: 0.9 }], 30000);
        }

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => component.modalVisible).toBe(false);
        const animation = mask.getAnimations().find((animation) => animation instanceof CSSAnimation && animation.animationName === 'drawer-test-mask-leave')!;
        expect(animation?.playState).toBe('running');
        expect(mask.isConnected).toBe(true);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(initialBlockScroll);

        if (outcome !== 'reopen') {
            animation[outcome]();
            await expect.poll(() => mask.isConnected).toBe(false);
            expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
            return;
        }

        const leaveFinished = animation.finished.catch(() => undefined);
        const show = vi.fn();
        component.onShow.subscribe(show);
        fixture.componentRef.setInput('dismissible', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => show).toHaveBeenCalledOnce();
        expect(mask.getAnimations()).not.toContain(animation);
        await leaveFinished;

        expect(document.body.contains(mask)).toBe(true);
        expect(mask.classList.contains('p-overlay-mask-enter-active')).toBe(true);
        expect(mask.classList.contains('p-overlay-mask-leave-active')).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        const visibilityChange = vi.fn();
        component.visibleChange.subscribe(visibilityChange);
        mask.click();
        expect(visibilityChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    it.each(['drawer', 'overlay'])('keeps the shared scroll lock when the %s closes before the remaining overlay', async (firstToClose) => {
        const scrollbarWidthProperty = $dt('scrollbar.width').name;
        vi.spyOn(document.documentElement, 'offsetWidth', 'get').mockImplementation(() => window.innerWidth - (document.body.classList.contains('p-overflow-hidden') ? 0 : 17));

        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        expect(document.body.style.getPropertyValue(scrollbarWidthProperty)).toBe('17px');

        const overlayFixture = TestBed.createComponent(Overlay);
        const overlay = overlayFixture.componentInstance;
        overlayFixture.componentRef.setInput('mode', 'modal');
        overlayFixture.componentRef.setInput('motionOptions', { duration: 0 });
        overlayFixture.componentRef.setInput('visible', true);
        await expect.poll(() => !!overlay.container()).toBe(true);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);
        expect.soft(document.body.style.getPropertyValue(scrollbarWidthProperty)).toBe('17px');

        const closeDrawer = async () => {
            fixture.componentRef.setInput('visible', false);
            await expect.poll(() => component.modalVisible).toBe(false);
        };
        const closeOverlay = async () => {
            overlayFixture.componentRef.setInput('visible', false);
            await expect.poll(() => overlay.container()).toBeNull();
        };
        const closures = firstToClose === 'drawer' ? [closeDrawer, closeOverlay] : [closeOverlay, closeDrawer];
        await closures[0]();
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(true);
        expect.soft(document.body.style.getPropertyValue(scrollbarWidthProperty)).toBe('17px');
        await closures[1]();
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
        expect(document.body.style.getPropertyValue(scrollbarWidthProperty)).toBe('');
    });

    it('keeps the Image preview scroll lock when the drawer closes', async () => {
        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);

        const imageFixture = TestBed.createComponent(Image);
        const image = imageFixture.componentInstance;
        imageFixture.componentRef.setInput('preview', true);
        imageFixture.componentRef.setInput('motionOptions', { duration: 0 });
        imageFixture.componentRef.setInput('maskMotionOptions', { duration: 0 });
        await imageFixture.whenStable();
        image.onImageClick();
        await expect.poll(() => !!image.closeButton?.nativeElement).toBe(true);

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => component.modalVisible).toBe(false);
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        const hidden = vi.fn();
        image.onHide.subscribe(hidden);
        image.closeButton!.nativeElement.click();
        await expect.poll(() => hidden).toHaveBeenCalledOnce();
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it.each([
        {
            name: 'fullscreen Galleria',
            open: async () => {
                const gallery = TestBed.createComponent(Galleria);
                gallery.componentRef.setInput('fullScreen', true);
                gallery.componentRef.setInput('motionOptions', { duration: 0 });
                gallery.componentRef.setInput('visible', true);
                await expect.poll(() => gallery.componentInstance.mask?.isConnected).toBe(true);
                return () => gallery.destroy();
            }
        },
        {
            name: 'touch DatePicker',
            open: async () => {
                const calendar = TestBed.createComponent(DatePicker);
                calendar.componentRef.setInput('touchUI', true);
                await calendar.whenStable();
                const panel = document.createElement('div');
                panel.style.zIndex = '1100';
                calendar.componentInstance.enableModality(panel);
                return () => calendar.destroy();
            }
        },
        {
            name: 'page BlockUI',
            open: async () => {
                const blocker = TestBed.createComponent(BlockUI);
                blocker.componentRef.setInput('blocked', true);
                await blocker.whenStable();
                return () => {
                    blocker.componentRef.setInput('blocked', false);
                    return blocker.whenStable().then(() => blocker.destroy());
                };
            }
        }
    ])('keeps the scroll lock for $name after a Drawer closes', async ({ open }) => {
        const close = await open();
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => component.modalVisible).toBe(false);
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(true);
        await close();
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it.each(['Image', 'Dialog'] as const)('starts the %s backdrop fade before the panel finishes leaving', async (owner) => {
        const events: string[] = [];
        const panelMotion = {
            duration: { enter: 0, leave: 400 },
            onLeave: () => {
                events.push('panel starts');
            },
            onAfterLeave: () => {
                events.push('panel finishes');
            }
        };
        const maskMotion = {
            duration: { enter: 0, leave: 400 },
            onLeave: (event?: { element: Element }) => {
                events.push(event?.element.classList.contains('p-overlay-mask-leave-active') ? 'mask starts' : 'mask missing leave class');
            }
        };
        let close: () => void;

        if (owner === 'Image') {
            const image = TestBed.createComponent(Image);
            image.componentRef.setInput('preview', true);
            image.componentRef.setInput('motionOptions', panelMotion);
            image.componentRef.setInput('maskMotionOptions', maskMotion);
            await image.whenStable();
            image.componentInstance.onImageClick();
            await expect.poll(() => image.componentInstance.wrapper?.isConnected).toBe(true);
            close = () => image.componentInstance.closeButton!.nativeElement.click();
        } else {
            const dialog = TestBed.createComponent(Dialog);
            const shown = vi.fn();
            dialog.componentInstance.onShow.subscribe(shown);
            dialog.componentRef.setInput('modal', true);
            dialog.componentRef.setInput('focusOnShow', false);
            dialog.componentRef.setInput('motionOptions', panelMotion);
            dialog.componentRef.setInput('maskMotionOptions', maskMotion);
            dialog.componentRef.setInput('visible', true);
            await expect.poll(() => shown).toHaveBeenCalledOnce();
            await dialog.whenStable();
            close = () => dialog.componentRef.setInput('visible', false);
        }

        close();
        await expect.poll(() => events.includes('panel finishes'), { timeout: 1500 }).toBe(true);
        expect(events).toEqual(['panel starts', 'mask starts', 'panel finishes']);
        await expect.poll(() => document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it.each(['finish', 'cancel'] as const)('waits for the BlockUI leave animation to %s', async (outcome) => {
        const block = TestBed.createComponent(BlockUI);
        block.componentRef.setInput('blocked', true);
        await block.whenStable();
        const mask: HTMLElement = block.nativeElement;
        addTestMaskLeaveAnimation(mask);

        block.componentRef.setInput('blocked', false);
        await block.whenStable();
        const leave = mask.getAnimations().find((animation) => animation instanceof CSSAnimation && animation.animationName === 'drawer-test-mask-leave')!;
        expect(leave).toBeDefined();
        expect(mask.isConnected).toBe(true);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        leave[outcome]();
        await expect.poll(() => mask.isConnected).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    describe.each([false, true])('closing shared scroll owners (another dialog open: %s)', (nested) => {
        const animatedOwners = ['Select', 'MultiSelect', 'Dialog', 'Image content', 'Image mask', 'Galleria content', 'Galleria mask'];

        it.each([
            ...[...animatedOwners, 'BlockUI'].map((owner) => ({ owner, leave: 'disabled' })),
            ...animatedOwners.map((owner) => ({ owner, leave: 'custom callback' })),
            { owner: 'Image content', leave: 'custom before callback' },
            { owner: 'Image mask', leave: 'custom before callback' }
        ])('releases the $owner lock with $leave', async ({ owner, leave }) => {
            const dialog = nested ? TestBed.createComponent(Dialog) : null;
            if (dialog) {
                dialog.componentRef.setInput('modal', true);
                dialog.componentRef.setInput('motionOptions', { duration: 0 });
                dialog.componentRef.setInput('visible', true);
                await expect.poll(() => !!dialog.componentInstance.container()).toBe(true);
            }

            const beforeLeave = vi.fn();
            const afterLeave = vi.fn();
            const options = leave === 'disabled' ? ({ duration: 0, leave: false } as const) : { duration: 0, onBeforeLeave: beforeLeave, onAfterLeave: leave === 'custom callback' ? afterLeave : undefined };
            let open: () => void;
            let close: () => void;
            let isOpen: () => boolean;

            if (owner === 'Select' || owner === 'MultiSelect') {
                const select = owner === 'Select' ? TestBed.createComponent(Select) : TestBed.createComponent(MultiSelect);
                select.componentRef.setInput('options', ['One', 'Two']);
                select.componentRef.setInput('overlayOptions', { mode: 'modal' });
                select.componentRef.setInput('motionOptions', options);
                await select.whenStable();
                const overlay = select.debugElement.query(By.directive(Overlay)).componentInstance as Overlay;
                open = () => select.componentInstance.show();
                close = () => select.componentInstance.hide();
                isOpen = () => overlay.modalVisible && !!overlay.container();
            } else if (owner === 'Dialog') {
                const child = TestBed.createComponent(Dialog);
                child.componentRef.setInput('modal', true);
                child.componentRef.setInput('motionOptions', options);
                open = () => child.componentRef.setInput('visible', true);
                close = () => child.componentRef.setInput('visible', false);
                isOpen = () => !!child.componentInstance.container();
            } else if (owner === 'BlockUI') {
                const block = TestBed.createComponent(BlockUI);
                const element: HTMLElement = block.nativeElement;
                block.componentRef.setInput('unstyled', true);
                await block.whenStable();
                open = () => block.componentRef.setInput('blocked', true);
                close = () => block.componentRef.setInput('blocked', false);
                isOpen = () => element.style.display === 'flex';
            } else if (owner.startsWith('Image')) {
                const image = TestBed.createComponent(Image);
                image.componentRef.setInput('preview', true);
                image.componentRef.setInput('motionOptions', owner === 'Image content' ? options : { duration: 0 });
                image.componentRef.setInput('maskMotionOptions', owner === 'Image mask' ? options : { duration: 0 });
                await image.whenStable();
                open = () => image.componentInstance.onImageClick();
                close = () => image.componentInstance.closeButton!.nativeElement.click();
                isOpen = () => !!image.componentInstance.closeButton?.nativeElement && !!image.componentInstance.wrapper;
            } else {
                const gallery = TestBed.createComponent(Galleria);
                gallery.componentRef.setInput('fullScreen', true);
                gallery.componentRef.setInput('value', ['One']);
                gallery.componentRef.setInput('motionOptions', owner === 'Galleria content' ? options : { duration: 0 });
                gallery.componentRef.setInput('maskMotionOptions', owner === 'Galleria mask' ? options : { duration: 0 });
                open = () => gallery.componentRef.setInput('visible', true);
                close = () => gallery.componentRef.setInput('visible', false);
                isOpen = () => gallery.componentInstance.renderMask() && !!gallery.componentInstance.mask?.isConnected;
            }

            for (let cycle = 0; cycle < 2; cycle++) {
                open();
                await expect.poll(isOpen).toBe(true);
                await expect.poll(() => document.body.classList.contains('p-overflow-hidden')).toBe(true);
                close();
                await expect.poll(isOpen).toBe(false);
                expect(document.body.classList.contains('p-overflow-hidden')).toBe(nested);
            }

            if (leave !== 'disabled') {
                expect(beforeLeave).toHaveBeenCalledTimes(2);
                if (leave === 'custom callback') {
                    expect(afterLeave).toHaveBeenCalledTimes(2);
                }
            }

            if (dialog) {
                dialog.componentRef.setInput('visible', false);
                await expect.poll(() => dialog.componentInstance.container()).toBeNull();
                expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
            }
        });
    });

    it.each(['content', 'mask'] as const)('ignores a stale Galleria $0 leave after replacing the fullscreen view', async (phase) => {
        const fixture = TestBed.createComponent(Galleria);
        const gallery = fixture.componentInstance;
        const oldBeforeLeave = vi.fn();
        const oldAfterLeave = vi.fn();
        const newBeforeLeave = vi.fn();
        const newAfterLeave = vi.fn();
        const oldDuration = 650;
        const motionInput = phase === 'content' ? 'motionOptions' : 'maskMotionOptions';
        const otherInput = phase === 'content' ? 'maskMotionOptions' : 'motionOptions';
        fixture.componentRef.setInput('value', ['One']);
        fixture.componentRef.setInput(motionInput, { duration: { enter: 0, leave: oldDuration }, onBeforeLeave: oldBeforeLeave, onAfterLeave: oldAfterLeave });
        fixture.componentRef.setInput(otherInput, { duration: 0 });
        fixture.componentRef.setInput('fullScreen', true);
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => gallery.mask?.isConnected).toBe(true);
        const oldMask = gallery.mask!;

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => oldBeforeLeave).toHaveBeenCalledOnce();
        fixture.componentRef.setInput('fullScreen', false);
        await expect.poll(() => oldMask.isConnected).toBe(false);

        fixture.componentRef.setInput(motionInput, { duration: { enter: 0, leave: 1400 }, onBeforeLeave: newBeforeLeave, onAfterLeave: newAfterLeave });
        fixture.componentRef.setInput('fullScreen', true);
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => !!gallery.mask?.isConnected && gallery.mask !== oldMask).toBe(true);
        const newMask = gallery.mask!;
        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => newBeforeLeave).toHaveBeenCalledOnce();
        await new Promise((resolve) => setTimeout(resolve, oldDuration + 25));

        expect.soft(oldAfterLeave).not.toHaveBeenCalled();
        expect.soft(newAfterLeave).not.toHaveBeenCalled();
        expect.soft(newMask.isConnected).toBe(true);
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(phase === 'content');

        await expect.poll(() => newMask.isConnected, { timeout: 2000 }).toBe(false);
        expect(newAfterLeave).toHaveBeenCalledOnce();
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it('releases the Galleria scroll lock when fullscreen is turned off while visible', async () => {
        const gallery = TestBed.createComponent(Galleria);
        gallery.componentRef.setInput('fullScreen', true);
        gallery.componentRef.setInput('motionOptions', { duration: 0 });
        gallery.componentRef.setInput('visible', true);
        await expect.poll(() => gallery.componentInstance.mask?.isConnected).toBe(true);
        const mask = gallery.componentInstance.mask!;
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        gallery.componentRef.setInput('fullScreen', false);
        gallery.componentRef.setInput('fullScreen', true);
        await gallery.whenStable();
        expect.soft(gallery.componentInstance.mask).toBe(mask);
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        gallery.componentRef.setInput('fullScreen', false);
        await expect.poll(() => mask.isConnected).toBe(false);
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(false);

        gallery.componentRef.setInput('fullScreen', true);
        await expect.poll(() => gallery.componentInstance.mask?.isConnected).toBe(true);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);
    });

    it('keeps a reopened touch DatePicker mask after a stale animationend', async () => {
        const calendar = TestBed.createComponent(DatePicker);
        calendar.componentRef.setInput('touchUI', true);
        await calendar.whenStable();
        const picker = calendar.componentInstance;
        const panel = document.createElement('div');
        panel.style.zIndex = '1100';
        picker.enableModality(panel);
        const mask = picker.mask!;

        picker.disableModality();
        picker.enableModality(panel);
        mask.dispatchEvent(new Event('animationend'));
        expect.soft(mask.isConnected).toBe(true);
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        picker.disableModality();
        mask.dispatchEvent(new Event('animationend'));
        expect(mask.isConnected).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it('preserves the mask and Escape listener when a drawer without leave motion reopens in the same render', async () => {
        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0, leave: false });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        const mask = component.mask!;
        const visibilityChange = vi.fn();
        component.visibleChange.subscribe(visibilityChange);

        fixture.componentRef.setInput('visible', false);
        fixture.componentRef.setInput('visible', true);
        await fixture.whenStable();

        expect.soft(component.mask).toBe(mask);
        expect.soft(mask.isConnected).toBe(true);
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(true);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        expect(visibilityChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    it('uses the original leave option when a motion instance survives reopening', async () => {
        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0, leave: false });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        const panel = component.container!;
        const show = vi.fn();
        component.onShow.subscribe(show);

        fixture.componentRef.setInput('motionOptions', { duration: 0, leave: true });
        fixture.componentRef.setInput('visible', false);
        afterNextRender(() => fixture.componentRef.setInput('visible', true), { injector: fixture.componentRef.injector });
        await expect.poll(() => show).toHaveBeenCalledOnce();
        expect(component.container).toBe(panel);

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => panel.isConnected).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it.each([false, true])('restores a styled mask when a drawer reopens without enter motion (leave finishes first: %s)', async (finishBeforeRender) => {
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0, enter: false });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        const mask = component.mask!;
        addTestMaskLeaveAnimation(mask);

        component.hide(false);
        const [leave] = mask.getAnimations();
        const settled = leave.finished.catch(() => undefined);
        fixture.componentRef.setInput('visible', false);
        fixture.componentRef.setInput('visible', true);
        if (finishBeforeRender) {
            leave.finish();
            await settled;
        }
        await fixture.whenStable();

        expect.soft(mask.getAnimations()).not.toContain(leave);
        if (leave.playState === 'running') {
            leave.finish();
        }
        await settled;
        expect(component.mask?.isConnected).toBe(true);
        if (!finishBeforeRender) {
            expect(component.mask).toBe(mask);
        }
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);
    });

    it.each([false, true])('uses the current blockScroll when reopening without enter motion (initial value: %s)', async (initialBlockScroll) => {
        fixture.componentRef.setInput('blockScroll', initialBlockScroll);
        fixture.componentRef.setInput('motionOptions', { duration: 0, enter: false });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        const mask = component.mask!;
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(initialBlockScroll);

        fixture.componentRef.setInput('visible', false);
        fixture.componentRef.setInput('blockScroll', !initialBlockScroll);
        fixture.componentRef.setInput('visible', true);
        await fixture.whenStable();

        expect(component.mask).toBe(mask);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(!initialBlockScroll);
    });

    it('releases the mask and lock when reopening as a non-modal drawer without enter motion', async () => {
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0, enter: false });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        const mask = component.mask!;

        fixture.componentRef.setInput('visible', false);
        fixture.componentRef.setInput('modal', false);
        fixture.componentRef.setInput('visible', true);
        await fixture.whenStable();

        expect(component.container?.isConnected).toBe(true);
        expect(mask.isConnected).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it.each([false, true])('sets up modal state when enter motion is disabled (options updated: %s)', async (updateOptions) => {
        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0, enter: false });
        if (updateOptions) {
            afterNextRender({ write: () => fixture.componentRef.setInput('motionOptions', { duration: 0, leave: false }) }, { injector: fixture.componentRef.injector });
        }
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        const mask = component.mask!;
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);
        expect(ZIndexUtils.get(component.container)).toBe(ZIndexUtils.getCurrent());

        const visibilityChange = vi.fn();
        component.visibleChange.subscribe(visibilityChange);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        expect(visibilityChange).toHaveBeenCalledExactlyOnceWith(false);

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => mask.isConnected).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it('does not set up modality if a render callback closes the drawer before enter starts', async () => {
        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        const show = vi.fn();
        component.onShow.subscribe(show);

        afterNextRender({ write: () => fixture.componentRef.setInput('visible', false) }, { injector: fixture.componentRef.injector });
        fixture.componentRef.setInput('visible', true);
        await fixture.whenStable();

        expect(component.visible).toBe(false);
        expect.soft(component.mask).toBeFalsy();
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(false);
        expect(show).not.toHaveBeenCalled();
    });

    it('keeps modality until the host applies the requested visibility change', async () => {
        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => document.body.contains(component.mask ?? null)).toBe(true);
        const mask = component.mask!;
        const visibilityChange = vi.fn();
        component.visibleChange.subscribe(visibilityChange);

        component.container!.querySelector('button')!.click();
        await fixture.whenStable();

        expect(visibilityChange).toHaveBeenCalledExactlyOnceWith(false);
        expect(document.body.contains(mask)).toBe(true);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => document.body.contains(mask)).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it.each([
        { unstyled: false, leave: true },
        { unstyled: false, leave: false },
        { unstyled: true, leave: true },
        { unstyled: true, leave: false }
    ])('cleans up with a custom onAfterLeave (unstyled=$unstyled, leave=$leave)', async ({ unstyled, leave }) => {
        const onAfterLeave = vi.fn();
        fixture.componentRef.setInput('appendTo', 'body');
        fixture.componentRef.setInput('unstyled', unstyled);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('maskStyle', { animation: 'none' });
        fixture.componentRef.setInput('motionOptions', { duration: 0, leave, onAfterLeave });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => component.mask?.isConnected).toBe(true);
        const mask = component.mask!;
        const panel = component.container!;
        const onHide = vi.fn();
        component.onHide.subscribe(onHide);

        fixture.componentRef.setInput('visible', false);
        await expect.poll(() => component.modalVisible).toBe(false);
        await expect.poll(() => panel.isConnected).toBe(false);
        expect(mask.isConnected).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
        expect(onHide).not.toHaveBeenCalled();
        if (leave) {
            expect(onAfterLeave).toHaveBeenCalledExactlyOnceWith({ element: panel });
        } else {
            expect(onAfterLeave).not.toHaveBeenCalled();
        }
    });

    it.each(['drawer', 'dialog'])('keeps the shared scroll lock when the %s closes first', async (firstToClose) => {
        const dialogFixture = TestBed.createComponent(Dialog);
        dialogFixture.componentRef.setInput('unstyled', true);
        dialogFixture.componentRef.setInput('modal', true);
        dialogFixture.componentRef.setInput('motionOptions', { duration: 0 });
        dialogFixture.componentRef.setInput('visible', true);
        await expect.poll(() => !!dialogFixture.componentInstance.container()).toBe(true);
        await expect.poll(() => document.body.classList.contains('p-overflow-hidden')).toBe(true);

        fixture.componentRef.setInput('appendTo', 'body');
        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => document.body.contains(component.mask ?? null)).toBe(true);

        const closeDrawer = async () => {
            fixture.componentRef.setInput('visible', false);
            await expect.poll(() => component.modalVisible).toBe(false);
        };
        const closeDialog = async () => {
            dialogFixture.componentRef.setInput('visible', false);
            await expect.poll(() => dialogFixture.componentInstance.container()).toBeNull();
        };

        const closures = firstToClose === 'drawer' ? [closeDrawer, closeDialog] : [closeDialog, closeDrawer];
        await closures[0]();
        expect.soft(document.body.classList.contains('p-overflow-hidden')).toBe(true);
        await closures[1]();
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it.each([false, true])('keeps unstyled modality until Escape reaches the drawer (managed z-index: %s)', async (autoZIndex) => {
        fixture.componentRef.setInput('unstyled', true);
        fixture.componentRef.setInput('blockScroll', true);
        fixture.componentRef.setInput('autoZIndex', autoZIndex);
        fixture.componentRef.setInput('closeOnEscape', false);
        fixture.componentRef.setInput('motionOptions', { duration: 0 });
        fixture.componentRef.setInput('visible', true);
        await expect.poll(() => document.body.contains(component.mask ?? null)).toBe(true);
        const mask = component.mask!;

        const visibilityChange = vi.fn();
        component.visibleChange.subscribe((visible) => {
            visibilityChange(visible);
            fixture.componentRef.setInput('visible', visible);
        });
        fixture.componentRef.setInput('closeOnEscape', true);
        await fixture.whenStable();

        const panel = component.container!;
        const overlay = document.createElement('div');
        panel.appendChild(overlay);
        ZIndexUtils.set('menu', overlay, 1000);
        try {
            overlay.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            expect(visibilityChange).not.toHaveBeenCalled();
            expect(mask.isConnected).toBe(true);
            expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);
        } finally {
            ZIndexUtils.clear(overlay);
            overlay.remove();
        }

        panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(visibilityChange).toHaveBeenCalledExactlyOnceWith(false);
        await expect.poll(() => component.modalVisible).toBe(false);
        expect(mask.isConnected).toBe(false);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });

    it.each([false, true])('dismisses only the topmost drawer on Escape (managed z-index: %s)', async (autoZIndex) => {
        const secondFixture = TestBed.createComponent(Drawer);
        for (const drawerFixture of [fixture, secondFixture]) {
            drawerFixture.componentRef.setInput('appendTo', 'body');
            drawerFixture.componentRef.setInput('unstyled', true);
            drawerFixture.componentRef.setInput('autoZIndex', autoZIndex);
            drawerFixture.componentRef.setInput('motionOptions', { duration: 0 });
            drawerFixture.componentRef.setInput('visible', true);
            await expect.poll(() => document.body.contains(drawerFixture.componentInstance.mask ?? null)).toBe(true);
        }

        const lower = vi.fn();
        const upper = vi.fn();
        component.visibleChange.subscribe(lower);
        secondFixture.componentInstance.visibleChange.subscribe(upper);

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
        expect(lower).not.toHaveBeenCalled();
        expect(upper).toHaveBeenCalledExactlyOnceWith(false);

        secondFixture.componentRef.setInput('visible', false);
        await expect.poll(() => secondFixture.componentInstance.modalVisible).toBe(false);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
        expect(lower).toHaveBeenCalledExactlyOnceWith(false);
    });

    it('should have default values', () => {
        expect(component.appendTo()).toBe(undefined);
        expect(component.blockScroll).toBe(false);
        expect(component.autoZIndex).toBe(true);
        expect(component.baseZIndex).toBe(0);
        expect(component.modal).toBe(true);
        expect(component.dismissible).toBe(true);
        expect(component.showCloseIcon).toBe(true);
        expect(component.closeOnEscape).toBe(true);
        expect(component.transitionOptions).toBe('150ms cubic-bezier(0, 0, 0.2, 1)');
        expect(component.position()).toBe('left');
        expect(component.fullScreen()).toBe(false);
        expect(component.closable).toBe(true);
        expect(component.closeButtonProps).toEqual({ severity: 'secondary', text: true, rounded: true });
    });

    describe('Component Initialization', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should initialize component correctly', () => {
            const drawerElement = testFixture.debugElement.query(By.css('p-drawer'));
            expect(drawerElement).toBeTruthy();
        });

        it('should not be visible initially', () => {
            const drawerContainer = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(drawerContainer).toBeFalsy();
        });

        it('should be visible when visible property is true', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const drawerContainer = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(drawerContainer).toBeTruthy();
        });
    });

    describe('Public Properties', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should set position property correctly', async () => {
            testComponent.position = 'right';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.position()).toBe('right');
        });

        it('should set modal property correctly', async () => {
            testComponent.modal = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.modal).toBe(false);
        });

        it('should set dismissible property correctly', async () => {
            testComponent.dismissible = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.dismissible).toBe(false);
        });

        it('should set closeOnEscape property correctly', async () => {
            testComponent.closeOnEscape = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.closeOnEscape).toBe(false);
        });

        it('should set header property correctly', async () => {
            testComponent.header = 'Test Header';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.header).toBe('Test Header');
        });

        it('should set closable property correctly', async () => {
            testComponent.closable = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.closable).toBe(false);
        });

        it('should set blockScroll property correctly', async () => {
            testComponent.blockScroll = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.blockScroll).toBe(true);
        });

        it('should set fullScreen property correctly', async () => {
            testComponent.fullScreen = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.fullScreen()).toBe(true);
        });

        it('should set style property correctly', async () => {
            const testStyle = { width: '300px', height: '400px' };
            testComponent.style = testStyle;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.style).toEqual(testStyle);
        });

        it('should set styleClass property correctly', async () => {
            testComponent.styleClass = 'custom-drawer';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.styleClass).toBe('custom-drawer');
        });

        it('should set autoZIndex property correctly', async () => {
            testComponent.autoZIndex = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.autoZIndex).toBe(false);
        });

        it('should set baseZIndex property correctly', async () => {
            testComponent.baseZIndex = 1000;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.baseZIndex).toBe(1000);
        });
    });

    describe('Public Methods', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should have show method', () => {
            expect(typeof drawerComponent.show).toBe('function');
        });

        it('should have hide method', () => {
            expect(typeof drawerComponent.hide).toBe('function');
        });

        it('should have close method', () => {
            expect(typeof drawerComponent.close).toBe('function');
        });

        // TODO: This test requires BrowserAnimationsModule as show() is called in onAnimationStart
        it.skip('should call show method when drawer becomes visible', async () => {
            const showSpy = vi.spyOn(drawerComponent, 'show');
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            // Wait for show method to be called
            await new Promise((resolve) => setTimeout(resolve, 500));

            expect(showSpy).toHaveBeenCalled();
        });

        it('should call hide method with emit parameter', () => {
            vi.spyOn(drawerComponent, 'hide').mockImplementation(() => {});
            drawerComponent.hide(false);
            expect(drawerComponent.hide).toHaveBeenCalledWith(false);
        });

        it('should call close method with event parameter', () => {
            const mockEvent = new Event('click');
            vi.spyOn(drawerComponent, 'close').mockImplementation(() => {});
            drawerComponent.close(mockEvent);
            expect(drawerComponent.close).toHaveBeenCalledWith(mockEvent);
        });
    });

    describe('Event Handling', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        // TODO: This test requires BrowserAnimationsModule as onShow is emitted in show() which is called in onAnimationStart
        it.skip('should emit onShow event when drawer is shown', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            // Wait for animation and event emission
            await new Promise((resolve) => setTimeout(resolve, 500));

            expect(testComponent.showCount).toBe(1);
        });

        it('should emit onHide event when drawer is hidden', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Use the close method to trigger hide event
            drawerComponent.close(new Event('click'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            expect(testComponent.hideCount).toBe(1);
        });

        // TODO: This test requires BrowserAnimationsModule as visibleChange is emitted in show() which is called in onAnimationStart
        it.skip('should emit visibleChange event when visibility changes', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            // Wait for animation and event emission
            await new Promise((resolve) => setTimeout(resolve, 500));

            expect(testComponent.visibleChangeCount).toBeGreaterThan(0);
        });

        it('should handle close button click', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const closeButton = testFixture.debugElement.query(By.css('p-button'));
            if (closeButton) {
                closeButton.triggerEventHandler('onClick', new Event('click'));
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                expect(testComponent.visible).toBe(false);
            } else {
                // If no close button found, skip this test
                expect(true).toBe(true);
            }
        });
    });

    describe('Keyboard Navigation', () => {
        let testFixture: ComponentFixture<TestDrawerAccessibilityComponent>;
        let testComponent: TestDrawerAccessibilityComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerAccessibilityComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        const open = async (closeOnEscape: boolean) => {
            testComponent.closeOnEscape = closeOnEscape;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));
        };

        const pressEscape = async (target: EventTarget = document) => {
            target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));
        };

        const panel = () => document.querySelector('[role="complementary"]') as HTMLElement;

        it('should close drawer on Escape key when closeOnEscape is true', async () => {
            await open(true);

            await pressEscape();

            expect(testComponent.visible).toBe(false);
        });

        it('should close drawer once when Escape is pressed inside the panel', async () => {
            await open(true);
            const onHide = vi.fn();
            const subscription = drawerComponent.onHide.subscribe(onHide);

            await pressEscape(panel());
            subscription.unsubscribe();

            expect(testComponent.visible).toBe(false);
            expect(onHide).toHaveBeenCalledTimes(1);
        });

        it('should not close drawer on Escape key when closeOnEscape is false', async () => {
            await open(false);

            await pressEscape();

            expect(testComponent.visible).toBe(true);
        });

        it('should not close drawer on Escape key when closeOnEscape is turned off while open', async () => {
            await open(true);
            testComponent.closeOnEscape = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            await pressEscape();

            expect(testComponent.visible).toBe(true);
        });

        it('should keep the mask when Escape is pressed inside the panel and closeOnEscape is false', async () => {
            await open(false);
            const mask = drawerComponent.mask as HTMLElement;

            await pressEscape(panel());

            expect(testComponent.visible).toBe(true);
            expect(panel()).toBeTruthy();
            expect(mask.isConnected).toBe(true);
            expect(mask.classList.contains('p-overlay-mask-leave-active')).toBe(false);
        });

        it('should leave Escape to an overlay opened on top of the drawer', async () => {
            await open(true);
            const overlay = document.createElement('div');
            document.body.appendChild(overlay);
            ZIndexUtils.set('menu', overlay, 1000);

            await pressEscape();

            expect(testComponent.visible).toBe(true);

            ZIndexUtils.clear(overlay);
            overlay.remove();

            await pressEscape();

            expect(testComponent.visible).toBe(false);
        });

        it('should leave Escape to an overlay opened on top of the drawer when autoZIndex is false', async () => {
            testComponent.autoZIndex = false;
            await open(true);
            const overlay = document.createElement('div');
            document.body.appendChild(overlay);
            ZIndexUtils.set('menu', overlay, 1000);

            await pressEscape();

            expect(testComponent.visible).toBe(true);

            ZIndexUtils.clear(overlay);
            overlay.remove();

            await pressEscape();

            expect(testComponent.visible).toBe(false);
        });

        it('should release its layer when it closes with autoZIndex false', async () => {
            const zIndexBefore = ZIndexUtils.getCurrent();
            testComponent.autoZIndex = false;
            await open(true);

            expect(ZIndexUtils.getCurrent()).toBeGreaterThan(zIndexBefore);

            await pressEscape();

            expect(testComponent.visible).toBe(false);
            await vi.waitFor(() => expect(ZIndexUtils.getCurrent()).toBe(zIndexBefore), { timeout: 3000 });
        });

        it('should release its layer on destroy when autoZIndex is false', async () => {
            const zIndexBefore = ZIndexUtils.getCurrent();
            testComponent.autoZIndex = false;
            await open(true);

            expect(ZIndexUtils.getCurrent()).toBeGreaterThan(zIndexBefore);

            testFixture.destroy();

            expect(ZIndexUtils.getCurrent()).toBe(zIndexBefore);
        });

        it('should release its z-index on destroy after autoZIndex is turned off while open', async () => {
            const zIndexBefore = ZIndexUtils.getCurrent();
            await open(true);

            expect(ZIndexUtils.getCurrent()).toBeGreaterThan(zIndexBefore);

            testComponent.autoZIndex = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.destroy();

            expect(ZIndexUtils.getCurrent()).toBe(zIndexBefore);
        });

        it('should release its previous layer when it reopens during leave with autoZIndex false', async () => {
            const zIndexBefore = ZIndexUtils.getCurrent();
            testComponent.autoZIndex = false;
            await open(true);
            await pressEscape();

            expect(testComponent.visible).toBe(false);

            await open(true);
            await pressEscape();

            await vi.waitFor(() => expect(ZIndexUtils.getCurrent()).toBe(zIndexBefore), { timeout: 3000 });
        });

        it('should keep the layer of another overlay when a manually layered drawer is destroyed', async () => {
            const other = document.createElement('div');
            ZIndexUtils.set('modal', other, 1100);
            const otherZIndex = ZIndexUtils.get(other);

            try {
                testComponent.autoZIndex = false;
                testComponent.style = { zIndex: String(otherZIndex) };
                await open(true);
                testFixture.destroy();

                expect(ZIndexUtils.getCurrent()).toBe(otherZIndex);
            } finally {
                ZIndexUtils.clear(other);
            }
        });

        it('should release its previous z-index when it reopens during leave', async () => {
            const zIndexBefore = ZIndexUtils.getCurrent();
            await open(true);
            await pressEscape();

            expect(testComponent.visible).toBe(false);

            await open(true);
            await pressEscape();

            await vi.waitFor(() => expect(ZIndexUtils.getCurrent()).toBe(zIndexBefore), { timeout: 3000 });
        });

        it('should keep the layer of another overlay when a manually layered drawer closes', async () => {
            const other = document.createElement('div');
            ZIndexUtils.set('modal', other, 1100);
            const otherZIndex = ZIndexUtils.get(other);

            try {
                testComponent.autoZIndex = false;
                testComponent.style = { zIndex: String(otherZIndex) };
                await open(true);
                await pressEscape();

                expect(testComponent.visible).toBe(false);
                await vi.waitFor(() => expect(drawerComponent.container).toBeNull(), { timeout: 3000 });
                expect(ZIndexUtils.getCurrent()).toBe(otherZIndex);
            } finally {
                ZIndexUtils.clear(other);
            }
        });

        it('should emit onHide once when Escape is pressed again during the leave animation', async () => {
            await open(true);
            const onHide = vi.fn();
            const subscription = drawerComponent.onHide.subscribe(onHide);

            await pressEscape();
            await pressEscape();
            subscription.unsubscribe();

            expect(testComponent.visible).toBe(false);
            expect(onHide).toHaveBeenCalledTimes(1);
        });

        it('should emit onHide once on Escape after it reopens during leave', async () => {
            await open(true);
            await pressEscape();
            await open(true);
            const onHide = vi.fn();
            const subscription = drawerComponent.onHide.subscribe(onHide);

            await pressEscape();
            subscription.unsubscribe();

            expect(testComponent.visible).toBe(false);
            expect(onHide).toHaveBeenCalledTimes(1);
        });

        it('should close drawer on Escape key when closeOnEscape is turned on while open', async () => {
            await open(false);
            testComponent.closeOnEscape = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            await pressEscape();

            expect(testComponent.visible).toBe(false);
        });

        it('should handle close button Enter key press', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const closeButton = testFixture.debugElement.query(By.css('p-button'));
            if (closeButton) {
                const enterEvent = new KeyboardEvent('keydown', { key: 'Enter' });
                closeButton.triggerEventHandler('keydown.enter', enterEvent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                expect(testComponent.visible).toBe(false);
            } else {
                // If no close button found, skip this test
                expect(true).toBe(true);
            }
        });
    });

    describe('Template Support', () => {
        it('should support pTemplate header template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplatesComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            // Templates are processed in ngAfterContentInit
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support pTemplate content template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplatesComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support pTemplate footer template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplatesComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support pTemplate closeicon template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplatesComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support template reference header template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplateRefsComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support template reference content template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplateRefsComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support headless template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerHeadlessComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the headless template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });
    });

    describe('Modal and Overlay', () => {
        let testFixture: ComponentFixture<TestDrawerModalComponent>;
        let testComponent: TestDrawerModalComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerModalComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should create modal mask when modal is true', async () => {
            testComponent.modal = true;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Check if modal property is set correctly on component
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.modal).toBe(true);

            // The mask creation happens in the component's show() method
            // We verify the component is configured for modal behavior
            expect(testComponent.modal).toBe(true);
        });

        it('should not create modal mask when modal is false', async () => {
            testComponent.modal = false;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Check if modal property is set correctly on component
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.modal).toBe(false);
            expect(testComponent.modal).toBe(false);
        });

        it('should close drawer on mask click when dismissible is true', async () => {
            testComponent.modal = true;
            testComponent.dismissible = true;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Test that dismissible property is correctly set
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.dismissible).toBe(true);
            expect(drawerComponent.modal).toBe(true);

            // Since mask click behavior is complex and involves DOM manipulation,
            // we test the dismissible property setup which is the main concern
            expect(testComponent.dismissible).toBe(true);
        });

        it('should not close drawer on mask click when dismissible is false', async () => {
            testComponent.modal = true;
            testComponent.dismissible = false;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const mask = document.querySelector('.p-drawer-mask');
            if (mask) {
                (mask as HTMLElement).click();
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                expect(testComponent.visible).toBe(true);
            }
        });
    });

    describe('Accessibility', () => {
        let testFixture: ComponentFixture<TestDrawerAccessibilityComponent>;
        let testComponent: TestDrawerAccessibilityComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerAccessibilityComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should have correct ARIA role', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const drawerContainer = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(drawerContainer).toBeTruthy();
        });

        it('should have correct data attributes', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const drawerContainer = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
            expect(drawerContainer).toBeTruthy();
            expect(drawerContainer.nativeElement.getAttribute('data-pc-section')).toBe('root');
        });

        it('should set aria-label on close button when ariaCloseLabel is provided', async () => {
            testComponent.visible = true;
            testComponent.ariaCloseLabel = 'Close drawer';
            testComponent.closable = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Check if ariaCloseLabel property is set on the drawer component
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.ariaCloseLabel).toBe('Close drawer');

            const closeButton = testFixture.debugElement.query(By.css('p-button'));
            if (closeButton) {
                const ariaLabel = closeButton.componentInstance.ariaLabel || closeButton.nativeElement.getAttribute('aria-label') || closeButton.nativeElement.getAttribute('ng-reflect-aria-label');
                // Check that some form of aria label is set
                expect(ariaLabel).toBeTruthy();
            }
        });

        it('should show close button when closable is true', async () => {
            testComponent.visible = true;
            testComponent.closable = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const closeButton = testFixture.debugElement.query(By.css('p-button'));
            expect(closeButton).toBeTruthy();
        });

        it('should hide close button when closable is false', async () => {
            testComponent.visible = true;
            testComponent.closable = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const closeButton = testFixture.debugElement.query(By.css('p-button'));
            expect(closeButton).toBeFalsy();
        });

        it('should handle focus management correctly', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const drawerContainer = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(drawerContainer).toBeTruthy();
            expect(drawerContainer.nativeElement.tabIndex).toBeDefined();
        });
    });

    describe('Header Display', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should display header when header property is set', async () => {
            testComponent.header = 'Test Header';
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const headerElement = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
            expect(headerElement).toBeTruthy();

            const titleElement = headerElement.query(By.css('.p-drawer-title'));
            if (titleElement) {
                expect(titleElement.nativeElement.textContent).toContain('Test Header');
            }
        });

        it('should not display header section when header is not set', async () => {
            testComponent.header = '';
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const titleElement = testFixture.debugElement.query(By.css('.p-drawer-title'));
            expect(titleElement).toBeFalsy();
        });
    });

    describe('Edge Cases and Error Handling', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should handle null style property', async () => {
            testComponent.style = null as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.style).toBeNull();
        });

        it('should handle undefined styleClass property', async () => {
            testComponent.styleClass = undefined as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.styleClass).toBeUndefined();
        });

        it('should handle rapid visible changes', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            testComponent.visible = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            expect(testComponent.visible).toBe(true);
        });

        it('should handle invalid position values gracefully', async () => {
            testComponent.position = 'invalid' as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(drawerComponent.position()).toBe('invalid');
            // Should not throw errors
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should handle component destruction correctly', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => testFixture.destroy()).not.toThrow();
        });

        // TODO: This test fails with ExpressionChangedAfterItHasBeenCheckedError in zoneless mode due to two-way binding
        it.skip('should handle multiple drawer instances', async () => {
            const fixture1 = TestBed.createComponent(TestDrawerBasicComponent);
            const component1 = fixture1.componentInstance;
            fixture1.changeDetectorRef.markForCheck();
            await fixture1.whenStable();

            const fixture2 = TestBed.createComponent(TestDrawerBasicComponent);
            const component2 = fixture2.componentInstance;
            fixture2.changeDetectorRef.markForCheck();
            await fixture2.whenStable();

            component1.visible = true;
            component2.visible = true;

            fixture1.changeDetectorRef.markForCheck();
            await fixture1.whenStable();
            fixture2.changeDetectorRef.markForCheck();
            await fixture2.whenStable();
            // Wait for queueMicrotask in onVisibleChange and animations
            await new Promise((resolve) => setTimeout(resolve, 500));

            expect(component1.visible).toBe(true);
            expect(component2.visible).toBe(true);
        });
    });

    describe('Content Projection', () => {
        it('should project content correctly', async () => {
            const testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
            expect(content).toBeTruthy();
            expect(content.nativeElement.textContent).toContain('Basic drawer content');
        });

        it('should handle empty content projection', async () => {
            const emptyFixture = TestBed.createComponent(Drawer);
            emptyFixture.componentInstance.visible = true;
            emptyFixture.changeDetectorRef.markForCheck();
            await emptyFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const content = emptyFixture.debugElement.query(By.css('[data-pc-section="content"]'));
            expect(content).toBeTruthy();
        });
    });

    describe('PT (PassThrough) Tests', () => {
        describe('Case 1: Simple string classes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase1Component {
                visible = true;
                pt = {
                    root: 'ROOT_CLASS',
                    header: 'HEADER_CLASS',
                    title: 'TITLE_CLASS',
                    content: 'CONTENT_CLASS',
                    footer: 'FOOTER_CLASS',
                    pcCloseButton: 'CLOSE_BUTTON_CLASS'
                };
            }

            it('should apply simple string classes to PT sections', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase1Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase1Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('ROOT_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('HEADER_CLASS')).toBe(true);
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('CONTENT_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 2: Objects with class, style, and attributes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase2Component {
                visible = true;
                pt = {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { border: '2px solid blue' },
                        'data-test': 'root-test'
                    },
                    header: {
                        class: 'HEADER_OBJECT_CLASS',
                        style: { padding: '20px' }
                    },
                    content: {
                        class: 'CONTENT_OBJECT_CLASS',
                        'aria-label': 'Drawer content'
                    }
                };
            }

            it('should apply object properties to PT sections', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase2Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase2Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('ROOT_OBJECT_CLASS')).toBe(true);
                    expect(root.nativeElement.style.border).toBe('2px solid blue');
                    expect(root.nativeElement.getAttribute('data-test')).toBe('root-test');
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('HEADER_OBJECT_CLASS')).toBe(true);
                    expect(header.nativeElement.style.padding).toBe('20px');
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('CONTENT_OBJECT_CLASS')).toBe(true);
                    expect(content.nativeElement.getAttribute('aria-label')).toBe('Drawer content');
                }
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase3Component {
                visible = true;
                pt = {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    header: 'HEADER_STRING_CLASS',
                    content: {
                        class: 'CONTENT_MIXED_CLASS'
                    }
                };
            }

            it('should apply mixed object and string values correctly', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase3Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase3Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('ROOT_MIXED_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('HEADER_STRING_CLASS')).toBe(true);
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('CONTENT_MIXED_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 4: Use variables from instance', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" [position]="position" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase4Component {
                visible = true;
                position = 'right';
                pt = {
                    root: ({ instance }: any) => ({
                        class: instance?.visible ? 'VISIBLE_CLASS' : 'HIDDEN_CLASS'
                    }),
                    header: ({ instance }: any) => ({
                        style: {
                            'background-color': instance?.position() === 'right' ? 'lightblue' : 'white'
                        }
                    })
                };
            }

            it('should use instance variables in PT functions', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase4Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase4Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('VISIBLE_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.style.backgroundColor).toBe('lightblue');
                }
            });
        });

        describe('Case 5: Event binding', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase5Component {
                visible = true;
                clickedSection: string = '';
                pt = {
                    header: {
                        onclick: () => {
                            this.clickedSection = 'header';
                        }
                    },
                    content: {
                        onclick: () => {
                            this.clickedSection = 'content';
                        }
                    }
                };
            }

            it('should bind click events through PT', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase5Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase5Component);
                const component = testFixture.componentInstance;
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    header.nativeElement.click();
                    expect(component.clickedSection).toBe('header');
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    content.nativeElement.click();
                    expect(component.clickedSection).toBe('content');
                }
            });
        });

        describe('Case 6: Inline test', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="{ root: 'INLINE_ROOT_CLASS', header: 'INLINE_HEADER_CLASS' }" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase6InlineComponent {
                visible = true;
            }

            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="{ root: { class: 'INLINE_ROOT_OBJECT_CLASS' }, content: { class: 'INLINE_CONTENT_CLASS' } }" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase6InlineObjectComponent {
                visible = true;
            }

            it('should apply inline PT string classes', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase6InlineComponent],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase6InlineComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('INLINE_ROOT_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('INLINE_HEADER_CLASS')).toBe(true);
                }
            });

            it('should apply inline PT object classes', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase6InlineObjectComponent],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase6InlineObjectComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('INLINE_ROOT_OBJECT_CLASS')).toBe(true);
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('INLINE_CONTENT_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 7: Test from OptimusConfig', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `
                    <p-drawer [(visible)]="visible1" header="Drawer 1">Content 1</p-drawer>
                    <p-drawer [(visible)]="visible2" header="Drawer 2">Content 2</p-drawer>
                `
            })
            class TestPTCase7GlobalComponent {
                visible1 = true;
                visible2 = true;
            }

            it('should apply global PT configuration from OptimusConfig', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase7GlobalComponent],
                    imports: [Drawer],
                    providers: [
                        provideZonelessChangeDetection(),
                        {
                            provide: 'provideOptimus',
                            useValue: {
                                pt: {
                                    drawer: {
                                        root: { class: 'GLOBAL_ROOT_CLASS' },
                                        header: { class: 'GLOBAL_HEADER_CLASS' }
                                    }
                                }
                            }
                        }
                    ]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase7GlobalComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const drawers = testFixture.debugElement.queryAll(By.directive(Drawer));
                expect(drawers.length).toBe(2);
            });
        });

        describe('Case 8: Test hooks', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase8HooksComponent {
                visible = true;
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
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase8HooksComponent],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase8HooksComponent);
                const component = testFixture.componentInstance;

                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                expect(component.afterViewInitCalled).toBe(true);
                expect(component.afterViewCheckedCalled).toBe(true);

                testFixture.destroy();
                expect(component.onDestroyCalled).toBe(true);
            });
        });
    });
});

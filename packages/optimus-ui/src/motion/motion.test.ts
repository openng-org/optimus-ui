import { ChangeDetectionStrategy, Component, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { createMotion } from '@openng/optimus-ui-motion';
import { nextFrame } from '@openng/optimus-ui-utils';
import { Motion } from './motion.component';
import { applyHiddenStyles, resetStyles } from './motion.utils';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Motion],
    template: `
        <p-motion [visible]="visible()" [appear]="appear()" [hideStrategy]="hideStrategy()">
            <div class="content">Content</div>
        </p-motion>
    `
})
class TestMotionComponent {
    visible = signal(false);
    appear = signal(false);
    hideStrategy = signal<'display' | 'visibility'>('visibility');
}

describe('Motion', () => {
    it.each(['cancel', 'enter'] as const)('does not complete a leave interrupted by %s', async (interruption) => {
        vi.useFakeTimers();
        try {
            const onAfterEnter = vi.fn();
            const onAfterLeave = vi.fn();
            const onLeaveCancelled = vi.fn();
            const motion = createMotion(document.createElement('div'), { duration: { enter: 200, leave: 100 }, onAfterEnter, onAfterLeave, onLeaveCancelled });

            const leaving = motion.leave();
            await vi.advanceTimersByTimeAsync(50);
            const next = motion[interruption]();
            await leaving;
            await vi.advanceTimersByTimeAsync(50);

            expect(onLeaveCancelled).toHaveBeenCalledOnce();
            expect(onAfterLeave).not.toHaveBeenCalled();
            expect(onAfterEnter).not.toHaveBeenCalled();

            if (next) {
                await vi.advanceTimersByTimeAsync(150);
                await next;
                expect(onAfterEnter).toHaveBeenCalledOnce();
            }
        } finally {
            vi.useRealTimers();
        }
    });

    it.each([
        { hook: 'onBeforeLeave', disabled: false },
        { hook: 'onLeave', disabled: false },
        { hook: 'onBeforeLeave', disabled: true },
        { hook: 'onLeave', disabled: true }
    ])('does not finish a leave canceled during $hook with motion disabled=$disabled', async ({ hook, disabled }) => {
        vi.useFakeTimers();
        try {
            const onAfterLeave = vi.fn();
            const motion = createMotion(document.createElement('div'), {
                duration: 100,
                disabled,
                [hook]: () => motion.cancel(),
                onAfterLeave
            });

            const leaving = motion.leave();
            await vi.advanceTimersByTimeAsync(100);
            await leaving;

            expect(onAfterLeave).not.toHaveBeenCalled();
        } finally {
            vi.useRealTimers();
        }
    });

    it('can enter again from a leave-cancelled callback', async () => {
        vi.useFakeTimers();
        try {
            const onAfterEnter = vi.fn();
            const onAfterLeave = vi.fn();
            const enterFinished = vi.fn();
            const element = document.createElement('div');
            const motion = createMotion(element, {
                duration: { enter: 200, leave: 100 },
                enterClass: { active: 'enter-active' },
                onLeaveCancelled: () => void motion.enter().then(enterFinished),
                onAfterEnter,
                onAfterLeave
            });

            const leaving = motion.leave();
            motion.cancel();
            await leaving;
            expect(element.classList.contains('enter-active')).toBe(true);
            await vi.advanceTimersByTimeAsync(200);

            expect(onAfterEnter).toHaveBeenCalledOnce();
            expect(enterFinished).toHaveBeenCalledOnce();
            expect(onAfterLeave).not.toHaveBeenCalled();
            expect(element.classList.contains('enter-active')).toBe(false);
        } finally {
            vi.useRealTimers();
        }
    });

    let fixture: ComponentFixture<TestMotionComponent>;

    function setup(options: { visible: boolean; appear?: boolean; platform?: 'browser' | 'server' }) {
        TestBed.configureTestingModule({
            imports: [TestMotionComponent],
            providers: [provideZonelessChangeDetection(), ...(options.platform ? [{ provide: PLATFORM_ID, useValue: options.platform }] : [])]
        });

        fixture = TestBed.createComponent(TestMotionComponent);

        fixture.componentInstance.visible.set(options.visible);
        fixture.componentInstance.appear.set(options.appear ?? false);
        fixture.detectChanges();

        return fixture.nativeElement.querySelector('p-motion') as HTMLElement;
    }

    describe('initial hidden styles', () => {
        it('should not hide content that starts visible', () => {
            const el = setup({ visible: true });

            expect(el.style.visibility).toBe('');
            expect(el.style.maxHeight).toBe('');
            expect(el.style.overflow).toBe('');
        });

        it('should hide content that starts hidden', () => {
            const el = setup({ visible: false });

            expect(el.style.visibility).toBe('hidden');
            expect(el.style.maxHeight).toBe('0px');
            expect(el.style.overflow).toBe('hidden');
        });

        it('should hide visible content in the browser to prepare the appear animation', () => {
            const el = setup({ visible: true, appear: true });

            expect(el.style.visibility).toBe('hidden');
        });

        it('should mark content hidden on the server', () => {
            const el = setup({ visible: false, platform: 'server' });

            expect(el.style.visibility).toBe('hidden');
            expect(el.hasAttribute('data-p-motion-hidden')).toBe(true);
        });

        it('should not mark content hidden in the browser', () => {
            const el = setup({ visible: false });

            expect(el.hasAttribute('data-p-motion-hidden')).toBe(false);
        });

        it('should not hide visible content on the server even when appear is enabled', () => {
            const el = setup({ visible: true, appear: true, platform: 'server' });

            expect(el.style.visibility).toBe('');
            expect(el.style.maxHeight).toBe('');
        });
    });

    it.each([true, false])('should leave instead of enter when hidden right after the first render (appear: %s)', async (appear) => {
        const el = setup({ visible: true, appear });
        const motion = fixture.debugElement.query(By.directive(Motion)).componentInstance as Motion;
        const onBeforeEnter = vi.fn();
        const onAfterLeave = vi.fn();
        motion.onBeforeEnter.subscribe(onBeforeEnter);
        motion.onAfterLeave.subscribe(onAfterLeave);

        fixture.componentInstance.visible.set(false);
        fixture.detectChanges();

        await expect.poll(() => onAfterLeave).toHaveBeenCalledOnce();
        await expect.poll(() => el.querySelector('.content')).toBeNull();
        expect(onBeforeEnter).not.toHaveBeenCalled();
        expect(el.style.visibility).toBe('hidden');
    });

    it.each([
        { change: 'opened', start: false, event: 'onBeforeEnter', settled: 'onAfterEnter' },
        { change: 'closed', start: true, event: 'onBeforeLeave', settled: 'onAfterLeave' }
    ] as const)('should emit $event once when $change, changed back and $change again before it started', async ({ start, event, settled }) => {
        setup({ visible: start });
        const motion = fixture.debugElement.query(By.directive(Motion)).componentInstance as Motion;
        const onEvent = vi.fn();
        const onSettled = vi.fn();
        motion[event].subscribe(onEvent);
        motion[settled].subscribe(onSettled);

        for (const visible of [!start, start, !start]) {
            fixture.componentInstance.visible.set(visible);
            fixture.detectChanges();
        }

        await expect.poll(() => onSettled).toHaveBeenCalled();
        await nextFrame();
        expect(onEvent).toHaveBeenCalledOnce();
        expect(onSettled).toHaveBeenCalledOnce();
    });

    describe('hidden styles utils', () => {
        it('should restore the original inline styles', () => {
            const el = document.createElement('div');
            el.style.overflow = 'auto';
            el.style.maxHeight = '10rem';

            applyHiddenStyles(el, 'visibility');
            resetStyles(el, 'visibility');

            expect(el.style.visibility).toBe('');
            expect(el.style.maxHeight).toBe('10rem');
            expect(el.style.overflow).toBe('auto');
        });

        it('should not treat hidden styles rendered on the server as the original styles (visibility)', () => {
            const el = document.createElement('div');
            el.setAttribute('style', 'visibility: hidden; max-height: 0; overflow: hidden;');
            el.setAttribute('data-p-motion-hidden', '');

            applyHiddenStyles(el, 'visibility');
            resetStyles(el, 'visibility');

            expect(el.style.visibility).toBe('');
            expect(el.style.maxHeight).toBe('');
            expect(el.style.overflow).toBe('');
            expect(el.hasAttribute('data-p-motion-hidden')).toBe(false);
        });

        it('should not treat hidden styles rendered on the server as the original styles (display)', () => {
            const el = document.createElement('div');
            el.setAttribute('style', 'display: none;');
            el.setAttribute('data-p-motion-hidden', '');

            applyHiddenStyles(el, 'display');
            resetStyles(el, 'display');

            expect(el.style.display).toBe('');
        });

        it('should restore hidden styles defined by the author (display)', () => {
            const el = document.createElement('div');
            el.setAttribute('style', 'display: none;');

            applyHiddenStyles(el, 'display');
            resetStyles(el, 'display');

            expect(el.style.display).toBe('none');
        });

        it('should restore hidden styles defined by the author (visibility)', () => {
            const el = document.createElement('div');
            el.setAttribute('style', 'visibility: hidden; max-height: 0; overflow: hidden;');

            applyHiddenStyles(el, 'visibility');
            resetStyles(el, 'visibility');

            expect(el.style.visibility).toBe('hidden');
            expect(el.style.maxHeight).toBe('0px');
            expect(el.style.overflow).toBe('hidden');
        });

        it('should clear hidden styles rendered on the server when the element is shown before being hidden in the browser', () => {
            const el = document.createElement('div');
            el.setAttribute('style', 'visibility: hidden; max-height: 0; overflow: hidden;');
            el.setAttribute('data-p-motion-hidden', '{}');

            resetStyles(el, 'visibility');

            expect(el.style.visibility).toBe('');
            expect(el.style.maxHeight).toBe('');
            expect(el.style.overflow).toBe('');
            expect(el.hasAttribute('data-p-motion-hidden')).toBe(false);
        });

        it('should hand the original styles over from the server to the browser', () => {
            const server = document.createElement('div');
            server.style.display = 'inline-flex';
            applyHiddenStyles(server, 'display', true);

            // The browser gets a new element with the markup rendered by the server.
            const browser = document.createElement('div');
            browser.setAttribute('style', server.getAttribute('style') as string);
            browser.setAttribute('data-p-motion-hidden', server.getAttribute('data-p-motion-hidden') as string);

            expect(browser.style.display).toBe('none');

            resetStyles(browser, 'display');

            expect(browser.style.display).toBe('inline-flex');
        });

        it('should keep hidden styles defined by the author across server rendering', () => {
            const server = document.createElement('div');
            server.style.display = 'none';
            applyHiddenStyles(server, 'display', true);

            const browser = document.createElement('div');
            browser.setAttribute('style', server.getAttribute('style') as string);
            browser.setAttribute('data-p-motion-hidden', server.getAttribute('data-p-motion-hidden') as string);

            applyHiddenStyles(browser, 'display');
            resetStyles(browser, 'display');

            expect(browser.style.display).toBe('none');
        });

        it('should mark the element only when the styles are written on the server', () => {
            const el = document.createElement('div');

            applyHiddenStyles(el, 'display', true);
            expect(el.hasAttribute('data-p-motion-hidden')).toBe(true);

            resetStyles(el, 'display');
            expect(el.hasAttribute('data-p-motion-hidden')).toBe(false);
        });
    });
});

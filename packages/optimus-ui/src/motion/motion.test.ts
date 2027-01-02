import { ChangeDetectionStrategy, Component, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { createMotion } from '@openng/optimus-ui-motion';
import { getHiddenElementDimensions, getHiddenElementOuterHeight, getHiddenElementOuterWidth, nextFrame } from '@openng/optimus-ui-utils';
import { Base } from '@openng/optimus-ui/base';
import { provideOptimus } from '@openng/optimus-ui/config';
import { DomHandler } from '@openng/optimus-ui/dom';
import { Motion } from './motion.component';
import { MotionDirective } from './motion.directive';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Motion],
    template: `
        <p-motion [visible]="visible()" [appear]="appear()" [hideStrategy]="hideStrategy()" [pt]="pt()">
            <div class="content">Content</div>
        </p-motion>
    `
})
class TestMotionComponent {
    visible = signal(false);
    appear = signal(false);
    hideStrategy = signal<'display' | 'visibility'>('visibility');
    pt = signal<any>(undefined);
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MotionDirective],
    template: `<div class="content" [pMotion]="visible()" [pMotionHideStrategy]="hideStrategy()" style="display: flex; max-height: 10rem; overflow: auto">Content</div>`
})
class TestMotionDirectiveComponent {
    visible = signal(false);
    hideStrategy = signal<'display' | 'visibility'>('display');
}

const MARKER = 'data-p-motion-hidden';

async function frames(count = 3) {
    for (let i = 0; i < count; i++) await nextFrame();
}

function removeMotionCSS() {
    document.head.querySelector('style[data-optimus-style-id="motion"]')?.remove();
    Base.clearLoadedStyleNames();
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

    function setup(options: { visible: boolean; appear?: boolean; hideStrategy?: 'display' | 'visibility'; pt?: any; platform?: 'browser' | 'server'; unstyled?: boolean }) {
        TestBed.configureTestingModule({
            imports: [TestMotionComponent],
            providers: [provideZonelessChangeDetection(), ...(options.unstyled ? [provideOptimus({ unstyled: true })] : []), ...(options.platform ? [{ provide: PLATFORM_ID, useValue: options.platform }] : [])]
        });

        const fixture = TestBed.createComponent(TestMotionComponent);

        fixture.componentInstance.visible.set(options.visible);
        fixture.componentInstance.appear.set(options.appear ?? false);
        fixture.componentInstance.hideStrategy.set(options.hideStrategy ?? 'visibility');
        fixture.componentInstance.pt.set(options.pt);
        fixture.detectChanges();

        return { fixture, el: fixture.nativeElement.querySelector('p-motion') as HTMLElement };
    }

    describe('initial hidden state', () => {
        it('should not hide content that starts visible', () => {
            const { el } = setup({ visible: true });

            expect(el.hasAttribute(MARKER)).toBe(false);
            expect(getComputedStyle(el).visibility).toBe('visible');
        });

        it('should hide content that starts hidden', () => {
            const { el } = setup({ visible: false });
            const computed = getComputedStyle(el);

            expect(el.getAttribute(MARKER)).toBe('visibility');
            expect(computed.visibility).toBe('hidden');
            expect(computed.maxHeight).toBe('0px');
            expect(computed.overflow).toBe('hidden');
        });

        it('should hide content that starts hidden with the display strategy', () => {
            const { el } = setup({ visible: false, hideStrategy: 'display' });

            expect(el.getAttribute(MARKER)).toBe('display');
            expect(getComputedStyle(el).display).toBe('none');
        });

        it('should hide visible content in the browser to prepare the appear animation', () => {
            const { el } = setup({ visible: true, appear: true });

            expect(el.getAttribute(MARKER)).toBe('visibility');
        });

        it('should hide content that starts hidden on the server', () => {
            removeMotionCSS();

            const { el } = setup({ visible: false, platform: 'server' });

            expect(el.getAttribute(MARKER)).toBe('visibility');
            expect(document.head.querySelector('style[data-optimus-style-id="motion"]')).not.toBeNull();
        });

        it('should not hide visible content on the server even when appear is enabled', () => {
            const { el } = setup({ visible: true, appear: true, platform: 'server' });

            expect(el.hasAttribute(MARKER)).toBe(false);
        });

        it('should not write hidden styles inline', () => {
            const { el } = setup({ visible: false });

            expect(el.style.visibility).toBe('');
            expect(el.style.maxHeight).toBe('');
            expect(el.style.overflow).toBe('');
        });

        it('should load the hiding rules when unstyled', () => {
            removeMotionCSS();

            const { el } = setup({ visible: false, hideStrategy: 'display', unstyled: true });

            expect(document.head.querySelector('style[data-optimus-style-id="motion"]')).not.toBeNull();
            expect(getComputedStyle(el).display).toBe('none');
        });
    });

    it.each([true, false])('should leave instead of enter when hidden right after the first render (appear: %s)', async (appear) => {
        const { fixture, el } = setup({ visible: true, appear });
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
        expect(el.getAttribute(MARKER)).toBe('visibility');
    });

    it.each([
        { change: 'opened', start: false, event: 'onBeforeEnter', settled: 'onAfterEnter' },
        { change: 'closed', start: true, event: 'onBeforeLeave', settled: 'onAfterLeave' }
    ] as const)('should emit $event once when $change, changed back and $change again before it started', async ({ start, event, settled }) => {
        const { fixture } = setup({ visible: start });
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

    describe('showing and hiding', () => {
        it('should show hidden content once it becomes visible', async () => {
            const { fixture, el } = setup({ visible: false });

            fixture.componentInstance.visible.set(true);
            fixture.detectChanges();
            await frames();

            expect(el.hasAttribute(MARKER)).toBe(false);
            expect(getComputedStyle(el).visibility).toBe('visible');
        });

        it('should hide content again when it leaves', async () => {
            const { fixture, el } = setup({ visible: true, hideStrategy: 'display' });
            await frames();

            fixture.componentInstance.visible.set(false);
            fixture.detectChanges();
            await frames(5);

            expect(el.getAttribute(MARKER)).toBe('display');
        });
    });

    describe('root styles set through pt', () => {
        it('should keep a display style set through pt when the content opens', async () => {
            const { fixture, el } = setup({ visible: false, hideStrategy: 'display', pt: { root: { style: { display: 'none' } } } });

            expect(el.style.display).toBe('none');

            fixture.componentInstance.visible.set(true);
            fixture.detectChanges();
            await frames();

            expect(el.hasAttribute(MARKER)).toBe(false);
            expect(el.style.display).toBe('none');
        });

        it('should keep visibility styles set through pt when the content opens', async () => {
            const { fixture, el } = setup({ visible: false, hideStrategy: 'visibility', pt: { root: { style: { maxHeight: '10rem', overflow: 'auto' } } } });

            fixture.componentInstance.visible.set(true);
            fixture.detectChanges();
            await frames();

            expect(el.hasAttribute(MARKER)).toBe(false);
            expect(el.style.maxHeight).toBe('10rem');
            expect(el.style.overflow).toBe('auto');
            expect(getComputedStyle(el).visibility).toBe('visible');
        });

        it('should hide content that starts hidden even when pt sets a display style', () => {
            const { el } = setup({ visible: false, hideStrategy: 'display', pt: { root: { style: { display: 'flex' } } } });

            expect(el.style.display).toBe('flex');
            expect(getComputedStyle(el).display).toBe('none');
        });
    });
});

describe('MotionDirective', () => {
    function setup(options: { visible: boolean; hideStrategy?: 'display' | 'visibility' }) {
        TestBed.configureTestingModule({
            imports: [TestMotionDirectiveComponent],
            providers: [provideZonelessChangeDetection()]
        });

        const fixture = TestBed.createComponent(TestMotionDirectiveComponent);

        fixture.componentInstance.visible.set(options.visible);
        fixture.componentInstance.hideStrategy.set(options.hideStrategy ?? 'display');
        fixture.detectChanges();

        return { fixture, el: fixture.nativeElement.querySelector('.content') as HTMLElement };
    }

    it('should load the hiding rules', () => {
        removeMotionCSS();

        const { el } = setup({ visible: false });

        expect(document.head.querySelector('style[data-optimus-style-id="motion"]')).not.toBeNull();
        expect(getComputedStyle(el).display).toBe('none');
    });

    it('should keep the inline styles of the element when it is shown', async () => {
        const { fixture, el } = setup({ visible: false, hideStrategy: 'visibility' });

        expect(el.getAttribute(MARKER)).toBe('visibility');
        expect(getComputedStyle(el).visibility).toBe('hidden');

        fixture.componentInstance.visible.set(true);
        fixture.detectChanges();
        await frames();

        expect(el.hasAttribute(MARKER)).toBe(false);
        expect(el.style.display).toBe('flex');
        expect(el.style.maxHeight).toBe('10rem');
        expect(el.style.overflow).toBe('auto');
    });

    it('should let a closed element be measured', () => {
        const { el } = setup({ visible: false });

        expect(getHiddenElementDimensions(el).height).toBeGreaterThan(0);
        expect(getHiddenElementOuterHeight(el)).toBeGreaterThan(0);
        expect(getHiddenElementOuterWidth(el)).toBeGreaterThan(0);
        expect(el.style.display).toBe('flex');
        expect(el.style.getPropertyPriority('display')).toBe('');
        expect(getComputedStyle(el).display).toBe('none');
    });

    it('should let DomHandler measure a closed element and show it when it opens', async () => {
        const { fixture, el } = setup({ visible: false });

        expect(DomHandler.getHiddenElementDimensions(el).height).toBeGreaterThan(0);
        expect(DomHandler.getHiddenElementOuterHeight(el)).toBeGreaterThan(0);
        expect(DomHandler.getHiddenElementOuterWidth(el)).toBeGreaterThan(0);
        expect(getComputedStyle(el).display).toBe('none');

        fixture.componentInstance.visible.set(true);
        fixture.detectChanges();
        await frames();

        expect(el.style.display).toBe('flex');
        expect(getComputedStyle(el).display).toBe('flex');
    });
});

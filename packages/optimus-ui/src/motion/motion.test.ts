import { ChangeDetectionStrategy, Component, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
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

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Motion],
    template: `
        <p-motion [visible]="visible()" [pt]="pt()" [options]="options()">
            <div class="content">Content</div>
        </p-motion>
        <span class="unrelated">{{ unrelated() }}</span>
    `
})
class TestPTSourceMotionComponent {
    visible = signal(true);
    pt = signal<any>(undefined);
    options = signal<any>({});
    unrelated = signal(0);
}

describe('Motion root/host PassThrough source', () => {
    afterEach(() => {
        delete (globalThis as any).ngServerMode;
    });

    function create(configure?: (host: TestPTSourceMotionComponent) => void) {
        TestBed.configureTestingModule({
            imports: [TestPTSourceMotionComponent],
            providers: [provideZonelessChangeDetection()]
        });

        const fixture = TestBed.createComponent(TestPTSourceMotionComponent);
        const host = fixture.componentInstance;

        configure?.(host);
        fixture.detectChanges();

        return { fixture, host, element: fixture.nativeElement.querySelector('p-motion') as HTMLElement };
    }

    it('should let options.root win over the PassThrough and fall back when the override is removed', async () => {
        const { fixture, host, element } = create((h) => {
            h.pt.set({ host: { 'data-test': 'host' }, root: { 'data-test': 'pt' } });
            h.options.set({ root: { 'data-test': 'option' } });
        });

        await fixture.whenStable();
        expect(element.getAttribute('data-test')).toBe('option');

        host.options.set({});
        await fixture.whenStable();
        expect(element.getAttribute('data-test')).toBe('pt');

        host.pt.set({ host: { 'data-test': 'host' } });
        await fixture.whenStable();
        expect(element.getAttribute('data-test')).toBe('host');

        host.pt.set(undefined);
        await fixture.whenStable();
        expect(element.hasAttribute('data-test')).toBe(false);
    });

    it('should render the PassThrough and options.root attributes on the server', () => {
        (globalThis as any).ngServerMode = true;
        const { element } = create((h) => {
            h.pt.set({ host: { 'data-host': 'host' }, root: { class: 'SSR_MOTION', 'data-test': 'pt' } });
            h.options.set({ root: { 'data-test': 'option' } });
        });

        expect(element.getAttribute('data-pc-section')).toBe('root');
        expect(element.getAttribute('data-host')).toBe('host');
        expect(element.getAttribute('data-test')).toBe('option');
        expect(element.classList.contains('SSR_MOTION')).toBe(true);
    });

    it('should re-evaluate a PassThrough function only when a signal it reads changes', async () => {
        const label = signal('one');
        let calls = 0;
        const { fixture, host, element } = create((h) =>
            h.pt.set({
                root: () => {
                    calls++;
                    return { 'data-test': label() };
                }
            })
        );

        await fixture.whenStable();
        expect(element.getAttribute('data-test')).toBe('one');

        const callsAfterInit = calls;

        for (let i = 1; i <= 3; i++) {
            host.unrelated.set(i);
            await fixture.whenStable();
        }

        expect(fixture.nativeElement.querySelector('.unrelated').textContent).toBe('3');
        expect(calls).toBe(callsAfterInit);

        label.set('two');
        await fixture.whenStable();
        expect(element.getAttribute('data-test')).toBe('two');
    });

    it('should call only the current handler once after the handler is replaced', async () => {
        const ptHandler = vi.fn();
        const first = vi.fn();
        const second = vi.fn();
        const { fixture, host, element } = create((h) => {
            h.pt.set({ root: { onclick: ptHandler } });
            h.options.set({ root: { onclick: first } });
        });

        await fixture.whenStable();
        host.options.set({ root: { onclick: second } });
        await fixture.whenStable();

        element.click();
        expect(ptHandler).not.toHaveBeenCalled();
        expect(first).not.toHaveBeenCalled();
        expect(second).toHaveBeenCalledTimes(1);

        host.options.set({});
        await fixture.whenStable();

        element.click();
        expect(ptHandler).toHaveBeenCalledTimes(1);
        expect(second).toHaveBeenCalledTimes(1);
    });

    it('should keep the attributes while the content is hidden and shown', async () => {
        const { fixture, host, element } = create((h) => h.options.set({ disabled: true, root: { 'data-test': 'option', style: { color: 'red' } } }));

        await vi.waitFor(() => expect(element.hasAttribute(MARKER)).toBe(false));
        await fixture.whenStable();
        expect(element.querySelector('.content')).not.toBeNull();

        host.visible.set(false);
        await fixture.whenStable();
        await vi.waitFor(() => {
            expect(element.getAttribute(MARKER)).toBe('display');
            expect(getComputedStyle(element).display).toBe('none');
            expect(element.querySelector('.content')).toBeNull();
        });
        expect(element.getAttribute('data-test')).toBe('option');

        host.visible.set(true);
        await fixture.whenStable();
        await vi.waitFor(() => {
            expect(element.hasAttribute(MARKER)).toBe(false);
            expect(element.querySelector('.content')).not.toBeNull();
        });
        expect(element.getAttribute('data-test')).toBe('option');
        expect(element.style.color).toBe('red');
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

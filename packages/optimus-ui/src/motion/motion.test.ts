import { ChangeDetectionStrategy, Component, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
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

        await vi.waitFor(() => expect(element.style.display).toBe(''));
        await fixture.whenStable();
        expect(element.querySelector('.content')).not.toBeNull();

        host.visible.set(false);
        await fixture.whenStable();
        await vi.waitFor(() => {
            expect(element.style.display).toBe('none');
            expect(element.querySelector('.content')).toBeNull();
        });
        expect(element.getAttribute('data-test')).toBe('option');

        host.visible.set(true);
        await fixture.whenStable();
        await vi.waitFor(() => {
            expect(element.style.display).toBe('');
            expect(element.querySelector('.content')).not.toBeNull();
        });
        expect(element.getAttribute('data-test')).toBe('option');
        expect(element.style.color).toBe('red');
    });
});

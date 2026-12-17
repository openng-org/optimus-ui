import { ChangeDetectionStrategy, Component, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { nextFrame } from '@openng/optimus-ui-utils';
import { Base } from '@openng/optimus-ui/base';
import { provideOptimus } from '@openng/optimus-ui/config';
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
});

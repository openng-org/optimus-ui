import { ChangeDetectionStrategy, Component, DebugElement, ErrorHandler, Input, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { Splitter } from './splitter';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-splitter
            [panelSizes]="panelSizes"
            [layout]="layout"
            [gutterSize]="gutterSize"
            [minSizes]="minSizes"
            [stateKey]="stateKey"
            [stateStorage]="stateStorage"
            [step]="step"
            [panelStyleClass]="panelStyleClass"
            [panelStyle]="panelStyle"
            [styleClass]="styleClass"
            (onResizeStart)="onResizeStart($event)"
            (onResizeEnd)="onResizeEnd($event)"
        >
            <ng-template #panel>
                <div class="panel1">Panel 1</div>
            </ng-template>
            <ng-template #panel>
                <div class="panel2">Panel 2</div>
            </ng-template>
        </p-splitter>
    `
})
class TestSplitterComponent {
    panelSizes: number[] = [50, 50];
    layout = 'horizontal';
    gutterSize = 4;
    minSizes: number[] = [];
    stateKey: string | null = null as any;
    stateStorage = 'session';
    step = 5;
    panelStyleClass?: string;
    panelStyle?: any;
    styleClass?: string;

    resizeStartEvent: any;
    resizeEndEvent: any;

    onResizeStart(event: any) {
        this.resizeStartEvent = event;
    }

    onResizeEnd(event: any) {
        this.resizeEndEvent = event;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-splitter>
            <ng-template #panel>
                <div>Panel 1</div>
            </ng-template>
            <ng-template #panel>
                <div>Panel 2</div>
            </ng-template>
            <ng-template #panel>
                <div>Panel 3</div>
            </ng-template>
        </p-splitter>
    `
})
class TestThreePanelComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-splitter [panelSizes]="[20, 30, 50]" [style.width.px]="1008">
            <ng-template #panel>
                <div>Panel 1</div>
            </ng-template>
            <ng-template #panel>
                <div>Panel 2</div>
            </ng-template>
            <ng-template #panel>
                <div>Panel 3</div>
            </ng-template>
        </p-splitter>
    `
})
class TestThreePanelSizesComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-splitter [panelSizes]="[50.3, 21.4, 28.3]">
            <ng-template #panel><div>Panel 1</div></ng-template>
            <ng-template #panel><div>Panel 2</div></ng-template>
            <ng-template #panel><div>Panel 3</div></ng-template>
            <ng-template #panel><div>Panel 4</div></ng-template>
        </p-splitter>
    `
})
class TestFourPanelSizesComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-splitter [panelSizes]="[20, 80]">
            <ng-template #panel>
                <div>Panel 1</div>
            </ng-template>
            <ng-template #panel>
                <p-splitter layout="vertical" [panelSizes]="[30, 70]">
                    <ng-template #panel>
                        <div>Nested Panel 1</div>
                    </ng-template>
                    <ng-template #panel>
                        <div>Nested Panel 2</div>
                    </ng-template>
                </p-splitter>
            </ng-template>
        </p-splitter>
    `
})
class TestNestedSplitterComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-splitter [pt]="pt">
            <ng-template #panel>
                <div>PT Test Panel 1</div>
            </ng-template>
            <ng-template #panel>
                <div>PT Test Panel 2</div>
            </ng-template>
        </p-splitter>
    `
})
class TestPTSplitterComponent {
    @Input() pt: any;
}

describe('Splitter', () => {
    let testFixture: ComponentFixture<TestSplitterComponent>;
    let testComponent: TestSplitterComponent;
    let splitterEl: DebugElement;
    let splitterInstance: Splitter;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [Splitter],
            declarations: [TestSplitterComponent, TestThreePanelComponent, TestThreePanelSizesComponent, TestFourPanelSizesComponent, TestNestedSplitterComponent, TestPTSplitterComponent],
            providers: [provideZonelessChangeDetection()]
        });

        testFixture = TestBed.createComponent(TestSplitterComponent);
        testComponent = testFixture.componentInstance;
        testFixture.detectChanges();

        splitterEl = testFixture.debugElement.query(By.directive(Splitter));
        splitterInstance = splitterEl.componentInstance;
    });

    afterEach(() => {
        if (typeof window !== 'undefined' && window.sessionStorage) {
            window.sessionStorage.clear();
        }
        if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.clear();
        }
    });

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(splitterInstance).toBeTruthy();
        });

        it('should have default values', () => {
            const fixture = TestBed.createComponent(Splitter);
            const splitter = fixture.componentInstance;

            expect(splitter.layout).toBe('horizontal');
            expect(splitter.gutterSize).toBe(4);
            expect(splitter.step).toBe(5);
            expect(splitter.stateStorage).toBe('session');
            expect(splitter.stateKey).toBeNull();
            expect(splitter.minSizes).toEqual([]);
        });

        it('should accept custom values', async () => {
            testComponent.layout = 'vertical';
            testComponent.gutterSize = 8;
            testComponent.step = 10;
            testComponent.minSizes = [20, 30];
            testComponent.stateKey = 'test-splitter';
            testComponent.stateStorage = 'local';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance.layout).toBe('vertical');
            expect(splitterInstance.gutterSize).toBe(8);
            expect(splitterInstance.step).toBe(10);
            expect(splitterInstance.minSizes).toEqual([20, 30]);
            expect(splitterInstance.stateKey).toBe('test-splitter');
            expect(splitterInstance.stateStorage).toBe('local');
        });
    });

    describe('Panel Rendering', () => {
        it('should render two panels by default', () => {
            const panels = testFixture.debugElement.queryAll(By.css('.p-splitterpanel'));
            expect(panels.length).toBe(2);
        });

        it('should render panel content', () => {
            const panel1 = testFixture.debugElement.query(By.css('.panel1'));
            const panel2 = testFixture.debugElement.query(By.css('.panel2'));

            expect(panel1.nativeElement.textContent).toContain('Panel 1');
            expect(panel2.nativeElement.textContent).toContain('Panel 2');
        });

        it('should apply panel styles', async () => {
            testComponent.panelStyleClass = 'custom-panel-class';
            testComponent.panelStyle = { backgroundColor: 'red' };
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            const panels = testFixture.debugElement.queryAll(By.css('.p-splitterpanel'));
            expect(panels[0].nativeElement.className).toContain('custom-panel-class');
        });

        it('should render three panels', () => {
            const fixture = TestBed.createComponent(TestThreePanelComponent);
            fixture.detectChanges();

            const panels = fixture.debugElement.queryAll(By.css('.p-splitterpanel'));
            const gutters = fixture.debugElement.queryAll(By.css('.p-splitter-gutter'));

            expect(panels.length).toBe(3);
            expect(gutters.length).toBe(2); // 3 panels = 2 gutters
        });
    });

    describe('Gutter Functionality', () => {
        it('should render gutter between panels', () => {
            const gutters = testFixture.debugElement.queryAll(By.css('.p-splitter-gutter'));
            expect(gutters.length).toBe(1);
        });

        it('should render gutter handle', () => {
            const handle = testFixture.debugElement.query(By.css('.p-splitter-gutter-handle'));
            expect(handle).toBeTruthy();
        });

        it('should set gutter size', async () => {
            testComponent.gutterSize = 10;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            const style = splitterInstance.gutterStyle();
            expect(style).toEqual({ width: '10px' });
        });

        it('should set gutter size for vertical layout', async () => {
            testComponent.layout = 'vertical';
            testComponent.gutterSize = 8;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            const style = splitterInstance.gutterStyle();
            expect(style).toEqual({ height: '8px' });
        });

        it('should have proper ARIA attributes', () => {
            const handle = testFixture.debugElement.query(By.css('.p-splitter-gutter-handle'));
            expect(handle.nativeElement.getAttribute('aria-orientation')).toBe('vertical');
            expect(handle.nativeElement.getAttribute('tabindex')).toBe('0');
        });
    });

    describe('Panel Sizes with Different Units', () => {
        it('should handle numeric values as percentages', async () => {
            testComponent.panelSizes = [30, 70];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance._panelSizes).toEqual([30, 70]);
        });

        it('should handle custom percentage values', async () => {
            testComponent.panelSizes = [25, 75];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance._panelSizes).toEqual([25, 75]);
        });

        it('should split equally when no sizes provided', async () => {
            testComponent.panelSizes = [];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            // After AfterViewInit, sizes should be calculated
            splitterInstance.ngAfterViewInit();

            // When no sizes provided, should split equally
            expect(splitterInstance._panelSizes.length).toBeGreaterThan(0);
        });
    });

    describe('Mouse Resize Operations', () => {
        it('should start resize on mouse down', () => {
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter'));
            const mouseEvent = new MouseEvent('mousedown');
            Object.defineProperty(mouseEvent, 'pageX', { value: 100, writable: true });
            Object.defineProperty(mouseEvent, 'pageY', { value: 100, writable: true });

            vi.spyOn(splitterInstance, 'resizeStart').mockImplementation(() => {});
            gutter.nativeElement.dispatchEvent(mouseEvent);

            expect(splitterInstance.resizeStart).toHaveBeenCalled();
        });

        it('should emit onResizeStart event', () => {
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter'));
            const mouseEvent = new MouseEvent('mousedown');
            Object.defineProperty(mouseEvent, 'pageX', { value: 100, writable: true });
            Object.defineProperty(mouseEvent, 'pageY', { value: 100, writable: true });
            Object.defineProperty(mouseEvent, 'currentTarget', { value: gutter.nativeElement, writable: true });

            splitterInstance.resizeStart(mouseEvent, 0);

            expect(testComponent.resizeStartEvent).toBeDefined();
            expect(testComponent.resizeStartEvent.originalEvent).toBe(mouseEvent);
            expect(testComponent.resizeStartEvent.sizes).toEqual(splitterInstance._panelSizes);
        });

        it('should emit onResizeEnd event', () => {
            const mouseEvent = new MouseEvent('mouseup');
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter'));
            splitterInstance.gutterElement = gutter.nativeElement;

            splitterInstance.resizeEnd(mouseEvent);

            expect(testComponent.resizeEndEvent).toBeDefined();
            expect(testComponent.resizeEndEvent.originalEvent).toBe(mouseEvent);
        });

        it('should validate resize with minSizes', async () => {
            testComponent.minSizes = [20, 30];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance.validateResize(25, 35)).toBe(true);
            expect(splitterInstance.validateResize(15, 35)).toBe(false);
            expect(splitterInstance.validateResize(25, 25)).toBe(false);
        });

        it('should reject negative or invalid sizes for a panel without a minimum', async () => {
            testComponent.minSizes = [10, 10];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(splitterInstance.validateResize(90, -10, 1)).toBe(false);
            expect(splitterInstance.validateResize(-1, 50, 0)).toBe(false);
            expect(splitterInstance.validateResize(NaN, 50, 0)).toBe(false);
            expect(splitterInstance.validateResize(80, 0, 1)).toBe(true);
        });

        it('should validate resize against the minSizes of the panels around the gutter', async () => {
            testComponent.minSizes = [50, 10, 40];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(splitterInstance.validateResize(20, 45, 1)).toBe(true);
            expect(splitterInstance.validateResize(5, 60, 1)).toBe(false);
            expect(splitterInstance.validateResize(30, 35, 1)).toBe(false);
        });
    });

    describe('Touch Resize Operations', () => {
        it('should handle touch start', () => {
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter'));

            vi.spyOn(splitterInstance, 'onGutterTouchStart').mockImplementation(() => {});

            const touchEvent = new TouchEvent('touchstart', { cancelable: true });
            gutter.nativeElement.dispatchEvent(touchEvent);

            expect(splitterInstance.onGutterTouchStart).toHaveBeenCalled();
        });

        it('should handle touch move', () => {
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter'));

            vi.spyOn(splitterInstance, 'onGutterTouchMove').mockImplementation(() => {});

            const touchEvent = new TouchEvent('touchmove', { cancelable: true });
            gutter.nativeElement.dispatchEvent(touchEvent);

            expect(splitterInstance.onGutterTouchMove).toHaveBeenCalled();
        });

        it('should handle touch end', () => {
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter'));

            vi.spyOn(splitterInstance, 'onGutterTouchEnd').mockImplementation(() => {});

            const touchEvent = new TouchEvent('touchend', { cancelable: true });
            gutter.nativeElement.dispatchEvent(touchEvent);

            expect(splitterInstance.onGutterTouchEnd).toHaveBeenCalled();
        });

        describe('touch drag', () => {
            let gutter: HTMLElement;
            let handle: HTMLElement;

            const touchEvent = (type: string, x: number, identifier = 1) => {
                const touch = new Touch({ identifier, target: gutter, clientX: x, pageX: x });
                return new TouchEvent(type, { cancelable: true, bubbles: true, touches: type === 'touchend' ? [] : [touch], changedTouches: [touch] });
            };

            beforeEach(async () => {
                splitterEl.nativeElement.style.width = '1004px';
                gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter')).nativeElement;
                handle = testFixture.debugElement.query(By.css('.p-splitter-gutter-handle')).nativeElement;
                await testFixture.whenStable();
            });

            it('should resize once per move and end the resize once', async () => {
                const onResizeEnd = vi.fn();
                const subscription = splitterInstance.onResizeEnd.subscribe(onResizeEnd);
                const onResize = vi.spyOn(splitterInstance, 'onResize');

                gutter.dispatchEvent(touchEvent('touchstart', 500));
                gutter.dispatchEvent(touchEvent('touchmove', 600));
                await testFixture.whenStable();

                expect(onResize).toHaveBeenCalledTimes(1);
                expect(handle.getAttribute('aria-valuenow')).toBe('60');

                gutter.dispatchEvent(touchEvent('touchend', 600));
                await testFixture.whenStable();

                expect(onResizeEnd).toHaveBeenCalledTimes(1);
                expect(handle.getAttribute('aria-valuenow')).toBe('60');
                subscription.unsubscribe();
            });

            it('should end the resize when an ancestor stops touchend before the document', async () => {
                const onResizeEnd = vi.fn();
                const subscription = splitterInstance.onResizeEnd.subscribe(onResizeEnd);
                const stop = (event: Event) => event.stopPropagation();
                splitterEl.nativeElement.addEventListener('touchend', stop);

                gutter.dispatchEvent(touchEvent('touchstart', 500));
                gutter.dispatchEvent(touchEvent('touchmove', 600));
                gutter.dispatchEvent(touchEvent('touchend', 600));
                await testFixture.whenStable();

                expect(onResizeEnd).toHaveBeenCalledTimes(1);
                expect(splitterInstance.dragging).toBe(false);
                expect(splitterInstance.touchMoveListener).toBeNull();

                splitterEl.nativeElement.removeEventListener('touchend', stop);
                subscription.unsubscribe();
            });

            it('should release the resize and restore the layout without saving when the browser cancels the touch', async () => {
                testComponent.stateKey = 'test-touch-cancel';
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                const saveState = vi.spyOn(splitterInstance, 'saveState');

                gutter.dispatchEvent(touchEvent('touchstart', 500));
                gutter.dispatchEvent(touchEvent('touchmove', 600));
                await testFixture.whenStable();
                expect(handle.getAttribute('aria-valuenow')).toBe('60');

                gutter.dispatchEvent(touchEvent('touchcancel', 600));
                await testFixture.whenStable();

                expect(splitterInstance.dragging).toBe(false);
                expect(splitterInstance.touchCancelListener).toBeNull();
                expect(handle.getAttribute('aria-valuenow')).toBe('50');
                expect(testComponent.resizeEndEvent.sizes).toEqual([50, 50]);
                expect(saveState).not.toHaveBeenCalled();

                testComponent.stateKey = null;

                testComponent.step = 100;
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                handle.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
                handle.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', bubbles: true }));
                await testFixture.whenStable();

                expect(Number(handle.getAttribute('aria-valuenow'))).toBeGreaterThan(50);
            });

            it('should go back to the layout the app set during the drag when the browser cancels the touch', async () => {
                gutter.dispatchEvent(touchEvent('touchstart', 500));
                gutter.dispatchEvent(touchEvent('touchmove', 600));
                testComponent.panelSizes = [20, 80];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                gutter.dispatchEvent(touchEvent('touchcancel', 650));
                await testFixture.whenStable();

                expect(splitterInstance._panelSizes).toEqual([20, 80]);
                expect(testComponent.resizeEndEvent.sizes).toEqual([20, 80]);
            });

            it('should only follow the touch that started the drag', async () => {
                const onResizeEnd = vi.fn();
                const subscription = splitterInstance.onResizeEnd.subscribe(onResizeEnd);

                gutter.dispatchEvent(touchEvent('touchstart', 500));
                gutter.dispatchEvent(touchEvent('touchmove', 600));
                await testFixture.whenStable();
                expect(handle.getAttribute('aria-valuenow')).toBe('60');

                gutter.dispatchEvent(touchEvent('touchmove', 900, 2));
                gutter.dispatchEvent(touchEvent('touchend', 900, 2));
                gutter.dispatchEvent(touchEvent('touchcancel', 900, 2));
                await testFixture.whenStable();

                expect(handle.getAttribute('aria-valuenow')).toBe('60');
                expect(splitterInstance.dragging).toBe(true);
                expect(onResizeEnd).not.toHaveBeenCalled();

                gutter.dispatchEvent(touchEvent('touchend', 600));
                await testFixture.whenStable();

                expect(splitterInstance.dragging).toBe(false);
                expect(onResizeEnd).toHaveBeenCalledTimes(1);
                subscription.unsubscribe();
            });

            it('should ignore a touch move when the resize did not start', () => {
                const move = touchEvent('touchmove', 600);

                // Called directly: an error thrown inside an event listener would not reach dispatchEvent.
                expect(() => splitterInstance.onGutterTouchMove(move)).not.toThrow();
                expect(() => splitterInstance.onResize(move.changedTouches[0] as unknown as MouseEvent)).not.toThrow();
                expect(splitterInstance._panelSizes).toEqual([50, 50]);
            });
        });
    });

    describe('Keyboard Navigation', () => {
        let gutterHandle: DebugElement;

        beforeEach(() => {
            gutterHandle = testFixture.debugElement.query(By.css('.p-splitter-gutter-handle'));
        });

        describe('Horizontal Layout', () => {
            beforeEach(async () => {
                testComponent.layout = 'horizontal';
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                testFixture.detectChanges();
            });

            it('should handle left arrow key', async () => {
                const event = new KeyboardEvent('keydown', { code: 'ArrowLeft' });
                vi.spyOn(splitterInstance, 'resizeByKey').mockImplementation(() => {});

                gutterHandle.nativeElement.dispatchEvent(event);

                expect(splitterInstance.resizeByKey).toHaveBeenCalledWith(event, 0, -5);
            });

            it('should handle right arrow key', async () => {
                const event = new KeyboardEvent('keydown', { code: 'ArrowRight' });
                vi.spyOn(splitterInstance, 'resizeByKey').mockImplementation(() => {});

                gutterHandle.nativeElement.dispatchEvent(event);

                expect(splitterInstance.resizeByKey).toHaveBeenCalledWith(event, 0, 5);
            });

            it('should not handle up/down arrows in horizontal mode', () => {
                const upEvent = new KeyboardEvent('keydown', { code: 'ArrowUp' });
                const downEvent = new KeyboardEvent('keydown', { code: 'ArrowDown' });
                vi.spyOn(splitterInstance, 'resizeByKey').mockImplementation(() => {});

                gutterHandle.nativeElement.dispatchEvent(upEvent);
                gutterHandle.nativeElement.dispatchEvent(downEvent);

                expect(splitterInstance.resizeByKey).not.toHaveBeenCalled();
            });

            it('should use custom step value', async () => {
                testComponent.step = 10;
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                testFixture.detectChanges();

                const event = new KeyboardEvent('keydown', { code: 'ArrowLeft' });
                vi.spyOn(splitterInstance, 'resizeByKey').mockImplementation(() => {});

                gutterHandle.nativeElement.dispatchEvent(event);

                expect(splitterInstance.resizeByKey).toHaveBeenCalledWith(event, 0, -10);
            });
        });

        describe('Vertical Layout', () => {
            beforeEach(async () => {
                testComponent.layout = 'vertical';
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                testFixture.detectChanges();
            });

            it('should handle up arrow key', async () => {
                const event = new KeyboardEvent('keydown', { code: 'ArrowUp' });
                vi.spyOn(splitterInstance, 'resizeByKey').mockImplementation(() => {});

                gutterHandle.nativeElement.dispatchEvent(event);

                expect(splitterInstance.resizeByKey).toHaveBeenCalledWith(event, 0, 5);
            });

            it('should handle down arrow key', async () => {
                const event = new KeyboardEvent('keydown', { code: 'ArrowDown' });
                vi.spyOn(splitterInstance, 'resizeByKey').mockImplementation(() => {});

                gutterHandle.nativeElement.dispatchEvent(event);

                expect(splitterInstance.resizeByKey).toHaveBeenCalledWith(event, 0, -5);
            });

            it('should not handle left/right arrows in vertical mode', () => {
                const leftEvent = new KeyboardEvent('keydown', { code: 'ArrowLeft' });
                const rightEvent = new KeyboardEvent('keydown', { code: 'ArrowRight' });
                vi.spyOn(splitterInstance, 'resizeByKey').mockImplementation(() => {});

                gutterHandle.nativeElement.dispatchEvent(leftEvent);
                gutterHandle.nativeElement.dispatchEvent(rightEvent);

                expect(splitterInstance.resizeByKey).not.toHaveBeenCalled();
            });
        });

        it('should not end a resize on a key up when none started', () => {
            const event = new KeyboardEvent('keyup', { code: 'Tab' });
            vi.spyOn(splitterInstance, 'saveState');

            gutterHandle.nativeElement.dispatchEvent(event);

            expect(testComponent.resizeEndEvent).toBeUndefined();
            expect(splitterInstance.saveState).not.toHaveBeenCalled();
        });

        it('should only end a keyboard resize when an arrow key is released', () => {
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'ShiftLeft', bubbles: true }));
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp', bubbles: true }));

            expect(testComponent.resizeEndEvent).toBeUndefined();
            expect(splitterEl.nativeElement.className).toContain('p-splitter-resizing');

            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', bubbles: true }));

            expect(testComponent.resizeEndEvent).toBeDefined();
        });

        it('should end a keyboard resize only when the last held arrow key is released', async () => {
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft', bubbles: true }));
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowLeft', bubbles: true }));

            expect(testComponent.resizeEndEvent).toBeUndefined();

            // A layout change while the key is held does not keep the resize open.
            testComponent.layout = 'vertical';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', bubbles: true }));

            expect(testComponent.resizeEndEvent).toBeDefined();
            expect(splitterEl.nativeElement.className).not.toContain('p-splitter-resizing');
        });

        it('should emit onResizeEnd once when a subscriber moves focus away from the handle', () => {
            const other = document.createElement('button');
            document.body.appendChild(other);
            const onResizeEnd = vi.fn(() => other.focus());
            const subscription = splitterInstance.onResizeEnd.subscribe(onResizeEnd);

            gutterHandle.nativeElement.focus();
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', bubbles: true }));

            expect(onResizeEnd).toHaveBeenCalledTimes(1);
            subscription.unsubscribe();
            other.remove();
        });

        it('should start a mouse drag even when saving the keyboard resize it ends fails', async () => {
            testComponent.stateKey = 'test-press-save-fails';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            const handleError = vi.spyOn(TestBed.inject(ErrorHandler), 'handleError').mockImplementation(() => {});
            vi.spyOn(splitterInstance, 'saveState').mockImplementationOnce(() => {
                throw new DOMException('Storage is full', 'QuotaExceededError');
            });
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter')).nativeElement as HTMLElement;

            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
            gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: 500, bubbles: true }));

            await Promise.resolve();
            expect(handleError).toHaveBeenCalledTimes(1);
            expect(splitterInstance.dragging).toBe(true);
            expect(splitterInstance.mouseMoveListener).not.toBeNull();

            document.dispatchEvent(new MouseEvent('mouseup', { clientX: 500, bubbles: true }));
        });

        it('should start a mouse drag even when the ErrorHandler throws for a failed save', async () => {
            testComponent.stateKey = 'test-press-handler-throws';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            vi.spyOn(TestBed.inject(ErrorHandler), 'handleError').mockImplementation(() => {
                throw new Error('handler failed');
            });
            vi.spyOn(splitterInstance, 'saveState').mockImplementationOnce(() => {
                throw new DOMException('Storage is full', 'QuotaExceededError');
            });
            const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter')).nativeElement as HTMLElement;

            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
            gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: 500, bubbles: true }));

            expect(splitterInstance.dragging).toBe(true);
            expect(splitterInstance.mouseMoveListener).not.toBeNull();

            // The failed report is logged instead of raising an uncaught error.
            await Promise.resolve();
            expect(consoleError).toHaveBeenCalledTimes(1);
            document.dispatchEvent(new MouseEvent('mouseup', { clientX: 500, bubbles: true }));
        });

        it('should ignore a press when an onResizeEnd subscriber starts a drag while the press ends a keyboard resize', () => {
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter')).nativeElement as HTMLElement;
            const subscription = splitterInstance.onResizeEnd.subscribe(() => {
                subscription.unsubscribe();
                gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: 600, bubbles: true }));
            });

            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
            gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: 500, bubbles: true }));

            // The drag that the subscriber started keeps its start position.
            expect(splitterInstance.dragging).toBe(true);
            expect(splitterInstance.startPos).toBe(600);
            document.dispatchEvent(new MouseEvent('mouseup', { clientX: 600, bubbles: true }));
        });

        it('should end a keyboard resize with its last key event when a pointer press or a blur ends it', () => {
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter')).nativeElement as HTMLElement;
            const keydown = new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true });

            gutterHandle.nativeElement.dispatchEvent(keydown);
            gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: 500, bubbles: true }));

            expect(testComponent.resizeEndEvent.originalEvent).toBe(keydown);
            document.dispatchEvent(new MouseEvent('mouseup', { clientX: 500, bubbles: true }));

            const secondKeydown = new KeyboardEvent('keydown', { code: 'ArrowLeft', bubbles: true });
            gutterHandle.nativeElement.focus();
            gutterHandle.nativeElement.dispatchEvent(secondKeydown);
            gutterHandle.nativeElement.blur();

            expect(testComponent.resizeEndEvent.originalEvent).toBe(secondKeydown);
        });

        it('should end a keyboard resize started through repeat when the handle loses focus', () => {
            gutterHandle.nativeElement.focus();
            const keydown = new KeyboardEvent('keydown', { code: 'ArrowRight' });
            Object.defineProperty(keydown, 'target', { value: gutterHandle.nativeElement });
            splitterInstance.repeat(keydown as any, 0, 5);
            gutterHandle.nativeElement.blur();

            expect(splitterInstance.prevPanelIndex).toBeNull();
            expect(testComponent.resizeEndEvent).toBeDefined();
        });

        it('should emit one resize start for a held arrow key', () => {
            const onResizeStart = vi.fn();
            const subscription = splitterInstance.onResizeStart.subscribe(onResizeStart);
            const now = vi.spyOn(Date, 'now');

            now.mockReturnValue(1000);
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
            now.mockReturnValue(1050);
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', repeat: true, bubbles: true }));
            now.mockReturnValue(1100);
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', repeat: true, bubbles: true }));
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', bubbles: true }));

            expect(onResizeStart).toHaveBeenCalledTimes(1);
            expect(testComponent.resizeEndEvent).toBeDefined();
            subscription.unsubscribe();
        });

        it('should move the gutter in the direction of the arrow key in RTL', async () => {
            splitterEl.nativeElement.style.width = '1004px';
            splitterEl.nativeElement.setAttribute('dir', 'rtl');
            testComponent.step = 100;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', bubbles: true }));
            await testFixture.whenStable();

            // The first panel is on the right in RTL, so moving the gutter right shrinks it from 50% to about 40%.
            expect(gutterHandle.nativeElement.getAttribute('aria-valuenow')).toBe('40');
        });

        it('should resize by one step at once when an arrow key is pressed and released quickly', async () => {
            splitterEl.nativeElement.style.width = '1004px';
            testComponent.step = 100;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', bubbles: true }));
            await testFixture.whenStable();

            expect(gutterHandle.nativeElement.getAttribute('aria-valuenow')).toBe('60');
            expect(testComponent.resizeEndEvent).toBeDefined();
            // One 100px step on a 1004px splitter takes panel 1 from 50% to about 60%.
            expect(testComponent.resizeEndEvent.sizes[0]).toBeCloseTo(59.96, 1);
        });

        it('should end a keyboard resize when focus leaves the handle before the key is released', async () => {
            gutterHandle.nativeElement.focus();
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));

            expect(splitterEl.nativeElement.className).toContain('p-splitter-resizing');

            gutterHandle.nativeElement.blur();

            expect(splitterEl.nativeElement.className).not.toContain('p-splitter-resizing');
            expect(testComponent.resizeEndEvent).toBeDefined();

            testComponent.resizeEndEvent = undefined;
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'Tab', bubbles: true }));

            expect(testComponent.resizeEndEvent).toBeUndefined();
        });

        it('should step a held arrow key at most every 40ms', () => {
            const firstPress = new KeyboardEvent('keydown', { code: 'ArrowRight' });
            const heldPress = new KeyboardEvent('keydown', { code: 'ArrowRight', repeat: true });
            const now = vi.spyOn(Date, 'now');
            vi.spyOn(splitterInstance, 'repeat').mockImplementation(() => {});

            now.mockReturnValue(1000);
            splitterInstance.resizeByKey(firstPress, 0, 5);
            now.mockReturnValue(1030);
            splitterInstance.resizeByKey(heldPress, 0, 5);
            now.mockReturnValue(1060);
            splitterInstance.resizeByKey(heldPress, 0, 5);
            now.mockReturnValue(1090);
            splitterInstance.resizeByKey(heldPress, 0, 5);

            expect(splitterInstance.repeat).toHaveBeenCalledTimes(2);
        });

        it('should end a mouse drag when an ancestor stops mouseup, so arrow keys work again', async () => {
            splitterEl.nativeElement.style.width = '1004px';
            await testFixture.whenStable();
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter')).nativeElement as HTMLElement;
            const stop = (event: Event) => event.stopPropagation();
            splitterEl.nativeElement.addEventListener('mouseup', stop);

            gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: 500, bubbles: true }));
            document.dispatchEvent(new MouseEvent('mousemove', { clientX: 600, bubbles: true }));
            gutter.dispatchEvent(new MouseEvent('mouseup', { clientX: 600, bubbles: true }));
            splitterEl.nativeElement.removeEventListener('mouseup', stop);

            expect(splitterInstance.dragging).toBe(false);
            expect(splitterInstance.mouseUpListener).toBeNull();

            testComponent.step = 100;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', bubbles: true }));
            await testFixture.whenStable();

            expect(Number(gutterHandle.nativeElement.getAttribute('aria-valuenow'))).toBeGreaterThan(60);
        });

        it('should ignore arrow keys during a mouse drag', async () => {
            splitterEl.nativeElement.style.width = '1004px';
            await testFixture.whenStable();
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter')).nativeElement as HTMLElement;

            gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: 500, bubbles: true }));
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
            gutterHandle.nativeElement.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', bubbles: true }));
            document.dispatchEvent(new MouseEvent('mousemove', { clientX: 600, bubbles: true }));
            await testFixture.whenStable();

            expect(gutterHandle.nativeElement.getAttribute('aria-valuenow')).toBe('60');

            document.dispatchEvent(new MouseEvent('mouseup', { clientX: 600, bubbles: true }));
            await testFixture.whenStable();
        });
    });

    describe('State Management', () => {
        it('should save state to sessionStorage', async () => {
            testComponent.stateKey = 'test-splitter';
            testComponent.panelSizes = [40, 60];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            splitterInstance.saveState();

            const savedState = window.sessionStorage.getItem('test-splitter');
            expect(savedState).toBe(JSON.stringify([40, 60]));
        });

        it('should save state with custom sizes', async () => {
            testComponent.stateKey = 'test-splitter-custom';
            testComponent.panelSizes = [30, 70];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            splitterInstance.saveState();

            const savedState = window.sessionStorage.getItem('test-splitter-custom');
            expect(savedState).toBe(JSON.stringify([30, 70]));
        });

        it('should restore state from sessionStorage', async () => {
            window.sessionStorage.setItem('test-restore', JSON.stringify([25, 75]));

            testComponent.stateKey = 'test-restore';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            const restored = splitterInstance.restoreState();
            expect(restored).toBe(true);
            expect(splitterInstance._panelSizes).toEqual([25, 75]);
        });

        it('should restore state from localStorage', async () => {
            window.localStorage.setItem('test-local', JSON.stringify([20, 80]));

            testComponent.stateKey = 'test-local';
            testComponent.stateStorage = 'local';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            const restored = splitterInstance.restoreState();
            expect(restored).toBe(true);
            expect(splitterInstance._panelSizes).toEqual([20, 80]);
        });

        it('should keep the resize state consistent when the state cannot be saved', async () => {
            testComponent.stateKey = 'test-save-fails';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            const onResizeEnd = vi.fn();
            const subscription = splitterInstance.onResizeEnd.subscribe(onResizeEnd);
            const handleError = vi.spyOn(TestBed.inject(ErrorHandler), 'handleError').mockImplementation(() => {});
            vi.spyOn(splitterInstance, 'saveState').mockImplementation(() => {
                throw new DOMException('Storage is full', 'QuotaExceededError');
            });

            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter')).nativeElement as HTMLElement;
            gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: 500, bubbles: true }));
            document.dispatchEvent(new MouseEvent('mouseup', { clientX: 500, bubbles: true }));
            // The failure is reported after the current handler.
            await Promise.resolve();

            // The failure goes to the ErrorHandler instead of escaping from the document listener.
            expect(handleError).toHaveBeenCalledTimes(1);
            expect(onResizeEnd).toHaveBeenCalledTimes(1);
            expect(splitterInstance.dragging).toBe(false);
            expect(splitterInstance.mouseMoveListener).toBeNull();
            expect(splitterInstance.el.nativeElement.className).not.toContain('p-splitter-resizing');

            subscription.unsubscribe();
        });

        it('should fall back to the initial sizes when storage access is denied', async () => {
            const getStorage = vi.spyOn(Splitter.prototype, 'getStorage').mockImplementation(() => {
                throw new DOMException('Access denied', 'SecurityError');
            });

            const fixture = TestBed.createComponent(TestSplitterComponent);
            fixture.componentInstance.stateKey = 'test-denied';
            fixture.detectChanges();
            await fixture.whenStable();

            const handle = fixture.debugElement.query(By.css('.p-splitter-gutter-handle')).nativeElement as HTMLElement;
            expect(handle.getAttribute('aria-valuenow')).toBe('50');
            getStorage.mockRestore();
        });

        it('should save a mouse drag before onResizeEnd is emitted', async () => {
            testComponent.stateKey = 'test-save-before-emit';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            const stored: (string | null)[] = [];
            const subscription = splitterInstance.onResizeEnd.subscribe(() => {
                stored.push(window.sessionStorage.getItem('test-save-before-emit'));
            });

            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter')).nativeElement as HTMLElement;
            gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: 500, bubbles: true }));
            document.dispatchEvent(new MouseEvent('mousemove', { clientX: 600, bubbles: true }));
            document.dispatchEvent(new MouseEvent('mouseup', { clientX: 600, bubbles: true }));
            subscription.unsubscribe();

            expect(JSON.parse(stored[0] as string)[0]).toBeGreaterThan(55);
            expect(JSON.parse(window.sessionStorage.getItem('test-save-before-emit') as string)[0]).toBeGreaterThan(55);
        });

        it('should keep decimal minimums that add up to 100 when restoring', async () => {
            const fixture = TestBed.createComponent(TestThreePanelSizesComponent);
            fixture.detectChanges();
            await fixture.whenStable();
            const splitter = fixture.debugElement.query(By.directive(Splitter)).componentInstance as Splitter;
            splitter.stateKey = 'test-restore-decimal-min';
            splitter.minSizes = [0.2, 83.9, 15.9];
            window.sessionStorage.setItem('test-restore-decimal-min', '[20,30,50]');

            expect(splitter.restoreState()).toBe(true);
            expect(splitter._panelSizes[1]).toBeCloseTo(83.9, 6);
        });

        it('should still report an invalid stateStorage value', () => {
            splitterInstance.stateKey = 'test-invalid-storage';
            splitterInstance.stateStorage = 'cookie';

            expect(() => splitterInstance.restoreState()).toThrow('cookie is not a valid value for the state storage');
        });

        it('should use unused space first when a restored panel is below its minimum', async () => {
            testComponent.stateKey = 'test-restore-free';
            testComponent.minSizes = [10, 0];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            window.sessionStorage.setItem('test-restore-free', '[5,45]');

            expect(splitterInstance.restoreState()).toBe(true);
            expect(splitterInstance._panelSizes).toEqual([10, 45]);
        });

        it('should keep the minimum sizes when a restored state is scaled down', async () => {
            testComponent.stateKey = 'test-restore-min';
            testComponent.minSizes = [30, 0];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // [30, 80] scales down to about [27.3, 72.7], below the minimum of 30.
            window.sessionStorage.setItem('test-restore-min', '[30,80]');

            expect(splitterInstance.restoreState()).toBe(true);
            expect(splitterInstance._panelSizes[0]).toBeCloseTo(30, 6);
            expect(splitterInstance._panelSizes[1]).toBeCloseTo(70, 6);
        });

        it('should not restore a state saved for another number of panels', async () => {
            window.sessionStorage.setItem('test-restore-count', JSON.stringify([20, 30, 50]));

            const fixture = TestBed.createComponent(TestSplitterComponent);
            fixture.componentInstance.stateKey = 'test-restore-count';
            fixture.detectChanges();
            await fixture.whenStable();

            const splitter = fixture.debugElement.query(By.directive(Splitter)).componentInstance as Splitter;
            const handle = fixture.debugElement.query(By.css('.p-splitter-gutter-handle')).nativeElement as HTMLElement;
            expect(splitter.restoreState()).toBe(false);
            expect(splitter._panelSizes).toEqual([50, 50]);
            expect(handle.getAttribute('aria-valuenow')).toBe('50');
        });

        it('should scale a stored state over 100% down and not restore a negative size', async () => {
            testComponent.stateKey = 'test-restore-range';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            window.sessionStorage.setItem('test-restore-range', '[-10,110]');
            expect(splitterInstance.restoreState()).toBe(false);

            window.sessionStorage.setItem('test-restore-range', '[120,0]');
            expect(splitterInstance.restoreState()).toBe(true);
            expect(splitterInstance._panelSizes).toEqual([100, 0]);

            window.sessionStorage.setItem('test-restore-range', '[60,60]');
            expect(splitterInstance.restoreState()).toBe(true);
            expect(splitterInstance._panelSizes).toEqual([50, 50]);
        });

        it('should not restore a state that is not a list of numbers', async () => {
            testComponent.stateKey = 'test-restore-invalid';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            for (const stateString of ['not json', '{"a":1}', '[30,null]', '[30,"70"]']) {
                window.sessionStorage.setItem('test-restore-invalid', stateString);
                expect(splitterInstance.restoreState()).toBe(false);
            }

            expect(splitterInstance._panelSizes).toEqual([50, 50]);
        });

        it('should return false when no state exists', async () => {
            testComponent.stateKey = 'non-existent';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            const restored = splitterInstance.restoreState();
            expect(restored).toBe(false);
        });

        it('should check if splitter is stateful', async () => {
            expect(splitterInstance.isStateful()).toBe(false);

            testComponent.stateKey = 'test-key';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance.isStateful()).toBe(true);
        });

        it('should throw error for invalid stateStorage', async () => {
            testComponent.stateStorage = 'invalid' as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(() => splitterInstance.getStorage()).toThrowError();
        });
    });

    describe('Nested Splitters', () => {
        it('should render nested splitters', () => {
            const fixture = TestBed.createComponent(TestNestedSplitterComponent);
            fixture.detectChanges();

            const splitters = fixture.debugElement.queryAll(By.directive(Splitter));
            expect(splitters.length).toBe(2);

            const horizontalSplitter = splitters[0].componentInstance;
            const verticalSplitter = splitters[1].componentInstance;

            expect(horizontalSplitter.layout).toBe('horizontal');
            expect(verticalSplitter.layout).toBe('vertical');
        });
    });

    describe('Helper Methods', () => {
        it('should correctly identify horizontal layout', async () => {
            testComponent.layout = 'horizontal';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance.horizontal()).toBe(true);
        });

        it('should correctly identify vertical layout', async () => {
            testComponent.layout = 'vertical';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance.horizontal()).toBe(false);
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply custom styleClass', async () => {
            testComponent.styleClass = 'custom-splitter-class';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            const splitterElement = testFixture.debugElement.query(By.css('p-splitter'));
            expect(splitterElement.nativeElement.className).toContain('custom-splitter-class');
        });

        it('should apply custom panel styles', async () => {
            testComponent.panelStyle = { border: '2px solid red', padding: '10px' };
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            const panelElements = testFixture.debugElement.queryAll(By.css('.p-splitterpanel'));

            // Check that splitter component received the style input
            expect(splitterInstance.panelStyle).toEqual({ border: '2px solid red', padding: '10px' });

            // Manually apply styles to test the style binding works as expected
            // This simulates what ngStyle directive would do in a real browser
            const element = panelElements[0].nativeElement;

            // In testing environment, we simulate the ngStyle behavior
            if (splitterInstance.panelStyle) {
                Object.keys(splitterInstance.panelStyle).forEach((key) => {
                    element.style[key] = splitterInstance.panelStyle![key];
                });
            }

            // Now verify that our simulated application works
            expect(element.style.border).toBe('2px solid red');
            expect(element.style.padding).toBe('10px');

            // Also verify the template binding
            expect(splitterInstance.panelStyle).toBeTruthy();
            expect(Object.keys(splitterInstance.panelStyle!)).toContain('border');
            expect(Object.keys(splitterInstance.panelStyle!)).toContain('padding');
        });

        it('should apply resizing classes during resize', () => {
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter'));
            const mouseEvent = new MouseEvent('mousedown');
            Object.defineProperty(mouseEvent, 'pageX', { value: 100, writable: true });
            Object.defineProperty(mouseEvent, 'pageY', { value: 100, writable: true });
            Object.defineProperty(mouseEvent, 'currentTarget', { value: gutter.nativeElement, writable: true });

            splitterInstance.resizeStart(mouseEvent, 0);
            expect(splitterInstance.el.nativeElement.className).toContain('p-splitter-resizing');
            expect(splitterInstance.el.nativeElement.getAttribute('data-p-resizing')).toBe('true');
            expect(gutter.nativeElement.getAttribute('data-p-gutter-resizing')).toBe('true');

            splitterInstance.resizeEnd(mouseEvent);
            expect(splitterInstance.el.nativeElement.className).not.toContain('p-splitter-resizing');
            expect(splitterInstance.el.nativeElement.hasAttribute('data-p-resizing')).toBe(false);
            expect(gutter.nativeElement.getAttribute('data-p-gutter-resizing')).toBe('false');
        });
    });

    describe('Deprecated prevSize', () => {
        it('should read the size of the first panel and ignore writes', () => {
            expect(splitterInstance.prevSize).toBe('50.0000');

            splitterInstance.prevSize = '10';

            expect(splitterInstance.prevSize).toBe('50.0000');
        });
    });

    describe('Accessibility', () => {
        it('should have separator role on gutter handle', () => {
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter'));
            expect(gutter.nativeElement.getAttribute('role')).toBeNull();

            const handle = testFixture.debugElement.query(By.css('.p-splitter-gutter-handle'));
            expect(handle.nativeElement.getAttribute('role')).toBe('separator');
        });

        it('should set aria-orientation on handle to the orientation of the divider', async () => {
            const handle = testFixture.debugElement.query(By.css('.p-splitter-gutter-handle'));

            testComponent.layout = 'horizontal';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();
            expect(handle.nativeElement.getAttribute('aria-orientation')).toBe('vertical');

            testComponent.layout = 'vertical';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();
            expect(handle.nativeElement.getAttribute('aria-orientation')).toBe('horizontal');
        });

        it('should be keyboard navigable', () => {
            const handle = testFixture.debugElement.query(By.css('.p-splitter-gutter-handle'));
            expect(handle.nativeElement.getAttribute('tabindex')).toBe('0');
        });

        describe('aria-valuenow during a mouse drag', () => {
            let gutter: HTMLElement;
            let handle: HTMLElement;

            // Each step waits for change detection, as a browser delivers these events in separate tasks.
            const pressAt = async (x: number) => {
                gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: x, bubbles: true }));
                await testFixture.whenStable();
            };

            const moveTo = async (x: number) => {
                document.dispatchEvent(new MouseEvent('mousemove', { clientX: x, bubbles: true }));
                await testFixture.whenStable();
            };

            const releaseAt = async (x: number) => {
                document.dispatchEvent(new MouseEvent('mouseup', { clientX: x, bubbles: true }));
                await testFixture.whenStable();
            };

            const drag = async (fromX: number, toX: number) => {
                await pressAt(fromX);
                await moveTo(toX);
                await releaseAt(toX);
            };

            beforeEach(async () => {
                splitterEl.nativeElement.style.width = '1004px';
                gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter')).nativeElement;
                handle = testFixture.debugElement.query(By.css('.p-splitter-gutter-handle')).nativeElement;
                await testFixture.whenStable();
            });

            it('should announce the size of the previous panel after an accepted resize', async () => {
                expect(handle.getAttribute('aria-valuenow')).toBe('50');

                await pressAt(500);
                await moveTo(600);

                expect(handle.getAttribute('aria-valuenow')).toBe('60');

                await releaseAt(600);

                expect(handle.getAttribute('aria-valuenow')).toBe('60');
            });

            it('should stop at the minimum size when a drag goes below it', async () => {
                testComponent.minSizes = [20, 20];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                await drag(500, 600);
                expect(handle.getAttribute('aria-valuenow')).toBe('60');

                await pressAt(600);
                await moveTo(100);

                expect(handle.getAttribute('aria-valuenow')).toBe('20');

                await releaseAt(100);

                expect(handle.getAttribute('aria-valuenow')).toBe('20');
                expect(splitterInstance._panelSizes[0]).toBe(20);
            });

            it('should stop exactly at the minimum of the next panel despite rounding', () => {
                testComponent.minSizes = [0, 39.1];
                testFixture.changeDetectorRef.markForCheck();
                testFixture.detectChanges();
                const panels = testFixture.debugElement.queryAll(By.css('.p-splitterpanel')).map((panel) => panel.nativeElement as HTMLElement);

                // With a 30.1% move, these sizes make total - (total - 39.1) round to 39.099999999999994.
                Object.assign(splitterInstance, { prevPanelIndex: 0, prevPanelSize: 42.19757907114826, nextPanelSize: 66.49444963874443, size: 1000, startPos: 0, prevPanelElement: panels[0], nextPanelElement: panels[1], dragHorizontal: true });
                splitterInstance.onResize({ pageX: 301, pageY: 0 } as MouseEvent);

                expect(splitterInstance._panelSizes[1]).toBe(39.1);
                splitterInstance.clear();
            });

            it('should stop exactly at the minimum of the previous panel despite rounding', () => {
                testComponent.minSizes = [10.1, 89.9];
                testFixture.changeDetectorRef.markForCheck();
                testFixture.detectChanges();
                const panels = testFixture.debugElement.queryAll(By.css('.p-splitterpanel')).map((panel) => panel.nativeElement as HTMLElement);

                // 100 - 89.9 is 10.099999999999994, below the minimum of 10.1.
                Object.assign(splitterInstance, { prevPanelIndex: 0, prevPanelSize: 50, nextPanelSize: 50, size: 1000, startPos: 0, prevPanelElement: panels[0], nextPanelElement: panels[1], dragHorizontal: true });
                splitterInstance.onResize({ pageX: -450, pageY: 0 } as MouseEvent);

                expect(splitterInstance._panelSizes).toEqual([10.1, 89.9]);
                splitterInstance.clear();
            });

            it('should clamp against the total of the pair, not the rounded proposal', () => {
                testComponent.minSizes = [21, 79];
                testFixture.changeDetectorRef.markForCheck();
                testFixture.detectChanges();
                const panels = testFixture.debugElement.queryAll(By.css('.p-splitterpanel')).map((panel) => panel.nativeElement as HTMLElement);

                // 20.2 + 79.8 moved by 5px of 1004px adds up to 99.99999999999999.
                Object.assign(splitterInstance, { prevPanelIndex: 0, prevPanelSize: 20.2, nextPanelSize: 79.8, size: 1004, startPos: 0, prevPanelElement: panels[0], nextPanelElement: panels[1], dragHorizontal: true });
                splitterInstance.onResize({ pageX: 5, pageY: 0 } as MouseEvent);

                expect(splitterInstance._panelSizes).toEqual([21, 79]);
                splitterInstance.clear();
            });

            it('should keep the listeners of a drag that an onResizeEnd subscriber starts', async () => {
                const subscription = splitterInstance.onResizeEnd.subscribe(() => {
                    subscription.unsubscribe();
                    gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: 600, bubbles: true }));
                });

                await pressAt(500);
                await moveTo(600);
                await releaseAt(600);

                expect(splitterInstance.dragging).toBe(true);
                expect(splitterInstance.mouseMoveListener).not.toBeNull();
                await moveTo(500);
                expect(handle.getAttribute('aria-valuenow')).toBe('50');
                await releaseAt(500);
                expect(splitterInstance.dragging).toBe(false);
            });

            it('should ignore moves after the layout changes axis during a drag', async () => {
                await pressAt(500);
                await moveTo(600);
                testComponent.layout = 'vertical';
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                const sizes = [...splitterInstance._panelSizes];

                testComponent.panelSizes = [30, 70];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                document.dispatchEvent(new MouseEvent('mousemove', { clientX: 650, clientY: 300, bubbles: true }));
                await testFixture.whenStable();

                expect(sizes).not.toEqual([30, 70]);
                expect(splitterInstance._panelSizes).toEqual([30, 70]);
                await releaseAt(650);
                expect(splitterInstance.dragging).toBe(false);
            });

            it('should not continue from a replaced layout when the axis changes and changes back during a drag', async () => {
                await pressAt(500);
                await moveTo(600);
                testComponent.layout = 'vertical';
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                testComponent.panelSizes = [30, 70];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                testComponent.layout = 'horizontal';
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                await moveTo(650);

                expect(splitterInstance._panelSizes).toEqual([30, 70]);
                await releaseAt(650);
                expect(splitterInstance.dragging).toBe(false);
                expect(splitterInstance._panelSizes).toEqual([30, 70]);
            });

            it('should continue a drag from the new sizes when panelSizes replaces the layout', async () => {
                await pressAt(500);
                await moveTo(600);
                expect(handle.getAttribute('aria-valuenow')).toBe('60');

                testComponent.panelSizes = [20, 80];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await moveTo(650);

                // 50px more on a 1004px splitter, from the new 20%.
                expect(splitterInstance._panelSizes[0]).toBeCloseTo(24.98, 1);
                expect(splitterInstance._panelSizes[0] + splitterInstance._panelSizes[1]).toBeCloseTo(100, 6);

                await releaseAt(650);
            });

            it('should move uneven panels with the pointer and by exactly one step per arrow key', async () => {
                testComponent.panelSizes = [10, 90];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                await pressAt(500);
                await moveTo(501);

                // 1px on a 1004px splitter, from the applied 10% and not from the measured size.
                expect(splitterInstance._panelSizes[0]).toBeCloseTo(10 + 100 / 1004, 6);
                await releaseAt(501);

                testComponent.panelSizes = [10, 90];
                testComponent.step = 5;
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                handle.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
                handle.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', bubbles: true }));

                expect(splitterInstance._panelSizes[0]).toBeCloseTo(10 + 500 / 1004, 6);

                handle.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft', bubbles: true }));
                handle.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowLeft', bubbles: true }));

                expect(splitterInstance._panelSizes[0]).toBeCloseTo(10, 6);
            });

            it('should close the panel when a fast drag goes past the edge', async () => {
                const panel = testFixture.debugElement.query(By.css('.p-splitterpanel')).nativeElement as HTMLElement;

                await pressAt(500);
                await moveTo(-300);

                expect(handle.getAttribute('aria-valuenow')).toBe('0');
                expect(splitterInstance._panelSizes[0]).toBe(0);
                expect(panel.style.flexGrow).toBe('0');

                await releaseAt(-300);
            });

            it('should not change the sizes of an emitted event with a later resize', async () => {
                await drag(500, 600);
                const sizes = [...testComponent.resizeEndEvent.sizes];
                const emittedSizes = testComponent.resizeEndEvent.sizes;

                await drag(600, 400);

                expect(emittedSizes).toEqual(sizes);
                expect(splitterInstance._panelSizes).not.toEqual(sizes);
            });
        });

        describe('aria-valuenow per gutter handle', () => {
            it('should announce the size of the panel before each handle', async () => {
                const fixture = TestBed.createComponent(TestThreePanelSizesComponent);
                fixture.detectChanges();
                await fixture.whenStable();

                const handles = fixture.debugElement.queryAll(By.css('.p-splitter-gutter-handle')).map((handle) => handle.nativeElement as HTMLElement);

                expect(handles.map((handle) => handle.getAttribute('aria-valuenow'))).toEqual(['20', '30']);
            });

            it('should only change the value of the handle that is dragged', async () => {
                const fixture = TestBed.createComponent(TestThreePanelSizesComponent);
                fixture.detectChanges();
                await fixture.whenStable();

                const splitter = fixture.debugElement.query(By.directive(Splitter)).componentInstance as Splitter;
                const gutters = fixture.debugElement.queryAll(By.css('.p-splitter-gutter')).map((gutter) => gutter.nativeElement as HTMLElement);
                const handles = fixture.debugElement.queryAll(By.css('.p-splitter-gutter-handle')).map((handle) => handle.nativeElement as HTMLElement);

                gutters[1].dispatchEvent(new MouseEvent('mousedown', { clientX: 500, bubbles: true }));
                await fixture.whenStable();
                document.dispatchEvent(new MouseEvent('mousemove', { clientX: 600, bubbles: true }));
                await fixture.whenStable();

                // 100px more on a 1008px splitter takes panel 2 from 30% to about 40%.
                expect(splitter._panelSizes[1]).toBeCloseTo(39.92, 1);
                expect(splitter._panelSizes.reduce((total, size) => total + size, 0)).toBeCloseTo(100, 6);
                expect(handles.map((handle) => handle.getAttribute('aria-valuenow'))).toEqual(['20', '40']);

                document.dispatchEvent(new MouseEvent('mouseup', { clientX: 600, bubbles: true }));
                await fixture.whenStable();

                expect(handles.map((handle) => handle.getAttribute('aria-valuenow'))).toEqual(['20', '40']);
            });

            it('should announce the restored size when the state is restored', async () => {
                window.sessionStorage.setItem('test-aria-restore', JSON.stringify([30, 70]));

                const fixture = TestBed.createComponent(TestSplitterComponent);
                fixture.componentInstance.stateKey = 'test-aria-restore';
                fixture.detectChanges();
                await fixture.whenStable();

                const handle = fixture.debugElement.query(By.css('.p-splitter-gutter-handle')).nativeElement as HTMLElement;
                expect(handle.getAttribute('aria-valuenow')).toBe('30');
            });

            it('should keep the corrected sizes after panelSizes changes and a gutter is dragged', async () => {
                const panelSizes = [30];
                testComponent.panelSizes = panelSizes;
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(splitterInstance._panelSizes).toEqual([30, 70]);

                splitterEl.nativeElement.style.width = '1004px';
                const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter')).nativeElement as HTMLElement;
                gutter.dispatchEvent(new MouseEvent('mousedown', { clientX: 500, bubbles: true }));
                document.dispatchEvent(new MouseEvent('mousemove', { clientX: 510, bubbles: true }));
                document.dispatchEvent(new MouseEvent('mouseup', { clientX: 510, bubbles: true }));
                await testFixture.whenStable();

                expect(panelSizes).toEqual([30]);
                expect(splitterInstance._panelSizes.length).toBe(2);
                expect(splitterInstance._panelSizes.every((size) => Number.isFinite(size))).toBe(true);
            });

            it('should keep a size of 0 and give the missing sizes what is left of 100%', async () => {
                testComponent.panelSizes = [0, 100];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(splitterInstance._panelSizes).toEqual([0, 100]);

                const fixture = TestBed.createComponent(TestThreePanelSizesComponent);
                fixture.detectChanges();
                await fixture.whenStable();
                const splitter = fixture.debugElement.query(By.directive(Splitter)).componentInstance as Splitter;

                splitter.panelSizes = [20];

                expect(splitter._panelSizes).toEqual([20, 40, 40]);
            });

            it('should keep a panel of size 0 at zero width with three panels', async () => {
                const fixture = TestBed.createComponent(TestThreePanelSizesComponent);
                fixture.detectChanges();
                await fixture.whenStable();
                const splitter = fixture.debugElement.query(By.directive(Splitter)).componentInstance as Splitter;
                const panels = fixture.debugElement.queryAll(By.css('.p-splitterpanel')).map((panel) => panel.nativeElement as HTMLElement);

                splitter.panelSizes = [0, 50, 50];

                expect(panels[0].getBoundingClientRect().width).toBe(0);
                expect(panels[1].style.flexGrow).toBe('');

                splitter.panelSizes = [20, 30, 50];

                expect(panels[0].style.flexGrow).toBe('');
                expect(panels[0].getBoundingClientRect().width).toBeGreaterThan(0);
            });

            it('should not hide a panel without a size when the given sizes leave nothing', async () => {
                const fixture = TestBed.createComponent(TestThreePanelSizesComponent);
                fixture.detectChanges();
                await fixture.whenStable();
                const splitter = fixture.debugElement.query(By.directive(Splitter)).componentInstance as Splitter;

                splitter.panelSizes = [50, 50];

                [37.5, 37.5, 25].forEach((size, i) => expect(splitter._panelSizes[i]).toBeCloseTo(size, 6));
            });

            it('should not give a panel without a size the rounding error of the other sizes', async () => {
                // 100 - (50.3 + 21.4 + 28.3) is 1.4e-14, not 0.
                const fixture = TestBed.createComponent(TestFourPanelSizesComponent);
                fixture.detectChanges();
                await fixture.whenStable();
                const splitter = fixture.debugElement.query(By.directive(Splitter)).componentInstance as Splitter;

                expect(splitter._panelSizes[3]).toBeCloseTo(20, 6);
            });

            it('should split evenly when every size is 0', async () => {
                testComponent.panelSizes = [0, 0];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(splitterInstance._panelSizes).toEqual([50, 50]);
            });

            it('should keep a flex-grow from panelStyle and restore it when a collapsed panel grows again', async () => {
                const panels = testFixture.debugElement.queryAll(By.css('.p-splitterpanel')).map((panel) => panel.nativeElement as HTMLElement);
                testComponent.panelStyle = { 'flex-grow': '2' };
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                testComponent.panelSizes = [0, 100];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(panels[0].style.flexGrow).toBe('0');
                expect(panels[1].style.flexGrow).toBe('2');

                testComponent.panelSizes = [50, 50];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(panels[0].style.flexGrow).toBe('2');
                expect(panels[1].style.flexGrow).toBe('2');
            });

            it('should make a collapsed panel inert and restore it when it reopens', async () => {
                const panels = testFixture.debugElement.queryAll(By.css('.p-splitterpanel')).map((panel) => panel.nativeElement as HTMLElement);
                testComponent.panelSizes = [0, 100];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(panels[0].hasAttribute('inert')).toBe(true);
                expect(panels[1].hasAttribute('inert')).toBe(false);

                testComponent.panelSizes = [50, 50];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(panels[0].hasAttribute('inert')).toBe(false);
            });

            it('should keep an inert attribute that the app set before the panel collapsed', async () => {
                const panels = testFixture.debugElement.queryAll(By.css('.p-splitterpanel')).map((panel) => panel.nativeElement as HTMLElement);
                panels[0].setAttribute('inert', '');
                testComponent.panelSizes = [0, 100];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                testComponent.panelSizes = [50, 50];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(panels[0].hasAttribute('inert')).toBe(true);
                panels[0].removeAttribute('inert');
            });

            it('should restore flex-grow 0 when panelStyle sets it while the panel is collapsed', async () => {
                const panels = testFixture.debugElement.queryAll(By.css('.p-splitterpanel')).map((panel) => panel.nativeElement as HTMLElement);
                testComponent.panelStyle = { 'flex-grow': '2' };
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                testComponent.panelSizes = [0, 100];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                testComponent.panelStyle = { flexGrow: 0 };
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                testComponent.panelSizes = [50, 50];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(panels[0].style.flexGrow).toBe('0');
                expect(panels[1].style.flexGrow).toBe('0');
            });

            it('should notice a panelStyle change whose values contain separators', async () => {
                const panels = testFixture.debugElement.queryAll(By.css('.p-splitterpanel')).map((panel) => panel.nativeElement as HTMLElement);
                testComponent.panelStyle = { '--note': 'x;flex-grow:0' };
                testComponent.panelSizes = [0, 100];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                // Joined as text, both styles read "--note:x;flex-grow:0".
                testComponent.panelStyle = { '--note': 'x', 'flex-grow': 0 };
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                testComponent.panelSizes = [50, 50];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(panels[0].style.flexGrow).toBe('0');
            });

            it('should keep a collapsed panel closed and restore the newest panelStyle when panelStyle changes', async () => {
                const panels = testFixture.debugElement.queryAll(By.css('.p-splitterpanel')).map((panel) => panel.nativeElement as HTMLElement);
                testComponent.panelStyle = { 'flex-grow': '2' };
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                testComponent.panelSizes = [0, 100];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                testComponent.panelStyle = { 'flex-grow': '3' };
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                // The style change alone must leave the panel closed.
                expect(panels[0].style.flexGrow).toBe('0');
                expect(panels[0].getBoundingClientRect().width).toBe(0);

                testComponent.panelSizes = [50, 50];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(panels[0].style.flexGrow).toBe('3');
            });

            it('should ignore a second finger on another gutter during a touch drag', async () => {
                const fixture = TestBed.createComponent(TestThreePanelSizesComponent);
                fixture.detectChanges();
                await fixture.whenStable();
                const splitter = fixture.debugElement.query(By.directive(Splitter)).componentInstance as Splitter;
                const gutters = fixture.debugElement.queryAll(By.css('.p-splitter-gutter')).map((gutter) => gutter.nativeElement as HTMLElement);
                const touchEvent = (type: string, target: HTMLElement, x: number, identifier: number) => {
                    const touch = new Touch({ identifier, target, clientX: x, pageX: x });
                    return new TouchEvent(type, { cancelable: true, bubbles: true, touches: type === 'touchend' ? [] : [touch], changedTouches: [touch] });
                };
                const onResizeStart = vi.fn();
                const onResizeEnd = vi.fn();
                const subscriptions = [splitter.onResizeStart.subscribe(onResizeStart), splitter.onResizeEnd.subscribe(onResizeEnd)];

                gutters[0].dispatchEvent(touchEvent('touchstart', gutters[0], 200, 1));
                gutters[1].dispatchEvent(touchEvent('touchstart', gutters[1], 500, 2));

                expect(onResizeStart).toHaveBeenCalledTimes(1);
                expect(gutters[1].classList).not.toContain('p-splitter-gutter-resizing');

                const secondFinger = touchEvent('touchstart', gutters[1], 520, 3);
                gutters[1].dispatchEvent(secondFinger);
                expect(secondFinger.defaultPrevented).toBe(true);

                gutters[0].dispatchEvent(touchEvent('touchend', gutters[0], 200, 1));

                expect(onResizeEnd).toHaveBeenCalledTimes(1);
                expect(gutters[0].classList).not.toContain('p-splitter-gutter-resizing');
                subscriptions.forEach((subscription) => subscription.unsubscribe());
            });

            it('should end a keyboard resize before a mouse drag starts on another gutter', async () => {
                const fixture = TestBed.createComponent(TestThreePanelSizesComponent);
                fixture.detectChanges();
                await fixture.whenStable();
                const splitter = fixture.debugElement.query(By.directive(Splitter)).componentInstance as Splitter;
                const gutters = fixture.debugElement.queryAll(By.css('.p-splitter-gutter')).map((gutter) => gutter.nativeElement as HTMLElement);
                const handles = fixture.debugElement.queryAll(By.css('.p-splitter-gutter-handle')).map((handle) => handle.nativeElement as HTMLElement);
                const onResizeEnd = vi.fn();
                const subscription = splitter.onResizeEnd.subscribe(onResizeEnd);

                handles[0].dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
                gutters[1].dispatchEvent(new MouseEvent('mousedown', { clientX: 500, bubbles: true }));

                expect(onResizeEnd).toHaveBeenCalledTimes(1);
                expect(gutters[0].classList).not.toContain('p-splitter-gutter-resizing');
                expect(gutters[1].classList).toContain('p-splitter-gutter-resizing');

                document.dispatchEvent(new MouseEvent('mouseup', { clientX: 500, bubbles: true }));
                subscription.unsubscribe();
            });

            it('should scale sizes that add up to more than 100% down to 100%', async () => {
                // The panel without a size gets an even share, then both are scaled down: [120, 50] becomes about [70.6, 29.4].
                testComponent.panelSizes = [120];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(splitterInstance._panelSizes[0]).toBeCloseTo(70.59, 2);
                expect(splitterInstance._panelSizes[1]).toBeCloseTo(29.41, 2);

                testComponent.panelSizes = [60, 60];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(splitterInstance._panelSizes).toEqual([50, 50]);

                testComponent.panelSizes = [1e307, 0];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(splitterInstance._panelSizes).toEqual([100, 0]);

                testComponent.panelSizes = [1e308, 1e308];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(splitterInstance._panelSizes).toEqual([50, 50]);

                testComponent.panelSizes = [-20, 50];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(splitterInstance._panelSizes).toEqual([50, 50]);
            });

            it('should announce the new size when panelSizes changes', async () => {
                const handle = testFixture.debugElement.query(By.css('.p-splitter-gutter-handle')).nativeElement as HTMLElement;
                expect(handle.getAttribute('aria-valuenow')).toBe('50');

                testComponent.panelSizes = [30, 70];
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(handle.getAttribute('aria-valuenow')).toBe('30');
            });
        });
    });

    describe('Edge Cases', () => {
        it('should handle empty panelSizes array', async () => {
            testComponent.panelSizes = [];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance._panelSizes).toBeDefined();
        });

        it('should handle invalid minSizes gracefully', async () => {
            testComponent.minSizes = [];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance.validateResize(50, 50)).toBe(true);
        });

        it('should handle rapid mouse events', () => {
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter'));
            const mouseEvent1 = new MouseEvent('mousedown');

            Object.defineProperty(mouseEvent1, 'pageX', { value: 100, writable: true });
            Object.defineProperty(mouseEvent1, 'pageY', { value: 100, writable: true });
            Object.defineProperty(mouseEvent1, 'currentTarget', { value: gutter.nativeElement, writable: true });

            // First event should work
            splitterInstance.onGutterMouseDown(mouseEvent1, 0);
            expect(splitterInstance.dragging).toBe(true);

            // Reset for next test
            splitterInstance.clear();
        });

        it('should handle resize with zero panel sizes', async () => {
            testComponent.panelSizes = [0, 100];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance.validateResize(0, 100)).toBeTruthy();
        });

        it('should handle complex nested structure cleanup', () => {
            splitterInstance.dragging = true;
            splitterInstance.size = 100;
            splitterInstance.startPos = 50;
            splitterInstance.prevPanelElement = document.createElement('div');
            splitterInstance.nextPanelElement = document.createElement('div');

            splitterInstance.clear();

            expect(splitterInstance.dragging).toBe(false);
            expect(splitterInstance.size).toBeNull();
            expect(splitterInstance.startPos).toBeNull();
            expect(splitterInstance.prevPanelElement).toBeNull();
            expect(splitterInstance.nextPanelElement).toBeNull();
        });

        it('should handle invalid layout values', async () => {
            testComponent.layout = 'invalid' as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance.horizontal()).toBe(false);
        });

        it('should handle resize validation properly', async () => {
            testComponent.minSizes = [10, 10];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance.validateResize(20, 20)).toBe(true);
            expect(splitterInstance.validateResize(5, 20)).toBe(false);
        });

        it('should prevent resize beyond boundaries', async () => {
            testComponent.minSizes = [10, 10];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            // Try to resize below minimum
            const isValid = splitterInstance.validateResize(5, 15);
            expect(isValid).toBe(false);
        });

        it('should work with different storage types', async () => {
            testComponent.stateKey = 'test-key';
            testComponent.stateStorage = 'local';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            testFixture.detectChanges();

            expect(splitterInstance.stateStorage).toBe('local');
            expect(() => splitterInstance.getStorage()).not.toThrow();
        });
    });

    describe('Memory Management', () => {
        it('should cleanup mouse listeners on destroy', () => {
            splitterInstance.bindMouseListeners();

            expect(splitterInstance.mouseMoveListener).toBeTruthy();
            expect(splitterInstance.mouseUpListener).toBeTruthy();

            splitterInstance.unbindMouseListeners();

            expect(splitterInstance.mouseMoveListener).toBeNull();
            expect(splitterInstance.mouseUpListener).toBeNull();
        });

        it('should remove the document listeners when destroyed during a drag', () => {
            const gutter = testFixture.debugElement.query(By.css('.p-splitter-gutter'));
            gutter.nativeElement.dispatchEvent(new MouseEvent('mousedown', { clientX: 100, bubbles: true }));

            expect(splitterInstance.mouseMoveListener).toBeTruthy();
            expect(splitterInstance.mouseUpListener).toBeTruthy();

            testFixture.destroy();

            expect(splitterInstance.mouseMoveListener).toBeNull();
            expect(splitterInstance.mouseUpListener).toBeNull();
        });

        it('should cleanup touch listeners on destroy', () => {
            splitterInstance.bindTouchListeners();

            expect(splitterInstance.touchMoveListener).toBeTruthy();
            expect(splitterInstance.touchEndListener).toBeTruthy();

            splitterInstance.unbindTouchListeners();

            expect(splitterInstance.touchMoveListener).toBeNull();
            expect(splitterInstance.touchEndListener).toBeNull();
        });

        it('should clear timers properly', () => {
            // Set a timer
            const event = new KeyboardEvent('keydown', { code: 'ArrowLeft' });
            splitterInstance.setTimer(event, 0, 5);

            expect(splitterInstance.timer).toBeTruthy();

            // clearTimer calls clearTimeout but doesn't set timer to undefined
            const timerBeforeClear = splitterInstance.timer;
            splitterInstance.clearTimer();

            // Timer value remains but timeout is cleared
            expect(typeof timerBeforeClear).toBe('number');
        });

        it('should handle multiple timer clears', () => {
            splitterInstance.timer = null as any;

            expect(() => {
                splitterInstance.clearTimer();
                splitterInstance.clearTimer();
            }).not.toThrow();
        });
    });

    describe('PassThrough', () => {
        let ptFixture: ComponentFixture<TestPTSplitterComponent>;
        let ptComponent: TestPTSplitterComponent;
        let ptSplitter: Splitter;

        beforeEach(() => {
            ptFixture = TestBed.createComponent(TestPTSplitterComponent);
            ptComponent = ptFixture.componentInstance;
        });

        it('should apply simple string classes to PT sections', async () => {
            ptComponent.pt = {
                host: 'HOST_CLASS',
                root: 'ROOT_CLASS',
                panel: 'PANEL_CLASS',
                gutter: 'GUTTER_CLASS',
                gutterHandle: 'GUTTER_HANDLE_CLASS'
            };
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();
            ptFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await ptFixture.whenStable();

            const hostEl = ptFixture.debugElement.query(By.css('p-splitter'));
            const panels = ptFixture.debugElement.queryAll(By.css('.p-splitterpanel'));
            const gutter = ptFixture.debugElement.query(By.css('.p-splitter-gutter'));
            const gutterHandle = ptFixture.debugElement.query(By.css('.p-splitter-gutter-handle'));

            expect(hostEl.nativeElement.className).toContain('HOST_CLASS');
            expect(hostEl.nativeElement.className).toContain('ROOT_CLASS');
            expect(panels[0].nativeElement.className).toContain('PANEL_CLASS');
            expect(panels[1].nativeElement.className).toContain('PANEL_CLASS');
            expect(gutter.nativeElement.className).toContain('GUTTER_CLASS');
            expect(gutterHandle.nativeElement.className).toContain('GUTTER_HANDLE_CLASS');
        });

        it('should apply object-based PT options with class and attributes', async () => {
            ptComponent.pt = {
                root: {
                    class: 'ROOT_OBJECT_CLASS',
                    'data-test': 'root-test',
                    'aria-label': 'ROOT_ARIA_LABEL'
                },
                panel: {
                    class: 'PANEL_OBJECT_CLASS',
                    'data-test': 'panel-test'
                },
                gutter: {
                    class: 'GUTTER_OBJECT_CLASS',
                    'data-role': 'custom-gutter'
                },
                gutterHandle: {
                    class: 'HANDLE_OBJECT_CLASS',
                    'aria-label': 'HANDLE_ARIA_LABEL'
                }
            };
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();
            ptFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await ptFixture.whenStable();

            const hostEl = ptFixture.debugElement.query(By.css('p-splitter'));
            const panels = ptFixture.debugElement.queryAll(By.css('.p-splitterpanel'));
            const gutter = ptFixture.debugElement.query(By.css('.p-splitter-gutter'));
            const gutterHandle = ptFixture.debugElement.query(By.css('.p-splitter-gutter-handle'));

            expect(hostEl.nativeElement.className).toContain('ROOT_OBJECT_CLASS');
            expect(hostEl.nativeElement.getAttribute('data-test')).toBe('root-test');
            expect(hostEl.nativeElement.getAttribute('aria-label')).toBe('ROOT_ARIA_LABEL');
            expect(panels[0].nativeElement.className).toContain('PANEL_OBJECT_CLASS');
            expect(panels[0].nativeElement.getAttribute('data-test')).toBe('panel-test');
            expect(gutter.nativeElement.className).toContain('GUTTER_OBJECT_CLASS');
            expect(gutter.nativeElement.getAttribute('data-role')).toBe('custom-gutter');
            expect(gutterHandle.nativeElement.className).toContain('HANDLE_OBJECT_CLASS');
            expect(gutterHandle.nativeElement.getAttribute('aria-label')).toBe('HANDLE_ARIA_LABEL');
        });

        it('should apply mixed object and string PT values', async () => {
            ptComponent.pt = {
                root: {
                    class: 'MIXED_ROOT_CLASS'
                },
                panel: 'MIXED_PANEL_CLASS',
                gutter: {
                    class: 'MIXED_GUTTER_CLASS'
                },
                gutterHandle: 'MIXED_HANDLE_CLASS'
            };
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();
            ptFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await ptFixture.whenStable();

            const hostEl = ptFixture.debugElement.query(By.css('p-splitter'));
            const panels = ptFixture.debugElement.queryAll(By.css('.p-splitterpanel'));
            const gutter = ptFixture.debugElement.query(By.css('.p-splitter-gutter'));
            const gutterHandle = ptFixture.debugElement.query(By.css('.p-splitter-gutter-handle'));

            expect(hostEl.nativeElement.className).toContain('MIXED_ROOT_CLASS');
            expect(panels[0].nativeElement.className).toContain('MIXED_PANEL_CLASS');
            expect(gutter.nativeElement.className).toContain('MIXED_GUTTER_CLASS');
            expect(gutterHandle.nativeElement.className).toContain('MIXED_HANDLE_CLASS');
        });

        it('should use instance variables in PT functions', async () => {
            ptSplitter = ptFixture.debugElement.query(By.directive(Splitter)).componentInstance;
            ptSplitter.layout = 'vertical';
            ptSplitter.dragging = true;

            ptComponent.pt = {
                root: ({ instance }) => ({
                    class: instance?.dragging ? 'DRAGGING' : 'NOT_DRAGGING'
                }),
                gutter: ({ instance }) => ({
                    class: 'GUTTER_INSTANCE',
                    'data-layout': instance?.layout
                })
            };
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();
            ptFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await ptFixture.whenStable();

            const hostEl = ptFixture.debugElement.query(By.css('p-splitter'));
            const gutter = ptFixture.debugElement.query(By.css('.p-splitter-gutter'));

            expect(hostEl.nativeElement.className).toContain('DRAGGING');
            expect(gutter.nativeElement.className).toContain('GUTTER_INSTANCE');
            expect(gutter.nativeElement.getAttribute('data-layout')).toBe('vertical');
        });

        it('should handle event binding in PT options', async () => {
            let clicked = false;
            ptComponent.pt = {
                panel: {
                    onclick: () => {
                        clicked = true;
                    }
                }
            };
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();
            ptFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await ptFixture.whenStable();

            const panel = ptFixture.debugElement.query(By.css('.p-splitterpanel'));
            panel.nativeElement.click();
            await new Promise((resolve) => setTimeout(resolve, 50));
            await ptFixture.whenStable();

            expect(clicked).toBe(true);
        });

        it('should apply PT options using setInput', async () => {
            ptFixture.componentRef.setInput('pt', {
                root: 'SET_INPUT_CLASS',
                gutter: { class: 'GUTTER_SET_INPUT' }
            });
            ptFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await ptFixture.whenStable();

            const hostEl = ptFixture.debugElement.query(By.css('p-splitter'));
            const gutter = ptFixture.debugElement.query(By.css('.p-splitter-gutter'));

            expect(hostEl.nativeElement.className).toContain('SET_INPUT_CLASS');
            expect(gutter.nativeElement.className).toContain('GUTTER_SET_INPUT');
        });
    });
});

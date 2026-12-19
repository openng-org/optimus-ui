import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, contentChild, ContentChildren, ElementRef, EventEmitter, forwardRef, inject, InjectionToken, Input, NgModule, numberAttribute, Output, QueryList, signal, ViewEncapsulation } from '@angular/core';
import { addClass, getHeight, getOuterHeight, getOuterWidth, getWidth, hasClass, isRTL, removeClass } from '@openng/optimus-ui-utils';
import { PrimeTemplate, SharedModule } from '@openng/optimus-ui/api';
import { BaseComponent, PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { Bind, BindModule } from '@openng/optimus-ui/bind';
import { Nullable, VoidListener } from '@openng/optimus-ui/ts-helpers';
import type { SplitterResizeEndEvent, SplitterResizeStartEvent } from '@openng/optimus-ui/types/splitter';
import { SplitterStyle } from './style/splitterstyle';
import { SplitterPassThrough } from '@openng/optimus-ui/types/splitter';

const SPLITTER_INSTANCE = new InjectionToken<Splitter>('SPLITTER_INSTANCE');

function isPanelSize(size: unknown): size is number {
    return typeof size === 'number' && Number.isFinite(size) && size >= 0;
}

/**
 * Completes the panel sizes so that they add up to 100%.
 * - Panels without a size share what the given sizes leave. When the given sizes leave nothing, each of them gets
 *   an even share and all sizes are scaled down, so a panel without a size never disappears: [50, 50] for three
 *   panels becomes [37.5, 37.5, 25].
 * - Sizes that add up to more than 100% are scaled down to 100%.
 * - When every size is 0, the panels are split evenly, so the splitter never shows only its gutters.
 */
function fillPanelSizes(givenSizes: (number | null)[]): number[] {
    const evenShare = 100 / givenSizes.length;
    // Only compared, so an overflow to Infinity is harmless here.
    const givenTotal = givenSizes.reduce<number>((total, size) => total + (size ?? 0), 0);
    const missingCount = givenSizes.filter((size) => size === null).length;
    const leftover = 100 - givenTotal;
    // A leftover of a rounding error, such as 1.4e-14, counts as nothing.
    const missingSize = missingCount > 0 && leftover > 1e-9 ? leftover / missingCount : evenShare;
    const panelSizes = givenSizes.map((size) => size ?? missingSize);

    if (panelSizes.every((size) => size === 0)) {
        return panelSizes.map(() => evenShare);
    }

    return scaleDownToHundred(panelSizes);
}

/**
 * Scales sizes that add up to more than 100% down to 100%.
 * Sizes relative to the largest one add up to at most the panel count, so huge sizes cannot overflow to Infinity or NaN.
 */
function scaleDownToHundred(panelSizes: number[]): number[] {
    const largest = panelSizes.reduce((max, size) => Math.max(max, size), 0);

    if (largest > 0) {
        const relativeTotal = panelSizes.reduce((total, size) => total + size / largest, 0);

        if (relativeTotal > 100 / largest) {
            return panelSizes.map((size) => (size / largest / relativeTotal) * 100);
        }
    }

    return panelSizes;
}

/**
 * Splitter is utilized to separate and resize panels.
 * @group Components
 */
@Component({
    selector: 'p-splitter',
    standalone: true,
    imports: [CommonModule, SharedModule, BindModule],
    template: `
        @for (panel of panels; track panel; let i = $index) {
            <div [pBind]="ptm('panel')" [class]="cn(cx('panel'), panelStyleClass)" [ngStyle]="panelStyle" tabindex="-1">
                <ng-container *ngTemplateOutlet="panel"></ng-container>
            </div>
            @if (i !== panels.length - 1) {
                <div
                    [pBind]="ptm('gutter')"
                    [class]="cx('gutter')"
                    tabindex="-1"
                    (mousedown)="onGutterMouseDown($event, i)"
                    (touchstart)="onGutterTouchStart($event, i)"
                    (touchmove)="onGutterTouchMove($event)"
                    (touchend)="onGutterTouchEnd($event)"
                    (touchcancel)="onGutterTouchEnd($event)"
                    [attr.data-p-gutter-resizing]="false"
                    [attr.data-p]="dataP"
                >
                    <div
                        [pBind]="ptm('gutterHandle')"
                        [class]="cx('gutterHandle')"
                        role="separator"
                        tabindex="0"
                        [ngStyle]="gutterStyle()"
                        [attr.aria-orientation]="gutterOrientation()"
                        [attr.aria-valuenow]="ariaValueNow(i)"
                        (keyup)="onGutterKeyUp($event)"
                        (keydown)="onGutterKeyDown($event, i)"
                        (blur)="onGutterBlur($event)"
                    ></div>
                </div>
            }
        }
    `,
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '[attr.data-p-gutter-resizing]': 'false',
        '[attr.data-p]': 'dataP'
    },
    providers: [SplitterStyle, { provide: SPLITTER_INSTANCE, useExisting: Splitter }, { provide: PARENT_INSTANCE, useExisting: Splitter }],
    hostDirectives: [Bind]
})
export class Splitter extends BaseComponent<SplitterPassThrough> {
    componentName = 'Splitter';
    $pcSplitter: Splitter | undefined = inject(SPLITTER_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }
    /**
     * Style class of the component.
     * @deprecated since v20. Use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Style class of the panel.
     * @group Props
     */
    @Input() panelStyleClass: string | undefined;
    /**
     * Inline style of the panel.
     * @group Props
     */
    @Input() panelStyle: { [klass: string]: any } | null | undefined;
    /**
     * Defines where a stateful splitter keeps its state, valid values are 'session' for sessionStorage and 'local' for localStorage.
     * @group Props
     */
    @Input() stateStorage: string | undefined = 'session';
    /**
     * Storage identifier of a stateful Splitter.
     * @group Props
     */
    @Input() stateKey: string | undefined | null = null;
    /**
     * Orientation of the panels. Valid values are 'horizontal' and 'vertical'.
     * @group Props
     */
    @Input() layout: string | undefined = 'horizontal';
    /**
     * Size of the divider in pixels.
     * @group Props
     */
    @Input({ transform: numberAttribute }) gutterSize: number = 4;
    /**
     * Step factor to increment/decrement the size of the panels while pressing the arrow keys.
     * @group Props
     */
    @Input({ transform: numberAttribute }) step: number = 5;
    /**
     * Minimum size of the elements relative to 100%.
     * @group Props
     */
    @Input() minSizes: number[] = [];
    /**
     * Size of the elements relative to 100%.
     * @group Props
     */
    @Input() get panelSizes(): number[] {
        return this._panelSizes;
    }
    set panelSizes(val: number[]) {
        this._panelSizes = val;

        if (this.el && this.el.nativeElement && this.panels.length > 0) {
            this.applyPanelSizes(this.initialPanelSizes());
        }
    }
    /**
     * Callback to invoke when resize ends.
     * @param {SplitterResizeEndEvent} event - Custom panel resize end event
     * @group Emits
     */
    @Output() onResizeEnd: EventEmitter<SplitterResizeEndEvent> = new EventEmitter<SplitterResizeEndEvent>();
    /**
     * Callback to invoke when resize starts.
     * @param {SplitterResizeStartEvent} event - Custom panel resize start event
     * @group Emits
     */
    @Output() onResizeStart: EventEmitter<SplitterResizeStartEvent> = new EventEmitter<SplitterResizeStartEvent>();

    @ContentChildren(PrimeTemplate) templates!: QueryList<PrimeTemplate>;

    @ContentChildren('panel', { descendants: false }) panelChildren!: QueryList<ElementRef>;

    splitter = contentChild(forwardRef(() => Splitter));

    nestedState = computed(() => this.splitter());

    panels: any[] = [];

    dragging: boolean = false;

    mouseMoveListener: VoidListener;

    mouseUpListener: VoidListener;

    touchMoveListener: VoidListener;

    touchEndListener: VoidListener;

    touchCancelListener: VoidListener;

    /**
     * The touch event handled last. A touch event reaches the gutter handler and then the document listener; the second one skips it.
     */
    private lastTouchEvent: TouchEvent | null = null;

    /**
     * Identifier of the touch that started the drag. Other fingers neither move nor end it.
     */
    private activeTouchId: number | null = null;

    /**
     * Panels collapsed to size 0, with the inline flex-grow they had before, so it comes back when they grow again.
     */
    private collapsedPanels = new WeakMap<HTMLElement, string>();

    size: Nullable<number>;

    gutterElement: Nullable<ElementRef | HTMLElement>;

    startPos: Nullable<number>;

    prevPanelElement: Nullable<ElementRef | HTMLElement>;

    nextPanelElement: Nullable<ElementRef | HTMLElement>;

    nextPanelSize: Nullable<number>;

    prevPanelSize: Nullable<number>;

    _panelSizes: number[] = [];

    prevPanelIndex: Nullable<number>;

    timer: any;

    private lastKeyResizeTime = 0;

    /**
     * Size in percent of the panel before the gutter that was resized last.
     * Before any resize, and after the sizes are set or restored, it is the size of the first panel.
     */
    prevSizeInPercent = signal<number | undefined>(undefined);

    /**
     * Size of each panel in percent, as applied to the layout. Each gutter handle reports the size of the panel before it.
     */
    private readonly appliedPanelSizes = signal<number[]>([]);

    /**
     * Size of the previous panel in percent, formatted with four decimals.
     * @deprecated Use prevSizeInPercent instead.
     */
    get prevSize(): any {
        const prevSizeInPercent = this.prevSizeInPercent();
        return prevSizeInPercent === undefined ? undefined : prevSizeInPercent.toFixed(4);
    }

    /**
     * @deprecated Writing has no effect, as it never resized a panel. Kept so existing assignments compile.
     */
    set prevSize(_value: any) {
        // Intentionally empty.
    }

    _componentStyle = inject(SplitterStyle);

    onAfterContentInit() {
        if (this.templates && this.templates.toArray().length > 0) {
            this.templates.forEach((item) => {
                switch (item.getType()) {
                    case 'panel':
                        this.panels.push(item.template);
                        break;
                    default:
                        this.panels.push(item.template);
                        break;
                }
            });
        }
        if (this.panelChildren && this.panelChildren.toArray().length > 0) {
            this.panelChildren.forEach((item) => {
                this.panels.push(item);
            });
        }
    }

    onAfterViewInit() {
        if (isPlatformBrowser(this.platformId)) {
            if (this.panels && this.panels.length) {
                let initialized = false;
                if (this.isStateful()) {
                    initialized = this.restoreState();
                }

                if (!initialized) {
                    this.applyPanelSizes(this.initialPanelSizes());
                }
            }
        }
    }

    resizeStart(event: TouchEvent | MouseEvent, index: number, isKeyDown?: boolean) {
        // Each step of a held arrow key starts again to measure the panels; only the first step starts a new resize.
        const isNewResize = this.prevPanelIndex == null;

        // A key event comes from the gutter handle, so its gutter is the handle's parent.
        this.gutterElement = (isKeyDown ? (event.target as HTMLElement).parentElement : (event.currentTarget as HTMLElement) || (event.target as HTMLElement).parentElement) as HTMLElement;
        this.size = this.horizontal() ? getWidth((this.el as ElementRef).nativeElement) : getHeight((this.el as ElementRef).nativeElement);

        if (!isKeyDown) {
            this.dragging = true;
            this.startPos = this.horizontal() ? (event instanceof MouseEvent ? event.pageX : event.changedTouches[0].pageX) : event instanceof MouseEvent ? event.pageY : event.changedTouches[0].pageY;
        }

        this.prevPanelElement = this.gutterElement.previousElementSibling as HTMLElement;
        this.nextPanelElement = this.gutterElement.nextElementSibling as HTMLElement;

        if (isKeyDown) {
            this.prevPanelSize = this.horizontal() ? getOuterWidth(this.prevPanelElement, true) : getOuterHeight(this.prevPanelElement, true);
            this.nextPanelSize = this.horizontal() ? getOuterWidth(this.nextPanelElement, true) : getOuterHeight(this.nextPanelElement, true);
        } else {
            this.prevPanelSize = (100 * (this.horizontal() ? getOuterWidth(this.prevPanelElement, true) : getOuterHeight(this.prevPanelElement, true))) / this.size;
            this.nextPanelSize = (100 * (this.horizontal() ? getOuterWidth(this.nextPanelElement, true) : getOuterHeight(this.nextPanelElement, true))) / this.size;
        }

        this.prevPanelIndex = index;
        addClass(this.gutterElement, 'p-splitter-gutter-resizing');
        this.gutterElement.setAttribute('data-p-gutter-resizing', 'true');
        addClass((this.el as ElementRef).nativeElement, 'p-splitter-resizing');
        this.el.nativeElement.setAttribute('data-p-resizing', 'true');
        if (isNewResize) {
            this.onResizeStart.emit({ originalEvent: event, sizes: [...this._panelSizes] });
        }
    }

    onResize(event: MouseEvent, step?: number, isKeyDown?: boolean) {
        if (this.prevPanelIndex == null) {
            return;
        }

        let newPos, newPrevPanelSize, newNextPanelSize;

        if (isKeyDown) {
            if (this.horizontal()) {
                // In RTL the first panel is on the right, so moving the gutter right shrinks it.
                const signedStep = isRTL(this.el.nativeElement) ? -(step ?? 0) : (step ?? 0);
                newPrevPanelSize = (100 * ((this.prevPanelSize ?? 0) + signedStep)) / (this.size ?? 1);
                newNextPanelSize = (100 * ((this.nextPanelSize ?? 0) - signedStep)) / (this.size ?? 1);
            } else {
                newPrevPanelSize = (100 * ((this.prevPanelSize ?? 0) - (step ?? 0))) / (this.size ?? 1);
                newNextPanelSize = (100 * ((this.nextPanelSize ?? 0) + (step ?? 0))) / (this.size ?? 1);
            }
        } else {
            if (this.horizontal()) {
                if (isRTL(this.el.nativeElement)) {
                    newPos = (((this.startPos ?? 0) - event.pageX) * 100) / (this.size ?? 1);
                } else {
                    newPos = ((event.pageX - (this.startPos ?? 0)) * 100) / (this.size ?? 1);
                }
            } else {
                newPos = ((event.pageY - (this.startPos ?? 0)) * 100) / (this.size ?? 1);
            }

            newPrevPanelSize = (this.prevPanelSize as number) + newPos;
            newNextPanelSize = (this.nextPanelSize as number) - newPos;
        }

        [newPrevPanelSize, newNextPanelSize] = this.clampResize(newPrevPanelSize, newNextPanelSize, this.prevPanelIndex);

        if (this.validateResize(newPrevPanelSize, newNextPanelSize, this.prevPanelIndex)) {
            (this.prevPanelElement as HTMLElement).style.flexBasis = 'calc(' + newPrevPanelSize + '% - ' + (this.panels.length - 1) * this.gutterSize + 'px)';
            (this.nextPanelElement as HTMLElement).style.flexBasis = 'calc(' + newNextPanelSize + '% - ' + (this.panels.length - 1) * this.gutterSize + 'px)';
            this.updateCollapsedPanel(this.prevPanelElement as HTMLElement, newPrevPanelSize);
            this.updateCollapsedPanel(this.nextPanelElement as HTMLElement, newNextPanelSize);

            // A new array, so the sizes of an emitted event do not change with later resizes.
            const panelSizes = [...this._panelSizes];
            panelSizes[this.prevPanelIndex] = newPrevPanelSize;
            panelSizes[this.prevPanelIndex + 1] = newNextPanelSize;
            this._panelSizes = panelSizes;
            this.appliedPanelSizes.set([...panelSizes]);
            this.prevSizeInPercent.set(newPrevPanelSize);
        }
    }

    /**
     * Keeps a resize inside the minSizes of the two panels and above 0, so a fast drag past the edge stops there
     * instead of being dropped. When both minimums cannot fit, the sizes are returned unchanged and validateResize rejects them.
     */
    private clampResize(newPrevPanelSize: number, newNextPanelSize: number, prevPanelIndex: number): [number, number] {
        const total = newPrevPanelSize + newNextPanelSize;
        const prevMinSize = Math.max(0, this.minSizes[prevPanelIndex] || 0);
        const nextMinSize = Math.max(0, this.minSizes[prevPanelIndex + 1] || 0);

        if (!Number.isFinite(total) || prevMinSize + nextMinSize > total) {
            return [newPrevPanelSize, newNextPanelSize];
        }

        const clampedPrevPanelSize = Math.min(Math.max(newPrevPanelSize, prevMinSize), total - nextMinSize);

        // total - clampedPrevPanelSize can round to just below nextMinSize, which validateResize would reject.
        return [clampedPrevPanelSize, Math.max(nextMinSize, total - clampedPrevPanelSize)];
    }

    resizeEnd(event: MouseEvent | TouchEvent | KeyboardEvent | FocusEvent) {
        // The resize ends even when the state cannot be saved, for example when the storage is full.
        try {
            if (this.isStateful()) {
                this.saveState();
            }
        } finally {
            this.onResizeEnd.emit({ originalEvent: event, sizes: [...this._panelSizes] });
            removeClass(this.gutterElement as any, 'p-splitter-gutter-resizing');
            (this.gutterElement as HTMLElement | null)?.setAttribute('data-p-gutter-resizing', 'false');
            removeClass((this.el as ElementRef).nativeElement, 'p-splitter-resizing');
            (this.el as ElementRef).nativeElement.removeAttribute('data-p-resizing');
            this.clear();
        }
    }

    onGutterMouseDown(event: MouseEvent, index: number) {
        if (!this.canStartPointerResize(event)) {
            return;
        }

        this.resizeStart(event, index);
        this.bindMouseListeners();
    }

    onGutterTouchStart(event: TouchEvent, index: number) {
        // A touch on a gutter never scrolls or zooms the page, also when a running drag refuses it.
        if (event.cancelable && !this.canStartPointerResize(event)) {
            event.preventDefault();
            return;
        }

        if (event.cancelable) {
            this.activeTouchId = event.changedTouches[0]?.identifier ?? null;
            this.resizeStart(event, index);
            this.bindTouchListeners();

            event.preventDefault();
        }
    }

    /**
     * One resize runs at a time. A running mouse or touch drag keeps it, so a second finger or gutter is ignored.
     * A running keyboard resize ends first, so its gutter does not stay marked as resizing.
     */
    private canStartPointerResize(event: MouseEvent | TouchEvent): boolean {
        if (this.dragging) {
            return false;
        }

        if (this.prevPanelIndex != null) {
            this.clearTimer();
            this.resizeEnd(event);
        }

        return true;
    }

    // A touch event is handled on the gutter, so an ancestor that stops it does not keep the resize open,
    // and on the document, which still gets it when the gutter does not. Each event is handled once.
    onGutterTouchMove(event: TouchEvent) {
        this.handleTouchMove(event);
        if (event.cancelable) event.preventDefault();
    }

    /**
     * Ends the touch resize on touchend and on touchcancel.
     */
    onGutterTouchEnd(event: TouchEvent) {
        this.handleTouchEnd(event);
        if (event.cancelable) event.preventDefault();
    }

    /**
     * The touch of this event that started the drag, or undefined when the event is about other fingers.
     */
    private activeTouch(event: TouchEvent): Touch | undefined {
        return Array.from(event.changedTouches).find((touch) => touch.identifier === this.activeTouchId);
    }

    private handleTouchMove(event: TouchEvent) {
        if (event === this.lastTouchEvent) {
            return;
        }

        this.lastTouchEvent = event;
        const touch = this.activeTouch(event);

        if (touch) {
            this.onResize(touch as unknown as MouseEvent);
        }
    }

    private handleTouchEnd(event: TouchEvent) {
        if (event === this.lastTouchEvent) {
            return;
        }

        this.lastTouchEvent = event;

        if (!this.activeTouch(event)) {
            return;
        }

        this.activeTouchId = null;

        try {
            // Only a touch drag that started ends here; a touch that never started one changes nothing.
            if (this.dragging) {
                this.resizeEnd(event);
            }
        } finally {
            this.unbindTouchListeners();
        }
    }

    repeat(event, index, step) {
        this.resizeStart(event, index, true);
        this.onResize(event, step, true);
    }

    setTimer(event, index, step) {
        this.clearTimer();
        this.timer = setTimeout(() => {
            this.repeat(event, index, step);
        }, 40);
    }

    clearTimer() {
        if (this.timer) {
            clearTimeout(this.timer);
        }
    }

    /**
     * Resizes by one step at once on a key press. A held key repeats at most one step every 40ms.
     */
    resizeByKey(event: KeyboardEvent, index: number, step: number) {
        // A mouse drag owns the resize state; a key step during it would mix pixel and percent sizes.
        if (this.dragging) {
            return;
        }

        // Throttle instead of debounce: the OS can repeat keys faster than 40ms, which would cancel every pending step.
        const now = Date.now();
        if (event.repeat && now - this.lastKeyResizeTime < 40) {
            return;
        }

        this.clearTimer();
        this.lastKeyResizeTime = now;
        this.repeat(event, index, step);
    }

    onGutterKeyUp(event: KeyboardEvent) {
        // Only releasing a key that resizes in this layout ends the resize; tapping another key while one is held does not.
        const resizeKeys = this.horizontal() ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];

        if (resizeKeys.includes(event.code)) {
            this.endKeyboardResize(event);
        }
    }

    /**
     * Ends a keyboard resize when focus leaves the handle before the key is released.
     */
    onGutterBlur(event: FocusEvent) {
        this.endKeyboardResize(event);
    }

    private endKeyboardResize(event: KeyboardEvent | FocusEvent) {
        this.clearTimer();

        // Only end a resize that a key started: focusing the handle with Tab, or a key released during a mouse drag, must not end one.
        if (this.prevPanelIndex != null && !this.dragging) {
            this.resizeEnd(event);
        }
    }

    onGutterKeyDown(event, index) {
        switch (event.code) {
            case 'ArrowLeft': {
                if (this.layout === 'horizontal') {
                    this.resizeByKey(event, index, this.step * -1);
                }

                event.preventDefault();
                break;
            }

            case 'ArrowRight': {
                if (this.layout === 'horizontal') {
                    this.resizeByKey(event, index, this.step);
                }

                event.preventDefault();
                break;
            }

            case 'ArrowDown': {
                if (this.layout === 'vertical') {
                    this.resizeByKey(event, index, this.step * -1);
                }

                event.preventDefault();
                break;
            }

            case 'ArrowUp': {
                if (this.layout === 'vertical') {
                    this.resizeByKey(event, index, this.step);
                }

                event.preventDefault();
                break;
            }

            default:
                //no op
                break;
        }
    }

    /**
     * Checks the new sizes of the two panels around a gutter against their minSizes.
     * @param prevPanelIndex Index of the panel before the gutter. Defaults to the gutter being resized, or the first one.
     */
    validateResize(newPrevPanelSize: number, newNextPanelSize: number, prevPanelIndex: number = this.prevPanelIndex ?? 0) {
        // A panel without a minimum still cannot get a negative or invalid size.
        if (!Number.isFinite(newPrevPanelSize) || !Number.isFinite(newNextPanelSize) || newPrevPanelSize < 0 || newNextPanelSize < 0) {
            return false;
        }

        const prevMinSize = this.minSizes[prevPanelIndex];
        const nextMinSize = this.minSizes[prevPanelIndex + 1];

        if (prevMinSize && prevMinSize > newPrevPanelSize) {
            return false;
        }

        if (nextMinSize && nextMinSize > newNextPanelSize) {
            return false;
        }

        return true;
    }

    bindMouseListeners() {
        if (!this.mouseMoveListener) {
            this.mouseMoveListener = this.renderer.listen(this.document, 'mousemove', (event) => {
                this.onResize(event);
            });
        }

        if (!this.mouseUpListener) {
            // Listen in the capture phase, so an ancestor that stops mouseup cannot leave the drag open.
            const onMouseUp = (event: MouseEvent) => {
                try {
                    this.resizeEnd(event);
                } finally {
                    this.unbindMouseListeners();
                }
            };
            this.document.addEventListener('mouseup', onMouseUp, true);
            this.mouseUpListener = () => this.document.removeEventListener('mouseup', onMouseUp, true);
        }
    }

    bindTouchListeners() {
        if (!this.touchMoveListener) {
            this.touchMoveListener = this.renderer.listen(this.document, 'touchmove', (event) => {
                this.handleTouchMove(event);
            });
        }

        if (!this.touchEndListener) {
            this.touchEndListener = this.renderer.listen(this.document, 'touchend', (event) => {
                this.handleTouchEnd(event);
            });
        }

        if (!this.touchCancelListener) {
            this.touchCancelListener = this.renderer.listen(this.document, 'touchcancel', (event) => {
                this.handleTouchEnd(event);
            });
        }
    }

    unbindMouseListeners() {
        if (this.mouseMoveListener) {
            this.mouseMoveListener();
            this.mouseMoveListener = null;
        }

        if (this.mouseUpListener) {
            this.mouseUpListener();
            this.mouseUpListener = null;
        }
    }

    unbindTouchListeners() {
        if (this.touchMoveListener) {
            this.touchMoveListener();
            this.touchMoveListener = null;
        }

        if (this.touchEndListener) {
            this.touchEndListener();
            this.touchEndListener = null;
        }

        if (this.touchCancelListener) {
            this.touchCancelListener();
            this.touchCancelListener = null;
        }
    }

    clear() {
        this.dragging = false;
        this.size = null;
        this.startPos = null;
        this.prevPanelElement = null;
        this.nextPanelElement = null;
        this.prevPanelSize = null;
        this.nextPanelSize = null;
        this.gutterElement = null;
        this.prevPanelIndex = null;
    }

    onDestroy() {
        this.unbindMouseListeners();
        this.unbindTouchListeners();
        this.clearTimer();
    }

    isStateful() {
        return this.stateKey != null;
    }

    getStorage() {
        if (isPlatformBrowser(this.platformId)) {
            switch (this.stateStorage) {
                case 'local':
                    return this.document.defaultView?.localStorage;

                case 'session':
                    return this.document.defaultView?.sessionStorage;

                default:
                    throw new Error(this.stateStorage + ' is not a valid value for the state storage, supported values are "local" and "session".');
            }
        } else {
            throw new Error('Storage is not a available by default on the server.');
        }
    }

    saveState() {
        this.getStorage()?.setItem(this.stateKey as string, JSON.stringify(this._panelSizes));
    }

    restoreState() {
        const storedPanelSizes = this.readStoredPanelSizes();

        if (storedPanelSizes) {
            this.applyPanelSizes(storedPanelSizes);

            return true;
        }

        return false;
    }

    /**
     * Reads the stored sizes. Returns null unless they are valid JSON with one finite, non-negative number for each panel,
     * so a state saved for another panel count, or a damaged one, falls back to the initial sizes.
     * Sizes that add up to more than 100% are scaled down instead of rejected, so a saved layout is kept.
     */
    private readStoredPanelSizes(): number[] | null {
        const stateString = this.getStorage()?.getItem(this.stateKey as string);

        if (!stateString) {
            return null;
        }

        let storedPanelSizes: unknown;

        try {
            storedPanelSizes = JSON.parse(stateString);
        } catch {
            return null;
        }

        const isValid = Array.isArray(storedPanelSizes) && storedPanelSizes.length === this.panels.length && storedPanelSizes.every((size) => isPanelSize(size));

        return isValid ? fillPanelSizes(storedPanelSizes as number[]) : null;
    }

    /**
     * Sizes from the panelSizes input. A size of 0 is kept, so a panel can start collapsed.
     * A missing, negative or invalid size counts as missing; see fillPanelSizes for the rest.
     */
    private initialPanelSizes(): number[] {
        return fillPanelSizes(this.panels.map((panel, i) => (isPanelSize(this.panelSizes?.[i]) ? this.panelSizes[i] : null)));
    }

    /**
     * Applies the sizes to the panels and keeps a copy, so a later resize does not change the array passed in.
     */
    private applyPanelSizes(panelSizes: number[]) {
        const children = [...(this.el as ElementRef).nativeElement.children].filter((child) => child.getAttribute('data-pc-section') === 'panel');
        children.forEach((child, i) => {
            child.style.flexBasis = 'calc(' + panelSizes[i] + '% - ' + (this.panels.length - 1) * this.gutterSize + 'px)';
            this.updateCollapsedPanel(child, panelSizes[i]);
        });

        this._panelSizes = [...panelSizes];
        this.appliedPanelSizes.set([...panelSizes]);
        this.prevSizeInPercent.set(panelSizes[0]);
    }

    /**
     * A panel of size 0 gets flex-grow 0, or it would grow into the space that the gutters leave and show as a sliver.
     * Only collapsed panels are touched, so a flex-grow from panelStyle stays, and it comes back when the panel grows again.
     */
    private updateCollapsedPanel(panel: HTMLElement, size: number) {
        if (size === 0) {
            // A value other than 0 on a collapsed panel was set since it collapsed, for example by a new panelStyle: restore that one later.
            if (!this.collapsedPanels.has(panel) || panel.style.flexGrow !== '0') {
                this.collapsedPanels.set(panel, panel.style.flexGrow);
            }

            panel.style.flexGrow = '0';
        } else if (this.collapsedPanels.has(panel)) {
            panel.style.flexGrow = this.collapsedPanels.get(panel) as string;
            this.collapsedPanels.delete(panel);
        }
    }

    gutterStyle() {
        if (this.horizontal()) return { width: this.gutterSize + 'px' };
        else return { height: this.gutterSize + 'px' };
    }

    horizontal() {
        return this.layout === 'horizontal';
    }

    /**
     * Rounded size in percent of the panel before the gutter at the given index, for aria-valuenow.
     */
    ariaValueNow(index: number) {
        const size = this.appliedPanelSizes()[index];
        return size === undefined ? undefined : Math.round(size);
    }

    /**
     * Orientation of the divider, which is perpendicular to the panel layout.
     * Side-by-side panels are split by a vertical divider and stacked panels by a horizontal one.
     */
    gutterOrientation() {
        return this.horizontal() ? 'vertical' : 'horizontal';
    }

    get dataP() {
        return this.cn({
            [this.layout as string]: this.layout,
            nested: this.nestedState() != null
        });
    }
}

@NgModule({
    imports: [Splitter, SharedModule, BindModule],
    exports: [Splitter, SharedModule, BindModule]
})
export class SplitterModule {}

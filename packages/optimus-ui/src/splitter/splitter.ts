import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    ContentChildren,
    ElementRef,
    ErrorHandler,
    EventEmitter,
    forwardRef,
    inject,
    InjectionToken,
    Input,
    NgModule,
    numberAttribute,
    Output,
    QueryList,
    signal,
    ViewEncapsulation
} from '@angular/core';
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
 * The flex-grow that ngStyle sets on a panel for this panelStyle: '' when it sets none.
 * Applied to a detached element the way ngStyle applies it, so camelCase keys, units and the flex shorthand count too.
 */
function panelStyleFlexGrow(panelStyle: { [key: string]: any } | null | undefined, document: Document): string {
    const probe = document.createElement('div');

    Object.entries(panelStyle ?? {}).forEach(([key, value]) => {
        if (value == null) {
            return;
        }

        const [name, unit] = key.split('.');
        const styleValue = unit ? value + unit : String(value);

        // As the Angular renderer: dash-case names through setProperty, others as style properties, vendor prefixes included.
        if (name.includes('-')) {
            probe.style.setProperty(name, styleValue);
        } else {
            (probe.style as any)[name] = styleValue;
        }
    });

    return probe.style.flexGrow;
}

/**
 * Raises panels below their minimum to it. Unused space up to 100% pays for that first, then the room the other panels have above theirs.
 * Used for a restored layout, whose scaling could take a panel that ended a drag at its minimum just below it.
 * When the minimums cannot all fit, the sizes stay as they are.
 */
function respectMinSizes(panelSizes: number[], minSizes: number[]): number[] {
    const minimums = panelSizes.map((size, i) => Math.max(0, minSizes[i] || 0));
    const minimumTotal = minimums.reduce((total, minimum) => total + minimum, 0);
    const total = panelSizes.reduce((sum, size) => sum + size, 0);
    // Unused space up to 100% covers the shortfall first; the other panels give only what is left.
    const deficit = Math.max(0, panelSizes.reduce((sum, size, i) => sum + Math.max(0, minimums[i] - size), 0) - Math.max(0, 100 - total));
    const room = panelSizes.reduce((sum, size, i) => sum + Math.max(0, size - minimums[i]), 0);

    // Decimal minimums can add up to just over 100, for example 0.2 + 83.9 + 15.9; that still fits.
    if (minimumTotal > 100 + 1e-9 || panelSizes.every((size, i) => size >= minimums[i])) {
        return panelSizes;
    }

    const share = deficit > 0 && room > 0 ? Math.min(1, deficit / room) : 0;

    return panelSizes.map((size, i) => (size < minimums[i] ? minimums[i] : size - (size - minimums[i]) * share));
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
        // ngStyle can write a new flex-grow from panelStyle on a collapsed panel; close it again before the browser paints.
        this.syncCollapsedPanels();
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

    /**
     * Whether a panel was collapsed at the last sync, so the one after it still restores its flex-grow.
     */
    private hasCollapsedPanels = false;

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
     * Arrow keys held for the running keyboard resize. It ends when the last one is released.
     */
    private heldResizeKeys = new Set<string>();

    /**
     * Pointer position of the last drag move, so a drag can continue from there when the layout is replaced.
     */
    private lastPointerPos: number | null = null;

    /**
     * Sizes when the running resize started, restored when the browser cancels a touch drag.
     */
    private resizeStartSizes: number[] = [];

    private errorHandler = inject(ErrorHandler);

    /**
     * The last arrow key event of the running keyboard resize. Its end reports it, also when a blur or a pointer press ends it.
     */
    private lastKeyEvent: KeyboardEvent | null = null;

    /**
     * Whether the running pointer drag measures along the horizontal axis. A drag ignores moves after the layout changes axis.
     */
    private dragHorizontal: boolean | null = null;

    /**
     * Pending second save of a mouse drag, which runs after the mouseup has reached every handler, and the sizes saved first.
     */
    private pendingSaveTimer: ReturnType<typeof setTimeout> | null = null;

    private pendingSaveSizes: number[] | null = null;

    /**
     * The panelStyle at the last sync, as JSON, and the flex-grow it gives a panel.
     */
    private syncedPanelStyle: string | null = null;

    private syncedPanelFlexGrow = '';

    /**
     * Panels that were inert before they collapsed. They stay inert when they reopen.
     */
    private inertBeforeCollapse = new WeakSet<HTMLElement>();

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

        if (isKeyDown) {
            this.lastKeyEvent = event as unknown as KeyboardEvent;
        }

        if (isNewResize) {
            // A save that is still pending belongs to the previous resize, so it stores the sizes before this one.
            this.flushPendingSave();
            this.resizeStartSizes = [...this._panelSizes];
        }

        if (!isKeyDown) {
            this.dragging = true;
            this.dragHorizontal = this.horizontal();
            this.startPos = this.horizontal() ? (event instanceof MouseEvent ? event.pageX : event.changedTouches[0].pageX) : event instanceof MouseEvent ? event.pageY : event.changedTouches[0].pageY;
            this.lastPointerPos = this.startPos;
        }

        this.prevPanelElement = this.gutterElement.previousElementSibling as HTMLElement;
        this.nextPanelElement = this.gutterElement.nextElementSibling as HTMLElement;

        if (isKeyDown) {
            this.prevPanelSize = this.horizontal() ? getOuterWidth(this.prevPanelElement, true) : getOuterHeight(this.prevPanelElement, true);
            this.nextPanelSize = this.horizontal() ? getOuterWidth(this.nextPanelElement, true) : getOuterHeight(this.nextPanelElement, true);
        } else {
            const measuredPrevPanelSize = (100 * (this.horizontal() ? getOuterWidth(this.prevPanelElement, true) : getOuterHeight(this.prevPanelElement, true))) / this.size;
            const measuredNextPanelSize = (100 * (this.horizontal() ? getOuterWidth(this.nextPanelElement, true) : getOuterHeight(this.nextPanelElement, true))) / this.size;
            [this.prevPanelSize, this.nextPanelSize] = this.appliedPair(index, measuredPrevPanelSize, measuredNextPanelSize);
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
        // The pair keeps the total it had at the start, so rounding the movement cannot make the minimums look infeasible.
        let pairTotal = (this.prevPanelSize as number) + (this.nextPanelSize as number);

        if (isKeyDown) {
            const size = this.size ?? 1;
            // In RTL the first panel is on the right, so moving the gutter right shrinks it. In a vertical layout, a positive step moves the gutter up.
            const signedStep = this.horizontal() ? (isRTL(this.el.nativeElement) ? -(step ?? 0) : (step ?? 0)) : -(step ?? 0);
            const [basePrevPanelSize, baseNextPanelSize] = this.appliedPair(this.prevPanelIndex, (100 * (this.prevPanelSize ?? 0)) / size, (100 * (this.nextPanelSize ?? 0)) / size);
            const delta = (100 * signedStep) / size;

            newPrevPanelSize = basePrevPanelSize + delta;
            newNextPanelSize = baseNextPanelSize - delta;
            pairTotal = basePrevPanelSize + baseNextPanelSize;
        } else {
            // The start position and size were measured along the old axis; the move handlers end such a drag.
            if (this.dragHorizontal !== this.horizontal()) {
                return;
            }

            this.lastPointerPos = this.horizontal() ? event.pageX : event.pageY;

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

        [newPrevPanelSize, newNextPanelSize] = this.clampResize(newPrevPanelSize, newNextPanelSize, this.prevPanelIndex, pairTotal);

        if (this.validateResize(newPrevPanelSize, newNextPanelSize, this.prevPanelIndex)) {
            (this.prevPanelElement as HTMLElement).style.flexBasis = 'calc(' + newPrevPanelSize + '% - ' + (this.panels.length - 1) * this.gutterSize + 'px)';
            (this.nextPanelElement as HTMLElement).style.flexBasis = 'calc(' + newNextPanelSize + '% - ' + (this.panels.length - 1) * this.gutterSize + 'px)';

            // A new array, so the sizes of an emitted event do not change with later resizes.
            const panelSizes = [...this._panelSizes];
            panelSizes[this.prevPanelIndex] = newPrevPanelSize;
            panelSizes[this.prevPanelIndex + 1] = newNextPanelSize;
            this._panelSizes = panelSizes;
            this.appliedPanelSizes.set([...panelSizes]);
            this.prevSizeInPercent.set(newPrevPanelSize);
            this.syncCollapsedPanels();
        }
    }

    /**
     * The applied sizes of the two panels around a gutter, as the starting point of a resize.
     * Measured sizes leave out a fixed share of the gutters, so starting from them would make the stored sizes add up
     * to less than 100% and the first move jump. They are only used before any size is applied.
     */
    private appliedPair(prevPanelIndex: number, measuredPrevPanelSize: number, measuredNextPanelSize: number): [number, number] {
        const prevPanelSize = this._panelSizes[prevPanelIndex];
        const nextPanelSize = this._panelSizes[prevPanelIndex + 1];

        return isPanelSize(prevPanelSize) && isPanelSize(nextPanelSize) ? [prevPanelSize, nextPanelSize] : [measuredPrevPanelSize, measuredNextPanelSize];
    }

    /**
     * Keeps a resize inside the minSizes of the two panels and above 0, so a fast drag past the edge stops there
     * instead of being dropped. When both minimums cannot fit, the sizes are returned unchanged and validateResize rejects them.
     * @param total The total of the pair at the start of the resize, which the two new sizes share.
     */
    private clampResize(newPrevPanelSize: number, newNextPanelSize: number, prevPanelIndex: number, total: number): [number, number] {
        const prevMinSize = Math.max(0, this.minSizes[prevPanelIndex] || 0);
        const nextMinSize = Math.max(0, this.minSizes[prevPanelIndex + 1] || 0);

        if (!Number.isFinite(total) || !Number.isFinite(newPrevPanelSize) || prevMinSize + nextMinSize > total + 1e-9) {
            return [newPrevPanelSize, newNextPanelSize];
        }

        // Subtractions can round to just below a minimum, which validateResize would reject, so both results keep their minimum.
        const clampedPrevPanelSize = Math.max(prevMinSize, Math.min(Math.max(newPrevPanelSize, prevMinSize), total - nextMinSize));

        return [clampedPrevPanelSize, Math.max(nextMinSize, total - clampedPrevPanelSize)];
    }

    /**
     * @param persist Whether to save the sizes when the splitter is stateful. A cancelled touch drag does not save.
     */
    resizeEnd(event: MouseEvent | TouchEvent | KeyboardEvent | FocusEvent, persist = true, saveAgainAfterHandlers = false) {
        const sizes = [...this._panelSizes];

        // The resize ends even when the state cannot be saved, for example when the storage is full or access is denied.
        // The failure goes to the ErrorHandler instead of escaping from a document listener.
        try {
            if (persist && this.isStateful()) {
                this.saveState();
            }
        } catch (error) {
            this.reportError(error);
        } finally {
            // Scheduled before the emit, so a resize that a subscriber starts finds it and saves it first.
            if (persist && saveAgainAfterHandlers) {
                this.scheduleSave(sizes);
            }

            removeClass(this.gutterElement as any, 'p-splitter-gutter-resizing');
            (this.gutterElement as HTMLElement | null)?.setAttribute('data-p-gutter-resizing', 'false');
            removeClass((this.el as ElementRef).nativeElement, 'p-splitter-resizing');
            (this.el as ElementRef).nativeElement.removeAttribute('data-p-resizing');
            this.clear();

            // Emitted last: a subscriber that moves focus blurs the handle, which must find the resize already ended.
            // The event type stays as it was for compatibility; a keyboard resize passes its KeyboardEvent, as it always did.
            this.onResizeEnd.emit({ originalEvent: event as SplitterResizeEndEvent['originalEvent'], sizes });
        }
    }

    /**
     * Reports an error after the current handler, so an ErrorHandler that throws cannot stop the press that is starting a drag.
     */
    private reportError(error: unknown) {
        queueMicrotask(() => {
            try {
                this.errorHandler.handleError(error);
            } catch (handlerError) {
                // The ErrorHandler itself failed; keep both errors visible without raising an uncaught one.
                console.error(error, handlerError);
            }
        });
    }

    /**
     * Saves a mouse drag again once the mouseup has reached every handler, if the sizes changed since the end saved them.
     * The mouseup is caught in the capture phase, before handlers that may still replace panelSizes.
     */
    private scheduleSave(savedSizes: number[]) {
        if (!this.isStateful()) {
            return;
        }

        this.clearPendingSave();
        this.pendingSaveSizes = savedSizes;
        this.pendingSaveTimer = setTimeout(() => this.flushPendingSave());
    }

    private flushPendingSave() {
        if (this.pendingSaveTimer == null) {
            return;
        }

        const savedSizes = this.pendingSaveSizes;
        this.clearPendingSave();

        if (!this.isStateful() || (savedSizes && savedSizes.length === this._panelSizes.length && savedSizes.every((size, i) => size === this._panelSizes[i]))) {
            return;
        }

        try {
            this.saveState();
        } catch (error) {
            this.reportError(error);
        }
    }

    private clearPendingSave() {
        if (this.pendingSaveTimer != null) {
            clearTimeout(this.pendingSaveTimer);
            this.pendingSaveTimer = null;
        }

        this.pendingSaveSizes = null;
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

            // The keyboard resize ends with its own last key event, not with this press. A failed save is reported by resizeEnd, so the press still starts its drag.
            this.resizeEnd(this.lastKeyEvent ?? event);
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

        if (touch && !this.endDragOnAxisChange(event)) {
            this.onResize(touch as unknown as MouseEvent);
        }
    }

    /**
     * Ends a drag at its next move once the layout changed axis: its start position and size were measured on the old axis.
     */
    private endDragOnAxisChange(event: MouseEvent | TouchEvent): boolean {
        if (!this.dragging || this.dragHorizontal === this.horizontal()) {
            return false;
        }

        this.activeTouchId = null;
        this.unbindMouseListeners();
        this.unbindTouchListeners();
        this.resizeEnd(event);

        return true;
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

        // Unbound first, so a drag that an onResizeEnd subscriber starts keeps the listeners it binds.
        this.unbindTouchListeners();

        // Only a touch drag that started ends here; a touch that never started one changes nothing.
        if (this.dragging) {
            // A cancelled touch is not a completed resize: the layout goes back to where it started, and nothing is saved.
            if (event.type === 'touchcancel') {
                if (this.resizeStartSizes.length) {
                    this.applyPanelSizes(this.resizeStartSizes);
                }

                this.resizeEnd(event, false);
            } else {
                this.resizeEnd(event);
            }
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

        this.heldResizeKeys.add(event.code);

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
        // The resize ends when the last held resize key is released; other keys, and one of two held arrows, do not end it.
        if (this.heldResizeKeys.delete(event.code) && this.heldResizeKeys.size === 0) {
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
        this.heldResizeKeys.clear();
        // A blur ends the resize with its last arrow key event, so the end event keeps the type of its start event.
        const endEvent = event instanceof KeyboardEvent ? event : (this.lastKeyEvent ?? event);

        // Only end a resize that a key started: focusing the handle with Tab, or a key released during a mouse drag, must not end one.
        if (this.prevPanelIndex != null && !this.dragging) {
            this.resizeEnd(endEvent);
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
                if (!this.endDragOnAxisChange(event)) {
                    this.onResize(event);
                }
            });
        }

        if (!this.mouseUpListener) {
            // Listen in the capture phase, so an ancestor that stops mouseup cannot leave the drag open.
            const onMouseUp = (event: MouseEvent) => {
                // Unbound first, so a drag that an onResizeEnd subscriber starts keeps the listeners it binds.
                this.unbindMouseListeners();
                this.resizeEnd(event, true, true);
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
        this.lastPointerPos = null;
        this.dragHorizontal = null;
        this.lastKeyEvent = null;
        this.heldResizeKeys.clear();
    }

    onDestroy() {
        this.unbindMouseListeners();
        this.unbindTouchListeners();
        this.clearTimer();
        // A drag that ended just before the splitter goes away is still saved.
        this.flushPendingSave();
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
        let stateString: string | null | undefined;

        try {
            stateString = this.getStorage()?.getItem(this.stateKey as string);
        } catch (error) {
            // Denied storage access falls back to the initial sizes. An invalid stateStorage value is a configuration error and stays visible.
            if (this.stateStorage === 'local' || this.stateStorage === 'session') {
                return null;
            }

            throw error;
        }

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

        return isValid ? respectMinSizes(fillPanelSizes(storedPanelSizes as number[]), this.minSizes) : null;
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
        });

        this._panelSizes = [...panelSizes];
        this.appliedPanelSizes.set([...panelSizes]);
        this.prevSizeInPercent.set(panelSizes[0]);
        this.syncCollapsedPanels();

        // A cancelled touch goes back to the latest layout that the app set, not to one it has replaced since.
        if (this.prevPanelIndex != null) {
            this.resizeStartSizes = [...panelSizes];
        }

        // A drag that runs while the layout is replaced continues from the new sizes, from where the pointer is now.
        // A drag whose axis changed has no pointer position on the new axis, so it is not rebased. It ends at its next move,
        // also when the axis changes back first, as it could not continue from the replaced layout.
        if (this.dragging && this.dragHorizontal !== this.horizontal()) {
            this.dragHorizontal = null;
        } else if (this.dragging && this.prevPanelIndex != null) {
            this.prevPanelSize = panelSizes[this.prevPanelIndex];
            this.nextPanelSize = panelSizes[this.prevPanelIndex + 1];
            this.startPos = this.lastPointerPos ?? this.startPos;
        }
    }

    private syncCollapsedPanels() {
        const panelSizes = this.appliedPanelSizes();

        // A new panelStyle can set flex-grow 0 itself, which looks like the override; it is still the value to restore.
        // Tracked on every sync, and only computed when panelStyle changes.
        const previousPanelFlexGrow = this.syncedPanelFlexGrow;
        const panelStyleKey = JSON.stringify(this.panelStyle ?? null);
        if (panelStyleKey !== this.syncedPanelStyle) {
            this.syncedPanelStyle = panelStyleKey;
            this.syncedPanelFlexGrow = panelStyleFlexGrow(this.panelStyle, this.document);
        }
        const panelFlexGrow = this.syncedPanelFlexGrow;

        // Runs after every view check, so it does no DOM work unless a panel is or was collapsed.
        if (!panelSizes.some((size) => size === 0) && !this.hasCollapsedPanels) {
            return;
        }

        this.hasCollapsedPanels = panelSizes.some((size) => size === 0);
        const children = [...(this.el as ElementRef).nativeElement.children].filter((child) => child.getAttribute('data-pc-section') === 'panel');
        children.forEach((child, i) => {
            if (panelSizes[i] !== undefined) {
                this.updateCollapsedPanel(child, panelSizes[i]);

                // Only a value that came from the old panelStyle follows the new one; one from elsewhere, such as a PT style, stays.
                if (panelFlexGrow !== previousPanelFlexGrow && this.collapsedPanels.get(child) === previousPanelFlexGrow) {
                    this.collapsedPanels.set(child, panelFlexGrow);
                }
            }
        });
    }

    /**
     * A panel of size 0 gets flex-grow 0, or it would grow into the space that the gutters leave and show as a sliver.
     * Only collapsed panels are touched, so a flex-grow from panelStyle stays, and it comes back when the panel grows again.
     * A collapsed panel is also inert, so Tab cannot reach controls that cannot be seen. The gutters are not inside it.
     */
    private updateCollapsedPanel(panel: HTMLElement, size: number) {
        if (size === 0) {
            // A value other than 0 on a collapsed panel was set since it collapsed, for example by a new panelStyle: restore that one later.
            if (!this.collapsedPanels.has(panel)) {
                if (panel.hasAttribute('inert')) {
                    this.inertBeforeCollapse.add(panel);
                } else {
                    this.inertBeforeCollapse.delete(panel);
                }
            }

            if (!this.collapsedPanels.has(panel) || panel.style.flexGrow !== '0') {
                this.collapsedPanels.set(panel, panel.style.flexGrow);
            }

            panel.style.flexGrow = '0';
            panel.setAttribute('inert', '');
        } else if (this.collapsedPanels.has(panel)) {
            panel.style.flexGrow = this.collapsedPanels.get(panel) as string;

            if (!this.inertBeforeCollapse.has(panel)) {
                panel.removeAttribute('inert');
            }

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

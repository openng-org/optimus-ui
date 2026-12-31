import { CommonModule } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    ContentChild,
    ContentChildren,
    ElementRef,
    EventEmitter,
    inject,
    InjectionToken,
    input,
    Input,
    NgModule,
    numberAttribute,
    Output,
    QueryList,
    TemplateRef,
    ViewChild,
    ViewEncapsulation
} from '@angular/core';
import { MotionEvent, MotionOptions } from '@openng/optimus-ui-motion';
import { addClass, appendChild, removeClass, setAttribute } from '@openng/optimus-ui-utils';
import { PrimeTemplate, SharedModule } from '@openng/optimus-ui/api';
import { BaseComponent, PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { Bind } from '@openng/optimus-ui/bind';
import { Button, ButtonProps } from '@openng/optimus-ui/button';
import { blockBodyScroll, unblockBodyScroll } from '@openng/optimus-ui/dom';
import { FocusTrapModule } from '@openng/optimus-ui/focustrap';
import { TimesIcon } from '@openng/optimus-ui/icons';
import { MotionDirective, MotionModule } from '@openng/optimus-ui/motion';
import { Nullable, VoidListener } from '@openng/optimus-ui/ts-helpers';
import { DrawerPassThrough } from '@openng/optimus-ui/types/drawer';
import { ZIndexUtils } from '@openng/optimus-ui/utils';
import { DrawerStyle } from './style/drawerstyle';

const DRAWER_INSTANCE = new InjectionToken<Drawer>('DRAWER_INSTANCE');

/**
 * Sidebar is a panel component displayed as an overlay at the edges of the screen.
 * @group Components
 */
@Component({
    selector: 'p-drawer',
    standalone: true,
    imports: [CommonModule, Button, TimesIcon, SharedModule, Bind, FocusTrapModule, MotionModule],
    providers: [DrawerStyle, { provide: DRAWER_INSTANCE, useExisting: Drawer }, { provide: PARENT_INSTANCE, useExisting: Drawer }],
    hostDirectives: [Bind],
    template: `
        @if (modalVisible) {
            <div
                #container
                [pBind]="ptm('root')"
                [pMotion]="visible"
                [pMotionAppear]="true"
                [pMotionEnterActiveClass]="$enterAnimation()"
                [pMotionLeaveActiveClass]="$leaveAnimation()"
                [pMotionOptions]="computedMotionOptions()"
                [class]="cn(cx('root'), styleClass)"
                [style]="style"
                role="complementary"
                pFocusTrap
                [attr.data-p]="dataP"
                [attr.data-p-open]="visible"
            >
                @if (headlessTemplate || _headlessTemplate) {
                    <ng-container *ngTemplateOutlet="headlessTemplate || _headlessTemplate"></ng-container>
                } @else {
                    <div [pBind]="ptm('header')" [ngClass]="cx('header')" [attr.data-pc-section]="'header'">
                        <ng-container *ngTemplateOutlet="headerTemplate || _headerTemplate"></ng-container>
                        @if (header) {
                            <div [pBind]="ptm('title')" [class]="cx('title')">{{ header }}</div>
                        }
                        @if (showCloseIcon && closable) {
                            <p-button
                                [pt]="ptm('pcCloseButton')"
                                [ngClass]="cx('pcCloseButton')"
                                (onClick)="close($event)"
                                (keydown.enter)="close($event)"
                                [buttonProps]="closeButtonProps"
                                [ariaLabel]="ariaCloseLabel"
                                [attr.data-pc-group-section]="'iconcontainer'"
                                [unstyled]="unstyled()"
                            >
                                <ng-template #icon>
                                    @if (!closeIconTemplate && !_closeIconTemplate) {
                                        <svg data-p-icon="times" [attr.data-pc-section]="'closeicon'" />
                                    }
                                    <ng-template *ngTemplateOutlet="closeIconTemplate || _closeIconTemplate"></ng-template>
                                </ng-template>
                            </p-button>
                        }
                    </div>

                    <div [pBind]="ptm('content')" [ngClass]="cx('content')" [attr.data-pc-section]="'content'">
                        <ng-content></ng-content>
                        <ng-container *ngTemplateOutlet="contentTemplate || _contentTemplate"></ng-container>
                    </div>

                    @if (footerTemplate || _footerTemplate) {
                        <div [pBind]="ptm('footer')" [ngClass]="cx('footer')" [attr.data-pc-section]="'footer'">
                            <ng-container *ngTemplateOutlet="footerTemplate || _footerTemplate"></ng-container>
                        </div>
                    }
                }
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None
})
export class Drawer extends BaseComponent<DrawerPassThrough> {
    componentName = 'Drawer';

    $pcDrawer: Drawer | undefined = inject(DRAWER_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('host'));
    }
    /**
     * Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @defaultValue 'self'
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
    /**
     * The motion options.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);

    computedMotionOptions = computed<MotionOptions>(() => {
        const options: MotionOptions = { ...this.ptm('motion'), ...this.motionOptions() };

        return {
            ...options,
            onBeforeEnter: (event) => {
                if (event) {
                    this.onBeforeEnter(event);
                }

                options.onBeforeEnter?.(event);
            },
            onBeforeLeave: (event) => {
                if (!this.$unstyled() && !this.visible && this.modalVisible) {
                    this.disableModality();
                }

                options.onBeforeLeave?.(event);
            },
            onAfterLeave: (event) => {
                if (!this.visible && this.modalVisible) {
                    this.onAfterLeave();
                }

                options.onAfterLeave?.(event);
            }
        };
    });
    /**
     * Whether to block scrolling of the document when drawer is active.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) blockScroll: boolean = false;
    /**
     * Inline style of the component.
     * @group Props
     */
    @Input() style: { [klass: string]: any } | null | undefined;
    /**
     * Style class of the component.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Aria label of the close icon.
     * @group Props
     */
    @Input() ariaCloseLabel: string | undefined;
    /**
     * Whether to automatically manage layering.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoZIndex: boolean = true;
    /**
     * Base zIndex value to use in layering.
     * @group Props
     */
    @Input({ transform: numberAttribute }) baseZIndex: number = 0;
    /**
     * Whether an overlay mask is displayed behind the drawer.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) modal: boolean = true;
    /**
     * Used to pass all properties of the ButtonProps to the Button component.
     * @group Props
     */
    @Input() closeButtonProps: ButtonProps = { severity: 'secondary', text: true, rounded: true };
    /**
     * Whether to dismiss drawer on click of the mask.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) dismissible: boolean = true;
    /**
     * Whether to display the close icon.
     * @group Props
     * @deprecated use 'closable' instead.
     */
    @Input({ transform: booleanAttribute }) showCloseIcon: boolean = true;
    /**
     * Specifies if pressing escape key should hide the drawer.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) closeOnEscape: boolean = true;
    /**
     * Transition options of the animation.
     * @group Props
     * @deprecated since v21.0.0. Use `motionOptions` instead.
     */
    @Input() transitionOptions: string = '150ms cubic-bezier(0, 0, 0.2, 1)';
    /**
     * The visible property is an input that determines the visibility of the component.
     * @defaultValue false
     * @group Props
     */
    @Input() get visible(): boolean {
        return this._visible ?? false;
    }
    set visible(value: boolean) {
        const wasVisible = this.visible;
        this._visible = value;

        if (this._visible && !wasVisible) {
            const container = this.container;
            this.modalVisible = true;
            afterNextRender(() => this.restoreModalityOnOpen(container), { injector: this.injector });
        } else if (!this._visible && this.modalVisible) {
            const container = this.container;
            if (!container) {
                this.onAfterLeave();
            } else if (this.panelMotion?.isPhaseEnabled('leave') === false) {
                afterNextRender(
                    () => {
                        if (!this.visible && this.container === container) {
                            this.onAfterLeave();
                        }
                    },
                    { injector: this.injector }
                );
            }
        }
    }

    /**
     * Specifies the position of the drawer, valid values are "left", "right", "bottom" and "top".
     * @defaultValue 'left'
     * @group Props
     */
    position = input<'left' | 'right' | 'bottom' | 'top' | 'full'>('left');
    /**
     * Adds a close icon to the header to hide the dialog.
     * @defaultValue false
     * @group Props
     */
    fullScreen = input<boolean>(false);

    $enterAnimation = computed(() => (this.fullScreen() ? 'p-drawer-enter-full' : `p-drawer-enter-${this.position()}`));

    $leaveAnimation = computed(() => (this.fullScreen() ? 'p-drawer-leave-full' : `p-drawer-leave-${this.position()}`));

    /**
     * Title content of the dialog.
     * @group Props
     */
    @Input() header: string | undefined;
    /**
     * Style of the mask.
     * @group Props
     */
    @Input() maskStyle: { [klass: string]: any } | null | undefined;
    /**
     * Whether to display close button.
     * @group Props
     * @defaultValue true
     */
    @Input({ transform: booleanAttribute }) closable: boolean = true;
    /**
     * Callback to invoke when dialog is shown.
     * @group Emits
     */
    @Output() onShow: EventEmitter<any> = new EventEmitter<any>();
    /**
     * Callback to invoke when dialog is hidden.
     * @group Emits
     */
    @Output() onHide: EventEmitter<any> = new EventEmitter<any>();
    /**
     * Callback to invoke when dialog visibility is changed.
     * @param {boolean} value - Visible value.
     * @group Emits
     */
    @Output() visibleChange: EventEmitter<boolean> = new EventEmitter<boolean>();

    @ViewChild('container') containerViewChild: ElementRef | undefined;

    @ViewChild('container', { read: MotionDirective }) private panelMotion?: MotionDirective;

    @ViewChild('closeButton') closeButtonViewChild: ElementRef | undefined;

    initialized: boolean | undefined;

    _visible: boolean | undefined;

    _position: string = 'left';

    _fullScreen: boolean = false;

    modalVisible: boolean = false;

    container: Nullable<HTMLDivElement>;

    mask: Nullable<HTMLDivElement>;

    maskClickListener: VoidListener;

    documentEscapeListener: VoidListener;

    private maskLeave?: Promise<unknown>;

    private zIndexForLayering: Nullable<number>;

    private zIndexRegistered = false;

    _componentStyle = inject(DrawerStyle);

    onAfterViewInit() {
        this.initialized = true;
    }
    /**
     * Custom header template.
     * @group Templates
     */
    @ContentChild('header', { descendants: false }) headerTemplate: TemplateRef<void> | undefined;
    /**
     * Custom footer template.
     * @group Templates
     */
    @ContentChild('footer', { descendants: false }) footerTemplate: TemplateRef<void> | undefined;
    /**
     * Custom content template.
     * @group Templates
     */
    @ContentChild('content', { descendants: false }) contentTemplate: TemplateRef<void> | undefined;
    /**
     * Custom close icon template.
     * @group Templates
     */
    @ContentChild('closeicon', { descendants: false }) closeIconTemplate: TemplateRef<void> | undefined;
    /**
     * Custom headless template to replace the entire drawer content.
     * @group Templates
     */
    @ContentChild('headless', { descendants: false }) headlessTemplate: TemplateRef<void> | undefined;

    $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    _headerTemplate: TemplateRef<void> | undefined;

    _footerTemplate: TemplateRef<void> | undefined;

    _contentTemplate: TemplateRef<void> | undefined;

    _closeIconTemplate: TemplateRef<void> | undefined;

    _headlessTemplate: TemplateRef<void> | undefined;

    @ContentChildren(PrimeTemplate) templates: QueryList<PrimeTemplate> | undefined;

    onAfterContentInit() {
        this.templates?.forEach((item) => {
            switch (item.getType()) {
                case 'content':
                    this._contentTemplate = item.template;
                    break;
                case 'header':
                    this._headerTemplate = item.template;
                    break;
                case 'footer':
                    this._footerTemplate = item.template;
                    break;
                case 'closeicon':
                    this._closeIconTemplate = item.template;
                    break;
                case 'headless':
                    this._headlessTemplate = item.template;
                    break;

                default:
                    this._contentTemplate = item.template;
                    break;
            }
        });
    }

    show() {
        this.container?.setAttribute(this.$attrSelector, '');
        this.releaseZIndex();

        if (this.autoZIndex) {
            ZIndexUtils.set('modal', this.container, this.baseZIndex || this.config.zIndex.modal);
            this.zIndexRegistered = true;
        } else {
            this.zIndexForLayering = ZIndexUtils.generateZIndex('modal', this.baseZIndex || this.config.zIndex.modal);
        }

        if (this.modal) {
            this.enableModality();
        }

        this.onShow.emit({});
        this.visibleChange.emit(true);
    }

    hide(emit: boolean = true) {
        if (emit) {
            this.onHide.emit({});
        }

        this.disableModality();
    }

    close(event: Event) {
        this.onHide.emit({});
        this.visibleChange.emit(false);
        this.cd.markForCheck();
        event.preventDefault();
    }

    enableModality() {
        const zIndex = this.container ? this.getContainerZIndex(this.container) : undefined;
        const style = `${zIndex === undefined ? '' : `z-index: ${zIndex - 1};`}${this.getMaskStyle()}`;

        if (this.mask) {
            if (this.maskLeave) {
                this.maskLeave = undefined;
                removeClass(this.mask, 'p-overlay-mask-leave-active');
                addClass(this.mask, 'p-overlay-mask-enter-active');
            }

            setAttribute(this.mask, 'style', style);
        } else {
            const mask: HTMLDivElement = this.renderer.createElement('div');
            this.mask = mask;
            setAttribute(mask, 'style', style);
            setAttribute(mask, 'data-p', this.dataP);
            addClass(mask, this.cx('mask'));

            this.maskClickListener = this.renderer.listen(mask, 'click', (event: Event) => {
                if (this.visible && this.dismissible) {
                    this.close(event);
                }
            });

            this.renderer.appendChild(this.document.body, mask);
        }

        if (this.blockScroll) {
            blockBodyScroll(this);
        } else {
            unblockBodyScroll(this);
        }
    }

    getMaskStyle() {
        return this.maskStyle
            ? Object.entries(this.maskStyle)
                  .map(([key, value]) => `${key}: ${value}`)
                  .join('; ')
            : '';
    }

    disableModality() {
        const mask = this.mask;
        if (!mask || this.maskLeave) {
            return;
        }

        if (this.$unstyled() || typeof mask.getAnimations !== 'function') {
            this.destroyModal();
            return;
        }

        removeClass(mask, 'p-overlay-mask-enter-active');
        const previousAnimations = new Set(mask.getAnimations());
        addClass(mask, 'p-overlay-mask-leave-active');
        const animations = mask.getAnimations().filter((animation) => !previousAnimations.has(animation) && animation.playState === 'running' && Number.isFinite(Number(animation.effect?.getComputedTiming().endTime)));
        if (animations.length === 0) {
            this.destroyModal();
            return;
        }

        const leave = Promise.allSettled(animations.map((animation) => animation.finished));
        this.maskLeave = leave;
        void leave.then(() => {
            if (this.maskLeave === leave) {
                this.destroyModal();
            }
        });
    }

    destroyModal() {
        this.maskLeave = undefined;
        this.unbindMaskClickListener();

        if (this.mask) {
            this.renderer.removeChild(this.document.body, this.mask);
        }

        unblockBodyScroll(this);

        this.mask = null;
    }

    onBeforeEnter(event: MotionEvent) {
        if (!this.visible) {
            return;
        }

        this.container = event.element as HTMLDivElement;
        this.appendContainer();
        this.show();
        this.bindDocumentEscapeListener();
    }

    private restoreModalityOnOpen(previousContainer: Nullable<HTMLDivElement>) {
        if (!this.visible) {
            return;
        }

        const element = this.containerViewChild?.nativeElement;
        if (element && !this.container && this.panelMotion?.isPhaseEnabled('enter') === false) {
            this.onBeforeEnter({ element });
        } else if (this.container && this.container === previousContainer) {
            if (this.modal) {
                this.enableModality();
            } else if (this.mask) {
                this.destroyModal();
            }
        }
    }

    onAfterLeave() {
        this.hide(false);
        this.releaseZIndex();
        this.unbindDocumentEscapeListener();
        this.modalVisible = false;
        this.container = null;
        this.cd.markForCheck();
    }

    appendContainer() {
        if (this.$appendTo() && this.$appendTo() !== 'self') {
            if (this.$appendTo() === 'body') {
                appendChild(this.document.body, this.container!);
            } else {
                appendChild(this.$appendTo(), this.container!);
            }
        }
    }

    bindDocumentEscapeListener() {
        const documentTarget: any = this.el ? this.el.nativeElement.ownerDocument : this.document;

        this.unbindDocumentEscapeListener();
        this.documentEscapeListener = this.renderer.listen(documentTarget, 'keydown', (event) => {
            if (event.key === 'Escape' && this.container && this.closeOnEscape && this.visible) {
                // Leave the key to an overlay opened on top of the drawer, such as a menu or a select panel.
                const currentZIndex = ZIndexUtils.getCurrent();
                if (ZIndexUtils.get(this.container) === currentZIndex || this.zIndexForLayering === currentZIndex) {
                    this.close(event);
                }
            }
        });
    }

    private getContainerZIndex(container: HTMLDivElement): number | undefined {
        const value = Number.parseInt(this.document.defaultView?.getComputedStyle(container).zIndex ?? '', 10);
        return Number.isNaN(value) ? undefined : value;
    }

    private releaseZIndex() {
        if (this.zIndexRegistered) {
            ZIndexUtils.clear(this.container);
            this.zIndexRegistered = false;
        }

        this.releaseLayering();
    }

    private releaseLayering() {
        if (this.zIndexForLayering) {
            ZIndexUtils.revertZIndex(this.zIndexForLayering);
            this.zIndexForLayering = null;
        }
    }

    unbindDocumentEscapeListener() {
        if (this.documentEscapeListener) {
            this.documentEscapeListener();
            this.documentEscapeListener = null;
        }
    }

    unbindMaskClickListener() {
        if (this.maskClickListener) {
            this.maskClickListener();
            this.maskClickListener = null;
        }
    }

    unbindGlobalListeners() {
        this.unbindMaskClickListener();
        this.unbindDocumentEscapeListener();
    }

    onDestroy() {
        this.initialized = false;

        if (this.mask) {
            this.destroyModal();
        }

        if (this.$appendTo() && this.container) {
            this.renderer.appendChild(this.el.nativeElement, this.container);
        }

        this.releaseZIndex();
        this.container = null;
        this.unbindGlobalListeners();
    }

    get dataP() {
        return this.cn({
            'full-screen': this.position() === 'full',
            [this.position()]: this.position(),
            open: this.visible,
            modal: this.modal
        });
    }
}

@NgModule({
    imports: [Drawer, SharedModule],
    exports: [Drawer, SharedModule]
})
export class DrawerModule {}

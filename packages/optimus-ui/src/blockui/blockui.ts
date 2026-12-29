import { CommonModule, isPlatformBrowser } from '@angular/common';
import { afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, effect, ElementRef, inject, input, NgModule, numberAttribute, signal, TemplateRef, untracked, ViewEncapsulation, contentChild, contentChildren } from '@angular/core';
import { blockBodyScroll, unblockBodyScroll } from '@openng/optimus-ui-utils';
import { PrimeTemplate, SharedModule } from '@openng/optimus-ui/api';
import { BaseComponent, PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { Bind } from '@openng/optimus-ui/bind';
import { BlockUIPassThrough } from '@openng/optimus-ui/types/blockui';
import { ZIndexUtils } from '@openng/optimus-ui/utils';
import { BlockUiStyle } from './style/blockuistyle';

/**
 * BlockUI can either block other components or the whole page.
 * @group Components
 */
@Component({
    selector: 'p-blockUI, p-blockui, p-block-ui',
    imports: [CommonModule, SharedModule],
    template: `
        <ng-content></ng-content>
        <ng-container *ngTemplateOutlet="contentTemplate() || _contentTemplate"></ng-container>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [BlockUiStyle, { provide: PARENT_INSTANCE, useExisting: BlockUI }],
    host: {
        '[attr.aria-busy]': '_blocked()',
        '[class]': "cx('root')"
    },
    hostDirectives: [Bind]
})
export class BlockUI extends BaseComponent<BlockUIPassThrough> {
    componentName = 'BlockUI';

    bindDirectiveInstance = inject(Bind, { self: true });

    /**
     * Name of the local ng-template variable referring to another component.
     * @group Props
     */
    readonly target = input<any>();
    /**
     * Whether to automatically manage layering.
     * @group Props
     */
    readonly autoZIndex = input(true, { transform: booleanAttribute });
    /**
     * Base zIndex value to use in layering.
     * @group Props
     */
    readonly baseZIndex = input(0, { transform: numberAttribute });
    /**
     * Current blocked state as a boolean.
     * @group Props
     */
    readonly blocked = input(false, { transform: booleanAttribute });
    /**
     * template of the content
     * @group Templates
     */
    readonly contentTemplate = contentChild<TemplateRef<any>>('content', { descendants: false });

    _blocked = signal(false);

    animationEndListener: VoidFunction | null | undefined;

    private maskContainer: HTMLElement | null = null;

    private bodyScrollBlocked = false;

    private zIndexSet = false;

    _componentStyle = inject(BlockUiStyle);

    constructor() {
        super();
        this.bindDirectiveInstance.setAttrsSource(() => this.ptms(['host', 'root']));

        let previousBlocked = false;
        let rendered = false;

        effect(() => {
            const blocked = this.blocked();
            const wasBlocked = previousBlocked;
            previousBlocked = blocked;

            // Only the input drives this effect, so that calling block() or unblock() directly is not undone by it.
            // Unblock only when the input goes from true to false: on the first run the input is false even when
            // block() was called before the first change detection.
            untracked(() => {
                if (blocked) {
                    // Before the first render, a target declared after this BlockUI has not rendered its view yet,
                    // so its blockable element may not exist; afterNextRender() blocks it instead.
                    if (rendered || !this.target()) {
                        this.block();
                    }
                } else if (wasBlocked && this._blocked()) {
                    this.unblock();
                }
            });
        });

        afterNextRender(() => {
            rendered = true;

            if (this.target() && !this.target().getBlockableElement) {
                throw 'Target of BlockUI must implement BlockableUI interface';
            }

            // Blocks what the effect deferred; without a target the effect has already blocked.
            if (this.blocked() && !this._blocked()) {
                this.block();
            }
        });
    }

    _contentTemplate: TemplateRef<any> | undefined;

    readonly templates = contentChildren(PrimeTemplate);

    onAfterContentInit() {
        this.templates().forEach((item) => {
            switch (item.getType()) {
                case 'content':
                    this._contentTemplate = item.template;
                    break;

                default:
                    this._contentTemplate = item.template;
                    break;
            }
        });
    }

    block() {
        // Blocking again while blocked would push a second z-index entry that destroyModal() never clears.
        if (this._blocked()) {
            return;
        }

        if (isPlatformBrowser(this.platformId)) {
            // Resolve the target's element before changing any state, so that a failed block() can be retried.
            const blockableElement: HTMLElement | undefined = this.target()?.getBlockableElement();

            if (this.target() && !blockableElement) {
                throw new Error('Target of BlockUI has no blockable element yet');
            }

            if (this.maskContainer) {
                this.destroyModal();
            }

            this._blocked.set(true);
            (this.el as ElementRef).nativeElement.style.display = 'flex';

            if (blockableElement) {
                this.maskContainer = blockableElement;
                blockableElement.appendChild((this.el as ElementRef).nativeElement);
                blockableElement.style.position = 'relative';
            } else {
                this.maskContainer = this.document.body;
                this.renderer.appendChild(this.document.body, (this.el as ElementRef).nativeElement);
                //@ts-ignore
                blockBodyScroll();
                this.bodyScrollBlocked = true;
            }

            if (this.autoZIndex()) {
                ZIndexUtils.set('modal', (this.el as ElementRef).nativeElement, this.baseZIndex() + this.config.zIndex.modal);
                this.zIndexSet = true;
            }

            this.renderer.addClass(this.el.nativeElement, 'p-overlay-mask');
            this.renderer.addClass(this.el.nativeElement, 'p-overlay-mask-enter-active');
        }
    }

    unblock() {
        if (isPlatformBrowser(this.platformId) && this.el && this._blocked()) {
            this._blocked.set(false);
            if (!this.animationEndListener) {
                this.animationEndListener = this.renderer.listen(this.el.nativeElement, 'animationend', this.destroyModal.bind(this));
            }
            this.renderer.removeClass(this.el.nativeElement, 'p-overlay-mask-enter-active');
            this.renderer.addClass(this.el.nativeElement, 'p-overlay-mask-leave-active');
        }
    }

    destroyModal() {
        this._blocked.set(false);
        if (this.el && isPlatformBrowser(this.platformId)) {
            this.el.nativeElement.style.display = 'none';
            this.renderer.removeClass(this.el.nativeElement, 'p-overlay-mask');
            this.renderer.removeClass(this.el.nativeElement, 'p-overlay-mask-leave-active');
            if (this.zIndexSet) {
                ZIndexUtils.clear(this.el.nativeElement);
                this.zIndexSet = false;
            }

            if (this.maskContainer === this.document.body) {
                this.document.body.removeChild(this.el.nativeElement);
                this.maskContainer = null;
            }
            if (this.bodyScrollBlocked) {
                //@ts-ignore
                unblockBodyScroll();
                this.bodyScrollBlocked = false;
            }
        }
        this.unbindAnimationEndListener();
    }

    unbindAnimationEndListener() {
        if (this.animationEndListener && this.el) {
            this.animationEndListener();
            this.animationEndListener = null;
        }
    }

    onDestroy() {
        this._blocked.set(false);
        // Skip animation on destroy, just cleanup
        if (this.maskContainer && this.el && isPlatformBrowser(this.platformId)) {
            if (this.zIndexSet) {
                ZIndexUtils.clear(this.el.nativeElement);
                this.zIndexSet = false;
            }
            if (this.bodyScrollBlocked) {
                //@ts-ignore
                unblockBodyScroll();
                this.bodyScrollBlocked = false;
            }
            this.renderer.removeChild(this.maskContainer, this.el.nativeElement);
            this.maskContainer = null;
        }
        this.unbindAnimationEndListener();
    }
}

@NgModule({
    imports: [BlockUI, SharedModule],
    exports: [BlockUI, SharedModule]
})
export class BlockUIModule {}

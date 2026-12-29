import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, ElementRef, Inject, Input, OnInit, output, PLATFORM_ID, OnDestroy } from '@angular/core';

@Component({
    selector: 'p-deferred-demo',
    standalone: true,
    imports: [CommonModule],
    template: `
        @if (!visible) {
            <div class="card">
                <div class="deferred-demo-loading"></div>
            </div>
        } @else {
            <ng-content></ng-content>
        }
    `,
    styleUrl: './deferreddemo.scss'
})
export class DeferredDemo implements OnInit, OnDestroy {
    visible: boolean = false;

    observer = null;

    timeout = null;

    @Input() options: any;

    readonly loaded = output<void>();

    constructor(
        public el: ElementRef,
        @Inject(PLATFORM_ID) private platformId: any
    ) {}

    ngOnInit() {
        if (isPlatformBrowser(this.platformId)) {
            this.observer = new IntersectionObserver(([entry]) => {
                clearTimeout(this.timeout);

                if (entry.isIntersecting) {
                    this.timeout = setTimeout(() => {
                        this.visible = true;
                        this.observer.unobserve(this.el?.nativeElement);
                        this.loaded.emit();
                    }, 350);
                }
            }, this.options);

            this.observer.observe(this.el.nativeElement);
        }
    }

    ngOnDestroy() {
        if (!this.visible && this.el.nativeElement) {
            this.observer?.unobserve(this.el.nativeElement);
        }
        clearTimeout(this.timeout);
    }
}

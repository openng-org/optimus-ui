import { computed, Directive, effect, EffectRef, ElementRef, inject, Injector, input, NgModule, Renderer2, signal, untracked } from '@angular/core';
import { cn, equals } from '@openng/optimus-ui-utils';

type EventHandler = (event: Event) => boolean | void;

type Attrs = { [key: string]: any };

/**
 * Placeholder for `on*` handlers when comparing attributes: a DOM listener is attached once per event name and
 * dispatches to the latest handler, so a new function reference is not a change worth re-applying.
 */
const FUNCTION_VALUE = Symbol('function');

function isEventHandler(key: string, value: unknown): value is EventHandler {
    return key.startsWith('on') && typeof value === 'function';
}

function toEventName(key: string): string {
    return key.slice(2).toLowerCase();
}

/**
 * Bind directive provides dynamic attribute, property, and event listener binding functionality.
 * @group Components
 */
@Directive({
    selector: '[pBind]',
    standalone: true,
    host: {
        '[style]': 'styles()',
        '[class]': 'classes()'
    }
})
export class Bind {
    private el = inject(ElementRef);
    private renderer = inject(Renderer2);
    private injector = inject(Injector);

    /**
     * Dynamic attributes, properties, and event listeners to be applied to the host element.
     * @group Props
     */
    pBind = input<{ [key: string]: any } | undefined>(undefined);

    private _attrs = signal<Attrs | undefined>(undefined);

    /**
     * Attributes produced by the source registered through `setAttrsSource`. Once a source is registered it alone
     * defines the attributes: it takes precedence over `setAttrs`, which in turn takes precedence over `pBind`.
     */
    private _sourceAttrs = signal<Attrs | undefined>(undefined);
    private _hasSource = signal(false);
    private _source: (() => Attrs | undefined) | undefined;
    private _sourceEffect: EffectRef | undefined;

    private attrs = computed(() => (this._hasSource() ? this._sourceAttrs() : this._attrs() || this.pBind()));

    styles = computed(() => this.attrs()?.style);
    classes = computed(() => cn(this.attrs()?.class));

    /**
     * Copy of the attributes last set through `setAttrs` with the handlers masked, used to detect a change
     * without comparing function references.
     */
    private _attrsSignature: Attrs | undefined;

    /**
     * Same as `_attrsSignature` for the attributes produced by the registered source. Kept apart so that the order of
     * `setAttrs` calls and source runs cannot hide a change from either path.
     */
    private _sourceSignature: Attrs | undefined;

    /**
     * One DOM listener per event name, attached once and removed when the event leaves the attributes.
     */
    private listeners = new Map<string, () => void>();

    /**
     * Latest handler per event name, called by the listener above. A plain Map on purpose: refreshing a
     * handler must not go through the signal graph, otherwise a function-form PassThrough (a new closure on
     * every evaluation) would schedule a render after every render.
     */
    private handlers = new Map<string, EventHandler>();

    /**
     * Attributes of the registered source applied by the effect in the current change detection pass. The effect runs
     * before the host bindings of the element, so a component host binding such as `[attr.aria-label]` evaluating to
     * `undefined` on its first check would remove a PassThrough attribute; `ngAfterViewChecked` runs after the host
     * bindings (on the server as well) and applies these once more so that the PassThrough wins, as it did when the
     * attributes were set from `afterEveryRender`.
     */
    private pendingSourceAttrs: Attrs | undefined;

    /**
     * Keys of the attributes applied to the element by the last run of the effect. A key missing from the next
     * attributes, or set to `undefined` there, is removed from the element, the same as a key set to `null`.
     */
    private appliedKeys = new Set<string>();

    constructor() {
        effect(() => {
            // the handlers of a `setAttrs` or source object are refreshed by their writer and may be newer than the
            // object held by the signal; only the `pBind` input refreshes them from here
            const fromInput = !this._hasSource() && !this._attrs();
            const { style, class: className, ...rest } = this.attrs() || {};
            const eventNames = new Set<string>();
            // `undefined` means "not set", like a missing key: an attribute this directive did not apply is left alone
            const appliedKeys = new Set(Object.keys(rest).filter((key) => rest[key] !== undefined && !isEventHandler(key, rest[key])));

            // remove the attributes that are no longer produced before applying the others: attribute names are
            // case-insensitive, so removing afterwards could drop an attribute whose key only changed case
            for (const key of this.appliedKeys) {
                if (!appliedKeys.has(key)) {
                    this.renderer.removeAttribute(this.el.nativeElement, key);
                }
            }

            this.appliedKeys = appliedKeys;

            for (const [key, value] of Object.entries(rest)) {
                if (isEventHandler(key, value)) {
                    const eventName = toEventName(key);

                    eventNames.add(eventName);
                    if (fromInput) this.handlers.set(eventName, value);
                    this.listen(eventName);
                } else if (value !== undefined) {
                    this.applyAttribute(key, value);
                }
            }

            if (this._hasSource()) {
                this.pendingSourceAttrs = rest;
            }

            // drop the listeners (and handlers) of the events that are no longer bound
            for (const eventName of [...this.handlers.keys()]) {
                if (!eventNames.has(eventName)) {
                    this.unlisten(eventName);
                }
            }
        });
    }

    ngAfterViewChecked() {
        const pending = this.pendingSourceAttrs;

        if (pending) {
            this.pendingSourceAttrs = undefined;

            for (const [key, value] of Object.entries(pending)) {
                // `undefined` is not set (see the effect); `null` removes the attribute once more, after the host
                // bindings, so that an explicit removal wins over them
                if (value !== undefined && !isEventHandler(key, value)) {
                    this.applyAttribute(key, value);
                }
            }
        }
    }

    ngOnDestroy() {
        this.clearListeners();
    }

    public setAttrs(attrs: Attrs | undefined) {
        // a registered source owns the attributes and the handlers: nothing set here may reach the element
        if (this._source) {
            return;
        }

        const signature = this.sign(attrs);

        if (!equals(this._attrsSignature, signature)) {
            this._attrsSignature = signature;
            this._attrs.set(attrs);
        }
    }

    /**
     * Registers a function that produces the attributes of the host element, e.g. the root/host PassThrough of the
     * component that uses this directive as a host directive. The function runs in an effect, so the attributes
     * follow the signals it reads and are applied during server-side rendering as well. Once a source is registered,
     * `setAttrs` has no effect. A later call replaces the source (e.g. a subclass registering its own source after
     * `super()`); sources are never merged.
     * @param source Function returning the attributes; re-evaluated whenever a signal it reads changes.
     */
    public setAttrsSource(source: () => Attrs | undefined) {
        // the previous source stops running; its output stays applied until the new source produces a different one
        this._sourceEffect?.destroy();

        this._source = source;
        this._hasSource.set(true);

        this._sourceEffect = effect(
            () => {
                const attrs = source();

                // only the signals read by the source are tracked, never the ones written here
                untracked(() => {
                    const signature = this.sign(attrs);

                    if (!equals(this._sourceSignature, signature)) {
                        this._sourceSignature = signature;
                        this._sourceAttrs.set(attrs);
                    }
                });
            },
            { injector: this.injector }
        );
    }

    /**
     * Stores the latest handlers and returns a copy of the attributes with the handlers masked.
     *
     * Function identity of the handlers is ignored on purpose: a function-form PassThrough returns a new closure on
     * every evaluation (NG0103 otherwise when the attributes are set after every render). The latest handlers are
     * kept outside the signal: a handler-only change schedules no render.
     */
    private sign(attrs: Attrs | undefined): Attrs | undefined {
        const signature: Attrs | undefined = attrs ? {} : attrs;

        for (const [key, value] of Object.entries(attrs || {})) {
            if (isEventHandler(key, value)) {
                this.handlers.set(toEventName(key), value);
                signature![key] = FUNCTION_VALUE;
            } else {
                signature![key] = value;
            }
        }

        return signature;
    }

    private applyAttribute(key: string, value: any) {
        if (value === null || value === undefined) {
            // remove attr
            this.renderer.removeAttribute(this.el.nativeElement, key);
        } else {
            // attr & prop fallback
            this.renderer.setAttribute(this.el.nativeElement, key, value.toString());
            if (key in this.el.nativeElement) {
                (this.el.nativeElement as any)[key] = value;
            }
        }
    }

    private listen(eventName: string) {
        // the DOM listener is stable: the handler can change without re-attaching anything
        if (!this.listeners.has(eventName)) {
            const unlisten = this.renderer.listen(this.el.nativeElement, eventName, (event: Event) => this.handlers.get(eventName)?.(event));

            this.listeners.set(eventName, unlisten);
        }
    }

    private unlisten(eventName: string) {
        this.listeners.get(eventName)?.();
        this.listeners.delete(eventName);
        this.handlers.delete(eventName);
    }

    private clearListeners() {
        this.listeners.forEach((unlisten) => unlisten());
        this.listeners.clear();
        this.handlers.clear();
    }
}

@NgModule({
    imports: [Bind],
    exports: [Bind]
})
export class BindModule {}

import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@openng/optimus-ui/api';

/**
 * Custom pass-through(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Splitter.pt}
 * @group Interface
 */
export interface SplitterPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the panel's DOM element.
     */
    panel: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the gutter's DOM element.
     */
    gutter?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the gutter handle's DOM element.
     */
    gutterHandle?: PassThroughOption<HTMLDivElement, I>;
}

/**
 * Defines valid pass-through options in Splitter component.
 * @see {@link SplitterPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type SplitterPassThrough<I = unknown> = PassThrough<I, SplitterPassThroughOptions<I>>;

/**
 * Custom panel resize start event.
 * @see {@link Splitter.onResizeStart}
 * @group Events
 */
export interface SplitterResizeStartEvent {
    /**
     * Browser event: a mouse or touch event for a drag, or a keyboard event for an arrow key.
     */
    originalEvent: TouchEvent | MouseEvent | KeyboardEvent;
    /**
     * Sizes of the panels in percent of the splitter. The component emits numbers; the string type is kept for compatibility.
     */
    sizes: (number | string)[];
}
/**
 * Custom panel resize end event.
 * @see {@link Splitter.onResizeEnd}
 * @group Events
 */
export interface SplitterResizeEndEvent {
    /**
     * Browser event: a mouse or touch event for a drag, a keyboard event for an arrow key,
     * or a focus event when focus leaves the handle during a keyboard resize.
     */
    originalEvent: TouchEvent | MouseEvent | KeyboardEvent | FocusEvent;
    /**
     * Sizes of the panels in percent of the splitter. The component emits numbers; the string type is kept for compatibility.
     */
    sizes: (number | string)[];
}

/**
 * Defines valid templates in Splitter.
 * @group Templates
 */
export interface SplitterTemplates {
    /**
     * Custom panel template.
     */
    panel(): TemplateRef<void>;
}

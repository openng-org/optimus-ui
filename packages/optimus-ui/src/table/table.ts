import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    Directive,
    ElementRef,
    inject,
    Injectable,
    input,
    NgModule,
    NgZone,
    numberAttribute,
    signal,
    SimpleChanges,
    TemplateRef,
    ViewEncapsulation,
    viewChild,
    contentChildren,
    contentChild,
    output,
    effect,
    linkedSignal,
    untracked
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MotionEvent, MotionOptions } from '@openng/optimus-ui-motion';
import { absolutePosition, addStyle, appendChild, find, findSingle, getAttribute, isClickable, setAttribute } from '@openng/optimus-ui-utils';
import { BlockableUI, FilterMatchMode, FilterMetadata, FilterOperator, FilterService, LazyLoadMeta, OverlayService, PrimeTemplate, ScrollerOptions, SelectItem, SharedModule, SortMeta, TableState, TranslationKeys } from '@openng/optimus-ui/api';
import { BadgeModule } from '@openng/optimus-ui/badge';
import { BaseComponent, PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { Bind, BindModule } from '@openng/optimus-ui/bind';
import { Button, ButtonModule } from '@openng/optimus-ui/button';
import { CheckboxChangeEvent, CheckboxModule } from '@openng/optimus-ui/checkbox';
import { DatePickerModule } from '@openng/optimus-ui/datepicker';
import { ConnectedOverlayScrollHandler, DomHandler } from '@openng/optimus-ui/dom';
import { ArrowDownIcon } from '@openng/optimus-ui/icons/arrowdown';
import { ArrowUpIcon } from '@openng/optimus-ui/icons/arrowup';
import { FilterIcon } from '@openng/optimus-ui/icons/filter';
import { FilterFillIcon } from '@openng/optimus-ui/icons/filterfill';
import { FilterSlashIcon } from '@openng/optimus-ui/icons/filterslash';
import { PlusIcon } from '@openng/optimus-ui/icons/plus';
import { SortAltIcon } from '@openng/optimus-ui/icons/sortalt';
import { SortAmountDownIcon } from '@openng/optimus-ui/icons/sortamountdown';
import { SortAmountUpAltIcon } from '@openng/optimus-ui/icons/sortamountupalt';
import { SpinnerIcon } from '@openng/optimus-ui/icons/spinner';
import { TrashIcon } from '@openng/optimus-ui/icons/trash';
import { InputNumberModule } from '@openng/optimus-ui/inputnumber';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MotionModule } from '@openng/optimus-ui/motion';
import { PaginatorModule } from '@openng/optimus-ui/paginator';
import { RadioButton, RadioButtonClickEvent, RadioButtonModule } from '@openng/optimus-ui/radiobutton';
import { Scroller, ScrollerModule } from '@openng/optimus-ui/scroller';
import { SelectModule } from '@openng/optimus-ui/select';
import { SelectButtonModule } from '@openng/optimus-ui/selectbutton';
import { Nullable, VoidListener } from '@openng/optimus-ui/ts-helpers';
import {
    ColumnFilterPassThrough,
    ExportCSVOptions,
    TableColResizeEvent,
    TableColumnReorderEvent,
    TableContextMenuSelectEvent,
    TableEditCancelEvent,
    TableEditCompleteEvent,
    TableEditInitEvent,
    TableFilterButtonPropsOptions,
    TableFilterEvent,
    TableHeaderCheckboxToggleEvent,
    TableLazyLoadEvent,
    TablePageEvent,
    TablePassThrough,
    TableRowCollapseEvent,
    TableRowExpandEvent,
    TableRowReorderEvent,
    TableRowSelectEvent,
    TableRowUnSelectEvent,
    TableSelectAllChangeEvent
} from '@openng/optimus-ui/types/table';
import { ObjectUtils, optionalNumberAttribute, UniqueComponentId, ZIndexUtils } from '@openng/optimus-ui/utils';
import { Subject, Subscription } from 'rxjs';
import { TableStyle } from './style/tablestyle';

// Negative match modes and their positive counterparts. The global filter checks several fields, and a
// row passes a negative mode only when none of them matches the positive one.
const NEGATED_GLOBAL_MATCH_MODES: Record<string, string> = {
    [FilterMatchMode.NOT_CONTAINS]: FilterMatchMode.CONTAINS,
    [FilterMatchMode.NOT_EQUALS]: FilterMatchMode.EQUALS,
    [FilterMatchMode.IS_NOT]: FilterMatchMode.IS,
    [FilterMatchMode.DATE_IS_NOT]: FilterMatchMode.DATE_IS
};

@Injectable()
export class TableService {
    private sortSource = new Subject<SortMeta | SortMeta[] | null>();
    private selectionSource = new Subject();
    private contextMenuSource = new Subject<any>();
    private valueSource = new Subject<any>();
    private columnsSource = new Subject();

    sortSource$ = this.sortSource.asObservable();
    selectionSource$ = this.selectionSource.asObservable();
    contextMenuSource$ = this.contextMenuSource.asObservable();
    valueSource$ = this.valueSource.asObservable();
    columnsSource$ = this.columnsSource.asObservable();

    onSort(sortMeta: SortMeta | SortMeta[] | null) {
        this.sortSource.next(sortMeta);
    }

    onSelectionChange() {
        this.selectionSource.next(null);
    }

    onContextMenu(data: any) {
        this.contextMenuSource.next(data);
    }

    onValueChange(value: any) {
        this.valueSource.next(value);
    }

    onColumnsChange(columns: any[]) {
        this.columnsSource.next(columns);
    }
}
/**
 * Table displays data in tabular format.
 * @group Components
 */
@Component({
    selector: 'p-table',
    standalone: false,
    template: `
        @if (loading() && showLoader()) {
            <div [class]="cx('mask')" [pBind]="ptm('mask')" animate.enter="p-overlay-mask-enter-active" animate.leave="p-overlay-mask-leave-active">
                @if (loadingIcon()) {
                    <i [class]="cn(cx('loadingIcon'), loadingIcon())" [pBind]="ptm('loadingIcon')"></i>
                }
                @if (!loadingIcon()) {
                    @if (!loadingIconTemplate() && !_loadingIconTemplate()) {
                        <svg data-p-icon="spinner" [spin]="true" [class]="cx('loadingIcon')" [pBind]="ptm('loadingIcon')" />
                    }
                    @if (loadingIconTemplate() || _loadingIconTemplate()) {
                        <span [class]="cx('loadingIcon')" [pBind]="ptm('loadingIcon')">
                            <ng-template *ngTemplateOutlet="loadingIconTemplate() || _loadingIconTemplate()"></ng-template>
                        </span>
                    }
                }
            </div>
        }
        @if (captionTemplate() || _captionTemplate()) {
            <div [class]="cx('header')" [pBind]="ptm('header')">
                <ng-container *ngTemplateOutlet="captionTemplate() || _captionTemplate()"></ng-container>
            </div>
        }
        @if (paginator() && (paginatorPosition() === 'top' || paginatorPosition() == 'both')) {
            <p-paginator
                [rows]="_rows()"
                [first]="_first()"
                [totalRecords]="_totalRecords()"
                [pageLinkSize]="pageLinks()"
                [alwaysShow]="alwaysShowPaginator()"
                (onPageChange)="onPageChange($event)"
                [rowsPerPageOptions]="rowsPerPageOptions()"
                [templateLeft]="paginatorLeftTemplate() || _paginatorLeftTemplate()"
                [templateRight]="paginatorRightTemplate() || _paginatorRightTemplate()"
                [appendTo]="paginatorDropdownAppendTo()"
                [dropdownScrollHeight]="paginatorDropdownScrollHeight()"
                [currentPageReportTemplate]="currentPageReportTemplate()"
                [showFirstLastIcon]="showFirstLastIcon()"
                [dropdownItemTemplate]="paginatorDropdownItemTemplate() || _paginatorDropdownItemTemplate()"
                [showCurrentPageReport]="showCurrentPageReport()"
                [showJumpToPageDropdown]="showJumpToPageDropdown()"
                [showJumpToPageInput]="showJumpToPageInput()"
                [showPageLinks]="showPageLinks()"
                [class]="cn(cx('pcPaginator', { position: 'top' }), paginatorStyleClass())"
                [locale]="paginatorLocale()"
                [pt]="ptm('pcPaginator')"
                [unstyled]="unstyled()"
            >
                @if (paginatorDropdownIconTemplate() || _paginatorDropdownIconTemplate()) {
                    <ng-template #dropdownicon>
                        <ng-container *ngTemplateOutlet="paginatorDropdownIconTemplate() || _paginatorDropdownIconTemplate()"></ng-container>
                    </ng-template>
                }
                @if (paginatorFirstPageLinkIconTemplate() || _paginatorFirstPageLinkIconTemplate()) {
                    <ng-template #firstpagelinkicon>
                        <ng-container *ngTemplateOutlet="paginatorFirstPageLinkIconTemplate() || _paginatorFirstPageLinkIconTemplate()"></ng-container>
                    </ng-template>
                }
                @if (paginatorPreviousPageLinkIconTemplate() || _paginatorPreviousPageLinkIconTemplate()) {
                    <ng-template #previouspagelinkicon>
                        <ng-container *ngTemplateOutlet="paginatorPreviousPageLinkIconTemplate() || _paginatorPreviousPageLinkIconTemplate()"></ng-container>
                    </ng-template>
                }
                @if (paginatorLastPageLinkIconTemplate() || _paginatorLastPageLinkIconTemplate()) {
                    <ng-template #lastpagelinkicon>
                        <ng-container *ngTemplateOutlet="paginatorLastPageLinkIconTemplate() || _paginatorLastPageLinkIconTemplate()"></ng-container>
                    </ng-template>
                }
                @if (paginatorNextPageLinkIconTemplate() || _paginatorNextPageLinkIconTemplate()) {
                    <ng-template #nextpagelinkicon>
                        <ng-container *ngTemplateOutlet="paginatorNextPageLinkIconTemplate() || _paginatorNextPageLinkIconTemplate()"></ng-container>
                    </ng-template>
                }
            </p-paginator>
        }

        <div #wrapper [class]="cx('tableContainer')" [ngStyle]="sx('tableContainer')" [pBind]="ptm('tableContainer')" [attr.data-p]="dataP">
            @if (virtualScroll()) {
                <p-scroller
                    #scroller
                    [items]="processedData"
                    [columns]="_columns()"
                    [style]="{
                        height: scrollHeight() !== 'flex' ? scrollHeight() : undefined
                    }"
                    [scrollHeight]="scrollHeight() !== 'flex' ? undefined : '100%'"
                    [itemSize]="virtualScrollItemSize()"
                    [step]="_rows()"
                    [delay]="lazy() ? virtualScrollDelay() : 0"
                    [inline]="true"
                    [autoSize]="true"
                    [lazy]="lazy()"
                    (onLazyLoad)="onLazyItemLoad($event)"
                    [loaderDisabled]="true"
                    [showSpacer]="false"
                    [showLoader]="loadingBodyTemplate() || _loadingBodyTemplate()"
                    [options]="virtualScrollOptions()"
                    [pt]="ptm('virtualScroller')"
                >
                    <ng-template #content let-items let-scrollerOptions="options">
                        <ng-container
                            *ngTemplateOutlet="
                                buildInTable;
                                context: {
                                    $implicit: items,
                                    options: scrollerOptions
                                }
                            "
                        ></ng-container>
                    </ng-template>
                </p-scroller>
            }
            @if (!virtualScroll()) {
                <ng-container
                    *ngTemplateOutlet="
                        buildInTable;
                        context: {
                            $implicit: processedData,
                            options: { columns: _columns() }
                        }
                    "
                ></ng-container>
            }

            <ng-template #buildInTable let-items let-scrollerOptions="options">
                <table #table role="table" [class]="cn(cx('table'), tableStyleClass())" [pBind]="ptm('table')" [style]="tableStyle()" [attr.id]="id + '-table'">
                    <ng-container *ngTemplateOutlet="colGroupTemplate() || _colGroupTemplate(); context: { $implicit: scrollerOptions.columns }"></ng-container>
                    <thead role="rowgroup" #thead [class]="cx('thead')" [ngStyle]="sx('thead')" [pBind]="ptm('thead')">
                        <ng-container
                            *ngTemplateOutlet="
                                headerGroupedTemplate() || headerTemplate() || _headerTemplate();
                                context: {
                                    $implicit: scrollerOptions.columns
                                }
                            "
                        ></ng-container>
                    </thead>
                    @if (frozenValue() || frozenBodyTemplate() || _frozenBodyTemplate()) {
                        <tbody
                            role="rowgroup"
                            [class]="cx('tbody')"
                            [pBind]="ptm('tbody')"
                            [value]="frozenValue()"
                            [frozenRows]="true"
                            [pTableBody]="scrollerOptions.columns"
                            [pTableBodyTemplate]="frozenBodyTemplate() || _frozenBodyTemplate()"
                            [unstyled]="unstyled()"
                            [frozen]="true"
                            [attr.data-p-virtualscroll]="virtualScroll()"
                        ></tbody>
                    }
                    <tbody
                        role="rowgroup"
                        [class]="cx('tbody', scrollerOptions.contentStyleClass)"
                        [pBind]="ptm('tbody')"
                        [style]="scrollerOptions.contentStyle"
                        [value]="dataToRender(scrollerOptions.rows)"
                        [pTableBody]="scrollerOptions.columns"
                        [pTableBodyTemplate]="bodyTemplate() || _bodyTemplate()"
                        [scrollerOptions]="scrollerOptions"
                        [unstyled]="unstyled()"
                        [attr.data-p-virtualscroll]="virtualScroll()"
                    ></tbody>
                    @if (scrollerOptions.spacerStyle) {
                        <tbody
                            role="rowgroup"
                            [style]="'height: calc(' + scrollerOptions.spacerStyle.height + ' - ' + scrollerOptions.rows.length * scrollerOptions.itemSize + 'px);'"
                            [class]="cx('virtualScrollerSpacer')"
                            [pBind]="ptm('virtualScrollerSpacer')"
                        ></tbody>
                    }
                    @if (footerGroupedTemplate() || footerTemplate() || _footerTemplate() || _footerGroupedTemplate()) {
                        <tfoot role="rowgroup" #tfoot [ngClass]="cx('footer')" [ngStyle]="sx('tfoot')" [pBind]="ptm('tfoot')">
                            <ng-container
                                *ngTemplateOutlet="
                                    footerGroupedTemplate() || footerTemplate() || _footerTemplate() || _footerGroupedTemplate();
                                    context: {
                                        $implicit: scrollerOptions.columns
                                    }
                                "
                            ></ng-container>
                        </tfoot>
                    }
                </table>
            </ng-template>
        </div>

        @if (paginator() && (paginatorPosition() === 'bottom' || paginatorPosition() == 'both')) {
            <p-paginator
                [rows]="_rows()"
                [first]="_first()"
                [totalRecords]="_totalRecords()"
                [pageLinkSize]="pageLinks()"
                [alwaysShow]="alwaysShowPaginator()"
                (onPageChange)="onPageChange($event)"
                [rowsPerPageOptions]="rowsPerPageOptions()"
                [templateLeft]="paginatorLeftTemplate() || _paginatorLeftTemplate()"
                [templateRight]="paginatorRightTemplate() || _paginatorRightTemplate()"
                [appendTo]="paginatorDropdownAppendTo()"
                [dropdownScrollHeight]="paginatorDropdownScrollHeight()"
                [currentPageReportTemplate]="currentPageReportTemplate()"
                [showFirstLastIcon]="showFirstLastIcon()"
                [dropdownItemTemplate]="paginatorDropdownItemTemplate() || _paginatorDropdownItemTemplate()"
                [showCurrentPageReport]="showCurrentPageReport()"
                [showJumpToPageDropdown]="showJumpToPageDropdown()"
                [showJumpToPageInput]="showJumpToPageInput()"
                [showPageLinks]="showPageLinks()"
                [class]="cn(cx('pcPaginator', { position: 'bottom' }), paginatorStyleClass())"
                [locale]="paginatorLocale()"
                [pt]="ptm('pcPaginator')"
                [unstyled]="unstyled()"
            >
                @if (paginatorDropdownIconTemplate() || _paginatorDropdownIconTemplate()) {
                    <ng-template #dropdownicon>
                        <ng-container *ngTemplateOutlet="paginatorDropdownIconTemplate() || _paginatorDropdownIconTemplate()"></ng-container>
                    </ng-template>
                }
                @if (paginatorFirstPageLinkIconTemplate() || _paginatorFirstPageLinkIconTemplate()) {
                    <ng-template #firstpagelinkicon>
                        <ng-container *ngTemplateOutlet="paginatorFirstPageLinkIconTemplate() || _paginatorFirstPageLinkIconTemplate()"></ng-container>
                    </ng-template>
                }
                @if (paginatorPreviousPageLinkIconTemplate() || _paginatorPreviousPageLinkIconTemplate()) {
                    <ng-template #previouspagelinkicon>
                        <ng-container *ngTemplateOutlet="paginatorPreviousPageLinkIconTemplate() || _paginatorPreviousPageLinkIconTemplate()"></ng-container>
                    </ng-template>
                }
                @if (paginatorLastPageLinkIconTemplate() || _paginatorLastPageLinkIconTemplate()) {
                    <ng-template #lastpagelinkicon>
                        <ng-container *ngTemplateOutlet="paginatorLastPageLinkIconTemplate() || _paginatorLastPageLinkIconTemplate()"></ng-container>
                    </ng-template>
                }
                @if (paginatorNextPageLinkIconTemplate() || _paginatorNextPageLinkIconTemplate()) {
                    <ng-template #nextpagelinkicon>
                        <ng-container *ngTemplateOutlet="paginatorNextPageLinkIconTemplate() || _paginatorNextPageLinkIconTemplate()"></ng-container>
                    </ng-template>
                }
            </p-paginator>
        }

        @if (summaryTemplate() || _summaryTemplate()) {
            <div [ngClass]="cx('footer')" [pBind]="ptm('footer')">
                <ng-container *ngTemplateOutlet="summaryTemplate() || _summaryTemplate()"></ng-container>
            </div>
        }

        @if (resizableColumns()) {
            <div #resizeHelper [ngClass]="cx('columnResizeIndicator')" [pBind]="ptm('columnResizeIndicator')" [style.display]="'none'"></div>
        }
        @if (reorderableColumns()) {
            <span #reorderIndicatorUp [ngClass]="cx('rowReorderIndicatorUp')" [pBind]="ptm('rowReorderIndicatorUp')" [style.display]="'none'">
                @if (!reorderIndicatorUpIconTemplate() && !_reorderIndicatorUpIconTemplate()) {
                    <svg data-p-icon="arrow-down" [pBind]="ptm('rowReorderIndicatorUp')['icon']" />
                }
                <ng-template *ngTemplateOutlet="reorderIndicatorUpIconTemplate() || _reorderIndicatorUpIconTemplate()"></ng-template>
            </span>
        }
        @if (reorderableColumns()) {
            <span #reorderIndicatorDown [ngClass]="cx('rowReorderIndicatorDown')" [pBind]="ptm('rowReorderIndicatorDown')" [style.display]="'none'">
                @if (!reorderIndicatorDownIconTemplate() && !_reorderIndicatorDownIconTemplate()) {
                    <svg data-p-icon="arrow-up" [pBind]="ptm('rowReorderIndicatorDown')['icon']" />
                }
                <ng-template *ngTemplateOutlet="reorderIndicatorDownIconTemplate() || _reorderIndicatorDownIconTemplate()"></ng-template>
            </span>
        }
    `,
    providers: [TableService, TableStyle, { provide: PARENT_INSTANCE, useExisting: Table }],
    changeDetection: ChangeDetectionStrategy.Eager,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[style.height]': 'virtualScrollViewportHeight()',
        '[attr.data-p]': 'dataP'
    },
    hostDirectives: [Bind]
})
export class Table<RowData = any> extends BaseComponent<TablePassThrough> implements BlockableUI {
    componentName = 'DataTable';
    /**
     * An array of objects to represent dynamic columns that are frozen.
     * @group Props
     */
    frozenColumns = input<any[] | undefined>(undefined);
    /**
     * An array of objects to display as frozen.
     * @group Props
     */
    frozenValue = input<any[] | undefined>(undefined);
    /**
     * Inline style of the table.
     * @group Props
     */
    tableStyle = input<{ [klass: string]: any } | null | undefined>(undefined);
    /**
     * Style class of the table.
     * @group Props
     */
    tableStyleClass = input<string | undefined>(undefined);
    /**
     * When specified as true, enables the pagination.
     * @group Props
     */
    paginator = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Number of page links to display in paginator.
     * @group Props
     */
    pageLinks = input<number, unknown>(5, { transform: numberAttribute });
    /**
     * Array of integer/object values to display inside rows per page dropdown of paginator
     * @group Props
     */
    rowsPerPageOptions = input<any[] | undefined>(undefined);
    /**
     * Whether to show it even there is only one page.
     * @group Props
     */
    alwaysShowPaginator = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Position of the paginator, options are "top", "bottom" or "both".
     * @group Props
     */
    paginatorPosition = input<'top' | 'bottom' | 'both'>('bottom');
    /**
     * Custom style class for paginator
     * @group Props
     */
    paginatorStyleClass = input<string | undefined>(undefined);
    /**
     * Target element to attach the paginator dropdown overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @group Props
     */
    paginatorDropdownAppendTo = input<HTMLElement | ElementRef | TemplateRef<any> | string | null | undefined | any>(undefined);
    /**
     * Paginator dropdown height of the viewport in pixels, a scrollbar is defined if height of list exceeds this value.
     * @group Props
     */
    paginatorDropdownScrollHeight = input<string>('200px');
    /**
     * Template of the current page report element. Available placeholders are {currentPage},{totalPages},{rows},{first},{last} and {totalRecords}
     * @group Props
     */
    currentPageReportTemplate = input<string>('{currentPage} of {totalPages}');
    /**
     * Whether to display current page report.
     * @group Props
     */
    showCurrentPageReport = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Whether to display a dropdown to navigate to any page.
     * @group Props
     */
    showJumpToPageDropdown = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Whether to display a input to navigate to any page.
     * @group Props
     */
    showJumpToPageInput = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * When enabled, icons are displayed on paginator to go first and last page.
     * @group Props
     */
    showFirstLastIcon = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether to show page links.
     * @group Props
     */
    showPageLinks = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Sort order to use when an unsorted column gets sorted by user interaction.
     * @group Props
     */
    defaultSortOrder = input<number, unknown>(1, { transform: numberAttribute });
    /**
     * Defines whether sorting works on single column or on multiple columns.
     * @group Props
     */
    sortMode = input<'single' | 'multiple'>('single');
    /**
     * When true, resets paginator to first page after sorting. Available only when sortMode is set to single.
     * @group Props
     */
    resetPageOnSort = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Specifies the selection mode, valid values are "single" and "multiple".
     * @group Props
     */
    selectionMode = input<'single' | 'multiple' | undefined | null>(undefined);
    /**
     * When enabled with paginator and checkbox selection mode, the select all checkbox in the header will select all rows on the current page.
     * @group Props
     */
    selectionPageOnly = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Selected row with a context menu.
     * @group Props
     */
    contextMenuSelection = input<any>(undefined);
    /**
     * Callback to invoke on context menu selection change.
     * @param {*} object - row data.
     * @group Emits
     */
    readonly contextMenuSelectionChange = output<any>();
    /**
     *  Defines the behavior of context menu selection, in "separate" mode context menu updates contextMenuSelection property whereas in joint mode selection property is used instead so that when row selection is enabled, both row selection and context menu selection use the same property.
     * @group Props
     */
    contextMenuSelectionMode = input<string>('separate');
    /**
     * A property to uniquely identify a record in data.
     * @group Props
     */
    dataKey = input<string | undefined>(undefined);
    /**
     * Defines whether metaKey should be considered for the selection. On touch enabled devices, metaKeySelection is turned off automatically.
     * @group Props
     */
    metaKeySelection = input<boolean | undefined, unknown>(false, { transform: booleanAttribute });
    /**
     * Defines if the row is selectable.
     * @group Props
     */
    rowSelectable = input<((row: { data: any; index: number }) => boolean | undefined) | undefined>(undefined);
    /**
     * Function to optimize the dom operations by delegating to ngForTrackBy, default algorithm checks for object identity.
     * @group Props
     */
    rowTrackBy = input<Function>((index: number, item: any) => item);
    /**
     * Defines if data is loaded and interacted with in lazy manner.
     * @group Props
     */
    lazy = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether to call lazy loading on initialization.
     * @group Props
     */
    lazyLoadOnInit = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Algorithm to define if a row is selected, valid values are "equals" that compares by reference and "deepEquals" that compares all fields.
     * @group Props
     */
    compareSelectionBy = input<'equals' | 'deepEquals'>('deepEquals');
    /**
     * Character to use as the csv separator.
     * @group Props
     */
    csvSeparator = input<string>(',');
    /**
     * Name of the exported file.
     * @group Props
     */
    exportFilename = input<string>('download');
    /**
     * An array of FilterMetadata objects to provide external filters.
     * @group Props
     */
    filters = input<{ [s: string]: FilterMetadata | FilterMetadata[] }>({});
    /**
     * An array of fields as string to use in global filtering.
     * @group Props
     */
    globalFilterFields = input<string[] | undefined>(undefined);
    /**
     * Delay in milliseconds before filtering the data.
     * @group Props
     */
    filterDelay = input<number, unknown>(300, { transform: numberAttribute });
    /**
     * Locale to use in filtering. The default locale is the host environment's current locale.
     * @group Props
     */
    filterLocale = input<string | undefined>(undefined);
    /**
     * Map instance to keep the expanded rows where key of the map is the data key of the row.
     * @group Props
     */
    expandedRowKeys = input<{ [s: string]: boolean }>({});
    /**
     * Map instance to keep the rows being edited where key of the map is the data key of the row.
     * @group Props
     */
    editingRowKeys = input<{ [s: string]: boolean }>({});
    /**
     * Whether multiple rows can be expanded at any time. Valid values are "multiple" and "single".
     * @group Props
     */
    rowExpandMode = input<'multiple' | 'single'>('multiple');
    /**
     * Enables scrollable tables.
     * @group Props
     */
    scrollable = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Type of the row grouping, valid values are "subheader" and "rowspan".
     * @group Props
     */
    rowGroupMode = input<'subheader' | 'rowspan' | undefined>(undefined);
    /**
     * Height of the scroll viewport in fixed pixels or the "flex" keyword for a dynamic size.
     * @group Props
     */
    scrollHeight = input<string | undefined>(undefined);

    virtualScrollViewportHeight = computed<string | null>(() => {
        const height = this.scrollHeight();
        return this.virtualScroll() && height != null && height !== 'flex' ? height : null;
    });
    /**
     * Whether the data should be loaded on demand during scroll.
     * @group Props
     */
    virtualScroll = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Height of a row to use in calculations of virtual scrolling.
     * @group Props
     */
    virtualScrollItemSize = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    /**
     * Whether to use the scroller feature. The properties of scroller component can be used like an object in it.
     * @group Props
     */
    virtualScrollOptions = input<ScrollerOptions | undefined>(undefined);
    /**
     * Threshold in milliseconds to delay lazy loading during scrolling.
     * @group Props
     */
    virtualScrollDelay = input<number, unknown>(250, { transform: numberAttribute });
    /**
     * Width of the frozen columns container.
     * @group Props
     */
    frozenWidth = input<string | undefined>(undefined);
    /**
     * Local ng-template varilable of a ContextMenu.
     * @group Props
     */
    contextMenu = input<any>(undefined);
    /**
     * When enabled, columns can be resized using drag and drop.
     * @group Props
     */
    resizableColumns = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Defines whether the overall table width should change on column resize, valid values are "fit" and "expand".
     * @group Props
     */
    columnResizeMode = input<string>('fit');
    /**
     * When enabled, columns can be reordered using drag and drop.
     * @group Props
     */
    reorderableColumns = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Displays a loader to indicate data load is in progress.
     * @group Props
     */
    loading = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * The icon to show while indicating data load is in progress.
     * @group Props
     */
    loadingIcon = input<string | undefined>(undefined);
    /**
     * Whether to show the loading mask when loading property is true.
     * @group Props
     */
    showLoader = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Adds hover effect to rows without the need for selectionMode. Note that tr elements that can be hovered need to have "p-selectable-row" class for rowHover to work.
     * @group Props
     */
    rowHover = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Whether to use the default sorting or a custom one using sortFunction.
     * @group Props
     */
    customSort = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Whether to use the initial sort badge or not.
     * @group Props
     */
    showInitialSortBadge = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Export function.
     * @group Props
     */
    exportFunction = input<Function | undefined>(undefined);
    /**
     * Custom export header of the column to be exported as CSV.
     * @group Props
     */
    exportHeader = input<string | undefined>(undefined);
    /**
     * Unique identifier of a stateful table to use in state storage.
     * @group Props
     */
    stateKey = input<string | undefined>(undefined);
    /**
     * Defines where a stateful table keeps its state, valid values are "session" for sessionStorage and "local" for localStorage.
     * @group Props
     */
    stateStorage = input<'session' | 'local'>('session');
    /**
     * Defines the editing mode, valid values are "cell" and "row".
     * @group Props
     */
    editMode = input<'cell' | 'row'>('cell');
    /**
     * Field name to use in row grouping.
     * @group Props
     */
    groupRowsBy = input<any>(undefined);
    /**
     * Defines the size of the table.
     * @group Props
     */
    size = input<'small' | 'large' | undefined>(undefined);
    /**
     * Whether to show grid lines between cells.
     * @group Props
     */
    showGridlines = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Whether to display rows with alternating colors.
     * @group Props
     */
    stripedRows = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Order to sort when default row grouping is enabled.
     * @group Props
     */
    groupRowsByOrder = input<number, unknown>(1, { transform: numberAttribute });
    /**
     * Defines the responsive mode, valid options are "stack" and "scroll".
     * @deprecated since v20.0.0, always defaults to scroll, stack mode needs custom implementation
     * @group Props
     */
    responsiveLayout = input<string>('scroll');
    /**
     * The breakpoint to define the maximum width boundary when using stack responsive layout.
     * @group Props
     */
    breakpoint = input<string>('960px');
    /**
     * Locale to be used in paginator formatting.
     * @group Props
     */
    paginatorLocale = input<string | undefined>(undefined);
    /**
     * An array of objects to display.
     * @group Props
     */
    value = input<RowData[]>([]);
    /**
     * An array of objects to represent dynamic columns.
     * @group Props
     */
    columns = input<any[] | undefined>(undefined);
    /**
     * Index of the first row to be displayed.
     * @group Props
     */
    first = input<number | null | undefined>(0);
    /**
     * Number of rows to display per page.
     * @group Props
     */
    rows = input<number | undefined>(undefined);
    /**
     * Number of total records, defaults to length of value when not defined.
     * @group Props
     */
    totalRecords = input<number>(0);

    /**
     * Name of the field to sort data by default.
     * @group Props
     */
    sortField = input<string | undefined | null>(undefined);
    /**
     * Order to sort when default sorting is enabled.
     * @group Props
     */
    sortOrder = input<number>(1);
    /**
     * An array of SortMeta objects to sort the data by default in multiple sort mode.
     * @group Props
     */
    multiSortMeta = input<SortMeta[] | undefined | null>(undefined);
    /**
     * Selected row in single mode or an array of values in multiple mode.
     * @group Props
     */
    selection = input<any>(undefined);
    /**
     * Whether all data is selected.
     * @group Props
     */
    selectAll = input<boolean | null>(null);
    /**
     * Emits when the all of the items selected or unselected.
     * @param {TableSelectAllChangeEvent} event - custom  all selection change event.
     * @group Emits
     */
    readonly selectAllChange = output<TableSelectAllChangeEvent>();
    /**
     * Callback to invoke on selection changed.
     * @param {any | null} value - selected data.
     * @group Emits
     */
    readonly selectionChange = output<any | null>();
    /**
     * Callback to invoke when a row is selected.
     * @param {TableRowSelectEvent} event - custom select event.
     * @group Emits
     */
    readonly onRowSelect = output<TableRowSelectEvent<RowData>>();
    /**
     * Callback to invoke when a row is unselected.
     * @param {TableRowUnSelectEvent} event - custom unselect event.
     * @group Emits
     */
    readonly onRowUnselect = output<TableRowUnSelectEvent<RowData>>();
    /**
     * Callback to invoke when pagination occurs.
     * @param {TablePageEvent} event - custom pagination event.
     * @group Emits
     */
    readonly onPage = output<TablePageEvent>();
    /**
     * Callback to invoke when a column gets sorted.
     * @param {Object} object - sort meta.
     * @group Emits
     */
    readonly onSort = output<
        | {
              multisortmeta: SortMeta[];
          }
        | any
    >();
    /**
     * Callback to invoke when data is filtered.
     * @param {TableFilterEvent} event - custom filtering event.
     * @group Emits
     */
    readonly onFilter = output<TableFilterEvent>();
    /**
     * Callback to invoke when paging, sorting or filtering happens in lazy mode.
     * @param {TableLazyLoadEvent} event - custom lazy loading event.
     * @group Emits
     */
    readonly onLazyLoad = output<TableLazyLoadEvent>();
    /**
     * Callback to invoke when a row is expanded.
     * @param {TableRowExpandEvent} event - custom row expand event.
     * @group Emits
     */
    readonly onRowExpand = output<TableRowExpandEvent<RowData>>();
    /**
     * Callback to invoke when a row is collapsed.
     * @param {TableRowCollapseEvent} event - custom row collapse event.
     * @group Emits
     */
    readonly onRowCollapse = output<TableRowCollapseEvent>();
    /**
     * Callback to invoke when a row is selected with right click.
     * @param {TableContextMenuSelectEvent} event - custom context menu select event.
     * @group Emits
     */
    readonly onContextMenuSelect = output<TableContextMenuSelectEvent<RowData>>();
    /**
     * Callback to invoke when a column is resized.
     * @param {TableColResizeEvent} event - custom column resize event.
     * @group Emits
     */
    readonly onColResize = output<TableColResizeEvent>();
    /**
     * Callback to invoke when a column is reordered.
     * @param {TableColumnReorderEvent} event - custom column reorder event.
     * @group Emits
     */
    readonly onColReorder = output<TableColumnReorderEvent>();
    /**
     * Callback to invoke when a row is reordered.
     * @param {TableRowReorderEvent} event - custom row reorder event.
     * @group Emits
     */
    readonly onRowReorder = output<TableRowReorderEvent>();
    /**
     * Callback to invoke when a cell switches to edit mode.
     * @param {TableEditInitEvent} event - custom edit init event.
     * @group Emits
     */
    readonly onEditInit = output<TableEditInitEvent>();
    /**
     * Callback to invoke when cell edit is completed.
     * @param {TableEditCompleteEvent} event - custom edit complete event.
     * @group Emits
     */
    readonly onEditComplete = output<TableEditCompleteEvent>();
    /**
     * Callback to invoke when cell edit is cancelled with escape key.
     * @param {TableEditCancelEvent} event - custom edit cancel event.
     * @group Emits
     */
    readonly onEditCancel = output<TableEditCancelEvent>();
    /**
     * Callback to invoke when state of header checkbox changes.
     * @param {TableHeaderCheckboxToggleEvent} event - custom header checkbox event.
     * @group Emits
     */
    readonly onHeaderCheckboxToggle = output<TableHeaderCheckboxToggleEvent>();
    /**
     * A function to implement custom sorting, refer to sorting section for details.
     * @param {any} any - sort meta.
     * @group Emits
     */
    readonly sortFunction = output<any>();
    /**
     * Callback to invoke on pagination.
     * @param {number} number - first element.
     * @group Emits
     */
    readonly firstChange = output<number | undefined>();
    /**
     * Callback to invoke on rows change.
     * @param {number} number - Row count.
     * @group Emits
     */
    readonly rowsChange = output<number | undefined>();
    /**
     * Callback to invoke table state is saved.
     * @param {TableState} object - table state.
     * @group Emits
     */
    readonly onStateSave = output<TableState>();
    /**
     * Callback to invoke table state is restored.
     * @param {TableState} object - table state.
     * @group Emits
     */
    readonly onStateRestore = output<TableState>();

    readonly resizeHelperViewChild = viewChild<Nullable<ElementRef>>('resizeHelper');

    readonly reorderIndicatorUpViewChild = viewChild<Nullable<ElementRef>>('reorderIndicatorUp');

    readonly reorderIndicatorDownViewChild = viewChild<Nullable<ElementRef>>('reorderIndicatorDown');

    readonly wrapperViewChild = viewChild.required<ElementRef>('wrapper');

    readonly tableViewChild = viewChild<Nullable<ElementRef>>('table');

    readonly scroller = viewChild<Nullable<Scroller>>('scroller');

    readonly _templates = contentChildren(PrimeTemplate);

    _value = linkedSignal<RowData[]>(() => this.value());

    _columns = linkedSignal<any[] | undefined>(() => this.columns());

    _totalRecords = linkedSignal<number>(() => this.totalRecords());

    initialTotalRecords = signal<number>(0);

    _first = linkedSignal<number | null | undefined>(() => this.first());

    _rows = linkedSignal<number | undefined>(() => this.rows());

    _filters = linkedSignal<{ [s: string]: FilterMetadata | FilterMetadata[] }>(() => this.filters());

    _expandedRowKeys = linkedSignal<{ [s: string]: boolean }>(() => this.expandedRowKeys());

    _contextMenuSelection = linkedSignal<any>(() => this.contextMenuSelection());

    filteredValue = signal<any[] | undefined | null>(undefined);

    // @todo will be refactored later
    readonly _headerTemplate = contentChild<TemplateRef<any>>('header', { descendants: false });
    headerTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('header'));

    headerGroupedTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('headergrouped'));

    readonly _bodyTemplate = contentChild<TemplateRef<any>>('body', { descendants: false });
    bodyTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('body'));

    readonly _loadingBodyTemplate = contentChild<TemplateRef<any>>('loadingbody', { descendants: false });
    loadingBodyTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('loadingbody'));

    readonly _captionTemplate = contentChild<TemplateRef<any>>('caption', { descendants: false });
    captionTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('caption'));

    readonly _footerTemplate = contentChild<TemplateRef<any>>('footer', { descendants: false });
    footerTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('footer'));

    readonly _footerGroupedTemplate = contentChild<TemplateRef<any>>('footergrouped', { descendants: false });
    footerGroupedTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('footergrouped'));

    readonly _summaryTemplate = contentChild<TemplateRef<any>>('summary', { descendants: false });
    summaryTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('summary'));

    readonly _colGroupTemplate = contentChild<TemplateRef<any>>('colgroup', { descendants: false });
    colGroupTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('colgroup'));

    readonly _expandedRowTemplate = contentChild<TemplateRef<any>>('expandedrow', { descendants: false });
    expandedRowTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('expandedrow'));

    readonly _groupHeaderTemplate = contentChild<TemplateRef<any>>('groupheader', { descendants: false });
    groupHeaderTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('groupheader'));

    readonly _groupFooterTemplate = contentChild<TemplateRef<any>>('groupfooter', { descendants: false });
    groupFooterTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('groupfooter'));

    readonly _frozenExpandedRowTemplate = contentChild<TemplateRef<any>>('frozenexpandedrow', { descendants: false });
    frozenExpandedRowTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('frozenexpandedrow'));

    readonly _frozenBodyTemplate = contentChild<TemplateRef<any>>('frozenbody', { descendants: false });
    frozenBodyTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('frozenbody'));

    readonly _emptyMessageTemplate = contentChild<TemplateRef<any>>('emptymessage', { descendants: false });
    emptyMessageTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('emptymessage'));

    readonly _paginatorLeftTemplate = contentChild<TemplateRef<any>>('paginatorleft', { descendants: false });
    paginatorLeftTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('paginatorleft'));

    readonly _paginatorRightTemplate = contentChild<TemplateRef<any>>('paginatorright', { descendants: false });
    paginatorRightTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('paginatorright'));

    readonly _paginatorDropdownItemTemplate = contentChild<TemplateRef<any>>('paginatordropdownitem', { descendants: false });
    paginatorDropdownItemTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('paginatordropdownitem'));

    readonly _loadingIconTemplate = contentChild<TemplateRef<any>>('loadingicon', { descendants: false });
    loadingIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('loadingicon'));

    readonly _reorderIndicatorUpIconTemplate = contentChild<TemplateRef<any>>('reorderindicatorupicon', { descendants: false });
    reorderIndicatorUpIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('reorderindicatorupicon'));

    readonly _reorderIndicatorDownIconTemplate = contentChild<TemplateRef<any>>('reorderindicatordownicon', { descendants: false });
    reorderIndicatorDownIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('reorderindicatordownicon'));

    readonly _sortIconTemplate = contentChild<TemplateRef<any>>('sorticon', { descendants: false });
    sortIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('sorticon'));

    readonly _checkboxIconTemplate = contentChild<TemplateRef<any>>('checkboxicon', { descendants: false });
    checkboxIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('checkboxicon'));

    readonly _headerCheckboxIconTemplate = contentChild<TemplateRef<any>>('headercheckboxicon', { descendants: false });
    headerCheckboxIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('headercheckboxicon'));

    readonly _paginatorDropdownIconTemplate = contentChild<TemplateRef<any>>('paginatordropdownicon', { descendants: false });
    paginatorDropdownIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('paginatordropdownicon'));

    readonly _paginatorFirstPageLinkIconTemplate = contentChild<TemplateRef<any>>('paginatorfirstpagelinkicon', { descendants: false });
    paginatorFirstPageLinkIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('paginatorfirstpagelinkicon'));

    readonly _paginatorLastPageLinkIconTemplate = contentChild<TemplateRef<any>>('paginatorlastpagelinkicon', { descendants: false });
    paginatorLastPageLinkIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('paginatorlastpagelinkicon'));

    readonly _paginatorPreviousPageLinkIconTemplate = contentChild<TemplateRef<any>>('paginatorpreviouspagelinkicon', { descendants: false });
    paginatorPreviousPageLinkIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('paginatorpreviouspagelinkicon'));

    readonly _paginatorNextPageLinkIconTemplate = contentChild<TemplateRef<any>>('paginatornextpagelinkicon', { descendants: false });
    paginatorNextPageLinkIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('paginatornextpagelinkicon'));

    selectionKeys = signal<any>({});

    lastResizerHelperX = signal<number | undefined>(undefined);

    reorderIconWidth = signal<number | undefined>(undefined);

    reorderIconHeight = signal<number | undefined>(undefined);

    draggedColumn = signal<any>(undefined);

    draggedRowIndex = signal<number | undefined | null>(undefined);

    droppedRowIndex = signal<number | undefined | null>(undefined);

    rowDragging = signal<boolean | undefined | null>(undefined);

    dropPosition = signal<number | undefined | null>(undefined);

    editingCell = signal<Element | undefined | null>(undefined);

    editingCellData = signal<any>(undefined);

    editingCellField = signal<any>(undefined);

    editingCellRowIndex = signal<number | undefined | null>(undefined);

    selfClick = signal<boolean | undefined | null>(undefined);

    documentEditListener = signal<any>(undefined);

    _multiSortMeta = linkedSignal<SortMeta[] | undefined | null>(() => this.multiSortMeta());

    _sortField = linkedSignal<string | undefined | null>(() => this.sortField());

    _sortOrder = linkedSignal<number>(() => this.sortOrder());

    preventSelectionSetterPropagation = signal<boolean | undefined>(undefined);

    _selection = linkedSignal<any>(() => this.selection());

    _selectAll = linkedSignal<boolean | null>(() => this.selectAll());

    anchorRowIndex = signal<number | undefined | null>(undefined);

    rangeRowIndex = signal<number | undefined>(undefined);

    filterTimeout = signal<any>(undefined);

    initialized = signal<boolean | undefined | null>(undefined);

    rowTouched = signal<boolean | undefined>(undefined);

    restoringSort = signal<boolean | undefined>(undefined);

    restoringFilter = signal<boolean | undefined>(undefined);

    stateRestored = signal<boolean | undefined>(undefined);

    columnOrderStateRestored = signal<boolean | undefined>(undefined);

    columnWidthsState = signal<string | undefined>(undefined);

    tableWidthState = signal<string | undefined>(undefined);

    overlaySubscription = signal<Subscription | undefined>(undefined);

    resizeColumnElement = signal<HTMLElement>(undefined as any);

    columnResizing = signal<boolean>(false);

    rowGroupHeaderStyleObject: any = {};

    id: string = UniqueComponentId();

    styleElement = signal<any>(undefined);

    responsiveStyleElement = signal<any>(undefined);

    overlayService = inject(OverlayService);

    filterService = inject(FilterService);

    tableService = inject(TableService);

    zone = inject(NgZone);

    _componentStyle = inject(TableStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        this.bindDirectiveInstance.setAttrsSource(() => this.ptms(['host', 'root']));

        effect(() => {
            this._first();
            untracked(() => this.anchorRowIndex.set(null));
        });
    }

    onInit() {
        if (this.lazy() && this.lazyLoadOnInit()) {
            if (!this.virtualScroll()) {
                this.onLazyLoad.emit(this.createLazyLoadMetadata());
            }

            if (this.restoringFilter()) {
                this.restoringFilter.set(false);
            }
        }

        if (this.responsiveLayout() === 'stack') {
            this.createResponsiveStyle();
        }

        this.initialized.set(true);
    }

    private findTemplate(type: string): TemplateRef<any> | undefined {
        return this._templates()
            .filter((item) => item.getType() === type)
            .at(-1)?.template;
    }

    onAfterViewInit() {
        if (isPlatformBrowser(this.platformId)) {
            if (this.isStateful() && this.resizableColumns()) {
                this.restoreColumnWidths();
            }
        }
    }

    onChanges(simpleChange: SimpleChanges) {
        if (simpleChange.totalRecords && (simpleChange.totalRecords.firstChange || simpleChange.value || !this.filteredValue())) {
            this.initialTotalRecords.set(simpleChange.totalRecords.currentValue);
        }

        if (simpleChange.value) {
            if (this.isStateful() && !this.stateRestored() && isPlatformBrowser(this.platformId)) {
                this.restoreState();
                this.stateRestored.set(true);
            }

            this._value.set(simpleChange.value.currentValue);

            if (!this.lazy()) {
                this._totalRecords.set(this.initialTotalRecords() === 0 && this._value() ? this._value().length : (this.initialTotalRecords() ?? 0));

                if (this.sortMode() == 'single' && (this._sortField() || this.groupRowsBy())) this.sortSingle();
                else if (this.sortMode() == 'multiple' && (this._multiSortMeta() || this.groupRowsBy())) this.sortMultiple();
                else if (this.hasFilter())
                    //sort already filters
                    this._filter(false);
            }

            this.tableService.onValueChange(simpleChange.value.currentValue);
        }

        if (simpleChange.columns) {
            if (!this.isStateful()) {
                this._columns.set(simpleChange.columns.currentValue);
                this.tableService.onColumnsChange(simpleChange.columns.currentValue);
            }

            if (this._columns() && this.isStateful() && this.reorderableColumns() && !this.columnOrderStateRestored()) {
                this.restoreColumnOrder();

                this.tableService.onColumnsChange(this._columns()!);
            }
        }

        if (simpleChange.sortField) {
            //avoid triggering lazy load prior to lazy initialization at onInit
            if (!this.lazy() || this.initialized()) {
                if (this.sortMode() === 'single') {
                    this.sortSingle();
                }
            }
        }

        if (simpleChange.groupRowsBy) {
            //avoid triggering lazy load prior to lazy initialization at onInit
            if (!this.lazy() || this.initialized()) {
                if (this.sortMode() === 'single') {
                    this.sortSingle();
                }
            }
        }

        if (simpleChange.sortOrder) {
            //avoid triggering lazy load prior to lazy initialization at onInit
            if (!this.lazy() || this.initialized()) {
                if (this.sortMode() === 'single') {
                    this.sortSingle();
                }
            }
        }

        if (simpleChange.groupRowsByOrder) {
            //avoid triggering lazy load prior to lazy initialization at onInit
            if (!this.lazy() || this.initialized()) {
                if (this.sortMode() === 'single') {
                    this.sortSingle();
                }
            }
        }

        if (simpleChange.multiSortMeta) {
            if (this.sortMode() === 'multiple' && (this.initialized() || (!this.lazy() && !this.virtualScroll()))) {
                this.sortMultiple();
            }
        }

        if (simpleChange.selection) {
            this._selection.set(simpleChange.selection.currentValue);

            if (!this.preventSelectionSetterPropagation()) {
                this.updateSelectionKeys();
                this.tableService.onSelectionChange();
            }
            this.preventSelectionSetterPropagation.set(false);
        }

        if (simpleChange.selectAll) {
            this._selectAll.set(simpleChange.selectAll.currentValue);

            if (!this.preventSelectionSetterPropagation()) {
                this.updateSelectionKeys();
                this.tableService.onSelectionChange();

                if (this.isStateful()) {
                    this.saveState();
                }
            }
            this.preventSelectionSetterPropagation.set(false);
        }
    }

    get processedData() {
        return this.filteredValue() || this._value() || [];
    }

    _initialColWidths = signal<number[]>(undefined as any);

    dataToRender(data: any) {
        const _data = data || this.processedData;

        if (_data && this.paginator()) {
            const first = this.lazy() ? 0 : this._first();
            return _data.slice(first, <number>first + <number>this._rows());
        }

        return _data;
    }

    updateSelectionKeys() {
        if (this.dataKey() && this._selection()) {
            this.selectionKeys.set({});
            if (Array.isArray(this._selection())) {
                for (let data of this._selection()) {
                    this.selectionKeys()[String(ObjectUtils.resolveFieldData(data, this.dataKey()))] = 1;
                }
            } else {
                this.selectionKeys()[String(ObjectUtils.resolveFieldData(this._selection(), this.dataKey()))] = 1;
            }
        }
    }

    onPageChange(event: TablePageEvent) {
        this._first.set(event.first);
        this._rows.set(event.rows);

        this.onPage.emit({
            first: <number>this._first(),
            rows: <number>this._rows()
        });

        if (this.lazy()) {
            this.onLazyLoad.emit(this.createLazyLoadMetadata());
        }

        this.firstChange.emit(<number | undefined>this._first());
        this.rowsChange.emit(this._rows());
        this.tableService.onValueChange(this._value());

        if (this.isStateful()) {
            this.saveState();
        }

        this.anchorRowIndex.set(null);

        if (this.scrollable()) {
            this.resetScrollTop();
        }
    }

    sort(event: any) {
        let originalEvent = event.originalEvent;

        if (this.sortMode() === 'single') {
            this._sortOrder.set(this._sortField() === event.field ? this._sortOrder() * -1 : this.defaultSortOrder());
            this._sortField.set(event.field);

            if (this.resetPageOnSort()) {
                this._first.set(0);
                this.firstChange.emit(<number | undefined>this._first());

                if (this.scrollable()) {
                    this.resetScrollTop();
                }
            }

            this.sortSingle();
        }
        if (this.sortMode() === 'multiple') {
            let metaKey = (<KeyboardEvent>originalEvent).metaKey || (<KeyboardEvent>originalEvent).ctrlKey;
            let sortMeta = this.getSortMeta(<string>event.field);

            if (sortMeta) {
                if (!metaKey) {
                    this._multiSortMeta.set([
                        {
                            field: <string>event.field,
                            order: sortMeta.order * -1
                        }
                    ]);

                    if (this.resetPageOnSort()) {
                        this._first.set(0);
                        this.firstChange.emit(<number | undefined>this._first());

                        if (this.scrollable()) {
                            this.resetScrollTop();
                        }
                    }
                } else {
                    // a new array with a new entry for this field, so readers of `_multiSortMeta()` see the reversed order
                    this._multiSortMeta.set((<SortMeta[]>this._multiSortMeta()).map((meta) => (meta === sortMeta ? { ...meta, order: meta.order * -1 } : meta)));
                }
            } else {
                if (!metaKey || !this._multiSortMeta()) {
                    this._multiSortMeta.set([]);

                    if (this.resetPageOnSort()) {
                        this._first.set(0);
                        this.firstChange.emit(<number | undefined>this._first());
                    }
                }
                // a new array, so the sort icons that read `_multiSortMeta()` see the new priorities
                this._multiSortMeta.set([
                    ...(<SortMeta[]>this._multiSortMeta()),
                    {
                        field: <string>event.field,
                        order: this.defaultSortOrder()
                    }
                ]);
            }

            this.sortMultiple();
        }

        if (this.isStateful()) {
            this.saveState();
        }

        this.anchorRowIndex.set(null);
    }

    sortSingle() {
        let field = this._sortField() || this.groupRowsBy();
        let order = this._sortField() ? this._sortOrder() : this.groupRowsByOrder();
        if (this.groupRowsBy() && this._sortField() && this.groupRowsBy() !== this._sortField()) {
            this._multiSortMeta.set([this.getGroupRowsMeta(), { field: this._sortField(), order: this._sortOrder() }]);
            this.sortMultiple();
            return;
        }

        if (field && order) {
            if (this.restoringSort()) {
                this.restoringSort.set(false);
            }

            if (this.lazy()) {
                this.onLazyLoad.emit(this.createLazyLoadMetadata());
            } else if (this._value()) {
                if (this.customSort()) {
                    this.sortFunction.emit({
                        data: this._value(),
                        mode: this.sortMode(),
                        field: field,
                        order: order
                    });
                } else {
                    this._value().sort((data1, data2) => {
                        let value1 = ObjectUtils.resolveFieldData(data1, field);
                        let value2 = ObjectUtils.resolveFieldData(data2, field);
                        let result: any = null;

                        if (value1 == null && value2 != null) result = -1;
                        else if (value1 != null && value2 == null) result = 1;
                        else if (value1 == null && value2 == null) result = 0;
                        else if (typeof value1 === 'string' && typeof value2 === 'string') result = value1.localeCompare(value2);
                        else result = value1 < value2 ? -1 : value1 > value2 ? 1 : 0;

                        return order * (result || 0);
                    });

                    this._value.set([...this._value()]);
                }

                if (this.hasFilter()) {
                    this._filter(false);
                }
            }

            let sortMeta: SortMeta = {
                field: field,
                order: order
            };

            this.onSort.emit(sortMeta);
            this.tableService.onSort(sortMeta);
        }
    }

    sortMultiple() {
        if (this.groupRowsBy()) {
            if (!this._multiSortMeta() || !this._multiSortMeta()!.length) this._multiSortMeta.set([this.getGroupRowsMeta()]);
            else if (this._multiSortMeta()![0].field !== this.groupRowsBy()) this._multiSortMeta.set([this.getGroupRowsMeta(), ...this._multiSortMeta()!]);
        }
        if (this._multiSortMeta() && this._multiSortMeta()!.length > 0) {
            if (this.lazy()) {
                this.onLazyLoad.emit(this.createLazyLoadMetadata());
            } else if (this._value()) {
                if (this.customSort()) {
                    this.sortFunction.emit({
                        data: this._value(),
                        mode: this.sortMode(),
                        multiSortMeta: this._multiSortMeta()
                    });
                } else {
                    this._value().sort((data1, data2) => {
                        return this.multisortField(data1, data2, <SortMeta[]>this._multiSortMeta(), 0);
                    });

                    this._value.set([...this._value()]);
                }

                if (this.hasFilter()) {
                    this._filter(false);
                }
            }

            this.onSort.emit({
                multisortmeta: <SortMeta[]>this._multiSortMeta()
            });
            this.tableService.onSort(this._multiSortMeta()!);
        }
    }

    multisortField(data1: any, data2: any, multiSortMeta: SortMeta[], index: number): any {
        const value1 = ObjectUtils.resolveFieldData(data1, multiSortMeta[index].field);
        const value2 = ObjectUtils.resolveFieldData(data2, multiSortMeta[index].field);
        if (ObjectUtils.compare(value1, value2, this.filterLocale()) === 0) {
            return multiSortMeta.length - 1 > index ? this.multisortField(data1, data2, multiSortMeta, index + 1) : 0;
        }
        return this.compareValuesOnSort(value1, value2, multiSortMeta[index].order);
    }

    compareValuesOnSort(value1: any, value2: any, order: any) {
        return ObjectUtils.sort(value1, value2, order, this.filterLocale(), this._sortOrder());
    }

    getSortMeta(field: string) {
        if (this._multiSortMeta() && this._multiSortMeta()!.length) {
            for (let i = 0; i < this._multiSortMeta()!.length; i++) {
                if (this._multiSortMeta()![i].field === field) {
                    return this._multiSortMeta()![i];
                }
            }
        }

        return null;
    }

    isSorted(field: string) {
        if (this.sortMode() === 'single') {
            return this._sortField() && this._sortField() === field;
        } else if (this.sortMode() === 'multiple') {
            let sorted = false;
            if (this._multiSortMeta()) {
                for (let i = 0; i < this._multiSortMeta()!.length; i++) {
                    if (this._multiSortMeta()![i].field == field) {
                        sorted = true;
                        break;
                    }
                }
            }
            return sorted;
        }
    }

    handleRowClick(event: any) {
        let target = <HTMLElement>event.originalEvent.target;
        let targetNode = target.nodeName;
        let parentNode = target.parentElement && target.parentElement.nodeName;
        if (targetNode == 'INPUT' || targetNode == 'BUTTON' || targetNode == 'A' || parentNode == 'INPUT' || parentNode == 'BUTTON' || parentNode == 'A' || isClickable(event.originalEvent.target)) {
            return;
        }

        if (this.selectionMode()) {
            let rowData = event.rowData;
            let rowIndex = event.rowIndex;

            this.preventSelectionSetterPropagation.set(true);
            if (this.isMultipleSelectionMode() && event.originalEvent.shiftKey && this.anchorRowIndex() != null) {
                DomHandler.clearSelection();
                if (this.rangeRowIndex() != null) {
                    this.clearSelectionRange(event.originalEvent);
                }

                this.rangeRowIndex.set(rowIndex);
                this.selectRange(event.originalEvent, rowIndex);
            } else {
                let selected = this.isSelected(rowData);

                if (!selected && !this.isRowSelectable(rowData, rowIndex)) {
                    this.preventSelectionSetterPropagation.set(false);
                    return;
                }

                let metaSelection = this.rowTouched() ? false : this.metaKeySelection();
                let dataKeyValue = this.dataKey() ? String(ObjectUtils.resolveFieldData(rowData, this.dataKey())) : null;
                this.anchorRowIndex.set(rowIndex);
                this.rangeRowIndex.set(rowIndex);

                if (metaSelection) {
                    let metaKey = event.originalEvent.metaKey || event.originalEvent.ctrlKey;

                    if (selected && metaKey) {
                        if (this.isSingleSelectionMode()) {
                            this._selection.set(null);
                            this.selectionKeys.set({});
                            this.selectionChange.emit(null);
                        } else {
                            let selectionIndex = this.findIndexInSelection(rowData);
                            this._selection.set(this._selection().filter((val: any, i: number) => i != selectionIndex));
                            this.selectionChange.emit(this._selection());
                            if (dataKeyValue) {
                                delete this.selectionKeys()[dataKeyValue];
                            }
                        }

                        this.onRowUnselect.emit({
                            originalEvent: event.originalEvent,
                            data: rowData,
                            type: 'row'
                        });
                    } else {
                        if (this.isSingleSelectionMode()) {
                            this._selection.set(rowData);
                            this.selectionChange.emit(rowData);
                            if (dataKeyValue) {
                                this.selectionKeys.set({});
                                this.selectionKeys()[dataKeyValue] = 1;
                            }
                        } else if (this.isMultipleSelectionMode()) {
                            if (metaKey) {
                                this._selection.set(this._selection() || []);
                            } else {
                                this._selection.set([]);
                                this.selectionKeys.set({});
                            }

                            this._selection.set([...this._selection(), rowData]);
                            this.selectionChange.emit(this._selection());
                            if (dataKeyValue) {
                                this.selectionKeys()[dataKeyValue] = 1;
                            }
                        }

                        this.onRowSelect.emit({
                            originalEvent: event.originalEvent,
                            data: rowData,
                            type: 'row',
                            index: rowIndex
                        });
                    }
                } else {
                    if (this.selectionMode() === 'single') {
                        if (selected) {
                            this._selection.set(null);
                            this.selectionKeys.set({});
                            this.selectionChange.emit(this._selection());
                            this.onRowUnselect.emit({
                                originalEvent: event.originalEvent,
                                data: rowData,
                                type: 'row',
                                index: rowIndex
                            });
                        } else {
                            this._selection.set(rowData);
                            this.selectionChange.emit(this._selection());
                            this.onRowSelect.emit({
                                originalEvent: event.originalEvent,
                                data: rowData,
                                type: 'row',
                                index: rowIndex
                            });
                            if (dataKeyValue) {
                                this.selectionKeys.set({});
                                this.selectionKeys()[dataKeyValue] = 1;
                            }
                        }
                    } else if (this.selectionMode() === 'multiple') {
                        if (selected) {
                            let selectionIndex = this.findIndexInSelection(rowData);
                            this._selection.set(this._selection().filter((val: any, i: number) => i != selectionIndex));
                            this.selectionChange.emit(this._selection());
                            this.onRowUnselect.emit({
                                originalEvent: event.originalEvent,
                                data: rowData,
                                type: 'row',
                                index: rowIndex
                            });
                            if (dataKeyValue) {
                                delete this.selectionKeys()[dataKeyValue];
                            }
                        } else {
                            this._selection.set(this._selection() ? [...this._selection(), rowData] : [rowData]);
                            this.selectionChange.emit(this._selection());
                            this.onRowSelect.emit({
                                originalEvent: event.originalEvent,
                                data: rowData,
                                type: 'row',
                                index: rowIndex
                            });
                            if (dataKeyValue) {
                                this.selectionKeys()[dataKeyValue] = 1;
                            }
                        }
                    }
                }
            }

            this.tableService.onSelectionChange();

            if (this.isStateful()) {
                this.saveState();
            }
        }

        this.rowTouched.set(false);
    }

    handleRowTouchEnd(event: Event) {
        this.rowTouched.set(true);
    }

    handleRowRightClick(event: any) {
        if (this.contextMenu()) {
            const rowData = event.rowData;
            const rowIndex = event.rowIndex;

            const showContextMenu = () => {
                this.contextMenu().show(event.originalEvent);
                this.contextMenu().hideCallback = () => {
                    this._contextMenuSelection.set(null);
                    this.contextMenuSelectionChange.emit(null);
                    this.tableService.onContextMenu(null);
                };
            };

            if (this.contextMenuSelectionMode() === 'separate') {
                this._contextMenuSelection.set(rowData);
                this.contextMenuSelectionChange.emit(rowData);
                this.tableService.onContextMenu(rowData);
                showContextMenu();
                this.onContextMenuSelect.emit({
                    originalEvent: event.originalEvent,
                    data: rowData,
                    index: event.rowIndex
                });
            } else if (this.contextMenuSelectionMode() === 'joint') {
                this.preventSelectionSetterPropagation.set(true);
                let selected = this.isSelected(rowData);
                let dataKeyValue = this.dataKey() ? String(ObjectUtils.resolveFieldData(rowData, this.dataKey())) : null;

                if (!selected) {
                    if (!this.isRowSelectable(rowData, rowIndex)) {
                        this.preventSelectionSetterPropagation.set(false);
                        return;
                    }

                    if (this.isSingleSelectionMode()) {
                        this._selection.set(rowData);
                        this.selectionChange.emit(rowData);

                        if (dataKeyValue) {
                            this.selectionKeys.set({});
                            this.selectionKeys()[dataKeyValue] = 1;
                        }
                    } else if (this.isMultipleSelectionMode()) {
                        this._selection.set(this._selection() ? [...this._selection(), rowData] : [rowData]);
                        this.selectionChange.emit(this._selection());

                        if (dataKeyValue) {
                            this.selectionKeys()[dataKeyValue] = 1;
                        }
                    }
                }

                // Also update contextMenuSelection in joint mode
                this._contextMenuSelection.set(rowData);
                this.contextMenuSelectionChange.emit(rowData);
                this.tableService.onContextMenu(rowData);

                this.tableService.onSelectionChange();
                showContextMenu();
                this.onContextMenuSelect.emit({
                    originalEvent: event,
                    data: rowData,
                    index: event.rowIndex
                });
            }
        }
    }

    selectRange(event: MouseEvent | KeyboardEvent, rowIndex: number, isMetaKeySelection?: boolean | undefined) {
        let rangeStart, rangeEnd;

        if (<number>this.anchorRowIndex() > rowIndex) {
            rangeStart = rowIndex;
            rangeEnd = this.anchorRowIndex();
        } else if (<number>this.anchorRowIndex() < rowIndex) {
            rangeStart = this.anchorRowIndex();
            rangeEnd = rowIndex;
        } else {
            rangeStart = rowIndex;
            rangeEnd = rowIndex;
        }

        if (this.lazy() && this.paginator()) {
            (rangeStart as number) -= <number>this._first();
            (rangeEnd as number) -= <number>this._first();
        }

        let rangeRowsData: RowData[] = [];
        for (let i = <number>rangeStart; i <= <number>rangeEnd; i++) {
            let rangeRowData = this.filteredValue() ? this.filteredValue()![i] : this._value()[i];
            if (rangeRowData == null) {
                continue;
            }

            if (!this.isSelected(rangeRowData) && !isMetaKeySelection) {
                if ((!this.dataKey() && rangeRowsData.some((row) => this.equals(rangeRowData, row))) || !this.isRowSelectable(rangeRowData, this.lazy() && this.paginator() ? i + <number>this._first() : i)) {
                    continue;
                }

                rangeRowsData.push(rangeRowData);
                let dataKeyValue = this.dataKey() ? String(ObjectUtils.resolveFieldData(rangeRowData, this.dataKey())) : null;
                if (dataKeyValue) {
                    this.selectionKeys()[dataKeyValue] = 1;
                }
            }
        }
        if (rangeRowsData.length) {
            this._selection.set([...this._selection(), ...rangeRowsData]);
        }
        this.selectionChange.emit(this._selection());
        this.onRowSelect.emit({
            originalEvent: event,
            data: rangeRowsData,
            type: 'row'
        });
    }

    clearSelectionRange(event: MouseEvent | KeyboardEvent) {
        let rangeStart, rangeEnd;
        let rangeRowIndex = <number>this.rangeRowIndex();
        let anchorRowIndex = <number>this.anchorRowIndex();

        if (rangeRowIndex > anchorRowIndex) {
            rangeStart = this.anchorRowIndex();
            rangeEnd = this.rangeRowIndex();
        } else if (rangeRowIndex < anchorRowIndex) {
            rangeStart = this.rangeRowIndex();
            rangeEnd = this.anchorRowIndex();
        } else {
            rangeStart = this.rangeRowIndex();
            rangeEnd = this.rangeRowIndex();
        }

        if (this.lazy() && this.paginator()) {
            (rangeStart as number) -= <number>this._first();
            (rangeEnd as number) -= <number>this._first();
        }

        for (let i = <number>rangeStart; i <= <number>rangeEnd; i++) {
            let rangeRowData = this.filteredValue() ? this.filteredValue()![i] : this._value()[i];
            if (rangeRowData == null) {
                continue;
            }

            let selectionIndex = this.findIndexInSelection(rangeRowData);
            if (selectionIndex < 0) {
                continue;
            }

            this._selection.set(this._selection().filter((val: any, i: number) => i != selectionIndex));
            let dataKeyValue = this.dataKey() ? String(ObjectUtils.resolveFieldData(rangeRowData, this.dataKey())) : null;
            if (dataKeyValue) {
                delete this.selectionKeys()[dataKeyValue];
            }
            this.onRowUnselect.emit({
                originalEvent: event,
                data: rangeRowData,
                type: 'row'
            });
        }
    }

    isSelected(rowData: any) {
        if (rowData && this._selection()) {
            if (this.dataKey()) {
                return this.selectionKeys()[ObjectUtils.resolveFieldData(rowData, this.dataKey())] !== undefined;
            } else {
                if (Array.isArray(this._selection())) return this.findIndexInSelection(rowData) > -1;
                else return this.equals(rowData, this._selection());
            }
        }

        return false;
    }

    findIndexInSelection(rowData: any) {
        let index: number = -1;
        if (this._selection() && this._selection().length) {
            for (let i = 0; i < this._selection().length; i++) {
                if (this.equals(rowData, this._selection()[i])) {
                    index = i;
                    break;
                }
            }
        }

        return index;
    }

    isRowSelectable(data: any, index: number) {
        const rowSelectable = this.rowSelectable();
        if (rowSelectable && !rowSelectable.call(this, { data, index })) {
            return false;
        }

        return true;
    }

    toggleRowWithRadio(event: any, rowData: any) {
        this.preventSelectionSetterPropagation.set(true);

        if (this._selection() != rowData) {
            if (!this.isRowSelectable(rowData, event.rowIndex)) {
                this.preventSelectionSetterPropagation.set(false);
                return;
            }

            this._selection.set(rowData);
            this.selectionChange.emit(this._selection());
            this.onRowSelect.emit({
                originalEvent: event.originalEvent,
                index: event.rowIndex,
                data: rowData,
                type: 'radiobutton'
            });

            if (this.dataKey()) {
                this.selectionKeys.set({});
                this.selectionKeys()[String(ObjectUtils.resolveFieldData(rowData, this.dataKey()))] = 1;
            }
        } else {
            this._selection.set(null);
            this.selectionChange.emit(this._selection());
            this.onRowUnselect.emit({
                originalEvent: event.originalEvent,
                index: event.rowIndex,
                data: rowData,
                type: 'radiobutton'
            });
        }

        this.tableService.onSelectionChange();

        if (this.isStateful()) {
            this.saveState();
        }
    }

    toggleRowWithCheckbox(event: { originalEvent: Event; rowIndex: number }, rowData: any) {
        this._selection.set(this._selection() || []);
        let selected = this.isSelected(rowData);
        let dataKeyValue = this.dataKey() ? String(ObjectUtils.resolveFieldData(rowData, this.dataKey())) : null;
        this.preventSelectionSetterPropagation.set(true);

        if (selected) {
            let selectionIndex = this.findIndexInSelection(rowData);
            this._selection.set(this._selection().filter((val: any, i: number) => i != selectionIndex));
            this.selectionChange.emit(this._selection());
            this.onRowUnselect.emit({
                originalEvent: event.originalEvent,
                index: event.rowIndex,
                data: rowData,
                type: 'checkbox'
            });
            if (dataKeyValue) {
                delete this.selectionKeys()[dataKeyValue];
            }
        } else {
            if (!this.isRowSelectable(rowData, event.rowIndex)) {
                this.preventSelectionSetterPropagation.set(false);
                return;
            }

            this._selection.set(this._selection() ? [...this._selection(), rowData] : [rowData]);
            this.selectionChange.emit(this._selection());
            this.onRowSelect.emit({
                originalEvent: event.originalEvent,
                index: event.rowIndex,
                data: rowData,
                type: 'checkbox'
            });
            if (dataKeyValue) {
                this.selectionKeys()[dataKeyValue] = 1;
            }
        }

        this.tableService.onSelectionChange();

        if (this.isStateful()) {
            this.saveState();
        }
    }

    toggleRowsWithCheckbox({ originalEvent }: CheckboxChangeEvent, check: boolean) {
        if (this._selectAll() !== null) {
            this.selectAllChange.emit({ originalEvent: originalEvent!, checked: check });
        } else {
            const data = this.selectionPageOnly() ? this.dataToRender(this.processedData) : this.processedData;
            let selection = this.selectionPageOnly() && this._selection() ? this._selection().filter((s: any) => !data.some((d: any) => this.equals(s, d))) : [];

            if (check) {
                selection = this.frozenValue() ? [...selection, ...this.frozenValue()!, ...data] : [...selection, ...data];
                selection = this.rowSelectable() ? selection.filter((data: any, index: number) => this.isRowSelectable(data, index)) : selection;
            }

            this._selection.set(selection);
            this.preventSelectionSetterPropagation.set(true);
            this.updateSelectionKeys();
            this.selectionChange.emit(this._selection());
            this.tableService.onSelectionChange();
            this.onHeaderCheckboxToggle.emit({
                originalEvent: originalEvent!,
                checked: check
            });

            if (this.isStateful()) {
                this.saveState();
            }
        }
    }

    equals(data1: any, data2: any) {
        return this.compareSelectionBy() === 'equals' ? data1 === data2 : ObjectUtils.equals(data1, data2, this.dataKey());
    }

    /* Legacy Filtering for custom elements */
    filter(value: any, field: string, matchMode: string) {
        if (this.filterTimeout()) {
            clearTimeout(this.filterTimeout());
        }
        if (!this.isFilterBlank(value)) {
            this._filters.set({ ...this._filters(), [field]: { value: value, matchMode: matchMode } });
        } else if (this._filters()[field]) {
            const filters = { ...this._filters() };
            delete filters[field];
            this._filters.set(filters);
        }

        this.filterTimeout.set(
            setTimeout(() => {
                this._filter();
                this.filterTimeout.set(null);
            }, this.filterDelay())
        );

        this.anchorRowIndex.set(null);
    }

    filterGlobal(value: any, matchMode: string) {
        this.filter(value, 'global', matchMode);
    }

    isFilterBlank(filter: any): boolean {
        if (filter !== null && filter !== undefined) {
            if ((typeof filter === 'string' && filter.trim().length == 0) || (Array.isArray(filter) && filter.length == 0)) return true;
            else return false;
        }
        return true;
    }

    _filter(resetSelectionRange: boolean = true) {
        if (resetSelectionRange) {
            this.anchorRowIndex.set(null);
            this.rangeRowIndex.set(undefined);
        }

        if (!this.restoringFilter()) {
            this._first.set(0);
            this.firstChange.emit(<number | undefined>this._first());
        }

        if (this.lazy()) {
            this.onLazyLoad.emit(this.createLazyLoadMetadata());
        } else {
            if (!this._value()) {
                return;
            }
            if (!this.hasFilter()) {
                this.filteredValue.set(null);
                if (this.paginator()) {
                    this._totalRecords.set(this.initialTotalRecords() === 0 && this._value() ? this._value().length : this.initialTotalRecords());
                }
            } else {
                let globalFilterFieldsArray;
                if (this._filters()['global']) {
                    if (!this._columns() && !this.globalFilterFields()) throw new Error('Global filtering requires dynamic columns or globalFilterFields to be defined.');
                    else globalFilterFieldsArray = this.globalFilterFields() || this._columns();
                }

                this.filteredValue.set([]);

                for (let i = 0; i < this._value().length; i++) {
                    let localMatch = true;
                    let globalMatch = false;
                    let localFiltered = false;

                    for (let prop in this._filters()) {
                        if (this._filters().hasOwnProperty(prop) && prop !== 'global') {
                            localFiltered = true;
                            let filterField = prop;
                            let filterMeta = this._filters()[filterField];

                            if (Array.isArray(filterMeta)) {
                                for (let meta of filterMeta) {
                                    localMatch = this.executeLocalFilter(filterField, this._value()[i], meta);

                                    if ((meta.operator === FilterOperator.OR && localMatch) || (meta.operator === FilterOperator.AND && !localMatch)) {
                                        break;
                                    }
                                }
                            } else {
                                localMatch = this.executeLocalFilter(filterField, this._value()[i], <any>filterMeta);
                            }

                            if (!localMatch) {
                                break;
                            }
                        }
                    }

                    if (this._filters()['global'] && !globalMatch && globalFilterFieldsArray) {
                        globalMatch = this.executeGlobalFilter(globalFilterFieldsArray, this._value()[i], <FilterMetadata>this._filters()['global']);
                    }

                    let matches: boolean;
                    if (this._filters()['global']) {
                        matches = localFiltered ? localFiltered && localMatch && globalMatch : globalMatch;
                    } else {
                        matches = localFiltered && localMatch;
                    }

                    if (matches) {
                        this.filteredValue()!.push(this._value()[i]);
                    }
                }

                if (this.filteredValue()!.length === this._value().length) {
                    this.filteredValue.set(null);
                }

                if (this.paginator()) {
                    this._totalRecords.set(this.filteredValue() ? this.filteredValue()!.length : this.initialTotalRecords() === 0 && this._value() ? this._value().length : (this.initialTotalRecords() ?? 0));
                }
            }
        }

        this.onFilter.emit({
            filters: <{ [s: string]: FilterMetadata | undefined }>this._filters(),
            filteredValue: this.filteredValue() || this._value()
        });

        this.tableService.onValueChange(this._value());

        if (this.isStateful() && !this.restoringFilter()) {
            this.saveState();
        }

        if (this.restoringFilter()) {
            this.restoringFilter.set(false);
        }

        this.cd.markForCheck();

        if (this.scrollable()) {
            this.resetScrollTop();
        }
    }

    executeGlobalFilter(fields: any[], rowData: any, filterMeta: FilterMetadata): boolean {
        const filterValue = filterMeta.value;
        // A blank value is left to the negative constraint itself: negating its positive counterpart would drop every row.
        const positiveMatchMode = this.isFilterBlank(filterValue) ? undefined : NEGATED_GLOBAL_MATCH_MODES[filterMeta.matchMode!];
        const filterConstraint = (<any>this.filterService).filters[positiveMatchMode || filterMeta.matchMode!];
        const anyFieldMatches = fields.some((field) => filterConstraint(ObjectUtils.resolveFieldData(rowData, field.field || field), filterValue, this.filterLocale()));

        return positiveMatchMode ? !anyFieldMatches : anyFieldMatches;
    }

    executeLocalFilter(field: string, rowData: any, filterMeta: FilterMetadata): boolean {
        let filterValue = filterMeta.value;
        let filterMatchMode = filterMeta.matchMode || FilterMatchMode.STARTS_WITH;
        let dataFieldValue = ObjectUtils.resolveFieldData(rowData, field);
        let filterConstraint = (<any>this.filterService).filters[filterMatchMode];

        return filterConstraint(dataFieldValue, filterValue, this.filterLocale());
    }

    hasFilter() {
        let empty = true;
        for (let prop in this._filters()) {
            if (this._filters().hasOwnProperty(prop)) {
                empty = false;
                break;
            }
        }

        return !empty;
    }

    createLazyLoadMetadata(): any {
        return {
            first: this._first(),
            rows: this._rows(),
            sortField: this._sortField(),
            sortOrder: this._sortOrder(),
            filters: this._filters(),
            globalFilter: this._filters() && this._filters()['global'] ? (<FilterMetadata>this._filters()['global']).value : null,
            multiSortMeta: this._multiSortMeta(),
            forceUpdate: () => this.cd.detectChanges()
        };
    }

    public clear() {
        this._sortField.set(null);
        this._sortOrder.set(this.defaultSortOrder());
        this._multiSortMeta.set(null);
        this.tableService.onSort(null);

        this.clearFilterValues();

        this.filteredValue.set(null);

        this._first.set(0);
        this.firstChange.emit(<number | undefined>this._first());

        if (this.lazy()) {
            this.onLazyLoad.emit(this.createLazyLoadMetadata());
        } else {
            this._totalRecords.set(this.initialTotalRecords() === 0 && this._value() ? this._value().length : (this.initialTotalRecords() ?? 0));
        }
    }

    clearFilterValues() {
        for (const [, filterMetadata] of Object.entries(this._filters())) {
            if (Array.isArray(filterMetadata)) {
                for (let filter of filterMetadata) {
                    filter.value = null;
                }
            } else if (filterMetadata) {
                filterMetadata.value = null;
            }
        }
    }

    reset() {
        this.clear();
    }

    getExportHeader(column: any) {
        return column[<string>this.exportHeader()] || column.header || column.field;
    }
    /**
     * Data export method.
     * @param {ExportCSVOptions} object - Export options.
     * @group Method
     */
    public exportCSV(options?: ExportCSVOptions) {
        let data;
        let csv = '';
        let columns = this._columns();

        if (!columns) {
            console.warn('exportCSV() requires the columns property to be defined.');
            return;
        }

        if (options && options.selectionOnly) {
            data = this._selection() || [];
        } else if (options && options.allValues) {
            data = this._value() || [];
        } else {
            data = this.filteredValue() || this._value();

            if (this.frozenValue()) {
                data = data ? [...this.frozenValue()!, ...data] : this.frozenValue();
            }
        }

        const exportableColumns: any[] = columns.filter((column) => column.exportable !== false && column.field);

        //headers
        csv += exportableColumns.map((column) => '"' + this.getExportHeader(column) + '"').join(this.csvSeparator());

        //body
        const body = data
            .map((record: any) =>
                exportableColumns
                    .map((column) => {
                        let cellData = ObjectUtils.resolveFieldData(record, column.field);

                        if (cellData != null) {
                            const exportFunction = this.exportFunction();
                            if (exportFunction) {
                                cellData = exportFunction.call(this, {
                                    data: cellData,
                                    field: column.field
                                });
                            } else cellData = String(cellData).replace(/"/g, '""');
                        } else cellData = '';

                        return '"' + cellData + '"';
                    })
                    .join(this.csvSeparator())
            )
            .join('\n');

        if (body.length) {
            csv += '\n' + body;
        }

        let blob = new Blob([new Uint8Array([0xef, 0xbb, 0xbf]), csv], {
            type: 'text/csv;charset=utf-8;'
        });

        let link = this.renderer.createElement('a');
        link.style.display = 'none';
        this.renderer.appendChild(this.document.body, link);
        if (link.download !== undefined) {
            link.setAttribute('href', URL.createObjectURL(blob));
            link.setAttribute('download', this.exportFilename() + '.csv');
            link.click();
        } else {
            csv = 'data:text/csv;charset=utf-8,' + csv;
            this.document.defaultView?.open(encodeURI(csv));
        }
        this.renderer.removeChild(this.document.body, link);
    }

    onLazyItemLoad(event: LazyLoadMeta) {
        this.onLazyLoad.emit({
            ...this.createLazyLoadMetadata(),
            ...event,
            rows: <number>event.last - <number>event.first
        });
    }
    /**
     * Resets scroll to top.
     * @group Method
     */
    public resetScrollTop() {
        if (this.virtualScroll()) this.scrollToVirtualIndex(0);
        else this.scrollTo({ top: 0 });
    }
    /**
     * Scrolls to given index when using virtual scroll.
     * @param {number} index - index of the element.
     * @group Method
     */
    public scrollToVirtualIndex(index: number) {
        const scroller = this.scroller();
        scroller && scroller.scrollToIndex(index);
    }
    /**
     * Scrolls to given index.
     * @param {ScrollToOptions} options - scroll options.
     * @group Method
     */
    public scrollTo(options: any) {
        const wrapperViewChild = this.wrapperViewChild();
        if (this.virtualScroll()) {
            this.scroller()?.scrollTo(options);
        } else {
            if (wrapperViewChild.nativeElement.scrollTo) {
                wrapperViewChild.nativeElement.scrollTo(options);
            } else {
                wrapperViewChild.nativeElement.scrollLeft = options.left;
                wrapperViewChild.nativeElement.scrollTop = options.top;
            }
        }
    }

    updateEditingCell(cell: any, data: any, field: string, index: number) {
        this.editingCell.set(cell);
        this.editingCellData.set(data);
        this.editingCellField.set(field);
        this.editingCellRowIndex.set(index);
        this.bindDocumentEditListener();
    }

    isEditingCellValid() {
        return this.editingCell() && DomHandler.find(this.editingCell(), '.ng-invalid.ng-dirty').length === 0;
    }

    bindDocumentEditListener() {
        if (!this.documentEditListener()) {
            this.documentEditListener.set(
                this.renderer.listen(this.document, 'click', (event) => {
                    if (this.editingCell() && !this.selfClick() && this.isEditingCellValid()) {
                        !this.$unstyled() && DomHandler.removeClass(this.editingCell(), 'p-cell-editing');
                        setAttribute(this.editingCell() as HTMLElement, 'data-p-cell-editing', 'false');
                        this.editingCell.set(null);
                        this.onEditComplete.emit({
                            field: this.editingCellField(),
                            data: this.editingCellData(),
                            originalEvent: event,
                            index: <number>this.editingCellRowIndex()
                        });
                        this.editingCellField.set(null);
                        this.editingCellData.set(null);
                        this.editingCellRowIndex.set(null);
                        this.unbindDocumentEditListener();
                        if (this.overlaySubscription()) {
                            this.overlaySubscription()!.unsubscribe();
                        }
                    }

                    this.selfClick.set(false);
                })
            );
        }
    }

    unbindDocumentEditListener() {
        if (this.documentEditListener()) {
            this.documentEditListener()?.();
            this.documentEditListener.set(null);
        }
    }

    initRowEdit(rowData: any) {
        let dataKeyValue = String(ObjectUtils.resolveFieldData(rowData, this.dataKey()));
        this.editingRowKeys()[dataKeyValue] = true;
    }

    saveRowEdit(rowData: any, rowElement: HTMLTableRowElement) {
        if (DomHandler.find(rowElement, '.ng-invalid.ng-dirty').length === 0) {
            let dataKeyValue = String(ObjectUtils.resolveFieldData(rowData, this.dataKey()));
            delete this.editingRowKeys()[dataKeyValue];
        }
    }

    cancelRowEdit(rowData: any) {
        let dataKeyValue = String(ObjectUtils.resolveFieldData(rowData, this.dataKey()));
        delete this.editingRowKeys()[dataKeyValue];
    }

    toggleRow(rowData: any, event?: Event) {
        if (!this.dataKey() && !this.groupRowsBy()) {
            throw new Error('dataKey or groupRowsBy must be defined to use row expansion');
        }

        let dataKeyValue = this.groupRowsBy() ? String(ObjectUtils.resolveFieldData(rowData, this.groupRowsBy())) : String(ObjectUtils.resolveFieldData(rowData, this.dataKey()));

        if (this._expandedRowKeys()[dataKeyValue] != null) {
            delete this._expandedRowKeys()[dataKeyValue];
            this.onRowCollapse.emit({
                originalEvent: <Event>event,
                data: rowData
            });
        } else {
            if (this.rowExpandMode() === 'single') {
                this._expandedRowKeys.set({});
            }

            this._expandedRowKeys()[dataKeyValue] = true;
            this.onRowExpand.emit({
                originalEvent: <Event>event,
                data: rowData
            });
        }

        if (event) {
            event.preventDefault();
        }

        if (this.isStateful()) {
            this.saveState();
        }
    }

    isRowExpanded(rowData: any): boolean {
        return this.groupRowsBy() ? this._expandedRowKeys()[String(ObjectUtils.resolveFieldData(rowData, this.groupRowsBy()))] === true : this._expandedRowKeys()[String(ObjectUtils.resolveFieldData(rowData, this.dataKey()))] === true;
    }

    isRowEditing(rowData: any): boolean {
        return this.editingRowKeys()[String(ObjectUtils.resolveFieldData(rowData, this.dataKey()))] === true;
    }

    isSingleSelectionMode() {
        return this.selectionMode() === 'single';
    }

    isMultipleSelectionMode() {
        return this.selectionMode() === 'multiple';
    }

    onColumnResizeBegin(event: any) {
        let containerLeft = DomHandler.getOffset(this.el?.nativeElement).left;
        this.resizeColumnElement.set(event.target.closest('th'));
        this.columnResizing.set(true);
        if (event.type == 'touchstart') {
            this.lastResizerHelperX.set(event.changedTouches[0].clientX - containerLeft + this.el?.nativeElement.scrollLeft);
        } else {
            this.lastResizerHelperX.set(event.pageX - containerLeft + this.el?.nativeElement.scrollLeft);
        }
        this.onColumnResize(event);
        event.preventDefault();
    }

    onColumnResize(event: any) {
        let containerLeft = DomHandler.getOffset(this.el?.nativeElement).left;
        !this.$unstyled() && DomHandler.addClass(this.el?.nativeElement, 'p-unselectable-text');
        (<ElementRef>this.resizeHelperViewChild()).nativeElement.style.height = this.el?.nativeElement.offsetHeight + 'px';
        (<ElementRef>this.resizeHelperViewChild()).nativeElement.style.top = 0 + 'px';
        if (event.type == 'touchmove') {
            (<ElementRef>this.resizeHelperViewChild()).nativeElement.style.left = event.changedTouches[0].clientX - containerLeft + this.el?.nativeElement.scrollLeft + 'px';
        } else {
            (<ElementRef>this.resizeHelperViewChild()).nativeElement.style.left = event.pageX - containerLeft + this.el?.nativeElement.scrollLeft + 'px';
        }
        (<ElementRef>this.resizeHelperViewChild()).nativeElement.style.display = 'block';
    }

    onColumnResizeEnd() {
        const isRTL = getComputedStyle(this.el?.nativeElement ?? document.documentElement).direction === 'rtl';
        const resizeHelperViewChild = this.resizeHelperViewChild();
        const rawDelta = resizeHelperViewChild?.nativeElement.offsetLeft - <number>this.lastResizerHelperX();
        const delta = isRTL ? -rawDelta : rawDelta;
        const columnWidth = this.resizeColumnElement().offsetWidth;
        const newColumnWidth = columnWidth + delta;
        const elementMinWidth = this.resizeColumnElement().style.minWidth.replace(/[^\d.]/g, '');
        const minWidth = elementMinWidth ? parseFloat(elementMinWidth) : 15;

        if (newColumnWidth >= minWidth) {
            if (this.columnResizeMode() === 'fit') {
                const nextColumn = this.resizeColumnElement().nextElementSibling as HTMLElement;
                const nextColumnWidth = nextColumn.offsetWidth - delta;

                if (newColumnWidth > 15 && nextColumnWidth > 15) {
                    this.resizeTableCells(newColumnWidth, nextColumnWidth);
                }
            } else if (this.columnResizeMode() === 'expand') {
                this._initialColWidths.set(this._totalTableWidth());
                const tableWidth = this.tableViewChild()?.nativeElement.offsetWidth + delta;

                this.setResizeTableWidth(tableWidth + 'px');
                this.resizeTableCells(newColumnWidth, null);
            }

            this.onColResize.emit({
                element: this.resizeColumnElement(),
                delta: delta
            });

            if (this.isStateful()) {
                this.saveState();
            }
        }

        (<ElementRef>resizeHelperViewChild).nativeElement.style.display = 'none';
        DomHandler.removeClass(this.el?.nativeElement, 'p-unselectable-text');
    }

    private _totalTableWidth(): number[] {
        let widths = [];
        const tableHead = DomHandler.findSingle(this.el.nativeElement, '[data-pc-section="thead"]');
        const resizeHeaderRow = this.resizeColumnElement()?.parentElement;
        let headers = resizeHeaderRow ? DomHandler.find(resizeHeaderRow, 'th') : DomHandler.find(tableHead, 'tr:last-child > th');

        if (!headers.length) {
            headers = DomHandler.find(tableHead, 'tr > th');
        }

        headers.forEach((header) => (widths as any[]).push(DomHandler.getOuterWidth(header)));

        return widths;
    }

    onColumnDragStart(event: any, columnElement: any) {
        this.reorderIconWidth.set(DomHandler.getHiddenElementOuterWidth(this.reorderIndicatorUpViewChild()?.nativeElement));
        this.reorderIconHeight.set(DomHandler.getHiddenElementOuterHeight(this.reorderIndicatorDownViewChild()?.nativeElement));
        this.draggedColumn.set(columnElement);
        event.dataTransfer.setData('text', 'b'); // For firefox
    }

    onColumnDragEnter(event: any, dropHeader: any) {
        if (this.reorderableColumns() && this.draggedColumn() && dropHeader) {
            event.preventDefault();
            let containerOffset = DomHandler.getOffset(this.el?.nativeElement);
            let dropHeaderOffset = DomHandler.getOffset(dropHeader);

            if (this.draggedColumn() != dropHeader) {
                let dragIndex = DomHandler.indexWithinGroup(this.draggedColumn(), 'preorderablecolumn');
                let dropIndex = DomHandler.indexWithinGroup(dropHeader, 'preorderablecolumn');
                let targetLeft = dropHeaderOffset.left - containerOffset.left;
                let targetTop = containerOffset.top - dropHeaderOffset.top;
                let columnCenter = dropHeaderOffset.left + dropHeader.offsetWidth / 2;

                (<ElementRef>this.reorderIndicatorUpViewChild()).nativeElement.style.top = dropHeaderOffset.top - containerOffset.top - (<number>this.reorderIconHeight() - 1) + 'px';
                (<ElementRef>this.reorderIndicatorDownViewChild()).nativeElement.style.top = dropHeaderOffset.top - containerOffset.top + dropHeader.offsetHeight + 'px';

                if (event.pageX > columnCenter) {
                    (<ElementRef>this.reorderIndicatorUpViewChild()).nativeElement.style.left = targetLeft + dropHeader.offsetWidth - Math.ceil(<number>this.reorderIconWidth() / 2) + 'px';
                    (<ElementRef>this.reorderIndicatorDownViewChild()).nativeElement.style.left = targetLeft + dropHeader.offsetWidth - Math.ceil(<number>this.reorderIconWidth() / 2) + 'px';
                    this.dropPosition.set(1);
                } else {
                    (<ElementRef>this.reorderIndicatorUpViewChild()).nativeElement.style.left = targetLeft - Math.ceil(<number>this.reorderIconWidth() / 2) + 'px';
                    (<ElementRef>this.reorderIndicatorDownViewChild()).nativeElement.style.left = targetLeft - Math.ceil(<number>this.reorderIconWidth() / 2) + 'px';
                    this.dropPosition.set(-1);
                }
                (<ElementRef>this.reorderIndicatorUpViewChild()).nativeElement.style.display = 'block';
                (<ElementRef>this.reorderIndicatorDownViewChild()).nativeElement.style.display = 'block';
            } else {
                event.dataTransfer.dropEffect = 'none';
            }
        }
    }

    onColumnDragLeave(event: Event) {
        if (this.reorderableColumns() && this.draggedColumn()) {
            event.preventDefault();
        }
    }

    onColumnDrop(event: Event, dropColumn: any) {
        event.preventDefault();
        if (this.draggedColumn()) {
            let dragIndex = DomHandler.indexWithinGroup(this.draggedColumn(), 'preorderablecolumn');
            let dropIndex = DomHandler.indexWithinGroup(dropColumn, 'preorderablecolumn');
            let allowDrop = dragIndex != dropIndex;
            if (allowDrop && ((dropIndex - dragIndex == 1 && this.dropPosition() === -1) || (dragIndex - dropIndex == 1 && this.dropPosition() === 1))) {
                allowDrop = false;
            }

            if (allowDrop && dropIndex < dragIndex && this.dropPosition() === 1) {
                dropIndex = dropIndex + 1;
            }

            if (allowDrop && dropIndex > dragIndex && this.dropPosition() === -1) {
                dropIndex = dropIndex - 1;
            }

            if (allowDrop) {
                ObjectUtils.reorderArray(<any[]>this._columns(), dragIndex, dropIndex);

                this.onColReorder.emit({
                    dragIndex: dragIndex,
                    dropIndex: dropIndex,
                    columns: this._columns()
                });

                if (this.isStateful()) {
                    this.zone.runOutsideAngular(() => {
                        setTimeout(() => {
                            this.saveState();
                        });
                    });
                }
            }

            if (this.resizableColumns() && this.resizeColumnElement()) {
                let width = this.columnResizeMode() === 'expand' ? this._initialColWidths() : this._totalTableWidth();
                ObjectUtils.reorderArray(width, dragIndex + 1, dropIndex + 1);
                this.updateStyleElement(width, dragIndex, 0, 0);
            }

            (<ElementRef>this.reorderIndicatorUpViewChild()).nativeElement.style.display = 'none';
            (<ElementRef>this.reorderIndicatorDownViewChild()).nativeElement.style.display = 'none';
            this.draggedColumn().draggable = false;
            this.draggedColumn.set(null);
            this.dropPosition.set(null);
        }
    }

    resizeTableCells(newColumnWidth: number, nextColumnWidth: number | null) {
        let colIndex = DomHandler.index(this.resizeColumnElement());
        let width = this.columnResizeMode() === 'expand' ? this._initialColWidths() : this._totalTableWidth();
        this.updateStyleElement(width, colIndex, newColumnWidth, nextColumnWidth);
    }

    updateStyleElement(width: number[], colIndex: number, newColumnWidth: number, nextColumnWidth: number | null) {
        this.destroyStyleElement();
        this.createStyleElement();

        let innerHTML = '';
        width.forEach((width, index) => {
            let colWidth = index === colIndex ? newColumnWidth : nextColumnWidth && index === colIndex + 1 ? nextColumnWidth : width;
            let style = `width: ${colWidth}px !important; max-width: ${colWidth}px !important;`;
            innerHTML += `
                #${this.id}-table > .p-datatable-thead > tr > th:nth-child(${index + 1}),
                #${this.id}-table > .p-datatable-tbody > tr > td:nth-child(${index + 1}),
                #${this.id}-table > .p-datatable-tfoot > tr > td:nth-child(${index + 1}) {
                    ${style}
                }
            `;
        });
        this.renderer.setProperty(this.styleElement(), 'innerHTML', innerHTML);
    }

    onRowDragStart(event: any, index: number) {
        this.rowDragging.set(true);
        this.draggedRowIndex.set(index);
        event.dataTransfer.setData('text', 'b'); // For firefox
    }

    onRowDragOver(event: MouseEvent, index: number, rowElement: any) {
        if (this.rowDragging() && this.draggedRowIndex() !== index) {
            let rowY = DomHandler.getOffset(rowElement).top;
            let pageY = event.pageY;
            let rowMidY = rowY + DomHandler.getOuterHeight(rowElement) / 2;
            let prevRowElement = rowElement.previousElementSibling;

            if (pageY < rowMidY) {
                DomHandler.removeClass(rowElement, 'p-datatable-dragpoint-bottom');

                this.droppedRowIndex.set(index);
                if (prevRowElement && !this.$unstyled()) DomHandler.addClass(prevRowElement, 'p-datatable-dragpoint-bottom');
                else !this.$unstyled() && DomHandler.addClass(rowElement, 'p-datatable-dragpoint-top');
            } else {
                if (prevRowElement && !this.$unstyled()) DomHandler.removeClass(prevRowElement, 'p-datatable-dragpoint-bottom');
                else !this.$unstyled() && DomHandler.addClass(rowElement, 'p-datatable-dragpoint-top');

                this.droppedRowIndex.set(index + 1);
                !this.$unstyled() && DomHandler.addClass(rowElement, 'p-datatable-dragpoint-bottom');
            }
        }
    }

    onRowDragLeave(event: Event, rowElement: any) {
        let prevRowElement = rowElement.previousElementSibling;
        if (prevRowElement) {
            !this.$unstyled() && DomHandler.removeClass(prevRowElement, 'p-datatable-dragpoint-bottom');
        }

        !this.$unstyled() && DomHandler.removeClass(rowElement, 'p-datatable-dragpoint-bottom');
        !this.$unstyled() && DomHandler.removeClass(rowElement, 'p-datatable-dragpoint-top');
    }

    onRowDragEnd(event: Event) {
        this.rowDragging.set(false);
        this.draggedRowIndex.set(null);
        this.droppedRowIndex.set(null);
    }

    onRowDrop(event: Event, rowElement: any) {
        if (this.droppedRowIndex() != null) {
            let dropIndex = <number>this.draggedRowIndex() > this.droppedRowIndex()! ? this.droppedRowIndex() : this.droppedRowIndex() === 0 ? 0 : this.droppedRowIndex()! - 1;
            ObjectUtils.reorderArray(this._value(), <number>this.draggedRowIndex(), <number>dropIndex);

            if (this.virtualScroll()) {
                // TODO: Check
                this._value.set([...this._value()]);
            }

            this.onRowReorder.emit({
                dragIndex: <number>this.draggedRowIndex(),
                dropIndex: <number>dropIndex
            });
        }
        //cleanup
        this.onRowDragLeave(event, rowElement);
        this.onRowDragEnd(event);
    }

    isEmpty() {
        let data = this.filteredValue() || this._value();
        return data == null || data.length == 0;
    }

    getBlockableElement(): HTMLElement {
        return this.el.nativeElement.children[0];
    }

    getStorage() {
        if (isPlatformBrowser(this.platformId)) {
            switch (this.stateStorage()) {
                case 'local':
                    return window.localStorage;

                case 'session':
                    return window.sessionStorage;

                default:
                    throw new Error(this.stateStorage() + ' is not a valid value for the state storage, supported values are "local" and "session".');
            }
        } else {
            throw new Error('Browser storage is not available in the server side.');
        }
    }

    isStateful() {
        return this.stateKey() != null;
    }

    saveState() {
        const storage = this.getStorage();
        let state: TableState = {};

        if (this.paginator()) {
            state.first = <number>this._first();
            state.rows = this._rows();
        }

        if (this._sortField()) {
            state.sortField = <string>this._sortField();
            state.sortOrder = this._sortOrder();
        }

        if (this._multiSortMeta()) {
            state.multiSortMeta = <SortMeta[]>this._multiSortMeta();
        }

        if (this.hasFilter()) {
            state.filters = this._filters();
        }

        if (this.resizableColumns()) {
            this.saveColumnWidths(state);
        }

        if (this.reorderableColumns()) {
            this.saveColumnOrder(state);
        }

        if (this._selection()) {
            state.selection = this._selection();
        }

        if (Object.keys(this._expandedRowKeys()).length) {
            state.expandedRowKeys = this._expandedRowKeys();
        }

        storage.setItem(<string>this.stateKey(), JSON.stringify(state));
        this.onStateSave.emit(state);
    }

    clearState() {
        const storage = this.getStorage();

        if (this.stateKey()) {
            storage.removeItem(this.stateKey()!);
        }
    }

    restoreState() {
        const storage = this.getStorage();
        const stateString = storage.getItem(<string>this.stateKey());
        const dateFormat = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z/;
        const reviver = function (key: any, value: any) {
            if (typeof value === 'string' && dateFormat.test(value)) {
                return new Date(value);
            }

            return value;
        };

        if (stateString) {
            let state: TableState = JSON.parse(stateString, reviver);

            if (this.paginator()) {
                if (this._first() !== undefined) {
                    this._first.set(state.first);
                    this.firstChange.emit(<number | undefined>this._first());
                }

                if (this._rows() !== undefined) {
                    this._rows.set(state.rows);
                    this.rowsChange.emit(this._rows());
                }
            }

            if (state.sortField) {
                this.restoringSort.set(true);
                this._sortField.set(state.sortField);
                this._sortOrder.set(<number>state.sortOrder);
            }

            if (state.multiSortMeta) {
                this.restoringSort.set(true);
                this._multiSortMeta.set(state.multiSortMeta);
            }

            if (state.filters) {
                this.restoringFilter.set(true);
                this._filters.set(state.filters);
            }

            if (this.resizableColumns()) {
                this.columnWidthsState.set(state.columnWidths);
                this.tableWidthState.set(state.tableWidth);
            }

            // if (this.reorderableColumns()) {
            //     this.restoreColumnOrder();
            // }

            if (state.expandedRowKeys) {
                this._expandedRowKeys.set(state.expandedRowKeys);
            }

            if (state.selection) {
                Promise.resolve(null).then(() => this.selectionChange.emit(state.selection));
            }

            this.stateRestored.set(true);

            this.onStateRestore.emit(state);
        }
    }

    saveColumnWidths(state: any) {
        state.columnWidths = this._totalTableWidth().join(',');

        const tableViewChild = this.tableViewChild();
        if (this.columnResizeMode() === 'expand' && tableViewChild) {
            state.tableWidth = DomHandler.getOuterWidth(tableViewChild.nativeElement);
        }
    }

    setResizeTableWidth(width: string) {
        (<ElementRef>this.tableViewChild()).nativeElement.style.width = width;
        (<ElementRef>this.tableViewChild()).nativeElement.style.minWidth = width;
    }

    restoreColumnWidths() {
        if (this.columnWidthsState()) {
            let widths = this.columnWidthsState()!.split(',');

            if (this.columnResizeMode() === 'expand' && this.tableWidthState()) {
                this.setResizeTableWidth(this.tableWidthState() + 'px');
            }

            if (ObjectUtils.isNotEmpty(widths)) {
                this.createStyleElement();

                let innerHTML = '';
                widths.forEach((width, index) => {
                    let style = `width: ${width}px !important; max-width: ${width}px !important`;

                    innerHTML += `
                        #${this.id}-table > .p-datatable-thead > tr > th:nth-child(${index + 1}),
                        #${this.id}-table > .p-datatable-tbody > tr > td:nth-child(${index + 1}),
                        #${this.id}-table > .p-datatable-tfoot > tr > td:nth-child(${index + 1}) {
                            ${style}
                        }
                    `;
                });

                this.styleElement().innerHTML = innerHTML;
            }
        }
    }

    saveColumnOrder(state: any) {
        if (this._columns()) {
            let columnOrder: string[] = [];
            this._columns()!.map((column) => {
                columnOrder.push(column.field || column.key);
            });

            state.columnOrder = columnOrder;
        }
    }

    restoreColumnOrder() {
        const storage = this.getStorage();
        const stateString = storage.getItem(<string>this.stateKey());
        if (stateString) {
            let state: TableState = JSON.parse(stateString);
            let columnOrder = state.columnOrder;

            if (columnOrder) {
                let reorderedColumns: any[] = [];

                columnOrder.map((key) => {
                    let col = this.findColumnByKey(key);
                    if (col) {
                        reorderedColumns.push(col);
                    }
                });
                this.columnOrderStateRestored.set(true);
                this._columns.set(reorderedColumns);
            }
        }
    }

    findColumnByKey(key: any) {
        if (this._columns()) {
            for (let col of this._columns()!) {
                if (col.key === key || col.field === key) return col;
                else continue;
            }
        } else {
            return null;
        }
    }

    createStyleElement() {
        this.styleElement.set(this.renderer.createElement('style'));
        this.styleElement().type = 'text/css';
        DomHandler.setAttribute(this.styleElement(), 'nonce', this.config?.csp()?.nonce);
        this.renderer.appendChild(this.document.head, this.styleElement());
        DomHandler.setAttribute(this.styleElement(), 'nonce', this.config?.csp()?.nonce);
    }

    getGroupRowsMeta() {
        return { field: this.groupRowsBy(), order: this.groupRowsByOrder() };
    }

    createResponsiveStyle() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.responsiveStyleElement()) {
                this.responsiveStyleElement.set(this.renderer.createElement('style'));
                this.responsiveStyleElement().type = 'text/css';
                DomHandler.setAttribute(this.responsiveStyleElement(), 'nonce', this.config?.csp()?.nonce);
                this.renderer.appendChild(this.document.head, this.responsiveStyleElement());

                let innerHTML = `
    @media screen and (max-width: ${this.breakpoint()}) {
        #${this.id}-table > .p-datatable-thead > tr > th,
        #${this.id}-table > .p-datatable-tfoot > tr > td {
            display: none !important;
        }

        #${this.id}-table > .p-datatable-tbody > tr > td {
            display: flex;
            width: 100% !important;
            align-items: center;
            justify-content: space-between;
        }

        #${this.id}-table > .p-datatable-tbody > tr > td:not(:last-child) {
            border: 0 none;
        }

        #${this.id}.p-datatable-gridlines > .p-datatable-table-container > .p-datatable-table > .p-datatable-tbody > tr > td:last-child {
            border-top: 0;
            border-right: 0;
            border-left: 0;
        }

        #${this.id}-table > .p-datatable-tbody > tr > td > .p-datatable-column-title {
            display: block;
        }
    }
    `;
                this.renderer.setProperty(this.responsiveStyleElement(), 'innerHTML', innerHTML);
                DomHandler.setAttribute(this.responsiveStyleElement(), 'nonce', this.config?.csp()?.nonce);
            }
        }
    }

    destroyResponsiveStyle() {
        if (this.responsiveStyleElement()) {
            this.renderer.removeChild(this.document.head, this.responsiveStyleElement());
            this.responsiveStyleElement.set(null);
        }
    }

    destroyStyleElement() {
        if (this.styleElement()) {
            this.renderer.removeChild(this.document.head, this.styleElement());
            this.styleElement.set(null);
        }
    }

    onDestroy() {
        this.unbindDocumentEditListener();
        this.editingCell.set(null);
        this.initialized.set(null);

        this.destroyStyleElement();
        this.destroyResponsiveStyle();
    }

    get dataP() {
        return this.cn({
            scrollable: this.scrollable(),
            'flex-scrollable': this.scrollable() && this.scrollHeight() === 'flex',
            [this.size() as string]: this.size(),
            loading: this.loading(),
            empty: this.isEmpty()
        });
    }
}

@Component({
    selector: '[pTableBody]',
    standalone: false,
    template: `
        @if (!dataTable.expandedRowTemplate() && !dataTable._expandedRowTemplate() && !(frozen() && (dataTable.frozenExpandedRowTemplate() || dataTable._frozenExpandedRowTemplate()))) {
            @for (rowData of value(); track dataTable.rowTrackBy().call(dataTable, rowIndex, rowData); let rowIndex = $index) {
                @if ((dataTable.groupHeaderTemplate() || dataTable._groupHeaderTemplate()) && !dataTable.virtualScroll() && dataTable.rowGroupMode() === 'subheader' && shouldRenderRowGroupHeader(value(), rowData, getRowIndex(rowIndex))) {
                    <ng-container role="row">
                        <ng-container
                            *ngTemplateOutlet="
                                dataTable.groupHeaderTemplate() || dataTable._groupHeaderTemplate();
                                context: {
                                    $implicit: rowData,
                                    rowIndex: getRowIndex(rowIndex),
                                    columns: columns(),
                                    editing: dataTable.editMode() === 'row' && dataTable.isRowEditing(rowData),
                                    frozen: frozen()
                                }
                            "
                        ></ng-container>
                    </ng-container>
                }
                @if (dataTable.rowGroupMode() !== 'rowspan') {
                    <ng-container
                        *ngTemplateOutlet="
                            rowData ? template() : dataTable.loadingBodyTemplate() || dataTable._loadingBodyTemplate();
                            context: {
                                $implicit: rowData,
                                rowIndex: getRowIndex(rowIndex),
                                columns: columns(),
                                editing: dataTable.editMode() === 'row' && dataTable.isRowEditing(rowData),
                                frozen: frozen()
                            }
                        "
                    ></ng-container>
                }
                @if (dataTable.rowGroupMode() === 'rowspan') {
                    <ng-container
                        *ngTemplateOutlet="
                            rowData ? template() : dataTable.loadingBodyTemplate() || dataTable._loadingBodyTemplate();
                            context: {
                                $implicit: rowData,
                                rowIndex: getRowIndex(rowIndex),
                                columns: columns(),
                                editing: dataTable.editMode() === 'row' && dataTable.isRowEditing(rowData),
                                frozen: frozen(),
                                rowgroup: shouldRenderRowspan(value(), rowData, rowIndex),
                                rowspan: calculateRowGroupSize(value(), rowData, rowIndex)
                            }
                        "
                    ></ng-container>
                }
                @if ((dataTable.groupFooterTemplate() || dataTable._groupFooterTemplate()) && !dataTable.virtualScroll() && dataTable.rowGroupMode() === 'subheader' && shouldRenderRowGroupFooter(value(), rowData, getRowIndex(rowIndex))) {
                    <ng-container role="row">
                        <ng-container
                            *ngTemplateOutlet="
                                dataTable.groupFooterTemplate() || dataTable._groupFooterTemplate();
                                context: {
                                    $implicit: rowData,
                                    rowIndex: getRowIndex(rowIndex),
                                    columns: columns(),
                                    editing: dataTable.editMode() === 'row' && dataTable.isRowEditing(rowData),
                                    frozen: frozen()
                                }
                            "
                        ></ng-container>
                    </ng-container>
                }
            }
        }
        @if ((dataTable.expandedRowTemplate() || dataTable._expandedRowTemplate()) && !(frozen() && (dataTable.frozenExpandedRowTemplate() || dataTable._frozenExpandedRowTemplate()))) {
            @for (rowData of value(); track dataTable.rowTrackBy().call(dataTable, rowIndex, rowData); let rowIndex = $index) {
                @if ((dataTable.groupHeaderTemplate() || dataTable._groupHeaderTemplate()) && dataTable.rowGroupMode() === 'subheader' && shouldRenderRowGroupHeader(value(), rowData, getRowIndex(rowIndex))) {
                    <ng-container role="row">
                        <ng-container
                            *ngTemplateOutlet="
                                dataTable.groupHeaderTemplate() || dataTable._groupHeaderTemplate();
                                context: {
                                    $implicit: rowData,
                                    rowIndex: getRowIndex(rowIndex),
                                    columns: columns(),
                                    expanded: dataTable.isRowExpanded(rowData),
                                    editing: dataTable.editMode() === 'row' && dataTable.isRowEditing(rowData),
                                    frozen: frozen()
                                }
                            "
                        ></ng-container>
                    </ng-container>
                }
                <ng-container
                    *ngTemplateOutlet="
                        rowData ? template() : dataTable.loadingBodyTemplate() || dataTable._loadingBodyTemplate();
                        context: {
                            $implicit: rowData,
                            rowIndex: getRowIndex(rowIndex),
                            columns: columns(),
                            expanded: dataTable.isRowExpanded(rowData),
                            editing: dataTable.editMode() === 'row' && dataTable.isRowEditing(rowData),
                            frozen: frozen()
                        }
                    "
                ></ng-container>
                @if (dataTable.isRowExpanded(rowData)) {
                    <ng-container
                        *ngTemplateOutlet="
                            dataTable.expandedRowTemplate() || dataTable._expandedRowTemplate();
                            context: {
                                $implicit: rowData,
                                rowIndex: getRowIndex(rowIndex),
                                columns: columns(),
                                frozen: frozen()
                            }
                        "
                    ></ng-container>
                    @if ((dataTable.groupFooterTemplate() || dataTable._groupFooterTemplate()) && dataTable.rowGroupMode() === 'subheader' && shouldRenderRowGroupFooter(value(), rowData, getRowIndex(rowIndex))) {
                        <ng-container role="row">
                            <ng-container
                                *ngTemplateOutlet="
                                    dataTable.groupFooterTemplate() || dataTable._groupFooterTemplate();
                                    context: {
                                        $implicit: rowData,
                                        rowIndex: getRowIndex(rowIndex),
                                        columns: columns(),
                                        expanded: dataTable.isRowExpanded(rowData),
                                        editing: dataTable.editMode() === 'row' && dataTable.isRowEditing(rowData),
                                        frozen: frozen()
                                    }
                                "
                            ></ng-container>
                        </ng-container>
                    }
                }
            }
        }
        @if ((dataTable.frozenExpandedRowTemplate() || dataTable._frozenExpandedRowTemplate()) && frozen()) {
            @for (rowData of value(); track dataTable.rowTrackBy().call(dataTable, rowIndex, rowData); let rowIndex = $index) {
                <ng-container
                    *ngTemplateOutlet="
                        template();
                        context: {
                            $implicit: rowData,
                            rowIndex: getRowIndex(rowIndex),
                            columns: columns(),
                            expanded: dataTable.isRowExpanded(rowData),
                            editing: dataTable.editMode() === 'row' && dataTable.isRowEditing(rowData),
                            frozen: frozen()
                        }
                    "
                ></ng-container>
                @if (dataTable.isRowExpanded(rowData)) {
                    <ng-container
                        *ngTemplateOutlet="
                            dataTable.frozenExpandedRowTemplate() || dataTable._frozenExpandedRowTemplate();
                            context: {
                                $implicit: rowData,
                                rowIndex: getRowIndex(rowIndex),
                                columns: columns(),
                                frozen: frozen()
                            }
                        "
                    ></ng-container>
                }
            }
        }
        @if (dataTable.loading()) {
            <ng-container *ngTemplateOutlet="dataTable.loadingBodyTemplate() || dataTable._loadingBodyTemplate(); context: { $implicit: columns(), frozen: frozen() }"></ng-container>
        }
        @if (!frozen() && dataTable.isEmpty() && !dataTable.loading()) {
            <ng-container *ngTemplateOutlet="dataTable.emptyMessageTemplate() || dataTable._emptyMessageTemplate(); context: { $implicit: columns(), frozen: frozen() }"></ng-container>
        }
    `,
    changeDetection: ChangeDetectionStrategy.Eager,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[attr.data-p]': 'dataP()'
    }
})
export class TableBody extends BaseComponent {
    dataTable = inject(Table);
    tableService = inject(TableService);

    hostName = 'Table';

    columns = input<any[] | undefined>(undefined, { alias: 'pTableBody' });

    template = input<Nullable<TemplateRef<any>>>(undefined, { alias: 'pTableBodyTemplate' });

    value = input<any[] | undefined>(undefined);

    frozen = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    frozenRows = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    scrollerOptions = input<any>(undefined);

    private headerResizeObserver: ResizeObserver | undefined;

    onAfterViewInit() {
        if (this.frozenRows()) {
            this.updateFrozenRowStickyPosition();

            const header = this.el.nativeElement.previousElementSibling;
            if (isPlatformBrowser(this.platformId) && header && typeof ResizeObserver !== 'undefined') {
                this.headerResizeObserver = new ResizeObserver(() => this.updateFrozenRowStickyPosition());
                this.headerResizeObserver.observe(header);
            }
        }

        if (this.dataTable.scrollable() && this.dataTable.rowGroupMode() === 'subheader') {
            this.updateFrozenRowGroupHeaderStickyPosition();
        }
    }

    constructor() {
        super();

        effect(() => {
            this.value();

            untracked(() => {
                if (this.frozenRows()) {
                    this.updateFrozenRowStickyPosition();
                }

                if (this.dataTable.scrollable() && this.dataTable.rowGroupMode() === 'subheader') {
                    this.updateFrozenRowGroupHeaderStickyPosition();
                }
            });
        });

        this.dataTable.tableService.valueSource$.pipe(takeUntilDestroyed()).subscribe(() => {
            if (this.dataTable.virtualScroll()) {
                this.cd.detectChanges();
            }
        });
    }

    shouldRenderRowGroupHeader(value: any, rowData: any, i: number) {
        let currentRowFieldData = ObjectUtils.resolveFieldData(rowData, this.dataTable?.groupRowsBy() || '');
        let prevRowData = value[i - (this.dataTable?._first() || 0) - 1];
        if (prevRowData) {
            let previousRowFieldData = ObjectUtils.resolveFieldData(prevRowData, this.dataTable?.groupRowsBy() || '');
            return currentRowFieldData !== previousRowFieldData;
        } else {
            return true;
        }
    }

    shouldRenderRowGroupFooter(value: any, rowData: any, i: number) {
        let currentRowFieldData = ObjectUtils.resolveFieldData(rowData, this.dataTable?.groupRowsBy() || '');
        let nextRowData = value[i - (this.dataTable?._first() || 0) + 1];
        if (nextRowData) {
            let nextRowFieldData = ObjectUtils.resolveFieldData(nextRowData, this.dataTable?.groupRowsBy() || '');
            return currentRowFieldData !== nextRowFieldData;
        } else {
            return true;
        }
    }

    shouldRenderRowspan(value: any, rowData: any, i: number) {
        let currentRowFieldData = ObjectUtils.resolveFieldData(rowData, this.dataTable?.groupRowsBy()!);
        let prevRowData = value[i - 1];
        if (prevRowData) {
            let previousRowFieldData = ObjectUtils.resolveFieldData(prevRowData, this.dataTable?.groupRowsBy() || '');
            return currentRowFieldData !== previousRowFieldData;
        } else {
            return true;
        }
    }

    calculateRowGroupSize(value: any, rowData: any, index: number) {
        let currentRowFieldData = ObjectUtils.resolveFieldData(rowData, this.dataTable?.groupRowsBy()!);
        let nextRowFieldData = currentRowFieldData;
        let groupRowSpan = 0;

        while (currentRowFieldData === nextRowFieldData) {
            groupRowSpan++;
            let nextRowData = value[++index];
            if (nextRowData) {
                nextRowFieldData = ObjectUtils.resolveFieldData(nextRowData, this.dataTable?.groupRowsBy() || '');
            } else {
                break;
            }
        }

        return groupRowSpan === 1 ? null : groupRowSpan;
    }

    onDestroy() {
        this.headerResizeObserver?.disconnect();
    }

    updateFrozenRowStickyPosition() {
        this.el.nativeElement.style.top = DomHandler.getOuterHeight(this.el.nativeElement.previousElementSibling) + 'px';
    }

    updateFrozenRowGroupHeaderStickyPosition() {
        if (this.el.nativeElement.previousElementSibling) {
            let tableHeaderHeight = DomHandler.getOuterHeight(this.el.nativeElement.previousElementSibling);
            this.dataTable.rowGroupHeaderStyleObject.top = tableHeaderHeight + 'px';
        }
    }

    getScrollerOption(option: any, options?: any) {
        if (this.dataTable.virtualScroll()) {
            options = options || this.scrollerOptions();
            return options ? options[option] : null;
        }

        return null;
    }

    getRowIndex(rowIndex: number) {
        const index = this.dataTable.paginator() ? <number>this.dataTable._first() + rowIndex : rowIndex;
        const getItemOptions = this.getScrollerOption('getItemOptions');
        return getItemOptions ? getItemOptions(index).index : index;
    }

    dataP = computed(() =>
        this.cn({
            hoverable: this.dataTable.rowHover() || this.dataTable.selectionMode(),
            frozen: this.frozen()
        })
    );
}

@Directive({
    selector: '[pRowGroupHeader]',
    standalone: false,
    host: {
        '[class]': 'cx("rowGroupHeader")',
        '[style]': 'sx("rowGroupHeader")'
    },
    providers: [TableStyle]
})
export class RowGroupHeader extends BaseComponent {
    dataTable = inject(Table);

    _componentStyle = inject(TableStyle);

    get getFrozenRowGroupHeaderStickyPosition() {
        return this.dataTable.rowGroupHeaderStyleObject ? this.dataTable.rowGroupHeaderStyleObject.top : '';
    }
}

@Directive({
    selector: '[pFrozenColumn]',
    standalone: false,
    host: {
        '[class]': 'cx("frozenColumn")'
    },
    providers: [TableStyle]
})
export class FrozenColumn extends BaseComponent {
    frozen = input<boolean>(true);

    constructor() {
        super();

        effect(() => {
            this.frozen();

            if (isPlatformBrowser(this.platformId)) {
                Promise.resolve(null).then(() => this.updateStickyPosition());
            }
        });
    }

    alignFrozen = input<string>('left');

    resizeListener = signal<VoidListener>(null);

    resizeObserver = signal<ResizeObserver | undefined>(undefined);

    _componentStyle = inject(TableStyle);

    onAfterViewInit() {
        this.bindResizeListener();
        this.observeChanges();
    }

    bindResizeListener() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.resizeListener()) {
                this.resizeListener.set(
                    this.renderer.listen(this.document.defaultView, 'resize', () => {
                        this.recalculateColumns();
                    })
                );
            }
        }
    }

    unbindResizeListener() {
        if (this.resizeListener()) {
            this.resizeListener()?.();
            this.resizeListener.set(null);
        }
    }

    observeChanges() {
        if (isPlatformBrowser(this.platformId)) {
            const resizeObserver = new ResizeObserver(() => {
                this.recalculateColumns();
            });

            resizeObserver.observe(this.el.nativeElement);
            this.resizeObserver.set(resizeObserver);
        }
    }

    recalculateColumns() {
        const siblings = DomHandler.siblings(this.el.nativeElement);
        const index = DomHandler.index(this.el.nativeElement);
        const time = (siblings.length - index + 1) * 50;

        setTimeout(() => {
            this.updateStickyPosition();
        }, time);
    }

    updateStickyPosition() {
        if (this.frozen()) {
            if (this.alignFrozen() === 'right') {
                let right = 0;
                let sibling = this.el.nativeElement.nextElementSibling;
                while (sibling) {
                    right += DomHandler.getOuterWidth(sibling);
                    sibling = sibling.nextElementSibling;
                }
                this.el.nativeElement.style.right = right + 'px';
            } else {
                let left = 0;
                let sibling = this.el.nativeElement.previousElementSibling;
                while (sibling) {
                    left += DomHandler.getOuterWidth(sibling);
                    sibling = sibling.previousElementSibling;
                }
                this.el.nativeElement.style.left = left + 'px';
            }

            const filterRow = this.el.nativeElement?.parentElement?.nextElementSibling;
            if (filterRow) {
                let index = DomHandler.index(this.el.nativeElement);
                if (filterRow.children && filterRow.children[index]) {
                    filterRow.children[index].style.left = this.el.nativeElement.style.left;
                    filterRow.children[index].style.right = this.el.nativeElement.style.right;
                }
            }
        }
    }

    onDestroy() {
        this.unbindResizeListener();
        if (this.resizeObserver()) {
            this.resizeObserver()!.disconnect();
        }
    }
}
@Directive({
    selector: '[pSortableColumn]',
    standalone: false,
    host: {
        '[class]': "cx('sortableColumn')",
        '[tabindex]': 'isEnabled() ? "0" : null',
        role: 'columnheader',
        '[attr.aria-sort]': 'sortOrder()',
        '(click)': 'onClick($event)',
        '(keydown.space)': 'onEnterKey($event)',
        '(keydown.enter)': 'onEnterKey($event)'
    },
    providers: [TableStyle]
})
export class SortableColumn extends BaseComponent {
    dataTable = inject(Table);

    field = input<string | undefined>(undefined, { alias: 'pSortableColumn' });

    pSortableColumnDisabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    role = this.el.nativeElement?.tagName !== 'TH' ? 'columnheader' : null;

    sorted = signal<boolean | undefined>(undefined);

    sortOrder = signal<string | undefined>(undefined);

    _componentStyle = inject(TableStyle);

    constructor() {
        super();
        if (this.isEnabled()) {
            this.dataTable.tableService.sortSource$.pipe(takeUntilDestroyed()).subscribe((sortMeta) => {
                this.updateSortState();
            });
        }
    }

    onInit() {
        if (this.isEnabled()) {
            this.updateSortState();
        }
    }

    updateSortState() {
        let sorted = false;
        let sortOrder = 0;

        if (this.dataTable.sortMode() === 'single') {
            sorted = this.dataTable.isSorted(<string>this.field()) as boolean;
            sortOrder = this.dataTable._sortOrder();
        } else if (this.dataTable.sortMode() === 'multiple') {
            const sortMeta = this.dataTable.getSortMeta(<string>this.field());
            sorted = !!sortMeta;
            sortOrder = sortMeta ? sortMeta.order : 0;
        }

        this.sorted.set(sorted);
        this.sortOrder.set(sorted ? (sortOrder === 1 ? 'ascending' : 'descending') : 'none');
    }

    onClick(event: MouseEvent) {
        if (this.isEnabled() && !this.isFilterElement(<HTMLElement>event.target)) {
            this.updateSortState();
            this.dataTable.sort({
                originalEvent: event,
                field: this.field()
            });

            DomHandler.clearSelection();
        }
    }

    onEnterKey(event: MouseEvent) {
        this.onClick(event);

        event.preventDefault();
    }

    isEnabled() {
        return this.pSortableColumnDisabled() !== true;
    }

    isFilterElement(element: HTMLElement) {
        return this.isFilterElementIconOrButton(element) || this.isFilterElementIconOrButton(element?.parentElement?.parentElement!);
    }

    private isFilterElementIconOrButton(element: HTMLElement) {
        return getAttribute(element, '[data-pc-name="pccolumnfilterbutton"]') || getAttribute(element, '[data-pc-section="columnfilterbuttonicon"]');
    }
}

@Component({
    selector: 'p-sortIcon',
    standalone: false,
    template: `
        @if (!(dataTable.sortIconTemplate() || dataTable._sortIconTemplate())) {
            @if (sortOrder() === 0) {
                <svg data-p-icon="sort-alt" [class]="cx('sortableColumnIcon')" />
            }
            @if (sortOrder() === 1) {
                <svg data-p-icon="sort-amount-up-alt" [class]="cx('sortableColumnIcon')" />
            }
            @if (sortOrder() === -1) {
                <svg data-p-icon="sort-amount-down" [class]="cx('sortableColumnIcon')" />
            }
        }
        @if (dataTable.sortIconTemplate() || dataTable._sortIconTemplate()) {
            <span [class]="cx('sortableColumnIcon')">
                <ng-template *ngTemplateOutlet="dataTable.sortIconTemplate() || dataTable._sortIconTemplate(); context: { $implicit: sortOrder() }"></ng-template>
            </span>
        }
        @if (isMultiSorted()) {
            <p-badge [class]="cx('sortableColumnBadge')" [value]="getBadgeValue()" size="small"></p-badge>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [TableStyle]
})
export class SortIcon extends BaseComponent {
    dataTable = inject(Table);

    field = input<string | undefined>(undefined);

    sortOrder = signal<number | undefined>(undefined);

    _componentStyle = inject(TableStyle);

    constructor() {
        super();
        this.dataTable.tableService.sortSource$.pipe(takeUntilDestroyed()).subscribe((sortMeta) => {
            this.updateSortState();
        });
    }

    onInit() {
        this.updateSortState();
    }

    onClick(event: Event) {
        event.preventDefault();
    }

    updateSortState() {
        if (this.dataTable.sortMode() === 'single') {
            this.sortOrder.set(this.dataTable.isSorted(<string>this.field()) ? this.dataTable._sortOrder() : 0);
        } else if (this.dataTable.sortMode() === 'multiple') {
            let sortMeta = this.dataTable.getSortMeta(<string>this.field());
            this.sortOrder.set(sortMeta ? sortMeta.order : 0);
        }
    }

    getMultiSortMetaIndex() {
        let multiSortMeta = this.dataTable._multiSortMeta();
        let index = -1;

        if (multiSortMeta && this.dataTable.sortMode() === 'multiple' && this.dataTable.showInitialSortBadge() && multiSortMeta.length > 1) {
            for (let i = 0; i < multiSortMeta.length; i++) {
                let meta = multiSortMeta[i];
                if (meta.field === this.field()) {
                    index = i;
                    break;
                }
            }
        }

        return index;
    }

    getBadgeValue() {
        let index = this.getMultiSortMetaIndex();

        return (this.dataTable?.groupRowsBy() || '') && index > -1 ? index : index + 1;
    }

    isMultiSorted() {
        return this.dataTable.sortMode() === 'multiple' && this.getMultiSortMetaIndex() > -1;
    }
}

@Directive({
    selector: '[pSelectableRow]',
    standalone: false,
    host: {
        '[class]': "cx('selectableRow')",
        '[tabindex]': 'setRowTabIndex()',
        '[attr.data-p-selectable-row]': 'true',
        '[attr.data-p-disabled]': '!isEnabled()',
        '(click)': 'onClick($event)',
        '(touchend)': 'onTouchEnd($event)',
        '(keydown)': 'onKeyDown($event)'
    },
    providers: [TableStyle]
})
export class SelectableRow extends BaseComponent {
    dataTable = inject(Table);
    tableService = inject(TableService);

    data = input<any>(undefined, { alias: 'pSelectableRow' });

    index = input<number | undefined>(undefined, { alias: 'pSelectableRowIndex' });

    pSelectableRowDisabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    selected = signal<boolean | undefined>(undefined);

    _componentStyle = inject(TableStyle);

    constructor() {
        super();
        if (this.isEnabled()) {
            this.dataTable.tableService.selectionSource$.pipe(takeUntilDestroyed()).subscribe(() => {
                this.selected.set(this.dataTable.isSelected(this.data()));
            });
        }
    }

    setRowTabIndex() {
        if (this.dataTable.selectionMode() === 'single' || this.dataTable.selectionMode() === 'multiple') {
            if (!this.dataTable._selection()) {
                return 0;
            }

            const anchorRowIndex = this.dataTable.anchorRowIndex();

            if (anchorRowIndex == null || !this.isRenderedRowIndex(anchorRowIndex)) {
                return this.getPageRowIndex() === null || this.isFirstEnabledRow() ? 0 : -1;
            }

            return anchorRowIndex === this.index() ? 0 : -1;
        }
    }

    isRenderedRowIndex(rowIndex: number) {
        const pageRowIndex = rowIndex - this.getPageOffset();
        const data = this.dataTable.processedData;
        let length = data?.length ?? 0;

        if (data && this.dataTable.paginator()) {
            const first = this.dataTable.lazy() ? 0 : <number>this.dataTable._first();

            length = Math.max(0, Math.min(length - first, <number>this.dataTable._rows()));
        }

        return pageRowIndex >= 0 && pageRowIndex < length;
    }

    isFirstEnabledRow() {
        if (!this.isEnabled()) {
            return false;
        }

        let row = this.el.nativeElement.previousElementSibling;

        while (row) {
            if (getAttribute(row, 'data-p-selectable-row') === true && getAttribute(row, 'data-p-disabled') === false) {
                return false;
            }

            row = row.previousElementSibling;
        }

        return this.isEnabled();
    }

    onInit() {
        if (this.isEnabled()) {
            this.selected.set(this.dataTable.isSelected(this.data()));
        }
    }

    onClick(event: Event) {
        if (this.isEnabled()) {
            this.dataTable.handleRowClick({
                originalEvent: event,
                rowData: this.data(),
                rowIndex: this.index()
            });
        }
    }

    onTouchEnd(event: Event) {
        if (this.isEnabled()) {
            this.dataTable.handleRowTouchEnd(event);
        }
    }

    onKeyDown(event: KeyboardEvent) {
        switch (event.code) {
            case 'ArrowDown':
                this.onArrowDownKey(event);
                break;

            case 'ArrowUp':
                this.onArrowUpKey(event);
                break;

            case 'Home':
                this.onHomeKey(event);
                break;

            case 'End':
                this.onEndKey(event);
                break;

            case 'Space':
                this.onSpaceKey(event);
                break;

            case 'Enter':
                this.onEnterKey(event);
                break;

            default:
                if (event.code === 'KeyA' && (event.metaKey || event.ctrlKey) && this.dataTable.selectionMode() === 'multiple') {
                    const data = this.dataTable.dataToRender(this.dataTable.processedData);
                    this.dataTable._selection.set([...data]);
                    this.dataTable.selectRange(event, data.length - 1, true);

                    event.preventDefault();
                }
                break;
        }
    }

    onArrowDownKey(event: KeyboardEvent) {
        if (!this.isEnabled()) {
            return;
        }

        const row = <HTMLTableRowElement>event.currentTarget;
        const nextRow = this.findNextSelectableRow(row);

        if (nextRow) {
            nextRow.focus();
        }

        event.preventDefault();
    }

    onArrowUpKey(event: KeyboardEvent) {
        if (!this.isEnabled()) {
            return;
        }

        const row = <HTMLTableRowElement>event.currentTarget;
        const prevRow = this.findPrevSelectableRow(row);

        if (prevRow) {
            prevRow.focus();
        }

        event.preventDefault();
    }

    onEnterKey(event: KeyboardEvent) {
        if (!this.isEnabled()) {
            return;
        }

        this.dataTable.handleRowClick({
            originalEvent: event,
            rowData: this.data(),
            rowIndex: this.index()
        });
    }

    onEndKey(event: KeyboardEvent) {
        if (this.isInputElement(event.target)) {
            return;
        }

        const lastRow = this.findLastSelectableRow();
        const rowIndex = this.getPageRowIndex();

        if (event.ctrlKey && event.shiftKey && rowIndex !== null && this.isEnabled() && this.dataTable.isMultipleSelectionMode()) {
            const data = this.dataTable.dataToRender(this.dataTable.processedData);

            this.selectRowRange(event, rowIndex, data.length - 1);
            lastRow && DomHandler.focus(lastRow);
        } else {
            lastRow && this.focusRowChange(this.el.nativeElement, lastRow);
        }
        event.preventDefault();
    }

    onHomeKey(event: KeyboardEvent) {
        if (this.isInputElement(event.target)) {
            return;
        }

        const firstRow = this.findFirstSelectableRow();
        const rowIndex = this.getPageRowIndex();

        if (event.ctrlKey && event.shiftKey && rowIndex !== null && this.isEnabled() && this.dataTable.isMultipleSelectionMode()) {
            this.selectRowRange(event, rowIndex, 0);
            firstRow && DomHandler.focus(firstRow);
        } else {
            firstRow && this.focusRowChange(this.el.nativeElement, firstRow);
        }
        event.preventDefault();
    }

    onSpaceKey(event) {
        if (this.isInputElement(event.target)) {
            return;
        }

        const rowIndex = this.getPageRowIndex();

        if (event.shiftKey && this.dataTable.anchorRowIndex() == null && rowIndex !== null && this.isEnabled() && this.dataTable.isMultipleSelectionMode() && ObjectUtils.isNotEmpty(this.dataTable._selection())) {
            const data = this.dataTable.dataToRender(this.dataTable.processedData);
            const index = this.findNearestSelectedRowIndex(data, rowIndex);

            if (index > -1) {
                this.dataTable.anchorRowIndex.set(this.getPageOffset() + index);
                this.dataTable.rangeRowIndex.set(undefined);
            }
        }

        if (rowIndex === null) {
            this.dataTable.anchorRowIndex.set(null);
        }

        this.onEnterKey(event);

        event.preventDefault();
    }

    isInputElement(target: EventTarget | null) {
        return target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement;
    }

    findNearestSelectedRowIndex(data: any[], rowIndex: number) {
        const pageIndexes = new Map<any, number>();

        data.forEach((rowData: any, index: number) => !pageIndexes.has(rowData) && pageIndexes.set(rowData, index));

        return this.dataTable
            ._selection()
            .map((rowData: any) => pageIndexes.get(rowData) ?? this.findRowIndex(data, rowData))
            .reduce((nearest: number, index: number) => (index > -1 && (nearest < 0 || Math.abs(index - rowIndex) < Math.abs(nearest - rowIndex)) ? index : nearest), -1);
    }

    findRowIndex(data: any[], rowData: any) {
        const index = data.indexOf(rowData);

        return index > -1 ? index : data.findIndex((row: any) => this.dataTable.equals(row, rowData));
    }

    getPageOffset() {
        return this.dataTable.paginator() ? <number>this.dataTable._first() : 0;
    }

    getPageRowIndex() {
        const index = this.index();

        return index == null ? null : index - this.getPageOffset();
    }

    selectRowRange(event: KeyboardEvent, anchorIndex: number, rowIndex: number) {
        const pageOffset = this.getPageOffset();

        this.dataTable._selection.set([]);
        this.dataTable.selectionKeys.set({});
        this.dataTable.anchorRowIndex.set(pageOffset + anchorIndex);
        this.dataTable.rangeRowIndex.set(pageOffset + rowIndex);
        this.dataTable.selectRange(event, pageOffset + rowIndex);
        this.dataTable.tableService.onSelectionChange();

        if (this.dataTable.isStateful()) {
            this.dataTable.saveState();
        }
    }

    focusRowChange(firstFocusableRow, currentFocusedRow) {
        DomHandler.focus(currentFocusedRow);
    }

    findLastSelectableRow() {
        const rows = DomHandler.find(this.dataTable.el.nativeElement, '[data-p-selectable-row="true"]');

        return rows ? rows[rows.length - 1] : null;
    }

    findFirstSelectableRow() {
        const firstRow = DomHandler.findSingle(this.dataTable.el.nativeElement, '[data-p-selectable-row="true"]');

        return firstRow;
    }

    findNextSelectableRow(row: HTMLTableRowElement): HTMLTableRowElement | null {
        let nextRow = <HTMLTableRowElement>row.nextElementSibling;

        if (nextRow) {
            if (find(nextRow, '[data-p-selectable-row="true"]')) return nextRow;
            else return this.findNextSelectableRow(nextRow);
        } else {
            return null;
        }
    }

    findPrevSelectableRow(row: HTMLTableRowElement): HTMLTableRowElement | null {
        let prevRow = <HTMLTableRowElement>row.previousElementSibling;
        if (prevRow) {
            if (find(prevRow, '[data-p-selectable-row="true"]')) return prevRow;
            else return this.findPrevSelectableRow(prevRow);
        } else {
            return null;
        }
    }

    isEnabled() {
        return this.pSelectableRowDisabled() !== true;
    }
}

@Directive({
    selector: '[pSelectableRowDblClick]',
    standalone: false,
    host: {
        '[class]': 'cx("selectableRow")',
        '(dblclick)': 'onClick($event)'
    },
    providers: [TableStyle]
})
export class SelectableRowDblClick extends BaseComponent {
    dataTable = inject(Table);
    tableService = inject(TableService);

    data = input<any>(undefined, { alias: 'pSelectableRowDblClick' });

    index = input<number | undefined>(undefined, { alias: 'pSelectableRowIndex' });

    pSelectableRowDisabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    selected = signal<boolean | undefined>(undefined);

    _componentStyle = inject(TableStyle);

    constructor() {
        super();
        if (this.isEnabled()) {
            this.dataTable.tableService.selectionSource$.pipe(takeUntilDestroyed()).subscribe(() => {
                this.selected.set(this.dataTable.isSelected(this.data()));
            });
        }
    }

    onInit() {
        if (this.isEnabled()) {
            this.selected.set(this.dataTable.isSelected(this.data()));
        }
    }

    onClick(event: Event) {
        if (this.isEnabled()) {
            this.dataTable.handleRowClick({
                originalEvent: event,
                rowData: this.data(),
                rowIndex: this.index()
            });
        }
    }

    isEnabled() {
        return this.pSelectableRowDisabled() !== true;
    }
}

@Directive({
    selector: '[pContextMenuRow]',
    standalone: false,
    host: {
        '[class]': 'cx("contextMenuRowSelected")',
        '[attr.tabindex]': 'isEnabled() ? 0 : undefined',
        '(contextmenu)': 'onContextMenu($event)'
    },
    providers: [TableStyle]
})
export class ContextMenuRow extends BaseComponent {
    dataTable = inject(Table);
    tableService = inject(TableService);

    data = input<any>(undefined, { alias: 'pContextMenuRow' });

    index = input<number | undefined>(undefined, { alias: 'pContextMenuRowIndex' });

    pContextMenuRowDisabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    selected = signal<boolean | undefined>(undefined);

    _componentStyle = inject(TableStyle);

    constructor() {
        super();
        if (this.isEnabled()) {
            this.dataTable.tableService.contextMenuSource$.pipe(takeUntilDestroyed()).subscribe((data) => {
                this.selected.set(data ? this.dataTable.equals(this.data(), data) : false);
            });
        }
    }

    onContextMenu(event: Event) {
        if (this.isEnabled()) {
            this.dataTable.handleRowRightClick({
                originalEvent: event,
                rowData: this.data(),
                rowIndex: this.index()
            });

            this.el.nativeElement.focus();
            event.preventDefault();
        }
    }

    isEnabled() {
        return this.pContextMenuRowDisabled() !== true;
    }
}

@Directive({
    selector: '[pRowToggler]',
    standalone: false,
    host: {
        '(click)': 'onClick($event)'
    }
})
export class RowToggler extends BaseComponent {
    dataTable = inject(Table);

    data = input<any>(undefined, { alias: 'pRowToggler' });

    pRowTogglerDisabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    onClick(event: Event) {
        if (this.isEnabled()) {
            this.dataTable.toggleRow(this.data(), event);
            event.preventDefault();
        }
    }

    isEnabled() {
        return this.pRowTogglerDisabled() !== true;
    }
}

@Directive({
    selector: '[pResizableColumn]',
    standalone: false,
    host: {
        '[class]': "cx('resizableColumn')"
    },
    providers: [TableStyle]
})
export class ResizableColumn extends BaseComponent {
    dataTable = inject(Table);
    zone = inject(NgZone);

    pResizableColumnDisabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    resizer = signal<HTMLSpanElement | undefined>(undefined);

    resizerMouseDownListener = signal<VoidListener>(null);

    resizerTouchStartListener = signal<VoidListener>(null);

    resizerTouchMoveListener = signal<VoidListener>(null);

    resizerTouchEndListener = signal<VoidListener>(null);

    documentMouseMoveListener = signal<VoidListener>(null);

    documentMouseUpListener = signal<VoidListener>(null);

    _componentStyle = inject(TableStyle);

    onAfterViewInit() {
        if (isPlatformBrowser(this.platformId)) {
            if (this.isEnabled()) {
                this.resizer.set(this.renderer.createElement('span'));
                setAttribute(this.resizer() as HTMLElement, 'data-pc-column-resizer', 'true');
                !this.$unstyled() && this.renderer.addClass(this.resizer(), 'p-datatable-column-resizer');
                this.renderer.appendChild(this.el.nativeElement, this.resizer());

                this.zone.runOutsideAngular(() => {
                    this.resizerMouseDownListener.set(this.renderer.listen(this.resizer(), 'mousedown', this.onMouseDown.bind(this)));
                    this.resizerTouchStartListener.set(this.renderer.listen(this.resizer(), 'touchstart', this.onTouchStart.bind(this)));
                });
            }
        }
    }

    bindDocumentEvents() {
        this.zone.runOutsideAngular(() => {
            this.documentMouseMoveListener.set(this.renderer.listen(this.document, 'mousemove', this.onDocumentMouseMove.bind(this)));
            this.documentMouseUpListener.set(this.renderer.listen(this.document, 'mouseup', this.onDocumentMouseUp.bind(this)));
            this.resizerTouchMoveListener.set(this.renderer.listen(this.resizer(), 'touchmove', this.onTouchMove.bind(this)));
            this.resizerTouchEndListener.set(this.renderer.listen(this.resizer(), 'touchend', this.onTouchEnd.bind(this)));
        });
    }

    unbindDocumentEvents() {
        if (this.documentMouseMoveListener()) {
            this.documentMouseMoveListener()?.();
            this.documentMouseMoveListener.set(null);
        }

        if (this.documentMouseUpListener()) {
            this.documentMouseUpListener()?.();
            this.documentMouseUpListener.set(null);
        }
        if (this.resizerTouchMoveListener()) {
            this.resizerTouchMoveListener()?.();
            this.resizerTouchMoveListener.set(null);
        }

        if (this.resizerTouchEndListener()) {
            this.resizerTouchEndListener()?.();
            this.resizerTouchEndListener.set(null);
        }
    }

    onMouseDown(event: MouseEvent) {
        this.dataTable.onColumnResizeBegin(event);
        this.bindDocumentEvents();
    }

    onTouchStart(event: TouchEvent) {
        this.dataTable.onColumnResizeBegin(event);
        this.bindDocumentEvents();
    }

    onTouchMove(event: TouchEvent) {
        this.dataTable.onColumnResize(event);
    }
    onDocumentMouseMove(event: MouseEvent) {
        this.dataTable.onColumnResize(event);
    }

    onDocumentMouseUp(event: MouseEvent) {
        this.dataTable.onColumnResizeEnd();
        this.unbindDocumentEvents();
    }

    onTouchEnd(event: TouchEvent) {
        this.dataTable.onColumnResizeEnd();
        this.unbindDocumentEvents();
    }

    isEnabled() {
        return this.pResizableColumnDisabled() !== true;
    }

    onDestroy() {
        if (this.resizerMouseDownListener()) {
            this.resizerMouseDownListener()?.();
            this.resizerMouseDownListener.set(null);
        }

        this.unbindDocumentEvents();
    }
}

@Directive({
    selector: '[pReorderableColumn]',
    standalone: false,
    host: {
        '[class]': "cx('reorderableColumn')",
        '(drop)': 'onDrop($event)'
    },
    providers: [TableStyle]
})
export class ReorderableColumn extends BaseComponent {
    dataTable = inject(Table);
    el = inject(ElementRef);
    zone = inject(NgZone);

    pReorderableColumnDisabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    dragStartListener = signal<VoidListener>(null);

    dragOverListener = signal<VoidListener>(null);

    dragEnterListener = signal<VoidListener>(null);

    dragLeaveListener = signal<VoidListener>(null);

    mouseDownListener = signal<VoidListener>(null);

    _componentStyle = inject(TableStyle);

    onAfterViewInit() {
        if (this.isEnabled()) {
            this.bindEvents();
        }
    }

    bindEvents() {
        if (isPlatformBrowser(this.platformId)) {
            this.zone.runOutsideAngular(() => {
                this.mouseDownListener.set(this.renderer.listen(this.el.nativeElement, 'mousedown', this.onMouseDown.bind(this)));

                this.dragStartListener.set(this.renderer.listen(this.el.nativeElement, 'dragstart', this.onDragStart.bind(this)));

                this.dragOverListener.set(this.renderer.listen(this.el.nativeElement, 'dragover', this.onDragOver.bind(this)));

                this.dragEnterListener.set(this.renderer.listen(this.el.nativeElement, 'dragenter', this.onDragEnter.bind(this)));

                this.dragLeaveListener.set(this.renderer.listen(this.el.nativeElement, 'dragleave', this.onDragLeave.bind(this)));
            });
        }
    }

    unbindEvents() {
        if (this.mouseDownListener()) {
            this.mouseDownListener()?.();
            this.mouseDownListener.set(null);
        }

        if (this.dragStartListener()) {
            this.dragStartListener()?.();
            this.dragStartListener.set(null);
        }

        if (this.dragOverListener()) {
            this.dragOverListener()?.();
            this.dragOverListener.set(null);
        }

        if (this.dragEnterListener()) {
            this.dragEnterListener()?.();
            this.dragEnterListener.set(null);
        }

        if (this.dragLeaveListener()) {
            this.dragLeaveListener()?.();
            this.dragLeaveListener.set(null);
        }
    }

    onMouseDown(event: any) {
        if (event.target.nodeName === 'INPUT' || event.target.nodeName === 'TEXTAREA' || findSingle(event.target, '[data-pc-column-resizer="true"]')) this.el.nativeElement.draggable = false;
        else this.el.nativeElement.draggable = true;
    }

    onDragStart(event: any) {
        this.dataTable.onColumnDragStart(event, this.el.nativeElement);
    }

    onDragOver(event: any) {
        event.preventDefault();
    }

    onDragEnter(event: any) {
        this.dataTable.onColumnDragEnter(event, this.el.nativeElement);
    }

    onDragLeave(event: any) {
        this.dataTable.onColumnDragLeave(event);
    }

    onDrop(event: any) {
        if (this.isEnabled()) {
            this.dataTable.onColumnDrop(event, this.el.nativeElement);
        }
    }

    isEnabled() {
        return this.pReorderableColumnDisabled() !== true;
    }

    onDestroy() {
        this.unbindEvents();
    }
}

@Directive({
    selector: '[pEditableColumn]',
    standalone: false,
    host: {
        '[attr.data-p-editable-column]': 'true',
        '(click)': 'onClick($event)',
        '(keydown.enter)': 'onEnterKeyDown($event)',
        '(keydown.tab)': 'onTabKeyDown($event); onShiftKeyDown($event)',
        '(keydown.escape)': 'onEscapeKeyDown($event)',
        '(keydown.shift.tab)': 'onShiftKeyDown($event)',
        '(keydown.meta.tab)': 'onShiftKeyDown($event)',
        '(keydown.arrowdown)': 'onArrowDown($event)',
        '(keydown.arrowup)': 'onArrowUp($event)',
        '(keydown.arrowleft)': 'onArrowLeft($event)',
        '(keydown.arrowright)': 'onArrowRight($event)'
    }
})
export class EditableColumn extends BaseComponent {
    dataTable = inject(Table);
    zone = inject(NgZone);

    data = input<any>(undefined, { alias: 'pEditableColumn' });

    field = input<any>(undefined, { alias: 'pEditableColumnField' });

    rowIndex = input<number | undefined>(undefined, { alias: 'pEditableColumnRowIndex' });

    pEditableColumnDisabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    pFocusCellSelector = input<string | undefined>(undefined);

    overlayEventListener = signal<any>(undefined);

    public onChanges(changes: SimpleChanges): void {
        if (this.el.nativeElement && !changes.data?.firstChange && this.dataTable.editingCell() === this.el.nativeElement) {
            this.dataTable.updateEditingCell(this.el.nativeElement, this.data(), this.field(), <number>this.rowIndex());
        }
    }

    onAfterViewInit() {
        if (this.isEnabled()) {
            !this.$unstyled() && DomHandler.addClass(this.el.nativeElement, 'p-editable-column');
        }
    }

    onClick(event: MouseEvent) {
        if (this.isEnabled()) {
            this.dataTable.selfClick.set(true);

            if (this.dataTable.editingCell()) {
                if (this.dataTable.editingCell() !== this.el.nativeElement) {
                    if (!this.dataTable.isEditingCellValid()) {
                        return;
                    }

                    this.closeEditingCell(true, event);
                    this.openCell();
                }
            } else {
                this.openCell();
            }
        }
    }

    openCell() {
        this.dataTable.updateEditingCell(this.el.nativeElement, this.data(), this.field(), <number>this.rowIndex());
        !this.$unstyled() && DomHandler.addClass(this.el.nativeElement, 'p-cell-editing');
        setAttribute(this.el.nativeElement, 'data-p-cell-editing', 'true');

        this.dataTable.onEditInit.emit({
            field: this.field(),
            data: this.data(),
            index: <number>this.rowIndex()
        });
        this.zone.runOutsideAngular(() => {
            setTimeout(() => {
                let focusCellSelector = this.pFocusCellSelector() || 'input, textarea, select';
                let focusableElement = DomHandler.findSingle(this.el.nativeElement, focusCellSelector);

                if (focusableElement) {
                    focusableElement.focus();
                }
            }, 50);
        });

        this.overlayEventListener.set((e: any) => {
            if (this.el && this.el.nativeElement.contains(e.target)) {
                this.dataTable.selfClick.set(true);
            }
        });

        this.dataTable.overlaySubscription.set(this.dataTable.overlayService.clickObservable.subscribe(this.overlayEventListener()));
    }

    closeEditingCell(completed: any, event: Event) {
        const eventData = {
            field: <string>this.dataTable.editingCellField(),
            data: <any>this.dataTable.editingCellData(),
            originalEvent: <Event>event,
            index: <number>this.dataTable.editingCellRowIndex()
        };

        if (completed) {
            this.dataTable.onEditComplete.emit(eventData);
        } else {
            this.dataTable.onEditCancel.emit(eventData);

            this.dataTable._value().forEach((element) => {
                if (element[this.dataTable.editingCellField()] === this.data()) {
                    element[this.dataTable.editingCellField()] = this.dataTable.editingCellData();
                }
            });
        }

        !this.$unstyled() && DomHandler.removeClass(this.dataTable.editingCell(), 'p-cell-editing');
        setAttribute(this.el.nativeElement, 'data-p-cell-editing', 'false');
        this.dataTable.editingCell.set(null);
        this.dataTable.editingCellData.set(null);
        this.dataTable.editingCellField.set(null);
        this.dataTable.unbindDocumentEditListener();

        if (this.dataTable.overlaySubscription()) {
            this.dataTable.overlaySubscription()!.unsubscribe();
        }
    }

    onEnterKeyDown(event: KeyboardEvent) {
        if (this.isEnabled() && !event.shiftKey) {
            if (this.dataTable.isEditingCellValid()) {
                this.closeEditingCell(true, event);
            }

            event.preventDefault();
        }
    }

    onTabKeyDown(event: KeyboardEvent) {
        if (this.isEnabled()) {
            if (this.dataTable.isEditingCellValid()) {
                this.closeEditingCell(true, event);
            }

            event.preventDefault();
        }
    }

    onEscapeKeyDown(event: KeyboardEvent) {
        if (this.isEnabled()) {
            if (this.dataTable.isEditingCellValid()) {
                this.closeEditingCell(false, event);
            }

            event.preventDefault();
        }
    }

    onShiftKeyDown(event: KeyboardEvent) {
        if (this.isEnabled()) {
            if (event.shiftKey) this.moveToPreviousCell(event);
            else {
                this.moveToNextCell(event);
            }
        }
    }
    onArrowDown(event: KeyboardEvent) {
        if (this.isEnabled()) {
            let currentCell = this.findCell(event.target);
            if (currentCell) {
                let cellIndex = DomHandler.index(currentCell);
                let targetCell = this.findNextEditableColumnByIndex(currentCell, cellIndex);

                if (targetCell) {
                    if (this.dataTable.isEditingCellValid()) {
                        this.closeEditingCell(true, event);
                    }

                    DomHandler.invokeElementMethod(event.target, 'blur');
                    DomHandler.invokeElementMethod(targetCell, 'click');
                }

                event.preventDefault();
            }
        }
    }

    onArrowUp(event: KeyboardEvent) {
        if (this.isEnabled()) {
            let currentCell = this.findCell(event.target);
            if (currentCell) {
                let cellIndex = DomHandler.index(currentCell);
                let targetCell = this.findPrevEditableColumnByIndex(currentCell, cellIndex);

                if (targetCell) {
                    if (this.dataTable.isEditingCellValid()) {
                        this.closeEditingCell(true, event);
                    }

                    DomHandler.invokeElementMethod(event.target, 'blur');
                    DomHandler.invokeElementMethod(targetCell, 'click');
                }

                event.preventDefault();
            }
        }
    }

    onArrowLeft(event: KeyboardEvent) {
        if (this.isEnabled()) {
            this.moveToPreviousCell(event);
        }
    }

    onArrowRight(event: KeyboardEvent) {
        if (this.isEnabled()) {
            this.moveToNextCell(event);
        }
    }

    findCell(element: any) {
        if (element) {
            let cell = element;
            while (cell && !findSingle(cell as HTMLElement, '[data-p-cell-editing="true"]')) {
                cell = cell.parentElement;
            }

            return cell;
        } else {
            return null;
        }
    }

    moveToPreviousCell(event: KeyboardEvent) {
        let currentCell = this.findCell(event.target);
        if (currentCell) {
            let targetCell = this.findPreviousEditableColumn(currentCell);

            if (targetCell) {
                if (this.dataTable.isEditingCellValid()) {
                    this.closeEditingCell(true, event);
                }

                DomHandler.invokeElementMethod(event.target, 'blur');
                DomHandler.invokeElementMethod(targetCell, 'click');
                event.preventDefault();
            }
        }
    }

    moveToNextCell(event: KeyboardEvent) {
        let currentCell = this.findCell(event.target);
        if (currentCell) {
            let targetCell = this.findNextEditableColumn(currentCell);

            if (targetCell) {
                if (this.dataTable.isEditingCellValid()) {
                    this.closeEditingCell(true, event);
                }

                DomHandler.invokeElementMethod(event.target, 'blur');
                DomHandler.invokeElementMethod(targetCell, 'click');
                event.preventDefault();
            } else {
                if (this.dataTable.isEditingCellValid()) {
                    this.closeEditingCell(true, event);
                }
            }
        }
    }

    findPreviousEditableColumn(cell: any): HTMLTableCellElement | null {
        let prevCell = cell.previousElementSibling;

        if (!prevCell) {
            let previousRow = cell.parentElement?.previousElementSibling;
            if (previousRow) {
                prevCell = previousRow.lastElementChild;
            }
        }

        if (prevCell) {
            if (findSingle(prevCell, '[data-p-editable-column="true"]')) return prevCell;
            else return this.findPreviousEditableColumn(prevCell);
        } else {
            return null;
        }
    }

    findNextEditableColumn(cell: any): HTMLTableCellElement | null {
        let nextCell = cell.nextElementSibling;

        if (!nextCell) {
            let nextRow = cell.parentElement?.nextElementSibling;
            if (nextRow) {
                nextCell = nextRow.firstElementChild;
            }
        }

        if (nextCell) {
            if (findSingle(nextCell, '[data-p-editable-column="true"]')) return nextCell;
            else return this.findNextEditableColumn(nextCell);
        } else {
            return null;
        }
    }

    findNextEditableColumnByIndex(cell: Element, index: number) {
        let nextRow = cell.parentElement?.nextElementSibling;

        if (nextRow) {
            let nextCell = nextRow.children[index];

            if (nextCell && findSingle(nextCell, '[data-p-editable-column="true"]')) {
                return nextCell;
            }

            return null;
        } else {
            return null;
        }
    }

    findPrevEditableColumnByIndex(cell: Element, index: number) {
        let prevRow = cell.parentElement?.previousElementSibling;

        if (prevRow) {
            let prevCell = prevRow.children[index];

            if (prevCell && findSingle(prevCell, '[data-p-editable-column="true"]')) {
                return prevCell;
            }

            return null;
        } else {
            return null;
        }
    }

    isEnabled() {
        return this.pEditableColumnDisabled() !== true;
    }

    onDestroy() {
        if (this.dataTable.overlaySubscription()) {
            this.dataTable.overlaySubscription()!.unsubscribe();
        }
    }
}

@Directive({
    selector: '[pEditableRow]',
    standalone: false
})
export class EditableRow extends BaseComponent {
    data = input<any>(undefined, { alias: 'pEditableRow' });

    pEditableRowDisabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    isEnabled() {
        return this.pEditableRowDisabled() !== true;
    }
}

@Directive({
    selector: '[pInitEditableRow]',
    standalone: false,
    host: {
        class: 'p-datatable-row-editor-init',
        '(click)': 'onClick($event)'
    }
})
export class InitEditableRow extends BaseComponent {
    dataTable = inject(Table);
    editableRow = inject(EditableRow);

    onClick(event: Event) {
        this.dataTable.initRowEdit(this.editableRow.data());
        event.preventDefault();
    }
}

@Directive({
    selector: '[pSaveEditableRow]',
    standalone: false,
    host: {
        class: 'p-datatable-row-editor-save',
        '(click)': 'onClick($event)'
    }
})
export class SaveEditableRow extends BaseComponent {
    dataTable = inject(Table);
    editableRow = inject(EditableRow);

    onClick(event: Event) {
        this.dataTable.saveRowEdit(this.editableRow.data(), this.editableRow.el.nativeElement);
        event.preventDefault();
    }
}

@Directive({
    selector: '[pCancelEditableRow]',
    standalone: false,
    host: {
        '[class]': "cx('rowEditorCancel')",
        '(click)': 'onClick($event)'
    },
    providers: [TableStyle]
})
export class CancelEditableRow extends BaseComponent {
    dataTable = inject(Table);
    editableRow = inject(EditableRow);
    _componentStyle = inject(TableStyle);
    onClick(event: Event) {
        this.dataTable.cancelRowEdit(this.editableRow.data());
        event.preventDefault();
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'p-cellEditor',
    standalone: false,
    template: `
        @if (editing) {
            <ng-container *ngTemplateOutlet="inputTemplate() || _inputTemplate()"></ng-container>
        }
        @if (!editing) {
            <ng-container *ngTemplateOutlet="outputTemplate() || _outputTemplate()"></ng-container>
        }
    `,
    encapsulation: ViewEncapsulation.None
})
export class CellEditor extends BaseComponent {
    dataTable = inject(Table);
    editableColumn = inject(EditableColumn, { optional: true });
    editableRow = inject(EditableRow, { optional: true });

    readonly _templates = contentChildren(PrimeTemplate);

    readonly _inputTemplate = contentChild<TemplateRef<any>>('input');

    readonly _outputTemplate = contentChild<TemplateRef<any>>('output');

    inputTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('input'));

    outputTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('output'));

    private findTemplate(type: string): TemplateRef<any> | undefined {
        return this._templates()
            .filter((item) => item.getType() === type)
            .at(-1)?.template;
    }

    get editing(): boolean {
        return !!(
            (this.dataTable.editingCell() && this.editableColumn && this.dataTable.editingCell() === this.editableColumn.el.nativeElement) ||
            (this.editableRow && this.dataTable.editMode() === 'row' && this.dataTable.isRowEditing(this.editableRow.data()))
        );
    }
}

@Component({
    selector: 'p-tableRadioButton',
    standalone: false,
    template: `<p-radioButton
        #rb
        [(ngModel)]="checked"
        [ngModelOptions]="{ standalone: true }"
        [disabled]="disabled()"
        [inputId]="inputId()"
        [name]="name()"
        [ariaLabel]="resolvedAriaLabel()"
        [binary]="true"
        [value]="value()"
        (onClick)="onClick($event)"
        [unstyled]="unstyled()"
    /> `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None
})
export class TableRadioButton extends BaseComponent {
    dataTable = inject(Table);

    value = input<any>(undefined);

    readonly disabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    readonly index = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    readonly inputId = input<string | undefined>();
    readonly name = input<string | undefined>();

    readonly ariaLabel = input<string | undefined>();

    readonly resolvedAriaLabel = computed(() => {
        const ariaLabel = this.ariaLabel();

        if (ariaLabel) {
            return ariaLabel;
        }

        const aria = this.dataTable.config.translation.aria;

        return (this.checked() ? aria?.selectRow : aria?.unselectRow) ?? null;
    });

    readonly inputViewChild = viewChild.required<RadioButton>('rb');

    checked = signal<boolean | undefined>(undefined);

    constructor() {
        super();
        this.dataTable.tableService.selectionSource$.pipe(takeUntilDestroyed()).subscribe(() => {
            this.checked.set(this.dataTable.isSelected(this.value()));
        });
    }

    onInit() {
        this.checked.set(this.dataTable.isSelected(this.value()));
    }

    onClick(event: RadioButtonClickEvent) {
        if (!this.disabled()) {
            this.dataTable.toggleRowWithRadio(
                {
                    originalEvent: event.originalEvent,
                    rowIndex: this.index()
                },
                this.value()
            );

            this.inputViewChild().inputViewChild().nativeElement?.focus();
        }
        DomHandler.clearSelection();
    }
}

@Component({
    selector: 'p-tableCheckbox',
    standalone: false,
    template: `
        <p-checkbox
            [(ngModel)]="checked"
            [ngModelOptions]="{ standalone: true }"
            [binary]="true"
            (onChange)="onClick($event)"
            [required]="required()"
            [disabled]="disabled()"
            [inputId]="inputId()"
            [name]="name()"
            [ariaLabel]="resolvedAriaLabel()"
            [unstyled]="unstyled()"
        >
            @if (dataTable.checkboxIconTemplate() || dataTable._checkboxIconTemplate(); as template) {
                <ng-template pTemplate="icon">
                    <ng-template *ngTemplateOutlet="template; context: { $implicit: checked() }" />
                </ng-template>
            }
        </p-checkbox>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None
})
export class TableCheckbox extends BaseComponent {
    dataTable = inject(Table);
    tableService = inject(TableService);

    value = input<any>(undefined);

    readonly disabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    readonly required = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    readonly index = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    readonly inputId = input<string | undefined>();
    readonly name = input<string | undefined>();

    readonly ariaLabel = input<string | undefined>();

    readonly resolvedAriaLabel = computed(() => {
        const ariaLabel = this.ariaLabel();

        if (ariaLabel) {
            return ariaLabel;
        }

        const aria = this.dataTable.config.translation.aria;

        return (this.checked() ? aria?.selectRow : aria?.unselectRow) ?? null;
    });

    checked = signal<boolean | undefined>(undefined);

    constructor() {
        super();
        this.dataTable.tableService.selectionSource$.pipe(takeUntilDestroyed()).subscribe(() => {
            this.checked.set(this.dataTable.isSelected(this.value()));
        });
    }

    onInit() {
        this.checked.set(this.dataTable.isSelected(this.value()));
    }

    onClick({ originalEvent }: CheckboxChangeEvent) {
        if (!this.disabled()) {
            this.dataTable.toggleRowWithCheckbox(
                {
                    originalEvent: originalEvent!,
                    rowIndex: this.index() || 0
                },
                this.value()
            );
        }
        DomHandler.clearSelection();
    }
}

@Component({
    selector: 'p-tableHeaderCheckbox',
    standalone: false,
    template: `
        <p-checkbox
            [pt]="ptm('pcCheckbox')"
            [(ngModel)]="checked"
            [ngModelOptions]="{ standalone: true }"
            (onChange)="onClick($event)"
            [binary]="true"
            [disabled]="isDisabled()"
            [inputId]="inputId()"
            [name]="name()"
            [ariaLabel]="resolvedAriaLabel()"
            [unstyled]="unstyled()"
        >
            @if (dataTable.headerCheckboxIconTemplate() || dataTable._headerCheckboxIconTemplate(); as template) {
                <ng-template pTemplate="icon">
                    <ng-template *ngTemplateOutlet="template; context: { $implicit: checked() }" />
                </ng-template>
            }
        </p-checkbox>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    hostDirectives: [Bind]
})
export class TableHeaderCheckbox extends BaseComponent {
    dataTable = inject(Table);
    tableService = inject(TableService);

    hostName = 'Table';

    bindDirectiveInstance = inject(Bind, { self: true });

    readonly disabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    readonly inputId = input<string | undefined>();
    readonly name = input<string | undefined>();

    readonly ariaLabel = input<string | undefined>();

    readonly resolvedAriaLabel = computed(() => {
        const ariaLabel = this.ariaLabel();

        if (ariaLabel) {
            return ariaLabel;
        }

        const aria = this.dataTable.config.translation.aria;

        return (this.checked() ? aria?.selectAll : aria?.unselectAll) ?? null;
    });

    checked = signal<boolean | undefined>(undefined);

    constructor() {
        super();

        this.bindDirectiveInstance.setAttrsSource(() => this.ptm('headerCheckbox'));

        this.dataTable.tableService.valueSource$.pipe(takeUntilDestroyed()).subscribe(() => {
            this.checked.set(this.updateCheckedState());
        });

        this.dataTable.tableService.selectionSource$.pipe(takeUntilDestroyed()).subscribe(() => {
            this.checked.set(this.updateCheckedState());
        });
    }

    onInit() {
        this.checked.set(this.updateCheckedState());
    }

    onClick(event: CheckboxChangeEvent) {
        if (!this.disabled()) {
            if (this.dataTable._value() && this.dataTable._value().length > 0) {
                this.dataTable.toggleRowsWithCheckbox(event, this.checked() ?? false);
            }
        }

        DomHandler.clearSelection();
    }

    isDisabled() {
        return this.disabled() || !this.dataTable._value() || !this.dataTable._value().length;
    }

    updateCheckedState() {
        if (this.dataTable._selectAll() !== null) {
            return this.dataTable._selectAll();
        } else {
            const data = this.dataTable.selectionPageOnly() ? this.dataTable.dataToRender(this.dataTable.processedData) : this.dataTable.processedData;
            const val = this.dataTable.frozenValue() ? [...this.dataTable.frozenValue()!, ...data] : data;
            const selectableVal = this.dataTable.rowSelectable() ? val.filter((data: any, index: number) => this.dataTable.isRowSelectable(data, index)) : val;

            return ObjectUtils.isNotEmpty(selectableVal) && ObjectUtils.isNotEmpty(this.dataTable._selection()) && selectableVal.every((v: any) => this.dataTable._selection().some((s: any) => this.dataTable.equals(v, s)));
        }
    }
}

@Directive({
    selector: '[pReorderableRowHandle]',
    standalone: false,
    host: {
        '[class]': "cx('reorderableRowHandle')"
    },
    providers: [TableStyle],
    hostDirectives: [Bind]
})
export class ReorderableRowHandle extends BaseComponent {
    el = inject(ElementRef);

    hostName = 'Table';

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        this.bindDirectiveInstance.setAttrsSource(() => this.ptm('reorderableRowHandle'));
    }

    _componentStyle = inject(TableStyle);

    onAfterViewInit() {
        // DomHandler.addClass(this.el.nativeElement, 'p-datatable-reorderable-row-handle');
    }
}

@Directive({
    selector: '[pReorderableRow]',
    standalone: false,
    host: {
        '(drop)': 'onDrop($event)'
    },
    hostDirectives: [Bind]
})
export class ReorderableRow extends BaseComponent {
    dataTable = inject(Table);
    zone = inject(NgZone);

    hostName = 'Table';

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        this.bindDirectiveInstance.setAttrsSource(() => this.ptm('reorderableRow'));
    }

    index = input<number | undefined>(undefined, { alias: 'pReorderableRow' });

    pReorderableRowDisabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

    mouseDownListener = signal<VoidListener>(null);

    dragStartListener = signal<VoidListener>(null);

    dragEndListener = signal<VoidListener>(null);

    dragOverListener = signal<VoidListener>(null);

    dragLeaveListener = signal<VoidListener>(null);

    dropListener = signal<VoidListener>(null);

    onAfterViewInit() {
        if (this.isEnabled()) {
            this.el.nativeElement.droppable = true;
            this.bindEvents();
        }
    }

    bindEvents() {
        this.zone.runOutsideAngular(() => {
            this.mouseDownListener.set(this.renderer.listen(this.el.nativeElement, 'mousedown', this.onMouseDown.bind(this)));

            this.dragStartListener.set(this.renderer.listen(this.el.nativeElement, 'dragstart', this.onDragStart.bind(this)));

            this.dragEndListener.set(this.renderer.listen(this.el.nativeElement, 'dragend', this.onDragEnd.bind(this)));

            this.dragOverListener.set(this.renderer.listen(this.el.nativeElement, 'dragover', this.onDragOver.bind(this)));

            this.dragLeaveListener.set(this.renderer.listen(this.el.nativeElement, 'dragleave', this.onDragLeave.bind(this)));
        });
    }

    unbindEvents() {
        if (this.mouseDownListener()) {
            this.mouseDownListener()?.();
            this.mouseDownListener.set(null);
        }

        if (this.dragStartListener()) {
            this.dragStartListener()?.();
            this.dragStartListener.set(null);
        }

        if (this.dragEndListener()) {
            this.dragEndListener()?.();
            this.dragEndListener.set(null);
        }

        if (this.dragOverListener()) {
            this.dragOverListener()?.();
            this.dragOverListener.set(null);
        }

        if (this.dragLeaveListener()) {
            this.dragLeaveListener()?.();
            this.dragLeaveListener.set(null);
        }
    }

    onMouseDown(event: Event) {
        const targetElement = event.target as HTMLElement;
        const isHandleClicked = this.isHandleElement(targetElement);
        this.el.nativeElement.draggable = isHandleClicked;
    }

    isHandleElement(element: HTMLElement): boolean {
        if (element?.classList.contains('p-datatable-reorderable-row-handle')) {
            return true;
        }

        if (element?.parentElement && !['TD', 'TR'].includes(element?.parentElement?.tagName)) {
            return this.isHandleElement(element?.parentElement);
        }

        return false;
    }

    onDragStart(event: DragEvent) {
        this.dataTable.onRowDragStart(event, <number>this.index());
    }

    onDragEnd(event: DragEvent) {
        this.dataTable.onRowDragEnd(event);
        this.el.nativeElement.draggable = false;
    }

    onDragOver(event: DragEvent) {
        this.dataTable.onRowDragOver(event, <number>this.index(), this.el.nativeElement);
        event.preventDefault();
    }

    onDragLeave(event: DragEvent) {
        this.dataTable.onRowDragLeave(event, this.el.nativeElement);
    }

    isEnabled() {
        return this.pReorderableRowDisabled() !== true;
    }

    onDrop(event: DragEvent) {
        if (this.isEnabled() && this.dataTable.rowDragging()) {
            this.dataTable.onRowDrop(event, this.el.nativeElement);
        }

        event.preventDefault();
    }

    onDestroy() {
        this.unbindEvents();
    }
}
/**
 * Column Filter Component.
 * @group Components
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'p-columnFilter, p-column-filter, p-columnfilter',
    standalone: false,
    template: `
        <div [class]="cx('filter')">
            <p-columnFilterFormElement
                *ngIf="display() === 'row'"
                class="p-fluid"
                [type]="type()"
                [field]="field()"
                [ariaLabel]="ariaLabel()"
                [filterConstraint]="dataTable._filters()[field()]"
                [filterTemplate]="filterTemplate() || _filterTemplate()"
                [placeholder]="placeholder()"
                [minFractionDigits]="minFractionDigits()"
                [maxFractionDigits]="maxFractionDigits()"
                [prefix]="prefix()"
                [suffix]="suffix()"
                [locale]="locale()"
                [localeMatcher]="localeMatcher()"
                [currency]="currency()"
                [currencyDisplay]="currencyDisplay()"
                [useGrouping]="useGrouping()"
                [showButtons]="showButtons()"
                [filterOn]="filterOn()"
                [pt]="pt()"
                [unstyled]="unstyled()"
            ></p-columnFilterFormElement>
            <p-button
                *ngIf="showMenuButton()"
                [styleClass]="cx('pcColumnFilterButton')"
                [pt]="ptm('pcColumnFilterButton')"
                [attr.aria-haspopup]="true"
                [ariaLabel]="filterMenuButtonAriaLabel"
                [attr.aria-controls]="overlayVisible() ? overlayId() : null"
                [attr.aria-expanded]="overlayVisible() ?? false"
                (click)="toggleMenu($event)"
                (keydown)="onToggleButtonKeyDown($event)"
                [buttonProps]="filterButtonProps()?.filter"
                #menuButton
                [unstyled]="unstyled()"
            >
                <ng-template #icon>
                    <ng-container>
                        <svg data-p-icon="filter" *ngIf="!filterIconTemplate() && !_filterIconTemplate() && !hasFilter" [pBind]="ptm('pcColumnFilterButton')['icon']" />
                        <svg data-p-icon="filter-fill" *ngIf="!filterIconTemplate() && !_filterIconTemplate() && hasFilter" [pBind]="ptm('pcColumnFilterButton')['icon']" />
                        <span *ngIf="filterIconTemplate() || _filterIconTemplate()" [pBind]="ptm('pcColumnFilterButton')['icon']" [attr.data-pc-section]="'columnfilterbuttonicon'">
                            <ng-template *ngTemplateOutlet="filterIconTemplate() || _filterIconTemplate(); context: { hasFilter: hasFilter }"></ng-template>
                        </span>
                    </ng-container>
                </ng-template>
            </p-button>
            @if (renderOverlay()) {
                <div
                    [pMotion]="showMenu() && overlayVisible()"
                    [pMotionAppear]="true"
                    pMotionName="p-anchored-overlay"
                    (pMotionOnBeforeEnter)="onOverlayBeforeEnter($event)"
                    (pMotionOnAfterLeave)="onOverlayAnimationAfterLeave($event)"
                    [pMotionOptions]="computedMotionOptions()"
                    [class]="cx('filterOverlay')"
                    [pBind]="ptm('filterOverlay')"
                    [id]="overlayId()"
                    [attr.aria-modal]="true"
                    role="dialog"
                    (click)="onContentClick()"
                    (keydown.escape)="onEscape()"
                >
                    <ng-container *ngTemplateOutlet="headerTemplate() || _headerTemplate(); context: { $implicit: field() }"></ng-container>
                    <ul *ngIf="display() === 'row'; else menu" [class]="cx('filterConstraintList')" [pBind]="ptm('filterConstraintList')">
                        <li
                            *ngFor="let matchMode of matchModes(); let i = index"
                            (click)="onRowMatchModeChange(matchMode.value)"
                            (keydown)="onRowMatchModeKeyDown($event)"
                            (keydown.enter)="onRowMatchModeChange(matchMode.value)"
                            [class]="cx('filterConstraint')"
                            [pBind]="ptm('filterConstraint', ptmFilterConstraintOptions(matchMode))"
                            [class.p-datatable-filter-constraint-selected]="isRowMatchModeSelected(matchMode.value)"
                            [attr.tabindex]="i === 0 ? '0' : null"
                        >
                            {{ matchMode.label }}
                        </li>
                        <li [class]="cx('filterConstraintSeparator')" [pBind]="ptm('filterConstraintSeparator', { context: { index: i } })"></li>
                        <li [class]="cx('filterConstraint')" [pBind]="ptm('emtpyFilterLabel')" (click)="onRowClearItemClick()" (keydown)="onRowMatchModeKeyDown($event)" (keydown.enter)="onRowClearItemClick()">
                            {{ noFilterLabel }}
                        </li>
                    </ul>
                    <ng-template #menu>
                        <div [class]="cx('filterOperator')" [pBind]="ptm('filterOperator')" *ngIf="isShowOperator()">
                            <p-select
                                [options]="operatorOptions()"
                                [pt]="ptm('pcFilterOperatorDropdown')"
                                [ngModel]="_operator()"
                                [ngModelOptions]="{ standalone: true }"
                                (ngModelChange)="onOperatorChange($event)"
                                [class]="cx('pcFilterOperatorDropdown')"
                                [unstyled]="unstyled()"
                            ></p-select>
                        </div>
                        <div [class]="cx('filterRuleList')" [pBind]="ptm('filterRuleList')">
                            <div *ngFor="let fieldConstraint of fieldConstraints; let i = index" [ngClass]="cx('filterRule')" [pBind]="ptm('filterRule')">
                                <p-select
                                    *ngIf="showMatchModes() && matchModes()"
                                    [options]="matchModes()"
                                    [ngModel]="fieldConstraint.matchMode"
                                    [ngModelOptions]="{ standalone: true }"
                                    (ngModelChange)="onMenuMatchModeChange($event, fieldConstraint)"
                                    [class]="cx('pcFilterConstraintDropdown')"
                                    [pt]="ptm('pcFilterConstraintDropdown')"
                                    [unstyled]="unstyled()"
                                ></p-select>
                                <p-columnFilterFormElement
                                    [type]="type()"
                                    [field]="field()"
                                    [filterConstraint]="fieldConstraint"
                                    [filterTemplate]="filterTemplate() || _filterTemplate()"
                                    [placeholder]="placeholder()"
                                    [minFractionDigits]="minFractionDigits()"
                                    [maxFractionDigits]="maxFractionDigits()"
                                    [prefix]="prefix()"
                                    [suffix]="suffix()"
                                    [locale]="locale()"
                                    [localeMatcher]="localeMatcher()"
                                    [currency]="currency()"
                                    [currencyDisplay]="currencyDisplay()"
                                    [useGrouping]="useGrouping()"
                                    [filterOn]="filterOn()"
                                    [pt]="pt()"
                                    [unstyled]="unstyled()"
                                ></p-columnFilterFormElement>
                                <div>
                                    <p-button
                                        *ngIf="showRemoveIcon"
                                        [styleClass]="cx('pcFilterRemoveRuleButton')"
                                        [pt]="ptm('pcFilterRemoveRuleButton')"
                                        [text]="true"
                                        severity="danger"
                                        size="small"
                                        (onClick)="removeConstraint(fieldConstraint)"
                                        [ariaLabel]="removeRuleButtonLabel"
                                        [label]="removeRuleButtonLabel"
                                        [buttonProps]="filterButtonProps()?.popover?.removeRule"
                                        [unstyled]="unstyled()"
                                    >
                                        <ng-template #icon>
                                            <svg data-p-icon="trash" *ngIf="!removeRuleIconTemplate() && !_removeRuleIconTemplate()" [pBind]="ptm('pcFilterRemoveRuleButton')['icon']" />
                                            <ng-template *ngTemplateOutlet="removeRuleIconTemplate() || _removeRuleIconTemplate()"></ng-template>
                                        </ng-template>
                                    </p-button>
                                </div>
                            </div>
                        </div>
                        @if (isShowAddConstraint) {
                            <p-button
                                type="button"
                                [pt]="ptm('pcAddRuleButtonLabel')"
                                [label]="addRuleButtonLabel"
                                [attr.aria-label]="addRuleButtonLabel"
                                [styleClass]="cx('pcFilterAddRuleButton')"
                                [text]="true"
                                size="small"
                                (onClick)="addConstraint()"
                                [buttonProps]="filterButtonProps()?.popover?.addRule"
                                [unstyled]="unstyled()"
                            >
                                <ng-template #icon>
                                    <svg data-p-icon="plus" *ngIf="!addRuleIconTemplate() && !_addRuleIconTemplate()" [pBind]="ptm('pcAddRuleButtonLabel')['icon']" />
                                    <ng-template *ngTemplateOutlet="addRuleIconTemplate() || _addRuleIconTemplate()"></ng-template>
                                </ng-template>
                            </p-button>
                        }
                        <div [class]="cx('filterButtonbar')" [pBind]="ptm('filterButtonBar')">
                            <p-button
                                #clearBtn
                                *ngIf="showClearButton()"
                                [outlined]="true"
                                (onClick)="clearFilter()"
                                [attr.aria-label]="clearButtonLabel"
                                [label]="clearButtonLabel"
                                [buttonProps]="filterButtonProps()?.popover?.clear"
                                [pt]="ptm('pcFilterClearButton')"
                                [unstyled]="unstyled()"
                            />
                            <p-button
                                *ngIf="showApplyButton()"
                                (onClick)="applyFilter()"
                                size="small"
                                [label]="applyButtonLabel"
                                [attr.aria-label]="applyButtonLabel"
                                [buttonProps]="filterButtonProps()?.popover?.apply"
                                [pt]="ptm('pcFilterApplyButton')"
                                [unstyled]="unstyled()"
                            />
                        </div>
                    </ng-template>
                    <ng-container *ngTemplateOutlet="footerTemplate() || _footerTemplate(); context: { $implicit: field() }"></ng-container>
                </div>
            }
        </div>
    `,
    providers: [TableStyle],
    encapsulation: ViewEncapsulation.None,
    hostDirectives: [Bind]
})
export class ColumnFilter extends BaseComponent {
    hostName = 'Table';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(TableStyle);

    constructor() {
        super();

        this.config.translationObserver.pipe(takeUntilDestroyed()).subscribe(() => {
            this.generateMatchModeOptions();
            this.generateOperatorOptions();
        });

        this.bindDirectiveInstance.setAttrsSource(() => this.ptm('columnFilter'));
    }

    ptmFilterConstraintOptions(matchMode) {
        return {
            context: {
                highlighted: matchMode && this.isRowMatchModeSelected(matchMode.value)
            }
        };
    }
    /**
     * Property represented by the column.
     * @group Props
     */
    field = input<string | undefined>(undefined);
    /**
     * Type of the input.
     * @group Props
     */
    type = input<string>('text');
    /**
     * Filter display.
     * @group Props
     */
    display = input<string>('row');
    /**
     * Decides whether to display filter menu popup.
     * @group Props
     */
    showMenu = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Filter match mode.
     * @group Props
     */
    matchMode = input<string | undefined>(undefined);
    /**
     * Filter operator.
     * @defaultValue 'AND'
     * @group Props
     */
    operator = input<string>(FilterOperator.AND);
    /**
     * Decides whether to display filter operator.
     * @group Props
     */
    showOperator = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Decides whether to display clear filter button when display is menu.
     * @defaultValue true
     * @group Props
     */
    showClearButton = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Decides whether to display apply filter button when display is menu.
     * @group Props
     */
    showApplyButton = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Decides whether to display filter match modes when display is menu.
     * @group Props
     */
    showMatchModes = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Decides whether to display add filter button when display is menu.
     * @group Props
     */
    showAddButton = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Decides whether to close popup on clear button click.
     * @group Props
     */
    hideOnClear = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Filter placeholder.
     * @group Props
     */
    placeholder = input<string | undefined>(undefined);
    /**
     * Filter match mode options.
     * @group Props
     */
    matchModeOptions = input<SelectItem[] | undefined>(undefined);
    /**
     * Defines maximum amount of constraints.
     * @group Props
     */
    maxConstraints = input<number, unknown>(2, { transform: numberAttribute });
    /**
     * Defines minimum fraction of digits.
     * @group Props
     */
    minFractionDigits = input<number | undefined, unknown>(undefined, { transform: optionalNumberAttribute });
    /**
     * Defines maximum fraction of digits.
     * @group Props
     */
    maxFractionDigits = input<number | undefined, unknown>(undefined, { transform: optionalNumberAttribute });
    /**
     * Defines prefix of the filter.
     * @group Props
     */
    prefix = input<string | undefined>(undefined);
    /**
     * Defines suffix of the filter.
     * @group Props
     */
    suffix = input<string | undefined>(undefined);
    /**
     * Defines filter locale.
     * @group Props
     */
    locale = input<string | undefined>(undefined);
    /**
     * Defines filter locale matcher.
     * @group Props
     */
    localeMatcher = input<string | undefined>(undefined);
    /**
     * Enables currency input.
     * @group Props
     */
    currency = input<string | undefined>(undefined);
    /**
     * Defines the display of the currency input.
     * @group Props
     */
    currencyDisplay = input<string | undefined>(undefined);
    /**
     * Default trigger to run filtering on built-in text and numeric filters, valid values are 'enter' and 'input'.
     * @defaultValue enter
     * @group Props
     */
    filterOn = input<string | undefined>('enter');
    /**
     * Defines if filter grouping will be enabled.
     * @group Props
     */
    useGrouping = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Defines the visibility of buttons.
     * @group Props
     */
    showButtons = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Defines the aria-label of the form element.
     * @group Props
     */
    ariaLabel = input<string | undefined>(undefined);
    /**
     * Used to pass all filter button property object
     * @defaultValue {
     filter: { severity: 'secondary', text: true, rounded: true },
     inline: {
        clear: { severity: 'secondary', text: true, rounded: true }
     },
     popover: {
         addRule: { severity: 'info', text: true, size: 'small' },
         removeRule: { severity: 'danger', text: true, size: 'small' },
         apply: { size: 'small' },
         clear: { outlined: true, size: 'small' }
        }
     }
     @group Props
     */
    filterButtonProps = input<TableFilterButtonPropsOptions>({
        filter: { severity: 'secondary', text: true, rounded: true },
        inline: {
            clear: { severity: 'secondary', text: true, rounded: true }
        },
        popover: {
            addRule: { severity: 'info', text: true, size: 'small' },
            removeRule: { severity: 'danger', text: true, size: 'small' },
            apply: { size: 'small' },
            clear: { outlined: true, size: 'small' }
        }
    });
    motionOptions = input<MotionOptions | undefined>(undefined);

    computedMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('motion'),
            ...this.motionOptions()
        };
    });
    /**
     * Callback to invoke on overlay is shown.
     * @param {AnimationEvent} originalEvent - animation event.
     * @group Emits
     */
    readonly onShow = output<{
        originalEvent: AnimationEvent;
    }>();
    /**
     * Callback to invoke on overlay is hidden.
     * @param {AnimationEvent} originalEvent - animation event.
     * @group Emits
     */
    readonly onHide = output<{
        originalEvent: AnimationEvent;
    }>();

    readonly icon = viewChild(Button, { read: ElementRef });

    readonly clearButtonViewChild = viewChild<Nullable<ElementRef>>('clearBtn');

    readonly _templates = contentChildren(PrimeTemplate);

    _operator = linkedSignal<string>(() => this.operator());

    overlaySubscription = signal<Subscription | undefined>(undefined);

    renderOverlay = signal<boolean>(false);

    /**
     * Custom header template.
     * @group Templates
     */
    readonly headerTemplate = contentChild<TemplateRef<any>>('header', { descendants: false });
    _headerTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('header'));

    /**
     * Custom filter template.
     * @group Templates
     */
    readonly filterTemplate = contentChild<TemplateRef<any>>('filter', { descendants: false });
    _filterTemplate = computed<Nullable<TemplateRef<any>>>(
        () =>
            this._templates()
                .filter((item) => !['header', 'footer', 'filtericon', 'clearfiltericon', 'removeruleicon', 'addruleicon'].includes(item.getType()))
                .at(-1)?.template
    );

    /**
     * Custom footer template.
     * @group Templates
     */
    readonly footerTemplate = contentChild<TemplateRef<any>>('footer', { descendants: false });
    _footerTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('footer'));
    /**
     * Custom filter icon template.
     * @group Templates
     */
    readonly filterIconTemplate = contentChild<TemplateRef<any>>('filtericon', { descendants: false });
    _filterIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('filtericon'));

    /**
     * Custom remove rule button icon template.
     * @group Templates
     */
    readonly removeRuleIconTemplate = contentChild<TemplateRef<any>>('removeruleicon', { descendants: false });
    _removeRuleIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('removeruleicon'));

    /**
     * Custom add rule button icon template.
     * @group Templates
     */
    readonly addRuleIconTemplate = contentChild<TemplateRef<any>>('addruleicon', { descendants: false });
    _addRuleIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('addruleicon'));

    _clearFilterIconTemplate = computed<Nullable<TemplateRef<any>>>(() => this.findTemplate('clearfiltericon'));

    operatorOptions = signal<any[] | undefined>(undefined);

    overlayVisible = signal<boolean | undefined>(undefined);

    overlay = signal<HTMLElement | undefined | null>(undefined);

    scrollHandler = signal<ConnectedOverlayScrollHandler | null | undefined>(undefined);

    documentClickListener = signal<VoidListener>(null);

    documentResizeListener = signal<VoidListener>(null);

    matchModes = signal<SelectItem[] | undefined>(undefined);

    selfClick = signal<boolean | undefined>(undefined);

    overlayEventListener = signal<any>(undefined);

    overlayId = signal<any>(undefined);

    get fieldConstraints(): FilterMetadata[] | undefined | null {
        return this.dataTable._filters() ? <FilterMetadata[]>this.dataTable._filters()[<string>this.field()] : null;
    }

    get showRemoveIcon(): boolean {
        return this.fieldConstraints ? this.fieldConstraints.length > 1 : false;
    }

    showMenuButton = computed<boolean>(() => this.showMenu() && (this.display() === 'row' ? this.type() !== 'boolean' : true));

    isShowOperator = computed<boolean>(() => this.showOperator() && this.type() !== 'boolean');

    get isShowAddConstraint(): boolean | undefined | null {
        return this.showAddButton() && this.type() !== 'boolean' && this.fieldConstraints && this.fieldConstraints.length < this.maxConstraints();
    }

    get showMenuButtonLabel() {
        return this.config.getTranslation(TranslationKeys.SHOW_FILTER_MENU);
    }

    get applyButtonLabel(): string {
        return this.config.getTranslation(TranslationKeys.APPLY);
    }

    get clearButtonLabel(): string {
        return this.config.getTranslation(TranslationKeys.CLEAR);
    }

    get addRuleButtonLabel(): string {
        return this.config.getTranslation(TranslationKeys.ADD_RULE);
    }

    get removeRuleButtonLabel(): string {
        return this.config.getTranslation(TranslationKeys.REMOVE_RULE);
    }

    get noFilterLabel(): string {
        return this.config.getTranslation(TranslationKeys.NO_FILTER);
    }

    get filterMenuButtonAriaLabel() {
        return this.config?.translation ? (this.overlayVisible() ? this.config?.translation?.aria?.hideFilterMenu : this.config?.translation?.aria?.showFilterMenu) : undefined;
    }

    get removeRuleButtonAriaLabel() {
        return this.config?.translation ? this.config?.translation?.removeRule : undefined;
    }

    get filterOperatorAriaLabel() {
        return this.config?.translation ? this.config?.translation?.aria?.filterOperator : undefined;
    }

    get filterConstraintAriaLabel() {
        return this.config?.translation ? this.config?.translation?.aria?.filterConstraint : undefined;
    }

    dataTable = inject(Table);

    overlayService = inject(OverlayService);

    onInit() {
        this.overlayId.set(UniqueComponentId());
        if (!this.dataTable._filters()[<string>this.field()]) {
            this.initFieldFilterConstraint();
        }

        this.generateMatchModeOptions();
        this.generateOperatorOptions();
    }

    generateMatchModeOptions() {
        this.matchModes.set(
            this.matchModeOptions() ||
                (this.config as any).filterMatchModeOptions[this.type()]?.map((key: any) => {
                    return {
                        label: this.config.getTranslation(key),
                        value: key
                    };
                })
        );
    }

    generateOperatorOptions() {
        this.operatorOptions.set([
            {
                label: this.config.getTranslation(TranslationKeys.MATCH_ALL),
                value: FilterOperator.AND
            },
            {
                label: this.config.getTranslation(TranslationKeys.MATCH_ANY),
                value: FilterOperator.OR
            }
        ]);
    }

    private findTemplate(type: string): TemplateRef<any> | undefined {
        return this._templates()
            .filter((item) => item.getType() === type)
            .at(-1)?.template;
    }

    initFieldFilterConstraint() {
        let defaultMatchMode = this.getDefaultMatchMode();
        this.dataTable._filters.set({
            ...this.dataTable._filters(),
            [<string>this.field()]:
                this.display() == 'row'
                    ? { value: null, matchMode: defaultMatchMode }
                    : [
                          {
                              value: null,
                              matchMode: defaultMatchMode,
                              operator: this._operator()
                          }
                      ]
        });
    }

    onMenuMatchModeChange(value: any, filterMeta: FilterMetadata) {
        filterMeta.matchMode = value;

        if (!this.showApplyButton()) {
            this.dataTable._filter();
        }
    }

    onRowMatchModeChange(matchMode: string) {
        const fieldFilter = <FilterMetadata>this.dataTable._filters()[<string>this.field()];
        fieldFilter.matchMode = matchMode;

        if (fieldFilter.value) {
            this.dataTable._filter();
        }

        this.hide();
    }

    onRowMatchModeKeyDown(event: KeyboardEvent) {
        let item = <HTMLLIElement>event.target;

        switch (event.key) {
            case 'ArrowDown':
                var nextItem = this.findNextItem(item);
                if (nextItem) {
                    item.removeAttribute('tabindex');
                    nextItem.tabIndex = '0';
                    nextItem.focus();
                }

                event.preventDefault();
                break;

            case 'ArrowUp':
                var prevItem = this.findPrevItem(item);
                if (prevItem) {
                    item.removeAttribute('tabindex');
                    prevItem.tabIndex = '0';
                    prevItem.focus();
                }

                event.preventDefault();
                break;
        }
    }

    onRowClearItemClick() {
        this.clearFilter();
        this.hide();
    }

    isRowMatchModeSelected(matchMode: string) {
        return (<FilterMetadata>this.dataTable._filters()[<string>this.field()]).matchMode === matchMode;
    }

    addConstraint() {
        (<FilterMetadata[]>this.dataTable._filters()[<string>this.field()]).push({
            value: null,
            matchMode: this.getDefaultMatchMode(),
            operator: this.getDefaultOperator()
        });
        DomHandler.focus(this.clearButtonViewChild()?.nativeElement);
    }

    removeConstraint(filterMeta: FilterMetadata) {
        this.dataTable._filters.set({ ...this.dataTable._filters(), [<string>this.field()]: (<FilterMetadata[]>this.dataTable._filters()[<string>this.field()]).filter((meta) => meta !== filterMeta) });
        if (!this.showApplyButton()) {
            this.dataTable._filter();
        }
        DomHandler.focus(this.clearButtonViewChild()?.nativeElement);
    }

    onOperatorChange(value: any) {
        (<FilterMetadata[]>this.dataTable._filters()[<string>this.field()]).forEach((filterMeta) => {
            filterMeta.operator = value;
            this._operator.set(value);
        });

        if (!this.showApplyButton()) {
            this.dataTable._filter();
        }
    }

    toggleMenu(event: Event) {
        if (this.overlayVisible()) {
            this.hide();
        } else {
            this.show();
        }
        event.stopPropagation();
    }

    onToggleButtonKeyDown(event: KeyboardEvent) {
        switch (event.key) {
            case 'Escape':
            case 'Tab':
                this.hide();
                break;

            case 'ArrowDown':
                if (this.overlayVisible()) {
                    let focusable = DomHandler.getFocusableElements(<HTMLElement>this.overlay());
                    if (focusable) {
                        focusable[0].focus();
                    }
                    event.preventDefault();
                } else if (event.altKey) {
                    this.show();
                    event.preventDefault();
                }
                break;
            case 'Enter':
                this.toggleMenu(event);
                event.preventDefault();
                break;
        }
    }

    onEscape() {
        this.hide();
        this.icon()?.nativeElement.focus();
    }

    findNextItem(item: HTMLLIElement): any {
        let nextItem = <HTMLLIElement>item.nextElementSibling;

        if (nextItem) return find(nextItem, '[data-pc-section="filterconstraintseparator"]') ? this.findNextItem(nextItem) : nextItem;
        else return item.parentElement?.firstElementChild;
    }

    findPrevItem(item: HTMLLIElement): any {
        let prevItem = <HTMLLIElement>item.previousElementSibling;

        if (prevItem) return find(prevItem, '[data-pc-section="filterconstraintseparator"]') ? this.findPrevItem(prevItem) : prevItem;
        else return item.parentElement?.lastElementChild;
    }

    onContentClick() {
        this.selfClick.set(true);
    }

    onOverlayBeforeEnter(event: MotionEvent) {
        this.overlay.set(event.element as HTMLElement);
        if (this.overlay() && this.overlay()!.parentElement !== this.document.body) {
            const buttonEl = <HTMLButtonElement>findSingle(this.el.nativeElement, '[data-pc-name="pccolumnfilterbutton"]');
            appendChild(this.document.body, this.overlay()!);
            addStyle(this.overlay()!, { position: 'absolute', top: '0' });
            absolutePosition(this.overlay()!, buttonEl);
            ZIndexUtils.set('overlay', this.overlay(), this.config.zIndex.overlay);
        }

        this.bindDocumentClickListener();
        this.bindDocumentResizeListener();
        this.bindScrollListener();

        this.overlayEventListener.set((e: any) => {
            if (this.overlay() && this.overlay()!.contains(e.target)) {
                this.selfClick.set(true);
            }
        });

        this.overlaySubscription.set(this.overlayService.clickObservable.subscribe(this.overlayEventListener()));

        this.onShow.emit({ originalEvent: event as any });
        this.focusOnFirstElement();
    }

    onOverlayAnimationAfterLeave(event: MotionEvent) {
        this.restoreOverlayAppend();
        ZIndexUtils.clear(this.overlay());
        this.onOverlayHide();
        this.renderOverlay.set(false);
        if (this.overlaySubscription()) {
            this.overlaySubscription()!.unsubscribe();
        }

        this.onHide.emit({ originalEvent: event as any });
    }

    restoreOverlayAppend() {
        if (this.overlay()) {
            this.el.nativeElement.appendChild(this.overlay()!);
        }
    }

    focusOnFirstElement() {
        if (this.overlay()) {
            DomHandler.focus(DomHandler.getFirstFocusableElement(this.overlay(), ''));
        }
    }

    getDefaultMatchMode(): string {
        if (this.matchMode()) {
            return this.matchMode()!;
        } else {
            if (this.type() === 'text') return FilterMatchMode.STARTS_WITH;
            else if (this.type() === 'numeric') return FilterMatchMode.EQUALS;
            else if (this.type() === 'date') return FilterMatchMode.DATE_IS;
            else return FilterMatchMode.CONTAINS;
        }
    }

    getDefaultOperator(): string | undefined {
        return this.dataTable._filters() ? (<FilterMetadata[]>this.dataTable._filters()[<string>(<string>this.field())])[0].operator : this._operator();
    }

    hasRowFilter() {
        return this.dataTable._filters()[<string>this.field()] && !this.dataTable.isFilterBlank((<FilterMetadata>this.dataTable._filters()[<string>this.field()]).value);
    }

    get hasFilter(): boolean {
        let fieldFilter = this.dataTable._filters()[<string>this.field()];
        if (fieldFilter) {
            if (Array.isArray(fieldFilter)) return !this.dataTable.isFilterBlank((<FilterMetadata[]>fieldFilter)[0].value);
            else return !this.dataTable.isFilterBlank(fieldFilter.value);
        }

        return false;
    }

    isOutsideClicked(event: any): boolean {
        const icon = this.icon();
        return !(
            findSingle((this.overlay() as HTMLElement).nextElementSibling!, '[data-pc-section="filteroverlay"]') ||
            findSingle((this.overlay() as HTMLElement).nextElementSibling!, '[data-pc-name="popover"]') ||
            this.overlay()?.isSameNode(event.target) ||
            this.overlay()?.contains(event.target) ||
            icon?.nativeElement.isSameNode(event.target) ||
            icon?.nativeElement.contains(event.target) ||
            findSingle(event.target, '[data-pc-name="pcaddrulebuttonlabel"]') ||
            findSingle(event.target.parentElement, '[data-pc-name="pcaddrulebuttonlabel"]') ||
            findSingle(event.target, '[data-pc-name="pcfilterremoverulebutton"]') ||
            findSingle(event.target.parentElement, '[data-pc-name="pcfilterremoverulebutton"]')
        );
    }

    bindDocumentClickListener() {
        if (!this.documentClickListener()) {
            const documentTarget: any = this.el ? this.el.nativeElement.ownerDocument : 'document';

            this.documentClickListener.set(
                this.renderer.listen(documentTarget, 'mousedown', (event) => {
                    const dialogElements = document.querySelectorAll('[role="dialog"]');
                    const targetIsColumnFilterMenuButton = event.target.closest('[data-pc-name="pccolumnfilterbutton"]');
                    if (this.overlayVisible() && this.isOutsideClicked(event) && (targetIsColumnFilterMenuButton || dialogElements?.length <= 1)) {
                        this.hide();
                    }

                    this.selfClick.set(false);
                })
            );
        }
    }

    unbindDocumentClickListener() {
        if (this.documentClickListener()) {
            this.documentClickListener()?.();
            this.documentClickListener.set(null);
            this.selfClick.set(false);
        }
    }

    bindDocumentResizeListener() {
        if (!this.documentResizeListener()) {
            this.documentResizeListener.set(
                this.renderer.listen(this.document.defaultView, 'resize', (event) => {
                    if (this.overlayVisible() && !DomHandler.isTouchDevice()) {
                        this.hide();
                    }
                })
            );
        }
    }

    unbindDocumentResizeListener() {
        if (this.documentResizeListener()) {
            this.documentResizeListener()?.();
            this.documentResizeListener.set(null);
        }
    }

    bindScrollListener() {
        if (!this.scrollHandler()) {
            this.scrollHandler.set(
                new ConnectedOverlayScrollHandler(this.icon()?.nativeElement, () => {
                    if (this.overlayVisible()) {
                        this.hide();
                    }
                })
            );
        }

        this.scrollHandler()!.bindScrollListener();
    }

    unbindScrollListener() {
        if (this.scrollHandler()) {
            this.scrollHandler()!.unbindScrollListener();
        }
    }

    show() {
        this.renderOverlay.set(true);
        this.overlayVisible.set(true);
    }

    hide() {
        this.overlayVisible.set(false);
    }

    onOverlayHide() {
        this.unbindDocumentClickListener();
        this.unbindDocumentResizeListener();
        this.unbindScrollListener();
        this.overlay.set(null);
    }

    clearFilter() {
        this.initFieldFilterConstraint();
        this.dataTable._filter();
        if (this.hideOnClear()) this.hide();
    }

    applyFilter() {
        this.dataTable._filter();
        this.hide();
    }

    onDestroy() {
        if (this.overlay()) {
            this.restoreOverlayAppend();
            ZIndexUtils.clear(this.overlay());
            this.onOverlayHide();
        }

        if (this.overlaySubscription()) {
            this.overlaySubscription()!.unsubscribe();
        }
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'p-columnFilterFormElement',
    standalone: false,
    template: `
        @if (filterTemplate()) {
            <ng-container
                *ngTemplateOutlet="
                    filterTemplate();
                    context: {
                        $implicit: filterConstraint().value,
                        filterCallback: filterCallback,
                        type: type(),
                        field: field(),
                        filterConstraint: filterConstraint(),
                        placeholder: placeholder(),
                        minFractionDigits: minFractionDigits(),
                        maxFractionDigits: maxFractionDigits(),
                        prefix: prefix(),
                        suffix: suffix(),
                        locale: locale(),
                        localeMatcher: localeMatcher(),
                        currency: currency(),
                        currencyDisplay: currencyDisplay(),
                        useGrouping: useGrouping(),
                        showButtons: showButtons
                    }
                "
            ></ng-container>
        } @else {
            @switch (type()) {
                @case ('text') {
                    <input
                        type="text"
                        [ariaLabel]="ariaLabel()"
                        pInputText
                        [pt]="ptm('pcFilterInputText')"
                        [value]="filterConstraint()?.value"
                        (input)="onModelChange($event.target.value)"
                        (keydown.enter)="onTextInputEnterKeyDown($event)"
                        [attr.placeholder]="placeholder()"
                        [unstyled]="unstyled()"
                    />
                }
                @case ('numeric') {
                    <p-inputNumber
                        [ngModel]="filterConstraint()?.value"
                        [ngModelOptions]="{ standalone: true }"
                        (ngModelChange)="onModelChange($event)"
                        (onKeyDown)="onNumericInputKeyDown($event)"
                        [showButtons]="showButtons"
                        [minFractionDigits]="minFractionDigits()"
                        [maxFractionDigits]="maxFractionDigits()"
                        [ariaLabel]="ariaLabel()"
                        [prefix]="prefix()"
                        [suffix]="suffix()"
                        [placeholder]="placeholder()"
                        [mode]="currency() ? 'currency' : 'decimal'"
                        [locale]="locale()"
                        [localeMatcher]="localeMatcher()"
                        [currency]="currency()"
                        [currencyDisplay]="currencyDisplay()"
                        [useGrouping]="useGrouping()"
                        [pt]="ptm('pcFilterInputNumber')"
                        [unstyled]="unstyled()"
                    ></p-inputNumber>
                }
                @case ('boolean') {
                    <p-checkbox
                        [pt]="ptm('pcFilterCheckbox')"
                        [indeterminate]="filterConstraint()?.value === null"
                        [binary]="true"
                        [ngModel]="filterConstraint()?.value"
                        [ngModelOptions]="{ standalone: true }"
                        (ngModelChange)="onModelChange($event)"
                        [unstyled]="unstyled()"
                    />
                }
                @case ('date') {
                    <p-datepicker
                        [pt]="ptm('pcFilterDatePicker')"
                        [ariaLabel]="ariaLabel()"
                        [placeholder]="placeholder()"
                        [ngModel]="filterConstraint()?.value"
                        [ngModelOptions]="{ standalone: true }"
                        (ngModelChange)="onModelChange($event)"
                        appendTo="body"
                        [unstyled]="unstyled()"
                    ></p-datepicker>
                }
            }
        }
    `,
    providers: [TableStyle],
    encapsulation: ViewEncapsulation.None,
    hostDirectives: [Bind]
})
export class ColumnFilterFormElement extends BaseComponent<ColumnFilterPassThrough> {
    dataTable = inject(Table);
    private colFilter = inject(ColumnFilter);

    hostName = 'Table';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(TableStyle);

    constructor() {
        super();

        this.bindDirectiveInstance.setAttrsSource(() => this.ptm('columnFilterFormElement'));
    }

    field = input<string | undefined>(undefined);

    type = input<string | undefined>(undefined);

    filterConstraint = input<FilterMetadata | undefined>(undefined);

    filterTemplate = input<Nullable<TemplateRef<any>>>(undefined);

    placeholder = input<string | undefined>(undefined);

    minFractionDigits = input<number | undefined, unknown>(undefined, { transform: optionalNumberAttribute });

    maxFractionDigits = input<number | undefined, unknown>(undefined, { transform: optionalNumberAttribute });

    prefix = input<string | undefined>(undefined);

    suffix = input<string | undefined>(undefined);

    locale = input<string | undefined>(undefined);

    localeMatcher = input<string | undefined>(undefined);

    currency = input<string | undefined>(undefined);

    currencyDisplay = input<string | undefined>(undefined);

    useGrouping = input<boolean, unknown>(true, { transform: booleanAttribute });

    ariaLabel = input<string | undefined>(undefined);

    filterOn = input<string | undefined>(undefined);

    get showButtons(): boolean {
        return this.colFilter.showButtons();
    }

    filterCallback = (value: any) => {
        (<any>this.filterConstraint()).value = value;
        this.dataTable._filter();
    };

    onModelChange(value: any) {
        (<any>this.filterConstraint()).value = value;

        if (this.type() === 'date' || this.type() === 'boolean' || ((this.type() === 'text' || this.type() === 'numeric') && this.filterOn() === 'input') || !value) {
            this.dataTable._filter();
        }
    }

    onTextInputEnterKeyDown(event: KeyboardEvent) {
        this.dataTable._filter();
        event.preventDefault();
    }

    onNumericInputKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter') {
            this.dataTable._filter();
            event.preventDefault();
        }
    }
}

@NgModule({
    imports: [
        CommonModule,
        PaginatorModule,
        InputTextModule,
        SelectModule,
        FormsModule,
        ButtonModule,
        SelectButtonModule,
        DatePickerModule,
        InputNumberModule,
        BadgeModule,
        CheckboxModule,
        ScrollerModule,
        ArrowDownIcon,
        ArrowUpIcon,
        SpinnerIcon,
        SortAltIcon,
        SortAmountUpAltIcon,
        SortAmountDownIcon,
        FilterIcon,
        FilterFillIcon,
        FilterSlashIcon,
        PlusIcon,
        TrashIcon,
        RadioButtonModule,
        BindModule,
        MotionModule
    ],
    exports: [
        Table,
        SharedModule,
        SortableColumn,
        FrozenColumn,
        RowGroupHeader,
        SelectableRow,
        RowToggler,
        ContextMenuRow,
        ResizableColumn,
        ReorderableColumn,
        EditableColumn,
        CellEditor,
        SortIcon,
        TableRadioButton,
        TableCheckbox,
        TableHeaderCheckbox,
        ReorderableRowHandle,
        ReorderableRow,
        SelectableRowDblClick,
        EditableRow,
        InitEditableRow,
        SaveEditableRow,
        CancelEditableRow,
        ColumnFilter,
        ColumnFilterFormElement,
        ScrollerModule
    ],
    declarations: [
        Table,
        SortableColumn,
        FrozenColumn,
        RowGroupHeader,
        SelectableRow,
        RowToggler,
        ContextMenuRow,
        ResizableColumn,
        ReorderableColumn,
        EditableColumn,
        CellEditor,
        TableBody,
        SortIcon,
        TableRadioButton,
        TableCheckbox,
        TableHeaderCheckbox,
        ReorderableRowHandle,
        ReorderableRow,
        SelectableRowDblClick,
        EditableRow,
        InitEditableRow,
        SaveEditableRow,
        CancelEditableRow,
        ColumnFilter,
        ColumnFilterFormElement
    ],
    providers: [TableStyle]
})
export class TableModule {}

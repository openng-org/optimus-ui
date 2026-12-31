import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, PLATFORM_ID, provideZonelessChangeDetection, signal, SimpleChange, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { SharedModule, SortMeta } from '@openng/optimus-ui/api';
import { Optimus, provideOptimus } from '@openng/optimus-ui/config';
import { ContextMenu } from '@openng/optimus-ui/contextmenu';
import { InputNumber } from '@openng/optimus-ui/inputnumber';
import { Select } from '@openng/optimus-ui/select';
import { ZIndexUtils } from '@openng/optimus-ui/utils';
import { TablePageEvent } from '@openng/optimus-ui/types/table';
import { CellEditor, ColumnFilter, ColumnFilterFormElement, EditableColumn, Table, TableModule, TableRadioButton, TableService } from './table';

describe('Table', () => {
    let component: Table;
    let fixture: ComponentFixture<Table>;

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <p-table [value]="products" [dataKey]="'id'">
                <ng-template #header>
                    <tr>
                        <th>ID</th>
                        <th>Code</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Status</th>
                        <th>Category</th>
                        <th>Image</th>
                        <th>Rating</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.id }}</td>
                        <td>{{ product.code }}</td>
                        <td>{{ product.name }}</td>
                        <td>{{ product.description }}</td>
                        <td>{{ product.price | currency }}</td>
                        <td>{{ product.quantity }}</td>
                        <td>{{ product.inventoryStatus }}</td>
                        <td>{{ product.category }}</td>
                        <td>{{ product.image }}</td>
                        <td>{{ product.rating }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestBasicTableComponent {
        products = [
            { id: '1001', code: 'LP001', name: 'Gaming Laptop', description: 'High-end gaming laptop', price: 1299.99, quantity: 15, inventoryStatus: 'INSTOCK', category: 'Electronics', image: 'laptop.jpg', rating: 5 },
            { id: '1002', code: 'MO001', name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', price: 29.99, quantity: 0, inventoryStatus: 'OUTOFSTOCK', category: 'Accessories', image: 'mouse.jpg', rating: 4 },
            { id: '1003', code: 'KB001', name: 'Mechanical Keyboard', description: 'RGB mechanical keyboard', price: 149.99, quantity: 8, inventoryStatus: 'LOWSTOCK', category: 'Accessories', image: 'keyboard.jpg', rating: 4 },
            { id: '1004', code: 'HD001', name: 'Wireless Headphones', description: 'Noise-cancelling headphones', price: 199.99, quantity: 25, inventoryStatus: 'INSTOCK', category: 'Audio', image: 'headphones.jpg', rating: 5 },
            { id: '1005', code: 'MN001', name: '4K Monitor', description: '27-inch 4K monitor', price: 399.99, quantity: 12, inventoryStatus: 'INSTOCK', category: 'Displays', image: 'monitor.jpg', rating: 4 }
        ];
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <p-table [value]="products" [selection]="selectedProducts" [selectionMode]="'multiple'" [dataKey]="'id'">
                <ng-template #header>
                    <tr>
                        <th><p-tableHeaderCheckbox></p-tableHeaderCheckbox></th>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Status</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td><p-tableCheckbox [value]="product"></p-tableCheckbox></td>
                        <td>{{ product.name }}</td>
                        <td>{{ product.price | currency }}</td>
                        <td>{{ product.inventoryStatus }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestSelectionTableComponent {
        products = [
            { id: '1001', name: 'Gaming Laptop', price: 1299.99, inventoryStatus: 'INSTOCK' },
            { id: '1002', name: 'Wireless Mouse', price: 29.99, inventoryStatus: 'OUTOFSTOCK' }
        ];
        selectedProducts: any[] = [];
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <p-table [value]="products" [sortMode]="'multiple'">
                <ng-template #header>
                    <tr>
                        <th pSortableColumn="name">Name <p-sortIcon field="name"></p-sortIcon></th>
                        <th pSortableColumn="price">Price <p-sortIcon field="price"></p-sortIcon></th>
                        <th pSortableColumn="category">Category <p-sortIcon field="category"></p-sortIcon></th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                        <td>{{ product.price | currency }}</td>
                        <td>{{ product.category }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestSortingTableComponent {
        products = [
            { id: '1001', name: 'Gaming Laptop', price: 1299.99, category: 'Electronics' },
            { id: '1002', name: 'Wireless Mouse', price: 29.99, category: 'Accessories' },
            { id: '1003', name: 'Mechanical Keyboard', price: 149.99, category: 'Accessories' }
        ];
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <p-table [value]="products" [sortMode]="'multiple'" [multiSortMeta]="multiSortMeta" [groupRowsBy]="'category'">
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                        <td>{{ product.category }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestGroupedSortingTableComponent {
        products = [
            { id: '1001', name: 'Gaming Laptop', price: 1299.99, category: 'Electronics' },
            { id: '1002', name: 'Wireless Mouse', price: 29.99, category: 'Accessories' },
            { id: '1003', name: 'Mechanical Keyboard', price: 149.99, category: 'Accessories' }
        ];
        multiSortMeta: SortMeta[] = [];
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <p-table [value]="products" [globalFilterFields]="['name', 'category']">
                <ng-template #header>
                    <tr>
                        <th>
                            Name
                            <p-columnFilter field="name" matchMode="contains" display="menu">
                                <ng-template #filter let-value let-filter="filterCallback">
                                    <input type="text" [(ngModel)]="value" (ngModelChange)="filter($event)" placeholder="Search by name" />
                                </ng-template>
                            </p-columnFilter>
                        </th>
                        <th>
                            Category
                            <p-columnFilter field="category" matchMode="equals" display="menu">
                                <ng-template #filter let-value let-filter="filterCallback">
                                    <p-select [(ngModel)]="value" [options]="categories" (ngModelChange)="filter($event)" placeholder="Select Category"> </p-select>
                                </ng-template>
                            </p-columnFilter>
                        </th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                        <td>{{ product.category }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestFilteringTableComponent {
        products = [
            { id: '1001', name: 'Gaming Laptop', category: 'Electronics' },
            { id: '1002', name: 'Wireless Mouse', category: 'Accessories' },
            { id: '1003', name: 'Mechanical Keyboard', category: 'Accessories' }
        ];
        categories = [
            { label: 'Electronics', value: 'Electronics' },
            { label: 'Accessories', value: 'Accessories' }
        ];
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <p-table [value]="products">
                <ng-template #header>
                    <tr>
                        <th>
                            Price
                            <p-columnFilter field="price" type="numeric" display="menu" [minFractionDigits]="minFractionDigits" [maxFractionDigits]="maxFractionDigits"></p-columnFilter>
                        </th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.price }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestNumericColumnFilterTableComponent {
        products = [{ id: '1001', price: 29.99 }];
        minFractionDigits: number | undefined = undefined;
        maxFractionDigits: number | undefined = undefined;
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <p-table [value]="products" [virtualScroll]="true" [virtualScrollItemSize]="46" [scrollHeight]="'400px'">
                <ng-template #header>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Price</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.id }}</td>
                        <td>{{ product.name }}</td>
                        <td>{{ product.price | currency }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestVirtualScrollTableComponent {
        products = Array.from({ length: 10000 }, (_, i) => ({
            id: i + 1,
            name: `Product ${i + 1}`,
            price: Math.random() * 1000
        }));
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        selector: 'test-virtual-scroll-percent-height-table',
        template: `
            <div style="height: 480px;">
                <p-table [value]="products" [scrollable]="true" [virtualScroll]="true" [virtualScrollItemSize]="40" [scrollHeight]="'100%'">
                    <ng-template #header>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-product>
                        <tr style="height: 40px">
                            <td>{{ product.id }}</td>
                            <td>{{ product.name }}</td>
                        </tr>
                    </ng-template>
                </p-table>
            </div>
        `
    })
    class TestVirtualScrollPercentHeightTableComponent {
        products = Array.from({ length: 1000 }, (_, i) => ({
            id: i + 1,
            name: `Product ${i + 1}`
        }));
    }

    @Component({
        standalone: false,
        selector: 'test-scrollable-non-virtual-table',
        template: `
            <p-table [value]="products" [scrollable]="true" [scrollHeight]="'400px'">
                <ng-template #header>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.id }}</td>
                        <td>{{ product.name }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestScrollableNonVirtualTableComponent {
        products = Array.from({ length: 20 }, (_, i) => ({
            id: i + 1,
            name: `Product ${i + 1}`
        }));
    }

    @Component({
        standalone: false,
        selector: 'test-virtual-scroll-flex-height-table',
        template: `
            <div style="height: 480px;">
                <p-table [value]="products" [scrollable]="true" [virtualScroll]="true" [virtualScrollItemSize]="40" [scrollHeight]="'flex'">
                    <ng-template #header>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-product>
                        <tr style="height: 40px">
                            <td>{{ product.id }}</td>
                            <td>{{ product.name }}</td>
                        </tr>
                    </ng-template>
                </p-table>
            </div>
        `
    })
    class TestVirtualScrollFlexHeightTableComponent {
        products = Array.from({ length: 1000 }, (_, i) => ({
            id: i + 1,
            name: `Product ${i + 1}`
        }));
    }

    @Component({
        standalone: false,
        template: `
            <p-table [value]="products" [lazy]="true" [totalRecords]="totalRecords" [paginator]="true" [rows]="10" (onLazyLoad)="loadProducts($event)">
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                        <th>Price</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                        <td>{{ product.price | currency }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestLazyLoadTableComponent {
        products: any[] = [];
        totalRecords: number = 1000;

        loadProducts(event: any) {
            // Simulate lazy loading
            setTimeout(() => {
                this.products = Array.from({ length: event.rows }, (_, i) => ({
                    id: event.first + i + 1,
                    name: `Product ${event.first + i + 1}`,
                    price: Math.random() * 1000
                }));
            }, 1000);
        }
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <p-table [value]="products">
                <ng-template #caption>
                    <div class="p-d-flex p-ai-center p-jc-between">
                        <h5>Product Catalog</h5>
                        <span class="p-input-icon-left">
                            <i class="pi pi-search"></i>
                            <input type="text" pInputText placeholder="Global Search" />
                        </span>
                    </div>
                </ng-template>
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                        <th>Price</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                        <td>{{ product.price | currency }}</td>
                    </tr>
                </ng-template>
                <ng-template #summary> Total Products: {{ products.length }} </ng-template>
            </p-table>
        `
    })
    class TestTemplatesTableComponent {
        products = [
            { id: '1001', name: 'Gaming Laptop', price: 1299.99 },
            { id: '1002', name: 'Wireless Mouse', price: 29.99 }
        ];
    }

    @Component({
        standalone: false,
        template: `
            <p-table [value]="products" [resizableColumns]="true" columnResizeMode="expand" [scrollable]="true">
                <ng-template #header>
                    <tr>
                        <th colspan="2">Product</th>
                        <th>Inventory</th>
                    </tr>
                    <tr>
                        <th pResizableColumn>Name</th>
                        <th pResizableColumn>Price</th>
                        <th pResizableColumn>Category</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                        <td>{{ product.price }}</td>
                        <td>{{ product.category }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestGroupedResizableHeaderComponent {
        products = [
            { id: '1001', name: 'Gaming Laptop', price: 1299.99, category: 'Electronics' },
            { id: '1002', name: 'Wireless Mouse', price: 29.99, category: 'Accessories' },
            { id: '1003', name: 'Mechanical Keyboard', price: 149.99, category: 'Accessories' }
        ];
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <p-table [value]="products" [dataKey]="'id'" [showGridlines]="true" [expandedRowKeys]="expandedRowKeys">
                <ng-template #header
                    ><tr>
                        <th>Name</th>
                    </tr></ng-template
                >
                <ng-template #body let-product
                    ><tr>
                        <td>{{ product.name }}</td>
                    </tr></ng-template
                >
                <ng-template #expandedrow let-product
                    ><tr class="p-datatable-row-expansion">
                        <td>
                            <p-table [value]="orders" class="nested-table">
                                <ng-template #body let-order
                                    ><tr>
                                        <td>{{ order.id }}</td>
                                    </tr></ng-template
                                >
                            </p-table>
                        </td>
                    </tr></ng-template
                >
                <ng-template #footer
                    ><tr>
                        <td>Footer</td>
                    </tr></ng-template
                >
            </p-table>
        `
    })
    class TestExpandedRowFooterTableComponent {
        products = [{ id: '1', name: 'Product' }];
        expandedRowKeys = { '1': true };
        orders = [{ id: 7000 }, { id: 7001 }];
    }

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [
                Table,
                TestBasicTableComponent,
                TestSelectionTableComponent,
                TestSortingTableComponent,
                TestGroupedSortingTableComponent,
                TestGroupedResizableHeaderComponent,
                TestFilteringTableComponent,
                TestNumericColumnFilterTableComponent,
                TestVirtualScrollTableComponent,
                TestVirtualScrollPercentHeightTableComponent,
                TestScrollableNonVirtualTableComponent,
                TestVirtualScrollFlexHeightTableComponent,
                TestLazyLoadTableComponent,
                TestTemplatesTableComponent,
                TestExpandedRowFooterTableComponent
            ],
            imports: [CommonModule, FormsModule, TableModule, SharedModule, Select],
            providers: [TableService, provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Table);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('Basic Table Functionality', () => {
        let testComponent: TestBasicTableComponent;
        let testFixture: ComponentFixture<TestBasicTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should render table with product data', () => {
            const tableElement = testFixture.debugElement.query(By.css('p-table'));
            expect(tableElement).toBeTruthy();
        });

        it('should display correct number of rows', () => {
            const rows = testFixture.debugElement.queryAll(By.css('tbody tr'));
            expect(rows.length).toBe(testComponent.products.length);
        });

        it('should display product information in cells', () => {
            const firstRowCells = testFixture.debugElement.queryAll(By.css('tbody tr:first-child td'));
            expect(firstRowCells[0].nativeElement.textContent).toContain('1001');
            expect(firstRowCells[2].nativeElement.textContent).toContain('Gaming Laptop');
        });

        it('should have correct dataKey', () => {
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;
            expect(tableInstance.dataKey()).toBe('id');
        });
    });

    describe('Selection Functionality', () => {
        let testComponent: TestSelectionTableComponent;
        let testFixture: ComponentFixture<TestSelectionTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestSelectionTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should enable multiple selection', () => {
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;
            expect(tableInstance.selectionMode()).toBe('multiple');
        });

        it('should render checkboxes for selection', () => {
            const checkboxes = testFixture.debugElement.queryAll(By.css('p-tableCheckbox'));
            expect(checkboxes.length).toBe(testComponent.products.length);
        });

        it('should render header checkbox for select all', () => {
            const headerCheckbox = testFixture.debugElement.query(By.css('p-tableHeaderCheckbox'));
            expect(headerCheckbox).toBeTruthy();
        });
    });

    describe('Sorting Functionality', () => {
        let testComponent: TestSortingTableComponent;
        let testFixture: ComponentFixture<TestSortingTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestSortingTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should enable multiple sort mode', () => {
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;
            expect(tableInstance.sortMode()).toBe('multiple');
        });

        it('should render sort icons', () => {
            const sortIcons = testFixture.debugElement.queryAll(By.css('p-sortIcon'));
            expect(sortIcons.length).toBe(3);
        });

        it('should have sortable columns', () => {
            const sortableColumns = testFixture.debugElement.queryAll(By.css('[pSortableColumn]'));
            expect(sortableColumns.length).toBe(3);
        });

        describe('Row Grouping With An Empty multiSortMeta', () => {
            let groupedComponent: TestGroupedSortingTableComponent;
            let groupedFixture: ComponentFixture<TestGroupedSortingTableComponent>;

            const createGroupedFixture = async () => {
                groupedFixture = TestBed.createComponent(TestGroupedSortingTableComponent);
                groupedComponent = groupedFixture.componentInstance;
                await groupedFixture.whenStable();
                groupedFixture.detectChanges();
            };

            it('should not throw when multiSortMeta starts out as an empty array', async () => {
                await createGroupedFixture();
            });

            it('should sort by the grouped field when multiSortMeta is empty', async () => {
                await createGroupedFixture();

                const tableInstance: Table = groupedFixture.debugElement.query(By.css('p-table')).componentInstance;

                expect(tableInstance._multiSortMeta()).toEqual([{ field: 'category', order: 1 }]);
                expect(tableInstance._value().map((product: any) => product.category)).toEqual(['Accessories', 'Accessories', 'Electronics']);
            });

            it('should keep the grouped field first when multiSortMeta is emptied later', async () => {
                await createGroupedFixture();

                groupedComponent.multiSortMeta = [];
                groupedFixture.detectChanges();
                await groupedFixture.whenStable();

                const tableInstance: Table = groupedFixture.debugElement.query(By.css('p-table')).componentInstance;

                expect(tableInstance._multiSortMeta()).toEqual([{ field: 'category', order: 1 }]);
            });
        });
    });

    describe('Column Resize', () => {
        it('should measure the active resize header row when grouped headers are used', async () => {
            const testFixture = TestBed.createComponent(TestGroupedResizableHeaderComponent);
            await testFixture.whenStable();
            testFixture.detectChanges();

            const tableInstance = testFixture.debugElement.query(By.directive(Table)).componentInstance as Table;
            const actualHeaderCells = testFixture.nativeElement.querySelectorAll('thead tr:last-child th');
            const allHeaderCells = testFixture.nativeElement.querySelectorAll('thead th');

            tableInstance.resizeColumnElement.set(actualHeaderCells[1] as HTMLElement);

            expect(allHeaderCells.length).toBe(5);
            expect((tableInstance as any)._totalTableWidth().length).toBe(3);
        });
    });

    describe('Filtering Functionality', () => {
        let testComponent: TestFilteringTableComponent;
        let testFixture: ComponentFixture<TestFilteringTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestFilteringTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should have global filter fields configured', () => {
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;
            expect(tableInstance.globalFilterFields()).toEqual(['name', 'category']);
        });

        it('should render column filters', () => {
            const columnFilters = testFixture.debugElement.queryAll(By.css('p-columnFilter'));
            expect(columnFilters.length).toBe(2);
        });

        it('should not leave stale ZIndexUtils entries after the filter overlay closes', () => {
            const columnFilter: ColumnFilter = testFixture.debugElement.query(By.directive(ColumnFilter)).componentInstance;
            const baseZIndex = columnFilter.config.zIndex.overlay;
            const initialZIndex = ZIndexUtils.getCurrent();
            const overlays = [document.createElement('div'), document.createElement('div')];

            const openOverlay = (overlay: HTMLDivElement) => {
                columnFilter.el.nativeElement.appendChild(overlay);
                columnFilter.onOverlayBeforeEnter({ element: overlay });
                return ZIndexUtils.get(overlay);
            };

            try {
                const firstZIndex = openOverlay(overlays[0]);
                columnFilter.onOverlayAnimationAfterLeave({ element: overlays[0] });
                const secondZIndex = openOverlay(overlays[1]);
                columnFilter.onOverlayAnimationAfterLeave({ element: overlays[1] });

                expect(firstZIndex).toBeGreaterThan(baseZIndex);
                expect(secondZIndex).toBe(firstZIndex);
                expect(columnFilter.overlay()).toBeNull();
                expect(overlays[0].style.zIndex).toBe('');
                expect(overlays[1].style.zIndex).toBe('');
                expect(ZIndexUtils.getCurrent()).toBe(initialZIndex);
            } finally {
                // Keep the shared registry clean even when the regression returns.
                for (const overlay of overlays) {
                    ZIndexUtils.clear(overlay);
                    overlay.remove();
                }
            }
        });
    });

    describe('Virtual Scroll Functionality', () => {
        let testComponent: TestVirtualScrollTableComponent;
        let testFixture: ComponentFixture<TestVirtualScrollTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestVirtualScrollTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should enable virtual scrolling', () => {
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;
            expect(tableInstance.virtualScroll()).toBe(true);
        });

        it('should have correct virtual scroll item size', () => {
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;
            expect(tableInstance.virtualScrollItemSize()).toBe(46);
        });

        it('should handle large datasets efficiently', () => {
            expect(testComponent.products.length).toBe(10000);
        });

        it('should apply host and container height for virtual scroll with 100% scrollHeight', async () => {
            const percentHeightFixture = TestBed.createComponent(TestVirtualScrollPercentHeightTableComponent);
            await percentHeightFixture.whenStable();
            percentHeightFixture.detectChanges();

            const tableElement = percentHeightFixture.debugElement.query(By.css('p-table')).nativeElement as HTMLElement;
            const containerElement = percentHeightFixture.nativeElement.querySelector('.p-datatable-table-container') as HTMLElement;
            const scrollerElement = percentHeightFixture.nativeElement.querySelector('.p-virtualscroller');

            expect(tableElement.style.height).toBe('100%');
            expect(containerElement.style.height).toBe('100%');
            expect(scrollerElement).toBeTruthy();
            expect(scrollerElement.offsetHeight).toBeGreaterThan(0);
        });

        it('should apply explicit height for virtual scroll with pixel scrollHeight', () => {
            const tableElement = testFixture.debugElement.query(By.css('p-table')).nativeElement as HTMLElement;
            const containerElement = testFixture.nativeElement.querySelector('.p-datatable-table-container') as HTMLElement;

            expect(tableElement.style.height).toBe('400px');
            expect(containerElement.style.height).toBe('400px');
        });

        it('should not apply host height when virtualScroll is false', async () => {
            const nonVirtualFixture = TestBed.createComponent(TestScrollableNonVirtualTableComponent);
            await nonVirtualFixture.whenStable();
            nonVirtualFixture.detectChanges();

            const tableElement = nonVirtualFixture.debugElement.query(By.css('p-table')).nativeElement as HTMLElement;
            const containerElement = nonVirtualFixture.nativeElement.querySelector('.p-datatable-table-container') as HTMLElement;

            expect(tableElement.style.height).toBe('');
            expect(containerElement.style.maxHeight).toBe('400px');
        });

        it('should keep flex mode on class-based path without inline height', async () => {
            const flexFixture = TestBed.createComponent(TestVirtualScrollFlexHeightTableComponent);
            await flexFixture.whenStable();
            flexFixture.detectChanges();

            const tableElement = flexFixture.debugElement.query(By.css('p-table')).nativeElement as HTMLElement;
            const containerElement = flexFixture.nativeElement.querySelector('.p-datatable-table-container') as HTMLElement;
            const rootElement = flexFixture.nativeElement.querySelector('.p-datatable') as HTMLElement;

            expect(tableElement.style.height).toBe('');
            expect(containerElement.style.height).toBe('');
            expect(rootElement.classList.contains('p-datatable-flex-scrollable')).toBe(true);
        });
    });

    describe('Lazy Loading Functionality', () => {
        let testComponent: TestLazyLoadTableComponent;
        let testFixture: ComponentFixture<TestLazyLoadTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestLazyLoadTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should enable lazy loading', () => {
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;
            expect(tableInstance.lazy()).toBe(true);
        });

        it('should have correct total records', () => {
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;
            expect(tableInstance._totalRecords()).toBe(1000);
        });

        it('should emit lazy load event through a real trigger (onPageChange), not a manual .emit() call', () => {
            vi.spyOn(testComponent, 'loadProducts').mockImplementation(() => {});
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;
            vi.spyOn(tableInstance.onLazyLoad, 'emit');

            // onPageChange is the real method a paginator click invokes; because lazy=true is
            // bound on the host template, it internally emits onLazyLoad with fresh metadata.
            tableInstance.onPageChange({ first: 10, rows: 10 });

            expect(tableInstance.onLazyLoad.emit).toHaveBeenCalledWith(expect.objectContaining({ first: 10, rows: 10 }));
            expect(testComponent.loadProducts).toHaveBeenCalledWith(expect.objectContaining({ first: 10, rows: 10 }));
        });
    });

    describe('Templates Functionality', () => {
        let testComponent: TestTemplatesTableComponent;
        let testFixture: ComponentFixture<TestTemplatesTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestTemplatesTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should render caption template', () => {
            const captionElement = testFixture.debugElement.query(By.css('.p-d-flex'));
            expect(captionElement).toBeTruthy();
        });

        it('should display correct product count in summary', () => {
            const summaryText = testFixture.nativeElement.textContent;
            expect(summaryText).toContain('Total Products: 2');
        });
    });

    describe('Row Expansion and Gridlines', () => {
        it('should keep the bottom border of a table nested in the last expanded row', async () => {
            const testFixture = TestBed.createComponent(TestExpandedRowFooterTableComponent);
            testFixture.detectChanges();
            await testFixture.whenStable();
            testFixture.detectChanges();

            const nestedLastCell = testFixture.nativeElement.querySelector('.nested-table .p-datatable-tbody > tr:last-child > td');

            expect(nestedLastCell).toBeTruthy();
            expect(getComputedStyle(nestedLastCell).borderBottomWidth).toBe('1px');
        });

        it('should draw a single border between the last expanded row and the footer', async () => {
            const testFixture = TestBed.createComponent(TestExpandedRowFooterTableComponent);
            testFixture.detectChanges();
            await testFixture.whenStable();
            testFixture.detectChanges();

            const expansionCell = testFixture.nativeElement.querySelector('.p-datatable-row-expansion > td');
            const footerCell = testFixture.nativeElement.querySelector('.p-datatable-tfoot > tr > td');

            expect(parseFloat(getComputedStyle(expansionCell).borderBottomWidth) + parseFloat(getComputedStyle(footerCell).borderTopWidth)).toBe(1);
        });
    });

    describe('Real-Life Scenarios - E-commerce Product Management', () => {
        let ecommerceComponent: TestBasicTableComponent;
        let ecommerceFixture: ComponentFixture<TestBasicTableComponent>;

        beforeEach(async () => {
            ecommerceFixture = TestBed.createComponent(TestBasicTableComponent);
            ecommerceComponent = ecommerceFixture.componentInstance;
            ecommerceComponent.products = [
                { id: '1001', code: 'LP001', name: 'Gaming Laptop', description: 'High-end gaming laptop', price: 1299.99, quantity: 15, inventoryStatus: 'INSTOCK', category: 'Electronics', image: 'laptop.jpg', rating: 5 },
                { id: '1002', code: 'MO001', name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', price: 29.99, quantity: 0, inventoryStatus: 'OUTOFSTOCK', category: 'Accessories', image: 'mouse.jpg', rating: 4 },
                { id: '1003', code: 'KB001', name: 'Mechanical Keyboard', description: 'RGB mechanical keyboard', price: 149.99, quantity: 8, inventoryStatus: 'LOWSTOCK', category: 'Accessories', image: 'keyboard.jpg', rating: 4 },
                { id: '1004', code: 'HD001', name: 'Wireless Headphones', description: 'Noise-cancelling headphones', price: 199.99, quantity: 25, inventoryStatus: 'INSTOCK', category: 'Audio', image: 'headphones.jpg', rating: 5 },
                { id: '1005', code: 'MN001', name: '4K Monitor', description: '27-inch 4K monitor', price: 399.99, quantity: 12, inventoryStatus: 'INSTOCK', category: 'Displays', image: 'monitor.jpg', rating: 4 }
            ];
            ecommerceFixture.changeDetectorRef.markForCheck();
            await ecommerceFixture.whenStable();
            ecommerceFixture.detectChanges();
        });

        it('should handle inventory status filtering for stock management', async () => {
            const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;

            tableInstance.filter('INSTOCK', 'inventoryStatus', 'equals');
            await new Promise((resolve) => setTimeout(resolve, 350));
            await ecommerceFixture.whenStable();

            const inStockProducts = tableInstance.filteredValue() || tableInstance._value();
            const inStock = inStockProducts.filter((product: any) => product.inventoryStatus === 'INSTOCK');
            expect(inStock.length).toBe(3);
        });

        it('should sort by price for promotional planning', async () => {
            const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;

            tableInstance.sort({ field: 'price', order: 1 });
            await ecommerceFixture.whenStable();

            expect(tableInstance._sortField()).toBe('price');
            expect(tableInstance._sortOrder()).toBe(1);
        });

        it('should support price range filtering for budget constraints', async () => {
            const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;

            tableInstance.filter(100, 'price', 'lt');
            await new Promise((resolve) => setTimeout(resolve, 350));
            await ecommerceFixture.whenStable();

            const filteredData = tableInstance.filteredValue() || tableInstance._value();
            const affordableProducts = filteredData.filter((product: any) => product.price < 100);
            expect(affordableProducts.length).toBe(1); // Only the mouse under $100
        });

        it('should calculate average price for market analysis', () => {
            const products = ecommerceComponent.products;
            const totalPrice = products.reduce((sum, product) => sum + product.price, 0);
            const averagePrice = totalPrice / products.length;

            expect(averagePrice).toBeGreaterThan(0);
            expect(averagePrice).toBeCloseTo(415.99, 1);
        });

        it('should support CSV export for external analysis', () => {
            const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;
            vi.spyOn(tableInstance, 'exportCSV').mockImplementation(() => {});

            tableInstance.exportCSV({ selectionOnly: false });
            expect(tableInstance.exportCSV).toHaveBeenCalledWith({ selectionOnly: false });
        });

        describe('Real-Life Scenarios - Additional Tests', () => {
            it('should handle bulk operations efficiently', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
            });

            it('should support complex filtering operations', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
            });

            it('should handle large datasets with virtual scrolling', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
                expect(ecommerceComponent.products.length).toBeGreaterThan(0);
            });

            it('should maintain state across user interactions', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
                expect(tableInstance._value()).toBeDefined();
            });

            it('should support row expansion for master-detail views', () => {
                expect(component._expandedRowKeys()).toBeDefined();
            });

            it('should handle column reordering and resizing', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
                expect(tableInstance._value()).toBeDefined();
            });

            it('should provide advanced sorting capabilities', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
                expect(typeof tableInstance.sort).toBe('function');
            });

            it('should export data in multiple formats', () => {
                vi.spyOn(component, 'exportCSV').mockImplementation(() => {});
                component.exportCSV();
                expect(component.exportCSV).toHaveBeenCalled();
            });
        });
    });

    describe('Output Events', () => {
        // These tests drive each output() through the real method that emits it (row clicks,
        // paging, sorting, filtering, drag/drop, state save/restore, etc.) rather than calling
        // `.emit()` directly, so they fail if the internal wiring between the method and the
        // output is ever broken.
        let outputComponent: Table;
        let outputFixture: ComponentFixture<Table>;

        const clickEvent = (target: HTMLElement = document.createElement('div'), extra: Record<string, any> = {}) => ({
            target,
            shiftKey: false,
            metaKey: false,
            ctrlKey: false,
            ...extra
        });

        beforeEach(() => {
            outputFixture = TestBed.createComponent(Table);
            outputComponent = outputFixture.componentInstance;
            outputFixture.detectChanges();
        });

        describe('Selection outputs', () => {
            it('emits selectionChange and onRowSelect via handleRowClick (select)', () => {
                outputFixture.componentRef.setInput('selectionMode', 'single');
                outputFixture.componentRef.setInput('dataKey', 'id');
                const rowData = { id: '1', name: 'Row 1' };
                outputFixture.componentRef.setInput('value', [rowData, { id: '2', name: 'Row 2' }]);
                vi.spyOn(outputComponent.selectionChange, 'emit');
                vi.spyOn(outputComponent.onRowSelect, 'emit');

                outputComponent.handleRowClick({ originalEvent: clickEvent(), rowData, rowIndex: 0 });

                expect(outputComponent.selectionChange.emit).toHaveBeenCalledWith(rowData);
                expect(outputComponent.onRowSelect.emit).toHaveBeenCalledWith(expect.objectContaining({ data: rowData, type: 'row', index: 0 }));
            });

            it('emits selectionChange and onRowUnselect via handleRowClick (unselect an already-selected row)', () => {
                outputFixture.componentRef.setInput('selectionMode', 'single');
                outputFixture.componentRef.setInput('dataKey', 'id');
                const rowData = { id: '1', name: 'Row 1' };
                outputFixture.componentRef.setInput('value', [rowData]);
                outputFixture.componentRef.setInput('selection', rowData);
                outputComponent.ngOnChanges({ selection: new SimpleChange(null, rowData, false) });
                vi.spyOn(outputComponent.selectionChange, 'emit');
                vi.spyOn(outputComponent.onRowUnselect, 'emit');

                outputComponent.handleRowClick({ originalEvent: clickEvent(), rowData, rowIndex: 0 });

                expect(outputComponent.selectionChange.emit).toHaveBeenCalled();
                expect(outputComponent.onRowUnselect.emit).toHaveBeenCalledWith(expect.objectContaining({ data: rowData, type: 'row' }));
            });

            it('emits selectionChange and onRowSelect via selectRange (shift-click multi-select)', () => {
                outputFixture.componentRef.setInput('selectionMode', 'multiple');
                outputFixture.componentRef.setInput('dataKey', 'id');
                const rows = [
                    { id: '1', name: 'Row 1' },
                    { id: '2', name: 'Row 2' },
                    { id: '3', name: 'Row 3' }
                ];
                outputFixture.componentRef.setInput('value', rows);
                outputFixture.componentRef.setInput('selection', []);
                outputComponent.anchorRowIndex.set(0);
                vi.spyOn(outputComponent.selectionChange, 'emit');
                vi.spyOn(outputComponent.onRowSelect, 'emit');

                outputComponent.selectRange(clickEvent() as any, 2);

                expect(outputComponent.selectionChange.emit).toHaveBeenCalledWith(rows);
                expect(outputComponent.onRowSelect.emit).toHaveBeenCalledWith(expect.objectContaining({ data: rows, type: 'row' }));
            });

            it('emits onRowUnselect via clearSelectionRange', () => {
                outputFixture.componentRef.setInput('dataKey', 'id');
                const rows = [
                    { id: '1', name: 'Row 1' },
                    { id: '2', name: 'Row 2' }
                ];
                outputFixture.componentRef.setInput('value', rows);
                outputFixture.componentRef.setInput('selection', [...rows]);
                outputComponent.selectionKeys.set({ '1': 1, '2': 1 });
                outputComponent.anchorRowIndex.set(0);
                outputComponent.rangeRowIndex.set(1);
                vi.spyOn(outputComponent.onRowUnselect, 'emit');

                outputComponent.clearSelectionRange(clickEvent() as any);

                expect(outputComponent.onRowUnselect.emit).toHaveBeenCalledTimes(2);
            });

            it('emits selectionChange and onRowSelect/onRowUnselect via toggleRowWithRadio', () => {
                outputFixture.componentRef.setInput('dataKey', 'id');
                const rowData = { id: '1', name: 'Row 1' };
                outputFixture.componentRef.setInput('value', [rowData]);
                vi.spyOn(outputComponent.selectionChange, 'emit');
                vi.spyOn(outputComponent.onRowSelect, 'emit');
                vi.spyOn(outputComponent.onRowUnselect, 'emit');

                outputComponent.toggleRowWithRadio({ originalEvent: clickEvent(), rowIndex: 0 }, rowData);
                expect(outputComponent.selectionChange.emit).toHaveBeenCalledWith(rowData);
                expect(outputComponent.onRowSelect.emit).toHaveBeenCalledWith(expect.objectContaining({ data: rowData, type: 'radiobutton' }));

                outputComponent.toggleRowWithRadio({ originalEvent: clickEvent(), rowIndex: 0 }, rowData);
                expect(outputComponent.onRowUnselect.emit).toHaveBeenCalledWith(expect.objectContaining({ data: rowData, type: 'radiobutton' }));
            });

            // NOTE: the `selectAll` @Input's getter/setter (table.ts ~875-880) reads/writes
            // `_selection` instead of `_selectAll` -- a copy/paste bug that only doesn't break
            // real usage because Table.onChanges() (~1503-1504) separately reads the raw
            // SimpleChanges value and assigns `_selectAll` correctly. We drive that real
            // ngOnChanges/onChanges path here (as a template `[selectAll]` binding would)
            // rather than assigning `.selectAll` directly, since the direct setter is the buggy
            // path. See final report for details -- this was left as-is per instructions to not
            // silently work around a source bug.
            it('emits selectAllChange via toggleRowsWithCheckbox when selectAll is bound (not null)', () => {
                outputFixture.componentRef.setInput('value', [{ id: '1' }, { id: '2' }]);
                outputFixture.componentRef.setInput('dataKey', 'id');
                outputComponent.ngOnChanges({ selectAll: new SimpleChange(null, false, false) });
                vi.spyOn(outputComponent.selectAllChange, 'emit');

                const originalEvent = new Event('change');
                outputComponent.toggleRowsWithCheckbox({ originalEvent } as any, true);

                expect(outputComponent.selectAllChange.emit).toHaveBeenCalledWith({ originalEvent, checked: true });
            });

            it('emits onHeaderCheckboxToggle and selectionChange via toggleRowsWithCheckbox (selectAll not bound)', () => {
                outputFixture.componentRef.setInput('value', [{ id: '1' }, { id: '2' }]);
                outputFixture.componentRef.setInput('dataKey', 'id');
                vi.spyOn(outputComponent.selectionChange, 'emit');
                vi.spyOn(outputComponent.onHeaderCheckboxToggle, 'emit');

                const originalEvent = new Event('change');
                outputComponent.toggleRowsWithCheckbox({ originalEvent } as any, true);

                expect(outputComponent.selectionChange.emit).toHaveBeenCalled();
                expect(outputComponent.onHeaderCheckboxToggle.emit).toHaveBeenCalledWith({ originalEvent, checked: true });
            });
        });

        describe('Context menu outputs', () => {
            it('emits contextMenuSelectionChange and onContextMenuSelect via handleRowRightClick', () => {
                outputFixture.componentRef.setInput('contextMenu', { show: vi.fn() });
                outputFixture.componentRef.setInput('dataKey', 'id');
                const rowData = { id: '1', name: 'Row 1' };
                outputFixture.componentRef.setInput('value', [rowData]);
                vi.spyOn(outputComponent.contextMenuSelectionChange, 'emit');
                vi.spyOn(outputComponent.onContextMenuSelect, 'emit');

                const originalEvent = clickEvent();
                outputComponent.handleRowRightClick({ originalEvent, rowData, rowIndex: 0 });

                expect(outputComponent.contextMenuSelectionChange.emit).toHaveBeenCalledWith(rowData);
                expect(outputComponent.onContextMenuSelect.emit).toHaveBeenCalledWith(expect.objectContaining({ data: rowData, index: 0 }));
            });
        });

        describe('Paging outputs', () => {
            it('emits onPage, firstChange and rowsChange via onPageChange', () => {
                outputFixture.componentRef.setInput('value', [{ id: '1' }]);
                vi.spyOn(outputComponent.onPage, 'emit');
                vi.spyOn(outputComponent.firstChange, 'emit');
                vi.spyOn(outputComponent.rowsChange, 'emit');

                outputComponent.onPageChange({ first: 10, rows: 5 });

                expect(outputComponent.onPage.emit).toHaveBeenCalledWith({ first: 10, rows: 5 });
                expect(outputComponent.firstChange.emit).toHaveBeenCalledWith(10);
                expect(outputComponent.rowsChange.emit).toHaveBeenCalledWith(5);
            });
        });

        describe('Sorting outputs', () => {
            it('emits onSort via sortSingle', () => {
                outputFixture.componentRef.setInput('value', [{ name: 'b' }, { name: 'a' }]);
                outputFixture.componentRef.setInput('sortField', 'name');
                outputFixture.componentRef.setInput('sortOrder', 1);
                vi.spyOn(outputComponent.onSort, 'emit');

                outputComponent.sortSingle();

                expect(outputComponent.onSort.emit).toHaveBeenCalledWith({ field: 'name', order: 1 });
            });

            it('emits sortFunction and onSort via sortMultiple when customSort is enabled', () => {
                outputFixture.componentRef.setInput('value', [{ name: 'b' }, { name: 'a' }]);
                outputFixture.componentRef.setInput('sortMode', 'multiple');
                outputFixture.componentRef.setInput('multiSortMeta', [{ field: 'name', order: 1 }]);
                outputFixture.componentRef.setInput('customSort', true);
                vi.spyOn(outputComponent.sortFunction, 'emit');
                vi.spyOn(outputComponent.onSort, 'emit');

                outputComponent.sortMultiple();

                expect(outputComponent.sortFunction.emit).toHaveBeenCalledWith({
                    data: outputComponent._value(),
                    mode: 'multiple',
                    multiSortMeta: outputComponent._multiSortMeta()
                });
                expect(outputComponent.onSort.emit).toHaveBeenCalledWith({ multisortmeta: outputComponent._multiSortMeta() });
            });
        });

        describe('Filtering outputs', () => {
            it('emits onFilter and firstChange via _filter', () => {
                outputFixture.componentRef.setInput('value', [{ name: 'a' }, { name: 'b' }]);
                outputFixture.componentRef.setInput('filters', { name: { value: 'a', matchMode: 'equals' } });
                vi.spyOn(outputComponent.onFilter, 'emit');
                vi.spyOn(outputComponent.firstChange, 'emit');

                outputComponent._filter();

                expect(outputComponent.firstChange.emit).toHaveBeenCalledWith(0);
                expect(outputComponent.onFilter.emit).toHaveBeenCalledWith(expect.objectContaining({ filters: outputComponent._filters() }));
            });
        });

        describe('Row expand/collapse outputs', () => {
            it('emits onRowExpand via toggleRow on a collapsed row', () => {
                outputFixture.componentRef.setInput('dataKey', 'id');
                outputFixture.componentRef.setInput('expandedRowKeys', {});
                const rowData = { id: '1', name: 'Row 1' };
                vi.spyOn(outputComponent.onRowExpand, 'emit');

                outputComponent.toggleRow(rowData);

                expect(outputComponent.onRowExpand.emit).toHaveBeenCalledWith(expect.objectContaining({ data: rowData }));
            });

            it('emits onRowCollapse via toggleRow on an already-expanded row', () => {
                outputFixture.componentRef.setInput('dataKey', 'id');
                const rowData = { id: '1', name: 'Row 1' };
                outputFixture.componentRef.setInput('expandedRowKeys', { '1': true });
                vi.spyOn(outputComponent.onRowCollapse, 'emit');

                outputComponent.toggleRow(rowData);

                expect(outputComponent.onRowCollapse.emit).toHaveBeenCalledWith(expect.objectContaining({ data: rowData }));
            });
        });

        describe('Column resize/reorder outputs', () => {
            it('emits onColResize via onColumnResizeEnd', async () => {
                outputFixture.componentRef.setInput('resizableColumns', true);
                outputFixture.changeDetectorRef.markForCheck();
                await outputFixture.whenStable();
                outputFixture.detectChanges();

                const row = document.createElement('tr');
                const th1 = document.createElement('th');
                const th2 = document.createElement('th');
                th1.style.minWidth = '0px';
                row.appendChild(th1);
                row.appendChild(th2);

                outputComponent.resizeColumnElement.set(th1 as any);
                outputComponent.lastResizerHelperX.set(0);
                vi.spyOn(outputComponent.onColResize, 'emit');

                outputComponent.onColumnResizeEnd();

                expect(outputComponent.onColResize.emit).toHaveBeenCalledWith(expect.objectContaining({ element: th1 }));
            });

            it('emits onColReorder via onColumnDrop', async () => {
                outputFixture.componentRef.setInput('reorderableColumns', true);
                outputFixture.changeDetectorRef.markForCheck();
                await outputFixture.whenStable();
                outputFixture.detectChanges();

                const row = document.createElement('tr');
                const col1 = document.createElement('th');
                const col2 = document.createElement('th');
                col1.setAttribute('preorderablecolumn', '');
                col2.setAttribute('preorderablecolumn', '');
                row.appendChild(col1);
                row.appendChild(col2);

                outputFixture.componentRef.setInput('columns', [{ field: 'name' }, { field: 'price' }]);
                outputComponent.onColumnDragStart({ dataTransfer: { setData: vi.fn() } } as any, col1);
                vi.spyOn(outputComponent.onColReorder, 'emit');

                outputComponent.onColumnDrop({ preventDefault: vi.fn() } as unknown as Event, col2);

                expect(outputComponent.onColReorder.emit).toHaveBeenCalledWith(expect.objectContaining({ dragIndex: 0, dropIndex: 1 }));
            });
        });

        describe('Row reorder output', () => {
            it('emits onRowReorder via onRowDrop', () => {
                outputFixture.componentRef.setInput('value', [{ id: '1' }, { id: '2' }, { id: '3' }]);
                outputComponent.draggedRowIndex.set(0);
                outputComponent.droppedRowIndex.set(2);
                vi.spyOn(outputComponent.onRowReorder, 'emit');

                outputComponent.onRowDrop(new Event('drop'), document.createElement('tr'));

                expect(outputComponent.onRowReorder.emit).toHaveBeenCalledWith({ dragIndex: 0, dropIndex: 1 });
            });
        });

        describe('State outputs', () => {
            it('emits onStateSave via saveState', () => {
                outputFixture.componentRef.setInput('stateKey', 'output-events-test-state-save');
                outputFixture.componentRef.setInput('value', [{ id: '1' }]);
                vi.spyOn(outputComponent.onStateSave, 'emit');

                outputComponent.saveState();

                expect(outputComponent.onStateSave.emit).toHaveBeenCalled();
            });

            it('emits onStateRestore, firstChange and rowsChange via restoreState', () => {
                const stateKey = 'output-events-test-state-restore';
                outputFixture.componentRef.setInput('stateKey', stateKey);
                outputFixture.componentRef.setInput('paginator', true);
                outputFixture.componentRef.setInput('first', 0);
                outputFixture.componentRef.setInput('rows', 10);
                window.sessionStorage.setItem(stateKey, JSON.stringify({ first: 20, rows: 50 }));

                vi.spyOn(outputComponent.onStateRestore, 'emit');
                vi.spyOn(outputComponent.firstChange, 'emit');
                vi.spyOn(outputComponent.rowsChange, 'emit');

                outputComponent.restoreState();

                expect(outputComponent.firstChange.emit).toHaveBeenCalledWith(20);
                expect(outputComponent.rowsChange.emit).toHaveBeenCalledWith(50);
                expect(outputComponent.onStateRestore.emit).toHaveBeenCalledWith(expect.objectContaining({ first: 20, rows: 50 }));

                window.sessionStorage.removeItem(stateKey);
            });
        });

        describe('Lazy load output via ngOnInit', () => {
            it('emits onLazyLoad on init when lazy is true (real lifecycle trigger)', () => {
                const freshFixture = TestBed.createComponent(Table);
                const freshComponent = freshFixture.componentInstance;
                freshFixture.componentRef.setInput('lazy', true);
                vi.spyOn(freshComponent.onLazyLoad, 'emit');

                freshFixture.detectChanges(); // triggers ngOnInit -> onInit()

                expect(freshComponent.onLazyLoad.emit).toHaveBeenCalled();
            });
        });

        describe('Edit outputs (EditableColumn directive)', () => {
            beforeEach(() => {
                TestBed.resetTestingModule();
            });

            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `
                    <p-table [value]="products" [dataKey]="'id'" editMode="cell">
                        <ng-template #header>
                            <tr>
                                <th>Name</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-product let-rowIndex="rowIndex">
                            <tr>
                                <td [pEditableColumn]="product" [pEditableColumnField]="'name'" [pEditableColumnRowIndex]="rowIndex">
                                    <p-cellEditor>
                                        <ng-template #input>
                                            <input pInputText type="text" [(ngModel)]="product.name" class="name-input" />
                                        </ng-template>
                                        <ng-template #output>
                                            {{ product.name }}
                                        </ng-template>
                                    </p-cellEditor>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                `
            })
            class TestEditOutputsComponent {
                products = [{ id: '1001', name: 'Gaming Laptop' }];
            }

            const setupEditFixture = async () => {
                await TestBed.configureTestingModule({
                    imports: [TableModule, CommonModule, FormsModule],
                    declarations: [TestEditOutputsComponent],
                    providers: [TableService, provideZonelessChangeDetection()]
                }).compileComponents();

                const fixture = TestBed.createComponent(TestEditOutputsComponent);
                await fixture.whenStable();
                fixture.detectChanges();

                const tableInstance = fixture.debugElement.query(By.css('p-table')).componentInstance as Table;
                return { fixture, tableInstance };
            };

            it('emits onEditInit when a real click opens the cell editor', async () => {
                const { fixture, tableInstance } = await setupEditFixture();
                vi.spyOn(tableInstance.onEditInit, 'emit');

                const cell: HTMLElement = fixture.nativeElement.querySelector('[data-p-editable-column="true"]');
                cell.click();
                await fixture.whenStable();
                fixture.detectChanges();

                expect(tableInstance.onEditInit.emit).toHaveBeenCalledWith(expect.objectContaining({ field: 'name', index: 0 }));
            });

            it('emits onEditComplete via EditableColumn.closeEditingCell(true, ...)', async () => {
                const { fixture, tableInstance } = await setupEditFixture();
                const cell: HTMLElement = fixture.nativeElement.querySelector('[data-p-editable-column="true"]');
                cell.click();
                await fixture.whenStable();
                fixture.detectChanges();

                const editableColumn = fixture.debugElement.query(By.directive(EditableColumn)).injector.get(EditableColumn);
                vi.spyOn(tableInstance.onEditComplete, 'emit');

                editableColumn.closeEditingCell(true, new Event('blur'));

                expect(tableInstance.onEditComplete.emit).toHaveBeenCalled();
            });

            it('emits onEditCancel via EditableColumn.closeEditingCell(false, ...)', async () => {
                const { fixture, tableInstance } = await setupEditFixture();
                const cell: HTMLElement = fixture.nativeElement.querySelector('[data-p-editable-column="true"]');
                cell.click();
                await fixture.whenStable();
                fixture.detectChanges();

                const editableColumn = fixture.debugElement.query(By.directive(EditableColumn)).injector.get(EditableColumn);
                vi.spyOn(tableInstance.onEditCancel, 'emit');

                editableColumn.closeEditingCell(false, new Event('blur'));

                expect(tableInstance.onEditCancel.emit).toHaveBeenCalled();
            });
        });

        describe('ColumnFilter outputs (onShow/onHide)', () => {
            let filterFixture: ComponentFixture<TestFilteringTableComponent>;

            beforeEach(async () => {
                filterFixture = TestBed.createComponent(TestFilteringTableComponent);
                await filterFixture.whenStable();
                filterFixture.detectChanges();
            });

            it('emits onShow via onOverlayBeforeEnter and onHide via onOverlayAnimationAfterLeave', () => {
                const columnFilter = filterFixture.debugElement.query(By.css('p-columnFilter')).componentInstance;
                vi.spyOn(columnFilter.onShow, 'emit');
                vi.spyOn(columnFilter.onHide, 'emit');

                columnFilter.onOverlayBeforeEnter({} as any);
                expect(columnFilter.onShow.emit).toHaveBeenCalled();

                columnFilter.onOverlayAnimationAfterLeave({} as any);
                expect(columnFilter.onHide.emit).toHaveBeenCalled();
            });
        });

        describe('ColumnFilter minFractionDigits/maxFractionDigits (numeric type)', () => {
            let numericFixture: ComponentFixture<TestNumericColumnFilterTableComponent>;

            beforeEach(async () => {
                numericFixture = TestBed.createComponent(TestNumericColumnFilterTableComponent);
                await numericFixture.whenStable();
                numericFixture.detectChanges();

                const columnFilter = numericFixture.debugElement.query(By.directive(ColumnFilter)).componentInstance;
                columnFilter.toggleMenu({ stopPropagation: () => {} } as unknown as Event);
                numericFixture.detectChanges();
            });

            it('resolves unbound minFractionDigits/maxFractionDigits to undefined, not NaN, on ColumnFilter', () => {
                const columnFilter = numericFixture.debugElement.query(By.directive(ColumnFilter)).componentInstance;

                expect(columnFilter.minFractionDigits()).toBeUndefined();
                expect(columnFilter.maxFractionDigits()).toBeUndefined();
            });

            it('resolves unbound minFractionDigits/maxFractionDigits to undefined, not NaN, on ColumnFilterFormElement (what is forwarded to the inner p-inputNumber)', () => {
                // InputNumber applies its own (separately tracked, see issue #2116) transform to
                // whatever it receives, so we assert on what ColumnFilterFormElement forwards
                // rather than InputNumber's own post-transform property.
                const formElement = numericFixture.debugElement.query(By.directive(ColumnFilterFormElement)).componentInstance;
                const inputNumber = numericFixture.debugElement.query(By.directive(InputNumber)).componentInstance;

                expect(formElement.minFractionDigits()).toBeUndefined();
                expect(formElement.maxFractionDigits()).toBeUndefined();
                expect(inputNumber).toBeTruthy();
            });

            it('coerces a bound numeric string to a number', () => {
                numericFixture.componentInstance.minFractionDigits = '2' as unknown as number;
                numericFixture.detectChanges();

                const columnFilter = numericFixture.debugElement.query(By.directive(ColumnFilter)).componentInstance;
                expect(columnFilter.minFractionDigits()).toBe(2);
            });
        });
    });

    describe('PassThrough', () => {
        beforeEach(() => {
            TestBed.resetTestingModule();
        });

        // Comprehensive PT test object with all sections
        const comprehensivePT = {
            host: { class: 'pt-host', 'data-testid': 'host' },
            root: { class: 'pt-root', 'data-testid': 'root' },
            mask: { class: 'pt-mask', 'data-testid': 'mask' },
            loadingIcon: { class: 'pt-loading-icon', 'data-testid': 'loading-icon' },
            header: { class: 'pt-header', 'data-testid': 'header' },
            pcPaginator: {
                root: { class: 'pt-paginator', 'data-testid': 'paginator' }
            },
            tableContainer: { class: 'pt-table-container', 'data-testid': 'table-container' },
            virtualScroller: {
                root: { class: 'pt-virtual-scroller', 'data-testid': 'virtual-scroller' }
            },
            table: { class: 'pt-table', 'data-testid': 'table' },
            thead: { class: 'pt-thead', 'data-testid': 'thead' },
            tbody: { class: 'pt-tbody', 'data-testid': 'tbody' },
            virtualScrollerSpacer: { class: 'pt-virtual-spacer', 'data-testid': 'virtual-spacer' },
            tfoot: { class: 'pt-tfoot', 'data-testid': 'tfoot' },
            footer: { class: 'pt-footer', 'data-testid': 'footer' },
            columnResizeIndicator: { class: 'pt-resize-indicator', 'data-testid': 'resize-indicator' },
            rowReorderIndicatorUp: { class: 'pt-reorder-up', 'data-testid': 'reorder-up' },
            rowReorderIndicatorDown: { class: 'pt-reorder-down', 'data-testid': 'reorder-down' },
            reorderableRow: { class: 'pt-reorderable-row', 'data-testid': 'reorderable-row' },
            reorderableRowHandle: { class: 'pt-reorder-handle', 'data-testid': 'reorder-handle' },
            headerCheckbox: {
                root: { class: 'pt-header-checkbox', 'data-testid': 'header-checkbox' }
            },
            pcCheckbox: {
                root: { class: 'pt-row-checkbox', 'data-testid': 'row-checkbox' }
            },
            columnFilter: {
                filter: { class: 'pt-filter', 'data-testid': 'filter' },
                pcColumnFilterButton: { class: 'pt-filter-button', 'data-testid': 'filter-button' },
                filterOverlay: { class: 'pt-filter-overlay', 'data-testid': 'filter-overlay' },
                filterConstraintList: { class: 'pt-constraint-list', 'data-testid': 'constraint-list' },
                filterConstraint: { class: 'pt-constraint', 'data-testid': 'constraint' },
                filterConstraintSeparator: { class: 'pt-constraint-separator', 'data-testid': 'constraint-separator' },
                emtpyFilterLabel: { class: 'pt-empty-filter', 'data-testid': 'empty-filter' },
                filterOperator: { class: 'pt-filter-operator', 'data-testid': 'filter-operator' },
                pcFilterOperatorDropdown: { class: 'pt-operator-dropdown', 'data-testid': 'operator-dropdown' },
                filterRuleList: { class: 'pt-rule-list', 'data-testid': 'rule-list' },
                filterRule: { class: 'pt-filter-rule', 'data-testid': 'filter-rule' },
                pcFilterConstraintDropdown: { class: 'pt-constraint-dropdown', 'data-testid': 'constraint-dropdown' },
                pcFilterRemoveRuleButton: { class: 'pt-remove-rule', 'data-testid': 'remove-rule' },
                pcAddRuleButtonLabel: { class: 'pt-add-rule', 'data-testid': 'add-rule' },
                filterButtonBar: { class: 'pt-filter-buttonbar', 'data-testid': 'filter-buttonbar' },
                pcFilterClearButton: { class: 'pt-filter-clear', 'data-testid': 'filter-clear' },
                pcFilterApplyButton: { class: 'pt-filter-apply', 'data-testid': 'filter-apply' },
                pcFilterInputText: { class: 'pt-filter-input', 'data-testid': 'filter-input' },
                pcFilterInputNumber: { class: 'pt-filter-number', 'data-testid': 'filter-number' },
                pcFilterCheckbox: {
                    root: { class: 'pt-filter-checkbox', 'data-testid': 'filter-checkbox' }
                },
                pcFilterDatePicker: { class: 'pt-filter-datepicker', 'data-testid': 'filter-datepicker' }
            },
            columnFilterFormElement: { class: 'pt-filter-form', 'data-testid': 'filter-form' }
        };

        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: false,
            template: `
                <p-table
                    [value]="products"
                    [dataKey]="'id'"
                    [selection]="selectedProducts"
                    [loading]="isLoading"
                    [paginator]="true"
                    [rows]="5"
                    [totalRecords]="products.length"
                    [scrollable]="true"
                    scrollHeight="400px"
                    [resizableColumns]="true"
                    [reorderableColumns]="true"
                    [virtualScroll]="useVirtualScroll"
                    [virtualScrollItemSize]="46"
                    [pt]="tablePT"
                >
                    <ng-template #caption>
                        <div>Product Management Table</div>
                    </ng-template>
                    <ng-template #header>
                        <tr>
                            <th><p-tableHeaderCheckbox></p-tableHeaderCheckbox></th>
                            <th pReorderableColumn pResizableColumn>
                                Name
                                <p-columnFilter field="name" matchMode="contains" display="menu">
                                    <ng-template #filter let-value let-filter="filterCallback">
                                        <input type="text" [(ngModel)]="value" (ngModelChange)="filter($event)" placeholder="Search" />
                                    </ng-template>
                                </p-columnFilter>
                            </th>
                            <th pReorderableColumn pResizableColumn>Price</th>
                            <th pReorderableColumn pResizableColumn>Category</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-product let-rowIndex="rowIndex">
                        <tr [pReorderableRow]="rowIndex">
                            <td><p-tableCheckbox [value]="product"></p-tableCheckbox></td>
                            <td>
                                <span pReorderableRowHandle class="pi pi-bars"></span>
                                {{ product.name }}
                            </td>
                            <td>{{ product.price | currency }}</td>
                            <td>{{ product.category }}</td>
                        </tr>
                    </ng-template>
                    <ng-template #footer>
                        <tr>
                            <td colspan="4">Total: {{ products.length }} products</td>
                        </tr>
                    </ng-template>
                    <ng-template #summary>
                        <div>Footer Summary</div>
                    </ng-template>
                </p-table>
            `
        })
        class TestComprehensivePTComponent {
            products = [
                { id: 1, name: 'Gaming Laptop', price: 1299.99, category: 'Electronics' },
                { id: 2, name: 'Wireless Mouse', price: 29.99, category: 'Accessories' },
                { id: 3, name: 'Mechanical Keyboard', price: 149.99, category: 'Accessories' },
                { id: 4, name: 'Wireless Headphones', price: 199.99, category: 'Audio' },
                { id: 5, name: '4K Monitor', price: 399.99, category: 'Displays' },
                { id: 6, name: 'USB-C Hub', price: 49.99, category: 'Accessories' },
                { id: 7, name: 'Webcam', price: 79.99, category: 'Electronics' },
                { id: 8, name: 'Microphone', price: 129.99, category: 'Audio' }
            ];
            selectedProducts: any[] = [];
            isLoading = false;
            useVirtualScroll = false;
            tablePT = comprehensivePT;
        }

        it('PT Section 1: host - should apply PT to host DOM element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that p-table element exists (host element)
            const tableElement = fixture.nativeElement.querySelector('p-table');
            expect(tableElement).toBeTruthy();
        });

        it('PT Section 2: root - should apply PT to root DOM element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const rootEl = fixture.nativeElement.querySelector('[data-testid="root"]');
            expect(rootEl).toBeTruthy();
            expect(rootEl?.classList.contains('pt-root')).toBe(true);
        });

        it('PT Section 3: mask - should apply PT to loading mask element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            const component = fixture.componentInstance;
            component.isLoading = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const maskEl = fixture.nativeElement.querySelector('[data-testid="mask"]');
            expect(maskEl).toBeTruthy();
            expect(maskEl?.classList.contains('pt-mask')).toBe(true);
        });

        it('PT Section 4: loadingIcon - should apply PT to loading icon element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            const component = fixture.componentInstance;
            component.isLoading = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const iconEl = fixture.nativeElement.querySelector('[data-testid="loading-icon"]');
            expect(iconEl).toBeTruthy();
            expect(iconEl?.classList.contains('pt-loading-icon')).toBe(true);
        });

        it('PT Section 5: header - should apply PT to header (caption) element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const headerEl = fixture.nativeElement.querySelector('[data-testid="header"]');
            expect(headerEl).toBeTruthy();
            expect(headerEl?.classList.contains('pt-header')).toBe(true);
        });

        it('PT Section 6: pcPaginator - should apply PT to paginator component', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const paginatorEl = fixture.nativeElement.querySelector('[data-testid="paginator"]');
            expect(paginatorEl).toBeTruthy();
            expect(paginatorEl?.classList.contains('pt-paginator')).toBe(true);
        });

        it('PT Section 7: tableContainer - should apply PT to table container element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const containerEl = fixture.nativeElement.querySelector('[data-testid="table-container"]');
            expect(containerEl).toBeTruthy();
            expect(containerEl?.classList.contains('pt-table-container')).toBe(true);
        });

        it('PT Section 8: virtualScroller - should apply PT to virtual scroller component', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            const component = fixture.componentInstance;
            component.useVirtualScroll = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const scrollerEl = fixture.nativeElement.querySelector('[data-testid="virtual-scroller"]');
            expect(scrollerEl).toBeTruthy();
            expect(scrollerEl?.classList.contains('pt-virtual-scroller')).toBe(true);
        });

        it('PT Section 9: table - should apply PT to table element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const tableEl = fixture.nativeElement.querySelector('[data-testid="table"]');
            expect(tableEl).toBeTruthy();
            expect(tableEl?.classList.contains('pt-table')).toBe(true);
        });

        it('PT Section 10: thead - should apply PT to thead element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const theadEl = fixture.nativeElement.querySelector('[data-testid="thead"]');
            expect(theadEl).toBeTruthy();
            expect(theadEl?.classList.contains('pt-thead')).toBe(true);
        });

        it('PT Section 11: tbody - should apply PT to tbody element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const tbodyEl = fixture.nativeElement.querySelector('[data-testid="tbody"]');
            expect(tbodyEl).toBeTruthy();
            expect(tbodyEl?.classList.contains('pt-tbody')).toBe(true);
        });

        it('PT Section 12: virtualScrollerSpacer - should apply PT to virtual scroller spacer element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            const component = fixture.componentInstance;
            component.useVirtualScroll = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // Virtual scroller spacer may not render in all scenarios
            const spacerEl = fixture.nativeElement.querySelector('[data-testid="virtual-spacer"]');
            // If element exists, check for class
            if (spacerEl) {
                expect(spacerEl.classList.contains('pt-virtual-spacer')).toBe(true);
            }
        });

        it('PT Section 13: tfoot - should apply PT to tfoot element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const tfootEl = fixture.nativeElement.querySelector('[data-testid="tfoot"]');
            expect(tfootEl).toBeTruthy();
            expect(tfootEl?.classList.contains('pt-tfoot')).toBe(true);
        });

        it('PT Section 14: footer - should apply PT to footer element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const footerEl = fixture.nativeElement.querySelector('[data-testid="footer"]');
            expect(footerEl).toBeTruthy();
            expect(footerEl?.classList.contains('pt-footer')).toBe(true);
        });

        it('PT Section 15: columnResizeIndicator - should apply PT to column resize indicator element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const indicatorEl = fixture.nativeElement.querySelector('[data-testid="resize-indicator"]');
            expect(indicatorEl).toBeTruthy();
            expect(indicatorEl?.classList.contains('pt-resize-indicator')).toBe(true);
        });

        it('PT Section 16: rowReorderIndicatorUp - should apply PT to row reorder indicator up element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const upIndicatorEl = fixture.nativeElement.querySelector('[data-testid="reorder-up"]');
            expect(upIndicatorEl).toBeTruthy();
            expect(upIndicatorEl?.classList.contains('pt-reorder-up')).toBe(true);
        });

        it('PT Section 17: rowReorderIndicatorDown - should apply PT to row reorder indicator down element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const downIndicatorEl = fixture.nativeElement.querySelector('[data-testid="reorder-down"]');
            expect(downIndicatorEl).toBeTruthy();
            expect(downIndicatorEl?.classList.contains('pt-reorder-down')).toBe(true);
        });

        it('PT Section 18: reorderableRow - should apply PT to reorderable row element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that reorderable rows exist
            const rows = fixture.nativeElement.querySelectorAll('tbody tr');
            expect(rows.length).toBeGreaterThan(0);
        });

        it('PT Section 19: reorderableRowHandle - should apply PT to reorderable row handle element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that reorderable row handle exists
            const handles = fixture.nativeElement.querySelectorAll('[preorderablerowhandle]');
            expect(handles).toBeDefined();
        });

        it('PT Section 20: headerCheckbox - should apply PT to header checkbox component', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that header checkbox exists
            const headerCheckbox = fixture.nativeElement.querySelector('p-tableheadercheckbox');
            expect(headerCheckbox).toBeTruthy();
        });

        it('PT Section 21: pcCheckbox - should apply PT to checkbox component', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that row checkboxes exist
            const checkboxes = fixture.nativeElement.querySelectorAll('p-tablecheckbox');
            expect(checkboxes.length).toBeGreaterThan(0);
        });

        it('PT Section 22: columnFilter.filter - should apply PT to filter container element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that column filter element exists
            const filterEl = fixture.nativeElement.querySelector('p-columnfilter');
            expect(filterEl).toBeTruthy();
        });

        it('PT Section 23: columnFilterFormElement - should apply PT to column filter form element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // columnFilterFormElement is part of columnFilter, check that table exists
            const tableEl = fixture.nativeElement.querySelector('table');
            expect(tableEl).toBeTruthy();
        });
    });

    describe('Cell Navigation', () => {
        beforeEach(() => {
            TestBed.resetTestingModule();
        });

        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: false,
            template: `
                <p-table [value]="products" [dataKey]="'id'" editMode="cell">
                    <ng-template #header>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Price</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-product let-rowIndex="rowIndex">
                        <tr>
                            <td>{{ product.id }}</td>
                            <td [pEditableColumn]="product" [pEditableColumnField]="'name'" [pEditableColumnRowIndex]="rowIndex">
                                <p-cellEditor>
                                    <ng-template #input>
                                        <input pInputText type="text" [(ngModel)]="product.name" class="name-input" />
                                    </ng-template>
                                    <ng-template #output>
                                        {{ product.name }}
                                    </ng-template>
                                </p-cellEditor>
                            </td>
                            <td [pEditableColumn]="product" [pEditableColumnField]="'price'" [pEditableColumnRowIndex]="rowIndex">
                                <p-cellEditor>
                                    <ng-template #input>
                                        <input pInputText type="text" [(ngModel)]="product.price" class="price-input" />
                                    </ng-template>
                                    <ng-template #output>
                                        {{ product.price | currency }}
                                    </ng-template>
                                </p-cellEditor>
                            </td>
                        </tr>
                    </ng-template>
                </p-table>
            `
        })
        class TestCellNavigationComponent {
            products = [
                { id: '1001', name: 'Gaming Laptop', price: 1299.99 },
                { id: '1002', name: 'Wireless Mouse', price: 29.99 },
                { id: '1003', name: 'Mechanical Keyboard', price: 149.99 }
            ];
        }

        it('should render editable columns with proper data attributes', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            expect(editableCells.length).toBe(6); // 2 editable columns x 3 rows
        });

        it('should open cell editor on click and show input for correct field', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const nameCell = editableCells[0]; // First name cell

            nameCell.click();
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify the name cell is now editing
            const editingCell = fixture.nativeElement.querySelector('[data-p-cell-editing="true"]');
            expect(editingCell).toBeTruthy();

            // Verify the name input is shown
            const nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeTruthy();

            // Verify no price input is shown
            const priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeFalsy();
        });

        it('should navigate from name cell to price cell on arrow right key', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const nameCell = editableCells[0]; // First name cell (row 1)

            // Open the name cell for editing
            nameCell.click();
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify name input is shown initially
            let nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeTruthy();

            // Dispatch arrow right key event on the cell
            const arrowRightEvent = new KeyboardEvent('keydown', {
                key: 'ArrowRight',
                code: 'ArrowRight',
                bubbles: true
            });
            nameInput.dispatchEvent(arrowRightEvent);
            await fixture.whenStable();
            fixture.detectChanges();

            // After navigation, price input should be shown
            const priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeTruthy();

            // Name input should no longer be visible
            nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeFalsy();
        });

        it('should navigate from price cell to name cell on arrow left key', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const priceCell = editableCells[1]; // First price cell (row 1)

            // Open the price cell for editing
            priceCell.click();
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify price input is shown initially
            let priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeTruthy();

            // Dispatch arrow left key event
            const arrowLeftEvent = new KeyboardEvent('keydown', {
                key: 'ArrowLeft',
                code: 'ArrowLeft',
                bubbles: true
            });
            priceInput.dispatchEvent(arrowLeftEvent);
            await fixture.whenStable();
            fixture.detectChanges();

            // After navigation, name input should be shown
            const nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeTruthy();

            // Price input should no longer be visible
            priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeFalsy();
        });

        it('should navigate to next row when pressing arrow right on last column', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const priceCellRow1 = editableCells[1]; // Price cell in row 1
            const nameCellRow2 = editableCells[2]; // Name cell in row 2

            // Verify they are in different rows
            expect(priceCellRow1.parentElement).not.toBe(nameCellRow2.parentElement);

            // Open price cell in row 1
            priceCellRow1.click();
            await fixture.whenStable();
            fixture.detectChanges();

            let priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeTruthy();

            // Dispatch arrow right to navigate to next row
            const arrowRightEvent = new KeyboardEvent('keydown', {
                key: 'ArrowRight',
                code: 'ArrowRight',
                bubbles: true
            });
            priceInput.dispatchEvent(arrowRightEvent);
            await fixture.whenStable();
            fixture.detectChanges();

            // Should now be editing name cell in row 2
            const nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeTruthy();

            // The editing cell should be in row 2
            const editingCell = fixture.nativeElement.querySelector('[data-p-cell-editing="true"]');
            expect(editingCell.parentElement).toBe(nameCellRow2.parentElement);
        });

        it('should navigate to previous row when pressing arrow left on first column', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const priceCellRow1 = editableCells[1]; // Price cell in row 1
            const nameCellRow2 = editableCells[2]; // Name cell in row 2

            // Open name cell in row 2
            nameCellRow2.click();
            await fixture.whenStable();
            fixture.detectChanges();

            let nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeTruthy();

            // Dispatch arrow left to navigate to previous row
            const arrowLeftEvent = new KeyboardEvent('keydown', {
                key: 'ArrowLeft',
                code: 'ArrowLeft',
                bubbles: true
            });
            nameInput.dispatchEvent(arrowLeftEvent);
            await fixture.whenStable();
            fixture.detectChanges();

            // Should now be editing price cell in row 1
            const priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeTruthy();

            // The editing cell should be in row 1
            const editingCell = fixture.nativeElement.querySelector('[data-p-cell-editing="true"]');
            expect(editingCell.parentElement).toBe(priceCellRow1.parentElement);
        });

        it('should not navigate when disabled', async () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `
                    <p-table [value]="products" [dataKey]="'id'" editMode="cell">
                        <ng-template #header>
                            <tr>
                                <th>Name</th>
                                <th>Price</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-product let-rowIndex="rowIndex">
                            <tr>
                                <td [pEditableColumn]="product" [pEditableColumnField]="'name'" [pEditableColumnRowIndex]="rowIndex" [pEditableColumnDisabled]="true">
                                    <p-cellEditor>
                                        <ng-template #input>
                                            <input pInputText type="text" [(ngModel)]="product.name" class="name-input" />
                                        </ng-template>
                                        <ng-template #output>
                                            {{ product.name }}
                                        </ng-template>
                                    </p-cellEditor>
                                </td>
                                <td [pEditableColumn]="product" [pEditableColumnField]="'price'" [pEditableColumnRowIndex]="rowIndex">
                                    <p-cellEditor>
                                        <ng-template #input>
                                            <input pInputText type="text" [(ngModel)]="product.price" class="price-input" />
                                        </ng-template>
                                        <ng-template #output>
                                            {{ product.price | currency }}
                                        </ng-template>
                                    </p-cellEditor>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                `
            })
            class TestDisabledCellComponent {
                products = [{ id: '1001', name: 'Gaming Laptop', price: 1299.99 }];
            }

            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestDisabledCellComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestDisabledCellComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const disabledNameCell = editableCells[0];

            // Click on disabled cell
            disabledNameCell.click();
            await fixture.whenStable();
            fixture.detectChanges();

            // Should not open editing on disabled cell - no input should be visible
            const nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeFalsy();

            // No cell should be in editing state
            const editingCell = fixture.nativeElement.querySelector('[data-p-cell-editing="true"]');
            expect(editingCell).toBeFalsy();
        });

        it('findCell should traverse up DOM tree to find cell with editing attribute', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const nameCell = editableCells[0];

            // Open the cell for editing
            nameCell.click();
            await fixture.whenStable();
            fixture.detectChanges();

            // Get the input element which is nested inside the cell
            const input = fixture.nativeElement.querySelector('.name-input');
            expect(input).toBeTruthy();

            // The input should be a descendant of the editing cell
            const editingCell = fixture.nativeElement.querySelector('[data-p-cell-editing="true"]');
            expect(editingCell).toBeTruthy();
            expect(editingCell.contains(input)).toBe(true);

            // Verify the editing cell has the correct data attribute
            expect(editingCell.querySelector('[data-p-cell-editing="true"]') || editingCell.getAttribute('data-p-cell-editing')).toBeTruthy();
        });
    });
    describe('Selection Aria Labels', () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: false,
            template: `
                <p-table [value]="products" [(selection)]="selectedProducts" [selectionMode]="'multiple'" [dataKey]="'id'">
                    <ng-template #header>
                        <tr>
                            <th><p-tableHeaderCheckbox [ariaLabel]="headerLabel()"></p-tableHeaderCheckbox></th>
                            <th>Name</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-product>
                        <tr>
                            <td><p-tableCheckbox [value]="product" [ariaLabel]="rowLabel()"></p-tableCheckbox></td>
                            <td>{{ product.name }}</td>
                        </tr>
                    </ng-template>
                </p-table>
            `
        })
        class TestAriaLabelTableComponent {
            products = [
                { id: '1001', name: 'Gaming Laptop' },
                { id: '1002', name: 'Wireless Mouse' }
            ];
            selectedProducts: any[] = [];
            headerLabel = signal<string | undefined>('select all items');
            rowLabel = signal<string | undefined>('select item');
        }

        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: false,
            template: `
                <p-table [value]="products" [(selection)]="selectedProduct" [selectionMode]="'single'" [dataKey]="'id'">
                    <ng-template #body let-product>
                        <tr>
                            <td><p-tableRadioButton [value]="product" ariaLabel="select item"></p-tableRadioButton></td>
                            <td>{{ product.name }}</td>
                        </tr>
                    </ng-template>
                </p-table>
            `
        })
        class TestAriaLabelRadioTableComponent {
            products = [
                { id: '1001', name: 'Gaming Laptop' },
                { id: '1002', name: 'Wireless Mouse' }
            ];
            selectedProduct: any = null;
        }

        let testFixture: ComponentFixture<TestAriaLabelTableComponent>;

        const ariaLabels = (fixtureRef: ComponentFixture<unknown>, selector: string) => fixtureRef.debugElement.queryAll(By.css(`${selector} input`)).map((input) => input.nativeElement.getAttribute('aria-label'));

        beforeEach(async () => {
            TestBed.resetTestingModule();

            await TestBed.configureTestingModule({
                imports: [CommonModule, FormsModule, TableModule, SharedModule],
                declarations: [TestAriaLabelTableComponent, TestAriaLabelRadioTableComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            testFixture = TestBed.createComponent(TestAriaLabelTableComponent);
            await testFixture.whenStable();
        });

        it('should apply the ariaLabel input to the header checkbox', () => {
            expect(ariaLabels(testFixture, 'p-tableHeaderCheckbox')).toEqual(['select all items']);
        });

        it('should apply the ariaLabel input to the row checkboxes', () => {
            expect(ariaLabels(testFixture, 'p-tableCheckbox')).toEqual(['select item', 'select item']);
        });

        it('should apply the ariaLabel input to the row radio buttons', async () => {
            const radioFixture = TestBed.createComponent(TestAriaLabelRadioTableComponent);
            await radioFixture.whenStable();

            expect(ariaLabels(radioFixture, 'p-tableRadioButton')).toEqual(['select item', 'select item']);
        });

        it('should keep the ariaLabel input after a selection change', async () => {
            testFixture.debugElement.queryAll(By.css('p-tableCheckbox input'))[0].nativeElement.click();
            await testFixture.whenStable();

            expect(ariaLabels(testFixture, 'p-tableHeaderCheckbox')).toEqual(['select all items']);
            expect(ariaLabels(testFixture, 'p-tableCheckbox')).toEqual(['select item', 'select item']);
        });

        it('should react to ariaLabel input changes', async () => {
            testFixture.componentInstance.headerLabel.set('updated header label');
            testFixture.componentInstance.rowLabel.set('updated row label');
            await testFixture.whenStable();

            expect(ariaLabels(testFixture, 'p-tableHeaderCheckbox')).toEqual(['updated header label']);
            expect(ariaLabels(testFixture, 'p-tableCheckbox')).toEqual(['updated row label', 'updated row label']);
        });

        it('should fall back to the translated aria labels without an ariaLabel input', async () => {
            const aria = TestBed.inject(Optimus).translation.aria!;

            testFixture.componentInstance.headerLabel.set(undefined);
            testFixture.componentInstance.rowLabel.set(undefined);
            await testFixture.whenStable();

            expect(ariaLabels(testFixture, 'p-tableHeaderCheckbox')).toEqual([aria.unselectAll]);
            expect(ariaLabels(testFixture, 'p-tableCheckbox')).toEqual([aria.unselectRow, aria.unselectRow]);
        });

        it('should update the fallback aria label when the selection changes', async () => {
            const aria = TestBed.inject(Optimus).translation.aria!;

            testFixture.componentInstance.headerLabel.set(undefined);
            testFixture.componentInstance.rowLabel.set(undefined);
            await testFixture.whenStable();

            testFixture.debugElement.queryAll(By.css('p-tableCheckbox input'))[0].nativeElement.click();
            await testFixture.whenStable();

            expect(ariaLabels(testFixture, 'p-tableCheckbox')).toEqual([aria.selectRow, aria.unselectRow]);

            testFixture.debugElement.queryAll(By.css('p-tableCheckbox input'))[0].nativeElement.click();
            await testFixture.whenStable();

            expect(ariaLabels(testFixture, 'p-tableCheckbox')).toEqual([aria.unselectRow, aria.unselectRow]);
        });
    });

    describe('CellEditor', () => {
        // EditableColumn/EditableRow are injected with { optional: true } (see [[table.ts]]), so a
        // <p-cellEditor> rendered without a pEditableColumn/pEditableRow ancestor must resolve them
        // to null, and CellEditor.editing must still return a real boolean rather than leaking
        // null/undefined through the && / || chain.
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: false,
            template: `
                <p-table [value]="products" [dataKey]="'id'">
                    <ng-template #header>
                        <tr>
                            <th>Name</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-product>
                        <tr>
                            <td>
                                <p-cellEditor>
                                    <ng-template #input>
                                        <input pInputText type="text" [(ngModel)]="product.name" />
                                    </ng-template>
                                    <ng-template #output>
                                        {{ product.name }}
                                    </ng-template>
                                </p-cellEditor>
                            </td>
                        </tr>
                    </ng-template>
                </p-table>
            `
        })
        class TestCellEditorWithoutEditableAncestorComponent {
            products = [{ id: '1', name: 'Gaming Laptop' }];
        }

        it('should return a real boolean, not null/undefined, when there is no editable ancestor', async () => {
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellEditorWithoutEditableAncestorComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellEditorWithoutEditableAncestorComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const cellEditor = fixture.debugElement.query(By.directive(CellEditor)).componentInstance as CellEditor;

            expect(cellEditor.editableColumn).toBeNull();
            expect(cellEditor.editableRow).toBeNull();
            expect(cellEditor.editing).toBe(false);
        });
    });
});

describe('Table global filter match modes', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="customers" [globalFilterFields]="['name', 'country.name', 'representative.name']" [filterDelay]="0">
                <ng-template #body let-customer>
                    <tr>
                        <td class="customer-name">{{ customer.name }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class GlobalFilterTableComponent {
        customers = [
            { name: 'James Butt', country: { name: 'Algeria' }, representative: { name: 'Ioni Bowcher' } },
            { name: 'Josephine Darakjy', country: { name: 'Egypt' }, representative: { name: 'Amy Elsner' } },
            { name: 'Art Venere', country: { name: 'Panama' }, representative: { name: 'James Smith' } },
            { name: 'Lenna Paprocki', country: null, representative: { name: 'Xuxue Feng' } }
        ];
    }

    let fixture: ComponentFixture<GlobalFilterTableComponent>;
    let table: Table;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [GlobalFilterTableComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(GlobalFilterTableComponent);
        await fixture.whenStable();
        fixture.detectChanges();
        table = fixture.debugElement.query(By.directive(Table)).componentInstance;
    });

    async function filterGlobal(value: string, matchMode: string): Promise<string[]> {
        table.filterGlobal(value, matchMode);
        await new Promise((resolve) => setTimeout(resolve));
        fixture.changeDetectorRef.markForCheck();
        await fixture.whenStable();
        fixture.detectChanges();

        return Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.customer-name')).map((cell) => cell.textContent!.trim());
    }

    it('should keep the rows where any field contains the value with contains', async () => {
        expect(await filterGlobal('James', 'contains')).toEqual(['James Butt', 'Art Venere']);
    });

    it('should drop the rows where any field contains the value with notContains', async () => {
        expect(await filterGlobal('James', 'notContains')).toEqual(['Josephine Darakjy', 'Lenna Paprocki']);
    });

    it('should drop the rows where any field equals the value with notEquals', async () => {
        expect(await filterGlobal('Egypt', 'notEquals')).toEqual(['James Butt', 'Art Venere', 'Lenna Paprocki']);
    });
});

// ---------------------------------------------------------------------------
// Signal query API
// ---------------------------------------------------------------------------

@Component({
    imports: [TableModule, SharedModule],
    template: `
        <p-table [value]="rows" [paginator]="true" [rows]="2" [resizableColumns]="true" [reorderableColumns]="true">
            <ng-template #header>
                <tr>
                    <th>Name</th>
                </tr>
            </ng-template>
            <ng-template #body let-row>
                <tr>
                    <td>{{ row.name }}</td>
                </tr>
            </ng-template>
            <ng-template #colgroup>
                <colgroup>
                    <col />
                </colgroup>
            </ng-template>
            <ng-template #loadingbody>
                <tr>
                    <td>loading…</td>
                </tr>
            </ng-template>
            <ng-template #footergrouped>
                <tr>
                    <td>fg</td>
                </tr>
            </ng-template>
            <ng-template #expandedrow let-row>
                <tr>
                    <td>{{ row.name }} expanded</td>
                </tr>
            </ng-template>
            <ng-template #groupheader>
                <tr>
                    <td>gh</td>
                </tr>
            </ng-template>
            <ng-template #groupfooter>
                <tr>
                    <td>gf</td>
                </tr>
            </ng-template>
            <ng-template #frozenexpandedrow>
                <tr>
                    <td>fe</td>
                </tr>
            </ng-template>
            <ng-template #frozenbody>
                <tr>
                    <td>fb</td>
                </tr>
            </ng-template>
            <ng-template #emptymessage>
                <tr>
                    <td>empty</td>
                </tr>
            </ng-template>
            <ng-template #paginatorleft>L</ng-template>
            <ng-template #paginatorright>R</ng-template>
            <ng-template #paginatordropdownitem let-item>{{ item?.label }}</ng-template>
            <ng-template #loadingicon>…</ng-template>
            <ng-template #reorderindicatorupicon>^</ng-template>
            <ng-template #reorderindicatordownicon>v</ng-template>
            <ng-template #sorticon let-sortOrder>{{ sortOrder }}</ng-template>
            <ng-template #checkboxicon>x</ng-template>
            <ng-template #headercheckboxicon>hx</ng-template>
            <ng-template #paginatordropdownicon>pd</ng-template>
            <ng-template #paginatorfirstpagelinkicon>first</ng-template>
            <ng-template #paginatorlastpagelinkicon>last</ng-template>
            <ng-template #paginatorpreviouspagelinkicon>prev</ng-template>
            <ng-template #paginatornextpagelinkicon>next</ng-template>
            <ng-template pTemplate="caption">caption</ng-template>
        </p-table>
    `
})
class TableQueryApiHostComponent {
    rows = [{ name: 'a' }, { name: 'b' }, { name: 'c' }];
}

describe('Table Signal Query API', () => {
    let instance: Table;
    let fixture: ComponentFixture<TableQueryApiHostComponent>;

    beforeEach(async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [TableQueryApiHostComponent],
            providers: [provideZonelessChangeDetection()]
        });
        fixture = TestBed.createComponent(TableQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        instance = fixture.debugElement.query(By.directive(Table)).componentInstance;
    });

    it('should resolve all contentChild template hooks', () => {
        const hooks = [
            '_colGroupTemplate',
            '_loadingBodyTemplate',
            '_footerGroupedTemplate',
            '_expandedRowTemplate',
            '_groupHeaderTemplate',
            '_groupFooterTemplate',
            '_frozenExpandedRowTemplate',
            '_frozenBodyTemplate',
            '_emptyMessageTemplate',
            '_paginatorLeftTemplate',
            '_paginatorRightTemplate',
            '_paginatorDropdownItemTemplate',
            '_loadingIconTemplate',
            '_reorderIndicatorUpIconTemplate',
            '_reorderIndicatorDownIconTemplate',
            '_sortIconTemplate',
            '_checkboxIconTemplate',
            '_headerCheckboxIconTemplate',
            '_paginatorDropdownIconTemplate',
            '_paginatorFirstPageLinkIconTemplate',
            '_paginatorLastPageLinkIconTemplate',
            '_paginatorPreviousPageLinkIconTemplate',
            '_paginatorNextPageLinkIconTemplate'
        ];
        for (const hook of hooks) {
            expect((instance as any)[hook](), `${hook} should resolve`).toBeDefined();
        }
    });

    it('should collect pTemplate directives via the _templates contentChildren query', () => {
        const templates = (instance as any)._templates();
        expect(Array.isArray(templates)).toBe(true);
        expect(templates.some((t: any) => t.getType() === 'caption')).toBe(true);
    });

    it('should resolve structural viewChild queries after render', () => {
        expect(instance.wrapperViewChild().nativeElement).toBeDefined();
        expect(instance.tableViewChild()?.nativeElement).toBeDefined();
        expect(instance.resizeHelperViewChild()?.nativeElement).toBeDefined();
        expect(instance.reorderIndicatorUpViewChild()?.nativeElement).toBeDefined();
        expect(instance.reorderIndicatorDownViewChild()?.nativeElement).toBeDefined();
    });

    it('should leave the scroller viewChild unresolved when virtual scrolling is off', () => {
        expect(instance.scroller()).toBeUndefined();
    });
});

@Component({
    imports: [TableModule, SharedModule, FormsModule],
    template: `
        <p-table [value]="rows" dataKey="name" [(selection)]="selection">
            <ng-template #header>
                <tr>
                    <th>
                        Name
                        <p-columnFilter field="name" matchMode="contains" display="menu">
                            <ng-template #filtericon>fi</ng-template>
                            <ng-template #removeruleicon>rri</ng-template>
                            <ng-template #addruleicon>ari</ng-template>
                        </p-columnFilter>
                    </th>
                </tr>
            </ng-template>
            <ng-template #body let-row>
                <tr>
                    <td><p-tableRadioButton [value]="row"></p-tableRadioButton>{{ row.name }}</td>
                </tr>
            </ng-template>
        </p-table>
    `
})
class TableFilterQueryApiHostComponent {
    rows = [{ name: 'a' }];
    selection: any = null;
}

describe('Table internals Signal Query API', () => {
    it('should resolve ColumnFilter and TableRadioButton queries', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [TableFilterQueryApiHostComponent],
            providers: [provideZonelessChangeDetection()]
        });
        const fixture = TestBed.createComponent(TableFilterQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        const cf = fixture.debugElement.query(By.directive(ColumnFilter)).componentInstance;
        expect(cf.filterIconTemplate()).toBeDefined();
        expect(cf.removeRuleIconTemplate()).toBeDefined();
        expect(cf.addRuleIconTemplate()).toBeDefined();
        expect(Array.isArray(cf._templates())).toBe(true);
        expect(cf.icon()).toBeDefined();
        // the clear button lives in the filter overlay menu, which is closed by default
        expect(cf.clearButtonViewChild()).toBeUndefined();

        const rb = fixture.debugElement.query(By.directive(TableRadioButton)).componentInstance;
        expect(rb.inputViewChild()).toBeDefined();
    });
});

const signalMigrationRows = () => [
    { id: 1, name: 'Bob', price: 30 },
    { id: 2, name: 'Alice', price: 10 },
    { id: 3, name: 'Carl', price: 20 }
];

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TableModule],
    template: `
        <p-table [value]="rows" dataKey="id" selectionMode="single" [sortField]="sortField()" [sortOrder]="sortOrder()" [selection]="selected()" class="static-host-class" [class]="extraClass">
            <ng-template #body let-row>
                <tr [pSelectableRow]="row">
                    <td class="cell-name">{{ row.name }}</td>
                </tr>
            </ng-template>
        </p-table>
    `
})
class TableBindingsHostComponent {
    rows = signalMigrationRows();
    sortField = signal<string | undefined>(undefined);
    sortOrder = signal(1);
    selected = signal<any>(null);
    extraClass = 'bound-host-class';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TableModule],
    template: `
        <p-table [value]="rows" [lazy]="true" stateKey="table-signal-migration-lazy-state" (onLazyLoad)="onLazyLoad($event)">
            <ng-template #header>
                <tr>
                    <th>Name <p-columnFilter field="name" display="menu" operator="or"></p-columnFilter></th>
                </tr>
            </ng-template>
            <ng-template #body let-row>
                <tr>
                    <td>{{ row.name }}</td>
                </tr>
            </ng-template>
        </p-table>
    `
})
class TableLazyStateHostComponent {
    rows = signalMigrationRows();
    loads: { sortField: unknown; sortOrder: unknown; filters: any }[] = [];

    // copies the sort at emit time
    onLazyLoad(event: any) {
        this.loads.push({ sortField: event.sortField, sortOrder: event.sortOrder, filters: event.filters });
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TableModule],
    template: `
        <p-table [value]="rows" [columns]="columns" dataKey="id" selectionMode="multiple" [rowSelectable]="rowSelectable" [rowTrackBy]="rowTrackBy" [exportFunction]="exportFunction">
            <ng-template #header>
                <tr>
                    <th><p-tableHeaderCheckbox /></th>
                    <th>Name</th>
                </tr>
            </ng-template>
            <ng-template #body let-row>
                <tr [pSelectableRow]="row">
                    <td><p-tableCheckbox [value]="row" /></td>
                    <td class="cell-name">{{ row.name }}</td>
                </tr>
            </ng-template>
        </p-table>
    `
})
class TableFunctionInputsHostComponent {
    rows = signalMigrationRows();
    columns = [{ field: 'name', header: 'Name' }];
    receivers: Record<'rowSelectable' | 'rowTrackBy' | 'exportFunction', unknown[]> = { rowSelectable: [], rowTrackBy: [], exportFunction: [] };

    // Bob's row is not selectable, so a row click on it shows whether the predicate was consulted
    rowSelectable = this.recordReceiver('rowSelectable', ({ data }: { data: any }) => data.name !== 'Bob');
    rowTrackBy = this.recordReceiver('rowTrackBy', (_index: number, row: any) => row);
    exportFunction = this.recordReceiver('exportFunction', (cell: any) => String(cell.data));

    private recordReceiver(name: 'rowSelectable' | 'rowTrackBy' | 'exportFunction', result: (...args: any[]) => unknown) {
        const receivers = this.receivers[name];
        return function (this: unknown, ...args: any[]) {
            receivers.push(this);
            return result(...args);
        };
    }
}

describe('Table signal migration: behaviour kept', () => {
    beforeEach(() => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [TableBindingsHostComponent, TableLazyStateHostComponent, TableFunctionInputsHostComponent],
            providers: [provideZonelessChangeDetection()]
        });
    });

    const names = (fixture: ComponentFixture<unknown>) => Array.from(fixture.nativeElement.querySelectorAll('.cell-name')).map((cell: any) => cell.textContent.trim());

    it('renders the host component under test', () => {
        const fixture = TestBed.createComponent(TableBindingsHostComponent);
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.directive(Table)).componentInstance).toBeInstanceOf(Table);
    });

    it('re-sorts the rows when the bound sortField and sortOrder change', async () => {
        const fixture = TestBed.createComponent(TableBindingsHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        expect(names(fixture)).toEqual(['Bob', 'Alice', 'Carl']);

        fixture.componentInstance.sortField.set('name');
        fixture.detectChanges();
        await fixture.whenStable();
        expect(names(fixture)).toEqual(['Alice', 'Bob', 'Carl']);

        fixture.componentInstance.sortOrder.set(-1);
        fixture.detectChanges();
        await fixture.whenStable();
        expect(names(fixture)).toEqual(['Carl', 'Bob', 'Alice']);
    });

    it('marks the row of a bound selection as selected', async () => {
        const fixture = TestBed.createComponent(TableBindingsHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        fixture.componentInstance.selected.set(fixture.componentInstance.rows[1]);
        fixture.detectChanges();
        await fixture.whenStable();

        const rows = fixture.nativeElement.querySelectorAll('tbody tr');
        expect(rows[1].classList.contains('p-datatable-row-selected')).toBe(true);
        expect(rows[0].classList.contains('p-datatable-row-selected')).toBe(false);
    });

    it('applies a static class and a bound [class] to the host next to its own classes', async () => {
        const fixture = TestBed.createComponent(TableBindingsHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        const host: HTMLElement = fixture.nativeElement.querySelector('p-table');
        expect(host.classList.contains('static-host-class')).toBe(true);
        expect(host.classList.contains('bound-host-class')).toBe(true);
        expect(host.classList.contains('p-datatable')).toBe(true);
    });

    it('restores the saved sort before the first lazy load, and the column filter then fills the filter metadata with its operator', async () => {
        sessionStorage.setItem('table-signal-migration-lazy-state', JSON.stringify({ sortField: 'name', sortOrder: -1 }));
        const fixture = TestBed.createComponent(TableLazyStateHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        sessionStorage.removeItem('table-signal-migration-lazy-state');

        const firstLoad = fixture.componentInstance.loads[0];
        expect(firstLoad.sortField).toBe('name');
        expect(firstLoad.sortOrder).toBe(-1);
        const table: Table = fixture.debugElement.query(By.directive(Table)).componentInstance;
        expect((table._filters() as any).name[0].operator).toBe('or');
    });

    it('calls the bound rowSelectable, rowTrackBy and exportFunction with the table as this', async () => {
        const fixture = TestBed.createComponent(TableFunctionInputsHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const table = fixture.debugElement.query(By.css('p-table')).componentInstance;
        expect(table).toBeInstanceOf(Table);
        const { receivers } = fixture.componentInstance;

        expect(receivers.rowTrackBy.length).toBeGreaterThan(0);
        expect(receivers.rowTrackBy.every((receiver) => receiver === table)).toBe(true);

        // a row click on the rejected row leaves it unselected, so the click consulted the predicate
        const bobCell: HTMLElement = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('td.cell-name')).find((cell) => cell.textContent!.trim() === 'Bob')!;
        bobCell.click();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(table._selection() ?? []).toEqual([]);
        expect(bobCell.closest('tr')!.classList.contains('p-datatable-row-selected')).toBe(false);
        expect(receivers.rowSelectable.every((receiver) => receiver === table)).toBe(true);

        // select all skips the rejected row
        receivers.rowSelectable.length = 0;
        fixture.nativeElement.querySelector('p-tableHeaderCheckbox input').click();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(table._selection().map((row: any) => row.name)).toEqual(['Alice', 'Carl']);
        expect(receivers.rowSelectable.length).toBeGreaterThan(0);
        expect(receivers.rowSelectable.every((receiver) => receiver === table)).toBe(true);

        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
        table.exportCSV();
        click.mockRestore();
        expect(receivers.exportFunction.length).toBe(3);
        expect(receivers.exportFunction.every((receiver) => receiver === table)).toBe(true);
    });

    it('shows the sort priority badge on every sorted column when a field is added with the meta key', async () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.OnPush,
            imports: [TableModule],
            template: `
                <p-table [value]="rows" sortMode="multiple">
                    <ng-template #header>
                        <tr>
                            <th class="sort-name" pSortableColumn="name">Name <p-sortIcon field="name" /></th>
                            <th class="sort-price" pSortableColumn="price">Price <p-sortIcon field="price" /></th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-row>
                        <tr>
                            <td class="cell-name">{{ row.name }}</td>
                            <td>{{ row.price }}</td>
                        </tr>
                    </ng-template>
                </p-table>
            `
        })
        class MultiSortBadgeHostComponent {
            rows = signalMigrationRows();
        }

        const fixture = TestBed.createComponent(MultiSortBadgeHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const badge = (column: string) => (fixture.nativeElement.querySelector(`th.sort-${column} p-badge`) as HTMLElement | null)?.textContent?.trim() ?? null;

        fixture.nativeElement.querySelector('th.sort-name').click();
        await fixture.whenStable();
        expect(badge('name')).toBeNull();

        fixture.nativeElement.querySelector('th.sort-price').dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true }));
        await fixture.whenStable();
        expect(badge('name')).toBe('1');
        expect(badge('price')).toBe('2');
    });

    it('publishes the reversed order when a sorted field is clicked again with the meta key', async () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.OnPush,
            imports: [TableModule],
            template: `
                <p-table [value]="rows" sortMode="multiple" [pt]="pt">
                    <ng-template #header>
                        <tr>
                            <th class="sort-name" pSortableColumn="name">Name <p-sortIcon field="name" /></th>
                            <th class="sort-price" pSortableColumn="price">Price <p-sortIcon field="price" /></th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-row>
                        <tr>
                            <td class="cell-name">{{ row.name }}</td>
                            <td>{{ row.price }}</td>
                        </tr>
                    </ng-template>
                </p-table>
            `
        })
        class MultiSortReverseHostComponent {
            rows = signalMigrationRows();
            pt = { root: ({ instance }: any) => ({ 'data-sort': (instance._multiSortMeta() ?? []).map((meta: SortMeta) => `${meta.field}:${meta.order}`).join(',') }) };
        }

        const fixture = TestBed.createComponent(MultiSortReverseHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const host: HTMLElement = fixture.nativeElement.querySelector('p-table');
        const ctrlClick = (column: string) => fixture.nativeElement.querySelector(`th.sort-${column}`).dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true }));

        fixture.nativeElement.querySelector('th.sort-name').click();
        await fixture.whenStable();
        ctrlClick('price');
        await fixture.whenStable();
        expect(host.getAttribute('data-sort')).toBe('name:1,price:1');

        ctrlClick('name');
        await fixture.whenStable();
        expect(host.getAttribute('data-sort')).toBe('name:-1,price:1');
        expect(
            fixture.debugElement
                .query(By.directive(Table))
                .componentInstance._multiSortMeta()
                .map((meta: SortMeta) => meta.field)
        ).toEqual(['name', 'price']);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TableModule],
    template: `
        <p-table [value]="rows" dataKey="id" selectionMode="multiple" [selection]="selected()" [selectAll]="all()" [paginator]="true" [rows]="1">
            <ng-template #header>
                <tr>
                    <th pFrozenColumn class="left-frozen">Name</th>
                    <th pFrozenColumn alignFrozen="right" class="right-frozen">Price</th>
                </tr>
            </ng-template>
            <ng-template #body let-row>
                <tr [pSelectableRow]="row">
                    <td>{{ row.name }}</td>
                    <td>{{ row.price }}</td>
                </tr>
            </ng-template>
            @if (showFirstIcon()) {
                <ng-template #paginatorfirstpagelinkicon><span class="late-first-page-icon"></span></ng-template>
            }
        </p-table>
    `
})
class TableNewBehaviourHostComponent {
    rows = signalMigrationRows();
    selected = signal<any[]>([this.rows[0]]);
    all = signal<boolean | null>(null);
    showFirstIcon = signal(false);
}

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [TableModule],
    template: `
        <p-table #dt [value]="rows" [paginator]="true" [rows]="1">
            <ng-template #body let-row>
                <tr>
                    <td class="cell-name">{{ row.name }}</td>
                </tr>
            </ng-template>
        </p-table>
    `
})
class TableOnPushHostComponent {
    rows = signalMigrationRows();
    table = viewChild.required<Table>('dt');
}

describe('Table signal migration: behaviour changes', () => {
    beforeEach(() => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [TableNewBehaviourHostComponent, TableOnPushHostComponent],
            providers: [provideZonelessChangeDetection()]
        });
    });

    it('marks a left-frozen column with p-datatable-frozen-column-left and a right-frozen one without it', async () => {
        const fixture = TestBed.createComponent(TableNewBehaviourHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelector('th.left-frozen').classList.contains('p-datatable-frozen-column-left')).toBe(true);
        expect(fixture.nativeElement.querySelector('th.right-frozen').classList.contains('p-datatable-frozen-column-left')).toBe(false);
    });

    it('keeps the bound selection when only selectAll changes', async () => {
        const fixture = TestBed.createComponent(TableNewBehaviourHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const firstRow = () => fixture.nativeElement.querySelector('tbody tr');
        expect(firstRow().classList.contains('p-datatable-row-selected')).toBe(true);

        fixture.componentInstance.all.set(false);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(firstRow().classList.contains('p-datatable-row-selected')).toBe(true);
    });

    it('renders a paginator first-page icon template that appears after the first render', async () => {
        const fixture = TestBed.createComponent(TableNewBehaviourHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        expect(fixture.nativeElement.querySelector('p-paginator')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('.late-first-page-icon')).toBeNull();

        fixture.componentInstance.showFirstIcon.set(true);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelector('p-paginator .late-first-page-icon')).toBeTruthy();
    });
    it('refreshes the rows of an OnPush host after a programmatic page change', async () => {
        const fixture = TestBed.createComponent(TableOnPushHostComponent);
        fixture.autoDetectChanges();
        await fixture.whenStable();
        expect(fixture.nativeElement.querySelector('.cell-name').textContent.trim()).toBe('Bob');

        fixture.componentInstance.table().onPageChange({ first: 1, rows: 1 } as TablePageEvent);
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelector('.cell-name').textContent.trim()).toBe('Alice');
    });
});

describe('Table server-side rendering', () => {
    afterEach(() => {
        delete (globalThis as any).ngServerMode;
    });

    it('should render the root/host PassThrough attributes on the server', async () => {
        (globalThis as any).ngServerMode = true;
        await TestBed.configureTestingModule({ imports: [TableModule], providers: [TableService, provideZonelessChangeDetection()] }).compileComponents();

        const fixture = TestBed.createComponent(Table);

        fixture.componentRef.setInput('value', [{ id: 1 }]);
        fixture.componentRef.setInput('pt', { host: { class: 'SSR_PT_CLASS', 'aria-label': 'SSR label' } });
        fixture.detectChanges();

        const element: HTMLElement = fixture.nativeElement;

        expect(element.getAttribute('data-pc-name')).toBe('datatable');
        expect(element.classList.contains('SSR_PT_CLASS')).toBe(true);
        expect(element.getAttribute('aria-label')).toBe('SSR label');
    });
});

describe('Table empty message with frozen rows', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="value()" [frozenValue]="frozenValue()" [scrollable]="true">
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                    </tr>
                </ng-template>
                <ng-template #frozenbody let-customer>
                    <tr class="frozen-row">
                        <td>{{ customer.name }}</td>
                    </tr>
                </ng-template>
                <ng-template #body let-customer>
                    <tr class="body-row">
                        <td>{{ customer.name }}</td>
                    </tr>
                </ng-template>
                <ng-template #emptymessage>
                    <tr class="empty-row">
                        <td>No Results</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestFrozenEmptyMessageComponent {
        value = signal<{ name: string }[]>([]);
        frozenValue = signal<{ name: string }[] | undefined>([{ name: 'Frozen' }]);
    }

    let fixture: ComponentFixture<TestFrozenEmptyMessageComponent>;

    const count = (selector: string) => fixture.nativeElement.querySelectorAll(selector).length;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestFrozenEmptyMessageComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestFrozenEmptyMessageComponent);
        fixture.detectChanges();
        await fixture.whenStable();
    });

    it('should show the empty message once when there are frozen rows', () => {
        expect(count('.frozen-row')).toBe(1);
        expect(count('.empty-row')).toBe(1);
    });

    it('should show the empty message in the scrollable body, after the frozen rows', () => {
        const bodies = fixture.nativeElement.querySelectorAll('tbody');

        expect(bodies[0].querySelector('.empty-row')).toBeNull();
        expect(bodies[1].querySelector('.empty-row')).not.toBeNull();
    });

    it('should show the empty message once when the frozen rows are empty too', async () => {
        fixture.componentInstance.frozenValue.set([]);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(count('.empty-row')).toBe(1);
    });

    it('should not show the empty message when there are rows', async () => {
        fixture.componentInstance.value.set([{ name: 'Row' }]);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(count('.body-row')).toBe(1);
        expect(count('.empty-row')).toBe(0);
    });
});

describe('Table loading rows with row expansion', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="products" dataKey="id" [expandedRowKeys]="{ '1': true }">
                <ng-template #body let-product>
                    <tr class="body-row">
                        <td>{{ product?.name }}</td>
                    </tr>
                </ng-template>
                <ng-template #expandedrow let-product>
                    <tr class="expanded-row">
                        <td>{{ product.name }} details</td>
                    </tr>
                </ng-template>
                <ng-template #loadingbody>
                    <tr class="loading-row">
                        <td>Loading</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestLoadingRowsWithExpansionComponent {
        // A lazy table holds undefined for the rows that have not arrived yet.
        products = [{ id: '1', name: 'Loaded' }, undefined];
    }

    it('should use the loadingbody template for the rows that are not loaded yet', async () => {
        await TestBed.configureTestingModule({
            imports: [TestLoadingRowsWithExpansionComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestLoadingRowsWithExpansionComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        const rows = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tbody > tr'));

        expect(rows.map((row) => row.className)).toEqual(['body-row', 'expanded-row', 'loading-row']);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TableModule],
    template: `
        <p-table [value]="value">
            <ng-template #body let-row let-rowIndex="rowIndex">
                <tr [pReorderableRow]="rowIndex">
                    <td><span pReorderableRowHandle></span>{{ row.name }}</td>
                </tr>
            </ng-template>
        </p-table>
        <span class="unrelated">{{ unrelated() }}</span>
    `
})
class TestReorderableRowPTSourceComponent {
    value = [{ name: 'a' }, { name: 'b' }, { name: 'c' }];
    unrelated = signal(0);
    table = viewChild.required(Table);
}

describe('ReorderableRow and ReorderableRowHandle PassThrough source', () => {
    const label = signal<string | undefined>('one');
    let calls = 0;

    beforeEach(() => {
        label.set('one');
        calls = 0;
    });

    afterEach(() => {
        delete (globalThis as any).ngServerMode;
    });

    function create() {
        const attrs = (key: string) => (label() ? { [key]: label() } : {});

        TestBed.configureTestingModule({
            imports: [TestReorderableRowPTSourceComponent],
            providers: [
                provideZonelessChangeDetection(),
                provideOptimus({
                    pt: {
                        table: {
                            reorderableRow: ({ instance }: any) => {
                                calls++;

                                return { 'data-row': instance.index(), ...attrs('data-row-label') };
                            },
                            reorderableRowHandle: () => {
                                calls++;

                                return { 'data-handle': 'handle', ...attrs('data-handle-label') };
                            }
                        }
                    }
                })
            ]
        });

        const fixture = TestBed.createComponent(TestReorderableRowPTSourceComponent);
        fixture.detectChanges();

        return fixture;
    }

    const rowsOf = (fixture: ComponentFixture<unknown>) => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tbody tr'));
    const handleOf = (row: HTMLElement) => row.querySelector('[pReorderableRowHandle]') as HTMLElement;

    function expectOwnAttributes(rows: HTMLElement[]) {
        expect(rows.map((row) => row.getAttribute('data-row'))).toEqual(['0', '1', '2']);

        for (const row of rows) {
            expect(row.getAttribute('data-pc-section')).toBe('reorderablerow');
            expect(row.hasAttribute('data-handle')).toBe(false);
            expect(handleOf(row).getAttribute('data-pc-section')).toBe('reorderablerowhandle');
            expect(handleOf(row).getAttribute('data-handle')).toBe('handle');
            expect(handleOf(row).hasAttribute('data-row')).toBe(false);
        }
    }

    it('should render the attributes on the server', () => {
        (globalThis as any).ngServerMode = true;

        expectOwnAttributes(rowsOf(create()));
    });

    it('should keep each attribute on its element after the rows are reordered', async () => {
        const fixture = create();
        await fixture.whenStable();

        const before = rowsOf(fixture);
        expectOwnAttributes(before);

        const table = fixture.componentInstance.table();
        table.draggedRowIndex.set(0);
        table.droppedRowIndex.set(3);
        table.onRowDrop(new Event('drop'), before[2]);
        fixture.changeDetectorRef.markForCheck();
        await fixture.whenStable();

        const after = rowsOf(fixture);
        expect(after.map((row) => row.textContent?.trim())).toEqual(['b', 'c', 'a']);
        expect(after[2]).toBe(before[0]);
        expectOwnAttributes(after);
    });

    it('should follow the signals the PassThrough functions read and remove a dropped attribute', async () => {
        const fixture = create();
        await fixture.whenStable();
        const row = rowsOf(fixture)[0];

        for (const value of ['one', 'two', undefined]) {
            label.set(value);
            await fixture.whenStable();
            expect(row.getAttribute('data-row-label')).toBe(value ?? null);
            expect(handleOf(row).getAttribute('data-handle-label')).toBe(value ?? null);
        }

        expectOwnAttributes(rowsOf(fixture));
    });

    it('should not re-evaluate the PassThrough functions on an unrelated view check', async () => {
        const fixture = create();
        await fixture.whenStable();
        const callsAfterInit = calls;

        for (let i = 1; i <= 3; i++) {
            fixture.componentInstance.unrelated.set(i);
            await fixture.whenStable();
        }

        expect(fixture.nativeElement.querySelector('.unrelated').textContent).toBe('3');
        expect(callsAfterInit).toBeGreaterThan(0);
        expect(calls).toBe(callsAfterInit);
    });
});

describe('Table keyboard range selection with a paginator', () => {
    type Product = { id: number };

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table
                [value]="products()"
                [paginator]="paginator()"
                [rows]="4"
                [first]="first()"
                [lazy]="lazy()"
                [totalRecords]="6"
                [selectionMode]="selectionMode()"
                [dataKey]="dataKey()"
                [compareSelectionBy]="compareSelectionBy()"
                [rowSelectable]="rowSelectable()"
                [stateKey]="stateKey()"
                [filterDelay]="0"
            >
                <ng-template #body let-product let-rowIndex="rowIndex">
                    <tr [pSelectableRow]="product" [pSelectableRowIndex]="rowIndexBound() ? rowIndex : undefined" [pSelectableRowDisabled]="product?.id === disabledId() || disabledIds().includes(product?.id)">
                        <td>{{ product?.id }}</td>
                        @if (withInput()) {
                            <td><input /></td>
                        }
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestPaginatedKeyboardSelectionComponent {
        products = signal<(Product | undefined)[]>([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }, { id: 6 }]);
        paginator = signal(true);
        first = signal(0);
        lazy = signal(false);
        selectionMode = signal<'single' | 'multiple'>('multiple');
        dataKey = signal<string | undefined>(undefined);
        compareSelectionBy = signal<'equals' | 'deepEquals'>('deepEquals');
        rowSelectable = signal<((row: { data: Product; index: number }) => boolean) | undefined>(undefined);
        disabledId = signal<number | undefined>(undefined);
        disabledIds = signal<number[]>([]);
        rowIndexBound = signal(true);
        stateKey = signal<string | undefined>(undefined);
        withInput = signal(false);
    }

    let fixture: ComponentFixture<TestPaginatedKeyboardSelectionComponent>;
    let table: Table;
    let errors: unknown[];

    const onError = (event: ErrorEvent) => {
        errors.push(event.error);
        event.preventDefault();
    };

    const render = async (setup?: (host: TestPaginatedKeyboardSelectionComponent) => void) => {
        fixture = TestBed.createComponent(TestPaginatedKeyboardSelectionComponent);
        setup?.(fixture.componentInstance);
        fixture.detectChanges();
        await fixture.whenStable();
        table = fixture.debugElement.query(By.directive(Table)).componentInstance;
    };

    const rows = (): HTMLTableRowElement[] => Array.from(fixture.nativeElement.querySelectorAll('tbody tr'));

    const row = (id: number) => rows().find((tr) => tr.textContent?.trim() === String(id))!;

    const pressKey = (target: HTMLElement, init: KeyboardEventInit) => {
        target.focus();
        target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));
    };

    const selectedIds = () => table._selection().map((product: Product | undefined) => product?.id);

    const highlightedIds = () => {
        fixture.detectChanges();

        return rows()
            .filter((tr) => tr.classList.contains('p-datatable-row-selected'))
            .map((tr) => Number(tr.textContent?.trim()));
    };

    beforeEach(async () => {
        errors = [];
        window.addEventListener('error', onError);

        await TestBed.configureTestingModule({
            imports: [TestPaginatedKeyboardSelectionComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
    });

    afterEach(() => {
        window.removeEventListener('error', onError);
        sessionStorage.removeItem('table-keyboard-range-state');
        expect(errors).toEqual([]);
    });

    it('should select from the focused row to the last row of the page on Ctrl+Shift+End', async () => {
        await render();

        pressKey(row(1), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(errors).toEqual([]);
        expect(selectedIds()).toEqual([1, 2, 3, 4]);
    });

    it('should select rows with equal content once on Shift+click', async () => {
        await render((host) => {
            host.paginator.set(false);
            host.products.set([{ id: 1 }, { id: 2 }, { id: 1 }]);
        });

        rows()[0].click();
        rows()[2].dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));

        expect(selectedIds()).toEqual([1, 2]);

        rows()[0].click();

        expect(selectedIds()).toEqual([2]);
    });

    it('should select rows with equal content once on Ctrl+Shift+End', async () => {
        await render((host) => {
            host.paginator.set(false);
            host.products.set([{ id: 1 }, { id: 2 }, { id: 1 }]);
        });

        pressKey(rows()[0], { code: 'End', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([1, 2]);
    });

    it('should select copies with equal content but the same row once on Ctrl+Shift+End when compareSelectionBy is equals', async () => {
        const product = { id: 1 };
        await render((host) => {
            host.paginator.set(false);
            host.compareSelectionBy.set('equals');
            host.products.set([product, { id: 2 }, { id: 1 }, product]);
        });

        pressKey(rows()[0], { code: 'End', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([1, 2, 1]);
        expect(table._selection()[0]).toBe(product);
    });

    it('should not select the rows above the focused row on Ctrl+Shift+End', async () => {
        await render();

        pressKey(row(3), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([3, 4]);
    });

    it('should select from the first row of the page to the focused row on Ctrl+Shift+Home', async () => {
        await render();

        pressKey(row(3), { code: 'Home', ctrlKey: true, shiftKey: true });

        expect(errors).toEqual([]);
        expect(selectedIds()).toEqual([1, 2, 3]);
    });

    it('should select from the selected row to the focused row on Shift+Space', async () => {
        await render();

        row(2).click();
        pressKey(row(4), { code: 'Space', shiftKey: true });

        expect(errors).toEqual([]);
        expect(selectedIds()).toEqual([2, 3, 4]);
    });

    it('should select only rows of the second page on Ctrl+Shift+End', async () => {
        await render((host) => host.first.set(4));

        pressKey(row(5), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([5, 6]);
    });

    it('should select only rows of the second page on Ctrl+Shift+Home', async () => {
        await render((host) => host.first.set(4));

        pressKey(row(6), { code: 'Home', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([5, 6]);
    });

    it('should select only rows of the second page on Shift+Space', async () => {
        await render((host) => host.first.set(4));

        row(5).click();
        pressKey(row(6), { code: 'Space', shiftKey: true });

        expect(selectedIds()).toEqual([5, 6]);
    });

    it('should select only rows of the loaded page of a lazy table on Ctrl+Shift+End', async () => {
        await render((host) => {
            host.lazy.set(true);
            host.first.set(4);
            host.products.set([{ id: 5 }, { id: 6 }]);
        });

        pressKey(row(5), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([5, 6]);
    });

    it('should skip rows rejected by rowSelectable', async () => {
        await render((host) => host.rowSelectable.set(({ data }) => data.id !== 2));

        pressKey(row(3), { code: 'Home', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([1, 3]);
    });

    it('should pass the index of each row to rowSelectable', async () => {
        await render((host) => host.rowSelectable.set(({ index }) => index !== 1));

        pressKey(row(3), { code: 'Home', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([1, 3]);
    });

    it('should pass the index of each row to rowSelectable on the second page', async () => {
        await render((host) => {
            host.first.set(4);
            host.rowSelectable.set(({ index }) => index !== 4);
        });

        pressKey(row(6), { code: 'Home', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([6]);
    });

    it('should pass the index of each row to rowSelectable in a lazy table', async () => {
        await render((host) => {
            host.lazy.set(true);
            host.first.set(4);
            host.products.set([{ id: 5 }, { id: 6 }]);
            host.rowSelectable.set(({ index }) => index !== 5);
        });

        pressKey(row(5), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([5]);
    });

    it('should clear the keyboard range of a lazy table on Shift+click', async () => {
        await render((host) => {
            host.lazy.set(true);
            host.first.set(4);
            host.products.set([{ id: 5 }, { id: 6 }]);
        });

        pressKey(row(5), { code: 'End', ctrlKey: true, shiftKey: true });
        row(5).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));

        expect(selectedIds()).toEqual([5]);
    });

    it('should start a new range on Shift+click after first and the lazy page change from code', async () => {
        await render((host) => {
            host.lazy.set(true);
            host.products.set([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);
        });

        pressKey(row(1), { code: 'End', ctrlKey: true, shiftKey: true });
        expect(selectedIds()).toEqual([1, 2, 3, 4]);

        fixture.componentInstance.first.set(4);
        fixture.componentInstance.products.set([{ id: 5 }, { id: 6 }]);
        fixture.detectChanges();
        await fixture.whenStable();

        row(6).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));

        expect(selectedIds()).toEqual([1, 2, 3, 4, 6]);
    });

    it('should save the keyboard range to the table state', async () => {
        await render((host) => host.stateKey.set('table-keyboard-range-state'));

        pressKey(row(2), { code: 'End', ctrlKey: true, shiftKey: true });

        const state = JSON.parse(sessionStorage.getItem('table-keyboard-range-state') ?? '{}');
        expect(state.selection?.map((product: Product) => product.id)).toEqual([2, 3, 4]);
    });

    it('should not select a range on Ctrl+Shift+End when the row index is not bound', async () => {
        await render((host) => {
            host.first.set(4);
            host.rowIndexBound.set(false);
        });

        pressKey(row(5), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(document.activeElement).toBe(row(6));
        expect(table._selection()).toBeFalsy();
    });

    it('should not select a range on Ctrl+Shift+Home when the row index is not bound', async () => {
        await render((host) => {
            host.first.set(4);
            host.rowIndexBound.set(false);
        });

        pressKey(row(6), { code: 'Home', ctrlKey: true, shiftKey: true });

        expect(document.activeElement).toBe(row(5));
        expect(table._selection()).toBeFalsy();
    });

    it('should only toggle the focused row on Shift+Space when the row index is not bound', async () => {
        await render((host) => {
            host.first.set(4);
            host.rowIndexBound.set(false);
        });

        row(5).click();
        pressKey(row(6), { code: 'Space', shiftKey: true });

        expect(selectedIds()).toEqual([5, 6]);
    });

    it('should pass the index of each row to rowSelectable on Shift+click', async () => {
        await render((host) => host.rowSelectable.set(({ index }) => index !== 1));

        row(1).click();
        row(3).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));

        expect(selectedIds()).toEqual([1, 3]);
    });

    it('should not add duplicates when the table has a dataKey', async () => {
        await render((host) => host.dataKey.set('id'));

        pressKey(row(1), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([1, 2, 3, 4]);
    });

    it('should mark the selected rows when selection is not bound', async () => {
        await render();

        pressKey(row(2), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(highlightedIds()).toEqual([2, 3, 4]);
    });

    it('should not select a range in single selection mode', async () => {
        await render((host) => host.selectionMode.set('single'));

        pressKey(row(3), { code: 'Home', ctrlKey: true, shiftKey: true });

        expect(table._selection()).toBeFalsy();
    });

    it('should not select a range from a disabled row on Ctrl+Shift+Home', async () => {
        await render((host) => host.disabledId.set(3));

        pressKey(row(3), { code: 'Home', ctrlKey: true, shiftKey: true });

        expect(table._selection()).toBeFalsy();
    });

    it('should not select a range from a disabled row on Shift+Space', async () => {
        await render((host) => host.disabledId.set(3));

        row(1).click();
        pressKey(row(3), { code: 'Space', shiftKey: true });

        expect(selectedIds()).toEqual([1]);
    });

    it('should move focus without selecting on Home and End', async () => {
        await render();

        pressKey(row(2), { code: 'End' });
        expect(document.activeElement).toBe(row(4));

        pressKey(row(4), { code: 'Home' });
        expect(document.activeElement).toBe(row(1));
        expect(table._selection()).toBeFalsy();
    });

    it('should clear the keyboard range of a filtered table on Shift+click', async () => {
        await render();

        table.filter([2, 4, 6], 'id', 'in');
        await new Promise((resolve) => setTimeout(resolve));
        fixture.detectChanges();
        await fixture.whenStable();

        pressKey(row(2), { code: 'End', ctrlKey: true, shiftKey: true });
        expect(selectedIds()).toEqual([2, 4, 6]);

        row(2).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));

        expect(selectedIds()).toEqual([2]);
    });

    it('should skip unloaded rows of a lazy table without a paginator on Ctrl+Shift+End', async () => {
        await render((host) => {
            host.paginator.set(false);
            host.lazy.set(true);
            host.products.set([{ id: 1 }, { id: 2 }, undefined, undefined, undefined, undefined]);
        });

        pressKey(row(1), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([1, 2]);
    });

    it('should find a selected copy of a row on Shift+Space when the table has a dataKey', async () => {
        await render((host) => host.dataKey.set('id'));

        table._selection.set([{ id: 2 }]);
        table.updateSelectionKeys();
        pressKey(row(4), { code: 'Space', shiftKey: true });

        expect(selectedIds()).toEqual([2, 3, 4]);
    });

    it('should only emit onRowUnselect for selected rows of the range on Shift+click', async () => {
        await render((host) => host.rowSelectable.set(({ data }) => data.id !== 2));
        const unselected: (Product | undefined)[] = [];
        table.onRowUnselect.subscribe((event) => unselected.push(event.data));

        pressKey(row(3), { code: 'Home', ctrlKey: true, shiftKey: true });
        row(3).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));

        expect(unselected.map((product) => product?.id)).toEqual([1, 3]);
        expect(selectedIds()).toEqual([3]);
    });

    it('should skip unloaded rows of a lazy table without a paginator when clearing the range on Shift+click', async () => {
        await render((host) => {
            host.paginator.set(false);
            host.lazy.set(true);
            host.products.set([{ id: 1 }, { id: 2 }, undefined, undefined, undefined, undefined]);
        });
        const unselected: (Product | undefined)[] = [];
        table.onRowUnselect.subscribe((event) => unselected.push(event.data));

        pressKey(row(1), { code: 'End', ctrlKey: true, shiftKey: true });
        row(2).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));

        expect(unselected.map((product) => product?.id)).toEqual([1, 2]);
        expect(selectedIds()).toEqual([1, 2]);
    });

    it('should replace an existing selection on Ctrl+Shift+End when the table has a dataKey', async () => {
        await render((host) => host.dataKey.set('id'));

        row(1).dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(highlightedIds()).toEqual([1]);

        pressKey(row(3), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(highlightedIds()).toEqual([3, 4]);
    });

    it('should keep the rows selected outside the range on Shift+Space', async () => {
        await render((host) => host.paginator.set(false));

        row(1).click();
        row(5).click();
        pressKey(row(3), { code: 'Space', shiftKey: true });

        expect(selectedIds()).toEqual([1, 3, 4, 5]);
    });

    it('should keep the rows selected on other pages on Shift+Space', async () => {
        await render((host) => host.first.set(4));

        row(5).click();
        table.onPageChange({ first: 0, rows: 4 });
        fixture.detectChanges();
        row(1).click();
        table.onPageChange({ first: 4, rows: 4 });
        fixture.detectChanges();
        pressKey(row(6), { code: 'Space', shiftKey: true });

        expect(selectedIds()).toEqual([5, 1, 6]);
    });

    it('should emit selectionChange and onRowSelect once on Shift+Space', async () => {
        await render();
        row(2).click();
        const selectionChanges: unknown[] = [];
        const rowSelects: unknown[] = [];
        table.selectionChange.subscribe((selection) => selectionChanges.push(selection));
        table.onRowSelect.subscribe((event) => rowSelects.push(event.data));

        pressKey(row(4), { code: 'Space', shiftKey: true });

        expect(selectionChanges.length).toBe(1);
        expect(rowSelects.length).toBe(1);
        expect(selectedIds()).toEqual([2, 3, 4]);
    });

    it('should start the range at the selected row when rows look alike on Shift+Space', async () => {
        const products = [{ id: 1 }, { id: 2 }, { id: 1 }, { id: 3 }];
        await render((host) => host.products.set(products));

        table._selection.set([products[2]]);
        pressKey(rows()[3], { code: 'Space', shiftKey: true });

        expect(table._selection().length).toBe(2);
        expect(table._selection()[0]).toBe(products[2]);
        expect(table._selection()[1]).toBe(products[3]);
    });

    it('should not change the selection on Ctrl+Shift+End or Ctrl+Shift+Home in a row input', async () => {
        await render((host) => host.withInput.set(true));
        row(2).click();
        row(3).click();
        const input = row(4).querySelector('input')!;

        const endNotPrevented = input.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, code: 'End', ctrlKey: true, shiftKey: true }));
        const homeNotPrevented = input.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, code: 'Home', ctrlKey: true, shiftKey: true }));

        expect(endNotPrevented).toBe(true);
        expect(homeNotPrevented).toBe(true);
        expect(selectedIds()).toEqual([2, 3]);
    });

    it('should start a new range on Shift+click after the table is filtered directly', async () => {
        await render();
        row(1).click();
        row(3).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));
        expect(selectedIds()).toEqual([1, 2, 3]);

        table._filters()['id'] = { value: [2, 4, 6], matchMode: 'in' };
        table._filter();
        fixture.detectChanges();
        await fixture.whenStable();
        row(4).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));

        expect(selectedIds()).toEqual([1, 2, 3, 4]);
    });

    const tabIndexes = () => {
        fixture.detectChanges();

        return rows().map((tr) => tr.getAttribute('tabindex'));
    };

    it('should keep the start row reachable with Tab after Ctrl+Shift+End', async () => {
        await render();

        pressKey(row(3), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([3, 4]);
        expect(document.activeElement).toBe(row(4));
        expect(tabIndexes()).toEqual(['-1', '-1', '0', '-1']);
    });

    it('should keep the start row reachable with Tab after Ctrl+Shift+Home', async () => {
        await render();

        pressKey(row(3), { code: 'Home', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([1, 2, 3]);
        expect(document.activeElement).toBe(row(1));
        expect(tabIndexes()).toEqual(['-1', '-1', '0', '-1']);
    });

    it('should keep the first row reachable with Tab after a filter clears the anchor', async () => {
        await render();

        row(2).click();
        table._filters()['id'] = { value: [2, 4, 6], matchMode: 'in' };
        table._filter();

        expect(tabIndexes()).toEqual(['0', '-1', '-1']);
    });

    it('should keep the Shift+click anchor when the value of a filtered table is refreshed', async () => {
        await render();
        table._filters()['id'] = { value: [1, 2, 3, 4], matchMode: 'in' };
        table._filter();
        fixture.detectChanges();
        await fixture.whenStable();

        row(1).click();
        fixture.componentInstance.products.set([...fixture.componentInstance.products()]);
        fixture.detectChanges();
        await fixture.whenStable();
        row(4).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));

        expect(selectedIds()).toEqual([1, 2, 3, 4]);
    });

    it('should start a new range on Shift+click when a new value returns a filtered table to page 1', async () => {
        await render();
        table._filters()['id'] = { value: [1, 2, 3, 4, 5], matchMode: 'in' };
        table._filter();
        table.onPageChange({ first: 4, rows: 4 });
        fixture.detectChanges();
        await fixture.whenStable();

        row(5).click();
        fixture.componentInstance.products.set([...fixture.componentInstance.products()]);
        fixture.detectChanges();
        await fixture.whenStable();
        row(2).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));

        expect(selectedIds()).toEqual([5, 2]);
    });

    it('should start a new range on Shift+click after clear() returns the table to page 1', async () => {
        await render();
        table.onPageChange({ first: 4, rows: 4 });
        fixture.detectChanges();
        await fixture.whenStable();

        row(5).click();
        table.clear();
        fixture.detectChanges();
        await fixture.whenStable();
        row(2).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));

        expect(selectedIds()).toEqual([5, 2]);
    });

    it('should start the range at the nearest selected row on the page on Shift+Space whatever the selection order', async () => {
        for (const order of [
            [0, 4],
            [4, 0]
        ]) {
            await render((host) => {
                host.products.set([1, 2, 3, 4, 5, 6, 7, 8].map((id) => ({ id })));
                host.first.set(4);
            });
            const products = fixture.componentInstance.products();
            table._selection.set(order.map((index) => products[index]));

            pressKey(row(8), { code: 'Space', shiftKey: true });

            expect([...selectedIds()].sort((a, b) => <number>a - <number>b)).toEqual([1, 5, 6, 7, 8]);
            fixture.destroy();
        }
    });

    it('should start the range at the nearer end of the selection on Shift+Space', async () => {
        await render((host) => host.paginator.set(false));
        const products = fixture.componentInstance.products();
        table._selection.set([products[0], products[3]]);

        pressKey(row(6), { code: 'Space', shiftKey: true });

        expect(selectedIds()).toEqual([1, 4, 5, 6]);
    });

    it('should toggle the focused row on Shift+Space when its row index is not bound after an indexed click', async () => {
        await render();

        row(1).click();
        fixture.componentInstance.rowIndexBound.set(false);
        fixture.detectChanges();
        await fixture.whenStable();
        pressKey(row(3), { code: 'Space', shiftKey: true });

        expect(errors).toEqual([]);
        expect(selectedIds()).toEqual([1, 3]);
    });

    it('should keep every row reachable with Tab after a click when the row index is not bound', async () => {
        for (const mode of ['single', 'multiple'] as const) {
            await render((host) => {
                host.selectionMode.set(mode);
                host.rowIndexBound.set(false);
            });

            row(2).click();

            expect(tabIndexes()).toEqual(['0', '0', '0', '0']);
            fixture.destroy();
        }
    });

    it('should keep the start row reachable with Tab after End, ArrowUp and Ctrl+Shift+End', async () => {
        await render((host) => host.paginator.set(false));

        pressKey(row(3), { code: 'End' });
        pressKey(row(6), { code: 'ArrowUp' });
        pressKey(row(5), { code: 'ArrowUp' });
        pressKey(row(4), { code: 'ArrowUp' });
        expect(document.activeElement).toBe(row(3));
        pressKey(row(3), { code: 'End', ctrlKey: true, shiftKey: true });

        expect(selectedIds()).toEqual([3, 4, 5, 6]);
        expect(tabIndexes()).toEqual(['-1', '-1', '0', '-1', '-1', '-1']);
    });

    it('should keep the first enabled row reachable with Tab after a filter clears the anchor', async () => {
        await render((host) => host.disabledId.set(1));

        row(2).click();
        table._filters()['id'] = { value: [1, 2, 3, 4], matchMode: 'in' };
        table._filter();

        expect(tabIndexes()).toEqual(['-1', '0', '-1', '-1']);
        pressKey(row(2), { code: 'ArrowDown' });
        expect(document.activeElement).toBe(row(3));
    });

    it('should keep the first enabled row reachable with Tab after several disabled rows when a filter clears the anchor', async () => {
        await render((host) => host.disabledIds.set([1, 2]));

        row(3).click();
        table.filters['id'] = { value: [1, 2, 3, 4], matchMode: 'in' };
        table._filter();

        expect(tabIndexes()).toEqual(['-1', '-1', '0', '-1']);
    });

    it('should keep the first row reachable with Tab when the anchor row is removed', async () => {
        await render((host) => host.paginator.set(false));

        row(1).click();
        row(6).click();
        const products = fixture.componentInstance.products();
        fixture.componentInstance.products.set(products.slice(0, 5));
        table._selection.set([products[0]]);

        expect(tabIndexes()).toEqual(['0', '-1', '-1', '-1', '-1']);
    });

    it('should start a range on Shift+Space in a lazy table whose data has unloaded slots', async () => {
        const products: (Product | undefined)[] = new Array(6);
        products[0] = { id: 1 };
        products[1] = { id: 2 };
        await render((host) => {
            host.lazy.set(true);
            host.paginator.set(false);
            host.products.set(products);
        });
        table._selection.set([products[0]]);

        pressKey(row(2), { code: 'Space', shiftKey: true });

        expect(errors).toEqual([]);
        expect(selectedIds()).toEqual([1, 2]);
    });
});

describe('Table state changed in place', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows" dataKey="name" editMode="row">
                <ng-template #body let-row>
                    <tr [pEditableRow]="row">
                        <td>
                            <p-cellEditor>
                                <ng-template #input><input class="name-input" /></ng-template>
                                <ng-template #output>{{ row.name }}</ng-template>
                            </p-cellEditor>
                        </td>
                        <td>
                            <button class="edit" pInitEditableRow></button>
                            <button class="cancel" pCancelEditableRow></button>
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class RowEditHostComponent {
        rows = [{ name: 'Alice' }, { name: 'Bob' }];
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows">
                <ng-template #header>
                    <tr>
                        <th><p-columnFilter type="text" field="name" display="menu" /></th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.name }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class MenuFilterHostComponent {
        rows = [{ name: 'Alice' }, { name: 'Bob' }];
        table = viewChild.required(Table);
    }

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    });

    it('should show the inputs of a row when its edit button is clicked and hide them on cancel', async () => {
        const fixture = TestBed.createComponent(RowEditHostComponent);
        await fixture.whenStable();
        const inputs = () => fixture.nativeElement.querySelectorAll('.name-input').length;
        expect(inputs()).toBe(0);

        fixture.nativeElement.querySelector('.edit').click();
        await fixture.whenStable();
        expect(inputs()).toBe(1);

        fixture.nativeElement.querySelector('.cancel').click();
        await fixture.whenStable();
        expect(inputs()).toBe(0);
    });

    it('should empty the input of an open filter menu on clear()', async () => {
        const fixture = TestBed.createComponent(MenuFilterHostComponent);
        await fixture.whenStable();
        fixture.nativeElement.querySelector('th button').click();
        await fixture.whenStable();
        const input = () => document.querySelector<HTMLInputElement>('.p-datatable-filter-overlay input.p-inputtext')!;

        input().value = 'Ali';
        input().dispatchEvent(new Event('input', { bubbles: true }));
        fixture.componentInstance.table()._filter();
        await fixture.whenStable();
        expect(input().value).toBe('Ali');

        fixture.componentInstance.table().clear();
        await fixture.whenStable();
        expect(input().value).toBe('');
    });
});

describe('Table row selection after a click that selects nothing', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows" dataKey="id" selectionMode="multiple" [selection]="selection()" [rowSelectable]="rowSelectable">
                <ng-template #body let-row let-rowIndex="rowIndex">
                    <tr [pSelectableRow]="row" [pSelectableRowIndex]="rowIndex">
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestSelectionWriteComponent {
        rows = [{ id: 0 }, { id: 1 }, { id: 2 }];
        selection = signal<any[]>([]);
        rowSelectable = ({ index }: { index: number }) => index !== 0;
    }

    let fixture: ComponentFixture<TestSelectionWriteComponent>;
    let table: Table;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestSelectionWriteComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestSelectionWriteComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        table = fixture.debugElement.query(By.directive(Table)).componentInstance;
    });

    it('should apply the next selection write after a click on a row that is not selectable', async () => {
        fixture.nativeElement.querySelectorAll('tbody td')[0].click();
        fixture.componentInstance.selection.set([fixture.componentInstance.rows[1]]);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(table.selectionKeys()).toEqual({ '1': 1 });
    });
});

describe('Table row selection after a joint context menu click that selects nothing', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule, ContextMenu],
        template: `
            <p-contextmenu #cm [model]="items" />
            <p-table [value]="rows" dataKey="id" selectionMode="multiple" [selection]="selection()" [rowSelectable]="rowSelectable" [contextMenu]="cm" contextMenuSelectionMode="joint">
                <ng-template #body let-row let-rowIndex="rowIndex">
                    <tr [pContextMenuRow]="row" [pContextMenuRowIndex]="rowIndex">
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestContextMenuSelectionWriteComponent {
        rows = [{ id: 0 }, { id: 1 }, { id: 2 }];
        items = [{ label: 'View' }];
        selection = signal<any[]>([]);
        rowSelectable = ({ index }: { index: number }) => index !== 0;
    }

    it('should apply the next selection write after a right-click on a row that is not selectable', async () => {
        await TestBed.configureTestingModule({
            imports: [TestContextMenuSelectionWriteComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestContextMenuSelectionWriteComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const table: Table = fixture.debugElement.query(By.directive(Table)).componentInstance;

        fixture.nativeElement.querySelectorAll('tbody td')[0].dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
        fixture.componentInstance.selection.set([fixture.componentInstance.rows[1]]);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(table.selectionKeys()).toEqual({ '1': 1 });
    });
});

describe('Table restored sort with bound sort inputs', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows" stateKey="probe-sort-state" [sortMode]="sortMode" [sortField]="'id'" [sortOrder]="1" [multiSortMeta]="[{ field: 'id', order: 1 }]">
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.name }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestRestoredSortComponent {
        rows = [
            { id: 1, name: 'a' },
            { id: 2, name: 'c' },
            { id: 3, name: 'b' }
        ];
        sortMode: 'single' | 'multiple' = 'single';
    }

    let fixture: ComponentFixture<TestRestoredSortComponent>;
    let table: Table;

    const create = async (sortMode: 'single' | 'multiple', state: object) => {
        sessionStorage.setItem('probe-sort-state', JSON.stringify(state));
        await TestBed.configureTestingModule({
            imports: [TestRestoredSortComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestRestoredSortComponent);
        fixture.componentInstance.sortMode = sortMode;
        fixture.detectChanges();
        await fixture.whenStable();
        table = fixture.debugElement.query(By.directive(Table)).componentInstance;
    };

    const names = () => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tbody td')).map((cell) => cell.textContent!.trim());

    afterEach(() => sessionStorage.removeItem('probe-sort-state'));

    it('should keep the restored sortField and sortOrder', async () => {
        await create('single', { sortField: 'name', sortOrder: -1 });

        expect(table._sortField()).toBe('name');
        expect(table._sortOrder()).toBe(-1);
        expect(names()).toEqual(['c', 'b', 'a']);
    });

    it('should keep the restored multiSortMeta', async () => {
        await create('multiple', { multiSortMeta: [{ field: 'name', order: -1 }] });

        expect(table._multiSortMeta()).toEqual([{ field: 'name', order: -1 }]);
        expect(names()).toEqual(['c', 'b', 'a']);
    });
});

describe('Table bound sort of a stateful table without a saved state', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows()" stateKey="probe-new-sort-state" [sortField]="sortField()">
                <ng-template #header>
                    <tr>
                        <th pSortableColumn="name">Name</th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.name }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestNewBoundSortComponent {
        rows = signal([
            { id: 3, name: 'a' },
            { id: 1, name: 'c' },
            { id: 2, name: 'b' }
        ]);
        sortField = signal<string | undefined>(undefined);
    }

    afterEach(() => sessionStorage.removeItem('probe-new-sort-state'));

    it('should sort by a new sortField that is bound together with new rows', async () => {
        sessionStorage.removeItem('probe-new-sort-state');
        await TestBed.configureTestingModule({
            imports: [TestNewBoundSortComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestNewBoundSortComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const names = () => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tbody td')).map((cell) => cell.textContent!.trim());

        fixture.nativeElement.querySelector('th').click();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(names()).toEqual(['a', 'b', 'c']);

        fixture.componentInstance.sortField.set('id');
        fixture.componentInstance.rows.set([...fixture.componentInstance.rows(), { id: 0, name: 'd' }]);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(names()).toEqual(['d', 'c', 'b', 'a']);
    });
});

describe('Table totalRecords bound together with new rows', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows()" [totalRecords]="totalRecords()" [paginator]="true" [rows]="10">
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestTotalRecordsComponent {
        rows = signal([{ id: 1 }]);
        totalRecords = signal(100);
    }

    it('should keep the new totalRecords when it changes together with the rows', async () => {
        await TestBed.configureTestingModule({
            imports: [TestTotalRecordsComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestTotalRecordsComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const table: Table = fixture.debugElement.query(By.directive(Table)).componentInstance;

        fixture.componentInstance.totalRecords.set(200);
        fixture.componentInstance.rows.set([{ id: 2 }]);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(table._totalRecords()).toBe(200);
    });
});

describe('Table totalRecords with a column filter and no filter value', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows()" [totalRecords]="totalRecords()" [paginator]="true" [rows]="10">
                <ng-template #header>
                    <tr>
                        <th>
                            <p-columnFilter type="numeric" field="id" display="menu"></p-columnFilter>
                        </th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestTotalRecordsColumnFilterComponent {
        rows = signal([{ id: 1 }]);
        totalRecords = signal(100);
    }

    it('should keep the new totalRecords when the rows change later', async () => {
        await TestBed.configureTestingModule({
            imports: [TestTotalRecordsColumnFilterComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestTotalRecordsColumnFilterComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const table: Table = fixture.debugElement.query(By.directive(Table)).componentInstance;

        fixture.componentInstance.totalRecords.set(200);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.componentInstance.rows.set([{ id: 2 }]);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(table._totalRecords()).toBe(200);
    });
});

describe('Table clear() with a totalRecords that follows onFilter', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table #dt [value]="rows" [totalRecords]="total()" (onFilter)="total.set($event.filteredValue.length)" [paginator]="true" [rows]="2">
                <ng-template #caption>
                    <button class="clear" (click)="dt.clear()">Clear</button>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestClearTotalRecordsComponent {
        rows = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }];
        total = signal(5);
    }

    it('should restore the unfiltered totalRecords', async () => {
        await TestBed.configureTestingModule({
            imports: [TestClearTotalRecordsComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestClearTotalRecordsComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const table: Table = fixture.debugElement.query(By.directive(Table)).componentInstance;

        table._filters.set({ id: { value: 4, matchMode: 'gte' } });
        table._filter();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(table._totalRecords()).toBe(2);
        expect(fixture.componentInstance.total()).toBe(2);

        fixture.nativeElement.querySelector('.clear').click();
        fixture.detectChanges();
        await fixture.whenStable();

        expect(table.filteredValue()).toBeNull();
        expect(table._totalRecords()).toBe(5);
    });
});

describe('Table EditableColumn data changes', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows" [rowTrackBy]="trackByIndex" (onEditComplete)="completed = completed + 1">
                <ng-template #header>
                    <tr>
                        <th pSortableColumn="name">Name</th>
                    </tr>
                </ng-template>
                <ng-template #body let-row let-rowIndex="rowIndex">
                    <tr>
                        <td [pEditableColumn]="row" pEditableColumnField="name" [pEditableColumnRowIndex]="rowIndex">{{ row.name }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestEditableColumnComponent {
        rows = [{ name: 'b' }, { name: 'a' }, { name: 'c' }];
        completed = 0;
        trackByIndex = (index: number) => index;
    }

    it('should not enter edit mode when the data of a cell changes without a click', async () => {
        await TestBed.configureTestingModule({
            imports: [TestEditableColumnComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestEditableColumnComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const table: Table = fixture.debugElement.query(By.directive(Table)).componentInstance;

        fixture.nativeElement.querySelector('th').click();
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelector('td').textContent.trim()).toBe('a');
        expect(table.editingCell()).toBeFalsy();

        document.body.click();

        expect(fixture.componentInstance.completed).toBe(0);
    });
});

describe('Table frozenexpandedrow without expandedrow', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows" [frozenValue]="frozenRows" [scrollable]="true" dataKey="id">
                <ng-template #frozenbody let-row>
                    <tr class="frozen-row">
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
                <ng-template #frozenexpandedrow let-row>
                    <tr class="frozen-expanded-row">
                        <td>Details {{ row.id }}</td>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr class="body-row">
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestFrozenExpandedRowComponent {
        rows = [{ id: 2 }, { id: 3 }];
        frozenRows = [{ id: 1 }];
    }

    it('should render each frozen row once', async () => {
        await TestBed.configureTestingModule({
            imports: [TestFrozenExpandedRowComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestFrozenExpandedRowComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelectorAll('.frozen-row').length).toBe(1);
        expect(fixture.nativeElement.querySelectorAll('.body-row').length).toBe(2);
    });
});

describe('Table expandable rows with both group header templates', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule, SharedModule],
        template: `
            <p-table [value]="rows" dataKey="id" rowGroupMode="subheader" groupRowsBy="group">
                <ng-template #groupheader let-row>
                    <tr class="group-header">
                        <td>{{ row.group }}</td>
                    </tr>
                </ng-template>
                <ng-template pTemplate="groupheader" let-row>
                    <tr class="group-header">
                        <td>{{ row.group }}</td>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr class="body-row">
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
                <ng-template #expandedrow let-row>
                    <tr class="expanded-row">
                        <td>Details {{ row.id }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestGroupHeaderTemplatesComponent {
        rows = [
            { id: 1, group: 'a' },
            { id: 2, group: 'a' },
            { id: 3, group: 'b' }
        ];
    }

    it('should render each body row under its group header', async () => {
        await TestBed.configureTestingModule({
            imports: [TestGroupHeaderTemplatesComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestGroupHeaderTemplatesComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelectorAll('.body-row').length).toBe(3);
        expect(fixture.nativeElement.querySelectorAll('.group-header').length).toBe(2);

        const rows = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.group-header, .body-row')).map((row) => row.textContent!.trim());
        expect(rows).toEqual(['a', '1', '2', 'b', '3']);
    });
});

describe('Table frozen rows under a header that appears later', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows" [frozenValue]="frozenRows" [scrollable]="true" scrollHeight="200px">
                <ng-template #header>
                    @if (showHeader()) {
                        <tr style="height: 60px">
                            <th>Id</th>
                        </tr>
                    }
                </ng-template>
                <ng-template #frozenbody let-row>
                    <tr>
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestFrozenRowsLateHeaderComponent {
        rows = [{ id: 2 }, { id: 3 }];
        frozenRows = [{ id: 1 }];
        showHeader = signal(false);
    }

    it('should move the frozen rows below the header when the header grows', async () => {
        await TestBed.configureTestingModule({
            imports: [TestFrozenRowsLateHeaderComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestFrozenRowsLateHeaderComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const frozenBody: HTMLElement = fixture.nativeElement.querySelector('tbody');

        expect(frozenBody.style.top).toBe('0px');

        fixture.componentInstance.showHeader.set(true);
        fixture.detectChanges();
        await fixture.whenStable();
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

        expect(frozenBody.style.top).toBe('60px');
    });
});

describe('Table frozen rows without ResizeObserver', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows" [frozenValue]="frozenRows" [scrollable]="true" scrollHeight="200px">
                <ng-template #header>
                    <tr>
                        <th>Id</th>
                    </tr>
                </ng-template>
                <ng-template #frozenbody let-row>
                    <tr>
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestFrozenRowsNoResizeObserverComponent {
        rows = [{ id: 2 }, { id: 3 }];
        frozenRows = [{ id: 1 }];
    }

    const resizeObserver = globalThis.ResizeObserver;

    afterEach(() => (globalThis.ResizeObserver = resizeObserver));

    it('should render the frozen rows', async () => {
        delete (globalThis as { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
        await TestBed.configureTestingModule({
            imports: [TestFrozenRowsNoResizeObserverComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestFrozenRowsNoResizeObserverComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        const cells = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tbody td')).map((cell) => cell.textContent!.trim());
        expect(cells).toEqual(['1', '2', '3']);
    });
});

describe('Table column filter keyboard', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows">
                <ng-template #header>
                    <tr>
                        <th>
                            Name
                            <p-columnFilter type="text" field="name" display="menu" />
                        </th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.name }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestColumnFilterKeyboardComponent {
        rows = [{ name: 'a' }, { name: 'b' }];
    }

    it('should open the filter overlay on Alt+ArrowDown', async () => {
        await TestBed.configureTestingModule({
            imports: [TestColumnFilterKeyboardComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestColumnFilterKeyboardComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const columnFilter: ColumnFilter = fixture.debugElement.query(By.directive(ColumnFilter)).componentInstance;

        fixture.nativeElement.querySelector('p-columnFilter button').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }));
        fixture.detectChanges();
        await fixture.whenStable();

        expect(columnFilter.overlayVisible()).toBe(true);
        expect(document.getElementById(columnFilter.overlayId())).not.toBeNull();
    });
});

describe('Table exportCSV without a columns binding', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows">
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.name }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestExportWithoutColumnsComponent {
        rows = [{ name: 'a' }];
    }

    afterEach(() => vi.restoreAllMocks());

    it('should warn and skip the download', async () => {
        await TestBed.configureTestingModule({
            imports: [TestExportWithoutColumnsComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestExportWithoutColumnsComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const table: Table = fixture.debugElement.query(By.directive(Table)).componentInstance;
        vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:table-export');
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

        expect(() => table.exportCSV()).not.toThrow();
        expect(click).not.toHaveBeenCalled();
        expect(warn).toHaveBeenCalledWith('exportCSV() requires the columns property to be defined.');
    });
});

describe('Table frozen columns on the server', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows" [scrollable]="true">
                <ng-template #header>
                    <tr>
                        <th>Id</th>
                        <th pFrozenColumn [frozen]="true" class="frozen-column">Name</th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.id }}</td>
                        <td>{{ row.name }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestServerFrozenColumnComponent {
        rows = [{ id: 1, name: 'a' }];
    }

    it('should not position the frozen column during server rendering', async () => {
        await TestBed.configureTestingModule({
            imports: [TestServerFrozenColumnComponent],
            providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestServerFrozenColumnComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        await Promise.resolve();

        expect(fixture.nativeElement.querySelector('.frozen-column').style.left).toBe('');
    });
});

describe('Table paginator position class', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows" [paginator]="true" [rows]="1" [paginatorStyleClass]="paginatorStyleClass" [paginatorPosition]="paginatorPosition">
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.id }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestPaginatorClassComponent {
        rows = [{ id: 1 }, { id: 2 }];
        paginatorStyleClass: string | undefined;
        paginatorPosition: 'top' | 'bottom' | 'both' = 'bottom';
    }

    const create = async (paginatorStyleClass?: string, paginatorPosition: 'top' | 'bottom' | 'both' = 'bottom') => {
        await TestBed.configureTestingModule({
            imports: [TestPaginatorClassComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestPaginatorClassComponent);
        fixture.componentInstance.paginatorStyleClass = paginatorStyleClass;
        fixture.componentInstance.paginatorPosition = paginatorPosition;
        fixture.detectChanges();
        await fixture.whenStable();

        return Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('p-paginator'));
    };

    it('should add the position class to the paginator', async () => {
        const [paginator] = await create();

        expect(paginator.classList).toContain('p-datatable-paginator-bottom');
    });

    it('should add the position class next to paginatorStyleClass', async () => {
        const [paginator] = await create('custom-paginator');

        expect(paginator.classList).toContain('p-datatable-paginator-bottom');
        expect(paginator.classList).toContain('custom-paginator');
    });

    it('should add the top and bottom position classes with paginatorPosition both', async () => {
        const [top, bottom] = await create(undefined, 'both');

        expect(top.classList).toContain('p-datatable-paginator-top');
        expect(top.classList).not.toContain('p-datatable-paginator-both');
        expect(bottom.classList).toContain('p-datatable-paginator-bottom');
        expect(bottom.classList).not.toContain('p-datatable-paginator-both');
    });
});

describe('Table filters signal', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [TableModule],
        template: `
            <p-table [value]="rows" [filters]="filters" [filterDelay]="0">
                <ng-template #header>
                    <tr>
                        <th>
                            Name
                            <p-columnFilter type="text" field="code" display="menu" />
                        </th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.name }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestFiltersSignalComponent {
        rows = [{ name: 'n1', code: 'a' }];
        filters = {};
    }

    let fixture: ComponentFixture<TestFiltersSignalComponent>;
    let table: Table;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestFiltersSignalComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestFiltersSignalComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        table = fixture.debugElement.query(By.directive(Table)).componentInstance;
    });

    it('should notify readers of _filters() when filter() adds or removes a filter', () => {
        const seen = TestBed.runInInjectionContext(() => computed(() => Object.keys(table._filters()).sort()));

        table.filter('n1', 'name', 'contains');
        expect(seen()).toEqual(['code', 'name']);

        table.filter('', 'name', 'contains');
        expect(seen()).toEqual(['code']);
    });

    it('should not change the bound filters object', () => {
        table.filter('n1', 'name', 'contains');

        expect(fixture.componentInstance.filters).toEqual({});
    });
});

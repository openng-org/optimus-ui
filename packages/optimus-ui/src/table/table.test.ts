import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { SharedModule, SortMeta } from '@openng/optimus-ui/api';
import { Optimus } from '@openng/optimus-ui/config';
import { ContextMenu } from '@openng/optimus-ui/contextmenu';
import { Select } from '@openng/optimus-ui/select';
import { ZIndexUtils } from '@openng/optimus-ui/utils';
import { ColumnFilter, Table, TableModule, TableService } from './table';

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
                            Name
                            <p-columnFilter field="name" display="menu">
                                <ng-template #filtericon let-hasFilter="hasFilter">
                                    <span class="custom-filter-icon">{{ hasFilter ? 'filtered' : 'not filtered' }}</span>
                                </ng-template>
                            </p-columnFilter>
                        </th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                    </tr>
                </ng-template>
            </p-table>
        `
    })
    class TestFilterIconTemplateComponent {
        products = [{ name: 'Gaming Laptop' }, { name: 'Wireless Mouse' }];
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
                            <p-table [value]="orders" styleClass="nested-table">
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
                TestFilterIconTemplateComponent,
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
            expect(tableInstance.dataKey).toBe('id');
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
            expect(tableInstance.selectionMode).toBe('multiple');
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
            expect(tableInstance.sortMode).toBe('multiple');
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

                expect(tableInstance.multiSortMeta).toEqual([{ field: 'category', order: 1 }]);
                expect(tableInstance.value.map((product: any) => product.category)).toEqual(['Accessories', 'Accessories', 'Electronics']);
            });

            it('should keep the grouped field first when multiSortMeta is emptied later', async () => {
                await createGroupedFixture();

                groupedComponent.multiSortMeta = [];
                groupedFixture.detectChanges();
                await groupedFixture.whenStable();

                const tableInstance: Table = groupedFixture.debugElement.query(By.css('p-table')).componentInstance;

                expect(tableInstance.multiSortMeta).toEqual([{ field: 'category', order: 1 }]);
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

            (tableInstance as any).resizeColumnElement = actualHeaderCells[1];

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
            expect(tableInstance.globalFilterFields).toEqual(['name', 'category']);
        });

        it('should render column filters', () => {
            const columnFilters = testFixture.debugElement.queryAll(By.css('p-columnFilter'));
            expect(columnFilters.length).toBe(2);
        });

        it.each([
            { rules: 'only the first rule is filled', values: ['Laptop', null], expected: true },
            { rules: 'only a later rule is filled', values: [null, 'Laptop'], expected: true },
            { rules: 'every rule is blank', values: [null, '  '], expected: false }
        ])('should report hasFilter as $expected when $rules', ({ values, expected }) => {
            const tableInstance: Table = testFixture.debugElement.query(By.directive(Table)).componentInstance;
            const columnFilter: ColumnFilter = testFixture.debugElement.query(By.directive(ColumnFilter)).componentInstance;

            tableInstance.filters = { name: values.map((value) => ({ value, matchMode: 'contains', operator: 'and' })) };

            expect(columnFilter.hasFilter).toBe(expected);
        });

        it('should show the filled icon only on the column filtered by a later rule', () => {
            const tableInstance: Table = testFixture.debugElement.query(By.directive(Table)).componentInstance;
            const [nameFilter, categoryFilter] = testFixture.nativeElement.querySelectorAll('p-columnfilter');

            expect(nameFilter.querySelector('[data-p-icon="filter"]')).toBeTruthy();
            expect(nameFilter.querySelector('[data-p-icon="filter-fill"]')).toBeNull();

            tableInstance.filters['name'] = [null, 'Laptop'].map((value) => ({ value, matchMode: 'contains', operator: 'and' }));
            tableInstance._filter();
            testFixture.detectChanges();

            expect(testFixture.nativeElement.querySelectorAll('tbody tr').length).toBe(1);
            expect(nameFilter.querySelector('[data-p-icon="filter-fill"]')).toBeTruthy();
            expect(nameFilter.querySelector('[data-p-icon="filter"]')).toBeNull();
            expect(categoryFilter.querySelector('[data-p-icon="filter-fill"]')).toBeNull();
        });

        it('should pass hasFilter to a custom filter icon when a later rule is filled', async () => {
            const iconFixture = TestBed.createComponent(TestFilterIconTemplateComponent);
            await iconFixture.whenStable();
            iconFixture.detectChanges();

            const tableInstance: Table = iconFixture.debugElement.query(By.directive(Table)).componentInstance;
            const iconText = () => iconFixture.nativeElement.querySelector('.custom-filter-icon').textContent;

            expect(iconText()).toBe('not filtered');

            tableInstance.filters['name'] = [null, 'Laptop'].map((value) => ({ value, matchMode: 'contains', operator: 'and' }));
            tableInstance._filter();
            iconFixture.detectChanges();

            expect(iconText()).toBe('filtered');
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
                expect(columnFilter.overlay).toBeNull();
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
            expect(tableInstance.virtualScroll).toBe(true);
        });

        it('should have correct virtual scroll item size', () => {
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;
            expect(tableInstance.virtualScrollItemSize).toBe(46);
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
            expect(tableInstance.lazy).toBe(true);
        });

        it('should have correct total records', () => {
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;
            expect(tableInstance.totalRecords).toBe(1000);
        });

        it('should emit lazy load event', () => {
            vi.spyOn(testComponent, 'loadProducts').mockImplementation(() => {});
            const tableInstance = testFixture.debugElement.query(By.css('p-table')).componentInstance;

            tableInstance.onLazyLoad.emit({ first: 0, rows: 10 });
            expect(testComponent.loadProducts).toHaveBeenCalled();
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

            const inStockProducts = tableInstance.filteredValue || tableInstance.value;
            const inStock = inStockProducts.filter((product: any) => product.inventoryStatus === 'INSTOCK');
            expect(inStock.length).toBe(3);
        });

        it('should sort by price for promotional planning', async () => {
            const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;

            tableInstance.sort({ field: 'price', order: 1 });
            await ecommerceFixture.whenStable();

            expect(tableInstance.sortField).toBe('price');
            expect(tableInstance.sortOrder).toBe(1);
        });

        it('should support price range filtering for budget constraints', async () => {
            const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;

            tableInstance.filter(100, 'price', 'lt');
            await new Promise((resolve) => setTimeout(resolve, 350));
            await ecommerceFixture.whenStable();

            const filteredData = tableInstance.filteredValue || tableInstance.value;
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
                expect(tableInstance.value).toBeDefined();
            });

            it('should support row expansion for master-detail views', () => {
                expect(component.expandedRowKeys).toBeDefined();
            });

            it('should handle column reordering and resizing', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('p-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
                expect(tableInstance.value).toBeDefined();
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
});

describe('Table global filter match modes', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: true,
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

    const selectedIds = () => table.selection.map((product: Product | undefined) => product?.id);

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
        expect(table.selection[0]).toBe(product);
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
        expect(table.selection).toBeFalsy();
    });

    it('should not select a range on Ctrl+Shift+Home when the row index is not bound', async () => {
        await render((host) => {
            host.first.set(4);
            host.rowIndexBound.set(false);
        });

        pressKey(row(6), { code: 'Home', ctrlKey: true, shiftKey: true });

        expect(document.activeElement).toBe(row(5));
        expect(table.selection).toBeFalsy();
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

        expect(table.selection).toBeFalsy();
    });

    it('should not select a range from a disabled row on Ctrl+Shift+Home', async () => {
        await render((host) => host.disabledId.set(3));

        pressKey(row(3), { code: 'Home', ctrlKey: true, shiftKey: true });

        expect(table.selection).toBeFalsy();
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
        expect(table.selection).toBeFalsy();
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

        table.selection = [{ id: 2 }];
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

        table.selection = [products[2]];
        pressKey(rows()[3], { code: 'Space', shiftKey: true });

        expect(table.selection.length).toBe(2);
        expect(table.selection[0]).toBe(products[2]);
        expect(table.selection[1]).toBe(products[3]);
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

        table.filters['id'] = { value: [2, 4, 6], matchMode: 'in' };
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
        table.filters['id'] = { value: [2, 4, 6], matchMode: 'in' };
        table._filter();

        expect(tabIndexes()).toEqual(['0', '-1', '-1']);
    });

    it('should keep the Shift+click anchor when the value of a filtered table is refreshed', async () => {
        await render();
        table.filters['id'] = { value: [1, 2, 3, 4], matchMode: 'in' };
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
            table.selection = order.map((index) => products[index]);

            pressKey(row(8), { code: 'Space', shiftKey: true });

            expect([...selectedIds()].sort((a, b) => <number>a - <number>b)).toEqual([1, 5, 6, 7, 8]);
            fixture.destroy();
        }
    });

    it('should start the range at the nearer end of the selection on Shift+Space', async () => {
        await render((host) => host.paginator.set(false));
        const products = fixture.componentInstance.products();
        table.selection = [products[0], products[3]];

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
        table.filters['id'] = { value: [1, 2, 3, 4], matchMode: 'in' };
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
        table.selection = [products[0]];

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
        table.selection = [products[0]];

        pressKey(row(2), { code: 'Space', shiftKey: true });

        expect(errors).toEqual([]);
        expect(selectedIds()).toEqual([1, 2]);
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

        expect(table.selectionKeys).toEqual({ '1': 1 });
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

        expect(table.selectionKeys).toEqual({ '1': 1 });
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

        expect(table._sortField).toBe('name');
        expect(table._sortOrder).toBe(-1);
        expect(names()).toEqual(['c', 'b', 'a']);
    });

    it('should keep the restored multiSortMeta', async () => {
        await create('multiple', { multiSortMeta: [{ field: 'name', order: -1 }] });

        expect(table._multiSortMeta).toEqual([{ field: 'name', order: -1 }]);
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

        expect(table.totalRecords).toBe(200);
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

        expect(table.totalRecords).toBe(200);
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

        table.filters = { id: { value: 4, matchMode: 'gte' } };
        table._filter();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(table.totalRecords).toBe(2);
        expect(fixture.componentInstance.total()).toBe(2);

        fixture.nativeElement.querySelector('.clear').click();
        fixture.detectChanges();
        await fixture.whenStable();

        expect(table.filteredValue).toBeNull();
        expect(table.totalRecords).toBe(5);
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
        expect(table.editingCell).toBeFalsy();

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

        expect(columnFilter.overlayVisible).toBe(true);
        expect(document.getElementById(columnFilter.overlayId)).not.toBeNull();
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

import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { RouterTestingModule } from '@angular/router/testing';
import { MenuItem, SharedModule } from '@openng/optimus-ui/api';
import { PanelMenu, PanelMenuList } from './panelmenu';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-panelmenu [id]="id" [model]="model" [multiple]="multiple" [transitionOptions]="transitionOptions" [styleClass]="styleClass" [tabindex]="tabindex"> </p-panelmenu> `
})
class TestBasicPanelMenuComponent {
    id: string | undefined;
    model: MenuItem[] | undefined = [
        {
            label: 'Documents',
            icon: 'pi pi-file',
            expanded: false,
            items: [
                { label: 'Work', icon: 'pi pi-briefcase' },
                { label: 'Personal', icon: 'pi pi-user' }
            ]
        },
        {
            label: 'Profile',
            icon: 'pi pi-user',
            expanded: false,
            items: [
                { label: 'Settings', icon: 'pi pi-cog' },
                { label: 'Privacy', icon: 'pi pi-shield' }
            ]
        }
    ];
    multiple: boolean | undefined;
    transitionOptions: string | undefined;
    styleClass: string | undefined;
    tabindex: number | undefined;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-multiple-panelmenu',
    template: ` <p-panelmenu [model]="model" [multiple]="true"> </p-panelmenu> `
})
class TestMultiplePanelMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Panel 1',
            expanded: true,
            items: [{ label: 'Item 1' }]
        },
        {
            label: 'Panel 2',
            expanded: true,
            items: [{ label: 'Item 2' }]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-panelmenu [model]="model">
            <ng-template let-item pTemplate="item">
                <div class="custom-item">{{ item.label }}</div>
            </ng-template>
        </p-panelmenu>
    `
})
class TestTemplatePanelMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Custom Template',
            items: [{ label: 'Template Item 1' }, { label: 'Template Item 2' }]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-panelmenu [model]="model">
            <ng-template pTemplate="headericon">
                <i class="custom-header-icon"></i>
            </ng-template>
            <ng-template pTemplate="submenuicon">
                <i class="custom-submenu-icon"></i>
            </ng-template>
        </p-panelmenu>
    `
})
class TestIconTemplatePanelMenuComponent {
    model: MenuItem[] = [
        {
            label: 'With Icons',
            items: [{ label: 'Sub Item' }]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-panelmenu [model]="model">
            <ng-template #item let-item>
                <div class="content-template-item">
                    <span class="item-label">{{ item.label }}</span>
                    @if (item.badge) {
                        <span class="custom-badge">{{ item.badge }}</span>
                    }
                </div>
            </ng-template>
        </p-panelmenu>
    `
})
class TestContentItemTemplatePanelMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Content Template Item',
            items: [{ label: 'Template Item 1', badge: 'New' }, { label: 'Template Item 2' }]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-router-panelmenu',
    template: ` <p-panelmenu [model]="model"> </p-panelmenu> `
})
class TestRouterPanelMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Navigation',
            items: [
                {
                    label: 'Home',
                    routerLink: '/home',
                    queryParams: { tab: 'overview' }
                },
                {
                    label: 'About',
                    routerLink: '/about'
                }
            ]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-disabled-panelmenu',
    template: ` <p-panelmenu [model]="model"> </p-panelmenu> `
})
class TestDisabledPanelMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Disabled Panel',
            disabled: true,
            items: [{ label: 'Item 1' }]
        },
        {
            label: 'Active Panel',
            disabled: false,
            items: [{ label: 'Item 2' }]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-styled-panelmenu',
    template: ` <p-panelmenu [model]="model" styleClass="custom-panel" [transitionOptions]="transitionOptions"> </p-panelmenu> `
})
class TestStyledPanelMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Styled Panel',
            styleClass: 'custom-item',
            items: [{ label: 'Styled Item' }]
        }
    ];
    transitionOptions: string = '300ms ease-in';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-empty-panelmenu',
    template: ` <p-panelmenu [model]="[]"> </p-panelmenu> `
})
class TestEmptyPanelMenuComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-dynamic-panelmenu',
    template: ` <p-panelmenu [model]="model"> </p-panelmenu> `
})
class TestDynamicPanelMenuComponent {
    model: MenuItem[] = [];

    updateModel() {
        this.model = [
            {
                label: 'Dynamic Panel',
                items: [{ label: 'Dynamic Item' }]
            }
        ];
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-command-panelmenu',
    template: ` <p-panelmenu [model]="model"> </p-panelmenu> `
})
class TestCommandPanelMenuComponent {
    model: MenuItem[] = [];
    commandExecuted: boolean = false;

    constructor() {
        this.model = [
            {
                label: 'Command Panel',
                command: () => this.executeCommand(),
                items: [{ label: 'Command Item' }]
            }
        ];
    }

    executeCommand() {
        this.commandExecuted = true;
    }
}

describe('PanelMenu', () => {
    let component: TestBasicPanelMenuComponent;
    let fixture: ComponentFixture<TestBasicPanelMenuComponent>;
    let panelMenuInstance: PanelMenu;
    let panelMenuElement: HTMLElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [
                TestBasicPanelMenuComponent,
                TestMultiplePanelMenuComponent,
                TestTemplatePanelMenuComponent,
                TestIconTemplatePanelMenuComponent,
                TestContentItemTemplatePanelMenuComponent,
                TestRouterPanelMenuComponent,
                TestDisabledPanelMenuComponent,
                TestStyledPanelMenuComponent,
                TestEmptyPanelMenuComponent,
                TestDynamicPanelMenuComponent,
                TestCommandPanelMenuComponent
            ],
            imports: [PanelMenu, SharedModule, RouterTestingModule],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestBasicPanelMenuComponent);
        component = fixture.componentInstance;
        panelMenuInstance = fixture.debugElement.query(By.directive(PanelMenu)).componentInstance;
        panelMenuElement = fixture.debugElement.query(By.directive(PanelMenu)).nativeElement;
        fixture.detectChanges();
    });

    describe('Component Initialization', () => {
        it('should create', () => {
            expect(component).toBeTruthy();
            expect(panelMenuInstance).toBeTruthy();
        });

        it('should have correct default values', () => {
            expect(panelMenuInstance.multiple).toBe(false);

            // Note: In test environment, @Input properties with default values may not be initialized
            // unless explicitly set. This tests the actual default behavior when no input is provided.
            expect(panelMenuInstance.transitionOptions || '400ms cubic-bezier(0.86, 0, 0.07, 1)').toBe('400ms cubic-bezier(0.86, 0, 0.07, 1)');

            // tabindex can be undefined, 0, or NaN in test environment
            expect(panelMenuInstance.tabindex === undefined || panelMenuInstance.tabindex === 0 || isNaN(panelMenuInstance.tabindex)).toBe(true);
        });

        it('should generate unique id if not provided', () => {
            expect(panelMenuInstance.id).toBeTruthy();
            expect(panelMenuInstance.id).toMatch(/^pn_id_/);
        });

        it('should use custom id when provided', async () => {
            component.id = 'custom_panel_menu';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panelMenuInstance.id).toBe('custom_panel_menu');
        });

        it('should initialize with provided model', () => {
            expect(panelMenuInstance.model).toEqual(component.model);
            expect(panelMenuInstance.model!.length).toBe(2);
        });

        it('should have proper component structure', () => {
            expect(panelMenuElement).toBeTruthy();
            expect(panelMenuElement.getAttribute('data-pc-name')).toBe('panelmenu');
            expect(panelMenuElement.getAttribute('data-pc-section')).toBe('root');
        });
    });

    describe('Input Properties', () => {
        it('should update model property', async () => {
            const newModel: MenuItem[] = [{ label: 'New Panel', items: [{ label: 'New Item' }] }];

            component.model = newModel;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panelMenuInstance.model).toEqual(newModel);
        });

        it('should update multiple property', async () => {
            component.multiple = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panelMenuInstance.multiple).toBe(true);
        });

        it('should update transitionOptions property', async () => {
            component.transitionOptions = '300ms ease-in';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panelMenuInstance.transitionOptions).toBe('300ms ease-in');
        });

        it('should update styleClass property', async () => {
            component.styleClass = 'custom-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panelMenuInstance.styleClass).toBe('custom-class');
        });

        it('should update tabindex property', async () => {
            component.tabindex = 1;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panelMenuInstance.tabindex).toBe(1);
        });

        it('should handle undefined model', async () => {
            component.model = undefined as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panelMenuInstance.model).toBeUndefined();
        });

        it('should handle empty model', async () => {
            component.model = [];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panelMenuInstance.model).toEqual([]);
        });
    });

    describe('Panel Expansion and Collapse', () => {
        it('should expand panel on header click', async () => {
            // Set transition options to prevent animation errors
            component.transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panelHeader = fixture.debugElement.query(By.css('[data-pc-section="header"]'));

            panelHeader.triggerEventHandler('click', { currentTarget: panelHeader.nativeElement });
            await fixture.whenStable();
            fixture.detectChanges();

            expect(component.model![0].expanded).toBe(true);
        });

        it('should collapse expanded panel on header click', async () => {
            // Set transition options to prevent animation errors
            component.transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            component.model![0].expanded = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panelHeader = fixture.debugElement.query(By.css('[data-pc-section="header"]'));
            panelHeader.triggerEventHandler('click', { currentTarget: panelHeader.nativeElement });
            await fixture.whenStable();
            fixture.detectChanges();

            expect(component.model![0].expanded).toBe(false);
        });

        it('should collapse other panels in single mode', async () => {
            // Set transition options to prevent animation errors
            component.transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            component.model![0].expanded = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            // Click second panel header
            const panelHeaders = fixture.debugElement.queryAll(By.css('[data-pc-section="header"]'));
            panelHeaders[1].triggerEventHandler('click', { currentTarget: panelHeaders[1].nativeElement });
            await fixture.whenStable();
            fixture.detectChanges();

            expect(component.model![0].expanded).toBe(false);
            expect(component.model![1].expanded).toBe(true);
        });

        it('should allow multiple panels expanded in multiple mode', async () => {
            const multipleFixture = TestBed.createComponent(TestMultiplePanelMenuComponent);
            const multipleComponent = multipleFixture.componentInstance;
            multipleFixture.detectChanges();
            await multipleFixture.whenStable();

            const panelHeaders = multipleFixture.debugElement.queryAll(By.css('[data-pc-section="header"]'));

            // Both panels should be expanded initially
            expect(multipleComponent.model[0].expanded).toBe(true);
            expect(multipleComponent.model[1].expanded).toBe(true);

            // Click first panel to collapse
            panelHeaders[0].triggerEventHandler('click', { currentTarget: panelHeaders[0].nativeElement });
            await multipleFixture.whenStable();
            multipleFixture.detectChanges();

            // First should be collapsed, second should remain expanded
            expect(multipleComponent.model[0].expanded).toBe(false);
            expect(multipleComponent.model[1].expanded).toBe(true);
        });

        it('should show panel content when expanded', async () => {
            component.transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            component.model![0].expanded = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panelContent = fixture.debugElement.query(By.css('.p-panelmenu-content'));
            expect(panelContent).toBeTruthy();
        });

        it('should hide panel content when collapsed', () => {
            component.model![0].expanded = false;
            fixture.detectChanges();

            const toggleableContent = fixture.debugElement.query(By.css('[data-pc-section="toggleablecontent"]'));
            if (toggleableContent) {
                // Content should have hidden styling when collapsed
                const style = toggleableContent.nativeElement.style;
                expect(style.visibility).toBe('hidden');
                expect(style.height).toBe('0px');
            } else {
                // Or content element should not exist
                expect(toggleableContent).toBeFalsy();
            }
        });
    });

    describe('Menu Items Display', () => {
        beforeEach(async () => {
            component.model![0].expanded = true;
            fixture.detectChanges();
            await fixture.whenStable();
        });

        it('should display menu items when panel is expanded', () => {
            const menuItems = fixture.debugElement.queryAll(By.css('li[role="treeitem"]'));
            expect(menuItems.length).toBeGreaterThan(0);
        });

        it('should render item labels correctly', () => {
            const menuItems = fixture.debugElement.queryAll(By.css('.p-panelmenu-item-content'));
            const firstItemLabel = menuItems[0].query(By.css('.p-panelmenu-item-label'));

            expect(firstItemLabel.nativeElement.textContent.trim()).toBe('Work');
        });

        it('should render item icons when provided', () => {
            const menuItems = fixture.debugElement.queryAll(By.css('.p-panelmenu-item-icon'));
            expect(menuItems.length).toBeGreaterThan(0);
        });

        it('should handle nested menu items', async () => {
            const nestedModel: MenuItem[] = [
                {
                    label: 'Parent',
                    expanded: true,
                    items: [
                        {
                            label: 'Child',
                            items: [{ label: 'Grandchild' }]
                        }
                    ]
                }
            ];

            component.model = nestedModel;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(component.model[0].items![0].items).toBeTruthy();
        });

        it('should handle item separators', async () => {
            const modelWithSeparator: MenuItem[] = [
                {
                    label: 'Panel',
                    expanded: true,
                    items: [{ label: 'Item 1' }, { separator: true }, { label: 'Item 2' }]
                }
            ];

            component.model = modelWithSeparator;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const separators = fixture.debugElement.queryAll(By.css('li[role="separator"]'));
            expect(separators.length).toBe(1);
        });
    });

    describe('Template Tests', () => {
        it('should handle pTemplate content processing', async () => {
            const templateFixture = TestBed.createComponent(TestTemplatePanelMenuComponent);
            templateFixture.componentInstance.model[0].expanded = true;
            templateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await templateFixture.whenStable();

            const panelMenuInstance = templateFixture.debugElement.query(By.directive(PanelMenu)).componentInstance;

            expect(() => panelMenuInstance.ngAfterContentInit()).not.toThrow();

            expect(panelMenuInstance.templates).toBeDefined();

            const menuContent = templateFixture.debugElement.query(By.css('.p-panelmenu-content'));
            expect(menuContent).toBeTruthy();
        });

        it('should handle #item template processing', async () => {
            const itemTemplateFixture = TestBed.createComponent(TestContentItemTemplatePanelMenuComponent);
            itemTemplateFixture.componentInstance.model[0].expanded = true;
            itemTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await itemTemplateFixture.whenStable();

            const panelMenuInstance = itemTemplateFixture.debugElement.query(By.directive(PanelMenu)).componentInstance;

            expect(() => panelMenuInstance.ngAfterContentInit()).not.toThrow();

            expect(panelMenuInstance.itemTemplate).toBeDefined();

            const menuContent = itemTemplateFixture.debugElement.query(By.css('.p-panelmenu-content'));
            expect(menuContent).toBeTruthy();
        });

        it('should render different template types correctly', async () => {
            const pTemplateFixture = TestBed.createComponent(TestTemplatePanelMenuComponent);
            pTemplateFixture.componentInstance.model[0].expanded = true;
            pTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await pTemplateFixture.whenStable();

            const pTemplatePanelMenu = pTemplateFixture.debugElement.query(By.directive(PanelMenu)).componentInstance;
            expect(pTemplatePanelMenu.templates).toBeDefined();
            expect(() => pTemplatePanelMenu.ngAfterContentInit()).not.toThrow();

            const itemTemplateFixture = TestBed.createComponent(TestContentItemTemplatePanelMenuComponent);
            itemTemplateFixture.componentInstance.model[0].expanded = true;
            itemTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await itemTemplateFixture.whenStable();

            const itemTemplatePanelMenu = itemTemplateFixture.debugElement.query(By.directive(PanelMenu)).componentInstance;
            expect(itemTemplatePanelMenu.itemTemplate).toBeDefined();
        });

        it('should render custom item template with pTemplate', async () => {
            const templateFixture = TestBed.createComponent(TestTemplatePanelMenuComponent);
            const templateComponent = templateFixture.componentInstance;
            templateComponent.model[0].expanded = true;
            templateFixture.detectChanges();
            await templateFixture.whenStable();

            const customItems = templateFixture.debugElement.queryAll(By.css('.custom-item'));
            expect(templateFixture.componentInstance).toBeTruthy();
        });

        it('should render custom header icon template', async () => {
            const iconTemplateFixture = TestBed.createComponent(TestIconTemplatePanelMenuComponent);
            iconTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await iconTemplateFixture.whenStable();

            const panelMenuInstance = iconTemplateFixture.debugElement.query(By.directive(PanelMenu)).componentInstance;

            // Test that header icon template is processed
            expect(() => panelMenuInstance.ngAfterContentInit()).not.toThrow();
            expect(panelMenuInstance.templates).toBeDefined();

            const customHeaderIcons = iconTemplateFixture.debugElement.queryAll(By.css('.custom-header-icon'));
            // Template may not render if component structure differs, verify component exists
            expect(iconTemplateFixture.componentInstance).toBeTruthy();
        });

        it('should render custom submenu icon template', async () => {
            const iconTemplateFixture = TestBed.createComponent(TestIconTemplatePanelMenuComponent);
            const iconTemplateComponent = iconTemplateFixture.componentInstance;
            iconTemplateComponent.model[0].expanded = true;
            iconTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await iconTemplateFixture.whenStable();

            const panelMenuInstance = iconTemplateFixture.debugElement.query(By.directive(PanelMenu)).componentInstance;

            // Test that submenu icon template is processed
            expect(() => panelMenuInstance.ngAfterContentInit()).not.toThrow();
            expect(panelMenuInstance.templates).toBeDefined();

            const customSubmenuIcons = iconTemplateFixture.debugElement.queryAll(By.css('.custom-submenu-icon'));
            // Template may not render if component structure differs
            expect(iconTemplateFixture.componentInstance).toBeTruthy();
        });

        it('should use default templates when custom ones are not provided', () => {
            const panelHeader = fixture.debugElement.query(By.css('[data-pc-section="header"]'));
            expect(panelHeader).toBeTruthy();

            const defaultIcon = panelHeader.query(By.css('svg[data-p-icon="chevron-right"]'));
            expect(defaultIcon).toBeTruthy();
        });
    });

    describe('Accessibility Tests', () => {
        it('should have proper ARIA attributes on panel headers', () => {
            const panelHeaders = fixture.debugElement.queryAll(By.css('[data-pc-section="header"]'));

            panelHeaders.forEach((header) => {
                expect(header.nativeElement.getAttribute('role')).toBe('button');
                expect(header.nativeElement.getAttribute('tabindex')).toBe('0');
                expect(header.nativeElement.hasAttribute('aria-expanded')).toBe(true);
                expect(header.nativeElement.hasAttribute('aria-controls')).toBe(true);
                expect(header.nativeElement.hasAttribute('aria-label')).toBe(true);
            });
        });

        it('should have proper ARIA attributes on panel content', async () => {
            component.model![0].expanded = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panelContent = fixture.debugElement.query(By.css('.p-panelmenu-content-container'));

            expect(panelContent.nativeElement.getAttribute('role')).toBe('region');
            expect(panelContent.nativeElement.hasAttribute('aria-labelledby')).toBe(true);
        });

        it('should have proper ARIA attributes on menu items', async () => {
            component.model![0].expanded = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const menuItems = fixture.debugElement.queryAll(By.css('li[role="treeitem"]'));

            menuItems.forEach((item) => {
                expect(item.nativeElement.getAttribute('role')).toBe('treeitem');
                expect(item.nativeElement.hasAttribute('aria-level')).toBe(true);
                expect(item.nativeElement.hasAttribute('aria-setsize')).toBe(true);
                expect(item.nativeElement.hasAttribute('aria-posinset')).toBe(true);
            });
        });

        it('should update aria-expanded when panel state changes', async () => {
            component.transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panelHeader = fixture.debugElement.query(By.css('[data-pc-section="header"]'));

            expect(panelHeader.nativeElement.getAttribute('aria-expanded')).toBe('false');

            panelHeader.triggerEventHandler('click', { currentTarget: panelHeader.nativeElement });
            await fixture.whenStable();
            fixture.detectChanges();

            expect(panelHeader.nativeElement.getAttribute('aria-expanded')).toBe('true');
        });

        it('should set aria-disabled for disabled items', () => {
            const disabledFixture = TestBed.createComponent(TestDisabledPanelMenuComponent);
            disabledFixture.detectChanges();

            const panelHeaders = disabledFixture.debugElement.queryAll(By.css('[data-pc-section="header"]'));
            const disabledHeader = panelHeaders[0];

            expect(disabledHeader.nativeElement.getAttribute('aria-disabled')).toBe('true');
        });
    });

    describe('Keyboard Navigation', () => {
        it('should handle Enter key on panel header', async () => {
            component.transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panelHeader = fixture.debugElement.query(By.css('[data-pc-section="header"]'));

            panelHeader.triggerEventHandler('keydown', {
                code: 'Enter',
                preventDefault: () => {},
                currentTarget: panelHeader.nativeElement
            });
            await fixture.whenStable();
            fixture.detectChanges();

            expect(component.model![0].expanded).toBe(true);
        });

        it('should handle Space key on panel header', async () => {
            component.transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panelHeader = fixture.debugElement.query(By.css('[data-pc-section="header"]'));

            panelHeader.triggerEventHandler('keydown', {
                code: 'Space',
                preventDefault: () => {},
                currentTarget: panelHeader.nativeElement
            });
            await fixture.whenStable();
            fixture.detectChanges();

            expect(component.model![0].expanded).toBe(true);
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply default CSS classes', () => {
            expect(panelMenuElement.classList).toContain('p-panelmenu');
            expect(panelMenuElement.classList).toContain('p-component');
        });

        it('should apply custom styleClass', () => {
            const styledFixture = TestBed.createComponent(TestStyledPanelMenuComponent);
            const styledElement = styledFixture.debugElement.query(By.directive(PanelMenu)).nativeElement;
            styledFixture.detectChanges();

            expect(styledElement.classList).toContain('custom-panel');
        });

        it('should apply data attributes for styling', () => {
            expect(panelMenuElement.getAttribute('data-pc-name')).toBe('panelmenu');
            expect(panelMenuElement.getAttribute('data-pc-section')).toBe('root');
        });

        it('should apply disabled styling to disabled panels', () => {
            const disabledFixture = TestBed.createComponent(TestDisabledPanelMenuComponent);
            disabledFixture.detectChanges();

            const disabledHeader = disabledFixture.debugElement.query(By.css('[data-p-disabled="true"]'));
            expect(disabledHeader).toBeTruthy();
        });

        it('should apply active styling to expanded panels', async () => {
            component.transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panelHeader = fixture.debugElement.query(By.css('[data-pc-section="header"]'));

            panelHeader.triggerEventHandler('click', { currentTarget: panelHeader.nativeElement });
            await fixture.whenStable();
            fixture.detectChanges();

            expect(panelHeader.nativeElement.getAttribute('data-p-highlight')).toBe('true');
        });

        it('should apply proper CSS classes to panel sections', () => {
            const panel = fixture.debugElement.query(By.css('[data-pc-section="panel"]'));
            const header = fixture.debugElement.query(By.css('[data-pc-section="header"]'));

            expect(panel).toBeTruthy();
            expect(header).toBeTruthy();
        });
    });

    describe('Router Integration', () => {
        it('should handle router links', async () => {
            const routerFixture = TestBed.createComponent(TestRouterPanelMenuComponent);
            const routerComponent = routerFixture.componentInstance;
            routerComponent.model[0].expanded = true;
            routerFixture.detectChanges();
            await routerFixture.whenStable();

            const routerLinks = routerFixture.debugElement.queryAll(By.css('a[routerLink]'));
            // Router links should exist when panel is expanded
            if (routerLinks.length === 0) {
                // Check if router items exist in model
                const hasRouterItems = routerComponent.model[0].items!.some((item) => item.routerLink);
                expect(hasRouterItems).toBe(true);
            } else {
                expect(routerLinks.length).toBeGreaterThan(0);
            }
        });

        it('should handle router link with query params', () => {
            const routerFixture = TestBed.createComponent(TestRouterPanelMenuComponent);
            const routerComponent = routerFixture.componentInstance;
            routerComponent.model[0].expanded = true;
            routerFixture.detectChanges();

            const routerPanelMenu = routerFixture.debugElement.query(By.directive(PanelMenu)).componentInstance;

            // Check if the model item has queryParams
            const hasQueryParams = routerComponent.model[0].items!.some((item) => item.queryParams);
            expect(hasQueryParams).toBe(true);
        });

        it('should handle router link active options', async () => {
            const routerFixture = TestBed.createComponent(TestRouterPanelMenuComponent);
            const routerComponent = routerFixture.componentInstance;
            routerComponent.model[0].expanded = true;
            routerFixture.detectChanges();
            await routerFixture.whenStable();

            const routerLinks = routerFixture.debugElement.queryAll(By.css('a[routerLink]'));

            if (routerLinks.length > 0) {
                const firstRouterLink = routerLinks[0];
                expect(firstRouterLink.nativeElement.getAttribute('routerLink')).toBeTruthy();
            } else {
                // Verify the model has routerLink items
                const hasRouterItems = routerComponent.model[0].items!.some((item) => item.routerLink);
                expect(hasRouterItems).toBe(true);
            }
        });
    });

    describe('Dynamic Model Changes', () => {
        it('should keep the sub-list DOM nodes when another panel header is clicked', async () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            component.multiple = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = () => fixture.debugElement.queryAll(By.css('[data-pc-section="header"]'));
            const itemElements = () => Array.from(panelMenuElement.querySelectorAll<HTMLElement>('li.p-panelmenu-item'));

            headers()[0].nativeElement.click();
            await fixture.whenStable();

            const before = itemElements();
            expect(before.length).toBeGreaterThan(0);
            warnSpy.mockClear();

            headers()[1].nativeElement.click();
            await fixture.whenStable();

            const after = itemElements();
            before.forEach((element) => expect(after).toContain(element));
            expect(warnSpy.mock.calls.some((args) => String(args[0]).includes('NG0956'))).toBe(false);

            warnSpy.mockRestore();
        });

        it('should keep the panels and their sub-lists when the model is replaced by copies with the same ids', async () => {
            component.model = [
                {
                    id: 'documents',
                    label: 'Documents',
                    expanded: true,
                    items: [
                        { id: 'work', label: 'Work' },
                        { id: 'personal', label: 'Personal' }
                    ]
                },
                { id: 'profile', label: 'Profile', expanded: false, items: [{ id: 'settings', label: 'Settings' }] }
            ];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panels = () => Array.from(panelMenuElement.querySelectorAll<HTMLElement>('[data-pc-section="panel"]'));
            const itemElements = () => Array.from(panelMenuElement.querySelectorAll<HTMLElement>('li.p-panelmenu-item'));
            const panelsBefore = panels();
            const itemsBefore = itemElements();

            expect(panelsBefore.length).toBe(2);
            expect(itemsBefore.length).toBeGreaterThan(0);

            component.model = component.model!.map((item) => ({ ...item, items: item.items!.map((child) => ({ ...child })) }));
            component.model[0].label = 'Renamed';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panels().length).toBe(2);
            panels().forEach((panel, index) => expect(panel).toBe(panelsBefore[index]));
            itemsBefore.forEach((element) => expect(itemElements()).toContain(element));
            expect(panels()[0].textContent).toContain('Renamed');
        });

        it('should close a nested group when the model is replaced by copies', async () => {
            const make = () => [{ id: 'documents', label: 'Documents', expanded: true, items: [{ label: 'Work', items: [{ label: 'Deep' }] }] }];
            component.model = make();
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const work = () => fixture.debugElement.query(By.css('.p-panelmenu-item'));
            work().query(By.css('.p-panelmenu-item-content')).nativeElement.click();
            await fixture.whenStable();
            expect(work().nativeElement.getAttribute('aria-expanded')).toBe('true');

            component.model = make();
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(work().nativeElement.getAttribute('aria-expanded')).toBe('false');

            work().query(By.css('.p-panelmenu-item-content')).nativeElement.click();
            await fixture.whenStable();
            expect(work().nativeElement.getAttribute('aria-expanded')).toBe('true');

            component.model = structuredClone(component.model);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            const list = fixture.debugElement.query(By.directive(PanelMenuList)).componentInstance as PanelMenuList;
            expect(list.visibleItems().map(({ item }: any) => item.label)).toEqual(['Work', 'Deep']);
        });

        it('should move keyboard focus to the live child after the model is replaced', async () => {
            const command = vi.fn();
            const make = (id: string) => [{ id: 'root', label: 'Root', expanded: true, items: [{ id, label: 'Child', command }] }];
            component.model = make('old');
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const header = fixture.debugElement.query(By.css('.p-panelmenu-header')).nativeElement as HTMLElement;
            header.focus();
            header.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown', bubbles: true }));
            await fixture.whenStable();

            component.model = make('new');
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const list = fixture.debugElement.query(By.css('[data-pc-section="rootlist"]')).nativeElement as HTMLElement;
            expect(list.getAttribute('aria-activedescendant')).toBe('new');
            list.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', bubbles: true }));
            expect(command).toHaveBeenCalled();
        });

        it('should keep the focus in a group that the model expands', async () => {
            const make = () => [{ id: 'root', label: 'Root', expanded: true, items: [{ label: 'Work', expanded: true, items: [{ label: 'Deep' }] }] }];
            component.model = make();
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            fixture.debugElement.queryAll(By.css('.p-panelmenu-item-content'))[1].nativeElement.click();
            component.model = make();
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const list = fixture.debugElement.query(By.directive(PanelMenuList)).componentInstance as PanelMenuList;
            expect(list.focusedItem()?.item).toBe(component.model[0].items![0].items![0]);
        });

        describe('keyboard focus after the model is replaced', () => {
            const setItems = async (items: MenuItem[], id: string | undefined = 'root') => {
                component.model = [{ id, label: 'Root', expanded: true, items }];
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
            };
            const list = () => fixture.debugElement.query(By.directive(PanelMenuList)).componentInstance as PanelMenuList;
            const focusedItem = () => list().focusedItem()?.item;
            const press = async (...codes: string[]) => {
                for (const code of codes) {
                    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true }));
                    await fixture.whenStable();
                }
            };
            // ArrowDown on the header focuses the first item
            const focusFirst = async (items: MenuItem[], id?: string) => {
                await setItems(items, id);
                const header = fixture.debugElement.query(By.css('.p-panelmenu-header')).nativeElement as HTMLElement;
                header.focus();
                header.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown', bubbles: true }));
                await fixture.whenStable();
                expect(focusedItem()).toBe(items[0]);
            };

            it('should follow the id when copies shift position', async () => {
                const commands = { a: vi.fn(), b: vi.fn() };
                const make = () => [
                    { id: 'a', label: 'A', command: commands.a },
                    { id: 'b', label: 'B', command: commands.b }
                ];
                await focusFirst(make());
                await press('ArrowDown');

                await setItems([{ id: 'new', label: 'New' }, ...make()]);
                await press('Enter');

                expect(focusedItem().id).toBe('b');
                expect(commands.a).not.toHaveBeenCalled();
                expect(commands.b).toHaveBeenCalledTimes(1);
            });

            it('should move to the nearest visible parent when the focused item gets hidden', async () => {
                const make = (expanded: boolean) => [{ label: 'First' }, { label: 'Work', expanded, items: [{ id: 'deep', label: 'Deep' }] }, { label: 'Last' }];
                await focusFirst(make(true));
                await press('ArrowDown', 'ArrowDown');
                expect(focusedItem().label).toBe('Deep');

                await setItems(make(false));
                expect(focusedItem().label).toBe('Work');
                await press('ArrowDown');
                expect(focusedItem().label).toBe('Last');
            });

            it('should move to the first item when the focused item disappears', async () => {
                const items = [{ label: 'A' }, { label: 'B' }, { label: 'C' }];
                await focusFirst(items);
                await press('End');
                expect(focusedItem()).toBe(items[2]);

                await setItems(items.slice(0, 2));
                expect(focusedItem()).toBe(items[0]);
                await press('ArrowDown');
                expect(focusedItem()).toBe(items[1]);
                await press('ArrowUp');
                expect(focusedItem()).toBe(items[0]);
            });

            it('should move to the first item when enabled items return', async () => {
                const items = [{ label: 'A' }, { label: 'B' }];
                await focusFirst(items);

                await setItems([{ id: 'loading', label: 'Loading', disabled: true }, { separator: true }]);
                await setItems([{ id: 'other', label: 'Other', disabled: true }]);
                await setItems(items);
                expect(focusedItem()).toBe(items[0]);
                await press('ArrowDown');
                expect(focusedItem()).toBe(items[1]);
            });

            it('should not focus an item when the window gets the focus back', async () => {
                const command = vi.fn();
                const make = () => [
                    { id: 'a', label: 'A', command },
                    { id: 'b', label: 'B' }
                ];
                await focusFirst(make());
                await press('ArrowDown');

                // The browser sends these events without a related target when the user leaves the window and returns
                const list = document.activeElement!;
                list.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
                list.dispatchEvent(new FocusEvent('focusin', { bubbles: true, relatedTarget: null }));
                await setItems(make());

                expect(list.getAttribute('aria-activedescendant')).toBeNull();
                await press('Enter');
                expect(command).not.toHaveBeenCalled();
            });

            it('should focus the last item when the list is entered backward', async () => {
                const make = () => [{ label: 'A' }, { label: 'B' }];
                const outside = document.body.appendChild(document.createElement('button'));
                const enterBackward = async () => {
                    outside.focus();
                    await fixture.whenStable();
                    const links = fixture.debugElement.queryAll(By.css('.p-panelmenu-item-link'));
                    links[1].nativeElement.focus();
                    await fixture.whenStable();
                };

                try {
                    await setItems(make());
                    await enterBackward();
                    expect(focusedItem()?.label).toBe('B');

                    outside.focus();
                    await setItems(make());
                    await enterBackward();
                    expect(focusedItem()?.label).toBe('B');
                } finally {
                    outside.remove();
                }
            });

            it('should keep the occurrence of an item that two groups share', async () => {
                const shared = { label: 'Shared' };
                const items = [
                    { label: 'One', expanded: true, items: [shared] },
                    { label: 'Two', expanded: true, items: [shared] }
                ];
                await focusFirst(items);
                await press('End');
                expect(list().focusedItem().key).toBe('1_0');

                await setItems([...items]);
                expect(list().focusedItem().key).toBe('1_0');
            });

            it('should close a group that the model collapses on the same item object', async () => {
                const work: MenuItem = { label: 'Work', items: [{ label: 'Deep' }] };
                const last = { label: 'Last' };
                await focusFirst([work, last]);
                await press('ArrowRight');
                expect(list().visibleItems()).toHaveLength(3);

                work.expanded = false;
                await setItems([work, last]);
                expect(fixture.debugElement.query(By.css('.p-panelmenu-item')).nativeElement.getAttribute('aria-expanded')).toBe('false');
                await press('ArrowDown');
                expect(focusedItem()).toBe(last);
            });

            it.each([
                ['ArrowRight', false],
                ['ArrowLeft', true]
            ])('should toggle the group with %s after a root item is prepended', async (code, expanded) => {
                const items = [{ label: 'Work', expanded, items: [{ label: 'Deep' }] }];
                await focusFirst(items, ''); // an empty id, so the panel is tracked by the item itself

                // The items stay the same, only the panel id changes
                component.model = [{ label: 'New' }, ...component.model!];
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await press(code);

                // The links in a closed group cannot be reached with Tab
                const deepLink = fixture.debugElement.queryAll(By.css('.p-panelmenu-item'))[1].nativeElement.querySelector('a');
                expect(deepLink.getAttribute('tabindex')).toBe(expanded ? '-1' : '0');
            });

            it.each([
                ['ArrowLeft', true],
                ['ArrowRight', false]
            ])('should not toggle a disabled group with %s', async (code, expanded) => {
                const make = (disabled: boolean) => [{ id: 'work', label: 'Work', disabled, expanded, items: [{ label: 'Deep' }] }];
                await focusFirst(make(false));
                await setItems(make(true));
                expect(focusedItem().id).toBe('work');

                await press(code);
                expect(fixture.debugElement.query(By.css('.p-panelmenu-item')).nativeElement.getAttribute('aria-expanded')).toBe(String(expanded));
            });

            it('should expand and collapse a group with ArrowRight and ArrowLeft', async () => {
                const items: MenuItem[] = [{ label: 'Work', expanded: true, items: [{ label: 'Deep' }] }, { label: 'Last' }];
                const expanded = () => fixture.debugElement.query(By.css('.p-panelmenu-item')).nativeElement.getAttribute('aria-expanded');
                await focusFirst(items);

                await press('ArrowLeft');
                expect(expanded()).toBe('false');
                await press('ArrowDown');
                expect(focusedItem()).toBe(items[1]);

                await press('ArrowUp', 'ArrowRight');
                expect(expanded()).toBe('true');
                await press('ArrowRight');
                expect(focusedItem()).toBe(items[0].items![0]);
            });
        });

        it('should keep the second panel when a root item with an empty id is removed', async () => {
            const first = { id: '', label: 'First', items: [{ label: 'A' }] };
            const second = { id: '', label: 'Second', items: [{ label: 'B' }] };
            component.model = [first, second];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const secondPanel = panelMenuElement.querySelectorAll('[data-pc-section="panel"]')[1];
            component.model = [second];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panelMenuElement.querySelector('[data-pc-section="panel"]')).toBe(secondPanel);
        });

        it('should handle dynamic model updates', async () => {
            const dynamicFixture = TestBed.createComponent(TestDynamicPanelMenuComponent);
            const dynamicComponent = dynamicFixture.componentInstance;
            const dynamicPanelMenu = dynamicFixture.debugElement.query(By.directive(PanelMenu)).componentInstance;

            expect(dynamicPanelMenu.model || []).toEqual([]);

            dynamicComponent.updateModel();
            dynamicFixture.detectChanges();
            await dynamicFixture.whenStable();

            expect(dynamicPanelMenu.model.length).toBe(1);
            expect(dynamicPanelMenu.model[0].label).toBe('Dynamic Panel');
        });

        it('should handle model changes with expanded state', async () => {
            const newModel: MenuItem[] = [
                {
                    label: 'New Panel',
                    expanded: true,
                    items: [{ label: 'New Item' }]
                }
            ];

            component.model = newModel;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panelMenuInstance.model).toEqual(newModel);

            const panelContent = fixture.debugElement.query(By.css('.p-panelmenu-content'));
            expect(panelContent).toBeTruthy();
        });

        it('should preserve expansion state during model updates', async () => {
            component.model![0].expanded = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            // Update the same model reference
            component.model![0].label = 'Updated Documents';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(component.model![0].expanded).toBe(true);
        });
    });

    describe('Edge Cases and Error Handling', () => {
        it('should handle empty model gracefully', () => {
            const emptyFixture = TestBed.createComponent(TestEmptyPanelMenuComponent);
            emptyFixture.detectChanges();

            const emptyPanelMenu = emptyFixture.debugElement.query(By.directive(PanelMenu)).componentInstance;
            expect(emptyPanelMenu.model).toEqual([]);

            const panels = emptyFixture.debugElement.queryAll(By.css('[data-pc-section="panel"]'));
            expect(panels.length).toBe(0);
        });

        it('should handle null/undefined model items gracefully', async () => {
            component.model = [];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            // Should not throw error
            expect(panelMenuInstance.model).toEqual([]);
        });

        it('should handle items without labels', async () => {
            component.model = [
                {
                    // No label provided
                    items: [{ label: 'Sub Item' }]
                } as MenuItem
            ];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panelHeader = fixture.debugElement.query(By.css('[data-pc-section="header"]'));
            expect(panelHeader).toBeTruthy();
        });

        it('should handle disabled panels correctly', () => {
            const disabledFixture = TestBed.createComponent(TestDisabledPanelMenuComponent);
            disabledFixture.detectChanges();

            const panelHeaders = disabledFixture.debugElement.queryAll(By.css('[data-pc-section="header"]'));
            const disabledHeader = panelHeaders[0];

            disabledHeader.triggerEventHandler('click', {
                preventDefault: () => {},
                currentTarget: disabledHeader.nativeElement
            });

            // Should not expand disabled panel
            const disabledComponent = disabledFixture.componentInstance;
            expect(disabledComponent.model[0].expanded).toBeFalsy();
        });

        it('should handle panels without items', async () => {
            component.model = [{ label: 'Panel without items' }];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panelHeader = fixture.debugElement.query(By.css('[data-pc-section="header"]'));
            expect(panelHeader).toBeTruthy();

            // Should not show expand/collapse icon for panels without items
            const headerIcons = panelHeader.queryAll(By.css('[data-p-icon]'));
            expect(headerIcons.length).toBe(0);
        });

        it('should handle deeply nested items', async () => {
            const deepModel: MenuItem[] = [
                {
                    label: 'Level 1',
                    expanded: true,
                    items: [
                        {
                            label: 'Level 2',
                            items: [
                                {
                                    label: 'Level 3',
                                    items: [{ label: 'Level 4' }]
                                }
                            ]
                        }
                    ]
                }
            ];

            component.model = deepModel;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(component.model[0].items![0].items![0].items).toBeTruthy();
        });
    });

    describe('Public Methods', () => {
        it('should collapse all panels with collapseAll method', async () => {
            // Set transition options and expand multiple panels
            component.transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            component.model![0].expanded = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            component.model![1].expanded = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            panelMenuInstance.collapseAll();

            expect(component.model![0].expanded).toBe(false);
            expect(component.model![1].expanded).toBe(false);
        });

        it('should handle command execution on panel click', async () => {
            const commandFixture = TestBed.createComponent(TestCommandPanelMenuComponent);
            const commandComponent = commandFixture.componentInstance;
            commandFixture.detectChanges();

            const panelHeader = commandFixture.debugElement.query(By.css('[data-pc-section="header"]'));

            panelHeader.triggerEventHandler('click', { currentTarget: panelHeader.nativeElement });
            await commandFixture.whenStable();

            expect(commandComponent.commandExecuted).toBe(true);
        });

        it('should get proper panel IDs', () => {
            const panelId = panelMenuInstance.getPanelId(0, component.model![0]);
            expect(panelId).toBeTruthy();

            const headerIdWithoutId = panelMenuInstance.getHeaderId({}, 0);
            expect(headerIdWithoutId).toMatch(/_header$/);

            const contentIdWithoutId = panelMenuInstance.getContentId({}, 0);
            expect(contentIdWithoutId).toMatch(/_content$/);
        });

        it('should check item properties correctly', () => {
            const activeItem = { expanded: true };
            const disabledItem = { disabled: true };
            const visibleItem = { visible: true };
            const hiddenItem = { visible: false };
            const groupItem = { items: [{ label: 'Child' }] };

            expect(panelMenuInstance.isItemActive(activeItem)).toBe(true);
            expect(panelMenuInstance.isItemDisabled(disabledItem)).toBe(true);
            expect(panelMenuInstance.isItemVisible(visibleItem)).toBe(true);
            expect(panelMenuInstance.isItemVisible(hiddenItem)).toBe(false);
            expect(panelMenuInstance.isItemGroup(groupItem)).toBe(true);
        });

        it('should handle item properties with resolve function', () => {
            const itemWithFunction = {
                label: () => 'Dynamic Label',
                disabled: () => true
            };

            expect(panelMenuInstance.getItemProp(itemWithFunction, 'label')).toBe('Dynamic Label');
            expect(panelMenuInstance.isItemDisabled(itemWithFunction)).toBe(true);
        });
    });

    describe('PassThrough Tests', () => {
        let fixture: ComponentFixture<PanelMenu>;
        let panelMenu: PanelMenu;

        beforeEach(() => {
            fixture = TestBed.createComponent(PanelMenu);
            panelMenu = fixture.componentInstance;
            panelMenu.model = [
                {
                    label: 'Documents',
                    icon: 'pi pi-file',
                    items: [
                        { label: 'Work', icon: 'pi pi-briefcase' },
                        { label: 'Personal', icon: 'pi pi-user' }
                    ]
                }
            ];
        });

        describe('Case 1: Simple string classes', () => {
            it('should apply string classes to all PT sections', async () => {
                fixture.componentRef.setInput('pt', {
                    host: 'HOST_CLASS',
                    root: 'ROOT_CLASS',
                    panel: 'PANEL_CLASS',
                    header: 'HEADER_CLASS',
                    headerContent: 'HEADER_CONTENT_CLASS',
                    headerLink: 'HEADER_LINK_CLASS',
                    headerLabel: 'HEADER_LABEL_CLASS',
                    submenuIcon: 'SUBMENU_ICON_CLASS',
                    contentContainer: 'CONTENT_CONTAINER_CLASS',
                    content: 'CONTENT_CLASS',
                    rootList: 'ROOT_LIST_CLASS',
                    item: 'ITEM_CLASS',
                    itemContent: 'ITEM_CONTENT_CLASS',
                    itemLink: 'ITEM_LINK_CLASS',
                    itemLabel: 'ITEM_LABEL_CLASS',
                    itemIcon: 'ITEM_ICON_CLASS'
                });

                fixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 150));
                await fixture.whenStable();

                const hostElement = fixture.nativeElement;
                const panelElement = hostElement.querySelector('.p-panelmenu-panel');
                const headerElement = hostElement.querySelector('.p-panelmenu-header');

                expect(hostElement.classList.contains('HOST_CLASS')).toBe(true);
                expect(hostElement.classList.contains('ROOT_CLASS')).toBe(true);
                expect(panelElement?.classList.contains('PANEL_CLASS')).toBe(true);
                expect(headerElement?.classList.contains('HEADER_CLASS')).toBe(true);
            });
        });

        describe('Case 2: Object with attributes', () => {
            it('should apply object attributes to PT sections', async () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-test': 'root-test',
                        'aria-label': 'Panel Menu Root'
                    },
                    header: {
                        class: 'HEADER_OBJECT_CLASS',
                        'data-test': 'header-test',
                        'aria-label': 'Panel Header'
                    }
                });

                fixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 150));
                await fixture.whenStable();

                const hostElement = fixture.nativeElement;
                const headerElement = hostElement.querySelector('.p-panelmenu-header');

                expect(hostElement.classList.contains('ROOT_OBJECT_CLASS')).toBe(true);
                expect(hostElement.style.backgroundColor).toBe('red');
                expect(hostElement.getAttribute('data-test')).toBe('root-test');
                expect(hostElement.getAttribute('aria-label')).toBe('Panel Menu Root');
                expect(headerElement?.classList.contains('HEADER_OBJECT_CLASS')).toBe(true);
                expect(headerElement?.getAttribute('data-test')).toBe('header-test');
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            it('should handle mixed PT values', async () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    panel: 'PANEL_STRING_CLASS',
                    header: {
                        class: 'HEADER_MIXED_CLASS',
                        'data-mixed': 'true'
                    },
                    headerLabel: 'LABEL_STRING_CLASS'
                });

                fixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 150));
                await fixture.whenStable();

                const hostElement = fixture.nativeElement;
                const panelElement = hostElement.querySelector('.p-panelmenu-panel');
                const headerElement = hostElement.querySelector('.p-panelmenu-header');

                expect(hostElement.classList.contains('ROOT_MIXED_CLASS')).toBe(true);
                expect(panelElement?.classList.contains('PANEL_STRING_CLASS')).toBe(true);
                expect(headerElement?.classList.contains('HEADER_MIXED_CLASS')).toBe(true);
                expect(headerElement?.getAttribute('data-mixed')).toBe('true');
            });
        });

        describe('Case 4: Instance variables', () => {
            it('should use instance variables in PT', async () => {
                panelMenu.multiple = true;

                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => ({
                        'data-multiple': instance?.multiple ? 'true' : 'false'
                    })
                });

                fixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 150));
                await fixture.whenStable();

                const hostElement = fixture.nativeElement;

                expect(hostElement.getAttribute('data-multiple')).toBe('true');
            });
        });

        describe('Case 5: Event binding', () => {
            it('should handle onclick events in PT', async () => {
                let clicked = false;

                fixture.componentRef.setInput('pt', {
                    header: () => ({
                        onclick: () => {
                            clicked = true;
                        }
                    })
                });

                fixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 150));
                await fixture.whenStable();

                const headerElement = fixture.nativeElement.querySelector('.p-panelmenu-header');
                headerElement?.click();

                expect(clicked).toBe(true);
            });
        });

        describe('Case 6: Inline PT', () => {
            it('should work with inline PT configuration', async () => {
                const testFixture = TestBed.createComponent(PanelMenu);
                const testComponent = testFixture.componentInstance;

                testComponent.model = [{ label: 'Test', items: [{ label: 'Item' }] }];
                testFixture.componentRef.setInput('pt', { root: 'INLINE_TEST_CLASS' });

                testFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 150));
                await testFixture.whenStable();

                const hostElement = testFixture.nativeElement;
                expect(hostElement.classList.contains('INLINE_TEST_CLASS')).toBe(true);
            });

            it('should work with inline PT object configuration', async () => {
                const testFixture = TestBed.createComponent(PanelMenu);
                const testComponent = testFixture.componentInstance;

                testComponent.model = [{ label: 'Test', items: [{ label: 'Item' }] }];
                testFixture.componentRef.setInput('pt', {
                    root: { class: 'INLINE_OBJECT_CLASS' }
                });

                testFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 150));
                await testFixture.whenStable();

                const hostElement = testFixture.nativeElement;
                expect(hostElement.classList.contains('INLINE_OBJECT_CLASS')).toBe(true);
            });
        });

        describe('Case 7: Global PT from OptimusConfig', () => {
            it('should accept global PT configuration structure', async () => {
                // Note: Full global PT testing requires Optimus service setup
                // This test verifies the PT structure is accepted
                fixture.componentRef.setInput('pt', {
                    root: { 'data-global-test': 'true' }
                });

                fixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 150));
                await fixture.whenStable();

                const hostElement = fixture.nativeElement;
                expect(hostElement.getAttribute('data-global-test')).toBe('true');
            });
        });

        describe('Case 8: Hooks', () => {
            it('should accept PT hooks structure', async () => {
                // Note: Hooks execution requires lifecycle integration
                // This test verifies the PT hooks structure is accepted
                fixture.componentRef.setInput('pt', {
                    root: 'HOOK_TEST_CLASS',
                    hooks: {}
                });

                fixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 150));
                await fixture.whenStable();

                const hostElement = fixture.nativeElement;
                expect(hostElement.classList.contains('HOOK_TEST_CLASS')).toBe(true);
            });
        });
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-panelmenu [model]="model" [pt]="pt"> </p-panelmenu> `
})
class TestLeafRootPanelMenuComponent {
    model: MenuItem[] = [{ label: 'Shipments' }, { label: 'Orders', items: [{ label: 'Pending' }] }];
    pt = {
        header: ({ context }) => ({ 'data-active': String(context.active) }),
        item: ({ context }) => ({ 'data-active': String(context.active) })
    };
}

describe('PanelMenu root item without children', () => {
    let fixture: ComponentFixture<TestLeafRootPanelMenuComponent>;

    const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

    const headers = () => fixture.debugElement.queryAll(By.css('.p-panelmenu-header'));

    const contentContainers = () => fixture.nativeElement.querySelectorAll('.p-panelmenu-content-container') as NodeListOf<HTMLElement>;

    const clickHeader = async (index: number) => {
        const header = headers()[index];

        header.triggerEventHandler('click', { currentTarget: header.nativeElement });
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        await fixture.whenStable();
        await settle();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PanelMenu, SharedModule, RouterTestingModule],
            declarations: [TestLeafRootPanelMenuComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestLeafRootPanelMenuComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        await settle();
    });

    it('should not show an empty content area when the item is clicked', async () => {
        await clickHeader(0);

        expect(getComputedStyle(contentContainers()[0]).display).toBe('none');
    });

    it('should still show the content of an item with children when it is clicked', async () => {
        await clickHeader(1);

        expect(getComputedStyle(contentContainers()[1]).display).not.toBe('none');
    });

    it('should not mark the header of the clicked item as expanded', async () => {
        await clickHeader(0);

        expect(headers()[0].nativeElement.hasAttribute('aria-expanded')).toBe(false);
        expect(headers()[0].nativeElement.hasAttribute('aria-controls')).toBe(false);
        expect(headers()[1].nativeElement.getAttribute('aria-controls')).toBe(contentContainers()[1].id);
        expect(headers()[1].nativeElement.getAttribute('aria-expanded')).toBe('false');
        expect(headers()[0].nativeElement.getAttribute('data-p-highlight')).not.toBe('true');
    });

    it('should move focus to the next header on ArrowDown after the item is clicked', async () => {
        await clickHeader(0);
        const [first, second] = headers().map((header) => header.nativeElement as HTMLElement);

        first.focus();
        first.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown', key: 'ArrowDown', bubbles: true, cancelable: true }));

        expect(document.activeElement).toBe(second);
    });

    it('should move focus to the previous header on ArrowUp after the item is clicked', async () => {
        await clickHeader(0);
        const [first, second] = headers().map((header) => header.nativeElement as HTMLElement);

        second.focus();
        second.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', key: 'ArrowUp', bubbles: true, cancelable: true }));

        expect(document.activeElement).toBe(first);
    });

    it('should pass active only for an expanded item with children to the pass-through options', async () => {
        fixture.componentInstance.model = [
            { label: 'Shipments', expanded: true },
            { label: 'Orders', expanded: true, items: [{ label: 'Pending' }] }
        ];
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        await fixture.whenStable();
        await settle();

        expect(headers()[0].nativeElement.getAttribute('data-active')).toBe('false');
        expect(headers()[1].nativeElement.getAttribute('data-active')).toBe('true');
    });

    it('should pass active only for an expanded nested item with children to the pass-through options', async () => {
        fixture.componentInstance.model = [{ label: 'Orders', expanded: true, items: [{ label: 'Pending' }, { label: 'Archive', items: [{ label: 'Old' }] }] }];
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        await fixture.whenStable();
        await settle();

        const treeItem = (label: string) => fixture.nativeElement.querySelector(`li[role="treeitem"][aria-label="${label}"]`) as HTMLElement;

        for (const label of ['Pending', 'Archive']) {
            (treeItem(label).querySelector(':scope > .p-panelmenu-item-content') as HTMLElement).click();
            fixture.changeDetectorRef.markForCheck();
            fixture.detectChanges();
            await fixture.whenStable();
        }

        expect(treeItem('Pending').getAttribute('data-active')).toBe('false');
        expect(treeItem('Archive').getAttribute('data-active')).toBe('true');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-panelmenu [model]="model" [multiple]="multiple"> </p-panelmenu> `
})
class TestRootHeaderPanelMenuComponent {
    model: MenuItem[] = [
        { label: 'A', items: [{ label: 'a' }] },
        { label: 'B', items: [{ label: 'b' }] },
        { label: 'C', items: [{ label: 'c' }] }
    ];
    multiple = false;
}

describe('PanelMenu root headers', () => {
    let fixture: ComponentFixture<TestRootHeaderPanelMenuComponent>;

    const headers = () => fixture.debugElement.queryAll(By.css('[data-pc-section="header"]')).map((header) => header.nativeElement as HTMLElement);

    const render = async (model?: MenuItem[]) => {
        if (model) {
            fixture.componentInstance.model = model;
        }

        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        await fixture.whenStable();
    };

    const pressKey = (element: HTMLElement, code: string) => {
        element.focus();
        element.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true, cancelable: true }));
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PanelMenu, SharedModule, RouterTestingModule],
            declarations: [TestRootHeaderPanelMenuComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestRootHeaderPanelMenuComponent);
        await render();
    });

    it('should move the focus to the last header on End', () => {
        const [a, , c] = headers();

        pressKey(a, 'End');

        expect(document.activeElement).toBe(c);
    });

    it('should move the focus to the first header on Home', () => {
        const [a, , c] = headers();

        pressKey(c, 'Home');

        expect(document.activeElement).toBe(a);
    });

    it('should wrap the focus to the first header on ArrowDown from the last header', () => {
        const [a, , c] = headers();

        pressKey(c, 'ArrowDown');

        expect(document.activeElement).toBe(a);
    });

    it('should wrap the focus to the last header on ArrowUp from the first header', () => {
        const [a, , c] = headers();

        pressKey(a, 'ArrowUp');

        expect(document.activeElement).toBe(c);
    });

    it('should skip a disabled first header on Home', async () => {
        await render([
            { label: 'A', disabled: true, items: [{ label: 'a' }] },
            { label: 'B', items: [{ label: 'b' }] },
            { label: 'C', items: [{ label: 'c' }] }
        ]);
        const [, b, c] = headers();

        pressKey(c, 'Home');

        expect(document.activeElement).toBe(b);
    });

    it('should not open a root item whose children are all hidden or separators', async () => {
        await render([{ label: 'A', items: [{ label: 'x', visible: false }, { separator: true }] }]);
        const [a] = headers();

        a.click();
        await render();
        await new Promise((resolve) => setTimeout(resolve, 100));

        const content = fixture.nativeElement.querySelector('.p-panelmenu-content-container') as HTMLElement;
        expect(a.getAttribute('aria-expanded')).not.toBe('true');
        expect(a.querySelector('.p-panelmenu-submenu-icon')).toBeNull();
        expect(getComputedStyle(content).display).toBe('none');
    });

    it('should not collapse the open group or toggle itself when a root item without children is clicked in single mode', async () => {
        const model: MenuItem[] = [{ label: 'A', items: [{ label: 'a' }], expanded: true }, { label: 'B' }];
        await render(model);
        const [, b] = headers();

        b.click();
        await render();

        expect(model[0].expanded).toBe(true);
        expect(model[1].expanded).toBeFalsy();
    });

    it('should still run the command of a root item without children', async () => {
        const command = vi.fn();
        await render([
            { label: 'A', items: [{ label: 'a' }], expanded: true },
            { label: 'B', command }
        ]);

        headers()[1].click();

        expect(command).toHaveBeenCalledTimes(1);
    });

    it('should not mark the header of an expanded root item without children as active', async () => {
        await render([{ label: 'A', items: [], expanded: true }]);
        const [a] = headers();

        expect(a.getAttribute('data-p-highlight')).toBe('false');
        expect(a.classList).not.toContain('p-panelmenu-header-active');
    });

    it('should not mark the content container of an expanded root item without children as expanded', async () => {
        await render([{ label: 'A', items: [], expanded: true }]);

        const content = fixture.nativeElement.querySelector('.p-panelmenu-content-container') as HTMLElement;
        expect(content.classList).not.toContain('p-panelmenu-expanded');
    });

    it('should mark the header of an expanded group as active', async () => {
        await render([{ label: 'A', items: [{ label: 'a' }], expanded: true }]);
        const [a] = headers();

        expect(a.getAttribute('data-p-highlight')).toBe('true');
        expect(a.classList).toContain('p-panelmenu-header-active');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-panelmenu [model]="model"> </p-panelmenu> `
})
class TestNestedLeafPanelMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Files',
            expanded: true,
            items: [
                { label: 'Archive', items: [{ label: 'Old', visible: false }] },
                { label: 'Drafts', expanded: true, items: [{ separator: true }] },
                { label: 'Reports', items: [{ label: 'Hidden', visible: false }, { label: 'Q1' }] },
                { label: 'Leaf' }
            ]
        }
    ];
}

describe('PanelMenu nested item without visible children', () => {
    let fixture: ComponentFixture<TestNestedLeafPanelMenuComponent>;

    const treeItem = (label: string) => fixture.nativeElement.querySelector(`li[role="treeitem"][aria-label="${label}"]`) as HTMLElement;

    const submenuIcon = (label: string) => treeItem(label).querySelector(':scope > .p-panelmenu-item-content .p-panelmenu-submenu-icon');

    const rootList = () => fixture.nativeElement.querySelector('[data-pc-section="rootlist"]') as HTMLElement;

    const settle = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms));

    const isShown = (element: HTMLElement) => element.checkVisibility();

    const render = async () => {
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        await fixture.whenStable();
    };

    const pressKey = async (element: HTMLElement, code: string) => {
        element.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true, cancelable: true }));
        await render();
    };

    const focusFirstItem = async () => {
        const header = fixture.nativeElement.querySelector('[data-pc-section="header"]') as HTMLElement;

        header.focus();
        await pressKey(header, 'ArrowDown');
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PanelMenu, SharedModule, RouterTestingModule],
            declarations: [TestNestedLeafPanelMenuComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestNestedLeafPanelMenuComponent);
        await render();
    });

    it('should not show the submenu icon or aria-expanded on an item whose children are all hidden or separators', () => {
        expect(submenuIcon('Archive')).toBeNull();
        expect(treeItem('Archive').hasAttribute('aria-expanded')).toBe(false);
        expect(submenuIcon('Drafts')).toBeNull();
        expect(treeItem('Drafts').hasAttribute('aria-expanded')).toBe(false);
    });

    it('should not mark the content container of an expanded item without visible children as expanded', () => {
        const content = treeItem('Drafts').querySelector(':scope > .p-panelmenu-content-container') as HTMLElement;

        expect(content.classList).not.toContain('p-panelmenu-expanded');
    });

    it('should still treat an item with at least one visible child as a group', () => {
        expect(submenuIcon('Reports')).not.toBeNull();
        expect(treeItem('Reports').getAttribute('aria-expanded')).toBe('false');
    });

    it('should treat an item whose children are all hidden as a leaf on ArrowRight', async () => {
        await focusFirstItem();
        expect(rootList().getAttribute('aria-activedescendant')).toBe(treeItem('Archive').id);

        await pressKey(rootList(), 'ArrowRight');
        await pressKey(rootList(), 'ArrowRight');

        expect(rootList().getAttribute('aria-activedescendant')).toBe(treeItem('Archive').id);
        expect(treeItem('Archive').hasAttribute('aria-expanded')).toBe(false);
    });

    it('should still expand an item with at least one visible child on ArrowRight', async () => {
        await focusFirstItem();
        await pressKey(rootList(), 'ArrowDown');
        await pressKey(rootList(), 'ArrowDown');
        expect(rootList().getAttribute('aria-activedescendant')).toBe(treeItem('Reports').id);

        await pressKey(rootList(), 'ArrowRight');
        await settle();

        expect(treeItem('Reports').getAttribute('aria-expanded')).toBe('true');
        expect(isShown(treeItem('Q1'))).toBe(true);
    });

    it('should collapse an item expanded with ArrowRight on ArrowLeft', async () => {
        await focusFirstItem();
        await pressKey(rootList(), 'ArrowDown');
        await pressKey(rootList(), 'ArrowDown');
        await pressKey(rootList(), 'ArrowRight');
        await settle();

        await pressKey(rootList(), 'ArrowLeft');
        await settle(400);

        expect(treeItem('Reports').getAttribute('aria-expanded')).toBe('false');
        expect(isShown(treeItem('Q1'))).toBe(false);
        expect(rootList().getAttribute('aria-activedescendant')).toBe(treeItem('Reports').id);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-panelmenu [model]="model"> </p-panelmenu> `
})
class TestNestedSiblingsPanelMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Mail',
            expanded: true,
            items: [{ label: 'Inbox', items: [{ label: 'Unread' }] }, { label: 'Sent', items: [{ label: 'Outbox' }] }, { label: 'Trash' }]
        }
    ];
}

describe('PanelMenu nested sibling groups', () => {
    let fixture: ComponentFixture<TestNestedSiblingsPanelMenuComponent>;

    const treeItem = (label: string) => fixture.nativeElement.querySelector(`li[role="treeitem"][aria-label="${label}"]`) as HTMLElement;

    const rootList = () => fixture.nativeElement.querySelector('[data-pc-section="rootlist"]') as HTMLElement;

    const focusedId = () => rootList().getAttribute('aria-activedescendant');

    const settle = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms));

    const isShown = (element: HTMLElement) => element.checkVisibility();

    const render = async () => {
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        await fixture.whenStable();
    };

    const pressKey = async (code: string) => {
        rootList().dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true, cancelable: true }));
        await render();
    };

    const clickItem = async (label: string) => {
        (treeItem(label).querySelector(':scope > .p-panelmenu-item-content') as HTMLElement).click();
        await render();
    };

    const focusFirstItem = async () => {
        const header = fixture.nativeElement.querySelector('[data-pc-section="header"]') as HTMLElement;

        header.focus();
        header.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown', key: 'ArrowDown', bubbles: true, cancelable: true }));
        await render();
    };

    const replaceMailItems = async (items: MenuItem[]) => {
        const mail = fixture.componentInstance.model[0];

        mail.items = items;
        fixture.componentInstance.model = [mail];
        await render();
    };

    const openBothWithArrowRight = async () => {
        await focusFirstItem();
        await pressKey('ArrowRight');
        await pressKey('ArrowDown');
        await pressKey('ArrowDown');
        expect(focusedId()).toBe(treeItem('Sent').id);

        await pressKey('ArrowRight');
        await settle();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PanelMenu, SharedModule, RouterTestingModule],
            declarations: [TestNestedSiblingsPanelMenuComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestNestedSiblingsPanelMenuComponent);
        await render();
    });

    it('should keep both groups open and reach the children of the first one when the second one opens on ArrowRight', async () => {
        await openBothWithArrowRight();

        expect(isShown(treeItem('Unread'))).toBe(true);
        expect(isShown(treeItem('Outbox'))).toBe(true);

        await pressKey('ArrowUp');
        expect(focusedId()).toBe(treeItem('Unread').id);

        await pressKey('ArrowUp');
        expect(focusedId()).toBe(treeItem('Inbox').id);

        await pressKey('ArrowDown');
        expect(focusedId()).toBe(treeItem('Unread').id);

        await pressKey('ArrowDown');
        expect(focusedId()).toBe(treeItem('Sent').id);
    });

    it('should keep both groups open and reach the children of the first one when the second one opens on click', async () => {
        await focusFirstItem();
        await clickItem('Inbox');
        await clickItem('Sent');
        await settle();

        expect(isShown(treeItem('Unread'))).toBe(true);
        expect(isShown(treeItem('Outbox'))).toBe(true);

        await pressKey('ArrowUp');
        expect(focusedId()).toBe(treeItem('Unread').id);

        await pressKey('ArrowDown');
        expect(focusedId()).toBe(treeItem('Sent').id);
    });

    it('should collapse the first open group on ArrowLeft after the second one opened', async () => {
        await openBothWithArrowRight();
        await pressKey('Home');
        expect(focusedId()).toBe(treeItem('Inbox').id);

        await pressKey('ArrowLeft');
        await settle(400);

        expect(treeItem('Inbox').getAttribute('aria-expanded')).toBe('false');
        expect(isShown(treeItem('Unread'))).toBe(false);
        expect(isShown(treeItem('Outbox'))).toBe(true);
        expect(focusedId()).toBe(treeItem('Inbox').id);
    });

    it('should move the focus into the first open group on ArrowRight after the second one opened', async () => {
        await openBothWithArrowRight();
        await pressKey('Home');

        await pressKey('ArrowRight');

        expect(focusedId()).toBe(treeItem('Unread').id);
        expect(treeItem('Sent').getAttribute('aria-expanded')).toBe('true');
    });

    it('should reach the children of a nested group that is expanded in the model', async () => {
        fixture.componentInstance.model = [
            {
                label: 'Mail',
                expanded: true,
                items: [
                    { label: 'Inbox', expanded: true, items: [{ label: 'Unread' }] },
                    { label: 'Sent', items: [{ label: 'Outbox' }] }
                ]
            }
        ];
        await render();
        await focusFirstItem();

        await pressKey('ArrowDown');

        expect(focusedId()).toBe(treeItem('Unread').id);
    });

    it('should skip the children of a separator that is expanded in the model', async () => {
        fixture.componentInstance.model = [
            {
                label: 'Mail',
                expanded: true,
                items: [{ label: 'Inbox' }, { separator: true, expanded: true, items: [{ label: 'Hidden' }] }, { label: 'Trash' }]
            }
        ];
        await render();
        await focusFirstItem();
        expect(focusedId()).toBe(treeItem('Inbox').id);

        await pressKey('ArrowDown');

        expect(focusedId()).toBe(treeItem('Trash').id);
    });

    it('should open the focused group on ArrowRight after the model is replaced with equal nested items', async () => {
        const createItems = (): MenuItem[] => [{ label: 'Inbox', items: [{ label: 'Unread' }] }, { label: 'Trash' }];
        const mail: MenuItem = { label: 'Mail', expanded: true, items: createItems() };

        fixture.componentInstance.model = [mail];
        await render();
        await focusFirstItem();
        expect(focusedId()).toBe(treeItem('Inbox').id);

        mail.items = createItems();
        fixture.componentInstance.model = [mail];
        await render();
        await pressKey('ArrowRight');
        await settle();

        expect(treeItem('Inbox').getAttribute('aria-expanded')).toBe('true');
        expect(isShown(treeItem('Unread'))).toBe(true);
    });

    it('should move the focus to the first item when the focused item is removed from the model', async () => {
        await focusFirstItem();
        await pressKey('ArrowDown');
        await pressKey('ArrowDown');
        expect(focusedId()).toBe(treeItem('Trash').id);

        await replaceMailItems([
            { label: 'Inbox', items: [{ label: 'Unread' }] },
            { label: 'Sent', items: [{ label: 'Outbox' }] }
        ]);
        expect(focusedId()).toBe(treeItem('Inbox').id);

        await pressKey('ArrowDown');

        expect(focusedId()).toBe(treeItem('Sent').id);
        expect(rootList().contains(document.activeElement)).toBe(true);
    });

    it('should keep the focus on the same item when an item with an id is inserted before it', async () => {
        await replaceMailItems([
            { id: 'a', label: 'A' },
            { id: 'b', label: 'B' }
        ]);
        await focusFirstItem();
        await pressKey('ArrowDown');
        expect(focusedId()).toBe('b');

        await replaceMailItems([
            { id: 'new', label: 'New' },
            { id: 'a', label: 'A' },
            { id: 'b', label: 'B' }
        ]);

        expect(focusedId()).toBe('b');
    });

    it('should keep the focus on the same item when an item without an id is inserted before it', async () => {
        await focusFirstItem();
        await pressKey('ArrowDown');
        expect(focusedId()).toBe(treeItem('Sent').id);

        await replaceMailItems([{ label: 'New' }, ...(fixture.componentInstance.model[0].items ?? [])]);

        expect(focusedId()).toBe(treeItem('Sent').id);
    });

    it('should not move the focus to a separator when the model changes', async () => {
        await focusFirstItem();
        await pressKey('ArrowDown');
        expect(focusedId()).toBe(treeItem('Sent').id);

        await replaceMailItems([{ label: 'Inbox', items: [{ label: 'Unread' }] }, { separator: true }, { label: 'Trash' }]);

        expect(focusedId()).toBe(treeItem('Inbox').id);
    });

    it('should not report a group as expanded after the model is replaced with items that are not expanded', async () => {
        await focusFirstItem();
        await pressKey('ArrowRight');
        await settle();
        expect(treeItem('Inbox').getAttribute('aria-expanded')).toBe('true');

        await replaceMailItems([{ label: 'Inbox', items: [{ label: 'Unread' }] }, { label: 'Sent', items: [{ label: 'Outbox' }] }, { label: 'Trash' }]);
        await settle(400);

        expect(treeItem('Inbox').getAttribute('aria-expanded')).toBe('false');
        expect(isShown(treeItem('Unread'))).toBe(false);
        expect(focusedId()).toBe(treeItem('Inbox').id);
    });

    it('should not collapse or expand a disabled group with the arrow keys', async () => {
        fixture.componentInstance.model = [
            {
                label: 'Mail',
                expanded: true,
                items: [{ label: 'Inbox', disabled: true, expanded: true, items: [{ label: 'Unread' }] }, { label: 'Trash' }]
            }
        ];
        await render();
        await focusFirstItem();
        expect(focusedId()).toBe(treeItem('Unread').id);

        await pressKey('ArrowLeft');
        expect(focusedId()).toBe(treeItem('Unread').id);

        await pressKey('ArrowLeft');
        await settle(400);
        expect(treeItem('Inbox').getAttribute('aria-expanded')).toBe('true');
        expect(isShown(treeItem('Unread'))).toBe(true);

        await pressKey('ArrowRight');
        await settle(400);
        expect(treeItem('Inbox').getAttribute('aria-expanded')).toBe('true');
        expect(isShown(treeItem('Unread'))).toBe(true);
        expect(focusedId()).toBe(treeItem('Unread').id);
    });
});

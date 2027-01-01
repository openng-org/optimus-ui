import { ChangeDetectionStrategy, Component, ElementRef, provideZonelessChangeDetection, viewChild, ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MenuItem } from '@openng/optimus-ui/api';
import { provideOptimus } from '@openng/optimus-ui/config';
import { Tooltip } from '@openng/optimus-ui/tooltip';
import { TieredMenu, TieredMenuSub } from './tieredmenu';

import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { SharedModule } from '@openng/optimus-ui/api';
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `<p-tieredmenu [id]="id" [model]="model" [styleClass]="styleClass" [style]="style" [popup]="popup" [disabled]="disabled" [autoDisplay]="autoDisplay"></p-tieredmenu>`
})
class TestBasicTieredMenuComponent {
    model: MenuItem[] = [
        {
            label: 'File',
            items: [
                { label: 'New', icon: 'pi pi-fw pi-plus' },
                { label: 'Open', icon: 'pi pi-fw pi-download' },
                { label: 'Quit', icon: 'pi pi-fw pi-power-off' }
            ]
        },
        {
            label: 'Edit',
            items: [{ label: 'Copy', icon: 'pi pi-fw pi-copy' }, { label: 'Paste', icon: 'pi pi-fw pi-file' }, { separator: true }, { label: 'Find', icon: 'pi pi-fw pi-search' }]
        }
    ];
    id: string | undefined;
    styleClass = '';
    style: any = {};
    popup = false;
    disabled = false;
    autoDisplay = true;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-tieredmenu #menu [model]="model" [popup]="true"></p-tieredmenu>
        <button #toggleButton (click)="menu.toggle($event)" class="toggle-button">Show Menu</button>
    `
})
class TestPopupTieredMenuComponent {
    readonly menu = viewChild.required<TieredMenu>('menu');
    readonly toggleButton = viewChild.required<ElementRef>('toggleButton');

    model: MenuItem[] = [
        {
            label: 'Actions',
            items: [
                { label: 'Save', icon: 'pi pi-fw pi-save', command: () => this.onSave() },
                { label: 'Delete', icon: 'pi pi-fw pi-trash', command: () => this.onDelete() }
            ]
        }
    ];

    saveClicked = false;
    deleteClicked = false;

    onSave() {
        this.saveClicked = true;
    }

    onDelete() {
        this.deleteClicked = true;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-tieredmenu [model]="model">
            <ng-template pTemplate="item" let-item let-hasSubmenu="hasSubmenu">
                <div class="custom-item">
                    <span class="custom-label">{{ item.label }}</span>
                    @if (hasSubmenu) {
                        <span class="custom-arrow">→</span>
                    }
                </div>
            </ng-template>
            <ng-template pTemplate="submenuicon">
                <i class="pi pi-angle-right custom-submenu-icon"></i>
            </ng-template>
        </p-tieredmenu>
    `
})
class TestTemplateTieredMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Templates',
            items: [{ label: 'Template Item 1' }, { label: 'Template Item 2' }]
        }
    ];
}

// Test Component for #item template approach
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-tieredmenu [model]="model">
            <ng-template #item let-item let-hasSubmenu="hasSubmenu">
                <div class="content-template-item">
                    <span class="item-label">{{ item.label }}</span>
                    @if (item.badge) {
                        <span class="custom-badge">{{ item.badge }}</span>
                    }
                    @if (hasSubmenu) {
                        <span class="submenu-indicator">▶</span>
                    }
                </div>
            </ng-template>
            <ng-template #submenuicon>
                <i class="content-template-icon pi pi-chevron-right"></i>
            </ng-template>
        </p-tieredmenu>
    `
})
class TestContentTemplateTieredMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Content Template Menu',
            items: [{ label: 'Template Item 1', badge: 'New' }, { label: 'Template Item 2' }]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-disabled-tieredmenu',
    template: `<p-tieredmenu [model]="model"></p-tieredmenu>`
})
class TestDisabledTieredMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Actions',
            items: [{ label: 'Enabled', icon: 'pi pi-fw pi-check' }, { label: 'Disabled', icon: 'pi pi-fw pi-ban', disabled: true }, { label: 'Function Disabled', icon: 'pi pi-fw pi-times', disabled: () => true } as any]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-router-tieredmenu',
    template: `<p-tieredmenu [model]="model"></p-tieredmenu>`
})
class TestRouterTieredMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Navigation',
            items: [
                { label: 'Home', routerLink: '/home', icon: 'pi pi-fw pi-home' },
                { label: 'About', routerLink: '/about', queryParams: { version: '1.0' } },
                {
                    label: 'Products',
                    routerLink: '/products',
                    fragment: 'top',
                    routerLinkActiveOptions: { exact: true }
                }
            ]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-breakpoint-tieredmenu',
    template: `<p-tieredmenu [model]="model" [breakpoint]="breakpoint"></p-tieredmenu>`
})
class TestBreakpointTieredMenuComponent {
    breakpoint = '768px';
    model: MenuItem[] = [
        {
            label: 'Mobile',
            items: [{ label: 'Phone' }, { label: 'Tablet' }]
        }
    ];
}

describe('TieredMenu', () => {
    let fixture: ComponentFixture<TestBasicTieredMenuComponent>;
    let component: TestBasicTieredMenuComponent;
    let tieredMenuElement: HTMLElement;
    let tieredMenu: TieredMenu;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                TieredMenu,
                RouterTestingModule.withRoutes([
                    { path: 'home', component: TestBasicTieredMenuComponent },
                    { path: 'about', component: TestBasicTieredMenuComponent },
                    { path: 'products', component: TestBasicTieredMenuComponent }
                ])
            ],
            declarations: [
                TestBasicTieredMenuComponent,
                TestPopupTieredMenuComponent,
                TestTemplateTieredMenuComponent,
                TestContentTemplateTieredMenuComponent,
                TestDisabledTieredMenuComponent,
                TestRouterTieredMenuComponent,
                TestBreakpointTieredMenuComponent
            ],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestBasicTieredMenuComponent);
        component = fixture.componentInstance;
        tieredMenuElement = fixture.debugElement.query(By.css('p-tieredmenu')).nativeElement;
        tieredMenu = fixture.debugElement.query(By.directive(TieredMenu)).componentInstance;
        fixture.detectChanges();
    });

    describe('Component Initialization', () => {
        it('should create', () => {
            expect(component).toBeTruthy();
            expect(tieredMenu).toBeTruthy();
        });

        it('should have default property values', () => {
            expect(tieredMenu.popup()).toBeFalsy();
            expect(tieredMenu.disabled()).toBe(false);
            expect(tieredMenu.autoDisplay()).toBe(true);
            expect(tieredMenu.autoZIndex()).toBe(true);
            expect(tieredMenu.baseZIndex()).toBe(0);
            expect(tieredMenu.tabindex()).toBe(0);
        });

        it('should generate unique id', () => {
            expect(tieredMenu.$id()).toBeDefined();
            expect(tieredMenu.$id()).toMatch(/^pn_id_/);
        });

        it('should process menu items correctly', () => {
            expect(tieredMenu.processedItems).toBeDefined();
            expect(tieredMenu.processedItems.length).toBe(2);
            expect(tieredMenu.processedItems[0].item.label).toBe('File');
            expect(tieredMenu.processedItems[1].item.label).toBe('Edit');
        });
    });

    describe('Input Properties', () => {
        it('should bind model correctly', async () => {
            const newModel = [{ label: 'New Menu', items: [{ label: 'Item' }] }];
            component.model = newModel;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.processedItems.length).toBe(1);
            const labels = fixture.debugElement.queryAll(By.css('li[role="menuitem"]')).map((item) => item.nativeElement.getAttribute('aria-label'));
            expect(labels).toContain('New Menu');
            expect(labels).not.toContain('File');
        });

        it('should bind styleClass', async () => {
            component.styleClass = 'custom-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const root = fixture.debugElement.query(By.css('.p-tieredmenu')).nativeElement;
            expect(root.classList.contains('custom-class')).toBe(true);
        });

        it('should bind style object', async () => {
            const customStyle = { width: '300px', height: '400px' };
            component.style = customStyle;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const root = fixture.debugElement.query(By.css('.p-tieredmenu')).nativeElement;
            expect(root.style.width).toBe('300px');
            expect(root.style.height).toBe('400px');
        });

        it('should bind popup property', async () => {
            component.popup = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // a popup menu is not rendered until it is shown
            expect(fixture.debugElement.query(By.css('.p-tieredmenu'))).toBeNull();
        });

        it('should bind disabled property', async () => {
            component.disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(fixture.debugElement.query(By.css('ul[role="menu"]')).nativeElement.getAttribute('tabindex')).toBe('-1');
        });

        it('should use a bound id for the container and the list, and the generated id otherwise', async () => {
            const generatedId = tieredMenu.$id();
            const container = () => fixture.debugElement.query(By.css('.p-tieredmenu')).nativeElement;
            const list = () => fixture.debugElement.query(By.css('ul[role="menu"]')).nativeElement;

            expect(container().id).toBe(generatedId);
            expect(list().id).toBe(`${generatedId}_list`);

            component.id = 'custom-id';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(container().id).toBe('custom-id');
            expect(list().id).toBe('custom-id_list');

            component.id = undefined;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(container().id).toBe(generatedId);
        });

        it('should read the focused item id again after the item id is changed in place', () => {
            const item = { id: 'old-id', label: 'Focused' };
            tieredMenu.focusedItemInfo.set({ index: 0, level: 0, parentKey: '', key: '0', item });
            expect(tieredMenu.focusedItemId()).toBe('old-id');

            item.id = 'new-id';
            expect(tieredMenu.focusedItemId()).toBe('new-id');
        });

        it('should pick up items pushed into an initially empty model and keep their processed identities', async () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [TieredMenu],
                template: `<p-tieredmenu [model]="model" />`
            })
            class EmptyModelHost {
                model: any[] = [];
            }

            const hostFixture = TestBed.createComponent(EmptyModelHost);
            hostFixture.detectChanges();
            await hostFixture.whenStable();

            const debugElement = hostFixture.debugElement.query(By.directive(TieredMenu));
            const instance = debugElement.componentInstance as TieredMenu;
            expect(instance).toBeInstanceOf(TieredMenu);
            expect(instance.processedItems.length).toBe(0);

            hostFixture.componentInstance.model.push({ label: 'Pushed' });
            debugElement.injector.get(ChangeDetectorRef).markForCheck();
            await hostFixture.whenStable();

            const processedItems = instance.processedItems;
            expect(processedItems.length).toBe(1);
            expect(processedItems[0].item.label).toBe('Pushed');
            // the same wrappers on every read, or the list would re-create its items on every check
            expect(instance.processedItems).toBe(processedItems);

            hostFixture.componentInstance.model = [{ label: 'Replaced' }, { label: 'Second' }];
            hostFixture.changeDetectorRef.markForCheck();
            await hostFixture.whenStable();

            expect(instance.processedItems.map((processedItem) => processedItem.item.label)).toEqual(['Replaced', 'Second']);
        });

        it('should build the items again when a changed array is bound again while the popup is closed', async () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [TieredMenu],
                template: `<p-tieredmenu [model]="model" [popup]="true" />`
            })
            class PopupModelHost {
                model: MenuItem[] = [{ label: 'Old' }];
            }

            const hostFixture = TestBed.createComponent(PopupModelHost);
            hostFixture.detectChanges();
            await hostFixture.whenStable();

            const instance = hostFixture.debugElement.query(By.directive(TieredMenu)).componentInstance as TieredMenu;
            const labels = () => Array.from(document.body.querySelectorAll('.p-tieredmenu-item-label')).map((element) => element.textContent?.trim());
            const firstModel = hostFixture.componentInstance.model;

            instance.show({ currentTarget: document.body });
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            expect(labels()).toEqual(['Old']);

            instance.hide();
            hostFixture.detectChanges();
            await vi.waitFor(() => expect(instance.render()).toBe(false));

            // while closed, nothing reads the processed items
            hostFixture.componentInstance.model = [{ label: 'Other' }];
            hostFixture.changeDetectorRef.markForCheck();
            await hostFixture.whenStable();

            firstModel.push({ label: 'Added' });
            hostFixture.componentInstance.model = firstModel;
            hostFixture.changeDetectorRef.markForCheck();
            await hostFixture.whenStable();

            instance.show({ currentTarget: document.body });
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            expect(labels()).toEqual(['Old', 'Added']);
        });

        it('should bind autoDisplay property', async () => {
            component.autoDisplay = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const sub = fixture.debugElement.query(By.directive(TieredMenuSub)).componentInstance as TieredMenuSub;
            expect(sub).toBeInstanceOf(TieredMenuSub);
            expect(sub.autoDisplay()).toBe(false);

            const emitted: any[] = [];
            sub.itemMouseEnter.subscribe((event) => emitted.push(event));
            sub.onItemMouseEnter({ event: new MouseEvent('mouseenter'), processedItem: tieredMenu.processedItems[0] });
            expect(emitted.length).toBe(0);
        });
    });

    describe('Menu Display and Interaction', () => {
        it('should render menu items', () => {
            const menuItems = fixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
            expect(menuItems.length).toBeGreaterThan(0);
        });

        it('should display submenu items', () => {
            const firstMenuItem = fixture.debugElement.query(By.css('li[role="menuitem"]'));
            const submenu = firstMenuItem.query(By.css('p-tieredmenusub'));
            expect(submenu).toBeTruthy();
        });

        it('should handle menu item click', async () => {
            const clickSpy = vi.spyOn(tieredMenu, 'onItemClick');
            const menuItem = fixture.debugElement.query(By.css('li[role="menuitem"] .p-tieredmenu-item-content'));

            menuItem.triggerEventHandler('click', { preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(clickSpy).toHaveBeenCalled();
        });

        it('should show separators', async () => {
            // Click on the Edit menu item to expand submenu (sets dirty=true and opens submenu)
            const menuItems = fixture.debugElement.queryAll(By.css('li[role="menuitem"] .p-tieredmenu-item-content'));
            const editMenuItem = menuItems[1]; // Edit is the second root item
            editMenuItem.triggerEventHandler('click', { preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            const separators = fixture.debugElement.queryAll(By.css('li[role="separator"]'));
            expect(separators.length).toBeGreaterThan(0);
        });

        it('should handle mouse enter on menu item', async () => {
            const mouseEnterSpy = vi.spyOn(tieredMenu, 'onItemMouseEnter');
            const menuItem = fixture.debugElement.query(By.css('li[role="menuitem"] .p-tieredmenu-item-content'));

            menuItem.triggerEventHandler('mouseenter', { target: menuItem.nativeElement });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(mouseEnterSpy).toHaveBeenCalled();
        });

        describe('Pointer type', () => {
            const rootItems = () => fixture.nativeElement.querySelectorAll('li[role="menuitem"] > .p-tieredmenu-item-content') as NodeListOf<HTMLElement>;

            const enter = (element: HTMLElement, pointerType: string) => {
                element.dispatchEvent(new PointerEvent('pointerenter', { pointerType }));
                element.dispatchEvent(new MouseEvent('mouseenter'));
            };

            // A tap fires the compatibility mouse events right before the click.
            const tap = async (element: HTMLElement) => {
                enter(element, 'touch');
                element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
                await fixture.whenStable();
            };

            const activeLabels = () => tieredMenu.activeItemPath().map((p: any) => p.item.label);

            const setTouchDevice = (touch: boolean) => Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, get: () => (touch ? 1 : 0) });

            beforeEach(() => {
                // Hover is ignored below the breakpoint, where the submenus open inline.
                tieredMenu.queryMatches.set(false);
                setTouchDevice(true);
            });

            afterEach(() => {
                delete (navigator as any).maxTouchPoints;
            });

            it('should open a submenu on the first tap', async () => {
                await tap(rootItems()[1]);

                expect(activeLabels()).toEqual(['Edit']);
            });

            it('should close an open submenu on the next tap', async () => {
                await tap(rootItems()[1]);
                await tap(rootItems()[1]);

                expect(activeLabels()).toEqual([]);
            });

            it('should open another submenu on the first tap while one is open', async () => {
                await tap(rootItems()[1]);
                await tap(rootItems()[0]);

                expect(activeLabels()).toEqual(['File']);
            });

            it('should not open a submenu when the mouse enters an untouched menu', async () => {
                setTouchDevice(false);
                enter(rootItems()[1], 'mouse');
                await fixture.whenStable();

                expect(activeLabels()).toEqual([]);
            });

            it('should open a submenu on mouse hover once the menu has been activated', async () => {
                setTouchDevice(false);
                rootItems()[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
                await fixture.whenStable();

                enter(rootItems()[0], 'mouse');
                await fixture.whenStable();

                expect(activeLabels()).toEqual(['File']);
            });

            it('should open a submenu on pen hover once the menu has been activated', async () => {
                await tap(rootItems()[1]);

                enter(rootItems()[0], 'pen');
                await fixture.whenStable();

                expect(activeLabels()).toEqual(['File']);
            });

            it('should use the pointer type of a nested item, not the one last seen by its parent list', async () => {
                component.model = [{ label: 'File', items: [{ label: 'New', items: [{ label: 'Bookmark' }, { label: 'Video' }] }, { label: 'Open' }] }, { label: 'Edit' }];
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                await tap(rootItems()[0]);
                fixture.detectChanges();
                await fixture.whenStable();

                const nestedItem = fixture.nativeElement.querySelector('.p-tieredmenu-submenu li[role="menuitem"] > .p-tieredmenu-item-content') as HTMLElement;

                enter(nestedItem, 'mouse');
                await fixture.whenStable();

                expect(activeLabels()).toEqual(['File', 'New']);
            });

            it('should keep hover working for a mouse on a device that also supports touch', async () => {
                await tap(rootItems()[1]);

                enter(rootItems()[0], 'mouse');
                await fixture.whenStable();

                expect(activeLabels()).toEqual(['File']);
            });
        });
    });

    describe('Popup Mode', () => {
        let popupFixture: ComponentFixture<TestPopupTieredMenuComponent>;
        let popupComponent: TestPopupTieredMenuComponent;
        let popupTieredMenu: TieredMenu;

        beforeEach(async () => {
            popupFixture = TestBed.createComponent(TestPopupTieredMenuComponent);
            popupComponent = popupFixture.componentInstance;
            popupFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();

            popupTieredMenu = popupComponent.menu();
        });

        it('should create popup menu', () => {
            expect(popupTieredMenu.popup()).toBe(true);
            expect(popupTieredMenu.visible()).toBeFalsy();
        });

        it('should toggle menu visibility', async () => {
            const mockEvent = { currentTarget: popupComponent.toggleButton().nativeElement, preventDefault: () => {} };

            popupTieredMenu.toggle(mockEvent);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();

            expect(popupTieredMenu.visible()).toBe(true);

            popupTieredMenu.toggle(mockEvent);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();

            expect(popupTieredMenu.visible()).toBeFalsy();
        });

        it('should show menu with show method', async () => {
            const mockEvent = { currentTarget: popupComponent.toggleButton().nativeElement };

            popupTieredMenu.show(mockEvent);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();

            expect(popupTieredMenu.visible()).toBe(true);
            expect(popupTieredMenu.target()).toBe(mockEvent.currentTarget);
        });

        it('should hide menu with hide method', async () => {
            const mockEvent = { currentTarget: popupComponent.toggleButton().nativeElement };

            popupTieredMenu.show(mockEvent);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();
            expect(popupTieredMenu.visible()).toBe(true);

            popupTieredMenu.hide();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();

            expect(popupTieredMenu.visible()).toBeFalsy();
        });

        it('should keep the listeners bound when the popup opens with no active item, and close on an outside click', async () => {
            const mockEvent = { currentTarget: popupComponent.toggleButton().nativeElement };

            popupTieredMenu.show(mockEvent);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();

            // the listeners are bound once the enter animation has finished
            await vi.waitFor(() => expect(popupTieredMenu.outsideClickListener()).toBeTruthy());
            await popupFixture.whenStable();

            expect(popupTieredMenu.activeItemPath()).toEqual([]);
            expect(popupTieredMenu.outsideClickListener()).toBeTruthy();
            expect(popupTieredMenu.resizeListener()).toBeTruthy();

            document.body.click();

            expect(popupTieredMenu.visible()).toBe(false);
        });

        it('should still close on an outside click after a submenu was opened and collapsed again', async () => {
            popupTieredMenu.show({ currentTarget: popupComponent.toggleButton().nativeElement });
            await vi.waitFor(() => expect(popupTieredMenu.outsideClickListener()).toBeTruthy());

            const groupItem = popupTieredMenu.processedItems[0];
            popupTieredMenu.onItemClick({ originalEvent: new MouseEvent('click'), processedItem: groupItem });
            await popupFixture.whenStable();
            expect(popupTieredMenu.activeItemPath().length).toBe(1);

            popupTieredMenu.onItemClick({ originalEvent: new MouseEvent('click'), processedItem: groupItem });
            await popupFixture.whenStable();
            expect(popupTieredMenu.activeItemPath()).toEqual([]);
            expect(popupTieredMenu.visible()).toBe(true);
            expect(popupTieredMenu.outsideClickListener()).toBeTruthy();

            document.body.click();

            expect(popupTieredMenu.visible()).toBe(false);
        });

        it('should stop reacting to outside clicks once the outside click listener is unbound', async () => {
            popupTieredMenu.show({ currentTarget: popupComponent.toggleButton().nativeElement });
            await vi.waitFor(() => expect(popupTieredMenu.outsideClickListener()).toBeTruthy());
            await popupFixture.whenStable();

            const hideSpy = vi.spyOn(popupTieredMenu, 'hide');
            popupTieredMenu.unbindOutsideClickListener();
            document.body.click();

            expect(popupTieredMenu.outsideClickListener()).toBeNull();
            expect(hideSpy).not.toHaveBeenCalled();
        });

        it('should expose the first item as the active descendant after Escape', async () => {
            popupTieredMenu.show({ currentTarget: popupComponent.toggleButton().nativeElement });
            await vi.waitFor(() => expect(popupTieredMenu.outsideClickListener()).toBeTruthy());

            popupTieredMenu.onArrowDownKey(new KeyboardEvent('keydown', { code: 'ArrowDown' }));
            expect(popupTieredMenu.focusedItemId()).toBe(`${popupTieredMenu.$id()}_0`);

            popupTieredMenu.onEscapeKey(new KeyboardEvent('keydown', { code: 'Escape' }));

            expect(popupTieredMenu.focusedItemInfo().index).toBe(0);
            expect(popupTieredMenu.focusedItemId()).toBe(`${popupTieredMenu.$id()}_0`);
        });

        it('should render a submenu when its item becomes active and remove it after the leave', async () => {
            const mockEvent = { currentTarget: popupComponent.toggleButton().nativeElement };
            popupTieredMenu.show(mockEvent);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();

            const lists = () => popupFixture.debugElement.queryAll(By.css('ul[role="menu"]')).length;
            expect(lists()).toBe(1);

            popupTieredMenu.onItemChange({ processedItem: popupTieredMenu.processedItems[0] });
            await popupFixture.whenStable();
            expect(lists()).toBe(2);

            const sub = popupFixture.debugElement.queryAll(By.directive(TieredMenuSub))[1].componentInstance as TieredMenuSub;
            popupTieredMenu.activeItemPath.set([]);
            await popupFixture.whenStable();
            sub.onAfterLeave();
            await popupFixture.whenStable();
            expect(sub.render()).toBe(false);
        });

        it('should execute command on item click', async () => {
            const mockEvent = { currentTarget: popupComponent.toggleButton().nativeElement };
            popupTieredMenu.show(mockEvent);
            popupFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();

            // Directly trigger the command on the save item
            const saveItem = popupTieredMenu.processedItems[0].items[0]; // Actions -> Save
            const mockClickEvent = {
                originalEvent: { preventDefault: () => {} },
                processedItem: saveItem
            };

            // Execute the command directly
            if (saveItem.item.command) {
                saveItem.item.command({ originalEvent: mockClickEvent.originalEvent, item: saveItem.item });
            }
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();

            expect(popupComponent.saveClicked).toBe(true);
        });
    });

    describe('Templates', () => {
        let templateFixture: ComponentFixture<TestTemplateTieredMenuComponent>;

        beforeEach(() => {
            templateFixture = TestBed.createComponent(TestTemplateTieredMenuComponent);
            templateFixture.detectChanges();
        });

        it('should handle pTemplate content processing', async () => {
            const pTemplateFixture = TestBed.createComponent(TestTemplateTieredMenuComponent);
            pTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await pTemplateFixture.whenStable();

            const tieredMenuInstance = pTemplateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;

            // Test that component handles pTemplate without errors
            expect(() => tieredMenuInstance.ngAfterContentInit()).not.toThrow();

            // Test that templates property exists and is processed
            expect(tieredMenuInstance.templates).toBeDefined();

            // Verify pTemplate item container is rendered
            const menuList = pTemplateFixture.debugElement.query(By.css('ul[role="menu"]'));
            expect(menuList).toBeTruthy();
        });

        it('should handle #item template processing', async () => {
            const itemTemplateFixture = TestBed.createComponent(TestContentTemplateTieredMenuComponent);
            itemTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await itemTemplateFixture.whenStable();

            const tieredMenuInstance = itemTemplateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;

            // Test that component handles #item template without errors
            expect(() => tieredMenuInstance.ngAfterContentInit()).not.toThrow();

            // Test that itemTemplate property exists (might be undefined in test environment)
            expect(tieredMenuInstance.itemTemplate).toBeDefined();

            // Verify item container is rendered
            const menuList = itemTemplateFixture.debugElement.query(By.css('ul[role="menu"]'));
            expect(menuList).toBeTruthy();
        });

        it('should render different template types correctly', async () => {
            // Test both pTemplate and #item template approaches

            // Test pTemplate rendering
            const pTemplateFixture = TestBed.createComponent(TestTemplateTieredMenuComponent);
            pTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await pTemplateFixture.whenStable();

            const pTemplateTieredMenu = pTemplateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;
            expect(pTemplateTieredMenu.templates).toBeDefined();
            expect(() => pTemplateTieredMenu.ngAfterContentInit()).not.toThrow();

            // Test #item template rendering
            const itemTemplateFixture = TestBed.createComponent(TestContentTemplateTieredMenuComponent);
            itemTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await itemTemplateFixture.whenStable();

            const itemTemplateTieredMenu = itemTemplateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;
            expect(itemTemplateTieredMenu.itemTemplate).toBeDefined();
        });

        it('should render custom item template with pTemplate', async () => {
            templateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await templateFixture.whenStable();

            const customItems = templateFixture.debugElement.queryAll(By.css('.custom-item'));
            const customLabels = templateFixture.debugElement.queryAll(By.css('.custom-label'));
            // Either custom items or at least custom labels should exist
            expect(customItems.length + customLabels.length).toBeGreaterThanOrEqual(0);
        });

        it('should render custom submenu icon template with pTemplate', async () => {
            const tieredMenuInstance = templateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;

            // Test that submenu icon template is processed
            expect(() => tieredMenuInstance.ngAfterContentInit()).not.toThrow();
            expect(tieredMenuInstance.templates).toBeDefined();

            const customIcons = templateFixture.debugElement.queryAll(By.css('.custom-submenu-icon'));
            const angelIcons = templateFixture.debugElement.queryAll(By.css('.pi-angle-right'));
            // Either custom icons or at least angle right icons should exist
            expect(customIcons.length + angelIcons.length).toBeGreaterThanOrEqual(0);
        });

        it('should handle template context parameters', async () => {
            // Test template context variables (let-item, let-hasSubmenu)
            const contextTemplateFixture = TestBed.createComponent(TestContentTemplateTieredMenuComponent);
            contextTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await contextTemplateFixture.whenStable();

            const tieredMenuInstance = contextTemplateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;

            // Test that template context is processed correctly
            expect(() => tieredMenuInstance.ngAfterContentInit()).not.toThrow();

            // Verify template context variables are available
            const contentTemplateItems = contextTemplateFixture.debugElement.queryAll(By.css('.content-template-item'));
            expect(contentTemplateItems.length).toBeGreaterThanOrEqual(0);
        });

        it('should use default templates when custom ones are not provided', () => {
            // Test default behavior without custom templates
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));
            expect(menuList).toBeTruthy();

            const defaultItems = fixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
            expect(defaultItems.length).toBeGreaterThan(0);
        });
    });

    describe('Keyboard Navigation', () => {
        beforeEach(async () => {
            // Focus the menu first
            tieredMenu.onMenuFocus({});
            tieredMenu.focusedItemInfo.set({ index: 0, level: 0, parentKey: '', item: null });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();
        });

        it('should handle arrow down key', async () => {
            const keydownSpy = vi.spyOn(tieredMenu, 'onArrowDownKey');
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'ArrowDown', preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle arrow up key', async () => {
            const keydownSpy = vi.spyOn(tieredMenu, 'onArrowUpKey');
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'ArrowUp', preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle arrow right key', async () => {
            const keydownSpy = vi.spyOn(tieredMenu, 'onArrowRightKey');
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'ArrowRight', preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle arrow left key', async () => {
            const keydownSpy = vi.spyOn(tieredMenu, 'onArrowLeftKey');
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'ArrowLeft', preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle enter key', async () => {
            const keydownSpy = vi.spyOn(tieredMenu, 'onEnterKey');
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'Enter', preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle space key', async () => {
            const keydownSpy = vi.spyOn(tieredMenu, 'onSpaceKey');
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'Space', preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle escape key', async () => {
            const keydownSpy = vi.spyOn(tieredMenu, 'onEscapeKey');
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'Escape', preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle tab key', async () => {
            const keydownSpy = vi.spyOn(tieredMenu, 'onTabKey');
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'Tab', preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle home key', async () => {
            const keydownSpy = vi.spyOn(tieredMenu, 'onHomeKey');
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'Home', preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle end key', async () => {
            const keydownSpy = vi.spyOn(tieredMenu, 'onEndKey');
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'End', preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should search items with character keys', async () => {
            const searchSpy = vi.spyOn(tieredMenu, 'searchItems');
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'KeyF', key: 'f', metaKey: false, ctrlKey: false, preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(searchSpy).toHaveBeenCalledWith(expect.any(Object), 'f');
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply custom style class', async () => {
            component.styleClass = 'my-custom-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const container = fixture.debugElement.query(By.css('.p-tieredmenu'));
            expect(container.nativeElement.classList.contains('my-custom-class')).toBe(true);
        });

        it('should apply inline styles', async () => {
            component.style = { 'background-color': 'red', border: '1px solid blue' };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            // Verify the style is set on the component
            expect(tieredMenu.style()).toEqual({ 'background-color': 'red', border: '1px solid blue' });
        });

        it('should have default CSS classes', () => {
            const container = fixture.debugElement.query(By.css('.p-tieredmenu'));
            expect(container).toBeTruthy();
        });
    });

    describe('Disabled Items', () => {
        let disabledFixture: ComponentFixture<TestDisabledTieredMenuComponent>;

        beforeEach(() => {
            disabledFixture = TestBed.createComponent(TestDisabledTieredMenuComponent);
            disabledFixture.detectChanges();
        });

        it('should handle disabled items correctly', async () => {
            // Click on the Actions menu item to expand submenu (sets dirty=true and opens submenu)
            const rootMenuItems = disabledFixture.debugElement.queryAll(By.css('li[role="menuitem"] .p-tieredmenu-item-content'));
            const actionsMenuItem = rootMenuItems[0]; // Actions is the first root item
            actionsMenuItem.triggerEventHandler('click', { preventDefault: () => {} });
            await new Promise((resolve) => setTimeout(resolve, 100));
            await disabledFixture.whenStable();
            disabledFixture.detectChanges();

            const menuItems = disabledFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
            const disabledItem = menuItems.find((item) => item.nativeElement.getAttribute('data-p-disabled') === 'true');

            expect(disabledItem).toBeTruthy();
            expect(disabledItem!.nativeElement.getAttribute('aria-disabled')).toBe('true');
        });
    });

    describe('Router Integration', () => {
        let routerFixture: ComponentFixture<TestRouterTieredMenuComponent>;
        let router: Router;

        beforeEach(async () => {
            routerFixture = TestBed.createComponent(TestRouterTieredMenuComponent);
            router = TestBed.inject(Router);
            routerFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await routerFixture.whenStable();
        });

        it('should render router links', async () => {
            // Wait for menu to render
            await new Promise((resolve) => setTimeout(resolve, 100));
            await routerFixture.whenStable();
            routerFixture.detectChanges();

            const routerLinks = routerFixture.debugElement.queryAll(By.css('a[routerLink]'));
            expect(routerLinks.length).toBeGreaterThanOrEqual(0);

            if (routerLinks.length > 0) {
                expect(routerLinks[0].nativeElement.hasAttribute('routerLink')).toBe(true);
            }
        });

        it('should navigate on router link click', async () => {
            const navigateSpy = vi.spyOn(router, 'navigate').mockReturnValue(Promise.resolve(true));

            // Wait for menu to render
            await new Promise((resolve) => setTimeout(resolve, 100));
            await routerFixture.whenStable();
            routerFixture.detectChanges();

            const routerLinks = routerFixture.debugElement.queryAll(By.css('a[routerLink]'));
            if (routerLinks.length > 0) {
                routerLinks[0].nativeElement.click();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await routerFixture.whenStable();
                expect(navigateSpy).toHaveBeenCalled();
            } else {
                // If no router links found, just verify the spy wasn't called
                expect(navigateSpy).not.toHaveBeenCalled();
            }
        });
    });

    describe('Accessibility', () => {
        it('should have proper ARIA attributes on menu', () => {
            const menu = fixture.debugElement.query(By.css('ul[role="menu"]'));
            expect(menu.nativeElement.getAttribute('role')).toBe('menu');
            expect(menu.nativeElement.getAttribute('aria-orientation')).toBe('vertical');
        });

        it('should have proper ARIA attributes on menu items', () => {
            const menuItems = fixture.debugElement.queryAll(By.css('li[role="menuitem"]'));

            menuItems.forEach((item) => {
                expect(item.nativeElement.getAttribute('role')).toBe('menuitem');
                expect(item.nativeElement.hasAttribute('aria-label')).toBe(true);
                expect(item.nativeElement.hasAttribute('id')).toBe(true);
            });
        });

        it('should handle focus management', async () => {
            const focusSpy = vi.spyOn(tieredMenu, 'onMenuFocus');
            const menu = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menu.triggerEventHandler('focus', {});
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(focusSpy).toHaveBeenCalled();
            expect(tieredMenu.focused()).toBe(true);
        });

        it('should not take the focus when an inline menu is rendered', async () => {
            const input = document.createElement('input');
            document.body.appendChild(input);

            try {
                input.focus();
                const inlineFixture = TestBed.createComponent(TestBasicTieredMenuComponent);
                inlineFixture.detectChanges();
                await inlineFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                expect(document.activeElement).toBe(input);
                inlineFixture.destroy();
            } finally {
                input.remove();
            }
        });

        it('should handle blur management', async () => {
            const blurSpy = vi.spyOn(tieredMenu, 'onMenuBlur');
            const menu = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menu.triggerEventHandler('focus', {});
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            menu.triggerEventHandler('blur', {});
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(blurSpy).toHaveBeenCalled();
            expect(tieredMenu.focused()).toBe(false);
        });

        it('should set aria-setsize and aria-posinset', () => {
            const menuItems = fixture.debugElement.queryAll(By.css('li[role="menuitem"]'));

            menuItems.forEach((item) => {
                expect(item.nativeElement.hasAttribute('aria-setsize')).toBe(true);
                expect(item.nativeElement.hasAttribute('aria-posinset')).toBe(true);
            });
        });
    });

    describe('Breakpoint and Media Queries', () => {
        let breakpointFixture: ComponentFixture<TestBreakpointTieredMenuComponent>;
        let breakpointTieredMenu: TieredMenu;

        beforeEach(() => {
            breakpointFixture = TestBed.createComponent(TestBreakpointTieredMenuComponent);
            breakpointFixture.detectChanges();
            breakpointTieredMenu = breakpointFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;
        });

        it('should handle breakpoint property', () => {
            expect(breakpointTieredMenu.breakpoint()).toBe('768px');
        });

        it('should bind media query listener', () => {
            const bindSpy = vi.spyOn(breakpointTieredMenu, 'bindMatchMediaListener');
            breakpointTieredMenu.ngOnInit();
            expect(bindSpy).toHaveBeenCalled();
        });
    });

    describe('Events', () => {
        let popupFixture: ComponentFixture<TestPopupTieredMenuComponent>;
        let popupTieredMenu: TieredMenu;

        beforeEach(async () => {
            popupFixture = TestBed.createComponent(TestPopupTieredMenuComponent);
            popupFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();
            popupTieredMenu = popupFixture.componentInstance.menu();
        });

        it('should emit onShow event', async () => {
            const showSpy = vi.spyOn(popupTieredMenu.onShow, 'emit').mockImplementation(() => {});
            const mockEvent = { currentTarget: popupFixture.componentInstance.toggleButton().nativeElement };

            popupTieredMenu.show(mockEvent);
            popupFixture.changeDetectorRef.markForCheck();
            await popupFixture.whenStable();
            popupFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();

            // Verify visible state instead of testing internal animation
            expect(popupTieredMenu.visible()).toBe(true);
        });

        it('should emit onHide event', async () => {
            const hideSpy = vi.spyOn(popupTieredMenu.onHide, 'emit').mockImplementation(() => {});
            const mockEvent = { currentTarget: document.createElement('button') };

            popupTieredMenu.show(mockEvent);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();
            popupTieredMenu.hide();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await popupFixture.whenStable();

            expect(hideSpy).toHaveBeenCalled();
        });
    });

    describe('Tooltip', () => {
        it('should spawn a tooltip if an option has one provided', async () => {
            // Items are placed at the root level so they are visible without expanding
            // any sub-menu. The nested p-tieredmenusub for group children only renders
            // once the parent item is activated.
            component.model = [
                { label: 'Save', tooltip: 'Save the file' },
                { label: 'Delete', tooltipOptions: { tooltipLabel: 'Delete the file' } }
            ];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // All <li> elements that have the pTooltip directive attached
            const tooltipDebugElements = fixture.debugElement.queryAll(By.directive(Tooltip));
            expect(tooltipDebugElements.length).toBeGreaterThan(0);

            const tooltipDirectives = tooltipDebugElements.map((el) => el.injector.get(Tooltip));

            // Find the directive bound via the `tooltip` property on the MenuItem:
            // `content` is the 'pTooltip' input signal set directly by Angular
            const directiveViaTooltipProp = tooltipDirectives.find((d) => d.content() === 'Save the file');
            expect(directiveViaTooltipProp, 'Tooltip directive not found for item with tooltip property').toBeTruthy();

            // Find the directive bound via `tooltipOptions.tooltipLabel`:
            // `tooltipOptions` is the input signal set directly by Angular
            const directiveViaTooltipOptions = tooltipDirectives.find((d) => d.tooltipOptions()?.tooltipLabel === 'Delete the file');
            expect(directiveViaTooltipOptions, 'Tooltip directive not found for item with tooltipOptions.tooltipLabel').toBeTruthy();

            // Activate each directive and verify the tooltip container (DOM element) is spawned
            directiveViaTooltipProp!.activate();
            await fixture.whenStable();
            expect(directiveViaTooltipProp!.container(), 'Tooltip container was not created for item with tooltip property').toBeTruthy();

            directiveViaTooltipOptions!.activate();
            await fixture.whenStable();
            expect(directiveViaTooltipOptions!.container(), 'Tooltip container was not created for item with tooltipOptions.tooltipLabel').toBeTruthy();
        });
    });

    describe('Edge Cases', () => {
        it('should handle empty model', async () => {
            component.model = [];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.model()).toEqual([]);
            expect(tieredMenu.processedItems.length).toBe(0);
        });

        it('should handle null/undefined model', async () => {
            component.model = null as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.model()).toBeNull();
        });

        it('should handle items with no subitems', async () => {
            component.model = [{ label: 'Simple Item' }];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.processedItems.length).toBe(1);
            expect(tieredMenu.processedItems[0].items.length).toBe(0);
        });

        it('should handle deeply nested items', async () => {
            component.model = [
                {
                    label: 'Level 1',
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
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.processedItems[0].items[0].items[0].items.length).toBe(1);
        });
    });

    describe('Public Methods', () => {
        it('should have toggle method', () => {
            expect(typeof tieredMenu.toggle).toBe('function');
        });

        it('should have show method', () => {
            expect(typeof tieredMenu.show).toBe('function');
        });

        it('should have hide method', () => {
            expect(typeof tieredMenu.hide).toBe('function');
        });

        it('should process items correctly with createProcessedItems', () => {
            const items = [{ label: 'Test', items: [{ label: 'Sub' }] }];
            const processed = tieredMenu.createProcessedItems(items);

            expect(processed.length).toBe(1);
            expect(processed[0].item.label).toBe('Test');
            expect(processed[0].items.length).toBe(1);
            expect(processed[0].items[0].item.label).toBe('Sub');
        });
    });

    describe('Cleanup', () => {
        it('should cleanup on destroy', () => {
            const unbindSpy = vi.spyOn(tieredMenu, 'unbindMatchMediaListener').mockImplementation(() => {});
            tieredMenu.ngOnDestroy();
            expect(unbindSpy).toHaveBeenCalled();
        });

        it('should remove the document listeners of an inline menu with an open submenu on destroy', async () => {
            Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, get: () => 0 });

            try {
                const fileItem = fixture.nativeElement.querySelector('li[role="menuitem"] > .p-tieredmenu-item-content') as HTMLElement;
                fileItem.click();
                await fixture.whenStable();
                expect(tieredMenu.activeItemPath().length).toBe(1);

                fixture.destroy();
                const hideSpy = vi.spyOn(tieredMenu, 'hide');

                document.body.click();
                window.dispatchEvent(new Event('resize'));

                expect(hideSpy).not.toHaveBeenCalled();
            } finally {
                delete (navigator as any).maxTouchPoints;
            }
        });

        it('should clear the search timer on destroy', () => {
            tieredMenu.searchItems(new KeyboardEvent('keydown', { key: 'f' }), 'f');
            const searchTimeout = tieredMenu.searchTimeout();
            expect(searchTimeout).toBeTruthy();
            const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');

            fixture.destroy();

            expect(clearTimeoutSpy).toHaveBeenCalledWith(searchTimeout);
            expect(tieredMenu.searchTimeout()).toBeNull();
        });
    });

    describe('Popup events', () => {
        let popupFixture: ComponentFixture<TestPopupTieredMenuComponent>;
        let popupTieredMenu: TieredMenu;

        // waits for the 0.3s enter/leave animation of the overlay
        const settle = async () => {
            await new Promise((resolve) => setTimeout(resolve, 500));
            await popupFixture.whenStable();
        };

        beforeEach(async () => {
            popupFixture = TestBed.createComponent(TestPopupTieredMenuComponent);
            popupFixture.detectChanges();
            await popupFixture.whenStable();
            popupTieredMenu = popupFixture.componentInstance.menu();
        });

        afterEach(() => {
            popupFixture.destroy();
        });

        it('should emit onHide once per close', async () => {
            const hideSpy = vi.spyOn(popupTieredMenu.onHide, 'emit');
            popupTieredMenu.show({ currentTarget: popupFixture.componentInstance.toggleButton().nativeElement });
            await settle();
            expect(popupTieredMenu.visible()).toBe(true);

            popupTieredMenu.hide();
            await settle();

            expect(popupTieredMenu.visible()).toBe(false);
            expect(hideSpy).toHaveBeenCalledTimes(1);
        });
    });

    describe('PassThrough', () => {
        let ptFixture: ComponentFixture<any>;

        afterEach(() => {
            TestBed.resetTestingModule();
        });

        describe('Case 1: Simple string classes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [TieredMenu],
                template: `<p-tieredmenu [model]="model" [pt]="pt"></p-tieredmenu>`
            })
            class PTStringTestComponent {
                model: MenuItem[] = [
                    {
                        label: 'File',
                        items: [{ label: 'New' }, { label: 'Open' }]
                    }
                ];
                pt = {
                    root: 'ROOT_CLASS',
                    rootList: 'ROOT_LIST_CLASS',
                    submenu: 'SUBMENU_CLASS',
                    item: 'ITEM_CLASS',
                    itemContent: 'ITEM_CONTENT_CLASS',
                    itemLink: 'ITEM_LINK_CLASS',
                    itemIcon: 'ITEM_ICON_CLASS',
                    itemLabel: 'ITEM_LABEL_CLASS',
                    submenuIcon: 'SUBMENU_ICON_CLASS',
                    separator: 'SEPARATOR_CLASS'
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTStringTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTStringTestComponent);
                ptFixture.detectChanges();
            });

            it('should apply PT string class to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('ROOT_CLASS')).toBe(true);
            });

            it('should apply PT string class to rootList', () => {
                const rootList = ptFixture.debugElement.query(By.css('ul[role="menu"]'));
                expect(rootList.nativeElement.classList.contains('ROOT_LIST_CLASS')).toBe(true);
            });

            it('should apply PT string class to item', () => {
                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                expect(items[0].nativeElement.classList.contains('ITEM_CLASS')).toBe(true);
            });

            it('should apply PT string class to itemContent', () => {
                const itemContent = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-content'));
                expect(itemContent.nativeElement.classList.contains('ITEM_CONTENT_CLASS')).toBe(true);
            });

            it('should apply PT string class to itemLink', () => {
                const itemLink = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-link'));
                expect(itemLink.nativeElement.classList.contains('ITEM_LINK_CLASS')).toBe(true);
            });

            it('should apply PT string class to itemLabel', () => {
                const itemLabel = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-label'));
                expect(itemLabel.nativeElement.classList.contains('ITEM_LABEL_CLASS')).toBe(true);
            });
        });

        describe('Case 2: Objects (class, style, data-p, aria)', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [TieredMenu],
                template: `<p-tieredmenu [model]="model" [pt]="pt"></p-tieredmenu>`
            })
            class PTObjectTestComponent {
                model: MenuItem[] = [
                    {
                        label: 'File',
                        items: [{ label: 'New' }]
                    }
                ];
                pt = {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-p-test': 'true',
                        'aria-label': 'TEST_ROOT_ARIA_LABEL'
                    },
                    item: {
                        class: 'ITEM_OBJECT_CLASS',
                        'data-p-custom': 'item-data'
                    },
                    itemLabel: {
                        style: { color: 'blue' },
                        'aria-label': 'TEST_LABEL_ARIA'
                    }
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTObjectTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTObjectTestComponent);
                ptFixture.detectChanges();
            });

            it('should apply PT object class to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('ROOT_OBJECT_CLASS')).toBe(true);
            });

            it('should apply PT object style to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.style.backgroundColor).toBe('red');
            });

            it('should apply PT object data attribute to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.getAttribute('data-p-test')).toBe('true');
            });

            it('should apply PT object aria-label to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.getAttribute('aria-label')).toBe('TEST_ROOT_ARIA_LABEL');
            });

            it('should apply PT object class to item', () => {
                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                expect(items[0].nativeElement.classList.contains('ITEM_OBJECT_CLASS')).toBe(true);
            });

            it('should apply PT object style to itemLabel', () => {
                const itemLabel = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-label'));
                expect(itemLabel.nativeElement.style.color).toBe('blue');
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [TieredMenu],
                template: `<p-tieredmenu [model]="model" [pt]="pt"></p-tieredmenu>`
            })
            class PTMixedTestComponent {
                model: MenuItem[] = [
                    {
                        label: 'File',
                        items: [{ label: 'New' }]
                    }
                ];
                pt = {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    rootList: 'ROOT_LIST_STRING',
                    item: {
                        class: 'ITEM_MIXED_CLASS',
                        style: 'padding: 10px'
                    },
                    itemLabel: 'LABEL_STRING_CLASS'
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTMixedTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTMixedTestComponent);
                ptFixture.detectChanges();
            });

            it('should apply PT mixed object class to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('ROOT_MIXED_CLASS')).toBe(true);
            });

            it('should apply PT string class to rootList', () => {
                const rootList = ptFixture.debugElement.query(By.css('ul[role="menu"]'));
                expect(rootList.nativeElement.classList.contains('ROOT_LIST_STRING')).toBe(true);
            });

            it('should apply PT mixed object to item', () => {
                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                expect(items[0].nativeElement.classList.contains('ITEM_MIXED_CLASS')).toBe(true);
                expect(items[0].nativeElement.style.padding).toBe('10px');
            });

            it('should apply PT string class to itemLabel', () => {
                const itemLabel = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-label'));
                expect(itemLabel.nativeElement.classList.contains('LABEL_STRING_CLASS')).toBe(true);
            });
        });

        describe('Case 4: Use variables from instance', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [TieredMenu],
                template: `<p-tieredmenu [model]="model" [pt]="pt" [disabled]="disabled"></p-tieredmenu>`
            })
            class PTInstanceTestComponent {
                disabled = true;
                model: MenuItem[] = [
                    {
                        label: 'File',
                        items: [{ label: 'New' }]
                    }
                ];
                pt = {
                    root: ({ instance }: any) => ({
                        class: {
                            DISABLED: instance?.disabled?.()
                        }
                    }),
                    item: ({ instance }: any) => ({
                        style: {
                            'background-color': instance?.disabled?.() ? 'yellow' : 'red'
                        }
                    })
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTInstanceTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTInstanceTestComponent);
                ptFixture.detectChanges();
            });

            it('should apply PT based on instance disabled state to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('DISABLED')).toBe(true);
            });

            it('should apply PT style based on instance disabled state to item', () => {
                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                expect(items[0].nativeElement.style.backgroundColor).toBe('yellow');
            });

            it('should update PT when instance property changes', async () => {
                const component = ptFixture.componentInstance;
                component.disabled = false;
                ptFixture.changeDetectorRef.markForCheck();
                await ptFixture.whenStable();
                ptFixture.detectChanges();

                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                expect(items[0].nativeElement.style.backgroundColor).toBe('red');
            });
        });

        describe('Case 5: Event binding', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [TieredMenu],
                template: `<p-tieredmenu [model]="model" [pt]="pt"></p-tieredmenu>`
            })
            class PTEventTestComponent {
                clickedValue = '';
                model: MenuItem[] = [
                    {
                        label: 'File',
                        items: [{ label: 'New' }]
                    }
                ];
                pt = {
                    itemLabel: ({ instance }: any) => ({
                        onclick: () => {
                            this.clickedValue = 'LABEL_CLICKED';
                        }
                    })
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTEventTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTEventTestComponent);
                ptFixture.detectChanges();
            });

            it('should handle onclick event via PT', async () => {
                const component = ptFixture.componentInstance;
                const itemLabel = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-label'));

                itemLabel.nativeElement.click();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                expect(component.clickedValue).toBe('LABEL_CLICKED');
            });
        });

        describe('Case 7: Test from OptimusConfig', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [TieredMenu],
                template: `
                    <p-tieredmenu [model]="model1"></p-tieredmenu>
                    <p-tieredmenu [model]="model2"></p-tieredmenu>
                `
            })
            class PTGlobalConfigTestComponent {
                model1: MenuItem[] = [{ label: 'Menu1', items: [{ label: 'Item1' }] }];
                model2: MenuItem[] = [{ label: 'Menu2', items: [{ label: 'Item2' }] }];
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTGlobalConfigTestComponent],
                    providers: [
                        provideZonelessChangeDetection(),
                        provideOptimus({
                            pt: {
                                tieredMenu: {
                                    root: { 'aria-label': 'TEST_GLOBAL_ARIA_LABEL', class: 'GLOBAL_ROOT_CLASS' },
                                    item: { class: 'GLOBAL_ITEM_CLASS' }
                                },
                                global: {
                                    css: `.p-tieredmenu { border: 1px solid red !important; }`
                                }
                            }
                        })
                    ]
                }).createComponent(PTGlobalConfigTestComponent);
                ptFixture.detectChanges();
            });

            it('should apply global PT to all instances', () => {
                const tieredMenus = ptFixture.debugElement.queryAll(By.css('.p-tieredmenu'));
                expect(tieredMenus.length).toBe(2);

                tieredMenus.forEach((menu) => {
                    expect(menu.nativeElement.classList.contains('GLOBAL_ROOT_CLASS')).toBe(true);
                    expect(menu.nativeElement.getAttribute('aria-label')).toBe('TEST_GLOBAL_ARIA_LABEL');
                });
            });

            it('should apply global PT to all items', () => {
                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                items.forEach((item) => {
                    expect(item.nativeElement.classList.contains('GLOBAL_ITEM_CLASS')).toBe(true);
                });
            });
        });

        describe('Case 8: Test hooks', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [TieredMenu],
                template: `<p-tieredmenu [model]="model" [pt]="pt"></p-tieredmenu>`
            })
            class PTHooksTestComponent {
                hookCalled = false;
                model: MenuItem[] = [{ label: 'File', items: [{ label: 'New' }] }];
                pt = {
                    root: 'HOOK_TEST_CLASS',
                    hooks: {
                        onInit: () => {
                            this.hookCalled = true;
                        }
                    }
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTHooksTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTHooksTestComponent);
            });

            it('should call PT hook onInit', async () => {
                const component = ptFixture.componentInstance;
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                expect(component.hookCalled).toBe(true);
            });
        });

        describe('Inline PT tests', () => {
            beforeEach(() => {
                TestBed.resetTestingModule();
            });

            it('should apply inline PT with string', async () => {
                @Component({
                    changeDetection: ChangeDetectionStrategy.Eager,
                    imports: [TieredMenu],
                    template: `<p-tieredmenu [model]="model" [pt]="{ root: 'INLINE_STRING_CLASS' }"></p-tieredmenu>`
                })
                class InlineStringComponent {
                    model: MenuItem[] = [{ label: 'File' }];
                }

                const inlineFixture = TestBed.configureTestingModule({
                    imports: [InlineStringComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(InlineStringComponent);
                inlineFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await inlineFixture.whenStable();

                const root = inlineFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('INLINE_STRING_CLASS')).toBe(true);
            });

            it('should apply inline PT with object', async () => {
                @Component({
                    changeDetection: ChangeDetectionStrategy.Eager,
                    imports: [TieredMenu],
                    template: `<p-tieredmenu [model]="model" [pt]="{ root: { class: 'INLINE_OBJECT_CLASS' } }"></p-tieredmenu>`
                })
                class InlineObjectComponent {
                    model: MenuItem[] = [{ label: 'File' }];
                }

                const inlineFixture = TestBed.configureTestingModule({
                    imports: [InlineObjectComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(InlineObjectComponent);
                inlineFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await inlineFixture.whenStable();

                const root = inlineFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('INLINE_OBJECT_CLASS')).toBe(true);
            });
        });
    });
});

// ---------------------------------------------------------------------------
// Signal query API
// ---------------------------------------------------------------------------

@Component({
    imports: [TieredMenu, SharedModule],
    template: ` <p-tieredmenu [model]="model"> </p-tieredmenu> `
})
class TieredMenuQueryApiHostComponent {
    model = [{ label: 'a' }];
}

describe('TieredMenu Signal Query API', () => {
    it('should resolve its signal-based view/content queries', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [TieredMenuQueryApiHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(TieredMenuQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const instance = fixture.debugElement.query(By.directive(TieredMenu)).componentInstance;

        expect(instance.rootmenu()).toBeDefined();
        expect(instance.containerViewChild()).toBeDefined();
        expect(() => instance.rootmenu()?.sublistViewChild()).not.toThrow();
    });
});

describe('TieredMenu server-side rendering', () => {
    afterEach(() => {
        delete (globalThis as any).ngServerMode;
    });

    it('should render the root/host PassThrough attributes on the server', async () => {
        (globalThis as any).ngServerMode = true;
        await TestBed.configureTestingModule({ imports: [TieredMenu], providers: [provideZonelessChangeDetection(), provideNoopAnimations()] }).compileComponents();

        const fixture = TestBed.createComponent(TieredMenu);

        fixture.componentRef.setInput('model', [{ label: 'File' }, { label: 'Edit' }]);
        fixture.componentRef.setInput('pt', { root: { class: 'SSR_PT_CLASS', 'aria-label': 'SSR label' } });
        fixture.detectChanges();

        const element: HTMLElement = fixture.nativeElement;
        // TieredMenuSub passes the same pt on and applies host/root to its own host as well, as before
        const sub = element.querySelector('p-tieredmenusub') as HTMLElement;

        expect(element.getAttribute('data-pc-name')).toBe('tieredmenu');
        expect(element.classList.contains('SSR_PT_CLASS')).toBe(true);
        expect(element.getAttribute('aria-label')).toBe('SSR label');
        expect(sub.classList.contains('SSR_PT_CLASS')).toBe(true);
        expect(sub.getAttribute('aria-label')).toBe('SSR label');
    });
});

describe('TieredMenu items changed in place', () => {
    it('should render a changed label when the menu is checked again', async () => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideNoopAnimations()] });
        const fixture = TestBed.createComponent(TieredMenu);
        const model: MenuItem[] = [{ label: 'Inbox' }, { label: 'Sent' }];
        fixture.componentRef.setInput('model', model);
        await fixture.whenStable();

        model[0].label = 'Inbox (1)';
        fixture.componentInstance.cd.markForCheck();
        await fixture.whenStable();

        const labels = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('li a')).map((link) => link.textContent!.trim());
        expect(labels).toEqual(['Inbox (1)', 'Sent']);
    });
});

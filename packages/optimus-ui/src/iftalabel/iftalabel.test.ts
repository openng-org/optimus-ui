import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { IftaLabel } from './iftalabel';
import { provideOptimus } from '@openng/optimus-ui/config';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true,
    imports: [IftaLabel, FormsModule],
    template: `
        <p-iftalabel>
            <input id="username" [(ngModel)]="value" />
            <label for="username">Username</label>
        </p-iftalabel>
    `
})
class TestBasicIftaLabelComponent {
    value: string = '';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true,
    imports: [IftaLabel, FormsModule],
    template: `
        <p-iftalabel>
            <input id="email" type="email" [(ngModel)]="email" />
            <label for="email">Email Address</label>
        </p-iftalabel>
    `
})
class TestEmailIftaLabelComponent {
    email: string = '';
}

describe('IftaLabel', () => {
    describe('Basic Functionality', () => {
        let component: TestBasicIftaLabelComponent;
        let fixture: ComponentFixture<TestBasicIftaLabelComponent>;

        beforeEach(async () => {
            await TestBed.configureTestingModule({
                imports: [TestBasicIftaLabelComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            fixture = TestBed.createComponent(TestBasicIftaLabelComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();
        });

        it('should create', () => {
            expect(component).toBeTruthy();
        });

        it('should render input and label content', () => {
            const inputElement = fixture.debugElement.query(By.css('input'));
            const labelElement = fixture.debugElement.query(By.css('label'));

            expect(inputElement).toBeTruthy();
            expect(labelElement).toBeTruthy();
            expect(labelElement.nativeElement.textContent.trim()).toBe('Username');
            expect(inputElement.nativeElement.id).toBe('username');
        });

        it('should have correct CSS class', () => {
            const iftaLabelElement = fixture.debugElement.query(By.directive(IftaLabel));
            expect(iftaLabelElement.nativeElement.classList.contains('p-iftalabel')).toBe(true);
        });
    });

    describe('Form Integration', () => {
        let component: TestEmailIftaLabelComponent;
        let fixture: ComponentFixture<TestEmailIftaLabelComponent>;

        beforeEach(async () => {
            await TestBed.configureTestingModule({
                imports: [TestEmailIftaLabelComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            fixture = TestBed.createComponent(TestEmailIftaLabelComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();
        });

        it('should work with email input type', () => {
            const inputElement = fixture.debugElement.query(By.css('input'));
            const labelElement = fixture.debugElement.query(By.css('label'));

            expect(inputElement.nativeElement.type).toBe('email');
            expect(labelElement.nativeElement.textContent.trim()).toBe('Email Address');
        });

        it('should update input value when model changes', async () => {
            component.email = 'test@example.com';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const inputElement = fixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.value).toBe('test@example.com');
        });
    });

    describe('Edge Cases', () => {
        let component: TestBasicIftaLabelComponent;
        let fixture: ComponentFixture<TestBasicIftaLabelComponent>;

        beforeEach(async () => {
            await TestBed.configureTestingModule({
                imports: [TestBasicIftaLabelComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            fixture = TestBed.createComponent(TestBasicIftaLabelComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();
        });

        it('should work without input value', () => {
            const inputElement = fixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.value).toBe('' as any);
        });

        it('should handle empty string model', async () => {
            component.value = '';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const inputElement = fixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.value).toBe('' as any);
        });
    });
});

describe('IftaLabel PassThrough Tests', () => {
    let fixture: ComponentFixture<IftaLabel>;
    let component: IftaLabel;
    let hostElement: HTMLElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [IftaLabel, FormsModule],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(IftaLabel);
        component = fixture.componentInstance;
        hostElement = fixture.nativeElement;
    });

    describe('PT Case 1: Simple string classes', () => {
        it('should apply simple string class to host', () => {
            fixture.componentRef.setInput('pt', { host: 'HOST_CLASS' });
            fixture.detectChanges();

            expect(hostElement.classList.contains('HOST_CLASS')).toBe(true);
        });

        it('should apply simple string class to root', () => {
            fixture.componentRef.setInput('pt', { root: 'ROOT_CLASS' });
            fixture.detectChanges();

            expect(hostElement.classList.contains('ROOT_CLASS')).toBe(true);
        });
    });

    describe('PT Case 2: Objects with properties', () => {
        it('should apply object with class to root', () => {
            fixture.componentRef.setInput('pt', {
                root: {
                    class: 'PT_ROOT_CLASS',
                    style: { color: 'blue' },
                    'data-testid': 'iftalabel'
                }
            });
            fixture.detectChanges();

            expect(hostElement.classList.contains('PT_ROOT_CLASS')).toBe(true);
            expect(hostElement.style.color).toBe('blue');
            expect(hostElement.getAttribute('data-testid')).toBe('iftalabel');
        });
    });

    describe('PT Case 3: Instance variables', () => {
        it('should access instance variables in PT function', () => {
            fixture.componentRef.setInput('pt', {
                root: ({ instance }: any) => ({
                    class: instance ? 'HAS_INSTANCE' : ''
                })
            });
            fixture.detectChanges();

            expect(hostElement.classList.contains('HAS_INSTANCE')).toBe(true);
        });
    });

    describe('PT Case 4: Event binding', () => {
        it('should handle onclick event through PT', async () => {
            let clicked = false;
            await new Promise<void>((resolve) => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        onclick: () => {
                            clicked = true;
                            resolve();
                        }
                    }
                });
                fixture.detectChanges();

                hostElement.click();
            });
            expect(clicked).toBe(true);
        });
    });

    describe('PT Case 5: Global PT from OptimusConfig', () => {
        it('should apply global PT configuration', async () => {
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [IftaLabel, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideOptimus({
                        pt: {
                            iftaLabel: {
                                host: { 'aria-label': 'GLOBAL_LABEL' },
                                root: 'GLOBAL_CLASS'
                            }
                        }
                    })
                ]
            }).compileComponents();

            const globalFixture = TestBed.createComponent(IftaLabel);
            globalFixture.detectChanges();

            const globalHostElement = globalFixture.nativeElement;
            expect(globalHostElement.classList.contains('GLOBAL_CLASS')).toBe(true);
            expect(globalHostElement.getAttribute('aria-label')).toBe('GLOBAL_LABEL');
        });
    });

    describe('PT Case 6: Lifecycle hooks', () => {
        it('should support lifecycle hooks', async () => {
            const hooksCalled: string[] = [];
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [IftaLabel, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideOptimus({
                        pt: {
                            iftaLabel: {
                                hooks: {
                                    onInit: () => {
                                        hooksCalled.push('onInit');
                                    },
                                    onAfterViewChecked: () => {
                                        if (!hooksCalled.includes('onAfterViewChecked')) {
                                            hooksCalled.push('onAfterViewChecked');
                                        }
                                    },
                                    onDestroy: () => {
                                        hooksCalled.push('onDestroy');
                                    }
                                }
                            }
                        }
                    })
                ]
            }).compileComponents();

            const hookFixture = TestBed.createComponent(IftaLabel);
            hookFixture.detectChanges();

            expect(hooksCalled).toContain('onInit');
            expect(hooksCalled).toContain('onAfterViewChecked');

            hookFixture.destroy();

            expect(hooksCalled).toContain('onDestroy');
        });
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [IftaLabel],
    template: `
        <p-iftalabel [pt]="pt"><input id="ssr" /><label for="ssr">Label</label></p-iftalabel>
        <span class="unrelated">{{ unrelated() }}</span>
    `
})
class TestPTSourceIftaLabelComponent {
    flag = signal(false);

    unrelated = signal(0);

    pt: any = { root: { class: 'SSR_IFTALABEL', 'aria-label': 'SSR label' } };
}

describe('IftaLabel root/host PassThrough source', () => {
    afterEach(() => {
        delete (globalThis as any).ngServerMode;
    });

    it('should render the root/host PassThrough attributes on the server', async () => {
        (globalThis as any).ngServerMode = true;
        await TestBed.configureTestingModule({
            imports: [TestPTSourceIftaLabelComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestPTSourceIftaLabelComponent);
        fixture.detectChanges();

        const el: HTMLElement = fixture.debugElement.query(By.css('p-iftalabel')).nativeElement;

        expect(el.getAttribute('data-pc-name')).toBe('iftalabel');
        expect(el.getAttribute('data-pc-section')).toBe('root');
        expect(el.classList.contains('SSR_IFTALABEL')).toBe(true);
        expect(el.getAttribute('aria-label')).toBe('SSR label');
    });

    it('should re-evaluate a PassThrough function when a signal it reads changes', async () => {
        await TestBed.configureTestingModule({
            imports: [TestPTSourceIftaLabelComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestPTSourceIftaLabelComponent);
        const host = fixture.componentInstance;
        host.pt = { root: () => ({ class: host.flag() ? 'PT_ON' : 'PT_OFF' }) };
        fixture.detectChanges();
        await fixture.whenStable();

        const el: HTMLElement = fixture.debugElement.query(By.css('p-iftalabel')).nativeElement;

        expect(el.classList.contains('PT_OFF')).toBe(true);

        host.flag.set(true);
        await fixture.whenStable();

        expect(el.classList.contains('PT_ON')).toBe(true);
        expect(el.classList.contains('PT_OFF')).toBe(false);
    });

    it('should not re-evaluate the root PassThrough when the host re-renders and no signal it reads changed', async () => {
        await TestBed.configureTestingModule({
            imports: [TestPTSourceIftaLabelComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        const fixture = TestBed.createComponent(TestPTSourceIftaLabelComponent);
        let calls = 0;
        fixture.componentInstance.pt = {
            root: () => {
                calls++;
                return { class: 'COUNTED' };
            }
        };
        fixture.detectChanges();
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

export default function invokeElementMethod<T extends keyof Element>(element: Element, methodName: T, args?: unknown[]): void;
export default function invokeElementMethod<T extends keyof HTMLElement>(element: HTMLElement, methodName: T, args?: unknown[]): void;
export default function invokeElementMethod(element: Element, methodName: keyof HTMLElement, args?: unknown[]): void {
    const method: unknown = Reflect.get(element, methodName);

    if (typeof method === 'function') {
        (method as (...args: unknown[]) => void).apply(element, args ?? []);
    }
}

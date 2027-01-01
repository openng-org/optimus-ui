import { Component } from '@angular/core';
import { PTViewer } from './PTViewer';

@Component({
    imports: [PTViewer],
    template: ` <tree-pt-viewer /> `
})
export class PTComponent {}

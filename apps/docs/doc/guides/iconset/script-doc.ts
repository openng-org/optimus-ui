import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'iconset-script-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>The conversion uses <a href="https://svgo.dev/" target="_blank" rel="noopener noreferrer">SVGO</a>. Install it as a development dependency.</p>
        </app-docsectiontext>
        <app-code [code]="install" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p class="mt-4">Save the script below as <i>build-icons.mjs</i>, for example in the root or a <i>scripts</i> folder of your project.</p>
        </app-docsectiontext>
        <app-code [code]="script" [hideToggleCode]="true"></app-code>
    `
})
export class IconSetScriptDoc {
    install: Code = {
        command: `npm install --save-dev svgo`
    };

    script: Code = {
        typescript: `// Converts a folder of SVG files, named after the icons they replace (chevron-down.svg, times.svg, ...),
// into an icons map for provideOptimus. Usage: node build-icons.mjs <svg folder> <output .ts file>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { optimize } from 'svgo';

const [folder, output] = process.argv.slice(2);
const icons = {};

for (const file of readdirSync(folder).filter((name) => name.endsWith('.svg'))) {
    const fail = (reason) => {
        throw new Error(\`\${file}: \${reason}\`);
    };

    // 1. Turn shapes into paths, apply transforms to the path data and round to 2 decimals.
    const { data } = optimize(readFileSync(join(folder, file), 'utf8'), {
        multipass: true,
        floatPrecision: 2,
        plugins: [
            { name: 'convertStyleToAttrs' },
            { name: 'preset-default', params: { overrides: { convertShapeToPath: { convertArcs: true } } } }
        ]
    });

    // 2. Collect the viewBox and the filled paths.
    const icon = { viewBox: '', paths: [] };
    const inherited = [{}];

    optimize(data, {
        plugins: [
            {
                name: 'collect-paths',
                fn: () => ({
                    element: {
                        enter: (node) => {
                            const attrs = { ...inherited.at(-1), ...node.attributes };
                            inherited.push(attrs);

                            if (attrs.skip) {
                                return;
                            } else if (attrs.transform && ['svg', 'g', 'path'].includes(node.name)) {
                                fail('transforms that survive optimization are not supported, convert them to paths first');
                            } else if (node.name === 'svg') {
                                icon.viewBox = attrs.viewBox ?? \`0 0 \${parseFloat(attrs.width)} \${parseFloat(attrs.height)}\`;
                            } else if (['defs', 'clipPath', 'mask', 'title', 'desc'].includes(node.name)) {
                                attrs.skip = true; // definitions and metadata are not drawn
                            } else if (node.name === 'path') {
                                if (attrs.stroke && attrs.stroke !== 'none') fail('strokes are not supported, convert them to outlines first');
                                if (attrs.fill === 'none') return; // an invisible frame, e.g. a bounding box
                                icon.paths.push(attrs['fill-rule'] === 'evenodd' ? { d: attrs.d, fillRule: 'evenodd' } : attrs.d);
                            } else if (node.name !== 'g') {
                                fail(\`<\${node.name}> is not supported, only filled paths and shapes are\`);
                            }
                        },
                        exit: () => {
                            inherited.pop();
                        }
                    }
                })
            }
        ]
    });

    if (!icon.paths.length) fail('no filled paths found');
    icons[basename(file, '.svg')] = icon;
}

writeFileSync(output, \`import type { IconsConfig } from '@openng/optimus-ui/config';\\n\\nexport const icons: IconsConfig = \${JSON.stringify(icons, null, 4)};\\n\`);
console.log(\`\${Object.keys(icons).length} icons written to \${output}\`);`
    };
}

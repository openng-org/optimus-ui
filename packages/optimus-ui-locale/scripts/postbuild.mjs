import { cpSync, readdirSync } from 'node:fs';
import path from 'path';
import { clearPackageJson, resolvePath } from '../../../scripts/build-helper.mjs';

const { __dirname, INPUT_DIR, OUTPUT_DIR } = resolvePath(import.meta.url);
const __root = path.resolve(__dirname, '../');
const inputPath = path.resolve(__root, INPUT_DIR);
const outputPath = path.resolve(__root, OUTPUT_DIR);

for (const file of readdirSync(inputPath)) {
    if (file.endsWith('.json')) {
        cpSync(path.join(inputPath, file), path.join(outputPath, file));
    }
}

cpSync(path.resolve(__root, './package.json'), path.join(outputPath, 'package.json'));
cpSync(path.resolve(__root, './README.md'), path.join(outputPath, 'README.md'));
cpSync(path.resolve(__root, './LICENSE'), path.join(outputPath, 'LICENSE'));

clearPackageJson(path.join(outputPath, 'package.json'));

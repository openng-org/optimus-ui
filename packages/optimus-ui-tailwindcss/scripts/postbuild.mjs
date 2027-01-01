import { cpSync } from 'node:fs';
import path from 'path';
import { clearPackageJson, resolvePath } from '../../../scripts/build-helper.mjs';

const { __dirname, OUTPUT_DIR, INPUT_DIR } = resolvePath(import.meta.url);

cpSync(path.resolve(__dirname, `../${INPUT_DIR}/v4`), `${OUTPUT_DIR}/v4`, { recursive: true });
cpSync(path.resolve(__dirname, '../package.json'), `${OUTPUT_DIR}/package.json`);
cpSync(path.resolve(__dirname, '../README.md'), `${OUTPUT_DIR}/README.md`);
cpSync(path.resolve(__dirname, '../LICENSE'), `${OUTPUT_DIR}/LICENSE`);

clearPackageJson(path.resolve(__dirname, `../${OUTPUT_DIR}/package.json`));

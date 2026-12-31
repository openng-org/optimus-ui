import * as fs from 'fs';
import * as path from 'path';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { extractDemoClass } from './demo-class.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DOCS_DIR = path.resolve(__dirname, '../doc');
const OUTPUT_PATH = path.resolve(__dirname, '../public/demos.json');

// Directories to skip (not component demos)
const SKIP_DIRS = ['apidoc', 'theming', 'icons', 'installation', 'configuration', 'customicons', 'playground', 'uikit', 'templates', 'primeflex', 'csslayer', 'migration', 'llms'];

// Known services that exist in StackBlitz templates
const KNOWN_SERVICES = ['CarService', 'CountryService', 'CustomerService', 'EventService', 'NodeService', 'PhotoService', 'ProductService', 'TicketService'];

// Optimus UI API services that should be included in providers
const OPTIMUS_SERVICES = ['MessageService', 'ConfirmationService', 'DialogService', 'TreeDragDropService', 'FilterService'];

// Known domain types and their paths
// Note: 'Event' is excluded because it conflicts with DOM Event type
const KNOWN_DOMAIN_TYPES = {
    Customer: 'customer',
    Representative: 'customer',
    Country: 'customer',
    Product: 'product',
    Car: 'car',
    Photo: 'photo'
};

// Domain type definitions for auto-generated extFiles
const DOMAIN_TYPE_DEFINITIONS = {
    customer: `export interface Country {
    name?: string;
    code?: string;
}

export interface Representative {
    name?: string;
    image?: string;
}

export interface Customer {
    id?: number;
    name?: string;
    country?: Country;
    company?: string;
    date?: string | Date;
    status?: string;
    activity?: number;
    representative?: Representative;
    verified?: boolean;
    balance?: number;
}`,
    product: `export interface Product {
    id?: string;
    code?: string;
    name?: string;
    description?: string;
    price?: number;
    quantity?: number;
    inventoryStatus?: string;
    category?: string;
    image?: string;
    rating?: number;
}`,
    car: `export interface Car {
    vin?: string;
    year?: number;
    brand?: string;
    color?: string;
}`,
    photo: `export interface Photo {
    title?: string;
    thumbnailUrl?: string;
}`
};

// Optimus UI selector to module mapping
const SELECTOR_TO_MODULE = {
    'p-accordion': 'AccordionModule',
    'p-autocomplete': 'AutoCompleteModule',
    'p-avatar': 'AvatarModule',
    'p-avatargroup': 'AvatarGroupModule',
    'p-badge': 'BadgeModule',
    'p-blockui': 'BlockUIModule',
    'p-breadcrumb': 'BreadcrumbModule',
    'p-button': 'ButtonModule',
    'p-datepicker': 'DatePickerModule',
    'p-card': 'CardModule',
    'p-carousel': 'CarouselModule',
    'p-cascadeselect': 'CascadeSelectModule',
    'p-chart': 'ChartModule',
    'p-checkbox': 'CheckboxModule',
    'p-chip': 'ChipModule',
    'p-colorpicker': 'ColorPickerModule',
    'p-confirmdialog': 'ConfirmDialogModule',
    'p-confirmpopup': 'ConfirmPopupModule',
    'p-contextmenu': 'ContextMenuModule',
    'p-dataview': 'DataViewModule',
    'p-dialog': 'DialogModule',
    'p-divider': 'DividerModule',
    'p-dock': 'DockModule',
    'p-drawer': 'DrawerModule',
    'p-select': 'SelectModule',
    'p-dynamicdialog': 'DynamicDialogModule',
    'p-editor': 'EditorModule',
    'p-fieldset': 'FieldsetModule',
    'p-fileupload': 'FileUploadModule',
    'p-floatlabel': 'FloatLabelModule',
    'p-galleria': 'GalleriaModule',
    'p-iconfield': 'IconFieldModule',
    'p-iftalabel': 'IftaLabelModule',
    'p-image': 'ImageModule',
    'p-imagecompare': 'ImageCompareModule',
    'p-inplace': 'InplaceModule',
    'p-inputgroup': 'InputGroupModule',
    'p-inputgroupaddon': 'InputGroupAddonModule',
    'p-inputicon': 'InputIconModule',
    'p-inputmask': 'InputMaskModule',
    'p-inputnumber': 'InputNumberModule',
    'p-inputotp': 'InputOtpModule',
    'p-inputtext': 'InputTextModule',
    'p-knob': 'KnobModule',
    'p-listbox': 'ListboxModule',
    'p-megamenu': 'MegaMenuModule',
    'p-menu': 'MenuModule',
    'p-menubar': 'MenubarModule',
    'p-message': 'MessageModule',
    'p-metergroup': 'MeterGroupModule',
    'p-multiselect': 'MultiSelectModule',
    'p-orderlist': 'OrderListModule',
    'p-organizationchart': 'OrganizationChartModule',
    'p-overlaybadge': 'OverlayBadgeModule',
    'p-paginator': 'PaginatorModule',
    'p-panel': 'PanelModule',
    'p-panelmenu': 'PanelMenuModule',
    'p-password': 'PasswordModule',
    'p-picklist': 'PickListModule',
    'p-popover': 'PopoverModule',
    'p-progressbar': 'ProgressBarModule',
    'p-progressspinner': 'ProgressSpinnerModule',
    'p-radiobutton': 'RadioButtonModule',
    'p-rating': 'RatingModule',
    'p-ripple': 'RippleModule',
    'p-scrollpanel': 'ScrollPanelModule',
    'p-scrolltop': 'ScrollTopModule',
    'p-scroller': 'ScrollerModule',
    'p-selectbutton': 'SelectButtonModule',
    'p-skeleton': 'SkeletonModule',
    'p-slider': 'SliderModule',
    'p-speeddial': 'SpeedDialModule',
    'p-splitbutton': 'SplitButtonModule',
    'p-splitter': 'SplitterModule',
    'p-steps': 'StepsModule',
    'p-stepper': 'StepperModule',
    'p-table': 'TableModule',
    'p-tabs': 'TabsModule',
    'p-tag': 'TagModule',
    'p-terminal': 'TerminalModule',
    'p-textarea': 'TextareaModule',
    'p-tieredmenu': 'TieredMenuModule',
    'p-timeline': 'TimelineModule',
    'p-toast': 'ToastModule',
    'p-togglebutton': 'ToggleButtonModule',
    'p-toggleswitch': 'ToggleSwitchModule',
    'p-toolbar': 'ToolbarModule',
    'p-tooltip': 'TooltipModule',
    'p-tree': 'TreeModule',
    'p-treeselect': 'TreeSelectModule',
    'p-treetable': 'TreeTableModule',
    'p-virtualscroller': 'ScrollerModule'
};

// Component name to PascalCase mapping
function toPascalCase(str) {
    return str
        .split(/[-_]/)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join('');
}

// Extract template from @Component decorator
function extractTemplate(content) {
    // Handle template: `...` (backtick template)
    const backtickMatch = content.match(/template:\s*`([\s\S]*?)`(?=\s*[,}]|\s*\/\/|\s*changeDetection)/);
    if (backtickMatch) {
        return backtickMatch[1];
    }

    // Handle template: '...' (single quote)
    const singleQuoteMatch = content.match(/template:\s*'([\s\S]*?)'(?=\s*[,}])/);
    if (singleQuoteMatch) {
        return singleQuoteMatch[1];
    }

    return null;
}

// Normalize indentation - preserve relative indentation from source
// This function strips the minimum common indentation while preserving the internal structure
function normalizeIndent(text) {
    if (!text) return text;

    const lines = text.split('\n');
    if (lines.length === 0) return text;

    // Find minimum indentation (ignoring empty lines and the first line if it has 0 indent)
    let minIndent = Infinity;
    let firstNonEmptyLineIndex = -1;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.trim() === '') continue;

        if (firstNonEmptyLineIndex === -1) {
            firstNonEmptyLineIndex = i;
        }

        const match = line.match(/^(\s*)/);
        if (match) {
            const indent = match[1].length;
            // If it's the first non-empty line and has 0 indent, skip it for min calculation
            // (this handles cases where .trim() removed leading whitespace from first line)
            if (i === firstNonEmptyLineIndex && indent === 0) {
                continue;
            }
            minIndent = Math.min(minIndent, indent);
        }
    }

    // If we couldn't find a meaningful min indent, just clean up
    if (minIndent === Infinity || minIndent === 0) {
        return lines
            .map((line) => (line.trim() === '' ? '' : line))
            .join('\n')
            .trim();
    }

    // Remove minimum indentation from all lines (except first line which might have 0 indent already)
    return lines
        .map((line) => {
            if (line.trim() === '') return '';
            const match = line.match(/^(\s*)/);
            const currentIndent = match ? match[1].length : 0;
            if (currentIndent >= minIndent) {
                return line.slice(minIndent);
            }
            return line;
        })
        .join('\n')
        .trim();
}

// Extract demo content from template (remove doc elements)
function extractDemoContent(template) {
    if (!template) return null;

    let html = template;

    // Remove app-docsectiontext
    html = html.replace(/<app-docsectiontext[\s\S]*?<\/app-docsectiontext>/g, '');

    // Remove app-code (self-closing and regular)
    html = html.replace(/<app-code[^>]*><\/app-code>/g, '');
    html = html.replace(/<app-code[^>]*\/>/g, '');

    // Handle p-deferred-demo wrapper - extract inner content
    const deferredMatch = html.match(/<p-deferred-demo[^>]*>([\s\S]*?)<\/p-deferred-demo>/);
    if (deferredMatch) {
        html = deferredMatch[1];
    }

    // Trim and clean up whitespace
    html = html.trim();

    // Remove leading/trailing empty lines
    html = html.replace(/^\s*\n/gm, '');

    // Normalize indentation
    html = normalizeIndent(html);

    return html || null;
}

// Extract existing code object from doc file using balanced brace matching
function extractExistingCodeObject(content) {
    // Find the start of code: Code = {
    const codeStart = content.match(/code:\s*Code\s*=\s*\{/);
    if (!codeStart) return null;

    const startIndex = codeStart.index + codeStart[0].length;

    // Find matching closing brace using balanced brace counting
    let braceCount = 1;
    let endIndex = startIndex;
    let inString = false;
    let stringChar = '';

    for (let i = startIndex; i < content.length && braceCount > 0; i++) {
        const char = content[i];
        const prevChar = i > 0 ? content[i - 1] : '';

        // Handle string literals (skip braces inside strings)
        if ((char === '`' || char === '"' || char === "'") && prevChar !== '\\') {
            if (!inString) {
                inString = true;
                stringChar = char;
            } else if (char === stringChar) {
                inString = false;
                stringChar = '';
            }
        }

        if (!inString) {
            if (char === '{') braceCount++;
            else if (char === '}') braceCount--;
        }

        endIndex = i;
    }

    const codeBlock = content.substring(startIndex, endIndex);
    const code = {};

    // Extract typescript
    const tsMatch = codeBlock.match(/typescript:\s*`([\s\S]*?)`/);
    if (tsMatch) code.typescript = tsMatch[1];

    // Extract data
    const dataMatch = codeBlock.match(/data:\s*`([\s\S]*?)`/);
    if (dataMatch) code.data = dataMatch[1];

    // Extract scss
    const scssMatch = codeBlock.match(/scss:\s*`([\s\S]*?)`/);
    if (scssMatch) code.scss = scssMatch[1];

    // Extract service
    const serviceMatch = codeBlock.match(/service:\s*\[([\s\S]*?)\]/);
    if (serviceMatch) {
        const services = serviceMatch[1].match(/'([^']+)'/g);
        if (services) {
            code.service = services.map((s) => s.replace(/'/g, ''));
        }
    }

    return code;
}

// Generate extFiles from detected domain types
function generateExtFilesFromDomainTypes(content) {
    const extFiles = [];
    const addedPaths = new Set();

    // Detect domain types used in the content
    for (const [typeName, domainPath] of Object.entries(KNOWN_DOMAIN_TYPES)) {
        const typeRegex = new RegExp(`\\b${typeName}\\b`, 'g');
        if (typeRegex.test(content) && DOMAIN_TYPE_DEFINITIONS[domainPath]) {
            const filePath = `src/domain/${domainPath}.ts`;
            if (!addedPaths.has(filePath)) {
                addedPaths.add(filePath);
                extFiles.push({
                    path: filePath,
                    content: DOMAIN_TYPE_DEFINITIONS[domainPath]
                });
            }
        }
    }

    return extFiles;
}

// Detect services from component file
function detectServices(content) {
    const services = [];
    const optimusServices = [];

    // Method 1: Look for imports from @/service/*
    const serviceImportMatches = content.matchAll(/import\s*\{\s*([^}]+)\s*\}\s*from\s*['"`]@\/service\/[^'"`]+['"`]/g);
    for (const match of serviceImportMatches) {
        const names = match[1].split(',').map((n) => n.trim());
        for (const name of names) {
            if (KNOWN_SERVICES.includes(name) && !services.includes(name)) {
                services.push(name);
            }
        }
    }

    // Method 2: Look for providers array in @Component
    const providersMatch = content.match(/providers:\s*\[([^\]]+)\]/);
    if (providersMatch) {
        const providerNames = providersMatch[1].split(',').map((p) => p.trim());
        for (const name of providerNames) {
            if (KNOWN_SERVICES.includes(name) && !services.includes(name)) {
                services.push(name);
            }
            // Also check for Optimus UI API services
            if (OPTIMUS_SERVICES.includes(name) && !optimusServices.includes(name)) {
                optimusServices.push(name);
            }
        }
    }

    return { services, optimusServices };
}

// Detect Optimus UI modules used in template
function detectOptimusModules(template) {
    const modules = new Set();

    // Check for p-* selectors
    for (const [selector, module] of Object.entries(SELECTOR_TO_MODULE)) {
        const regex = new RegExp(`<${selector}[\\s>]`, 'i');
        if (regex.test(template)) {
            modules.add(module);
        }
    }

    // Check for pButton directive
    if (/pButton/.test(template)) {
        modules.add('ButtonModule');
    }

    // Check for pInputText directive
    if (/pInputText/.test(template)) {
        modules.add('InputTextModule');
    }

    // Check for pRipple directive
    if (/pRipple/.test(template)) {
        modules.add('RippleModule');
    }

    // Check for pTooltip directive
    if (/pTooltip/.test(template)) {
        modules.add('TooltipModule');
    }

    // Check for pInputMask directive
    if (/pInputMask/.test(template)) {
        modules.add('InputMaskModule');
    }

    // Check for ngModel (needs FormsModule)
    if (/\[\(ngModel\)\]/.test(template) || /ngModel/.test(template)) {
        modules.add('FormsModule');
    }

    // Check for formControl (needs ReactiveFormsModule)
    if (/formControl/.test(template) || /formGroup/.test(template)) {
        modules.add('ReactiveFormsModule');
    }

    // Check for *ngFor, *ngIf (needs CommonModule)
    if (/\*ngFor|\*ngIf|ngClass|ngStyle|\[ngClass\]|\[ngStyle\]/.test(template)) {
        modules.add('CommonModule');
    }

    return Array.from(modules);
}

// Files of the StackBlitz project that demos can import: services, domain types and route components
function isAvailableInDemo(modulePath) {
    if (modulePath.startsWith('@/domain/')) return modulePath.slice('@/domain/'.length) in DOMAIN_TYPE_DEFINITIONS;
    if (modulePath.startsWith('@/service/')) return KNOWN_SERVICES.some((service) => modulePath === `@/service/${service.toLowerCase()}`);

    return !modulePath.startsWith('@/');
}

// Collects imports by path, and prints one statement for each path
class ImportList {
    paths = new Map();

    add(modulePath, ...names) {
        this.paths.set(modulePath, new Set([...(this.paths.get(modulePath) ?? []), ...names]));
    }

    toString() {
        return [...this.paths].map(([modulePath, names]) => `import { ${[...names].sort().join(', ')} } from '${modulePath}';\n`).join('');
    }
}

// Generate demo TypeScript code with actual module imports (not ImportsModule)
function generateTypescript(componentName, template, fileContent, services) {
    const optimusModules = detectOptimusModules(template);
    const demoClass = extractDemoClass(fileContent, { template, isAvailable: isAvailableInDemo });

    if (!demoClass) throw new Error('No component class found');

    const { body, declarations, implemented, imports } = demoClass;
    // Listed providers stay as they are, since a `multi` provider can be there twice
    const detectedProviders = new Set(services.filter((name) => imports.has(name) && !demoClass.providers.includes(name)));
    const providers = [...detectedProviders, ...demoClass.providers];
    const importList = new ImportList();

    importList.add('@angular/core', 'Component');

    // CommonModule is added when the StackBlitz project is created
    const decoratorImports = optimusModules.filter((m) => m !== 'CommonModule');

    for (const module of decoratorImports) {
        const isFormsModule = module === 'FormsModule' || module === 'ReactiveFormsModule';
        importList.add(isFormsModule ? '@angular/forms' : `@openng/optimus-ui/${module.replace('Module', '').toLowerCase()}`, module);
    }

    for (const [name, modulePath] of imports) {
        // Route components are in the `demo` folder of the StackBlitz project
        importList.add(modulePath.replace(/^\.\//, './demo/'), name);
    }

    const providersLine = providers.length > 0 ? `,\n    providers: [${providers.join(', ')}]` : '';
    const declarationBlock = declarations.length > 0 ? `\n${declarations.join('\n\n')}\n` : '';
    const implementsClause = implemented.length > 0 ? ` implements ${implemented.join(', ')}` : '';
    const classBody = body ? `\n${body}\n` : '';

    // Normalize template indentation first, then add proper indent for inline template
    const formattedTemplate = normalizeIndent(template)
        .split('\n')
        .map((line) => '        ' + line)
        .join('\n')
        .trimEnd();

    return `${importList}${declarationBlock}
@Component({
    template: \`
${formattedTemplate}
    \`,
    standalone: true,
    imports: [${decoratorImports.join(', ')}]${providersLine}
})
export class ${componentName}Demo${implementsClause} {${classBody}}`;
}

// Derive selector from filename
// e.g., "table/filter-advanced-doc.ts" -> "table-filter-advanced-demo"
// Directory name to route path mapping (when they differ)
const DIR_TO_ROUTE = {
    scroller: 'virtualscroller'
};

function deriveSelectorFromFilename(fileName, componentDir) {
    // Remove doc suffix (handles both "basicdoc" and "basic-doc" patterns)
    let section = fileName.replace(/-?doc$/, '');
    const routeName = DIR_TO_ROUTE[componentDir] || componentDir;
    return `${routeName}-${section}-demo`;
}

// Parse a single doc file
function parseDocFile(filePath, componentDir) {
    const content = fs.readFileSync(filePath, 'utf-8');

    const template = extractTemplate(content);
    if (!template) return null;

    const demoContent = extractDemoContent(template);
    if (!demoContent) return null;

    // Try to get existing code object (for data, scss that can't be auto-generated)
    const existingCode = extractExistingCodeObject(content);

    // Auto-generate extFiles from detected domain types
    const extFiles = generateExtFilesFromDomainTypes(content);

    // Extract section name from filename
    const fileName = path.basename(filePath, '.ts');
    // Remove doc suffix (handles both "basicdoc" and "basic-doc" patterns)
    const section = fileName.replace(/-?doc$/, '');

    // Derive selector from filename - no need for app-code selector attribute
    const uniqueKey = deriveSelectorFromFilename(fileName, componentDir);

    // Get component name from selector (properly hyphenated) for correct PascalCase
    // e.g., "tree-table-sort-multiple-columns-demo" -> "TreeTableSortMultipleColumns"
    const componentName = toPascalCase(uniqueKey.replace(/-demo$/, ''));

    // Detect services from component file (preferred) or fall back to existing code block
    const { services: detectedServices, optimusServices } = detectServices(content);
    const services = detectedServices.length > 0 ? detectedServices : existingCode?.service || [];

    const generatedTypescript = generateTypescript(componentName, demoContent, content, [...services, ...optimusServices]);

    return {
        key: uniqueKey,
        selector: uniqueKey,
        component: componentDir,
        section,
        code: {
            typescript: generatedTypescript, // Always use generated TypeScript
            data: existingCode?.data,
            scss: existingCode?.scss
        },
        metadata: {
            services,
            optimusServices, // Add Optimus UI API services to metadata
            extFiles,
            imports: detectOptimusModules(demoContent)
        }
    };
}

// Main function
async function main() {
    console.log('Building demo code JSON...');

    const demos = {};
    let processedCount = 0;
    let errorCount = 0;

    // Get all component directories
    const componentDirs = fs.readdirSync(DOCS_DIR).filter((dir) => {
        const fullPath = path.join(DOCS_DIR, dir);
        return fs.statSync(fullPath).isDirectory() && !SKIP_DIRS.includes(dir.toLowerCase());
    });

    for (const componentDir of componentDirs) {
        const componentPath = path.join(DOCS_DIR, componentDir);

        // Get all *doc.ts files in this component directory
        const docFiles = fs.globSync('**/*doc.ts', { cwd: componentPath });

        // Files that are documentation, not demos
        const SKIP_FILES = ['accessibilitydoc', 'styledoc', 'methodsdoc', 'eventsdoc', 'themedoc', 'propsdoc', 'importdoc'];

        for (const docFile of docFiles) {
            const fileName = path.basename(docFile, '.ts').toLowerCase();

            // Skip non-demo documentation files
            if (SKIP_FILES.some((skip) => fileName.includes(skip))) {
                continue;
            }

            const filePath = path.join(componentPath, docFile);

            try {
                const demo = parseDocFile(filePath, componentDir);
                if (demo && demo.key) {
                    demos[demo.key] = demo;
                    processedCount++;
                }
            } catch (error) {
                console.error(`Error processing ${filePath}:`, error.message);
                errorCount++;
            }
        }
    }

    // Keep the last complete file, as other scripts would read one with missing demos as valid
    if (errorCount > 0) {
        console.error(`\nBuild failed with ${errorCount} errors, ${OUTPUT_PATH} was not written`);
        process.exitCode = 1;

        return;
    }

    // Generate output
    const output = {
        version: '1.0.0',
        generatedAt: new Date().toISOString(),
        totalDemos: processedCount,
        demos
    };

    // Ensure output directory exists
    const outputDir = path.dirname(OUTPUT_PATH);
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    // Write JSON file
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2));

    console.log(`\nBuild complete!`);
    console.log(`  Processed: ${processedCount} demos`);
    console.log(`  Output: ${OUTPUT_PATH}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

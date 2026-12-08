/**
 * Templates where text in front of (or inside) a listed tag must not hide it from the template tag scanner
 * (`utils/template-tags.ts`). Each builds the template around `attr`, the attribute (with its leading space) that a
 * migration rewrites or removes, so the same cases serve `styleclass-to-class` and `remove-dead-inputs`. Every
 * template is valid for Angular's own template parser.
 */
export const TEXT_BEFORE_LISTED_TAG_CASES: ReadonlyArray<[description: string, template: (attr: string) => string]> = [
    ['plain text with an @ word and a parenthesis, which is not a control-flow block', (attr) => `contact@host (<p-toast${attr}></p-toast>)\n`],
    ['an interpolation opener inside a comment', (attr) => `<!-- {{ -->\n<p-toast${attr}></p-toast>\n{{ count }}\n`],
    ['an @let inside a comment', (attr) => `<!-- @let old = x -->\n<p-toast${attr}></p-toast>\n<div style="color: red;"></div>\n`],
    ['an unterminated tag with an open quote inside a comment', (attr) => `<!-- <div title='x -->\n<p-toast${attr}></p-toast>\n<span title='y'>it's</span>\n`],
    ['a quoted semicolon in an @let value', (attr) => `@let label = '; a<b';\n<p-toast${attr}></p-toast>\n`],
    ['an unclosed interpolation opener in text', (attr) => `<p>Type {{ to start</p>\n<p-toast${attr}></p-toast>\n<span>{{ x }}</span>\n`],
    ['a quoted }} in an interpolation', (attr) => `{{ '}}@let ' }}\n<p-toast${attr}></p-toast>\n<div style="color: red;"></div>\n`],
    ['text with a tag start and a quote inside a <textarea>', (attr) => `<textarea>Use <b to bold, it's easy</textarea><p-toast${attr}></p-toast><p>don't</p>\n`],
    ['an @let with an open quote inside a <textarea>', (attr) => `<textarea>@let x = 'a</textarea><p-toast${attr}></p-toast><p>b';</p>\n`],
    ['an interpolation opener inside a <title>', (attr) => `<title>{{ </title><p-toast${attr}></p-toast>{{ y }}\n`],
    ['an <svg> parent, which Angular gives a namespace', (attr) => `<svg><p-toast${attr}></p-toast></svg>\n<math><p-message${attr}></p-message></math>\n`],
    ['tag-like text inside an unrelated quoted attribute value', (attr) => `<div [innerHTML]="'<p-toast styleClass=foo></p-toast>'"></div>\n<p-toast${attr}></p-toast>\n`],
    ['a closing tag and tag-like text inside a quoted attribute value', (attr) => `<span>a</span><div [innerHTML]="'<p-toast styleClass=foo></p-toast>'"></div>\n<p-toast${attr}></p-toast>\n`],
    ['an apostrophe inside an HTML comment', (attr) => `<!-- don't touch this --><p-toast${attr}></p-toast>\n`],
    ['a comparison and an apostrophe after an interpolation', (attr) => `<div>{{ count < 10 }} don't hide this</div>\n<p-toast${attr}></p-toast>\n`],
    ['an unterminated interpolation opener in text', (attr) => `<div>use {{ to interpolate</div>\n<p-toast${attr}></p-toast>\n`],
    ['a comment with a quote between the attributes of another tag', (attr) => `<div // don't\n></div>\n<p-toast${attr}></p-toast>\n<p title='t'>it's</p>\n`],
    ['a comment with a quote between its own attributes', (attr) => `<p-toast // it's the toast\n${attr}></p-toast>\n<p title='t'></p>\n`],
    ['a comment with a > between its own attributes', (attr) => `<p-toast /* a > b */${attr}></p-toast>\n`]
];

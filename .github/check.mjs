// Checks that every file the theme names is there, that the scripts fit together and that the
// translations match the English texts. Nothing is run in Steam.
//   node --experimental-vm-modules --no-warnings .github/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const errors = [], warnings = [];
const read = (f) => fs.readFileSync(f, 'utf8');
const files = (dir, end) => fs.readdirSync(dir, { recursive: true }).map((f) => path.posix.join(dir, f.split(path.sep).join('/'))).filter((f) => f.endsWith(end));
// exact capitals, also on a computer that does not mind them
const all = new Set(['js', 'css', 'images'].flatMap((d) => files(d, '')));
const need = (file, by) => { if (!all.has(file)) errors.push(`${by}: ${file} does not exist`); };

// skin.json and the style sheets
const skinText = read('skin.json'), skin = JSON.parse(skinText);
for (const m of skinText.matchAll(/"((?:js|css)\/[^"]+)"/g)) need(m[1], 'skin.json');
const colours = read('css/colors.css').match(/--dr-[\w-]+(?=\s*:)/g);
for (const f of files('css', '.css')) {
  const text = read(f).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of text.matchAll(/@import\s+(?:url\()?["']([^"']+)["']/g)) if (!/^\w+:/.test(m[1])) need(path.posix.join(path.posix.dirname(f), m[1]), f);
  if (text.split('{').length !== text.split('}').length) errors.push(`${f}: a { or } is missing`);
}

// the scripts: linked as a browser would, but not run
const scripts = new Map();
const load = (f) => {
  if (!scripts.has(f)) scripts.set(f, new vm.SourceTextModule(read(f), { identifier: f, context }));
  return scripts.get(f);
};
const context = vm.createContext({});
for (const f of files('js', '.js')) {
  try {
    const m = load(f);
    if (m.status === 'unlinked') await m.link((to, from) => load(path.posix.join(path.posix.dirname(from.identifier), to)));
  } catch (e) { errors.push(`${f}: ${e.message}`); }
  for (const m of read(f).matchAll(/\bimport\('(\.[^']+\.js)'\)/g)) need(path.posix.join(path.posix.dirname(f), m[1]), f);
}
const rest = read('js/surfaces.js').match(/const REST = (\{[\s\S]*?\});/);
if (rest) for (const f of Object.keys(vm.runInNewContext(`(${rest[1]})`))) need(path.posix.join('js/surfaces', f + '.js'), 'js/surfaces.js');

// the translations
const LANG = 'js/lang', parts = files(LANG + '/en', '.js').map((f) => path.posix.basename(f));
const kind = (v) => (Array.isArray(v) ? 'a list in [ ]' : typeof v === 'object' ? 'a group in { }' : typeof v === 'function' ? 'a text with (n) =>' : 'a text in quotes');
const english = {};
for (const p of parts) english[p] = await import(pathToFileURL(`${LANG}/en/${p}`));

// english and translation side by side; lists in overlay.js may be shorter or longer
function compare(en, own, where, missing) {
  if (kind(en) !== kind(own)) { errors.push(`${where} should be ${kind(en)}, like the English one`); return; }
  if (Array.isArray(en)) { if (!where.includes('/overlay.js') && en.length !== own.length) errors.push(`${where} should have ${en.length} texts`); return; }
  if (typeof en !== 'object') return;
  for (const k of Object.keys(own)) {
    if (k in en) compare(en[k], own[k], `${where} ${k}`, missing);
    else errors.push(`${where} ${k}: there is no such text in English`);
  }
  for (const k of Object.keys(en)) if (!(k in own)) missing.push(k);
}
const named = { words: new Set(['Colours', ...Object.values(skin.Conditions).flatMap((c) => [c.tab, ...Object.keys(c.values)])]), options: new Set(Object.keys(skin.Conditions)), colours: new Set(colours) };
for (const dir of fs.readdirSync(LANG, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'en')) {
  const missing = [];
  for (const p of parts) {
    const where = `${LANG}/${dir.name}/${p}`;
    if (!all.has(where)) { errors.push(`${where} does not exist (it may hold only: export default {};)`); continue; }
    let own;
    try { own = await import(pathToFileURL(where)); } catch (e) { errors.push(`${where}: ${e.message}`); continue; }
    for (const part of Object.keys(own)) {
      if (!(part in english[p])) { errors.push(`${where}: there is no «${part}» in English`); continue; }
      if (p !== 'settings.js') { compare(english[p][part], own[part], where, missing); continue; }
      // the English names of the options and colours are in skin.json and css/colors.css
      const { words, options, colours: names, ...box } = own[part], { words: w, options: o, colours: c, ...enBox } = english[p][part];
      compare(enBox, box, where, missing);
      for (const [group, got] of Object.entries({ words, options, colours: names })) for (const k of Object.keys(got || {})) {
        if (!named[group].has(k)) errors.push(`${where} ${group}: there is no «${k}» in ${group === 'colours' ? 'css/colors.css' : 'skin.json'}`);
      }
      for (const [group, got] of Object.entries({ options, colours: names })) for (const k of named[group]) if (!got || !got[k]) missing.push(k);
    }
  }
  if (missing.length) console.log(`${LANG}/${dir.name}: ${missing.length} text(s) stay English: ${missing.join(', ')}`);
  if (!skinText.includes(`"${LANG}/${dir.name}/`)) warnings.push(`${LANG}/${dir.name} is not switched on yet, see ${LANG}/README.md`);
}

if (!read('CHANGELOG.md').includes(`## ${skin.version}\n`) && !read('CHANGELOG.md').includes(`## ${skin.version} `)) warnings.push(`CHANGELOG.md says nothing about version ${skin.version}`);

const mark = process.env.GITHUB_ACTIONS ? ['::warning::', '::error::'] : ['warning: ', 'error: '];
for (const w of warnings) console.log(mark[0] + w);
for (const e of errors) console.log(mark[1] + e);
console.log(errors.length ? `${errors.length} problem(s)` : `All good: ${scripts.size} scripts, ${parts.length} files of texts for each language`);
process.exitCode = errors.length ? 1 : 0;

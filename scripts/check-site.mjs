import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const htmlFiles = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(path.relative(root, full).split(path.sep).join('/'));
  }
}

function attr(tag, name) {
  for (const match of tag.matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    if (match[1].toLowerCase() === name) return match[2] ?? match[3] ?? '';
  }
  return null;
}

await walk(root);
if (htmlFiles.length === 0) errors.push('No HTML pages were found.');

for (const file of htmlFiles) {
  const html = await readFile(path.join(root, file), 'utf8');
  const ids = new Set();
  if (!/<html\\b[^>]*\\blang=["'][^"']+["']/i.test(html)) errors.push(file + ': missing document language (html lang).');
  if (!/<title>\\s*[^<]+\\s*<\\/title>/i.test(html)) errors.push(file + ': missing or empty page title.');
  if (!/<meta\\b[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i.test(html)) errors.push(file + ': missing or empty meta description.');
  const h1Count = (html.match(/<h1\\b/gi) || []).length;
  if (h1Count !== 1) errors.push(file + ': expected exactly one primary h1 heading; found ' + h1Count + '.');
  for (const match of html.matchAll(/\bid=["']([^"']+)["']/gi)) {
    if (ids.has(match[1])) errors.push(file + ': duplicate id "' + match[1] + '"');
    ids.add(match[1]);
  }

  for (const match of html.matchAll(/<[^>]+>/g)) {
    const tag = match[0];
    const href = attr(tag, 'href');
    const src = attr(tag, 'src');
    const target = attr(tag, 'target');
    const rel = (attr(tag, 'rel') || '').toLowerCase().split(/\s+/);
    if (target === '_blank' && (!rel.includes('noopener') || !rel.includes('noreferrer'))) {
      errors.push(file + ': target="_blank" must include rel="noopener noreferrer"');
    }

    if (href?.startsWith('#') && href.length > 1 && !ids.has(decodeURIComponent(href.slice(1)))) {
      errors.push(file + ': missing anchor "' + href + '"');
    }

    for (const value of [href, src]) {
      if (!value || value.startsWith('#') || value.startsWith('//') ||
          /^(https?:|mailto:|tel:|data:|javascript:|blob:)/i.test(value)) continue;
      let pathname;
      try { pathname = decodeURIComponent(value.split(/[?#]/, 1)[0]); }
      catch { errors.push(file + ': invalid URL encoding in "' + value + '"'); continue; }
      if (!pathname) continue;
      const candidate = path.posix.normalize(path.posix.join(path.posix.dirname(file), pathname));
      if (candidate.startsWith('../')) {
        errors.push(file + ': local path escapes site root: "' + value + '"');
        continue;
      }
      let full = path.join(root, candidate);
      try {
        const info = await stat(full);
        if (info.isDirectory()) full = path.join(full, 'index.html');
        await stat(full);
      } catch {
        errors.push(file + ': missing local file "' + value + '"');
      }
    }
  }
}

if (errors.length) {
  console.error('Site checks failed:');
  for (const error of errors) console.error(' - ' + error);
  process.exit(1);
}

console.log('Site checks passed: ' + htmlFiles.length + ' HTML pages, unique IDs, page language/title/description, one primary heading, valid local links/assets, valid in-page anchors, and safe external target links.');

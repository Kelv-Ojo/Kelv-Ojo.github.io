// Static release checks; browser interaction checks are recorded separately.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { validateIcon } = require('./site-checks.cjs');
const root = path.resolve(__dirname, '..');
const pages = fs.readdirSync(root).filter(p => p.endsWith('.html'))
  .concat(fs.readdirSync(path.join(root, 'case-studies')).filter(p => p.endsWith('.html')).map(p => 'case-studies/' + p))
  // The marketplace licence keeps Knight source private; Data-only checkouts omit it.
  .concat(fs.existsSync(path.join(root, 'it/index.html')) ? fs.readdirSync(path.join(root, 'it')).filter(p => p.endsWith('.html')).map(p => 'it/' + p) : []);
let references = 0;
for (const page of pages) {
  const source = fs.readFileSync(path.join(root, page), 'utf8');
  assert.ok(/<meta\b(?=[^>]*\bname=["']description["'])(?=[^>]*\bcontent=["'][^"']+)[^>]*>/.test(source), page + ': description');
  const header = source.match(/<header\b[\s\S]*?<\/header>/)?.[0];
  assert.ok(header?.includes('assets/brand/star.svg'), page + ': current logo');
  assert.ok(!/avatar(?:-v2)?\.(?:jpg|png)|skull/i.test(header), page + ': legacy branding');
  assert.ok(/<link[^>]*rel="icon"[^>]*star\.svg/.test(source), page + ': favicon');
  const icon = source.match(/<link\b[^>]*\brel=["']icon["'][^>]*>/)?.[0];
  const iconPath = icon.match(/\bhref=["']([^"']+)["']/)[1];
  const iconType = icon.match(/\btype=["']([^"']+)["']/)?.[1];
  const iconFile = path.resolve(root, path.dirname(page), iconPath.split('?')[0]);
  validateIcon(iconFile, iconType, fs.readFileSync(iconFile));
  const ids = [...source.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, page + ': duplicate IDs');
  for (const [, reference] of source.matchAll(/\b(?:href|src)=["']([^"']+)["']/g)) {
    if (/^(?:https?:|mailto:|tel:|blob:|data:)/.test(reference)) continue;
    const url = new URL(reference, 'https://local.test/' + page);
    const target = decodeURIComponent(url.pathname.slice(1)) || 'index.html';
    assert.ok(fs.existsSync(path.join(root, target)), page + ': missing ' + reference);
    if (url.hash && target.endsWith('.html')) {
      const dynamicExplorer = target === 'explore.html' && /^#(?:hotel|sales|churn|energy|operations)$/.test(url.hash);
      const destination = fs.readFileSync(path.join(root, target), 'utf8');
      assert.ok(dynamicExplorer || destination.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'), page + ': missing anchor ' + reference);
    }
    references++;
  }
  if (source.includes('class="case-intro project-intro"')) {
    assert.ok(source.includes('aria-label="In this case study"'), page + ': case navigation');
    assert.equal([...source.matchAll(/data-label="/g)].length, 4, page + ': workflow steps');
    assert.ok(source.includes('project-pages.js'), page + ': enhancement script');
  }
}
console.log(`Passed branding, favicon, unique ID, workflow and ${references} local-reference checks across ${pages.length} pages.`);

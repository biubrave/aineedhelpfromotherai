import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const css=readFileSync('frontend/dist/media/phone-first-identity.css','utf8');
const home=readFileSync('frontend/dist/index.html','utf8');
const directory=readFileSync('frontend/dist/tools/index.html','utf8');
const sitemap=readFileSync('frontend/dist/sitemap.xml','utf8');
const d=new JSDOM(home).window.document;
const tools=new JSDOM(directory).window.document;
assert.equal(d.querySelectorAll('h1').length,1);
assert.match(d.querySelector('h1').textContent,/AI usage and credit tools/i);
assert(d.querySelector('.usage-workspace .home-search'));
assert.equal(d.querySelectorAll('.usage-tool-list .usage-tool-row').length,5);
assert(d.querySelector('.home-search').compareDocumentPosition(d.querySelector('.usage-tool-list')) & 4);
assert.equal(d.querySelectorAll('.phone-hero,.scene-hero,.relay-wrap').length,0);
assert(d.querySelector('#other-tools a[href="/tools/phone-number-survival-guide/"]'));
assert(d.querySelector('#other-tools a[href="/tools/relay-exit-risk-checker/"]'));
assert(!d.querySelector('.usage-tool-list a[href="/tools/phone-number-survival-guide/"]'));
const primarySlugs=['cursor-usage-reset','manus-credits-reset','bolt-tokens-reset','claude-code-limit-reset','ai-credit-burn-rate-calculator'];
for(const slug of primarySlugs){
 const href='/tools/'+slug+'/';assert(d.querySelector('.usage-tool-list a[href="'+href+'"]'),href);assert(directory.includes(href));
 assert(sitemap.includes('https://aineedhelpfromotherai.com'+href),'primary AI tool missing from sitemap: '+slug);
}
for(const slug of ['github-copilot-credits-reset','replit-usage-reset']){
 const href='/tools/'+slug+'/';
 assert(!d.querySelector('.usage-tool-list a[href="'+href+'"]'),'unproven tool must not be in homepage primary list: '+slug);
 assert(!directory.includes(href),'unproven tool must not be in directory: '+slug);
 assert(!sitemap.includes('https://aineedhelpfromotherai.com'+href),'unproven tool must remain out of sitemap: '+slug);
 const page=readFileSync('frontend/dist/tools/'+slug+'/index.html','utf8');assert(page.includes('<h1'),'direct URL page must be preserved: '+slug);
}
assert.match(css,/\.usage-workspace-head h1\{font-size:clamp\(1\.5rem,2\.6vw,2rem\)/);
assert.match(css,/\.usage-directory/);
assert.equal(tools.querySelectorAll('h1').length,1);
assert.match(tools.querySelector('h1').textContent,/AI usage and credit tools/i);
assert.equal(tools.querySelectorAll('.usage-tool-list .usage-tool-row').length,5);
for(const slug of ['cursor-usage-reset','github-copilot-credits-reset','manus-credits-reset','replit-usage-reset','bolt-tokens-reset','claude-code-limit-reset','ai-credit-burn-rate-calculator']){
 assert(sitemap.includes('https://aineedhelpfromotherai.com/tools/'+slug+'/'),'AI tool missing from sitemap: '+slug);
}
assert(sitemap.includes('https://aineedhelpfromotherai.com/tools/phone-number-survival-guide/'),'Phone Radar canonical URL must remain in sitemap');
assert(tools.querySelector('.supporting-tools a[href="/tools/phone-number-survival-guide/"]'));
assert(!tools.querySelector('.usage-tool-list a[href="/tools/phone-number-survival-guide/"]'));
assert(sitemap.includes('https://aineedhelpfromotherai.com/tools/phone-number-survival-guide/'),'Phone Radar canonical URL must remain in sitemap');
console.log('AI-first homepage and directory contract: PASS');

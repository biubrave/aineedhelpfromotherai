import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const css=readFileSync('frontend/dist/media/phone-first-identity.css','utf8');
const home=readFileSync('frontend/dist/index.html','utf8');
const d=new JSDOM(home).window.document;
assert.equal(d.querySelectorAll('h1').length,1);
assert.match(d.querySelector('h1').textContent,/AI usage and reset tools/);
assert(d.querySelector('.usage-workspace .home-search'));
assert.equal(d.querySelectorAll('.usage-tool-list .usage-tool-row').length,5);
assert.match(css,/\.usage-workspace-head h1\{font-size:clamp\(1\.5rem,2\.6vw,2rem\)/);
assert.match(css,/\.usage-workspace-head h1\{font-size:1\.5rem\}/);
for(const slug of ['cursor-usage-reset','manus-credits-reset','bolt-tokens-reset','claude-code-limit-reset','ai-credit-burn-rate-calculator']){
 const href='/tools/'+slug+'/'; assert(d.querySelector('.usage-tool-list a[href="'+href+'"]'),href); assert(home.includes(href));
}
assert(d.querySelector('.supporting-tools a[href="/tools/phone-number-survival-guide/"]'));
assert(d.querySelector('.supporting-tools a[href="/tools/relay-exit-risk-checker/"]'));
console.log('AI utility workspace contract: PASS');

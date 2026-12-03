import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
const css=readFileSync('frontend/dist/media/phone-first-identity.css','utf8');
const home=readFileSync('frontend/dist/index.html','utf8');
const d=new JSDOM(home).window.document;
assert.equal(d.querySelectorAll('h1').length,1);
assert.match(d.querySelector('h1').textContent,/Hit an AI usage limit/);
assert(d.querySelector('#ai-reset-tools .phone-first-panel'));
assert.match(css,/\.phone-first-shell\{[^}]*min-height:0;[^}]*padding:28px 0 20px/);
assert.match(css,/\.phone-first-copy h1\{[^}]*font-size:clamp\(1\.5rem,2\.6vw,2rem\);[^}]*line-height:1\.25/);
assert.match(css,/\.phone-first-copy h1\{font-size:1\.5rem\}/);
assert.doesNotMatch(css,/min-height:600px|font-size:clamp\(3\.25rem,5vw,4\.85rem\)/);
for(const slug of ['cursor-usage-reset','manus-credits-reset','bolt-tokens-reset','claude-code-limit-reset','ai-credit-burn-rate-calculator']){
 const href='/tools/'+slug+'/';
 assert(d.querySelector('#ai-reset-tools a[href="'+href+'"]'),href+' must be in the main utility panel');
 assert(home.includes(href),'search index must expose '+href);
}
assert(d.querySelector('.supporting-tools a[href="/tools/phone-number-survival-guide/"]'));
assert(d.querySelector('.supporting-tools a[href="/tools/relay-exit-risk-checker/"]'));
assert.match(css,/\.phone-first-actions a\{min-height:44px/);
console.log('Compact AI utility homepage contract: PASS');

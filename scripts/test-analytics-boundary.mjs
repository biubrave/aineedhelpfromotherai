// Run after the website build. Synthetic DOM requests are captured in memory;
// there is no network client and no measurement event leaves this process.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const page = fs.readFileSync(process.argv[2] || 'frontend/dist/index.html', 'utf8');
const tag = id => {
  const result = page.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)</script>'));
  assert.ok(result, 'Missing ' + id);
  return result[1];
};
const bootstrap = tag('site-ga4-bootstrap');
const behavior = tag('site-behavior-analytics');
assert.doesNotMatch(page, /<script\b[^>]*\bsrc\s*=\s*["'][^"']*googletagmanager\.com/i);
const canonical = 'https://aineedhelpfromotherai.com';
function observe(origin) {
  const requests = [], listeners = [];
  const consentQueue = [['consent', 'default', {analytics_storage:'denied'}]];
  const window = {dataLayer:consentQueue};
  const document = {
    createElement(name) { assert.equal(name, 'script'); return {}; },
    head:{appendChild(el){ requests.push(el.src); }},
    addEventListener(name, cb){ listeners.push([name,cb]); },
  };
  const location = {origin, pathname:'/tools/cursor-usage-reset/'};
  const ctx = vm.createContext({window, document, location, URL});
  vm.runInContext(bootstrap, ctx);
  // Even if a host has an unrelated tag, preview clicks must not feed it.
  window.gtag ||= (...args) => window.dataLayer.push(args);
  vm.runInContext(behavior, ctx);
  for(const [name, cb] of listeners) {
    if(name !== 'click')continue;
    cb({target:{closest(sel){return sel === 'main button' ? {id:'calculate'} : null;}}});
  }
  assert.equal(window.dataLayer, consentQueue);
  assert.equal(consentQueue[0][0], 'consent');
  return { requests, queue:consentQueue.slice(1).map(args=>Array.from(args)), listeners };
}
for (const origin of ['https://utility-preview.vercel.app','http://23.94.147.90','http://localhost:4321','http://aineedhelpfromotherai.com','https://aineedhelpfromotherai.com.example']) {
  assert.deepEqual(observe(origin), {requests:[], queue:[], listeners:[]}, origin);
}
const publicSite = observe(canonical);
assert.deepEqual(publicSite.requests, ['https://www.googletagmanager.com/gtag/js?id=G-FYKKNXRE58']);
assert.deepEqual(publicSite.queue.map(args=>args[0]), ['js','config','event']);
assert.equal(publicSite.queue[1][1], 'G-FYKKNXRE58');
assert.equal(publicSite.queue[2][1], 'tool_action');
assert.equal(publicSite.queue[2][2].action_id, 'calculate');
console.log('PASS: canonical measurement preserved; preview, staging and local do not load Google Analytics or emit click events.');

// Exercise only our generated inline bootstraps, never a network or browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const canonical = 'https://aineedhelpfromotherai.com';
const ga = 'https://www.googletagmanager.com/gtag/js?id=G-FYKKNXRE58';
const ads = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8244441500123371';
const pages = [['index.html',true],['tools/cursor-usage-reset/index.html',true],
  ['tools/codex-limit-next-step/index.html',false],['privacy/index.html',false]];

function observe(scripts, origin) {
  const requests = [], listeners = [];
  const consent = [['consent','default',{analytics_storage:'denied'}]];
  const window = {dataLayer:consent};
  const document = {
    createElement(name) { assert.equal(name,'script'); return {}; },
    head:{appendChild(tag) {
      assert.equal(tag.async,true);
      if(tag.src === ads) assert.equal(tag.crossOrigin,'anonymous');
      requests.push(tag.src);
    }},
    addEventListener(name,cb) { assert.equal(name,'click'); listeners.push(cb); },
  };
  const location = {origin, pathname:'/tools/cursor-usage-reset/'};
  const ctx = vm.createContext({window, document, location, URL});
  for(const code of scripts) vm.runInContext(code,ctx);
  // A preview might already have another gtag; do not feed it any events.
  window.gtag ||= (...args) => window.dataLayer.push(args);
  for(const cb of listeners) {
    for(const id of ['calculate','cursorClear','reset','example']) {
      const button = {id, type:id==='reset'?'reset':'button',
        closest:sel=>sel==='[data-no-tool-action]' && id==='example'};
      cb({target:{closest:sel=>sel==='main button'?button:null}});
    }
  }
  assert.equal(window.dataLayer,consent);
  assert.equal(consent[0][0],'consent');
  return {requests, queue:consent.slice(1).map(args=>Array.from(args)), listeners:listeners.length};
}

for(const [path, hasAds] of pages) {
  const html = readFileSync(new URL('../dist/'+path,import.meta.url),'utf8');
  const scripts = [...html.matchAll(/<script id="site-(?:ga4-bootstrap|adsense-bootstrap|behavior-analytics)">([\s\S]*?)<\/script>/g)].map(match=>match[1]);
  assert.equal(scripts.length,hasAds?3:2,path);
  for(const origin of ['https://tool-preview.vercel.app','http://localhost:4321','https://mirror.example',
    'http://aineedhelpfromotherai.com',canonical+':8443',canonical+'.example']) {
    assert.deepEqual(observe(scripts,origin),{requests:[],queue:[],listeners:0},path+' '+origin);
  }
  const result = observe(scripts,canonical);
  assert.deepEqual(result.requests,hasAds?[ads,ga]:[ga],path);
  assert.deepEqual(result.queue.map(args=>args[0]),['js','config','event']);
  assert.equal(result.queue[1][1],'G-FYKKNXRE58');
  assert.equal(result.queue[2][1],'tool_action');
  assert.equal(result.queue[2][2].action_id,'calculate');
}
console.log('PASS: analytics and ads are canonical-only; ad-free pages and non-usage actions preserved.');

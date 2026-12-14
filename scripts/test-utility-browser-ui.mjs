import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn,execFileSync} from 'node:child_process';
import {readFileSync,existsSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join,resolve,extname} from 'node:path';
import {tmpdir} from 'node:os';
const dir=resolve('frontend/dist'),out=resolve('artifacts/utility-ui');
mkdirSync(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
let binary=process.env.CHROME_BIN;
for(const candidate of ['google-chrome','chromium','chromium-browser']){if(binary)break;try{binary=execFileSync('which',[candidate],{encoding:'utf8'}).trim()}catch{}}
assert(binary,'Chrome/Chromium executable is required for real UI evidence');
const server=createServer((req,res)=>{try{let p=resolve(dir,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(dir+'/')&&p!==dir){res.writeHead(403).end();return}if(!extname(p))p=join(p,'index.html');res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'}).end(readFileSync(p))}catch{res.writeHead(404).end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,profile=mkdtempSync(join(tmpdir(),'utility-chrome-'));
const args=['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--disable-gpu','--disable-extensions','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'];
const child=spawn(binary,args,{stdio:['ignore','ignore','pipe']});let stderr='';child.stderr.on('data',d=>{stderr+=d.toString()});
const pause=ms=>new Promise(r=>setTimeout(r,ms));let ws;const metrics=[];
try{
 const portFile=join(profile,'DevToolsActivePort');
 for(let i=0;i<300&&!existsSync(portFile);i++){if(child.exitCode!==null)throw Error('Chromium exited '+child.exitCode+': '+stderr.slice(-3000));await pause(100)}
 assert(existsSync(portFile),'Chromium did not expose DevToolsActivePort: '+stderr.slice(-3000));
 const port=Number(readFileSync(portFile,'utf8').split('\n')[0]);
 const pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 ws=new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});
 let seq=0;const pending=new Map();ws.addEventListener('message',e=>{const x=JSON.parse(e.data);if(x.id&&pending.has(x.id)){const [r,j,t]=pending.get(x.id);clearTimeout(t);pending.delete(x.id);x.error?j(Error(JSON.stringify(x.error))):r(x.result)}});
 const send=(method,params={})=>new Promise((r,j)=>{const id=++seq;const t=setTimeout(()=>{pending.delete(id);j(Error('CDP timeout '+method))},15000);pending.set(id,[r,j,t]);ws.send(JSON.stringify({id,method,params}))});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
 await send('Page.enable');await send('Network.enable');await send('Network.setBlockedURLs',{urls:['*googletagmanager.com*','*googlesyndication.com*','*google-analytics.com*','*doubleclick.net*']});
 const paths=['/','/tools/','/tools/cursor-usage-reset/','/tools/github-copilot-credits-reset/','/tools/manus-credits-reset/','/tools/replit-usage-reset/','/tools/bolt-tokens-reset/','/tools/claude-code-limit-reset/','/tools/ai-credit-burn-rate-calculator/'];
 for(const [w,h] of [[375,812],[1440,900]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<600});
  for(const path of paths){
   await send('Page.navigate',{url:base+path});
   let ready=false;for(let i=0;i<120;i++){try{ready=await evaluate('location.pathname==='+JSON.stringify(path)+' && document.readyState==="complete" && !!document.querySelector("h1")')}catch{}if(ready)break;await pause(100)}assert(ready,path+' not loaded');
   await evaluate('document.fonts.ready.then(()=>true)');
   const m=await evaluate('(()=>{const title=document.querySelector("h1");const entry=document.querySelector(".usage-tool-list, .calculator-card, #ai-usage-tools");return {title:title.textContent,font:parseFloat(getComputedStyle(title).fontSize),width:document.documentElement.scrollWidth,viewport:innerWidth,entryTop:entry?Math.round(entry.getBoundingClientRect().top):null,h1:document.querySelectorAll("h1").length}})()');
   metrics.push({path,w,h,...m});
   assert.equal(m.h1,1,path+' multiple H1');assert(m.font>=22&&m.font<=34,path+' H1 '+m.font);assert(m.width<=w+1,path+' horizontal overflow '+m.width+'/'+w);assert(m.entryTop!==null&&m.entryTop<h*.66,path+' tool entry below fold '+m.entryTop);
   if(path==='/'&&w===375){const found=await evaluate('(()=>{const i=document.getElementById("tool-search");i.value="cursor";i.dispatchEvent(new Event("input",{bubbles:true}));return document.getElementById("tool-search-results").textContent})()');assert.match(found,/Cursor/i,'AI provider search should find Cursor');}
   if(path==='/tools/cursor-usage-reset/'&&w===375){const v=await evaluate('(()=>{const d=document.getElementById("cursorReset"),u=document.getElementById("cursorUsed"),b=document.getElementById("cursorSave");d.value="2030-12-31T12:00";u.value="";b.click();const blank=document.getElementById("cursorOut").textContent;u.value="60";b.click();return {blank,full:document.getElementById("cursorOut").textContent}})()');assert.match(v.blank,/Enter usage/);assert.match(v.full,/40%/);}
   if(path==='/tools/manus-credits-reset/'){
    const v=await evaluate(`(()=>{
     const l=document.getElementById('manusLeft'),p=document.getElementById('manusPlan'),m=document.getElementById('manusMonthUsed');
     const out=document.getElementById('manusOut'),reminder=document.getElementById('manusCalendar');
     function check(left,plan,used){
      l.value=left;p.value=plan;m.value=used;m.dispatchEvent(new Event('input'));
      return {text:out.textContent,cap:document.getElementById('manusCapResult').textContent,clock:document.getElementById('manusLabel').textContent,reminder:reminder.textContent,disabled:reminder.disabled};
     }
     return {blank:check('','',''),full:check(100,30,1400),zero:check(0,30,1500),invalid:check(80,100,1501),daily:check(80,100,''),limited:check(80,100,1470)};
    })()`);
    assert.match(v.blank.text,/actual daily balance/);assert.match(v.full.text,/70/);assert.match(v.full.cap,/100/);
    assert.match(v.zero.text,/Short by 30/);assert.equal(v.invalid.disabled,true);
    assert.match(v.daily.text,/Short by 20/);assert.match(v.daily.reminder,/daily reset/);
    assert.match(v.limited.clock,/Free monthly cap reset/);assert.match(v.limited.text,/Short by 70/);assert.match(v.limited.reminder,/Free cap reset/);
   }
   const image=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
   writeFileSync(join(out,(path==='/'?'home':path==='/tools/'?'directory':path.replace(/^\/tools\/|\/$/g,'').replace(/\//g,'-'))+'-'+w+'.png'),Buffer.from(image.data,'base64'));
  }
 }
 console.log('Real Chromium UI checks: '+metrics.length+' page/viewports passed.');
}finally{
 writeFileSync(join(out,'metrics.json'),JSON.stringify(metrics,null,2));console.log('UI metrics '+JSON.stringify(metrics));if(ws)ws.close();child.kill();await new Promise(r=>server.close(r));try{rmSync(profile,{recursive:true,force:true})}catch{}
}

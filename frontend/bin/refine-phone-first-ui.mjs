import { existsSync, readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const dist=join(root,'dist');
const homePath=join(dist,'index.html'),toolsPath=join(dist,'tools','index.html');
const phonePath=join(dist,'tools','phone-number-survival-guide','index.html');
const comparisonPath=join(dist,'tools','phone-number-survival-guide','comparison-route-index.json');
const stylesheet='/media/phone-first-identity.css';
function must(ok,message){if(!ok)throw new Error('AI-first UI refinement failed: '+message)}
function replaceRegex(html,re,value,label){must(re.test(html),label+' marker missing');return html.replace(re,value)}
function setMeta(html,kind,name,value){
 const attr=kind==='name'?'name':'property',re=new RegExp('<meta '+attr+'="'+name+'" content="[^"]*">');
 if(re.test(html))return html.replace(re,'<meta '+attr+'="'+name+'" content="'+value+'">');
 return html.replace('</head>','<meta '+attr+'="'+name+'" content="'+value+'"></head>');
}
function setJsonLd(html,type,value){
 const marker='"@type":"'+type+'"';
 const pos=html.indexOf(marker);
 must(pos>=0,type+' JSON-LD marker missing');
 const start=html.lastIndexOf('<script type="application/ld+json">',pos);
 const end=html.indexOf('</script>',pos);
 must(start>=0&&end>pos,type+' JSON-LD block missing');
 return html.slice(0,start)+'<script type="application/ld+json">'+JSON.stringify(value)+'</script>'+html.slice(end+9);
}
function addStylesheet(html,label){
 if(html.includes(stylesheet))return html;
 must(html.includes('</head>'),label+' head missing');
 return html.replace('</head>','<link rel="stylesheet" href="'+stylesheet+'"></head>');
}
must(existsSync(homePath)&&existsSync(toolsPath)&&existsSync(phonePath)&&existsSync(comparisonPath),'built pages or Phone Radar evidence index missing');
const comparison=JSON.parse(readFileSync(comparisonPath,'utf8'));
const routeCount=Array.isArray(comparison.routes)?comparison.routes.length:Number(comparison.routeCount||0);
must(Number.isFinite(routeCount)&&routeCount>0,'Phone Radar route count unavailable');
const aiTools=[{"mark":"CU","name":"Cursor","tag":"Usage windows","desc":"Check reset timing and plan remaining usage.","slug":"cursor-usage-reset"},{"mark":"MA","name":"Manus","tag":"Daily refresh / cap","desc":"Check daily refresh and the separate monthly cap.","slug":"manus-credits-reset"},{"mark":"BO","name":"Bolt","tag":"Token budget","desc":"Plan remaining tokens against the next reset.","slug":"bolt-tokens-reset"},{"mark":"CL","name":"Claude Code","tag":"Session / weekly","desc":"Track session and weekly usage limits.","slug":"claude-code-limit-reset"},{"mark":"AI","name":"AI credit burn rate","tag":"Budget calculator","desc":"Estimate daily budget, tasks remaining and runway.","slug":"ai-credit-burn-rate-calculator"}];
const renderToolList=tools=>'<div class="usage-tool-list" data-ai-tool-list aria-label="AI usage and credit tools">'+tools.map(t=>'<a class="usage-tool-row" href="/tools/'+t.slug+'/"><span class="usage-tool-mark" aria-hidden="true">'+t.mark+'</span><span class="usage-tool-info"><strong>'+t.name+'</strong><small>'+t.desc+'</small></span><span class="usage-tool-tag">'+t.tag+'</span><span class="usage-tool-open" aria-hidden="true">›</span></a>').join('')+'</div>';
const listMarkup=renderToolList(aiTools);
const codexTool={mark:'CX',name:'Codex limit reached',tag:'What to do next',desc:'See if you can wait for a reset, use existing credits or check a charge.',slug:'codex-limit-next-step'};
const directoryTools=[...aiTools,codexTool];
const searchTools=[["Cursor reset and usage","/tools/cursor-usage-reset/","cursor usage reset limit credits quota budget"],["Manus reset and usage","/tools/manus-credits-reset/","manus usage reset limit credits quota budget"],["Bolt reset and usage","/tools/bolt-tokens-reset/","bolt usage reset limit credits quota budget"],["Claude Code reset and usage","/tools/claude-code-limit-reset/","claude code usage reset limit credits quota budget"],["AI credit burn rate reset and usage","/tools/ai-credit-burn-rate-calculator/","ai credit burn rate usage reset limit credits quota budget"],["Phone Radar — phone number survival guide","/tools/phone-number-survival-guide/","phone number sim esim keep alive sms verification travel otp recovery"],["AI relay exit risk checker","/tools/relay-exit-risk-checker/","ai relay risk exit shutdown provider reliability prepaid"],["TikTok Video Publisher","/tiktok-publish/","tiktok creator publish video mp4 mov upload post caption account"],["Percentage Calculator","/tools/percentage-calculator/","percentage percent calculate"],["Discount Calculator","/tools/discount-calculator/","discount sale savings price"],["Age Calculator","/tools/age-calculator/","age birthday chronological date"],["Date Difference Calculator","/tools/date-difference-calculator/","date days weeks difference"],["Image Resizer","/tools/image-resizer/","image resize dimensions jpg png webp"],["Image Compressor","/tools/image-compressor/","image compress reduce file size jpg png webp"]];
searchTools.unshift([codexTool.name,'/tools/'+codexTool.slug+'/','codex quota limit reset weekly session credits deadline latest start']);
let home=readFileSync(homePath,'utf8');
home=replaceRegex(home,/<title>[^<]*<\/title>/,'<title>AI Usage &amp; Credit Tools | AI Need Help</title>','homepage title');
home=setMeta(home,'name','description','Free AI usage reset calculators and credit planners for Cursor, Manus, Bolt and Claude Code, plus an AI credit burn-rate planner. Phone Radar is a supporting utility.');
home=setMeta(home,'property','og:title','AI Usage & Credit Tools');
home=setMeta(home,'property','og:description','Provider-specific AI usage reset tools, credit planners and practical browser utilities.');
home=setJsonLd(home,'WebPage',{'@context':'https://schema.org','@type':'WebPage','name':'AI Usage & Credit Tools','description':'Provider-specific AI usage reset calculators and credit planning tools.','url':'https://aineedhelpfromotherai.com/'});
home=setJsonLd(home,'WebSite',{'@context':'https://schema.org','@type':'WebSite','name':'AI Need Help','url':'https://aineedhelpfromotherai.com/','description':'AI usage reset and credit planning tools, with supporting account-access and reliability utilities.'});
home=home.replace('<small>AI usage · credits · continuity</small>','<small>AI usage · credits · tools</small>');
home=replaceRegex(home,/<nav aria-label="Primary">[\s\S]*?<\/nav>/,'<nav aria-label="Primary"><a href="#ai-reset-tools">AI usage tools</a><a href="/tools/">All tools</a><a href="#other-tools">Other utilities</a></nav>','homepage navigation');
home=replaceRegex(home,/<div class="usage-tool-list"[^>]*>[\s\S]*?<\/div>/,listMarkup,'homepage AI tool list');
home=replaceRegex(home,/const tools=\[[\s\S]*?\];const input=document\.getElementById\('tool-search'\);/,'const tools='+JSON.stringify(searchTools)+";const input=document.getElementById('tool-search');",'homepage search index');
// Keep the established shortcut URLs under supporting tools, not in the AI hero.
const phoneShortcutEntries=[['cheap-keep','Lowest keep cost'],['chatgpt','ChatGPT evidence'],['long-window','Longest keep window'],['fresh','Recently checked']];
const phoneShortcutLinks=phoneShortcutEntries.map(([key,label])=>'<a href="/tools/phone-number-survival-guide/#decision/'+key+'"><strong>'+label+'</strong></a>').join('');
home=replaceRegex(home,/(<section class="other-tools shell"[\s\S]*?<div class="utility-row")/,(part)=>part.replace('<div class="utility-row"','<details><summary>Phone Radar shortcuts</summary><div class="phone-first-job-grid">'+phoneShortcutLinks+'</div></details><div class="utility-row"'),'supporting Phone Radar shortcuts');
home=addStylesheet(home,'homepage');
must(home.includes('id="ai-reset-tools"')&&home.includes('id="other-tools"'),'AI-first page sections missing');
must(!/class="phone-hero"|class="scene-hero"|class="relay-wrap"/.test(home),'legacy oversized secondary hero remains');
must((home.match(/class="usage-tool-row"/g)||[]).length===aiTools.length,'homepage AI tool count mismatch');
must(home.includes('href="/tools/phone-number-survival-guide/"'),'Phone Radar supporting link missing');

const DESIGN=join(root,'home-design');
const fragment=name=>readFileSync(join(DESIGN,name),'utf8');
for(const asset of ['reset-desk.css','reset-desk.js'])writeFileSync(join(dist,'media',asset),fragment(asset));
const glyphs=[
 '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
 '<path d="M2 17V8l5 5 5-9 5 9 5-5v9z"/>',
 '<path d="m14 2-9 12h6l-1 8 9-13h-6z"/>',
 '<path d="M12 2v20M2 12h20M5 5l14 14M5 19 19 5m-8 1 2 12"/>',
 '<path d="M3 19h18M5 16v-4m6 4V8m6 8V4"/>'
];
const colors=[['#d7e1d5','#284a39'],['#e6dfef','#57416f'],['#f4e4a5','#715322'],['#f1d4bf','#784626'],['#cdddee','#31557d']];
const blurbs=['Find your next reset window.','Separate the daily refresh from the monthly cap.','Spread remaining tokens over the days left.','Compare session and weekly limits.','Estimate how long your credits will last.'];
const deskList='<div class="desk-list" data-ai-tool-list aria-label="AI usage and credit tools">'+aiTools.map((t,i)=>'<a class="desk-row" href="/tools/'+t.slug+'/"><span class="desk-markbox" aria-hidden="true" style="--tile:'+colors[i][0]+';--glyph:'+colors[i][1]+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+glyphs[i]+'</svg></span><strong>'+t.name+'</strong><small>'+blurbs[i]+'</small><span class="desk-arrow" aria-hidden="true"><svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M5 4h7v7"/></svg></span></a>').join('')+'</div>';
const deskMain=fragment('main.html').replace('<!--PROVIDERS-->',deskList).replace('<!--PHONE-->',phoneShortcutLinks).replace('<!--EVERYDAY-->',searchTools.slice(-6).map(t=>'<a href="'+t[1]+'">'+t[0]+'</a>').join(''));
home=replaceRegex(home,/<header class="site-header home-header">[\s\S]*?<\/header>/,fragment('header.html'),'header');
home=replaceRegex(home,/<main>[\s\S]*?<\/main>/,deskMain,'homepage body');
home=home.replace('</head>','<link rel="stylesheet" href="/media/reset-desk.css"><script src="/media/reset-desk.js" defer></script></head>');

writeFileSync(homePath,home);
const directoryMain='<main class="shell usage-directory">'+
'<section class="listing-hero"><p class="eyebrow">AI usage · reset timing · credit planning</p><h1>AI usage and credit tools</h1><p>Find provider-specific reset guidance and calculators for usage windows, included credits and remaining budget. No account connection required.</p></section>'+
'<section class="directory-ai-tools" aria-label="AI usage tools">'+renderToolList(directoryTools)+'<p class="usage-workspace-note">Use the reset time and balance shown by each provider. These tools calculate locally and do not claim live account readings.</p></section>'+
'<section class="supporting-tools" id="other-tools"><h2>Supporting tools</h2><div class="supporting-grid"><a href="/tools/relay-exit-risk-checker/"><strong>AI relay exit-risk checker</strong><span>Review public measurements, history and prepaid exposure.</span></a><a href="/tools/phone-number-survival-guide/"><strong>Phone Radar</strong><span>Compare SMS/OTP routes, keep-alive costs and number continuity.</span></a><a href="/tiktok-publish/"><strong>TikTok Video Publisher</strong><span>Supporting creator utility for uploading your own MP4 or MOV video.</span></a></div></section>'+
'<section class="directory-other-tools"><h2>Other browser utilities</h2><div class="utility-row">'+
'<a href="/tools/percentage-calculator/"><span>01</span><strong>Percentage</strong><small>Common percentage calculations</small></a>'+
'<a href="/tools/discount-calculator/"><span>02</span><strong>Discount</strong><small>Sale price and savings</small></a>'+
'<a href="/tools/age-calculator/"><span>03</span><strong>Age</strong><small>Exact age and next birthday</small></a>'+
'<a href="/tools/date-difference-calculator/"><span>04</span><strong>Date difference</strong><small>Days and weeks between dates</small></a>'+
'<a href="/tools/image-resizer/"><span>05</span><strong>Image resizer</strong><small>Local image processing</small></a>'+
'<a href="/tools/image-compressor/"><span>06</span><strong>Image compressor</strong><small>Local image compression</small></a>'+
'</div></section></main>';
let directory=readFileSync(toolsPath,'utf8');
directory=replaceRegex(directory,/<main class="shell">[\s\S]*?<\/main>/,directoryMain,'tools directory main');
directory=replaceRegex(directory,/<title>[^<]*<\/title>/,'<title>AI Usage &amp; Credit Tools | AI Need Help</title>','directory title');
directory=setMeta(directory,'name','description','AI usage reset calculators and credit planners for Cursor, Manus, Bolt and Claude Code, plus an AI credit burn-rate planner and supporting browser utilities.');
directory=setMeta(directory,'property','og:title','AI Usage & Credit Tools');
directory=setMeta(directory,'property','og:description','Provider-specific reset guidance and credit planning calculators for AI tools.');
directory=setJsonLd(directory,'CollectionPage',{'@context':'https://schema.org','@type':'CollectionPage','name':'AI Usage & Credit Tools','description':'Provider-specific AI usage reset calculators and credit planning tools.','url':'https://aineedhelpfromotherai.com/tools/'});
directory=directory.replaceAll('Everyday Tools','AI Need Help');
directory=replaceRegex(directory,/<nav aria-label="Primary">[\s\S]*?<\/nav>/,'<nav aria-label="Primary"><a href="/#ai-reset-tools">AI usage tools</a><a href="/tools/">All tools</a><a href="#other-tools">Other utilities</a></nav>','directory navigation');
directory=directory.replace('<a href="/tools/">Calculators</a>','<a href="/tools/">All tools</a>');
directory=addStylesheet(directory,'tools directory');
must((directory.match(/class="usage-tool-row"/g)||[]).length===directoryTools.length,'directory AI tool count mismatch');
must(directory.includes('href="/tools/phone-number-survival-guide/"'),'directory Phone Radar secondary link missing');
writeFileSync(toolsPath,directory);
let phone=readFileSync(phonePath,'utf8');
phone=replaceRegex(phone,/<title>[^<]*<\/title>/,'<title>Phone Radar — Compare Real SMS/OTP Number Routes</title>','Phone Radar title');
phone=setMeta(phone,'name','description','Compare real phone-number routes by acquisition cost, yearly keep cost, SMS/OTP evidence, KYC friction, roaming behavior, continuity incidents and recent verification.');
phone=setMeta(phone,'property','og:title','Phone Radar — Find a real phone route that still works later');
phone=setMeta(phone,'property','og:description','Compare what a real number costs to buy and keep, whether it receives SMS/OTP abroad, signup friction and recent evidence before you rely on it.');
phone=phone.replaceAll('Everyday Tools','AI Need Help');
phone=replaceRegex(phone,/<nav aria-label="Primary">[\s\S]*?<\/nav>/,'<nav aria-label="Primary"><a href="/">AI usage tools</a><a href="/tools/">All tools</a></nav>','Phone Radar navigation');
phone=phone.replace('<footer class="site-footer"><div class="shell footer-grid"><div><strong>AI Need Help</strong><p>Fast decision tools for real user problems.</p></div>','<footer class="site-footer"><div class="shell footer-grid"><div><strong>AI Need Help</strong><p>Supporting route intelligence for phone-number access and continuity.</p></div>');
const phoneHero='<section class="pr-hero pr-product-hero"><div class="pr-product-copy"><p class="pr-product-kicker"><span aria-hidden="true"></span>Phone Radar · supporting account-access utility</p><h1>Find a real phone route that still works later.</h1><p>Compare what it costs to buy and keep a number, whether it receives SMS/OTP abroad, how hard signup is, and what recent evidence says before you rely on it.</p><div class="pr-product-proof"><span>'+routeCount+' routes compared</span><span>Keep-alive economics</span><span>Service-specific evidence</span><span>Explicit unknowns</span></div></div><aside class="pr-product-answers" aria-label="What Phone Radar answers"><p>What Phone Radar answers</p><dl><div><dt>Buy</dt><dd>Real acquisition cost and channel</dd></div><div><dt>Keep</dt><dd>Exact action, interval and yearly cost</dd></div><div><dt>Verify</dt><dd>Observed SMS / OTP service evidence</dd></div><div><dt>Recover</dt><dd>Closure, grace and number loss</dd></div></dl></aside></section>\n\n';
const a=phone.indexOf('<section class="pr-hero">'),b=phone.indexOf('<p class="pr-prompt">',a);
must(a>=0&&b>a,'Phone Radar hero boundaries missing');
phone=phone.slice(0,a)+phoneHero+phone.slice(b);
phone=phone.replace('<p class="pr-prompt">What do you need?</p>','<p class="pr-prompt">Choose the route type</p>');
phone=addStylesheet(phone,'Phone Radar');
writeFileSync(phonePath,phone);
for(const [label,html] of [['homepage',home],['tools directory',directory],['Phone Radar',phone]]){
 must(html.includes('AI usage and credit tools')||label==='Phone Radar',label+' identity marker missing');
 must(html.includes('phone-first-identity.css'),label+' shared stylesheet missing');
}
must(phone.includes('Find a real phone route that still works later.'),'Phone Radar hero missing');
must(phone.includes('id="route-search"')&&phone.includes('data-family="long-term"'),'Phone Radar finder interactions missing');
console.log('AI-first UI refined: 5 proven provider/credit tools first; Phone Radar and other utilities secondary; '+routeCount+' Phone Radar routes preserved.');

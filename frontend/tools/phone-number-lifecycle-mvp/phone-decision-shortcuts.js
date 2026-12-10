(()=>{
  const host=document.querySelector('.pr-tools');
  if(!host)return;

  const VISIBLE_STATES=new Set(['public-legacy','public-pilot','public-hold']);
  const shortcuts=[
    ['cheap-keep','Lowest keep cost','Known yearly keep cost, compared in CNY'],
    ['long-window','Longest keep window','More days between qualifying keep-alive actions'],
    ['chatgpt','ChatGPT evidence','Routes with normalized OpenAI / Codex reports'],
    ['fresh','Recently checked','Newest reviewed candidate evidence']
  ];

  const panel=document.createElement('section');
  panel.className='pr-decisions';
  panel.setAttribute('aria-labelledby','pr-decisions-title');
  panel.innerHTML=`<div class="pr-decisions-head"><div><p class="pr-decisions-kicker">Decision shortcuts</p><h2 id="pr-decisions-title" tabindex="-1">Start from the job, not the carrier list.</h2><p>Shortcuts compare public real-number routes by one explicit field. They do not turn HOLD observations into recommendations.</p></div><button type="button" class="pr-decisions-clear" hidden>Clear</button></div><div class="pr-decision-chips" role="group" aria-label="Phone route decision shortcuts">${shortcuts.map(([id,title,desc])=>`<button type="button" data-decision="${id}" aria-pressed="false"><strong>${title}</strong><span>${desc}</span></button>`).join('')}</div><div class="pr-decision-results" id="pr-decision-results" hidden aria-live="polite"></div>`;
  host.insertAdjacentElement('afterend',panel);

  const results=panel.querySelector('#pr-decision-results');
  const clear=panel.querySelector('.pr-decisions-clear');
  let active='', entry='panel';
  let generation=0;

  const waitFor=(test,timeout=6000)=>new Promise((resolve,reject)=>{
    const started=Date.now();
    const tick=()=>{
      let value;
      try{value=test()}catch{}
      if(value)return resolve(value);
      if(Date.now()-started>=timeout)return reject(new Error('Phone comparison data is still loading.'));
      setTimeout(tick,60);
    };
    tick();
  });

  const visibleRows=()=>canonicalIndex.routes.filter(r=>r.family==='long-term'&&r.numberClass==='real-mobile'&&VISIBLE_STATES.has(r.surfaceState));
  const isHold=r=>r.evidenceState!=='admitted'||r.surfaceState==='public-hold';
  const fmtMoney=(value,currency)=>Number.isFinite(value)?money(value,currency):'Unknown';
  const fmtCny=value=>Number.isFinite(value)?`≈ ¥${Number(value).toFixed(2)}`:'';
  const checked=r=>r.lastVerifiedAt?fmtDay(r.lastVerifiedAt):'—';
  const candidateRows=()=>visibleRows().filter(r=>!isHold(r));

  function baseCard(r,extra=''){
    const m=r.metrics||{};
    const start=[fmtMoney(m.acquisitionCostOriginal,m.acquisitionCurrency),fmtCny(m.acquisitionCostCny)].filter(Boolean).join(' · ');
    const keep=[Number.isFinite(m.keepYearCostOriginal)?`${fmtMoney(m.keepYearCostOriginal,m.keepCurrency)} / yr`:'Not established',fmtCny(m.keepYearCostCny)].filter(Boolean).join(' · ');
    return `<article class="pr-decision-card"><div class="pr-decision-card-head"><div><h3>${esc(r.brandName||r.id)}</h3><p>${esc(r.marketName||'')} · ${esc(r.networkName||'')} · ${esc(r.form||'')}</p></div><span class="pr-decision-state" data-hold="${isHold(r)}">${esc(isHold(r)?'Observation / hold':canonicalStateLabel(r))}</span></div><div class="pr-decision-metrics"><div><small>Start</small><strong>${esc(start)}</strong></div><div><small>Keep / year</small><strong>${esc(keep)}</strong></div><div><small>Keep window</small><strong>${Number.isFinite(m.keepIntervalDays)?`${m.keepIntervalDays} days`:'Not established'}</strong></div><div><small>Checked</small><strong>${esc(checked(r))}</strong></div></div>${extra}<div class="pr-decision-meta">${esc(r.evidenceState||'evidence state unknown')} · ${r.decisionFacts?.sourceCount??'—'} sources</div><button type="button" class="pr-decision-open" data-decision-route="${esc(r.id)}">Open route evidence</button></article>`;
  }

  function renderRows(title,note,rows,extraById=new Map()){
    if(!rows.length){results.innerHTML=`<div class="pr-empty"><strong>${esc(title)}</strong><p>No route currently meets this shortcut.</p></div>`;results.hidden=false;return;}
    results.innerHTML=`<div class="pr-decision-result-head"><div><strong>${esc(title)}</strong><span>${esc(note)}</span></div><span>${rows.length} routes</span></div><div class="pr-decision-grid">${rows.map(r=>baseCard(r,extraById.get(r.id)||'')).join('')}</div>`;
    results.hidden=false;
    // One successful non-empty comparison. A click, failed fetch or superseded view is not a result.
    trackPhone('phone_decision_shortcut',{shortcut:active,entry});
  }

  async function applyShortcut(kind, request){
    active=kind;
    panel.querySelectorAll('[data-decision]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.decision===kind)));
    clear.hidden=false;
    results.hidden=false;
    results.innerHTML='<p class="pr-loading">Building this decision view…</p>';
    await waitFor(()=>typeof canonicalIndex!=='undefined'&&canonicalIndex);
    if(request!==generation)return;

    if(kind==='cheap-keep'){
      const rows=candidateRows().filter(r=>Number.isFinite(r.metrics?.keepYearCostCny)).sort((a,b)=>a.metrics.keepYearCostCny-b.metrics.keepYearCostCny||String(a.brandName).localeCompare(String(b.brandName))).slice(0,8);
      renderRows('Lowest known yearly keep cost','Cross-currency order uses the stored CNY comparison value; live FX and fees can differ.',rows);
      return;
    }
    if(kind==='long-window'){
      const rows=candidateRows().filter(r=>Number.isFinite(r.metrics?.keepIntervalDays)).sort((a,b)=>b.metrics.keepIntervalDays-a.metrics.keepIntervalDays||String(a.brandName).localeCompare(String(b.brandName))).slice(0,8);
      renderRows('Longest documented keep-alive windows','A longer window is convenience, not a reliability score. Open the route for the exact qualifying action.',rows);
      return;
    }
    if(kind==='fresh'){
      const rows=candidateRows().filter(r=>r.lastVerifiedAt).sort((a,b)=>String(b.lastVerifiedAt).localeCompare(String(a.lastVerifiedAt))||Number(b.decisionFacts?.sourceCount||0)-Number(a.decisionFacts?.sourceCount||0)).slice(0,8);
      renderRows('Most recently checked candidate routes','Ordered by the latest stored verification date, then source count.',rows);
      return;
    }
    if(kind==='chatgpt'){
      const extras=new Map();
      const rows=visibleRows().map(r=>({r,scopes:(r.serviceEvidence||[]).filter(v=>v.serviceId==='openai'&&v.sampleSize>0)}))
        .filter(x=>x.scopes.length).sort((a,b)=>String(b.r.lastVerifiedAt||'').localeCompare(String(a.r.lastVerifiedAt||''))).slice(0,8);
      for(const {r,scopes} of rows){
        extras.set(r.id,`<div class="pr-decision-app"><small>Observed OpenAI / Codex evidence</small>${scopes.map(v=>`<strong>${esc(serviceOperationLabel(v.operation))}: ${esc(v.label||'Evidence uncertain')} · ${esc(v.independentSourceCount??'unknown')} independent sources</strong>`).join('')}</div>`);
      }
      renderRows('Routes with OpenAI / Codex reports','Report counts are evidence samples, not guaranteed OTP success rates. HOLD routes remain visibly marked.',rows.map(x=>x.r),extras);
    }
  }

  function selectShortcut(kind,source='panel'){
    if(!shortcuts.some(([id])=>id===kind))return;
    entry=source;
    const request=++generation;
    applyShortcut(kind,request).catch(err=>{
      if(request!==generation)return;
      results.hidden=false;
      results.innerHTML=`<div class="pr-error"><strong>Decision view could not load.</strong><p>${esc(err.message)}</p></div>`;
    });
  }

  const incoming=location.hash.match(/^#decision\/([a-z-]+)$/)?.[1];
  if(shortcuts.some(([kind])=>kind===incoming)){
    let origin='deep_link';
    try{const from=new URL(document.referrer);if(from.origin===location.origin&&from.pathname==='/')origin='home_referral'}catch{}
    selectShortcut(incoming,origin);
    panel.querySelector('#pr-decisions-title').focus();
  }

  panel.addEventListener('click',ev=>{
    const btn=ev.target.closest('[data-decision]');
    if(btn){selectShortcut(btn.dataset.decision);return;}
    const route=ev.target.closest('[data-decision-route]');
    if(route && active){
      const id=route.dataset.decisionRoute, shortcut=active, origin=entry, request=generation;
      if(route.disabled)return;
      route.disabled=true;
      openIndexedRoute(id,'shortcut',()=>request===generation)
        .then(shown=>{if(shown)trackPhone('phone_decision_route_open',{shortcut,entry:origin,route:id})})
        .finally(()=>{route.disabled=false});
      return;
    }
    if(ev.target.closest('.pr-decisions-clear')){
      active='';
      ++generation;
      if(location.hash.startsWith('#decision/'))history.replaceState(history.state,'',location.pathname+location.search);
      panel.querySelectorAll('[data-decision]').forEach(x=>x.setAttribute('aria-pressed','false'));
      results.hidden=true;results.innerHTML='';clear.hidden=true;
      trackPhone('phone_decision_shortcut_clear');
    }
  });
})();

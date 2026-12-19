// Browser-only decision aid. Never read account data or store/transmit form values.
(() => {
  const $=id=>document.getElementById(id), on=id=>$(id).checked;
  const usage='https://chatgpt.com/codex/settings/usage', support='https://help.openai.com/en/';
  const help=id=>'https://help.openai.com/en/articles/'+id;
  const show=(id,v)=>{$(id).hidden=!v}, quota=k=>['five','week','both'].includes(k);
  const format=t=>new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(t);
  const minutes=n=>n<60?n+' min':Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':'');
  const stamp=id=>{const raw=$(id).value; if(!raw)return null; const n=new Date(raw).getTime();return Number.isFinite(n)?n:null};
  const amount=id=>$(id).value===''?null:$(id).valueAsNumber;
  const copy=(title,why,notes=[],url=usage,link='Open Codex usage settings',time='')=>({title,why,notes,url,link,time});
  const prompt=()=>copy('Start with the message.','A weekly cap, a model restriction and a missing purchase have different remedies.');
  const laterReset=times=>times.length?Math.max(...times):null;
  const restore='An instant reset restores weekly usage right away, plus the 5-hour window if your plan has one. It moves your allowance forward without adding credits.';
  const schedule='The next weekly reset is 7 days after your first Work or Codex request following the reset, not necessarily 7 days after payment.';
  function paidDate(now){
    const first=stamp('first-request'), shown=stamp('shown-reset');
    const result=(title,why,time='')=>copy(title,why,[restore,'If a completed reset didn’t apply, refresh Usage on the charged account. Contact Support rather than paying twice.'],help('20001507'),'Check the paid reset rules',time);
    if(first===null)return result('Don’t count from checkout.',schedule+' Without that request time, use the account meter instead of guessing a date.');
    if(first>now)return result('Check the first request time.','It’s in the future. Enter a request you already made after the reset, or leave it blank.');
    const next=first+7*24*60*60*1000;
    if(next<=now)return result('That first week has passed.','Use the current Usage meter. An older purchase can’t tell us when a later period started.');
    const estimate='Estimated weekly reset: '+format(next)+'.';
    if(new Date(first).getTimezoneOffset()!==new Date(next).getTimezoneOffset())
      return result('Check the clock change in Usage.','Your time zone changes offset during this week. This estimate uses 168 elapsed hours; trust the meter for the local time.',estimate);
    if(shown===null)return result('Your first request starts the week.',schedule,estimate);
    const delta=Math.round((shown-next)/60000);
    if(!delta)return result('The dates match to the minute.',schedule,estimate);
    return result('The meter shows '+minutes(Math.abs(delta))+(delta<0?' earlier.':' later.'),'Check the time zone and the first request in either Work or Codex, not the receipt. Use the displayed reset to plan. A difference alone doesn’t mean the payment failed.',estimate);
  }
  function decide(now){
    const k=$('block').value;
    if(!k)return prompt();
    if(k==='paid')return paidDate(now);
    if(k==='service')return copy('Check service status before changing your plan.','A temporary service error is not evidence of an exhausted allowance. Check for a Codex incident, then retry after service recovers.',['If the failure persists without an incident, contact Support. Don’t pay for a reset to troubleshoot a server error.'],'https://status.openai.com/','Check OpenAI service status');
    if(k==='api')return copy('Check the API error, not your ChatGPT plan.','API-key billing and rate limits are separate from personal Codex usage. Check whether the error names request rate or billing quota.',['For a rate limit, follow the indicated retry time. For billing quota, inspect the API organization and project limits.','Buying ChatGPT credits or a Work reset is not an API fix.'],'https://developers.openai.com/api/docs/guides/error-codes/','Read the API error guide');
    if(k==='model')return copy('Check access to that specific model or feature.','Use a different model or surface only if your current account offers it and it can do this task. A general usage reset does not grant missing access.',['Check the account and workspace. Local Codex access is not proof that Codex Cloud or every model is included.','Do not buy credits or upgrade on the assumption that a specific restriction will disappear.'],help('11369540'),'Check Codex plan and feature access');
    if(k==='unknown')return copy('Identify the meter before spending.','Open Usage on the same account and workspace; compare the warning with each displayed meter. In the CLI, /status can help identify the active account limits.',['If no reset is shown, its time is unknown. Don’t substitute midnight or the start of the week.','If it names an API key, a particular model, or says service unavailable, choose that situation instead.']);
    if(k==='purchase'){
      const p=$('purchase').value, common=['Check the account and workspace that were charged. Do not make another purchase to test.'];
      if(p==='reset') return copy('Check the completed reset. Don’t buy it twice.',restore+' Reopen Usage on the charged account. If the meter still has not changed, contact Support.',common.concat(schedule,'Give Support the purchase time, receipt reference and which meter stayed blocked. Do not submit them here.'),help('20001507'),'Open the official reset troubleshooting steps');
      if(p==='credits')return copy('Reconcile the credit balance, not the reset clock.','A credit purchase does not restart a usage window. Compare the receipt, current credit balance and usage history for the same account and period.',common.concat('A prior negative balance can absorb part of a purchase. If the paid amount still doesn’t reconcile, contact Support with the receipt reference.'),help('12642688'),'Check how credits and balances work');
      if(p==='upgrade')return copy('Check the entitlement on the active account.','A subscription receipt is not a receipt for an instant reset. Verify your active plan, workspace and the meter that is still blocked.',common.concat('If the active plan or an included feature is missing after refresh, contact Support rather than paying for the plan again.'),help('11369540'),'Check plan access');
      return copy('Check the receipt before retrying checkout.','An unconfirmed payment is not a completed reset or credit purchase. Check billing history and payment status on the original account.',common.concat('If there is a completed or duplicate charge, give its receipt reference to Support; if checkout failed, follow that error instead.'),support,'Open the Help Center');
    }
    const windows=(k==='both'?['five','week']:[k]).map(id=>({id,t:stamp(id)}));
    const latest=stamp('deadline'),known=windows.filter(w=>w.t!==null), missing=known.length!==windows.length, past=known.some(w=>w.t<=now);
    const natural=laterReset(known.map(w=>w.t));
    const label=k==='both'?'Both windows must clear; the later time is relevant.':'Use the time on the exhausted meter, not another one.';
    if(on('running'))return copy('Leave the current turn running.','If Codex is still working, the active turn may continue under fair-use rules. Let it finish before starting any duplicate work.',['This does not guarantee completion or entitle you to start a new turn.'],help('11369540'),'Read about an active Codex turn');
    if(past && (!known.some(w=>w.t>now)))return copy('Refresh the meter before retrying.','The reset time you entered has already passed. That does not prove the account has recovered.',[label,'Recheck the active account and every blocked window. If the same meter remains stuck, use Support; don’t buy a reset to test.']);
    if(latest!==null&&latest<now)return copy('Update the time you need to start.','That start time is already in the past. Enter the next realistic start time before comparing paid and no-cost routes.');
    if(!missing&&!past&&latest!==null&&natural<latest){
      const room=Math.floor((latest-natural)/60000);
      return copy('Wait for the included allowance.','The last blocked meter is due to reset before you need to start. Recheck it then; no new purchase is needed for this plan.',[label,'This only compares when you can start. It does not promise the task will finish.'],usage,'Open Codex usage settings','Reset: '+format(natural)+' · '+minutes(room)+' before your latest start.');
    }
    const certainlyLate=natural!==null&&latest!==null&&natural>=latest;
    let time='';
    if(certainlyLate)time=natural===latest?'The displayed reset is exactly at your latest start, with no buffer.':'The displayed reset is '+minutes(Math.round((natural-latest)/60000))+' after your latest start.';
    else if(!missing&&!past&&natural!==null)time='Displayed reset: '+format(natural)+'.';
    const unknown=missing||past, whyUnknown=unknown?'At least one exhausted window has no current reset time. Do not treat another meter as an all-clear.':'';
    const notes=[whyUnknown].filter(Boolean);
    if(on('reserve'))return copy('Continue with the offered Luna Reserve.','Use the Reserve option shown in this conversation if Luna suits the work. It has its own limit; it doesn’t replenish the normal meter.',notes,help('20001499'),'Read the Reserve conditions',time);
    if(on('banked'))return copy('Use the matching banked reset, if you need to start now.','In Usage settings, confirm this stored reset is available now and covers every exhausted meter, then redeem it there. No new checkout is needed.',notes.concat('A feature- or model-specific restriction is not fixed by a normal usage reset.'),help('20001498'),'Check banked reset coverage',time);
    if(on('balance'))return copy('Use the eligible balance you already have, if you want to spend it.','Supported Codex work after a plan limit can draw down available credits automatically. There is no reason to buy a second balance first.',notes.concat('Existing credits are not free use and do not guarantee a task will finish. If you don’t want to consume them, wait.'),help('12642688'),'Review credit use',time);
    if(!certainlyLate){
      if(unknown)return copy('Check the missing reset before comparing a purchase.','The available times do not establish whether waiting meets your start time.',[label,whyUnknown,'Open the account meter. If no time is shown, keep it unknown rather than guessing.']);
      return copy('Compare the reset with when you must start.','Add your latest start time if timing matters. If the task can wait, use your included allowance after the displayed reset.',[label,'There is no evidence here that buying anything is necessary.'],usage,'Open Codex usage settings',time);
    }
    const cap=amount('cap');
    const offers=[['instant',on('instant'),amount('instant-price')],['topup',on('topup'),amount('topup-price')]].filter(v=>v[1]);
    const possible=offers.filter(v=>cap===null||(v[2]!==null&&v[2]<=cap));
    if(!possible.length){
      const pricedOut=offers.some(v=>v[2]!==null&&cap!==null&&v[2]>cap);
      const unpriced=offers.some(v=>v[2]===null);
      const title=!offers.length?'No earlier route is confirmed.':unpriced?'Check the missing checkout price first.':'Keep your spending ceiling.';
      return copy(title,!offers.length?'Waiting has no buffer or misses your start time. Check for an existing entitlement on this account, or move the task. An upgrade is not a guaranteed shortcut.':unpriced?'A price was not entered for an offer. It is not zero, so it cannot be cleared against your ceiling.':'The displayed offers exceed the ceiling you entered. Don’t recommend a purchase that breaks it.',notes.concat(pricedOut?'At least one displayed offer exceeds your ceiling.':'Only compare options shown on this account.',label),usage,'Review account options',time);
    }
    const choice=possible.length===2&&$('goal').value==='restore'?possible.find(x=>x[0]==='instant'):possible.find(x=>x[0]==='topup')||possible[0];
    if(choice[2]!==null)notes.push('Your entered checkout total: '+choice[2]+(cap===null?' (in the currency shown).':' against a ceiling of '+cap+' in that same currency.'));
    else notes.push('The price is unknown. Confirm the actual final total before deciding.');
    if(possible.length===2)notes.push('A credit pack and a reset buy different things. A smaller checkout total does not mean more work.');
    if(choice[0]==='instant')return copy('Review the instant reset shown on your account.',restore,notes.concat(schedule,'It cannot be saved for later. Reset purchases are generally not refundable.'),help('20001507'),'Read reset terms before deciding',time);
    return copy('Review the displayed usage-credit option.','Eligible credits fund supported work after the limit without restarting the normal weekly clock. A pack price does not tell us how much work it will cover.',notes.concat('Check the balance, final total and whether this task is supported. A purchase may first clear a negative balance.'),help('12642688'),'Read credit terms before deciding',time);
  }
  function render(r){
    $('answer-title').textContent=r.title;$('answer-why').textContent=r.why;$('decision-time').textContent=r.time;show('decision-time',!!r.time);
    $('notes').replaceChildren(...r.notes.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));$('source-action').href=r.url;$('source-action').textContent=r.link;
  }
  function gate(){ $('codex-next-step').disabled=!$('block').value || [...$('decision').querySelectorAll('input:enabled,select:enabled')].some(el=>!el.validity.valid); }
  function fields(){
    const k=$('block').value;show('timing',quota(k));show('five-field',k==='five'||k==='both');show('week-field',k==='week'||k==='both');show('purchase-fields',k==='purchase');
    show('five-only',k==='five');show('paid-reset',k==='paid');
    show('costs',on('instant')||on('topup'));show('instant-price-field',on('instant'));show('topup-price-field',on('topup'));show('goal-field',on('instant')&&on('topup'));
    for (const el of $('decision').querySelectorAll('input,select')) el.disabled=!!el.closest('[hidden]');
    gate();
  }
  $('zone').textContent=Intl.DateTimeFormat().resolvedOptions().timeZone||'device time';
  $('paid-zone').textContent=$('zone').textContent;
  if(location.hash==='#paid-reset')$('block').value='paid';
  $('block').addEventListener('change',()=>{
    for(const el of $('options').querySelectorAll('input')){if(el.type==='checkbox')el.checked=false;else el.value='';}
    $('options').open=false; $('goal').value='keep';
  });
  $('decision').addEventListener('change',fields);
  let evaluated=false;
  $('decision').addEventListener('input',()=>{gate();if(evaluated){evaluated=false;render(copy('Update your next step.','Your inputs changed. Use Find my next step to compare the new situation.'));}});
  $('decision').addEventListener('submit',e=>{e.preventDefault();fields();render(decide(Date.now()));evaluated=true;$('result').focus();});
  // This anonymous example is separate from the decision form and its submit event.
  function drawExample(){
    const day=new Date(); day.setDate(day.getDate()+1);
    const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
    const at=m=>{const t=new Date(day); t.setHours(Math.floor(m/60),m%60,0,0); return t.getTime();};
    const slider=$('example-start'), start=slider.valueAsNumber;
    $('example-day').textContent='Tomorrow, '+new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'}).format(day)+' (local time)';
    if(!Number.isInteger(start)||start<780||start>1200)return;
    const reset=laterReset([at(14*60),at(16*60)]);
    const margin=Math.round((at(start)-reset)/60000);
    $('example-clock').textContent=clock(start);
    slider.setAttribute('aria-valuetext',clock(start)+' local time');
    $('example-verdict').textContent=margin>0?'Wait until 16:00. You have '+minutes(margin)+' before your latest start.':margin===0?'Both limits clear at 16:00, exactly when you need to start. No buffer.':'Waiting until 16:00 misses your start by '+minutes(-margin)+'.';
  }
  $('example').hidden=false;
  $('example').addEventListener('toggle',()=>{if($('example').open)drawExample();});
  $('example-start').addEventListener('input',drawExample);
  drawExample();
  fields();
})();

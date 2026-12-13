// One pool, calculated locally. No persistent storage or provider API.
(() => {
  const byId = id => document.getElementById(id);
  const form = byId('budget');
  const balance = byId('balance'), days = byId('days'), pace = byId('pace'), reserve = byId('reserve');
  const fmt = new Intl.NumberFormat('en-US', {maximumFractionDigits: 2});
  const write = (id, value) => {byId(id).textContent = value;};
  const cents = n => Math.round(n * 100);
  const copy = byId('copy-plan');
  const counted = new Set();
  let plan = null;

  function plot(left, count, rate, format) {
    // Plot remaining balance. Spending stops at zero, even if the plan runs short.
    const even = 'M0 ' + (left ? 5 : 105) + ' L420 105';
    byId('plan-line').setAttribute('d', even);
    byId('fill').setAttribute('d', even + ' H0 Z');
    write('start', format(left) + ' now');
    write('end', 'End of day ' + fmt.format(count));
    const comparison = rate !== null && rate * count !== left && left > 0;
    for(const id of ['pace-line','pace-dot']) byId(id).style.display = comparison ? '' : 'none';
    byId('pace-key').hidden = !comparison;
    if (!comparison) return;
    const ratio = rate * count / left;
    const x = ratio > 1 ? 420 / ratio : 420;
    const y = 5 + 100 * Math.min(1, ratio);
    byId('pace-line').setAttribute('d', 'M0 5 L' + x + ' ' + y + ' H420');
    byId('pace-dot').setAttribute('cx', x);
    byId('pace-dot').setAttribute('cy', y);
  }

  // Placeholders illustrate a complete example only, never fill in a partial estimate.
  let showExample = true;
  const isEmpty = () => [balance,days,pace,reserve].every(f => !f.value && !f.validity.badInput);
  function recalculate() {
    plan = null;
    copy.hidden = true;
    copy.value = 'Copy plan';
    write('copy-note', '');
    byId('mode').classList.remove('sr-only');
    const pct = byId('percent').checked;
    write('left-label', pct ? 'Plan left (%)' : 'Credits left');
    write('pace-label', pct ? 'Usual daily %' : 'Usual daily credits');
    write('reserve-label', pct ? 'Save for task (%)' : 'Save for one task');
    balance.max = pace.max = reserve.max = pct ? '100' : '999999999';
    const empty = isEmpty();
    const example = empty && showExample;
    balance.placeholder = example ? (pct ? '42' : '420') : '';
    days.placeholder = example ? '7' : '';
    pace.placeholder = example ? (pct ? '7' : '70') : '';
    byId('clear-budget').value = example ? 'Start fresh' : empty ? 'Example' : 'Clear';
    const credit = n => fmt.format(n / 100) + (pct ? '%' : n === 100 ? ' credit' : ' credits');
    if (!example && !form.checkValidity()) {
      write('mode','Incomplete');
      write('target','—');
      write('units','');
      const amountHint = pct ? '0–100% of your plan' : '0–999,999,999 credits';
      write('advice', !balance.validity.valid ? 'Enter ' + amountHint + ' left, up to two decimals.'
        : !days.validity.valid ? 'Enter a whole number of days from 1 to 3,650, including today.'
        : !reserve.validity.valid ? 'To save for a task, enter ' + amountHint + ' with up to two decimals, or leave blank.'
        : 'For daily use, enter ' + amountHint + ' with up to two decimals, or leave blank.');
      byId('forecast').hidden = true;
      return;
    }
    const total = cents(example ? Number(balance.placeholder) : balance.valueAsNumber);
    const saved = reserve.value ? cents(reserve.valueAsNumber) : 0;
    const left = total - saved;
    if (left < 0) {
      write('mode', 'Over budget');
      write('target', '—');
      write('units', '');
      write('advice', 'That task alone needs ' + credit(-left) + (pct ? ' of the plan' : '') + ' more than you have left.');
      byId('forecast').hidden = true;
      return;
    }
    const task = saved ? 'Set aside ' + credit(saved) + (pct ? ' of the plan' : '') + ' for one task.' : '';
    const count = example ? Number(days.placeholder) : days.valueAsNumber;
    const rate = example ? cents(Number(pace.placeholder)) : pace.value ? cents(pace.valueAsNumber) : null;
    // Integer cents avoid a false shortfall for e.g. 0.3 credits vs 3 × 0.1.
    const perDay = Math.floor(left / count);
    write('mode', example ? 'Example' : 'Your estimate');
    write('target', left && !perDay ? '<0.01' : fmt.format(perDay / 100));
    byId('target').toggleAttribute('data-long', byId('target').textContent.length > 6);
    write('units', pct ? '% of plan / day' : perDay === 100 ? 'credit / day' : 'credits / day');
    const diff = rate === null ? null : left - rate * count;
    let advice;
    if (saved && !left) advice = 'That uses all you have left. Nothing remains for daily work.';
    else if (saved && rate === null) advice = 'That leaves ' + credit(left) + ' for daily work.';
    else if (!left) advice = 'No ' + (pct ? 'allowance' : 'credits') + ' left. Check your provider for the next reset.';
    else if (rate === null) advice = 'Add your typical daily use to check whether this will last.';
    else if (!diff) advice = 'At this pace, the balance lasts exactly until reset.';
    else if (diff > 0) advice = 'At this pace, you’ll have ' + credit(diff) + (saved ? ' to spare at reset.' : ' left at reset.');
    else advice = 'At this pace, you’ll be ' + credit(-diff) + (pct ? ' of the plan' : '') + ' short. ' +
        (perDay ? 'Cut daily use by ' + credit(rate - perDay) + (pct ? ' of the full plan.' : '.') : 'Spend less than ' + credit(1) + ' per day.');
    if (task) advice = task + ' ' + advice;
    write('advice', advice);
    byId('forecast').hidden = false;
    plot(left, count, rate, credit);
    if (example) return;
    copy.hidden = false;
    byId('mode').classList.add('sr-only');
    plan = {
      // The key is local to this page view, never an event parameter.
      key: [pct, left, count, rate, saved].join(':'),
      text: 'Daily budget: ' + byId('target').textContent + ' ' + byId('units').textContent +
        ' for ' + count + (count === 1 ? ' day.' : ' days.') + (rate === null && left && !saved ? '' : ' ' + advice)
    };
  }

  // Only a successful, deliberate copy counts. Do not measure keystrokes or previews.
  copy.addEventListener('click', async event => {
    if (!event.isTrusted || !plan || !form.checkValidity()) return;
    const selected = plan;
    try {
      await navigator.clipboard.writeText(selected.text);
    } catch {
      if (plan === selected) {
        copy.value = 'Copy failed';
        write('copy-note','Clipboard unavailable. Select the result to copy it manually.');
      }
      return;
    }
    if (plan === selected) {
      copy.value = 'Copied';
      write('copy-note','Plan copied.');
    }
    if (location.origin !== 'https://aineedhelpfromotherai.com' || counted.has(selected.key) ||
        typeof window.gtag !== 'function') return;
    counted.add(selected.key);
    try {
      window.gtag('event','tool_action',{source_path:'/',action_id:'copy_credit_plan'});
    } catch { /* A measurement failure must not break the calculator. */ }
  });

  // Never reinterpret typed credits as percentages, or vice versa.
  form.addEventListener('input', e => {
    if (e.target.name === 'unit') balance.value = pace.value = reserve.value = '';
    else showExample = false;
    recalculate();
  });
  byId('clear-budget').addEventListener('click', () => {
    showExample = !showExample && isEmpty();
    balance.value = days.value = pace.value = reserve.value = '';
    recalculate();
    if (!showExample) balance.focus();
  });
  form.addEventListener('submit', e => e.preventDefault());
  recalculate();
})();

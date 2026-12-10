// The worked example also works without JavaScript. No storage, fetch or telemetry.
(() => {
  const card = document.querySelector('[data-pace]');
  if (!card) return;
  const q = s => card.querySelector(s);
  const toggle = q('.pace-toggle'), entry = q('.pace-entry');
  const left = entry.elements.left, days = entry.elements.days;
  const result = q('[data-pace-answer]'), balance = q('[data-pace-balance]');
  const indicator = q('[data-pace-needle]'), ticks = card.querySelectorAll('.dial path');
  const kind = q('[data-pace-kind]'), note = q('[data-pace-note]'), help = q('[data-pace-help]');
  const number = new Intl.NumberFormat('en', { maximumSignificantDigits: 3 });
  let saved = [left.value, days.value], isExample = true;
  const valid = () => left.validity.valid && days.validity.valid && Number.isSafeInteger(days.valueAsNumber);
  function draw(v) {
    balance.textContent = v === null ? '—' : number.format(v) + '%';
    ticks.forEach((tick,i) => tick.setAttribute('stroke', v !== null && (i + .5) / ticks.length < v / 100 ? '#f8b680' : '#96a5f0'));
    indicator.style.display = v === null ? 'none' : '';
    if (v !== null) {
      const angle = (140 + 260 * v / 100) * Math.PI / 180;
      indicator.setAttribute('cx', 110 + 75 * Math.cos(angle));
      indicator.setAttribute('cy', 106 + 75 * Math.sin(angle));
    }
  }
  function update() {
    const ok = valid(), v = left.valueAsNumber, d = days.valueAsNumber;
    kind.textContent = isExample ? 'Worked example' : 'Your daily pace';
    result.value = ok ? number.format(v / d) + '%' : '—';
    note.textContent = ok ? number.format(v) + '% left ÷ ' + days.value + (d === 1 ? ' day' : ' days') + ' to reset.' : 'Enter both numbers for a result.';
    help.textContent = ok ? 'Count today if you’ll use your plan today.' : 'Use 0–100% left and at least one whole day.';
    draw(left.validity.valid ? v : null);
  }
  function close() {
    entry.hidden = true; toggle.firstChild.textContent = isExample ? 'Try yours ' : 'Edit pace ';
    toggle.setAttribute('aria-expanded','false');toggle.focus();
  }
  function finish() {
    if (!valid()) { entry.reportValidity(); if (!Number.isSafeInteger(days.valueAsNumber)) days.focus(); return; }
    close();
  }
  toggle.addEventListener('click', () => {
    if (!entry.hidden) { finish(); return; }
    saved = [left.value, days.value, isExample];
    entry.hidden = false; toggle.firstChild.textContent = 'Done ';
    toggle.setAttribute('aria-expanded','true'); left.focus(); left.select();
  });
  entry.addEventListener('input', () => {isExample = false;update()});
  entry.addEventListener('submit', e => {e.preventDefault();finish()});
  entry.addEventListener('keydown', e => {
    if(e.key !== 'Escape') return;
    e.preventDefault(); [left.value, days.value, isExample] = saved;update();close();
  });
  toggle.hidden = false;
})();

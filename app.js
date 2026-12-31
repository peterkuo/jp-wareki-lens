'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'jp-wareki-lens.language';
const stateStorageKey = 'jp-wareki-lens.state';
const SCHEMA_VERSION = 1;
const TICK_PX = 24;

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const rulerViewport = el('rulerViewport');
const rulerTrack = el('rulerTrack');
const yearSelect = el('yearSelect');

let toastTimer = 0;
function showToast(message, durationMs = 1800) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = String(message ?? '');
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function showFatalFallback() {
  const box = el('errorFallback');
  if (box) box.hidden = false;
}

window.addEventListener('error', showFatalFallback);
window.addEventListener('unhandledrejection', showFatalFallback);

if (el('errorResetBtn')) {
  el('errorResetBtn').onclick = () => {
    try {
      localStorage.removeItem(stateStorageKey);
      localStorage.removeItem(langStorageKey);
    } catch {}
    choice = undefined;
    state.year = 1990;
    state.cohort = 'standard';
    if (el('errorFallback')) el('errorFallback').hidden = true;
    translate();
    positionRuler(1990);
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) {
  language.add(new Option(text.name, code));
}

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatTemplate(str, vars) {
  return String(str ?? '').replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

function renderRichText(node, rawText) {
  node.replaceChildren();
  const parts = String(rawText ?? '').split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const strong = document.createElement('strong');
      strong.textContent = part.slice(2, -2);
      node.append(strong);
    } else if (part) {
      node.append(document.createTextNode(part));
    }
  }
}

const cal = WarekiCalendar;
const currentRefYear = new Date().getFullYear();

function parseHashState() {
  const raw = location.hash.replace(/^#/, '');
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  const yearParam = params.get('year');
  const cohortParam = params.get('cohort');
  if (!yearParam && !cohortParam) return null;
  return {
    year: yearParam ? cal.clampYear(yearParam) : null,
    cohort: cohortParam === 'early' || cohortParam === 'standard' ? cohortParam : null
  };
}

function loadSavedState() {
  let saved = { year: 1990, cohort: 'standard' };
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && Number.isFinite(Number(parsed.year))) {
        saved = {
          year: cal.clampYear(parsed.year),
          cohort: cal.normalizeCohort(parsed.cohort)
        };
      }
    }
  } catch {}

  const fromHash = parseHashState();
  if (fromHash) {
    if (fromHash.year !== null) saved.year = fromHash.year;
    if (fromHash.cohort !== null) saved.cohort = fromHash.cohort;
  }
  return saved;
}

function saveState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      year: state.year,
      cohort: state.cohort
    }));
  } catch {}
}

const state = loadSavedState();
let visualYear = state.year;
let dragState = null;
let animFrame = 0;

function buildRulerTicks() {
  const frag = document.createDocumentFragment();
  for (let y = cal.MIN_YEAR; y <= cal.MAX_YEAR; y++) {
    const tick = document.createElement('div');
    const isEra = y === 1926 || y === 1989 || y === 2019;
    const isMajor = y % 10 === 0;
    const isFive = y % 5 === 0;
    tick.className = 'ruler-tick' +
      (isEra ? ' is-era' : '') +
      (isMajor ? ' is-major' : isFive ? ' is-five' : '');
    tick.style.left = ((y - cal.MIN_YEAR) * TICK_PX) + 'px';

    const mark = document.createElement('span');
    mark.className = 'tick-mark';
    tick.append(mark);

    const hasAdjacentMajor = isEra && !isMajor && ((y + 1) % 10 === 0 || (y - 1) % 10 === 0);
    if (isMajor || (isEra && !hasAdjacentMajor)) {
      const lbl = document.createElement('span');
      lbl.className = 'tick-label';
      lbl.textContent = String(y);
      tick.append(lbl);
    }

    if (isEra) {
      const eraTag = document.createElement('span');
      eraTag.className = 'tick-era';
      eraTag.textContent = y === 1926 ? 'S1' : y === 1989 ? 'H1' : 'R1';
      tick.append(eraTag);
    }

    frag.append(tick);
  }
  rulerTrack.style.width = ((cal.MAX_YEAR - cal.MIN_YEAR) * TICK_PX) + 'px';
  rulerTrack.replaceChildren(frag);
}

function positionRuler(yearFloat) {
  const width = rulerViewport.clientWidth || 360;
  const center = width / 2;
  const offset = center - (yearFloat - cal.MIN_YEAR) * TICK_PX;
  rulerTrack.style.transform = 'translate3d(' + offset.toFixed(2) + 'px, 0, 0)';
}

function populateYearSelect(lang) {
  const prev = String(state.year);
  yearSelect.replaceChildren();
  for (let y = cal.MIN_YEAR; y <= cal.MAX_YEAR; y++) {
    const w = cal.getWareki(y);
    const label = lang === 'ja'
      ? `${y}年（${w.compactJa}）`
      : `${y} (${w.eraEn} ${w.yearNum})`;
    yearSelect.add(new Option(label, String(y)));
  }
  yearSelect.value = prev;
}

function renderYakudoshiList(listEl, data, lang, t) {
  const frag = document.createDocumentFragment();
  for (const item of data.items) {
    const li = document.createElement('li');
    li.className = 'yaku-row' +
      (item.phase !== 'none' ? ' is-active' : item.isPast ? ' is-past' : '');

    const ageSpan = document.createElement('span');
    ageSpan.className = 'yaku-age';
    ageSpan.textContent = formatTemplate(t.ageLabel, { age: item.age });
    if (item.major) {
      const tag = document.createElement('span');
      tag.className = 'yaku-badge';
      tag.textContent = t.majorTag;
      ageSpan.append(tag);
    }

    const yearsSpan = document.createElement('span');
    yearsSpan.className = 'yaku-years';
    const wMain = lang === 'ja' ? item.mainWareki.ja : item.mainWareki.en;
    const prePart = document.createTextNode(`${t.phasePre} ${item.preYear} · `);
    const mainStrong = document.createElement('strong');
    mainStrong.textContent = `${t.phaseMain} ${item.mainYear} (${wMain})`;
    const postPart = document.createTextNode(` · ${t.phasePost} ${item.postYear}`);
    yearsSpan.append(prePart, mainStrong, postPart);

    li.append(ageSpan, yearsSpan);
    frag.append(li);
  }
  listEl.replaceChildren(frag);
}

function renderStatusPills(snap, lang, t) {
  const container = el('yakudoshiNow');
  container.replaceChildren();
  const title = document.createElement('span');
  title.textContent = formatTemplate(t.yakudoshiNowLabel, { year: snap.refYear }) + ':';
  container.append(title);

  const entries = [
    { label: t.yakudoshiMaleShort, status: snap.yakudoshi.male.currentStatus },
    { label: t.yakudoshiFemaleShort, status: snap.yakudoshi.female.currentStatus }
  ];

  let any = false;
  for (const entry of entries) {
    if (!entry.status) continue;
    any = true;
    const pill = document.createElement('span');
    pill.className = 'yaku-pill ' + (entry.status.phase === 'main' ? 'is-main' : 'is-edge');
    const phaseText = entry.status.phase === 'pre'
      ? t.phasePre
      : entry.status.phase === 'main'
        ? t.phaseMain
        : t.phasePost;
    const majorText = entry.status.major ? ` (${t.majorTag})` : '';
    pill.textContent = `${entry.label} ${phaseText} ${formatTemplate(t.ageLabel, { age: entry.status.age })}${majorText}`;
    container.append(pill);
  }

  if (!any) {
    const nonePill = document.createElement('span');
    nonePill.className = 'yaku-pill';
    nonePill.textContent = t.yakudoshiNone;
    container.append(nonePill);
  }
}

function renderSnapshot(displayYear) {
  const lang = currentLang();
  const t = messages[lang];
  const snap = cal.evaluateYear(displayYear, state.cohort, currentRefYear);
  const isJa = lang === 'ja';

  el('warekiValue').textContent = isJa ? snap.wareki.labelJa : snap.wareki.labelEn;
  el('westernValue').textContent = formatTemplate(t.westernDisplay, { year: snap.year });
  el('transitionNote').textContent = snap.wareki.transition
    ? (isJa ? snap.wareki.transition.ja : snap.wareki.transition.en)
    : '';

  if (snap.fullAge >= 0) {
    el('ageValue').textContent = formatTemplate(t.ageDisplay, { age: snap.fullAge });
    const kazoePart = formatTemplate(t.kazoedoshiDisplay, { age: snap.kazoedoshi });
    const preBirthday = snap.fullAge > 0
      ? ' · ' + formatTemplate(t.ageBeforeBirthday, { age: snap.fullAge - 1 })
      : '';
    el('ageSub').textContent = kazoePart + preBirthday;
  } else {
    el('ageValue').textContent = formatTemplate(t.ageFuture, { years: Math.abs(snap.fullAge) });
    el('ageSub').textContent = `${snap.refYear} → ${snap.year}`;
  }

  el('zodiacValue').textContent = isJa
    ? `${snap.zodiac.ja}（${snap.zodiac.reading}）`
    : `${snap.zodiac.en} (${snap.zodiac.ja})`;

  renderStatusPills(snap, lang, t);

  el('cohortStandard').setAttribute('aria-pressed', String(state.cohort === 'standard'));
  el('cohortEarly').setAttribute('aria-pressed', String(state.cohort === 'early'));
  el('cohortSummary').textContent = formatTemplate(t.cohortNote, { cohort: snap.school.cohortYear });

  rulerViewport.setAttribute('aria-valuenow', String(snap.year));
  rulerViewport.setAttribute('aria-valuetext', isJa
    ? `${snap.year}年 ${snap.wareki.labelJa}`
    : `${snap.year} ${snap.wareki.labelEn}`);
  if (yearSelect.value !== String(snap.year)) {
    yearSelect.value = String(snap.year);
  }

  // School table
  const schoolNames = {
    elem: t.schoolElem,
    jhs: t.schoolJhs,
    hs: t.schoolHs,
    uni: t.schoolUni,
    voc2: t.schoolVoc2
  };
  const tbody = el('schoolTableBody');
  const schoolFrag = document.createDocumentFragment();
  for (const row of snap.school.rows) {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.className = 'school-name';
    tdName.textContent = schoolNames[row.id];
    if (row.isCurrentStage) {
      const badge = document.createElement('span');
      badge.className = 'school-sub-tag';
      badge.textContent = t.currentStageTag;
      tdName.append(badge);
    } else if (row.isFutureGrad) {
      const badge = document.createElement('span');
      badge.className = 'school-sub-tag';
      badge.textContent = t.futureTag;
      tdName.append(badge);
    }

    const tdEnter = document.createElement('td');
    tdEnter.textContent = isJa ? `${row.enterYear}年4月` : `Apr ${row.enterYear}`;
    const enterW = document.createElement('span');
    enterW.className = 'school-wareki';
    enterW.textContent = isJa ? row.enterWareki.ja : row.enterWareki.en;
    tdEnter.append(enterW);

    const tdGrad = document.createElement('td');
    tdGrad.textContent = isJa ? `${row.gradYear}年3月` : `Mar ${row.gradYear}`;
    const gradW = document.createElement('span');
    gradW.className = 'school-wareki';
    gradW.textContent = isJa ? row.gradWareki.ja : row.gradWareki.en;
    tdGrad.append(gradW);

    tr.append(tdName, tdEnter, tdGrad);
    schoolFrag.append(tr);
  }
  tbody.replaceChildren(schoolFrag);

  // Yakudoshi lists
  el('yakudoshiBasisNote').textContent = formatTemplate(t.yakudoshiBasisNote, {
    year: snap.yakudoshi.refYear,
    kazoe: snap.yakudoshi.kazoedoshi
  });
  renderYakudoshiList(el('yakudoshiMaleList'), snap.yakudoshi.male, lang, t);
  renderYakudoshiList(el('yakudoshiFemaleList'), snap.yakudoshi.female, lang, t);
}

function setYear(targetYear, commit = true) {
  const clamped = cal.clampYear(targetYear);
  visualYear = clamped;
  if (commit) {
    state.year = clamped;
    saveState();
  }
  positionRuler(clamped);
  renderSnapshot(clamped);
}

function setCohort(nextCohort) {
  state.cohort = cal.normalizeCohort(nextCohort);
  saveState();
  renderSnapshot(state.year);
}

function animateToYear(targetYear) {
  if (animFrame) cancelAnimationFrame(animFrame);
  const clamped = cal.clampYear(targetYear);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || Math.abs(visualYear - clamped) < 0.05) {
    setYear(clamped, true);
    return;
  }
  state.year = clamped;
  saveState();
  const start = visualYear;
  const diff = clamped - start;
  const t0 = performance.now();
  const duration = Math.min(260, Math.max(120, Math.abs(diff) * 18));
  function step(now) {
    const p = Math.min(1, (now - t0) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    visualYear = start + diff * eased;
    positionRuler(visualYear);
    renderSnapshot(Math.round(visualYear));
    if (p < 1) {
      animFrame = requestAnimationFrame(step);
    } else {
      animFrame = 0;
      setYear(clamped, true);
    }
  }
  animFrame = requestAnimationFrame(step);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.title;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';

  for (const id of ['language', 'help', 'close']) {
    el(id).setAttribute('aria-label', t[id]);
  }
  rulerViewport.setAttribute('aria-label', t.rulerLabel);
  yearSelect.setAttribute('aria-label', t.yearJumpLabel);

  for (const node of document.querySelectorAll('[data-text]')) {
    node.textContent = t[node.dataset.text];
  }
  for (const node of document.querySelectorAll('[data-rich]')) {
    renderRichText(node, t[node.dataset.rich]);
  }

  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'jp-wareki-lens', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }

  populateYearSelect(code);
  renderSnapshot(state.year);
}

// Ruler pointer, tap, wheel & keyboard interactions
rulerViewport.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  if (animFrame) {
    cancelAnimationFrame(animFrame);
    animFrame = 0;
  }
  rulerViewport.setPointerCapture(event.pointerId);
  rulerViewport.classList.add('is-dragging');
  dragState = {
    id: event.pointerId,
    startX: event.clientX,
    lastX: event.clientX,
    lastTime: performance.now(),
    startYear: visualYear,
    velocity: 0,
    moved: false
  };
});

rulerViewport.addEventListener('pointermove', event => {
  if (!dragState || dragState.id !== event.pointerId) return;
  const dx = event.clientX - dragState.startX;
  if (Math.abs(dx) > 4) dragState.moved = true;
  const now = performance.now();
  const dt = Math.max(8, now - dragState.lastTime);
  dragState.velocity = (event.clientX - dragState.lastX) / dt;
  dragState.lastX = event.clientX;
  dragState.lastTime = now;

  const rawYear = dragState.startYear - dx / TICK_PX;
  visualYear = Math.min(cal.MAX_YEAR + 0.4, Math.max(cal.MIN_YEAR - 0.4, rawYear));
  positionRuler(visualYear);
  const rounded = cal.clampYear(Math.round(visualYear));
  if (rounded !== state.year) {
    state.year = rounded;
    renderSnapshot(rounded);
  }
});

function endDrag(event) {
  if (!dragState || dragState.id !== event.pointerId) return;
  rulerViewport.classList.remove('is-dragging');
  const ds = dragState;
  dragState = null;

  if (!ds.moved) {
    const rect = rulerViewport.getBoundingClientRect();
    const offsetPx = event.clientX - (rect.left + rect.width / 2);
    const tappedYear = Math.round(visualYear + offsetPx / TICK_PX);
    animateToYear(tappedYear);
    return;
  }

  const momentumYears = Math.abs(ds.velocity) > 0.15 ? -ds.velocity * 4.2 : 0;
  const target = Math.round(visualYear + momentumYears);
  animateToYear(target);
}

rulerViewport.addEventListener('pointerup', endDrag);
rulerViewport.addEventListener('pointercancel', endDrag);

rulerViewport.addEventListener('wheel', event => {
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (!delta) return;
  event.preventDefault();
  const step = delta > 0 ? 1 : -1;
  setYear(state.year + step, true);
}, { passive: false });

rulerViewport.addEventListener('keydown', event => {
  const step = event.shiftKey ? 5 : 1;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
    event.preventDefault();
    setYear(state.year - step, true);
  } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
    event.preventDefault();
    setYear(state.year + step, true);
  } else if (event.key === 'Home') {
    event.preventDefault();
    setYear(cal.MIN_YEAR, true);
  } else if (event.key === 'End') {
    event.preventDefault();
    setYear(cal.MAX_YEAR, true);
  }
});

window.addEventListener('resize', () => positionRuler(visualYear));

// Controls wiring
el('stepPrev').onclick = () => setYear(state.year - 1, true);
el('stepNext').onclick = () => setYear(state.year + 1, true);
yearSelect.onchange = () => animateToYear(Number(yearSelect.value));
el('jumpShowa').onclick = () => animateToYear(1970);
el('jumpHeisei').onclick = () => animateToYear(1989);
el('jumpReiwa').onclick = () => animateToYear(2019);
el('jumpToday').onclick = () => animateToYear(currentRefYear);

el('cohortStandard').onclick = () => setCohort('standard');
el('cohortEarly').onclick = () => setCohort('early');

async function copyText(text, successKey) {
  const t = messages[currentLang()];
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      showToast(t[successKey]);
      return true;
    }
  } catch {}
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t[successKey] : t.copyFailedToast);
    return ok;
  } catch {
    showToast(t.copyFailedToast);
    return false;
  }
}

el('copySchool').onclick = () => {
  const lang = currentLang();
  const snap = cal.evaluateYear(state.year, state.cohort, currentRefYear);
  const text = cal.formatResumeText(snap, lang, messages[lang]);
  void copyText(text, 'copiedToast');
};

el('shareLink').onclick = async () => {
  const lang = currentLang();
  const t = messages[lang];
  const snap = cal.evaluateYear(state.year, state.cohort, currentRefYear);
  const shareUrl = location.protocol === 'file:'
    ? `https://peterkuo.github.io/jp-wareki-lens/#year=${snap.year}&cohort=${snap.cohort}`
    : `${location.origin}${location.pathname}#year=${snap.year}&cohort=${snap.cohort}`;
  const summary = lang === 'ja'
    ? `${snap.year}年（${snap.wareki.labelJa}）生まれ｜${t.schoolUni}: ${snap.school.rows[3].gradYear}年3月卒業`
    : `Born ${snap.year} (${snap.wareki.labelEn}) | University Grad: Mar ${snap.school.rows[3].gradYear}`;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.title, text: summary, url: shareUrl });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  await copyText(`${summary}\n${shareUrl}`, 'sharedToast');
};

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

window.addEventListener('hashchange', () => {
  const parsed = parseHashState();
  if (!parsed) return;
  if (parsed.cohort) state.cohort = parsed.cohort;
  setYear(parsed.year ?? state.year, true);
});

el('help').onclick = () => dialog.showModal();
document.addEventListener('keydown', event => {
  if (event.key === '?' && !dialog.open && document.activeElement?.tagName !== 'SELECT') {
    dialog.showModal();
  }
});

buildRulerTicks();
translate();
positionRuler(state.year);

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

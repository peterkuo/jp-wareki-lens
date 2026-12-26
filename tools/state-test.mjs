import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const cal = createRequire(import.meta.url)('../calendar.js');
const { messages } = createRequire(import.meta.url)('../locales.js');

// Exhaustive invariant verification across all supported birth years and cohorts.
let checked = 0;
for (let y = cal.MIN_YEAR; y <= cal.MAX_YEAR; y++) {
  for (const cohort of ['standard', 'early']) {
    const snap = cal.evaluateYear(y, cohort, 2026);
    assert.equal(snap.year, y);
    assert.equal(snap.cohort, cohort);
    assert.ok(snap.wareki.labelJa.length > 0 && snap.wareki.labelEn.length > 0);
    assert.ok(snap.zodiac.ja && snap.zodiac.en && snap.zodiac.reading);
    assert.equal(snap.school.rows.length, 5);

    for (const row of snap.school.rows) {
      assert.ok(row.enterYear < row.gradYear, `${y} ${row.id} enter < grad`);
      assert.ok(row.enterWareki.ja && row.gradWareki.ja);
      assert.ok(row.enterWareki.en && row.gradWareki.en);
    }

    assert.equal(snap.yakudoshi.male.items.length, 3);
    assert.equal(snap.yakudoshi.female.items.length, 4);

    for (const lang of ['ja', 'en']) {
      const txt = cal.formatResumeText(snap, lang, messages[lang]);
      assert.ok(txt.includes(String(y)));
      assert.ok(!txt.includes('undefined') && !txt.includes('NaN'));
    }
    checked++;
  }
}

// Clamping and corrupt input recovery invariants
assert.equal(cal.clampYear('not-a-year'), 1990);
assert.equal(cal.clampYear(1800), cal.MIN_YEAR);
assert.equal(cal.clampYear(2500), cal.MAX_YEAR);
assert.equal(cal.normalizeCohort('invalid'), 'standard');
assert.equal(cal.normalizeCohort('early'), 'early');

console.log(`PASS state-test: ${checked} year/cohort snapshots + boundary invariants verified`);

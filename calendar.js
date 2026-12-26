'use strict';

(function (root) {
  const MIN_YEAR = 1926;
  const MAX_YEAR = 2035;

  const ZODIAC = [
    { ja: '申', reading: 'さる', en: 'Monkey' },
    { ja: '酉', reading: 'とり', en: 'Rooster' },
    { ja: '戌', reading: 'いぬ', en: 'Dog' },
    { ja: '亥', reading: 'いのしし', en: 'Boar' },
    { ja: '子', reading: 'ね', en: 'Rat' },
    { ja: '丑', reading: 'うし', en: 'Ox' },
    { ja: '寅', reading: 'とら', en: 'Tiger' },
    { ja: '卯', reading: 'うさぎ', en: 'Rabbit' },
    { ja: '辰', reading: 'たつ', en: 'Dragon' },
    { ja: '巳', reading: 'み', en: 'Snake' },
    { ja: '午', reading: 'うま', en: 'Horse' },
    { ja: '未', reading: 'ひつじ', en: 'Sheep' }
  ];

  const YAKUDOSHI_AGES = {
    male: [
      { age: 25, major: false },
      { age: 42, major: true },
      { age: 61, major: false }
    ],
    female: [
      { age: 19, major: false },
      { age: 33, major: true },
      { age: 37, major: false },
      { age: 61, major: false }
    ]
  };

  function clampYear(year) {
    const n = Math.round(Number(year));
    if (!Number.isFinite(n)) return 1990;
    return Math.min(MAX_YEAR, Math.max(MIN_YEAR, n));
  }

  function normalizeCohort(cohort) {
    return cohort === 'early' ? 'early' : 'standard';
  }

  function getWareki(year, month = 6) {
    const y = clampYear(year);
    if (y >= 2020) {
      const n = y - 2018;
      return {
        era: 'reiwa',
        eraJa: '令和',
        eraEn: 'Reiwa',
        eraShort: 'R',
        yearNum: n,
        labelJa: '令和' + n + '年',
        labelEn: 'Reiwa ' + n,
        compactJa: 'R' + n,
        transition: null
      };
    }
    if (y === 2019) {
      return {
        era: 'reiwa',
        eraJa: '令和',
        eraEn: 'Reiwa',
        eraShort: 'R',
        yearNum: 1,
        labelJa: month <= 4 ? '平成31年 / 令和元年' : '令和元年（平成31年）',
        labelEn: 'Reiwa 1 / Heisei 31',
        compactJa: 'R1/H31',
        transition: {
          ja: '4/30まで平成31年・5/1から令和元年',
          en: 'Heisei 31 through Apr 30 · Reiwa 1 from May 1'
        }
      };
    }
    if (y >= 1990) {
      const n = y - 1988;
      return {
        era: 'heisei',
        eraJa: '平成',
        eraEn: 'Heisei',
        eraShort: 'H',
        yearNum: n,
        labelJa: '平成' + n + '年',
        labelEn: 'Heisei ' + n,
        compactJa: 'H' + n,
        transition: null
      };
    }
    if (y === 1989) {
      return {
        era: 'heisei',
        eraJa: '平成',
        eraEn: 'Heisei',
        eraShort: 'H',
        yearNum: 1,
        labelJa: '平成元年（昭和64年）',
        labelEn: 'Heisei 1 / Showa 64',
        compactJa: 'H1/S64',
        transition: {
          ja: '1/7まで昭和64年・1/8から平成元年',
          en: 'Showa 64 through Jan 7 · Heisei 1 from Jan 8'
        }
      };
    }
    if (y >= 1927) {
      const n = y - 1925;
      return {
        era: 'showa',
        eraJa: '昭和',
        eraEn: 'Showa',
        eraShort: 'S',
        yearNum: n,
        labelJa: '昭和' + n + '年',
        labelEn: 'Showa ' + n,
        compactJa: 'S' + n,
        transition: null
      };
    }
    return {
      era: 'showa',
      eraJa: '昭和',
      eraEn: 'Showa',
      eraShort: 'S',
      yearNum: 1,
      labelJa: '昭和元年（大正15年）',
      labelEn: 'Showa 1 / Taisho 15',
      compactJa: 'S1/T15',
      transition: {
        ja: '12/24まで大正15年・12/25から昭和元年',
        en: 'Taisho 15 through Dec 24 · Showa 1 from Dec 25'
      }
    };
  }

  function formatSchoolWareki(year, month) {
    const y = Number(year);
    if (y === 2019) {
      return month >= 5
        ? { ja: '令和元年', en: 'Reiwa 1' }
        : { ja: '平成31年', en: 'Heisei 31' };
    }
    if (y === 1989) {
      return month === 1
        ? { ja: '平成元年/昭和64年', en: 'Heisei 1 / Showa 64' }
        : { ja: '平成元年', en: 'Heisei 1' };
    }
    if (y === 1926) {
      return { ja: '昭和元年', en: 'Showa 1' };
    }
    if (y > 2019) {
      const n = y - 2018;
      return { ja: '令和' + n + '年', en: 'Reiwa ' + n };
    }
    if (y > 1989) {
      const n = y - 1988;
      return { ja: '平成' + n + '年', en: 'Heisei ' + n };
    }
    if (y > 1926) {
      const n = y - 1925;
      return { ja: '昭和' + n + '年', en: 'Showa ' + n };
    }
    const n = y - 1911;
    return { ja: '大正' + n + '年', en: 'Taisho ' + n };
  }

  function getZodiac(year) {
    const idx = ((Math.round(year) % 12) + 12) % 12;
    return ZODIAC[idx];
  }

  function getSchoolMilestones(birthYear, cohort, refYear = new Date().getFullYear()) {
    const y = clampYear(birthYear);
    const isEarly = normalizeCohort(cohort) === 'early';
    const cohortYear = isEarly ? y - 1 : y;

    const specs = [
      { id: 'elem', enterOffset: 7, gradOffset: 13 },
      { id: 'jhs', enterOffset: 13, gradOffset: 16 },
      { id: 'hs', enterOffset: 16, gradOffset: 19 },
      { id: 'uni', enterOffset: 19, gradOffset: 23 },
      { id: 'voc2', enterOffset: 19, gradOffset: 21 }
    ];

    return {
      cohortYear,
      isEarly,
      rows: specs.map(spec => {
        const enterYear = cohortYear + spec.enterOffset;
        const gradYear = cohortYear + spec.gradOffset;
        return {
          id: spec.id,
          enterYear,
          enterMonth: 4,
          enterWareki: formatSchoolWareki(enterYear, 4),
          gradYear,
          gradMonth: 3,
          gradWareki: formatSchoolWareki(gradYear, 3),
          isFutureGrad: gradYear > refYear,
          isCurrentStage: refYear >= enterYear && refYear < gradYear
        };
      })
    };
  }

  function getYakudoshi(birthYear, refYear = new Date().getFullYear()) {
    const y = clampYear(birthYear);
    const kazoedoshi = refYear - y + 1;

    function buildForGender(list) {
      let currentStatus = null;
      const items = list.map(entry => {
        const mainYear = y + entry.age - 1;
        const preYear = mainYear - 1;
        const postYear = mainYear + 1;
        let phase = 'none';
        if (kazoedoshi === entry.age - 1) phase = 'pre';
        else if (kazoedoshi === entry.age) phase = 'main';
        else if (kazoedoshi === entry.age + 1) phase = 'post';

        if (phase !== 'none') {
          currentStatus = { age: entry.age, major: entry.major, phase, year: refYear };
        }

        return {
          age: entry.age,
          major: entry.major,
          preYear,
          preWareki: formatSchoolWareki(preYear, 6),
          mainYear,
          mainWareki: formatSchoolWareki(mainYear, 6),
          postYear,
          postWareki: formatSchoolWareki(postYear, 6),
          phase,
          isPast: postYear < refYear
        };
      });
      return { items, currentStatus };
    }

    return {
      refYear,
      kazoedoshi,
      male: buildForGender(YAKUDOSHI_AGES.male),
      female: buildForGender(YAKUDOSHI_AGES.female)
    };
  }

  function evaluateYear(birthYear, cohort = 'standard', refYear = new Date().getFullYear()) {
    const year = clampYear(birthYear);
    const normCohort = normalizeCohort(cohort);
    const wareki = getWareki(year, normCohort === 'early' ? 2 : 6);
    const zodiac = getZodiac(year);
    const fullAge = refYear - year;
    const school = getSchoolMilestones(year, normCohort, refYear);
    const yakudoshi = getYakudoshi(year, refYear);

    return {
      year,
      cohort: normCohort,
      refYear,
      wareki,
      zodiac,
      fullAge,
      kazoedoshi: yakudoshi.kazoedoshi,
      school,
      yakudoshi
    };
  }

  function formatResumeText(snapshot, lang, t) {
    const lines = [];
    const isJa = lang === 'ja';
    const cohortLabel = snapshot.cohort === 'early' ? t.cohortEarly : t.cohortStandard;
    if (isJa) {
      lines.push(`${snapshot.year}年（${snapshot.wareki.labelJa}）生まれ｜${cohortLabel}（${snapshot.school.cohortYear}年度）`);
      lines.push(`干支：${snapshot.zodiac.ja}（${snapshot.zodiac.reading}）`);
    } else {
      lines.push(`Born ${snapshot.year} (${snapshot.wareki.labelEn}) | ${cohortLabel} (Cohort ${snapshot.school.cohortYear})`);
      lines.push(`Zodiac: ${snapshot.zodiac.en} (${snapshot.zodiac.ja})`);
    }
    const labels = {
      elem: t.schoolElem,
      jhs: t.schoolJhs,
      hs: t.schoolHs,
      uni: t.schoolUni,
      voc2: t.schoolVoc2
    };
    for (const row of snapshot.school.rows) {
      if (isJa) {
        lines.push(`${labels[row.id]}：${row.enterYear}年4月（${row.enterWareki.ja}）入学 ／ ${row.gradYear}年3月（${row.gradWareki.ja}）卒業`);
      } else {
        lines.push(`${labels[row.id]}: Enter Apr ${row.enterYear} (${row.enterWareki.en}) / Grad Mar ${row.gradYear} (${row.gradWareki.en})`);
      }
    }
    return lines.join('\n');
  }

  const api = {
    MIN_YEAR,
    MAX_YEAR,
    clampYear,
    normalizeCohort,
    getWareki,
    formatSchoolWareki,
    getZodiac,
    getSchoolMilestones,
    getYakudoshi,
    evaluateYear,
    formatResumeText
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.WarekiCalendar = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

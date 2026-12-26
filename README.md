# Japan Wareki, School & Yakudoshi Ruler (`jp-wareki-lens`)

**Region: Japan (`JP`, `data-region="JP"`)** · [Public Directory](https://peterkuo.github.io/webApps/)

A MUJI-inspired tactile offline ruler that aligns Japanese eras (**Showa / Heisei / Reiwa**), Western years (1926–2035), full & traditional **Kazoedoshi** age, Japanese **zodiac (干支)**, **Yakudoshi (厄年)** unlucky years, and **April-cohort school entry & graduation years** (including **早生まれ / Jan 1 – Apr 1** cohort toggle) with one-tap copy and link sharing.

> **Disclaimer**: Calculations run 100% locally in your browser for reference only and do not constitute official legal, tax, administrative, or religious advice. Based on the Japanese Era Act, School Education Act (Art. 17), Age Calculation Act, and standard Jan-1 Kazoedoshi reckoning.

## Features

- **Tactile Precision Ruler**: Drag horizontally, tap any tick, scroll, use keyboard arrows, or tap `−1` / `+1` and era jump chips (`Showa`, `Heisei`, `Reiwa`, `This Yr`).
- **April-Cohort Toggle**: Switch between standard (`Apr 2 – Dec 31`) and early-born (`Jan 1 – Apr 1 / 早生まれ`) to match Japanese academic year boundaries accurately.
- **Era Transition Clarity**: Explicitly displays boundary notes for 1926 (`Taisho 15 / Showa 1`), 1989 (`Showa 64 / Heisei 1`), and 2019 (`Heisei 31 / Reiwa 1`).
- **One-Tap Copy & Share**: Copy formatted resume school history or share a deep link (`#year=1990&cohort=standard`).
- **100% Offline & Private**: Zero external runtime dependencies, zero server uploads, full standalone `offline.html` (`Ctrl+S` / `⌘S`).

## Languages

This app is a **(A) Region-Locked Utility (`JP`)** supporting Japanese (`ja`) and English (`en`), falling back safely to English for other primary browser languages.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/jp-wareki-lens/`. The request excludes URL parameters, fragments, user input, and offline/local/downloaded usage.

## Updates and offline use

Browser tabs check for updates on open/reload. Installed Home Screen apps keep a separate manual cache (`? → Check for updates and install`). Download `offline.html` via `Ctrl+S`, `⌘S`, or **? → Download offline HTML** for a fixed standalone copy.

## Development

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/state-test.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)

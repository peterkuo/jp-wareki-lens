# jp-wareki-lens 專案規則

此為獨立的 GitHub Pages Web App「和暦・学歴・厄年スライダー（Japan Wareki, School & Yakudoshi Ruler）」。先讀共用庫 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案以繁體中文進行 AI 協作與交接，公開 README 與預設 HTML 使用英文／日文。

## (A) 類硬法規／硬格式地區限定標記
- **地區代碼（ISO 3166-1 alpha-2）**：`JP`（`data-region="JP"`）
- **分類依據**：綁定日本元号法、学校教育法（4月2日〜翌4月1日学年・早生まれ区分）、年齢計算ニ関スル法律與日本傳統数え年厄年基準。
- **語系豁免條款**：依 `webapp-kit/languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，產品內文 UI 僅提供目標國母語（`ja`）與英文（`en`），其餘瀏覽器首選語系安全回退至 `en`（`detectLanguage` 嚴守僅查首選語系規則）。公開清單用的 `tools/directory-names.json` 仍完整提供 18 語系簡短名稱並標註適用日本。
- **語言切換位置（R100）**：主頁頂列不常駐文字型語系選單，`#language` 收折於「？」說明對話框頂端設定區。
- **目前版號狀態**：`v001 · Beta`（尚未通過 5 角色黑盒假人驗貨轉正前維持 `Beta` 標記）。

## 本專案開發與驗證重點
- 每次修改交付檔後於預覽前執行 `node tools/prepare-preview.mjs`，再執行 `node --test tools/verify.mjs`、`node tools/state-test.mjs`，以及共用庫 `node ../webapp-kit/tools/stability-lint.mjs jp-wareki-lens` 與 `node ../webapp-kit/tools/stability-smoke.mjs jp-wareki-lens`。
- `calendar.js` 為純前端計算模組（1926–2035 年元号、干支、満年齢・数え年、4/2〜4/1 早生まれ学歴年次、男女厄年），無外部執行期 CDN 或後端依賴。
- 歷史單檔封存工具 `tools/history.mjs` 要求儲存呼叫僅能使用 `localStorage.getItem` / `setItem` / `removeItem`（不可在程式碼或註解中出現其他寫法）。

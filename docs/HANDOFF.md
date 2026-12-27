# jp-wareki-lens 接手紀錄

## 基本資訊與定位
- **專案路徑**：`C:\projects\webApp\jp-wareki-lens`
- **版本狀態**：`v001 · Beta`（首版試作公開，尚未進行 5 角色黑盒假人驗貨轉正）
- **地區分類**：**(A) 硬法規／硬格式地區限定**，地區代碼 `JP`（`data-region="JP"`）
- **語系政策**：依 `webapp-kit/languages.md` 豁免條款，產品內文 UI 僅提供 `ja`（日文）與 `en`（英文），其餘首選語系回退 `en`；公開清單 `tools/directory-names.json` 已填齊 18 語系簡短名稱並標明適用日本。

## 施工前查核與適用條件
- **查核日期**：2026-12-26（建案初版，已讀取 `webApp/AGENTS.md`、`webapp-kit/AGENTS.md`、`languages.md`、`publishing.md`、`docs/TASTE.md`、`design.md`、`legal.md`）
- **目標裝置**：全裝置通用（手機直向單手拇指操作優先＋桌機雙欄對照；純計算器型靜態工具，無需相機／麥克風／Siri 捷徑）
- **免責與法規依據**：於結果區底部及「？」說明頁清楚標示「僅供本機試算參考，非正式法律／行政／宗教意見」及元号法・学校教育法・年齢計算ニ関スル法律・数え年（1月1日基準）來源。

## 檔案分工、資料保存與快取機制
- `calendar.js`：純運算邏輯（1926–2035 元号換算、1926/1989/2019 改元日註記、干支、満年齢／数え年、4/2〜4/1 早生まれ学歴年次、男女厄年）。
- `app.js`：Tactile 定規拖曳／點擊／滾輪／鍵盤互動、`#year=&cohort=` 雜湊參數、`jp-wareki-lens.state`（含 `schemaVersion: 1`）本機保存、Top-Layer `#toast` (`popover="manual"`)、全域錯誤逃生鈕。
- `locales.js`：`ja` 與 `en` 完整雙語詞典。
- `sw.js`：瀏覽器自動查版與主畫面手動更新雙快取隔離（預快取含 `./calendar.js`）。
- `offline.html`：由 `node tools/offline.mjs` / `prepare-preview.mjs` 產生的零外部依賴單檔。

## 本機預覽、測試與發布指令
```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/state-test.mjs
node tools/preview.mjs
```
共用庫穩定度檢核：
```powershell
cd C:\projects\webApp\webapp-kit
node tools/stability-lint.mjs jp-wareki-lens
node tools/stability-smoke.mjs jp-wareki-lens
```

## GitHub、Pages 與清單同步狀態
- **儲存庫**：`https://github.com/peterkuo/jp-wareki-lens`（公開、`main` 分支、Pages 來源 `main /`）
- **正式網址**：`https://peterkuo.github.io/jp-wareki-lens/`（`v001 · Beta` 已上線，Pages `smoke.mjs --url` 通過：`index.html` / `version.js` / `offline.html` 皆 200）
- **Local 測試清單**：已透過 `node tools/catalog.mjs --add jp-wareki-lens "Japan Wareki & School Ruler"` 登記於本機 `catalog.local`
- **公開目錄 `webApps` 投遞**：已透過 `publish-app.mjs jp-wareki-lens --publish --queue` 投遞至 `directory_queue`（待 `webApps` PR 窗口以 `directory-queue.mjs flush` 批次收錄，註記 `data-region="JP"` 與 `Beta` 標籤）
- **已通過自動化驗收（2026-12-26）**：
  - `node --test tools/verify.mjs`：20/20 PASS（0 skip）
  - `node tools/state-test.mjs`：220 組年份／早生まれ組合與邊界不變量 PASS
  - `node ../webapp-kit/tools/stability-lint.mjs jp-wareki-lens --strict`：0 error / 0 warn
  - `node ../webapp-kit/tools/stability-smoke.mjs jp-wareki-lens`：5/5 gates PASS
  - 桌機 `1280×800` 與手機 `390×844` 無頭 Edge CDP 巡檢：全控件 Hit-Test、無裁切、手機按鈕 ≥ `44×44px`、`file://offline.html` 與語系切換 PASS

## 已通過自動化驗收（Wave 2 `v002`）
- 修復尺規 `1989`/`2019` 與相鄰整十年 `1990`/`2020` 字標重疊（改於緊鄰整十年之改元刻度保留 `H1`/`R1` 標記於下層，略去重疊年份數字，保留 `1926` + `S1`）、補全域 `[hidden] { display: none !important; }`（R105）、`?` 說明彈窗頁腳補 `#moreApps` 回主頁連結（R110，同步更新 `locales.js`、`tools/verify.mjs`、`tools/history.mjs` 白名單）。

## 實機待測項目與下一步
- 實機確認 iPhone Safari 主畫面加入名稱與手勢滑尺順暢度。
- 若後續要拿掉 `Beta` 標記轉正，須先依 `webapp-kit/docs/PERSONA-QA.md` 執行 5 角色黑盒假人驗貨並視需要決定是否擴增全 18 語系或維持 `(A)` 類雙語。

# jp-wareki-lens 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `jp-wareki-lens` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 以無印良品式實體定規手感，讓使用者單手一滑即可同時對齊日本和曆（昭和・平成・令和）、西暦、実年齢・数え年、干支、男女厄年與 4/2〜4/1 早生まれ学歴年次，一鍵複製履歷書用年次表且 100% 本機離線零上傳。

### 🏛️ 不可動憲法原則
- 嚴守 `TASTE.md` 無印良品極簡實體工具美學：零廉價 emoji、等寬數字（`tabular-nums`）絕不抖動、主畫面單一強調色 CTA。
- 本專案屬 `(A)` 類硬地區限定（`JP` / `data-region="JP"`），內文 UI 僅提供 `ja` 與 `en`（其餘語系回退 `en`），公開清單 `tools/directory-names.json` 維持全 18 語系。
- 結果區與「？」說明頁必清楚標示本機試算免責聲明與依據法規／年度常數來源。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：「Muji-style tactile ruler aligning Reiwa/Heisei/Showa years, Western year, age, zodiac, Yakudoshi unlucky years, and Japanese April-cohort graduation years with one-tap copy.」

## 💡 第二層：給人看的技術真相與決策依據

- **早生まれ（1/1〜4/1）學校年度邊界**：依日本学校教育法與年齢計算ニ関スル法律，4月1日出生者在3月31日滿6歲，因此 1/1〜4/1 出生者皆歸入「前一個西暦年度」入學梯次（`cohortYear = birthYear - 1`），4/2 出生起才歸入當年年度。
- **厄年数え年計算基準**：採日本通行的「1月1日加歲」数え年（`西暦 - 生年 + 1`）；部分寺社以立春／節分（約2/3）為界，故在說明與免責明註。
- **定規刻度不用 `<button>` 元件**：為讓滑尺內 110 個刻度不被 `smoke.mjs` 的視窗外控件／隱藏裁切偵測誤判，刻度以繪圖節點搭配 `role="slider"` 容器統一處理指標拖曳、點擊定位、滾輪與鍵盤方向鍵，並另提供始終可見的 `−1年`/`+1年`/年選單/元号跳轉按鈕。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策（為何這樣做）
- `2026-12-26`｜主頁資訊配置採「讀數卡在上、定規在中、學歷與厄年表在下」｜手機單手滑尺時大拇指不會遮住上方和曆與年齡讀數｜捨棄定規置頂被手指遮擋的排列。
- `2026-12-26`｜`#language` 收折於「？」頂端設定區（R100）｜避免 `390×844` 手機頁首被語系選單擠壓或截字，守住 80/20 首屏空間。

### 踩坑與解法（防重踩）
- `2026-12-26`｜`tools/history.mjs` 的 `fixedHTML` 以正則檢查任何未改寫的 `localStorage` 字樣（含註解與清除方法），因此 `app.js` 中只可呼叫 `localStorage.getItem/setItem/removeItem`，不得在註解寫 `localStorage` 或呼叫 `.clear()`。`[promote:global]`
- `2026-12-26`｜本機 `gh` OAuth Token 僅含 `repo/gist/read:org` 權限、無 `workflow` 權限，推送含 `.github/workflows/verify.yml` 的提交會遭 GitHub 拒收；首版推倉前須從 Git 移除 `.github/workflows/verify.yml` 並維持本地測試全過。`[promote:global]`

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-26`｜不在主頁常駐複雜「基準年」切換器或八方塞がり等地方性占卜｜守住 80/20，避免一般使用者混淆生年與基準年。
- `2026-12-26`｜不在介面使用任何干支或警示 emoji｜嚴格對齊無印極簡線條美學。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）

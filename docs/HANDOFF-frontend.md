# 交接：八字網站前台頁面重做（給 Antigravity）

2026-12-13 從 Claude Code 交接。這份文件說明：專案現在做到哪、要重做什麼、參考哪些網站、哪些程式不能動、怎麼驗收。
專案的完整規則在根目錄 `CLAUDE.md`，動手前先讀一遍；本文件和它衝突時，以 `CLAUDE.md` 的「Hard rules」為準。

---

## 1. 專案一句話

**Eastern Rhythm**：給海外華人用的八字網站。輸入出生資料 → 程式排出八字命盤 → 顯示命盤、五行、每天穿什麼顏色和宜忌 → AI 寫本週解讀 → 可訂閱每週和每日郵件。

- 語言只有兩種：**繁體中文**（`/zh-Hant`）和 **English**（`/en`）。**不做簡體。**
- 手機優先，桌面也要好看。
- 倉庫：`ouyowu/eastern-rhythm`。技術棧：Next.js 16.5（App Router）、React 19、TypeScript、pnpm、Vercel、Neon Postgres、Resend。

## 2. 從哪個分支開始

最新程式在分支 **`claude/busy-shannon-1zdmhl`**，比 `main` 多 3 個提交，還沒合併：

| 提交 | 內容 | 這次怎麼處理 |
|---|---|---|
| `9e813dc` | 淺色彩色外觀（五行色塊、發光表單） | **外觀被否決**，可以整個換掉 |
| `6881145` | 首頁 / 結果頁的 3D 旋轉卡片環（純 CSS） | 外觀被否決；「旋轉的八字卡片」這個**想法要保留**，重做得更好 |
| `bf608d0` | 每日穿衣顏色和宜忌（計算 + 7 天卡片 + 每日郵件） | **計算和郵件要保留**；7 天卡片的外觀可以重做 |

在這個分支上開新分支工作即可（例如 `frontend-redesign`）。

## 3. 這次的任務

**重做前台所有頁面的視覺和動效**，讓它看起來像第 5 節那些國外素材網站的水準。功能和資料流不變。

要重做的頁面：

1. 首頁（標題 + 出生資料表單）：`app/[lang]/page.tsx` 沒有 `?date=` 時
2. 結果頁（同一個檔案，有 `?date=` 時）：四柱、五行、大運、7 天穿衣與宜忌、本週解讀卡、訂閱表單
3. 訂閱流程的小頁面：`subscribed/`、`confirm/`、`unsubscribe/`
4. 法律頁：`privacy/`、`terms/`（內容不改，只改外觀）
5. 郵件（可選）：`src/email/*.ts` 的外觀。郵件只能用 table 和 inline style，不能用 CSS 動畫

## 4. 使用者說過什麼（最重要，請照這個方向）

按時間順序，使用者對前兩版的意見：

1. **第一版：黑底 + 金字 + 襯線字**（素材庫文件原本建議的「墨黑、宣紙、金、朱砂」配色）
   → 使用者：「一個黑底兒，一個金字兒，AI 味特別濃，而且特別醜。」**不要再用黑金配色。**
2. **第二版：淺色底 + 五行粉彩色塊 + CSS 漂浮動畫 + 轉動的光環**
   → 使用者：「很難看很醜，那些國外網站的精髓，你一點都沒有學到。」
3. 使用者想要的：
   - 「抄一下他們那種**彩色的版面**，然後會有**動畫運動**的這種版面來做。」
   - 指著 Awesmos 的 Counter Rings、Domino Run、Season Dial 這類組件說：「很多元素**可以轉來轉去**，你可以把八字和五行做成這種動畫的效果，像這種**彩色的一個物體上面寫著八字**的那種樣式，然後客人選擇以後可以有那種**動態的效果**。」
   - 每天的穿衣顏色、宜忌，「也要以這種**動畫的旋轉的或者自動的**動畫效果排列出來。」

**前兩版失敗的原因（Claude Code 自己的檢討）：**

- 只用了 CSS 漸層和文字，**沒有真正的圖像**。那些網站的質感來自高品質的圖片、3D 渲染、玻璃 / 金屬材質、真實光影。
- 它們的旋轉、堆疊效果多數是 **WebGL / 3D 函式庫**做的，CSS 3D 只能模仿形狀，質感差很遠。
- 沒有先做視覺稿給使用者確認，直接寫程式。

**建議做法：**

- 先出 1 到 2 張首頁和結果頁的視覺稿（可以用 Nano Banana 生圖，或在 Antigravity 裡先做靜態頁），**給使用者看過、同意了再寫完整程式**。
- 八字的八個字、五行，做成有材質的 3D 物件（玻璃、陶瓷、琺瑯、金屬片都可以），可以考慮 three.js / react-three-fiber，或直接用生成的高品質圖片加上動效。
- 動效要有目的：揭曉命盤、切換日期、選擇時給回饋。不要到處都在動。

## 5. 參考網站

### 5.1 九個 UI 素材站（使用者的「UI 素材庫」文件，2026-12-11 整理）

| 站點 | 內容 | 技術 | 免費 / 授權 |
|---|---|---|---|
| [beUI](https://beui.dev) | 243 個 React 動效組件、AI Agent 組件、圖表、微互動、音效 | React、Tailwind、motion、shadcn 註冊表 | 免費庫可用，MIT（保留版權聲明）；Pro 終身 $249 |
| [OriginKit](https://www.originkit.dev) | 873 個創意組件 + 92 個頁面區塊（Hero 71 個） | React / Framer | 免費每天可複製 3 個組件 + 3 個區塊；**沒寫明許可證，商用前看條款** |
| [Transitions.dev](https://transitions.dev) | 48+ 個 UI 過渡動效（卡片縮放、彈窗、Tabs、數字翻滾、文字切換） | HTML/CSS、React | 核心 MIT；`npx transitions-dev add --free` |
| [Bencho](https://bencho.dev) | 可互動區塊：Radar、Dot globe、**Flap board**（翻牌）、Card stack、Confetti | React | 免費塊 MIT；Pro €99/年 |
| [Awesmos](https://awesmos.com) | 150 個高級動效組件（畫廊、WebGL、3D、粒子）+ 42 個 Hero | React | 15 個免費；Pro $39 起，一次性 |
| [OrbUI](https://orbui.dev) | 113 個 AI 產品動效組件（流式文字、思考、語音光球） | React 18+、Tailwind v4、motion | 20 個免費；Pro $19 終身 |
| [affectUI](https://www.affectui.com) | 約 130 個組件 + 整頁模板，Tilt Card、Gradient Text、Number Ticker | 單檔 React，無依賴 | 75 個免費，MIT |
| [BoardUI](https://www.boardui.com) | 儀表板設計系統，含 Radar Chart 圖表卡 | React 19、Tailwind v4、Recharts | Starter MIT |
| [HorizonX](https://horizonx.so) | Shader 動態背景、紋理、電影感 Hero | React / HTML | **只能訂閱**，先不買 |

### 5.2 使用者特別指出的效果（Awesmos 組件庫頁 <https://awesmos.com/?library=components>）

- **Counter Rings**：兩圈圖片卡片反向旋轉 → 適合「八個字環繞旋轉」
- **Domino Run**：卡片像骨牌一樣斜排推過去 → 適合「7 天穿衣與宜忌」
- **Season Dial**：半圓錶盤刻度 → 適合大運（每 10 年一步）或 12 個月
- **Pendulum Arc**、**Zipper**、**Fluted Glass**、**Page Curl**、**Circle Wipe Gallery**

**注意：這幾個在截圖上都標著 PRO（付費）。** 只能借鑒效果自己實作；要直接用它們的原始碼，必須先問使用者是否購買。

### 5.3 素材庫文件給八字站挑的組件（可直接用免費版）

| 用在哪 | 素材 |
|---|---|
| 首屏背景 | Awesmos 的 Stellar Disc、Warp Starfield（免費）；OriginKit 的 Cosmic Orb、Particle Saturn |
| 標題 | OrbUI 的 [Text Shimmer](https://orbui.dev/components/text-shimmer) |
| 出生日期 | beUI 的 [Wheel Picker](https://beui.dev/components/motion/wheel-picker)（手機上滾輪選年月日時） |
| 性別切換 | Transitions.dev 的 Tabs sliding、Toggle |
| 排盤等待 | OrbUI 的 [Agent Steps](https://orbui.dev/components/agent-steps)、[Thinking](https://orbui.dev/components/thinking) |
| 四柱揭曉 | Bencho 的 [Flap board](https://bencho.dev/blocks/flap-board)（翻牌翻出八個字，**先確認是否免費**） |
| 五行數值 | Transitions.dev 的 Number pop-in、OrbUI 的 Animated Number |
| 五行雷達圖 | BoardUI 的 [Radar Chart](https://www.boardui.com/components/radar-chart-card)，或開源 Recharts |
| 解讀卡片 | Awesmos 的 Card Fan、Swipe Card Stack（免費）；每日運勢做成可滑動卡片 |
| 大運 | Transitions.dev 的 Accordion、Tabs sliding |
| 卡片懸停 | Transitions.dev 的 3D tilt、affectUI 的 [Tilt Card](https://www.affectui.com/motion/tilt-card) |
| 付費解讀 | OriginKit 的 Pricing 區塊（**付款功能還沒做，見第 8 節**） |

### 5.4 設計技能（X 帖子 @hgg1668，2026-12-10 列出的 11 個 Gemini / Antigravity 設計技能）

- ① **gemini-frontend-design**：`agy plugin install https://github.com/google-gemini/demolab`。**建議先裝**，讓頁面少一點模板味。
- ② **design-md**：`npx skills add https://github.com/google-labs-code/stitch-skills --skill design-md`。先為本站寫一份 `DESIGN.md`（配色、字體、圓角、動效時長），之後每頁都照它做。
- ⑤ **enhance-prompt**：`npx skills add https://github.com/google-labs-code/stitch-skills --skill enhance-prompt`。
- ⑥ **modern-web-guidance**：`npx modern-web-guidance@latest install`，或在 Antigravity 的 Customizations 打開。動效優先用原生 CSS（view transitions、scroll-driven animation）。
- ⑦ a11y-debugging（Chrome DevTools MCP），上線前檢查對比度和鍵盤操作。
- ⑧ Nano Banana 生圖指南：可用來生成五行、干支的材質圖。
- 原帖：<https://x.com/hgg1668/status/2130924476132941892>。③ Atmospheric Glass 的倉庫、④ extract-design-md 和 ⑦ 的安裝命令都還沒核對過。

### 5.5 素材使用規則

1. 先只用免費或 MIT 素材。**付費組件要先問使用者，不要自己註冊帳號或付款。**
2. 複製來的組件放在 `components/vendor/<來源站>/`，檔案開頭註明來源網址和授權；MIT 聲明彙總到根目錄 `THIRD_PARTY_LICENSES.md`。
3. WebGL、粒子、影片類組件用 `next/dynamic` 延遲載入並關閉 SSR。手機上和系統「減少動態效果」設定下，改顯示靜態圖。
4. 首屏只放一個重動效，Lighthouse 效能分保持在 90 左右。
5. 各家組件的顏色、圓角、動效時長統一換成本站的設計 token，不要看起來像拼湊的。

## 6. 和素材庫文件不一樣的地方（以這裡為準）

素材庫文件寫於專案規則確定之前，以下幾點已經變了：

| 素材庫文件寫的 | 現在的決定 |
|---|---|
| 墨黑 + 宣紙 + 金 + 朱砂配色，Noto Serif SC 宋體 | **配色被使用者否決**。字體如果用中文襯線，要用**繁體的 Noto Serif TC**，不是 SC |
| 表單有「姓名」 | **不要加姓名**。生日資料是個人資料，只存必要的（`CLAUDE.md`：store the minimum） |
| 公曆 / 農曆切換 | 目前只支援公曆輸入。要加農曆輸入，換算必須用 `lunar-javascript`，不能自己寫 |
| 十神、**神煞**卡片 | 十神有。**神煞引擎沒算**，而且要使用者先選流派，不能在前端自己編 |
| 「排盤等待」步驟動畫 | 排盤在伺服器上幾毫秒就算完，**沒有真的等待**。可以做揭曉動畫，但不要假裝在計算 |
| 保存命盤圖 | 還沒做，可以做（純前端截圖即可，不要上傳資料） |
| 付費詳批兩檔價格 | **付款服務商還沒定**（Paddle、Amazon Pay 不收命理類），只能顯示「即將開放」，按鈕保持 disabled |
| 新建專案、`create-next-app` | **不要新建**，在現有倉庫裡改 |
| Tailwind v4 + shadcn + motion | 現有專案是純 CSS（`app/[lang]/globals.css`），沒有 Tailwind。**可以加**，但要說明新增了哪些依賴 |

## 7. 程式地圖：哪些可以改、哪些不能動

### 可以自由重寫（純外觀）

| 檔案 | 現在的作用 | 注意 |
|---|---|---|
| `app/[lang]/globals.css` | 全部樣式 | 可整個換掉或改成 Tailwind |
| `app/[lang]/page.tsx` 的 JSX | 首頁和結果頁 | 保留資料流：`compute()`、`getReader("page")`、`<Suspense>` 包住 `WeeklyReading`、`SubscribeForm` |
| `app/[lang]/Ring.tsx` | 旋轉的八字卡片環 | 可整個重做 |
| `app/[lang]/ElementRadar.tsx` | 五行雷達圖（伺服器端 SVG） | 可換成圖表庫；`EL_KEY`、`ORDER` 被其他檔案引用 |
| `app/[lang]/DailyDeck.tsx` | 7 天穿衣與宜忌卡片 | 外觀可重做；資料來自 `dailyGuide()`，不要改計算 |
| `app/[lang]/ReadingCard.tsx` | 本週解讀卡 | **免費版沒解鎖的內容不能送到瀏覽器**（只在伺服器端切掉，不能用 CSS 隱藏） |
| `app/[lang]/SubscribeForm.tsx` | 訂閱表單 | 欄位名稱不能改：`email`、`daily`、`agree`、隱藏的出生欄位和 `tz`（含那行填時區的 script）。18 歲 / 同意條款的勾選必須保留且 required |
| `app/[lang]/layout.tsx` | 外框、頁尾 | **必須保留** `referrer: "no-referrer"`（網址裡有出生資料）和頁尾的隱私政策 / 使用條款連結 |
| `LegalPage.tsx`、`TokenPage.tsx`、`subscribed/`、`confirm/`、`unsubscribe/`、`privacy/`、`terms/` | 小頁面 | 只改外觀；確認和取消訂閱必須是**按鈕送出 POST**，不能點連結就生效 |
| `app/[lang]/preview/page.tsx` | 開發用預覽（解讀卡免費版 / 完整版、郵件） | 只在開發模式開，正式環境 404 |

### 不能動（邏輯和規則）

- `src/engine/`：排盤、真太陽時、流日、每日穿衣與宜忌。**命理事實只能由程式算，不能由 AI 或前端寫死。**
- `src/reading/`：AI 解讀的提示詞、驗證、快取、限流。
- `src/subscribe/`、`src/db/`、`db/schema.sql`、`app/api/`、`app/[lang]/actions.ts`、`proxy.ts`、`src/birth.ts`。
- `src/legal/content.ts`：隱私政策和條款的文字，描述的是程式真正做的事。外觀可以改，**內容只有在資料處理方式改變時才改**，而且要在同一個提交裡改。
- `src/i18n/index.ts`：可以**新增**字串（兩種語言都要加），不要刪除或改名現有的 key（測試和郵件用到）。

### 頁面能拿到的資料

```ts
// src/engine/chart.ts
chart.pillars.year / month / day / hour   // hour 在不知道出生時間時是 null（此時任何地方都不能顯示時柱）
  .ganzhi .stem .branch                   // 例如 "癸酉"、"癸"、"酉"
  .stemElement .branchElement             // "木" | "火" | "土" | "金" | "水"
  .stemTenGod                             // 十神（日柱是 null，它就是日主）；顯示時用 tenGod(x, lang)
  .hiddenStems .hiddenTenGods             // 藏干和藏干十神
chart.dayMaster                           // { stem, element }
chart.fiveElementCounts                   // { 木: 1, 火: 0, 土: 3, 金: 2, 水: 2 }
chart.luckPillars                         // [{ ganzhi, startYear, startAge }]，大運
chart.meta.trueSolarTime / solarCorrectionMinutes / ambiguous / birthTimeKnown

// src/engine/daily.ts：dailyGuide(chart, todayIn(timeZone), 7)
{ date, ganzhi, dayElement, wear /* 穿哪個五行的顏色 */, good[], avoid[] /* 活動 key */,
  allAvoid /* 通書：諸事不宜 */, clash /* 和日支相沖的放慢日 */ }
// 顯示用字串：t.colors[wear]、t.activities[key]、t.good / t.avoid / t.clashDay / t.allAvoid

// src/reading/validate.ts：WeeklyReading（本週 AI 解讀）
{ headline, hook, actions: [{ category, text }], calendar: [{ date, title }] }
```

現有的五行配色（`globals.css` 的 `[data-el]`）：木綠、火紅、土黃、金藍紫、水藍。這組顏色可以重新設計，但**每個五行要有固定的顏色**，因為穿衣顏色功能要用它。

## 8. 還沒決定的事（不要自己決定）

- 身強 / 身弱、喜用神用哪個流派（使用者還沒選）
- 付款服務商（Stripe、Lemon Squeezy 要先書面確認收不收命理類）
- 神煞要不要做、用哪個流派
- 條款的準據法（使用者說「我住的地方」，國家還沒給）
- 正式網站目前讀不到 `ANTHROPIC_API_KEY`，結果頁會顯示「本週解讀稍後提供」。這是部署設定問題，跟前台無關，前台要能正常處理這個狀態

## 9. 開發和驗收

```bash
pnpm install
pnpm dev                 # http://localhost:3000/zh-Hant
pnpm typecheck
pnpm test                # 目前 60 個測試，必須全部通過
pnpm build
```

測試用網址（不需要任何金鑰或資料庫）：

- 首頁：`/zh-Hant`、`/en`
- 結果頁：`/zh-Hant?date=1994-08-15&time=14:22&city=taipei&gender=female`
- 不知道出生時間：`/zh-Hant?date=1994-08-15&unknownTime=on&city=taipei&gender=female`（不能出現時柱）
- 解讀卡和郵件預覽：`/zh-Hant/preview`（只在 `pnpm dev` 下可開）

完成前逐項檢查：

- [ ] 手機寬度 390px 和桌面 1280px 都截圖給使用者看；手機上不能左右捲動
- [ ] 淺色和深色模式都看過（或者只做一種，但要先問使用者）
- [ ] 系統開啟「減少動態效果」時，所有動畫停止，內容一次顯示完整
- [ ] 繁體中文和 English 兩種語言都看過；畫面上沒有簡體字
- [ ] 不知道出生時間時，沒有任何地方顯示時柱
- [ ] 旋轉、3D 的裝飾元素加 `aria-hidden`，同樣的資訊在頁面上另有可讀的文字
- [ ] 文字對比度達到 WCAG AA；按鈕可以用鍵盤操作
- [ ] Lighthouse 手機效能分約 90
- [ ] `pnpm typecheck`、`pnpm test`、`pnpm build` 全部通過
- [ ] 新增的依賴、複製來的組件都記錄在 `THIRD_PARTY_LICENSES.md`
- [ ] 只改了第 7 節「可以自由重寫」的檔案，或者有說明為什麼要改其他檔案

## 10. 使用者的工作原則（所有專案通用）

1. 不確定目標就直接問，嚴禁亂改。不改需求以外的程式、設定和檔案。
2. 產生的檔案放進專案約定的目錄，臨時檔案用完即刪。
3. 先找成熟的開源方案來改，不要硬寫；提交說明裡寫明參考了什麼。
4. 用最小、最直接的程式解決，不加多餘的設定。
5. 不要迎合：有風險、有更好的做法，直接說。沒驗證過的結果就說沒驗證過。

---

## 附：可以直接貼給 Antigravity 的提示詞

```
這是一個已經在運作的 Next.js 專案（八字網站 Eastern Rhythm），不要新建專案。
請先切到分支 claude/busy-shannon-1zdmhl，再從它開一個新分支 frontend-redesign。

動手前先完整讀兩份文件：
1. docs/HANDOFF-frontend.md：這次的任務、使用者的意見、參考網站、哪些檔案能改、驗收清單
2. CLAUDE.md：專案的硬規則

任務：重做前台所有頁面的視覺和動效，參考 HANDOFF 第 5 節的國外素材網站，
做出彩色、有質感、會旋轉和互動的版面。八字的八個字和五行要做成有材質的彩色物件，
可以旋轉；選擇以後有動態效果；每天的穿衣顏色和宜忌也用旋轉或自動播放的動畫排列。
不要用黑底金字，也不要只用 CSS 漸層色塊（前兩版就是這樣被否決的）。

步驟：
1. 先裝 gemini-frontend-design 技能，為本站寫一份 DESIGN.md。
2. 先做首頁和結果頁的視覺稿或靜態頁，截圖給我看，我同意之後再做完整程式。
3. 只改 HANDOFF 第 7 節「可以自由重寫」的檔案；排盤、驗證、訂閱、法律文字不要動。
4. 付費組件先問我，不要自己購買或註冊。
5. 完成後照 HANDOFF 第 9 節的清單逐項檢查，並給我手機和電腦的截圖。
```

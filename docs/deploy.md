# 部署指南

目標：把網站放上 Vercel、資料庫用 Neon、寄信用 Resend，每週一的郵件由 GitHub Actions 每小時觸發。
每一步都要你登入自己的帳號操作；做完第 8 步，用 `pnpm check:deploy` 一次檢查全部設定。

標 ⚠️ 的地方是我沒能對照官方文件核實的（寫這份指南時連不上 vercel.com），請自己確認。

## 0. 先準備

- **一個網域**（例如 `eastern-rhythm.com`）。寄信必須用你自己的網域，在網域商那裡要能改 DNS。
- **一個收信地址（郵寄地址）**。美國反垃圾郵件法（CAN-SPAM）要求每封商業郵件都寫實體郵寄地址，它會出現在每封信底部。
  不想公開住家地址，可以用郵政信箱（PO Box）或虛擬信箱服務。
- **程式碼要在 `main` 上**（已經合併）。Vercel 從 `main` 部署正式站，每週郵件的 GitHub 定時工作流程也只在預設分支上執行。
  以後的改動一樣要合併進 `main` 才會上線。

## 1. Vercel：建立專案

1. 到 vercel.com，用 GitHub 帳號登入。
2. **Add New… → Project**，在清單裡找到 `ouyowu/eastern-rhythm`，點 **Import**。
3. Framework 會自動認出 Next.js，其他保持預設，點 **Deploy**。
   第一次部署會成功，但訂閱、法律頁面要等下面的設定做完才能正常運作。

⚠️ **方案**：Vercel 的免費 Hobby 方案據我所知只限個人、非商業用途；開始收費（或有商業性質）就該升級 Pro（每月約 US$20）。請看 Vercel 的 Fair Use Guidelines 確認。
⚠️ 每週郵件的函式設定了最長執行 300 秒（`app/api/cron/weekly/route.ts`）。請確認你的方案允許這個長度；不允許的話跟我說，我把每批人數調小。

## 2. Neon：資料庫

1. 在 Vercel 專案頁 → **Storage** → **Create Database** → 選 **Neon**，照指示建立並連到這個專案。
   這一步會自動把 `DATABASE_URL` 加進專案的環境變數。
2. 建表：打開 Neon 主控台（從 Vercel 的 Storage 頁可以直接點進去）→ **SQL Editor**。
3. 把 `db/schema.sql` 的全部內容貼進去，按 **Run**。
   這個檔案可以重複執行；以後我改了資料表，你再跑一次就好。

## 3. 綁定網域

1. Vercel 專案 → **Settings → Domains**，輸入你的網域，按 **Add**。
2. 照畫面提示到網域商那裡加 DNS 記錄（通常是一筆 A 記錄或 CNAME），等它顯示 **Valid Configuration**。
3. 之後網站就是 `https://你的網域`，這也是第 6 步 `SITE_URL` 要填的值。

## 4. Resend：寄信

1. 到 resend.com 註冊。
2. **Domains → Add Domain**，輸入你的網域。建議用子網域，例如 `mail.你的網域`，跟網站分開比較不會互相影響。
3. Resend 會列出幾筆 DNS 記錄（SPF、DKIM，建議也加 DMARC），到網域商那裡逐筆加上，回 Resend 按 **Verify**，等狀態變 **Verified**。
4. 在這個網域的設定裡，**把 Open tracking 和 Click tracking 都關掉**。隱私政策寫了「不追蹤開信和點擊」，要說到做到。
5. **API Keys → Create API Key**。
   - 權限選 **Full access**：檢查腳本要讀網域狀態。只給 Sending access 也能寄信，但第 8 步檢查網域那一項會失敗，其他照常。
   - 建好當場複製，頁面關掉就看不到了。

## 5. 產生 CRON_SECRET

一串夠長的隨機字串，用來保護每週寄信的網址。在自己電腦的終端機執行：

```bash
openssl rand -hex 32
```

複製輸出結果，第 6、7 步都要用到同一串。

## 6. Vercel：環境變數

Vercel 專案 → **Settings → Environment Variables**，環境勾 **Production**，逐一加入：

| 名稱 | 填什麼 |
|---|---|
| `SITE_URL` | `https://你的網域`（結尾不要斜線） |
| `RESEND_API_KEY` | 第 4 步的 Resend 金鑰 |
| `EMAIL_FROM` | `Eastern Rhythm <hello@mail.你的網域>`，網域要跟 Resend 驗證過的一致 |
| `POSTAL_ADDRESS` | 第 0 步的郵寄地址，一行寫完 |
| `CRON_SECRET` | 第 5 步的隨機字串 |
| `OPERATOR_NAME` | 你的名字（會寫在隱私政策和條款裡） |
| `CONTACT_EMAIL` | 收隱私問題的信箱 |
| `GOVERNING_LAW` | 準據法，例如 `Taiwan` 或 `the State of California, USA` |
| `DATABASE_URL` | 第 2 步已自動加好，不用動 |
| `ANTHROPIC_API_KEY` | Anthropic Console 的金鑰，建議專門給網站建一把；打開 Sensitive。先接好資料庫再加（見第 10 步） |

加完之後要**重新部署**才會生效：**Deployments** → 最新一筆右邊的 **⋯** → **Redeploy**。

## 7. GitHub：每週郵件的觸發器

1. GitHub 上的 `ouyowu/eastern-rhythm` → **Settings → Secrets and variables → Actions → New repository secret**。
2. 加兩個：
   - `SITE_URL`：跟第 6 步一樣。
   - `CRON_SECRET`：跟第 6 步**同一串**。
3. 確認第 0 步已經合併到 `main`。工作流程檔 `.github/workflows/weekly-email.yml` 和 `daily-email.yml`（每日郵件，每小時跑一次）要在 `main` 上才會定時執行。兩個用同樣的兩個密鑰。

## 8. 檢查全部設定

在自己電腦上（需要 Node 22 和 pnpm）：

```bash
git clone https://github.com/ouyowu/eastern-rhythm.git
```

```bash
cd eastern-rhythm && pnpm install
```

```bash
npx vercel link
```

```bash
npx vercel env pull .env.local --environment=production
```

```bash
pnpm check:deploy
```

- `.env.local` 不會被提交（`.gitignore` 已排除），但它含有所有金鑰，檢查完可以刪掉。
- ⚠️ 在 Vercel 標成 **Sensitive** 的變數，據我所知拉下來會是空值，檢查腳本會把它們列為「missing」。這種情況不代表設定有錯，在 Vercel 頁面上確認有值就好。

檢查腳本只讀不寫，不會寄信，也不會啟動每週工作。它會檢查：

- 必要設定是否齊全。
- 三張資料表是否已建立。
- `EMAIL_FROM` 的網域在 Resend 是否已驗證。
- 網站首頁和法律頁面能否打開。
- 每週工作的網址是否會拒絕沒帶密碼的請求。
- 有 Claude 金鑰的話，金鑰是否有效（只列模型，不花錢）。

## 9. 自己走一遍

1. 用手機打開網站，填自己的生日，看命盤是否正確。
2. 切換繁體 / English。
3. 用自己的信箱訂閱 → 收確認信 → 點確認。收不到先看垃圾郵件匣，再看 Resend 的 **Logs**。
4. 打開確認信底部的連結，看隱私政策和條款。
5. 取消訂閱，確認資料被刪掉：在 Neon 的 SQL Editor 執行 `SELECT count(*) FROM subscribers;`。
6. GitHub → **Actions → weekly-email → Run workflow**，手動跑一次。
   在接上模型之前，它會回傳 `"noModel": true`，這是正常的：沒有通過檢查的解讀，就不寄信。
7. 訂閱時勾選每日郵件，再到 **Actions → daily-email → Run workflow** 手動跑一次。每日郵件不用模型，當地早上 7 點以後就會寄出。
   注意 Resend 免費方案每天最多 100 封、每月 3000 封：每日郵件的訂閱者超過大約 90 人，就要升級付費方案。

## 10. 接上模型

程式已經接好（`src/reading/provider.ts`）：結果頁用 Haiku，每週郵件用 Opus。沒有金鑰時兩者都不生成，網站照常運作。

1. 在 Vercel 加 `ANTHROPIC_API_KEY`，重新部署。
2. 在 Anthropic Console 的 **Limits** 設每月花費上限。
   估算（依 2026-12 的評測）：結果頁每篇約 US$0.0016，每天最多 1000 篇新解讀（`src/reading/cache.ts` 的 `GLOBAL_PER_DAY`），即每天最多約 US$1.6；每週郵件每位訂閱者每週約 US$0.047。
3. 再跑一次 `pnpm check:deploy`，然後才開放訂閱。

## 之後要改設定

- 改了環境變數 → 都要 Redeploy。
- 改了 `db/schema.sql` → 到 Neon SQL Editor 再跑一次（每日郵件加了兩個欄位，更新這版之後要跑一次）。
- 換寄信網域 → 改 `EMAIL_FROM`，並在 Resend 重新驗證。

# 應注意事項

使用與維護這個記帳網站時，請特別留意下面幾件事。技術背景見 [系統架構](architecture.md)。

## 免費方案沒有可下載的自動備份

這個 Supabase 專案目前使用**免費方案**。免費方案**不會**提供可下載的每日備份檔。資料雖然還在雲端，但若發生誤刪、專案被移除、或帳號出問題，沒有一份現成的備份可以按按鈕還原。

需要備份時，請自己匯出，例如：

### 用介面匯出 CSV（適合偶爾備份）

1. 打開 [Supabase Dashboard](https://supabase.com/dashboard) 並進入此專案。
2. 到 Table Editor，分別打開 `transactions`、`recurring_items`、`stock_trades`、`stock_prices`、`trips`、`entry_templates`、`split_members`（以及若有需要的 `categories`、`payment_methods`）。
3. 用匯出功能存成 CSV，放到你自己的安全位置。

CSV 適合閱讀與試算表，但還原時要自己處理欄位與 UUID。固定項目與股票交易請一併匯出，不要只存記帳明細。

### 用網站內建的備份（v8 起）

登入後到「總覽」分頁最下方的「備份」：

- **下載全部紀錄（CSV）**：一個資料列一行，適合用試算表看。
- **下載完整備份（JSON）**：包含全部 10 張資料表（記帳、分類、付款方式、對象、固定項目、股票交易、現價、旅行、常用、分攤名單），適合留存。

檔案含有你的真實帳務，請放在私人位置，不要提交到 GitHub。

### 用 `pg_dump`（較完整）

在專案 Settings → Database 取得連線字串（請用可以執行維護指令的連線方式，例如 session 模式；密碼不要寫進這個倉庫或截圖）。本機有安裝 PostgreSQL 用戶端時，概念上是：

```bash
pg_dump --no-owner --no-acl \
  --table=public.transactions \
  --table=public.recurring_items \
  --table=public.stock_trades \
  --table=public.stock_prices \
  --table=public.trips \
  --table=public.entry_templates \
  --table=public.split_members \
  --table=public.categories \
  --table=public.payment_methods \
  --table=public.people \
  "$DATABASE_URL" > accounting-backup.sql
```

也可以不加 `--table` 備份整個 `public` schema。檔案含有你的真實帳務，請放在私人位置，不要提交到 GitHub。

還原前建議先在空白專案演練，並確認 RLS 與擁有者 UUID 仍然正確。

## 免費專案久未使用會暫停

免費專案若超過一段時間沒有活動（官方文件目前以約一週為準，實際天數以 [Supabase 方案說明](https://supabase.com/docs/guides/platform/billing-on-free-plan) 為準），可能會被暫停。暫停後，網站還打得開，但登入或讀取資料會失敗。

到 Dashboard 把專案恢復後通常即可再用。若只是偶爾記帳，建議隔幾天打開一次網站，或在需要時記得先到後台喚醒專案。升級付費方案後就不會因閒置而暫停。

## 註冊已關閉，只有一個帳號

Authentication 設定已關閉公開註冊，頁面上也沒有「註冊」按鈕。這是刻意的：RLS 只允許一個擁有者帳號存取資料。

請不要在後台隨意打開註冊，也不要再建立第二個一般使用者後就以為他能記帳——沒有把 RLS 改成該使用者的 UUID 之前，他會什麼都看不到（這也是保護資料的方式）。

忘記密碼時，請用你能掌握的信箱走 Supabase 的重設流程，或在 Dashboard 的 Authentication 裡重設。不要把密碼寫進倉庫、議題或聊天紀錄。

## 絕對不要提交 service_role 金鑰

`config.js` 只能放 **publishable key**。`service_role`（secret）可以略過 RLS，等同資料庫管理員。

- 不要寫進 `config.js`、測試腳本、文件或 Git 歷史。
- 不要貼在公開議題或截圖裡。
- 若已經不慎提交或外洩，立刻到 Supabase 後台輪替（rotate）這把金鑰，並當成事故處理。

publishable key 出現在這個公開倉庫是正常的，請不要把它和 secret 搞混。

## 「外洩密碼保護」需要 Pro 方案

Supabase 可以把使用者密碼拿去和已知外洩密碼資料庫比對（leaked password protection），這項功能需要 **Pro** 方案。目前免費方案沒有開這層檢查，因此請自行使用夠長、沒有在別處重複使用過的密碼。

## 更新後請強制重新整理

網站放在 GitHub Pages，瀏覽器或 CDN 可能還拿著舊的 `index.html`、`app.js` 或 `styles.css`。新版本已用 `?v=` 與版本檢查橫幅盡量避免這個問題，但你仍可能短暫看到舊畫面（例如新分頁還沒出現，或試算欄位看起來不對）。

請試試：

- 點畫面上「網站有新版本，請按這裡重新載入」的橫幅（若有出現）。
- 或強制重新整理：Windows 常用 `Ctrl + F5`，或在開發者工具開啟時用「清空快取並硬性重新載入」。

改過程式要上線時，請同時更新 `index.html` 的 `<meta name="app-version">`、腳本與樣式的 `?v=`，以及 `app.js` 的 `APP_VERSION`，三者保持相同（目前都是 `8.3`）。

## 手續費常數與固定項目要改哪裡

- **兆豐手續費／交易稅試算**：改 `app.js` 裡的常數 `FEE_RATE`（0.001425）、`ODD_LOT_MIN_FEE`（零股最低 1 元）、`BOARD_LOT_MIN_FEE`（整張最低 20 元）、`ETF_TAX_RATE`（代號以 `00` 開頭，0.001）、`STOCK_TAX_RATE`（一般股票 0.003）。改完後依上一節發佈新版本，使用者需重新整理。單一筆交易若和試算不同，在表單把該欄改成手動即可，不必改程式。
- **固定項目（房租、保險、訂閱等）**：登入網站後，到「記一筆」分頁按「管理固定項目」。名稱、到期日、隔月週期、關鍵字、排除詞都可以在這裡改，不必改程式，也不必改資料庫結構。
- **分類或付款方式**：目前是資料庫裡的種子資料。若要新增（例如多一張卡片），需在 `categories` 或 `payment_methods` 新增列，並維持 RLS 仍只允許擁有者寫入。

## 這個倉庫是公開的

任何人都可以看到原始碼、`config.js` 的 publishable key，以及 `docs/` 裡的說明與截圖。因此：

- 截圖只能用示範資料，不能出現真實金額、往來對象真實姓名、券商帳號、真實姓名、登入密碼或可避免出現的使用者 UUID。
- 不要在 issue、commit 訊息或 README 貼上真實帳務。
- `supabase/schema.sql` 使用 `OWNER_USER_ID` 占位符，不要改回真實 UUID 再提交。
- 備份檔（CSV／JSON）內有真實帳務，不要放進這個倉庫。

## 如何從零重建

若要在新的 Supabase 專案（或誤刪後）重建，大致步驟如下。真實帳務與金鑰請只放在你自己的環境。

1. 在 Supabase 建立新專案，區域可選靠近台灣的機房。等資料庫就緒。
2. 在 Authentication 設定中**關閉公開註冊**（Disable new user sign-ups）。建立**一個**電子郵件帳號，記下它在 `auth.users` 的 UUID。
3. 用 SQL Editor 執行 [`supabase/schema.sql`](../supabase/schema.sql)（已是 v8.3 的完整結構，不必再逐一套用 `supabase/migrations/`）。執行前把檔案中所有 `OWNER_USER_ID` 換成上一步的 UUID。
4. 種子資料會建立分類、付款方式，以及固定項目的名稱與比對規則（不含金額）。用擁有者身分確認 `recurring_items.user_id` 是這個帳號；若 SQL 不是以該使用者身分執行，請把 `user_id` 更新成該 UUID。
5. 需要時再自行填入預估金額、或從備份還原 `transactions`／`stock_trades`／`stock_prices`／`trips`／`entry_templates`／`split_members`。還原後確認每列的 `user_id` 仍指向擁有者。
6. 複製這個前端倉庫（或只複製根目錄的 `index.html`、`styles.css`、`app.js`、`config.js`），修改 `config.js` 為新專案的 URL 與 **publishable** key。不要放入 service_role。
7. 用 GitHub Pages 發布（例如 `main` 分支根目錄），並確認網站位址。
8. 用擁有者帳號登入做一次煙霧測試：記一筆支出、一筆收入、一筆代墊、一筆分攤、看月結是否排除代墊、固定項目能否匹配、投資試算與持倉是否正確。
9. 登入後若什麼都看不到，幾乎都是 RLS 的 UUID 填錯，或登入的不是那個擁有者帳號。

本機預覽不必發佈：在專案資料夾執行 `python3 -m http.server 8765`，瀏覽器打開 `http://localhost:8765` 即可，仍會連上 `config.js` 裡的那個 Supabase 專案。

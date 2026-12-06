# 系統架構

這份文件說明網站怎麼組成、資料放在哪裡，以及幾條一定要維持的業務規則與已知技術問題。識別名稱（資料表、欄位、檔案）維持英文，說明用中文。

## 整體架構

這是一個**不需要編譯**的靜態網站：

- **前端**：`index.html`、`styles.css`、`config.js`、`app.js`（v8.3，六個分頁）。瀏覽器直接執行。
- **託管**：GitHub Pages，網址是 https://psm8539121.github.io/accounting-app/ ，對應這個公開倉庫的 `main` 分支。
- **後端**：Supabase（PostgreSQL + Auth）。前端用官方的 **supabase-js**（經 CDN 載入），沒有自己的伺服器、也沒有 bundler。
- **身分驗證**：電子郵件 + 密碼（`signInWithPassword`）。公開註冊已關閉，只有一個可用帳號。

資料列的存取權限完全靠資料庫的 **RLS（Row Level Security）**。前端只用 publishable key，這個金鑰本來就會出現在瀏覽器和公開倉庫裡，不能把它當成密碼。

```
瀏覽器  --supabase-js / HTTPS-->  Supabase Auth + Postgres
   ^
   |  靜態檔案（?v= 快取破壞）
GitHub Pages（main 分支）
```

## 檔案結構

```
accounting-app/
  index.html              頁面結構與 <meta name="app-version">；引入 CSS／JS 時加上 ?v=
  styles.css              樣式，含 [hidden] 修正與手機版排版
  config.js               Supabase 專案網址與 publishable key
  app.js                  全部前端邏輯（單一 IIFE，不打包）
  README.md               總覽與文件目錄
  docs/                   使用說明與截圖
  supabase/schema.sql     從正式資料庫內省匯出的結構（v8.3，不含帳務資料）
  supabase/migrations/    v8 到 v8.2 的 migration（只增不改），檔名版本與資料庫一致
  preview/                v8 試用期的預覽複本（功能同正式版，標示為預覽；可有不同步的新試作）
```

根目錄這四個前端檔案就是線上網站的全部程式。`preview/` 是預覽用複本，和正式版共用同一個資料庫；新功能先在那裡試用，確認後再換到根目錄。

`app.js` 會把少數純函式掛在 `window.__accountingApp`（例如手續費試算、固定項目比對、常用按鈕與標籤推算），方便檢查，不會改變畫面。

## 資料表、檢視與欄位

完整的建立語句、限制條件、索引、政策與權限見 [`supabase/schema.sql`](../supabase/schema.sql)。下面說明每個物件的用途。schema 檔裡的 RLS 使用占位符 `OWNER_USER_ID`，不會寫入真實使用者 UUID。

### 資料表

#### `categories`

記帳分類。

| 欄位 | 意義 |
| --- | --- |
| `id` | 主鍵 |
| `name` | 分類名稱，唯一。例如「食物」「薪資」 |
| `type` | 只能是 `expense` 或 `income`，用來決定月結要算收入還是支出 |

目前種子資料：支出有交通、人情往來、其他支出、固定支出、工作相關、快樂費、日常用品、衣物、醫療、食物；收入有其他收入、薪資。

#### `payment_methods`

付款方式。`name` 唯一。目前種子資料：現金、國泰cube、玉山。

#### `people`

可選的對象名單（`name` 唯一）。畫面上「對象」是**自由輸入**，存在 `transactions.person`，並不是外鍵連到這張表；以前記過的名字會做成建議清單。這張表主要是預留名單，不是記帳必填。

#### `transactions`

一般記帳與代墊（不含股票交易）。

| 欄位 | 意義 |
| --- | --- |
| `id` | 主鍵 |
| `created_at` | 建立時間 |
| `date` | 發生日期（用來分月份） |
| `amount` | 金額，**必須大於 0** |
| `category` | 分類名稱（文字，對應 `categories.name`） |
| `payment_method` | 付款方式名稱 |
| `person` | 代墊對象，自由輸入文字 |
| `advance_type` | 空值代表一般收支；否則必須是「我代墊」「對方代墊」「對方還我」「我還對方」四者之一 |
| `note1`, `note2` | 備註。`note2` 在 v8.2 起不再由畫面編輯（改用 `tags`），舊內容保留並唯讀顯示 |
| `user_id` | 預設 `auth.uid()`；使用者刪除時設為空（`ON DELETE SET NULL`） |
| `trip_id` | （v8）所屬旅行，刪除旅行時設為空 |
| `orig_amount`, `orig_currency` | （v8）外幣原始金額與幣別；`amount` 仍是台幣 |
| `entry_time` | （v8.1）一天中的時間，舊資料為空 |
| `tags` | （v8.2）標籤陣列（`text[]`），GIN 索引 |
| `split_group` | （v8）同一次分攤的資料列共用同一個值 |
| `split_role` | （v8.2）`own`＝我自己的份、`treat`＝我請客的人情往來支出；一般列為空 |

限制：`category` 與 `advance_type` 至少要有一個；`split_role` 只能是 `own` 或 `treat`。索引在 `date`、`person`、`(date, entry_time)`、`trip_id`、`split_group` 與 `tags`。新欄位全部可為空，v7.1 以前的程式與舊資料不受影響。

#### `trips`（v8）

旅行或專案：`name`、`start_date`／`end_date`、`currency`（三碼大寫）、`fx_rate`（1 外幣兌台幣）、`budget`（欄位保留，畫面目前不用）、`note`、`archived`。

#### `entry_templates`（v8）

「常用」按鈕：`label`、`type`（`expense`／`income`）、`category`、`amount`、`payment_method`、`note1`、`tags`（v8.2）、`sort_order`。

#### `split_members`（v8.2）

分攤裡「我請客」的人：`split_group`、`person`、`kind`（目前只有 `treat`）、`amount`（可為空＝不計價）。要還我的人仍是一般的「我代墊」資料列，所以代墊結算不用改。

#### `recurring_items`

固定項目清單的定義，在應用程式裡和當月 `transactions` 比對。

| 欄位 | 意義 |
| --- | --- |
| `id` | 主鍵 |
| `user_id` | 所屬使用者，刪除帳號時一併刪除 |
| `name` | 顯示名稱，不可空白 |
| `type` | `expense` 或 `income` |
| `category`, `payment_method` | 帶入表單、以及金額備援比對時使用 |
| `due_day` | 1–31 |
| `every_n_months` | 1–12，預設 1 |
| `anchor_month` | 當 `every_n_months > 1` 時必填，且必須是該月 1 號 |
| `expected_amount` | 預估金額，只供顯示與帶入，可為空 |
| `match_keywords` | 備註關鍵字陣列 |
| `exclude_keywords` | 排除關鍵字陣列 |
| `match_category` | 若設定，分類相同即可匹配 |
| `fallback_amount_min`, `fallback_amount_max` | 備註為空時的金額備援區間 |
| `active` | 是否出現在清單 |
| `sort_order` | 排序 |
| `created_at` | 建立時間 |

比對規則的使用方式見 [使用說明](user-guide.md#比對規則系統如何判斷已記)。

#### `stock_trades`

股票交易。買股票不是支出，股利不是收入，所以不寫入 `transactions`。

| 欄位 | 意義 |
| --- | --- |
| `id` | 主鍵 |
| `user_id` | 所屬使用者 |
| `date` | 成交／入帳日 |
| `symbol` | 代號，不可空白 |
| `name` | 名稱，選填 |
| `action` | `buy`、`sell` 或 `dividend` |
| `shares`, `price` | 股數與價格；股利可為空。非股利時兩者必填。股數若有值必須大於 0 |
| `fee`, `tax` | 手續費與交易稅，預設 0，不可為負 |
| `amount` | 這筆的現金總額：買進為實付、賣出為實收、股利為入帳金額，不可為負 |
| `is_periodic` | 是否標記為定期定額（不影響計算） |
| `note` | 備註 |
| `created_at` | 建立時間 |

#### `stock_prices`

每個使用者、每個代號一筆目前價格（主鍵是 `user_id + symbol`）。現價需手動更新。`current_price` 不可為負。

### 檢視（views）

四個檢視都加上 `security_invoker = true`，會以呼叫者的身分讀取底表，因此會遵守底表的 RLS，不會因為檢視而看到別人的資料。

#### `monthly_summary`

依月份加總一般收支。條件是 `advance_type IS NULL`，並用 `categories.type` 區分收入與支出。

| 欄位 | 意義 |
| --- | --- |
| `month` | 該月 1 號 |
| `income` | 收入合計 |
| `expense` | 支出合計 |
| `balance` | 收入減支出 |

股票交易不在 `transactions` 裡，因此不會出現在此檢視。

#### `advance_summary`

依 `person` 彙總代墊。

| 欄位 | 意義 |
| --- | --- |
| `person` | 對象 |
| `they_owe_me` | 我代墊 － 對方還我 |
| `i_owe_them` | 對方代墊 － 我還對方 |
| `net` | `they_owe_me - i_owe_them`（正數表示對方還欠你） |

#### `stock_holdings`

依使用者與代號彙總持倉。成本方法是**移動平均法**：依 `date`、`created_at`、`id` 的順序走訪買進與賣出；買進把實付金額加入成本，賣出按當時平均成本減少成本，並把實收減去該成本計入已實現損益。股利另計，不改成本。

| 欄位 | 意義 |
| --- | --- |
| `user_id`, `symbol`, `name` | 代號與最近一次有填的名稱 |
| `shares` | 目前持股 |
| `total_cost` | 目前總成本 |
| `avg_cost` | 平均成本；已出清時為空 |
| `current_price`, `price_updated_at` | 手動現價與更新時間 |
| `market_value` | 現價 × 持股 |
| `unrealized_pl` | 市值 － 總成本（未再扣預估賣出費用） |
| `unrealized_pl_pct` | 未實現損益相對總成本的百分比 |
| `realized_pl` | 已實現損益 |
| `total_dividends` | 累計股利 |
| `trade_count` | 該代號的交易筆數（含股利） |

#### `stock_monthly_invested`

依月份彙總投入投資的現金。

| 欄位 | 意義 |
| --- | --- |
| `user_id`, `month` | 使用者與月份 |
| `buy_amount` | 該月買進實付合計 |
| `sell_amount` | 該月賣出實收合計 |
| `net_invested` | 買進減賣出，也就是畫面上的「本月投入投資」 |
| `dividends` | 該月股利合計（另列，不加減 `net_invested`） |

### 權限（grants）

`anon` 與 `public` 對所有資料表與檢視都沒有權限。`authenticated` 對資料表有 `SELECT, INSERT, UPDATE, DELETE`，對四個檢視有 `SELECT`。沒有登入的訪客無法讀寫任何帳務資料。

## RLS：「Owner only」

每一張資料表都開啟 RLS。原本的七張表（`categories`、`payment_methods`、`people`、`transactions`、`recurring_items`、`stock_trades`、`stock_prices`）各有一條政策，名稱是 `Owner only`；v8 新增的三張表（`trips`、`entry_templates`、`split_members`）各有一條 `Owner rows`，條件是 `auth.uid() = user_id`。因為只有一個帳號，兩種寫法的效果相同。`Owner only` 的內容如下：

- 適用角色：`authenticated`
- 動作：`ALL`（讀寫刪改）
- 條件（`USING` 與 `WITH CHECK` 相同）：`(select auth.uid()) = 'OWNER_USER_ID'::uuid`

也就是說，**只有這一個使用者 UUID 登入後才能存取**。不是「登入者只能看 `user_id` 等於自己的列」這種多租戶模型。

原因：`categories`、`payment_methods`、`people` 沒有 `user_id` 欄位，無法用「列的擁有者＝目前使用者」來保護；這個應用又設計成單人使用，因此所有表都綁同一個擁有者帳號。`transactions`、`recurring_items`、`stock_trades`、`stock_prices` 雖然有 `user_id`，為了一致也使用同一條政策。

重建資料庫時，請把 schema 檔裡的 `OWNER_USER_ID` 換成 `auth.users` 裡那個帳號的 UUID。請不要把真實 UUID 提交回這個公開倉庫。

## publishable key 與 service_role key

| 金鑰 | 放在哪裡 | 用途 |
| --- | --- | --- |
| **publishable**（舊稱 anon key） | `config.js`，會進 Git 與瀏覽器 | 前端連線用。只能以目前登入者的身分通過 RLS |
| **service_role**（secret） | 只存在 Supabase 後台／本機密鑰，**絕不能進倉庫** | 略過 RLS，擁有整個專案的資料權限 |

publishable key 出現在公開網站上是正常的。萬一有人拿到它，沒有擁有者帳號的密碼，RLS 仍會擋下資料。若 `service_role` 外洩，等於資料庫被完全打開，必須立刻在 Supabase 後台輪替金鑰。

## 業務規則

這些規則同時寫在資料庫限制與畫面邏輯裡，改功能時請一併維持：

1. **代墊不計入月結。** `monthly_summary` 排除 `advance_type` 非空的列。「紀錄」分頁的收入、支出、結餘也是看這個檢視。代墊只出現在明細與「代墊結算」。
2. **金額一律為正數。** `transactions.amount > 0`。收入或支出由分類的 `type` 決定；代墊由 `advance_type` 決定。不要存負數。
3. **收入分類只有「薪資」與「其他收入」。** 其他分類都是支出（「其他支出」已與「其他收入」分開命名，避免混淆）。
4. **買股票不是支出，股利不是收入。** 股票只寫入 `stock_trades`。「本月投入投資」是買進減賣出的現金淨額，顯示在月結下方作為參考，**不加入支出、也不改變結餘**。股利在投資分頁另列。
5. **公司報銷是代墊，不是收入。** 對象填「公司」，類型用「我代墊／對方還我」。
6. **持倉成本用移動平均法**，買進手續費計入成本；賣出手續費與交易稅從實收扣除，進入已實現損益。未實現損益＝市值－成本，目前不預扣「若現在賣掉」的費用。
7. **分攤：要還我是代墊，我請客是我的人情往來支出。** 「要還我」寫成「我代墊」（對象為那個人）；「我請客」不會變成代墊，金額記成既有分類「人情往來」的支出，請客名單另存 `split_members`，名單不寫進備註。不計價的請客，與分不出來的自己份，合併成一筆人情往來支出。月支出算「自己的份＋請客」，代墊不計。
8. **一次分攤在畫面上是一列。** 同一個 `split_group` 的資料列在紀錄裡合併顯示；編輯會先新增新的一組、成功後再刪舊的一組，刪除則整組刪除。分類合計仍按資料列計算；總覽的「最常記」「最大筆支出」把一組算一筆。
9. **標籤取代備註 2。** 儲存前整理：去前後空白、去開頭的 `#`、大小寫視為相同。刪除標籤只改 `tags`，不會刪除紀錄。
10. **資料庫變更只增不改。** v8 以後的 migration 只新增資料表、可為空的欄位與索引（見 `supabase/migrations/`），不更動既有欄位與資料。

## 版本編號與快取破壞（cache-busting）

GitHub Pages 可能把靜態檔案快取一段時間（回應頭常見 `Cache-Control: max-age=600`，約十分鐘）。為了讓使用者盡快拿到新版：

- `index.html` 有 `<meta name="app-version" content="8.3">`。
- 引入 `styles.css`、`config.js`、`app.js` 時加上查詢字串 `?v=8.3`。改版時兩個地方都要一起改，並同步 `app.js` 裡的 `APP_VERSION`。
- 頁面載入時會再以 `cache: "no-store"` 抓一次 `index.html`，比對裡面的 `app-version` 和目前頁面的 meta。若不一致，會出現「網站有新版本，請按這裡重新載入」的橫幅；點了會帶一個隨機查詢參數重新載入。

使用者端若仍看到舊畫面，請強制重新整理（見 [應注意事項](notes.md)）。

## 已知的技術修正

### supabase-js 的 `onAuthStateChange` 死結

在 `onAuthStateChange` 的回呼裡若 `await` 其他 Supabase 請求（例如立刻去載入 `transactions`），supabase-js v2 可能發生死結，登入會一直停住。

作法：回呼裡只更新登入狀態、切換畫面；真正載入資料一律丟進 `setTimeout(..., 0)`（`queueRefreshAll`），等驗證回呼結束後再發送。另外，登入成功時也要在回呼之外把畫面從登入頁切到主畫面，不能只靠回呼。

### CSS 的 `[hidden]` 被 `display: grid` 蓋掉

登入頁的 `.login-view` 設了 `display: grid`。在 CSS 裡，元素選擇器的 `display` 會蓋過瀏覽器對 `[hidden]` 屬性的預設 `display: none`，導致登入成功後登入頁仍佔在畫面上。

修正有兩層：

1. `styles.css` 寫了 `[hidden] { display: none !important; }`。
2. `app.js` 的 `setVisible()` 除了設定 `hidden` 屬性，也會寫入行內 `display` 樣式。

之後若再為某個區塊加上 `display: grid` 或 `flex`，請不要拿掉這條 `[hidden]` 規則。

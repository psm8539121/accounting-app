# 個人記帳

這是連到 Supabase 的靜態記帳網頁，不需要編譯。

## 本機開啟

在這個資料夾執行：

```bash
python3 -m http.server 8765
```

然後用瀏覽器打開 `http://localhost:8765`。請用既有帳號登入（頁面沒有註冊功能）。

## 注意

公開金鑰寫在 `config.js`，這是可公開的 publishable key，不是 service role。在把網站放到公開環境之前，必須先把資料庫 RLS 收緊成只能存取自己的資料，並關閉公開註冊。

## 線上版本

- 網站：https://psm8539121.github.io/accounting-app/
- 原始碼：https://github.com/psm8539121/accounting-app

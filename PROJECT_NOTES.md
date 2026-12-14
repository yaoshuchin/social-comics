# 專案筆記 (PROJECT_NOTES)

## 2026-12-14
### 已完成
- 下載並盤點原站全部靜態檔案：`index.html`、`about.html`、`qrcode.html`、`github-pages/site.css`、`public/og.png`、`public/favicon.svg`、`public/qrcode-github.png`、`public/qrcode-netlify.png`。
- 實作 `assets/gate.css` 與 `assets/gate.js`，採用原生 Web Crypto API（PBKDF2 100,000 iterations + AES-256-GCM）將三頁受保護內容與章節資料密文封裝。
- 透過 `sessionStorage` 維持同分頁跨頁面瀏覽的通行狀態。
- 建立專案文件 `ANTIGRAVITY.md`、`README.md`、`PROJECT_NOTES.md`、`.gitignore`。

### 待辦 / 下一步
- 本機啟動 HTTP 伺服器實測三頁門禁驗證、錯誤金鑰提示、解鎖後章節切換／搜尋與頁面跳轉功能。
- 確認 GitHub 倉庫名稱與公開設定後，推送至 GitHub 並啟用 GitHub Pages。

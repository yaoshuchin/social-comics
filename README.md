# 國中漫畫學習站｜地理・歷史・公民

靜態網站鏡像專案，收錄國中地理、歷史、公民共 101 個單元的漫畫與測驗入口，並整合前端內部資源門禁保護。

## 檔案結構

- `index.html`：主站（經 AES-256-GCM 密文封裝保護）
- `about.html`：認識作者頁（經 AES-256-GCM 密文封裝保護）
- `qrcode.html`：QR Code 分享頁（經 AES-256-GCM 密文封裝保護）
- `assets/gate.css`、`assets/gate.js`：前端通行驗證模組（Web Crypto API PBKDF2 + AES-256-GCM）
- `github-pages/site.css`：作者頁樣式表
- `public/`：網站圖示、OG 圖檔與 QR Code 圖檔

## 通行驗證機制

頁面受保護內容已透過原生 Web Crypto API（PBKDF2-SHA256 + AES-256-GCM）加密封裝，原始碼內不儲存任何明文金鑰；使用者需於瀏覽器輸入正確的通行金鑰後方可解密並瀏覽完整內容。

(() => {
  const SESSION_KEY = "sc_access_token";

  function fromBase64(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  async function deriveAesKey(passphrase, saltBytes, iterations) {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      "raw",
      enc.encode(passphrase),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return window.crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: saltBytes,
        iterations,
        hash: "SHA-256"
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
  }

  async function decryptPayload(passphrase, envelope) {
    const salt = fromBase64(envelope.salt);
    const iv = fromBase64(envelope.iv);
    const ciphertext = fromBase64(envelope.ct);
    const key = await deriveAesKey(passphrase, salt, envelope.iter || 100000);
    const plainBuffer = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      ciphertext
    );
    const jsonText = new TextDecoder().decode(plainBuffer);
    return JSON.parse(jsonText);
  }

  function renderUnlocked(payload) {
    document.body.classList.remove("sc-locked");
    document.body.innerHTML = payload.html;
    if (payload.script) {
      const s = document.createElement("script");
      s.textContent = payload.script;
      document.body.appendChild(s);
    }
  }

  function renderGateUI(envelope) {
    document.body.classList.add("sc-locked");
    document.body.innerHTML = `
      <div class="sc-gate-shell">
        <div class="sc-gate-card">
          <div class="sc-gate-badge">內部資源門禁保護</div>
          <div class="sc-gate-brand">
            <div class="sc-gate-icon">社</div>
            <h1 class="sc-gate-title">國中漫畫學習站</h1>
          </div>
          <p class="sc-gate-desc">本網站已啟用存取控制，請輸入通行金鑰以進行通行驗證並瀏覽內容。</p>
          <form class="sc-gate-form" id="sc-gate-form" novalidate>
            <div>
              <label class="sc-gate-label" for="sc-gate-input">通行金鑰</label>
              <div class="sc-gate-input-wrap">
                <input
                  class="sc-gate-input"
                  id="sc-gate-input"
                  type="password"
                  placeholder="請輸入通行金鑰"
                  autocomplete="current-password"
                  required
                >
                <button class="sc-gate-toggle" id="sc-gate-toggle" type="button" aria-label="顯示或隱藏通行金鑰">顯示</button>
              </div>
            </div>
            <button class="sc-gate-submit" id="sc-gate-submit" type="submit">驗證並進入</button>
            <p class="sc-gate-error" id="sc-gate-error" role="alert"></p>
          </form>
        </div>
      </div>
    `;

    const form = document.getElementById("sc-gate-form");
    const input = document.getElementById("sc-gate-input");
    const toggle = document.getElementById("sc-gate-toggle");
    const submit = document.getElementById("sc-gate-submit");
    const errorEl = document.getElementById("sc-gate-error");

    toggle.addEventListener("click", () => {
      const nextType = input.type === "password" ? "text" : "password";
      input.type = nextType;
      toggle.textContent = nextType === "password" ? "顯示" : "隱藏";
      input.focus();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errorEl.textContent = "";

      if (!window.crypto || !window.crypto.subtle) {
        errorEl.textContent = "目前瀏覽環境不支援 Web Crypto API，請使用 HTTPS 或本機伺服器開啟。";
        return;
      }

      const value = input.value.trim();
      if (!value) {
        errorEl.textContent = "請輸入通行金鑰。";
        input.focus();
        return;
      }

      submit.disabled = true;
      submit.textContent = "驗證中…";
      try {
        const payload = await decryptPayload(value, envelope);
        try {
          sessionStorage.setItem(SESSION_KEY, value);
        } catch (_) {}
        renderUnlocked(payload);
      } catch (_) {
        errorEl.textContent = "存取金鑰驗證失敗，請確認後再試。";
        input.select();
      } finally {
        if (document.body.contains(submit)) {
          submit.disabled = false;
          submit.textContent = "驗證並進入";
        }
      }
    });

    input.focus();
  }

  async function init() {
    const dataEl = document.getElementById("sc-protected-payload");
    if (!dataEl) return;
    const envelope = JSON.parse(dataEl.textContent);

    if (window.crypto && window.crypto.subtle) {
      let cached = "";
      try {
        cached = sessionStorage.getItem(SESSION_KEY) || "";
      } catch (_) {}

      if (cached) {
        try {
          const payload = await decryptPayload(cached, envelope);
          renderUnlocked(payload);
          return;
        } catch (_) {
          try {
            sessionStorage.removeItem(SESSION_KEY);
          } catch (_) {}
        }
      }
    }

    renderGateUI(envelope);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

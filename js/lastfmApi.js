const LASTFM_API_ENDPOINT = "https://ws.audioscrobbler.com/2.0/";
const API_KEY_STORAGE_KEY = "bubblefm_lastfm_api_key";
const LASTFM_CREATE_KEY_URL = "https://www.last.fm/api/account/create";

const KEY_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/></svg>`;

let pendingOnSaved = null;

function readStoredKey() {
  try {
    return (localStorage.getItem(API_KEY_STORAGE_KEY) || "").trim();
  } catch {
    return "";
  }
}

export function getLastfmApiKey() {
  const storedKey = readStoredKey();
  if (storedKey) return storedKey;
  const envKey = (import.meta.env.VITE_LASTFM_API_KEY || "").trim();
  return envKey;
}

export function hasLastfmApiKey() {
  return Boolean(getLastfmApiKey());
}

export function setLastfmApiKey(apiKey) {
  const cleaned = String(apiKey || "").trim();
  try {
    if (cleaned) {
      localStorage.setItem(API_KEY_STORAGE_KEY, cleaned);
    } else {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
  } catch {}
  syncApiKeyButtonState();
}

export function buildLastfmUrl(params) {
  const apiKey = getLastfmApiKey();
  if (!apiKey) {
    throw new Error("Last.fm API key is required.");
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.set(key, String(value));
    }
  });
  searchParams.set("api_key", apiKey);
  searchParams.set("format", "json");
  searchParams.set("_t", String(Date.now()));

  return `${LASTFM_API_ENDPOINT}?${searchParams.toString()}`;
}

export function fetchLastfm(params) {
  return fetch(buildLastfmUrl(params));
}

function syncApiKeyButtonState() {
  const btn = document.getElementById("apiKeyBtn");
  if (!btn) return;
  const configured = hasLastfmApiKey();
  btn.classList.toggle("has-key", configured);
  btn.classList.toggle("missing-key", !configured);
  btn.title = configured ? "Last.fm API Key (Configured)" : "Set Last.fm API Key";
  btn.setAttribute("aria-label", btn.title);
}

function ensureApiKeyModal() {
  let modal = document.getElementById("apiKeyModal");
  if (modal) return modal;

  modal = document.createElement("div");
  modal.id = "apiKeyModal";
  modal.className = "modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "apiKeyModalTitle");
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = `
    <div class="modal-content settings-sheet byok-modal-sheet">
      <div class="sheet-header byok-modal-header">
        <h2 id="apiKeyModalTitle">Last.fm <span class="highlight-serif">API Key</span></h2>
        <button type="button" class="icon-button" id="apiKeyModalCloseBtn" aria-label="Close">
          <animate-icons name="x" size="24"></animate-icons>
        </button>
      </div>

      <form id="apiKeyForm" class="byok-modal-body">
        <p id="apiKeyModalDesc">
          BubbleFM runs in <strong>BYOK</strong> mode. Enter your own Last.fm API key to fetch your stats directly from Last.fm. Your key stays stored locally in this browser.
        </p>

        <a href="${LASTFM_CREATE_KEY_URL}" target="_blank" rel="noopener noreferrer" class="byok-inline-link">
          <span>Create or manage your Last.fm API key</span>
          <animate-icons name="external-link" size="14"></animate-icons>
        </a>

        <div class="byok-input-group">
          <label for="apiKeyInput" class="byok-label">API Key</label>
          <input
            type="password"
            id="apiKeyInput"
            class="byok-input"
            placeholder="Paste your Last.fm API key"
            autocomplete="off"
            spellcheck="false"
          />
          <p id="apiKeyError" class="byok-error"></p>
        </div>

        <div class="byok-modal-actions">
          <button type="submit" class="btn-primary byok-save-btn">Save Key</button>
          <button type="button" id="apiKeyClearBtn" class="byok-clear-btn">Clear</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    pendingOnSaved = null;
  };

  const form = modal.querySelector("#apiKeyForm");
  const input = modal.querySelector("#apiKeyInput");
  const errorEl = modal.querySelector("#apiKeyError");
  const closeBtn = modal.querySelector("#apiKeyModalCloseBtn");
  const clearBtn = modal.querySelector("#apiKeyClearBtn");

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("show")) {
      closeModal();
    }
  });

  input.addEventListener("input", () => {
    if (errorEl.textContent) errorEl.textContent = "";
  });

  clearBtn.addEventListener("click", () => {
    setLastfmApiKey("");
    input.value = "";
    errorEl.textContent = "";
    clearBtn.style.display = "none";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (!value) {
      errorEl.textContent = "Please enter a valid Last.fm API key.";
      input.focus();
      return;
    }

    setLastfmApiKey(value);
    const callback = pendingOnSaved;
    closeModal();
    if (typeof callback === "function") {
      callback(value);
    }
  });

  return modal;
}

export function openApiKeyModal(options = {}) {
  const modal = ensureApiKeyModal();
  const input = modal.querySelector("#apiKeyInput");
  const errorEl = modal.querySelector("#apiKeyError");
  const clearBtn = modal.querySelector("#apiKeyClearBtn");

  pendingOnSaved = options.onSaved || null;
  input.value = readStoredKey();
  errorEl.textContent = options.errorMessage || "";
  clearBtn.style.display = readStoredKey() ? "inline-flex" : "none";

  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  requestAnimationFrame(() => input.focus());
}

export function initApiKeyManager() {
  if (document.body.dataset.apiKeyReady === "true") return;
  document.body.dataset.apiKeyReady = "true";

  const headerActions = document.querySelector(".header-actions");
  if (headerActions && !document.getElementById("apiKeyBtn")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "apiKeyBtn";
    btn.className = "byok-header-btn";
    btn.innerHTML = `${KEY_ICON_SVG}<span class="byok-status-dot" aria-hidden="true"></span>`;
    btn.addEventListener("click", () => openApiKeyModal());

    const themeToggle = headerActions.querySelector("#theme-toggle");
    if (themeToggle) {
      headerActions.insertBefore(btn, themeToggle);
    } else {
      headerActions.prepend(btn);
    }
  }

  ensureApiKeyModal();
  syncApiKeyButtonState();
}

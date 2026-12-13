
const audio = document.getElementById("audio");

const ICO = {
  play: `<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`,
  more: `<svg viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>`,
  heart: `<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
  heartOut: `<svg viewBox="0 0 24 24"><path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/></svg>`,
  dl: `<svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>`,
  check: `<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`,
  top: `<svg viewBox="0 0 24 24"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/></svg>`,
  sync: `<svg viewBox="0 0 24 24"><path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/></svg>`,
  music: `<svg viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`,
  queueNext: `<svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>`,
  queueAdd: `<svg viewBox="0 0 24 24"><path d="M14 10H2v2h12v-2zm0-4H2v2h12V6zm4 8v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zM2 16h8v-2H2v2z"/></svg>`,
  radio: `<svg viewBox="0 0 24 24"><path d="M3.24 6.15C2.51 6.43 2 7.17 2 8v12c0 1.1.89 2 2 2h16c1.11 0 2-.9 2-2V8c0-1.11-.89-2-2-2H8.3l8.26-3.34L15.88 1 3.24 6.15zM7 20c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm13-8h-2v-2h-2v2H4V8h16v4z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>`,
  edit: `<svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>`,
  settings: `<svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7.03 7.03 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.48.48 0 0 0 .12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>`,
  stats: `<svg viewBox="0 0 24 24"><path d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z"/></svg>`,
  history: `<svg viewBox="0 0 24 24"><path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>`,
  people: `<svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`,
  logout: `<svg viewBox="0 0 24 24"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>`,
  shuffle: `<svg viewBox="0 0 24 24"><path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/></svg>`,
  search: `<svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>`,
  key: `<svg viewBox="0 0 24 24"><path d="M12.65 10A5.99 5.99 0 0 0 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6a5.99 5.99 0 0 0 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/></svg>`,
};

/* ==================== PER-ACCOUNT SCOPED STORAGE ==================== */
function getAccountScope() {
  const auth = JSON.parse(localStorage.getItem("metrolist_google_auth") || "null");
  if (auth?.user?.email) return "u_" + btoa(auth.user.email).replace(/[^a-zA-Z0-9]/g, "").slice(0, 20);
  if (auth?.user?.id) return "u_" + String(auth.user.id).slice(0, 20);
  const ck = localStorage.getItem("metrolist_ytm_cookie") || "";
  if (ck.includes("SAPISID=")) return "ytm_" + ck.length;
  return "guest";
}

function scopedKey(name) {
  return `ml_${getAccountScope()}_${name}`;
}

function readScopedJson(name, fallback) {
  if (getAccountScope() === "guest") return fallback;
  try {
    const raw = localStorage.getItem(scopedKey(name));
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeScopedJson(name, val) {
  if (getAccountScope() === "guest") return;
  try {
    localStorage.setItem(scopedKey(name), JSON.stringify(val));
  } catch {}
}

/* ==================== OFFLINE CACHE & DOWNLOADS ==================== */
const AUDIO_CACHE = "metrolist-audio-cache-v2";
const DOWNLOAD_CACHE = "metrolist-downloads-v2";

const offlineStore = {
  downloads: readScopedJson("downloads_meta", {}),
  cachedMeta: readScopedJson("cached_meta", {}),
  reloadScope() {
    this.downloads = readScopedJson("downloads_meta", {});
    this.cachedMeta = readScopedJson("cached_meta", {});
  },
  saveMeta() {
    writeScopedJson("downloads_meta", this.downloads);
    writeScopedJson("cached_meta", this.cachedMeta);
  },
  isDownloaded(vid) { return Boolean(this.downloads[vid]); },
  isCached(vid) { return Boolean(this.cachedMeta[vid]); },
  isOfflineReady(vid) { return this.isDownloaded(vid) || this.isCached(vid); },
  async getOfflineBlobUrl(vid) {
    if (!("caches" in window)) return null;
    const key = `/api/audio/${vid}`;
    for (const name of [DOWNLOAD_CACHE, AUDIO_CACHE]) {
      try {
        const cache = await caches.open(name);
        const match = await cache.match(key);
        if (match) {
          const blob = await match.blob();
          if (blob.size > 1000) return URL.createObjectURL(blob);
        }
      } catch {}
    }
    return null;
  },
  async saveTrack(track, permanent = false) {
    if (!track?.videoId || !("caches" in window)) return false;
    const key = `/api/audio/${track.videoId}`;
    const cacheName = permanent ? DOWNLOAD_CACHE : AUDIO_CACHE;
    try {
      const cache = await caches.open(cacheName);
      const existing = await cache.match(key);
      if (!existing) {
        const res = await fetch(key);
        if (!res.ok) return false;
        await cache.put(key, res.clone());
      }
      if (permanent) this.downloads[track.videoId] = { ...track, savedAt: Date.now() };
      else this.cachedMeta[track.videoId] = { ...track, savedAt: Date.now() };
      this.saveMeta();
      return true;
    } catch {
      return false;
    }
  },
  async removeDownload(vid) {
    if ("caches" in window) {
      const cache = await caches.open(DOWNLOAD_CACHE);
      await cache.delete(`/api/audio/${vid}`);
    }
    delete this.downloads[vid];
    this.saveMeta();
  },
  async clearAutoCache() {
    if ("caches" in window) await caches.delete(AUDIO_CACHE);
    this.cachedMeta = {};
    this.saveMeta();
  },
};

/* ==================== APP STATE ==================== */
const defaultSettings = {
  dynamicTheme: true,
  autoCache: true,
  showQuickPicks: true,
  showSpeedDial: true,
  showKeepListening: true,
  username: "",
};

const state = {
  auth: JSON.parse(localStorage.getItem("metrolist_google_auth") || "null"),
  ytmCookie: localStorage.getItem("metrolist_ytm_cookie") || "",
  settings: Object.assign({}, defaultSettings, JSON.parse(localStorage.getItem("metrolist_settings") || "{}")),
  playlists: readScopedJson("playlists", []),
  likedTracks: readScopedJson("liked", []),
  likedIds: new Set(),
  history: readScopedJson("history", []),
  recentSearches: readScopedJson("searches", []),
  libView: localStorage.getItem("metrolist_lib_view") || "grid",
  libFilter: "all",
  libSort: "date",
  libQuery: "",
  homeMood: "",
  homePage: 0,
  homeNextFetchPage: 1,
  homeShelfBuffer: [],
  homeSeenIds: new Set(),
  homeBufferPromise: null,
  homeScrollHandler: null,
  searchType: "songs",
  statsRange: "all",
  queue: [],
  index: -1,
  shuffle: false,
  repeat: false,
  trackLists: {},
  pendingTrack: null,
  currentPlaylist: null,
  plSort: "default",
  plSearch: "",
  plReorder: false,
  parsedLyrics: [],
  navStack: [{ page: "home", param: null }],
  activeBlobUrl: null,
  sleepTimer: null,
  sleepLabel: "Off",
  room: { code: null, role: null, tab: "host", timer: null },
  playMode: "audio",
  playToken: 0,
  ytPlayer: null,
  ytReady: false,
  ytPollTimer: null,
  fallbackTimer: null,
  volume: 1,
  playbackRate: 1,
};
state.likedIds = new Set(state.likedTracks.map(t => t.videoId));

const isSignedIn = () => Boolean(state.auth || (state.ytmCookie && state.ytmCookie.includes("SAPISID=")));
const esc = s => String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]));
const escJs = s => esc(String(s || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'"));
const saveSettings = () => localStorage.setItem("metrolist_settings", JSON.stringify(state.settings));

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2300);
}

async function apiFetch(url, opts = {}) {
  const headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
  if (state.auth) headers["X-Google-Auth"] = JSON.stringify(state.auth);
  if (state.ytmCookie) headers["X-YTM-Cookie"] = state.ytmCookie;
  try {
    const res = await fetch(url, Object.assign({}, opts, { headers }));
    const data = await res.json().catch(() => ({}));
    if (data.refreshed_auth) {
      state.auth = data.refreshed_auth;
      localStorage.setItem("metrolist_google_auth", JSON.stringify(state.auth));
    }
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: {} };
  }
}

function registerList(tracks) {
  const id = "l_" + Math.random().toString(36).slice(2, 9);
  state.trackLists[id] = (tracks || []).filter(t => t && t.videoId);
  return id;
}

function setActiveTab(tab) {
  document.querySelectorAll("[data-tab]").forEach(el => el.classList.toggle("active", el.dataset.tab === tab));
}

function renderTopAuth() {
  const slot = document.getElementById("avatarSlot");
  const syncBtn = document.getElementById("syncTopBtn");
  if (isSignedIn()) {
    syncBtn.style.display = "flex";
    const name = state.auth?.user?.name || "YouTube Music";
    const pic = state.auth?.user?.picture || "";
    slot.innerHTML = `<button class="avatar-btn" onclick="openAccountModal()" title="${esc(name)}">
      ${pic ? `<img src="${esc(pic)}" alt="" />` : esc(name[0])}
    </button>`;
  } else {
    syncBtn.style.display = "none";
    slot.innerHTML = `<a class="signin-pill" href="/oauth/login">Sign in</a>`;
  }
}

async function syncAccount(notify = false) {
  if (!isSignedIn()) return;
  const { ok, data } = await apiFetch(notify ? "/api/sync?force=1" : "/api/sync");
  if (!ok) return;
  state.playlists = data.playlists || [];
  state.likedTracks = data.liked || [];
  state.likedIds = new Set(state.likedTracks.map(t => t.videoId));
  writeScopedJson("playlists", state.playlists);
  writeScopedJson("liked", state.likedTracks);
  updatePlayerMetaIcons();
  if (notify) toast("Synced");
}

function navTo(page, param = null, push = true) {
  if (state.homeScrollHandler) { document.getElementById("view")?.removeEventListener("scroll", state.homeScrollHandler); state.homeScrollHandler = null; }
  if (push) state.navStack.push({ page, param });
  const isSub = !["home", "search", "library"].includes(page);
  document.getElementById("backBtn").classList.toggle("hidden", !isSub);
  document.getElementById("homeShuffleFab").classList.toggle("hidden", page !== "home");
  if (page === "home") { setActiveTab("home"); renderHome(); }
  else if (page === "search") { setActiveTab("search"); renderSearch(); }
  else if (page === "library") { setActiveTab("library"); renderLibrary(); }
  else if (page === "history") { setActiveTab(""); renderHistory(); }
  else if (page === "stats") { setActiveTab(""); renderStats(); }
  else if (page === "together") { setActiveTab(""); renderTogether(); }
  else if (page === "settings") { setActiveTab(""); renderSettings(); }
  else if (page === "playlist") { setActiveTab("library"); renderPlaylist(param); }
  else if (page === "artist") { setActiveTab(""); renderArtist(param); }
}

function goBack() {
  state.navStack.pop();
  const prev = state.navStack[state.navStack.length - 1] || { page: "home", param: null };
  navTo(prev.page, prev.param, false);
}

/* ==================== DYNAMIC THEME COLOR ==================== */
function resetDefaultTheme() {
  const r = document.documentElement.style;
  r.setProperty("--primary", "#9ec5fe");
  r.setProperty("--on-primary", "#071d3d");
  r.setProperty("--secondary-container", "#1b2a47");
  r.setProperty("--on-secondary-container", "#dbe7ff");
}

function applyDynamicTheme(thumbUrl) {
  if (!state.settings.dynamicTheme || !thumbUrl) return resetDefaultTheme();
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    try {
      const c = document.getElementById("colorCanvas");
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, 24, 24);
      const data = ctx.getImageData(0, 0, 24, 24).data;
      let rSum = 0, gSum = 0, bSum = 0, count = 0;
      for (let i = 0; i < data.length; i += 4) {
        const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        if (lum > 35 && lum < 235) {
          rSum += data[i]; gSum += data[i + 1]; bSum += data[i + 2]; count++;
        }
      }
      if (!count) return resetDefaultTheme();
      const r = rSum / count, g = gSum / count, b = bSum / count;
      const rn = r / 255, gn = g / 255, bn = b / 255;
      const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn), d = max - min;
      let h = 215;
      if (d > 0) {
        if (max === rn) h = ((gn - bn) / d) % 6;
        else if (max === gn) h = (bn - rn) / d + 2;
        else h = (rn - gn) / d + 4;
        h = Math.round(h * 60);
        if (h < 0) h += 360;
      }
      const sat = d === 0 ? 22 : Math.min(62, Math.max(26, Math.round((d / (1 - Math.abs(max + min - 1))) * 100)));
      const root = document.documentElement.style;
      root.setProperty("--primary", `hsl(${h}, ${sat}%, 78%)`);
      root.setProperty("--on-primary", `hsl(${h}, ${Math.min(60, sat)}%, 14%)`);
      root.setProperty("--secondary-container", `hsl(${h}, ${Math.round(sat * 0.55)}%, 22%)`);
      root.setProperty("--on-secondary-container", `hsl(${h}, ${sat}%, 92%)`);
    } catch {
      resetDefaultTheme();
    }
  };
  img.src = `/api/cover?url=${encodeURIComponent(thumbUrl)}`;
}

/* ==================== HOME + ENDLESS "FOR YOU" SCROLL ==================== */
async function renderHome() {
  document.getElementById("pageTitle").textContent = "Home";
  state.homePage = 0;
  state.homeNextFetchPage = 1;
  state.homeShelfBuffer = [];
  state.homeSeenIds = new Set();
  state.homeBufferPromise = null;
  const view = document.getElementById("view");
  const moods = ["Podcasts", "Workout", "Relax", "Commute", "Energize", "Party", "Feel good", "Focus"];
  view.innerHTML = `<div class="chip-row">${moods.map(m =>
    `<button class="chip ${state.homeMood === m ? 'active' : ''}" onclick="pickMood('${m}')">${m}</button>`
  ).join("")}</div><div id="homeBody"><p class="muted-center">Loading...</p></div><div id="homeMoreShelves"></div><div class="feed-sentinel" id="homeSentinel"></div>`;

  const { ok, data } = await apiFetch(state.homeMood ? `/api/home?mood=${encodeURIComponent(state.homeMood)}` : "/api/home");
  const body = document.getElementById("homeBody");
  if (!body) return;

  const authed = isSignedIn();
  let out = "";

  // 1. Quick Picks
  const qp = (ok && data.quickPicks?.length) ? data.quickPicks : (authed ? state.likedTracks.slice(0, 12) : []);
  if (state.settings.showQuickPicks && qp.length) {
    qp.forEach(t => { if (t.videoId) state.homeSeenIds.add(t.videoId); });
    const qpId = registerList(qp);
    const cols = [];
    for (let i = 0; i < qp.length; i += 4) cols.push(qp.slice(i, i + 4).map((t, j) => ({ t, idx: i + j })));
    out += `<div class="sec-head"><h2>Quick picks</h2></div>
      <div class="qp-scroller">${cols.map(col => `<div class="qp-col">${col.map(({ t, idx }) => renderQpRow(t, qpId, idx)).join("")}</div>`).join("")}</div>`;
  }

  // 2. Keep Listening (ONLY when signed in)
  if (authed && !state.homeMood && state.settings.showKeepListening) {
    const keepArtists = ok ? (data.keepArtists || []) : [];
    const keepTracks = (ok && data.keepTracks?.length) ? data.keepTracks : state.history.slice(0, 10);
    if (keepArtists.length || keepTracks.length) {
      keepTracks.forEach(t => { if (t.videoId) state.homeSeenIds.add(t.videoId); });
      const ktId = registerList(keepTracks);
      out += `<div class="sec-head"><h2>Keep listening</h2></div><div class="h-strip">`;
      keepArtists.forEach(a => {
        out += `<div class="artist-card" onclick="openArtist('${escJs(a.name)}')">
          <div class="artist-art">${a.thumb ? `<img src="${esc(a.thumb)}" loading="lazy" />` : `<div class="smart-art art-cached">${ICO.music}</div>`}</div>
          <div class="m-title">${esc(a.name)}</div>
          <div class="m-sub">${a.count} ${a.count === 1 ? "play" : "plays"}</div>
        </div>`;
      });
      keepTracks.forEach((t, i) => {
        const thumb = t.thumbnails?.[t.thumbnails.length - 1]?.url || "";
        const artist = t.artists?.map(a => a.name).join(", ") || "";
        out += `<div class="keep-card" onclick="playFromList('${ktId}', ${i}, true)">
          <div class="keep-art"><img src="${esc(thumb)}" loading="lazy" /><div class="keep-play-ov"><span>${ICO.play}</span></div></div>
          <div class="m-title">${esc(t.title)}</div>
          <div class="m-sub">${state.likedIds.has(t.videoId) ? '<span class="badge-heart">♥</span> ' : ''}${esc(artist)}</div>
        </div>`;
      });
      out += `</div>`;
    }
  }

  // 3. Speed Dial (ONLY when signed in)
  if (authed && !state.homeMood && state.settings.showSpeedDial) {
    const sdItems = [...state.history, ...state.likedTracks]
      .filter((v, i, a) => v?.videoId && a.findIndex(x => x.videoId === v.videoId) === i)
      .slice(0, 9);
    if (sdItems.length) {
      sdItems.forEach(t => state.homeSeenIds.add(t.videoId));
      const sdId = registerList(sdItems);
      out += `<div class="sec-head"><h2>Speed dial</h2><button class="sec-arrow" onclick="navTo('history')">›</button></div>
        <div class="speed-dial">${sdItems.map((t, i) => {
          const thumb = t.thumbnails?.[t.thumbnails.length - 1]?.url || "";
          return `<div class="sd-tile" onclick="playFromList('${sdId}', ${i}, true)">
            <img src="${esc(thumb)}" loading="lazy" />
            <div class="sd-label">${esc(t.title)}</div>
          </div>`;
        }).join("")}</div>`;
    }
  }

  // 4. Forgotten Favorites (Liked songs you haven't played recently)
  if (authed && !state.homeMood && ok && data.forgottenFavorites?.length) {
    const fg = data.forgottenFavorites.filter(t => t.videoId && !state.homeSeenIds.has(t.videoId));
    if (fg.length >= 3) {
      fg.forEach(t => state.homeSeenIds.add(t.videoId));
      out += renderCardSection("Forgotten favorites", fg.slice(0, 10));
    }
  }

  // 5. Additional Shelves (deduplicated)
  if (ok && Array.isArray(data.shelves)) {
    data.shelves.forEach(s => {
      const fresh = (s.contents || []).filter(t => t.videoId && !state.homeSeenIds.has(t.videoId));
      if (fresh.length >= 3) {
        fresh.forEach(t => state.homeSeenIds.add(t.videoId));
        out += renderCardSection(s.title, fresh);
      }
    });
  }

  body.innerHTML = out || `<p class="muted-center">Search any song to start listening</p>`;
  bindHorizontalWheelScroll(body);
  setupHomeInfiniteScroll();
}

function bindHorizontalWheelScroll(container) {
  container.querySelectorAll(".qp-scroller, .h-strip").forEach(el => {
    el.addEventListener("wheel", e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.shiftKey) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  });
}

function getHomeSeedArtists() {
  if (!isSignedIn()) return [];
  const counts = {};
  [...state.likedTracks, ...state.history].forEach(t => {
    const a = t.artists?.[0]?.name;
    if (a && a !== "Unknown") counts[a] = (counts[a] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
}

function isNearHomeBottom() {
  const rootEl = document.getElementById("view");
  if (!rootEl || !document.getElementById("homeMoreShelves")) return false;
  return (rootEl.scrollHeight - rootEl.scrollTop - rootEl.clientHeight) < 1600;
}

function fillHomeBuffer(targetDepth = 3) {
  if (!navigator.onLine || !document.getElementById("homeMoreShelves")) return Promise.resolve();
  if (state.homeBufferPromise) return state.homeBufferPromise;

  state.homeBufferPromise = (async () => {
    try {
      const seeds = encodeURIComponent(getHomeSeedArtists().join(","));
      let emptyStreak = 0;
      while (state.homeShelfBuffer.length < targetDepth && document.getElementById("homeMoreShelves") && emptyStreak < 3) {
        const p = state.homeNextFetchPage++;
        const excl = encodeURIComponent([...state.homeSeenIds].slice(-120).join(","));
        const { ok, data } = await apiFetch(`/api/home/more?page=${p}&seeds=${seeds}&exclude=${excl}`);
        if (ok && Array.isArray(data.shelves) && data.shelves.length) {
          const freshShelves = [];
          for (const s of data.shelves) {
            const uniqueTracks = (s.contents || []).filter(t => t.videoId && !state.homeSeenIds.has(t.videoId));
            if (uniqueTracks.length >= 3) {
              uniqueTracks.forEach(t => state.homeSeenIds.add(t.videoId));
              freshShelves.push({ title: s.title, contents: uniqueTracks });
            }
          }
          if (freshShelves.length) {
            emptyStreak = 0;
            state.homeShelfBuffer.push(freshShelves);
            if (isNearHomeBottom()) appendOneBufferedPage();
          } else {
            emptyStreak++;
          }
        } else {
          break;
        }
      }
    } finally {
      state.homeBufferPromise = null;
    }
  })();
  return state.homeBufferPromise;
}

function appendOneBufferedPage() {
  const container = document.getElementById("homeMoreShelves");
  if (!container || !state.homeShelfBuffer.length) return false;
  const shelves = state.homeShelfBuffer.shift();
  let html = "";
  shelves.forEach(s => {
    if (s.contents?.length) html += renderCardSection(s.title, s.contents);
  });
  if (html) container.insertAdjacentHTML("beforeend", html);
  return true;
}

function checkHomeInfiniteScroll() {
  if (!document.getElementById("homeMoreShelves")) return;
  if (!isNearHomeBottom()) return;
  // Flush up to 2 buffered pages if user scrolled fast, then immediately refill buffer
  if (appendOneBufferedPage()) {
    if (isNearHomeBottom()) appendOneBufferedPage();
    fillHomeBuffer(3);
  } else {
    fillHomeBuffer(3);
  }
}

function setupHomeInfiniteScroll() {
  const rootEl = document.getElementById("view");
  if (!rootEl) return;
  if (state.homeScrollHandler) rootEl.removeEventListener("scroll", state.homeScrollHandler);
  state.homeScrollHandler = () => checkHomeInfiniteScroll();
  rootEl.addEventListener("scroll", state.homeScrollHandler, { passive: true });
  // Immediately pre-buffer 3 pages into RAM so scrolling is instant
  fillHomeBuffer(3);
}

function pickMood(m) {
  state.homeMood = state.homeMood === m ? "" : m;
  renderHome();
}

function openArtist(name, browseId = "") {
  if (!name && !browseId) return;
  closeFullPlayer();
  navTo("artist", { name: name || "", browseId: browseId || "" });
}

function openCurrentArtist() {
  const t = state.queue[state.index];
  if (!t) return;
  const primary = t.artists?.[0]?.name || "";
  if (primary && primary !== "Unknown") openArtist(primary);
}

function searchArtist(name, browseId = "") {
  openArtist(name, browseId);
}

function renderQpRow(t, lid, idx) {
  const thumb = t.thumbnails?.[t.thumbnails.length - 1]?.url || "";
  const artist = t.artists?.map(a => a.name).join(", ") || "";
  const liked = state.likedIds.has(t.videoId);
  const off = offlineStore.isOfflineReady(t.videoId);
  return `<div class="qp-row">
    <div class="qp-main" onclick="playFromList('${lid}', ${idx}, true)">
      <img class="qp-thumb" src="${esc(thumb)}" loading="lazy" />
      <div class="qp-meta">
        <div class="qp-title">${esc(t.title)}</div>
        <div class="qp-sub">
          ${liked ? `<span class="badge-heart">♥</span>` : ""}
          ${t.isExplicit ? `<span class="badge-e">E</span>` : ""}
          ${off ? `<span class="badge-off" title="Available offline">✓</span>` : ""}
          <span><span class="artist-link" onclick="event.stopPropagation(); openArtist('${escJs(t.artists?.[0]?.name || "")}')">${esc(artist)}</span>${t.duration ? " • " + esc(t.duration) : ""}</span>
        </div>
      </div>
    </div>
    <button class="t-icon-btn" onclick="openTrackMenu('${lid}', ${idx})">${ICO.more}</button>
  </div>`;
}

function renderCardSection(title, tracks) {
  const lid = registerList(tracks);
  const items = state.trackLists[lid];
  if (!items.length) return "";
  return `<div class="sec-head"><h2>${esc(title)}</h2></div>
    <div class="card-grid">${items.map((t, i) => {
      const thumb = t.thumbnails?.[t.thumbnails.length - 1]?.url || "";
      const artist = t.artists?.map(a => a.name).join(", ") || "";
      return `<div class="m-card" onclick="playFromList('${lid}', ${i}, true)">
        <div class="m-art"><img src="${esc(thumb)}" loading="lazy" /></div>
        <div class="m-title">${esc(t.title)}</div>
        <div class="m-sub">${esc(artist)}</div>
      </div>`;
    }).join("")}</div>`;
}

async function playRandomMix() {
  toast("Shuffling...");
  const { ok, data } = await apiFetch("/api/random-mix");
  if (ok && data.tracks?.length) {
    state.queue = data.tracks;
    state.index = 0;
    playTrack(state.queue[0]);
    return;
  }
  const offlinePool = [...Object.values(offlineStore.downloads), ...Object.values(offlineStore.cachedMeta)];
  if (offlinePool.length) {
    state.queue = [...offlinePool].sort(() => Math.random() - 0.5);
    state.index = 0;
    playTrack(state.queue[0]);
  }
}


/* ==================== DEDICATED ARTIST PAGE ==================== */
async function renderArtist(param) {
  const name = typeof param === "string" ? param : (param?.name || "");
  const browseId = typeof param === "object" ? (param?.browseId || "") : "";
  document.getElementById("pageTitle").textContent = name || "Artist";
  const view = document.getElementById("view");
  view.innerHTML = `<p class="muted-center">Loading artist...</p>`;

  const qs = new URLSearchParams();
  if (name) qs.set("name", name);
  if (browseId) qs.set("id", browseId);
  const { ok, data } = await apiFetch(`/api/artist?${qs.toString()}`);
  if (!ok || !data?.name) {
    view.innerHTML = `<p class="muted-center">Could not load artist</p>`;
    return;
  }

  document.getElementById("pageTitle").textContent = data.name;
  const lid = registerList(data.songs || []);
  const songs = state.trackLists[lid] || [];

  let html = `
    <div class="artist-hero">
      ${data.thumbnail ? `<img class="artist-hero-img" src="${esc(data.thumbnail)}" />` : `<div class="artist-hero-img smart-art art-cached">${ICO.music}</div>`}
      <div class="artist-hero-info">
        <h2>${esc(data.name)}</h2>
        ${data.subscribers ? `<p>${esc(data.subscribers)}</p>` : ""}
        ${data.description ? `<p>${esc(data.description)}</p>` : ""}
        ${songs.length ? `<div class="artist-hero-btns">
          <button class="m3-btn-primary" onclick="playFromList('${lid}', 0)">${ICO.play} Play</button>
          <button class="m3-btn-tonal" onclick="playShuffled('${lid}')">${ICO.shuffle} Shuffle</button>
          <button class="m3-btn-tonal" onclick="startArtistRadio('${escJs(songs[0].videoId)}')">${ICO.radio} Radio</button>
        </div>` : ""}
      </div>
    </div>`;

  if (songs.length) {
    html += `<div class="sec-head" style="max-width:860px;margin:18px auto 10px"><h2>Top songs</h2></div>
      <div class="track-list">${songs.map((t, i) => renderTrackRow(t, lid, i, false, "", "", true)).join("")}</div>`;
  }

  if (data.albums?.length) {
    html += `<div class="sec-head" style="max-width:860px;margin:24px auto 12px"><h2>Albums & Singles</h2></div>
      <div class="h-strip" style="max-width:860px;margin:0 auto">${data.albums.map(al => `
        <div class="keep-card" onclick="navTo('playlist', '${escJs(al.browseId)}')">
          <div class="keep-art">${al.thumbnail ? `<img src="${esc(al.thumbnail)}" loading="lazy" />` : `<div class="smart-art art-cached">${ICO.music}</div>`}</div>
          <div class="m-title">${esc(al.title)}</div>
          <div class="m-sub">${esc(al.type)}${al.year ? " • " + esc(al.year) : ""}</div>
        </div>`).join("")}</div>`;
  }

  if (data.related?.length) {
    html += `<div class="sec-head" style="max-width:860px;margin:24px auto 12px"><h2>Fans also like</h2></div>
      <div class="h-strip" style="max-width:860px;margin:0 auto">${data.related.map(r => `
        <div class="artist-card" onclick="openArtist('${escJs(r.name)}', '${escJs(r.browseId)}')">
          <div class="artist-art">${r.thumbnail ? `<img src="${esc(r.thumbnail)}" loading="lazy" />` : `<div class="smart-art art-cached">${ICO.music}</div>`}</div>
          <div class="m-title">${esc(r.name)}</div>
          <div class="m-sub">${esc(r.subscribers || "Artist")}</div>
        </div>`).join("")}</div>`;
  }

  view.innerHTML = html;
  bindHorizontalWheelScroll(view);
}

async function startArtistRadio(videoId) {
  toast("Starting radio...");
  const { ok, data } = await apiFetch(`/api/radio/${encodeURIComponent(videoId)}`);
  if (ok && data.tracks?.length) {
    state.queue = data.tracks;
    state.index = 0;
    playTrack(state.queue[0]);
  }
}

/* ==================== SEARCH (STRICTLY MUSIC) ==================== */
function renderSearch(initialQuery = "") {
  document.getElementById("pageTitle").textContent = "Search";
  const view = document.getElementById("view");
  view.innerHTML = `
    <div class="search-pill-bar">
      ${ICO.search}
      <input type="text" id="searchBox" placeholder="Search songs, artists, albums" value="${esc(initialQuery)}"
        onkeydown="if(event.key==='Enter') execSearch()" />
      <button class="m3-btn-tonal" onclick="execSearch()">Search</button>
    </div>
    <div class="chip-row" id="searchTypes">
      ${["songs", "albums", "artists", "playlists"].map(k =>
        `<button class="chip ${state.searchType === k ? 'active' : ''}" onclick="setSearchType('${k}', this)">${k[0].toUpperCase() + k.slice(1)}</button>`
      ).join("")}
    </div>
    <div id="searchResults"></div>`;
  const box = document.getElementById("searchBox");
  box.focus();
  if (initialQuery) execSearch();
  else renderRecentSearches();
}

function setSearchType(type, btn) {
  state.searchType = type;
  document.querySelectorAll("#searchTypes .chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  if (document.getElementById("searchBox").value.trim()) execSearch();
}

function renderRecentSearches() {
  const box = document.getElementById("searchResults");
  if (!state.recentSearches.length) {
    box.innerHTML = `<p class="muted-center">Search YouTube Music</p>`;
    return;
  }
  box.innerHTML = `<div class="track-list">${state.recentSearches.map((q, i) =>
    `<div class="track-row">
      <div class="track-main" onclick="runRecentSearch(${i})">
        <span style="color:var(--muted);width:20px;display:inline-flex">${ICO.history}</span>
        <span class="track-title">${esc(q)}</span>
      </div>
      <button class="t-icon-btn" onclick="removeSearch(${i})">✕</button>
    </div>`
  ).join("")}</div>`;
}

function runRecentSearch(i) {
  const q = state.recentSearches[i];
  if (!q) return;
  const box = document.getElementById("searchBox");
  if (box) { box.value = q; execSearch(); }
}

function removeSearch(i) {
  state.recentSearches.splice(i, 1);
  writeScopedJson("searches", state.recentSearches);
  renderRecentSearches();
}

async function execSearch() {
  const q = document.getElementById("searchBox").value.trim();
  if (!q) return renderRecentSearches();
  state.recentSearches = [q, ...state.recentSearches.filter(x => x !== q)].slice(0, 10);
  writeScopedJson("searches", state.recentSearches);
  const box = document.getElementById("searchResults");
  box.innerHTML = `<p class="muted-center">Searching...</p>`;
  const { ok, data } = await apiFetch(`/api/search?q=${encodeURIComponent(q)}&type=${state.searchType}`);
  if (!ok || !Array.isArray(data) || !data.length) {
    box.innerHTML = `<p class="muted-center">No results</p>`;
    return;
  }
  if (state.searchType === "playlists" || state.searchType === "albums") {
    box.innerHTML = `<div class="card-grid">${data.map(p => {
      const thumb = p.thumbnails?.[p.thumbnails.length - 1]?.url || "";
      const pid = p.playlistId || p.browseId;
      return `<div class="m-card" onclick="navTo('playlist', '${esc(pid)}')">
        <div class="m-art"><img src="${esc(thumb)}" loading="lazy" /></div>
        <div class="m-title">${esc(p.title)}</div>
        <div class="m-sub">${esc(p.author || p.artists?.map(a => a.name).join(", ") || "")}</div>
      </div>`;
    }).join("")}</div>`;
    return;
  }
  if (state.searchType === "artists") {
    box.innerHTML = `<div class="card-grid">${data.map(a => {
      const thumb = a.thumbnails?.[a.thumbnails.length - 1]?.url || "";
      return `<div class="artist-card" style="width:auto" onclick="openArtist('${escJs(a.artist || a.title)}', '${escJs(a.browseId || '')}')">
        <div class="artist-art" style="margin:0 auto 8px"><img src="${esc(thumb)}" loading="lazy" /></div>
        <div class="m-title">${esc(a.artist || a.title)}</div>
        <div class="m-sub">Artist</div>
      </div>`;
    }).join("")}</div>`;
    return;
  }
  const lid = registerList(data);
  box.innerHTML = `<div class="track-list">${state.trackLists[lid].map((t, i) => renderTrackRow(t, lid, i, false, "", "", true)).join("")}</div>`;
}

/* ==================== LIBRARY ==================== */
async function renderLibrary(keepFocus = false) {
  document.getElementById("pageTitle").textContent = "Library";
  const view = document.getElementById("view");

  if (!isSignedIn()) {
    view.innerHTML = `<div style="text-align:center;margin-top:64px">
      <p class="muted-center" style="margin-bottom:18px">Sign in to sync your Liked songs, playlists, and downloads</p>
      <a class="signin-pill" href="/oauth/login">Sign in with Google</a>
    </div>`;
    return;
  }

  const dlCount = Object.keys(offlineStore.downloads).length;
  const cacheCount = Object.keys(offlineStore.cachedMeta).length;
  const smartCards = [
    { id: "LM", title: "Liked", sub: `${state.likedTracks.length} songs`, cls: "art-liked", ico: ICO.heart },
    { id: "DOWNLOADED", title: "Downloaded", sub: `${dlCount} offline`, cls: "art-dl", ico: ICO.dl },
    { id: "TOP100", title: "My top 100", sub: "Most played", cls: "art-top", ico: ICO.top },
    { id: "CACHED", title: "Cached", sub: `${cacheCount} cached`, cls: "art-cached", ico: ICO.sync },
  ];

  let pls = [...state.playlists];
  if (state.libQuery) {
    const q = state.libQuery.toLowerCase();
    pls = pls.filter(p => p.title.toLowerCase().includes(q));
  }
  if (state.libSort === "az") pls.sort((a, b) => a.title.localeCompare(b.title));
  if (state.libSort === "count") pls.sort((a, b) => (b.count || 0) - (a.count || 0));

  const allTracks = [...state.likedTracks, ...Object.values(offlineStore.downloads), ...state.history]
    .filter((v, i, a) => v?.videoId && a.findIndex(x => x.videoId === v.videoId) === i);

  let html = `
    <div class="chip-row">
      ${[["all","All"],["tracks","Tracks"],["playlists","Playlists"],["artists","Artists"]].map(([k, lbl]) =>
        `<button class="chip ${state.libFilter === k ? 'active' : ''}" onclick="state.libFilter='${k}';renderLibrary()">${lbl}</button>`
      ).join("")}
    </div>
    <div class="lib-toolbar">
      <div class="lib-toolbar-left">
        <select class="sort-select" onchange="state.libSort=this.value;renderLibrary()">
          <option value="date" ${state.libSort === 'date' ? 'selected' : ''}>Date added</option>
          <option value="az" ${state.libSort === 'az' ? 'selected' : ''}>Name A–Z</option>
          <option value="count" ${state.libSort === 'count' ? 'selected' : ''}>Track count</option>
        </select>
        <input id="libFilterInput" class="sort-select" style="width:155px;cursor:text" placeholder="Filter..." value="${esc(state.libQuery)}"
          oninput="state.libQuery=this.value;renderLibrary(true)" />
      </div>
      <div class="pill-toggle">
        <button class="${state.libView === 'list' ? 'active' : ''}" onclick="setLibView('list')">☰</button>
        <button class="${state.libView === 'grid' ? 'active' : ''}" onclick="setLibView('grid')">⊞</button>
      </div>
    </div>`;

  if (state.libFilter === "tracks") {
    const filtered = state.libQuery ? allTracks.filter(t => t.title.toLowerCase().includes(state.libQuery.toLowerCase())) : allTracks;
    const lid = registerList(filtered);
    html += filtered.length
      ? `<div class="track-list">${filtered.map((t, i) => renderTrackRow(t, lid, i)).join("")}</div>`
      : `<p class="muted-center">No tracks yet</p>`;
  } else if (state.libFilter === "artists") {
    const amap = {};
    allTracks.forEach(t => {
      const a = t.artists?.[0]?.name;
      if (!a || a === "Unknown") return;
      if (!amap[a]) amap[a] = { name: a, count: 0, thumb: t.thumbnails?.[t.thumbnails.length - 1]?.url || "" };
      amap[a].count++;
    });
    const artists = Object.values(amap).sort((a, b) => b.count - a.count);
    html += `<div class="card-grid">${artists.map(a => `
      <div class="artist-card" style="width:auto" onclick="searchArtist('${escJs(a.name)}')">
        <div class="artist-art" style="margin:0 auto 8px">${a.thumb ? `<img src="${esc(a.thumb)}" loading="lazy" />` : `<div class="smart-art art-cached">${ICO.music}</div>`}</div>
        <div class="m-title">${esc(a.name)}</div>
        <div class="m-sub">${a.count} songs</div>
      </div>`).join("")}</div>`;
  } else if (state.libView === "grid") {
    html += `<div class="card-grid">`;
    if (state.libFilter === "all") {
      smartCards.forEach(c => {
        html += `<div class="m-card" onclick="navTo('playlist', '${c.id}')">
          <div class="m-art"><div class="smart-art ${c.cls}">${c.ico}</div></div>
          <div class="m-title">${c.title}</div>
          <div class="m-sub">${c.sub}</div>
        </div>`;
      });
    }
    pls.forEach(p => {
      html += `<div class="m-card" onclick="navTo('playlist', '${esc(p.playlistId)}')">
        <div class="m-art">${p.thumbnail ? `<img src="${esc(p.thumbnail)}" loading="lazy" />` : `<div class="smart-art art-cached">${ICO.music}</div>`}</div>
        <div class="m-title">${esc(p.title)}</div>
        <div class="m-sub">${p.count} songs</div>
      </div>`;
    });
    html += `</div>`;
  } else {
    html += `<div class="track-list">`;
    if (state.libFilter === "all") {
      smartCards.forEach(c => {
        html += `<div class="track-row" style="cursor:pointer" onclick="navTo('playlist', '${c.id}')">
          <div class="track-main">
            <div class="track-thumb smart-art ${c.cls}">${c.ico}</div>
            <div class="track-text"><div class="track-title">${c.title}</div><div class="track-sub">${c.sub}</div></div>
          </div>
        </div>`;
      });
    }
    pls.forEach(p => {
      html += `<div class="track-row" style="cursor:pointer" onclick="navTo('playlist', '${esc(p.playlistId)}')">
        <div class="track-main">
          ${p.thumbnail ? `<img class="track-thumb" src="${esc(p.thumbnail)}" />` : `<div class="track-thumb smart-art art-cached">${ICO.music}</div>`}
          <div class="track-text"><div class="track-title">${esc(p.title)}</div><div class="track-sub">${p.count} songs</div></div>
        </div>
      </div>`;
    });
    html += `</div>`;
  }

  if (state.auth) html += `<button class="fab-new-pl" onclick="openCreatePlaylist()">+ New playlist</button>`;
  view.innerHTML = html;
  if (keepFocus) {
    const inp = document.getElementById("libFilterInput");
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
  if (!keepFocus && navigator.onLine) syncAccount(false);
}

function setLibView(v) {
  state.libView = v;
  localStorage.setItem("metrolist_lib_view", v);
  renderLibrary();
}

/* ==================== PLAYLIST DETAIL ==================== */
async function renderPlaylist(id) {
  state.plSearch = "";
  state.plSort = "default";
  state.plReorder = false;
  document.getElementById("pageTitle").textContent = "Playlist";
  const view = document.getElementById("view");
  view.innerHTML = `<p class="muted-center">Loading...</p>`;

  let data;
  if (id === "DOWNLOADED") {
    const tracks = Object.values(offlineStore.downloads).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    data = { playlistId: "DOWNLOADED", title: "Downloaded", description: "", owned: false, tracks };
  } else if (id === "CACHED") {
    const tracks = Object.values(offlineStore.cachedMeta).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    data = { playlistId: "CACHED", title: "Cached", description: "", owned: false, tracks };
  } else {
    const res = await apiFetch(`/api/playlist/${encodeURIComponent(id)}`);
    if (res.ok) {
      data = res.data;
    } else if (id === "LM" && state.likedTracks.length) {
      data = { playlistId: "LM", title: "Liked songs", description: "", owned: false, tracks: state.likedTracks };
    } else {
      view.innerHTML = `<p class="muted-center">Could not load playlist</p>`;
      return;
    }
  }

  state.currentPlaylist = data;
  document.getElementById("pageTitle").textContent = data.title;
  drawPlaylistView();

  if (data.owned && navigator.onLine) {
    const sug = await apiFetch(`/api/suggestions/${encodeURIComponent(id)}`);
    const box = document.getElementById("plSuggestions");
    if (box && sug.ok && sug.data.tracks?.length) {
      const sLid = registerList(sug.data.tracks);
      box.innerHTML = `<div class="sec-head" style="max-width:860px;margin:26px auto 12px"><h2>Suggestions</h2></div>
        <div class="track-list">${sug.data.tracks.map((t, i) => `
          <div class="track-row">
            <div class="track-main" onclick="playFromList('${sLid}', ${i}, true)">
              <img class="track-thumb" src="${esc(t.thumbnails?.[t.thumbnails.length - 1]?.url || '')}" loading="lazy" />
              <div class="track-text">
                <div class="track-title">${esc(t.title)}</div>
                <div class="track-sub">${esc(t.artists?.map(a => a.name).join(", "))}</div>
              </div>
            </div>
            <button class="m3-btn-tonal" onclick="quickAddSuggested('${esc(id)}', '${esc(t.videoId)}', this)">+ Add</button>
          </div>`).join("")}</div>`;
    }
  }
}

function drawPlaylistView(keepFocus = false) {
  const data = state.currentPlaylist;
  if (!data) return;
  const id = data.playlistId;
  let tracks = [...(data.tracks || [])];

  if (state.plSearch) {
    const q = state.plSearch.toLowerCase();
    tracks = tracks.filter(t => t.title.toLowerCase().includes(q) || (t.artists?.map(a => a.name).join(" ") || "").toLowerCase().includes(q));
  }
  if (state.plSort === "title") tracks.sort((a, b) => a.title.localeCompare(b.title));
  if (state.plSort === "artist") tracks.sort((a, b) => (a.artists?.[0]?.name || "").localeCompare(b.artists?.[0]?.name || ""));

  const totalSec = tracks.reduce((acc, t) => acc + (t.durationSec || 0), 0);
  const mins = Math.round(totalSec / 60);
  const durLabel = mins >= 60 ? `${Math.floor(mins / 60)} hr ${mins % 60} min` : (mins > 0 ? `${mins} min` : "");
  const lid = registerList(tracks);

  let artHtml = `<div class="smart-art art-cached">${ICO.music}</div>`;
  if (id === "LM") artHtml = `<div class="smart-art art-liked">${ICO.heart}</div>`;
  else if (id === "DOWNLOADED") artHtml = `<div class="smart-art art-dl">${ICO.dl}</div>`;
  else if (id === "TOP100") artHtml = `<div class="smart-art art-top">${ICO.top}</div>`;
  else if (id === "CACHED") artHtml = `<div class="smart-art art-cached">${ICO.sync}</div>`;
  else if (data.thumbnail) artHtml = `<img src="${esc(data.thumbnail)}" />`;

  document.getElementById("view").innerHTML = `
    <div class="pl-hero-wrap">
      <div class="pl-cover-lg">${artHtml}</div>
      <div class="pl-info-card">
        <div>
          <h2>${esc(data.title)}</h2>
          <p>${tracks.length} songs${durLabel ? " • " + durLabel : ""}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${tracks.length ? `<button class="m3-btn-tonal" onclick="downloadAllFromList('${lid}')">${ICO.dl} Download</button>` : ""}
          ${data.owned ? `
            <button class="m3-btn-tonal" onclick="openEditPlaylist()">${ICO.edit}</button>
            <button class="m3-btn-tonal" style="color:var(--danger)" onclick="deletePlaylist('${esc(id)}')">${ICO.trash}</button>
          ` : ""}
        </div>
      </div>
      ${tracks.length ? `<div class="pl-action-row">
        <button class="m3-btn-primary" onclick="playShuffled('${lid}')">${ICO.shuffle} Shuffle</button>
        <button class="m3-btn-primary" onclick="playFromList('${lid}', 0)">${ICO.play} Play all</button>
      </div>` : ""}
      <div class="pl-tools-row">
        <div style="display:flex;gap:8px;align-items:center">
          <select class="sort-select" onchange="state.plSort=this.value;drawPlaylistView()">
            <option value="default" ${state.plSort==='default'?'selected':''}>Date added</option>
            <option value="title" ${state.plSort==='title'?'selected':''}>Title</option>
            <option value="artist" ${state.plSort==='artist'?'selected':''}>Artist</option>
          </select>
          ${data.owned ? `<button class="m3-btn-tonal ${state.plReorder ? 'active' : ''}" onclick="state.plReorder=!state.plReorder;drawPlaylistView()">Reorder</button>` : ""}
        </div>
        <input id="plSearchInput" class="sort-select" style="width:170px;cursor:text" placeholder="Search playlist..." value="${esc(state.plSearch)}"
          oninput="state.plSearch=this.value;drawPlaylistView(true)" />
      </div>
    </div>
    <div class="track-list">
      ${tracks.length ? tracks.map((t, i) => renderTrackRow(t, lid, i, data.owned, id)).join("") : `<p class="muted-center">No songs</p>`}
    </div>
    <div id="plSuggestions"></div>`;
  if (keepFocus) {
    const inp = document.getElementById("plSearchInput");
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
}

async function quickAddSuggested(playlistId, videoId, btn) {
  btn.textContent = "Added";
  btn.disabled = true;
  const { ok } = await apiFetch(`/api/playlists/${encodeURIComponent(playlistId)}/items`, {
    method: "POST", body: JSON.stringify({ videoId }),
  });
  if (ok) { renderPlaylist(playlistId); syncAccount(false); }
}

async function movePlaylistItem(idx, dir) {
  const pl = state.currentPlaylist;
  if (!pl?.tracks) return;
  const target = idx + dir;
  if (target < 0 || target >= pl.tracks.length) return;
  const item = pl.tracks[idx];
  pl.tracks.splice(idx, 1);
  pl.tracks.splice(target, 0, item);
  drawPlaylistView();
  if (item.playlistItemId) {
    await apiFetch(`/api/playlist-items/${encodeURIComponent(item.playlistItemId)}`, {
      method: "PUT",
      body: JSON.stringify({ playlistId: pl.playlistId, videoId: item.videoId, position: target }),
    });
  }
}

function renderTrackRow(t, lid, idx, owned = false, playlistId = "", timeLabel = "", autoRadio = false) {
  const thumb = t.thumbnails?.[t.thumbnails.length - 1]?.url || "";
  const artist = t.artists?.map(a => a.name).join(", ") || "";
  const liked = state.likedIds.has(t.videoId);
  const off = offlineStore.isOfflineReady(t.videoId);
  const reorderBtns = (owned && state.plReorder)
    ? `<button class="t-icon-btn" onclick="movePlaylistItem(${idx}, -1)">↑</button>
       <button class="t-icon-btn" onclick="movePlaylistItem(${idx}, 1)">↓</button>`
    : "";
  return `<div class="track-row">
    <div class="track-main" onclick="playFromList('${lid}', ${idx}, ${autoRadio})">
      <img class="track-thumb" src="${esc(thumb)}" loading="lazy" />
      <div class="track-text">
        <div class="track-title">${esc(t.title)}</div>
        <div class="track-sub">
          ${liked ? `<span class="badge-heart">♥</span>` : ""}
          ${t.isExplicit ? `<span class="badge-e">E</span>` : ""}
          ${off ? `<span class="badge-off">✓</span>` : ""}
          <span><span class="artist-link" onclick="event.stopPropagation(); openArtist('${escJs(t.artists?.[0]?.name || "")}')">${esc(artist)}</span>${t.duration ? " • " + esc(t.duration) : ""}${timeLabel ? " • " + timeLabel : ""}</span>
        </div>
      </div>
    </div>
    <div class="track-actions">
      ${reorderBtns}
      <button class="t-icon-btn" onclick="openTrackMenu('${lid}', ${idx}, ${owned}, '${esc(playlistId)}')">${ICO.more}</button>
    </div>
  </div>`;
}

/* ==================== 3-DOT TRACK MENU ==================== */
function openTrackMenu(lid, idx, owned = false, playlistId = "") {
  const track = state.trackLists[lid]?.[idx];
  if (!track) return;
  showTrackMenuModal(track, owned, playlistId);
}
function openTrackMenuCurrent() {
  if (state.index < 0) return;
  showTrackMenuModal(state.queue[state.index], false, "");
}
function showTrackMenuModal(track, owned = false, playlistId = "") {
  state.pendingTrack = track;
  const liked = state.likedIds.has(track.videoId);
  const dl = offlineStore.isDownloaded(track.videoId);
  const thumb = track.thumbnails?.[track.thumbnails.length - 1]?.url || "";
  const artist = track.artists?.map(a => a.name).join(", ") || "";
  document.getElementById("trackMenuBody").innerHTML = `
    <div class="acc-card">
      <div style="display:flex;align-items:center;gap:12px;min-width:0">
        <img class="track-thumb" src="${esc(thumb)}" />
        <div style="min-width:0"><div class="track-title">${esc(track.title)}</div><div class="track-sub">${esc(artist)}</div></div>
      </div>
    </div>
    <button class="acc-menu-btn" onclick="menuAction('next')">${ICO.queueNext} Play next</button>
    <button class="acc-menu-btn" onclick="menuAction('queue')">${ICO.queueAdd} Add to queue</button>
    <button class="acc-menu-btn" onclick="menuAction('artist')">${ICO.people} Go to artist</button>
    <button class="acc-menu-btn" onclick="menuAction('radio')">${ICO.radio} Start radio</button>
    <button class="acc-menu-btn" onclick="menuAction('playlist')">${ICO.music} Add to playlist</button>
    <button class="acc-menu-btn" onclick="menuAction('like')">${liked ? ICO.heart : ICO.heartOut} ${liked ? 'Remove from Liked' : 'Add to Liked'}</button>
    <button class="acc-menu-btn" onclick="menuAction('download')">${dl ? ICO.check : ICO.dl} ${dl ? 'Remove download' : 'Download'}</button>
    ${owned && track.playlistItemId ? `<button class="acc-menu-btn" style="color:var(--danger)" onclick="menuAction('remove', '${esc(playlistId)}')">${ICO.trash} Remove from playlist</button>` : ""}
    <div class="m3-dialog-actions"><button class="m3-btn-tonal" onclick="document.getElementById('trackMenuModal').close()">Close</button></div>`;
  document.getElementById("trackMenuModal").showModal();
}

async function menuAction(act, playlistId = "") {
  const t = state.pendingTrack;
  document.getElementById("trackMenuModal").close();
  if (!t) return;
  if (act === "next") {
    if (!state.queue.length) { state.queue = [t]; state.index = 0; playTrack(t); }
    else { state.queue.splice(state.index + 1, 0, t); renderQueue(); toast("Playing next"); }
  } else if (act === "queue") {
    state.queue.push(t);
    renderQueue();
    toast("Added to queue");
  } else if (act === "artist") {
    const primary = t.artists?.[0]?.name || "";
    if (primary && primary !== "Unknown") openArtist(primary);
  } else if (act === "radio") {
    toast("Starting radio...");
    const { ok, data } = await apiFetch(`/api/radio/${encodeURIComponent(t.videoId)}`);
    if (ok && data.tracks?.length) { state.queue = data.tracks; state.index = 0; playTrack(state.queue[0]); }
  } else if (act === "playlist") {
    if (!state.auth) return toast("Sign in first");
    showPicker();
  } else if (act === "like") {
    toggleLike(t.videoId);
  } else if (act === "download") {
    if (offlineStore.isDownloaded(t.videoId)) {
      await offlineStore.removeDownload(t.videoId);
      toast("Removed download");
      if (state.currentPlaylist?.playlistId === "DOWNLOADED") renderPlaylist("DOWNLOADED");
    } else {
      toast("Downloading...");
      const ok = await offlineStore.saveTrack(t, true);
      toast(ok ? "Downloaded" : "Download failed");
    }
    updatePlayerMetaIcons();
  } else if (act === "remove") {
    const { ok } = await apiFetch(`/api/playlist-items/${encodeURIComponent(t.playlistItemId)}`, { method: "DELETE" });
    if (ok) { renderPlaylist(playlistId); syncAccount(false); toast("Removed"); }
  }
}

async function downloadAllFromList(lid) {
  const tracks = state.trackLists[lid] || [];
  if (!tracks.length) return;
  toast(`Downloading ${tracks.length} songs...`);
  let saved = 0;
  for (const t of tracks) {
    if (!offlineStore.isDownloaded(t.videoId)) {
      const ok = await offlineStore.saveTrack(t, true);
      if (ok) saved++;
    } else saved++;
  }
  toast(`Saved ${saved} songs`);
  if (state.currentPlaylist) drawPlaylistView();
}

/* ==================== HISTORY ==================== */
async function renderHistory() {
  document.getElementById("pageTitle").textContent = "Listening history";
  const view = document.getElementById("view");
  if (!isSignedIn()) {
    view.innerHTML = `<p class="muted-center">Sign in to view listening history</p>`;
    return;
  }
  const { ok, data } = await apiFetch("/api/history");
  if (ok && Array.isArray(data)) {
    state.history = data;
    writeScopedJson("history", data);
  }
  const lid = registerList(state.history);
  const now = Math.floor(Date.now() / 1000);
  const ago = ts => {
    const d = Math.max(1, now - (ts || now));
    if (d < 60) return "just now";
    if (d < 3600) return `${Math.floor(d / 60)}m ago`;
    if (d < 86400) return `${Math.floor(d / 3600)}h ago`;
    return `${Math.floor(d / 86400)}d ago`;
  };
  view.innerHTML = `
    <div class="search-pill-bar" style="max-width:860px;margin:0 auto 14px">
      ${ICO.search}
      <input type="text" placeholder="Search history" oninput="filterHistory(this.value)" />
    </div>
    <div id="histList">
      ${state.history.length
        ? `<div class="track-list">${state.history.map((t, i) => renderTrackRow(t, lid, i, false, "", ago(t.playedAt), true)).join("")}</div>`
        : `<p class="muted-center">No listening history yet</p>`}
    </div>`;
}

function filterHistory(q) {
  const items = q ? state.history.filter(t => t.title.toLowerCase().includes(q.toLowerCase())) : state.history;
  const lid = registerList(items);
  document.getElementById("histList").innerHTML = `<div class="track-list">${items.map((t, i) => renderTrackRow(t, lid, i, false, "", "", true)).join("")}</div>`;
}

/* ==================== STATISTICS & RECAP ==================== */
async function renderStats() {
  document.getElementById("pageTitle").textContent = "Statistics";
  const view = document.getElementById("view");
  if (!isSignedIn()) {
    view.innerHTML = `<p class="muted-center">Sign in to view statistics</p>`;
    return;
  }
  view.innerHTML = `<p class="muted-center">Loading...</p>`;
  const { ok, data } = await apiFetch(`/api/stats?range=${state.statsRange}`);
  const s = ok ? data : { totalPlays: 0, totalMinutes: 0, uniqueArtists: 0, uniqueTracks: 0, uniqueAlbums: 0, topSongs: [], topArtists: [] };
  const songLid = registerList(s.topSongs.map(x => x.track));

  view.innerHTML = `
    <div class="lib-toolbar">
      <div class="chip-row" style="padding:0">
        ${[["week","This week"],["month","This month"],["all","All time"]].map(([k, lbl]) =>
          `<button class="chip ${state.statsRange===k?'active':''}" onclick="state.statsRange='${k}';renderStats()">${lbl}</button>`
        ).join("")}
      </div>
      <button class="m3-btn-primary" onclick="openRecapModal(${s.totalPlays}, ${s.uniqueArtists}, ${s.uniqueAlbums})">${new Date().getFullYear()} Recap</button>
    </div>
    <div class="chip-row">
      <span class="chip active">${s.totalPlays} plays</span>
      <span class="chip">${s.totalMinutes} min</span>
      <span class="chip">${s.uniqueArtists} artists</span>
      <span class="chip">${s.uniqueTracks} songs</span>
    </div>
    ${s.topArtists.length ? `<div class="sec-head"><h2>Top artists</h2></div>
      <div class="h-strip">${s.topArtists.map(a => `
        <div class="artist-card" onclick="searchArtist('${escJs(a.name)}')">
          <div class="artist-art">${a.thumb ? `<img src="${esc(a.thumb)}" loading="lazy" />` : `<div class="smart-art art-cached">${ICO.music}</div>`}</div>
          <div class="m-title">${esc(a.name)}</div>
          <div class="m-sub">${a.plays} plays</div>
        </div>`).join("")}</div>` : ""}
    ${s.topSongs.length ? `<div class="sec-head"><h2>Top songs</h2></div>
      <div class="track-list">${s.topSongs.map((item, i) => renderTrackRow(item.track, songLid, i, false, "", `${item.count} plays`, true)).join("")}</div>` : `<p class="muted-center">Play songs to build statistics</p>`}`;
}

function openRecapModal(plays, artists, albums) {
  document.getElementById("recapBody").innerHTML = `
    <div style="background:linear-gradient(135deg, var(--secondary-container), var(--surface));padding:26px 22px;border-radius:22px;text-align:center">
      <div style="display:inline-block;background:var(--primary);color:var(--on-primary);padding:6px 14px;border-radius:10px;font-weight:800;font-size:14px">You pressed play.</div>
      <div style="font-size:56px;font-weight:800;line-height:1.1;margin:14px 0 18px;color:var(--primary)">${new Date().getFullYear()}</div>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
        <span class="chip active">${plays} plays</span>
        <span class="chip active">${artists} artists</span>
        <span class="chip active">${albums} albums</span>
      </div>
    </div>
    <div class="m3-dialog-actions"><button class="m3-btn-tonal" onclick="document.getElementById('recapModal').close()">Close</button></div>`;
  document.getElementById("recapModal").showModal();
}

/* ==================== LISTEN TOGETHER ==================== */
function getUsername() {
  return state.settings.username || state.auth?.user?.name?.split(" ")[0] || "Listener";
}

function renderTogether() {
  document.getElementById("pageTitle").textContent = "Listen Together";
  const view = document.getElementById("view");
  const u = getUsername();
  const active = state.room.code;

  let body = `
    <div class="narrow-page">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px">
        <div>
          <h2 style="font-size:28px;font-weight:800;line-height:1.15">Listen<br>Together</h2>
          <p style="font-size:13px;color:var(--muted);margin-top:6px">Listen with friends in real time.</p>
        </div>
        <div style="width:62px;height:62px;border-radius:22px;background:var(--secondary-container);color:var(--on-secondary-container);display:flex;align-items:center;justify-content:center">${ICO.people}</div>
      </div>
      <div class="seg-toggle">
        <button class="${state.room.tab === 'host' ? 'active' : ''}" onclick="state.room.tab='host';renderTogether()">Host</button>
        <button class="${state.room.tab === 'join' ? 'active' : ''}" onclick="state.room.tab='join';renderTogether()">Join</button>
      </div>`;

  if (active) {
    body += `
      <div class="m3-card" style="flex-direction:column;align-items:stretch;gap:12px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div><div style="font-size:12px;color:var(--muted)">ROOM CODE (${state.room.role.toUpperCase()})</div>
          <div style="font-size:28px;font-weight:800;letter-spacing:4px;color:var(--primary)">${esc(active)}</div></div>
          <button class="m3-btn-tonal" onclick="navigator.clipboard.writeText('${esc(active)}');toast('Copied')">Copy</button>
        </div>
        <button class="m3-btn-tonal" style="color:var(--danger);justify-content:center" onclick="leaveRoom()">Leave room</button>
      </div>`;
  } else if (state.room.tab === "host") {
    body += `
      <h3 style="font-size:20px;font-weight:800;margin-bottom:12px">Host a room</h3>
      <div class="m3-card">
        <div style="display:flex;align-items:center;gap:12px">
          <div class="avatar-btn" style="width:42px;height:42px">${esc(u[0].toUpperCase())}</div>
          <div><div style="font-weight:700">${esc(u)}</div><div style="font-size:12px;color:var(--muted)">Username</div></div>
        </div>
        <button class="m3-btn-tonal" onclick="editUsername()">${ICO.edit} Edit</button>
      </div>
      <button class="m3-btn-primary" style="width:100%;padding:15px" onclick="createRoom()">Create a room</button>`;
  } else {
    body += `
      <h3 style="font-size:20px;font-weight:800;margin-bottom:6px">Join a room</h3>
      <div class="m3-field" style="margin-bottom:14px">
        <label>Room code</label>
        <input type="text" id="joinCodeInput" placeholder="ABC123" style="text-transform:uppercase;letter-spacing:3px;font-weight:700;font-size:18px" />
      </div>
      <button class="m3-btn-primary" style="width:100%;padding:15px" onclick="joinRoom()">Join room</button>`;
  }
  view.innerHTML = body + `</div>`;
}

function editUsername() {
  const name = prompt("Username:", getUsername());
  if (name && name.trim()) {
    state.settings.username = name.trim();
    saveSettings();
    renderTogether();
  }
}

async function createRoom() {
  const cur = state.index >= 0 ? state.queue[state.index] : null;
  const { ok, data } = await apiFetch("/api/room/create", {
    method: "POST",
    body: JSON.stringify({ username: getUsername(), track: cur, playing: !isCurrentlyPaused(), position: getCurrentTime() }),
  });
  if (!ok) return toast("Could not create room");
  state.room.code = data.code;
  state.room.role = "host";
  document.getElementById("roomLivePill").classList.remove("hidden");
  startRoomLoop();
  renderTogether();
  toast(`Room ${data.code}`);
}

async function joinRoom() {
  const code = (document.getElementById("joinCodeInput")?.value || "").trim().toUpperCase();
  if (!code) return;
  const { ok } = await apiFetch(`/api/room/${encodeURIComponent(code)}`, {
    method: "POST", body: JSON.stringify({ joinUser: getUsername() }),
  });
  if (!ok) return toast("Room not found");
  state.room.code = code;
  state.room.role = "guest";
  document.getElementById("roomLivePill").classList.remove("hidden");
  startRoomLoop();
  renderTogether();
  toast(`Joined ${code}`);
}

function leaveRoom() {
  if (state.room.timer) clearInterval(state.room.timer);
  if (state.room.role === "host" && state.room.code) apiFetch(`/api/room/${state.room.code}`, { method: "DELETE" });
  state.room = { code: null, role: null, tab: "host", timer: null };
  document.getElementById("roomLivePill").classList.add("hidden");
  renderTogether();
}

function pushHostState() {
  if (state.room.role !== "host" || !state.room.code) return;
  const cur = state.index >= 0 ? state.queue[state.index] : null;
  apiFetch(`/api/room/${state.room.code}`, {
    method: "POST",
    body: JSON.stringify({ track: cur, playing: !isCurrentlyPaused(), position: getCurrentTime() }),
  });
}

function startRoomLoop() {
  if (state.room.timer) clearInterval(state.room.timer);
  state.room.timer = setInterval(async () => {
    if (!state.room.code) return;
    if (state.room.role === "host") {
      pushHostState();
    } else {
      const { ok, data } = await apiFetch(`/api/room/${state.room.code}`);
      if (!ok) { leaveRoom(); toast("Room ended"); return; }
      if (data.track?.videoId) {
        const curVid = state.queue[state.index]?.videoId;
        if (curVid !== data.track.videoId) {
          state.queue = [data.track];
          state.index = 0;
          await playTrack(data.track, false);
        }
        if (Math.abs(getCurrentTime() - (data.livePosition || 0)) > 2.5) {
          seekToSeconds(data.livePosition || 0, false);
        }
        if (data.playing && isCurrentlyPaused()) { resumePlayback(); }
        else if (!data.playing && !isCurrentlyPaused()) { pausePlayback(); }
      }
    }
  }, 3000);
}

/* ==================== SETTINGS & ACCOUNT ==================== */
function renderSettings() {
  document.getElementById("pageTitle").textContent = "Settings";
  const s = state.settings;
  const dlN = Object.keys(offlineStore.downloads).length;
  const caN = Object.keys(offlineStore.cachedMeta).length;
  const row = (title, sub, key) => `
    <div class="m3-card">
      <div><div style="font-weight:700;font-size:15px">${title}</div><div style="font-size:12px;color:var(--muted)">${sub}</div></div>
      <button class="switch-btn ${s[key] ? 'on' : ''}" onclick="toggleSetting('${key}')"></button>
    </div>`;

  document.getElementById("view").innerHTML = `<div class="narrow-page">
    ${row("Dynamic theme", "Adapt colors to cover art", "dynamicTheme")}
    ${row("Auto-cache songs", "Cache played tracks for offline playback", "autoCache")}
    ${row("Quick picks", "Show on Home", "showQuickPicks")}
    ${row("Speed dial", "Show on Home", "showSpeedDial")}
    ${row("Keep listening", "Show on Home", "showKeepListening")}
    <div class="m3-card">
      <div><div style="font-weight:700;font-size:15px">Offline storage</div><div style="font-size:12px;color:var(--muted)">${dlN} downloaded • ${caN} cached</div></div>
      <button class="m3-btn-tonal" onclick="offlineStore.clearAutoCache().then(()=>{toast('Cache cleared');renderSettings();})">Clear cache</button>
    </div>
    <div class="m3-card">
      <div><div style="font-weight:700;font-size:15px">Backup</div><div style="font-size:12px;color:var(--muted)">History & play counts</div></div>
      <div style="display:flex;gap:8px">
        <button class="m3-btn-tonal" onclick="exportBackup()">Export</button>
        <button class="m3-btn-tonal" onclick="document.getElementById('importFile').click()">Import</button>
        <input type="file" id="importFile" accept=".json" style="display:none" onchange="importBackup(this)" />
      </div>
    </div>
  </div>`;
}

function toggleSetting(key) {
  state.settings[key] = !state.settings[key];
  saveSettings();
  if (key === "dynamicTheme" && !state.settings.dynamicTheme) resetDefaultTheme();
  renderSettings();
}

async function exportBackup() {
  const { ok, data } = await apiFetch("/api/backup");
  if (!ok) return;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "dhia_ales_music_backup.json";
  a.click();
}

async function importBackup(input) {
  const file = input.files?.[0];
  if (!file) return;
  try {
    const json = JSON.parse(await file.text());
    const { ok } = await apiFetch("/api/backup", { method: "POST", body: JSON.stringify(json) });
    toast(ok ? "Restored" : "Invalid file");
  } catch { toast("Invalid JSON"); }
}

function openTokenModal() {
  document.getElementById("accountModal").close();
  document.getElementById("ytmCookieInput").value = state.ytmCookie || "";
  document.getElementById("tokenModal").showModal();
}

async function saveYtmCookie() {
  const val = document.getElementById("ytmCookieInput").value.trim();
  state.ytmCookie = val;
  localStorage.setItem("metrolist_ytm_cookie", val);
  document.getElementById("tokenModal").close();
  offlineStore.reloadScope();
  renderTopAuth();
  await syncAccount(true);
  navTo("home");
}

async function clearYtmCookie() {
  state.ytmCookie = "";
  localStorage.removeItem("metrolist_ytm_cookie");
  document.getElementById("tokenModal").close();
  offlineStore.reloadScope();
  renderTopAuth();
  navTo("home");
  toast("Cleared");
}

function openAccountModal() {
  const u = state.auth?.user || { name: state.ytmCookie ? "YouTube Music" : "Guest", email: "", picture: "" };
  document.getElementById("accountModalBody").innerHTML = `
    <div class="acc-card">
      <div style="display:flex;align-items:center;gap:12px;min-width:0">
        <div class="avatar-btn" style="width:46px;height:46px;flex-shrink:0">${u.picture ? `<img src="${esc(u.picture)}" />` : esc(u.name[0])}</div>
        <div style="min-width:0"><div style="font-weight:800;font-size:16px">${esc(u.name)}</div><div style="font-size:12px;color:var(--muted);overflow:hidden;text-overflow:ellipsis">${esc(u.email)}</div></div>
      </div>
      ${isSignedIn() ? `<button class="t-icon-btn" style="color:var(--danger)" onclick="signOut()" title="Sign out">${ICO.logout}</button>` : `<a class="signin-pill" href="/oauth/login">Sign in</a>`}
    </div>
    <button class="acc-menu-btn" onclick="openTokenModal()">${ICO.key} ${state.ytmCookie ? "Edit YouTube Music token" : "Connect YouTube Music token"}</button>
    <button class="acc-menu-btn" onclick="document.getElementById('accountModal').close(); navTo('stats');">${ICO.stats} Statistics</button>
    <button class="acc-menu-btn" onclick="document.getElementById('accountModal').close(); navTo('settings');">${ICO.settings} Settings</button>
    <div style="text-align:center;margin-top:14px;font-size:12px;color:var(--primary);font-weight:700">Dhia_ales music</div>
    <div class="m3-dialog-actions"><button class="m3-btn-tonal" onclick="document.getElementById('accountModal').close()">Close</button></div>`;
  document.getElementById("accountModal").showModal();
}

function signOut() {
  localStorage.removeItem("metrolist_google_auth");
  localStorage.removeItem("metrolist_ytm_cookie");
  state.auth = null;
  state.ytmCookie = "";
  state.playlists = [];
  state.likedIds.clear();
  state.likedTracks = [];
  state.history = [];
  state.recentSearches = [];
  offlineStore.reloadScope();
  document.getElementById("accountModal").close();
  renderTopAuth();
  navTo("home");
  toast("Signed out");
}

/* ==================== PLAYLIST CRUD & LIKES ==================== */
function openCreatePlaylist() {
  if (!state.auth) return toast("Sign in first");
  document.getElementById("plModalTitle").textContent = "New playlist";
  document.getElementById("plNameInput").value = "";
  document.getElementById("plDescInput").value = "";
  document.getElementById("plPrivacyInput").value = "private";
  document.getElementById("plSaveBtn").onclick = async () => {
    const title = document.getElementById("plNameInput").value.trim();
    if (!title) return;
    document.getElementById("playlistModal").close();
    const { ok } = await apiFetch("/api/playlists", {
      method: "POST",
      body: JSON.stringify({ title, description: document.getElementById("plDescInput").value.trim(), privacy: document.getElementById("plPrivacyInput").value }),
    });
    if (ok) { await syncAccount(false); renderLibrary(); toast(`Created "${title}"`); }
  };
  document.getElementById("playlistModal").showModal();
}

function openEditPlaylist() {
  const pl = state.currentPlaylist;
  if (!pl) return;
  document.getElementById("plModalTitle").textContent = "Edit playlist";
  document.getElementById("plNameInput").value = pl.title || "";
  document.getElementById("plDescInput").value = pl.description || "";
  document.getElementById("plPrivacyInput").value = pl.privacy || "private";
  document.getElementById("plSaveBtn").onclick = async () => {
    const title = document.getElementById("plNameInput").value.trim();
    if (!title) return;
    document.getElementById("playlistModal").close();
    const { ok } = await apiFetch(`/api/playlists/${encodeURIComponent(pl.playlistId)}`, {
      method: "PUT",
      body: JSON.stringify({ title, description: document.getElementById("plDescInput").value.trim(), privacy: document.getElementById("plPrivacyInput").value }),
    });
    if (ok) { await syncAccount(false); renderPlaylist(pl.playlistId); toast("Updated"); }
  };
  document.getElementById("playlistModal").showModal();
}

async function deletePlaylist(id) {
  if (!confirm("Delete playlist?")) return;
  const { ok } = await apiFetch(`/api/playlists/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (ok) { await syncAccount(false); navTo("library"); toast("Deleted"); }
}

function showPicker() {
  if (!state.pendingTrack) return;
  const box = document.getElementById("pickerList");
  box.innerHTML = state.playlists.length
    ? state.playlists.map(p => `<button class="acc-menu-btn" data-id="${esc(p.playlistId)}" data-title="${esc(p.title)}">${ICO.music} ${esc(p.title)}</button>`).join("")
    : `<p class="muted-center" style="margin:12px 0">No playlists</p>`;
  box.querySelectorAll("button").forEach(b => b.onclick = () => confirmAdd(b.dataset.id, b.dataset.title));
  document.getElementById("pickerModal").showModal();
}

async function confirmAdd(pid, title) {
  document.getElementById("pickerModal").close();
  const { ok } = await apiFetch(`/api/playlists/${encodeURIComponent(pid)}/items`, {
    method: "POST", body: JSON.stringify({ videoId: state.pendingTrack.videoId }),
  });
  if (ok) { syncAccount(false); toast(`Added to ${title}`); }
}

async function toggleLike(vid) {
  if (!state.auth) return toast("Sign in first");
  const willLike = !state.likedIds.has(vid);
  willLike ? state.likedIds.add(vid) : state.likedIds.delete(vid);
  updatePlayerMetaIcons();
  const { ok } = await apiFetch("/api/like", { method: "POST", body: JSON.stringify({ videoId: vid, like: willLike }) });
  if (ok) { syncAccount(false); toast(willLike ? "Liked" : "Unliked"); }
}
function toggleLikeCurrent() { const t = state.queue[state.index]; if (t) toggleLike(t.videoId); }

async function downloadCurrent() {
  const t = state.queue[state.index];
  if (!t) return;
  if (offlineStore.isDownloaded(t.videoId)) {
    await offlineStore.removeDownload(t.videoId);
    toast("Removed download");
  } else {
    toast("Downloading...");
    const ok = await offlineStore.saveTrack(t, true);
    toast(ok ? "Downloaded" : "Download failed");
  }
  updatePlayerMetaIcons();
}

function updatePlayerMetaIcons() {
  const t = state.queue[state.index];
  const likeBtn = document.getElementById("fpLikeBtn");
  const miniLikeBtn = document.getElementById("miniLikeBtn");
  const dlBtn = document.getElementById("fpDlBtn");
  if (!t) return;
  const liked = state.likedIds.has(t.videoId);
  const heartSvg = liked ? ICO.heart : ICO.heartOut;
  if (likeBtn) {
    likeBtn.innerHTML = heartSvg;
    likeBtn.classList.toggle("liked", liked);
  }
  if (miniLikeBtn) {
    miniLikeBtn.innerHTML = heartSvg;
    miniLikeBtn.classList.toggle("liked", liked);
  }
  if (dlBtn) {
    dlBtn.innerHTML = offlineStore.isDownloaded(t.videoId) ? ICO.check : ICO.dl;
  }
}

/* ==================== PLAYER, SLEEP TIMER, SPEED & SWIPE ==================== */
function cycleSleepTimer() {
  const options = [0, 15, 30, 45, 60];
  const curMins = parseInt(state.sleepLabel) || 0;
  const nextMins = options[(options.indexOf(curMins) + 1) % options.length];
  if (state.sleepTimer) clearTimeout(state.sleepTimer);
  if (!nextMins) {
    state.sleepLabel = "Off";
    document.getElementById("sleepBtn").textContent = "⏱ Sleep: Off";
    return;
  }
  state.sleepLabel = `${nextMins}m`;
  document.getElementById("sleepBtn").textContent = `⏱ Sleep: ${nextMins}m`;
  state.sleepTimer = setTimeout(() => {
    pausePlayback();
    state.sleepLabel = "Off";
    document.getElementById("sleepBtn").textContent = "⏱ Sleep: Off";
    toast("Sleep timer paused playback");
  }, nextMins * 60000);
}

function cyclePlaybackSpeed() {
  const speeds = [1.0, 1.15, 1.25, 1.5, 0.85];
  const next = speeds[(speeds.indexOf(state.playbackRate) + 1) % speeds.length];
  state.playbackRate = next;
  audio.playbackRate = next;
  if (state.ytPlayer && typeof state.ytPlayer.setPlaybackRate === "function") {
    try { state.ytPlayer.setPlaybackRate(next); } catch {}
  }
  document.getElementById("speedBtn").textContent = `${next}x`;
}

// Swipe left/right on album cover in Full Player to skip/previous
(function bindSwipe() {
  const el = document.getElementById("fpArtSwipe");
  if (!el) return;
  let startX = 0;
  el.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
  el.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (dx < -55) nextTrack();
    else if (dx > 55) prevTrack();
  }, { passive: true });
})();

function playFromList(lid, idx, autoRadio = false) {
  state.queue = [...(state.trackLists[lid] || [])];
  state.index = idx;
  const track = state.queue[state.index];
  playTrack(track);
  if (autoRadio && state.queue.length <= 2 && track?.videoId && navigator.onLine) {
    apiFetch(`/api/radio/${encodeURIComponent(track.videoId)}`).then(({ ok, data }) => {
      if (ok && data.tracks?.length) {
        const extra = data.tracks.filter(x => x.videoId !== track.videoId);
        state.queue = [track, ...extra];
        state.index = 0;
        renderQueue();
      }
    });
  }
}

function playShuffled(lid) {
  const arr = [...(state.trackLists[lid] || [])];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  state.queue = arr;
  state.index = 0;
  playTrack(state.queue[0]);
}

let _ytApiPromise = null;
function ensureYtApi() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (_ytApiPromise) return _ytApiPromise;
  _ytApiPromise = new Promise(resolve => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === "function") prev();
      resolve();
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  });
  return _ytApiPromise;
}

function stopYtPlayer() {
  if (state.ytPollTimer) { clearInterval(state.ytPollTimer); state.ytPollTimer = null; }
  if (state.ytPlayer && typeof state.ytPlayer.stopVideo === "function") {
    try { state.ytPlayer.stopVideo(); } catch {}
  }
}

function getCurrentTime() {
  if (state.playMode === "yt" && state.ytPlayer && typeof state.ytPlayer.getCurrentTime === "function") {
    return Number(state.ytPlayer.getCurrentTime()) || 0;
  }
  return audio.currentTime || 0;
}

function getDuration() {
  if (state.playMode === "yt" && state.ytPlayer && typeof state.ytPlayer.getDuration === "function") {
    return Number(state.ytPlayer.getDuration()) || 0;
  }
  return audio.duration || 0;
}

function isCurrentlyPaused() {
  if (state.playMode === "yt" && state.ytPlayer && typeof state.ytPlayer.getPlayerState === "function") {
    const s = state.ytPlayer.getPlayerState();
    return s !== 1 && s !== 3;
  }
  return audio.paused;
}

function setVolume(val) {
  const v = Math.max(0, Math.min(1, parseFloat(val)));
  state.volume = v;
  audio.volume = v;
  if (state.ytPlayer && typeof state.ytPlayer.setVolume === "function") {
    try { state.ytPlayer.setVolume(Math.round(v * 100)); } catch {}
  }
}

function seekToSeconds(sec, syncRoom = true) {
  const s = Math.max(0, Number(sec) || 0);
  if (state.playMode === "yt" && state.ytPlayer && typeof state.ytPlayer.seekTo === "function") {
    try { state.ytPlayer.seekTo(s, true); } catch {}
  } else {
    audio.currentTime = s;
  }
  if (syncRoom) pushHostState();
}

function resumePlayback() {
  if (state.playMode === "yt" && state.ytPlayer && typeof state.ytPlayer.playVideo === "function") {
    try { state.ytPlayer.playVideo(); } catch {}
    setPlayIcons(ICO.pause);
  } else if (audio.src) {
    audio.play().catch(() => {});
    setPlayIcons(ICO.pause);
  }
}

function pausePlayback() {
  if (state.playMode === "yt" && state.ytPlayer && typeof state.ytPlayer.pauseVideo === "function") {
    try { state.ytPlayer.pauseVideo(); } catch {}
  } else {
    audio.pause();
  }
  setPlayIcons(ICO.play);
}

async function startYtFallback(track, token) {
  if (token !== state.playToken || !track?.videoId) return;
  if (state.fallbackTimer) { clearTimeout(state.fallbackTimer); state.fallbackTimer = null; }
  audio.oncanplay = null;
  audio.onerror = null;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  state.playMode = "yt";

  await ensureYtApi();
  if (token !== state.playToken) return;

  const startPoll = () => {
    if (state.ytPollTimer) clearInterval(state.ytPollTimer);
    state.ytPollTimer = setInterval(() => {
      if (state.playMode !== "yt" || !state.ytPlayer) return;
      updatePlaybackUI(getCurrentTime(), getDuration());
    }, 450);
  };

  if (state.ytPlayer && state.ytReady) {
    try {
      state.ytPlayer.loadVideoById(track.videoId);
      state.ytPlayer.setVolume(Math.round(state.volume * 100));
      state.ytPlayer.setPlaybackRate(state.playbackRate);
      setPlayIcons(ICO.pause);
      startPoll();
      return;
    } catch {}
  }

  const host = document.getElementById("ytFallbackHost");
  host.innerHTML = `<div id="ytPlayerFrame"></div>`;
  state.ytReady = false;
  state.ytPlayer = new YT.Player("ytPlayerFrame", {
    height: "1",
    width: "1",
    videoId: track.videoId,
    playerVars: { autoplay: 1, controls: 0, playsinline: 1, rel: 0, origin: window.location.origin },
    events: {
      onReady: e => {
        state.ytReady = true;
        if (token !== state.playToken) return;
        e.target.setVolume(Math.round(state.volume * 100));
        e.target.setPlaybackRate(state.playbackRate);
        e.target.playVideo();
        setPlayIcons(ICO.pause);
        startPoll();
      },
      onStateChange: e => {
        if (state.playMode !== "yt") return;
        if (e.data === 0) nextTrack();
        else if (e.data === 1) setPlayIcons(ICO.pause);
        else if (e.data === 2) setPlayIcons(ICO.play);
      },
      onError: () => {
        if (state.playMode === "yt") toast("Track unavailable — skipping");
      },
    },
  });
}

async function playTrack(track, pushRoom = true) {
  if (!track?.videoId) return;
  const token = ++state.playToken;
  if (state.fallbackTimer) { clearTimeout(state.fallbackTimer); state.fallbackTimer = null; }
  stopYtPlayer();
  audio.oncanplay = null;
  audio.onerror = null;
  audio.pause();
  state.playMode = "audio";

  const thumb = track.thumbnails?.[track.thumbnails.length - 1]?.url || "";
  const artist = track.artists?.map(a => a.name).join(", ") || "";

  document.getElementById("miniPlayer").classList.remove("hidden");
  document.getElementById("miniCover").src = thumb;
  document.getElementById("miniTitle").textContent = track.title;
  document.getElementById("miniArtist").textContent = artist;
  document.getElementById("fpCover").src = thumb;
  document.getElementById("fpTitle").textContent = track.title;
  document.getElementById("fpArtist").textContent = artist;
  document.getElementById("fpBackdrop").style.backgroundImage = thumb ? `url('${thumb}')` : "none";
  updatePlaybackUI(0, 0);
  updatePlayerMetaIcons();
  renderQueue();
  applyDynamicTheme(thumb);

  if (state.activeBlobUrl) {
    URL.revokeObjectURL(state.activeBlobUrl);
    state.activeBlobUrl = null;
  }

  const offlineUrl = await offlineStore.getOfflineBlobUrl(track.videoId);
  if (token !== state.playToken) return;

  if (offlineUrl) {
    state.activeBlobUrl = offlineUrl;
    audio.src = offlineUrl;
    audio.volume = state.volume;
    audio.playbackRate = state.playbackRate;
    audio.play().catch(() => {});
  } else {
    audio.src = `/api/audio/${track.videoId}`;
    audio.volume = state.volume;
    audio.playbackRate = state.playbackRate;

    audio.oncanplay = () => {
      if (token !== state.playToken) return;
      if (state.fallbackTimer) { clearTimeout(state.fallbackTimer); state.fallbackTimer = null; }
      audio.oncanplay = null;
      if (state.settings.autoCache && isSignedIn() && navigator.onLine) {
        offlineStore.saveTrack(track, false);
      }
    };

    audio.onerror = () => {
      if (token !== state.playToken || state.playMode !== "audio") return;
      if (navigator.onLine) startYtFallback(track, token);
      else toast("Offline — song not downloaded");
    };

    state.fallbackTimer = setTimeout(() => {
      if (token === state.playToken && state.playMode === "audio" && audio.readyState < 2 && navigator.onLine) {
        startYtFallback(track, token);
      }
    }, 6500);

    audio.play().catch(() => {});
  }
  setPlayIcons(ICO.pause);

  if (isSignedIn()) {
    state.history = [{ ...track, playedAt: Math.floor(Date.now() / 1000) }, ...state.history.filter(h => h.videoId !== track.videoId)].slice(0, 150);
    writeScopedJson("history", state.history);
    if (navigator.onLine) {
      apiFetch("/api/history", { method: "POST", body: JSON.stringify(track) });
    }
  }

  if (navigator.onLine) {
    const next = state.queue[state.index + 1];
    if (next?.videoId) fetch(`/api/prefetch/${next.videoId}`, { method: "POST" }).catch(() => {});
    loadLyrics(track);
  }
  if (pushRoom) pushHostState();

  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title, artist, artwork: thumb ? [{ src: thumb, sizes: "512x512", type: "image/jpeg" }] : [],
    });
    navigator.mediaSession.setActionHandler("play", () => { resumePlayback(); pushHostState(); });
    navigator.mediaSession.setActionHandler("pause", () => { pausePlayback(); pushHostState(); });
    navigator.mediaSession.setActionHandler("previoustrack", prevTrack);
    navigator.mediaSession.setActionHandler("nexttrack", nextTrack);
  }
}

function setPlayIcons(svg) {
  document.getElementById("miniPlayBtn").innerHTML = svg;
  document.getElementById("fpPlayBtn").innerHTML = svg;
}
function togglePlay() {
  if (state.index < 0) return;
  if (isCurrentlyPaused()) resumePlayback();
  else pausePlayback();
  pushHostState();
}
function nextTrack() {
  if (state.repeat) { seekToSeconds(0); resumePlayback(); return; }
  if (state.shuffle && state.queue.length > 1) {
    state.index = Math.floor(Math.random() * state.queue.length);
    return playTrack(state.queue[state.index]);
  }
  if (state.index + 1 < state.queue.length) { state.index++; playTrack(state.queue[state.index]); }
}
function prevTrack() {
  if (getCurrentTime() > 3) { seekToSeconds(0); return; }
  if (state.index > 0) { state.index--; playTrack(state.queue[state.index]); }
}
function toggleShuffle() { state.shuffle = !state.shuffle; document.getElementById("shuffleBtn").classList.toggle("active", state.shuffle); }
function toggleRepeat() { state.repeat = !state.repeat; document.getElementById("repeatBtn").classList.toggle("active", state.repeat); }
function openFullPlayer() { document.getElementById("fullPlayer").classList.add("open"); }
function closeFullPlayer() { document.getElementById("fullPlayer").classList.remove("open"); }
function switchFpTab(name, btn) {
  document.querySelectorAll(".fp-tab").forEach(t => t.classList.remove("active"));
  btn.classList.add("active");
  document.querySelectorAll(".fp-pane").forEach(p => p.classList.remove("active"));
  document.getElementById(name === "player" ? "fpPanePlayer" : name === "lyrics" ? "fpPaneLyrics" : "fpPaneQueue").classList.add("active");
}

function renderQueue() {
  const box = document.getElementById("queueList");
  box.innerHTML = state.queue.map((t, i) => `
    <div class="track-row" style="${i === state.index ? 'border:1px solid var(--primary)' : ''};cursor:pointer" onclick="state.index=${i};playTrack(state.queue[${i}])">
      <div class="track-main">
        <img class="track-thumb" src="${esc(t.thumbnails?.[t.thumbnails.length - 1]?.url || '')}" />
        <div class="track-text"><div class="track-title">${esc(t.title)}</div><div class="track-sub">${esc(t.artists?.map(a => a.name).join(', '))}</div></div>
      </div>
    </div>`).join("");
}

async function loadLyrics(track) {
  const box = document.getElementById("lyricsBox");
  box.innerHTML = `<p class="muted-center">Loading...</p>`;
  state.parsedLyrics = [];
  const artist = track.artists?.map(a => a.name).join(" ") || "";
  const { ok, data } = await apiFetch(`/api/lyrics?title=${encodeURIComponent(track.title)}&artist=${encodeURIComponent(artist)}&videoId=${encodeURIComponent(track.videoId)}`);
  if (!ok) { box.innerHTML = `<p class="muted-center">No lyrics available</p>`; return; }
  if (data.synced) {
    state.parsedLyrics = data.synced.split("\n").map(line => {
      const m = line.match(/\[(\d+):(\d+(?:\.\d+)?)\](.*)/);
      return m ? { time: parseInt(m[1]) * 60 + parseFloat(m[2]), text: m[3].trim() } : null;
    }).filter(x => x && x.text);
    box.innerHTML = state.parsedLyrics.map((l, i) =>
      `<div class="lyric-line" id="lyr_${i}" onclick="seekToSeconds(${l.time})">${esc(l.text)}</div>`
    ).join("");
  } else {
    box.innerHTML = `<div style="white-space:pre-line;line-height:1.7;font-size:16px">${esc(data.plain || "No lyrics available")}</div>`;
  }
}

const fmtTime = s => !isFinite(s) ? "0:00" : `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
function seekAudio(v) {
  const dur = getDuration();
  if (dur) seekToSeconds((v / 100) * dur);
}

function updatePlaybackUI(cur, dur) {
  const pct = dur ? (cur / dur) * 100 : 0;
  document.getElementById("miniProgress").style.width = `${pct}%`;
  document.getElementById("fpSeek").value = pct;
  document.getElementById("fpCur").textContent = fmtTime(cur);
  document.getElementById("fpDur").textContent = fmtTime(dur);
  if (state.parsedLyrics.length) {
    let activeIdx = -1;
    for (let i = 0; i < state.parsedLyrics.length; i++) {
      if (cur >= state.parsedLyrics[i].time) activeIdx = i;
      else break;
    }
    if (activeIdx >= 0) {
      document.querySelectorAll(".lyric-line.active").forEach(e => e.classList.remove("active"));
      const curEl = document.getElementById(`lyr_${activeIdx}`);
      if (curEl) curEl.classList.add("active");
    }
  }
}

audio.ontimeupdate = () => {
  if (state.playMode !== "audio") return;
  updatePlaybackUI(audio.currentTime, audio.duration);
};
audio.onended = () => {
  if (state.playMode === "audio") nextTrack();
};

(async function init() {
  setPlayIcons(ICO.play);
  renderTopAuth();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  if (navigator.onLine && isSignedIn()) {
    const h = await apiFetch("/api/history");
    if (h.ok && Array.isArray(h.data) && h.data.length) {
      state.history = h.data;
      writeScopedJson("history", h.data);
    }
    await syncAccount(false);
  }
  navTo("home", null, false);
  setInterval(() => { if (isSignedIn() && !document.hidden && navigator.onLine) syncAccount(false); }, 60000);
})();

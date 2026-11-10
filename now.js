"use strict";

const SESSION_TTL = 8 * 60 * 60 * 1000;
const LOGIN_LOCK_MS = 30000;
const LOGIN_FAIL_LIMIT = 5;
const SESSION_KEY = "dure.admin.session.v1";
const LOGIN_LOCK_KEY = "dure.admin.lock.v1";

const PAGES = [
  { id: "random", title: "찬양 랜덤플레이" },
  { id: "grade", title: "학년별 찬양" },
  { id: "teacher", title: "선생님 축하공연" },
  { id: "guess", title: "찬양 맞추기" },
  { id: "lyrics", title: "가사 맞추기" },
  { id: "popular", title: "찬양 페스티벌 인기상" },
  { id: "final", title: "찬양 페스티벌 결승" }
];

const FEATURES = [
  { id: "scripture", title: "말씀암송" },
  { id: "sermon", title: "설교" },
  { id: "birthday", title: "생일축하" },
  { id: "board", title: "화면 입력" }
];

const PAGE_LISTS = ["random", "teacher", "guess", "lyrics", "popular", "final"];

const state = {
  desk: new URLSearchParams(location.search).get("desk") === "1",
  page: 0,
  clip: 0,
  revealed: false,
  lyricsShown: false,
  veilChoice: {},
  titleChoice: {},
  volume: 100,
  muted: false,
  listOpen: false,
  sectionsOpen: false,
  counting: false,
  finished: false,
  verse: "blank",
  scripturePage: 1,
  scriptureEdit: "",
  scriptureView: "",
  randomPhase: "start",
  loadedId: "",
  needRestart: true,
  windowDone: false,
  releaseEnd: false,
  dragging: false,
  saving: false,
  admin: false,
  adminId: "",
  accounts: [],
  accountsLoaded: false,
  accountEdit: "",
  deskTab: "videos",
  doc: emptyDoc(),
  endpoint: "",
  key: ""
};

let player = null;
let standby = null;
let standbyClipId = "";
let standbyReady = false;
let standbyGen = 0;
let playerPromise = null;
let playerReady = Promise.resolve();
let playGen = 0;
let armEnd = false;
let docKey = "";
let ackedKey = "";
let saveVersion = 0;
let saveChain = Promise.resolve();
let toastTimer = 0;
let boardTimer = 0;
let loginBusy = false;
let shownKey = "";
let markTimers = [];
let seeking = false;
let seekTimer = 0;
let prepareGen = 0;

function emptyDoc() {
  return {
    videos: [],
    cueOff: false,
    cueRev: 0,
    cueName: "",
    cueCustom: false,
    pages: {
      random: [],
      teacher: [],
      guess: [],
      lyrics: [],
      popular: [],
      final: []
    },
    grades: [],
    sections: [],
    names: {},
    tabOrder: [],
    active: null,
    inactive: null,
    removed: [],
    sermon: { url: "" },
    birthday: { video: "", month: 1, names: ["", "", "", "", "", "", "", "", "", "", "", ""] },
    scripture: { selected: "", rounds: [] },
    playSeconds: null,
    views: {},
    hidden: [],
    board: { text: "", size: "normal", color: "#ffffff", mode: "plain", sent: null }
  };
}

function uid() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  Object.keys(attrs || {}).forEach((key) => {
    const value = attrs[key];
    if (value == null || value === false) return;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, String(value));
  });
  (children || []).forEach((child) => {
    if (child) node.append(child);
  });
  return node;
}

function youtubeId(url) {
  const text = String(url || "").trim();
  if (!text) return "";
  try {
    const parsed = new URL(text);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return parsed.pathname.split("/").filter(Boolean)[0] || "";
    if (host !== "youtube.com" && host !== "m.youtube.com" && host !== "music.youtube.com") return "";
    const watch = parsed.searchParams.get("v");
    if (watch) return watch;
    const match = parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/);
    if (match) return match[1];
  } catch (error) { /* plain text */ }
  return "";
}

function parseTime(text) {
  const raw = String(text || "").trim();
  if (!raw) return null;
  if (/^\d+$/.test(raw)) {
    const seconds = Number(raw.slice(-2));
    const rest = raw.slice(0, -2);
    const minutes = Number(rest.slice(-2) || 0);
    const hours = Number(rest.slice(0, -2) || 0);
    return clampSec(hours * 3600 + minutes * 60 + seconds);
  }
  const parts = raw.split(":");
  if (parts.length < 2 || parts.length > 3) return null;
  if (parts.some((part) => !/^\d{1,2}$/.test(part) && !/^\d+$/.test(part))) return null;
  if (parts.some((part) => !/^\d+$/.test(part))) return null;
  const nums = parts.map(Number);
  if (parts.length === 2 && nums[1] > 59) return null;
  if (parts.length === 3 && (nums[1] > 59 || nums[2] > 59)) return null;
  const seconds = parts.length === 2 ? nums[0] * 60 + nums[1] : nums[0] * 3600 + nums[1] * 60 + nums[2];
  return clampSec(seconds);
}

function clampSec(number) {
  if (!Number.isFinite(number) || number < 0 || number > 86400) return null;
  return Math.round(number);
}

function formatTime(value) {
  if (value == null || value === "") return "";
  const total = Number(value);
  if (!Number.isFinite(total)) return "";
  const seconds = Math.max(0, Math.round(total));
  const hour = Math.floor(seconds / 3600);
  const minute = Math.floor((seconds % 3600) / 60);
  const second = seconds % 60;
  if (hour) return hour + ":" + String(minute).padStart(2, "0") + ":" + String(second).padStart(2, "0");
  return minute + ":" + String(second).padStart(2, "0");
}

function basePages() {
  const extras = (Array.isArray(state.doc.sections) ? state.doc.sections : []).map((section) => ({
    id: section.id,
    title: section.title
  }));
  return PAGES.concat(extras);
}

function pageTitle(page) {
  const names = state.doc.names;
  if (names && !Array.isArray(names) && typeof names[page.id] === "string" && names[page.id].trim()) {
    return names[page.id].trim();
  }
  return page.title;
}

function sectionPool() {
  const gone = new Set(Array.isArray(state.doc.removed) ? state.doc.removed : []);
  return basePages().concat(FEATURES).filter((page) => !gone.has(page.id));
}

function catalog() {
  const hidden = new Set(Array.isArray(state.doc.hidden) ? state.doc.hidden : []);
  return sectionPool().filter((page) => !hidden.has(page.id));
}

function sectionRecord(id) {
  return (state.doc.sections || []).find((section) => section.id === id) || null;
}

function pageKind(id) {
  if (PAGES.some((page) => page.id === id) || FEATURES.some((page) => page.id === id)) return id;
  const section = sectionRecord(id);
  const kind = section && section.kind;
  if (kind === "lyrics" || kind === "guess" || kind === "random" || kind === "sermon" || kind === "board") return kind;
  return "list";
}

function placement() {
  const ids = catalog().map((page) => page.id);
  const known = new Set(ids);
  let active = Array.isArray(state.doc.active) ? state.doc.active.filter((id) => known.has(id)) : null;
  let inactive = Array.isArray(state.doc.inactive) ? state.doc.inactive.filter((id) => known.has(id)) : [];
  if (!active) {
    active = [];
    const saved = Array.isArray(state.doc.tabOrder) ? state.doc.tabOrder : [];
    saved.forEach((id) => {
      if (known.has(id) && !active.includes(id)) active.push(id);
    });
    ids.forEach((id) => {
      if (!active.includes(id)) active.push(id);
    });
    inactive = [];
  } else {
    const seen = new Set(active);
    inactive = inactive.filter((id) => !seen.has(id));
    inactive.forEach((id) => seen.add(id));
    ids.forEach((id) => {
      if (!seen.has(id)) {
        if (id === "board") inactive.push(id);
        else active.push(id);
      }
    });
  }
  return { active: active, inactive: inactive };
}

function pagesFrom(ids) {
  const pool = catalog();
  return ids.map((id) => pool.find((page) => page.id === id)).filter(Boolean).map((page) => ({
    id: page.id,
    title: pageTitle(page)
  }));
}

function pageOrder() {
  return pagesFrom(placement().active);
}

function pageId() {
  const pages = pageOrder();
  if (!pages.length) return "";
  if (state.page < 0 || state.page >= pages.length) state.page = 0;
  return pages[state.page].id;
}

function findVideo(id) {
  return state.doc.videos.find((video) => video.id === id) || null;
}

function clipsForPage() {
  const id = pageId();
  const kind = pageKind(id);
  if (id === "birthday") {
    const video = birthdayDoc().video;
    if (!youtubeId(video)) return [];
    return [{
      clipId: "birthday",
      title: "",
      url: video,
      start: null,
      end: null,
      lyrics: "",
      gradeName: "",
      gradeId: ""
    }];
  }
  if (kind === "sermon" || kind === "scripture" || kind === "board") return [];
  if (id === "grade") {
    const rows = [];
    state.doc.grades.forEach((grade) => {
      const clip = grade.items[0];
      const video = clip && findVideo(clip.video);
      if (video) rows.push(viewClip(clip, video, grade));
    });
    return rows;
  }
  return (state.doc.pages[id] || []).map((clip) => {
    const video = findVideo(clip.video);
    return video ? viewClip(clip, video, null) : null;
  }).filter(Boolean);
}

function viewClip(clip, video, grade) {
  return {
    clipId: clip.id,
    title: video.title,
    url: video.url,
    start: clip.start == null ? null : Number(clip.start),
    end: clip.end == null ? null : Number(clip.end),
    lyrics: clip.lyrics || "",
    gradeName: grade ? grade.name : "",
    gradeId: grade ? grade.id : ""
  };
}

function currentClip() {
  return clipsForPage()[state.clip] || null;
}

function rangeLabel(clip) {
  if (clip.start == null && clip.end == null) return "";
  return formatTime(clip.start || 0) + " – " + (clip.end == null ? "끝" : formatTime(clip.end));
}

function toast(message) {
  let node = document.getElementById("toast");
  if (!node) {
    node = el("p", { id: "toast", class: "toast" });
    document.body.append(node);
  }
  node.hidden = false;
  node.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, 2600);
}

function timeoutSignal(ms) {
  if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") return AbortSignal.timeout(ms);
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}

async function loadStore() {
  const response = await fetch("data/store.json", { cache: "no-store", signal: timeoutSignal(2500) });
  if (!response.ok) throw new Error("store");
  const store = await response.json();
  if (store.base && /^https:\/\/sis\.athenatov\.com\/[a-z0-9]+\/?$/.test(String(store.base))) {
    state.endpoint = String(store.base).replace(/\/$/, "") + "/live.php";
  } else if (store.endpoint) {
    state.endpoint = String(store.endpoint).replace(/[^/]+$/, "live.php");
  } else {
    throw new Error("store");
  }
}

function currentAdminSession() {
  const data = readJson(SESSION_KEY);
  if (!data || typeof data.id !== "string" || typeof data.exp !== "number" || data.exp < Date.now() || typeof data.token !== "string") {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (error) { /* ignore */ }
    return null;
  }
  return data;
}

async function request(method, body) {
  if (!state.endpoint) await loadStore();
  const payload = body && typeof body === "object" ? Object.assign({}, body) : body;
  if (payload && typeof payload === "object" && payload.op && payload.op !== "login") {
    const session = currentAdminSession();
    if (session && !payload.session) payload.session = session;
  }
  const options = {
    method: method,
    cache: "no-store",
    signal: timeoutSignal(payload && payload.op === "cue" ? 20000 : 8000),
    headers: {}
  };
  if (payload) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(payload);
  }
  const response = await fetch(state.endpoint, options);
  if (!response.ok) {
    let detail = "";
    try {
      const failed = await response.json();
      detail = failed && failed.message ? String(failed.message) : "";
    } catch (error) { /* ignore */ }
    const failure = new Error("http");
    failure.detail = detail;
    throw failure;
  }
  const doc = await response.json();
  if (!doc || doc.ok !== true) throw new Error("shape");
  if (payload && (payload.op === "login" || payload.op === "session" || payload.op === "accounts")) return doc;
  if (!Array.isArray(doc.videos) || !doc.pages) throw new Error("shape");
  return doc;
}

function docKeyFrom(doc) {
  return JSON.stringify([
    (doc.videos || []).map((video) => ({ id: video.id, title: video.title, url: video.url })),
    doc.pages,
    doc.grades,
    !!doc.cueOff,
    doc.tabOrder || [],
    doc.playSeconds || null,
    doc.views || {},
    doc.sections || [],
    doc.names && !Array.isArray(doc.names) ? doc.names : {},
    doc.active || [],
    doc.inactive || [],
    doc.removed || [],
    doc.sermon || {},
    doc.birthday || {},
    doc.scripture || {},
    doc.hidden || [],
    doc.board || {}
  ]);
}

function snapshotDoc() {
  return {
    op: "doc",
    videos: state.doc.videos.map((video) => ({ id: video.id, title: video.title, url: video.url })),
    cueOff: !!state.doc.cueOff,
    pages: JSON.parse(JSON.stringify(state.doc.pages)),
    grades: JSON.parse(JSON.stringify(state.doc.grades)),
    tabOrder: placement().active.slice(),
    playSeconds: state.doc.playSeconds || null,
    views: JSON.parse(JSON.stringify(state.doc.views && !Array.isArray(state.doc.views) ? state.doc.views : {})),
    sections: JSON.parse(JSON.stringify(state.doc.sections || [])),
    names: JSON.parse(JSON.stringify(state.doc.names && !Array.isArray(state.doc.names) ? state.doc.names : {})),
    active: placement().active.slice(),
    inactive: placement().inactive.slice(),
    removed: Array.isArray(state.doc.removed) ? state.doc.removed.slice() : [],
    sermon: { url: (state.doc.sermon && state.doc.sermon.url) || "" },
    birthday: birthdayDoc(),
    scripture: scriptureDoc(),
    hidden: Array.isArray(state.doc.hidden) ? state.doc.hidden.slice() : [],
    board: boardPayload(state.doc.board)
  };
}

function localDirty() {
  if (!ackedKey) return false;
  return docKeyFrom(snapshotDoc()) !== ackedKey;
}

function clipMediaChanged(previous, next) {
  if (!previous || !next) return true;
  return next.clipId !== previous.clipId || next.url !== previous.url || next.start !== previous.start || next.end !== previous.end;
}

function applyDoc(doc, force, holdClip) {
  if (!force && localDirty()) return;
  const key = JSON.stringify([doc.videos, doc.pages, doc.grades, doc.cueOff, doc.cueRev, doc.cueName, doc.cueCustom, doc.tabOrder, doc.playSeconds, doc.views, doc.sections, doc.names, doc.active, doc.inactive, doc.removed, doc.hidden, doc.sermon, doc.birthday, doc.scripture, doc.board]);
  const changed = key !== docKey;
  docKey = key;
  if (!changed) {
    ackedKey = docKeyFrom(snapshotDoc());
    return;
  }
  const keepId = pageOrder()[state.page] ? pageOrder()[state.page].id : "";
  const previous = currentClip();
  state.doc = doc;
  if (!Array.isArray(state.doc.sections)) state.doc.sections = [];
  if (!Array.isArray(state.doc.removed)) state.doc.removed = [];
  if (!Array.isArray(state.doc.hidden)) state.doc.hidden = [];
  if (!state.doc.names || Array.isArray(state.doc.names)) state.doc.names = {};
  state.doc.sections.forEach((section) => {
    if (!Array.isArray(state.doc.pages[section.id])) state.doc.pages[section.id] = [];
  });
  normalizeFeatures();
  ackedKey = docKeyFrom(snapshotDoc());
  const kept = pageOrder().findIndex((page) => page.id === keepId);
  if (kept >= 0) state.page = kept;
  else {
    state.page = 0;
    state.clip = 0;
    state.revealed = false;
    state.lyricsShown = false;
    state.finished = false;
    state.verse = "blank";
    if (pageKind(pageId()) === "random") state.randomPhase = "start";
    stopVideo();
  }
  const clips = clipsForPage();
  if (kept < 0) {
    /* the section is gone, so the landing flags above already reset playback */
  } else if (holdClip) {
    if (state.clip >= clips.length) {
      state.clip = 0;
      state.revealed = false;
      state.lyricsShown = false;
      state.finished = false;
      state.verse = "blank";
      stopVideo();
    } else if (clipMediaChanged(previous, clips[state.clip])) {
      state.loadedId = "";
      state.needRestart = true;
    }
  } else if (previous) {
    const index = clips.findIndex((clip) => clip.clipId === previous.clipId);
    if (index >= 0) {
      state.clip = index;
      if (clipMediaChanged(previous, clips[index])) {
        state.loadedId = "";
        state.needRestart = true;
      }
    } else {
      state.clip = 0;
      state.revealed = false;
      state.lyricsShown = false;
      state.finished = false;
      stopVideo();
    }
  } else if (state.clip >= clips.length) {
    state.clip = 0;
  }
  if (state.desk) {
    if (!state.dragging && !deskBusy()) renderDesk();
  } else {
    const id = pageOrder()[state.page] && pageOrder()[state.page].id;
    if (id && location.hash.replace(/^#/, "") !== id) history.replaceState(null, "", "#" + id);
    paint();
  }
}

function queueSave() {
  const version = ++saveVersion;
  const payload = snapshotDoc();
  saveChain = saveChain.then(() => sendDoc(payload, version), () => sendDoc(payload, version));
  return saveChain;
}

function bindLiveSave(node, commit, delay) {
  const wait = delay == null ? 400 : delay;
  const run = (force) => {
    window.clearTimeout(node._liveTimer);
    node._liveTimer = 0;
    commit(force === true);
  };
  node._liveCommit = () => run(true);
  const soon = () => {
    window.clearTimeout(node._liveTimer);
    node._liveTimer = window.setTimeout(() => run(false), wait);
  };
  node.addEventListener("input", soon);
  node.addEventListener("compositionend", soon);
  node.addEventListener("change", () => run(true));
  node.addEventListener("blur", () => run(true));
  node.addEventListener("focusout", () => run(true));
}

function flushLiveEdits() {
  document.querySelectorAll("input, textarea").forEach((node) => {
    if (typeof node._liveCommit === "function") node._liveCommit();
  });
}

async function sendDoc(payload, version) {
  state.saving = true;
  try {
    const doc = await request("POST", payload);
    state.saving = false;
    if (version !== saveVersion) return true;
    applyDoc(doc, true);
    if (flushVideoEdits()) queueSave();
    return true;
  } catch (error) {
    state.saving = false;
    if (version === saveVersion) toast("저장하지 못했습니다.");
    return false;
  }
}

function flushVideoEdits() {
  let changed = false;
  document.querySelectorAll(".video-row").forEach((row) => {
    const current = state.doc.videos.find((item) => item.id === row.getAttribute("data-id"));
    const inputs = row.querySelectorAll("input");
    if (!current || inputs.length < 2) return;
    const nextTitle = inputs[0].value.trim();
    const nextUrl = inputs[1].value.trim();
    if (!nextTitle || !youtubeId(nextUrl)) return;
    if (current.title === nextTitle && current.url === nextUrl) return;
    current.title = nextTitle;
    current.url = nextUrl;
    changed = true;
  });
  return changed;
}

function saveOnLeave() {
  if (!state.admin || !state.endpoint) return;
  flushLiveEdits();
  flushVideoEdits();
  if (!localDirty()) return;
  const payload = snapshotDoc();
  const session = currentAdminSession();
  if (session) payload.session = session;
  const body = JSON.stringify(payload);
  if (body.length > 60000) return;
  try {
    fetch(state.endpoint, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: body
    });
  } catch (error) { /* the page is already leaving */ }
}

function cueSrc() {
  if (state.doc.cueCustom && state.endpoint && state.doc.cueToken) {
    return state.endpoint + "?cue=1&t=" + encodeURIComponent(state.doc.cueToken) + "&v=" + encodeURIComponent(state.doc.cueRev || 0);
  }
  return "live-beep.wav?v=5";
}

function loadYouTube() {
  playerReady = new Promise((resolve) => {
    window.onYouTubeIframeAPIReady = () => resolve();
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    document.head.append(script);
  });
}

function playerOptions(onReady) {
  return {
    width: "100%",
    height: "100%",
    playerVars: {
      autoplay: 0,
      controls: 0,
      rel: 0,
      modestbranding: 1,
      playsinline: 1,
      fs: 0,
      disablekb: 1,
      iv_load_policy: 3,
      origin: location.origin
    },
    events: {
      onReady: onReady,
      onStateChange: onPlayerState,
      onError: (event) => {
        if (event && event.target === player) toast("영상을 재생하지 못했습니다.");
      }
    }
  };
}

function slotFrame(item) {
  try { return item && item.getIframe ? item.getIframe() : null; } catch (error) { return null; }
}

function markSlots() {
  const live = slotFrame(player);
  const idle = slotFrame(standby);
  if (live) {
    live.classList.add("is-live");
    live.classList.remove("is-idle");
  }
  if (idle) {
    idle.classList.add("is-idle");
    idle.classList.remove("is-live");
  }
}

function hush(item) {
  try { if (item) item.mute(); } catch (error) { /* not ready */ }
}

function outputVolume() {
  if (state.muted || state.volume <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(state.volume)));
}

function speak(item) {
  try {
    if (!item) return;
    const level = outputVolume();
    if (level <= 0) {
      item.mute();
      return;
    }
    item.unMute();
    item.setVolume(level);
  } catch (error) { /* not ready */ }
}

function applyVolume() {
  speak(player);
}

function ensurePlayer() {
  if (!playerPromise) {
    playerPromise = playerReady.then(() => Promise.all([
      new Promise((resolve) => { new YT.Player("yt", playerOptions((event) => resolve(event.target))); }),
      new Promise((resolve) => { new YT.Player("yt-next", playerOptions((event) => resolve(event.target))); })
    ])).then((pair) => {
      player = pair[0];
      standby = pair[1];
      hush(standby);
      markSlots();
      return player;
    });
  }
  return playerPromise;
}

function onPlayerState(event) {
  if (!event) return;
  if (standby && event.target === standby) {
    if (!standbyClipId) return;
    if (event.data === 1) {
      try { standby.pauseVideo(); } catch (error) { /* keep the cue quiet */ }
      hush(standby);
      standbyReady = true;
      return;
    }
    if (event.data === 5) standbyReady = true;
    return;
  }
  if (!player || event.target !== player) return;
  if (event.data === 1) {
    armEnd = true;
    applyVolume();
    primeNext();
  }
  if (event.data !== 0 || !armEnd) return;
  armEnd = false;
  if (state.counting || state.desk) return;
  const clips = clipsForPage();
  const current = clips[state.clip];
  if (!current || current.clipId !== state.loadedId) return;
  if (pageId() !== "random") {
    if (state.releaseEnd) {
      state.releaseEnd = false;
      state.windowDone = false;
    } else if (current.end != null) state.windowDone = true;
    return;
  }
  state.loadedId = "";
  state.needRestart = true;
  if (state.randomPhase !== "play") return;
  if (state.clip >= clips.length - 1) {
    showFinish();
    return;
  }
  state.clip += 1;
  countdownThenPlay(playGen);
}

function startRandom() {
  if (!clipsForPage().length) {
    toast("이 화면에 넣은 영상이 없습니다.");
    return;
  }
  stopCue();
  state.finished = false;
  state.randomPhase = "play";
  state.clip = 0;
  state.revealed = false;
  state.lyricsShown = false;
  countdownThenPlay(playGen);
}

function showFinish() {
  stopCue();
  stopVideo();
  state.finished = true;
  if (pageKind(pageId()) === "random") state.randomPhase = "finish";
  paint();
}

function clipArgs(clip) {
  const id = youtubeId(clip.url);
  if (!id) return null;
  if (pageKind(pageId()) === "lyrics") return { videoId: id, startSeconds: clip.start || 0 };
  const playing = currentClip();
  const keepGoing = !!playing && clip.clipId === playing.clipId && state.releaseEnd;
  const args = { videoId: id, startSeconds: keepGoing && clip.end != null ? clip.end : (clip.start || 0) };
  if (!keepGoing && clip.end) args.endSeconds = clip.end;
  return args;
}

function resumeLyrics() {
  const clip = currentClip();
  if (!clip || !player) {
    state.needRestart = true;
    return;
  }
  state.releaseEnd = true;
  state.windowDone = false;
  state.needRestart = false;
  state.loadedId = clip.clipId;
  try {
    player.playVideo();
    speak(player);
  } catch (error) {
    state.needRestart = true;
  }
}

function guardLyricsEnd() {
  if (pageId() !== "lyrics" || state.releaseEnd || state.windowDone || state.desk) return;
  const clip = currentClip();
  if (!clip || clip.end == null || !player || state.loadedId !== clip.clipId) return;
  if (playerCode() !== 1) return;
  let now = 0;
  try { now = player.getCurrentTime() || 0; } catch (error) { return; }
  if (now + 0.12 < clip.end) return;
  state.windowDone = true;
  try { player.seekTo(clip.end, true); } catch (error) { /* keep the current frame */ }
  try { player.pauseVideo(); } catch (error) { /* already quiet */ }
}

function primeNext() {
  if (!standby || state.desk) return;
  const clip = clipsForPage()[state.clip + 1];
  if (!clip) {
    standbyClipId = "";
    standbyReady = false;
    standbyGen = 0;
    return;
  }
  if (standbyClipId === clip.clipId) return;
  const args = clipArgs(clip);
  if (!args) return;
  standbyGen += 1;
  standbyClipId = clip.clipId;
  standbyReady = false;
  hush(standby);
  try { standby.cueVideoById(args); } catch (error) {
    standbyClipId = "";
    standbyGen = 0;
  }
}

function takePreload(clip, autoplay) {
  if (!standby || standbyClipId !== clip.clipId || !standbyReady) return false;
  const previous = player;
  player = standby;
  standby = previous;
  standbyClipId = "";
  standbyReady = false;
  standbyGen = 0;
  markSlots();
  armEnd = false;
  state.loadedId = clip.clipId;
  state.needRestart = false;
  speak(player);
  try {
    if (autoplay) player.playVideo();
    else if (player.getPlayerState() === 1) player.pauseVideo();
  } catch (error) { /* the cue will load it */ }
  hush(standby);
  try { standby.stopVideo(); } catch (error) { /* already quiet */ }
  primeNext();
  return true;
}

function loadClip(clip, autoplay) {
  const args = clipArgs(clip);
  if (!args || !player) return;
  armEnd = false;
  state.loadedId = clip.clipId;
  state.needRestart = false;
  speak(player);
  if (autoplay) player.loadVideoById(args);
  else player.cueVideoById(args);
  primeNext();
  syncVeil();
}

function prepareClip(autoplay, attempt) {
  if (state.desk || state.counting) return;
  const clip = currentClip();
  if (!clip) return;
  const gen = ++prepareGen;
  ensurePlayer().then(() => {
    if (gen !== prepareGen || state.desk || state.counting) return;
    const now = currentClip();
    if (!now || now.clipId !== clip.clipId) return;
    const code = playerCode();
    const ready = state.loadedId === clip.clipId && !state.needRestart;
    const preloaded = standby && standbyClipId === clip.clipId && standbyReady;
    if (!ready && !preloaded && (code === 1 || code === 3) && (attempt || 0) < 20) {
      try { if (player && player.stopVideo) player.stopVideo(); } catch (error) { /* already stopping */ }
      window.setTimeout(() => {
        if (gen === prepareGen) prepareClip(autoplay, (attempt || 0) + 1);
      }, 150);
      return;
    }
    if (ready && autoplay && (code === 1 || code === 3)) {
      syncVeil();
      primeNext();
      return;
    }
    if (ready && autoplay && (code === 2 || code === 5 || code === -1)) {
      speak(player);
      try { player.playVideo(); } catch (error) { /* retry below */ }
      primeNext();
      syncVeil();
      return;
    }
    if (ready && !autoplay) {
      primeNext();
      syncVeil();
      return;
    }
    if (!takePreload(clip, autoplay)) loadClip(clip, autoplay);
    syncVeil();
  }).catch(() => {
    if (autoplay) toast("영상 재생기를 준비하지 못했습니다.");
  });
}

function playCurrent() {
  const clip = currentClip();
  if (!clip) {
    toast("이 화면에 넣은 영상이 없습니다.");
    return;
  }
  const clipId = clip.clipId;
  state.startedKey = pageId() + ":" + clipId;
  paintPlayTip();
  if (state.lyricsShown && !state.releaseEnd) {
    state.lyricsShown = false;
    paint();
  }
  syncVeil();
  prepareClip(true);
}

function stopVideo(keepClipId) {
  armEnd = false;
  state.loadedId = "";
  state.needRestart = true;
  state.windowDone = false;
  state.releaseEnd = false;
  try { if (player && player.stopVideo) player.stopVideo(); } catch (error) { /* not ready */ }
  if (!keepClipId || keepClipId !== standbyClipId) {
    standbyClipId = "";
    standbyReady = false;
    standbyGen = 0;
    hush(standby);
    try { if (standby && standby.stopVideo) standby.stopVideo(); } catch (error) { /* not ready */ }
  }
  syncVeil();
}

function stopCue() {
  playGen += 1;
  state.counting = false;
  clearMarks();
  const audio = document.getElementById("cue");
  audio.onended = null;
  audio.pause();
  try { audio.currentTime = 0; } catch (error) { /* ignore */ }
  const count = document.getElementById("count");
  count.hidden = true;
  count.textContent = "";
}

function clearMarks() {
  markTimers.forEach((id) => clearTimeout(id));
  markTimers = [];
}

function showMarks() {
  clearMarks();
  if (state.doc.cueCustom) return;
  const count = document.getElementById("count");
  [[0, "3"], [1000, "2"], [2000, "1"], [3000, ""]].forEach(([at, text]) => {
    markTimers.push(setTimeout(() => {
      if (state.counting === false) return;
      if (!text) {
        count.hidden = true;
        count.textContent = "";
        return;
      }
      count.hidden = false;
      count.textContent = text;
    }, at));
  });
}

function countdownThenPlay(gen) {
  const finish = () => {
    if (gen !== playGen || pageId() !== "random") return;
    state.counting = false;
    clearMarks();
    const count = document.getElementById("count");
    count.hidden = true;
    count.textContent = "";
    paint();
    playCurrent();
  };
  if (state.doc.cueOff) {
    state.counting = true;
    paint();
    setTimeout(finish, 350);
    return;
  }
  const audio = document.getElementById("cue");
  audio.src = cueSrc();
  audio.currentTime = 0;
  state.counting = true;
  paint();
  showMarks();
  audio.onended = finish;
  audio.play().catch(finish);
}

function prevTrack() {
  const clips = clipsForPage();
  if (!clips.length) {
    toast("이 화면에 넣은 영상이 없습니다.");
    return;
  }
  const random = pageKind(pageId()) === "random";
  if (random && state.randomPhase !== "play" && !state.finished) {
    stopVideo();
    stopCue();
    return;
  }
  jumpTo(state.finished ? clips.length - 1 : Math.max(0, state.clip - 1));
}

function nextTrack() {
  const clips = clipsForPage();
  if (!clips.length) {
    toast("이 화면에 넣은 영상이 없습니다.");
    return;
  }
  const random = pageKind(pageId()) === "random";
  if (random && state.randomPhase !== "play") {
    stopVideo();
    stopCue();
    return;
  }
  if (state.finished) return;
  if (state.clip >= clips.length - 1) {
    showFinish();
    return;
  }
  const nextIndex = state.clip + 1;
  const next = clips[nextIndex];
  stopVideo(next && next.clipId);
  stopCue();
  const gen = playGen;
  state.revealed = false;
  state.lyricsShown = false;
  state.needRestart = true;
  state.clip = nextIndex;
  paint();
  if (random) countdownThenPlay(gen);
}

function jumpTo(index) {
  const target = clipsForPage()[index];
  stopCue();
  stopVideo(target && target.clipId);
  state.clip = index;
  state.revealed = false;
  state.lyricsShown = false;
  state.finished = false;
  state.needRestart = true;
  if (pageKind(pageId()) === "random") {
    state.randomPhase = "play";
    paint();
    playCurrent();
    return;
  }
  paint();
}

function goNextPage() {
  if (state.page >= pageOrder().length - 1) setPage(0);
  else setPage(state.page + 1);
}

function chevronIcon(direction) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", direction === "prev" ? "M15 6 9 12l6 6" : "M9 6l6 6-6 6");
  svg.append(path);
  return svg;
}

function returnIcon() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  ["M9 14 4 9l5-5", "M4 9h10.5a5.5 5.5 0 1 1 0 11H12"].forEach((d) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    svg.append(path);
  });
  return svg;
}

let navMode = "";

function paintNav() {
  const back = state.page >= pageOrder().length - 1;
  const mode = back ? "back" : "next";
  if (mode === navMode) return;
  navMode = mode;
  const next = document.getElementById("page-next");
  next.setAttribute("aria-label", back ? "첫 화면" : "다음 페이지");
  next.replaceChildren(back ? returnIcon() : chevronIcon("next"));
}

function setPage(index) {
  const pages = pageOrder();
  if (!pages.length) return;
  showPage((index + pages.length) % pages.length);
  if (!state.desk) pullDoc(true);
}

function showPage(index) {
  closeShowLists();
  stopCue();
  stopVideo();
  const pages = pageOrder();
  if (!pages.length) return;
  landedGen += 1;
  state.page = index;
  state.clip = 0;
  state.revealed = false;
  state.lyricsShown = false;
  state.finished = false;
  state.verse = "blank";
  if (pages[state.page] && pageKind(pages[state.page].id) === "random") state.randomPhase = "start";
  history.replaceState(null, "", "#" + pages[state.page].id);
  paint();
}

function sectionView(id) {
  const views = state.doc.views;
  const saved = views && !Array.isArray(views) ? views[id] : null;
  const kind = pageKind(id);
  const titleDefault = kind === "random" || kind === "guess" ? "center" : "top";
  const veilDefault = kind === "lyrics" || kind === "random" || kind === "guess";
  const titleHide = saved && typeof saved.titleHide === "boolean" ? saved.titleHide : false;
  const veil = saved && typeof saved.veil === "boolean" ? saved.veil : veilDefault;
  const veilShown = saved && typeof saved.veilShown === "boolean" ? saved.veilShown : kind !== "lyrics" && kind !== "guess";
  return {
    title: kind === "lyrics"
      ? "top"
      : (saved && (saved.title === "center" || saved.title === "top") ? saved.title : titleDefault),
    veil: veil,
    veilShown: veilShown,
    titleHide: titleHide,
    titleShow: !titleHide,
    titleButton: saved && typeof saved.titleButton === "boolean" ? saved.titleButton : titleHide,
    videoShow: saved && typeof saved.videoShow === "boolean" ? saved.videoShow : (!veil || veilShown),
    videoButton: saved && typeof saved.videoButton === "boolean" ? saved.videoButton : veil,
    video: saved && saved.video === "top" ? "top" : "center"
  };
}

function setSectionView(id, patch) {
  const current = sectionView(id);
  if (!state.doc.views || Array.isArray(state.doc.views)) state.doc.views = {};
  const next = {
    title: patch.title || current.title,
    veil: typeof patch.veil === "boolean" ? patch.veil : current.veil,
    veilShown: typeof patch.veilShown === "boolean" ? patch.veilShown : current.veilShown,
    titleHide: typeof patch.titleHide === "boolean" ? patch.titleHide : current.titleHide,
    titleButton: typeof patch.titleButton === "boolean" ? patch.titleButton : current.titleButton,
    videoShow: typeof patch.videoShow === "boolean" ? patch.videoShow : current.videoShow,
    videoButton: typeof patch.videoButton === "boolean" ? patch.videoButton : current.videoButton,
    video: patch.video === "top" || patch.video === "center" ? patch.video : current.video
  };
  state.doc.views[id] = next;
  queueSave();
}

function veilChoice(id) {
  if (Object.prototype.hasOwnProperty.call(state.veilChoice, id)) return !!state.veilChoice[id];
  return sectionView(id).videoShow;
}

function titleShown(id) {
  const view = sectionView(id);
  if (view.titleButton && Object.prototype.hasOwnProperty.call(state.titleChoice, id)) return !!state.titleChoice[id];
  return view.titleShow;
}

function syncVeil() {
  const id = pageId();
  const kind = pageKind(id);
  if (!state.desk && kind === "birthday") {
    document.body.classList.add("is-open");
    return;
  }
  if (kind === "sermon" || kind === "scripture" || kind === "board") {
    document.body.classList.remove("is-open");
    return;
  }
  const clip = currentClip();
  let open = false;
  if (clip && !state.counting && !state.desk && state.loadedId === clip.clipId) {
    if (kind === "random" && state.randomPhase !== "play") open = false;
    else if (sectionView(id).videoButton) open = veilChoice(id);
    else open = sectionView(id).videoShow;
  }
  document.body.classList.toggle("is-open", open);
}

function subtitle() {
  if (state.finished) return "";
  const clip = currentClip();
  const id = pageId();
  const kind = pageKind(id);
  if (kind === "sermon" || kind === "birthday" || kind === "scripture" || kind === "board") return "";
  if (!clip || state.counting || !titleShown(id) || sectionView(id).title !== "top") return "";
  if (kind === "random" && state.randomPhase !== "play") return "";
  if ((kind === "guess" || kind === "lyrics") && !(kind === "guess" ? state.revealed : state.lyricsShown)) return "";
  return clip.title;
}

function paintSongTitle(node, clip) {
  node.replaceChildren();
  if (!clip) return;
  if (clip.gradeName) {
    node.append(
      el("span", { class: "grade-line", text: clip.gradeName }),
      el("span", { class: "song-line", text: clip.title })
    );
    return;
  }
  node.textContent = clip.title;
}

function stageKey() {
  const clip = currentClip();
  return JSON.stringify({
    page: pageId(),
    clip: clip && clip.clipId,
    title: clip && clip.title,
    grade: clip && clip.gradeName,
    lyrics: clip && clip.lyrics,
    revealed: state.revealed,
    lyricsShown: state.lyricsShown,
    video: veilChoice(pageId()),
    titleShown: titleShown(pageId()),
    titlePlace: sectionView(pageId()).title,
    veil: sectionView(pageId()).veil,
    titleHide: sectionView(pageId()).titleHide,
    titleButton: sectionView(pageId()).titleButton,
    videoButton: sectionView(pageId()).videoButton,
    videoPos: sectionView(pageId()).video,
    counting: state.counting,
    finished: state.finished,
    verse: state.verse,
    sermon: state.doc.sermon && state.doc.sermon.url,
    birthday: state.doc.birthday,
    scripture: state.doc.scripture,
    board: pageKind(pageId()) === "board" ? boardStore(pageId()).sent : null,
    random: state.randomPhase
  });
}

function clipCountLabel() {
  const id = pageId();
  const kind = pageKind(id);
  if (!id || kind === "sermon" || kind === "birthday" || kind === "scripture" || kind === "board") return "";
  const total = clipsForPage().length;
  if (!total) return "";
  const current = Math.min(Math.max(state.clip, 0), total - 1) + 1;
  return "[" + current + "/" + total + "]";
}

function visibleTitle(page) {
  if (!page) return "";
  const kind = pageKind(page.id);
  if (kind === "sermon" || kind === "board") return "";
  if (kind === "birthday") return birthdayDoc().month + "월 생일 축하합니다!";
  if (kind === "scripture") return "말씀암송";
  return page.title;
}

function paint() {
  const page = pageOrder()[state.page];
  const kind = page ? pageKind(page.id) : "";
  document.body.classList.toggle("is-sermon", !state.desk && kind === "sermon");
  document.body.classList.toggle("is-birthday", !state.desk && kind === "birthday");
  document.body.classList.toggle("is-scripture", !state.desk && kind === "scripture");
  document.body.classList.toggle("is-board", !state.desk && kind === "board");
  const videoPage = !!page && kind !== "sermon" && kind !== "scripture" && kind !== "birthday" && kind !== "board";
  document.body.classList.toggle("is-video-top", !state.desk && videoPage && sectionView(page.id).video === "top");
  const title = document.getElementById("page-title");
  if (!page) {
    if (title) title.textContent = "";
    return;
  }
  const count = clipCountLabel();
  title.replaceChildren(document.createTextNode(visibleTitle(page)));
  if (count) title.append(el("span", { class: "clip-count", text: count }));
  const sub = document.getElementById("page-sub");
  if (kind === "scripture") {
    const round = selectedRound();
    sub.textContent = round ? roundLabel(round) : "";
  } else if (!subtitle()) sub.replaceChildren();
  else paintSongTitle(sub, currentClip());
  paintNav();
  if (!state.desk) document.title = kind === "sermon" ? "설교" : (visibleTitle(page) || page.title);
  syncVeil();
  paintSeek();
  const key = stageKey();
  if (key !== shownKey) {
    shownKey = key;
    paintStage();
  }
  if (state.listOpen) paintList();
  if (state.sectionsOpen) paintSections();
  paintPlayTip();
  paintCanva();
  if (!state.desk && !state.counting && !state.finished && kind !== "sermon" && kind !== "scripture" && kind !== "board") prepareClip(false);
}

function paintStage() {
  const stage = document.getElementById("stage");
  stage.replaceChildren();
  stopBoardType();
  const id = pageId();
  const kind = pageKind(id);
  const clip = currentClip();
  if (state.finished || (kind === "random" && state.randomPhase === "finish")) {
    stage.append(el("p", { class: "finish-show", text: "Finish!" }));
    return;
  }
  if (kind === "board") {
    paintBoard(stage, id);
    return;
  }
  if (kind === "sermon") {
    if (!canvaEmbed(sermonUrl(id))) stage.append(el("p", { class: "sermon-empty", text: "캔바 슬라이드 주소를 넣어 주세요." }));
    return;
  }
  if (kind === "birthday") {
    stage.append(el("div", { class: "birthday-dim" }));
    const names = el("p", { class: "birthday-names", text: birthdayNames() });
    stage.append(names);
    fitBirthdayNames(names);
    return;
  }
  if (kind === "scripture") {
    paintScripture(stage);
    return;
  }
  if (kind === "random" && state.randomPhase === "start") {
    const button = el("button", { type: "button", class: "answer", text: "Start" });
    button.addEventListener("click", startRandom);
    stage.append(button);
    return;
  }
  if (kind === "random" && state.randomPhase === "play") {
    appendShowToggles(stage);
    appendCenterTitle(stage, clip);
    return;
  }
  if (kind === "guess" && !state.revealed) {
    const button = el("button", { type: "button", class: "answer", text: "정답" });
    button.addEventListener("click", () => {
      state.revealed = true;
      applyVolume();
      paint();
    });
    stage.append(button);
    appendShowToggles(stage);
    return;
  }
  if (kind === "guess" && state.revealed) {
    appendShowToggles(stage);
    appendCenterTitle(stage, clip);
    return;
  }
  if (kind === "lyrics") {
    if (!state.lyricsShown) {
      const button = el("button", { type: "button", class: "answer", text: "정답" });
      button.addEventListener("click", () => {
        state.lyricsShown = true;
        resumeLyrics();
        paint();
        if (state.needRestart) prepareClip(true);
      });
      stage.append(button);
    } else if (clip) {
      stage.append(el("p", { class: "lyrics", text: clip.lyrics || "입력된 가사가 없습니다." }));
    }
    appendShowToggles(stage);
    appendCenterTitle(stage, clip);
    return;
  }
  appendShowToggles(stage);
  appendCenterTitle(stage, clip);
}

function appendCenterTitle(stage, clip) {
  const id = pageId();
  const kind = pageKind(id);
  if (!clip || state.counting || !titleShown(id) || sectionView(id).title !== "center") return;
  if (kind === "random" && state.randomPhase !== "play") return;
  if (kind === "guess" && !state.revealed) return;
  if (kind === "lyrics" && !state.lyricsShown) return;
  const title = el("p", { class: "random-title" });
  paintSongTitle(title, clip);
  stage.append(title);
}

function appendShowToggles(stage) {
  const view = sectionView(pageId());
  const buttons = [];
  if (view.videoButton) buttons.push(videoToggleButton());
  if (view.titleButton) buttons.push(titleToggleButton());
  if (!buttons.length) return;
  stage.append(el("div", { class: "lyrics-tools is-inline" }, buttons));
}

function videoToggleButton() {
  const id = pageId();
  const button = el("button", {
    type: "button",
    class: "overlay-btn",
    text: veilChoice(id) ? "영상 가리기" : "영상 보이기"
  });
  button.addEventListener("click", () => {
    state.veilChoice[id] = !veilChoice(id);
    paint();
  });
  return button;
}

function titleToggleButton() {
  const id = pageId();
  const button = el("button", {
    type: "button",
    class: "overlay-btn",
    text: titleShown(id) ? "제목 가리기" : "제목 보이기"
  });
  button.addEventListener("click", () => {
    state.titleChoice[id] = !titleShown(id);
    paint();
  });
  return button;
}

function paintList() {
  const box = document.getElementById("playlist");
  const clips = clipsForPage();
  box.replaceChildren();
  if (!clips.length) {
    box.append(el("p", { class: "empty", text: "이 화면에 넣은 영상이 없습니다." }));
    return;
  }
  let grade = "";
  clips.forEach((clip, index) => {
    if (clip.gradeName && clip.gradeName !== grade) {
      grade = clip.gradeName;
      box.append(el("p", { class: "grade-label", text: grade }));
    }
    const button = el("button", { type: "button", class: "track" + (index === state.clip ? " is-on" : "") });
    button.append(document.createTextNode(clip.title));
    const when = rangeLabel(clip);
    if (when) button.append(el("small", { text: when }));
    button.addEventListener("click", () => jumpTo(index));
    box.append(button);
  });
}

function closeShowLists() {
  state.listOpen = false;
  state.sectionsOpen = false;
  const playlist = document.getElementById("playlist");
  const sections = document.getElementById("sections");
  const listToggle = document.getElementById("list-toggle");
  const sectionToggle = document.getElementById("section-toggle");
  if (playlist) playlist.hidden = true;
  if (sections) sections.hidden = true;
  if (listToggle) listToggle.setAttribute("aria-expanded", "false");
  if (sectionToggle) sectionToggle.setAttribute("aria-expanded", "false");
}

function toggleList() {
  const open = !state.listOpen;
  closeShowLists();
  if (!open) return;
  state.listOpen = true;
  const box = document.getElementById("playlist");
  box.hidden = false;
  document.getElementById("list-toggle").setAttribute("aria-expanded", "true");
  paintList();
}

function paintSections() {
  const box = document.getElementById("sections");
  const pages = pageOrder();
  box.replaceChildren();
  if (!pages.length) {
    box.append(el("p", { class: "empty", text: "사용 중인 섹션이 없습니다." }));
    return;
  }
  pages.forEach((page, index) => {
    const button = el("button", {
      type: "button",
      class: "track" + (index === state.page ? " is-on" : ""),
      text: page.title
    });
    button.addEventListener("click", () => setPage(index));
    box.append(button);
  });
}

function toggleSections() {
  const open = !state.sectionsOpen;
  closeShowLists();
  if (!open) return;
  state.sectionsOpen = true;
  const box = document.getElementById("sections");
  box.hidden = false;
  document.getElementById("section-toggle").setAttribute("aria-expanded", "true");
  paintSections();
}

function deskBusy() {
  if (!state.desk) return false;
  const node = document.activeElement;
  if (!node) return false;
  const tag = node.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || node.isContentEditable;
}

function renderDesk() {
  if (!state.desk) return;
  flushLiveEdits();
  document.title = "찬양 진행 관리";
  const desk = document.getElementById("desk");
  if (!state.admin) {
    document.body.classList.remove("desk-open");
    desk.replaceChildren(loginCard());
    document.getElementById("login-form").addEventListener("submit", submitLogin);
    return;
  }
  desk.replaceChildren(editorCard());
  bindEditor();
  requestAnimationFrame(markLongTitles);
}

function normalizeFeatures() {
  if (!state.doc.sermon || typeof state.doc.sermon !== "object" || Array.isArray(state.doc.sermon)) state.doc.sermon = { url: "" };
  if (!state.doc.birthday || typeof state.doc.birthday !== "object" || Array.isArray(state.doc.birthday)) {
    state.doc.birthday = { video: "", month: 1, names: blankNames() };
  } else if (!Array.isArray(state.doc.birthday.names)) {
    state.doc.birthday.names = blankNames();
  }
  while (state.doc.birthday.names.length < 12) state.doc.birthday.names.push("");
  if (!state.doc.scripture || typeof state.doc.scripture !== "object" || Array.isArray(state.doc.scripture)) {
    state.doc.scripture = { selected: "", rounds: [] };
  } else if (!Array.isArray(state.doc.scripture.rounds)) {
    state.doc.scripture.rounds = [];
  }
  if (!Array.isArray(state.doc.hidden)) state.doc.hidden = [];
  state.doc.board = boardPayload(state.doc.board);
}

function blankNames() {
  return ["", "", "", "", "", "", "", "", "", "", "", ""];
}

function birthdayDoc() {
  normalizeFeatures();
  const birthday = state.doc.birthday;
  const names = blankNames();
  for (let i = 0; i < 12; i++) names[i] = typeof birthday.names[i] === "string" ? birthday.names[i] : "";
  let month = Number(birthday.month);
  if (!(month >= 1 && month <= 12)) month = 1;
  return { video: birthday.video || "", month: month, names: names };
}

function scriptureDoc() {
  normalizeFeatures();
  const book = state.doc.scripture;
  const rounds = book.rounds.filter((round) => round && round.id);
  let selected = book.selected || "";
  if (!rounds.some((round) => round.id === selected)) {
    const newest = rounds.slice().sort((a, b) => Number(b.no) - Number(a.no))[0];
    selected = newest ? newest.id : "";
  }
  return { selected: selected, rounds: rounds };
}

function selectedRound() {
  const book = scriptureDoc();
  return book.rounds.find((round) => round.id === book.selected) || null;
}

function birthdayNames() {
  const birthday = birthdayDoc();
  return birthday.names[birthday.month - 1] || "";
}

function fitBirthdayNames(node) {
  if (!node) return;
  node.style.fontSize = "";
  const limit = Math.max(160, window.innerHeight - 230);
  let size = parseFloat(getComputedStyle(node).fontSize);
  const min = 16;
  let guard = 0;
  while (node.getBoundingClientRect().height > limit && size > min && guard < 18) {
    size = Math.max(min, Math.floor(size * 0.9));
    node.style.fontSize = size + "px";
    guard += 1;
  }
}

function sermonUrl(id) {
  const target = id || pageId();
  if (target && target !== "sermon" && pageKind(target) === "sermon") {
    const section = sectionRecord(target);
    return (section && section.url) || "";
  }
  return (state.doc.sermon && state.doc.sermon.url) || "";
}

function setSermonUrl(id, url) {
  if (!id || id === "sermon") {
    state.doc.sermon = { url: url };
    return;
  }
  const section = sectionRecord(id);
  if (section) section.url = url;
}

function boardColor(value) {
  const color = String(value || "").trim().toLowerCase();
  return /^#([0-9a-f]{6}|[0-9a-f]{3})$/.test(color) ? color : "#ffffff";
}

function boardPayload(value) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const sentSource = source.sent && typeof source.sent === "object" ? source.sent : null;
  return {
    text: String(source.text || "").slice(0, 2000),
    size: source.size === "small" || source.size === "large" ? source.size : "normal",
    color: boardColor(source.color),
    mode: source.mode === "type" ? "type" : "plain",
    sent: sentSource ? {
      text: String(sentSource.text || "").slice(0, 2000),
      size: sentSource.size === "small" || sentSource.size === "large" ? sentSource.size : "normal",
      color: boardColor(sentSource.color),
      mode: sentSource.mode === "type" ? "type" : "plain"
    } : null
  };
}

function boardStore(id) {
  if (!id || id === "board" || pageKind(id) !== "board") {
    state.doc.board = boardPayload(state.doc.board);
    return state.doc.board;
  }
  const section = sectionRecord(id);
  if (!section) {
    state.doc.board = boardPayload(state.doc.board);
    return state.doc.board;
  }
  section.board = boardPayload(section.board);
  return section.board;
}

function stopBoardType() {
  if (boardTimer) window.clearInterval(boardTimer);
  boardTimer = 0;
}

function paintBoard(stage, id) {
  const sent = boardStore(id).sent;
  const node = el("p", { class: "board-show is-" + ((sent && sent.size) || "normal") });
  node.style.color = (sent && sent.color) || "#ffffff";
  stage.append(node);
  if (!sent || !sent.text) return;
  if (sent.mode !== "type") {
    node.textContent = sent.text;
    return;
  }
  const text = sent.text;
  let index = 0;
  node.textContent = "";
  boardTimer = window.setInterval(() => {
    index += 1;
    node.textContent = text.slice(0, index);
    if (index >= text.length) stopBoardType();
  }, 48);
}

function canvaEmbed(url) {
  const text = String(url || "").trim();
  if (!text) return "";
  let parsed;
  try {
    parsed = new URL(/^[a-z]+:/i.test(text) ? text : "https://" + text);
  } catch (error) {
    return "";
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
  const canva = host === "canva.com" || host === "canva.link" || host.endsWith(".canva.com") || host.endsWith(".canva.link");
  if (!canva) return "";
  const path = (parsed.pathname || "/").replace(/\/$/, "");
  if ((host === "canva.com" || host.endsWith(".canva.com")) && /^\/design\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)?\/(?:view|watch)$/.test(path)) {
    return "https://www.canva.com" + path.replace(/\/watch$/, "/view") + "?embed";
  }
  if (host === "canva.link" || host.endsWith(".canva.link")) {
    return "https://" + parsed.hostname.toLowerCase() + (path || "/");
  }
  return "";
}

function canvaFrameUrl(url) {
  const cleaned = canvaEmbed(url);
  if (!cleaned || cleaned.indexOf("https://www.canva.com/design/") !== 0 || cleaned.slice(-6) !== "?embed") return "";
  return cleaned;
}

function paintCanva() {
  const frame = document.getElementById("canva");
  if (!frame) return;
  if (!frame.dataset.fade) {
    frame.dataset.fade = "1";
    frame.addEventListener("load", () => {
      const src = frame.getAttribute("src") || "";
      window.setTimeout(() => {
        if (src && frame.getAttribute("src") === src) frame.classList.add("is-in");
      }, 450);
    });
  }
  const show = !state.desk && pageKind(pageId()) === "sermon";
  const url = show ? canvaFrameUrl(sermonUrl(pageId())) : "";
  if (!url) {
    frame.classList.remove("is-in");
    frame.hidden = true;
    if (frame.getAttribute("src")) frame.removeAttribute("src");
    return;
  }
  if (frame.getAttribute("src") !== url) {
    frame.classList.remove("is-in");
    frame.src = url;
  }
  frame.hidden = false;
}

function paintScripture(stage) {
  const round = selectedRound();
  const body = el("div", { class: "scripture-body" + (state.verse === "words" ? " is-words" : "") });
  const field = state.verse === "korean" ? "korean" : state.verse === "english" ? "english" : state.verse === "words" ? "words" : "";
  if (round && field) body.innerHTML = safeHtml(round[field] || "");
  const bar = el("div", { class: "scripture-bar" });
  [
    ["korean", "Korean"],
    ["english", "English"],
    ["words", "Words"],
    ["blank", "Blank"]
  ].forEach(([id, label]) => {
    const button = el("button", { type: "button", class: state.verse === id ? "is-on" : "", text: label });
    button.addEventListener("click", () => {
      state.verse = id;
      paint();
    });
    bar.append(button);
  });
  stage.append(body, bar);
}

function safeColor(value) {
  const color = String(value || "").trim().toLowerCase();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(color)) return color;
  const rgb = color.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/);
  if (!rgb) return "";
  if (Number(rgb[1]) > 255 || Number(rgb[2]) > 255 || Number(rgb[3]) > 255) return "";
  return "rgb(" + Number(rgb[1]) + ", " + Number(rgb[2]) + ", " + Number(rgb[3]) + ")";
}

function safeHtml(html) {
  const template = document.createElement("template");
  template.innerHTML = String(html || "");
  const allowed = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, UL: 1, OL: 1, LI: 1, BR: 1, P: 1, DIV: 1, SPAN: 1, FONT: 1 };
  const clean = (parent) => {
    [...parent.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) return;
      if (child.nodeType !== Node.ELEMENT_NODE) {
        child.remove();
        return;
      }
      if (child.tagName === "FONT") {
        const span = document.createElement("span");
        const color = safeColor(child.getAttribute("color") || "");
        if (color) span.style.color = color;
        while (child.firstChild) span.append(child.firstChild);
        child.replaceWith(span);
        clean(span);
        return;
      }
      if (!allowed[child.tagName]) {
        const frag = document.createDocumentFragment();
        while (child.firstChild) frag.append(child.firstChild);
        child.replaceWith(frag);
        clean(parent);
        return;
      }
      let color = "";
      if (child.tagName === "SPAN") {
        const style = child.getAttribute("style") || "";
        const found = style.match(/color\s*:\s*([^;]+)/i);
        color = found ? safeColor(found[1]) : "";
      }
      [...child.attributes].forEach((attr) => child.removeAttribute(attr.name));
      if (color) child.setAttribute("style", "color:" + color);
      clean(child);
    });
  };
  clean(template.content);
  return template.innerHTML;
}

function richBox(label, html) {
  const area = el("div", { class: "rich-area", contenteditable: "true", role: "textbox", "aria-multiline": "true", "aria-label": label });
  area.innerHTML = safeHtml(html || "");
  const bar = el("div", { class: "rich-bar" });
  const command = (text, run) => {
    const button = el("button", { type: "button", class: "rich-btn", text: text });
    button.addEventListener("mousedown", (event) => event.preventDefault());
    button.addEventListener("click", () => {
      area.focus();
      run();
    });
    return button;
  };
  bar.append(
    command("굵게", () => document.execCommand("bold")),
    command("기울임", () => document.execCommand("italic")),
    command("밑줄", () => document.execCommand("underline")),
    command("목록", () => document.execCommand("insertUnorderedList"))
  );
  const color = el("input", { type: "color", value: "#ffffff", "aria-label": "글자색" });
  color.addEventListener("input", () => {
    area.focus();
    document.execCommand("foreColor", false, color.value);
  });
  bar.append(color);
  return {
    node: el("div", { class: "rich-field" }, [el("span", { class: "view-label", text: label }), bar, area]),
    read: () => safeHtml(area.innerHTML)
  };
}

function sermonBlock(id) {
  const sectionId = id || "sermon";
  const page = findPage(sectionId);
  const input = el("input", { class: "wide-input", value: sermonUrl(sectionId), maxlength: "500", placeholder: "https://canva.link/…", "aria-label": "설교 URL" });
  bindLiveSave(input, (force) => {
    const next = input.value.trim();
    const saved = sermonUrl(sectionId);
    if (next === saved) return;
    if (!next) {
      setSermonUrl(sectionId, "");
      queueSave();
      return;
    }
    const embed = canvaEmbed(next);
    if (!embed) {
      if (!force) return;
      toast("캔바 슬라이드 주소를 확인해 주세요.");
      input.value = saved;
      return;
    }
    setSermonUrl(sectionId, embed);
    if (force) input.value = embed;
    queueSave();
  });
  return el("section", { class: "desk-block feature-block" }, [
    el("h2", { text: page ? page.title : "설교" }),
    el("label", { text: "설교 URL" }),
    input
  ]);
}

function birthdayBlock() {
  const birthday = birthdayDoc();
  state.doc.birthday = birthday;
  const video = el("input", { class: "wide-input", value: birthday.video, maxlength: "400", placeholder: "https://www.youtube.com/watch?v=", "aria-label": "생일축하 영상 URL" });
  bindLiveSave(video, (force) => {
    const next = video.value.trim();
    if (next === (state.doc.birthday.video || "")) return;
    if (next && !youtubeId(next)) {
      if (!force) return;
      toast("유튜브 주소를 확인해 주세요.");
      video.value = state.doc.birthday.video || "";
      return;
    }
    state.doc.birthday.video = next;
    queueSave();
  });
  const rows = el("div", { class: "month-list" });
  birthday.names.forEach((names, index) => {
    const month = index + 1;
    const radio = el("input", { type: "radio", name: "birthday-month", "aria-label": month + "월 화면에 표시" });
    radio.checked = birthday.month === month;
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      state.doc.birthday.month = month;
      queueSave();
    });
    const field = el("input", { type: "text", value: names, maxlength: "400", placeholder: "이름, 이름", "aria-label": month + "월 생일자" });
    bindLiveSave(field, (force) => {
      const next = field.value.trim();
      if (state.doc.birthday.names[index] === next) return;
      state.doc.birthday.names[index] = next;
      if (force) field.value = next;
      queueSave();
    });
    rows.append(el("div", { class: "month-row" }, [
      radio,
      el("span", { class: "month-label", text: month + "월" }),
      field
    ]));
  });
  return el("section", { class: "desk-block feature-block" }, [
    el("h2", { text: "생일축하" }),
    el("label", { text: "생일축하 영상 URL" }),
    video,
    el("h3", { text: "생일자" }),
    rows
  ]);
}

function roundLabel(round) {
  const name = String((round && round.name) || "").trim();
  return name || (round.no + "회차");
}

function scriptureRounds() {
  return scriptureDoc().rounds.slice().sort((a, b) => Number(b.no) - Number(a.no));
}

function scriptureBlock() {
  const block = el("section", { class: "desk-block feature-block" }, [
    el("h2", { text: "말씀암송" })
  ]);
  if (state.scriptureView) {
    const round = scriptureDoc().rounds.find((item) => item.id === state.scriptureView);
    if (round) block.append(scriptureRead(round));
  }
  if (state.scriptureEdit) {
    block.append(scriptureForm(state.scriptureEdit === "new" ? null : scriptureDoc().rounds.find((item) => item.id === state.scriptureEdit)));
    return block;
  }
  block.append(scriptureList());
  const add = el("button", { type: "button", class: "ghost", text: "회차 추가" });
  add.addEventListener("click", () => {
    state.scriptureEdit = "new";
    state.scriptureView = "";
    renderDesk();
  });
  block.append(add);
  return block;
}

function scriptureRead(round) {
  const close = el("button", { type: "button", class: "ghost", text: "닫기" });
  close.addEventListener("click", () => {
    state.scriptureView = "";
    renderDesk();
  });
  const card = el("div", { class: "scripture-card" }, [
    el("div", { class: "scripture-card-head" }, [el("strong", { text: roundLabel(round) }), close])
  ]);
  [["오늘의 말씀(한글)", round.korean], ["오늘의 말씀(영문)", round.english], ["단어학습", round.words]].forEach(([label, html]) => {
    const body = el("div", { class: "rich-read" });
    body.innerHTML = safeHtml(html || "");
    card.append(el("p", { class: "view-label", text: label }), body);
  });
  return card;
}

function scriptureForm(round) {
  const book = scriptureDoc();
  const nextNo = round ? Number(round.no) : book.rounds.reduce((max, item) => Math.max(max, Number(item.no) || 0), 0) + 1;
  const name = el("input", {
    class: "wide-input",
    value: round ? roundLabel(round) : (nextNo + "회차"),
    maxlength: "80",
    placeholder: "회차 이름",
    "aria-label": "회차 이름"
  });
  const korean = richBox("오늘의 말씀(한글)", round ? round.korean : "");
  const english = richBox("오늘의 말씀(영문)", round ? round.english : "");
  const words = richBox("단어학습", round ? round.words : "");
  const save = el("button", { type: "button", text: "저장" });
  const cancel = el("button", { type: "button", class: "ghost", text: "취소" });
  cancel.addEventListener("click", () => {
    state.scriptureEdit = "";
    renderDesk();
  });
  save.addEventListener("click", () => {
    const title = name.value.trim();
    if (!title) {
      toast("회차 이름을 입력해 주세요.");
      name.focus();
      return;
    }
    const book = scriptureDoc();
    const next = {
      id: round ? round.id : uid(),
      no: nextNo,
      name: title,
      korean: korean.read(),
      english: english.read(),
      words: words.read()
    };
    const rounds = book.rounds.filter((item) => item.id !== next.id);
    rounds.push(next);
    state.doc.scripture = { selected: next.id, rounds: rounds };
    state.scriptureEdit = "";
    state.scripturePage = 1;
    queueSave();
    renderDesk();
  });
  return el("div", { class: "scripture-form" }, [
    el("h3", { text: round ? "회차 수정" : "회차 추가" }),
    el("label", { class: "field", text: "회차 이름" }),
    name,
    korean.node,
    english.node,
    words.node,
    el("div", { class: "actions" }, [save, cancel])
  ]);
}

function scriptureList() {
  const rounds = scriptureRounds();
  const size = 8;
  const pages = Math.max(1, Math.ceil(rounds.length / size));
  if (state.scripturePage > pages) state.scripturePage = pages;
  if (state.scripturePage < 1) state.scripturePage = 1;
  const slice = rounds.slice((state.scripturePage - 1) * size, state.scripturePage * size);
  const book = scriptureDoc();
  const list = el("div", { class: "scripture-list" });
  if (!rounds.length) list.append(el("p", { class: "desk-note", text: "등록된 회차가 없습니다." }));
  slice.forEach((round) => {
    const radio = el("input", { type: "radio", name: "scripture-round", "aria-label": roundLabel(round) + " 진행 화면에 표시" });
    radio.checked = book.selected === round.id;
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      state.doc.scripture.selected = round.id;
      queueSave();
    });
    const view = el("button", { type: "button", class: "ghost", text: "보기" });
    const edit = el("button", { type: "button", class: "ghost", text: "수정" });
    const remove = el("button", { type: "button", class: "ghost", text: "삭제" });
    view.addEventListener("click", () => {
      state.scriptureView = round.id;
      state.scriptureEdit = "";
      renderDesk();
    });
    edit.addEventListener("click", () => {
      state.scriptureEdit = round.id;
      state.scriptureView = "";
      renderDesk();
    });
    remove.addEventListener("click", () => {
      if (!window.confirm(roundLabel(round) + "을 지울까요?")) return;
      const current = scriptureDoc();
      const nextRounds = current.rounds.filter((item) => item.id !== round.id);
      let selected = current.selected === round.id ? "" : current.selected;
      if (!nextRounds.some((item) => item.id === selected)) {
        const newest = nextRounds.slice().sort((a, b) => Number(b.no) - Number(a.no))[0];
        selected = newest ? newest.id : "";
      }
      state.doc.scripture = { selected: selected, rounds: nextRounds };
      if (state.scriptureView === round.id) state.scriptureView = "";
      if (state.scriptureEdit === round.id) state.scriptureEdit = "";
      queueSave();
      renderDesk();
    });
    list.append(el("div", { class: "scripture-row" }, [
      radio,
      el("span", { class: "round-no", text: roundLabel(round) }),
      view,
      edit,
      remove
    ]));
  });
  if (pages > 1) {
    const pager = el("div", { class: "pager" });
    for (let page = 1; page <= pages; page += 1) {
      const button = el("button", { type: "button", class: "ghost" + (page === state.scripturePage ? " is-on" : ""), text: String(page) });
      button.addEventListener("click", () => {
        state.scripturePage = page;
        renderDesk();
      });
      pager.append(button);
    }
    list.append(pager);
  }
  return list;
}

function findPage(id) {
  const page = sectionPool().find((item) => item.id === id);
  if (!page) return null;
  return { id: page.id, title: pageTitle(page) };
}

function deskSection(id) {
  let block = null;
  if (id === "videos") block = videoBlock();
  else if (id === "cue") block = cueBlock();
  else if (id === "accounts") block = accountBlock();
  else if (id === "hidden") block = hiddenBlock();
  else if (id === "board" || pageKind(id) === "board") block = boardBlock(id);
  else if (id === "sermon" || pageKind(id) === "sermon") block = sermonBlock(id);
  else if (id === "birthday") block = birthdayBlock();
  else if (id === "scripture") block = scriptureBlock();
  else block = pageBlock(findPage(id));
  if (findPage(id)) return withSectionTools(block, id);
  return block;
}

function loginCard() {
  return el("form", { class: "login desk desk-block", id: "login-form" }, [
    el("h2", { text: "관리자" }),
    el("label", { for: "login-id", text: "아이디" }),
    el("input", { id: "login-id", name: "username", autocomplete: "username", maxlength: "80" }),
    el("label", { for: "login-password", text: "비밀번호" }),
    el("input", { id: "login-password", name: "password", type: "password", autocomplete: "current-password", maxlength: "200" }),
    el("input", { class: "hp", id: "fax_number", name: "fax_number", tabindex: "-1", autocomplete: "off" }),
    el("div", { class: "actions" }, [
      el("button", { class: "ghost", type: "submit", text: "들어가기" }),
      el("a", { class: "text-link", href: "now.html", text: "진행 화면" })
    ])
  ]);
}

function editorCard() {
  const place = placement();
  const hidden = Array.isArray(state.doc.hidden) ? state.doc.hidden : [];
  const known = new Set(place.active.concat(place.inactive, hidden, ["videos", "cue", "accounts", "hidden"]));
  if (!known.has(state.deskTab)) state.deskTab = "videos";
  const nav = el("nav", { class: "desk-nav", id: "desk-nav", "aria-label": "관리 섹션" });
  nav.append(el("p", { class: "zone-label", text: "사용" }));
  const activeBox = el("div", { class: "desk-page-tabs", id: "zone-active" });
  pagesFrom(place.active).forEach((tab) => activeBox.append(sectionRow(tab, true)));
  nav.append(activeBox);
  nav.append(el("p", { class: "zone-label", text: "미사용" }));
  const inactiveBox = el("div", { class: "desk-page-tabs", id: "zone-inactive" });
  if (!place.inactive.length) inactiveBox.append(el("p", { class: "zone-empty", text: "없음" }));
  pagesFrom(place.inactive).forEach((tab) => inactiveBox.append(sectionRow(tab, false)));
  nav.append(inactiveBox);
  const add = el("button", { type: "button", class: "desk-add", text: "섹션 추가" });
  add.addEventListener("click", addSection);
  nav.append(add);
  const tools = el("div", { class: "desk-tools" });
  [
    { id: "videos", title: "유튜브 영상" },
    { id: "cue", title: "사이 음향" },
    { id: "hidden", title: "숨긴 섹션" },
    { id: "accounts", title: "계정 관리" }
  ].forEach((tab) => tools.append(toolRow(tab)));
  nav.append(tools);
  const foot = el("div", { class: "desk-nav-foot" }, [
    el("a", { class: "text-link", href: "now.html", target: "_blank", rel: "noopener", text: "진행 화면" }),
    el("button", { type: "button", class: "ghost", id: "logout", text: "로그아웃" })
  ]);
  nav.append(foot);
  enableTabDrag(activeBox);
  enableTabDrag(inactiveBox);
  const main = el("div", { class: "desk-main" }, [
    deskSection(state.deskTab)
  ]);
  return el("div", { class: "desk desk-app" }, [
    el("button", { type: "button", class: "desk-menu ghost", id: "desk-menu", text: "메뉴" }),
    nav,
    el("div", { class: "desk-scrim", id: "desk-scrim" }),
    main
  ]);
}

function sectionRow(tab, active) {
  const button = el("button", {
    type: "button",
    class: "desk-tab" + (tab.id === state.deskTab ? " is-on" : ""),
    text: tab.title
  });
  button.title = tab.title;
  button.addEventListener("click", () => {
    state.deskTab = tab.id;
    document.body.classList.remove("desk-open");
    renderDesk();
  });
  const move = el("button", {
    type: "button",
    class: "desk-move " + (active ? "is-on" : "is-off"),
    title: active ? "미사용으로 이동" : "사용으로 이동",
    "aria-label": active ? "미사용으로 이동" : "사용으로 이동"
  });
  move.addEventListener("click", (event) => {
    event.stopPropagation();
    moveSection(tab.id, !active);
  });
  const row = el("div", { class: "desk-tab-row" });
  row.setAttribute("data-id", tab.id);
  row.append(grip(), button, renameButton(tab), move);
  return row;
}

function toolRow(tab) {
  const button = el("button", {
    type: "button",
    class: "desk-tab is-tool" + (tab.id === state.deskTab ? " is-on" : ""),
    text: tab.title
  });
  button.title = tab.title;
  button.addEventListener("click", () => {
    state.deskTab = tab.id;
    document.body.classList.remove("desk-open");
    renderDesk();
  });
  const row = el("div", { class: "desk-tab-row is-fixed" });
  row.append(button);
  return row;
}

function moveSection(id, toActive) {
  const place = placement();
  const active = place.active.filter((item) => item !== id);
  const inactive = place.inactive.filter((item) => item !== id);
  if (toActive) active.push(id);
  else inactive.push(id);
  state.doc.active = active;
  state.doc.inactive = inactive;
  state.doc.tabOrder = active.slice();
  queueSave();
  renderDesk();
}

function saveZones() {
  const read = (id) => Array.from(document.querySelectorAll("#" + id + " .desk-tab-row")).map((item) => item.getAttribute("data-id"));
  state.doc.active = read("zone-active");
  state.doc.inactive = read("zone-inactive");
  state.doc.tabOrder = state.doc.active.slice();
  queueSave();
}

function videoBlock() {
  const block = el("section", { class: "desk-block" }, [
    el("h2", { class: "video-head" }, [
      document.createTextNode("유튜브 영상"),
      el("span", { class: "video-count", text: "전체 " + state.doc.videos.length })
    ]),
  ]);
  state.doc.videos.forEach((video, index) => {
    const title = el("input", { value: video.title, maxlength: "80", "aria-label": "영상 제목" });
    const url = el("input", { value: video.url, maxlength: "400", "aria-label": "유튜브 주소" });
    const save = (force) => {
      const current = state.doc.videos.find((item) => item.id === video.id);
      if (!current) return;
      const nextTitle = title.value.trim();
      const nextUrl = url.value.trim();
      if (nextTitle === current.title && nextUrl === current.url) return;
      if (!nextTitle || !youtubeId(nextUrl)) {
        if (!force) return;
        toast("영상 제목과 유튜브 주소를 확인해 주세요.");
        title.value = current.title;
        url.value = current.url;
        return;
      }
      current.title = nextTitle;
      current.url = nextUrl;
      queueSave();
    };
    bindLiveSave(title, save);
    bindLiveSave(url, save);
    const watch = watchButton(() => ({
      title: title.value.trim() || video.title,
      url: url.value.trim()
    }));
    const remove = el("button", { type: "button", class: "ghost mark", text: "−", "aria-label": "삭제" });
    remove.addEventListener("click", () => {
      if (!window.confirm("이 영상을 목록에서 지울까요?")) return;
      state.doc.videos = state.doc.videos.filter((item) => item.id !== video.id);
      PAGE_LISTS.forEach((id) => {
        state.doc.pages[id] = state.doc.pages[id].filter((clip) => clip.video !== video.id);
      });
      state.doc.grades.forEach((grade) => {
        grade.items = grade.items.filter((clip) => clip.video !== video.id);
      });
      queueSave();
      renderDesk();
    });
    const row = el("div", { class: "video-row" }, [
      el("span", { class: "video-no", text: "No. " + (index + 1) }),
      title,
      url,
      watch,
      remove
    ]);
    row.setAttribute("data-id", video.id);
    block.append(row);
  });
  const title = el("input", { id: "new-title", placeholder: "제목", maxlength: "80" });
  const url = el("input", { id: "new-url", placeholder: "유튜브 주소", maxlength: "400" });
  const add = el("button", { type: "button", class: "mark", text: "+", "aria-label": "추가" });
  add.addEventListener("click", () => {
    const nextTitle = title.value.trim();
    const nextUrl = url.value.trim();
    if (!nextTitle || !youtubeId(nextUrl)) {
      toast("영상 제목과 유튜브 주소를 확인해 주세요.");
      return;
    }
    state.doc.videos.push({ id: uid(), title: nextTitle, url: nextUrl });
    queueSave();
    renderDesk();
  });
  block.append(el("div", { class: "line" }, [
    el("span", { class: "video-no", "aria-hidden": "true" }),
    title,
    url,
    add
  ]));
  return block;
}

function cueBlock() {
  const name = state.doc.cueCustom ? (state.doc.cueName || "올린 음향") : "기본 음향";
  const block = el("section", { class: "desk-block" }, [
    el("h2", { text: "랜덤플레이 사이 음향" }),
    el("p", { class: "desk-note", text: "지금 소리: " + name })
  ]);
  const use = el("input", { type: "checkbox", id: "cue-on" });
  use.checked = !state.doc.cueOff;
  use.addEventListener("change", () => {
    state.doc.cueOff = !use.checked;
    queueSave();
  });
  const file = el("input", { type: "file", accept: "audio/*", hidden: "hidden" });
  file.addEventListener("change", () => {
    const picked = file.files && file.files[0];
    file.value = "";
    if (picked) uploadCue(picked);
  });
  const pick = el("button", { type: "button", class: "ghost", text: "음향 올리기" });
  pick.addEventListener("click", () => file.click());
  const preview = el("button", { type: "button", class: "ghost", text: "들어보기" });
  preview.addEventListener("click", () => {
    const audio = document.getElementById("cue");
    audio.src = cueSrc();
    audio.currentTime = 0;
    audio.play().catch(() => toast("소리를 재생하지 못했습니다."));
  });
  const clear = el("button", { type: "button", class: "ghost", text: "올린 음향 삭제" });
  clear.disabled = !state.doc.cueCustom;
  clear.addEventListener("click", async () => {
    if (!state.doc.cueCustom) return;
    if (!window.confirm("올린 음향을 지우고 기본 소리로 돌릴까요?")) return;
    try {
      applyDoc(await request("POST", { op: "cue-clear" }));
      toast("기본 음향으로 돌렸습니다.");
    } catch (error) {
      toast("음향을 지우지 못했습니다.");
    }
  });
  block.append(el("label", { class: "field", text: "영상 사이에 음향 사용" }, [use]));
  block.append(file, el("div", { class: "actions" }, [pick, preview, clear]));
  return block;
}

function accountBlock() {
  const block = el("section", { class: "desk-block" }, [
    el("h2", { text: "계정 관리" })
  ]);
  if (!state.accountsLoaded) {
    block.append(el("p", { class: "desk-note", text: "계정을 불러오는 중입니다." }));
    loadAccounts();
    return block;
  }
  state.accounts.forEach((id) => {
    if (state.accountEdit === id) block.append(accountEditRow(id));
    else block.append(accountRow(id));
  });
  block.append(accountAddRow());
  return block;
}

function accountRow(id) {
  const edit = el("button", { type: "button", class: "ghost", text: "수정" });
  edit.addEventListener("click", () => {
    state.accountEdit = id;
    renderDesk();
  });
  const remove = el("button", { type: "button", class: "ghost", text: "삭제" });
  remove.addEventListener("click", () => removeAccount(id));
  return el("div", { class: "account-row" }, [
    el("strong", { text: id }),
    edit,
    remove
  ]);
}

function eyeIcon(shown) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const add = (d) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.append(path);
  };
  if (shown) {
    add("M3 3l18 18");
    add("M10.6 6.2A10.7 10.7 0 0 1 12 6c6.5 0 10 6 10 6a18.4 18.4 0 0 1-3.1 3.7");
    add("M6.7 6.7C4 8.3 2 12 2 12s3.5 6 10 6c1.5 0 2.9-.3 4.1-.9");
  } else {
    add("M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z");
    add("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z");
  }
  return svg;
}

function passwordField(input) {
  const button = el("button", { type: "button", class: "eye", "aria-label": "비밀번호 보기" });
  const paint = () => {
    const shown = input.type === "text";
    button.replaceChildren(eyeIcon(shown));
    button.setAttribute("aria-label", shown ? "비밀번호 숨기기" : "비밀번호 보기");
    button.setAttribute("aria-pressed", shown ? "true" : "false");
  };
  button.addEventListener("click", () => {
    input.type = input.type === "password" ? "text" : "password";
    paint();
    input.focus();
  });
  paint();
  return el("span", { class: "secret" }, [input, button]);
}

function accountEditRow(id) {
  const name = el("input", { value: id, maxlength: "40", "aria-label": "아이디", autocomplete: "off" });
  const password = el("input", { type: "password", maxlength: "200", placeholder: "비밀번호 변경", "aria-label": "비밀번호", autocomplete: "new-password" });
  const save = el("button", { type: "button", class: "ghost", text: "저장" });
  save.addEventListener("click", () => saveAccount(id, name.value, password.value));
  const cancel = el("button", { type: "button", class: "ghost", text: "취소" });
  cancel.addEventListener("click", () => {
    state.accountEdit = "";
    renderDesk();
  });
  return el("div", { class: "account-row" }, [name, passwordField(password), save, cancel]);
}

function accountAddRow() {
  const name = el("input", { maxlength: "40", placeholder: "아이디", "aria-label": "새 아이디", autocomplete: "off" });
  const password = el("input", { type: "password", maxlength: "200", placeholder: "비밀번호", "aria-label": "새 비밀번호", autocomplete: "new-password" });
  const add = el("button", { type: "button", class: "ghost mark", text: "+", "aria-label": "계정 추가" });
  add.addEventListener("click", () => addAccount(name.value, password.value));
  return el("div", { class: "account-add" }, [name, passwordField(password), add]);
}

async function loadAccounts() {
  try {
    const doc = await accountRequest("list");
    state.accounts = doc.accounts || [];
    state.accountsLoaded = true;
    if (state.desk && state.deskTab === "accounts") renderDesk();
  } catch (error) {
    toast(error.detail || "계정을 불러오지 못했습니다.");
  }
}

async function addAccount(id, password) {
  const name = id.trim();
  if (!name || !password) {
    toast("아이디와 비밀번호를 입력해 주세요.");
    return;
  }
  try {
    const doc = await accountRequest("add", { id: name, password: password });
    state.accounts = doc.accounts || [];
    state.accountEdit = "";
    renderDesk();
  } catch (error) {
    toast(error.detail || "계정을 추가하지 못했습니다.");
  }
}

async function saveAccount(id, nextId, password) {
  const name = nextId.trim();
  if (!name) {
    toast("아이디를 입력해 주세요.");
    return;
  }
  try {
    const doc = await accountRequest("update", { id: id, nextId: name, password: password });
    state.accounts = doc.accounts || [];
    state.accountEdit = "";
    renderDesk();
  } catch (error) {
    toast(error.detail || "계정을 수정하지 못했습니다.");
  }
}

async function removeAccount(id) {
  try {
    const doc = await accountRequest("delete", { id: id });
    if (!state.admin) return;
    state.accounts = doc.accounts || [];
    if (state.accountEdit === id) state.accountEdit = "";
    renderDesk();
  } catch (error) {
    toast(error.detail || "계정을 지우지 못했습니다.");
  }
}

async function accountRequest(action, extra) {
  const session = readJson(SESSION_KEY);
  const doc = await request("POST", Object.assign({ op: "accounts", action: action, session: session }, extra || {}));
  if (doc.admin) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(doc.admin));
    state.adminId = doc.admin.id;
  }
  if (doc.signedOut) {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (error) { /* ignore */ }
    state.admin = false;
    state.adminId = "";
    state.accountsLoaded = false;
    renderDesk();
  }
  return doc;
}

async function uploadCue(file) {
  if (file.size > 1500000) {
    toast("음향 파일은 1.5MB까지 올릴 수 있습니다.");
    return;
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (let index = 0; index < bytes.length; index += 8192) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(index, index + 8192)));
  }
  try {
    applyDoc(await request("POST", {
      op: "cue",
      name: file.name,
      data: btoa(binary)
    }));
    toast("음향을 저장했습니다.");
  } catch (error) {
    toast("음향을 저장하지 못했습니다.");
  }
}

function viewSwitch(on, label, onClick) {
  const button = el("button", {
    type: "button",
    class: "view-dot" + (on ? " is-on" : " is-off"),
    role: "switch",
    "aria-checked": on ? "true" : "false",
    "aria-label": label
  });
  button.addEventListener("click", onClick);
  return button;
}

function viewPos(text, on, disabled, onClick) {
  const button = el("button", { type: "button", class: "ghost view-pos" + (on ? " is-on" : ""), text: text });
  if (disabled) button.disabled = true;
  else button.addEventListener("click", onClick);
  return button;
}

function viewPair(children) {
  return el("span", { class: "view-pair" }, children);
}

function viewBar(pageId) {
  const view = sectionView(pageId);
  const lockTop = pageKind(pageId) === "lyrics";
  const title = el("div", { class: "view-group" }, [
    el("span", { class: "view-label", text: "제목" }),
    viewPair([
      el("span", { class: "view-name", text: "보이기" }),
      viewSwitch(view.titleShow, "제목 보이기", () => {
        delete state.titleChoice[pageId];
        setSectionView(pageId, { titleHide: view.titleShow });
        renderDesk();
      })
    ]),
    viewPair([
      viewPos("상단", view.title === "top", false, () => {
        setSectionView(pageId, { title: "top" });
        renderDesk();
      }),
      viewPos("가운데", !lockTop && view.title === "center", lockTop, () => {
        setSectionView(pageId, { title: "center" });
        renderDesk();
      })
    ]),
    viewPair([
      el("span", { class: "view-name", text: "버튼제어" }),
      viewSwitch(view.titleButton, "제목 버튼제어", () => {
        setSectionView(pageId, { titleButton: !view.titleButton });
        renderDesk();
      })
    ])
  ]);
  const video = el("div", { class: "view-group" }, [
    el("span", { class: "view-label", text: "영상" }),
    viewPair([
      el("span", { class: "view-name", text: "보이기" }),
      viewSwitch(view.videoShow, "영상 보이기", () => {
        const show = !view.videoShow;
        delete state.veilChoice[pageId];
        setSectionView(pageId, {
          videoShow: show,
          veilShown: show,
          veil: view.videoButton ? true : !show
        });
        renderDesk();
      })
    ]),
    viewPair([
      viewPos("상단", view.video === "top", false, () => {
        setSectionView(pageId, { video: "top" });
        renderDesk();
      }),
      viewPos("가운데", view.video !== "top", false, () => {
        setSectionView(pageId, { video: "center" });
        renderDesk();
      })
    ]),
    viewPair([
      el("span", { class: "view-name", text: "버튼제어" }),
      viewSwitch(view.videoButton, "영상 버튼제어", () => {
        const on = !view.videoButton;
        delete state.veilChoice[pageId];
        setSectionView(pageId, {
          videoButton: on,
          veil: on ? true : !view.videoShow
        });
        renderDesk();
      })
    ])
  ]);
  return el("div", { class: "view-bar" }, [title, video]);
}

function pencilIcon() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M4 16.5V20h3.5L18.8 8.7l-3.5-3.5L4 16.5zM16.6 3.8l3.5 3.5");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "2");
  path.setAttribute("stroke-linejoin", "round");
  svg.append(path);
  return svg;
}

function isCustomSection(id) {
  return (state.doc.sections || []).some((section) => section.id === id);
}

function deleteSection(page) {
  if (isCustomSection(page.id)) {
    state.doc.sections = state.doc.sections.filter((section) => section.id !== page.id);
    if (state.doc.pages && !Array.isArray(state.doc.pages)) delete state.doc.pages[page.id];
    if (state.doc.names && !Array.isArray(state.doc.names)) delete state.doc.names[page.id];
    if (state.doc.views && !Array.isArray(state.doc.views)) delete state.doc.views[page.id];
  } else {
    if (!Array.isArray(state.doc.removed)) state.doc.removed = [];
    if (!state.doc.removed.includes(page.id)) state.doc.removed.push(page.id);
  }
  const place = placement();
  state.doc.active = place.active;
  state.doc.inactive = place.inactive;
  state.doc.tabOrder = place.active.slice();
  if (state.deskTab === page.id) state.deskTab = "videos";
  queueSave();
  renderDesk();
}

function renameButton(page) {
  const button = el("button", { type: "button", class: "desk-rename", "aria-label": "섹션 이름 수정" });
  button.append(pencilIcon());
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    openNameModal(page);
  });
  return button;
}

function nextPlaylistTitle() {
  const used = new Set(catalog().map((page) => pageTitle(page)));
  if (!used.has("플레이리스트")) return "플레이리스트";
  let number = 2;
  while (used.has("플레이리스트 " + number)) number += 1;
  return "플레이리스트 " + number;
}

function addSection() {
  const title = nextPlaylistTitle();
  const id = uid();
  if (!Array.isArray(state.doc.sections)) state.doc.sections = [];
  if (!state.doc.pages || Array.isArray(state.doc.pages)) state.doc.pages = {};
  if (!state.doc.names || Array.isArray(state.doc.names)) state.doc.names = {};
  const place = placement();
  state.doc.sections.push({ id: id, title: title });
  state.doc.pages[id] = [];
  state.doc.names[id] = title;
  state.doc.active = place.active.concat(id);
  state.doc.inactive = place.inactive.filter((item) => item !== id);
  state.doc.tabOrder = state.doc.active.slice();
  state.deskTab = id;
  document.body.classList.remove("desk-open");
  queueSave();
  renderDesk();
}

function openNameModal(page) {
  const input = el("input", { value: page.title, maxlength: "80", "aria-label": "섹션 이름" });
  const cancel = el("button", { type: "button", class: "ghost", text: "취소" });
  const save = el("button", { type: "button", class: "ghost", text: "저장" });
  const remove = el("button", { type: "button", class: "danger", text: "삭제" });
  const scrim = el("button", { type: "button", class: "watch-scrim", "aria-label": "닫기" });
  const card = el("div", { class: "watch-card" }, [
    el("div", { class: "watch-head" }, [el("strong", { text: "섹션 이름" })]),
    input,
    el("div", { class: "name-actions" }, [
      remove,
      el("div", { class: "actions" }, [cancel, save])
    ])
  ]);
  const overlay = el("div", { class: "watch name-pop" }, [scrim, card]);
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    overlay.remove();
    document.body.classList.remove("watch-open");
  };
  const commit = () => {
    if (closed) return;
    const title = input.value.trim();
    if (!title) {
      toast("섹션 이름을 입력해 주세요.");
      input.focus();
      return;
    }
    if (!state.doc.names || Array.isArray(state.doc.names)) state.doc.names = {};
    state.doc.names[page.id] = title;
    const section = (state.doc.sections || []).find((item) => item.id === page.id);
    if (section) section.title = title;
    queueSave();
    close();
    renderDesk();
  };
  scrim.addEventListener("click", close);
  cancel.addEventListener("click", close);
  save.addEventListener("click", commit);
  remove.addEventListener("click", () => {
    if (closed) return;
    const message = isCustomSection(page.id)
      ? "이 섹션을 지울까요? 넣은 곡 목록도 함께 없어집니다."
      : "이 섹션을 지울까요?";
    if (!window.confirm(message)) return;
    close();
    deleteSection(page);
  });
  overlay.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    }
  });
  document.body.classList.add("watch-open");
  document.body.append(overlay);
  input.focus();
  input.select();
}

function withSectionTools(block, id) {
  const page = findPage(id);
  if (!block || !page) return block;
  const tools = sectionTools(page);
  const heading = block.querySelector("h2");
  if (heading) heading.insertAdjacentElement("afterend", tools);
  else block.prepend(tools);
  return block;
}

function sectionTools(page) {
  const hidden = isHidden(page.id);
  const copy = el("button", { type: "button", class: "ghost", text: "복사" });
  copy.addEventListener("click", () => copySection(page));
  const hide = el("button", {
    type: "button",
    class: "ghost",
    text: hidden ? "숨김 해제" : "숨김",
    "aria-pressed": hidden ? "true" : "false"
  });
  hide.addEventListener("click", () => toggleHidden(page.id));
  return el("div", { class: "section-tools" }, [copy, hide]);
}

function isHidden(id) {
  return Array.isArray(state.doc.hidden) && state.doc.hidden.includes(id);
}

function toggleHidden(id) {
  if (!Array.isArray(state.doc.hidden)) state.doc.hidden = [];
  const place = placement();
  if (isHidden(id)) {
    state.doc.hidden = state.doc.hidden.filter((item) => item !== id);
    state.doc.active = place.active.filter((item) => item !== id);
    state.doc.inactive = place.inactive.filter((item) => item !== id).concat(id);
  } else {
    if (!state.doc.hidden.includes(id)) state.doc.hidden.push(id);
    state.doc.active = place.active.filter((item) => item !== id);
    state.doc.inactive = place.inactive.filter((item) => item !== id);
  }
  state.doc.tabOrder = state.doc.active.slice();
  queueSave();
  renderDesk();
}

function copyTitle(title) {
  const used = new Set(sectionPool().map((page) => pageTitle(page)));
  let number = 1;
  let next = title + " 복사";
  while (used.has(next)) {
    number += 1;
    next = title + " 복사 " + number;
  }
  return next;
}

function copyKind(kind) {
  if (kind === "lyrics" || kind === "guess" || kind === "random" || kind === "sermon" || kind === "board") return kind;
  return "list";
}

function cloneClips(page, kind) {
  if (kind === "grade") {
    const clips = [];
    state.doc.grades.forEach((grade) => {
      (grade.items || []).forEach((item) => {
        if (!item || !item.video) return;
        clips.push({ id: uid(), video: item.video, start: item.start, end: item.end });
      });
    });
    return clips;
  }
  if (kind === "birthday") {
    const url = birthdayDoc().video;
    const youtube = youtubeId(url);
    if (!youtube) return [];
    let video = state.doc.videos.find((item) => youtubeId(item.url) === youtube);
    if (!video) {
      video = { id: uid(), title: page.title, url: url };
      state.doc.videos.push(video);
    }
    return [{ id: uid(), video: video.id, start: null, end: null }];
  }
  const list = state.doc.pages[page.id];
  if (!Array.isArray(list)) return [];
  return list.map((clip) => ({
    id: uid(),
    video: clip.video,
    start: clip.start,
    end: clip.end,
    lyrics: clip.lyrics || ""
  }));
}

function copySection(page) {
  if ((state.doc.sections || []).length >= 30) {
    toast("섹션은 30개까지 만들 수 있습니다.");
    return;
  }
  const kind = pageKind(page.id);
  const id = uid();
  const title = copyTitle(page.title);
  const section = { id: id, title: title, kind: copyKind(kind), url: "" };
  if (kind === "sermon") section.url = sermonUrl(page.id);
  if (section.kind === "board") section.board = boardPayload(boardStore(page.id));
  if (!Array.isArray(state.doc.sections)) state.doc.sections = [];
  if (!state.doc.pages || Array.isArray(state.doc.pages)) state.doc.pages = {};
  if (!state.doc.names || Array.isArray(state.doc.names)) state.doc.names = {};
  if (!state.doc.views || Array.isArray(state.doc.views)) state.doc.views = {};
  state.doc.sections.push(section);
  state.doc.names[id] = title;
  state.doc.pages[id] = cloneClips(page, kind);
  if (state.doc.views[page.id]) state.doc.views[id] = JSON.parse(JSON.stringify(state.doc.views[page.id]));
  const place = placement();
  state.doc.active = place.active.filter((item) => item !== id);
  state.doc.inactive = place.inactive.filter((item) => item !== id).concat(id);
  state.doc.tabOrder = state.doc.active.slice();
  state.deskTab = id;
  document.body.classList.remove("desk-open");
  queueSave();
  renderDesk();
  toast("미사용 목록에 복사했습니다.");
}

function hiddenBlock() {
  const block = el("section", { class: "desk-block" }, [
    el("h2", { text: "숨긴 섹션" })
  ]);
  const ids = (Array.isArray(state.doc.hidden) ? state.doc.hidden : []).filter((id) => findPage(id));
  if (!ids.length) {
    block.append(el("p", { class: "zone-empty", text: "숨긴 섹션이 없습니다." }));
    return block;
  }
  const list = el("div", { class: "hidden-list" });
  ids.forEach((id) => {
    const page = findPage(id);
    const button = el("button", { type: "button", class: "ghost hidden-open", text: page.title });
    button.addEventListener("click", () => {
      state.deskTab = id;
      document.body.classList.remove("desk-open");
      renderDesk();
    });
    list.append(button);
  });
  block.append(list);
  return block;
}

function boardHex(value) {
  const color = boardColor(value);
  if (color.length === 4) return "#" + color[1] + color[1] + color[2] + color[2] + color[3] + color[3];
  return color;
}

function boardBlock(id) {
  const sectionId = id || "board";
  const page = findPage(sectionId);
  const store = boardStore(sectionId);
  const text = el("textarea", { class: "board-text", rows: "6", maxlength: "2000", "aria-label": "화면 글" });
  text.value = store.text;
  const draft = () => ({
    text: text.value.slice(0, 2000),
    size: store.size === "small" || store.size === "large" ? store.size : "normal",
    color: boardColor(store.color),
    mode: store.mode === "type" ? "type" : "plain"
  });
  const saveDraft = (patch) => {
    const live = boardStore(sectionId);
    const next = Object.assign(draft(), patch || {});
    if (live.text === next.text && live.size === next.size && live.color === next.color && live.mode === next.mode) return;
    live.text = next.text;
    live.size = next.size;
    live.color = next.color;
    live.mode = next.mode;
    queueSave();
  };
  bindLiveSave(text, () => saveDraft());
  const color = el("input", { class: "board-color", type: "color", value: boardHex(store.color), "aria-label": "글자색" });
  color.addEventListener("input", () => saveDraft({ color: color.value }));
  const send = el("button", { type: "button", class: "board-send", text: "화면 전송" });
  send.addEventListener("click", () => {
    const live = boardStore(sectionId);
    const next = draft();
    next.color = boardColor(color.value || next.color);
    live.text = next.text;
    live.size = next.size;
    live.color = next.color;
    live.mode = next.mode;
    live.sent = { text: next.text, size: next.size, color: next.color, mode: next.mode };
    queueSave();
    toast("진행 화면에 보냈습니다.");
  });
  return el("section", { class: "desk-block feature-block" }, [
    el("h2", { text: page ? page.title : "화면 입력" }),
    text,
    el("div", { class: "board-row" }, [
      el("span", { class: "view-name", text: "크기" }),
      viewPos("작게", store.size === "small", false, () => { saveDraft({ size: "small" }); renderDesk(); }),
      viewPos("보통", store.size !== "small" && store.size !== "large", false, () => { saveDraft({ size: "normal" }); renderDesk(); }),
      viewPos("크게", store.size === "large", false, () => { saveDraft({ size: "large" }); renderDesk(); })
    ]),
    el("div", { class: "board-row" }, [
      el("span", { class: "view-name", text: "색상" }),
      color
    ]),
    el("div", { class: "board-row" }, [
      el("span", { class: "view-name", text: "표시" }),
      viewPos("일반", store.mode !== "type", false, () => { saveDraft({ mode: "plain" }); renderDesk(); }),
      viewPos("타이핑", store.mode === "type", false, () => { saveDraft({ mode: "type" }); renderDesk(); })
    ]),
    el("div", { class: "board-row" }, [send])
  ]);
}

function pageBlock(page) {
  if (!page) return el("section", { class: "desk-block" });
  const block = el("section", { class: "desk-block" }, [
    el("h2", { text: page.title }),
    viewBar(page.id)
  ]);
  if (page.id === "grade") {
    block.append(saveAllBar());
    const list = el("div", { class: "grades" });
    state.doc.grades.forEach((grade) => list.append(gradeBlock(grade)));
    block.append(list);
    enableGradeDrag(list);
    block.append(gradeAddForm());
    return block;
  }
  const note = page.id === "random" ? "목록 순서대로 재생하고, 곡과 곡 사이에 '사이 음향'이 나갑니다." : "";
  if (note) block.append(el("p", { class: "desk-note", text: note }));
  block.append(saveAllBar());
  if (page.id === "random") block.append(playSpanBar());
  const sectionId = page.id;
  mountClips(block, () => state.doc.pages[sectionId], pageKind(page.id) === "lyrics");
  return block;
}

function saveAllBar() {
  const button = el("button", { type: "button", class: "save-all-btn", text: "일괄 저장" });
  button.addEventListener("click", async () => {
    if (button.disabled) return;
    flushLiveEdits();
    button.disabled = true;
    const ok = await queueSave();
    if (button.isConnected) button.disabled = false;
    toast(ok ? "저장했습니다." : "저장하지 못했습니다.");
  });
  return el("div", { class: "save-all" }, [button]);
}

function gradeBlock(grade) {
  const row = el("div", { class: "grade-row" });
  row.setAttribute("data-id", grade.id);
  const name = el("input", { class: "grade-name", value: grade.name, maxlength: "40", "aria-label": "학년 이름" });
  bindLiveSave(name, (force) => {
    const next = name.value.trim();
    if (next === grade.name) return;
    if (!next) {
      if (!force) return;
      name.value = grade.name;
      toast("학년 이름을 입력해 주세요.");
      return;
    }
    grade.name = next;
    if (force) name.value = next;
    queueSave();
  });
  const remove = el("button", { type: "button", class: "ghost grade-delete", text: "학년 삭제" });
  remove.addEventListener("click", () => {
    if (!window.confirm("이 학년을 지울까요?")) return;
    state.doc.grades = state.doc.grades.filter((item) => item.id !== grade.id);
    queueSave();
    renderDesk();
  });
  row.append(grip(), name);
  const item = grade.items[0];
  if (item) gradeSong(row, grade, item);
  row.append(remove);
  return row;
}

function gradeSong(row, grade, item) {
  const start = timeInput(formatTime(item.start), "시작", "시작 시간");
  const end = timeInput(formatTime(item.end), "끝", "종료 시간");
  const applyTime = (source, force) => {
    const startPartial = partialTime(start.value);
    const endPartial = partialTime(end.value);
    if (source === "start" && startPartial && !force) return;
    if (source === "end" && endPartial && !force) return;
    const nextStart = source === "start" ? readTime(start, item.start, force) : pairedTime(start, item.start);
    const nextEnd = source === "end" ? readTime(end, item.end, force) : pairedTime(end, item.end);
    if (nextStart === false || nextEnd === false) return;
    if (nextStart != null && nextEnd != null && nextEnd <= nextStart) {
      if (!force) return;
      toast("끝나는 시간은 시작보다 뒤여야 합니다.");
      start.value = formatTime(item.start);
      end.value = formatTime(item.end);
      return;
    }
    const changed = item.start !== nextStart || item.end !== nextEnd;
    item.start = nextStart;
    item.end = nextEnd;
    if (source === "start") start.value = formatTime(item.start);
    if (source === "end") end.value = formatTime(item.end);
    if (changed) queueSave();
  };
  bindLiveSave(start, (force) => applyTime("start", force), 700);
  bindLiveSave(end, (force) => applyTime("end", force), 700);
  const watch = watchButton(
    () => findVideo(item.video),
    () => ({
      start: quietTime(start.value, item.start),
      end: quietTime(end.value, item.end)
    })
  );
  const clear = el("button", { type: "button", class: "ghost mark", text: "−", "aria-label": "영상 삭제" });
  clear.addEventListener("click", () => {
    const index = grade.items.findIndex((clip) => clip.id === item.id);
    if (index >= 0) grade.items.splice(index, 1);
    queueSave();
    renderDesk();
  });
  row.append(
    videoTitleEditor(item.video),
    start,
    end,
    watch,
    clear
  );
}

function gradeAddForm() {
  const row = el("div", { class: "grade-row grade-add" });
  const name = el("input", { class: "grade-name", maxlength: "40", placeholder: "학년", "aria-label": "학년 이름" });
  const input = el("input", { type: "text", placeholder: "영상 제목 검색", autocomplete: "off", "aria-label": "영상" });
  const matches = el("ul");
  let picked = "";
  const choose = (video) => {
    picked = video.id;
    input.value = video.title;
    matches.replaceChildren();
  };
  const paintMatches = (query) => {
    const needle = query.trim().toLowerCase();
    matches.replaceChildren();
    state.doc.videos.filter((video) => !needle || video.title.toLowerCase().includes(needle)).forEach((video) => {
      const button = el("button", { type: "button", text: video.title });
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        choose(video);
      });
      matches.append(el("li", {}, [button]));
    });
  };
  matches.addEventListener("mousedown", (event) => event.preventDefault());
  const showAll = () => paintMatches("");
  input.addEventListener("focus", showAll);
  input.addEventListener("pointerdown", showAll);
  input.addEventListener("input", () => {
    picked = "";
    paintMatches(input.value);
  });
  input.addEventListener("blur", () => matches.replaceChildren());
  const start = timeInput("", "시작", "시작 시간");
  const end = timeInput("", "끝", "종료 시간");
  bindTimeFormat(start);
  bindTimeFormat(end);
  const add = el("button", { type: "button", class: "mark", text: "+", "aria-label": "추가" });
  add.addEventListener("click", () => {
    const gradeName = name.value.trim();
    if (!gradeName) {
      toast("학년 이름을 입력해 주세요.");
      return;
    }
    const video = state.doc.videos.find((item) => item.id === picked) || state.doc.videos.find((item) => item.title === input.value.trim());
    if (!video) {
      toast("목록에 있는 영상 제목을 선택해 주세요.");
      return;
    }
    const nextStart = readTime(start, null);
    const nextEnd = readTime(end, null);
    if (nextStart === false || nextEnd === false) return;
    if (nextStart != null && nextEnd != null && nextEnd <= nextStart) {
      toast("끝나는 시간은 시작보다 뒤여야 합니다.");
      return;
    }
    state.doc.grades.push({
      id: uid(),
      name: gradeName,
      items: [{ id: uid(), video: video.id, start: nextStart, end: nextEnd }]
    });
    queueSave();
    renderDesk();
  });
  row.append(
    el("span", { class: "grade-pad", "aria-hidden": "true" }),
    name,
    el("div", { class: "suggest" }, [input, matches]),
    start,
    end,
    add
  );
  return row;
}

function enableGradeDrag(list) {
  list.querySelectorAll(".grade-row > .handle").forEach((handle) => {
    bindRowDrag(handle, ".grade-row", list, () => {
      const order = Array.from(list.querySelectorAll(".grade-row")).map((item) => item.getAttribute("data-id"));
      const next = order.map((id) => state.doc.grades.find((grade) => grade.id === id)).filter(Boolean);
      state.doc.grades.splice(0, state.doc.grades.length, ...next);
      queueSave();
    });
  });
}

function mountClips(container, getItems, withLyrics) {
  const list = el("div", { class: "clips" + (withLyrics ? " is-lyrics" : "") });
  getItems().forEach((item) => list.append(clipRow(item, getItems, withLyrics)));
  container.append(list);
  enableDrag(list, getItems);
  const form = adder(getItems, withLyrics);
  if (withLyrics) form.classList.add("is-lyrics");
  container.append(form);
}

function playSpanBar() {
  const input = el("input", {
    class: "time",
    inputmode: "numeric",
    maxlength: "4",
    placeholder: "00",
    "aria-label": "플레이시간(초)"
  });
  if (state.doc.playSeconds) input.value = String(state.doc.playSeconds);
  const apply = el("button", { type: "button", class: "ghost", text: "전체적용" });
  apply.addEventListener("click", () => {
    const seconds = readSeconds(input.value);
    if (!seconds) {
      toast("플레이 시간은 초 단위로 입력해 주세요.");
      input.value = state.doc.playSeconds ? String(state.doc.playSeconds) : "";
      return;
    }
    state.doc.playSeconds = seconds;
    state.doc.pages.random.forEach((clip) => {
      clip.end = clampSec((clip.start || 0) + seconds);
    });
    document.querySelectorAll(".clip").forEach((row) => {
      const clip = state.doc.pages.random.find((item) => item.id === row.getAttribute("data-id"));
      const end = row.querySelectorAll("input.time")[1];
      if (clip && end) end.value = formatTime(clip.end);
    });
    queueSave();
    renderDesk();
  });
  return el("div", { class: "play-span" }, [
    el("span", { class: "play-span-label", text: "플레이시간" }),
    input,
    el("span", { text: "초" }),
    apply
  ]);
}

function readSeconds(text) {
  const raw = String(text || "").trim();
  if (!/^\d+$/.test(raw)) return null;
  return clampSec(Number(raw));
}

function clipRow(item, getItems, withLyrics) {
  const row = el("div", { class: "clip" });
  row.setAttribute("data-id", item.id);
  const liveItem = () => getItems().find((clip) => clip.id === item.id) || null;
  const handle = grip();
  const grow = videoTitleEditor(item.video);
  const start = timeInput(formatTime(item.start), "시작", "시작 시간");
  const end = timeInput(formatTime(item.end), "끝", "종료 시간");
  const applyTime = (source, force) => {
    const live = liveItem();
    if (!live) return;
    const startPartial = partialTime(start.value);
    const endPartial = partialTime(end.value);
    if (source === "start" && startPartial && !force) return;
    if (source === "end" && endPartial && !force) return;
    const nextStart = source === "start" ? readTime(start, live.start, force) : pairedTime(start, live.start);
    let nextEnd = source === "end" ? readTime(end, live.end, force) : pairedTime(end, live.end);
    if (nextStart === false || nextEnd === false) return;
    if (nextStart != null && nextEnd != null && nextEnd <= nextStart) {
      if (!force) return;
      toast("끝나는 시간은 시작보다 뒤여야 합니다.");
      start.value = formatTime(live.start);
      end.value = formatTime(live.end);
      return;
    }
    const changed = live.start !== nextStart || live.end !== nextEnd;
    live.start = nextStart;
    live.end = nextEnd;
    if (source === "start") start.value = formatTime(live.start);
    if (source === "end") end.value = formatTime(live.end);
    if (changed) queueSave();
  };
  bindLiveSave(start, (force) => applyTime("start", force), 700);
  bindLiveSave(end, (force) => applyTime("end", force), 700);
  const watch = watchButton(
    () => findVideo(item.video),
    () => {
      const live = liveItem();
      return {
        start: quietTime(start.value, live ? live.start : null),
        end: quietTime(end.value, live ? live.end : null)
      };
    }
  );
  const remove = el("button", { type: "button", class: "ghost mark", text: "−", "aria-label": "삭제" });
  remove.addEventListener("click", () => {
    const items = getItems();
    const index = items.findIndex((clip) => clip.id === item.id);
    if (index >= 0) items.splice(index, 1);
    queueSave();
    renderDesk();
  });
  row.append(handle, grow, start, end, watch, remove);
  if (withLyrics) {
    row.classList.add("has-lyrics");
    const lyrics = el("textarea", { class: "lyrics-field", rows: "2", placeholder: "가사", maxlength: "4000" });
    lyrics.value = item.lyrics || "";
    bindLiveSave(lyrics, (force) => {
      const live = liveItem();
      if (!live) return;
      const next = lyrics.value.trim();
      if ((live.lyrics || "") === next) return;
      live.lyrics = next;
      if (force) lyrics.value = next;
      queueSave();
    });
    row.append(lyrics);
  }
  return row;
}

function quietTime(text, fallback) {
  if (!String(text || "").trim()) return fallback;
  const value = parseTime(text);
  return value == null ? fallback : value;
}

function playGlyph() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M8 5.5v13l11-6.5z");
  svg.append(path);
  return svg;
}

function watchButton(videoSource, rangeSource) {
  const button = el("button", { type: "button", class: "ghost mark play", "aria-label": "재생" });
  button.append(playGlyph());
  button.addEventListener("click", () => {
    const video = videoSource();
    const id = video ? youtubeId(video.url) : "";
    if (!id) {
      toast("재생할 유튜브 영상을 찾지 못했습니다.");
      return;
    }
    const range = rangeSource ? rangeSource() : {};
    openWatch(id, video.title || "영상", range.start, range.end, button);
  });
  return button;
}

let watchKeyHandler = null;

function closeWatch() {
  const node = document.getElementById("watch");
  if (node) {
    const frame = node.querySelector("iframe");
    if (frame) frame.src = "";
    node.remove();
  }
  document.body.classList.remove("watch-open");
  if (watchKeyHandler) {
    document.removeEventListener("keydown", watchKeyHandler);
    watchKeyHandler = null;
  }
}

function openWatch(id, title, start, end, opener) {
  closeWatch();
  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    modestbranding: "1",
    playsinline: "1"
  });
  if (start) params.set("start", String(start));
  if (end && (!start || end > start)) params.set("end", String(end));
  const frame = document.createElement("iframe");
  frame.src = "https://www.youtube.com/embed/" + id + "?" + params.toString();
  frame.title = title;
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.setAttribute("allowfullscreen", "");
  const finish = () => {
    closeWatch();
    if (opener && opener.isConnected) opener.focus();
  };
  const close = el("button", { type: "button", text: "닫기" });
  close.addEventListener("click", finish);
  const scrim = el("button", { type: "button", class: "watch-scrim", "aria-label": "닫기" });
  scrim.addEventListener("click", finish);
  const dialog = el("div", {
    class: "watch",
    id: "watch",
    role: "dialog",
    "aria-modal": "true",
    "aria-label": title
  }, [
    scrim,
    el("div", { class: "watch-card" }, [
      el("div", { class: "watch-head" }, [
        el("strong", { text: title }),
        close
      ]),
      el("div", { class: "watch-frame" }, [frame])
    ])
  ]);
  document.body.append(dialog);
  document.body.classList.add("watch-open");
  watchKeyHandler = (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    finish();
  };
  document.addEventListener("keydown", watchKeyHandler);
  close.focus();
}

function pairedTime(input, previous) {
  if (!String(input.value || "").trim()) return null;
  if (partialTime(input.value)) return previous;
  const value = parseTime(input.value);
  return value == null ? previous : value;
}

function partialTime(text) {
  const raw = String(text || "").trim();
  if (!raw || /^\d+$/.test(raw)) return false;
  return /^\d+:$/.test(raw) || /^\d+:\d$/.test(raw) || /^\d+:\d+:$/.test(raw) || /^\d+:\d+:\d$/.test(raw);
}

function timeInput(value, placeholder, label) {
  return el("input", {
    class: "time",
    inputmode: "numeric",
    value: value || "",
    placeholder: placeholder,
    "aria-label": label
  });
}

function bindTimeFormat(input) {
  bindLiveSave(input, (force) => {
    if (!input.value.trim()) return;
    if (!force && partialTime(input.value)) return;
    const value = parseTime(input.value);
    if (value == null) {
      if (!force) return;
      toast("시간은 123, 4545, 2:34:45처럼 입력해 주세요.");
      input.value = "";
      return;
    }
    input.value = formatTime(value);
  }, 700);
}

function readTime(input, previous, force) {
  if (!input.value.trim()) return null;
  if (!force && partialTime(input.value)) return false;
  const value = parseTime(input.value);
  if (value == null) {
    if (!force) return false;
    toast("시간은 123, 4545, 2:34:45처럼 입력해 주세요.");
    input.value = formatTime(previous);
    return false;
  }
  return value;
}

function adder(getItems, withLyrics) {
  const wrap = el("div", { class: "adder" });
  const input = el("input", { type: "text", placeholder: "영상 제목 검색", autocomplete: "off" });
  const matches = el("ul");
  let picked = "";
  const choose = (video) => {
    picked = video.id;
    input.value = video.title;
    matches.replaceChildren();
  };
  const paintMatches = (query) => {
    const needle = query.trim().toLowerCase();
    matches.replaceChildren();
    state.doc.videos.filter((video) => !needle || video.title.toLowerCase().includes(needle)).forEach((video) => {
      const button = el("button", { type: "button", text: video.title });
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        choose(video);
      });
      matches.append(el("li", {}, [button]));
    });
  };
  matches.addEventListener("mousedown", (event) => event.preventDefault());
  const showAll = () => paintMatches("");
  input.addEventListener("focus", showAll);
  input.addEventListener("pointerdown", showAll);
  input.addEventListener("input", () => {
    picked = "";
    paintMatches(input.value);
  });
  input.addEventListener("blur", () => matches.replaceChildren());
  const start = timeInput("", "시작", "시작 시간");
  const end = timeInput("", "끝", "종료 시간");
  bindTimeFormat(start);
  bindTimeFormat(end);
  const lyrics = withLyrics ? el("textarea", { class: "lyrics-field", rows: "2", placeholder: "가사", maxlength: "4000" }) : null;
  const add = el("button", { type: "button", class: "mark", text: "+", "aria-label": "추가" });
  add.addEventListener("click", () => {
    const video = state.doc.videos.find((item) => item.id === picked) || state.doc.videos.find((item) => item.title === input.value.trim());
    if (!video) {
      toast("목록에 있는 영상 제목을 선택해 주세요.");
      return;
    }
    const nextStart = readTime(start, null);
    let nextEnd = readTime(end, null);
    if (nextStart === false || nextEnd === false) return;
    if (nextStart != null && nextEnd != null && nextEnd <= nextStart) {
      toast("끝나는 시간은 시작보다 뒤여야 합니다.");
      return;
    }
    const clip = { id: uid(), video: video.id, start: nextStart, end: nextEnd };
    if (withLyrics) clip.lyrics = lyrics.value.trim();
    getItems().push(clip);
    queueSave();
    renderDesk();
  });
  wrap.append(el("div", { class: "suggest" }, [input, matches]), start, end, add);
  if (lyrics) wrap.append(lyrics);
  return wrap;
}

function grip() {
  const handle = el("span", { class: "handle", role: "button", tabindex: "0", "aria-label": "순서 변경" });
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 16 12");
  svg.setAttribute("aria-hidden", "true");
  [1, 5.2, 9.4].forEach((y) => {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    line.setAttribute("x", "1");
    line.setAttribute("y", String(y));
    line.setAttribute("width", "14");
    line.setAttribute("height", "1.6");
    line.setAttribute("rx", "0.8");
    line.setAttribute("fill", "currentColor");
    svg.append(line);
  });
  handle.append(svg);
  return handle;
}

function videoTitleEditor(videoId) {
  const wrap = el("div", { class: "grow" });
  let closed = false;
  const show = () => {
    closed = true;
    const current = findVideo(videoId);
    const button = el("button", {
      type: "button",
      class: "clip-title",
      text: current ? current.title : "지워진 영상",
      "aria-label": "제목 수정"
    });
    button.addEventListener("click", () => edit(current));
    wrap.replaceChildren(button);
  };
  const edit = (current) => {
    if (!current) {
      toast("목록에 없는 영상은 제목을 바꿀 수 없습니다.");
      return;
    }
    closed = false;
    const original = current.title;
    const input = el("input", { value: original, maxlength: "80", "aria-label": "영상 제목" });
    const commit = (force) => {
      if (closed) return;
      const live = findVideo(videoId);
      if (!live) return;
      const next = input.value.trim();
      if (!next) {
        if (!force) return;
        if (live.title !== original) {
          live.title = original;
          queueSave();
        }
        show();
        return;
      }
      if (next !== live.title) {
        live.title = next;
        queueSave();
      }
      if (force) show();
    };
    bindLiveSave(input, commit);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        const live = findVideo(videoId);
        if (live && live.title !== original) {
          live.title = original;
          queueSave();
        }
        show();
      }
      if (event.key === "Enter") {
        event.preventDefault();
        commit(true);
      }
    });
    wrap.replaceChildren(input);
    input.focus();
    input.select();
  };
  show();
  return wrap;
}

function markLongTitles() {
  document.querySelectorAll(".clip-title").forEach((node) => {
    if (node.scrollWidth > node.clientWidth + 1) node.title = node.textContent;
    else node.removeAttribute("title");
  });
}

function bindRowDrag(handle, rowSelector, container, onDrop) {
  handle.addEventListener("pointerdown", (event) => {
    if (event.button != null && event.button !== 0) return;
    const row = handle.closest(rowSelector);
    if (!row || !container.contains(row)) return;
    event.preventDefault();
    const pointerId = event.pointerId;
    const startY = event.clientY;
    const orderBefore = rowOrder(container, rowSelector);
    let lifted = false;
    let placeholder = null;
    let grabOffset = 0;
    try { handle.setPointerCapture(pointerId); } catch (error) { /* pointer already released */ }
    let done = false;
    const lift = () => {
      if (lifted) return;
      lifted = true;
      state.dragging = true;
      const origin = row.getBoundingClientRect();
      grabOffset = startY - origin.top;
      placeholder = document.createElement("div");
      placeholder.className = "drag-placeholder";
      placeholder.style.height = origin.height + "px";
      row.before(placeholder);
      row.classList.add("is-dragging");
      row.style.width = origin.width + "px";
      row.style.left = origin.left + "px";
      row.style.top = origin.top + "px";
    };
    const move = (ev) => {
      if (ev.pointerId !== pointerId) return;
      if (!lifted) {
        if (Math.abs(ev.clientY - startY) < 4) return;
        lift();
      }
      row.style.top = (ev.clientY - grabOffset) + "px";
      const flow = Array.from(container.children).filter((item) => item !== row);
      const target = flow.find((item) => {
        if (item === placeholder) return false;
        const box = item.getBoundingClientRect();
        return ev.clientY < box.top + box.height / 2;
      });
      if (target) {
        if (placeholder.nextElementSibling === target) return;
        slideRows(container, rowSelector, () => container.insertBefore(placeholder, target));
        return;
      }
      if (container.lastElementChild !== placeholder) {
        slideRows(container, rowSelector, () => container.append(placeholder));
      }
    };
    const finish = (ev) => {
      if (done) return;
      if (ev && ev.pointerId != null && ev.pointerId !== pointerId) return;
      done = true;
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", finish);
      document.removeEventListener("pointercancel", finish);
      if (!lifted) return;
      state.dragging = false;
      if (placeholder && placeholder.parentNode) placeholder.replaceWith(row);
      row.classList.remove("is-dragging");
      row.style.position = "";
      row.style.left = "";
      row.style.top = "";
      row.style.width = "";
      row.style.transform = "";
      row.style.transition = "";
      if (rowOrder(container, rowSelector) !== orderBefore) onDrop();
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", finish);
    document.addEventListener("pointercancel", finish);
  });
}

function rowOrder(container, rowSelector) {
  return Array.from(container.querySelectorAll(rowSelector)).map((item) => item.getAttribute("data-id")).join("\n");
}

function slideRows(container, rowSelector, change) {
  const before = new Map();
  Array.from(container.children).forEach((item) => {
    if (item.matches(rowSelector) && !item.classList.contains("is-dragging")) before.set(item, item.getBoundingClientRect().top);
  });
  change();
  Array.from(container.children).forEach((item) => {
    if (!before.has(item)) return;
    const delta = before.get(item) - item.getBoundingClientRect().top;
    if (!delta) return;
    item.style.transition = "none";
    item.style.transform = "translateY(" + delta + "px)";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        item.style.transition = "";
        item.style.transform = "";
      });
    });
  });
}

function enableTabDrag(nav) {
  nav.querySelectorAll(".handle").forEach((handle) => {
    bindRowDrag(handle, ".desk-tab-row", nav, saveZones);
  });
}

function enableDrag(list, getItems) {
  list.querySelectorAll(".handle").forEach((handle) => {
    bindRowDrag(handle, ".clip", list, () => {
      const items = getItems();
      const order = Array.from(list.querySelectorAll(".clip")).map((item) => item.getAttribute("data-id"));
      const next = order.map((id) => items.find((item) => item.id === id)).filter(Boolean);
      items.splice(0, items.length, ...next);
      queueSave();
    });
  });
}

function bindEditor() {
  const logout = document.getElementById("logout");
  if (logout) logout.addEventListener("click", () => {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (error) { /* ignore */ }
    state.admin = false;
    renderDesk();
  });
  const menu = document.getElementById("desk-menu");
  const scrim = document.getElementById("desk-scrim");
  if (menu) menu.addEventListener("click", () => document.body.classList.toggle("desk-open"));
  if (scrim) scrim.addEventListener("click", () => document.body.classList.remove("desk-open"));
}

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function safeEqual(leftText, rightText) {
  const left = String(leftText);
  const right = String(rightText);
  let diff = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    diff |= (left.charCodeAt(index) || 0) ^ (right.charCodeAt(index) || 0);
  }
  return diff === 0;
}

function readJson(key) {
  try { return JSON.parse(sessionStorage.getItem(key) || ""); } catch (error) { return null; }
}

async function readSession() {
  const data = readJson(SESSION_KEY);
  if (!data || typeof data.id !== "string" || typeof data.exp !== "number" || data.exp < Date.now() || typeof data.token !== "string") {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (error) { /* ignore */ }
    return false;
  }
  try {
    await request("POST", { op: "session", session: { id: data.id, exp: data.exp, token: data.token } });
    state.adminId = data.id;
    return true;
  } catch (error) {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (ignore) { /* ignore */ }
    return false;
  }
}

function loginLockRemaining() {
  const data = readJson(LOGIN_LOCK_KEY);
  if (!data || !data.until) return 0;
  return Math.max(0, Number(data.until) - Date.now());
}

function registerLoginFailure() {
  const data = readJson(LOGIN_LOCK_KEY) || { count: 0, until: 0 };
  if (data.until && data.until > Date.now()) return;
  data.count = Number(data.count || 0) + 1;
  if (data.count >= LOGIN_FAIL_LIMIT) {
    data.count = 0;
    data.until = Date.now() + LOGIN_LOCK_MS;
  }
  sessionStorage.setItem(LOGIN_LOCK_KEY, JSON.stringify(data));
}

async function submitLogin(event) {
  event.preventDefault();
  if (loginBusy) return;
  const lockLeft = loginLockRemaining();
  if (lockLeft > 0) {
    toast("로그인이 잠시 잠겼습니다. " + Math.ceil(lockLeft / 1000) + "초 후에 다시 시도해 주세요.");
    return;
  }
  const fax = document.getElementById("fax_number");
  if (fax && fax.value.trim()) {
    toast("들어가지 못했습니다.");
    return;
  }
  const id = document.getElementById("login-id").value.trim();
  const password = document.getElementById("login-password").value;
  loginBusy = true;
  try {
    const doc = await request("POST", { op: "login", id: id, password: password });
    if (!doc.admin) throw new Error("shape");
    try { sessionStorage.removeItem(LOGIN_LOCK_KEY); } catch (error) { /* ignore */ }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(doc.admin));
    state.adminId = doc.admin.id;
    state.accountsLoaded = false;
    state.admin = true;
    renderDesk();
  } catch (error) {
    if (error.detail) {
      registerLoginFailure();
      document.getElementById("login-password").value = "";
      toast(error.detail);
      return;
    }
    toast("이 페이지는 https 또는 localhost에서 열어 주세요.");
  } finally {
    loginBusy = false;
  }
}

let pullSerial = 0;
let pullApplied = 0;
let landedGen = 0;

async function pullDoc(fromNav) {
  if (state.saving || state.dragging || deskBusy() || state.counting) return;
  if (state.desk && localDirty()) return;
  const gen = landedGen;
  const serial = ++pullSerial;
  const pageAtStart = state.page;
  const clipAtStart = state.clip;
  try {
    const doc = await request("GET");
    if (serial < pullApplied) return;
    if (landedGen !== gen) return;
    if (state.saving || state.dragging || deskBusy() || state.counting) return;
    if (state.desk && localDirty()) return;
    const holdClip = !!fromNav
      && state.page === pageAtStart
      && state.clip === clipAtStart
      && !state.finished
      && !state.revealed
      && !state.lyricsShown;
    pullApplied = serial;
    applyDoc(doc, true, holdClip);
  } catch (error) { /* keep the screen up */ }
}

async function refresh() {
  return pullDoc();
}

function clipBounds(clip) {
  let duration = 0;
  try { duration = player && player.getDuration ? player.getDuration() || 0 : 0; } catch (error) { duration = 0; }
  const start = clip.start || 0;
  if (pageKind(pageId()) === "lyrics") {
    const songEnd = duration > start ? duration : (clip.end != null && clip.end > start ? clip.end : start + 1);
    return { start: start, end: songEnd };
  }
  let end = clip.end == null ? duration : clip.end;
  if (duration > end && state.releaseEnd) end = duration;
  if (duration && end > duration) end = duration;
  if (!(end > start)) end = duration > start ? duration : start + 1;
  return { start: start, end: end };
}

function seekVisible() {
  const clip = currentClip();
  if (!clip || state.desk || state.counting || state.finished || state.loadedId !== clip.clipId) return false;
  if (pageKind(pageId()) === "random" && state.randomPhase !== "play") return false;
  return true;
}

function paintSeekFill(range) {
  const pct = (Number(range.value) / 1000) * 100;
  range.style.background = "linear-gradient(90deg, #c8c8c8 " + pct + "%, rgba(200,200,200,0.28) " + pct + "%)";
}

function paintSeekMark(bounds) {
  const mark = document.getElementById("seek-mark");
  if (!mark) return;
  const clip = currentClip();
  const span = bounds.end - bounds.start;
  const stop = clip && clip.end;
  const show = pageKind(pageId()) === "lyrics" && stop != null && span > 0 && stop > bounds.start && stop < bounds.end - 0.25;
  mark.hidden = !show;
  if (!show) return;
  mark.style.setProperty("--mark", String((stop - bounds.start) / span));
}

function paintSeek() {
  const bar = document.getElementById("seek");
  if (!bar) return;
  const show = seekVisible();
  bar.hidden = !show;
  if (!show) return;
  guardLyricsEnd();
  const bounds = clipBounds(currentClip());
  paintSeekMark(bounds);
  const span = Math.max(0.01, bounds.end - bounds.start);
  if (seeking) return;
  let now = bounds.start;
  try { now = player.getCurrentTime(); } catch (error) { now = bounds.start; }
  const ratio = Math.min(1, Math.max(0, (now - bounds.start) / span));
  const range = document.getElementById("seek-range");
  range.value = String(Math.round(ratio * 1000));
  paintSeekFill(range);
  document.getElementById("seek-time").textContent = formatTime(now);
  document.getElementById("seek-total").textContent = formatTime(bounds.end);
}

function seekRatio(ratio) {
  const clip = currentClip();
  if (!clip || !player || !player.seekTo) return;
  const bounds = clipBounds(clip);
  const span = Math.max(0, bounds.end - bounds.start);
  const time = bounds.start + Math.min(1, Math.max(0, ratio)) * span;
  let paused = false;
  try { paused = player.getPlayerState() === 2; } catch (error) { paused = false; }
  try { player.seekTo(Math.min(time, Math.max(bounds.start, bounds.end - 0.05)), true); } catch (error) { return; }
  if (paused) {
    try { player.pauseVideo(); } catch (error) { /* keep the paused frame */ }
  }
  document.getElementById("seek-time").textContent = formatTime(time);
  paintSeekFill(document.getElementById("seek-range"));
}

function paintPlayTip() {
  const tip = document.getElementById("play-tip");
  if (!tip) return;
  tip.hidden = !playNeedsButton();
}

function playNeedsButton() {
  const clip = currentClip();
  const id = pageId();
  const kind = pageKind(id);
  if (!clip || state.desk || state.counting || state.finished) return false;
  if (kind === "random" || kind === "scripture" || kind === "sermon" || kind === "board") return false;
  return state.startedKey !== id + ":" + clip.clipId;
}

function playbackBlocked() {
  if (state.finished) return true;
  const id = pageId();
  const kind = pageKind(id);
  if (kind === "scripture" || kind === "sermon" || kind === "board") return true;
  if (kind === "random" && state.randomPhase !== "play") return true;
  return !currentClip();
}

function playerCode() {
  try { return player && player.getPlayerState ? player.getPlayerState() : -1; } catch (error) { return -1; }
}

function holdAtEnd(clip) {
  if (!clip || clip.end == null || state.releaseEnd || state.loadedId !== clip.clipId) return false;
  if (state.windowDone) return true;
  const code = playerCode();
  if (code !== 0 && code !== 2) return false;
  let now = 0;
  try { now = player.getCurrentTime() || 0; } catch (error) { return false; }
  return now >= clip.end - 0.6;
}

function resumePlay() {
  if (playbackBlocked()) return;
  const clip = currentClip();
  const code = playerCode();
  const same = state.loadedId === clip.clipId;
  if (same && code === 1) return;
  if (pageKind(pageId()) === "lyrics" && state.windowDone && code === 2) {
    resumeLyrics();
    return;
  }
  if (pageId() !== "lyrics" && holdAtEnd(clip)) {
    state.windowDone = false;
    state.releaseEnd = true;
    state.needRestart = true;
    playCurrent();
    return;
  }
  state.needRestart = !(same && (code === 2 || code === 5));
  playCurrent();
}

function pausePlay() {
  try { if (player) player.pauseVideo(); } catch (error) { /* ignore */ }
}

function paintVolume() {
  const range = document.getElementById("vol-range");
  const button = document.getElementById("vol-toggle");
  if (!range || !button) return;
  const level = Math.max(0, Math.min(100, Math.round(state.volume)));
  const muted = state.muted || level <= 0;
  range.value = String(level);
  range.setAttribute("aria-valuenow", String(level));
  button.classList.toggle("is-muted", muted);
  button.setAttribute("aria-pressed", muted ? "true" : "false");
  button.setAttribute("aria-label", muted ? "소리" : "음소거");
}

function nudgeVolume(delta) {
  if (delta > 0) state.muted = false;
  state.volume = Math.max(0, Math.min(100, Math.round(state.volume) + delta));
  if (state.volume <= 0) state.muted = true;
  applyVolume();
  paintVolume();
}

function toggleMute() {
  const muted = state.muted || state.volume <= 0;
  if (muted) {
    state.muted = false;
    if (state.volume <= 0) state.volume = 100;
  } else state.muted = true;
  applyVolume();
  paintVolume();
}

function bindShow() {
  document.getElementById("page-prev").addEventListener("click", () => setPage(state.page - 1));
  document.getElementById("page-next").addEventListener("click", goNextPage);
  document.getElementById("play").addEventListener("click", resumePlay);
  document.getElementById("vol-toggle").addEventListener("click", toggleMute);
  const volume = document.getElementById("vol-range");
  volume.addEventListener("input", () => {
    state.volume = Number(volume.value);
    state.muted = state.volume <= 0;
    applyVolume();
    paintVolume();
  });
  paintVolume();
  document.getElementById("play-tip").addEventListener("click", resumePlay);
  document.getElementById("pause").addEventListener("click", pausePlay);
  document.getElementById("prev-track").addEventListener("click", prevTrack);
  document.getElementById("next-track").addEventListener("click", nextTrack);
  const range = document.getElementById("seek-range");
  range.addEventListener("pointerdown", (event) => {
    seeking = true;
    try { range.setPointerCapture(event.pointerId); } catch (error) { /* already released */ }
  });
  range.addEventListener("pointerup", () => { seeking = false; });
  range.addEventListener("pointercancel", () => { seeking = false; });
  range.addEventListener("input", () => {
    seeking = true;
    seekRatio(Number(range.value) / 1000);
  });
  range.addEventListener("change", () => {
    seeking = false;
    seekRatio(Number(range.value) / 1000);
  });
  seekTimer = window.setInterval(paintSeek, 250);
  window.addEventListener("resize", () => fitBirthdayNames(document.querySelector(".birthday-names")));
  document.getElementById("list-toggle").addEventListener("click", toggleList);
  document.getElementById("section-toggle").addEventListener("click", toggleSections);
  document.addEventListener("pointerdown", (event) => {
    if (state.desk || (!state.listOpen && !state.sectionsOpen)) return;
    const playlist = document.getElementById("playlist");
    const sections = document.getElementById("sections");
    const listToggle = document.getElementById("list-toggle");
    const sectionToggle = document.getElementById("section-toggle");
    if (playlist && playlist.contains(event.target)) return;
    if (sections && sections.contains(event.target)) return;
    if (listToggle && listToggle.contains(event.target)) return;
    if (sectionToggle && sectionToggle.contains(event.target)) return;
    closeShowLists();
  });
  document.addEventListener("keydown", (event) => {
    if (state.desk) return;
    const tag = event.target && event.target.tagName;
    const typing = tag === "TEXTAREA" || (tag === "INPUT" && event.target.type !== "range");
    if (event.key === " ") {
      if (typing) return;
      event.preventDefault();
      if (event.repeat || state.counting || playbackBlocked()) return;
      const code = playerCode();
      if (code === 1 || code === 3) pausePlay();
      else resumePlay();
      return;
    }
    if (typing || tag === "INPUT") return;
    if (event.key === "ArrowLeft") setPage(state.page - 1);
    if (event.key === "ArrowRight") goNextPage();
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      nudgeVolume(event.key === "ArrowUp" ? 5 : -5);
    }
  });
}

async function boot() {
  const hash = location.hash.replace(/^#/, "");
  const found = pageOrder().findIndex((page) => page.id === hash);
  state.page = found < 0 ? 0 : found;
  if (state.desk) {
    document.body.classList.add("is-desk");
    document.getElementById("desk").hidden = false;
    try { state.admin = await readSession(); } catch (error) { state.admin = false; }
  } else {
    loadYouTube();
    bindShow();
    paint();
  }
  try {
    await loadStore();
    applyDoc(await request("GET"));
    const opened = pageOrder().findIndex((page) => page.id === hash);
    if (opened >= 0 && opened !== state.page) {
      state.page = opened;
      state.clip = 0;
      if (!state.desk) paint();
    }
  } catch (error) {
    if (state.desk) renderDesk();
    else paint();
    toast("저장된 목록을 불러오지 못했습니다.");
  }
  setInterval(() => { refresh(); }, 5000);
  setInterval(() => {
    if (!state.desk && pageKind(pageId()) === "board") refresh();
  }, 1000);
  window.addEventListener("pagehide", saveOnLeave);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveOnLeave();
  });
}

boot();

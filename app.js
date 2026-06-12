"use strict";

/* ============================================================
 * 데이터: 부위별 수술 + 일반적인 가격대 (단위: 만원, 참고용 시세)
 * effect(): 랜드마크(L)와 기준거리(unit=눈사이거리)를 받아 워프 연산 목록 반환
 * ============================================================ */
const REGIONS = [
  {
    id: "eye", name: "눈", emoji: "👁️",
    surgeries: [
      { id: "ssang_in", name: "쌍꺼풀 (매몰법)", desc: "절개 없이 실로 라인 형성, 회복 빠름", min: 80, max: 150,
        effect: (L, u) => [
          { type: "bulge", cx: L.leftEye.x, cy: L.leftEye.y, r: u * 0.30, k: 0.07 },
          { type: "bulge", cx: L.rightEye.x, cy: L.rightEye.y, r: u * 0.30, k: 0.07 },
        ] },
      { id: "ssang_out", name: "쌍꺼풀 (절개법)", desc: "또렷한 라인, 반영구적", min: 150, max: 300,
        effect: (L, u) => [
          { type: "bulge", cx: L.leftEye.x, cy: L.leftEye.y, r: u * 0.32, k: 0.11 },
          { type: "bulge", cx: L.rightEye.x, cy: L.rightEye.y, r: u * 0.32, k: 0.11 },
        ] },
      { id: "nunmae", name: "눈매교정", desc: "졸려 보이는 눈 개선, 눈을 크게", min: 100, max: 250,
        effect: (L, u) => [
          { type: "bulge", cx: L.leftEye.x, cy: L.leftEye.y, r: u * 0.34, k: 0.09, ax: 0.6, ay: 1 },
          { type: "bulge", cx: L.rightEye.x, cy: L.rightEye.y, r: u * 0.34, k: 0.09, ax: 0.6, ay: 1 },
        ] },
      { id: "apteuim", name: "앞트임", desc: "눈 사이 간격을 좁혀 시원한 인상", min: 50, max: 120,
        effect: (L, u) => {
          const cx = (L.leftEye.x + L.rightEye.x) / 2;
          const inL = { x: L.leftEye.x + (cx - L.leftEye.x) * 0.45, y: L.leftEye.y };
          const inR = { x: L.rightEye.x + (cx - L.rightEye.x) * 0.45, y: L.rightEye.y };
          return [
            { type: "shift", cx: inL.x, cy: inL.y, r: u * 0.22, dx: u * 0.045, dy: 0 },
            { type: "shift", cx: inR.x, cy: inR.y, r: u * 0.22, dx: -u * 0.045, dy: 0 },
          ];
        } },
      { id: "aegyo", name: "애교살 필러", desc: "눈 밑 볼륨으로 어려 보이는 인상", min: 20, max: 50,
        effect: (L, u) => [
          { type: "bulge", cx: L.leftEye.x, cy: L.leftEye.y + u * 0.22, r: u * 0.20, k: 0.07 },
          { type: "bulge", cx: L.rightEye.x, cy: L.rightEye.y + u * 0.22, r: u * 0.20, k: 0.07 },
        ] },
    ],
  },
  {
    id: "nose", name: "코", emoji: "👃",
    surgeries: [
      { id: "kodae", name: "콧대 융비술", desc: "실리콘/자가연골로 콧대를 높고 날렵하게", min: 200, max: 400,
        effect: (L, u) => {
          const bx = (L.leftEye.x + L.rightEye.x) / 2;
          const by = (L.leftEye.y + L.rightEye.y) / 2;
          const mid = { x: (bx + L.noseTip.x) / 2, y: (by + L.noseTip.y) / 2 };
          return [
            { type: "pinch", cx: mid.x, cy: mid.y, r: u * 0.34, k: 0.13, ax: 1, ay: 0.15 },
            { type: "pinch", cx: L.noseTip.x, cy: L.noseTip.y - u * 0.1, r: u * 0.28, k: 0.08, ax: 1, ay: 0.15 },
          ];
        } },
      { id: "kokkeut", name: "코끝 성형", desc: "뭉툭한 코끝을 오똑하게", min: 150, max: 300,
        effect: (L, u) => [
          { type: "pinch", cx: L.noseTip.x, cy: L.noseTip.y, r: u * 0.26, k: 0.12, ax: 1, ay: 0.4 },
          { type: "shift", cx: L.noseTip.x, cy: L.noseTip.y, r: u * 0.22, dx: 0, dy: -u * 0.02 },
        ] },
      { id: "kotbol", name: "콧볼 축소", desc: "퍼진 콧볼을 모아 갸름한 코로", min: 100, max: 200,
        effect: (L, u) => [
          { type: "pinch", cx: L.noseTip.x, cy: L.noseTip.y + u * 0.05, r: u * 0.40, k: 0.14, ax: 1, ay: 0.15 },
        ] },
    ],
  },
  {
    id: "contour", name: "턱 · 윤곽", emoji: "🦴",
    surgeries: [
      { id: "vline", name: "V라인 (사각턱 수술)", desc: "각진 턱뼈를 갸름한 V라인으로", min: 500, max: 900,
        effect: (L, u) => [
          { type: "shift", cx: L.jawL.x, cy: L.jawL.y, r: u * 0.55, dx: u * 0.09, dy: -u * 0.02 },
          { type: "shift", cx: L.jawR.x, cy: L.jawR.y, r: u * 0.55, dx: -u * 0.09, dy: -u * 0.02 },
          { type: "pinch", cx: L.chin.x, cy: L.chin.y, r: u * 0.50, k: 0.09, ax: 1, ay: 0.3 },
        ] },
      { id: "chintip", name: "턱끝 성형", desc: "짧거나 무딘 턱끝을 또렷하게", min: 300, max: 500,
        effect: (L, u) => [
          { type: "pinch", cx: L.chin.x, cy: L.chin.y, r: u * 0.42, k: 0.12, ax: 1, ay: 0.5 },
        ] },
      { id: "gwangdae", name: "광대 축소", desc: "돌출 광대를 매끈하게", min: 400, max: 700,
        effect: (L, u) => {
          const cL = { x: (L.leftEye.x + L.jawL.x) / 2 - u * 0.15, y: (L.leftEye.y + L.jawL.y) / 2 };
          const cR = { x: (L.rightEye.x + L.jawR.x) / 2 + u * 0.15, y: (L.rightEye.y + L.jawR.y) / 2 };
          return [
            { type: "shift", cx: cL.x, cy: cL.y, r: u * 0.5, dx: u * 0.06, dy: 0 },
            { type: "shift", cx: cR.x, cy: cR.y, r: u * 0.5, dx: -u * 0.06, dy: 0 },
          ];
        } },
    ],
  },
  {
    id: "lip", name: "입술", emoji: "👄",
    surgeries: [
      { id: "lipfiller", name: "입술 필러", desc: "도톰하고 또렷한 입술 볼륨", min: 30, max: 80,
        effect: (L, u) => [
          { type: "bulge", cx: L.mouth.x, cy: L.mouth.y, r: u * 0.33, k: 0.11, ax: 0.6, ay: 1 },
        ] },
      { id: "ipkkori", name: "입꼬리 성형", desc: "처진 입꼬리를 올려 밝은 인상", min: 100, max: 200,
        effect: (L, u) => [
          { type: "shift", cx: L.mouth.x - u * 0.38, cy: L.mouth.y, r: u * 0.18, dx: 0, dy: -u * 0.035 },
          { type: "shift", cx: L.mouth.x + u * 0.38, cy: L.mouth.y, r: u * 0.18, dx: 0, dy: -u * 0.035 },
        ] },
    ],
  },
  {
    id: "forehead", name: "이마", emoji: "🌕",
    surgeries: [
      { id: "fhfat", name: "이마 지방이식", desc: "꺼진 이마에 볼륨을 채워 동안으로", min: 100, max: 250,
        effect: (L, u) => [
          { type: "bulge", cx: L.forehead.x, cy: L.forehead.y, r: u * 0.85, k: 0.045 },
        ] },
      { id: "fhbotox", name: "이마 보톡스", desc: "이마 주름 완화", min: 10, max: 30,
        effect: (L, u) => [
          { type: "smooth", cx: L.forehead.x, cy: L.forehead.y, rx: u * 0.9, ry: u * 0.5, amount: 0.55 },
        ] },
    ],
  },
  {
    id: "skin", name: "피부", emoji: "✨",
    surgeries: [
      { id: "laser", name: "레이저 토닝", desc: "잡티·톤 개선, 맑고 균일한 피부", min: 30, max: 100,
        effect: (L, u) => {
          const f = faceEllipse(L, u);
          return [
            { type: "smooth", ...f, amount: 0.45 },
            { type: "brighten", ...f, amount: 13 },
          ];
        } },
      { id: "wrinklebotox", name: "보톡스 (주름)", desc: "눈가·미간 잔주름 완화", min: 10, max: 40,
        effect: (L, u) => {
          const f = faceEllipse(L, u);
          return [{ type: "smooth", ...f, amount: 0.35 }];
        } },
      { id: "lifting", name: "리프팅 (울쎄라 등)", desc: "처진 피부를 끌어올려 탄력 회복", min: 100, max: 400,
        effect: (L, u) => [
          { type: "shift", cx: L.jawL.x + u * 0.1, cy: L.jawL.y - u * 0.1, r: u * 0.5, dx: u * 0.03, dy: -u * 0.04 },
          { type: "shift", cx: L.jawR.x - u * 0.1, cy: L.jawR.y - u * 0.1, r: u * 0.5, dx: -u * 0.03, dy: -u * 0.04 },
        ] },
    ],
  },
];

function faceEllipse(L, u) {
  return {
    cx: (L.leftEye.x + L.rightEye.x) / 2,
    cy: (L.forehead.y + L.chin.y) / 2 + u * 0.1,
    rx: Math.abs(L.jawR.x - L.jawL.x) * 0.72,
    ry: (L.chin.y - L.forehead.y) * 0.62,
  };
}

const ALL_SURGERIES = {};
REGIONS.forEach((r) => r.surgeries.forEach((s) => { ALL_SURGERIES[s.id] = { ...s, region: r.name, regionId: r.id }; }));

/* ============================================================
 * 상태
 * ============================================================ */
const state = {
  img: null,          // 원본(축소된) 이미지가 그려진 캔버스
  landmarks: null,    // {key: {x,y}}
  selected: new Set(),
  lastInvoice: null,
};

const MAX_SIDE = 760;

const $ = (id) => document.getElementById(id);

/* ============================================================
 * 외부 API 연동 (.env 기반 서버가 있을 때만 활성화)
 *  - analysis: Claude 비전 얼굴 분석 (최적 성형 추천)
 *  - image: Gemini AI 성형 이미지 생성
 * 서버 없이 index.html만 열거나 키가 없으면 로컬 시뮬레이션으로 폴백
 * ============================================================ */
const api = { analysis: false, image: false, analysisModel: null, imageModel: null };

async function loadApiConfig() {
  try {
    const res = await fetch("/api/config");
    if (!res.ok) throw new Error();
    Object.assign(api, await res.json());
  } catch {
    /* 정적 모드 — 로컬 시뮬레이션만 사용 */
  }
  const badge = $("ai-status");
  if (badge) {
    if (api.analysis && api.image) badge.textContent = "🤖 AI 연동: 분석+이미지";
    else if (api.analysis) badge.textContent = "🤖 AI 연동: 분석 (이미지는 로컬)";
    else if (api.image) badge.textContent = "🤖 AI 연동: 이미지 (분석은 로컬)";
    else badge.textContent = "로컬 시뮬레이션 모드";
  }
}
loadApiConfig();

function surgeryMenuPayload() {
  const menu = [];
  REGIONS.forEach((r) => r.surgeries.forEach((s) =>
    menu.push({ id: s.id, region: r.name, name: s.name, desc: s.desc, min: s.min, max: s.max })));
  return menu;
}

async function remoteAnalyze() {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image: state.img.toDataURL("image/jpeg", 0.92),
      menu: surgeryMenuPayload(),
    }),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `분석 실패 (${res.status})`);
  const { picks, report } = await res.json();
  return { picks, report };
}

async function remoteSimulate(ids) {
  const res = await fetch("/api/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image: state.img.toDataURL("image/jpeg", 0.92),
      surgeries: ids.map((id) => {
        const s = ALL_SURGERIES[id];
        return `[${s.region}] ${s.name} — ${s.desc}`;
      }),
    }),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `이미지 생성 실패 (${res.status})`);
  const { image } = await res.json();
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("AI 이미지 로드 실패"));
    el.src = image;
  });
  const c = document.createElement("canvas");
  c.width = state.img.width; c.height = state.img.height;
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/* ============================================================
 * 화면 전환
 * ============================================================ */
function showStep(id) {
  document.querySelectorAll(".step").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
  window.scrollTo({ top: 0 });
}

/* ============================================================
 * STEP 1: 업로드
 * ============================================================ */
const dropzone = $("dropzone");
const fileInput = $("file-input");

dropzone.addEventListener("click", () => fileInput.click());
$("btn-pick").addEventListener("click", (e) => { e.stopPropagation(); fileInput.click(); });
fileInput.addEventListener("change", () => { if (fileInput.files[0]) loadFile(fileInput.files[0]); });

["dragover", "dragenter"].forEach((ev) =>
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("dragover"); }));
["dragleave", "drop"].forEach((ev) =>
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("dragover"); }));
dropzone.addEventListener("drop", (e) => {
  const f = e.dataTransfer.files[0];
  if (f && f.type.startsWith("image/")) loadFile(f);
});

function loadFile(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    c.getContext("2d").drawImage(img, 0, 0, w, h);
    state.img = c;
    state.selected.clear();
    initLandmarks(w, h);
    renderPhoto();
    renderRegions();
    updateQuote();
    showStep("step-select");
  };
  img.onerror = () => alert("이미지를 불러오지 못했어요. 다른 사진으로 시도해 주세요.");
  img.src = url;
}

/* ============================================================
 * 랜드마크 (기본 위치 추정 + 드래그 조정)
 * ============================================================ */
const MARKER_DEFS = [
  { key: "forehead", label: "이마", rx: 0.50, ry: 0.28 },
  { key: "leftEye",  label: "왼눈", rx: 0.40, ry: 0.42 },
  { key: "rightEye", label: "오른눈", rx: 0.60, ry: 0.42 },
  { key: "noseTip",  label: "코끝", rx: 0.50, ry: 0.54 },
  { key: "mouth",    label: "입", rx: 0.50, ry: 0.64 },
  { key: "jawL",     label: "턱선L", rx: 0.36, ry: 0.66 },
  { key: "jawR",     label: "턱선R", rx: 0.64, ry: 0.66 },
  { key: "chin",     label: "턱끝", rx: 0.50, ry: 0.76 },
];

function initLandmarks(w, h) {
  state.landmarks = {};
  MARKER_DEFS.forEach((m) => { state.landmarks[m.key] = { x: m.rx * w, y: m.ry * h }; });
}

function eyeUnit() {
  const L = state.landmarks;
  return Math.max(20, Math.hypot(L.rightEye.x - L.leftEye.x, L.rightEye.y - L.leftEye.y));
}

const photoCanvas = $("photo-canvas");
const markerCanvas = $("marker-canvas");

function renderPhoto() {
  const { width: w, height: h } = state.img;
  photoCanvas.width = w; photoCanvas.height = h;
  markerCanvas.width = w; markerCanvas.height = h;
  photoCanvas.getContext("2d").drawImage(state.img, 0, 0);
  drawMarkers();
}

function drawMarkers() {
  const ctx = markerCanvas.getContext("2d");
  ctx.clearRect(0, 0, markerCanvas.width, markerCanvas.height);
  const r = Math.max(5, markerCanvas.width * 0.012);
  MARKER_DEFS.forEach((m) => {
    const p = state.landmarks[m.key];
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,95,162,0.85)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fff";
    ctx.stroke();
    ctx.font = `${Math.max(10, r * 1.9)}px sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.textAlign = "center";
    ctx.fillText(m.label, p.x, p.y - r - 4);
  });
}

let dragKey = null;
function markerPos(e) {
  const rect = markerCanvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (markerCanvas.width / rect.width),
    y: (e.clientY - rect.top) * (markerCanvas.height / rect.height),
  };
}
markerCanvas.addEventListener("pointerdown", (e) => {
  const p = markerPos(e);
  const hitR = Math.max(14, markerCanvas.width * 0.03);
  let best = null, bestD = hitR;
  MARKER_DEFS.forEach((m) => {
    const q = state.landmarks[m.key];
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d < bestD) { bestD = d; best = m.key; }
  });
  if (best) {
    dragKey = best;
    markerCanvas.setPointerCapture(e.pointerId);
  }
});
markerCanvas.addEventListener("pointermove", (e) => {
  if (!dragKey) return;
  const p = markerPos(e);
  state.landmarks[dragKey] = {
    x: Math.min(markerCanvas.width, Math.max(0, p.x)),
    y: Math.min(markerCanvas.height, Math.max(0, p.y)),
  };
  drawMarkers();
});
["pointerup", "pointercancel"].forEach((ev) =>
  markerCanvas.addEventListener(ev, () => { dragKey = null; }));

/* ============================================================
 * STEP 2: 부위/수술 메뉴
 * ============================================================ */
function fmtPrice(min, max) {
  const f = (n) => n.toLocaleString("ko-KR");
  return `${f(min)}~${f(max)}만원`;
}

function renderRegions() {
  const list = $("region-list");
  list.innerHTML = "";
  REGIONS.forEach((region, i) => {
    const box = document.createElement("div");
    box.className = "region" + (i === 0 ? " open" : "");
    const head = document.createElement("div");
    head.className = "region-head";
    head.innerHTML = `<span class="r-emoji">${region.emoji}</span>
      <span class="r-name">${region.name}</span>
      <span class="r-count" data-region-count="${region.id}"></span>
      <span class="r-arrow">▶</span>`;
    head.addEventListener("click", () => box.classList.toggle("open"));
    const body = document.createElement("div");
    body.className = "region-body";
    region.surgeries.forEach((s) => {
      const row = document.createElement("label");
      row.className = "surgery";
      row.innerHTML = `<input type="checkbox" data-surgery="${s.id}">
        <span class="s-info"><span class="s-name">${s.name}</span><br><span class="s-desc">${s.desc}</span></span>
        <span class="s-price">${fmtPrice(s.min, s.max)}</span>`;
      row.querySelector("input").addEventListener("change", (e) => {
        if (e.target.checked) state.selected.add(s.id);
        else state.selected.delete(s.id);
        updateQuote();
      });
      body.appendChild(row);
    });
    box.appendChild(head);
    box.appendChild(body);
    list.appendChild(box);
  });
}

function updateQuote() {
  let min = 0, max = 0;
  state.selected.forEach((id) => { min += ALL_SURGERIES[id].min; max += ALL_SURGERIES[id].max; });
  $("sel-count").textContent = state.selected.size;
  $("quote-live").textContent = state.selected.size ? fmtPrice(min, max) : "0원";
  $("btn-surgery").disabled = state.selected.size === 0;
  // 부위별 선택 개수 뱃지
  REGIONS.forEach((r) => {
    const n = r.surgeries.filter((s) => state.selected.has(s.id)).length;
    const el = document.querySelector(`[data-region-count="${r.id}"]`);
    if (el) el.textContent = n ? `${n}개 선택` : "";
  });
  // 체크박스 상태 동기화 (최적성형 자동선택 시)
  document.querySelectorAll("[data-surgery]").forEach((cb) => {
    cb.checked = state.selected.has(cb.dataset.surgery);
  });
}

$("btn-reupload").addEventListener("click", () => { fileInput.value = ""; showStep("step-upload"); });

/* ============================================================
 * 워프 엔진 (리퀴파이 스타일 픽셀 변형)
 * ============================================================ */
function falloff(t) { const s = 1 - t * t; return s * s; }

function applyEffects(srcCanvas, ops) {
  const w = srcCanvas.width, h = srcCanvas.height;
  const sctx = srcCanvas.getContext("2d");
  const src = sctx.getImageData(0, 0, w, h);
  const warps = ops.filter((o) => o.type === "bulge" || o.type === "pinch" || o.type === "shift");
  const filters = ops.filter((o) => o.type === "smooth" || o.type === "brighten");

  let data = src;
  if (warps.length) data = warpPass(src, warps, w, h);
  filters.forEach((f) => {
    if (f.type === "smooth") data = smoothPass(data, f, w, h);
    else if (f.type === "brighten") brightenPass(data, f, w, h);
  });

  const out = document.createElement("canvas");
  out.width = w; out.height = h;
  out.getContext("2d").putImageData(data, 0, 0);
  return out;
}

function warpPass(src, warps, w, h) {
  const out = new ImageData(w, h);
  const s = src.data, d = out.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let ox = 0, oy = 0;
      for (const wp of warps) {
        const dx = x - wp.cx, dy = y - wp.cy;
        const r = wp.r;
        if (Math.abs(dx) > r || Math.abs(dy) > r) continue;
        const dist = Math.hypot(dx, dy);
        if (dist >= r) continue;
        const g = falloff(dist / r);
        const ax = wp.ax ?? 1, ay = wp.ay ?? 1;
        if (wp.type === "bulge") {        // 중심 쪽에서 샘플 → 부위 확대
          ox -= dx * wp.k * g * ax;
          oy -= dy * wp.k * g * ay;
        } else if (wp.type === "pinch") { // 바깥쪽에서 샘플 → 부위 축소
          ox += dx * wp.k * g * ax;
          oy += dy * wp.k * g * ay;
        } else {                          // shift: 내용물을 (dx,dy)로 이동
          ox -= wp.dx * g;
          oy -= wp.dy * g;
        }
      }
      const sx = Math.min(w - 1.001, Math.max(0, x + ox));
      const sy = Math.min(h - 1.001, Math.max(0, y + oy));
      const x0 = sx | 0, y0 = sy | 0;
      const fx = sx - x0, fy = sy - y0;
      const i00 = (y0 * w + x0) * 4;
      const i10 = i00 + 4;
      const i01 = i00 + w * 4;
      const i11 = i01 + 4;
      const di = (y * w + x) * 4;
      for (let c = 0; c < 4; c++) {
        const top = s[i00 + c] * (1 - fx) + s[i10 + c] * fx;
        const bot = s[i01 + c] * (1 - fx) + s[i11 + c] * fx;
        d[di + c] = top * (1 - fy) + bot * fy;
      }
    }
  }
  return out;
}

// 타원 영역 내 블러 블렌딩 (피부 보정)
function smoothPass(img, f, w, h) {
  const blurred = boxBlur(img, w, h, 3);
  const out = new ImageData(new Uint8ClampedArray(img.data), w, h);
  const s = img.data, b = blurred.data, d = out.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nx = (x - f.cx) / f.rx, ny = (y - f.cy) / f.ry;
      const e = nx * nx + ny * ny;
      if (e >= 1) continue;
      const a = f.amount * falloff(Math.sqrt(e));
      const i = (y * w + x) * 4;
      d[i] = s[i] + (b[i] - s[i]) * a;
      d[i + 1] = s[i + 1] + (b[i + 1] - s[i + 1]) * a;
      d[i + 2] = s[i + 2] + (b[i + 2] - s[i + 2]) * a;
    }
  }
  return out;
}

function brightenPass(img, f, w, h) {
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nx = (x - f.cx) / f.rx, ny = (y - f.cy) / f.ry;
      const e = nx * nx + ny * ny;
      if (e >= 1) continue;
      const a = f.amount * falloff(Math.sqrt(e));
      const i = (y * w + x) * 4;
      d[i] += a; d[i + 1] += a; d[i + 2] += a;
    }
  }
}

function boxBlur(img, w, h, radius) {
  const tmp = new Float32Array(w * h * 3);
  const out = new ImageData(w, h);
  const s = img.data, d = out.data;
  // 가로
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let k = -radius; k <= radius; k++) {
        const xx = x + k;
        if (xx < 0 || xx >= w) continue;
        const i = (y * w + xx) * 4;
        r += s[i]; g += s[i + 1]; b += s[i + 2]; n++;
      }
      const j = (y * w + x) * 3;
      tmp[j] = r / n; tmp[j + 1] = g / n; tmp[j + 2] = b / n;
    }
  }
  // 세로
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let k = -radius; k <= radius; k++) {
        const yy = y + k;
        if (yy < 0 || yy >= h) continue;
        const j = (yy * w + x) * 3;
        r += tmp[j]; g += tmp[j + 1]; b += tmp[j + 2]; n++;
      }
      const i = (y * w + x) * 4;
      d[i] = r / n; d[i + 1] = g / n; d[i + 2] = b / n; d[i + 3] = s[i + 3];
    }
  }
  return out;
}

/* ============================================================
 * 처리중 오버레이
 * ============================================================ */
// 작업(work)이 끝날 때까지 메시지를 순환 표시. 최소 minMs는 유지해 자연스럽게.
async function withProcessing(messages, work, minMs = 2200) {
  const overlay = $("processing");
  const msgEl = $("proc-msg");
  const fill = $("proc-fill");
  overlay.classList.remove("hidden");
  let i = 0;
  msgEl.textContent = messages[0];
  fill.style.width = "12%";
  const iv = setInterval(() => {
    i++;
    msgEl.textContent = messages[i % messages.length];
    fill.style.width = `${Math.min(92, 12 + i * (80 / messages.length))}%`;
  }, 900);
  const t0 = Date.now();
  try {
    const result = await work();
    const remain = minMs - (Date.now() - t0);
    if (remain > 0) await new Promise((r) => setTimeout(r, remain));
    return result;
  } finally {
    clearInterval(iv);
    fill.style.width = "100%";
    setTimeout(() => overlay.classList.add("hidden"), 200);
  }
}

/* ============================================================
 * 성형 실행
 * ============================================================ */
$("btn-surgery").addEventListener("click", async () => {
  if (!state.selected.size) return;
  const ids = [...state.selected];
  const after = await withProcessing(
    ["얼굴 영역 정밀 스캔 중…", "선택 부위 시술 시뮬레이션 중…", "피부 텍스처 합성 중…", "결과 렌더링 중…"],
    () => generateAfter(ids)
  );
  renderResult(after, ids, null);
  showStep("step-result");
});

$("btn-optimal").addEventListener("click", async () => {
  const result = await withProcessing(
    ["얼굴 비율 분석 중…", "황금비(1:1:1) 대조 중…", "피부 톤 균일도 측정 중…", "최적 시술 조합 탐색 중…", "AFTER 이미지 합성 중…", "견적 산출 중…"],
    async () => {
      let analysis = null;
      if (api.analysis) {
        try { analysis = await remoteAnalyze(); }
        catch (e) { console.warn("AI 분석 실패, 로컬 분석으로 폴백:", e.message); }
      }
      if (!analysis) analysis = analyzeOptimal();
      const after = await generateAfter(analysis.picks);
      return { ...analysis, after };
    }
  );
  state.selected = new Set(result.picks);
  updateQuote();
  renderResult(result.after, result.picks, result.report);
  showStep("step-result");
});

// AFTER 이미지 생성: 외부 AI 우선, 실패/미설정 시 로컬 워핑 엔진
async function generateAfter(ids) {
  if (api.image) {
    try { return await remoteSimulate(ids); }
    catch (e) { console.warn("AI 이미지 생성 실패, 로컬 워핑으로 폴백:", e.message); }
  }
  const L = state.landmarks;
  const u = eyeUnit();
  const ops = [];
  ids.forEach((id) => ops.push(...ALL_SURGERIES[id].effect(L, u)));
  return applyEffects(state.img, ops);
}

/* ============================================================
 * AI 최적 성형 분석 (랜드마크 비율 + 픽셀 기반 휴리스틱)
 * ============================================================ */
function analyzeOptimal() {
  const L = state.landmarks;
  const picks = [];
  const report = [];

  const faceH = Math.max(1, L.chin.y - L.forehead.y);
  const jawW = Math.max(1, Math.abs(L.jawR.x - L.jawL.x));
  const eyeW = eyeUnit();
  const eyeMidY = (L.leftEye.y + L.rightEye.y) / 2;

  // 1) 눈: 눈 사이 거리 vs 얼굴 폭
  const eyeRatio = eyeW / jawW;
  if (eyeRatio < 0.66) {
    picks.push("nunmae", "apteuim");
    report.push(`👁️ 눈 폭 비율 ${(eyeRatio * 100).toFixed(0)}% — 표준(약 70%)보다 좁아 <b>눈매교정 + 앞트임</b>으로 또렷하고 시원한 눈매를 추천해요.`);
  } else {
    picks.push("ssang_in");
    report.push(`👁️ 눈 폭 비율 ${(eyeRatio * 100).toFixed(0)}% — 균형이 좋아 부담 없는 <b>쌍꺼풀(매몰법)</b>로 인상 포인트만 살리는 걸 추천해요.`);
  }

  // 2) 코: 코 길이 vs 얼굴 길이
  const noseRatio = (L.noseTip.y - eyeMidY) / faceH;
  if (noseRatio < 0.27) {
    picks.push("kodae");
    report.push(`👃 코 길이 비율 ${(noseRatio * 100).toFixed(0)}% — 다소 짧은 편이라 <b>콧대 융비술</b>로 입체감을 더하는 게 효과적이에요.`);
  } else {
    picks.push("kokkeut");
    report.push(`👃 코 길이 비율 ${(noseRatio * 100).toFixed(0)}% — 길이는 충분해 <b>코끝 성형</b>으로 라인만 다듬는 걸 추천해요.`);
  }

  // 3) 하관: 하안부 비율
  const lowerRatio = (L.chin.y - L.noseTip.y) / faceH;
  if (lowerRatio > 0.40) {
    picks.push("vline");
    report.push(`🦴 하안부 비율 ${(lowerRatio * 100).toFixed(0)}% — 황금비(33%) 대비 하관 비중이 커 <b>V라인 수술</b>이 가장 개선 효과가 커요.`);
  } else if (jawW / faceH > 0.62) {
    picks.push("gwangdae");
    report.push(`🦴 얼굴 폭/길이 비율이 높은 편 — <b>광대 축소</b>로 갸름한 윤곽을 추천해요.`);
  } else {
    picks.push("chintip");
    report.push(`🦴 하안부 비율 ${(lowerRatio * 100).toFixed(0)}% — 균형이 좋아 <b>턱끝 성형</b>으로 라인 정리만 추천해요.`);
  }

  // 4) 피부: 얼굴 영역 명도/표준편차
  const skin = sampleSkin(L);
  if (skin.stddev > 26) {
    picks.push("laser");
    report.push(`✨ 피부 톤 편차 ${skin.stddev.toFixed(0)} — 톤이 고르지 않아 <b>레이저 토닝</b>으로 균일한 피부 톤을 추천해요.`);
  } else if (skin.brightness < 120) {
    picks.push("laser");
    report.push(`✨ 평균 피부 밝기 ${skin.brightness.toFixed(0)} — <b>레이저 토닝</b>으로 한 톤 밝은 피부를 추천해요.`);
  } else {
    picks.push("wrinklebotox");
    report.push(`✨ 피부 상태 양호 — 유지 관리용 <b>보톡스</b>만 추천해요.`);
  }

  return { picks, report };
}

function sampleSkin(L) {
  const u = eyeUnit();
  const f = faceEllipse(L, u);
  const ctx = state.img.getContext("2d");
  const x0 = Math.max(0, Math.round(f.cx - f.rx)), y0 = Math.max(0, Math.round(f.cy - f.ry));
  const w = Math.min(state.img.width - x0, Math.round(f.rx * 2));
  const h = Math.min(state.img.height - y0, Math.round(f.ry * 2));
  if (w <= 0 || h <= 0) return { brightness: 128, stddev: 20 };
  const d = ctx.getImageData(x0, y0, w, h).data;
  let sum = 0, sumSq = 0, n = 0;
  for (let i = 0; i < d.length; i += 16) { // 4픽셀 간격 샘플링
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    sum += lum; sumSq += lum * lum; n++;
  }
  const mean = sum / n;
  return { brightness: mean, stddev: Math.sqrt(Math.max(0, sumSq / n - mean * mean)) };
}

/* ============================================================
 * STEP 3: 결과 (전/후 비교 + 견적서)
 * ============================================================ */
function renderResult(afterCanvas, ids, report) {
  const before = $("canvas-before");
  const after = $("canvas-after");
  before.width = after.width = state.img.width;
  before.height = after.height = state.img.height;
  before.getContext("2d").drawImage(state.img, 0, 0);
  after.getContext("2d").drawImage(afterCanvas, 0, 0);
  setCompare(50);

  $("result-title").textContent = report ? "🤖 AI 최적 성형 결과" : "✨ 시뮬레이션 결과";

  const reportBox = $("ai-report");
  if (report) {
    reportBox.classList.remove("hidden");
    $("ai-report-list").innerHTML = report.map((r) => `<li>${r}</li>`).join("");
  } else {
    reportBox.classList.add("hidden");
  }

  // 견적서
  const list = $("invoice-list");
  let min = 0, max = 0;
  list.innerHTML = ids.map((id) => {
    const s = ALL_SURGERIES[id];
    min += s.min; max += s.max;
    return `<li><span class="inv-name"><span class="inv-region">[${s.region}]</span>${s.name}</span>
      <span class="inv-price">${fmtPrice(s.min, s.max)}</span></li>`;
  }).join("");
  $("invoice-total").textContent = fmtPrice(min, max);
  $("invoice-mid").textContent = `AI 대표 견적가 약 ${Math.round((min + max) / 2).toLocaleString("ko-KR")}만원`;
  state.lastInvoice = { ids, min, max };
}

/* 전/후 슬라이더 */
const compare = $("compare");
function setCompare(pct) {
  pct = Math.min(98, Math.max(2, pct));
  $("compare-before").style.width = pct + "%";
  $("compare-handle").style.left = pct + "%";
  // before 캔버스는 클리핑 컨테이너와 무관하게 전체 폭 유지
  const fullW = compare.getBoundingClientRect().width;
  $("canvas-before").style.width = fullW + "px";
  $("canvas-before").style.maxWidth = "none";
}
let comparing = false;
compare.addEventListener("pointerdown", (e) => {
  comparing = true;
  compare.setPointerCapture(e.pointerId);
  moveCompare(e);
});
compare.addEventListener("pointermove", (e) => { if (comparing) moveCompare(e); });
["pointerup", "pointercancel"].forEach((ev) =>
  compare.addEventListener(ev, () => { comparing = false; }));
function moveCompare(e) {
  const rect = compare.getBoundingClientRect();
  setCompare(((e.clientX - rect.left) / rect.width) * 100);
}
window.addEventListener("resize", () => {
  if ($("step-result").classList.contains("active")) setCompare(50);
});

/* ============================================================
 * 견적서 추출: 전/후 사진 + 시술별 금액 + 총액이 담긴 문서형 PNG
 * ============================================================ */
function buildQuoteDocCanvas() {
  const inv = state.lastInvoice;
  const items = inv.ids.map((id) => ALL_SURGERIES[id]);

  const W = 1080, pad = 48;
  const imgW = (W - pad * 3) / 2;
  const scale = imgW / state.img.width;
  const imgH = Math.round(state.img.height * scale);

  const headerH = 150;
  const labelH = 44;            // BEFORE/AFTER 라벨 줄
  const tableHeadH = 64;
  const rowH = 58;
  const tableTop = headerH + labelH + imgH + 36;
  const tableH = tableHeadH + items.length * rowH;
  const totalTop = tableTop + tableH + 24;
  const totalH = 150;
  const footerH = 100;
  const H = totalTop + totalH + footerH;

  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");

  // 배경 + 상단 포인트 라인
  ctx.fillStyle = "#0f0e17";
  ctx.fillRect(0, 0, W, H);
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, "#ff5fa2");
  grad.addColorStop(1, "#7c5cff");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 8);

  // 헤더
  ctx.fillStyle = "#eceaf6";
  ctx.font = "800 38px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("✨ AI플라스틱 · 가상 성형 견적서", pad, 78);
  ctx.fillStyle = "#9b97b8";
  ctx.font = "400 20px sans-serif";
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, "0")}.${String(today.getDate()).padStart(2, "0")}`;
  ctx.fillText(`발행일 ${dateStr}  ·  견적번호 AP-${Date.now().toString().slice(-8)}`, pad, 112);
  ctx.strokeStyle = "#322f4a";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(pad, headerH - 14); ctx.lineTo(W - pad, headerH - 14); ctx.stroke();

  // 전/후 사진 + 라벨
  ctx.font = "800 22px sans-serif";
  ctx.fillStyle = "#9b97b8";
  ctx.fillText("BEFORE", pad, headerH + 26);
  ctx.fillStyle = "#ff5fa2";
  ctx.fillText("AFTER", pad * 2 + imgW, headerH + 26);
  const imgY = headerH + labelH;
  ctx.drawImage($("canvas-before"), pad, imgY, imgW, imgH);
  ctx.drawImage($("canvas-after"), pad * 2 + imgW, imgY, imgW, imgH);
  ctx.strokeStyle = "#322f4a";
  ctx.strokeRect(pad, imgY, imgW, imgH);
  ctx.strokeRect(pad * 2 + imgW, imgY, imgW, imgH);

  // 시술 내역 테이블
  ctx.fillStyle = "#eceaf6";
  ctx.font = "800 24px sans-serif";
  ctx.fillText("📋 시술 내역", pad, tableTop + 30);
  ctx.fillStyle = "#9b97b8";
  ctx.font = "400 17px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("가격대 (만원)", W - pad, tableTop + 30);
  ctx.textAlign = "left";
  ctx.strokeStyle = "#322f4a";
  ctx.beginPath(); ctx.moveTo(pad, tableTop + tableHeadH - 14); ctx.lineTo(W - pad, tableTop + tableHeadH - 14); ctx.stroke();

  items.forEach((s, i) => {
    const y = tableTop + tableHeadH + i * rowH;
    ctx.fillStyle = "#9b97b8";
    ctx.font = "400 17px sans-serif";
    ctx.fillText(`[${s.region}]`, pad, y + 36);
    ctx.fillStyle = "#eceaf6";
    ctx.font = "600 21px sans-serif";
    ctx.fillText(s.name, pad + 92, y + 36);
    ctx.fillStyle = "#ffc94d";
    ctx.font = "700 21px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(fmtPrice(s.min, s.max), W - pad, y + 36);
    ctx.textAlign = "left";
    ctx.strokeStyle = "#262340";
    ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.moveTo(pad, y + rowH - 6); ctx.lineTo(W - pad, y + rowH - 6); ctx.stroke();
    ctx.setLineDash([]);
  });

  // 총액 패널
  ctx.fillStyle = "#1a1828";
  ctx.strokeStyle = "#4a3f6b";
  ctx.beginPath();
  ctx.roundRect(pad, totalTop, W - pad * 2, totalH - 24, 16);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#eceaf6";
  ctx.font = "700 23px sans-serif";
  ctx.fillText(`총 예상 견적 (시술 ${items.length}건)`, pad + 28, totalTop + 52);
  ctx.fillStyle = "#ffc94d";
  ctx.font = "800 34px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(fmtPrice(inv.min, inv.max), W - pad - 28, totalTop + 56);
  ctx.font = "400 19px sans-serif";
  ctx.fillStyle = "#9b97b8";
  ctx.fillText(`AI 대표 견적가 약 ${Math.round((inv.min + inv.max) / 2).toLocaleString("ko-KR")}만원`, W - pad - 28, totalTop + 96);
  ctx.textAlign = "left";

  // 면책 푸터
  ctx.fillStyle = "#6e6a8c";
  ctx.font = "400 15px sans-serif";
  ctx.fillText("※ 본 견적서는 엔터테인먼트용 가상 시뮬레이션 결과이며, 실제 수술 결과 및 비용과 다를 수 있습니다.", pad, H - 56);
  ctx.fillText("※ 표시된 가격은 일반적인 시세 참고용입니다. 정확한 견적과 상담은 반드시 전문의와 진행하세요.", pad, H - 30);

  return c;
}

function downloadCanvas(canvas, filename) {
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.download = filename;
    a.href = url;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }, "image/png");
}

$("btn-invoice").addEventListener("click", () => {
  if (!state.lastInvoice) return;
  downloadCanvas(buildQuoteDocCanvas(), "AI플라스틱-견적서.png");
});

/* 전/후 사진만 저장 */
$("btn-download").addEventListener("click", () => {
  const w = state.img.width, h = state.img.height;
  const pad = 20, footer = 70;
  const c = document.createElement("canvas");
  c.width = w * 2 + pad * 3;
  c.height = h + pad * 2 + footer;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0f0e17";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage($("canvas-before"), pad, pad);
  ctx.drawImage($("canvas-after"), w + pad * 2, pad);
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${Math.round(w * 0.045)}px sans-serif`;
  ctx.fillText("BEFORE", pad + 10, pad + 30);
  ctx.fillStyle = "#ff5fa2";
  ctx.fillText("AFTER", w + pad * 2 + 10, pad + 30);
  if (state.lastInvoice) {
    ctx.fillStyle = "#ffc94d";
    ctx.font = `bold ${Math.round(w * 0.05)}px sans-serif`;
    ctx.fillText(
      `총 예상 견적: ${fmtPrice(state.lastInvoice.min, state.lastInvoice.max)} (시술 ${state.lastInvoice.ids.length}건)`,
      pad, h + pad + 45
    );
  }
  downloadCanvas(c, "AI플라스틱-전후사진.png");
});

$("btn-back").addEventListener("click", () => showStep("step-select"));
$("btn-restart").addEventListener("click", () => {
  state.selected.clear();
  fileInput.value = "";
  showStep("step-upload");
});

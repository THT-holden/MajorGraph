/* 未来之城 · 原型档案馆 · v1.3 蓝图技术绘 */
const TABS = [
  { id: "home", label: "首页 · HOME" },
  { id: "map", label: "地图 · MAP" },
  { id: "characters", label: "人物 · CAST" },
  { id: "mementos", label: "纪念物 · ARTIFACTS" },
  { id: "cards", label: "薪火卡 · CARDS" },
  { id: "novel", label: "小说 · NOVEL" },
];

/** 安全编码 URL：HTTP 下逐段 encodeURIComponent；file:// 直开时保留中文路径 */
const esc = (p) => {
  const path = p || "";
  const encoded = location.protocol === "file:"
    ? path
    : path.split("/").map((s) => (s ? encodeURIComponent(s) : "")).join("/");
  if (encoded.includes("/assets/characters/") && typeof CAST_ASSET_VER !== "undefined") {
    return `${encoded}?v=${CAST_ASSET_VER}`;
  }
  return encoded;
};

let montageTimer = null;
let montageIdx = -1;
let montageStart = 0;
let montageTotal = 0;
let charMode = {};

function $(id) { return document.getElementById(id); }

document.addEventListener("DOMContentLoaded", () => {
  init();
  const hash = (location.hash || "#home").slice(1);
  if (TABS.some((t) => t.id === hash)) switchTab(hash);
  playIncomingMistTransition();
});

function safeRun(name, fn) {
  try { fn(); console.log("[FCFM]", name, "ok"); }
  catch (e) { console.error("[FCFM]", name, "FAILED:", e); }
}

function init() {
  console.log("[FCFM] showcase init, ASSET_ROOT =", ASSET_ROOT, "GAME_URL =", GAME_URL);
  safeRun("gameLink",    () => { $("gameLink").href = GAME_URL; $("gameLink2").href = GAME_URL; });
  safeRun("buildTabs",  buildTabs);
  safeRun("buildHome",  buildHome);
  safeRun("buildQuad",  buildQuad);
  safeRun("buildGallery", buildGallery);
  safeRun("buildMap",        buildMap);
  safeRun("buildCharacters", buildCharacters);
  safeRun("buildMementos",   buildMementos);
  safeRun("buildSparkCards", buildSparkCards);
  safeRun("buildNovel",      buildNovel);
  safeRun("setupLightbox",   setupLightbox);

  // 全页加载完后扫一遍所有 <img>，把 404 列出来
  window.addEventListener("load", () => {
    setTimeout(() => {
      const broken = [...document.images].filter((i) => (i.currentSrc || i.getAttribute("src")) && i.complete && i.naturalWidth === 0);
      if (broken.length) {
        console.warn("[FCFM] broken images:", broken.length);
        broken.slice(0, 12).forEach((i) => console.warn("  404:", i.src));
      } else {
        console.log("[FCFM] all images loaded ✓");
      }
    }, 500);
  });
}

function playIncomingMistTransition() {
  let shouldPlay = false;
  try {
    shouldPlay = sessionStorage.getItem("fcfmShowcaseMistReturn") === "1";
    sessionStorage.removeItem("fcfmShowcaseMistReturn");
  } catch (e) {}
  if (!shouldPlay) return;
  const veil = document.createElement("div");
  veil.className = "showcase-mist-transition";
  veil.setAttribute("aria-hidden", "true");
  document.body.appendChild(veil);
  window.setTimeout(() => veil.remove(), 1600);
}

/* ---------- Tabs ---------- */
function buildTabs() {
  const nav = $("tabs");
  nav.innerHTML = "";
  TABS.forEach((t, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tab" + (i === 0 ? " active" : "");
    b.textContent = t.label;
    b.dataset.tab = t.id;
    b.onclick = () => switchTab(t.id);
    nav.appendChild(b);
  });
}
function switchTab(id) {
  document.querySelectorAll(".tab").forEach((el) => el.classList.toggle("active", el.dataset.tab === id));
  document.querySelectorAll(".panel").forEach((el) => el.classList.toggle("active", el.dataset.tab === id));
  location.hash = id;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- 首页：大图 + 文案逐帧混剪短片 ---------- */
const MONTAGE_FRAME_MS = 3000;
function buildHome() {
  const layers = $("montageLayers");
  if (layers && typeof MONTAGE !== "undefined") {
    layers.innerHTML = "";
    MONTAGE.forEach((f) => {
      const s = document.createElement("div");
      s.className = "montage-slide kb-" + (f.kb || "in");
      s.style.backgroundImage = `url("${esc(f.src)}")`;
      layers.appendChild(s);
    });
    if (montageTimer) clearInterval(montageTimer);
    montageIdx = -1;
    showMontageFrame(0);
    montageTimer = setInterval(
      () => showMontageFrame((montageIdx + 1) % MONTAGE.length),
      MONTAGE_FRAME_MS
    );
  }
  const entries = $("homeEntries");
  if (entries) {
    const items = [
      { tab: "map", t: "地图 · 总览图纸", d: "五大街区俯瞰、三视图、12 帧城市图鉴" },
      { tab: "characters", t: "人物 · 街区档案", d: "12 位伙伴立绘 / Q 版 / 设定" },
      { tab: "mementos", t: "纪念物 · 三视图", d: "伙伴证物与主角信物卷宗" },
      { tab: "cards", t: "薪火知识卡", d: "按街区收录的专业知识卡面" },
      { tab: "novel", t: "小说正文", d: "五卷连载，按章节阅读" },
    ];
    entries.innerHTML = "";
    items.forEach((it) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "home-entry";
      b.innerHTML = `<b>${it.t}</b><span>${it.d}</span>`;
      b.onclick = () => switchTab(it.tab);
      entries.appendChild(b);
    });
  }
}

function showMontageFrame(i) {
  const layers = $("montageLayers");
  if (!layers || typeof MONTAGE === "undefined") return;
  const slides = [...layers.children];
  slides.forEach((s, j) => s.classList.toggle("on", j === i));
  montageIdx = i;
  const f = MONTAGE[i] || {};
  const cap = $("montageCap"); if (cap) cap.textContent = f.cap || "";
  const code = $("montageCode"); if (code) code.textContent = f.code || "FCFM-MONTAGE";
  const prog = $("montageProg");
  if (prog) {
    prog.style.transition = "none";
    prog.style.width = "0%";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      prog.style.transition = `width ${MONTAGE_FRAME_MS}ms linear`;
      prog.style.width = "100%";
    }));
  }
}

/* ---------- 母版三视图（立面 / 剖透视 / 总平，俯瞰已是上方大图，不重复） ---------- */
function buildQuad() {
  const grid = $("quadGrid");
  const items = [
    { src: MASTER_PLATE.elev, name: "立面", code: "FCFM-MAP-ELEV · v001" },
    { src: MASTER_PLATE.section, name: "剖透视", code: "FCFM-MAP-SEC · v001" },
    { src: MASTER_PLATE.site, name: "总平", code: "FCFM-MAP-PLAN · v002" },
  ];
  items.forEach((it) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "plate";
    el.innerHTML = `
      <img src="${esc(it.src)}" alt="${it.name}" loading="lazy" />
      <div class="plate-meta"><b>§ ${it.name}</b><span>${it.code}</span></div>`;
    el.onclick = () => openLightbox(esc(it.src), `${it.name} 图纸`, it.code);
    grid.appendChild(el);
  });
}

/* ---------- 城市图鉴 ---------- */
function buildGallery() {
  const wrap = $("galleryStrip");
  CITY_GALLERY.forEach((g) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "gallery-item";
    el.innerHTML = `
      <img src="${esc(g.src)}" alt="${g.cap}" loading="lazy" />
      <div class="cap">${g.cap}<span>${g.code}</span></div>`;
    el.onclick = () => openLightbox(esc(g.src), g.cap, g.code);
    wrap.appendChild(el);
  });
}

/* ---------- 地图：SVG 多边形框选 ---------- */
const SVGNS = "http://www.w3.org/2000/svg";
function buildMap() {
  const base = $("mapBase");
  base.src = esc(MASTER_PLATE.bird);
  base.alt = "未来之城俯瞰图";

  const svg = $("mapSvg");
  const labels = $("mapLabels");
  svg.innerHTML = "";
  labels.innerHTML = "";
  MAP_ZONES.forEach((z) => {
    const lab = document.createElement("button");
    lab.type = "button";
    lab.className = "map-zone-label" + (z.locked ? " locked" : "");
    const lp = z.label || [z.poly[0][0], z.poly[0][1]];
    lab.style.left = lp[0] + "%";
    lab.style.top = lp[1] + "%";
    lab.innerHTML = `<b>${z.name}</b><span>${z.lamp}${z.locked ? " · LOCKED" : ""}</span>`;
    lab.onclick = () => openZoneDetail(z);
    labels.appendChild(lab);

    const pts = (z.poly || []).map((p) => p.join(",")).join(" ");
    const poly = document.createElementNS(SVGNS, "polygon");
    poly.setAttribute("points", pts);
    poly.setAttribute("class", "map-zone-poly" + (z.locked ? " locked" : ""));
    poly.style.setProperty("--zone-color", z.color);
    poly.addEventListener("click", () => openZoneDetail(z));
    poly.addEventListener("mouseenter", () => lab.classList.add("hot"));
    poly.addEventListener("mouseleave", () => lab.classList.remove("hot"));
    svg.appendChild(poly);
  });

  $("zdClose").onclick = () => { $("zoneDetail").hidden = true; };
}

function openZoneDetail(z) {
  const d = $("zoneDetail");
  d.hidden = false;
  $("zdName").textContent = z.name + " · " + z.lamp;
  $("zdCode").textContent = z.code;
  $("zdNode").src = esc(z.node);
  $("zdNode").alt = z.name + " 节点透视";
  $("zdNodeTag").textContent = z.code;
  $("zdDesc").textContent = z.desc;
  $("zdAbility").textContent = z.abilities;
  const ints = $("zdInteriors");
  ints.innerHTML = "";
  const list = (DISTRICT_INTERIORS[z.id] || [{ src: z.interior, cap: z.name + " · 内景", code: z.code }]).slice(0, 4);
  list.forEach((it) => {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "zd-int";
    cell.innerHTML = `<img src="${esc(it.src)}" alt="${it.cap}" loading="lazy"/><div class="cap">${it.cap}</div>`;
    cell.onclick = () => openLightbox(esc(it.src), it.cap, it.code);
    ints.appendChild(cell);
  });
  d.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- 人物 · 街区档案（FGO 式分栏） ---------- */
let activeDistrict = null;
let activeCharId = null;

function buildCharacters() {
  const nav = $("charDistrictNav");
  nav.innerHTML = "";
  DISTRICT_GROUPS.forEach((g, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "dist-btn" + (i === 0 ? " on" : "");
    b.dataset.district = g.id;
    b.innerHTML = `<b>${g.name}</b><span>${g.subtitle}</span>`;
    b.onclick = () => switchDistrict(g.id);
    nav.appendChild(b);
  });
  switchDistrict(DISTRICT_GROUPS[0].id);
}

function switchDistrict(id) {
  activeDistrict = id;
  document.querySelectorAll(".dist-btn").forEach((b) => b.classList.toggle("on", b.dataset.district === id));
  const list = CHARACTERS.filter((c) => c.district === id).sort((a, b) => characterSortKey(a) - characterSortKey(b));
  renderRoster(list);
  if (list.length) selectCharacter(list[0].id);
}

function characterSortKey(c) {
  const codeMatch = String(c.code || "").match(/FCFM-CHAR-(\d+)/);
  if (codeMatch) return Number(codeMatch[1]);
  if (c.id === "sui") return -2;
  if (c.id === "kui") return -1;
  return 999;
}

function renderRoster(list) {
  const wrap = $("charRoster");
  wrap.innerHTML = `<div class="roster-tag">CAST · ${list.length}</div>`;
  list.forEach((c) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "roster-icon";
    el.dataset.id = c.id;
    el.innerHTML = `
      <img src="${esc(c.qIcon)}" alt="${c.name}" loading="lazy"
           onerror="this.onerror=null;this.src='${esc(c.portrait)}'"/>
      <div class="roster-name">${c.name}</div>`;
    el.onclick = () => selectCharacter(c.id);
    wrap.appendChild(el);
  });
}

function selectCharacter(id) {
  activeCharId = id;
  const c = CHARACTERS.find((x) => x.id === id);
  if (!c) return;
  document.querySelectorAll(".roster-icon").forEach((el) => el.classList.toggle("on", el.dataset.id === id));
  const detail = $("charDetail");
  detail.innerHTML = `
    <div class="cd-head">
      <span class="cd-district">${c.districtName}</span>
      <h3 class="cd-name">${c.name}</h3>
      <span class="cd-title">${c.title}</span>
      <span class="cd-code">${c.code}</span>
    </div>

    <div class="cd-meta">
      <div class="cd-skills">${(c.skills || []).map((s) => `<span>${s}</span>`).join("")}</div>
      <p class="cd-lore"><span class="first-line">SETTING · 角色设定</span>${c.lore || c.desc}</p>
      <blockquote class="cd-quote">${c.desc || ""}</blockquote>
    </div>

    <button type="button" class="cd-q-large" id="cdQLarge">
      <span class="q-large-tag">CHIBI · Q版</span>
      <img src="${esc(c.qLarge)}" alt="${c.name} Q版" loading="lazy"
           onerror="this.onerror=null;this.src='${esc(c.qIcon)}'"/>
      <span class="q-large-frame">click to enlarge</span>
    </button>

    <div class="cd-portrait">
      <img src="${esc(c.portrait)}" alt="${c.name} 立绘" loading="lazy"
           onerror="this.onerror=null;this.src='${esc(c.qIcon)}'"/>
      <span class="cd-portrait-tag sheet-tag">PORTRAIT · ${c.code}</span>
    </div>`;

  $("cdQLarge").onclick = () => openLightbox(esc(c.qLarge), `${c.name} · Q版`, c.code);
  detail.querySelector(".cd-portrait").onclick = () => openLightbox(esc(c.portrait), `${c.name} · 立绘`, c.code);
}

/* ---------- 纪念物：三视图为主，一句注脚，同街区相邻（CSS 两两一行） ---------- */
function buildMementos() {
  const grid = $("mementoGrid");
  grid.innerHTML = "";
  const order = ["营造美学", "智核枢纽", "商政议事厅", "商政纵横", "杏林方舟", "文心原野", "文心育人"];
  const di = (d) => { const i = order.indexOf(d); return i < 0 ? 99 : i; };
  const sorted = [...MEMENTOS].sort((a, b) => di(a.district) - di(b.district));
  sorted.forEach((m) => {
    const card = document.createElement("article");
    card.className = "memento-card";
    card.innerHTML = `
      <button type="button" class="memento-sheet">
        <img src="${esc(m.sheet)}" alt="${m.name} 三视图" loading="lazy"/>
        <span class="sheet-tag">SHEET · ${m.code.split(" · ").pop()}</span>
      </button>
      <div class="memento-meta">
        <h3>${m.name}</h3>
        <div class="owner">${m.owner} · ${m.district}</div>
        <p class="desc">${m.desc}</p>
      </div>`;
    card.querySelector(".memento-sheet").onclick = () => openLightbox(esc(m.sheet), `${m.name} · ${m.owner}`, m.code);
    grid.appendChild(card);
  });
}

/* ---------- 薪火卡：按街区分组，每行 4 张，末尾问号待解锁 ---------- */
function buildSparkCards() {
  const wrap = $("cardGrid");
  wrap.innerHTML = "";
  const groups = (typeof SPARK_GROUPS !== "undefined") ? SPARK_GROUPS : [];
  groups.forEach((g) => {
    const sec = document.createElement("section");
    sec.className = "card-district";
    sec.style.setProperty("--zc", g.color);
    sec.innerHTML = `<div class="card-district-head"><b>${g.name}</b><span>${g.en}</span></div>`;
    const grid = document.createElement("div");
    grid.className = "card-grid";
    (g.cards || []).forEach((c) => {
      const code = `FCFM-CARD-${g.en}-${c.no}`;
      const src = esc(ASSET_ROOT + c.img);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "spark-card";
      card.innerHTML = `
        <div class="spark-art"><img src="${src}" alt="${c.title}" loading="lazy"/></div>
        <div class="spark-body"><h4>${c.title}</h4><span>${c.owner || g.name}</span></div>`;
      card.onclick = () => openLightbox(src, `${g.name} · ${c.title}`, code);
      grid.appendChild(card);
    });
    for (let i = 0; i < (g.locked || 0); i++) {
      const card = document.createElement("div");
      card.className = "spark-card locked";
      card.innerHTML = `
        <div class="spark-art"><div class="spark-lock">?</div></div>
        <div class="spark-body"><h4>待解锁</h4><span>${g.name}</span></div>`;
      grid.appendChild(card);
    }
    sec.appendChild(grid);
    wrap.appendChild(sec);
  });
}

/* ---------- 小说：卷 / 章切换 + markdown 阅读 ---------- */
let novelVolIdx = 0;
function buildNovel() {
  const vols = (typeof NOVEL_VOLUMES !== "undefined") ? NOVEL_VOLUMES : [];
  const tabs = $("novelVolTabs");
  tabs.innerHTML = "";
  vols.forEach((v, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "novel-vol" + (i === 0 ? " on" : "");
    b.innerHTML = `<b>${v.name}</b><span>${v.chapters.length} 章</span>`;
    b.onclick = () => selectNovelVol(i);
    tabs.appendChild(b);
  });
  if (vols.length) selectNovelVol(0);
  else $("novelReaderBody").innerHTML = `<p class="novel-error">未找到小说数据。</p>`;
}
function selectNovelVol(i) {
  novelVolIdx = i;
  const vols = NOVEL_VOLUMES;
  document.querySelectorAll(".novel-vol").forEach((b, j) => b.classList.toggle("on", j === i));
  const list = $("novelChapters");
  list.innerHTML = "";
  vols[i].chapters.forEach((ch, ci) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "novel-chap";
    b.innerHTML = `<span class="nc-no">${ch.label || ch.no}</span><span class="nc-t">${ch.title}</span>`;
    b.onclick = () => openChapter(i, ci);
    list.appendChild(b);
  });
  if (vols[i].chapters.length) openChapter(i, 0);
}
async function openChapter(vi, ci) {
  const vols = NOVEL_VOLUMES;
  const ch = vols[vi].chapters[ci];
  document.querySelectorAll("#novelChapters .novel-chap").forEach((b, j) => b.classList.toggle("on", j === ci));
  const head = $("novelReaderHead"), body = $("novelReaderBody");
  head.innerHTML = `<h3>${ch.title}</h3><span>${vols[vi].name} · ${ch.label}</span>`;
  body.innerHTML = `<p class="novel-loading">载入中…</p>`;
  try {
    const md = await loadChapterText(ch);
    body.innerHTML = mdToHtml(md);
    body.scrollTop = 0;
  } catch (e) {
    body.innerHTML = `<p class="novel-error">无法载入此章（${e}）。</p>`;
  }
}
async function loadChapterText(ch) {
  const cache = (typeof NOVEL_TEXTS !== "undefined") ? NOVEL_TEXTS : null;
  const cached = cache && cache[ch.file];
  if (location.protocol === "file:" && cached) return cached;
  try {
    const res = await fetch(esc(ASSET_ROOT + ch.file));
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.text();
  } catch (e) {
    if (cached) return cached;
    throw e;
  }
}
function mdToHtml(md) {
  const enc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const lines = md.split(/\r?\n/);
  let html = "", inP = false;
  const flush = () => { if (inP) { html += "</p>"; inP = false; } };
  for (const raw of lines) {
    const line = raw.trim();
    if (/^#{1,6}\s/.test(line)) {
      flush();
      const lvl = Math.min(line.match(/^#+/)[0].length + 1, 6);
      html += `<h${lvl}>${enc(line.replace(/^#+\s*/, ""))}</h${lvl}>`;
    } else if (/^([-—*_]\s*){3,}$/.test(line)) {
      flush(); html += "<hr/>";
    } else if (/^[-*]\s+/.test(line)) {
      flush(); html += `<p class="md-li">· ${enc(line.replace(/^[-*]\s+/, ""))}</p>`;
    } else if (line === "") {
      flush();
    } else {
      if (!inP) { html += "<p>"; inP = true; } else { html += "<br/>"; }
      html += enc(line);
    }
  }
  flush();
  return html || "<p>（空）</p>";
}

/* ---------- Lightbox ---------- */
function setupLightbox() {
  const lb = $("lightbox");
  $("lbClose").onclick = () => { lb.hidden = true; };
  lb.onclick = (e) => { if (e.target === lb) lb.hidden = true; };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.hidden = true; });
}
function openLightbox(src, cap, code) {
  const lb = $("lightbox");
  $("lbImg").src = src;
  $("lbCap").textContent = cap || "";
  $("lbCode").textContent = code || "";
  lb.hidden = false;
}

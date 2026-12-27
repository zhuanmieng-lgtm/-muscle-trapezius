(function () {
  "use strict";
  const M = window.MUSCLES, P = window.PAIN_POINTS;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NS = "http://www.w3.org/2000/svg";
  const state = { view: "front", selected: null, page: "map", side: "", muscle: null };

  // ---------- 人形圖形 ----------
  const mirror = (x) => 200 - x;
  function humanShapes() {
    const s = [
      { t: "ellipse", cx: 100, cy: 32, rx: 17, ry: 21 },
      { t: "rect", x: 90, y: 46, w: 20, h: 22 },
      { t: "path", d: "M64,66 Q100,56 136,66 Q146,72 144,96 L140,130 Q134,165 132,200 L68,200 Q66,165 60,130 L56,96 Q54,72 64,66 Z" },
      { t: "path", d: "M68,196 L132,196 Q140,222 134,246 L66,246 Q60,222 68,196 Z" }
    ];
    const side = [
      { t: "circle", cx: 62, cy: 80, r: 15 },
      { t: "line", x1: 56, y1: 84, x2: 44, y2: 150, w: 20 },
      { t: "line", x1: 44, y1: 150, x2: 34, y2: 222, w: 15 },
      { t: "ellipse", cx: 32, cy: 238, rx: 8, ry: 13 },
      { t: "line", x1: 82, y1: 236, x2: 82, y2: 322, w: 32 },
      { t: "line", x1: 82, y1: 322, x2: 80, y2: 405, w: 20 },
      { t: "ellipse", cx: 78, cy: 420, rx: 11, ry: 8 }
    ];
    side.forEach((o) => {
      s.push(o);
      const m = Object.assign({}, o);
      if (m.cx != null) m.cx = mirror(m.cx);
      if (m.x1 != null) { m.x1 = mirror(m.x1); m.x2 = mirror(m.x2); }
      s.push(m);
    });
    return s;
  }
  function sideShapes() {
    return [
      { t: "path", d: "M58,30 L122,30 Q130,70 124,112 Q100,130 76,122 Q48,108 52,70 Q54,45 58,30 Z" },
      { t: "line", x1: 95, y1: 105, x2: 108, y2: 188, w: 42 },
      { t: "circle", cx: 110, cy: 190, r: 20 },
      { t: "ellipse", cx: 94, cy: 222, rx: 14, ry: 28 },
      { t: "line", x1: 108, y1: 192, x2: 98, y2: 268, w: 24 },
      { t: "path", d: "M84,258 L110,258 Q114,280 124,284 L160,290 Q170,294 165,302 L84,302 Q74,288 84,258 Z" },
      // 腳底
      { t: "path", d: "M44,362 Q66,352 90,368 Q118,354 162,354 Q176,370 166,398 Q110,404 46,396 Q28,380 44,362 Z" },
      { t: "circle", cx: 176, cy: 352, r: 8 },
      { t: "circle", cx: 182, cy: 368, r: 5 },
      { t: "circle", cx: 182, cy: 379, r: 5 },
      { t: "circle", cx: 179, cy: 389, r: 4.5 },
      { t: "circle", cx: 174, cy: 398, r: 4 }
    ];
  }
  function shapeSVG(o, outline) {
    const pad = 2.4;
    const fill = outline ? "var(--skin-line)" : "var(--skin)";
    const stroke = outline ? `stroke="var(--skin-line)" stroke-width="${pad}"` : "";
    switch (o.t) {
      case "ellipse": return `<ellipse cx="${o.cx}" cy="${o.cy}" rx="${o.rx}" ry="${o.ry}" fill="${fill}" ${stroke}/>`;
      case "circle": return `<circle cx="${o.cx}" cy="${o.cy}" r="${o.r}" fill="${fill}" ${stroke}/>`;
      case "rect": return `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="4" fill="${fill}" ${stroke}/>`;
      case "path": return `<path d="${o.d}" fill="${fill}" ${stroke}/>`;
      case "line": return `<line x1="${o.x1}" y1="${o.y1}" x2="${o.x2}" y2="${o.y2}" stroke="${fill}" stroke-width="${o.w + (outline ? pad : 0)}" stroke-linecap="round"/>`;
    }
    return "";
  }
  const silhouette = (shapes) => shapes.map((o) => shapeSVG(o, true)).join("") + shapes.map((o) => shapeSVG(o, false)).join("");

  const DETAILS = {
    front: `
      <path class="detail-line" d="M72,70 Q86,75 97,70 M128,70 Q114,75 103,70"/>
      <path class="detail-line" d="M68,100 Q84,114 99,104 M132,100 Q116,114 101,104"/>
      <path class="detail-line" d="M100,110 L100,192 M88,132 L112,132 M88,150 L112,150 M89,168 L111,168"/>
      <path class="detail-line" d="M74,326 Q82,332 90,326 M126,326 Q118,332 110,326"/>
      <text class="view-label" x="10" y="20">右</text><text class="view-label" x="182" y="20">左</text>`,
    back: `
      <path class="detail-line" d="M100,58 L100,200" stroke-dasharray="3 3"/>
      <path class="detail-line" d="M74,88 Q86,84 95,92 L90,124 Q80,120 74,88 Z M126,88 Q114,84 105,92 L110,124 Q120,120 126,88 Z"/>
      <path class="detail-line" d="M100,206 L100,244 M70,240 Q84,250 98,243 M130,240 Q116,250 102,243"/>
      <path class="detail-line" d="M74,322 L90,322 M110,322 L126,322"/>
      <text class="view-label" x="10" y="20">左</text><text class="view-label" x="182" y="20">右</text>`,
    side: `
      <text class="view-label" x="100" y="20" text-anchor="middle">側面（腿部外側）</text>
      <text class="view-label" x="18" y="160">後</text><text class="view-label" x="176" y="160">前</text>
      <text class="view-label" x="100" y="340" text-anchor="middle">腳底（右腳）</text>
      <text class="view-label" x="22" y="420">腳跟</text><text class="view-label" x="160" y="420">腳趾</text>
      <path class="detail-line" d="M124,186 Q128,190 124,196"/>`
  };

  // ---------- 版面（電腦版／手機版） ----------
  const LS_KEY = "painmap-layout";
  const mq = window.matchMedia("(max-width: 760px)");
  const getPref = () => { try { return localStorage.getItem(LS_KEY) || "auto"; } catch (e) { return "auto"; } };
  const isMobile = () => document.body.classList.contains("layout-mobile");
  function applyLayout() {
    const pref = getPref();
    const mobile = pref === "mobile" || (pref === "auto" && mq.matches);
    document.body.classList.toggle("layout-mobile", mobile);
    document.body.classList.toggle("layout-desktop", !mobile);
    document.body.classList.toggle("framed", mobile && !mq.matches);
    // 手機上強制電腦版：用較寬的 viewport 呈現完整電腦版
    $("#viewportMeta").setAttribute("content",
      pref === "desktop" && mq.matches ? "width=1200" : "width=device-width, initial-scale=1, viewport-fit=cover");
    $$(".layout-switch button").forEach((b) => b.classList.toggle("active", b.dataset.layout === pref));
    closeSheets();
    if (!mobile && state.page === "muscles" && !state.muscle) selectMuscle(Object.keys(M)[0], false);
  }
  function setPref(p) { try { localStorage.setItem(LS_KEY, p); } catch (e) {} applyLayout(); }

  // ---------- 底部面板（手機版） ----------
  function openSheet(el) {
    if (!isMobile()) return;
    el.classList.add("open");
    el.scrollTop = 0;
    $("#backdrop").hidden = false;
    document.body.classList.add("sheet-open");
  }
  function closeSheets() {
    $$(".detail.sheet").forEach((s) => s.classList.remove("open"));
    $("#backdrop").hidden = true;
    document.body.classList.remove("sheet-open");
  }
  $$(".sheet-close").forEach((b) => b.addEventListener("click", closeSheets));
  $("#backdrop").addEventListener("click", closeSheets);
  // 向下滑動關閉
  $$(".sheet-head").forEach((h) => {
    let y0 = null;
    h.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; }, { passive: true });
    h.addEventListener("touchend", (e) => {
      if (y0 != null && e.changedTouches[0].clientY - y0 > 50) closeSheets();
      y0 = null;
    });
  });

  // ---------- 痛點地圖 ----------
  function pointsForView(v) {
    return P.filter((p) => (v === "side" ? p.view === "side" || p.view === "sole" : p.view === v));
  }

  function renderFigure() {
    const svg = $("#figure");
    const v = state.view;
    const shapes = v === "side" ? sideShapes() : humanShapes();
    let html = `<g>${silhouette(shapes)}</g>${DETAILS[v]}`;
    pointsForView(v).forEach((p, i) => {
      html += `<g class="pt${state.selected === p.id ? " selected" : ""}" data-id="${p.id}" tabindex="0" role="button" aria-label="${i + 1}. ${esc(p.title)}">
        <circle class="hit" cx="${p.x}" cy="${p.y}" r="12"/>
        <circle class="halo" cx="${p.x}" cy="${p.y}" r="8"/>
        <circle class="dot" cx="${p.x}" cy="${p.y}" r="7"/>
        <text x="${p.x}" y="${p.y + 2.8}" text-anchor="middle" font-size="8" fill="#fff" pointer-events="none" font-weight="700">${i + 1}</text>
      </g>`;
    });
    svg.innerHTML = html;
    $$(".pt", svg).forEach((g) => {
      g.addEventListener("click", () => selectPoint(g.dataset.id));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectPoint(g.dataset.id); } });
    });
    renderList();
  }

  function renderList() {
    const ul = $("#pointList");
    ul.innerHTML = pointsForView(state.view).map((p, i) =>
      `<li><button data-id="${p.id}" class="${state.selected === p.id ? "active" : ""}"><span class="num">${i + 1}</span>${esc(p.title)}</button></li>`).join("");
    $$("button", ul).forEach((b) => b.addEventListener("click", () => selectPoint(b.dataset.id)));
  }

  function muscleChips(ids) {
    if (!ids.length) return "<p class='muted'>無特定對應肌肉</p>";
    return `<div class="chips">${ids.map((id) => M[id] ? `<button class="chip" data-muscle="${id}">${esc(M[id].name)}</button>` : "").join("")}</div>`;
  }

  function renderDetail(p) {
    const d = $("#detailBody");
    d.innerHTML = `
      <h2>${esc(p.title)}</h2>
      <p class="area">部位：${esc(p.area)}</p>
      <h3>相關肌肉（點選看解剖）</h3>
      ${muscleChips(p.muscles)}
      <h3>常見症狀</h3>
      <ul>${p.symptoms.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <h3>初步判斷</h3>
      ${p.checks.map((c) => `<div class="check">${esc(c)}</div>`).join("")}
      <h3>常見原因</h3>
      <ul>${p.causes.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <h3>簡單舒緩動作</h3>
      ${p.stretches.map((s) => `<div class="stretch"><strong>${esc(s.name)}</strong>${esc(s.steps)}<div class="dose">建議：${esc(s.dose)}</div></div>`).join("")}
      <div class="redflag"><strong>出現以下情況請盡快就醫</strong><ul>${p.redFlags.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>`;
    $$(".chip", d).forEach((c) => c.addEventListener("click", () => openMuscleModal(c.dataset.muscle)));
  }

  function selectPoint(id, open = true) {
    const p = P.find((x) => x.id === id);
    if (!p) return;
    const v = p.view === "sole" ? "side" : p.view;
    if (state.view !== v) setView(v, false);
    state.selected = id;
    renderFigure();
    renderDetail(p);
    history.replaceState(null, "", "#point=" + id);
    if (open) openSheet($("#detail"));
  }

  function setView(v, rerender = true) {
    state.view = v;
    state.selected = null;
    $$(".vtab").forEach((b) => b.classList.toggle("active", b.dataset.view === v));
    if (rerender) {
      renderFigure();
      $("#detailBody").innerHTML = `<div class="empty"><h2>請選擇疼痛部位</h2><p>點選人形圖上的紅點，或從下方清單選擇。</p></div>`;
    }
  }

  function setPage(page) {
    state.page = page;
    closeSheets();
    $$(".tab, .bottom-nav button").forEach((b) => b.classList.toggle("active", b.dataset.page === page));
    $$(".page").forEach((s) => s.classList.toggle("active", s.id === "page-" + page));
    if (page === "muscles" && !isMobile() && !state.muscle) selectMuscle(Object.keys(M)[0], false);
    window.scrollTo(0, 0);
  }

  // ---------- 肌肉百科 ----------
  const relatedPoints = (mid) => P.filter((p) => p.muscles.includes(mid));

  function muscleHTML(id) {
    const m = M[id];
    const rel = relatedPoints(id);
    return `
      <h2 style="margin:0">${esc(m.name)}</h2>
      <div class="m-sub">${esc(m.en)}｜${esc(m.region)}｜${esc(m.side)}</div>
      <table class="anat">
        <tr><th>描述</th><td>${esc(m.desc)}</td></tr>
        <tr><th>作用</th><td>${esc(m.action)}</td></tr>
        <tr><th>神經支配</th><td>${esc(m.nerve)}</td></tr>
        <tr><th>起端</th><td>${esc(m.origin)}</td></tr>
        <tr><th>止端</th><td>${esc(m.insertion)}</td></tr>
      </table>
      <h3>相關痛點</h3>
      ${rel.length ? `<div class="chips">${rel.map((p) => `<button class="chip" data-point="${p.id}">${esc(p.title)}</button>`).join("")}</div>` : "<p class='muted'>目前沒有對應的痛點</p>"}`;
  }
  function bindPointChips(el) {
    $$("[data-point]", el).forEach((b) => b.addEventListener("click", () => {
      closeModal(); setPage("map"); selectPoint(b.dataset.point);
    }));
  }

  function openMuscleModal(id) {
    if (!M[id]) return;
    $("#modalBody").innerHTML = muscleHTML(id);
    bindPointChips($("#modalBody"));
    $("#muscleModal").hidden = false;
    $(".modal-close").focus();
  }
  function closeModal() { $("#muscleModal").hidden = true; }

  function selectMuscle(id, open = true) {
    if (!M[id]) return;
    state.muscle = id;
    const body = $("#muscleDetailBody");
    body.innerHTML = muscleHTML(id);
    bindPointChips(body);
    $$("#muscleList button").forEach((b) => b.classList.toggle("active", b.dataset.muscle === id));
    if (open) {
      history.replaceState(null, "", "#muscle=" + id);
      openSheet($("#muscleDetail"));
    }
  }

  function renderMuscles() {
    const q = $("#muscleSearch").value.trim().toLowerCase();
    const side = state.side;
    const ids = Object.keys(M).filter((id) => {
      const m = M[id];
      if (side && !m.side.includes(side)) return false;
      if (!q) return true;
      return [m.name, m.en, m.region, m.action, m.desc, m.nerve, m.origin, m.insertion].join(" ").toLowerCase().includes(q);
    });
    $("#muscleCount").textContent = `共 ${ids.length} 條`;
    $("#muscleList").innerHTML = ids.length ? ids.map((id) => {
      const m = M[id];
      return `<li><button data-muscle="${id}" class="${state.muscle === id ? "active" : ""}">
        <span><span class="mname">${esc(m.name)}</span><span class="men">${esc(m.en)}</span></span>
        <span class="mtag">${esc(m.region)}</span><span class="chev">›</span></button></li>`;
    }).join("") : "<li class='muted'>找不到符合的肌肉</li>";
    $$("#muscleList button").forEach((b) => b.addEventListener("click", () => selectMuscle(b.dataset.muscle)));
  }

  function renderBasics() {
    $("#leverGrid").innerHTML = window.LEVERS.map((l) => `<div class="card"><h4>${esc(l.type)}：${esc(l.example)}</h4>
      <dl><dt>支點 F：</dt><dd>${esc(l.fulcrum)}</dd><dt>阻力 R：</dt><dd>${esc(l.resistance)}</dd><dt>作用力 E：</dt><dd>${esc(l.effort)}</dd></dl></div>`).join("");
    $("#roleGrid").innerHTML = window.ROLES.map((r) => `<div class="card"><h4>${esc(r.name)}</h4><p style="margin:0">${esc(r.text)}</p></div>`).join("");
  }

  // ---------- 初始化 ----------
  state.page = "map";
  state.side = "";
  state.muscle = null;
  $$(".tab, .bottom-nav button").forEach((b) => b.addEventListener("click", () => setPage(b.dataset.page)));
  $$(".vtab").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  $$(".layout-switch button").forEach((b) => b.addEventListener("click", () => setPref(b.dataset.layout)));
  $$(".fchip").forEach((b) => b.addEventListener("click", () => {
    state.side = b.dataset.side;
    $$(".fchip").forEach((x) => x.classList.toggle("active", x === b));
    renderMuscles();
  }));
  $("#muscleSearch").addEventListener("input", renderMuscles);
  $(".modal-close").addEventListener("click", closeModal);
  $("#muscleModal").addEventListener("click", (e) => { if (e.target.id === "muscleModal") closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeSheets(); } });
  const onMq = () => { if (getPref() === "auto") applyLayout(); };
  mq.addEventListener ? mq.addEventListener("change", onMq) : mq.addListener(onMq);

  renderFigure();
  renderMuscles();
  renderBasics();
  applyLayout();
  const hp = location.hash.match(/point=([\w-]+)/);
  const hm = location.hash.match(/muscle=([\w-]+)/);
  if (hp) selectPoint(hp[1]);
  else if (hm) { setPage("muscles"); selectMuscle(hm[1]); }
})();

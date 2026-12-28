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
  function handShapes() {
    const palm = (dy) => `M62,${100 + dy} Q62,${92 + dy} 70,${92 + dy} L130,${92 + dy} Q138,${92 + dy} 138,${100 + dy} L140,${165 + dy} Q138,${180 + dy} 124,${182 + dy} L76,${182 + dy} Q62,${180 + dy} 60,${165 + dy} Z`;
    const fingers = [[71, 100, 70, 62, 16], [90, 96, 90, 40, 17], [110, 96, 110, 32, 17], [129, 98, 130, 48, 16]];
    const s = [];
    // 掌心（拇指在右）
    s.push({ t: "rect", x: 72, y: 168, w: 56, h: 36 }, { t: "path", d: palm(0) });
    fingers.forEach(([x1, y1, x2, y2, w]) => s.push({ t: "line", x1, y1, x2, y2, w }));
    s.push({ t: "line", x1: 134, y1: 162, x2: 172, y2: 114, w: 20 });
    // 手背（拇指在左）
    s.push({ t: "rect", x: 72, y: 378, w: 56, h: 48 }, { t: "path", d: palm(210) });
    fingers.forEach(([x1, y1, x2, y2, w]) => s.push({ t: "line", x1: 200 - x1, y1: y1 + 210, x2: 200 - x2, y2: y2 + 210, w }));
    s.push({ t: "line", x1: 66, y1: 372, x2: 28, y2: 324, w: 20 });
    return s;
  }
  function earShapes() {
    return [{ t: "path", d: "M120,52 C104,26 60,28 44,80 C30,130 40,190 54,240 C64,280 62,330 72,370 C80,402 102,416 122,410 C146,402 152,372 140,344 C134,330 136,318 146,308 C158,296 160,280 156,268 C164,252 166,236 158,222 C152,210 154,196 162,186 C170,150 160,96 120,52 Z" }];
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
      <path class="detail-line" d="M124,186 Q128,190 124,196"/>`,
    hand: `
      <text class="view-label" x="12" y="16">掌心（右手）</text>
      <text class="view-label" x="12" y="232">手背（右手）</text>
      <path class="detail-line" d="M66,126 Q100,116 136,124 M70,146 Q96,138 122,150 M128,180 Q116,152 136,122 M74,174 L126,174"/>
      <path class="detail-line" d="M62,306 Q71,300 80,306 M81,306 Q90,300 99,306 M101,306 Q110,300 119,306 M120,306 Q129,300 138,306 M74,384 L126,384"/>`,
    ear: `
      <text class="view-label" x="100" y="18" text-anchor="middle">右耳（臉朝右）</text>
      <path class="detail-line" d="M126,70 C106,46 70,48 60,92 C50,136 58,190 70,236 C78,270 78,300 82,320"/>
      <path class="detail-line" d="M100,300 C88,268 80,228 84,190 C86,165 92,150 100,140 C104,120 108,100 112,80 M100,140 C116,136 132,134 150,130"/>
      <path class="detail-line" d="M160,186 C146,190 130,196 116,204 M156,268 C150,264 148,252 152,240 M100,300 C112,312 126,312 134,304"/>
      <ellipse cx="148" cy="262" rx="7" ry="10" fill="#b88c70" opacity=".55"/>
      <text class="view-label" x="22" y="140" font-size="7">耳輪</text><text class="view-label" x="104" y="400" font-size="7">耳垂</text>`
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
      ${acuForPain(p.id).length ? `<h3>可搭配的穴道按摩</h3><div class="chips">${acuForPain(p.id).map((a) => `<button class="chip" data-acu="${a.id}">${esc(a.name)}</button>`).join("")}</div>` : ""}
      <div class="redflag"><strong>出現以下情況請盡快就醫</strong><ul>${p.redFlags.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>`;
    $$(".chip[data-muscle]", d).forEach((c) => c.addEventListener("click", () => openMuscleModal(c.dataset.muscle)));
    $$(".chip[data-acu]", d).forEach((c) => c.addEventListener("click", () => { setPage("acu"); selectAcu(c.dataset.acu); }));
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

  // ---------- 穴道按摩 ----------
  const A = window.ACUPOINTS || [], MER = window.MERIDIANS || {};
  const acu = { view: "front", meridian: "", selected: null };
  const VIEW_NAME = { front: "正面", back: "背面", side: "側面", sole: "腳底", hand: "手部", ear: "耳朵" };
  const tabOf = (view) => (view === "sole" ? "side" : view);
  // 某穴位在某個圖面上的所有位置
  function positions(p, v) {
    const out = [];
    if (tabOf(p.view) === v) out.push({ x: p.x, y: p.y, view: p.view, primary: true });
    (p.also || []).forEach((a) => { if (tabOf(a.view) === v) out.push({ x: a.x, y: a.y, view: a.view, primary: false }); });
    return out;
  }
  const acuForView = (v) => A.filter((p) => positions(p, v).length);
  const acuForPain = (pid) => A.filter((a) => a.pains.includes(pid));

  function renderMeridianChips() {
    const used = new Set(A.map((a) => a.meridian));
    const keys = Object.keys(MER).filter((k) => used.has(k));
    $("#meridianChips").innerHTML = `<button class="mchip${acu.meridian ? "" : " active"}" data-mer="">全部</button>` +
      keys.map((k) => `<button class="mchip${acu.meridian === k ? " active" : ""}" data-mer="${k}"><i style="background:${MER[k].color}"></i>${esc(MER[k].short)}</button>`).join("");
    $$("#meridianChips .mchip").forEach((b) => b.addEventListener("click", () => setMeridian(b.dataset.mer)));
    const info = $("#meridianInfo");
    if (acu.meridian) {
      const m = MER[acu.meridian];
      const pts = A.filter((a) => a.meridian === acu.meridian);
      const where = [...new Set(pts.flatMap((p) => [p.view, ...(p.also || []).map((a) => a.view)]).map((x) => VIEW_NAME[x]))].join("、");
      info.style.setProperty("--mc", m.color);
      info.innerHTML = `<strong>${esc(m.name)}</strong>（${acu.meridian}）<br>循行：${esc(m.path)}<br><span class="muted">${esc(m.note)}本站收錄 ${pts.length} 個穴位，位於：${where}。</span>`;
      info.hidden = false;
    } else info.hidden = true;
  }

  function setMeridian(k) {
    acu.meridian = k;
    // 若目前視圖沒有該經絡穴位，自動切到有的視圖
    if (k && !acuForView(acu.view).some((p) => p.meridian === k)) {
      const p = A.find((a) => a.meridian === k);
      if (p) setAcuView(tabOf(p.view), false);
    }
    if (acu.selected && k && A.find((a) => a.id === acu.selected).meridian !== k) {
      acu.selected = null;
      $("#acuDetailBody").innerHTML = `<div class="empty"><h2>請選擇穴位</h2><p>點選人形圖上的${esc(MER[k].short)}穴位，或從下方清單選擇。</p></div>`;
      closeSheets();
    }
    renderMeridianChips();
    renderAcuFigure();
  }

  function renderAcuFigure() {
    const v = acu.view;
    const shapes = v === "side" ? sideShapes() : v === "hand" ? handShapes() : v === "ear" ? earShapes() : humanShapes();
    let html = `<g>${silhouette(shapes)}</g>${DETAILS[v]}`;
    const pts = acuForView(v);
    // 左右對稱：正面、背面非正中線的穴位同時畫出兩側
    const bilateral = v === "front" || v === "back";
    const items = [];
    pts.forEach((p) => positions(p, v).forEach((pos, i) => {
      items.push({ p, x: pos.x, y: pos.y, label: i === 0 });
      if (bilateral && pos.x !== 100) items.push({ p, x: 200 - pos.x, y: pos.y, label: false });
    }));
    // 經絡示意連線
    if (acu.meridian && !["EX", "EAR"].includes(acu.meridian)) {
      const g = pts.filter((p) => p.meridian === acu.meridian).map((p) => positions(p, v)[0]).filter((q) => q.view !== "sole").sort((a, b) => a.y - b.y);
      const sides = bilateral ? [(x) => Math.min(x, 200 - x), (x) => Math.max(x, 200 - x)] : [(x) => x];
      if (g.length > 1) sides.forEach((f) => {
        html += `<polyline class="mline" stroke="${MER[acu.meridian].color}" points="${g.map((q) => f(q.x) + "," + q.y).join(" ")}"/>`;
      });
    }
    items.forEach(({ p, x, y, label }) => {
      const c = MER[p.meridian].color;
      const dim = acu.meridian && p.meridian !== acu.meridian;
      const right = p.lside ? p.lside === "r" : x >= 100;
      const lx = right ? x + 8 : x - 8;
      html += `<g class="apt${acu.selected === p.id ? " selected" : ""}${dim ? " dim" : ""}" data-id="${p.id}" tabindex="${label ? 0 : -1}" role="button" aria-label="${esc(p.name)}">
        <circle class="hit" cx="${x}" cy="${y}" r="10"/>
        <circle class="ring" cx="${x}" cy="${y}" r="8.5" stroke="${c}"/>
        <circle class="adot" cx="${x}" cy="${y}" r="5" fill="${c}"/>
        ${label ? `<text class="apt-label" x="${lx}" y="${y + 2.3 + (p.ly || 0)}" text-anchor="${right ? "start" : "end"}" fill="${c}">${esc(p.name)}</text>` : ""}
      </g>`;
    });
    const svg = $("#acuFigure");
    svg.innerHTML = html;
    $$(".apt", svg).forEach((g) => {
      g.addEventListener("click", () => selectAcu(g.dataset.id));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectAcu(g.dataset.id); } });
    });
    $("#acuList").innerHTML = pts.filter((p) => !acu.meridian || p.meridian === acu.meridian).map((p) =>
      `<li><button data-id="${p.id}" class="${acu.selected === p.id ? "active" : ""}"><span class="num" style="background:${MER[p.meridian].color}">穴</span>${esc(p.name)}<span class="muted" style="margin-left:6px;font-size:.8rem">${esc(MER[p.meridian].short)}</span></button></li>`).join("")
      || "<li class='muted'>此面沒有這條經絡的穴位</li>";
    $$("#acuList button").forEach((b) => b.addEventListener("click", () => selectAcu(b.dataset.id)));
  }

  function renderAcuDetail(p) {
    const m = MER[p.meridian];
    const pains = p.pains.map((id) => P.find((x) => x.id === id)).filter(Boolean);
    const body = $("#acuDetailBody");
    body.innerHTML = `
      <h2>${esc(p.name)}<span class="acu-code" style="background:${m.color}">${esc(p.code)}</span></h2>
      <p class="area">${esc(m.name)}｜${esc([p.view, ...(p.also || []).map((a) => a.view)].filter((x, i, arr) => arr.indexOf(x) === i).map((x) => VIEW_NAME[x]).join("、"))}${p.x !== 100 ? "｜左右各一" : ""}</p>
      <h3>取穴位置</h3>
      <p style="margin:0">${esc(p.location)}</p>
      <h3>傳統保健用途</h3>
      <ul>${p.uses.map((u) => `<li>${esc(u)}</li>`).join("")}</ul>
      <h3>按摩方法</h3>
      <div class="stretch">${esc(p.method)}</div>
      ${pains.length ? `<h3>相關痛點</h3><div class="chips">${pains.map((x) => `<button class="chip" data-point="${x.id}">${esc(x.title)}</button>`).join("")}</div>` : ""}
      <div class="caution"><strong>注意</strong><br>${esc(p.caution || (p.meridian === "EAR" ? "耳朵有傷口、凍瘡或發炎時不要按；孕婦使用耳穴請先諮詢中醫師。力道以微痛、微熱為準。" : "") || "力道以舒服的痠脹感為準；若按壓後疼痛加劇或出現麻木，請停止並就醫。")}</div>`;
    bindPointChips(body);
  }

  function selectAcu(id, open = true) {
    const p = A.find((a) => a.id === id);
    if (!p) return;
    const v = positions(p, acu.view).length ? acu.view : tabOf(p.view);
    if (acu.view !== v) setAcuView(v, false);
    if (acu.meridian && acu.meridian !== p.meridian) { acu.meridian = ""; renderMeridianChips(); }
    acu.selected = id;
    renderAcuFigure();
    renderAcuDetail(p);
    history.replaceState(null, "", "#acu=" + id);
    if (open) openSheet($("#acuDetail"));
  }

  function setAcuView(v, rerender = true) {
    acu.view = v;
    acu.selected = null;
    $$(".atab").forEach((b) => b.classList.toggle("active", b.dataset.aview === v));
    $("#acuDetailBody").innerHTML = `<div class="empty"><h2>請選擇穴位</h2><p>點選人形圖上的穴位，或從下方清單選擇；也可以先選一條經絡。</p></div>`;
    if (rerender) renderAcuFigure();
  }
  $$(".atab").forEach((b) => b.addEventListener("click", () => setAcuView(b.dataset.aview)));

  // ---------- 穴位對照表 ----------
  const VIEW_ORDER = ["front", "back", "side", "sole", "hand", "ear"];
  const painName = (id) => { const q = P.find((x) => x.id === id); return q ? q.title : id; };
  const cautionOf = (p) => p.caution || (p.meridian === "EAR" ? "耳朵有傷口、凍瘡或發炎時不要按；孕婦請先諮詢中醫師。" : "");
  const viewsOf = (p) => [p.view, ...(p.also || []).map((a) => a.view)].filter((x, i, a) => a.indexOf(x) === i);
  function tableRows() {
    const q = $("#tblSearch").value.trim().toLowerCase();
    const r = $("#tblRegion").value, m = $("#tblMeridian").value;
    return A.filter((p) => (!r || viewsOf(p).includes(r)) && (!m || p.meridian === m) &&
      (!q || [p.name, p.code, MER[p.meridian].name, p.location, p.uses.join(" "), p.method].join(" ").toLowerCase().includes(q)))
      .sort((a, b) => VIEW_ORDER.indexOf(a.view) - VIEW_ORDER.indexOf(b.view));
  }
  function rowData(p) {
    return [p.name, p.code, MER[p.meridian].name, viewsOf(p).map((v) => VIEW_NAME[v]).join("、"), p.location,
      p.uses.join("、"), p.method, cautionOf(p), (p.pains || []).map(painName).join("、")];
  }
  function renderAcuTable() {
    const rows = tableRows();
    const heads = ["穴名", "代碼", "經絡", "部位", "取穴位置", "傳統用途", "按摩方法", "注意事項", "相關痛點"];
    $("#tblCount").textContent = `共 ${rows.length} 個穴位（全部 ${A.length} 個）`;
    $("#acuTable tbody").innerHTML = rows.map((p) => {
      const d = rowData(p);
      return `<tr>${d.map((c, i) => i === 0
        ? `<td data-h="${heads[i]}" class="t-name"><a href="#acu=${p.id}" data-goacu="${p.id}" style="border-color:${MER[p.meridian].color}">${esc(c)}</a></td>`
        : i === 2 ? `<td data-h="${heads[i]}"><span class="mdot" style="background:${MER[p.meridian].color}"></span>${esc(c)}</td>`
        : `<td data-h="${heads[i]}">${esc(c) || "—"}</td>`).join("")}</tr>`;
    }).join("") || `<tr><td colspan="9">找不到符合的穴位</td></tr>`;
  }
  function setAcuMode(mode) {
    $$(".amode").forEach((b) => b.classList.toggle("active", b.dataset.amode === mode));
    $("#acuDiagram").hidden = mode !== "diagram";
    $("#acuTableWrap").hidden = mode !== "table";
    if (mode === "table") renderAcuTable();
  }
  $("#tblMeridian").insertAdjacentHTML("beforeend", Object.keys(MER).map((k) => `<option value="${k}">${esc(MER[k].name)}</option>`).join(""));
  ["#tblSearch", "#tblRegion", "#tblMeridian"].forEach((sel) => $(sel).addEventListener("input", renderAcuTable));
  $$(".amode").forEach((b) => b.addEventListener("click", () => setAcuMode(b.dataset.amode)));
  $("#acuTable").addEventListener("click", (e) => {
    const a = e.target.closest("[data-goacu]");
    if (!a) return;
    e.preventDefault();
    setAcuMode("diagram");
    selectAcu(a.dataset.goacu);
    $("#acuFigure").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#tblCsv").addEventListener("click", () => {
    const heads = ["穴名", "代碼", "經絡", "部位", "取穴位置", "傳統用途", "按摩方法", "注意事項", "相關痛點"];
    const csv = [heads, ...tableRows().map(rowData)].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "穴位對照表.csv"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $("#tblPrint").addEventListener("click", () => window.print());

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
  renderMeridianChips();
  renderAcuFigure();
  applyLayout();
  const hp = location.hash.match(/point=([\w-]+)/);
  const hm = location.hash.match(/muscle=([\w-]+)/);
  const ha = location.hash.match(/acu=([\w-]+)/);
  if (ha) { setPage("acu"); selectAcu(ha[1]); }
  else if (/table/.test(location.hash)) { setPage("acu"); setAcuMode("table"); }
  else if (hp) selectPoint(hp[1]);
  else if (hm) { setPage("muscles"); selectMuscle(hm[1]); }
})();

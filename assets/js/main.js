(function () {
  "use strict";

  const CFG = window.QH_CONFIG;
  const I18N = window.QH_I18N;
  const DATA = window.QH_DATA;

  const ICONS = {
    pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    arxiv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    bibtex: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/></svg>',
  };

  function getInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("lang");
    if (q === "zh" || q === "en") return q;
    try {
      const saved = localStorage.getItem("qh_lang");
      if (saved === "zh" || saved === "en") return saved;
    } catch (_e) {}
    return CFG.defaultLang === "zh" ? "zh" : "en";
  }

  let lang = getInitialLang();
  let chapterButtons = [];

  function T(path) {
    return path.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), I18N[lang]);
  }

  function el(tag, attrs, html) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => {
        if (v !== undefined && v !== null) node.setAttribute(k, String(v));
      });
    }
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function fmt(v, digits) {
    if (v === null || v === undefined || Number.isNaN(v)) return "—";
    return Number(v).toFixed(digits);
  }

  function applyTextBindings() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    const toggle = document.getElementById("lang-toggle");
    toggle.textContent = I18N[lang].langToggle;
    toggle.setAttribute("aria-label", I18N[lang].langToggleAria);

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const val = T(node.getAttribute("data-i18n"));
      if (val !== undefined) node.textContent = val;
    });
    document.querySelectorAll("[data-i18n-html]").forEach((node) => {
      const val = T(node.getAttribute("data-i18n-html"));
      if (val !== undefined) node.innerHTML = val;
    });
  }

  function renderActionPills() {
    const wrap = document.getElementById("action-pills");
    wrap.innerHTML = "";
    const p = I18N[lang].pills;
    const l = CFG.links;
    const specs = [
      { label: p.arxiv, href: l.arxivUrl, icon: ICONS.arxiv, external: true },
      { label: p.code, href: l.codeUrl, icon: ICONS.code, external: true },
      { label: p.cite, href: l.citeAnchor, icon: ICONS.bibtex, external: false },
    ];
    specs.forEach((s) => {
      if (s.href) {
        const attrs = { class: "action-pill", href: s.href };
        if (s.external) {
          attrs.target = "_blank";
          attrs.rel = "noopener noreferrer";
        }
        wrap.appendChild(el("a", attrs, s.icon + "<span>" + s.label + "</span>"));
      } else {
        wrap.appendChild(
          el(
            "span",
            { class: "action-pill is-placeholder", title: s.label + " — " + p.soon, "aria-disabled": "true" },
            s.icon + "<span>" + s.label + " (" + p.soon + ")</span>"
          )
        );
      }
    });
  }

  function renderStats() {
    const grid = document.getElementById("stat-grid");
    grid.innerHTML = "";
    I18N[lang].abstract.stats.forEach((s) => {
      const card = el("div", { class: "stat-card" });
      card.appendChild(
        el("div", { class: "stat-value" }, s.val + (s.unit ? '<span class="stat-unit">' + s.unit + "</span>" : ""))
      );
      card.appendChild(el("div", { class: "stat-label" }, s.label));
      card.appendChild(el("div", { class: "stat-note" }, s.note));
      grid.appendChild(card);
    });
  }

  function renderScopeFlash() {
    const wrap = document.getElementById("hero-scope-flash");
    if (!wrap) return;
    wrap.classList.remove("is-playing");
    wrap.innerHTML = "";
    I18N[lang].abstract.scale.forEach((s, idx) => {
      if (idx > 0) {
        wrap.appendChild(el("span", { class: "scope-sep", "aria-hidden": "true" }, "·"));
      }
      const item = el("span", { class: "scope-flash-item" });
      item.style.animationDelay = (idx * 0.1).toFixed(2) + "s";
      item.innerHTML = '<strong class="scope-num">' + s.val + "</strong> " + s.label;
      wrap.appendChild(item);
    });
    // Trigger one-shot fleeting reveal cleanly without layout shift
    void wrap.offsetWidth;
    wrap.classList.add("is-playing");
  }

  function renderOralChapters() {
    const video = document.getElementById("oral-player");
    const bar = document.getElementById("chapter-bar");
    bar.innerHTML = "";
    const labels = I18N[lang].video.chapters;

    chapterButtons = DATA.chapters.map((ch) => {
      const lbl = labels[ch.id] || ch.label;
      const btn = el(
        "button",
        { type: "button", class: "chapter-pill", "data-time": ch.time },
        '<span class="ch-time">' + ch.display + "</span><span>" + lbl + "</span>"
      );
      btn.addEventListener("click", () => {
        video.currentTime = ch.time;
        video.play().catch(() => {});
        highlightChapter(ch.time);
      });
      bar.appendChild(btn);
      return { ch, btn };
    });
    highlightChapter(video.currentTime || 0);
  }

  function highlightChapter(t) {
    let activeIdx = 0;
    for (let i = 0; i < chapterButtons.length; i++) {
      if (t + 0.4 >= chapterButtons[i].ch.time) activeIdx = i;
    }
    chapterButtons.forEach((item, idx) => item.btn.classList.toggle("is-active", idx === activeIdx));
  }

  function initTabs() {
    const tabs = Array.from(document.querySelectorAll(".tab-btn"));
    const panels = Array.from(document.querySelectorAll(".tab-panel"));
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        tabs.forEach((t) => {
          const active = t === btn;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        panels.forEach((p) => {
          const active = p.id === "panel-" + target;
          p.classList.toggle("is-active", active);
          p.hidden = !active;
        });
      });
    });
  }

  function renderSimResults() {
    const macro = DATA.sim.macro;
    const settings = macro.settings;
    const th = I18N[lang].results.th;

    const items = [
      { label: lang === "zh" ? "宏平均 Overall" : "Overall Macro Avg", u: macro.U.direct_regret_pp, s2: macro.S2.direct_regret_pp, r: macro.Random.direct_regret_pp },
      { label: "RoboDojo (All)", u: settings[0].U.direct_regret_pp, s2: settings[0].S2.direct_regret_pp, r: settings[0].Random.direct_regret_pp },
      { label: "RoboTwin (Clean)", u: settings[1].U.direct_regret_pp, s2: settings[1].S2.direct_regret_pp, r: settings[1].Random.direct_regret_pp },
      { label: "RoboTwin (Rand.)", u: settings[2].U.direct_regret_pp, s2: settings[2].S2.direct_regret_pp, r: settings[2].Random.direct_regret_pp },
      { label: "RoboCasa365", u: settings[7].U.direct_regret_pp, s2: settings[7].S2.direct_regret_pp, r: settings[7].Random.direct_regret_pp },
      { label: "Coliseum (Inst.)", u: settings[3].U.direct_regret_pp, s2: settings[3].S2.direct_regret_pp, r: settings[3].Random.direct_regret_pp },
      { label: "Coliseum (Manip.)", u: settings[4].U.direct_regret_pp, s2: settings[4].S2.direct_regret_pp, r: settings[4].Random.direct_regret_pp },
      { label: "Coliseum (Spatial)", u: settings[5].U.direct_regret_pp, s2: settings[5].S2.direct_regret_pp, r: settings[5].Random.direct_regret_pp },
      { label: "Coliseum (Robust.)", u: settings[6].U.direct_regret_pp, s2: settings[6].S2.direct_regret_pp, r: settings[6].Random.direct_regret_pp },
    ];

    const W = 900, L = 165, R = 48, T = 44, rowH = 32, maxVal = 45;
    const H = T + items.length * rowH + 34;
    const x = (val) => L + (val / maxVal) * (W - L - R);

    let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" style="width:100%;height:auto">';
    svg += '<text x="10" y="22" font-size="13" font-weight="700" fill="#1f2429">' + I18N[lang].results.simChartTitle + "</text>";
    svg += '<g font-size="11.5" fill="#363636">';
    svg += '<rect x="590" y="12" width="11" height="11" rx="2" fill="#0f766e"/><text x="606" y="22">QH Align (U)</text>';
    svg += '<rect x="698" y="12" width="11" height="11" rx="2" fill="#64748b"/><text x="714" y="22">S\u00b2</text>';
    svg += '<rect x="752" y="12" width="11" height="11" rx="2" fill="#cbd5e1"/><text x="768" y="22">' + (lang === "zh" ? "随机" : "Random") + "</text>";
    svg += "</g>";

    [0, 10, 20, 30, 40].forEach((tick) => {
      const tx = x(tick);
      svg += '<line x1="' + tx + '" y1="' + T + '" x2="' + tx + '" y2="' + (T + items.length * rowH) + '" stroke="#e5e7eb" stroke-dasharray="3 3"/>';
      svg += '<text x="' + tx + '" y="' + (H - 12) + '" font-size="11" text-anchor="middle" fill="#5f6873">' + tick + " pp</text>";
    });

    items.forEach((d, i) => {
      const y0 = T + i * rowH;
      const isMacro = i === 0;
      if (isMacro) svg += '<rect x="0" y="' + y0 + '" width="' + W + '" height="' + rowH + '" fill="#f8fafc"/>';
      svg += '<text x="' + (L - 10) + '" y="' + (y0 + 20) + '" font-size="11.5" text-anchor="end" font-weight="' + (isMacro ? "700" : "400") + '" fill="#1f2429">' + d.label + "</text>";
      svg += '<rect x="' + L + '" y="' + (y0 + 5) + '" width="' + Math.max(1.5, x(d.r) - L) + '" height="6" rx="2" fill="#cbd5e1"/>';
      svg += '<rect x="' + L + '" y="' + (y0 + 13) + '" width="' + Math.max(1.5, x(d.s2) - L) + '" height="6" rx="2" fill="#64748b"/>';
      const uW = Math.max(2, x(d.u) - L);
      svg += '<rect x="' + L + '" y="' + (y0 + 21) + '" width="' + uW + '" height="6" rx="2" fill="#0f766e"/>';
      svg += '<text x="' + (L + uW + 6) + '" y="' + (y0 + 27) + '" font-size="10.5" font-weight="700" fill="#0f766e">' + fmt(d.u, 2) + "</text>";
    });
    svg += "</svg>";
    document.getElementById("sim-chart").innerHTML = svg;

    let html = '<table class="data-table"><thead><tr>';
    html += '<th class="left">' + th.benchmark + '</th><th class="left">' + th.setting + "</th>";
    html += "<th>" + th.uRho + "</th><th>" + th.s2Rho + "</th>";
    html += "<th>" + th.uRbo + "</th><th>" + th.s2Rbo + "</th>";
    html += "<th>" + th.uRegret + "</th><th>" + th.s2Regret + "</th><th>" + th.randRegret + "</th>";
    html += "<th>" + th.uTop2Excl + "</th></tr></thead><tbody>";

    settings.forEach((row) => {
      html += "<tr>";
      html += '<td class="left">' + row.benchmark + '</td><td class="left">' + row.setting + "</td>";
      html += '<td class="cell-best">' + fmt(row.U.rho, 3) + "</td><td>" + fmt(row.S2.rho, 3) + "</td>";
      html += '<td class="cell-best">' + fmt(row.U.rbo, 3) + "</td><td>" + fmt(row.S2.rbo, 3) + "</td>";
      html += '<td class="cell-best">' + fmt(row.U.direct_regret_pp, 2) + "</td><td>" + fmt(row.S2.direct_regret_pp, 2) + "</td><td>" + fmt(row.Random.direct_regret_pp, 2) + "</td>";
      html += "<td>" + fmt(row.U.top_two_exclusion_pp, 2) + "</td></tr>";
    });
    html += '<tr class="row-highlight row-group-top">';
    html += '<td class="left" colspan="2">' + th.macroAvg + "</td>";
    html += "<td>" + fmt(macro.U.rho, 3) + "</td><td>" + fmt(macro.S2.rho, 3) + "</td>";
    html += "<td>" + fmt(macro.U.rbo, 3) + "</td><td>" + fmt(macro.S2.rbo, 3) + "</td>";
    html += "<td>" + fmt(macro.U.direct_regret_pp, 2) + " pp</td><td>" + fmt(macro.S2.direct_regret_pp, 2) + " pp</td><td>" + fmt(macro.Random.direct_regret_pp, 2) + " pp</td>";
    html += "<td>" + fmt(macro.U.top_two_exclusion_pp, 2) + " pp</td></tr>";
    html += "</tbody></table>";
    document.getElementById("sim-table-wrap").innerHTML = html;
  }

  function renderRealPool() {
    const th = I18N[lang].results.th;
    let uHtml = '<table class="data-table"><thead><tr><th class="left">' + th.method + "</th><th>" + th.strictRho + "</th><th>" + th.taskRho + "</th><th>" + th.winFrac + "</th><th>" + th.directR + "</th></tr></thead><tbody>";
    DATA.real.unified.forEach((m) => {
      const hi = m.method.indexOf("Ours") === 0 ? ' class="row-highlight"' : "";
      uHtml += "<tr" + hi + '><td class="left">' + m.method + "</td>";
      uHtml += "<td>" + fmt(m.strict_rho, 3) + "</td>";
      uHtml += "<td>" + fmt(m.task_wise_rho, 3) + "</td>";
      uHtml += "<td>" + fmt(m.win_fraction, 3) + "</td>";
      uHtml += "<td>" + fmt(m.direct_regret_pp, 2) + "</td></tr>";
    });
    uHtml += "</tbody></table>";
    document.getElementById("real-unified-table").innerHTML = uHtml;
  }

  function renderTransferAndMissing() {
    const th = I18N[lang].results.th;
    const sum = DATA.missingExternal.summary;
    const bars = [
      { label: lang === "zh" ? "仅外部榜单" : "External-only", r22: sum["External-only"].R_2_2_pp, excl: sum["External-only"].exclusion_pp, accent: false },
      { label: lang === "zh" ? "外榜 + 随机补全" : "External + random fill", r22: sum["External + random fill"].R_2_2_pp, excl: sum["External + random fill"].exclusion_pp, accent: false },
      { label: lang === "zh" ? "仅 QH Align (U)" : "Target-U-only", r22: sum["Target-U-only"].R_2_2_pp, excl: sum["Target-U-only"].exclusion_pp, accent: true },
      { label: lang === "zh" ? "外榜 + QH Align 补全" : "External + uncovered U", r22: sum["External + uncovered U"].R_2_2_pp, excl: sum["External + uncovered U"].exclusion_pp, accent: true },
    ];
    const W = 880, L = 195, R = 100, T = 44, rowH = 38, maxV = 14;
    const H = T + bars.length * rowH + 34;
    const x = (v) => L + (v / maxV) * (W - L - R);

    let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" style="width:100%;height:auto">';
    svg += '<text x="10" y="22" font-size="13" font-weight="700" fill="#1f2429">' + I18N[lang].results.transferChartTitle + "</text>";
    [0, 3, 6, 9, 12].forEach((tk) => {
      const tx = x(tk);
      svg += '<line x1="' + tx + '" y1="' + T + '" x2="' + tx + '" y2="' + (T + bars.length * rowH) + '" stroke="#e5e7eb" stroke-dasharray="3 3"/>';
      svg += '<text x="' + tx + '" y="' + (H - 12) + '" font-size="11" text-anchor="middle" fill="#5f6873">' + tk + " pp</text>";
    });
    bars.forEach((b, i) => {
      const y0 = T + i * rowH;
      const bw = Math.max(2, x(b.r22) - L);
      const col = b.accent ? "#0f766e" : "#64748b";
      svg += '<text x="' + (L - 10) + '" y="' + (y0 + 23) + '" font-size="12" text-anchor="end" font-weight="' + (b.accent ? "700" : "400") + '" fill="#1f2429">' + b.label + "</text>";
      svg += '<rect x="' + L + '" y="' + (y0 + 9) + '" width="' + bw + '" height="18" rx="3" fill="' + col + '"/>';
      svg += '<text x="' + (L + bw + 8) + '" y="' + (y0 + 22) + '" font-size="11.5" font-weight="700" fill="' + col + '">' + fmt(b.r22, 2) + " pp (" + (lang === "zh" ? "漏选 " : "excl. ") + fmt(b.excl, 2) + ")</text>";
    });
    svg += "</svg>";
    document.getElementById("missing-ext-chart").innerHTML = svg;

    const rows = DATA.sim.transferSummary.rows;
    let html = '<table class="data-table"><thead><tr><th class="left">' + th.direction + "</th><th>" + th.lbRho + "</th><th>" + th.uRho + "</th><th>" + th.lbRegret + "</th><th>" + th.uRegret + "</th><th>" + th.lbExcl + "</th><th>" + th.uTop2Excl + "</th></tr></thead><tbody>";
    rows.forEach((r) => {
      html += '<tr><td class="left">' + r.direction + "</td>";
      html += "<td>" + fmt(r.lb_rho, 2) + '</td><td class="cell-best">' + fmt(r.u_rho, 2) + "</td>";
      html += "<td>" + fmt(r.lb_regret_pp, 2) + '</td><td class="cell-best">' + fmt(r.u_regret_pp, 2) + "</td>";
      html += "<td>" + fmt(r.lb_two_excl_pp, 2) + '</td><td class="cell-best">' + fmt(r.u_two_excl_pp, 2) + "</td></tr>";
    });
    html += "</tbody></table>";
    document.getElementById("transfer-table-wrap").innerHTML = html;
  }

  function renderEfficiency() {
    const th = I18N[lang].results.th;
    const c = DATA.efficiency.cost;
    const costBars = [
      { label: lang === "zh" ? "QH Align 筛查（5 配方）" : "QH Align Screening (5 recipes)", val: c.screening_gpu_h, note: c.screening_gpu_h + " GPU-h (" + c.screening_min + " min)", color: "#0f766e" },
      { label: lang === "zh" ? "Top-2 短名单微调" : "Top-2 Shortlist Adaptation", val: c.top2_shortlist_gpu_h, note: c.top2_shortlist_gpu_h + " GPU-h (\u2212" + c.savings_pct + "%)", color: "#475569" },
      { label: lang === "zh" ? "5 配方全量微调" : "Full 5-Recipe Adaptation", val: c.full_adaptation_gpu_h, note: c.full_adaptation_gpu_h + " GPU-h", color: "#94a3b8" },
    ];
    const W = 880, L = 235, R = 175, T = 44, rowH = 44, maxV = 600;
    const H = T + costBars.length * rowH + 30;
    const x = (v) => L + (v / maxV) * (W - L - R);

    let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" style="width:100%;height:auto">';
    svg += '<text x="10" y="22" font-size="13" font-weight="700" fill="#1f2429">' + I18N[lang].results.effChartTitle + "</text>";
    [0, 150, 300, 450, 600].forEach((tk) => {
      const tx = x(tk);
      svg += '<line x1="' + tx + '" y1="' + T + '" x2="' + tx + '" y2="' + (T + costBars.length * rowH) + '" stroke="#e5e7eb" stroke-dasharray="3 3"/>';
      svg += '<text x="' + tx + '" y="' + (H - 10) + '" font-size="11" text-anchor="middle" fill="#5f6873">' + tk + " h</text>";
    });
    costBars.forEach((b, i) => {
      const y0 = T + i * rowH;
      const bw = Math.max(4, x(b.val) - L);
      svg += '<text x="' + (L - 10) + '" y="' + (y0 + 26) + '" font-size="12" text-anchor="end" fill="#1f2429">' + b.label + "</text>";
      svg += '<rect x="' + L + '" y="' + (y0 + 11) + '" width="' + bw + '" height="20" rx="3" fill="' + b.color + '"/>';
      svg += '<text x="' + (L + bw + 8) + '" y="' + (y0 + 26) + '" font-size="11.5" font-weight="700" fill="' + (i === 0 ? "#0f766e" : "#363636") + '">' + b.note + "</text>";
    });
    svg += "</svg>";
    document.getElementById("cost-chart").innerHTML = svg;

    let html = '<table class="data-table"><thead><tr><th class="left">' + th.init + "</th><th>" + th.initU + "</th><th>" + th.screenS + "</th><th>" + th.trainGpuh + "</th><th>" + th.postSuccess + "</th></tr></thead><tbody>";
    c.per_recipe_s21a.forEach((r, idx) => {
      const hi = idx < 2 ? ' class="row-highlight"' : "";
      html += "<tr" + hi + '><td class="left">' + r.initialization + "</td>";
      html += "<td>" + fmt(r.initial_u, 5) + "</td>";
      html += "<td>" + fmt(r.screening_s, 1) + " s</td>";
      html += "<td>" + fmt(r.training_gpu_h, 2) + "</td>";
      html += "<td>" + r.post_training_success + "</td></tr>";
    });
    html += "</tbody></table>";
    document.getElementById("per-recipe-table").innerHTML = html;
  }

  function renderFR3Spotlight() {
    const f = I18N[lang].fr3;
    const th = I18N[lang].results.th;

    // 4 contrast callout cards
    const hlWrap = document.getElementById("fr3-highlights");
    hlWrap.innerHTML = "";
    f.highlights.forEach((h, i) => {
      const card = el("div", { class: "hl-card" + (i === 3 ? " is-winner" : "") });
      card.appendChild(el("div", { class: "hl-tag" }, h.tag));
      card.appendChild(el("div", { class: "hl-val" }, h.val));
      card.appendChild(el("p", { class: "hl-desc" }, h.desc));
      hlWrap.appendChild(card);
    });

    // Dedicated 3-panel SVG chart: shared-VLM GR00T N1.7 subgroup (LIBERO, 3B, Fractal, Bridge)
    const g = DATA.real.fr3Groot5;
    const shared = g.models
      .filter((m) => m.shared_vlm)
      .slice()
      .sort((a, b) => b.mixed_u - a.mixed_u);

    const W = 940, H = 262;
    const rowY = (i) => 92 + i * 38;
    const p1x = 135, p1w = 215; // QH Align U (zoomed 0.970 .. 0.980)
    const p2x = 408, p2w = 180; // S² (0.760 .. 0.774 showing flat tie at 0.76662)
    const p3x = 648, p3w = 215; // Closed-loop success (35 .. 52)

    let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" style="width:100%;height:auto">';
    svg += '<text x="16" y="26" font-size="14" font-weight="700" fill="#1f2429">' + f.chartTitle + "</text>";
    svg += '<text x="16" y="45" font-size="11.5" fill="#5f6873">' + f.chartSub + "</text>";

    // Panel headers
    svg += '<text x="' + (p1x + p1w / 2) + '" y="74" font-size="12" font-weight="700" text-anchor="middle" fill="#0f766e">QH Align (U) · ' + (lang === "zh" ? "拉开梯度" : "Clear Gradient") + "</text>";
    svg += '<text x="' + (p2x + p2w / 2) + '" y="74" font-size="12" font-weight="700" text-anchor="middle" fill="#b45309">S\u00b2 · ' + (lang === "zh" ? "四者并列失明" : "4-Way Tie") + "</text>";
    svg += '<text x="' + (p3x + p3w / 2) + '" y="74" font-size="12" font-weight="700" text-anchor="middle" fill="#1f2429">' + (lang === "zh" ? "真机闭环成功率 (/50)" : "Real-Robot Success (/50)") + "</text>";

    // Panel backgrounds
    svg += '<rect x="' + p1x + '" y="82" width="' + p1w + '" height="154" rx="4" fill="#f0fdfa" stroke="#ccfbf1"/>';
    svg += '<rect x="' + p2x + '" y="82" width="' + p2w + '" height="154" rx="4" fill="#fffbeb" stroke="#fde68a"/>';
    svg += '<rect x="' + p3x + '" y="82" width="' + p3w + '" height="154" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>';

    // Flat S² dashed tie line
    const s2TieX = p2x + ((0.76662 - 0.760) / (0.774 - 0.760)) * p2w;
    svg += '<line x1="' + s2TieX + '" y1="86" x2="' + s2TieX + '" y2="232" stroke="#d97706" stroke-width="2" stroke-dasharray="5 3"/>';
    svg += '<text x="' + s2TieX + '" y="249" font-size="10.5" font-weight="700" text-anchor="middle" fill="#b45309">' + f.s2TieLabel + " = 0.76662</text>";

    shared.forEach((m, i) => {
      const cy = rowY(i) + 12;
      const lbl = m.initialization;
      svg += '<text x="' + (p1x - 12) + '" y="' + (cy + 4) + '" font-size="12" font-weight="' + (i < 2 ? "700" : "400") + '" text-anchor="end" fill="#1f2429">' + lbl + "</text>";

      // Panel 1: QH Align U (0.970 .. 0.980)
      const uFrac = Math.max(0.05, Math.min(1, (m.mixed_u - 0.970) / 0.010));
      const uW = uFrac * (p1w - 58);
      svg += '<rect x="' + (p1x + 8) + '" y="' + (cy - 8) + '" width="' + uW + '" height="16" rx="3" fill="' + (i < 2 ? "#0f766e" : "#5eead4") + '"/>';
      svg += '<text x="' + (p1x + 14 + uW) + '" y="' + (cy + 4) + '" font-size="10.5" font-weight="700" fill="#0f766e">' + fmt(m.mixed_u, 4) + "</text>";

      // Panel 2: S² identical dots on tie line
      svg += '<circle cx="' + s2TieX + '" cy="' + cy + '" r="6" fill="#d97706" stroke="#ffffff" stroke-width="1.5"/>';

      // Panel 3: Real-robot closed-loop success (0..50 scaled visually on 35..52 for crisp comparison)
      const sFrac = Math.max(0.06, Math.min(1, (m.terminal_success - 38) / 13));
      const sW = sFrac * (p3w - 58);
      svg += '<rect x="' + (p3x + 8) + '" y="' + (cy - 8) + '" width="' + sW + '" height="16" rx="3" fill="' + (m.terminal_success >= 49 ? "#1f2429" : "#94a3b8") + '"/>';
      svg += '<text x="' + (p3x + 14 + sW) + '" y="' + (cy + 4) + '" font-size="10.5" font-weight="700" fill="#1f2429">' + m.terminal_success + "/50</text>";
    });

    svg += '<text x="' + (p1x + 8) + '" y="249" font-size="10.5" fill="#5f6873">0.970</text>';
    svg += '<text x="' + (p1x + p1w - 8) + '" y="249" font-size="10.5" text-anchor="end" fill="#5f6873">0.980</text>';
    svg += '<text x="' + (p3x + 8) + '" y="249" font-size="10.5" fill="#5f6873">38</text>';
    svg += '<text x="' + (p3x + p3w - 8) + '" y="249" font-size="10.5" text-anchor="end" fill="#5f6873">50</text>';
    svg += "</svg>";
    document.getElementById("fr3-svg-chart").innerHTML = svg;

    // Complete 5-recipe table
    const sorted = g.models.slice().sort((a, b) => b.mixed_u - a.mixed_u);
    let html = '<table class="data-table"><thead><tr>';
    html += '<th class="left">' + th.recipe + "</th><th>" + th.qhScore + "</th><th>" + th.s2Score + "</th><th>" + th.offRmse + "</th><th>" + th.trkRmse + "</th><th>" + th.success + "</th></tr></thead><tbody>";
    sorted.forEach((m) => {
      const hi = m.terminal_success >= 49 && m.shared_vlm ? ' class="row-highlight"' : "";
      const s2Cls = m.shared_vlm ? "cell-tie" : "";
      html += "<tr" + hi + '><td class="left">' + m.initialization + (m.shared_vlm ? "" : "*") + "</td>";
      html += '<td class="cell-best">' + fmt(m.mixed_u, 4) + "</td>";
      html += '<td class="' + s2Cls + '">' + fmt(m.S2, 5) + "</td>";
      html += "<td>" + fmt(m.offline_rmse_mm, 2) + "</td>";
      html += "<td>" + fmt(m.tracking_rmse_mm, 2) + "</td>";
      html += "<td>" + m.terminal_success + "/" + m.trials + "</td></tr>";
    });
    html += "</tbody></table>";
    html += '<p class="caption-note" style="padding:10px 12px;margin:0">' + f.footnote + "</p>";
    document.getElementById("fr3-full-table").innerHTML = html;
  }

  function renderAtlas() {
    const container = document.getElementById("atlas-container");
    if (!container || container.childElementCount > 0 || !DATA.atlasGroups) return;
    DATA.atlasGroups.forEach((g) => {
      const section = el("div", { class: "atlas-group" });
      section.appendChild(el("h4", null, g.name));
      const grid = el("div", { class: "atlas-grid" });
      g.items.forEach((it) => {
        const fig = el("figure", { class: "atlas-item" });
        fig.appendChild(el("img", { src: it.src, alt: g.name + ": " + it.label, loading: "lazy", width: 360, height: 270 }));
        fig.appendChild(el("figcaption", null, it.label));
        grid.appendChild(fig);
      });
      section.appendChild(grid);
      container.appendChild(section);
    });
  }

  function initBibtex() {
    const code = document.getElementById("bibtex-code");
    const btn = document.getElementById("copy-bibtex");
    code.textContent = CFG.bibtex;
    btn.addEventListener("click", () => {
      const text = CFG.bibtex;
      const done = () => {
        btn.textContent = I18N[lang].bibtex.copied;
        btn.classList.add("is-copied");
        setTimeout(() => {
          btn.textContent = I18N[lang].bibtex.copy;
          btn.classList.remove("is-copied");
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
      } else {
        fallbackCopy(text, done);
      }
    });
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      onDone();
    } finally {
      document.body.removeChild(ta);
    }
  }

  function renderAll() {
    applyTextBindings();
    renderActionPills();
    renderScopeFlash();
    renderStats();
    renderOralChapters();
    renderSimResults();
    renderRealPool();
    renderTransferAndMissing();
    renderEfficiency();
    renderFR3Spotlight();
  }

  document.getElementById("lang-toggle").addEventListener("click", () => {
    lang = lang === "en" ? "zh" : "en";
    try {
      localStorage.setItem("qh_lang", lang);
    } catch (_e) {}
    renderAll();
  });

  document.getElementById("oral-player").addEventListener("timeupdate", (e) => {
    highlightChapter(e.target.currentTime || 0);
  });

  initTabs();
  renderAtlas();
  initBibtex();
  renderAll();
})();

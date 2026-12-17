/* DONATEWISE — application logic (vanilla JS, no build step, no server). */
(function () {
  "use strict";

  const D = window.DW_DATA;
  const app = document.getElementById("app");
  const STORE_KEY = "donatewise.v1";

  /* ------------------------------------------------------------------ *
   * State (stored only on this device; no personal data)
   * ------------------------------------------------------------------ */
  const defaults = () => ({
    cause: null, subs: [], budget: 50, budgetSet: false,
    viewed: [], verif: [], calc: [], links: [],
    plan: {}, badges: [], recsSeen: false
  });
  let S;
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(STORE_KEY) || "{}")); }
  catch (e) { S = defaults(); }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }
  function addUnique(list, v) { if (!S[list].includes(v)) { S[list].push(v); save(); return true; } return false; }

  /* ------------------------------------------------------------------ *
   * Telegram Mini App integration
   * ------------------------------------------------------------------ */
  const TG = (window.Telegram && window.Telegram.WebApp) || null;
  // Real Telegram clients always pass non-empty initData; outside Telegram the SDK leaves it empty.
  const inTelegram = !!(TG && typeof TG.initData === "string" && TG.initData.length > 0);
  let mainButtonHandler = null;
  if (inTelegram) {
    document.body.classList.add("tg");
    try {
      TG.ready();
      TG.expand();
      if (TG.setHeaderColor) TG.setHeaderColor("#f8f5ec");
      if (TG.setBackgroundColor) TG.setBackgroundColor("#f8f5ec");
      if (TG.disableVerticalSwipes) TG.disableVerticalSwipes();
      TG.BackButton.onClick(() => { history.length > 1 ? history.back() : go("#/"); });
      TG.MainButton.onClick(() => { if (mainButtonHandler) mainButtonHandler(); });
    } catch (e) { /* older clients */ }
  }
  function haptic(type) {
    if (inTelegram && TG.HapticFeedback) {
      try { type === "success" ? TG.HapticFeedback.notificationOccurred("success") : TG.HapticFeedback.selectionChanged(); } catch (e) {}
    }
  }
  function setMainButton(text, handler, enabled) {
    if (!inTelegram) return;
    mainButtonHandler = handler;
    const mb = TG.MainButton;
    if (!text) { mb.hide(); mainButtonHandler = null; return; }
    mb.setParams({ text: text, color: "#1f3d2b", text_color: "#f8f5ec", is_visible: true, is_active: enabled !== false });
  }
  function openExternal(url) {
    if (inTelegram && TG.openLink) { TG.openLink(url); return true; }
    return false;
  }

  /* ------------------------------------------------------------------ *
   * Helpers
   * ------------------------------------------------------------------ */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtMoney = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const fmtNum = (n) => n >= 100 ? Math.round(n).toLocaleString("en-US") : (Math.round(n * 10) / 10).toLocaleString("en-US");
  const byId = (id) => D.charities.find((c) => c.id === id);
  const catById = (id) => D.categories.find((c) => c.id === id);
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }

  function imgUrl(url, w) {
    if (!url) return "";
    if (url.indexOf("images.unsplash.com") !== -1) {
      const base = url.split("?")[0];
      return base + "?w=" + w + "&q=75&auto=format&fit=crop";
    }
    return url;
  }
  function img(image, w, extra) {
    if (!image) return "";
    return '<img src="' + esc(imgUrl(image.url, w)) + '" alt="' + esc(image.alt || "") + '" loading="lazy" decoding="async" onerror="this.style.visibility=\'hidden\'"' + (extra || "") + ">";
  }

  const ICONS = {
    arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    left: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    ext: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    chev: '<svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    doc: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
    globe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
    heart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    spark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></svg>',
    coins: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7"/><path d="M9 15v2c0 1.7 2.7 3 6 3s6-1.3 6-3v-5c0-1.7-2.7-3-6-3"/></svg>',
    info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    trash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.7-3.6 3.3-5.5 6.5-5.5s5.8 1.9 6.5 5.5"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .8 3.1 2.6 3.5 5.2"/></svg>',
    target: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>'
  };
  const BADGE_ICONS = {
    paw: '<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><ellipse cx="7" cy="9" rx="1.9" ry="2.5"/><ellipse cx="17" cy="9" rx="1.9" ry="2.5"/><ellipse cx="10.2" cy="5.6" rx="1.8" ry="2.4"/><ellipse cx="13.8" cy="5.6" rx="1.8" ry="2.4"/><path d="M12 11.5c-3 0-5.5 3.6-5.5 5.7 0 1.6 1.3 2.3 2.7 2.3 1.2 0 1.8-.6 2.8-.6s1.6.6 2.8.6c1.4 0 2.7-.7 2.7-2.3 0-2.1-2.5-5.7-5.5-5.7z"/></svg>',
    leaf: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19l8-8"/></svg>',
    cross: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>',
    shield: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    hands: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    compass: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
    calc: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19l5-6 4 3 7-9"/><path d="M15 7h5v5"/></svg>',
    map: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="16" r="3"/></svg>',
    seed: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-8M12 13c0-4 3-7 7-7 0 4-3 7-7 7zM12 15c0-3-2.4-5.5-6-5.5 0 3.3 2.6 5.5 6 5.5z"/></svg>'
  };

  /* ------------------------------------------------------------------ *
   * Gamification: progress + badges (rewards learning, never donation size)
   * ------------------------------------------------------------------ */
  function viewedIn(cat) { return S.viewed.filter((id) => (byId(id) || {}).category === cat).length; }
  function causesCovered() { return D.categories.filter((c) => viewedIn(c.id) > 0).length; }
  const BADGES = [
    { id: "first", name: "First Steps", icon: "seed", desc: "Choose a cause and a budget, then see your recommendations.", prog: () => (S.cause ? 1 : 0) / 3 + (S.budgetSet ? 1 : 0) / 3 + (S.recsSeen ? 1 : 0) / 3 },
    { id: "animal", name: "Animal Advocate", icon: "paw", desc: "Explore two Animal Welfare charity profiles.", prog: () => Math.min(1, viewedIn("animals") / 2) },
    { id: "health", name: "Global Health Supporter", icon: "cross", desc: "Explore two People & Health charity profiles.", prog: () => Math.min(1, viewedIn("health") / 2) },
    { id: "nature", name: "Nature Protector", icon: "leaf", desc: "Explore both Environment & Nature charity profiles.", prog: () => Math.min(1, viewedIn("environment") / 2) },
    { id: "humanitarian", name: "Humanitarian Ally", icon: "hands", desc: "Explore both Humanitarian Aid charity profiles.", prog: () => Math.min(1, viewedIn("humanitarian") / 2) },
    { id: "transparency", name: "Transparency Champion", icon: "shield", desc: "Open the verification details or financial reports of three charities.", prog: () => Math.min(1, unionCount(S.verif, S.links) / 3) },
    { id: "impact", name: "Impact Thinker", icon: "calc", desc: "Use the impact calculator on three different charities.", prog: () => Math.min(1, S.calc.length / 3) },
    { id: "explorer", name: "Cause Explorer", icon: "compass", desc: "Explore at least one charity in all four causes.", prog: () => causesCovered() / 4 },
    { id: "planner", name: "Thoughtful Planner", icon: "map", desc: "Add two or more charities to your personal giving plan.", prog: () => Math.min(1, Object.keys(S.plan).length / 2) }
  ];
  function unionCount(a, b) { return new Set(a.concat(b)).size; }

  const MILESTONES = [
    { t: "Choose a cause", done: () => !!S.cause },
    { t: "Set your donation budget", done: () => !!S.budgetSet },
    { t: "See your personal recommendations", done: () => !!S.recsSeen },
    { t: "Explore three charity profiles", done: () => S.viewed.length >= 3, part: () => Math.min(1, S.viewed.length / 3) },
    { t: "Check the evidence behind three charities", done: () => unionCount(S.verif, S.links) >= 3, part: () => Math.min(1, unionCount(S.verif, S.links) / 3) },
    { t: "Estimate your impact with the calculator", done: () => S.calc.length >= 1 },
    { t: "Explore all four causes", done: () => causesCovered() >= 4, part: () => causesCovered() / 4 },
    { t: "Build your personal giving plan", done: () => Object.keys(S.plan).length >= 1 }
  ];
  function progressPct() {
    const total = MILESTONES.reduce((sum, m) => sum + (m.done() ? 1 : (m.part ? m.part() : 0)), 0);
    return Math.round((total / MILESTONES.length) * 100);
  }
  function updateProgress() {
    const pct = progressPct();
    const ring = document.getElementById("navRing");
    if (ring) ring.style.strokeDashoffset = String(69.1 * (1 - pct / 100));
    const label = document.getElementById("navPct");
    if (label) label.textContent = pct + "%";
    // award badges
    BADGES.forEach((b) => {
      if (b.prog() >= 0.999 && !S.badges.includes(b.id)) {
        S.badges.push(b.id); save();
        toast(b, "Badge earned");
      }
    });
  }
  function toast(badge, title) {
    haptic("success");
    const wrap = document.getElementById("toasts");
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = '<div class="t-medal">' + (BADGE_ICONS[badge.icon] || "").replace(/width="34" height="34"/, 'width="20" height="20"') + "</div><div>" + esc(title) + ": " + esc(badge.name) + "<small>" + esc(badge.desc) + "</small></div>";
    wrap.appendChild(el);
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 450); }, 3600);
  }
  function note(text) {
    const wrap = document.getElementById("toasts");
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = '<div class="t-medal">' + ICONS.check + "</div><div>" + esc(text) + "</div>";
    wrap.appendChild(el);
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 450); }, 2600);
  }

  /* ------------------------------------------------------------------ *
   * Recommendation engine (deterministic, explainable, client-side)
   * ------------------------------------------------------------------ */
  function recommend(cause, subs, budget) {
    const scored = D.charities.map((c) => {
      let score = 0; const reasons = [];
      if (c.category === cause) { score += 100; reasons.push("works directly on " + catById(cause).name); }
      const matched = (subs || []).filter((s) => c.tags.includes(s));
      if (matched.length) {
        score += 30 * matched.length;
        const names = matched.map((s) => subName(s)).join(" and ");
        reasons.push("focuses on " + names.toLowerCase());
      }
      // related-cause bridge: tags shared across categories (e.g. wildlife ↔ biodiversity)
      if (c.category !== cause) {
        const br = D.bridges[cause] || { tags: [] };
        const bridge = br.tags.filter((t) => c.tags.includes(t));
        if (bridge.length) { score += 20 + 10 * bridge.length + (c.tags.includes("advocacy") ? 2 : 0); reasons.push("a related cause: " + br.reason); }
      }
      // strength of independent evidence
      score += c.evidenceScore * 6;
      if (c.evidenceScore >= 3) reasons.push(c.evidenceLabel);
      // budget fit: charities with a published per-dollar estimate let small gifts be expressed concretely
      if (c.impact && c.impact.mode === "rate" && budget < 100) score += 3;
      return { c: c, score: score, reasons: reasons, primary: c.category === cause };
    });
    scored.sort((a, b) => b.score - a.score || a.c.name.localeCompare(b.c.name));
    return scored.filter((s) => s.score > 0).slice(0, 3);
  }
  function subName(id) {
    for (const cat of D.categories) { const s = cat.subs.find((x) => x.id === id); if (s) return s.name; }
    return id;
  }

  /* ------------------------------------------------------------------ *
   * Impact calculator
   * ------------------------------------------------------------------ */
  function impactHTML(c, amount) {
    const im = c.impact;
    if (!im) return "";
    if (im.mode === "rate") {
      const n = amount / im.unitCost;
      let big, sub;
      if (n >= 1) {
        big = "≈ " + fmtNum(n) + " " + (n >= 1.5 ? im.unitPlural : im.unit);
        sub = im.verb;
      } else {
        big = Math.round(n * 100) + "%";
        sub = "of the estimated cost of " + im.oneUnit + " — " + im.verbFraction;
      }
      return '<div class="impact-big">' + esc(big) + "<small>" + esc(sub) + "</small></div>";
    }
    if (im.mode === "perDollar") {
      const n = amount * im.perDollar;
      return '<div class="impact-big">≈ ' + esc(fmtNum(n)) + " " + esc(n >= 1.5 ? im.unitPlural : im.unit) + "<small>" + esc(im.verb) + "</small></div>";
    }
    const list = '<div class="impact-tiers" style="margin-top:12px">' + im.items.map((t) =>
      '<div class="impact-tier on"><span class="tick">' + ICONS.check + "</span><span>" + esc(t) + "</span></div>").join("") + "</div>";
    if (im.mode === "share") {
      const prog = amount * im.pct / 100;
      return '<div class="impact-big">≈ ' + esc(fmtMoney2(prog)) + "<small>of " + esc(fmtMoney(amount)) + " " + esc(im.pctLabel) + ", based on " + esc(im.pctSource) + "</small></div>" +
        '<p class="impact-text" style="margin-top:12px">Program spending includes:</p>' + list;
    }
    // activities: no invented numbers, only describes the kind of work supported
    return '<p class="impact-text">Your ' + esc(fmtMoney(amount)) + " gift. " + esc(im.intro) + "</p>" + list;
  }
  function fmtMoney2(n) { return n < 100 ? "$" + n.toFixed(2) : fmtMoney(n); }
  function impactSentence(c, amount) {
    const im = c.impact;
    if (!im) return "";
    if (im.mode === "rate") return fmtMoney(amount) + " ≈ " + fmtNum(amount / im.unitCost) + " " + im.unitPlural + " (illustrative)";
    if (im.mode === "perDollar") return fmtMoney(amount) + " ≈ " + fmtNum(amount * im.perDollar) + " " + im.unitPlural + " (advocacy estimate)";
    if (im.mode === "share") return "≈ " + fmtMoney2(amount * im.pct / 100) + " of " + fmtMoney(amount) + " " + im.pctLabel + " (organization-wide average)";
    return "Supports " + im.items[0].charAt(0).toLowerCase() + im.items[0].slice(1) + " and more (no per-dollar estimate published)";
  }

  /* ------------------------------------------------------------------ *
   * Shared fragments
   * ------------------------------------------------------------------ */
  function statusTag(c) {
    const indep = c.verifications.filter((v) => v.kind === "independent" && v.status === "recommended");
    if (indep.length) return '<span class="tag verified"><span class="dot"></span>' + esc(indep[0].short) + "</span>";
    const rated = c.verifications.filter((v) => v.kind === "independent" && v.status === "rated");
    if (rated.length) return '<span class="tag listed"><span class="dot"></span>' + esc(rated[0].short) + "</span>";
    return '<span class="tag self"><span class="dot"></span>Self-published reports</span>';
  }
  function extLink(url, label, cls, attrs) {
    return '<a class="' + (cls || "ext") + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer"' + (attrs || "") + ">" + label + "</a>";
  }
  function slider(id, value) {
    return '<input class="range" id="' + id + '" type="range" min="0" max="1000" step="1" value="' + toSlider(value) + '" aria-label="Donation amount in US dollars" aria-valuetext="' + fmtMoney(value) + '">' +
      '<div class="range-scale"><span>$1</span><span>$250</span><span>$1,000</span></div>';
  }
  // Non-linear slider: finer control over small amounts, still covering $1–$1,000.
  function fromSlider(p) {
    p = Number(p) / 1000;
    let v;
    if (p <= 0.5) v = 1 + (p / 0.5) * 99;              // $1 – $100 on the first half
    else if (p <= 0.75) v = 100 + ((p - 0.5) / 0.25) * 150; // $100 – $250
    else v = 250 + ((p - 0.75) / 0.25) * 750;           // $250 – $1,000
    if (v < 20) return Math.round(v);
    if (v < 100) return Math.round(v);
    if (v < 250) return Math.round(v / 5) * 5;
    return Math.round(v / 10) * 10;
  }
  function toSlider(v) {
    let p;
    if (v <= 100) p = ((v - 1) / 99) * 0.5;
    else if (v <= 250) p = 0.5 + ((v - 100) / 150) * 0.25;
    else p = 0.75 + ((v - 250) / 750) * 0.25;
    return Math.round(Math.max(0, Math.min(1, p)) * 1000);
  }
  function paintRange(el) { el.style.setProperty("--p", (el.value / 10) + "%"); }

  function carousel(images, name) {
    const slides = images.map((im, i) =>
      '<figure class="car-slide" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " of " + images.length + '">' +
      '<img src="' + esc(imgUrl(im.url, 1400)) + '" alt="' + esc(im.alt) + '" ' + (i === 0 ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async" onerror="this.style.visibility=\'hidden\'">' +
      "<figcaption>" + esc(im.alt) + (im.credit ? " · Photo: " + esc(im.credit) + (im.url.indexOf("unsplash") !== -1 ? " / Unsplash" : " / Wikimedia Commons") : "") + "</figcaption></figure>"
    ).join("");
    const dots = images.map((_, i) => '<button type="button" aria-label="Show photo ' + (i + 1) + '"' + (i === 0 ? ' class="on"' : "") + "></button>").join("");
    return '<div class="carousel" aria-roledescription="carousel" aria-label="Photos illustrating ' + esc(name) + '\'s cause">' +
      '<div class="car-track" tabindex="0">' + slides + "</div>" +
      '<button class="car-btn prev" type="button" aria-label="Previous photo" disabled>' + ICONS.left + "</button>" +
      '<button class="car-btn next" type="button" aria-label="Next photo">' + ICONS.right + "</button>" +
      '<div class="car-count"><span class="cur-i">1</span> / ' + images.length + "</div>" +
      '<div class="car-dots">' + dots + "</div></div>";
  }
  function wireCarousel(root) {
    const track = $(".car-track", root); if (!track) return;
    const slides = $$(".car-slide", track);
    const dots = $$(".car-dots button", root);
    const prev = $(".car-btn.prev", root), next = $(".car-btn.next", root);
    const cur = $(".cur-i", root);
    let idx = 0;
    const goTo = (i) => { i = Math.max(0, Math.min(slides.length - 1, i)); track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" }); };
    const update = () => {
      const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (i === idx && cur.textContent === String(i + 1)) return;
      idx = i;
      dots.forEach((d, j) => d.classList.toggle("on", j === i));
      prev.disabled = i <= 0; next.disabled = i >= slides.length - 1;
      cur.textContent = String(i + 1);
    };
    let raf;
    track.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    prev.addEventListener("click", () => goTo(idx - 1));
    next.addEventListener("click", () => goTo(idx + 1));
    dots.forEach((d, j) => d.addEventListener("click", () => goTo(j)));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(idx + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goTo(idx - 1); }
    });
    // Mouse drag support for desktop (touch uses native scroll-snap swipe)
    let down = false, startX = 0, startLeft = 0, moved = false;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
      track.style.scrollSnapType = "none"; track.style.cursor = "grabbing";
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX; if (Math.abs(dx) > 4) moved = true;
      track.scrollLeft = startLeft - dx;
    });
    window.addEventListener("pointerup", (e) => {
      if (!down) return; down = false; track.style.cursor = "";
      const dx = e.clientX - startX;
      const target = idx + (dx < -40 ? 1 : dx > 40 ? -1 : 0);
      track.style.scrollSnapType = "";
      goTo(moved ? target : idx);
    });
    track.addEventListener("dragstart", (e) => e.preventDefault());
  }

  function observeReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -40px 0px" });
    els.forEach((e) => io.observe(e));
  }

  /* ------------------------------------------------------------------ *
   * Views
   * ------------------------------------------------------------------ */
  function viewHome() {
    const hero = D.hero[0];
    app.innerHTML =
      '<section class="view">' +
      '<div class="hero"><div class="hero-bg">' + img(hero, 1800, ' fetchpriority="high" loading="eager"') + "</div>" +
      '<div class="hero-content"><span class="eyebrow">DONATEWISE · A smarter way to give</span>' +
      "<h1>Make your money matter.</h1>" +
      "<p>Have you ever wanted to help, but weren't sure which charities you could trust?</p>" +
      "<p>DONATEWISE helps you discover international organizations, understand their work, and explore the evidence behind their transparency and impact.</p>" +
      '<p class="tagline-strong">Find a cause. Discover a charity. Give with confidence.</p>' +
      '<a class="btn btn-primary" href="#/cause" id="startBtn">Find my charity <span class="arrow">→</span></a></div></div>' +
      '<div class="pillars">' +
      pillar(ICONS.shield, "Independent evidence", "See who evaluated each charity, what they reviewed, and the result — linked to the original source.") +
      pillar(ICONS.doc, "Financial transparency", "Go straight to annual reports and audited financial statements published by each organization.") +
      pillar(ICONS.target, "Impact you can picture", "Estimate what your gift could help achieve, using published cost figures and clear caveats.") +
      pillar(ICONS.heart, "Give directly", "Donate on each charity's official page. We never handle your money or your data.") +
      "</div>" +
      '<section class="section reveal"><div class="section-head"><div><span class="eyebrow">How it works</span><h2>Three minutes to a confident gift.</h2></div></div>' +
      '<div class="how-steps">' +
      howStep(1, "Choose a cause", "Animal welfare, global health, nature or humanitarian aid — then narrow down to what moves you.") +
      howStep(2, "Set your budget", "From $1 to $1,000. Your budget shapes the impact estimates you see.") +
      howStep(3, "Meet your matches", "About three well-documented organizations, with the reasons each was recommended.") +
      howStep(4, "Check, then give", "Review evaluations and reports, then donate on the official website.") +
      "</div></section>" +
      '<section class="section reveal"><div class="section-head"><div><span class="eyebrow">The directory</span><h2>Ten international organizations, documented.</h2></div><a class="btn btn-ghost btn-sm" href="#/directory">Browse all <span class="arrow">→</span></a></div>' +
      '<div class="dir-grid">' + D.charities.slice(0, 3).map(dirCard).join("") + "</div></section>" +
      '<section class="statement reveal"><span class="eyebrow" style="color:var(--sage-2)">Our principle</span><h2 style="margin-top:12px">Give thoughtfully. Know where your money goes.</h2>' +
      "<p>DONATEWISE never invents ratings and never certifies charities. We show you what independent evaluators have published, what each organization reports about itself, and exactly where to check it.</p>" +
      '<a class="btn btn-light" href="#/method" style="margin-top:10px">How we verify <span class="arrow">→</span></a>' +
      '<svg class="leaf" viewBox="0 0 24 24" fill="none" stroke="#f8f5ec" stroke-width="1.2"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19l8-8"/></svg></section>' +
      "</section>";
    setMainButton("Find my charity →", () => go("#/cause"));
    observeReveal();
  }
  function pillar(icon, t, p) { return '<div class="pillar"><div class="icon">' + icon + "</div><h3>" + t + "</h3><p>" + p + "</p></div>"; }
  function howStep(n, t, p) { return '<div class="how-step"><div class="num">0' + n + "</div><h3>" + t + "</h3><p>" + p + "</p></div>"; }

  function stepper(n) {
    return '<div class="stepper" aria-label="Step ' + n + ' of 3">' + [1, 2, 3].map((i) => '<span class="' + (i < n ? "done" : i === n ? "current" : "") + '"></span>').join("") + "</div>";
  }

  function viewCause() {
    app.innerHTML =
      '<section class="view flow">' + stepper(1) +
      '<div class="intro-card"><div class="intro-text"><strong>DONATEWISE</strong> helps you find trustworthy international charities. Pick a cause, set a budget, and we’ll recommend about three organizations — with independent ratings, financial reports, an impact estimate and a link to give on their official website.</div>' +
      '<div class="intro-steps"><span><b>1</b> Cause</span><span><b>2</b> Budget</span><span><b>3</b> Your charities</span></div></div>' +
      '<span class="eyebrow">Step 1 of 3 · Your cause</span><h1>Who would you like to help today?</h1>' +
      '<p class="lead">Choose the cause closest to your heart. You can refine it further below.</p>' +
      '<div class="cause-grid" role="radiogroup" aria-label="Causes">' +
      D.categories.map((c) =>
        '<button type="button" class="cause-card' + (S.cause === c.id ? " selected" : "") + '" role="radio" aria-checked="' + (S.cause === c.id) + '" data-cause="' + c.id + '">' +
        img(c.image, 900) +
        '<span class="check">' + ICONS.check + "</span>" +
        '<span class="cc-body"><span class="cc-title">' + esc(c.name) + '</span><br><span class="cc-sub">' + esc(c.blurb) + "</span></span></button>"
      ).join("") + "</div>" +
      '<div id="subcats"></div>' +
      '<div class="flow-actions"><button class="btn btn-primary" id="toBudget" ' + (S.cause ? "" : "disabled") + ">Continue <span class=\"arrow\">→</span></button></div>" +
      "</section>";
    const renderSubs = () => {
      const host = $("#subcats");
      const cat = catById(S.cause);
      if (!cat) { host.innerHTML = ""; return; }
      host.innerHTML = '<div class="subcats"><h3>Anything specific within ' + esc(cat.name) + '? <span class="muted small" style="font-weight:500">Optional · choose any</span></h3>' +
        '<div class="chips">' + cat.subs.map((s) => {
          const n = D.charities.filter((c) => c.tags.includes(s.id)).length;
          return '<button type="button" class="chip' + (S.subs.includes(s.id) ? " on" : "") + '" aria-pressed="' + S.subs.includes(s.id) + '" data-sub="' + s.id + '">' + esc(s.name) + '<span class="chip-n">' + n + "</span></button>";
        }).join("") + "</div></div>";
      $$(".chip", host).forEach((b) => b.addEventListener("click", () => {
        const id = b.dataset.sub;
        S.subs = S.subs.includes(id) ? S.subs.filter((x) => x !== id) : S.subs.concat(id);
        save(); haptic(); b.classList.toggle("on"); b.setAttribute("aria-pressed", S.subs.includes(id));
      }));
    };
    renderSubs();
    $$(".cause-card").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.cause;
      if (S.cause !== id) S.subs = [];
      S.cause = id; save(); haptic();
      $$(".cause-card").forEach((x) => { const on = x.dataset.cause === id; x.classList.toggle("selected", on); x.setAttribute("aria-checked", on); });
      $("#toBudget").disabled = false;
      setMainButton("Continue →", () => go("#/budget"), true);
      renderSubs(); updateProgress();
      if (window.innerWidth < 700) setTimeout(() => { const s = $("#subcats"); s && s.scrollIntoView({ behavior: "smooth", block: "center" }); }, 120);
    }));
    $("#toBudget").addEventListener("click", () => go("#/budget"));
    setMainButton("Continue →", () => { if (S.cause) go("#/budget"); }, !!S.cause);
  }

  function budgetCaption(v) {
    if (v < 10) return "Every dollar counts — small gifts add up when many people give.";
    if (v < 50) return "A meaningful gift. We'll show what it could help fund.";
    if (v < 200) return "A generous gift that can fund concrete, measurable work.";
    if (v < 500) return "A significant contribution. Consider splitting it across a giving plan.";
    return "A major gift. Reviewing audited financial statements is especially worthwhile.";
  }
  function viewBudget() {
    if (!S.cause) { go("#/cause"); return; }
    const v = S.budget;
    app.innerHTML =
      '<section class="view flow"><button class="back-link" id="backCause">' + ICONS.back + " " + esc(catById(S.cause).name) + "</button>" + stepper(2) +
      '<span class="eyebrow">Step 2 of 3 · Your budget</span><h1>What is your donation budget?</h1>' +
      '<p class="lead">Move the slider. Your budget is only used to personalize impact estimates — it never leaves this device.</p>' +
      '<div class="budget-card"><div class="amount-display" aria-live="polite"><span class="cur">$</span><span id="amt">' + v.toLocaleString("en-US") + "</span></div>" +
      '<div class="amount-caption" id="cap">' + budgetCaption(v) + "</div>" + slider("budget", v) +
      '<div class="presets">' + [10, 25, 50, 100, 250, 500, 1000].map((p) => '<button type="button" class="chip' + (p === v ? " on" : "") + '" data-p="' + p + '">' + fmtMoney(p) + "</button>").join("") + "</div></div>" +
      '<div class="flow-actions"><button class="btn btn-primary" id="findBtn">Find my charities <span class="arrow">→</span></button></div></section>';
    const r = $("#budget"); paintRange(r);
    const set = (val, fromSliderInput) => {
      S.budget = val; S.budgetSet = true; save();
      $("#amt").textContent = val.toLocaleString("en-US");
      $("#cap").textContent = budgetCaption(val);
      r.setAttribute("aria-valuetext", fmtMoney(val));
      if (!fromSliderInput) r.value = toSlider(val);
      paintRange(r);
      $$(".presets .chip").forEach((c) => c.classList.toggle("on", Number(c.dataset.p) === val));
      setMainButton("Find my charities →", findCharities);
    };
    r.addEventListener("input", () => set(fromSlider(r.value), true));
    r.addEventListener("change", () => { haptic(); updateProgress(); });
    $$(".presets .chip").forEach((c) => c.addEventListener("click", () => { haptic(); set(Number(c.dataset.p)); updateProgress(); }));
    $("#backCause").addEventListener("click", () => go("#/cause"));
    $("#findBtn").addEventListener("click", findCharities);
    setMainButton("Find my charities →", findCharities);
  }
  function findCharities() { S.budgetSet = true; save(); go("#/results"); }

  function viewResults() {
    if (!S.cause) { go("#/cause"); return; }
    const recs = recommend(S.cause, S.subs, S.budget);
    S.recsSeen = true; save();
    const cat = catById(S.cause);
    app.innerHTML =
      '<section class="view flow"><button class="back-link" id="backBudget">' + ICONS.back + " Budget</button>" + stepper(3) +
      '<span class="eyebrow">Step 3 of 3 · Your matches</span><h1>Your recommended charities</h1>' +
      '<div class="summary-pill"><span>' + esc(cat.name) + "</span>" + (S.subs.length ? '<span class="sep"></span><span>' + esc(S.subs.map(subName).join(", ")) + "</span>" : "") +
      '<span class="sep"></span><span>' + fmtMoney(S.budget) + '</span><a class="btn btn-ghost btn-sm" href="#/cause" style="padding:6px 12px">Change</a></div>' +
      '<div class="rec-list">' + recs.map((r, i) => recCard(r, i)).join("") + "</div>" +
      '<div class="notice">' + ICONS.info + "<div><strong>How these were chosen.</strong> Charities are ranked by match with your cause and focus areas, then by the strength of independent evaluation available. Impact figures use published estimates and are illustrative. DONATEWISE receives nothing from any organization listed. " +
      '<button class="link-btn" onclick="location.hash=\'#/method\'">Read our method</button></div></div>' +
      '<div class="flow-actions" style="justify-content:space-between"><a class="btn btn-ghost" href="#/directory">See the full directory</a><a class="btn btn-primary" href="#/journey">My giving plan <span class="arrow">→</span></a></div>' +
      "</section>";
    $("#backBudget").addEventListener("click", () => go("#/budget"));
    $$("[data-add]").forEach((b) => b.addEventListener("click", () => addToPlan(b.dataset.add, b)));
    setMainButton("Open my giving plan", () => go("#/journey"));
    updateProgress();
  }
  function recCard(r, i) {
    const c = r.c;
    const per = Math.max(1, Math.round(S.budget));
    return '<article class="rec-card reveal in" style="animation:viewIn .6s ' + (0.08 * i + 0.05) + 's var(--ease) both">' +
      '<div class="rec-media">' + img(c.images[0], 800) + '<span class="rec-rank">' + (r.primary ? "Match " + (i + 1) : "Also consider") + "</span></div>" +
      '<div class="rec-body"><div class="badge-row">' + statusTag(c) + '<span class="tag">' + esc(catById(c.category).name) + "</span></div>" +
      "<h3>" + esc(c.name) + '</h3><p class="muted" style="margin:0">' + esc(c.tagline) + "</p>" +
      '<div class="rec-why"><strong>Why it\'s recommended:</strong> ' + esc(capitalize(r.reasons.join("; "))) + ".</div>" +
      '<div class="rec-impact"><strong>With ' + fmtMoney(per) + ":</strong> " + esc(impactSentence(c, per)) + "</div>" +
      '<div class="rec-actions"><a class="btn btn-primary btn-sm" href="#/charity/' + c.id + '">View profile <span class="arrow">→</span></a>' +
      '<button class="btn btn-ghost btn-sm" data-add="' + c.id + '">' + (S.plan[c.id] ? ICONS.check + " In my plan" : ICONS.plus + " Add to plan") + "</button></div></div></article>";
  }
  function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function addToPlan(id, btn) {
    if (S.plan[id]) { note("Already in your giving plan"); return; }
    const count = Object.keys(S.plan).length;
    S.plan[id] = Math.max(1, Math.round(S.budget / (count + 1)));
    save(); haptic("success");
    if (btn) btn.innerHTML = ICONS.check + " In my plan";
    note(byId(id).short + " added to your giving plan");
    updateProgress();
  }

  function viewCharity(id) {
    const c = byId(id);
    if (!c) { viewNotFound(); return; }
    addUnique("viewed", id);
    const cat = catById(c.category);
    const amount = Math.max(1, S.budget || 50);
    const indep = c.verifications.filter((v) => v.kind === "independent");
    const self = c.verifications.filter((v) => v.kind === "self");
    app.innerHTML =
      '<section class="view profile"><button class="back-link" id="back">' + ICONS.back + " Back</button>" +
      '<div class="profile-grid"><div>' +
      '<div class="profile-head"><div class="badge-row">' + statusTag(c) + '<span class="tag">' + esc(cat.name) + "</span>" +
      c.tags.map((t) => '<span class="tag" style="background:var(--white)">' + esc(subName(t)) + "</span>").join("") + "</div>" +
      "<h1>" + esc(c.name) + '</h1><p class="tagline">' + esc(c.tagline) + "</p>" +
      '<div class="jump"><a href="#calc" data-jump="calc">Impact calculator</a><a href="#verification" data-jump="verification">Verification</a><a href="#reports" data-jump="reports">Reports</a><a href="' + esc(c.donate) + '" target="_blank" rel="noopener noreferrer" data-track="' + c.id + '" class="jump-donate">Donate ↗</a></div></div>' +
      carousel(c.images, c.name) +
      '<p class="small muted" style="margin:8px 4px 0">Illustrative photography. Images are not supplied by or affiliated with ' + esc(c.name) + ".</p>" +

      '<div class="card" style="margin-top:22px"><h2><span class="h-ico">' + ICONS.globe + "</span>About the organization</h2>" +
      c.about.map((p) => "<p>" + esc(p) + "</p>").join("") +
      '<div class="facts" style="margin-top:16px">' +
      fact("Founded", c.founded) + fact("Headquarters", c.hq) + fact("Legal status", c.legal) + "</div></div>" +

      '<div class="card"><h2><span class="h-ico">' + ICONS.target + "</span>Mission & main activities</h2><p><strong>Mission.</strong> " + esc(c.mission) + "</p><ul>" +
      c.activities.map((a) => "<li>" + esc(a) + "</li>").join("") + "</ul></div>" +

      '<div class="card"><h2><span class="h-ico">' + ICONS.users + "</span>Where they work & who benefits</h2>" +
      "<p><strong>Geographic coverage.</strong> " + esc(c.coverage) + "</p><p><strong>Who benefits.</strong> " + esc(c.beneficiaries) + "</p></div>" +

      '<div class="card"><h2><span class="h-ico">' + ICONS.coins + "</span>How donations are used</h2><p>" + esc(c.donationUse) + "</p>" +
      "<p><strong>Financial transparency.</strong> " + esc(c.transparency) + "</p></div>" +

      '<div class="card" id="verification"><h2><span class="h-ico">' + ICONS.shield + "</span>Verification overview</h2>" +
      '<div class="legend"><span class="tag verified"><span class="dot"></span>Independent recommendation</span><span class="tag listed"><span class="dot"></span>Independent rating / profile</span><span class="tag self"><span class="dot"></span>Self-published by the organization</span></div>' +
      '<p class="small muted">' + esc(c.verificationSummary) + "</p>" +
      '<h3 style="margin:18px 0 10px;font-size:16px">Independent assessments</h3><div class="verif-list">' + indep.map(verifItem).join("") + "</div>" +
      '<h3 style="margin:22px 0 10px;font-size:16px">Published by the organization itself</h3><div class="verif-list">' + self.map(verifItem).join("") + "</div>" +
      '<p class="small muted" style="margin-top:14px">Information last reviewed by DONATEWISE: ' + esc(D.meta.reviewed) + ". Ratings can change — always confirm at the source.</p></div>" +

      '<div class="card" id="reports"><h2><span class="h-ico">' + ICONS.doc + "</span>Annual & financial reports</h2><div class=\"doc-list\">" +
      c.reports.map((r) => '<a class="doc" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer" data-track="' + c.id + '"><span class="d-ico">' + ICONS.doc + '</span><span class="grow"><span class="d-t">' + esc(r.title) + '</span><br><span class="d-s">' + esc(r.note) + "</span></span>" + ICONS.ext + "</a>").join("") +
      "</div></div>" +

      '</div><aside class="sticky-col">' +
      '<div class="impact" id="calc"><span class="eyebrow" style="color:var(--sage-2)">Impact calculator</span><h2 style="margin-top:8px">What could your donation help achieve?</h2>' +
      '<div class="amount-display"><span class="cur">$</span><span id="calcAmt">' + amount.toLocaleString("en-US") + "</span></div>" +
      slider("calcRange", amount) +
      '<div class="impact-result" id="calcOut" aria-live="polite">' + impactHTML(c, amount) + "</div>" +
      '<p class="impact-caveat">' + esc(c.impact.caveat) + (c.impact.sourceUrl ? ' Source: <a href="' + esc(c.impact.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(c.impact.source) + "</a>." : "") + "</p>" +
      '<div class="impact-actions">' +
      extLink(c.donate, "Donate on the official site " + ICONS.ext, "btn btn-primary btn-block", ' data-track="' + c.id + '"') +
      extLink(c.website, "Visit official website " + ICONS.ext, "btn btn-ghost btn-block") +
      '<button class="btn btn-ghost btn-block" id="addPlan">' + (S.plan[c.id] ? ICONS.check + " In my giving plan" : ICONS.plus + " Add to my giving plan") + "</button>" +
      "</div>" +
      '<p class="impact-caveat">You will donate directly to ' + esc(c.name) + " on its own website. DONATEWISE never processes payments.</p></div>" +
      '<div class="card"><h2 style="font-size:18px">Evaluator links</h2><div class="doc-list">' +
      indep.map((v) => '<a class="doc" href="' + esc(v.url) + '" target="_blank" rel="noopener noreferrer" data-track="' + c.id + '"><span class="d-ico" style="color:var(--forest)">' + ICONS.shield + '</span><span class="grow"><span class="d-t">' + esc(v.source) + '</span><br><span class="d-s">' + esc(v.short) + "</span></span>" + ICONS.ext + "</a>").join("") +
      "</div></div>" +
      "</aside></div>" +
      '<section class="section"><div class="section-head"><div><span class="eyebrow">Keep exploring</span><h2>More in ' + esc(cat.name) + "</h2></div></div>" +
      '<div class="dir-grid">' + D.charities.filter((x) => x.id !== c.id && x.category === c.category).concat(D.charities.filter((x) => x.category !== c.category && !S.viewed.includes(x.id)).slice(0, 1)).slice(0, 3).map(dirCard).join("") + "</div></section>" +
      "</section>";

    wireCarousel($(".carousel"));
    $$("[data-jump]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); const t = document.getElementById(a.dataset.jump); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 76, behavior: "smooth" }); }));
    $("#back").addEventListener("click", () => (history.length > 1 ? history.back() : go("#/directory")));
    const r = $("#calcRange"); paintRange(r);
    let calcTouched = false;
    r.addEventListener("input", () => {
      const v = fromSlider(r.value);
      $("#calcAmt").textContent = v.toLocaleString("en-US");
      $("#calcOut").innerHTML = impactHTML(c, v);
      r.setAttribute("aria-valuetext", fmtMoney(v));
      paintRange(r);
      if (!calcTouched) { calcTouched = true; if (addUnique("calc", c.id)) updateProgress(); }
    });
    r.addEventListener("change", () => haptic());
    $$(".verif").forEach((d) => d.addEventListener("toggle", () => { if (d.open && addUnique("verif", c.id)) updateProgress(); }));
    $$("[data-track]").forEach((a) => a.addEventListener("click", () => { if (addUnique("links", c.id)) updateProgress(); }));
    $("#addPlan").addEventListener("click", (e) => addToPlan(c.id, e.currentTarget));
    setMainButton("Donate on official site", () => { addUnique("links", c.id); updateProgress(); openExternal(c.donate); });
    updateProgress();
  }
  function fact(k, v) { return v ? '<div class="fact"><div class="k">' + esc(k) + '</div><div class="v">' + esc(v) + "</div></div>" : ""; }
  function verifItem(v) {
    const label = v.kind === "self" ? "Self-published" : v.status === "recommended" ? "Independent recommendation" : "Independent rating / profile";
    const tagCls = v.kind === "self" ? "self" : v.status === "recommended" ? "verified" : "listed";
    return '<details class="verif"><summary><span class="src-logo' + (v.kind === "self" ? " self" : "") + '">' + esc(v.abbr) + '</span><span class="s-main"><span class="s-name">' + esc(v.source) + '</span><br><span class="s-result">' + esc(v.short) + "</span></span>" + ICONS.chev + "</summary>" +
      '<span class="tag ' + tagCls + '" style="margin-top:12px"><span class="dot"></span>' + label + "</span>" +
      "<dl>" +
      "<dt>Who</dt><dd>" + esc(v.source) + "</dd>" +
      "<dt>What</dt><dd>" + esc(v.scope) + "</dd>" +
      "<dt>Result</dt><dd>" + esc(v.result) + "</dd>" +
      "<dt>When</dt><dd>" + esc(v.date) + "</dd>" +
      (v.audited ? "<dt>Audited</dt><dd>" + esc(v.audited) + "</dd>" : "") +
      '<dt>Verify</dt><dd><a class="ext" href="' + esc(v.url) + '" target="_blank" rel="noopener noreferrer">' + esc(v.urlLabel || "Open source") + " " + ICONS.ext + "</a></dd>" +
      "</dl></details>";
  }

  function dirCard(c) {
    return '<a class="dir-card" href="#/charity/' + c.id + '"><div class="dm">' + img(c.images[0], 700) + (S.viewed.includes(c.id) ? '<span class="seen-flag">✓ Explored</span>' : "") + "</div>" +
      '<div class="db"><div class="badge-row">' + statusTag(c) + "</div><h3>" + esc(c.name) + "</h3><p>" + esc(c.tagline) + '</p><span class="small muted" style="margin-top:auto">' + esc(catById(c.category).name) + " · " + esc(c.coverageShort) + "</span></div></a>";
  }

  let dirFilter = "all", dirQuery = "";
  function viewDirectory() {
    app.innerHTML =
      '<section class="view" style="padding-top:28px"><span class="eyebrow">Charity directory</span><h1 style="font-size:clamp(32px,5vw,52px);margin:10px 0">Every organization, documented.</h1>' +
      '<p class="lead">Browse all organizations in DONATEWISE. Each profile separates independent assessments from what the organization reports about itself.</p>' +
      '<input class="search" id="q" type="search" placeholder="Search by name, country or keyword" value="' + esc(dirQuery) + '" aria-label="Search charities">' +
      '<div class="filters">' + [{ id: "all", name: "All causes" }].concat(D.categories).map((c) => '<button class="chip' + (dirFilter === c.id ? " on" : "") + '" data-f="' + c.id + '">' + esc(c.name) + "</button>").join("") + "</div>" +
      '<div class="dir-grid" id="grid"></div></section>';
    const draw = () => {
      const q = dirQuery.trim().toLowerCase();
      const list = D.charities.filter((c) => (dirFilter === "all" || c.category === dirFilter) &&
        (!q || [c.name, c.tagline, c.coverage, c.mission, catById(c.category).name].join(" ").toLowerCase().includes(q)));
      $("#grid").innerHTML = list.length ? list.map(dirCard).join("") : '<div class="empty" style="grid-column:1/-1">No organizations match your search.</div>';
    };
    draw();
    $$(".filters .chip").forEach((b) => b.addEventListener("click", () => { dirFilter = b.dataset.f; $$(".filters .chip").forEach((x) => x.classList.toggle("on", x === b)); haptic(); draw(); }));
    $("#q").addEventListener("input", (e) => { dirQuery = e.target.value; draw(); });
    setMainButton(S.cause ? "See my recommendations" : "Find my charity →", () => go(S.cause ? "#/results" : "#/cause"));
  }

  function viewJourney() {
    const pct = progressPct();
    const planIds = Object.keys(S.plan).filter(byId);
    const total = planIds.reduce((s, id) => s + (Number(S.plan[id]) || 0), 0);
    app.innerHTML =
      '<section class="view" style="padding-top:28px"><span class="eyebrow">My giving journey</span><h1 style="font-size:clamp(32px,5vw,52px);margin:10px 0">Learn first. Give with confidence.</h1>' +
      '<p class="lead">Badges reward exploring and understanding charities — never the size of a gift. Everything here stays on your device.</p>' +
      '<div class="journey-hero"><div class="big-ring"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="50"/><circle class="fg" id="bigRing" cx="60" cy="60" r="50" stroke-dasharray="314.16" stroke-dashoffset="314.16"/></svg><div class="pct">' + pct + "%</div></div>" +
      '<div><h2 style="font-size:24px">Discovery progress</h2><div class="checklist">' +
      MILESTONES.map((m) => '<div class="' + (m.done() ? "done" : "") + '"><span class="cb">' + (m.done() ? ICONS.check : "") + "</span>" + esc(m.t) + "</div>").join("") +
      "</div></div></div>" +

      '<section class="section" style="margin-top:44px"><div class="section-head"><div><span class="eyebrow">Personal giving plan</span><h2>Your plan</h2></div>' + (planIds.length ? '<button class="btn btn-ghost btn-sm" id="copyPlan">Copy plan summary</button>' : "") + "</div>" +
      (planIds.length ?
        '<div class="plan-list">' + planIds.map((id) => {
          const c = byId(id);
          return '<div class="plan-item"><img src="' + esc(imgUrl(c.images[0].url, 200)) + '" alt="" loading="lazy"><div><div class="pi-t">' + esc(c.name) + '</div><div class="pi-s" data-imp="' + id + '">' + esc(impactSentence(c, Number(S.plan[id]) || 1)) + "</div></div>" +
            '<div class="pi-actions"><label class="sr-only" for="p-' + id + '">Planned amount for ' + esc(c.name) + '</label><input type="number" min="1" max="100000" inputmode="numeric" id="p-' + id + '" data-plan="' + id + '" value="' + (Number(S.plan[id]) || 1) + '">' +
            extLink(c.donate, "Give " + ICONS.ext, "btn btn-primary btn-sm", ' data-track="' + id + '"') +
            '<button class="icon-btn" data-remove="' + id + '" aria-label="Remove ' + esc(c.name) + ' from plan">' + ICONS.trash + "</button></div></div>";
        }).join("") + "</div>" +
        '<div class="plan-total"><span>Planned total</span><span class="v" id="planTotal">' + fmtMoney(total) + "</span></div>" +
        '<p class="small muted" style="margin-top:10px">This is a plan, not a donation. No payment has been made. Each "Give" button opens the organization\'s official donation page, where you decide the final amount.</p>'
        : '<div class="empty"><h3>Your plan is empty</h3><p class="muted">Add charities from your recommendations or any profile to build a personal giving plan.</p><a class="btn btn-primary" href="#/cause">Find my charity <span class="arrow">→</span></a></div>') +
      "</section>" +

      '<section class="section" style="margin-top:44px"><div class="section-head"><div><span class="eyebrow">Badges</span><h2>' + S.badges.length + " of " + BADGES.length + " earned</h2></div></div>" +
      '<div class="badges">' + BADGES.map((b) => {
        const p = Math.min(1, b.prog()); const earned = S.badges.includes(b.id) || p >= 0.999;
        return '<div class="badge ' + (earned ? "earned" : "locked") + '"><div class="medal">' + BADGE_ICONS[b.icon] + "</div><h3>" + esc(b.name) + "</h3><p>" + esc(b.desc) + '</p><div class="meter"><i style="width:' + Math.round(p * 100) + '%"></i></div></div>';
      }).join("") + "</div></section>" +
      '<p style="margin-top:28px"><button class="link-btn" id="reset">Reset my progress on this device</button></p></section>';

    requestAnimationFrame(() => { const r = $("#bigRing"); if (r) r.style.strokeDashoffset = String(314.16 * (1 - pct / 100)); });
    $$("[data-plan]").forEach((inp) => inp.addEventListener("input", () => {
      const id = inp.dataset.plan; const v = Math.max(1, Math.min(100000, Math.round(Number(inp.value) || 1)));
      S.plan[id] = v; save();
      const t = Object.keys(S.plan).filter(byId).reduce((s, k) => s + (Number(S.plan[k]) || 0), 0);
      $("#planTotal").textContent = fmtMoney(t);
      $('[data-imp="' + id + '"]').textContent = impactSentence(byId(id), v);
    }));
    $$("[data-remove]").forEach((b) => b.addEventListener("click", () => { delete S.plan[b.dataset.remove]; save(); viewJourney(); }));
    $$("[data-track]").forEach((a) => a.addEventListener("click", () => { if (addUnique("links", a.dataset.track)) updateProgress(); }));
    const cp = $("#copyPlan");
    if (cp) cp.addEventListener("click", () => {
      const lines = ["My DONATEWISE giving plan", ""].concat(Object.keys(S.plan).filter(byId).map((id) => "• " + byId(id).name + " — " + fmtMoney(S.plan[id]) + " → " + byId(id).donate))
        .concat(["", "Planned total: " + fmtMoney(Object.keys(S.plan).filter(byId).reduce((s, k) => s + Number(S.plan[k]), 0)), "Plan only — donations are made on each organization's official website.", "DONATEWISE · A smarter way to give"]);
      const text = lines.join("\n");
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => note("Plan summary copied"), () => { window.prompt("Copy your plan:", text); });
    });
    $("#reset").addEventListener("click", () => {
      if (confirm("Reset your progress, badges and giving plan on this device?")) { S = defaults(); save(); updateProgress(); viewJourney(); }
    });
    setMainButton(planIds.length ? "" : "Find my charity →", () => go("#/cause"));
  }

  function viewMethod() {
    app.innerHTML =
      '<section class="view prose" style="padding-top:28px"><span class="eyebrow">How we verify</span><h1 style="font-size:clamp(32px,5vw,52px);margin:10px 0">Evidence you can check yourself.</h1>' +
      '<p class="lead">DONATEWISE is a discovery guide, not a certification authority. We collect what independent evaluators and the organizations themselves have published, label it clearly, and link you to the original source.</p>' +
      "<h2>Verification statuses</h2><div class=\"status-table\">" +
      '<div class="status-row"><span class="tag verified"><span class="dot"></span>Independent recommendation</span><span>An independent evaluator that studies cost-effectiveness or programme quality (for example GiveWell or Animal Charity Evaluators) has publicly recommended the organization or one of its programmes.</span></div>' +
      '<div class="status-row"><span class="tag listed"><span class="dot"></span>Independent rating / profile</span><span>An independent rating or accreditation body (for example Charity Navigator, CharityWatch, BBB Wise Giving Alliance or Candid) publishes a rating, accreditation or transparency profile. These mostly assess finances, governance and transparency — not impact per dollar.</span></div>' +
      '<div class="status-row"><span class="tag self"><span class="dot"></span>Self-published</span><span>Annual reports, impact reports and financial statements published by the organization itself. Audited statements have been reviewed by an external auditor, but the narrative claims in annual reports have not been independently verified.</span></div>' +
      "</div>" +
      "<h2>The evaluators we reference</h2><ul>" +
      D.evaluators.map((e) => "<li><strong>" + extLink(e.url, esc(e.name)) + "</strong> — " + esc(e.desc) + "</li>").join("") + "</ul>" +
      "<h2>How recommendations work</h2><p>Your recommendations are calculated on your device. Each organization is scored on (1) whether it works on the cause you chose, (2) whether it focuses on the specific areas you selected, and (3) how much independent evaluation is publicly available. The top three are shown with the reasons they were chosen. No organization pays to be listed or ranked.</p>" +
      "<h2>How impact estimates work</h2><p>Where an evaluator or the organization publishes a cost figure (for example the cost of a bed net, or an advocacy estimate of animals affected per dollar), the calculator scales that figure to your chosen amount and states its source. Where no reliable per-dollar figure exists, we describe the kinds of activities your gift supports, without inventing numbers. All estimates are illustrative averages — not guarantees, and not a direct count of what your specific gift will do.</p>" +
      "<h2>What we don't do</h2><ul><li>We don't process donations — you give on each organization's official website.</li><li>We don't create accounts or collect personal data. Progress and plans are saved only in your browser.</li><li>We don't fabricate ratings, donations or confirmations.</li></ul>" +
      '<p class="small muted">Information last reviewed: ' + esc(D.meta.reviewed) + ". If you spot something outdated, check the linked source — it is always the authority.</p>" +
      '<p style="margin-top:24px"><a class="btn btn-primary" href="#/cause">Find my charity <span class="arrow">→</span></a></p></section>';
    setMainButton("Find my charity →", () => go("#/cause"));
  }

  function viewNotFound() {
    app.innerHTML = '<section class="view flow"><h1>Page not found</h1><p class="lead">That page doesn\'t exist.</p><a class="btn btn-primary" href="#/">Go home</a></section>';
    setMainButton("");
  }

  /* ------------------------------------------------------------------ *
   * Router
   * ------------------------------------------------------------------ */
  function render() {
    // Only "#/..." hashes are app routes; anything else (e.g. Telegram launch data) means home.
    const h = location.hash.indexOf("#/") === 0 ? location.hash.slice(2) : "";
    const [route, param] = h.split("/");
    $$(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.nav === route));
    if (inTelegram) { try { route ? TG.BackButton.show() : TG.BackButton.hide(); } catch (e) {} }
    switch (route || "") {
      case "": viewHome(); break;
      case "cause": viewCause(); break;
      case "budget": viewBudget(); break;
      case "results": viewResults(); break;
      case "charity": viewCharity(param); break;
      case "directory": viewDirectory(); break;
      case "journey": viewJourney(); break;
      case "method": viewMethod(); break;
      default: viewNotFound();
    }
    window.scrollTo(0, 0);
    updateProgress();
    const titles = { cause: "Choose a cause", budget: "Your budget", results: "Your recommendations", directory: "Charity directory", journey: "My giving journey", method: "How we verify" };
    const c = route === "charity" ? byId(param) : null;
    document.title = (c ? c.name + " · " : titles[route] ? titles[route] + " · " : "") + "DONATEWISE — A smarter way to give";
  }
  window.addEventListener("hashchange", render);

  // External links: open via Telegram when inside a Mini App
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[target="_blank"]');
    if (a && openExternal(a.href)) e.preventDefault();
  });
  window.addEventListener("scroll", () => document.getElementById("topbar").classList.toggle("scrolled", window.scrollY > 8), { passive: true });
  document.getElementById("year").textContent = new Date().getFullYear();

  // Expose a tiny API for automated tests
  window.DW = { recommend: recommend, fromSlider: fromSlider, toSlider: toSlider, impactSentence: impactSentence, state: () => S, inTelegram: inTelegram };

  // Telegram opens Mini Apps with launch data in the hash (#tgWebAppData=...). The SDK has
  // already read it, so clear it and start on the home page instead of "Page not found".
  if (location.hash && location.hash.indexOf("#/") !== 0) {
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { location.hash = "#/"; }
  }
  // Telegram deep link: t.me/<bot>/<app>?startapp=charity_amf → open that profile
  if (inTelegram && TG.initDataUnsafe && TG.initDataUnsafe.start_param && !location.hash) {
    const sp = String(TG.initDataUnsafe.start_param);
    if (sp.indexOf("charity_") === 0 && byId(sp.slice(8))) location.hash = "#/charity/" + sp.slice(8);
  }
  render();
})();

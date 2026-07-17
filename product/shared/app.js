/* 专业星图 MajorGraph — 共享脚本（无框架，原生 JS） */
const APP = (() => {
  const cache = {};
  async function load(path) {
    if (cache[path]) return cache[path];
    const res = await fetch(path);
    if (!res.ok) throw new Error("加载失败: " + path);
    const data = await res.json();
    cache[path] = data;
    return data;
  }
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const qs = (k) => new URLSearchParams(location.search).get(k);

  /* 雷达图：abilities = [{id,name}], values = {id:0..max} */
  function drawRadar(canvas, abilities, values, max, color) {
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const size = canvas.clientWidth || 320;
    canvas.width = size * dpr; canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    const cx = size / 2, cy = size / 2, r = size * 0.36, n = abilities.length;
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = "#2a3340"; ctx.fillStyle = "#9fb0c4"; ctx.font = "12px sans-serif";
    for (let ring = 1; ring <= 4; ring++) {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = (Math.PI * 2 * i) / n - Math.PI / 2;
        const rr = (r * ring) / 4;
        const x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    abilities.forEach((ab, i) => {
      const a = (Math.PI * 2 * i) / n - Math.PI / 2;
      const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      ctx.strokeStyle = "#2a3340"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
      ctx.textAlign = "center"; ctx.fillStyle = "#9fb0c4";
      ctx.fillText(ab.name, cx + (r + 16) * Math.cos(a), cy + (r + 16) * Math.sin(a) + 4);
    });
    ctx.beginPath();
    abilities.forEach((ab, i) => {
      const a = (Math.PI * 2 * i) / n - Math.PI / 2;
      const v = Math.max(0, Math.min(max, values[ab.id] || 0));
      const rr = r * (v / max);
      const x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = (color || "#c9a063") + "55"; ctx.fill();
    ctx.strokeStyle = color || "#c9a063"; ctx.lineWidth = 2; ctx.stroke();
  }

  /* 测评计分：返回 {abilities:{id:val}, fit, scorePct, band, top, bottom} */
  function scoreAssessment(major, answers) {
    const abilityScore = {};
    let fitSum = 0, fitMax = 0;
    major.assessment.questions.forEach((q) => {
      const opt = q.options[answers[q.id]];
      if (!opt) return;
      Object.entries(opt.scores || {}).forEach(([k, v]) => { abilityScore[k] = (abilityScore[k] || 0) + v; });
      fitSum += (opt.fit || 0);
      fitMax += Math.max(...q.options.map((o) => o.fit || 0));
    });
    const w = major.abilityWeights || {};
    let wScore = 0, wMax = 0;
    Object.entries(w).forEach(([k, weight]) => {
      const v = abilityScore[k] || 0;
      wScore += Math.max(0, v) * weight;
      wMax += 6 * weight; // 6 ≈ 单维理论上限估计
    });
    const abilityPct = wMax ? wScore / wMax : 0;
    const fitPct = fitMax ? Math.max(0, fitSum) / fitMax : 0;
    const scorePct = Math.round((abilityPct * 0.6 + fitPct * 0.4) * 100);
    const sorted = Object.entries(abilityScore).sort((a, b) => b[1] - a[1]);
    const band = (major.result.scoreFramework.bands.find((b) => scorePct >= b.min)) || {};
    return { abilities: abilityScore, fit: fitSum, scorePct, band, top: sorted.slice(0, 3), bottom: sorted.slice(-2) };
  }

  /* 身份判定：通用身份(按最强能力) + 专业隐藏身份(彩蛋触发) */
  function resolveIdentity(major, result, answers, identityPool) {
    const topId = result.top[0] ? result.top[0][0] : (major.coreAbilities[0]);
    const secId = result.top[1] ? result.top[1][0] : null;
    const base = (identityPool.universal.find((u) => u.ability === topId)) || identityPool.universal[0];
    const universal = {
      tag: base.tag,
      name: base.name + " · " + major.name,
      shortName: base.name,
      verdict: base.verdict + (secId && identityPool.secondaryFlavor[secId] ? " " + identityPool.secondaryFlavor[secId] + "让你更有辨识度。" : ""),
      hidden: false,
    };
    const hidden = (major.hiddenIdentities || []).find((h) => matchTrigger(h.trigger, answers, result.abilities));
    if (hidden) {
      return {
        primary: { tag: hidden.tag, name: hidden.name, shortName: hidden.name, verdict: hidden.verdict, hidden: true },
        universal,
      };
    }
    return { primary: universal, universal };
  }

  function matchTrigger(trigger, answers, abilities) {
    if (!trigger) return false;
    if (trigger.answers) {
      for (const [qid, allowed] of Object.entries(trigger.answers)) {
        if (!allowed.includes(answers[qid])) return false;
      }
    }
    if (trigger.minAbility) {
      for (const [k, v] of Object.entries(trigger.minAbility)) {
        if ((abilities[k] || 0) < v) return false;
      }
    }
    return true;
  }

  /** SBTI：四轴魔改人格码（非官方 MBTI） */
  function resolveSBTI(abilities, sbtiPool) {
    const a = abilities || {};
    const types = (sbtiPool && sbtiPool.types) || {};
    const l1 = (a.SPA || 0) + (a.AES || 0) >= (a.EMP || 0) + (a.EXP || 0) ? "S" : "O";
    const l2 = (a.PRA || 0) + (a.PHY || 0) >= (a.LOG || 0) + (a.MEM || 0) ? "B" : "M";
    const l3 = (a.LOG || 0) >= (a.EMP || 0) ? "T" : "F";
    const l4 = (a.MEM || 0) + (a.AES || 0) >= (a.EXP || 0) + (a.EMP || 0) ? "I" : "E";
    const code = l1 + l2 + l3 + l4;
    const row = types[code] || { name: "探索者", tagline: "你的答法组合较少见，值得继续体验验证。" };
    return { code, name: row.name, tagline: row.tagline };
  }

  function buildLetter(major, result, name, abilitiesMeta, identity, sbti) {
    const nameOf = (id) => (abilitiesMeta.find((a) => a.id === id) || {}).name || id;
    const topId = result.top[0] ? result.top[0][0] : (major.coreAbilities[0]);
    const tpl = major.result.letterTemplate;
    const coreTop = major.coreAbilities.filter((id) => result.top.some((t) => t[0] === id)).map(nameOf);
    const coreGap = major.coreAbilities.filter((id) => !result.abilities[id] || result.abilities[id] <= 0).map(nameOf);
    const idName = identity ? identity.primary.name : "";
    const idVerdict = identity ? identity.primary.verdict : "";
    return tpl
      .replace(/{name}/g, esc(name || "同学"))
      .replace(/{sbtiCode}/g, esc((sbti && sbti.code) || "----"))
      .replace(/{sbtiName}/g, esc((sbti && sbti.name) || ""))
      .replace(/{sbtiTagline}/g, esc((sbti && sbti.tagline) || ""))
      .replace(/{identityName}/g, esc(idName))
      .replace(/{verdict}/g, esc(idVerdict))
      .replace(/{topAbilityName}/g, esc(nameOf(topId)))
      .replace(/{topAbilityLine}/g, esc(major.result.typeLabels[topId] ? major.result.typeLabels[topId] + "。" : ""))
      .replace(/{score}/g, result.scorePct)
      .replace(/{bandLabel}/g, esc(result.band.label || ""))
      .replace(/{bandTone}/g, esc(result.band.tone || ""))
      .replace(/{fitPoints}/g, esc(coreTop.length ? coreTop.join("、") : "你愿意认真对待每一个场景"))
      .replace(/{gapPoints}/g, esc(coreGap.length ? coreGap.join("、") + " 还需要加强" : "暂无明显短板，保持下去"));
  }

  const ASSESS_STORE = "mg-assess-v1";
  function loadAssessStore() {
    try { return JSON.parse(localStorage.getItem(ASSESS_STORE) || "{}") || {}; }
    catch { return {}; }
  }
  function saveAssessment(majorId, payload) {
    const all = loadAssessStore();
    all[majorId] = { ...payload, savedAt: Date.now() };
    localStorage.setItem(ASSESS_STORE, JSON.stringify(all));
    return all[majorId];
  }
  function loadAssessment(majorId) {
    return loadAssessStore()[majorId] || null;
  }

  return {
    load, $, $$, el, esc, qs, drawRadar, scoreAssessment, resolveIdentity, resolveSBTI, buildLetter,
    saveAssessment, loadAssessment, loadAssessStore,
  };
})();

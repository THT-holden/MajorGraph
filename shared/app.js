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

  /* 测评计分：返回 {abilities:{id:val}, abilityMax:{id:val}, fit, scorePct, band, top, bottom}
     原始契合度按题库动态上限归一化，再映射到 50—100 的展示区间。 */
  function scoreAssessment(major, answers) {
    const abilityScore = {}, abilityMax = {};
    let fitSum = 0, fitMax = 0;
    major.assessment.questions.forEach((q) => {
      if (q.construct === "supports_barriers") return;
      const perQ = {};
      q.options.forEach((o) => {
        Object.entries(o.scores || {}).forEach(([k, v]) => { perQ[k] = Math.max(perQ[k] || 0, v); });
      });
      Object.entries(perQ).forEach(([k, v]) => { abilityMax[k] = (abilityMax[k] || 0) + Math.max(0, v); });
      const opt = q.options[answers[q.id]];
      if (!opt) return;
      Object.entries(opt.scores || {}).forEach(([k, v]) => { abilityScore[k] = (abilityScore[k] || 0) + v; });
      fitSum += (opt.fit || 0);
      fitMax += Math.max(...q.options.map((o) => o.fit || 0));
    });
    const w = major.abilityWeights || {};
    let wScore = 0, wMax = 0;
    Object.entries(w).forEach(([k, weight]) => {
      wScore += Math.max(0, abilityScore[k] || 0) * weight;
      wMax += (abilityMax[k] || 0) * weight;
    });
    const abilityPct = wMax ? wScore / wMax : 0;
    const fitPct = fitMax ? Math.max(0, fitSum) / fitMax : 0;
    const rawPct = abilityPct * 0.6 + fitPct * 0.4;
    let feasibleMin = 0, feasibleMax = 0;
    major.assessment.questions.forEach((q) => {
      if (q.construct === "supports_barriers") return;
      const values = q.options.map((o) => {
        const weighted = Object.entries(o.scores || {}).reduce(
          (sum, [k, v]) => sum + Math.max(0, v) * (w[k] || 0), 0
        );
        return (wMax ? weighted / wMax * 0.6 : 0)
          + (fitMax ? Math.max(0, o.fit || 0) / fitMax * 0.4 : 0);
      });
      feasibleMin += Math.min(...values);
      feasibleMax += Math.max(...values);
    });
    const span = feasibleMax - feasibleMin;
    const normalized = span > 0 ? (rawPct - feasibleMin) / span : 0.5;
    const scorePct = Math.round(50 + Math.max(0, Math.min(1, normalized)) * 50);
    const sorted = Object.entries(abilityScore).sort((a, b) => b[1] - a[1]);
    const band = (major.result.scoreFramework.bands.find((b) => scorePct >= b.min)) || {};
    return { abilities: abilityScore, abilityMax, fit: fitSum, scorePct, band, top: sorted.slice(0, 3), bottom: sorted.slice(-2) };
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

  function buildLetter(major, result, name, abilitiesMeta, identity) {
    const nameOf = (id) => (abilitiesMeta.find((a) => a.id === id) || {}).name || id;
    const topId = result.top[0] ? result.top[0][0] : (major.coreAbilities[0]);
    const tpl = major.result.letterTemplate;
    const coreTop = major.coreAbilities.filter((id) => result.top.some((t) => t[0] === id)).map(nameOf);
    const coreGap = major.coreAbilities.filter((id) => !result.abilities[id] || result.abilities[id] <= 0).map(nameOf);
    const idName = identity ? identity.primary.name : "";
    const idVerdict = identity ? identity.primary.verdict : "";
    const baseLetter = tpl
      .replace(/{name}/g, esc(name || "同学"))
      .replace(/{identityName}/g, esc(idName))
      .replace(/{verdict}/g, esc(idVerdict))
      .replace(/{topAbilityName}/g, esc(nameOf(topId)))
      .replace(/{topAbilityLine}/g, esc(major.result.typeLabels[topId] ? major.result.typeLabels[topId] + "。" : ""))
      .replace(/{score}/g, result.scorePct)
      .replace(/{bandLabel}/g, esc(result.band.label || ""))
      .replace(/{bandTone}/g, esc(result.band.tone || ""))
      .replace(/{fitPoints}/g, esc(coreTop.length ? coreTop.join("、") : "你愿意认真对待每一个场景"))
      .replace(/{gapPoints}/g, esc(coreGap.length ? coreGap.join("、") + " 还需要加强" : "暂无明显短板，保持下去"));
    const baseParagraphs = baseLetter.split("\n\n").filter((paragraph) =>
      !/(不是读心术|不作临床诊断|不替代心理咨询|专业命运判决)/.test(paragraph)
    );
    const abilityIds = [];
    for (const id of [...result.top.map((item) => item[0]), ...major.coreAbilities]) {
      if (id && !abilityIds.includes(id) && abilityIds.length < 3) abilityIds.push(id);
    }
    const abilityDescriptions = {
      LOG: "你习惯先分清事实、条件和因果，再决定下一步怎么做。遇到复杂问题时，你更愿意把它拆开，而不是凭感觉赶着下结论。",
      PRA: "你在意事情能不能真正推进。比起停在想法上，你更愿意动手试一次、排查一次，把步骤理顺后让结果落地。",
      SPA: "你会注意多个环节怎样互相影响。面对人、资源、时间和环境交织的问题，你愿意先看整体，再找关键位置。",
      MEM: "你愿意回到资料、记录和已有经验里找依据。把信息留住、对照和复核，会让你对一个判断更有把握。",
      EXP: "你能把脑中的想法说清楚，也愿意在交流中听取不同意见。解释、讨论和展示不是额外负担，而是推进事情的一部分。",
      EMP: "你会留意决定会怎样影响具体的人。理解不同处境、把话说到对方能接住的地方，是你处理问题时自然会想到的事。",
      AES: "你对形式、感受和表达的细节有敏感度。你会在意一个空间、作品或方案是否让人愿意靠近，也会想办法把它做得更清楚。",
      PHY: "你不排斥亲自观察、操作和反复调整。通过材料、工具和现场反馈来理解问题，会让你更容易进入状态。"
    };
    const insights = abilityIds.map((id, index) => {
      const description = abilityDescriptions[id] || "你愿意把复杂情境拆成具体动作，一步一步找到更合适的做法。";
      return `能力解读 ${index + 1}｜${nameOf(id)}\n${description}`;
    });
    const exploration = `下一步探索｜从一次与${major.name}有关的小任务开始：读一篇入门材料、观察一个真实问题，或完成一次短实践。记录最让你投入的环节，再据此选择下一次尝试。`;
    return [...baseParagraphs, ...insights, exploration].join("\n\n");
  }

  const ASSESS_STORE = "mg-assess-v1";
  const COMMON_ANSWERS_STORE = "mg-common-answers-v1";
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
  function loadCommonAnswers() {
    try { return JSON.parse(localStorage.getItem(COMMON_ANSWERS_STORE) || "{}") || {}; }
    catch { return {}; }
  }
  function saveCommonAnswers(answers) {
    const payload = { ...answers, savedAt: Date.now() };
    localStorage.setItem(COMMON_ANSWERS_STORE, JSON.stringify(payload));
    return payload;
  }

  return {
    load, $, $$, el, esc, qs, drawRadar, scoreAssessment, resolveIdentity, buildLetter,
    saveAssessment, loadAssessment, loadAssessStore, saveCommonAnswers, loadCommonAnswers,
  };
})();

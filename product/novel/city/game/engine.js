/* 未来之城4 最终版游戏引擎 */
const $ = (id) => document.getElementById(id);

let S = null;
let _dayTimer = null;
let _paused = false;
let _cineTimer = null;
let _twTimer = null;
let _twResolve = null;

const ESC = (p) => {
  if (!p) return "";
  return p.split("/").map((seg) => (seg ? encodeURIComponent(seg) : "")).join("/");
};

function imgUrl(p) { return ESC(p || ""); }

function htmlEscape(v) {
  return String(v ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function hashText(text) {
  let h = 0;
  String(text || "").split("").forEach((ch) => {
    h = ((h << 5) - h) + ch.charCodeAt(0);
    h |= 0;
  });
  return Math.abs(h);
}

function fillPartnerTemplate(text, ctx = {}) {
  return String(text || "").replace(/\{(\w+)\}/g, (_, key) => String(ctx[key] ?? ""));
}

function partnerVoiceLine(partner, group, ctx = {}, fallback = "") {
  const bank = window.PARTNER_VOICE_LINES || {};
  const profile = partner && bank[partner.id] ? bank[partner.id] : null;
  const lines = (profile && profile[group]) || (bank.default && bank.default[group]) || [];
  const raw = lines.length ? lines[hashText(`${partner?.id || "default"}:${group}:${ctx.cardId || ctx.title || ""}:${ctx.key || ""}`) % lines.length] : fallback;
  return fillPartnerTemplate(raw || fallback, ctx);
}

function sparkCardContext(card, cardId, opt) {
  return {
    cardId: cardId || card?.id || card?.no || card?.title || "",
    key: opt?.key || "",
    title: card?.title || card?.knowledge || "",
    knowledge: card?.knowledge || card?.title || "",
    question: card?.q || "",
    option: opt?.text || opt?.t || "",
    explain: card?.explain || "",
  };
}

function partnerQuizIdle(partner, card, cardId, fallback) {
  return partnerVoiceLine(partner, "idle", sparkCardContext(card, cardId), fallback || partner?.quips?.[0] || "");
}

function partnerQuizHint(partner, card, opt, cardId) {
  const isCorrect = opt?.key === card?.correct || opt?.s >= 3;
  const fallback = isCorrect ? `这条线比较稳。${card?.explain || ""}` : "这句有点虚，先把它放回题目现场里再看。";
  return partnerVoiceLine(partner, isCorrect ? "hoverCorrect" : "hoverWrong", sparkCardContext(card, cardId, opt), fallback);
}

function partnerQuizReaction(partner, score, card, opt, cardId) {
  const group = score >= 3 ? "pickGood" : score >= 2 ? "pickMid" : "pickBad";
  const fallback = score >= 3 ? partner?.onPick?.good : score >= 2 ? partner?.onPick?.mid : partner?.onPick?.bad;
  return partnerVoiceLine(partner, group, sparkCardContext(card, cardId, opt), fallback || "");
}

function bgUrl(k) {
  return imgUrl(BG[k] || BG["title-splash"] || BG.map);
}

let _currentBgKey = null;

const BG_FILTER = {
  "title-hero": "brightness(1.08) saturate(1.1) contrast(1.05)",
  "map-hub": "brightness(1.1) saturate(1.08) contrast(1.04)",
  elevator: "brightness(1.05) saturate(1.12) contrast(1.06)",
  map: "brightness(1.1)",
  courtyard: "brightness(1.05) saturate(0.92)",
  "grey-pull": "brightness(1.08)",
  workshop: "brightness(1.04)",
  "night-model": "brightness(1.1)",
};

function loadImageChain(urls, onOk, onFail) {
  const list = (urls || []).filter(Boolean);
  let i = 0;
  const tryNext = () => {
    if (i >= list.length) { if (onFail) onFail(); return; }
    const src = imgUrl(list[i++]);
    const im = new Image();
    im.onload = () => onOk(src, im);
    im.onerror = tryNext;
    im.src = src;
  };
  tryNext();
}

/* ===== 打字机效果 ===== */
function typewrite(el, text, speedMs, onDone) {
  if (_twTimer) clearInterval(_twTimer);
  el.innerHTML = "";
  let i = 0;
  const cursor = document.createElement("span");
  cursor.className = "typewriter-cursor";
  el.appendChild(cursor);
  _twTimer = setInterval(() => {
    if (i >= text.length) {
      clearInterval(_twTimer); _twTimer = null;
      if (cursor.parentNode) cursor.remove();
      if (onDone) onDone();
      if (_twResolve) { _twResolve(); _twResolve = null; }
      return;
    }
    /* 遇到 HTML 标签则一次推进整个标签 */
    if (text[i] === "<") {
      const end = text.indexOf(">", i);
      if (end !== -1) {
        const tag = text.slice(i, end + 1);
        cursor.insertAdjacentHTML("beforebegin", tag);
        i = end + 1;
        return;
      }
    }
    const node = document.createTextNode(text[i]);
    cursor.insertAdjacentText("beforebegin", text[i]);
    i++;
  }, speedMs);
}

/* 点击/按空格 跳过当前打字 或 触发继续 */
function skipTypewrite(el, fullText) {
  if (_twTimer) {
    clearInterval(_twTimer); _twTimer = null;
    el.innerHTML = fullText;
    if (_twResolve) { _twResolve(); _twResolve = null; }
  }
}

/* ===== 音频系统：BGM / SFX / VO ===== */
const FILE_AUDIO = {
  bgm: {
    opening: "assets/audio/bgm/opening.mp3",
    mid: "assets/audio/bgm/mid-story.mp3",
    ending: "assets/audio/bgm/ending.mp3",
  },
  voice: {
    ch02_seq: ["assets/audio/voice/kui/kui_01_ch02_seq_registration.mp3"],
    ch02_tide: ["assets/audio/voice/sui/sui_01_ch02_tide.mp3"],
    ch02_ability: [
      "assets/audio/voice/sui/sui_02_ch02_ability_potentials.mp3",
      "assets/audio/voice/sui/sui_03_ch02_ability_districts.mp3",
    ],
    ch02_seq2: ["assets/audio/voice/sui/sui_04_ch02_seq2.mp3"],

    ch07_lamp_check: ["assets/audio/voice/gu_yanzhou/gu_04_check_parts.mp3"],
    ch07_lamp_contact: ["assets/audio/voice/gu_yanzhou/gu_12_ch07_lamp_contact_dirty.mp3"],
    ch07_lamp_shade: ["assets/audio/voice/gu_yanzhou/gu_06_patient_blanket.mp3"],
    ch07_after_sort: ["assets/audio/voice/gu_yanzhou/gu_07_stands.mp3"],
    ch07_after_defense: ["assets/audio/voice/gu_yanzhou/gu_08_palm_size.mp3"],

    ch08_ask: ["assets/audio/voice/shen_zhiyao/shen_01_opening.mp3"],
    ch08_tower: [
      "assets/audio/voice/shen_zhiyao/shen_06_standing_positions.mp3",
      "assets/audio/voice/shen_zhiyao/shen_07_wrong_spot.mp3",
    ],
    ch08_tower_door: ["assets/audio/voice/shen_zhiyao/shen_09_ch08_tower_door_entrance.mp3"],
    ch08_tower_question: ["assets/audio/voice/shen_zhiyao/shen_10_ch08_tower_question_three_positions.mp3"],
    ch08_tower_corner: ["assets/audio/voice/shen_zhiyao/shen_11_ch08_tower_corner_not_too_straight.mp3"],
    ch08_tower_window: ["assets/audio/voice/shen_zhiyao/shen_12_ch08_tower_window_pause_one_second.mp3"],
    ch08_dusk: ["assets/audio/voice/shen_zhiyao/shen_08_stay_longer.mp3"],
    ch08_sui_stops_you: [
      "assets/audio/voice/sui/sui_05_ch08_stop.mp3",
      "assets/audio/voice/sui/sui_06_ch08_return_path.mp3",
    ],
    ch08_wall_lesson: [
      "assets/audio/voice/sui/sui_07_ch08_wall_lesson.mp3",
      "assets/audio/voice/sui/sui_08_ch08_structure.mp3",
    ],
    ch08_sui_first_defense: ["assets/audio/voice/sui/sui_09_ch08_first_defense.mp3"],
    ch08_sui_reveal: ["assets/audio/voice/sui/sui_10_ch08_reveal.mp3"],
    ch08_kui_reveal: ["assets/audio/voice/kui/kui_02_ch08_kui_reveal_slow.mp3"],
    ch08_bookroom_review: ["assets/audio/voice/sui/sui_11_ch08_bookroom_review.mp3"],
    ch08_bookroom_spark: ["assets/audio/voice/sui/sui_12_ch08_bookroom_spark.mp3"],
    ch08_clash: ["assets/audio/voice/sui/sui_13_ch08_clash.mp3"],
    ch08_clash2: ["assets/audio/voice/kui/kui_04_ch08_clash2_all_endings.mp3"],
    ch08_clash3: ["assets/audio/voice/sui/sui_15_ch08_clash3.mp3"],

    ch03_log_gap: ["assets/audio/voice/sui/sui_16_ch03_log_gap.mp3"],
    ch03_kui_process: ["assets/audio/voice/kui/kui_05_ch03_kui_process_signature.mp3"],
    ch03_who: [
      "assets/audio/voice/cheng_ye/cheng_02_self_intro.mp3",
      "assets/audio/voice/cheng_ye/cheng_03_input_spec.mp3",
    ],
    ch03_slot_intro: ["assets/audio/voice/cheng_ye/cheng_04_make_it_spit.mp3"],
    ch03_lin_name: ["assets/audio/voice/lin_che/lin_09_ch03_lin_name_result_not_start.mp3"],
    ch03_yellow_banter: [
      "assets/audio/voice/cheng_ye/cheng_08_ch03_yellow_banter_overtime.mp3",
      "assets/audio/voice/lin_che/lin_12_ch03_yellow_banter_after_system.mp3",
    ],
    ch03_kui_trace_offer: ["assets/audio/voice/kui/kui_06_ch03_kui_trace_offer_auto_fix.mp3"],
    ch03_trace_intro: ["assets/audio/voice/lin_che/lin_10_ch03_trace_intro_do_not_clean.mp3"],
    ch03_trace_lin_confirm: ["assets/audio/voice/lin_che/lin_13_ch03_trace_lin_confirm_evidence_chain.mp3"],
    ch03_trace_chip: ["assets/audio/voice/lin_che/lin_14_ch03_trace_chip_uncleaned_error.mp3"],
    ch03_trace_banter_lin: ["assets/audio/voice/lin_che/lin_15_ch03_trace_banter_not_praise.mp3"],
    ch03_kui_tempt: ["assets/audio/voice/kui/kui_07_ch03_kui_tempt_three_seconds.mp3"],

    ch04_meet_yu: ["assets/audio/voice/yu_huaijin/yu_01_ch04_meet_seen_sentence.mp3"],
    ch04_ask_auto: ["assets/audio/voice/yu_huaijin/yu_03_ch04_ask_auto_missing_people.mp3"],
    ch04_after_review: ["assets/audio/voice/yu_huaijin/yu_05_ch04_after_review_not_report.mp3"],
    ch04_interact: ["assets/audio/voice/yu_huaijin/yu_06_ch04_interact_no_conclusion.mp3"],
    ch04_journal_source: ["assets/audio/voice/yu_huaijin/yu_07_ch04_journal_source_not_only_memory.mp3"],
    ch04_journal_voice: ["assets/audio/voice/yu_huaijin/yu_08_ch04_journal_voice_tone_as_evidence.mp3"],
    ch04_kui_close: ["assets/audio/voice/kui/kui_08_ch04_kui_close_efficiency.mp3"],

    ch11_reveal2: ["assets/audio/voice/sui/sui_20_ch11_reveal2.mp3"],
  },
};

let _fileBgm = null;
let _fileBgmKey = "";
let _fileVo = null;
let _fileVoSeq = 0;
let _pendingVoPaths = null;
let _pendingVoRetryArmed = false;
let _audioExperienceReady = false;

const AUDIO_MIX_KEY = "fcfm_audio_mix_v2";
const AUDIO_MIX_DEFAULTS = {
  bgm: 0.18,
  sfx: 0.9,
  vo: 0.86,
  bgmMuted: false,
  sfxMuted: false,
  voMuted: false,
};
let _audioMix = loadAudioMix();

function loadAudioMix() {
  try {
    const saved = JSON.parse(localStorage.getItem(AUDIO_MIX_KEY) || "{}");
    const next = { ...AUDIO_MIX_DEFAULTS };
    ["bgm", "sfx", "vo"].forEach((key) => {
      if (Number.isFinite(Number(saved[key]))) next[key] = Number(saved[key]);
    });
    return next;
  } catch (e) {
    return { ...AUDIO_MIX_DEFAULTS };
  }
}

function saveAudioMix() {
  try {
    const { bgm, sfx, vo } = _audioMix;
    localStorage.setItem(AUDIO_MIX_KEY, JSON.stringify({ bgm, sfx, vo }));
  } catch (e) {}
}

function bgmVolume(ducked) {
  if (_audioMix.bgmMuted) return 0;
  return Math.max(0, Math.min(1, _audioMix.bgm * (ducked ? 0.35 : 1)));
}

function voVolume() {
  if (_audioMix.voMuted) return 0;
  return Math.max(0, Math.min(1, _audioMix.vo));
}

function sfxVolume() {
  if (_audioMix.sfxMuted) return 0;
  return Math.max(0, Math.min(1, _audioMix.sfx));
}

function applyAudioMix() {
  if (_fileBgm) _fileBgm.volume = bgmVolume(false);
  if (_fileVo) _fileVo.volume = voVolume();
  updateAudioActivityState();
}

function setAudioMix(partial) {
  _audioMix = { ..._audioMix, ...partial };
  saveAudioMix();
  applyAudioMix();
  renderAudioMixerState();
}

function setFileBgm(key) {
  const src = FILE_AUDIO.bgm[key];
  if (!src) return;
  if (_fileBgmKey === key) {
    if (_fileBgm) {
      _fileBgm.volume = bgmVolume(false);
      if (_fileBgm.paused) _fileBgm.play().catch(() => {});
      updateAudioActivityState();
    }
    return;
  }
  _fileBgmKey = key;
  if (_fileBgm) {
    try { _fileBgm.pause(); } catch (e) {}
  }
  _fileBgm = new Audio(src);
  _fileBgm.loop = true;
  _fileBgm.preload = "auto";
  _fileBgm.volume = bgmVolume(false);
  _fileBgm.onplay = updateAudioActivityState;
  _fileBgm.onpause = updateAudioActivityState;
  _fileBgm.onended = updateAudioActivityState;
  _fileBgm.play().catch(() => updateAudioActivityState());
  updateAudioActivityState();
}

function setFileBgmForNode(nodeId) {
  if (nodeId === "ch11_identity") setFileBgm("ending");
  else setFileBgm("mid");
}

function cueEndingBgm() {
  setFileBgm("ending");
}

function shouldKeepEndingBgm() {
  return !!(S && (S._endingLocked || S.nodeId === "ch11_identity")) || document.body.dataset.nodeId === "ch11_identity";
}

function duckFileBgm(active) {
  if (_fileBgm) _fileBgm.volume = bgmVolume(active);
}

function playFileVo(paths) {
  if (_audioMix.voMuted) { updateAudioActivityState(); return; }
  const list = (Array.isArray(paths) ? paths : [paths]).filter(Boolean);
  if (!list.length) return;
  _pendingVoPaths = list;
  const seq = ++_fileVoSeq;
  if (_fileVo) {
    try { _fileVo.pause(); } catch (e) {}
    _fileVo = null;
    updateAudioActivityState();
  }
  const playAt = (index) => {
    if (seq !== _fileVoSeq) return;
    if (index >= list.length) {
      _fileVo = null;
      updateAudioActivityState();
      duckFileBgm(false);
      return;
    }
    duckFileBgm(true);
    const audio = new Audio(list[index]);
    _fileVo = audio;
    audio.preload = "auto";
    audio.volume = voVolume();
    audio.onplay = updateAudioActivityState;
    audio.onpause = updateAudioActivityState;
    audio.onended = () => playAt(index + 1);
    audio.onerror = () => {
      updateAudioActivityState();
      playAt(index + 1);
    };
    const playPromise = audio.play();
    if (seq === _fileVoSeq) _pendingVoPaths = null;
    if (playPromise && playPromise.catch) {
      playPromise.catch(() => {
        if (seq === _fileVoSeq) _pendingVoPaths = list;
        schedulePendingVoRetry();
        duckFileBgm(false);
      });
    }
    updateAudioActivityState();
  };
  playAt(0);
}

function playNodeVoice(nodeId) {
  playFileVo(FILE_AUDIO.voice[nodeId]);
}

function schedulePendingVoRetry() {
  if (_pendingVoRetryArmed) return;
  _pendingVoRetryArmed = true;
  const retry = () => {
    _pendingVoRetryArmed = false;
    if (_pendingVoPaths) playFileVo(_pendingVoPaths);
  };
  ["pointerdown", "touchstart", "click", "keydown"].forEach((eventName) => {
    document.addEventListener(eventName, retry, { once: true, passive: true });
  });
}

function initAudioExperience() {
  if (_audioExperienceReady) return;
  _audioExperienceReady = true;
  const boot = () => {
    try {
      const ctx = audioCtx();
      if (ctx && ctx.state === "suspended") ctx.resume();
      applyAudioMix();
      const pending = _pendingVoPaths;
      if (pending) playFileVo(pending);
      if (shouldKeepEndingBgm()) cueEndingBgm();
      else if (S && document.body.dataset.nodeId) setFileBgmForNode(document.body.dataset.nodeId);
      else setFileBgm("opening");
    } catch (e) {}
  };
  ["pointerdown", "touchstart", "click", "keydown"].forEach((eventName) => {
    document.addEventListener(eventName, boot, { once: true, passive: true });
  });
}

window.__fileAudioDebug = () => ({
  mix: { ..._audioMix },
  bgmKey: _fileBgmKey,
  bgmSrc: _fileBgm ? _fileBgm.currentSrc : "",
  bgmPaused: _fileBgm ? _fileBgm.paused : true,
  bgmVolume: _fileBgm ? _fileBgm.volume : 0,
  voSrc: _fileVo ? _fileVo.currentSrc : "",
  voPaused: _fileVo ? _fileVo.paused : true,
  voCurrentTime: _fileVo ? _fileVo.currentTime : 0,
  voDuration: _fileVo ? _fileVo.duration : 0,
  voReadyState: _fileVo ? _fileVo.readyState : 0,
  voError: _fileVo && _fileVo.error ? _fileVo.error.code : 0,
  pendingVo: Array.isArray(_pendingVoPaths) ? _pendingVoPaths.slice() : null,
});

function pct(v) {
  return Math.round(Math.max(0, Math.min(1, Number(v) || 0)) * 100);
}

function renderAudioMixerState() {
  const root = $("audioMixer");
  if (!root) return;
  [["bgm", "bgmMuted"], ["sfx", "sfxMuted"], ["vo", "voMuted"]].forEach(([key, mutedKey]) => {
    const slider = $("audioMix_" + key);
    const value = $("audioMix_" + key + "_value");
    const toggle = $("audioMix_" + key + "_mute");
    if (slider) slider.value = String(pct(_audioMix[key]));
    if (value) value.textContent = String(pct(_audioMix[key]));
    if (toggle) {
      const isOn = !_audioMix[mutedKey];
      toggle.textContent = isOn ? "开" : "关";
      toggle.title = isOn ? "当前已开启，点击关闭" : "当前已关闭，点击开启";
      toggle.setAttribute("aria-pressed", String(isOn));
      toggle.classList.toggle("is-on", isOn);
    }
  });
  updateAudioActivityState();
}

function updateAudioActivityState() {
  const toggle = $("audioMixerToggle");
  if (!toggle) return;
  const bgmActive = !!(_fileBgm && !_fileBgm.paused && !_audioMix.bgmMuted && bgmVolume(false) > 0);
  const voActive = !!(_fileVo && !_fileVo.paused && !_audioMix.voMuted && voVolume() > 0);
  toggle.classList.toggle("is-bgm-playing", bgmActive);
  toggle.classList.toggle("is-vo-playing", voActive);
  toggle.setAttribute("aria-label", voActive ? "角色台词播放中，打开声音设置" : bgmActive ? "背景音乐播放中，打开声音设置" : "打开声音设置");
}

function closeAudioMixer() {
  const root = $("audioMixer");
  const toggle = $("audioMixerToggle");
  if (!root) return;
  root.classList.remove("open");
  if (toggle) toggle.setAttribute("aria-expanded", "false");
}

function createAudioMixer() {
  if ($("audioMixer")) return;
  const wrap = document.createElement("div");
  wrap.id = "audioMixer";
  wrap.className = "audio-mixer";
  wrap.innerHTML = `
    <button type="button" class="audio-mixer-toggle" id="audioMixerToggle" aria-expanded="false" title="声音">♪</button>
    <section class="audio-mixer-panel" id="audioMixerPanel" aria-label="声音设置">
      <div class="audio-mixer-head">声音</div>
      ${[
        ["bgm", "背景"],
        ["sfx", "特效"],
        ["vo", "台词"],
      ].map(([key, label]) => `
        <label class="audio-mix-row">
          <span>${label}</span>
          <input id="audioMix_${key}" type="range" min="0" max="100" value="${pct(_audioMix[key])}">
          <output id="audioMix_${key}_value">${pct(_audioMix[key])}</output>
          <button type="button" id="audioMix_${key}_mute" aria-pressed="true">开</button>
        </label>`).join("")}
    </section>`;
  document.body.appendChild(wrap);
  $("audioMixerToggle").onclick = (e) => {
    e.stopPropagation();
    const open = wrap.classList.toggle("open");
    $("audioMixerToggle").setAttribute("aria-expanded", String(open));
  };
  $("audioMixerPanel").addEventListener("pointerdown", (e) => e.stopPropagation());
  document.addEventListener("pointerdown", (e) => {
    if (wrap.classList.contains("open") && !wrap.contains(e.target)) closeAudioMixer();
  });
  [["bgm", "bgmMuted"], ["sfx", "sfxMuted"], ["vo", "voMuted"]].forEach(([key, mutedKey]) => {
    const slider = $("audioMix_" + key);
    const mute = $("audioMix_" + key + "_mute");
    slider.oninput = () => setAudioMix({ [key]: Number(slider.value) / 100 });
    mute.onclick = () => setAudioMix({ [mutedKey]: !_audioMix[mutedKey] });
  });
  renderAudioMixerState();
  applyAudioMix();
}

let _audioCtx = null;
function audioCtx() {
  if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return _audioCtx;
}
function playSfx(type) {
  const vol = sfxVolume();
  if (vol <= 0) return;
  try {
    const ctx = audioCtx();
    if (type === "victory") {
      [660, 880, 1175].forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + index * 0.08;
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type = "sine";
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.12 * vol, start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
        osc.start(start); osc.stop(start + 0.24);
      });
      return;
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0.08 * vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    if (type === "click") { osc.frequency.value = 880; osc.type = "sine"; }
    else if (type === "choice") { osc.frequency.value = 660; osc.type = "triangle"; }
    else if (type === "spark") { osc.frequency.value = 520; osc.type = "sine"; gain.gain.value = 0.12 * vol; }
    else if (type === "error") { osc.frequency.value = 220; osc.type = "sawtooth"; }
    else if (type === "success") { osc.frequency.value = 1040; osc.type = "sine"; }
    osc.start(t); osc.stop(t + 0.2);
  } catch (e) {}
}

/* ===== 辅助 ===== */
const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
const clampPct = (v) => Math.max(0, Math.min(100, Math.round(Number(v || 0) * 10) / 10));
const pctText = (v) => Number.isInteger(Number(v)) ? String(Math.round(Number(v))) : Number(v).toFixed(1);

function newState(alloc) {
  const ab = {};
  ABILITIES.forEach((c) => { ab[c] = alloc && alloc[c] != null ? alloc[c] : 0; });
  return {
    ab, nickname: "", gender: "n",
    day: 1, spark: 50, shift: 0, shiftRevealed: false, kuiRevealed: false,
    exploration: 0, designExploration: 0,
    partner: null, mainPartner: null, metPartners: [],
    suiRevealed: false, cards: [], sparkCards: [], mementos: [],
    nodeId: STORY_START, panelSeen: false,
    dayFrac: 0, lastTick: Date.now(),
    allocDone: false, profileDone: false,
    flags: {},
    districtProgress: { design: 0, tech: 0, culture: 0, med: 0, biz: 0 },
    currentDistrict: null,
    onMapHub: false,
    dormOnly: false,
    journal: [],
    lastAway: Date.now(),
  };
}

function setPaused(p) { _paused = !!p; }
function isPaused() {
  return _paused || document.hidden ||
    ($("cinematic") && $("cinematic").style.display === "block");
}

/* 驻城日计时 */
function tickDays() {
  if (!S || isPaused()) { if (S) S.lastTick = Date.now(); return; }
  const now = Date.now();
  const dt = now - (S.lastTick || now);
  S.lastTick = now;
  S.dayFrac = (S.dayFrac || 0) + dt / GAME.dayMs;
  while (S.dayFrac >= 1 && S.day < GAME.maxDays) {
    S.dayFrac -= 1; S.day++;
  }
  updateHUD();
  checkShiftEnding();
}

function checkShiftEnding() {
  if (!S || S._endingLocked || !S.shiftRevealed) return;
  if (S.shift >= 100) revealShiftMeter();
}

function startDayTimer() {
  if (_dayTimer) clearInterval(_dayTimer);
  _dayTimer = setInterval(tickDays, 1000);
}
document.addEventListener("visibilitychange", () => {
  if (!S) return;
  if (document.hidden) S.lastAway = Date.now();
  else noteAwayReturn();
});

function elapsedPhrase(ms) {
  const m = ms / 60000;
  if (m < 3) return "过了一阵子";
  if (m < 5) return "大半天";
  if (m < 10) return "整整一天";
  return "好几日";
}

function logJournal(text) {
  if (!S || !text) return;
  if (!S.journal) S.journal = [];
  const line = String(text).replace(/<[^>]+>/g, "").split("\n")[0].slice(0, 100);
  if (!line) return;
  S.journal.unshift({ t: Date.now(), text: line });
  if (S.journal.length > 24) S.journal.length = 24;
}

function noteAwayReturn() {
  if (!S) return;
  const away = Date.now() - (S.lastAway || Date.now());
  if (away > 120000) {
    logJournal(`你暂离了一段时间（${elapsedPhrase(away)}）。城里的灯还在等你回来。`);
  }
  S.lastAway = Date.now();
}

function openDiary() {
  if (!S) return;
  noteAwayReturn();
  setPaused(true);
  $("mgOverlay").classList.add("show");
  $("mgCard").className = "card mg-card diary-card";
  const rows = (S.journal || []).map((j, i) => {
    const gap = i < S.journal.length - 1 ? j.t - S.journal[i + 1].t : 0;
    const when = i === 0 && gap > 120000 ? ` · ${elapsedPhrase(gap)}前` : "";
    return `<article class="diary-row">
      <span class="diary-mark">${String(i + 1).padStart(2, "0")}</span>
      <div><b>第${S.day}日${when}</b><p>${htmlEscape(j.text)}</p></div>
    </article>`;
  }).join("");
  $("mgCard").innerHTML = `<section class="mg-shell diary-shell">
    <button type="button" class="close mg-close" onclick="closeDiary()" aria-label="关闭驻城日记">✕</button>
    <header class="mg-head diary-head">
      <span class="mg-eyebrow">CITY LOG / RESIDENCE JOURNAL</span>
      <h3>驻城日记</h3>
      <p>记录你离开期间发生的事，以及时间如何在城里流逝。</p>
    </header>
    <div class="diary-list">${rows || '<div class="diary-empty"><b>暂无记录</b><span>旅途刚开始，日记还是空白。</span></div>'}</div>
    <div class="mg-actions diary-actions"><button class="btn fire mg-primary" onclick="closeDiary()">合上</button></div>
  </section>`;
}

function closeDiary() { setPaused(false); $("mgOverlay").classList.remove("show"); }

/* ===== 存档 ===== */
function saveGame(slot) {
  if (!S || slot == null) return;
  try {
    localStorage.setItem(GAME.saveKey + slot, JSON.stringify({
      v: GAME.version, savedAt: Date.now(), slot,
      state: { ...S, lastTick: undefined, dayFrac: 0 },
    }));
  } catch (e) {}
}
function loadSaveMeta(slot) {
  try {
    const raw = localStorage.getItem(GAME.saveKey + slot);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
function loadGame(slot) {
  const p = loadSaveMeta(slot);
  if (!p || !p.state) return false;
  S = p.state; S.lastTick = Date.now();
  normalizeStateCollections();
  return true;
}
function deleteSave(slot) { localStorage.removeItem(GAME.saveKey + slot); }

function normalizeStateCollections() {
  if (!S) return;
  if (!S.flags) S.flags = {};
  if (!Array.isArray(S.cards)) S.cards = [];
  if (!Array.isArray(S.sparkCards)) S.sparkCards = [];
  if (!Array.isArray(S.mementos)) S.mementos = [];
  if (!Array.isArray(S.metPartners)) S.metPartners = [];
  if (!S.districtProgress) S.districtProgress = { design: 0, tech: 0, culture: 0, med: 0, biz: 0 };
}

/* ===== 场景切换（带淡入淡出）===== */
function fadeScene(k, onDone) {
  if (k === _currentBgKey) { if (onDone) onDone(); return; }
  _currentBgKey = k;
  const sc = $("scene");
  const filt = BG_FILTER[k] || "";
  sc.style.filter = filt;
  sc.classList.add("fade-out");
  setTimeout(() => {
    loadImageChain([BG[k], BG["title-splash"], BG.map], (url) => {
      sc.style.backgroundImage = `url('${url}')`;
      requestAnimationFrame(() => {
        sc.classList.remove("fade-out");
        if (onDone) onDone();
      });
    }, () => {
      sc.classList.remove("fade-out");
      if (onDone) onDone();
    });
  }, GAME.sceneFadeMs);
}

function setScene(k) {
  if (k === _currentBgKey) return;
  _currentBgKey = k;
  const sc = $("scene");
  sc.style.filter = BG_FILTER[k] || "";
  sc.classList.add("loading");
  loadImageChain([BG[k], BG["title-splash"], BG.map], (url) => {
    sc.style.backgroundImage = `url('${url}')`;
    sc.classList.remove("loading");
  }, () => { sc.classList.remove("loading"); });
}

/* 火星粒子 */
function makeEmbers(count) {
  const fx = $("fx"); if (!fx) return;
  fx.innerHTML = "";
  const n = count || 14;
  for (let i = 0; i < n; i++) {
    const e = document.createElement("span");
    e.className = "ember";
    e.style.left = Math.random() * 100 + "%";
    e.style.bottom = Math.random() * 50 + "%";
    e.style.animationDuration = (3.5 + Math.random() * 5) + "s";
    e.style.animationDelay = Math.random() * 6 + "s";
    e.style.width = (3 + Math.random() * 3) + "px";
    e.style.height = e.style.width;
    fx.appendChild(e);
  }
}

function setUIMode(mode, extra) {
  const body = document.body;
  body.dataset.uiMode = mode || "field";
  if (extra && extra.speaker) body.dataset.speaker = extra.speaker;
  else delete body.dataset.speaker;
  if (extra && extra.district) body.dataset.district = extra.district;
  else if (!S || !S.currentDistrict) delete body.dataset.district;
}

/* 序列刻痕显示 */
function revealShiftMeter() {
  if (!S || S.shiftRevealed) return;
  S.shiftRevealed = true;
  const m = $("shiftMeter");
  if (m) m.style.display = "";
  updateHUD();
  playSfx("spark");
}

/* 应用效果 */
function applyEff(e) {
  if (!e || !S) return;
  const isKuiChoice = !!e.kuiChoice;
  let kui = false;
  if (isKuiChoice) {
    const min = Number(GAME.kuiShiftMin || 8);
    const max = Number(GAME.kuiShiftMax || 10);
    const gain = Math.round((min + Math.random() * (max - min)) * 10) / 10;
    S.shift = clampPct((S.shift || 0) + gain);
    S.spark = clamp((S.spark || 0) - 10);
    S._lastKuiShiftGain = gain;
    kui = true;
  }
  for (const k in e) {
    const v = e[k];
    if (k === "kuiChoice") { kui = true; continue; }
    if (isKuiChoice && (k === "spark" || k === "shift" || k === "exploration")) continue;
    if (k === "flag" && typeof v === "string") { S.flags[v] = true; continue; }
    if (ABILITIES.includes(k)) { if (v) S.ab[k] = clamp(S.ab[k] + v); }
    else if (k === "shift") { S.shift = clampPct(S.shift + v); if (v > 0) kui = true; }
    else if (k === "spark") { S.spark = clamp(S.spark + v); }
    else if (k === "exploration") {
      S.exploration = clamp(S.exploration + v);
      if (S.currentDistrict) bumpDistrict(S.currentDistrict, v);
      else S.designExploration = clamp((S.designExploration || 0) + v);
    }
  }
  if (kui) revealShiftMeter();
  updateHUD();
}

/* ===== HUD ===== */
function updateHUD() {
  if (!S) return;
  $("hDay").textContent = S.day;
  $("hPhase").textContent = S.onMapHub ? "街区选择" : S.dormOnly ? "书屋整理" : S.shift >= 75 && S.shiftRevealed ? "序列干扰" : "驻城倒计时";
  const sm = $("shiftMeter");
  if (sm) sm.style.display = S.shiftRevealed ? "" : "none";
  const set = (b, v, l) => {
    if ($(b)) $(b).style.width = v + "%";
    if (l && $(l)) $(l).textContent = v;
    const meter = $(b) && $(b).closest ? $(b).closest(".meter") : null;
    if (meter) meter.dataset.value = String(v);
  };
  set("hSpark", S.spark, "hSparkV");
  set("hShift", S.shift, "hShiftV");
  if ($("hShiftV")) $("hShiftV").textContent = pctText(S.shift);
  set("hExp", S.exploration, "hExpV");
  const bm = $("btnMap");
  if (bm) {
    bm.style.display = (S.dormOnly || S.onMapHub || (S.flags && S.flags.intro_done)) ? "inline-flex" : "none";
    bm.classList.toggle("active", !!S.onMapHub);
  }
  const bb = $("btnBase");
  if (bb) {
    const canOpenBookroom = !!(S.onMapHub || S.dormOnly);
    bb.disabled = !canOpenBookroom;
    bb.title = canOpenBookroom ? "进入书屋" : "街区剧情进行中，先回到地图再进入书屋";
    bb.classList.toggle("active", !!S.dormOnly || document.body.dataset.uiMode === "bookroom");
  }
  const bp = $("btnPanel");
  if (bp) bp.classList.toggle("active", document.body.dataset.uiMode === "panel");
  const hud = $("hud");
  if (hud) {
    hud.dataset.mode = document.body.dataset.uiMode || "field";
    hud.dataset.map = S.onMapHub ? "open" : "closed";
    hud.dataset.shift = S.shiftRevealed ? "revealed" : "hidden";
  }
  document.body.dataset.sparkState = S.spark <= 25 ? "low" : S.spark >= 70 ? "high" : "normal";
  document.body.dataset.shiftState = S.shiftRevealed ? (S.shift >= 75 ? "danger" : "revealed") : "hidden";
}

/* ===== 标题画面（固定史诗主图 · FGO 式菜单）===== */
function showTitle() {
  _currentBgKey = null;
  hideBookroomDesk();
  setScene(TITLE_BG);
  setFileBgm("opening");
  $("hud").style.display = "none";
  $("dlg").style.display = "none";
  $("screen").style.display = "flex";
  $("screen").className = "center title-screen-wrap";
  setUIMode("title");
  document.body.classList.add("on-title");
  makeEmbers(24);
  $("screen").innerHTML = `
    <div class="title-layout">
      <header class="title-brand">
        <p class="title-kicker">腾讯 IEG 叙事竞赛 · 最终版游戏</p>
        <h1 class="game-title">${COPY.title}</h1>
        <div class="game-subtitle">${COPY.subtitle}</div>
        <p class="title-tagline">${COPY.tagline}</p>
      </header>
      <nav class="title-menu">
        <button class="title-entry primary" onclick="showNewGame()">
          <span class="te-label">开始新游戏</span>
          <span class="te-hint">入城 · 三十驻城日</span>
        </button>
        <button class="title-entry" onclick="showContinue()">
          <span class="te-label">继续游戏</span>
          <span class="te-hint">读取存档</span>
        </button>
        <button class="title-entry ghost" onclick="showHowto()">
          <span class="te-label">玩法介绍</span>
          <span class="te-hint">竞赛说明</span>
        </button>
        <button class="title-entry ghost" onclick="toggleFullscreen()">
          <span class="te-label">全屏</span>
          <span class="te-hint">沉浸模式</span>
        </button>
      </nav>
      <footer class="title-footer">
        <span class="title-link">最终版游戏</span>
      </footer>
    </div>`;
}

function showHowto() {
  $("screen").innerHTML = `
    <h1 style="font-size:22px">玩法介绍</h1>
    <div class="sub" style="text-align:left;white-space:pre-line;max-width:520px">${COPY.howto}</div>
    <button class="btn" onclick="showTitle()">返回</button>`;
}

/* ===== 昵称输入 ===== */
function showProfile() {
  $("screen").style.display = "flex";
  $("screen").className = "center profile-screen";
  $("screen").innerHTML = `
    <section class="profile-module">
      <header class="profile-head">
        <span class="mg-eyebrow">FCFM MODULE</span>
        <h1>登入登记</h1>
        <p>这座城市需要记住你的名字。</p>
      </header>
      <label class="tag">昵称（2–8字）</label>
      <input type="text" id="inpName" maxlength="12" placeholder="输入你的名字" autocomplete="off" />
      <label class="tag" style="margin-top:14px">性别</label>
      <select id="inpGender">
        <option value="m">男</option>
        <option value="f">女</option>
        <option value="n">不指定</option>
      </select>
      <button class="btn fire btn-xl profile-submit" onclick="submitProfile()">下一步 · 分配能力</button>
    </section>`;
  setTimeout(() => $("inpName") && $("inpName").focus(), 100);
}

function submitProfile() {
  const name = ($("inpName").value || "").trim();
  if (name.length < 2) { playSfx("error"); $("inpName").style.borderColor = "var(--error)"; return; }
  S.nickname = name;
  S.gender = $("inpGender").value;
  S.profileDone = true;
  playSfx("spark");
  showAlloc();
}

/* ===== 能力分配 ===== */
function showAlloc() {
  if (!S._alloc) {
    S._alloc = {}; ABILITIES.forEach((c) => { S._alloc[c] = 0; });
  }
  const remainPoints = () => GAME.allocTotal - ABILITIES.reduce((s, c) => s + S._alloc[c], 0);
  const matchesTemplate = (tpl) => ABILITIES.every((c) => Number(S._alloc[c] || 0) === Number(tpl.alloc[c] || 0));
  const updateAllocView = () => {
    const remain = remainPoints();
    const remainNode = $("allocRem");
    if (remainNode) remainNode.textContent = String(remain);
    const finish = $("allocFinish");
    if (finish) finish.disabled = !!remain;
    document.querySelectorAll(".tpl-card").forEach((btn) => {
      const tpl = ALLOC_TEMPLATES.find((t) => t.id === btn.dataset.tpl);
      btn.classList.toggle("on", !!tpl && matchesTemplate(tpl));
    });
    ABILITIES.forEach((c) => {
      const value = document.querySelector(`.alloc-val[data-c="${c}"]`);
      if (value) value.textContent = String(S._alloc[c] || 0);
      const minus = document.querySelector(`button[data-alloc-c="${c}"][data-d="-1"]`);
      const plus = document.querySelector(`button[data-alloc-c="${c}"][data-d="1"]`);
      if (minus) minus.disabled = (S._alloc[c] || 0) <= GAME.allocMin;
      if (plus) plus.disabled = remain <= 0 || (S._alloc[c] || 0) >= GAME.allocMax;
    });
  };
  const render = () => {
    let remain = GAME.allocTotal - ABILITIES.reduce((s, c) => s + S._alloc[c], 0);
    $("screen").className = "center alloc-screen";
    $("screen").style.display = "flex";
    $("screen").innerHTML = `
      <section class="card allocPanel fc-alloc-panel">
        <header class="alloc-head">
          <span class="mg-eyebrow">FCFM MODULE</span>
          <h1>分配能力点</h1>
          <p>共 <b>${GAME.allocTotal}</b> 点。先选模板，再微调你进入未来之城时带着的倾向。</p>
          <strong class="alloc-remain">剩余点数：<b id="allocRem">${remain}</b></strong>
        </header>
        <div class="alloc-layout">
          <section class="alloc-templates">
            <div class="tag">快速模板</div>
            <div class="tpl-grid" id="tplGrid"></div>
          </section>
          <section class="alloc-manual">
            <div class="tag">微调八维</div>
            <div id="allocRows" class="alloc-rows"></div>
          </section>
        </div>
        <footer class="alloc-actions">
          <button class="btn fire btn-xl" id="allocFinish" ${remain ? "disabled" : ""} onclick="finishAlloc()">进入未来之城 ▸</button>
        </footer>
      </section>`;
    const tg = $("tplGrid");
    ALLOC_TEMPLATES.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "tpl-card";
      b.dataset.tpl = t.id;
      b.innerHTML = `<b>${t.name}</b><span class="tag">${t.desc}</span>`;
      b.onclick = () => {
        S._alloc = { ...t.alloc };
        b.classList.add("pulse");
        window.setTimeout(() => b.classList.remove("pulse"), 260);
        updateAllocView();
        playSfx("click");
      };
      tg.appendChild(b);
    });
    const rows = $("allocRows");
    ABILITIES.forEach((c) => {
      const row = document.createElement("div");
      row.className = "alloc-row";
      row.innerHTML = `<span>${ABILITY_NAME[c]}</span>
        <button type="button" data-alloc-c="${c}" data-d="-1">−</button>
        <span class="alloc-val" data-c="${c}">${S._alloc[c]}</span>
        <button type="button" data-alloc-c="${c}" data-d="1">+</button>`;
      row.querySelectorAll("button").forEach((btn) => {
        btn.onclick = () => {
          const d = +btn.dataset.d;
          const cur = S._alloc[btn.dataset.allocC];
          const remainNow = remainPoints();
          if (d > 0 && (remainNow <= 0 || cur >= GAME.allocMax)) return;
          if (d < 0 && cur <= GAME.allocMin) return;
          S._alloc[btn.dataset.allocC] = cur + d;
          const value = row.querySelector(".alloc-val");
          if (value) {
            value.classList.add("bump");
            window.setTimeout(() => value.classList.remove("bump"), 240);
          }
          playSfx("click");
          updateAllocView();
        };
      });
      rows.appendChild(row);
    });
    updateAllocView();
  };
  render();
}

function finishAlloc() {
  S.ab = { ...S._alloc }; S.allocDone = true;
  document.body.classList.remove("on-title");
  setUIMode("field");
  $("screen").className = "center";
  $("screen").style.display = "none";
  $("hud").style.display = "flex";
  $("dlg").style.display = "block";
  startDayTimer(); updateHUD(); saveGame(S._slot);
  playSfx("spark");
  runNode(STORY_START);
}

/* ===== 存档选择 ===== */
function showNewGame() {
  $("screen").innerHTML = `<h1 style="font-size:22px">选择存档位置</h1>
    <div class="slot-grid" id="slots"></div>
    <button class="btn ghost" onclick="showTitle()">返回</button>`;
  const w = $("slots");
  for (let i = 1; i <= GAME.saveSlots; i++) {
    const meta = loadSaveMeta(i);
    const b = document.createElement("button");
    b.className = "slot" + (meta ? "" : " empty");
    const st = meta && meta.state;
    b.innerHTML = meta
      ? `<b>存档 ${i}</b><span class="tag">${st.nickname || "你"} · 第${st.day}日 · ${st.nodeId || ""}</span>`
      : `<b>存档 ${i}</b><span class="tag">空</span>`;
    b.onclick = () => { playSfx("click"); startNewGame(i, !!meta); };
    w.appendChild(b);
  }
}

function startNewGame(slot, overwrite) {
  if (overwrite && !confirm("覆盖此存档？")) return;
  S = newState({}); S._slot = slot;
  playCinematicV2(CINEMATIC_VOL1, () => { playSfx("spark"); showProfile(); });
}

function showContinue() {
  $("screen").innerHTML = `<h1 style="font-size:22px">继续游戏</h1>
    <div class="slot-grid" id="slots"></div>
    <button class="btn ghost" onclick="showTitle()">返回</button>`;
  const w = $("slots");
  let any = false;
  for (let i = 1; i <= GAME.saveSlots; i++) {
    const meta = loadSaveMeta(i); if (!meta) continue;
    any = true;
    const st = meta.state;
    const b = document.createElement("button");
    b.className = "slot";
    b.innerHTML = `<b>存档 ${i}</b><span class="tag">${st.nickname || "你"} · 第${st.day}日</span>`;
    b.onclick = () => { playSfx("click"); loadGame(i); S._slot = i; resumeFromSave(); };
    w.appendChild(b);
  }
  if (!any) w.innerHTML = `<div class="sub">暂无存档</div>`;
}

function resumeFromSave() {
  $("screen").style.display = "none";
  $("hud").style.display = "flex";
  startDayTimer(); updateHUD();
  const n = NODES[S.nodeId || STORY_START];
  if (n && n.toHub) showMapHub(fmtText(n.text, S) || COPY.mapReturn);
  else { $("dlg").style.display = "block"; runNode(S.nodeId || STORY_START); }
}

/* ===== 开场CG v2（改进 Ken Burns + 字幕节奏）===== */
function playCinematicV2(shots, onDone) {
  const cv = $("cinematic");
  const wrap = $("cineImg");
  const photo = $("cinePhoto");
  const cap = $("cineCap");
  const ttl = $("cineTitle");
  const skipBtn = $("cineSkip");

  $("screen").style.display = "none";
  $("dlg").style.display = "none";
  $("hud").style.display = "none";
  setScene("title-splash");

  cv.style.display = "block";
  let i = 0;

  const finish = () => {
    if (_cineTimer) clearTimeout(_cineTimer);
    _cineTimer = null;
    cv.style.display = "none";
    if (photo) {
      photo.classList.remove("show", "kbIn", "kbOut", "kbL", "kbR");
      photo.removeAttribute("src");
    }
    cap.innerHTML = ""; ttl.textContent = ""; ttl.style.opacity = 0;
    skipBtn.onclick = null;
    if (onDone) onDone();
  };
  skipBtn.onclick = finish;

  const show = () => {
    if (i >= shots.length) { finish(); return; }
    const s = shots[i++];
    if (photo) photo.classList.remove("show", "kbIn", "kbOut", "kbL", "kbR");
    cap.style.opacity = 0; ttl.style.opacity = 0;

    const urls = [s.img].concat(s.fallbacks || [], CINE_FALLBACK.map((k) => BG[k]).filter(Boolean));
    loadImageChain(urls, (src) => {
      if (!photo) return;
      photo.className = "cine-photo show " + (s.kb || "kbIn");
      photo.src = src;
      cap.className = "cine-cap " + (s.capCls || "");
      cap.innerHTML = s.cap || "";
      requestAnimationFrame(() => {
        cap.style.opacity = 1;
        if (s.title) { ttl.textContent = s.title; ttl.style.opacity = 1; }
      });
      _cineTimer = setTimeout(() => {
        photo.classList.remove("show");
        cap.style.opacity = 0; ttl.style.opacity = 0;
        _cineTimer = setTimeout(show, 700);
      }, s.dur || 4200);
    }, () => {
      cap.className = "cine-cap " + (s.capCls || "");
      cap.innerHTML = s.cap || "";
      cap.style.opacity = 1;
      _cineTimer = setTimeout(show, (s.dur || 3200) + 700);
    });
  };
  show();
}

/* ===== 街区 / 地图枢纽 ===== */
function districtUnlocked(id) {
  const d = DISTRICTS[id];
  if (!d || d.locked) return false;
  if (!d.unlockFlag) return true;
  const doneMatch = String(d.unlockFlag).match(/^(.+)_done$/);
  if (doneMatch && districtProgress(doneMatch[1]) >= 100) return true;
  return !!(S.flags && S.flags[d.unlockFlag]);
}

function districtProgress(id) {
  return (S.districtProgress && S.districtProgress[id]) || 0;
}

function setDistrictProgress(id, v) {
  if (!S.districtProgress) S.districtProgress = {};
  S.districtProgress[id] = clamp(v);
  if (id === "design") S.designExploration = S.districtProgress[id];
}

function bumpDistrict(id, amt) {
  if (!id || !amt) return;
  setDistrictProgress(id, districtProgress(id) + amt);
}

function applyDistrictTheme(id) {
  const dlg = $("dlg");
  if (!dlg) return;
  if (id && DISTRICTS[id]) {
    dlg.dataset.district = DISTRICTS[id].theme;
    document.body.dataset.district = id;
  } else {
    dlg.removeAttribute("data-district");
    delete document.body.dataset.district;
  }
}

function showMapHub(intro) {
  S.onMapHub = true;
  S.dormOnly = false;
  hideBookroomDesk();
  setUIMode("map", { district: S.currentDistrict });
  $("screen").style.display = "none";
  showPartnerSprite(false);
  $("hud").style.display = "flex";
  setScene("map-hub");
  const hub = $("mapHub");
  if (hub) hub.style.display = "block";
  renderMapHotspots();
  $("dlg").style.display = "none";
  applyDistrictTheme(null);
  showMapNote(intro || COPY.mapReturn);
}

function hideMapHub() {
  S.onMapHub = false;
  const hub = $("mapHub");
  if (hub) hub.style.display = "none";
  hideMapNote();
  hideMapTooltip();
}

function ensureBookroomDeskLayer() {
  let layer = $("bookroomDeskLayer");
  if (!layer) {
    layer = document.createElement("div");
    layer.id = "bookroomDeskLayer";
    layer.className = "bookroom-desk-layer";
    $("app").appendChild(layer);
  }
  return layer;
}

function hideBookroomDesk() {
  const layer = $("bookroomDeskLayer");
  if (layer) layer.hidden = true;
}

function bookroomShelfSlotStyle(index, total) {
  const slots = [
    { left: 18, top: 32.7, scale: 0.88 },
    { left: 38, top: 33.0, scale: 0.94 },
    { left: 60, top: 32.5, scale: 0.98 },
    { left: 78, top: 33.0, scale: 0.92 },
    { left: 18, top: 60.0, scale: 0.9 },
  ];
  const slot = slots[index] || {
    left: 18 + (index % 4) * 20,
    top: 63.5 + Math.floor((index - 4) / 4) * 25,
    scale: 0.88,
  };
  const depth = index;
  const visibleTotal = Math.max(total, slots.length);
  return `--slot-left:${slot.left}%;--slot-top:${slot.top}%;--slot-depth:${depth};--slot-scale:${slot.scale};--slot-total:${visibleTotal};`;
}

function renderBookroomMementoButton(key, index, total, cls) {
  const m = MEMENTOS[key];
  if (!m) return "";
  const src = m.model || m.thumb;
  return `<button type="button" class="${cls || "bookroom-memento"}" style="${bookroomShelfSlotStyle(index, total)}--memento-focus:${m.modelFocus || "center"}" onclick="openMementoDetail('${key}')" aria-label="${m.name}">
    <span class="bookroom-memento-glow"></span>
    <img src="${imgUrl(src)}" alt="${m.name}">
    <b>${htmlEscape(m.name)}</b>
    <small>${htmlEscape(m.owner)}</small>
  </button>`;
}

function renderBookroomDesk() {
  const layer = ensureBookroomDeskLayer();
  const ownedMementos = syncMementosFromCards();
  const memCount = ownedMementos.length;
  const memTotal = Object.keys(MEMENTOS).length;
  const displayTotal = Math.max(memTotal, memCount, 1);
  _currentBgKey = "bookroom-shelf";
  const items = ownedMementos.map((key, i) => renderBookroomMementoButton(key, i, displayTotal)).join("");
  const emptySlots = Array.from({ length: Math.max(0, displayTotal - memCount) }, (_, i) => {
    const slotIndex = memCount + i;
    return `<span class="bookroom-empty-slot" style="${bookroomShelfSlotStyle(slotIndex, displayTotal)}" aria-hidden="true"></span>`;
  }).join("");
  layer.innerHTML = `
    <div class="bookroom-shelf-stage">
      <div class="bookroom-shelf-back"></div>
      <div class="bookroom-shelf-side shelf-left"></div>
      <div class="bookroom-shelf-side shelf-right"></div>
      <div class="bookroom-shelf-plane shelf-top"></div>
      <div class="bookroom-shelf-plane shelf-mid"></div>
      <div class="bookroom-shelf-plane shelf-bottom"></div>
      ${items}${emptySlots}
    </div>
    <div class="bookroom-desk-status">
      <span>BOOKROOM / MEMENTO SHELF</span>
      <b>纪念物 ${memCount}/${memTotal}</b>
    </div>
  `;
  layer.hidden = false;
}

let mapTooltipTimer = null;
let mapTooltipSuppressPassiveUntil = 0;

function hideMapTooltip() {
  if (mapTooltipTimer) {
    clearTimeout(mapTooltipTimer);
    mapTooltipTimer = null;
  }
  const tt = $("mapTooltip");
  if (!tt) return;
  tt.style.display = "none";
  tt.removeAttribute("data-state");
  tt.removeAttribute("data-side");
}

function mapNoteText(text) {
  const raw = String(text || COPY.mapReturn).replace(/\s+/g, " ").trim();
  const first = raw.split(/[。！？]/).filter(Boolean)[0] || raw;
  return first.length > 54 ? first.slice(0, 54) + "…" : first + (/[。！？]$/.test(first) ? "" : "。");
}

function showMapNote(text, state) {
  const note = $("mapNote");
  if (!note) return;
  note.hidden = false;
  note.dataset.state = state || "info";
  note.innerHTML = `<div><b>街区地图</b><span>${mapNoteText(text)}</span></div>`;
}

function showDistrictTravelLine(d) {
  $("dlg").style.display = "block";
  applyDistrictTheme(d.id);
  renderLine("narrator", `导光线在脚下亮起，你正在前往${d.name}。`, []);
}

function hideMapNote() {
  const note = $("mapNote");
  if (!note) return;
  note.hidden = true;
  note.innerHTML = "";
  note.removeAttribute("data-state");
}

function renderMapHotspots() {
  const wrap = $("mapHotspots");
  if (!wrap) return;
  wrap.innerHTML = "";
  const districts = Object.values(DISTRICTS);
  const preferred = districts.find((d) => d.id === S.currentDistrict && districtUnlocked(d.id) && districtProgress(d.id) < 100)
    || districts.find((d) => districtUnlocked(d.id) && districtProgress(d.id) < 100)
    || districts.find((d) => districtUnlocked(d.id))
    || districts[0];
  districts.forEach((d) => {
    const locked = !districtUnlocked(d.id);
    const prog = districtProgress(d.id);
    const done = prog >= 100;
    const recommended = preferred && d.id === preferred.id && !locked && !done;
    const el = document.createElement("button");
    el.type = "button";
    el.className = "map-zone" + (locked ? " locked" : done ? " done" : prog > 0 ? " active" : "");
    el.dataset.district = d.id;
    el.dataset.state = locked ? "locked" : done ? "done" : prog > 0 ? "active" : "open";
    if (recommended) el.dataset.recommended = "true";
    el.setAttribute("aria-label", `${d.name}，${locked ? "未解锁" : done ? "已完成" : prog > 0 ? "进行中" : "可探索"}，探索度 ${locked ? 0 : prog}%`);
    const h = d.hotspot;
    el.style.cssText = `left:${h.left};top:${h.top};width:${h.width};height:${h.height}`;
    const stateLabel = locked ? "未解锁" : done ? "已完成" : prog > 0 ? "进行中" : "可探索";
    el.innerHTML = `<img class="map-zone-thumb" src="${imgUrl(d.sceneImg || BG["map-hub"])}" alt=""/>
      <span class="map-zone-pin"></span>
      <div class="map-zone-label">
        <span class="map-zone-kicker">${d.lamp}</span>
        <span class="map-zone-name">${d.name}</span>
        <span class="map-zone-prog">${stateLabel} · ${locked ? "0" : prog}%</span>
      </div>`;
    el.onmouseenter = () => {
      if (Date.now() < mapTooltipSuppressPassiveUntil) return;
      showMapTooltip(d, locked, prog);
    };
    el.onmouseleave = hideMapTooltip;
    el.onfocus = () => {
      if (Date.now() < mapTooltipSuppressPassiveUntil) return;
      showMapTooltip(d, locked, prog);
    };
    el.onblur = hideMapTooltip;
    el.onclick = () => onMapZoneClick(d, locked, prog, done);
    wrap.appendChild(el);
  });
  if (canOpenFinale()) {
    const end = document.createElement("button");
    end.type = "button";
    end.className = "map-zone map-end";
    end.dataset.state = "finale";
    end.setAttribute("aria-label", "结束驻城，进入出城身份判定");
    end.style.cssText = "left:39%;top:39%;width:22%;height:16%";
    end.innerHTML = `<span class="map-zone-pin"></span>
      <div class="map-zone-label">
        <span class="map-zone-kicker">FINAL / DEPARTURE</span>
        <span class="map-zone-name">结束驻城</span>
        <span class="map-zone-prog">可继续刷题，也可现在出城</span>
      </div>`;
    end.onclick = () => {
      playSfx("spark");
      hideMapTooltip();
      hideMapNote();
      $("mapHub").style.display = "none";
      S.onMapHub = false;
      runNode("ch11_spark");
    };
    wrap.appendChild(end);
  }
}

function canOpenFinale() {
  if (!S || !S.districtProgress) return false;
  return ["design", "tech", "culture"].every((id) => districtProgress(id) >= 100 || S.flags[id + "_done"]);
}

function showMapTooltip(d, locked, prog, opts) {
  const tt = $("mapTooltip");
  if (!tt) return;
  if (mapTooltipTimer) {
    clearTimeout(mapTooltipTimer);
    mapTooltipTimer = null;
  }
  tt.style.display = "block";
  const done = prog >= 100;
  const stateLabel = locked ? "未解锁" : done ? "已完成" : prog > 0 ? "进行中" : "可探索";
  const next = locked
    ? (d.locked ? "后续卷开放" : "完成前置街区后开放")
    : done && d.partners && d.partners.length
      ? "可回访伙伴记录"
      : d.storyEntry
        ? (prog > 0 ? "继续当前街区剧情" : "进入街区主线")
        : "后续内容待开放";
  tt.dataset.state = locked ? "locked" : done ? "done" : prog > 0 ? "active" : "open";
  tt.innerHTML = `<img class="map-tip-img" src="${imgUrl(d.sceneImg || BG["map-hub"])}" alt=""/>
    <div class="map-tip-body">
      <div class="map-tip-kicker">DISTRICT BRIEF</div>
      <div class="map-tip-title" style="--district-color:${d.color}"><b>${d.name}</b><span>${stateLabel}</span></div>
      <div class="map-tip-row">${d.lamp} · ${d.desc}</div>
      <div class="map-tip-row"><span class="map-skills">能力方向：${d.abilities}</span></div>
      <div class="map-tip-progress"><span>探索度</span><b>${locked ? "0" : prog}%</b><i style="width:${locked ? 0 : prog}%"></i></div>
      <div class="map-tip-next">${next}</div>
    </div>`;
  if (opts && opts.temporary) {
    mapTooltipTimer = setTimeout(hideMapTooltip, opts.duration || 2200);
  }
  const hotspotLeft = Number.parseFloat(d.hotspot && d.hotspot.left);
  tt.dataset.side = Number.isFinite(hotspotLeft) && hotspotLeft > 50 ? "left" : "right";
}

function onMapZoneClick(d, locked, prog, done) {
  const playable = !!(d && d.storyEntry && NODES[d.storyEntry]);
  if (locked || !playable) {
    const duration = 2200;
    mapTooltipSuppressPassiveUntil = Date.now() + duration + 300;
    showMapTooltip(d, locked, prog, { temporary: true, duration });
    showMapNote(locked
      ? `${d.name} 的第一卷剧情尚未开放。先完成已点亮街区，后续卷会接入这条线。`
      : `${d.name} 已点亮，主线剧情后续接入。`, locked ? "locked" : "open");
    playSfx("error");
    return;
  }
  if (done && d.partners && d.partners.length) {
    hideMapHub();
    openDistrictPartnerPicker(d.id);
    return;
  }
  const currentNode = NODES[S.nodeId];
  const canResumeHere = prog > 0 && !done && S.currentDistrict === d.id && currentNode && currentNode.district === d.id;
  if (canResumeHere) {
    hideMapHub();
    S.currentDistrict = d.id;
    applyDistrictTheme(d.id);
    showDistrictTravelLine(d);
    runNode(S.nodeId, true);
    return;
  }
  if (d.storyEntry) {
    hideMapHub();
    S.currentDistrict = d.id;
    applyDistrictTheme(d.id);
    if (prog <= 0) setDistrictProgress(d.id, 1);
    showDistrictTravelLine(d);
    runNode(d.storyEntry, true);
  }
}

function openMapDorm() {
  if (!S.onMapHub && !S.dormOnly) return;
  hideMapHub();
  S.dormOnly = true;
  S.currentDistrict = null;
  applyDistrictTheme(null);
  setUIMode("bookroom");
  const scene = $("scene");
  if (scene) {
    scene.style.backgroundImage = "none";
    scene.style.filter = "none";
    scene.classList.remove("loading", "fade-out");
  }
  $("screen").style.display = "none";
  $("dlg").style.display = "none";
  $("hud").style.display = "flex";
  $("mgOverlay").classList.remove("show");
  renderBookroomDesk();
  updateHUD();
}

function openDistrictPartnerPicker(districtId) {
  const d = DISTRICTS[districtId];
  if (!d) return;
  setPaused(true);
  $("mgOverlay").classList.add("show");
  $("mgCard").className = "card partner-pick-card";
  $("mgCard").innerHTML = `<section class="partner-pick-shell">
    <header class="mg-head">
      <span class="mg-eyebrow">DISTRICT REVIEW / SPARK TRAINING</span>
      <h3>${d.name} · 选择伙伴</h3>
      <p>探索度已满。选一位伙伴进入一对一问答；答对的题会收录对应薪火知识卡，并提升能力。</p>
    </header>
    <div class="partner-pick-grid">${d.partners.map((pid) => {
      const p = PARTNERS[pid];
      const bg = p.cardBg ? imgUrl(p.cardBg) : "";
      const art = p.keyart || p.portrait;
      const total = (SPARK_CARD_SETS[p.id] || []).length;
      const owned = (SPARK_CARD_SETS[p.id] || []).filter((id) => S.sparkCards && S.sparkCards.includes(id)).length;
      return `<button type="button" class="char-card partner-vertical-card" onclick="startDistrictDrill('${pid}')">
        <div class="char-card-bg" style="background-image:url('${bg}')"></div>
        <figure><img class="char-card-fig" src="${imgUrl(art)}" alt="${p.name}"/></figure>
        <div class="char-card-meta"><b>${p.name}</b><small>${p.major}</small>
        <div class="char-card-skills">${p.skills || ""}</div>
        <span class="char-card-progress">薪火知识卡 ${owned}/${total}</span></div></button>`;
    }).join("")}
    </div>
    <div class="mg-actions"><button class="btn ghost" onclick="closeDistrictPicker()">返回地图</button></div>
  </section>`;
}

function closeDistrictPicker() {
  setPaused(false);
  $("mgOverlay").classList.remove("show");
  showMapHub();
}

function startDistrictDrill(pid) {
  closeDistrictPicker();
  const p = PARTNERS[pid];
  if (p) { S.partner = p; S.currentDistrict = p.district; applyDistrictTheme(p.district); }
  runDrill(pid);
}

/* ===== VN 对话系统 ===== */
function showPartnerSprite(on) {
  const im = $("partnerSprite");
  if (!im) return;
  if (on && S.partner && S.partner.portrait && !S.dormOnly) {
    im.src = imgUrl(S.partner.portrait);
    im.className = "partner-sprite show right";
    im.style.display = "block";
    im.onerror = () => {
      const fb = S.partner.keyart || S.partner.portrait;
      if (fb && im.src !== imgUrl(fb)) im.src = imgUrl(fb);
    };
  } else {
    im.style.display = "none";
    im.className = "partner-sprite";
  }
}

function partnerIntroSpriteVisible() {
  const im = $("partnerSprite");
  return !!(im && im.style.display !== "none" && im.classList.contains("show"));
}

function avatarFor(speaker) {
  if (speaker === "partner" && S.partner) {
    if (partnerIntroSpriteVisible()) return null;
    const src = S.partner.qPortrait || S.partner.portrait;
    if (src) return { type: "img", src, fallback: S.partner.portrait, cls: "av-partner av-q", alt: S.partner.name || "伙伴" };
  }
  if (speaker === "sui") {
    if (S.suiRevealed) return { type: "img", src: AVATAR.sui_q, fallback: AVATAR.sui_true, cls: "av-sui av-revealed av-q", alt: "燧" };
    return { type: "img", src: AVATAR.sui_q_locked, fallback: AVATAR.sui_ghost, cls: "av-sui av-locked av-q", alt: "未解锁的燧" };
  }
  if (speaker === "sequence") {
    if (S.kuiRevealed) return { type: "img", src: AVATAR.kui_q, fallback: AVATAR.kui_true, cls: "av-kui av-revealed av-q", alt: "魁" };
    return { type: "img", src: AVATAR.kui_q_locked, fallback: AVATAR.kui_ghost, cls: "av-kui av-locked av-q", alt: "未解锁的魁" };
  }
  return null;
}

function renderSpeakerVisual(speaker) {
  const av = $("dAvatar");
  const sp = $("dSpirit");
  const ai = avatarFor(speaker);
  if (!ai) {
    if (av) av.style.display = "none";
    if (sp) { sp.hidden = true; sp.textContent = ""; }
    return;
  }
  if (ai.type === "spirit") {
    if (av) av.style.display = "none";
    if (sp) {
      sp.hidden = false;
      sp.className = "spirit-icon " + ai.cls;
      sp.textContent = ai.glyph;
    }
  } else {
    if (sp) sp.hidden = true;
    if (av) {
      av.src = imgUrl(ai.src);
      av.className = "d-avatar " + ai.cls;
      av.alt = ai.alt || "";
      av.style.display = "block";
      av.onerror = () => {
        av.src = imgUrl(ai.fallback || ai.src);
      };
    }
  }
}

function showCenterPortrait(kind) {
  const src = kind === "sui" ? (AVATAR.sui_reveal || AVATAR.sui_true) : kind === "kui" ? (AVATAR.kui_reveal || AVATAR.kui_true) : "";
  if (!src) return;
  const old = document.querySelector(".center-portrait-fx");
  if (old) old.remove();
  const fx = document.createElement("div");
  fx.className = `center-portrait-fx center-portrait-${kind}`;
  fx.innerHTML = `<div class="center-portrait-aura"></div><figure class="center-portrait-frame"><img src="${imgUrl(src)}" alt="${kind === "sui" ? "燧" : "魁"}"></figure>`;
  $("app").appendChild(fx);
  setTimeout(() => fx.classList.add("is-fading"), 2300);
  setTimeout(() => fx.remove(), 3100);
}

function showMementoAcquisition(key, onCont) {
  const m = MEMENTOS[key];
  if (!m) { if (onCont) onCont(); return; }
  $("mgOverlay").classList.add("show");
  $("mgCard").className = "card mg-card memento-reward-card";
  $("mgCard").innerHTML = `<section class="memento-gain" style="--memento-focus:${m.modelFocus || "center"}">
    <div class="memento-float"><img src="${imgUrl(m.model || m.thumb)}" alt="${m.name}"></div>
    <section class="memento-popup" style="--memento-focus:${m.modelFocus || "center"}">
      <span class="mg-eyebrow">MEMENTO / BOOKROOM</span>
      <h3>获得纪念物 · ${m.name}</h3>
      <figure><img src="${imgUrl(m.model || m.thumb)}" alt="${m.name}"></figure>
      <p>${m.card.hook}</p>
      <ul>${(m.card.points || []).slice(0, 3).map((point) => `<li>${point}</li>`).join("")}</ul>
      <button type="button" class="btn fire mg-primary" id="mementoContinue">收进书屋，继续</button>
    </section>
  </section>`;
  setTimeout(() => $("mgCard")?.classList.add("show-card"), 920);
  $("mementoContinue").onclick = () => {
    playSfx("spark");
    if (onCont) onCont();
  };
}

function choiceKind(ch) {
  const cls = ch.cls || "";
  if (ch.locked || cls.includes("locked")) return "locked";
  if (ch.kui || cls.includes("kui") || cls.includes("seq")) return "sequence";
  if (cls.includes("fire") || cls.includes("spark")) return "spark";
  return "normal";
}

function renderChoiceButton(ch, index, total) {
  const b = document.createElement("button");
  const kind = choiceKind(ch);
  b.className = "choice" + (ch.cls ? " " + ch.cls : "");
  b.dataset.choiceKind = kind;
  b.dataset.choiceIndex = String(index + 1);
  b.dataset.choiceTotal = String(total);
  const marker = kind === "sequence" ? "?" : String(index + 1).padStart(2, "0");
  const mark = document.createElement("span");
  mark.className = "choice-mark" + (kind === "sequence" ? " is-sequence" : "");
  if (kind === "sequence") {
    const img = document.createElement("img");
    const unlocked = !!(S && S.kuiRevealed);
    img.src = imgUrl(unlocked ? AVATAR.kui_q : AVATAR.kui_q_locked);
    img.alt = unlocked ? "魁" : "未解锁的魁";
    img.onerror = () => { img.src = imgUrl(unlocked ? AVATAR.kui_true : AVATAR.kui_ghost); };
    mark.appendChild(img);
  } else {
    mark.textContent = marker;
  }
  const body = document.createElement("span");
  body.className = "choice-body";
  const text = document.createElement("span");
  text.className = "choice-text";
  text.textContent = ch.text || "";
  body.appendChild(text);
  const arrow = document.createElement("span");
  arrow.className = "choice-arrow";
  arrow.textContent = "›";
  b.append(mark, body, arrow);
  b.onclick = () => { playSfx("choice"); $("dlg").onclick = null; document.onkeydown = null; ch.fn(); };
  return b;
}

/* 渲染一行对话（打字机效果） */
function renderLine(speaker, text, choices) {
  const sp = $("dSpeaker");
  const nm = SPEAKER_NAME[speaker] || "旁白";
  sp.textContent = speaker === "partner" && S.partner ? S.partner.name : (speaker === "player" ? (S.nickname || "我") : nm);
  const spTheme = speaker === "partner" && S.partner && S.partner.district ? DISTRICTS[S.partner.district]?.theme : null;
  sp.className = "speaker " + (speaker === "sequence" ? "sequence" : speaker === "narrator" ? "narrator" : speaker === "partner" ? "partner" : speaker === "sui" ? "sui" : "");
  if (spTheme) sp.classList.add("theme-" + spTheme);

  renderSpeakerVisual(speaker);

  const dlg = $("dlg");
  dlg.classList.add("active");   /* 阻止点击穿透 */
  dlg.dataset.speaker = speaker || "narrator";
  setUIMode(speaker === "sequence" ? "sequence" : "dialogue", {
    speaker: speaker || "narrator",
    district: S.currentDistrict,
  });

  const dText = $("dText");
  const dChoices = $("dChoices");
  dChoices.innerHTML = "";
  dlg.dataset.choiceCount = String(choices.length || 0);

  /* 打字机效果显示文本 */
  const fullText = text.replace(/\n/g, "<br>");
  typewrite(dText, fullText.replace(/<br>/g, "\n").replace(/<[^>]+>/g, ""), GAME.typewriterSpeed, null);

  /* 点击/按空格 立即显示全文并展示选项 */
  const advance = (e) => {
    if (_twTimer) {
      /* 正在打字：跳过打字 */
      skipTypewrite(dText, fullText);
      playSfx("click");
      return;
    }
    /* 已显示全文但没有选项（即只有「继续 ▸」）：自动触发第一个选项 */
    if (dChoices.children.length === 1 && dChoices.children[0].textContent.includes("继续")) {
      dChoices.children[0].click();
    }
  };
  dlg.onclick = advance;
  document.onkeydown = (e) => { if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); advance(e); } };

  if (choices.length <= 1) {
    /* 只有一个选项（通常是「继续 ▸」）：打字完后自动显示 */
    const waitDone = () => {
      dChoices.innerHTML = "";
      choices.forEach((ch, i) => dChoices.appendChild(renderChoiceButton(ch, i, choices.length)));
    };
    /* 等打字机完成，或用户点击跳过 */
    _twResolve = waitDone;
    /* 如果只有一个「继续」按钮，在打字结束后自动显示 */
    setTimeout(() => {
      if (!_twTimer && dChoices.children.length === 0) waitDone();
    }, GAME.typewriterSpeed * (text.length + 5) + 200);
  } else {
    /* 多个选择：打字完后显示 */
    _twResolve = () => {
      dChoices.innerHTML = "";
      choices.forEach((ch, i) => dChoices.appendChild(renderChoiceButton(ch, i, choices.length)));
    };
  }
}

/* ===== 节点执行 ===== */
function runNode(id, skipFadeIfSame) {
  const n = NODES[id];
  if (!n) return;
  hideBookroomDesk();
  let gainedMemento = null;
  let firstPartnerAppearance = false;
  S.nodeId = id;
  document.body.dataset.nodeId = id;
  S.dormOnly = !!n.dormOnly;
  if (!Array.isArray(S.metPartners)) S.metPartners = [];
  if (n.text) logJournal(fmtText(n.text, S));
  saveGame(S._slot);

  const afterLoad = () => {
    if (n.reveal && !S.suiRevealed) { S.suiRevealed = true; playSfx("spark"); }
    if (n.revealKui && !S.kuiRevealed) { S.kuiRevealed = true; playSfx("spark"); }
    if (n.centerPortrait) showCenterPortrait(n.centerPortrait);
    if (n.clearPartner) { S.partner = null; showPartnerSprite(false); }
    if (n.meetPartner) {
      const p = PARTNERS[n.meetPartner];
      if (p && !S.metPartners.includes(p.id)) {
        firstPartnerAppearance = true;
        if (!S.mainPartner) S.mainPartner = p.id;
        S.partner = p;
        S.metPartners.push(p.id);
        if (p.district) S.currentDistrict = p.district;
      } else if (p) {
        S.partner = p;
        if (p.district) S.currentDistrict = p.district;
      }
    }
    if (n.district) { S.currentDistrict = n.district; applyDistrictTheme(n.district); }
    if (n.districtComplete) {
      setDistrictProgress(n.districtComplete, 100);
      S.flags[n.districtComplete + "_done"] = true;
      if (n.districtComplete === "design") S.flags.design_done = true;
    }
    if (n.grantMemento && !S.mementos.includes(n.grantMemento)) {
      S.mementos.push(n.grantMemento);
      gainedMemento = n.grantMemento;
      playSfx("spark");
    }
    showPartnerSprite(!!n.showPartner && !S.dormOnly && firstPartnerAppearance);
    if (n.eff) applyEff(n.eff);

    if (n.toHub) {
      showMapHub(fmtText(n.text, S));
      return;
    }

    $("dlg").style.display = "block";
    const text = fmtText(n.text, S);
    setFileBgmForNode(id);
    const renderLineWithVoice = (speaker, lineText, choices) => {
      renderLine(speaker, lineText, choices);
      window.setTimeout(() => playNodeVoice(id), 80);
    };

    if (n.game) {
      renderLineWithVoice(n.speaker, text, [{
        text: "▶ 开始：「" + GAMES[n.game].name + "」",
        fn: () => { playSfx("spark"); startGame(n.game, n.onReturn); },
        cls: "fire",
      }]);
      if (gainedMemento) showMementoAcquisition(gainedMemento, () => $("mgOverlay").classList.remove("show"));
      return;
    }
    if (n.end) {
      renderLineWithVoice(n.speaker, text, [{
        text: "▶ 确认你的道路",
        fn: () => { playSfx("spark"); triggerIdentityEnding(); },
        cls: "fire",
      }]);
      if (gainedMemento) showMementoAcquisition(gainedMemento, () => $("mgOverlay").classList.remove("show"));
      return;
    }
    if (n.choices) {
      renderLineWithVoice(n.speaker, text, n.choices.map((c) => ({
        text: c.text,
        fn: () => { applyEff(c.eff); runNode(c.next); },
        cls: (c.eff && c.eff.kuiChoice) || c.kui ? "seq kui-choice" : "",
        kui: c.kui,
      })));
      if (gainedMemento) showMementoAcquisition(gainedMemento, () => $("mgOverlay").classList.remove("show"));
      return;
    }
    renderLineWithVoice(n.speaker, text, [{
      text: "继续 ▸",
      fn: () => { playSfx("click"); runNode(n.next); },
      cls: "fire",
    }]);
    if (gainedMemento) showMementoAcquisition(gainedMemento, () => $("mgOverlay").classList.remove("show"));
  };

  if (skipFadeIfSame && n.bg === _currentBgKey) {
    afterLoad();
    return;
  }
  fadeScene(n.bg, afterLoad);
}

/* ===== 小游戏 ===== */
function startGame(gid, onReturn) {
  S.ret = onReturn;
  const g = GAMES[gid];
  setUIMode("minigame", { district: S.currentDistrict });
  setPaused(true);
  $("mgOverlay").classList.add("show");
  $("mgCard").className = "card mg-card";
  $("mgCard").innerHTML = `<section class="mg-shell mg-start">
    <header class="mg-head">
      <span class="mg-eyebrow">TRAINING / FIELD TASK</span>
      <h3>${g.name}</h3>
      <p>${miniIntro(gid)}</p>
    </header>
    ${pPanel(S.partner || null)}
    <div class="kui-offer">
      <span class="kui-choice-av"><img src="${imgUrl(S.kuiRevealed ? AVATAR.kui_q : AVATAR.kui_q_locked)}" alt="${S.kuiRevealed ? "魁" : "未解锁的魁"}"></span>
      <div><b>魁的捷径</b><span>${KUI_HELP.hint}</span></div>
    </div>
    <div class="mg-actions">
      <button class="btn fire mg-primary" id="mgPlay">亲自完成</button>
      <button class="btn seq mg-sequence" id="mgSkip">${KUI_HELP.skip}</button>
    </div>
  </section>`;
  $("mgPlay").onclick = () => {
    playSfx("spark");
    if (g.kind === "quiz") renderQuiz(gid, g);
    else if (g.kind === "assemble") renderAssemble(gid, g);
    else if (g.kind === "sightline") renderTowerSightline(gid, g);
    else if (g.kind === "tower-v2") renderWhiteTowerShadow(gid, g);
    else if (g.kind === "graywall") renderGrayTideDefense(gid, g);
    else if (g.kind === "slot") renderVendingSlot(gid, g);
    else if (g.kind === "logquiz") renderLogDefense(gid, g);
    else if (g.kind === "trace") renderRedLightTrace(gid, g);
    else if (g.kind === "pick") renderPick(gid, g);
  };
  $("mgSkip").onclick = () => kuiSkip(gid, g);
}

function miniIntro(gid) {
  if (gid === "palm-lamp") return "按真实工序把小灯装好：先结构、再核心、再握持、最后让光变柔。";
  if (gid === "pitch-defense") return "把方案讲清楚，不追求标准答案，只回答为什么这样做。";
  if (gid === "white-tower-sightline") return "别碰塔。把路径、观察点和导光片补回去，让白塔小窗重新亮起来。";
  if (gid === "white-tower-v2") return "转动白塔、移动台灯、拖遮光片，把塔尖、拱窗和整塔的影子依次校准到投影框里。";
  if (gid === "gray-tide-defense") return "第一次灰潮逼近。用墙线挡潮，用旧灯拖慢潮面，留一扇能回来的门。";
  if (gid === "vending-slot") return "先别进核心区。拍机身、重启支付、关健康优化，把三列都调成草莓营养乳，让售货机吐出那罐临期货。";
  if (gid === "log-defense") return "用时间戳、现场痕迹和人工介入补证据链，证明系统日志不是天然可信。";
  if (gid === "red-light-trace") return "追第一盏黄灯：从低频索引、平滑窗口和旧灯日志里找出被延后的真实。";
  if (gid === "culture-memory-review") return "读五段被系统整理过的记录：找出叙述、倾听、框架、来源和记忆里还需要由人保留的部分。";
  if (gid === "tower-structure") return "观察模型为什么站得住：空间的美感，需要结构先承担风。";
  return "完成一次小型训练，把街区经验留进你的火种。";
}

function sparkCardAbility(card, fallback, cardId) {
  if (!card) return fallback || "EXP";
  const byOwner = {
    cheng_ye: "LOG",
    lin_che: "MEM",
    gu_yanzhou: "PRA",
    shen_zhiyao: "SPA",
    yu_huaijin: "MEM",
  };
  const byId = {
    "culture-21": "EXP",
    "culture-22": "EMP",
    "culture-23": "LOG",
    "culture-24": "MEM",
    "culture-25": "MEM",
    "design-21": "PRA",
    "design-22": "SPA",
    "design-23": "AES",
    "design-24": "EMP",
    "design-25": "EXP",
    "tech-21": "LOG",
    "tech-22": "LOG",
    "tech-23": "MEM",
    "tech-24": "PRA",
    "tech-25": "EXP",
  };
  return byId[cardId || card.id] || byOwner[card.owner] || fallback || "EXP";
}

function rewardSparkQuestion(card, fallback, cardId) {
  const ability = sparkCardAbility(card, fallback, cardId);
  applyEff({ [ability]: 4, spark: 3 });
  return ability;
}

function kuiSkip(gid, g) {
  applyEff({ kuiChoice: 1 });
  const back = S.ret; S.ret = null; setPaused(false);
  $("mgOverlay").classList.remove("show");
  runNode(back);
}

function finishGame(gid, g, score, extra) {
  setPaused(false);
  const rank = score >= 88 ? "S" : score >= g.sPass + 12 ? "A" : score >= g.sPass ? "B" : "C";
  const passed = score >= g.sPass;
  const mainGain = passed ? (rank === "S" ? 8 : rank === "A" ? 7 : 6) : 0;
  const subGain = passed ? (rank === "S" ? 5 : rank === "A" ? 4 : 3) : 0;
  const sparkGain = passed ? (rank === "S" ? 5 : rank === "A" ? 4 : 3) : 0;
  const eff = { exploration: passed ? 20 : 0 };
  if (mainGain) eff[g.main] = mainGain;
  if (subGain && g.sub) eff[g.sub] = subGain;
  if (sparkGain) eff.spark = sparkGain;
  applyEff(eff);
  const back = S.ret; S.ret = null;
  const continueStory = () => {
    $("mgOverlay").classList.remove("show");
    runNode(back);
  };
  const showMemento = () => {
    const key = GAME_MEMENTOS[gid];
    if (key && collectMemento(key)) {
      showMementoAcquisition(key, continueStory);
      return;
    }
    continueStory();
  };
  const showSparkCards = () => {
    const ids = Array.isArray(extra && extra.sparkCardIds) ? extra.sparkCardIds : [];
    const unique = ids.filter((id, i) => id && ids.indexOf(id) === i && SPARK_KNOWLEDGE_CARDS[id]);
    if (unique.length) {
      collectSparkCards(unique);
      showSparkCardReward(unique, showMemento, {
        title: ["pitch-defense", "log-defense"].includes(gid) ? "薪火知识卡 · 答辩收录" : "薪火知识卡 · 收录",
        subtitle: "答对的知识点会回到面板的「薪火知识卡」里。",
      });
      return;
    }
    showMemento();
  };
  const showCard = () => {
    if (SPARK_CARD_SETS[gid]) {
      showSparkCards();
    } else {
      showMemento();
    }
  };
  showCard();
}

function collectMemento(key) {
  if (!Array.isArray(S.mementos)) S.mementos = [];
  if (!key || !MEMENTOS[key] || S.mementos.includes(key)) return false;
  S.mementos.push(key);
  saveGame(S._slot);
  return true;
}

function syncMementosFromCards() {
  if (!Array.isArray(S.mementos)) S.mementos = [];
  const keys = new Set(S.mementos);
  Object.entries(GAME_MEMENTOS).forEach(([gid, key]) => {
    if (S.cards && S.cards.includes(gid)) keys.add(key);
  });
  const before = S.mementos.length;
  Object.keys(MEMENTOS).forEach((key) => {
    if (keys.has(key) && !S.mementos.includes(key)) S.mementos.push(key);
  });
  if (S.mementos.length !== before) saveGame(S._slot);
  return Object.keys(MEMENTOS).filter((key) => keys.has(key));
}

function lampPart(id) {
  return LAMP_PARTS.find((part) => part.id === id);
}

function lampPlacedLayers(placed) {
  const z = { wick: 1, shade: 2, shell: 3, handle: 4 };
  return LAMP_PARTS
    .filter((part) => placed.includes(part.id))
    .sort((a, b) => (z[a.id] || 0) - (z[b.id] || 0));
}

function lampTuneKeys() {
  return ["handleAngle", "brightness", "diffuserOpen"];
}

function lampTuneOk(tuning, key) {
  const rule = LAMP_TUNING[key];
  return tuning[key] >= rule.good[0] && tuning[key] <= rule.good[1];
}

function lampTuneCount(tuning) {
  return lampTuneKeys().reduce((sum, key) => sum + (lampTuneOk(tuning, key) ? 1 : 0), 0);
}

function lampTuneHint(tuning) {
  const key = lampTuneKeys().find((name) => !lampTuneOk(tuning, name));
  if (!key) return "可以了。它不替你走路，只让你敢往前走一步。";
  const rule = LAMP_TUNING[key];
  return tuning[key] < rule.good[0] ? rule.low : rule.high;
}

function lampTuneScore(tuning) {
  const good = lampTuneCount(tuning);
  if (good >= 3) return 92;
  if (good >= 2) return 78;
  if (good >= 1) return 62;
  return 56;
}

function lampStageVars(tuning) {
  const tilt = (tuning.handleAngle - LAMP_TUNING.handleAngle.value) * 0.55;
  const bright = Math.max(0.68, tuning.brightness / LAMP_TUNING.brightness.value);
  const shade = Math.max(0.82, Math.min(1.18, tuning.diffuserOpen / LAMP_TUNING.diffuserOpen.value));
  return `--lamp-handle-tilt:${tilt.toFixed(2)}deg;--lamp-bright:${bright.toFixed(2)};--lamp-shade-scale:${shade.toFixed(2)};`;
}

function renderAssemble(gid, g) {
  const state = {
    placed: [],
    fixed: false,
    tuning: {
      handleAngle: 48,
      brightness: 88,
      diffuserOpen: 38,
    },
    feedback: "把黄铜骨架拖到蓝图下方。灯不是一团光，它要先站住。",
    lastWrong: "",
  };

  const tryPlace = (partId, clientX, clientY) => {
    const part = lampPart(partId);
    const expected = LAMP_PARTS[state.placed.length];
    const stage = $("lampDropStage");
    if (!part || !expected || !stage) return false;
    if (part.id !== expected.id) {
      state.lastWrong = part.id;
      state.feedback = expected.wrong || `先处理「${expected.label}」。`;
      playSfx("error");
      return false;
    }
    const rect = stage.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width * 100;
    const y = (clientY - rect.top) / rect.height * 100;
    const inside = x >= 0 && x <= 100 && y >= 0 && y <= 100;
    const dx = x - expected.target.x;
    const dy = y - expected.target.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (!inside || distance > expected.target.radius) {
      state.lastWrong = part.id;
      state.feedback = `把「${part.label}」拖到蓝图里发光的 ${expected.step} 号插槽。`;
      playSfx("error");
      return false;
    }
    state.placed.push(part.id);
    state.lastWrong = "";
    state.feedback = state.placed.length >= LAMP_PARTS.length
      ? "四个部件都在位了。现在扣合两侧锁扣，让它从摆件变成能用的灯。"
      : part.cue;
    playSfx("success");
    return true;
  };

  const bindDrag = (draw) => {
    $("mgCard").querySelectorAll(".lamp-v2-token").forEach((token) => {
      token.addEventListener("pointerdown", (ev) => {
        if (token.disabled) return;
        ev.preventDefault();
        const part = lampPart(token.dataset.id);
        if (!part) return;
        const ghost = document.createElement("div");
        ghost.className = "lamp-drag-ghost";
        ghost.innerHTML = `<img src="${imgUrl(part.asset)}" alt=""><b>${part.label}</b>`;
        document.body.appendChild(ghost);
        const move = (e) => {
          ghost.style.left = `${e.clientX}px`;
          ghost.style.top = `${e.clientY}px`;
        };
        const cleanup = () => {
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", up);
          document.removeEventListener("pointercancel", cancel);
          ghost.remove();
        };
        const up = (e) => {
          tryPlace(part.id, e.clientX, e.clientY);
          cleanup();
          draw();
        };
        const cancel = () => {
          cleanup();
          playSfx("error");
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
        document.addEventListener("pointercancel", cancel);
        move(ev);
        playSfx("click");
      });
    });
  };

  const updateTuneUi = () => {
    const stage = $("lampDropStage");
    if (stage) stage.setAttribute("style", lampStageVars(state.tuning));
    lampTuneKeys().forEach((key) => {
      const row = $("lampTune-" + key);
      if (row) row.dataset.ok = lampTuneOk(state.tuning, key) ? "true" : "false";
      const value = $("lampTuneValue-" + key);
      if (value) value.textContent = state.tuning[key];
    });
    const good = lampTuneCount(state.tuning);
    const ready = good >= 2;
    const result = $("lampTuneResult");
    if (result) result.textContent = `校准 ${good}/3 项达标 · ${ready ? "可以点亮" : "还不稳定"}`;
    const feedback = $("lampFeedback");
    if (feedback) feedback.textContent = lampTuneHint(state.tuning);
    const finish = $("lampFinish");
    if (finish) {
      finish.disabled = !ready;
      finish.textContent = ready ? "点亮掌心灯" : "尚未稳定";
    }
  };

  const draw = () => {
    const done = state.placed.length >= LAMP_PARTS.length;
    const expected = done ? null : LAMP_PARTS[state.placed.length];
    const ready = state.fixed && lampTuneCount(state.tuning) >= 2;
    $("mgCard").innerHTML = `<section class="mg-shell mg-assemble palm-lamp-v2">
      <header class="mg-head">
        <span class="mg-eyebrow">HANDLIGHT ASSEMBLY / IMAGE PARTS</span>
        <h3>${g.name}</h3>
        <p>拖拽四个真实部件完成装配，再调校提梁、亮度和柔光罩。选错不会失败，只会回到真实工序。</p>
      </header>
      ${pPanel(S.partner || null, state.feedback)}
      <div class="lamp-v2-grid">
        <div class="lamp-v2-bench">
          <div class="lamp-v2-stage asset-generated${state.fixed ? " is-fixed" : ""}" id="lampDropStage" style="${lampStageVars(state.tuning)}" aria-label="掌心灯蓝图装配区">
            <div class="lamp-v2-blueprint"></div>
            ${expected ? `<div class="lamp-slot-target" style="left:${expected.target.x}%;top:${expected.target.y}%;width:${expected.target.radius * 2}%;height:${expected.target.radius * 2}%">
              <span>${expected.step}</span>
            </div>` : ""}
            ${lampPlacedLayers(state.placed).map((part) => `<img class="lamp-v2-piece lamp-v2-piece-${part.id}" src="${imgUrl(part.asset)}" alt="${part.label}">`).join("")}
            ${state.fixed ? `<div class="lamp-v2-fixed-mark">LOCKED</div>` : ""}
          </div>
          <div class="lamp-feedback" id="lampFeedback">${state.feedback}</div>
        </div>
        <aside class="lamp-v2-side">
          <ol class="lamp-step-list">
            ${LAMP_PARTS.map((part, i) => `<li class="${state.placed.includes(part.id) ? "done" : i === state.placed.length ? "now" : ""}">
              <b>${part.step}</b><span>${part.label}</span><small>${part.learn}</small>
            </li>`).join("")}
          </ol>
          ${!done ? `<div class="lamp-v2-tray">
            ${LAMP_PARTS.map((part) => `<button type="button" class="lamp-v2-token${state.placed.includes(part.id) ? " used" : ""}${state.lastWrong === part.id ? " wrong" : ""}" data-id="${part.id}" ${state.placed.includes(part.id) ? "disabled" : ""}>
              <img src="${imgUrl(part.asset)}" alt="">
              <b>${part.label}</b>
              <span>${part.cue}</span>
            </button>`).join("")}
          </div>` : ""}
          ${done && !state.fixed ? `<div class="lamp-lock-card">
            <b>两侧锁扣</b>
            <span>扣合后才能调光。摆上去的部件不算完成，能被带走才算工具。</span>
            <button type="button" class="btn fire mg-primary" id="lampLock">扣合两侧锁扣</button>
          </div>` : ""}
          ${state.fixed ? `<div class="lamp-tuning">
            <div class="lamp-tune-head">
              <b>光照校准</b>
              <span id="lampTuneResult">校准 ${lampTuneCount(state.tuning)}/3 项达标 · ${ready ? "可以点亮" : "还不稳定"}</span>
            </div>
            ${lampTuneKeys().map((key) => {
              const rule = LAMP_TUNING[key];
              return `<label class="lamp-tune-row" id="lampTune-${key}" data-ok="${lampTuneOk(state.tuning, key) ? "true" : "false"}">
                <span>${rule.label}<b id="lampTuneValue-${key}">${state.tuning[key]}</b></span>
                <input type="range" min="${rule.min}" max="${rule.max}" value="${state.tuning[key]}" data-tune="${key}">
                <small>舒适区 ${rule.good[0]}-${rule.good[1]}</small>
              </label>`;
            }).join("")}
          </div>` : ""}
        </aside>
      </div>
      <div class="mg-actions">
        ${state.fixed ? `<button type="button" class="btn fire mg-primary" id="lampFinish" ${ready ? "" : "disabled"}>${ready ? "点亮掌心灯" : "尚未稳定"}</button>
          ${ready ? "" : `<button type="button" class="btn ghost" id="lampAssist">让顾砚舟帮我扶一下</button>`}` : `<button class="btn ghost" disabled>${done ? "下一步：扣合锁扣" : "下一步：" + expected.label}</button>`}
        <button class="btn seq mg-sequence" id="lampKui">${KUI_HELP.skip}</button>
      </div>
    </section>`;

    bindDrag(draw);
    const lock = $("lampLock");
    if (lock) lock.onclick = () => {
      state.fixed = true;
      state.feedback = "锁扣咔哒一声合上。现在别急着追求最亮，先让光变得能被人接受。";
      playSfx("success");
      draw();
    };
    $("mgCard").querySelectorAll("[data-tune]").forEach((input) => {
      input.addEventListener("input", () => {
        state.tuning[input.dataset.tune] = +input.value;
        updateTuneUi();
      });
    });
    const finish = $("lampFinish");
    if (finish) finish.onclick = () => {
      if (lampTuneCount(state.tuning) < 2) return;
      finishGame(gid, g, lampTuneScore(state.tuning));
    };
    const assist = $("lampAssist");
    if (assist) assist.onclick = () => {
      playSfx("choice");
      finishGame(gid, g, Math.max(56, Math.min(62, lampTuneScore(state.tuning))));
    };
    const kui = $("lampKui");
    if (kui) kui.onclick = () => kuiSkip(gid, g);
  };

  draw();
}

/* 排序小游戏（保留兼容） */
function renderSort(gid, g) { renderAssemble(gid, g); }

/* 选择小游戏 */
function renderPick(gid, g) {
  const it = PICK_Q[gid];
  $("mgCard").innerHTML = `<section class="mg-shell">
    <header class="mg-head">
      <span class="mg-eyebrow">MODEL / STRUCTURE</span>
      <h3>${g.name}</h3>
      <p>${miniIntro(gid)}</p>
    </header>
    ${pPanel(S.partner || null)}
    <div class="mg-layout">
      ${it.img ? `<figure class="mg-figure"><img class="exImg" src="${it.img}" alt=""><figcaption>${it.cap}</figcaption></figure>` : ""}
      <div class="stage mg-question-card"><b>${it.q}</b>
      <div class="mg-option-list">${it.opts.map((o, i) => `<button class="opt" data-i="${i}">${o.t}</button>`).join("")}</div>
      </div>
    </div>
    <div class="mg-actions"><button class="btn seq mg-sequence" onclick="kuiSkip('${gid}',GAMES['${gid}'])">${KUI_HELP.skip}</button></div>
  </section>`;
  $("mgCard").querySelectorAll(".opt").forEach((btn) => {
    btn.onclick = () => {
      playSfx("choice");
      const s = it.opts[+btn.dataset.i].s;
      const score = s >= 3 ? 90 : s >= 2 ? 68 : 40;
      $("mgCard").querySelectorAll(".opt").forEach((b, bi) => {
        const ss = it.opts[bi].s;
        b.classList.add(ss >= 3 ? "best" : ss >= 1 ? "mid" : "bad");
        b.disabled = true;
      });
      setTimeout(() => { finishGame(gid, g, score); }, 800);
    };
  });
}

function towerSpacePart(id) {
  return TOWER_SPACE.find((part) => part.id === id);
}

function towerViewPoint(id) {
  return TOWER_VIEWS.find((point) => point.id === id);
}

function towerNextItem(state) {
  if (state.space.length < TOWER_SPACE.length) return { kind: "space", item: TOWER_SPACE[state.space.length] };
  if (state.views.length < TOWER_VIEWS.length) return { kind: "view", item: TOWER_VIEWS[state.views.length] };
  if (!state.lightPlaced) return { kind: "light", item: TOWER_LIGHT };
  return null;
}

function towerTokenList(state) {
  if (state.space.length < TOWER_SPACE.length) {
    return TOWER_SPACE.map((item) => ({ ...item, kind: "space", used: state.space.includes(item.id) }));
  }
  if (state.views.length < TOWER_VIEWS.length) {
    return TOWER_VIEWS.map((item) => ({ ...item, kind: "view", used: state.views.includes(item.id), asset: TOWER_ASSETS.pin }));
  }
  if (!state.lightPlaced) return [{ ...TOWER_LIGHT, kind: "light", used: false }];
  return [];
}

function towerScore(state) {
  const allPlaced = state.space.length === TOWER_SPACE.length
    && state.views.length === TOWER_VIEWS.length
    && state.lightPlaced;
  if (!allPlaced) return 52;
  if (state.lightAngle >= 2) return 92;
  if (state.lightAngle >= 1) return 76;
  return 62;
}

function towerFeedback(state) {
  if (state.space.length < TOWER_SPACE.length) return "先补模型前庭。别碰塔，碰这些能移动的东西。";
  if (state.views.length < TOWER_VIEWS.length) return "现在放观察点。门口、转角、塔下，顺序别跳。";
  if (!state.lightPlaced) return "最后是导光片。别贴到塔上，放到转角上方。";
  if (state.lightAngle === 0) return "光还蹭在门口。旋一下，别让它在第一步就结束。";
  if (state.lightAngle === 1) return "过了转角，但还没进窗。再旋半格。";
  return "窗亮了。别动。";
}

function towerStageStyle(item) {
  const t = item.target;
  return `left:${t.x}%;top:${t.y}%;width:${t.radius * 2}%;height:${t.radius * 2}%;`;
}

function renderTowerSightline(gid, g) {
  const state = {
    space: [],
    views: [],
    lightPlaced: false,
    lightAngle: 0,
    feedback: "先把入口石阶补回门口。沈知遥说，别碰塔。",
    lastWrong: "",
  };

  const pointDistance = (item, clientX, clientY) => {
    const stage = $("towerDropStage");
    const rect = stage.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width * 100;
    const y = (clientY - rect.top) / rect.height * 100;
    const dx = x - item.target.x;
    const dy = y - item.target.y;
    return { x, y, distance: Math.sqrt(dx * dx + dy * dy) };
  };

  const tryPlace = (kind, id, clientX, clientY) => {
    const next = towerNextItem(state);
    if (!next || next.kind !== kind || next.item.id !== id) {
      const expected = next ? next.item : null;
      state.lastWrong = id;
      state.feedback = expected ? (expected.wrong || `先处理「${expected.label}」。`) : "已经够了，别再往模型上加东西。";
      playSfx("error");
      return false;
    }
    const p = pointDistance(next.item, clientX, clientY);
    if (p.x < 0 || p.x > 100 || p.y < 0 || p.y > 100 || p.distance > next.item.target.radius) {
      state.lastWrong = id;
      state.feedback = next.item.wrong || `把「${next.item.label}」放回 ${next.item.step} 号位置。`;
      playSfx("error");
      return false;
    }
    if (kind === "space") state.space.push(id);
    else if (kind === "view") state.views.push(id);
    else if (kind === "light") state.lightPlaced = true;
    state.lastWrong = "";
    state.feedback = next.item.cue;
    playSfx("success");
    return true;
  };

  const bindDrag = (draw) => {
    $("mgCard").querySelectorAll(".tower-token").forEach((token) => {
      token.addEventListener("pointerdown", (ev) => {
        if (token.disabled) return;
        ev.preventDefault();
        const kind = token.dataset.kind;
        const id = token.dataset.id;
        const item = kind === "space" ? towerSpacePart(id) : kind === "view" ? towerViewPoint(id) : TOWER_LIGHT;
        if (!item) return;
        const ghost = document.createElement("div");
        ghost.className = "tower-drag-ghost";
        ghost.innerHTML = `<img src="${imgUrl(item.asset || TOWER_ASSETS.pin)}" alt=""><b>${item.label}</b>`;
        document.body.appendChild(ghost);
        const move = (e) => {
          ghost.style.left = `${e.clientX}px`;
          ghost.style.top = `${e.clientY}px`;
        };
        const cleanup = () => {
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", up);
          document.removeEventListener("pointercancel", cancel);
          ghost.remove();
        };
        const up = (e) => {
          tryPlace(kind, id, e.clientX, e.clientY);
          cleanup();
          draw();
        };
        const cancel = () => {
          cleanup();
          playSfx("error");
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
        document.addEventListener("pointercancel", cancel);
        move(ev);
        playSfx("click");
      });
    });
  };

  const draw = () => {
    const next = towerNextItem(state);
    const tokens = towerTokenList(state);
    const score = towerScore(state);
    const ready = score >= g.sPass;
    $("mgCard").innerHTML = `<section class="mg-shell white-tower-game">
      <header class="mg-head">
        <span class="mg-eyebrow">WHITE TOWER / SIGHTLINE</span>
        <h3>${g.name}</h3>
        <p>帮沈知遥把白塔前庭补回去：路径先通，再放观察点，最后把导光片旋进塔窗。</p>
      </header>
      ${pPanel(S.partner || null, state.feedback)}
      <div class="tower-grid">
        <div class="tower-board">
          <div class="tower-stage" id="towerDropStage" data-light="${state.lightPlaced ? state.lightAngle : -1}" aria-label="白塔前庭模型桌">
            <svg class="tower-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path class="tower-route" d="M20 86 C27 78 34 70 40 63 C47 68 54 74 60 77 C66 67 70 55 74 39" />
              <path class="tower-beam beam-entry" d="M20 86 C28 78 35 70 43 64" />
              <path class="tower-beam beam-turn" d="M43 64 C50 57 57 49 62 41" />
              <path class="tower-beam beam-window" d="M62 41 C67 37 71 35 75 34" />
            </svg>
            <div class="tower-table-glow"></div>
            ${next ? `<div class="tower-slot-target" style="${towerStageStyle(next.item)}"><span>${next.item.step}</span></div>` : ""}
            <div class="tower-core" aria-hidden="true">
              <img class="tower-piece fixed spire" src="${imgUrl(TOWER_ASSETS.spire)}" alt="">
              <span class="tower-window-glow"></span>
            </div>
            ${TOWER_SPACE.filter((item) => state.space.includes(item.id)).map((item) => `<img class="tower-piece space-piece ${item.id}" src="${imgUrl(item.asset)}" alt="${item.label}">`).join("")}
            ${TOWER_VIEWS.filter((item) => state.views.includes(item.id)).map((item, index) => `<div class="tower-viewpoint view-${item.id}" style="left:${item.target.x}%;top:${item.target.y}%">
              <img src="${imgUrl(TOWER_ASSETS.pin)}" alt="${item.label}"><b>0${index + 1}</b>
            </div>`).join("")}
            ${state.lightPlaced ? `<img class="tower-light-chip angle-${state.lightAngle}" src="${imgUrl(TOWER_LIGHT.asset)}" alt="${TOWER_LIGHT.label}">` : ""}
          </div>
          <div class="tower-feedback" id="towerFeedback">${towerFeedback(state)}</div>
        </div>
        <aside class="tower-side">
          ${tokens.length ? `<div class="tower-tray">
            ${tokens.map((item) => `<button type="button" class="tower-token${item.used ? " used" : ""}${state.lastWrong === item.id ? " wrong" : ""}" data-kind="${item.kind}" data-id="${item.id}" ${item.used ? "disabled" : ""}>
              <img src="${imgUrl(item.asset || TOWER_ASSETS.pin)}" alt="">
              <b>${item.label}</b>
              <span>${item.cue}</span>
            </button>`).join("")}
          </div>` : ""}
          <ol class="tower-step-list">
            ${[...TOWER_SPACE, ...TOWER_VIEWS, TOWER_LIGHT].map((item) => {
              const done = state.space.includes(item.id) || state.views.includes(item.id) || (item.id === "light" && state.lightPlaced);
              const now = next && next.item.id === item.id;
              return `<li class="${done ? "done" : now ? "now" : ""}">
                <b>${item.step}</b><span>${item.label}</span><small>${item.cue}</small>
              </li>`;
            }).join("")}
          </ol>
          ${state.lightPlaced ? `<div class="tower-light-panel">
            <b>导光片方向</b>
            <span>${TOWER_LIGHT.angles[state.lightAngle]}</span>
            <button type="button" class="btn ghost" id="towerRotate">旋一下导光片</button>
          </div>` : ""}
        </aside>
      </div>
      <div class="mg-actions">
        ${ready ? `<button type="button" class="btn fire mg-primary" id="towerFinish">点亮白塔小窗</button>` : `<button type="button" class="btn ghost" id="towerAssist" ${state.lightPlaced ? "" : "disabled"}>${state.lightPlaced ? "让沈知遥挪半格" : "下一步：" + next.item.label}</button>`}
        <button type="button" class="btn seq mg-sequence" id="towerKui">${KUI_HELP.skip}</button>
      </div>
    </section>`;

    bindDrag(draw);
    const rotate = $("towerRotate");
    if (rotate) rotate.onclick = () => {
      state.lightAngle = (state.lightAngle + 1) % TOWER_LIGHT.angles.length;
      state.feedback = towerFeedback(state);
      playSfx(state.lightAngle === 2 ? "success" : "click");
      draw();
    };
    const finish = $("towerFinish");
    if (finish) finish.onclick = () => finishGame(gid, g, towerScore(state));
    const assist = $("towerAssist");
    if (assist) assist.onclick = () => {
      if (!state.lightPlaced) return;
      state.feedback = "沈知遥伸手把导光片挪了半格：「先这样。你至少没碰塔。」";
      playSfx("choice");
      finishGame(gid, g, Math.max(g.sPass, Math.min(68, towerScore(state))));
    };
    const kui = $("towerKui");
    if (kui) kui.onclick = () => kuiSkip(gid, g);
  };

  draw();
}

function towerV2Item(kind, id) {
  const pool = kind === "sheet" ? TOWER_V2_SHEETS : kind === "mask" ? TOWER_V2_MASKS : [];
  return pool.find((item) => item.id === id);
}

function towerV2NextItem(state) {
  if (state.sheets.length < TOWER_V2_SHEETS.length) {
    return { kind: "sheet", item: TOWER_V2_SHEETS[state.sheets.length] };
  }
  if (state.masks.length < TOWER_V2_MASKS.length) {
    return { kind: "mask", item: TOWER_V2_MASKS[state.masks.length] };
  }
  if (state.lampAngle < 2) return { kind: "lamp", item: TOWER_V2_LAMP };
  return null;
}

function towerV2TokenList(state) {
  if (state.sheets.length < TOWER_V2_SHEETS.length) {
    return TOWER_V2_SHEETS.map((item) => ({ ...item, kind: "sheet", used: state.sheets.includes(item.id) }));
  }
  if (state.masks.length < TOWER_V2_MASKS.length) {
    return TOWER_V2_MASKS.map((item) => ({ ...item, kind: "mask", used: state.masks.includes(item.id) }));
  }
  return [];
}

function towerV2Score(state) {
  const placed = state.sheets.length === TOWER_V2_SHEETS.length && state.masks.length === TOWER_V2_MASKS.length;
  if (!placed) return 52;
  if (state.lampAngle >= 2) return 92;
  if (state.lampAngle === 1) return 58;
  return 54;
}

function towerV2Feedback(state) {
  if (state.sheets.length < TOWER_V2_SHEETS.length) return "先把三张描图纸压回虚线框。别碰白塔，塔本身没坏。";
  if (state.masks.length < TOWER_V2_MASKS.length) return "现在放遮挡片。遮掉多余的，不是把所有东西都盖住。";
  if (state.lampAngle === 0) return "台灯还照在桌边。沈知遥敲了敲尺子：「光往路上走。」";
  if (state.lampAngle === 1) return "入口和转角亮了，塔窗还差一点。再旋半格。";
  return "塔窗亮了。沈知遥小声说：「好了，就是这个。」";
}

function towerV2TargetStyle(item) {
  const t = item.target;
  return `left:${t.x}%;top:${t.y}%;width:${t.radius * 2}%;height:${t.radius * 2}%;`;
}

function towerV2LayerStyle(item) {
  const t = item.target;
  const b = item.box;
  return `left:${t.x}%;top:${t.y}%;width:${b.w}%;height:${b.h}%;transform:translate(-50%,-50%) rotate(${b.tilt}deg);`;
}

function renderWhiteTowerV2(gid, g) {
  const state = {
    sheets: [],
    masks: [],
    lampAngle: 0,
    feedback: "先把入口描图纸压回门口那块虚线框。沈知遥说，别碰塔。",
    lastWrong: "",
  };

  const pointDistance = (item, clientX, clientY) => {
    const stage = $("towerV2Stage");
    const rect = stage.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width * 100;
    const y = (clientY - rect.top) / rect.height * 100;
    const dx = x - item.target.x;
    const dy = y - item.target.y;
    return { x, y, distance: Math.sqrt(dx * dx + dy * dy) };
  };

  const tryPlace = (kind, id, clientX, clientY) => {
    const next = towerV2NextItem(state);
    if (!next || next.kind !== kind || next.item.id !== id) {
      state.lastWrong = id;
      state.feedback = next && next.item ? (next.item.wrong || `先处理「${next.item.label}」。`) : "已经够了，先别再往桌上加东西。";
      playSfx("error");
      return false;
    }
    const p = pointDistance(next.item, clientX, clientY);
    if (p.x < 0 || p.x > 100 || p.y < 0 || p.y > 100 || p.distance > next.item.target.radius) {
      state.lastWrong = id;
      state.feedback = next.item.wrong || `把「${next.item.label}」放回 ${next.item.step} 号虚线框。`;
      playSfx("error");
      return false;
    }
    if (kind === "sheet") state.sheets.push(id);
    if (kind === "mask") state.masks.push(id);
    state.lastWrong = "";
    state.feedback = next.item.cue;
    playSfx("success");
    return true;
  };

  const bindDrag = (draw) => {
    $("mgCard").querySelectorAll(".tower-v2-token").forEach((token) => {
      token.addEventListener("pointerdown", (ev) => {
        if (token.disabled) return;
        ev.preventDefault();
        const kind = token.dataset.kind;
        const id = token.dataset.id;
        const item = towerV2Item(kind, id);
        if (!item) return;
        const ghost = document.createElement("div");
        ghost.className = `tower-v2-ghost ${kind === "mask" ? "is-mask" : "is-sheet"}`;
        ghost.innerHTML = `<b>${item.label}</b><span>${item.cue}</span>`;
        document.body.appendChild(ghost);
        const move = (e) => {
          ghost.style.left = `${e.clientX}px`;
          ghost.style.top = `${e.clientY}px`;
        };
        const cleanup = () => {
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", up);
          document.removeEventListener("pointercancel", cancel);
          ghost.remove();
        };
        const up = (e) => {
          tryPlace(kind, id, e.clientX, e.clientY);
          cleanup();
          draw();
        };
        const cancel = () => {
          cleanup();
          playSfx("error");
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
        document.addEventListener("pointercancel", cancel);
        move(ev);
        playSfx("click");
      });
    });
  };

  const draw = () => {
    const next = towerV2NextItem(state);
    const tokens = towerV2TokenList(state);
    const score = towerV2Score(state);
    const ready = score >= 88;
    const allItems = [...TOWER_V2_SHEETS, ...TOWER_V2_MASKS, { id: "lamp", label: "旋转台灯", step: "06", cue: TOWER_V2_LAMP.cue }];
    $("mgCard").innerHTML = `<section class="mg-shell white-tower-v2-game">
      <header class="mg-head">
        <span class="mg-eyebrow">WHITE TOWER / BORROWED LIGHT</span>
        <h3>${g.name}</h3>
        <p>白塔已经做好了。现在救的是它被看见的顺序：描图纸、遮挡片、台灯光。</p>
      </header>
      ${pPanel(S.partner || null, state.feedback)}
      <div class="tower-v2-grid">
        <div class="tower-v2-board">
          <div class="tower-v2-stage" id="towerV2Stage" data-lamp="${state.lampAngle}" aria-label="白塔模型桌">
            <img class="tower-v2-bg" src="${imgUrl(TOWER_V2_ASSETS.table)}" alt="夜间模型教室里的白塔模型桌">
            <div class="tower-v2-shade"></div>
            <svg class="tower-v2-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path class="tower-v2-route" d="M31 78 C38 69 44 62 49 57 C55 54 60 51 64 48" />
              <path class="tower-v2-ray ray-entry" d="M18 42 C27 54 31 64 31 69" />
              <path class="tower-v2-ray ray-turn" d="M18 42 C31 52 41 56 49 57" />
              <path class="tower-v2-ray ray-window" d="M18 42 C37 49 54 47 73 35" />
            </svg>
            <span class="tower-v2-window-glow"></span>
            ${next && next.kind !== "lamp" ? `<div class="tower-v2-target" style="${towerV2TargetStyle(next.item)}"><span>${next.item.step}</span></div>` : ""}
            ${TOWER_V2_SHEETS.filter((item) => state.sheets.includes(item.id)).map((item) => `<div class="tower-v2-sheet sheet-${item.id}" style="${towerV2LayerStyle(item)}">
              <b>${item.step}</b><span>${item.label}</span><i></i>
            </div>`).join("")}
            ${TOWER_V2_MASKS.filter((item) => state.masks.includes(item.id)).map((item) => `<div class="tower-v2-mask mask-${item.id}" style="${towerV2LayerStyle(item)}"><b>${item.label}</b></div>`).join("")}
          </div>
          <div class="tower-v2-feedback">${towerV2Feedback(state)}</div>
        </div>
        <aside class="tower-v2-side">
          ${tokens.length ? `<div class="tower-v2-tray">
            ${tokens.map((item) => `<button type="button" class="tower-v2-token ${item.kind}${item.used ? " used" : ""}${state.lastWrong === item.id ? " wrong" : ""}" data-kind="${item.kind}" data-id="${item.id}" ${item.used ? "disabled" : ""}>
              <span class="tower-v2-token-icon">${item.step}</span>
              <b>${item.label}</b>
              <small>${item.cue}</small>
            </button>`).join("")}
          </div>` : `<div class="tower-v2-lamp-panel">
            <b>${TOWER_V2_LAMP.label}</b>
            <span>${TOWER_V2_LAMP.angles[state.lampAngle]}</span>
            <button type="button" class="btn ghost" id="towerV2Lamp">旋一下台灯</button>
          </div>`}
          <ol class="tower-v2-step-list">
            ${allItems.map((item) => {
              const done = state.sheets.includes(item.id) || state.masks.includes(item.id) || (item.id === "lamp" && state.lampAngle >= 2);
              const now = next && ((next.item && next.item.id === item.id) || (next.kind === "lamp" && item.id === "lamp"));
              return `<li class="${done ? "done" : now ? "now" : ""}"><b>${item.step}</b><span>${item.label}</span><small>${item.cue}</small></li>`;
            }).join("")}
          </ol>
        </aside>
      </div>
      <div class="mg-actions">
        ${ready ? `<button type="button" class="btn fire mg-primary" id="towerV2Finish">完成展示</button>` : `<button type="button" class="btn ghost" disabled>${next && next.kind === "lamp" ? "旋台灯，让塔窗亮起来" : "下一步：" + next.item.label}</button>`}
        <button type="button" class="btn seq mg-sequence" id="towerV2Kui">${KUI_HELP.skip}</button>
      </div>
    </section>`;

    bindDrag(draw);
    const lamp = $("towerV2Lamp");
    if (lamp) lamp.onclick = () => {
      state.lampAngle = Math.min(2, state.lampAngle + 1);
      state.feedback = towerV2Feedback(state);
      playSfx(state.lampAngle >= 2 ? "success" : "click");
      draw();
    };
    const finish = $("towerV2Finish");
    if (finish) finish.onclick = () => finishGame(gid, g, towerV2Score(state));
    const kui = $("towerV2Kui");
    if (kui) kui.onclick = () => kuiSkip(gid, g);
  };

  draw();
}

function towerShadowRoundScore(state) {
  const round = TOWER_V2_ROUNDS[state.roundIndex];
  if (!round) return 100;
  const angleDelta = Math.abs(state.angle - round.angle) / round.tolerance.angle;
  const lampDelta = Math.abs(state.lamp - round.lamp) / round.tolerance.lamp;
  const shadeDelta = Math.abs(state.shade - round.shade) / round.tolerance.shade;
  const raw = 100 - (angleDelta * 31 + lampDelta * 30 + shadeDelta * 27);
  return Math.max(0, Math.min(100, Math.round(raw)));
}

function towerShadowTotalScore(state) {
  if (!state.locked.length) return 52;
  const avg = state.locked.reduce((sum, item) => sum + item.score, 0) / state.locked.length;
  return Math.round(Math.max(54, Math.min(96, avg)));
}

function towerShadowClamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function towerShadowScreenVars(state) {
  const round = TOWER_V2_ROUNDS[state.roundIndex] || TOWER_V2_ROUNDS[TOWER_V2_ROUNDS.length - 1];
  const score = towerShadowRoundScore(state);
  const angleDelta = state.angle - round.angle;
  const lampDelta = state.lamp - round.lamp;
  const shadeDelta = state.shade - round.shade;
  const x = 50 + angleDelta * 0.9 - lampDelta * 0.28;
  const y = 50 + shadeDelta * 0.25 + Math.abs(lampDelta) * 0.08;
  const scale = 0.92 + (100 - Math.abs(lampDelta)) / 620 + (round.id === "whole" ? 0.2 : 0);
  const blur = Math.max(0, Math.round((100 - score) / 18));
  const opacity = Math.max(0.34, Math.min(0.92, 0.38 + score / 130));
  return `--shadow-x:${x}%;--shadow-y:${y}%;--shadow-rot:${angleDelta * 0.35}deg;--shadow-scale:${scale};--shadow-blur:${blur}px;--shadow-opacity:${opacity};`;
}

function renderWhiteTowerShadow(gid, g) {
  const state = {
    roundIndex: 0,
    angle: -28,
    lamp: 28,
    shade: 72,
    locked: [],
    feedback: "先找塔尖。拖白塔底座转角度，再把台灯往左收一点。",
  };

  const nudgeForRound = () => {
    const round = TOWER_V2_ROUNDS[state.roundIndex];
    if (!round) return;
    state.angle = towerShadowClamp(round.angle - 12, -32, 32);
    state.lamp = towerShadowClamp(round.lamp - 12, 22, 78);
    state.shade = towerShadowClamp(round.shade + 15, 18, 88);
  };

  const draw = () => {
    const round = TOWER_V2_ROUNDS[state.roundIndex];
    const score = towerShadowRoundScore(state);
    const canLock = score >= 84;
    const done = state.locked.length === TOWER_V2_ROUNDS.length;
    const targetText = done ? "三面都锁住了" : `${round.step} ${round.targetName}`;
    $("mgCard").innerHTML = `<section class="mg-shell white-tower-shadow-game">
      <header class="mg-head">
        <span class="mg-eyebrow">WHITE TOWER / SHADOW CALIBRATION</span>
        <h3>${g.name}</h3>
        <p>不用拼塔。转底座、移台灯、拖遮光片，把白塔的影子校准到投影屏里。</p>
      </header>
      ${pPanel(S.partner || null, state.feedback)}
      <div class="tower-shadow-grid">
        <div class="tower-shadow-stage" id="towerShadowStage">
          <div class="tower-shadow-table"></div>
          <div class="tower-shadow-lamp" id="towerLampDrag" style="left:${state.lamp}%">
            <img src="${imgUrl(TOWER_V2_ASSETS.lamp)}" alt="台灯">
            <span class="tower-shadow-lamp-glow"></span>
          </div>
          <div class="tower-shadow-beam" style="--lamp-x:${state.lamp}%;--beam-wide:${Math.max(34, state.shade)}%;"></div>
          <div class="tower-shadow-model" id="towerTurnDrag" style="--tower-angle:${state.angle}deg">
            <img src="${imgUrl(TOWER_V2_ASSETS.tower)}" alt="白塔模型">
            <span class="tower-shadow-turn-hint">拖动底座旋转</span>
          </div>
          <div class="tower-shadow-screen round-${done ? "done" : round.id}" data-hot="${score >= 72 ? "1" : "0"}" style="${done ? "" : towerShadowScreenVars(state)}">
            <div class="tower-shadow-target">
              <span>${targetText}</span>
            </div>
            ${done ? `<div class="tower-shadow-complete">三次看见</div>` : `<div class="tower-shadow-cast"></div>`}
          </div>
          <div class="tower-shadow-shade" id="towerShadeDrag" style="left:${state.shade}%">
            <b>遮光片</b>
          </div>
        </div>
        <aside class="tower-shadow-side">
          <div class="tower-shadow-target-card">
            <b>${done ? "完成" : round.label}</b>
            <span>${done ? "白塔的三次影子已经锁住。" : round.cue}</span>
            <meter min="0" max="100" value="${done ? towerShadowTotalScore(state) : score}"></meter>
            <small>${done ? "可以收进知识卡。" : score >= 84 ? "轮廓吻合，可以锁定。" : "继续微调。影子越贴近，亮度越高。"}</small>
          </div>
          <div class="tower-shadow-progress">
            ${TOWER_V2_ROUNDS.map((item, index) => {
              const lock = state.locked.find((doneItem) => doneItem.id === item.id);
              const active = index === state.roundIndex && !done;
              return `<div class="${lock ? "done" : active ? "active" : ""}">
                <b>${item.step}</b><span>${item.label}</span><small>${lock ? "已锁定" : active ? item.targetName : "待校准"}</small>
              </div>`;
            }).join("")}
          </div>
          <div class="tower-shadow-help">
            <b>操作</b>
            <span>拖白塔底座旋转角度，拖台灯改变光源，拖遮光片控制影子清晰度。</span>
          </div>
        </aside>
      </div>
      <div class="mg-actions">
        ${done ? `<button type="button" class="btn fire mg-primary" id="towerShadowFinish">完成展示</button>` : `<button type="button" class="btn fire mg-primary" id="towerShadowLock">${canLock ? "锁定这一面" : "尝试锁定"}</button>`}
        <button type="button" class="btn ghost" id="towerShadowHint">让沈知遥指一下</button>
        <button type="button" class="btn seq mg-sequence" id="towerShadowKui">${KUI_HELP.skip}</button>
      </div>
    </section>`;

    const bindHorizontalDrag = (id, setValue, min, max) => {
      const el = $(id);
      const stage = $("towerShadowStage");
      if (!el || !stage) return;
      el.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        const rect = stage.getBoundingClientRect();
        const move = (e) => {
          const pct = (e.clientX - rect.left) / rect.width * 100;
          setValue(towerShadowClamp(pct, min, max));
          draw();
        };
        const up = () => {
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", up);
          document.removeEventListener("pointercancel", up);
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
        document.addEventListener("pointercancel", up);
      });
    };

    const turn = $("towerTurnDrag");
    if (turn) {
      turn.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        const startX = ev.clientX;
        const startAngle = state.angle;
        const move = (e) => {
          state.angle = towerShadowClamp(startAngle + (e.clientX - startX) / 5, -32, 32);
          draw();
        };
        const up = () => {
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", up);
          document.removeEventListener("pointercancel", up);
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
        document.addEventListener("pointercancel", up);
      });
    }
    bindHorizontalDrag("towerLampDrag", (value) => { state.lamp = Math.round(value); }, 22, 78);
    bindHorizontalDrag("towerShadeDrag", (value) => { state.shade = Math.round(value); }, 18, 88);

    const lock = $("towerShadowLock");
    if (lock) lock.onclick = () => {
      const current = TOWER_V2_ROUNDS[state.roundIndex];
      const currentScore = towerShadowRoundScore(state);
      if (currentScore < 84) {
        state.feedback = current.hint;
        playSfx("error");
        draw();
        return;
      }
      state.locked.push({ id: current.id, score: currentScore });
      state.feedback = current.success;
      state.roundIndex += 1;
      if (state.roundIndex < TOWER_V2_ROUNDS.length) nudgeForRound();
      playSfx("success");
      draw();
    };
    const hint = $("towerShadowHint");
    if (hint) hint.onclick = () => {
      const current = TOWER_V2_ROUNDS[state.roundIndex];
      if (!current) return;
      state.angle = Math.round((state.angle + current.angle) / 2);
      state.lamp = Math.round((state.lamp + current.lamp) / 2);
      state.shade = Math.round((state.shade + current.shade) / 2);
      state.feedback = "沈知遥伸手点了点投影屏：「往这边靠，别一下贴死。」";
      playSfx("choice");
      draw();
    };
    const finish = $("towerShadowFinish");
    if (finish) finish.onclick = () => finishGame(gid, g, towerShadowTotalScore(state));
    const kui = $("towerShadowKui");
    if (kui) kui.onclick = () => kuiSkip(gid, g);
  };

  draw();
}

function renderGrayTideDefense(gid, g) {
  const state = {
    mode: "wall",
    resource: 42,
    running: false,
    time: 0,
    damage: 0,
    held: false,
    cells: new Map(),
    particles: [],
    result: "先画墙，再点灯。按“放潮测试”后，灰潮会从左侧压过来。",
    raf: null,
  };
  const wallImages = {};
  Object.entries(GRAY_TIDE_ASSETS).forEach(([id, src]) => {
    const image = new Image();
    image.onload = () => drawWall();
    image.src = imgUrl(src);
    wallImages[id] = image;
  });

  const cellKey = (x, y) => `${x},${y}`;
  const score = () => state.damage < 36 ? 92 : state.damage < 72 ? 76 : 54;

  const stop = () => {
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = null;
    state.running = false;
  };

  const cost = (type) => type === "lamp" ? 4 : type === "gate" ? 2 : 1;
  const hp = (type) => type === "wall" ? 6 : type === "lamp" ? 7 : 3;
  const setCell = (x, y, type) => {
    const key = cellKey(x, y);
    if (state.resource < cost(type) || state.cells.has(key)) return false;
    state.cells.set(key, { type, hp: hp(type) });
    state.resource -= cost(type);
    return true;
  };
  const placeCell = (x, y) => {
    const key = cellKey(x, y);
    if (state.mode === "erase") {
      const old = state.cells.get(key);
      if (!old) return;
      state.resource += old.type === "lamp" ? 3 : old.type === "gate" ? 1 : 1;
      state.cells.delete(key);
      return;
    }
    setCell(x, y, state.mode);
  };

  const drawCanvasImage = (ctx, image, x, y, width, height, alpha = 1) => {
    if (!image || !image.complete || image.naturalWidth === 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, x, y, width, height);
    ctx.restore();
  };

  const roundRectPath = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  const drawWall = () => {
    const canvas = $("grayWallCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const cw = w / 16;
    const ch = h / 10;
    ctx.clearRect(0, 0, w, h);
    const grd = ctx.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, "rgba(6,9,14,0.88)");
    grd.addColorStop(1, "rgba(22,18,14,0.62)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(126,184,255,0.09)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= 16; x++) {
      ctx.beginPath();
      ctx.moveTo(x * cw, 0);
      ctx.lineTo(x * cw, h);
      ctx.stroke();
    }
    for (let y = 0; y <= 10; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * ch);
      ctx.lineTo(w, y * ch);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,209,138,0.08)";
    ctx.fillRect(w - cw * 1.1, 0, cw * 1.1, h);
    drawCanvasImage(ctx, wallImages.platform, w - cw * 1.28, h - ch * 2.34, cw * 1.5, ch * 1.86, 0.74);
    drawCanvasImage(ctx, wallImages.survivor, w - cw * 0.86, h - ch * 3.38, cw * 0.62, ch * 1.7, 0.96);
    ctx.fillStyle = "rgba(255,231,190,0.62)";
    ctx.font = "700 14px sans-serif";
    ctx.fillText("城内灯线", w - cw * 1.04, 24);

    for (const [key, cell] of state.cells) {
      const [x, y] = key.split(",").map(Number);
      const px = x * cw;
      const py = y * ch;
      if (cell.type === "wall") {
        const alpha = Math.max(0.42, Math.min(1, 0.38 + cell.hp / 7));
        drawCanvasImage(ctx, wallImages.wallStraight, px + 2, py + 5, cw - 4, ch - 10, alpha);
        ctx.strokeStyle = `rgba(255,209,138,${0.12 + cell.hp / 12})`;
        roundRectPath(ctx, px + 5, py + 8, cw - 10, ch - 16, 8);
        ctx.stroke();
      }
      if (cell.type === "gate") drawCanvasImage(ctx, wallImages.gate, px - 12, py - 18, cw + 24, ch + 38, 0.92);
      if (cell.type === "lamp") {
        const glow = ctx.createRadialGradient(px + cw / 2, py + ch / 2, 4, px + cw / 2, py + ch / 2, cw * 1.7);
        glow.addColorStop(0, "rgba(255,202,116,0.78)");
        glow.addColorStop(1, "rgba(255,202,116,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(px - cw, py - ch, cw * 3, ch * 3);
        drawCanvasImage(ctx, wallImages.lamp, px + cw * 0.24, py - ch * 0.58, cw * 0.54, ch * 1.9, 0.96);
      }
    }

    for (const p of state.particles) {
      const x = p.x * cw;
      const y = p.y * ch;
      if (wallImages.tide?.complete && wallImages.tide.naturalWidth > 0) {
        drawCanvasImage(ctx, wallImages.tide, x - 45 * p.mass, y - 25 * p.mass, 100 * p.mass, 54 * p.mass, 0.5);
      } else {
        const tide = ctx.createRadialGradient(x, y, 4, x, y, 34 * p.mass);
        tide.addColorStop(0, "rgba(202,205,205,0.56)");
        tide.addColorStop(1, "rgba(113,118,121,0)");
        ctx.fillStyle = tide;
        ctx.beginPath();
        ctx.arc(x, y, 36 * p.mass, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const updateReadout = () => {
    if ($("grayWallRes")) $("grayWallRes").textContent = state.resource;
    if ($("grayWallDmg")) $("grayWallDmg").textContent = Math.round(state.damage);
    if ($("grayWallTime")) $("grayWallTime").textContent = `${state.time.toFixed(1)}s`;
    if ($("grayWallResult")) $("grayWallResult").textContent = state.result;
    const finish = $("grayWallFinish");
    if (finish) finish.hidden = state.running || state.time <= 0;
    const run = $("grayWallRun");
    if (run) run.textContent = state.running ? "测试中" : "放潮测试";
  };

  const updateWall = (dt) => {
    state.time += dt;
    if (Math.random() < dt * 4.2 && state.time < 16) {
      state.particles.push({
        x: -0.4,
        y: 0.6 + Math.random() * 8.8,
        speed: 0.86 + Math.random() * 0.42,
        mass: 0.6 + Math.random() * 0.7,
      });
    }
    for (const p of state.particles) {
      let slow = 1;
      for (const [key, cell] of state.cells) {
        if (cell.type !== "lamp") continue;
        const [lx, ly] = key.split(",").map(Number);
        const d = Math.hypot(p.x - (lx + 0.5), p.y - (ly + 0.5));
        if (d < 3.2) slow *= 0.22 + d * 0.1;
      }
      p.x += p.speed * slow * dt;
      const cx = Math.floor(p.x);
      const cy = Math.floor(p.y);
      const cell = state.cells.get(cellKey(cx, cy));
      if (cell?.type === "wall") {
        cell.hp -= dt * p.mass * 1.3;
        p.x -= dt * 1.8;
        p.y += (Math.random() - 0.5) * dt * 4;
        if (cell.hp <= 0) state.cells.delete(cellKey(cx, cy));
      }
      if (cell?.type === "gate") {
        p.mass = Math.max(0.18, p.mass - dt * 0.42);
        p.x -= dt * 0.34;
      }
      if (p.x > 15.2) {
        state.damage += p.mass * 5;
        p.dead = true;
      }
    }
    state.particles = state.particles.filter((p) => !p.dead && p.x < 17);
    if (state.time > 18 || state.damage >= 100) {
      state.running = false;
      if (state.damage < 36) {
        state.result = "S：防线撑住了。旧灯没有照亮全部灰潮，但它给身后的人留下了回头路。";
        playSfx("victory");
      } else if (state.damage < 72) {
        state.result = "A：城墙没有失守，但有几处被磨穿。下一版可以把旧灯放在折线内侧。";
        playSfx("victory");
      } else {
        state.result = "防线被灰潮冲散了。墙线不能只直着画，需要折线、灯和可回来的门。";
        playSfx("error");
      }
    }
  };

  const loop = (last) => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    updateWall(dt);
    drawWall();
    updateReadout();
    if (state.running) state.raf = requestAnimationFrame(() => loop(now));
  };

  const draw = () => {
    $("mgCard").innerHTML = `<section class="mg-shell gray-wall-defense">
      <header class="mg-head">
        <span class="mg-eyebrow">GRAY TIDE WALL / LINE DEFENSE</span>
        <h3>${g.name}</h3>
        <p>灰潮第一次压进营造美学。用有限资源画墙线、点旧灯、留门，再放潮测试防线能撑多久。</p>
      </header>
      <div class="gray-wall-grid">
        <div class="gray-wall-canvas-shell">
          <canvas id="grayWallCanvas" width="960" height="560" aria-label="城墙防线构筑画布"></canvas>
        </div>
        <aside class="gray-wall-side">
          <div class="gray-wall-character">
            <img src="${imgUrl(AVATAR.sui_q_locked)}" alt="燧">
            <div><b>燧</b><span>墙不是为了把人关住。墙要替身后那点光，多争取一点时间。</span></div>
          </div>
          <div class="gray-wall-tools">
            <h4>构筑工具</h4>
            <div class="gray-tool-row">
              ${["wall", "lamp", "gate", "erase"].map((id) => `<button type="button" class="gray-wall-tool" data-tool="${id}" aria-pressed="${state.mode === id}">${{ wall: "墙线", lamp: "旧灯", gate: "留门", erase: "擦除" }[id]}</button>`).join("")}
            </div>
            <div class="gray-wall-actions">
              <button type="button" class="btn fire mg-primary" id="grayWallRun">放潮测试</button>
              <button type="button" class="btn ghost" id="grayWallExample">示范防线</button>
              <button type="button" class="btn ghost" id="grayWallReset">重置</button>
            </div>
          </div>
          <div class="gray-wall-readout">
            <div><span>资源</span><b id="grayWallRes">${state.resource}</b></div>
            <div><span>城内损伤</span><b id="grayWallDmg">${Math.round(state.damage)}</b></div>
            <div><span>测试时间</span><b id="grayWallTime">${state.time.toFixed(1)}s</b></div>
          </div>
          <div class="gray-wall-result">
            <h4>结果</h4>
            <p id="grayWallResult">${state.result}</p>
          </div>
        </aside>
      </div>
      <div class="mg-actions">
        <button type="button" class="btn fire mg-primary" id="grayWallFinish" hidden>记录这道防线</button>
        <button type="button" class="btn seq mg-sequence" id="grayKui">${KUI_HELP.skip}</button>
      </div>
    </section>`;

    const canvas = $("grayWallCanvas");
    const cellFromEvent = (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor((event.clientX - rect.left) / rect.width * 16);
      const y = Math.floor((event.clientY - rect.top) / rect.height * 10);
      if (x < 0 || x > 15 || y < 0 || y > 9) return null;
      return { x, y };
    };
    const apply = (event) => {
      if (state.running) return;
      const cell = cellFromEvent(event);
      if (!cell) return;
      placeCell(cell.x, cell.y);
      drawWall();
      updateReadout();
    };
    canvas.addEventListener("pointerdown", (event) => {
      state.held = true;
      canvas.setPointerCapture?.(event.pointerId);
      apply(event);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (state.held && (state.mode === "wall" || state.mode === "erase")) apply(event);
    });
    canvas.addEventListener("pointerup", () => { state.held = false; });
    $("mgCard").querySelectorAll(".gray-wall-tool").forEach((btn) => {
      btn.onclick = () => {
        state.mode = btn.dataset.tool;
        $("mgCard").querySelectorAll(".gray-wall-tool").forEach((el) => el.setAttribute("aria-pressed", el.dataset.tool === state.mode ? "true" : "false"));
      };
    });
    $("grayWallRun").onclick = () => {
      if (state.running) return;
      state.running = true;
      state.time = 0;
      state.damage = 0;
      state.particles = [];
      state.result = "灰潮压上来了。看墙线如何被侵蚀，旧灯能不能把速度压下来。";
      updateReadout();
      loop(performance.now());
    };
    $("grayWallReset").onclick = () => {
      stop();
      state.mode = "wall";
      state.resource = 42;
      state.time = 0;
      state.damage = 0;
      state.cells.clear();
      state.particles = [];
      state.result = "先画墙，再点灯。按“放潮测试”后，灰潮会从左侧压过来。";
      draw();
    };
    $("grayWallExample").onclick = () => {
      stop();
      state.cells.clear();
      state.resource = 42;
      [[5, 1], [5, 2], [5, 3], [5, 4], [6, 4], [7, 4], [8, 4], [8, 5], [8, 6], [9, 6], [10, 6], [10, 7]].forEach(([x, y]) => setCell(x, y, "wall"));
      [[4, 3], [9, 5], [12, 7]].forEach(([x, y]) => setCell(x, y, "lamp"));
      [[6, 5], [7, 5]].forEach(([x, y]) => setCell(x, y, "gate"));
      state.result = "示范防线已放好：折线挡潮、旧灯减速、留门保持回路。可以直接放潮测试。";
      drawWall();
      updateReadout();
    };
    $("grayWallFinish").onclick = () => {
      stop();
      finishGame(gid, g, score());
    };
    const kui = $("grayKui");
    if (kui) kui.onclick = () => { stop(); kuiSkip(gid, g); };
    drawWall();
    updateReadout();
  };

  draw();
}

function renderVendingSlot(gid, g) {
  const vendingArt = typeof TECH_VENDING_ASSETS !== "undefined" ? TECH_VENDING_ASSETS : null;
  const symbols = {
    strawberry: { icon: "🥛", label: "草莓营养乳", tag: "目标", asset: vendingArt?.strawberry },
    health: { icon: "♥", label: "健康优化", tag: "拦截" },
    charged: { icon: "¥", label: "提前扣款", tag: "已执行" },
    plain: { icon: "□", label: "无味营养液", tag: "推荐" },
    stuck: { icon: "卡", label: "货道卡住", tag: "轻拍" },
    refund: { icon: "↩", label: "退款排队", tag: "维护" },
    mint: { icon: "M", label: "薄荷无糖营养乳", tag: "误配", asset: vendingArt?.mint },
    error: { icon: "404", label: "快乐水缺货", tag: "正常", asset: vendingArt?.redLamp },
  };
  const lanes = [
    {
      title: "货道",
      action: "拍一下机身",
      helper: "让卡住的货格先松动",
      sequence: ["stuck", "error", "strawberry"],
      messages: [
        "程野拍了一下机身。机器提示：外部冲击已记录，售后评价自动降一星。",
        "货道开始转，但先转出一条不存在的快乐水。屏幕坚持：快乐水不存在，但扣款成功。",
      ],
    },
    {
      title: "支付",
      action: "重启支付模块",
      helper: "把先扣款的逻辑倒回来",
      sequence: ["charged", "refund", "strawberry"],
      messages: [
        "支付模块重启。系统补充说明：为了减少排队，本机已提前完成扣款。",
        "退款队列弹出来又缩回去：维护预计完成于昨天。",
      ],
    },
    {
      title: "优化",
      action: "关闭健康优化",
      helper: "停止把草莓味降级",
      sequence: ["health", "mint", "strawberry"],
      messages: [
        "健康优化弹窗：检测到用户连续两天摄入糖分，草莓味请求降级。",
        "系统推荐薄荷无糖营养乳。程野说：它优化的是我的血压。",
      ],
    },
  ];
  const state = {
    steps: [0, 0, 0],
    tries: 0,
    queue: 999,
    bump: -1,
    message: "系统提示：为减少拥堵，所有低优先级请求已延后。饮料、借伞、退款、失物招领，都很低。",
  };
  const currentSymbol = (index) => symbols[lanes[index].sequence[state.steps[index]]];
  const isLaneDone = (index) => currentSymbol(index).label === symbols.strawberry.label;
  const isWin = () => state.steps.every((step, i) => step === lanes[i].sequence.length - 1);
  const score = () => state.tries <= 6 ? 96 : state.tries <= 9 ? 84 : 70;
  const act = (index) => {
    const lane = lanes[index];
    state.bump = index;
    if (isLaneDone(index)) {
      state.message = `${lane.title}已经显示草莓营养乳。程野：别再按了，它现在难得像个人。`;
      playSfx("click");
      draw();
      return;
    }
    state.steps[index] = Math.min(state.steps[index] + 1, lane.sequence.length - 1);
    state.tries++;
    state.queue = Math.max(0, state.queue - (isLaneDone(index) ? 333 : 171));
    const msg = lane.messages[Math.max(0, state.steps[index] - 1)] || `${lane.title}模块短暂恢复。`;
    state.message = isWin()
      ? "三列都显示草莓营养乳。机器沉默三秒，决定承认临期货也是货。"
      : msg;
    playSfx(isWin() ? "victory" : "click");
    draw();
  };
  const draw = () => {
    const win = isWin();
    const vendingSceneCss = vendingArt?.scene ? imgUrl(vendingArt.scene).replace(/^\.\.\/\.\./, "") : "";
    $("mgCard").innerHTML = `<section class="mg-shell vending-slot-game">
      <header class="mg-head">
        <span class="mg-eyebrow">VENDING DEBUG / LOW PRIORITY QUEUE</span>
        <h3>${g.name}</h3>
        <p>三个模块各有一个毛病。把它们都拨回草莓营养乳，机器会继续嘴硬，但至少会吐东西。</p>
      </header>
      ${pPanel(S.partner || null, win ? "可以，系统承认你有资格喝临期货。" : "别管核心区。先让它别吞钱。")}
      <div class="vending-grid">
        <div class="vending-machine" data-bump="${state.bump >= 0 ? "true" : "false"}" ${vendingSceneCss ? `style="--vending-scene:url('${vendingSceneCss}')"` : ""}>
          ${vendingArt?.machine ? `<div class="vending-asset-panel">
            <img class="vending-asset-machine" src="${imgUrl(vendingArt.machine)}" alt="旧自动售货机">
            ${vendingArt?.redLamp ? `<img class="vending-asset-redlamp" src="${imgUrl(vendingArt.redLamp)}" alt="红灯">` : ""}
          </div>` : ""}
          <div class="vending-screen">
            <b>${win ? "DISPENSE READY" : "ERROR 404"}</b>
            <span>${htmlEscape(state.message)}</span>
          </div>
          <div class="slot-window" data-win="${win ? "true" : "false"}">
            ${lanes.map((lane, i) => {
              const s = currentSymbol(i);
              return `<button type="button" class="slot-reel ${isLaneDone(i) ? "is-done" : ""}" data-reel="${i}" aria-label="${htmlEscape(lane.action)}">
                <em>${htmlEscape(lane.title)} / ${htmlEscape(s.tag)}</em>
                <span class="slot-icon">${s.asset ? `<img src="${imgUrl(s.asset)}" alt="">` : htmlEscape(s.icon)}</span>
                <b>${htmlEscape(s.label)}</b>
                <small>${htmlEscape(lane.helper)}</small>
              </button>`;
            }).join("")}
          </div>
          <div class="vending-tray">
            ${win && vendingArt?.paperTape ? `<img class="vending-paper-tape" src="${imgUrl(vendingArt.paperTape)}" alt="折叠纸带日志">` : ""}
            <span>${win ? "咚。草莓味营养乳 x1（过期两天），纸带日志从取货口滑出来。" : "取货口空空如也。"}</span>
          </div>
        </div>
        <aside class="vending-side">
          <div class="vending-stat"><span>手动调试</span><b>${state.tries}</b></div>
          <div class="vending-stat"><span>低优先级队列</span><b>${state.queue}</b></div>
          ${vendingArt?.queueScreen ? `<figure class="vending-queue-art">
            <img src="${imgUrl(vendingArt.queueScreen)}" alt="低优先级队列屏幕">
          </figure>` : ""}
          <div class="vending-rule">
            <b>当前优化规则</b>
            <span>先扣款，再判断库存；拥堵时延后低优先级请求；延后不算失败，只算你还没等够。</span>
          </div>
          <div class="vending-rule hot">
            <b>程野的修法</b>
            <span>先让它吐货。其他报告、原则、漂亮话，等饮料掉出来再说。</span>
          </div>
        </aside>
      </div>
      <div class="vending-controls" aria-label="售货机调试按钮">
        ${lanes.map((lane, i) => `<button type="button" class="btn seq vending-control" data-action="${i}" ${win || isLaneDone(i) ? "disabled" : ""}>
          <b>${htmlEscape(lane.action)}</b>
          <span>${htmlEscape(lane.helper)}</span>
        </button>`).join("")}
      </div>
      <div class="mg-actions">
        ${win ? `<button type="button" class="btn fire mg-primary" id="slotFinish">接住临期货</button>` : ""}
        <button type="button" class="btn seq mg-sequence" id="slotKui">${KUI_HELP.skip}</button>
      </div>
    </section>`;
    $("mgCard").querySelectorAll(".slot-reel").forEach((btn) => {
      btn.onclick = () => act(+btn.dataset.reel);
    });
    $("mgCard").querySelectorAll(".vending-control").forEach((btn) => {
      btn.onclick = () => act(+btn.dataset.action);
    });
    const finish = $("slotFinish");
    if (finish) finish.onclick = () => finishGame(gid, g, score());
    const kui = $("slotKui");
    if (kui) kui.onclick = () => kuiSkip(gid, g);
  };
  draw();
}

function renderLogDefense(gid, g) {
  if (!S.partner && PARTNERS.cheng_ye) {
    S.partner = PARTNERS.cheng_ye;
    S.currentDistrict = "tech";
  }
  const evidenceArt = typeof TECH_LOG_REVIEW_ASSETS !== "undefined" ? TECH_LOG_REVIEW_ASSETS : null;
  const sparkIds = SPARK_CARD_SETS[gid] || [];
  const questions = [
    {
      cardId: "tech-21",
      code: "EVIDENCE A",
      title: "取货电机供电记录",
      type: "ohm",
      q: "复盘室：电阻模块没有变化，但供电电压从 5V 瞬间升到 10V。取货电机里的电流会怎样？",
      opts: [
        { t: "减少一半，机器更冷静。", s: 0, hint: "程野：你这答案很节能，但物理不配合。" },
        { t: "增大为两倍，红灯更容易报警。", s: 3, hint: "程野：对。它不是没电，是被供电策略整精神了。" },
        { t: "完全不变，系统说没变就是没变。", s: 0, hint: "程野：系统最喜欢这句。可惜电流不听它的。" },
        { t: "变为零，饮料靠信念掉出来。", s: 1, hint: "程野：靠信念吐货，那机器应该供在书屋。" },
      ],
    },
    {
      cardId: "tech-24",
      code: "EVIDENCE B",
      title: "草莓营养乳请求链路",
      type: "latency",
      q: "复盘室：请求没有丢，最后也能处理，但用户操作明显变慢。最可能增加的是哪一类延迟？",
      opts: [
        { t: "屏幕分辨率。", s: 0, hint: "程野：屏幕再清楚，也不能让草莓味跑快点。" },
        { t: "饮料甜度。", s: 1, hint: "程野：甜度影响心情，不影响路由。大概。" },
        { t: "本地电阻。", s: 0, hint: "程野：你还惦记刚才那根电阻呢？先放过它。" },
        { t: "排队延迟。", s: 3, hint: "程野：对。它不是不会办，是让你的饮料排队排到退休。" },
      ],
    },
    {
      cardId: "tech-22",
      code: "EVIDENCE C",
      title: "有序故障时间轴",
      type: "binary",
      q: "复盘室：现在有一串按时间排序的故障日志。要尽快定位人工参与字段被改写的区间，第一步应该检查哪里？",
      opts: [
        { t: "随机点一条，看命运怎么安排。", s: 0, hint: "程野：随机不是自由，是你不知道从哪下手。" },
        { t: "从最后十条开始全翻。", s: 1, hint: "程野：能查，但慢。复盘室会很喜欢你加班。" },
        { t: "当前范围的中间位置。", s: 3, hint: "程野：可以。有序列表就从中间切，别把自己活成全量扫描。" },
        { t: "先打乱日志，防止系统预判。", s: 0, hint: "程野：把证据打乱，听起来像系统会干的事。" },
      ],
    },
    {
      cardId: "tech-23",
      code: "EVIDENCE D",
      title: "纸带日志 vs 系统归档",
      type: "checksum",
      q: "复盘室：同一段事件的纸带日志和系统归档，校验值不同。最合理的第一判断是什么？",
      opts: [
        { t: "两份记录内容可能不一致，需要回查来源。", s: 3, hint: "程野：对。先别急着吵，先确认两份东西是不是同一份。" },
        { t: "校验值不同，说明系统更安全。", s: 0, hint: "程野：安全不是贴个神秘字符串就安全。" },
        { t: "校验值不同，说明两份内容完全一样。", s: 0, hint: "程野：这话很适合写进系统自证清白报告。" },
        { t: "网络延迟已经归零。", s: 1, hint: "程野：你这个答案像从隔壁题逃过来的。" },
      ],
    },
    {
      cardId: "tech-25",
      code: "EVIDENCE E",
      title: "灰潮预警波形",
      type: "filter",
      q: "复盘室：如果把灰潮预警数据使用更大的移动平均窗口，通常会发生什么？",
      opts: [
        { t: "曲线更抖，响应更快。", s: 0, hint: "程野：窗口变大还更抖，那它不是滤波，是添乱。" },
        { t: "曲线更平滑，但对突然变化反应更慢。", s: 3, hint: "程野：对。平滑不是错，但你得知道它会慢半拍。" },
        { t: "所有数据自动变成零。", s: 0, hint: "程野：这不是滤波，这是删库。" },
        { t: "每个瞬时尖峰都会被完整保留。", s: 1, hint: "程野：想得挺美。平均最擅长把尖叫揉成背景音。" },
      ],
    },
  ];
  questions.forEach((it, order) => {
    const card = SPARK_KNOWLEDGE_CARDS[it.cardId || sparkIds[order]];
    if (!card) return;
    it.q = card.q;
    it.opts = card.opts.map((opt) => ({
      t: opt.text,
      s: opt.key === card.correct ? 3 : 0,
      hint: opt.key === card.correct ? `程野：对。${card.explain}` : "程野：这句能跑，但跑不到原因上。",
    }));
  });
  let idx = 0;
  let score = 0;
  const earnedSparkCards = [];
  const evidenceVisual = (it) => {
    const art = evidenceArt?.[it.type];
    if (art) return `<div class="log-visual log-visual-art">
      <img src="${imgUrl(art)}" alt="${htmlEscape(it.title)}">
    </div>`;
    if (it.type === "ohm") return `<div class="log-visual log-visual-ohm">
      <div class="evidence-meter"><span>U</span><b>5V -> 10V</b></div>
      <div class="circuit-line"><i></i><em>R stable</em><i></i></div>
      <div class="evidence-meter warn"><span>I</span><b>HIGH</b></div>
      <p>红灯状态：闪烁 3 次</p>
      <small>系统结论：外壳情绪波动</small>
    </div>`;
    if (it.type === "latency") return `<div class="log-visual log-visual-latency">
      ${["支付成功", "健康优化", "低优先级队列", "等待中"].map((label, i) => `<span class="queue-node ${i === 2 ? "hot" : ""}">${label}</span>`).join("")}
      <div class="queue-bar"><i style="width:86%"></i><b>QUEUE 999+</b></div>
      <p>丢包率 0% / 用户体感：非常想踹机器</p>
    </div>`;
    if (it.type === "binary") return `<div class="log-visual log-visual-binary">
      ${["07:58 波动", "08:02 旧灯", "08:04 墙线", "08:06 策略", "08:08 归档", "08:10 置空", "08:12 重试"].map((label, i) => `<span class="${i === 3 ? "midpoint" : i > 3 ? "right" : "left"}">${label}</span>`).join("")}
      <p>有序列表 / 第一刀：检查中间</p>
    </div>`;
    if (it.type === "checksum") return `<div class="log-visual log-visual-checksum">
      <section><b>纸带日志</b><span>手动旧灯介入 / 留门有效</span><em>A7-42-F1</em></section>
      <section><b>系统归档</b><span>自动协议成功 / 人工参与：无</span><em>C9-10-03</em></section>
      <p>CHECKSUM MISMATCH</p>
    </div>`;
    return `<div class="log-visual log-visual-filter">
      <svg viewBox="0 0 420 170" role="img" aria-label="灰潮预警原始信号与移动平均曲线">
        <path class="wave raw" d="M12 116 L42 108 L70 124 L96 42 L126 118 L154 110 L184 128 L214 36 L246 120 L276 112 L306 130 L336 46 L366 116 L408 108" />
        <path class="wave smooth" d="M12 112 C58 102 82 96 116 104 C160 116 196 110 226 106 C266 101 300 104 334 109 C364 114 386 112 408 106" />
        <line x1="0" y1="92" x2="420" y2="92" class="threshold" />
        <circle cx="96" cy="42" r="6" /><circle cx="214" cy="36" r="6" /><circle cx="336" cy="46" r="6" />
      </svg>
      <p>红色尖峰被平滑，系统结论：无持续异常</p>
    </div>`;
  };
  const draw = (say) => {
    const it = questions[idx];
    $("mgCard").innerHTML = `<section class="mg-shell log-defense-game">
      <header class="mg-head">
        <span class="mg-eyebrow">LOG REVIEW · ${idx + 1}/${questions.length}</span>
        <h3>${g.name}</h3>
        <p>把售货机纸带、灰潮旧日志和系统归档串起来。每答对一段，证据链就多钉住一环。</p>
      </header>
      ${pPanel(S.partner || null, say || "这话像没写注释的代码，能跑但没人敢改。")}
      <div class="log-review-layout">
        <div class="log-paper evidence-board" data-evidence="${htmlEscape(it.type)}">
          <div class="evidence-head"><span>${htmlEscape(it.code)}</span><b>${htmlEscape(it.title)}</b></div>
          ${evidenceVisual(it)}
          <div class="evidence-chain">
            ${questions.map((q, i) => `<i class="${i < idx ? "done" : i === idx ? "active" : ""}">${i < idx ? "✓" : i + 1}</i>`).join("")}
          </div>
        </div>
        <div class="stage mg-question-card">
          <b>${it.q}</b>
          <div class="mg-option-list">${it.opts.map((o, i) => `<button class="opt" data-i="${i}">${o.t}</button>`).join("")}</div>
        </div>
      </div>
      <div class="mg-actions"><button class="btn seq mg-sequence" id="logQuizKui">${KUI_HELP.skip}</button></div>
    </section>`;
    const setSay = (text) => {
      const line = $("mgCard").querySelector("[data-partner-line]");
      if (line) line.textContent = text || "";
    };
    $("mgCard").querySelectorAll(".opt").forEach((btn) => {
      const opt = it.opts[+btn.dataset.i];
      btn.onmouseenter = () => setSay(opt.hint);
      btn.onfocus = () => setSay(opt.hint);
      btn.onclick = () => {
        score += opt.s;
        playSfx(opt.s >= 3 ? "success" : "choice");
        if (opt.s >= 3 && it.cardId) {
          earnedSparkCards.push(it.cardId);
          rewardSparkQuestion(SPARK_KNOWLEDGE_CARDS[it.cardId], g.main, it.cardId);
        }
        $("mgCard").querySelectorAll(".opt").forEach((b, bi) => {
          const ss = it.opts[bi].s;
          b.classList.add(ss >= 3 ? "best" : ss >= 1 ? "mid" : "bad");
          b.disabled = true;
        });
        setSay(opt.hint);
        setTimeout(() => {
          idx++;
          if (idx >= questions.length) finishGame(gid, g, clamp(score / (questions.length * 3) * 100), { sparkCardIds: earnedSparkCards });
          else draw(opt.hint);
        }, 900);
      };
    });
    $("logQuizKui").onclick = () => kuiSkip(gid, g);
  };
  draw();
}

function renderRedLightTrace(gid, g) {
  const traceArt = typeof TECH_RED_LIGHT_ASSETS !== "undefined" ? TECH_RED_LIGHT_ASSETS : null;
  const phases = [
    { title: "01 · 找第一盏黄灯", prompt: "红灯满屏时，先找红灯之前最早出现的低频异常。" },
    { title: "02 · 调平滑窗口", prompt: "让噪声降下来，但不能把三次求助尖峰压没。" },
    { title: "03 · 拼复核链", prompt: "把证据按因果顺序写入空误差片。" },
  ];
  const sourceItems = [
    { id: "red", label: "第五层同步红灯", kind: "red", detail: "最吵，但不是最早。", correct: false },
    { id: "policy", label: "配置继承规则更新", kind: "cold", detail: "系统把它列为普通更新。", correct: false },
    { id: "yellow", label: "低频求助索引：延后重建", kind: "yellow", detail: "黄灯很小，但一直没有消失。", correct: true },
    { id: "auto", label: "魁：直接修复最高风险红灯", kind: "cold", detail: "很快，也会跳过源头。", correct: false },
  ];
  const chainCards = [
    { id: "lowfreq", label: "低频求助索引延后重建", kind: "yellow", img: traceArt?.evidence?.lowfreq },
    { id: "spikes", label: "波形尖峰被平滑", kind: "blue", img: traceArt?.evidence?.spikes },
    { id: "vending", label: "售货机低优先级队列", kind: "gold", img: traceArt?.evidence?.vending },
    { id: "oldlamp", label: "灰潮旧灯手动介入", kind: "green", img: traceArt?.evidence?.oldlamp },
    { id: "archive", label: "系统自动协议后置归档", kind: "cold", img: traceArt?.evidence?.archive },
    { id: "kui", label: "魁的三秒自动修复建议", kind: "red", img: traceArt?.evidence?.kui },
  ];
  const chainOrder = ["lowfreq", "spikes", "vending", "oldlamp"];
  const state = {
    phase: 0,
    source: null,
    window: 8,
    chain: [],
    misses: 0,
    message: "林澈：按时间，不按响度。程野：红的那个最吵，但不一定最早。",
  };
  const done = () => state.phase >= phases.length;
  const score = () => Math.max(62, 98 - state.misses * 10);
  const recordMiss = (message) => {
    state.misses++;
    state.message = message;
    playSfx("error");
    draw();
  };
  const chooseSource = (id) => {
    const item = sourceItems.find((it) => it.id === id);
    if (!item || done()) return;
    if (item.correct) {
      state.source = id;
      state.phase = 1;
      state.message = "低频求助索引被延后重建。它没有消失，只是被放到以后。";
      playSfx("success");
    } else {
      recordMiss(id === "auto" ? "魁的方案很快，但它会绕过第一条异常。" : `${item.label} 太显眼，反而不是源头。`);
      return;
    }
    draw();
  };
  const updateWindowMessage = () => {
    if (state.window <= 3) {
      state.message = "噪声太多，系统会被每一次波动拖着跑。";
      return;
    }
    if (state.window >= 7) {
      state.message = "窗口太大，三次求助尖峰被压平了。林澈：尖峰可能是人。";
      return;
    }
    state.message = "这个窗口能压住噪声，也保留三次短促尖峰。";
  };
  const commitWindow = () => {
    if (state.window < 4 || state.window > 6) {
      recordMiss(state.window <= 3 ? "平滑窗口太小，误报太多。" : "平滑窗口太大，求助信号消失。");
      return;
    }
    state.phase = 2;
    state.message = "平滑参数成立。现在把证据按因果顺序放进复核链。";
    playSfx("success");
    draw();
  };
  const chooseChain = (id) => {
    if (state.phase !== 2 || done() || state.chain.includes(id)) return;
    const expected = chainOrder[state.chain.length];
    if (id === expected) {
      state.chain.push(id);
      state.message = state.chain.length >= chainOrder.length
        ? "复核链跑通：少数、低频、手动介入的信号不能被默认排到系统以后。"
        : "证据入链。继续按因果顺序往后追。";
      if (state.chain.length >= chainOrder.length) state.phase = 3;
      playSfx(state.phase >= 3 ? "victory" : "success");
    } else {
      const card = chainCards.find((it) => it.id === id);
      recordMiss(id === "kui" ? "魁的三秒修复是诱惑，不是证据。" : `${card ? card.label : "这张证据"} 现在还接不上上一环。`);
      return;
    }
    draw();
  };
  const evidencePreview = (card) => card.img
    ? `<img src="${imgUrl(card.img)}" alt="${htmlEscape(card.label)}">`
    : `<span class="trace-card-placeholder">${htmlEscape(card.label.slice(0, 2))}</span>`;
  const renderSourcePhase = () => `<div class="trace-grid trace-grid-wide">
    <div class="trace-terminal trace-source-panel">
      ${traceArt?.scene ? `<img class="trace-scene-img" src="${imgUrl(traceArt.scene)}" alt="数据塔第一盏黄灯">` : ""}
      <div class="trace-source-overlay">
        ${traceArt?.towerLayers ? `<img class="trace-tower-img" src="${imgUrl(traceArt.towerLayers)}" alt="数据塔状态层">` : `<div class="trace-tower" data-step="0"><span></span><span></span><span></span><span></span><span></span></div>`}
        <div class="trace-log">
          ${sourceItems.map((item) => `<button type="button" class="trace-line ${item.kind}${state.source === item.id ? " picked" : ""}" data-source="${item.id}">
            <b>${htmlEscape(item.label)}</b><span>${htmlEscape(item.detail)}</span>
          </button>`).join("")}
        </div>
      </div>
    </div>
    ${renderTraceSide()}
  </div>`;
  const renderWindowPhase = () => {
    const status = state.window <= 3 ? "too-small" : state.window >= 7 ? "too-large" : "good";
    return `<div class="trace-grid trace-grid-wide">
      <div class="trace-terminal trace-window-panel" data-window="${status}">
        ${traceArt?.spikes ? `<img class="trace-evidence-img" src="${imgUrl(traceArt.spikes)}" alt="平滑窗口和低频尖峰">` : ""}
        <div class="trace-slider-card">
          <div class="trace-window-readout"><span>平滑窗口</span><b>${state.window}</b><em>${status === "good" ? "尖峰保留" : status === "too-small" ? "噪声过多" : "尖峰消失"}</em></div>
          <input id="traceWindowRange" type="range" min="1" max="10" step="1" value="${state.window}">
          <div class="trace-window-scale"><span>太小：误报</span><span>合适</span><span>太大：清洗</span></div>
        </div>
      </div>
      ${renderTraceSide()}
    </div>`;
  };
  const renderChainPhase = () => `<div class="trace-grid trace-grid-wide">
    <div class="trace-terminal trace-chain-panel">
      <div class="trace-chain-slots">
        ${chainOrder.map((id, i) => {
          const chosen = state.chain[i];
          const card = chainCards.find((it) => it.id === chosen);
          return `<div class="trace-slot ${chosen ? "filled" : ""}">
            <b>0${i + 1}</b>
            <span>${card ? htmlEscape(card.label) : "等待证据"}</span>
          </div>`;
        }).join("")}
      </div>
      <div class="trace-card-grid">
        ${chainCards.map((card) => `<button type="button" class="trace-card ${card.kind}${state.chain.includes(card.id) ? " picked" : ""}" data-chain="${card.id}" ${state.chain.includes(card.id) ? "disabled" : ""}>
          ${evidencePreview(card)}
          <b>${htmlEscape(card.label)}</b>
        </button>`).join("")}
      </div>
    </div>
    ${renderTraceSide()}
  </div>`;
  function renderTraceSide() {
    return `<aside class="trace-side">
      <div class="trace-step">
        <span>复核阶段</span>
        <b>${done() ? "完成 · 空误差片可写入" : phases[state.phase].title}</b>
      </div>
      <ol class="trace-chain">
        ${phases.map((it, i) => `<li class="${i < state.phase ? "done" : i === state.phase ? "now" : ""}">
          <b>0${i + 1}</b><span>${it.title.replace(/^\\d+ · /, "")}</span>
        </li>`).join("")}
      </ol>
      <div class="trace-chip">
        <b>空误差片缓存</b>
        <span>${state.chain.length ? state.chain.map((id) => chainCards.find((it) => it.id === id)?.label || id).join(" / ") : state.source ? "低频求助索引" : "等待证据写入"}</span>
      </div>
      ${traceArt?.kuiPanel ? `<div class="trace-kui-panel"><img src="${imgUrl(traceArt.kuiPanel)}" alt="魁的自动修复面板"><span>魁：三秒完成，不必保留误差。</span></div>` : ""}
    </aside>`;
  }
  const draw = () => {
    const isDone = done();
    const phase = phases[Math.min(state.phase, phases.length - 1)];
    const body = state.phase === 0 ? renderSourcePhase() : state.phase === 1 ? renderWindowPhase() : renderChainPhase();
    $("mgCard").innerHTML = `<section class="mg-shell red-trace-game">
      <header class="mg-head">
        <span class="mg-eyebrow">DATA TOWER / FIRST YELLOW LIGHT</span>
        <h3>${g.name}</h3>
        <p>${isDone ? "复核链已经跑通。把这段没有被清洗的误差带回书屋。" : phase.prompt}</p>
      </header>
      ${pPanel(S.partner || null, state.message)}
      ${body}
      <div class="mg-actions">
        ${isDone ? `<button type="button" class="btn fire mg-primary" id="traceFinish">写入空误差片</button>` : state.phase === 1 ? `<button type="button" class="btn fire mg-primary" id="traceCommitWindow">确认窗口</button>` : `<button type="button" class="btn ghost" disabled>${state.phase === 0 ? "选择第一盏黄灯" : "按顺序选择证据卡"}</button>`}
        <button type="button" class="btn seq mg-sequence" id="traceKui">${KUI_HELP.skip}</button>
      </div>
    </section>`;
    $("mgCard").querySelectorAll("[data-source]").forEach((btn) => { btn.onclick = () => chooseSource(btn.dataset.source); });
    $("mgCard").querySelectorAll("[data-chain]").forEach((btn) => { btn.onclick = () => chooseChain(btn.dataset.chain); });
    const range = $("traceWindowRange");
    if (range) range.oninput = () => {
      state.window = Number(range.value);
      updateWindowMessage();
      draw();
    };
    const commit = $("traceCommitWindow");
    if (commit) commit.onclick = commitWindow;
    const finish = $("traceFinish");
    if (finish) finish.onclick = () => finishGame(gid, g, score());
    const kui = $("traceKui");
    if (kui) kui.onclick = () => kuiSkip(gid, g);
  };
  draw();
}

/* 问答小游戏 */
function sparkQuizFigure(card) {
  if (!card) return "";
  if (!card.quizImg) {
    return `<figure class="mg-figure spark-quiz-figure spark-quiz-empty" aria-label="薪火知识图像位"></figure>`;
  }
  return `<figure class="mg-figure spark-quiz-figure spark-quiz-crop">
    <img class="spark-quiz-crop-img" src="${imgUrl(card.quizImg)}" alt="${htmlEscape(card.title || card.knowledge || "薪火知识图像")}">
  </figure>`;
}

function renderQuiz(gid, g) {
  const sparkIds = SPARK_CARD_SETS[gid] || [];
  const quizItems = sparkIds.length
    ? sparkIds.map((id) => ({ id, spark: SPARK_KNOWLEDGE_CARDS[id] })).filter((it) => it.spark)
    : QUIZ.map((it) => ({ legacy: it }));
  let idx = 0; let score = 0;
  const earnedSparkCards = [];
  const draw = (say) => {
    const item = quizItems[idx];
    const card = item.spark;
    const cardId = item.id || card?.id || "";
    const it = card ? {
      q: card.q,
      img: "",
      cap: "",
      opts: card.opts.map((opt) => ({
        t: opt.text,
        s: opt.key === card.correct ? 3 : 0,
        key: opt.key,
        hint: partnerQuizHint(S.partner, card, opt, cardId),
      })),
    } : item.legacy;
    const baseSay = say || (card ? partnerQuizIdle(S.partner, card, cardId, S.partner ? S.partner.quips[0] : "") : (S.partner ? S.partner.quips[0] : ""));
    $("mgCard").innerHTML = `<section class="mg-shell">
      <header class="mg-head">
        <span class="mg-eyebrow">REVIEW ROOM · ${idx + 1}/${quizItems.length}</span>
        <h3>${g.name}</h3>
        <p>${miniIntro(gid)}</p>
      </header>
      ${pPanel(S.partner || null, baseSay)}
      <div class="mg-layout ${card ? "spark-quiz-layout" : ""}">
        ${card ? sparkQuizFigure(card) : it.img ? `<figure class="mg-figure"><img class="exImg" src="${imgUrl(it.img)}" alt="">${it.cap ? `<figcaption>${htmlEscape(it.cap)}</figcaption>` : ""}</figure>` : ""}
        <div class="stage mg-question-card"><b>${it.q}</b>
        <div class="mg-option-list">${it.opts.map((o, i) => `<button class="opt" data-i="${i}">${o.t}</button>`).join("")}</div>
        </div>
      </div>
      <div class="mg-actions"><button class="btn seq mg-sequence" onclick="kuiSkip('${gid}',GAMES['${gid}'])">${KUI_HELP.skip}</button></div>
    </section>`;
    const setPartnerSay = (text) => {
      const line = $("mgCard").querySelector("[data-partner-line]");
      if (line) line.textContent = text || baseSay;
    };
    $("mgCard").querySelectorAll(".opt").forEach((btn) => {
      const opt = it.opts[+btn.dataset.i];
      btn.onmouseenter = () => setPartnerSay(opt.hint);
      btn.onfocus = () => setPartnerSay(opt.hint);
      btn.onmouseleave = () => { if (!btn.disabled) setPartnerSay(baseSay); };
      btn.onclick = () => {
        playSfx("choice");
        const s = opt.s;
        score += s;
        if (card && s >= 3) {
          earnedSparkCards.push(item.id);
          rewardSparkQuestion(card, g.main, item.id);
        }
        $("mgCard").querySelectorAll(".opt").forEach((b, bi) => {
          const ss = it.opts[bi].s;
          b.classList.add(ss >= 3 ? "best" : ss >= 2 ? "mid" : "bad");
          b.disabled = true;
        });
        const react = S.partner ? partnerQuizReaction(S.partner, s, card, opt, cardId) : "";
        setPartnerSay(react);
        setTimeout(() => {
          idx++;
          if (idx >= quizItems.length) finishGame(gid, g, clamp(score / (quizItems.length * 3) * 100), { sparkCardIds: earnedSparkCards });
          else draw();
        }, 900);
      };
    });
  };
  draw();
}

/* 伙伴气泡 */
function pPanel(p, say) {
  if (!p) return "";
  const portraitSrc = p.qPortrait || p.portrait;
  const portrait = portraitSrc ? `<span class="p-avatar"><img src="${imgUrl(portraitSrc)}" alt="${p.name}"></span>` : "";
  return `<div class="p-panel">${portrait}<div><b>${htmlEscape(p.name)}</b><span data-partner-line>${htmlEscape(say || p.quips[0])}</span></div></div>`;
}

/* ===== 薪火知识卡 ===== */
function collectSparkCards(ids) {
  normalizeStateCollections();
  const list = Array.isArray(ids) ? ids : [ids];
  let changed = false;
  list.forEach((id) => {
    if (SPARK_KNOWLEDGE_CARDS[id] && !S.sparkCards.includes(id)) {
      S.sparkCards.push(id);
      changed = true;
    }
  });
  if (changed) saveGame(S._slot);
}

function sparkCardHTML(id, mode) {
  const c = SPARK_KNOWLEDGE_CARDS[id];
  if (!c) return "";
  return `<article class="spark-knowledge-card ${mode || ""}">
    <figure><img src="${imgUrl(c.img)}" alt="${htmlEscape(c.title)}"></figure>
    <div class="spark-knowledge-meta">
      <span>${htmlEscape(c.speaker)} / ${htmlEscape(c.no)}</span>
      <b>${htmlEscape(c.title)}</b>
      <p>${htmlEscape(c.desc || "")}</p>
      <ul>${(c.points || []).map((p) => `<li>${htmlEscape(p)}</li>`).join("")}</ul>
    </div>
  </article>`;
}

function sparkDeckCardHTML(id) {
  const c = SPARK_KNOWLEDGE_CARDS[id];
  if (!c) return "";
  return `<button type="button" class="spark-deck-card" onclick="openSparkCardDetail('${id}')">
    <figure><img src="${imgUrl(c.img)}" alt="${htmlEscape(c.title)}"></figure>
    <span>${htmlEscape(c.speaker)} / ${htmlEscape(c.no)}</span>
    <b>${htmlEscape(c.title)}</b>
  </button>`;
}

function showSparkCardReward(ids, onCont, opts) {
  const list = (Array.isArray(ids) ? ids : [ids]).filter((id, i, arr) => SPARK_KNOWLEDGE_CARDS[id] && arr.indexOf(id) === i);
  if (!list.length) { if (onCont) onCont(); return; }
  let idx = 0;
  $("mgOverlay").classList.add("show");
  $("mgCard").className = "card mg-card spark-card-reward-card";
  const draw = () => {
    const id = list[idx];
    const c = SPARK_KNOWLEDGE_CARDS[id];
    $("mgCard").innerHTML = `<section class="mg-shell spark-reward-shell">
      <header class="mg-head">
        <span class="mg-eyebrow">SPARK KNOWLEDGE / ARCHIVE</span>
        <h3>${htmlEscape((opts && opts.title) || "薪火知识卡 · 收录")}</h3>
        <p>${htmlEscape((opts && opts.subtitle) || "这张卡会回到面板，成为你亲自答过的证据。")}</p>
      </header>
      <div class="spark-reward-view">
        <button type="button" class="spark-nav prev" id="sparkPrev" ${idx <= 0 ? "disabled" : ""}>‹</button>
        ${sparkCardHTML(id, "reward")}
        <button type="button" class="spark-nav next" id="sparkNext" ${idx >= list.length - 1 ? "disabled" : ""}>›</button>
      </div>
      <div class="spark-reward-foot">
        <span>${idx + 1}/${list.length} · ${htmlEscape(c.title)}</span>
        <div class="mg-actions">
          <button class="btn ghost mg-agent" id="sparkAskSui">和燧深聊</button>
          <button class="btn fire mg-primary" id="sparkAccept">${idx < list.length - 1 ? "下一张" : "收下，继续 →"}</button>
        </div>
      </div>
    </section>`;
    const prev = $("sparkPrev");
    const next = $("sparkNext");
    if (prev) prev.onclick = () => { if (idx > 0) { idx--; playSfx("click"); draw(); } };
    if (next) next.onclick = () => { if (idx < list.length - 1) { idx++; playSfx("click"); draw(); } };
    $("sparkAccept").onclick = () => {
      playSfx("spark");
      if (idx < list.length - 1) { idx++; draw(); }
      else if (onCont) onCont();
    };
    $("sparkAskSui").onclick = () => { playSfx("click"); showSuiSparkCardChat(id, () => draw()); };
  };
  draw();
}

function openSparkCardDetail(id) {
  const c = SPARK_KNOWLEDGE_CARDS[id];
  if (!c) return;
  closePanel();
  setPaused(true);
  $("mgOverlay").classList.add("show");
  $("mgCard").className = "card mg-card spark-card-reward-card";
  $("mgCard").innerHTML = `<section class="mg-shell spark-reward-shell">
    <header class="mg-head">
      <span class="mg-eyebrow">SPARK KNOWLEDGE / COLLECTION</span>
      <h3>${htmlEscape(c.title)}</h3>
      <p>已收录的薪火知识卡。可以回看知识点，也可以让燧把它讲成人话。</p>
    </header>
    <div class="spark-reward-view single">
      ${sparkCardHTML(id, "reward")}
    </div>
    <div class="spark-reward-foot">
      <span>${htmlEscape(c.speaker)} / ${htmlEscape(c.no)} · ${htmlEscape(c.knowledge || c.title)}</span>
      <div class="mg-actions">
        <button class="btn ghost mg-agent" id="sparkAskSui">和燧深聊</button>
        <button class="btn fire mg-primary" id="sparkBackPanel">返回面板</button>
      </div>
    </div>
  </section>`;
  $("sparkAskSui").onclick = () => { playSfx("click"); showSuiSparkCardChat(id, () => openSparkCardDetail(id)); };
  $("sparkBackPanel").onclick = () => {
    playSfx("click");
    $("mgOverlay").classList.remove("show");
    openPanel();
    switchPanelTab("spark");
  };
}

const SUI_AGENT_ENDPOINT = "/_fcfm/sui-card-chat";

function localSuiCardReply(card, question) {
  const title = card.title || card.knowledge || "这张卡";
  return `这次没有连上薪火模型接口，所以我不会假装已经回答了「${title}」。请从 CNB 预览入口，或本地的 8686 后端服务入口打开游戏，再问我一次。`;
}

function buildSuiAgentPayload(card, question) {
  return {
    question,
    card: {
      id: card.id || "",
      title: card.title || "",
      knowledge: card.knowledge || "",
      speaker: card.speaker || "",
      district: card.district || "",
      desc: card.desc || "",
      points: card.points || [],
      quiz: card.q || "",
      answerExplain: card.explain || "",
    },
    scene: {
      nodeId: S && S.nodeId,
      nickname: S && S.nickname,
      spark: S && S.spark,
      shift: S && S.shift,
      uiMode: document.body.dataset.uiMode || "",
    },
  };
}

async function askSuiAgent(card, question) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(SUI_AGENT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildSuiAgentPayload(card, question)),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error("agent unavailable");
    const data = await res.json();
    const reply = String((data && data.reply) || "").trim();
    if (reply && data && data.mode !== "local") return reply;
    if (reply && data && data.mode === "local") {
      return `薪火模型接口没有拿到有效模型回复，所以现在只剩本地兜底。请确认当前入口是 CNB 后端预览，不是直接打开 index.html。`;
    }
    throw new Error("empty reply");
  } catch (e) {
    return localSuiCardReply(card, question);
  } finally {
    window.clearTimeout(timer);
  }
}

function showSuiSparkCardChat(id, onBack) {
  const c = SPARK_KNOWLEDGE_CARDS[id]; if (!c) { if (onBack) onBack(); return; }
  c.id = id;
  $("mgCard").className = "card mg-card";
  $("mgCard").innerHTML = `<section class="mg-shell sui-chat-shell">
    <header class="mg-head">
      <span class="mg-eyebrow">SPARK AGENT / SUI</span>
      <h3>和燧深聊 · ${htmlEscape(c.title)}</h3>
      <p>先把卡片问题讲成人话：它解决谁的麻烦，为什么不能只背术语。</p>
    </header>
    <div class="sui-chat">
      <aside class="sui-chat-avatar"><img src="${imgUrl(S.suiRevealed ? AVATAR.sui_q : AVATAR.sui_q_locked)}" alt="燧"></aside>
      <div class="sui-chat-log" id="suiChatLog">
        <p class="agent"><b>燧</b><span>${htmlEscape(`这张「${c.title}」不是考你会不会背。先记住：${(c.points || [c.desc])[0] || c.desc}`)}</span></p>
        <p class="agent muted"><b>题目</b><span>${htmlEscape(c.q)}</span></p>
      </div>
    </div>
    <div class="sui-chat-input">
      <input id="suiQuestion" type="text" placeholder="问问这张卡和真实专业有什么关系" autocomplete="off" />
      <button class="btn fire" id="suiSend">发送</button>
    </div>
    <div class="mg-actions">
      <button class="btn fire mg-primary" id="suiBack">返回卡片</button>
    </div>
  </section>`;
  const send = async () => {
    const input = $("suiQuestion");
    const button = $("suiSend");
    const q = (input.value || "").trim();
    if (!q) { playSfx("error"); return; }
    const log = $("suiChatLog");
    log.insertAdjacentHTML("beforeend", `<p class="user"><b>我</b><span>${htmlEscape(q)}</span></p>`);
    input.value = "";
    input.disabled = true;
    if (button) button.disabled = true;
    const pendingId = `suiPending_${Date.now()}`;
    log.insertAdjacentHTML("beforeend", `<p class="agent thinking" id="${pendingId}"><b>燧</b><span>我先把这张卡放回现场里想一想……</span></p>`);
    log.scrollTop = log.scrollHeight;
    playSfx("click");
    const reply = await askSuiAgent(c, q);
    const pending = $(pendingId);
    if (pending) {
      pending.classList.remove("thinking");
      pending.innerHTML = `<b>燧</b><span>${htmlEscape(reply)}</span>`;
    }
    input.disabled = false;
    if (button) button.disabled = false;
    input.focus();
    log.scrollTop = log.scrollHeight;
    playSfx("spark");
  };
  $("suiSend").onclick = send;
  $("suiQuestion").onkeydown = (e) => { if (e.key === "Enter") send(); };
  $("suiBack").onclick = () => { playSfx("click"); if (onBack) onBack(); };
}

function showKCard(gid, onCont) {
  if (onCont) onCont();
}

function showSuiCardChat(gid, onCont) {
  if (onCont) onCont();
}

/* ===== 结局 ===== */
const ENDING_ABILITY_PROFILES = {
  architect: { SPA: 1.45, PRA: 0.35, AES: 0.25 },
  spectrum: { AES: 1.4, EXP: 0.35, EMP: 0.25 },
  logician: { LOG: 1.45, MEM: 0.3, PRA: 0.2 },
  memory: { MEM: 1.45, EXP: 0.3, EMP: 0.25 },
  maker: { PRA: 1.45, SPA: 0.25, PHY: 0.25 },
  kindler: { EMP: 1.45, EXP: 0.3, AES: 0.2 },
  torchbearer: { PHY: 1.45, PRA: 0.3, EMP: 0.2 },
};

let _endingChapterObserver = null;

function returnToShowcaseFromEnding() {
  playSfx("spark");
  const root = $("endingGameRoot");
  const veil = document.createElement("div");
  veil.className = "ending-return-veil";
  veil.setAttribute("aria-hidden", "true");
  if (root) root.appendChild(veil);
  document.body.classList.add("ending-returning");
  try { sessionStorage.setItem("fcfmShowcaseMistReturn", "1"); } catch (e) {}
  window.setTimeout(() => {
    window.location.href = new URL("../index.html#home", window.location.href).href;
  }, 1180);
}

function getEndingList() {
  return (window.ENDING_FINAL_GAME_DATA && Array.isArray(window.ENDING_FINAL_GAME_DATA.endings))
    ? window.ENDING_FINAL_GAME_DATA.endings : [];
}

function getEndingById(id) {
  return getEndingList().find((ending) => ending.id === id) || getEndingList()[0];
}

function endingFit(profile) {
  let weighted = 0;
  let total = 0;
  Object.entries(profile || {}).forEach(([ability, weight]) => {
    weighted += (S.ab[ability] || 0) * weight;
    total += weight;
  });
  return total ? clamp(weighted / total) : 0;
}

function pickEndingIdentity() {
  if ((S.shift || 0) >= (GAME.endingShiftThreshold || 50)) {
    return { id: "sequence", fit: clampPct(S.shift || 0), reason: "sequence" };
  }
  const abilityValues = ABILITIES.map((ability) => S.ab[ability] || 0);
  if ((S.spark || 0) < 30 || abilityValues.every((value) => value < 30)) {
    return { id: "faded", fit: Math.max(0, S.spark || 0), reason: "faded" };
  }
  let best = { id: "kindler", fit: -1, reason: "ability" };
  Object.entries(ENDING_ABILITY_PROFILES).forEach(([id, profile]) => {
    const fit = endingFit(profile);
    if (fit > best.fit) best = { id, fit, reason: "ability" };
  });
  return best;
}

function triggerShiftEnding() {
  renderEndingLetter(getEndingById("sequence"), { id: "sequence", fit: clampPct(S.shift || 0), reason: "sequence" });
}

function triggerIdentityEnding() {
  const pick = pickEndingIdentity();
  renderEndingLetter(getEndingById(pick.id), pick);
}

function endingChapterMarkup(ending, chapter, index, image) {
  const number = String(index + 1).padStart(2, "0");
  const title = chapter[0] || "";
  const paragraphs = chapter.slice(1).map((p) => `<p>${htmlEscape(p)}</p>`).join("");
  const img = image ? imgUrl(ART.endingImages + image) : "";
  return `
    <section class="letter-chapter" id="ending-chapter-${index + 1}" data-chapter="${index}">
      ${img ? `<figure class="scene-frame">
        <img src="${img}" alt="${htmlEscape(title)}：${htmlEscape(ending.name)}结局插图" />
        <figcaption><span>SCENE ${number}</span><b>${htmlEscape(title)}</b></figcaption>
      </figure>` : ""}
      <div class="chapter-copy">
        <span class="chapter-number">${number}</span>
        <div>${paragraphs}</div>
      </div>
    </section>`;
}

function wireEndingEnvelope() {
  const stage = $("endingEnvelopeStage");
  const envelope = $("endingEnvelope");
  const seal = $("endingWaxSeal");
  const reader = $("endingReaderShell");
  const replay = $("endingReplayButton");
  const receive = $("endingReceiveButton");
  const toast = $("endingToast");
  const progress = $("endingChapterProgress");
  const chaptersRoot = $("endingChapters");
  const tideFlood = $("endingTideFlood");
  if (!stage || !envelope || !seal || !reader) return;

  const replayArrival = () => {
    envelope.classList.remove("opening", "arrival");
    stage.classList.remove("ready", "letter-open");
    reader.classList.remove("visible");
    reader.hidden = true;
    if (tideFlood) {
      tideFlood.classList.remove("run");
      void tideFlood.offsetWidth;
      tideFlood.classList.add("run");
    }
    void envelope.offsetWidth;
    envelope.classList.add("arrival");
    window.setTimeout(() => stage.classList.add("ready"), 1200);
  };

  const observeChapters = () => {
    if (_endingChapterObserver) _endingChapterObserver.disconnect();
    const links = progress ? [...progress.querySelectorAll("a")] : [];
    _endingChapterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const index = Number(entry.target.dataset.chapter);
        links.forEach((link, i) => link.classList.toggle("active", i <= index));
        entry.target.classList.add("seen");
      });
    }, { root: reader.querySelector(".letter"), rootMargin: "-18% 0px -52%", threshold: 0.08 });
    if (chaptersRoot) {
      chaptersRoot.querySelectorAll(".letter-chapter").forEach((chapter) => _endingChapterObserver.observe(chapter));
    }
  };

  const openLetter = () => {
    if (envelope.classList.contains("opening")) return;
    envelope.classList.add("opening");
    window.setTimeout(() => {
      reader.hidden = false;
      stage.classList.add("letter-open");
      requestAnimationFrame(() => {
        reader.classList.add("visible");
        observeChapters();
      });
    }, 980);
  };

  const reseal = () => {
    reader.classList.remove("visible");
    window.setTimeout(replayArrival, 260);
  };

  seal.onclick = openLetter;
  if (replay) replay.onclick = reseal;
  if (receive) {
    receive.onclick = returnToShowcaseFromEnding;
  }
  replayArrival();
}

function renderEndingLetter(ending, pick) {
  if (!ending) return;
  cueEndingBgm();
  S._endingLocked = ending.id;
  S.chosen = ending.id;
  setUIMode(ending.variant === "sequence" ? "sequence" : "ending");
  $("dlg").style.display = "none";
  $("hud").style.display = "none";
  $("mapHub").style.display = "none";
  const layer = $("bookroomDeskLayer");
  if (layer) layer.hidden = true;
  $("screen").style.display = "flex";
  setScene(ending.variant === "sequence" ? "sequence" : ending.variant === "dark" ? "grey-pull" : "garden-dusk");
  const chapters = Array.isArray(ending.chapters) ? ending.chapters : [];
  const scenes = Array.isArray(ending.scenes) ? ending.scenes : [];
  const topAbility = ABILITIES.slice().sort((a, b) => (S.ab[b] || 0) - (S.ab[a] || 0))[0] || "EXP";
  const reasonText = pick.reason === "sequence"
    ? `序列刻痕达到 ${pctText(S.shift || 0)}%，魁的路径覆盖了出城判定。`
    : pick.reason === "faded"
      ? "火种或能力尚未聚成可回应灰潮的形状。"
      : `最高响应画像来自「${htmlEscape(ending.skill)}」，当前主能力为 ${ABILITY_NAME[topAbility]} ${S.ab[topAbility] || 0}。`;
  const epilogue = ending.variant === "dark" ? "灰潮仍在寻找下一盏灯。"
    : ending.variant === "sequence" ? "序列仍在延伸。" : "灰潮之外，故事仍在继续。";
  const coda = ending.variant === "sequence" ? "——最优路径尚未结束" : "——未完待续";
  const toEndingCssUrl = (path) => {
    try { return new URL(imgUrl(path), window.location.href).href; }
    catch (err) { return imgUrl(path); }
  };
  const texture = toEndingCssUrl(ART.endingImages + "shared/03-fire-brightens.webp");
  const backdrop = toEndingCssUrl(ART.endingImages + "shared/01-enter-grey-tide.webp");
  $("screen").innerHTML = `
    <section class="ending-game-root ${ending.variant ? "ending-" + htmlEscape(ending.variant) : ""}" id="endingGameRoot"
      style="--accent:${htmlEscape(ending.accent || "#b98b45")};--ending-backdrop:url('${backdrop}');--ending-paper-texture:url('${texture}')">
      <div class="ending-grey-tide" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="tide-flood" id="endingTideFlood" aria-hidden="true"></div>

      <header class="finale-bar">
        <div>
          <span class="eyebrow">FCFM · DEPARTURE RECORD</span>
          <strong>${htmlEscape(window.ENDING_FINAL_GAME_DATA?.documentTitle || "出城身份判定书")}</strong>
          <small>${htmlEscape(reasonText)}</small>
        </div>
        <div class="finale-bar-actions">
          <button class="text-button" id="endingReplayButton" type="button">重新封存</button>
          <button class="text-button" type="button" onclick="showMapHub('你还可以继续回访三个街区，刷伙伴题，把面板能力再抬高后重新结束驻城。')">继续探索</button>
        </div>
      </header>

      <section class="envelope-stage" id="endingEnvelopeStage" aria-labelledby="endingEnvelopeTitle">
        <div class="walk-lines" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="ash-particles" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="envelope" id="endingEnvelope">
          <div class="envelope-back"></div>
          <div class="envelope-paper-mark">
            <span>${htmlEscape(window.ENDING_FINAL_GAME_DATA?.archive || "未来之城最终档案")}</span>
            <b id="endingEnvelopeTitle">${htmlEscape(window.ENDING_FINAL_GAME_DATA?.documentTitle || "出城身份判定书")}</b>
            <small>${htmlEscape(ending.name)} · ${htmlEscape(ending.status || "")}</small>
          </div>
          <div class="envelope-flap"></div>
          <button class="wax-seal" id="endingWaxSeal" type="button" aria-label="打开漆印">
            <span>${htmlEscape(ending.seal || "火")}</span>
          </button>
          <p class="open-hint">点击漆印开启档案</p>
        </div>

        <section class="reader-shell" id="endingReaderShell" hidden>
          <nav class="chapter-progress" id="endingChapterProgress" aria-label="阅读进度">
            ${chapters.map((chapter, index) => `<a href="#ending-chapter-${index + 1}" data-progress="${index}" aria-label="第${index + 1}幕 ${htmlEscape(chapter[0] || "")}">
              <i></i><span>${htmlEscape(chapter[0] || "")}</span>
            </a>`).join("")}
          </nav>
          <article class="letter" id="endingLetter">
            <div class="letter-corner corner-a"></div>
            <div class="letter-corner corner-b"></div>
            <header class="letter-head">
              <p class="archive-name">${htmlEscape(window.ENDING_FINAL_GAME_DATA?.archive || "未来之城最终档案")}</p>
              <p class="document-title">${htmlEscape(window.ENDING_FINAL_GAME_DATA?.documentTitle || "出城身份判定书")}</p>
              <div class="title-rule"><i></i><span>${htmlEscape(ending.seal || "火")}</span><i></i></div>
              <p class="result-label">最终身份</p>
              <h1>${htmlEscape(ending.name)}</h1>
              <div class="result-meta">
                <span>核心判定：<b>${htmlEscape(ending.skill || "")}</b></span>
                <span>档案状态：<b>${htmlEscape(ending.status || "")}</b></span>
                <span>火种：<b>${S.spark}</b></span>
                <span>${SHIFT_LABEL}：<b>${pctText(S.shift || 0)}%</b></span>
              </div>
            </header>
            <div id="endingChapters">
              ${chapters.map((chapter, index) => endingChapterMarkup(ending, chapter, index, scenes[index])).join("")}
            </div>
            <footer class="letter-foot">
              <div class="footer-seal">${htmlEscape(ending.seal || "火")}</div>
              <p>${htmlEscape(epilogue)}</p>
              <strong>${htmlEscape(coda)}</strong>
              <div class="letter-foot-actions">
                <button class="receive-button" id="endingReceiveButton" type="button">收下这封信</button>
                <button class="receive-button secondary" type="button" onclick="showMapHub('你还可以继续回访三个街区，刷伙伴题，把面板能力再抬高后重新结束驻城。')">继续探索</button>
              </div>
            </footer>
          </article>
        </section>
      </section>
      <div class="toast" id="endingToast" role="status" aria-live="polite">档案已收入原型馆</div>
    </section>`;
  wireEndingEnvelope();
  saveGame(S._slot);
}

function endingShow(ending, kind, line, fit, m) {
  triggerIdentityEnding();
}

function intoTide(kind) {
  triggerIdentityEnding();
}

/* ===== 面板 / 基地 ===== */
function switchPanelTab(id) {
  if (id === "deck") id = "spark";
  document.querySelectorAll(".ptab").forEach((el) => el.classList.toggle("active", el.dataset.ptab === id));
  $("panelAb").hidden = id !== "ab";
  const legacyDeck = $("panelDeck");
  if (legacyDeck) legacyDeck.hidden = true;
  $("panelSpark").hidden = id !== "spark";
  if (id === "spark") drawSparkDeck();
}

function drawDeck() {
  const grid = $("deckGrid");
  if (grid) grid.innerHTML = "";
}

function drawSparkDeck() {
  const grid = $("sparkDeckGrid");
  if (!grid || !S) return;
  normalizeStateCollections();
  const cards = S.sparkCards
    .filter((id, i, arr) => SPARK_KNOWLEDGE_CARDS[id] && arr.indexOf(id) === i)
    .sort((a, b) => Number(SPARK_KNOWLEDGE_CARDS[a].no) - Number(SPARK_KNOWLEDGE_CARDS[b].no));
  grid.innerHTML = cards.length
    ? cards.map(sparkDeckCardHTML).join("")
    : '<div class="hint spark-empty">还没有薪火知识卡。完成主线答辩，或在已完成街区再次选择伙伴刷题即可收录。</div>';
}

function openPanel() {
  if (!S) return;
  S.panelSeen = true; setPaused(true);
  const panel = $("panel");
  if (panel) panel.dataset.prevMode = document.body.dataset.uiMode || "";
  setUIMode("panel", { district: S.currentDistrict });
  $("panel").classList.add("show");
  switchPanelTab("ab");
  $("panelHint").innerHTML = COPY.panelHint;
  drawRadar(); drawAbList(); drawSparkDeck();
}

function closePanel() {
  setPaused(false);
  const panel = $("panel");
  if (panel) panel.classList.remove("show");
  const prev = (panel && panel.dataset.prevMode) || (S && S.onMapHub ? "map" : S && S.dormOnly ? "bookroom" : "field");
  if (S) setUIMode(prev, { district: S.currentDistrict });
  updateHUD();
}

function drawAbList() {
  $("abList").innerHTML = ABILITIES.map((c) =>
    `<div class="ab"><label><span>${ABILITY_NAME[c]}</span><b>${S.ab[c]}</b></label>
    <div class="bar"><i style="width:${S.ab[c]}%"></i></div></div>`
  ).join("");
}

function drawRadar() {
  const cv = $("radar"); if (!cv) return;
  const ctx = cv.getContext("2d");
  const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2 + 6, R = 80, N = ABILITIES.length;
  ctx.clearRect(0, 0, W, H);
  for (let ring = 1; ring <= 4; ring++) {
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / N;
      const r = R * ring / 4;
      const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = "#2a2b34"; ctx.stroke();
  }
  ctx.fillStyle = "#8a8378"; ctx.font = "10px sans-serif"; ctx.textAlign = "center";
  ABILITIES.forEach((c, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / N;
    ctx.fillText(ABILITY_NAME[c], cx + (R + 14) * Math.cos(a), cy + (R + 14) * Math.sin(a) + 3);
  });
  ctx.beginPath();
  ABILITIES.forEach((c, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / N;
    const r = R * S.ab[c] / 100;
    const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = "rgba(79,168,216,.3)"; ctx.fill();
  ctx.strokeStyle = "#4fa8d8"; ctx.lineWidth = 2; ctx.stroke();
}

function openGallery() {
  closePanel();
  openPanel();
  switchPanelTab("spark");
}

function closeGallery() { setPaused(false); $("mgOverlay").classList.remove("show"); }

function kcardHTML(c) {
  return `<div class="kcard">${c.img ? `<img class="k-img" src="${c.img}" alt="">` : ""}
    <h4>${c.title}</h4><div class="k-hook">${c.hook}</div>
    <ul class="k-pts">${(c.points || []).map((p) => `<li>${p}</li>`).join("")}</ul></div>`;
}

/* 书屋兼容入口 */
function openBase() {
  closePanel();
  if (!S) return;
  S.onMapHub = true;
  openMapDorm();
}

function openMementoDetail(key) {
  const m = MEMENTOS[key]; if (!m) return;
  $("mgCard").className = "card mg-card memento-detail-card";
  $("mgOverlay").classList.add("show");
  $("mgCard").innerHTML = `<section class="mg-shell memento-detail-shell">
    <button type="button" class="close mg-close" onclick="returnFromMementoDetail()" aria-label="关闭纪念物详情">✕</button>
    <header class="mg-head memento-detail-head">
      <span class="mg-eyebrow">BOOKROOM / MEMENTO</span>
      <h3>${htmlEscape(m.name)}</h3>
      <p>${htmlEscape(m.owner)} 留下的纪念物。把它收进书屋，也把当时那一点温度留下来。</p>
    </header>
    <div class="memento-detail-layout" style="--memento-focus:${m.modelFocus || "center"}">
      <figure class="memento-detail-stage">
        <span class="memento-detail-aura"></span>
        <img src="${imgUrl(m.model || m.thumb)}" alt="${htmlEscape(m.name)}">
      </figure>
      <div class="memento-detail-copy">
        <span>ARCHIVE NOTE</span>
        <b>${htmlEscape(m.owner)} 留下的纪念物</b>
        <p>${htmlEscape(m.card.hook)}</p>
        <ul>${(m.card.points || []).map((point) => `<li>${htmlEscape(point)}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="mg-actions memento-detail-actions"><button class="btn fire mg-primary" onclick="returnFromMementoDetail()">返回书架</button></div>
  </section>`;
}

function returnFromMementoDetail() {
  $("mgOverlay").classList.remove("show");
  if (S && S.dormOnly) {
    renderBookroomDesk();
    updateHUD();
  } else {
    openBase();
  }
}

function closeBase() { setPaused(false); $("mgOverlay").classList.remove("show"); }

/* 伙伴刷题 */
function openPartnerDrill() {
  closePanel();
  if ((S.designExploration || S.exploration) < 100) return;
  openDistrictPartnerPicker("design");
}

function runDrill(pid) {
  const p = PARTNERS[pid];
  if (!p) return;
  const sparkIds = SPARK_CARD_SETS[pid] || [];
  if (sparkIds.length) {
    renderPartnerSparkDrill(pid, sparkIds);
    return;
  }
  if (!p.drill) return;
  setPaused(true);
  $("mgOverlay").classList.add("show");
  let idx = 0; let correct = 0;
  const draw = () => {
    const q = p.drill[idx];
    $("mgCard").innerHTML = `<h3>${p.name} · 一对一问答 ${idx + 1}/${p.drill.length}</h3>
      ${pPanel(p, idx === 0 ? "来，我考你两题。" : (correct >= idx ? p.onPick.good : p.onPick.mid))}
      <div class="stage"><div style="margin-bottom:10px;font-size:16px">${q.q}</div>
      ${q.opts.map((o, i) => `<button class="opt" data-i="${i}">${o.t}</button>`).join("")}
      </div>`;
    $("mgCard").querySelectorAll(".opt").forEach((btn) => {
      btn.onclick = () => {
        playSfx("choice");
        const s = q.opts[+btn.dataset.i].s;
        if (s >= 3) correct++;
        idx++;
        if (idx >= p.drill.length) {
          const gain = correct >= 2 ? 4 : 2;
          applyEff({ [p.burn[0]]: gain, spark: 2 });
          $("mgCard").innerHTML = `<h3>刷题完成</h3>
            <div class="hint">${p.name}：${correct >= 2 ? p.onPick.good : p.onPick.mid}<br>${ABILITY_NAME[p.burn[0]]} +${gain} · 火种 +2</div>
            <button class="btn fire" onclick="closeDrill()">完成</button>`;
          saveGame(S._slot);
        } else draw();
      };
    });
  };
  draw();
}

function renderPartnerSparkDrill(pid, sparkIds) {
  const p = PARTNERS[pid]; if (!p) return;
  const items = sparkIds.map((id) => ({ id, spark: SPARK_KNOWLEDGE_CARDS[id] })).filter((it) => it.spark);
  if (!items.length) return;
  setPaused(true);
  $("mgOverlay").classList.add("show");
  $("mgCard").className = "card mg-card partner-drill-card";
  let idx = 0; let score = 0;
  const earnedSparkCards = [];
  const draw = (say) => {
    const item = items[idx];
    const card = item.spark;
    const baseSay = say || partnerQuizIdle(p, card, item.id, p.quips[0] || "先看题，别急着猜。");
    const opts = card.opts.map((opt) => ({
      t: opt.text,
      s: opt.key === card.correct ? 3 : 0,
      key: opt.key,
      hint: partnerQuizHint(p, card, opt, item.id),
    }));
    $("mgCard").innerHTML = `<section class="mg-shell partner-drill-shell">
      <header class="mg-head">
        <span class="mg-eyebrow">SPARK TRAINING · ${idx + 1}/${items.length}</span>
        <h3>${htmlEscape(p.name)} · 专业问答</h3>
        <p>答对的题会收录对应薪火知识卡；答完一轮后统一结算能力提升。</p>
      </header>
      ${pPanel(p, baseSay)}
      <div class="mg-layout spark-drill-layout spark-quiz-layout">
        ${sparkQuizFigure(card)}
        <div class="stage mg-question-card">
          <b>${htmlEscape(card.q)}</b>
          <div class="mg-option-list">${opts.map((o, i) => `<button class="opt" data-i="${i}">${htmlEscape(o.t)}</button>`).join("")}</div>
        </div>
      </div>
    </section>`;
    const setPartnerSay = (text) => {
      const line = $("mgCard").querySelector("[data-partner-line]");
      if (line) line.textContent = text || baseSay;
    };
    $("mgCard").querySelectorAll(".opt").forEach((btn) => {
      const opt = opts[+btn.dataset.i];
      btn.onmouseenter = () => setPartnerSay(opt.hint);
      btn.onfocus = () => setPartnerSay(opt.hint);
      btn.onmouseleave = () => { if (!btn.disabled) setPartnerSay(baseSay); };
      btn.onclick = () => {
        playSfx("choice");
        const s = opt.s;
        score += s;
        if (s >= 3) earnedSparkCards.push(item.id);
        $("mgCard").querySelectorAll(".opt").forEach((b, bi) => {
          const ss = opts[bi].s;
          b.classList.add(ss >= 3 ? "best" : "bad");
          b.disabled = true;
        });
        const react = partnerQuizReaction(p, s, card, opt, item.id);
        setPartnerSay(react);
        setTimeout(() => {
          idx++;
          if (idx >= items.length) finishPartnerSparkDrill(pid, score, items.length, earnedSparkCards);
          else draw();
        }, 720);
      };
    });
  };
  draw();
}

function finishPartnerSparkDrill(pid, score, total, earnedSparkCards) {
  const p = PARTNERS[pid]; if (!p) return;
  const correct = earnedSparkCards.length;
  const gain = correct * 3;
  const sparkGain = correct >= 7 ? 3 : correct >= 4 ? 2 : correct > 0 ? 1 : 0;
  applyEff({ [p.burn[0]]: gain, spark: sparkGain });
  collectSparkCards(earnedSparkCards);
  saveGame(S._slot);
  const showResult = () => showPartnerDrillResult(p, correct, total, gain, sparkGain);
  if (earnedSparkCards.length) {
    showSparkCardReward(earnedSparkCards, showResult, {
      title: `${p.name} · 薪火知识卡收录`,
      subtitle: `本轮答对 ${earnedSparkCards.length} 道题。左右切换可回看每张卡，也可以和燧深聊。`,
    });
  } else {
    showResult();
  }
}

function showPartnerDrillResult(p, correct, total, gain, sparkGain) {
  $("mgOverlay").classList.add("show");
  $("mgCard").className = "card mg-card partner-drill-card";
  const resultLine = correct >= Math.ceil(total * 0.6)
    ? partnerVoiceLine(p, "pickGood", { cardId: `result-${p.id}` }, p.onPick.good)
    : partnerVoiceLine(p, "pickMid", { cardId: `result-${p.id}` }, p.onPick.mid);
  $("mgCard").innerHTML = `<section class="mg-shell drill-result-shell">
    <header class="mg-head">
      <span class="mg-eyebrow">TRAINING RESULT</span>
      <h3>${htmlEscape(p.name)} · 本轮复盘</h3>
      <p>${htmlEscape(resultLine)}</p>
    </header>
    <div class="drill-result-grid">
      <div class="drill-result-stat"><span>答对题目</span><b>${correct}/${total}</b></div>
      <div class="drill-result-stat"><span>能力提升</span><b>${htmlEscape(ABILITY_NAME[p.burn[0]])} +${gain}</b></div>
      <div class="drill-result-stat"><span>火种变化</span><b>+${sparkGain}</b></div>
      <div class="drill-result-stat"><span>收录位置</span><b>面板 · 薪火知识卡</b></div>
    </div>
    <div class="mg-actions">
      <button class="btn ghost mg-agent" id="drillAgain">再答一轮</button>
      <button class="btn fire mg-primary" id="drillDone">返回街区地图</button>
    </div>
  </section>`;
  $("drillAgain").onclick = () => { playSfx("click"); runDrill(p.id); };
  $("drillDone").onclick = () => {
    playSfx("spark");
    closeDrill();
    showMapHub("街区仍可回访。想补卡时，再点已完成的区域。");
  };
}

function closeDrill() { setPaused(false); $("mgOverlay").classList.remove("show"); }

/* 全屏 */
function currentFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement ||
    document.mozFullScreenElement || document.msFullscreenElement || null;
}

function updateFullscreenButton() {
  const btn = $("btnFull");
  if (!btn) return;
  const on = !!currentFullscreenElement() || document.body.classList.contains("pseudo-fullscreen");
  btn.classList.toggle("active", on);
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  btn.setAttribute("aria-label", on ? "退出沉浸模式" : "全屏");
  btn.title = on ? "退出沉浸模式" : "全屏";
}

async function toggleFullscreen(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  const el = document.documentElement;
  const enter = el.requestFullscreen || el.webkitRequestFullscreen ||
    el.mozRequestFullScreen || el.msRequestFullscreen;
  const exit = document.exitFullscreen || document.webkitExitFullscreen ||
    document.mozCancelFullScreen || document.msExitFullscreen;
  const pseudoActive = document.body.classList.contains("pseudo-fullscreen");
  try {
    if (pseudoActive) {
      document.body.classList.remove("pseudo-fullscreen");
    } else if (currentFullscreenElement()) {
      if (exit) await exit.call(document);
      document.body.classList.remove("pseudo-fullscreen");
    } else if (enter) {
      await enter.call(el);
      document.body.classList.remove("pseudo-fullscreen");
    } else {
      document.body.classList.toggle("pseudo-fullscreen");
    }
  } catch (err) {
    console.warn("[未来之城4] 全屏切换失败，已启用页面内沉浸模式。", err);
    document.body.classList.toggle("pseudo-fullscreen");
  } finally {
    updateFullscreenButton();
  }
}

function probeAssets() {
  const checks = [
    ["标题主图", BG["title-splash"]],
    ["教室分镜", BG["cine-classroom"]],
    ["燧立绘", AVATAR.sui_true],
  ];
  let miss = 0;
  checks.forEach(([label, src]) => {
    const im = new Image();
    im.onerror = () => {
      miss++;
      console.warn("[未来之城] 资源加载失败:", label, src);
      if (miss === 1) {
        console.warn("[未来之城4] 请从最终版游戏根目录启动: python3 tools/preview.py → http://127.0.0.1:18765/index.html");
      }
    };
    im.src = ESC(src);
  });
}

function applyPreviewMilestones(nodeId) {
  if (!S) return;
  if (nodeId && nodeId.startsWith("ch03_")) {
    S.currentDistrict = "tech";
    S.suiRevealed = true;
    if (PARTNERS.cheng_ye && !S.metPartners.includes("cheng_ye")) S.metPartners.push("cheng_ye");
    if (PARTNERS.cheng_ye && !S.partner) S.partner = PARTNERS.cheng_ye;
    S.districtProgress.design = Math.max(S.districtProgress.design || 0, 100);
    ["memento-lamp", "memento-tower"].forEach((id) => {
      if (!S.mementos.includes(id)) S.mementos.push(id);
    });
  }
  if (nodeId && nodeId.startsWith("ch04_")) {
    S.currentDistrict = "culture";
    S.suiRevealed = true;
    S.kuiRevealed = true;
    S.flags.design_done = true;
    S.flags.tech_done = true;
    S.districtProgress.design = Math.max(S.districtProgress.design || 0, 100);
    S.districtProgress.tech = Math.max(S.districtProgress.tech || 0, 100);
    ["cheng_ye", "lin_che"].forEach((id) => {
      if (PARTNERS[id] && !S.metPartners.includes(id)) S.metPartners.push(id);
    });
    ["memento-lamp", "memento-tower", "memento-enter", "memento-chip"].forEach((id) => {
      if (!S.mementos.includes(id)) S.mementos.push(id);
    });
  }
}

function startNodePreview(nodeId) {
  if (!NODES[nodeId]) return false;
  S = newState({});
  S.nickname = "你";
  S.allocDone = true;
  S.profileDone = true;
  S.flags.intro_done = true;
  S.currentDistrict = "design";
  S.ab = { LOG: 4, MEM: 3, SPA: 4, EXP: 4, AES: 4, EMP: 3, PHY: 3, PRA: 5 };
  applyPreviewMilestones(nodeId);
  document.body.classList.remove("on-title");
  $("cinematic").style.display = "none";
  $("screen").style.display = "none";
  $("hud").style.display = "flex";
  $("dlg").style.display = "block";
  $("mapHub").style.display = "none";
  $("mgOverlay").classList.remove("show");
  setUIMode("dialogue", { speaker: NODES[nodeId].speaker || "narrator", district: S.currentDistrict || "design" });
  startDayTimer();
  updateHUD();
  runNode(nodeId, true);
  return true;
}

/* ===== 初始化 ===== */
function initEngine() {
  createAudioMixer();
  initAudioExperience();
  $("btnPanel").onclick = openPanel;
  $("btnBase").onclick = () => { if (S) openMapDorm(); };
  const btnMap = $("btnMap");
  if (btnMap) btnMap.onclick = () => {
    if (!S) return;
    if (S.onMapHub) {
      hideMapTooltip();
      return;
    }
    showMapHub(COPY.mapReturn);
  };
  if ($("btnDiary")) $("btnDiary").onclick = openDiary;
  if ($("btnFull")) $("btnFull").onclick = toggleFullscreen;
  ["fullscreenchange", "webkitfullscreenchange", "mozfullscreenchange", "MSFullscreenChange"]
    .forEach((eventName) => document.addEventListener(eventName, updateFullscreenButton));
  updateFullscreenButton();
  probeAssets();
  const params = new URLSearchParams(location.search);
  if (params.get("event") === "lamp-broken") {
    startNodePreview("ch07_lamp_dead");
    return;
  }
  if (params.get("event") === "white-tower") {
    startNodePreview("ch08_door");
    return;
  }
  const previewNode = params.get("node");
  if (previewNode && startNodePreview(previewNode)) return;
  showTitle();
}

document.addEventListener("DOMContentLoaded", initEngine);

/* ============================================================
   音效引擎（Web Audio 合成）
   · 无需外部音频文件，全部程序合成
   · 对外暴露 window.__Audio 供其他模块调用
   · 支持：click / success / fail / frag / tile / win / bgm / mute
   ============================================================ */
(function () {
  'use strict';

  const state = {
    ctx: null,
    master: null,
    bgmGain: null,
    bgmNodes: [],
    bgmTimer: null,
    muted: false,
    started: false,
  };

  // 音符频率表（八度 4-5，够用）
  const N = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51,
    REST: 0,
  };

  function ensure() {
    if (state.ctx) return state.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    state.ctx = new AC();
    state.master = state.ctx.createGain();
    state.master.gain.value = 0.6;
    state.master.connect(state.ctx.destination);

    state.bgmGain = state.ctx.createGain();
    state.bgmGain.gain.value = 0.18;
    state.bgmGain.connect(state.master);
    return state.ctx;
  }

  // 用户首次交互后恢复音频（浏览器策略）
  function resume() {
    ensure();
    if (state.ctx && state.ctx.state === 'suspended') {
      state.ctx.resume();
    }
    state.started = true;
  }

  // ---------- 合成一个音符（用到包络：ADSR 简化为 AD） ----------
  function note(opts) {
    const ctx = ensure(); if (!ctx) return;
    if (state.muted) return;
    const {
      freq = 440,
      type = 'sine',          // sine / square / triangle / sawtooth
      duration = 0.18,         // 秒
      attack = 0.005,
      release = 0.12,
      gain = 0.25,
      when = 0,                // 相对于现在
      dest = state.master,
      glide = 0,               // 滑音目标频率（0 表示无）
    } = opts;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (glide) {
      osc.frequency.linearRampToValueAtTime(glide, t + duration);
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.linearRampToValueAtTime(gain * 0.4, t + attack + duration * 0.5);
    g.gain.linearRampToValueAtTime(0.0001, t + attack + duration + release);
    osc.connect(g); g.connect(dest);
    osc.start(t);
    osc.stop(t + attack + duration + release + 0.02);
  }

  // 弹奏一串音符
  function sequence(notes, step = 0.12, opts = {}) {
    if (state.muted) return;
    let w = 0;
    notes.forEach(n => {
      if (n > 0) note(Object.assign({}, opts, { freq: n, when: w }));
      w += step;
    });
  }

  // ---------- 白噪声 burst（失败/输入错）----------
  function noise(opts = {}) {
    const ctx = ensure(); if (!ctx || state.muted) return;
    const { duration = 0.12, gain = 0.12, filterFreq = 1200 } = opts;
    const t = ctx.currentTime;
    const bufferSize = 2 * ctx.sampleRate * duration;
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter); filter.connect(g); g.connect(state.master);
    src.start(t); src.stop(t + duration + 0.02);
  }

  // ==========================================
  //  对外音效
  // ==========================================

  // 清脆点击：短高频 sine
  function click() {
    note({ freq: N.E6, type: 'sine', duration: 0.05, attack: 0.002, release: 0.05, gain: 0.15 });
  }

  // 按钮按下：下滑音
  function tap() {
    note({ freq: N.A5, type: 'triangle', duration: 0.08, glide: N.E5, gain: 0.18 });
  }

  // 答对：do-mi-sol 短琶音
  function success() {
    sequence([N.C5, N.E5, N.G5, N.C6], 0.07, { type: 'triangle', duration: 0.1, gain: 0.22 });
  }

  // 答错：下行 + 轻噪
  function fail() {
    sequence([N.E5, N.C5, N.A4], 0.08, { type: 'sawtooth', duration: 0.1, gain: 0.12 });
    setTimeout(() => noise({ duration: 0.1, gain: 0.08, filterFreq: 800 }), 60);
  }

  // 获得碎片：晶莹 bell 声 + 上行和弦
  function frag() {
    sequence([N.G5, N.B5, N.D6, N.G5], 0.09, { type: 'sine', duration: 0.2, gain: 0.2, release: 0.3 });
    // 两个高音叠层
    setTimeout(() => note({ freq: N.E6, type: 'sine', duration: 0.4, gain: 0.15, release: 0.4 }), 40);
  }

  // 拼图方块滑动：短"哒"
  function tile() {
    note({ freq: N.C5, type: 'triangle', duration: 0.04, attack: 0.001, release: 0.04, gain: 0.14 });
  }

  // 拼图通关：欢快小曲
  function win() {
    sequence(
      [N.C5, N.E5, N.G5, N.C6, N.E6, N.G5, N.C6, N.E6],
      0.1,
      { type: 'triangle', duration: 0.12, gain: 0.24, release: 0.2 }
    );
  }

  // 角色说话"嘀"（对话气泡出现）
  function pop() {
    note({ freq: N.C5, type: 'square', duration: 0.05, attack: 0.002, release: 0.05, gain: 0.08 });
    note({ freq: N.G5, type: 'square', duration: 0.05, attack: 0.002, release: 0.05, gain: 0.08, when: 0.04 });
  }

  // 场景转场：上行 swoosh
  function whoosh() {
    note({ freq: N.C4, type: 'sine', duration: 0.3, glide: N.C6, gain: 0.2, release: 0.2 });
    noise({ duration: 0.4, gain: 0.06, filterFreq: 2000 });
  }

  // ==========================================
  //  BGM：主题曲（主关卡）· 童趣 C 大调循环
  // ==========================================
  const BGM_MELODY = [
    // 一段简单的 C 大调循环（童趣感）
    N.C5, N.E5, N.G5, N.E5, N.C5, N.E5, N.G5, N.A5,
    N.F5, N.A5, N.C6, N.A5, N.F5, N.A5, N.G5, N.E5,
    N.D5, N.F5, N.A5, N.F5, N.D5, N.F5, N.A5, N.B5,
    N.C5, N.E5, N.G5, N.C6, N.B5, N.G5, N.E5, N.C5,
  ];
  const BGM_BASS = [
    N.C4, N.C4, N.F4, N.F4, N.D4, N.D4, N.G4, N.C4,
  ];

  // ==========================================
  //  温柔 BGM：手写信场景专用（慢节奏 · 摇篮曲感）
  // ==========================================
  // F 大调：F-A-C 循环进行，慢速，纯 sine 波，+ 延迟低音
  const SOFT_MELODY = [
    N.F5, N.A5, N.C6, N.A5,
    N.G5, N.A5, N.F5, N.E5,
    N.F5, N.G5, N.A5, N.C6,
    N.B5, N.A5, N.G5, N.F5,
    N.E5, N.F5, N.A5, N.G5,
    N.F5, N.E5, N.D5, N.F5,
  ];
  const SOFT_BASS = [
    N.F4, N.C4, N.D4, N.A4,
    N.G4, N.C4, N.F4, N.C4,
  ];

  let bgmIndex = 0;
  let bassIndex = 0;
  let currentBgm = 'main'; // 'main' | 'soft'

  function playBgmStep() {
    if (state.muted || !state.ctx) return;
    if (currentBgm === 'soft') {
      playSoftStep();
      return;
    }
    const beat = 0.28;
    const melodyLen = BGM_MELODY.length;
    const bassLen = BGM_BASS.length;

    // 旋律
    const m = BGM_MELODY[bgmIndex % melodyLen];
    note({
      freq: m, type: 'triangle', duration: beat * 0.7,
      attack: 0.02, release: 0.15, gain: 0.08,
      dest: state.bgmGain,
    });
    // 低音
    if (bgmIndex % 2 === 0) {
      const b = BGM_BASS[bassIndex % bassLen];
      note({
        freq: b / 2, type: 'sine', duration: beat * 1.4,
        attack: 0.04, release: 0.3, gain: 0.1,
        dest: state.bgmGain,
      });
      bassIndex++;
    }

    bgmIndex++;
  }

  function playSoftStep() {
    const beat = 0.65; // 慢一倍多，温柔
    const melodyLen = SOFT_MELODY.length;
    const bassLen = SOFT_BASS.length;

    // 主旋律：sine + 极慢 attack/release，音色柔和如口琴
    const m = SOFT_MELODY[bgmIndex % melodyLen];
    note({
      freq: m, type: 'sine', duration: beat * 1.1,
      attack: 0.18, release: 0.55, gain: 0.05,
      dest: state.bgmGain,
    });
    // 伴奏：更低八度 sine 作和声垫
    note({
      freq: m / 2, type: 'sine', duration: beat * 1.1,
      attack: 0.25, release: 0.6, gain: 0.025,
      dest: state.bgmGain,
    });
    // 低音铺底：每四拍一个
    if (bgmIndex % 4 === 0) {
      const b = SOFT_BASS[bassIndex % bassLen];
      note({
        freq: b / 2, type: 'sine', duration: beat * 3.5,
        attack: 0.3, release: 1.2, gain: 0.07,
        dest: state.bgmGain,
      });
      bassIndex++;
    }
    bgmIndex++;
  }

  function startBgm() {
    ensure();
    if (state.muted) return;
    stopBgm();
    currentBgm = 'main';
    bgmIndex = 0; bassIndex = 0;
    state.bgmTimer = setInterval(playBgmStep, 280);
    playBgmStep();
  }

  function startSoftBgm() {
    ensure();
    if (state.muted) return;
    stopBgm();
    currentBgm = 'soft';
    bgmIndex = 0; bassIndex = 0;
    // 温柔轻音乐放更低总音量
    if (state.bgmGain) {
      state.bgmGain.gain.cancelScheduledValues(state.ctx.currentTime);
      state.bgmGain.gain.linearRampToValueAtTime(0.22, state.ctx.currentTime + 1.2);
    }
    state.bgmTimer = setInterval(playBgmStep, 650);
    playBgmStep();
  }

  function stopBgm() {
    clearInterval(state.bgmTimer);
    state.bgmTimer = null;
  }

  function setMute(m) {
    state.muted = !!m;
    if (state.master) {
      state.master.gain.cancelScheduledValues(state.ctx.currentTime);
      state.master.gain.linearRampToValueAtTime(m ? 0 : 0.6, state.ctx.currentTime + 0.2);
    }
    if (m) stopBgm();
    else if (state.started) {
      if (currentBgm === 'soft') startSoftBgm();
      else startBgm();
    }
  }
  function toggleMute() { setMute(!state.muted); return state.muted; }
  function isMuted() { return state.muted; }

  // 对外 API
  window.__Audio = {
    resume,
    click, tap, success, fail, frag, tile, win, pop, whoosh,
    startBgm, startSoftBgm, stopBgm,
    setMute, toggleMute, isMuted,
  };
})();

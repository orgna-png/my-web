/* ============================================================
   3×3 九宫格拖拽拼图
   - 9 格全为图（无空格）
   - 任意两块拖拽即可交换位置
   - 全部 9 块归位即通关
   ============================================================ */
(function () {
  'use strict';

  const $ = s => document.querySelector(s);

  const IMG = 'assets/props/final-bottle.png';
  const SIZE = 3;
  const TOTAL = SIZE * SIZE; // 9

  const state = {
    tiles: [],         // 长度 9，值 0..8（表示该位置当前显示的是原图第几块）
    moves: 0,
    timerHandle: null,
    timeUsed: 0,
    won: false,
    inited: false,
    previewUsed: false,
    previewing: false,
  };

  const board = () => $('#pzBoard');

  // ---------- 生成 9 块 ----------
  function buildTiles() {
    const b = board();
    if (!b) return;
    // 切换到 3×3 模式
    b.classList.remove('pz-board-5');
    b.classList.add('pz-board-3');
    b.innerHTML = '';
    for (let i = 0; i < TOTAL; i++) {
      const d = document.createElement('div');
      d.className = 'pz-tile';
      d.dataset.idx = i;
      d.dataset.n = i + 1;
      const row = Math.floor(i / SIZE), col = i % SIZE;
      d.style.left = (col * 100 / SIZE) + '%';
      d.style.top = (row * 100 / SIZE) + '%';
      bindDrag(d);
      b.appendChild(d);
    }
    state.tiles = Array.from({ length: TOTAL }, (_, i) => i);
    render();
  }

  function render() {
    const b = board();
    if (!b) return;
    const tiles = b.children;
    let correctCount = 0;
    for (let i = 0; i < tiles.length; i++) {
      const piece = state.tiles[i];
      const t = tiles[i];
      t.classList.remove('empty');
      const row = Math.floor(piece / SIZE), col = piece % SIZE;
      t.style.backgroundImage = `url('${IMG}')`;
      t.style.backgroundPosition = `${(col / (SIZE - 1)) * 100}% ${(row / (SIZE - 1)) * 100}%`;
      t.dataset.n = piece + 1;
      // 位置
      const posRow = Math.floor(i / SIZE), posCol = i % SIZE;
      t.style.left = (posCol * 100 / SIZE) + '%';
      t.style.top = (posRow * 100 / SIZE) + '%';
      t.dataset.idx = i;
      const isCorrect = piece === i;
      t.classList.toggle('correct', isCorrect);
      if (isCorrect) correctCount++;
    }
    const cn = document.getElementById('pzCorrect');
    if (cn) cn.textContent = correctCount;
  }

  function isSolved() {
    for (let i = 0; i < TOTAL; i++) if (state.tiles[i] !== i) return false;
    return true;
  }

  // ---------- 拖拽交换 ----------
  let drag = null;
  function bindDrag(el) {
    el.addEventListener('pointerdown', onPointerDown);
  }

  function onPointerDown(e) {
    if (state.won || state.previewing) return;
    const el = e.currentTarget;
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
    const b = board();
    const rect = b.getBoundingClientRect();
    const cellW = rect.width / SIZE;
    const cellH = rect.height / SIZE;

    const elRect = el.getBoundingClientRect();
    drag = {
      el,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originLeft: el.offsetLeft,
      originTop: el.offsetTop,
      boardRect: rect,
      cellW, cellH,
      moved: false,
      srcIdx: +el.dataset.idx,
    };

    el.classList.add('dragging');
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);
  }

  function onPointerMove(e) {
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    // 用 transform 浮起，不改 left/top
    drag.el.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
    drag.el.style.zIndex = 60;

    // 计算当前指针覆盖哪个格
    const hoverIdx = pointToIndex(e.clientX, e.clientY, drag.boardRect);
    highlightHover(hoverIdx);
  }

  function onPointerUp(e) {
    if (!drag) return;
    const el = drag.el;
    el.classList.remove('dragging');
    el.style.transform = '';
    el.style.zIndex = '';
    el.removeEventListener('pointermove', onPointerMove);
    el.removeEventListener('pointerup', onPointerUp);
    el.removeEventListener('pointercancel', onPointerUp);

    clearHoverHighlight();

    const targetIdx = pointToIndex(e.clientX, e.clientY, drag.boardRect);
    const srcIdx = drag.srcIdx;

    if (drag.moved && targetIdx !== -1 && targetIdx !== srcIdx) {
      // 交换两个位置上的图
      [state.tiles[srcIdx], state.tiles[targetIdx]] = [state.tiles[targetIdx], state.tiles[srcIdx]];
      state.moves++;
      const mv = $('#pzMoves'); if (mv) mv.textContent = state.moves;
      if (window.__Audio) window.__Audio.tile();
      render();
      if (isSolved()) {
        state.won = true;
        stopTimer();
        onWin();
      }
    }
    drag = null;
  }

  function pointToIndex(x, y, rect) {
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return -1;
    const col = Math.floor((x - rect.left) / (rect.width / SIZE));
    const row = Math.floor((y - rect.top) / (rect.height / SIZE));
    if (col < 0 || col >= SIZE || row < 0 || row >= SIZE) return -1;
    return row * SIZE + col;
  }

  function highlightHover(idx) {
    const b = board();
    if (!b) return;
    Array.from(b.children).forEach((t, i) => {
      t.classList.toggle('drop-hover', i === idx && !t.classList.contains('dragging'));
    });
  }
  function clearHoverHighlight() {
    const b = board();
    if (!b) return;
    Array.from(b.children).forEach(t => t.classList.remove('drop-hover'));
  }

  // ---------- 打乱 ----------
  function shuffle() {
    // Fisher-Yates
    const arr = Array.from({ length: TOTAL }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    // 确保不是已解状态
    let allSame = true;
    for (let i = 0; i < TOTAL; i++) if (arr[i] !== i) { allSame = false; break; }
    if (allSame) { [arr[0], arr[1]] = [arr[1], arr[0]]; }

    state.tiles = arr;
    state.moves = 0;
    state.won = false;
    const mv = $('#pzMoves'); if (mv) mv.textContent = 0;
    resetTimer();
    startTimer();
    render();
    const w = $('#pzWin'); if (w) w.classList.add('hidden');
  }

  // ---------- 计时（纯计时，不限时） ----------
  function startTimer() {
    state.timeUsed = 0;
    updateTimerUI();
    clearInterval(state.timerHandle);
    state.timerHandle = setInterval(() => {
      state.timeUsed++;
      updateTimerUI();
    }, 1000);
  }
  function stopTimer() {
    clearInterval(state.timerHandle);
    state.timerHandle = null;
  }
  function resetTimer() {
    state.timeUsed = 0;
    updateTimerUI();
  }
  function updateTimerUI() {
    const t = $('#pzTime');
    if (!t) return;
    t.textContent = state.timeUsed;
    t.classList.remove('danger');
  }

  // ---------- 通关 ----------
  function onWin() {
    if (window.__Audio) window.__Audio.win();
    if (window.toast) window.toast('🏆 完美！配方拼回来啦！', 2400);
    $('#pzWinTitle').textContent = '完美复原！';
    $('#pzWinDesc').innerHTML = '配方拼回来啦～<br/>来看看 30 周年的那封信吧';
    $('#pzWinTime').textContent = state.timeUsed + 's';
    $('#pzWinMoves').textContent = state.moves;
    setTimeout(() => $('#pzWin').classList.remove('hidden'), 600);
  }

  // ---------- 预览原图（1 次，3 秒） ----------
  function preview() {
    if (state.previewUsed || state.previewing || state.won) {
      if (window.toast) window.toast('预览机会已用完', 1400);
      return;
    }
    state.previewUsed = true;
    state.previewing = true;
    if (window.toast) window.toast('👁 预览 3 秒……', 2200);
    stopTimer();
    const snapshot = state.tiles.slice();
    state.tiles = Array.from({ length: TOTAL }, (_, i) => i);
    render();

    const pv = $('#pzPreview');
    if (pv) { pv.disabled = true; pv.textContent = '👁 已使用'; }
    setTimeout(() => {
      state.previewing = false;
      state.tiles = snapshot;
      render();
      startTimer();
      if (window.toast) window.toast('继续！', 1200);
    }, 3000);
  }

  function initIfNeeded() {
    if (state.inited) return;
    state.inited = true;
    buildTiles();

    const sh = $('#pzShuffle');
    if (sh) sh.addEventListener('click', () => {
      if (window.toast) window.toast('🔀 重新打乱！', 1200);
      state.previewUsed = false;
      const pv = $('#pzPreview');
      if (pv) { pv.disabled = false; pv.textContent = '👁 预览原图(1次)'; }
      shuffle();
    });
    const pv = $('#pzPreview');
    if (pv) pv.addEventListener('click', preview);

    const nx = $('#pzNext');
    if (nx) nx.addEventListener('click', () => {
      const w = $('#pzWin'); if (w) w.classList.add('hidden');
      if (window.showScene) window.showScene('letter');
    });
  }

  function start() {
    initIfNeeded();
    state.previewUsed = false;
    const pv = $('#pzPreview');
    if (pv) { pv.disabled = false; pv.textContent = '👁 预览原图(1次)'; }
    setTimeout(() => shuffle(), 300);
  }

  function reset() {
    stopTimer();
    state.tiles = Array.from({ length: TOTAL }, (_, i) => i);
    state.moves = 0;
    state.won = false;
    state.previewUsed = false;
    state.timeUsed = 0;
    const w = $('#pzWin'); if (w) w.classList.add('hidden');
    if (state.inited) render();
  }

  window.__Puzzle = { start, reset };
})();

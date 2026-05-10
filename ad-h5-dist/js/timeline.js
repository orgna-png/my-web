/* ============================================================
   终章 · 时光瓶自动拼合动画
   - 五片碎片从四周飞入瓶身
   - 每片落位显示当年的金字标题
   - 全部归位后瓶身发光 → 自动跳转手写信场景
   ============================================================ */
(function () {
  'use strict';

  const ERA_TEXT = {
    '1996': '1996 · 配方诞生',
    '2000': '2000 · 课间十分钟',
    '2010': '2010 · 放学路上',
    '2020': '2020 · 深夜加班',
    '2026': '2026 · 本命口味',
  };

  // 每片碎片的目标位置（相对于瓶子，0-100%）和来源方向
  const POSITIONS = [
    { year: '1996', left: '32%', top: '20%', from: 'top-left' },
    { year: '2000', left: '56%', top: '34%', from: 'top-right' },
    { year: '2010', left: '28%', top: '48%', from: 'left' },
    { year: '2020', left: '58%', top: '58%', from: 'right' },
    { year: '2026', left: '40%', top: '72%', from: 'bottom' },
  ];

  const FROM_TRANSFORM = {
    'top-left':  'translate(-180px,-240px) rotate(-90deg) scale(.6)',
    'top-right': 'translate( 180px,-240px) rotate( 90deg) scale(.6)',
    'left':      'translate(-240px,  40px) rotate(-60deg) scale(.6)',
    'right':     'translate( 240px,  40px) rotate( 60deg) scale(.6)',
    'bottom':    'translate(   0px, 260px) rotate(180deg) scale(.6)',
  };

  let started = false;

  function start() {
    if (started) return;
    started = true;

    const shards = document.querySelectorAll('#tlBottle .tl-shard');
    const dots = document.querySelectorAll('.tl-dot');
    const eraword = document.getElementById('tlEraword');
    const bottle = document.getElementById('tlBottle');

    // 初始化：让 5 片出现在四周外
    shards.forEach((s, i) => {
      const cfg = POSITIONS[i];
      s.style.left = cfg.left;
      s.style.top = cfg.top;
      s.style.transform = FROM_TRANSFORM[cfg.from];
      s.style.opacity = '0';
    });

    // 依次飞入
    POSITIONS.forEach((cfg, i) => {
      setTimeout(() => {
        const s = shards[i];
        s.style.transform = 'translate(0,0) rotate(0) scale(1)';
        s.style.opacity = '1';
        s.classList.add('landed');
        // 对应年代亮灯
        const d = document.querySelector(`.tl-dot[data-year="${cfg.year}"]`);
        if (d) d.classList.add('on');
        // 金字闪现
        if (eraword) {
          eraword.textContent = ERA_TEXT[cfg.year];
          eraword.classList.remove('show');
          void eraword.offsetWidth; // reflow
          eraword.classList.add('show');
        }
        if (window.__Audio) window.__Audio.click();
      }, 700 + i * 900);
    });

    // 所有片归位后
    const totalDelay = 700 + POSITIONS.length * 900 + 400;
    setTimeout(() => {
      bottle.classList.add('shining');
      if (eraword) {
        eraword.textContent = '时光配方，已经完整。';
        eraword.classList.remove('show');
        void eraword.offsetWidth;
        eraword.classList.add('show', 'big');
      }
      if (window.__Audio) window.__Audio.win();
    }, totalDelay);

    // 3 秒后进入拖拽拼图
    setTimeout(() => {
      if (window.showScene) window.showScene('jigsaw');
    }, totalDelay + 3000);
  }

  function reset() {
    started = false;
    const shards = document.querySelectorAll('#tlBottle .tl-shard');
    shards.forEach(s => {
      s.classList.remove('landed');
      s.style.opacity = '0';
    });
    document.querySelectorAll('.tl-dot').forEach(d => d.classList.remove('on'));
    const bottle = document.getElementById('tlBottle');
    if (bottle) bottle.classList.remove('shining');
    const eraword = document.getElementById('tlEraword');
    if (eraword) {
      eraword.classList.remove('show', 'big');
      eraword.textContent = '';
    }
  }

  window.__Timeline = { start, reset };
})();

/* ============================================================
   手写信 · 羽毛笔书写动画 + 蜡封 + 证书/胶囊弹窗
   ============================================================ */
(function () {
  'use strict';

  const $ = s => document.querySelector(s);

  let started = false;
  let scrollHandler = null;

  function start() {
    if (started) return;
    started = true;

    const paper = $('#letterPaper');
    const content = $('#lpContent');
    const quill = $('#lpQuill');
    const actions = $('#letterActions');
    const wrap = document.querySelector('.letter-wrap');
    const hint = $('#lpScrollHint');

    if (!paper || !content || !wrap) return;

    // 1. 信纸飘入
    paper.classList.add('show');

    // 2. 隐藏羽毛笔（滑动模式不再使用）
    if (quill) quill.style.display = 'none';

    // 3. 所有段落直接显示（不做渐现，避免撑高异常和触发死角）
    const paragraphs = Array.from(content.querySelectorAll('p, .lp-sign'));
    paragraphs.forEach(p => {
      p.style.opacity = '1';
      p.style.transform = 'none';
      p.style.transition = '';
      p.dataset.revealed = '1';
    });

    // 4. 按钮初始：占位但不可见（避免 scrollHeight 在末尾显示时突变）
    actions.classList.remove('show');
    actions.classList.remove('hidden'); // 保持布局占位
    actions.style.visibility = 'hidden';
    actions.style.opacity = '0';
    actions.style.pointerEvents = 'none';

    // 5. 重置滚动位置
    wrap.scrollTop = 0;

    // 6. 绑定滚动：滑动即隐藏提示；滑到底部显示按钮
    let hintHidden = false;
    let actionsShown = false;
    scrollHandler = () => {
      // 一开始滑动就隐藏提示
      if (!hintHidden && wrap.scrollTop > 20 && hint) {
        hintHidden = true;
        hint.classList.add('fade');
      }

      // 滚到底部显示按钮
      const scrollBottom = wrap.scrollTop + wrap.clientHeight;
      const nearBottom = scrollBottom >= wrap.scrollHeight - 40;
      if (nearBottom && !actionsShown) {
        actionsShown = true;
        actions.style.visibility = 'visible';
        actions.style.opacity = '';
        actions.style.pointerEvents = '';
        requestAnimationFrame(() => actions.classList.add('show'));
        if (hint) hint.classList.add('fade');
        if (window.__Audio) window.__Audio.success();
      }
    };
    wrap.addEventListener('scroll', scrollHandler, { passive: true });

    // 首屏如果内容就没超一屏（极端情况），直接给按钮
    setTimeout(() => {
      if (wrap.scrollHeight <= wrap.clientHeight + 10 && !actionsShown) {
        actionsShown = true;
        actions.style.visibility = 'visible';
        actions.style.opacity = '';
        actions.style.pointerEvents = '';
        actions.classList.add('show');
        if (hint) hint.classList.add('fade');
      }
    }, 400);
  }

  function reset() {
    started = false;
    const paper = $('#letterPaper');
    const quill = $('#lpQuill');
    const actions = $('#letterActions');
    const wrap = document.querySelector('.letter-wrap');
    const hint = $('#lpScrollHint');
    if (paper) paper.classList.remove('show');
    if (quill) { quill.style.display = ''; quill.style.opacity = ''; }
    if (actions) {
      actions.classList.remove('show');
      actions.classList.remove('hidden');
      actions.style.visibility = '';
      actions.style.opacity = '';
      actions.style.pointerEvents = '';
    }
    if (hint) hint.classList.remove('fade');
    if (wrap && scrollHandler) {
      wrap.removeEventListener('scroll', scrollHandler);
      scrollHandler = null;
      wrap.scrollTop = 0;
    }
    const content = $('#lpContent');
    if (content) content.querySelectorAll('p, .lp-sign').forEach(p => {
      p.style.opacity = '';
      p.style.transform = '';
      p.style.transition = '';
      delete p.dataset.revealed;
    });
  }

  // ---------- 守护者证书 ----------
  function showCert() {
    // 生成伪随机编号（基于本地 random + 偏移，保证看起来像几万的编号）
    let no = localStorage.getItem('ad_cert_no');
    if (!no) {
      no = 23000 + Math.floor(Math.random() * 18000);
      localStorage.setItem('ad_cert_no', no);
    }
    $('#certNo').textContent = String(no).padStart(5, '0');
    const flv = (window.__state && window.__state.flavor) || '原味';
    $('#certFlv').textContent = flv;
    $('#certModal').classList.remove('hidden');
    if (window.__Audio) window.__Audio.win();
  }
  function hideCert() { $('#certModal').classList.add('hidden'); }

  // 保存证书为图片
  function saveCert() {
    const W = 720, H = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');

    // 底色：奶油黄 + 边框
    ctx.fillStyle = '#fff2d6';
    ctx.fillRect(0, 0, W, H);
    // 外框
    ctx.strokeStyle = '#1a0f14';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, W - 48, H - 48);
    // 内装饰框
    ctx.strokeStyle = '#d4a84b';
    ctx.lineWidth = 3;
    ctx.strokeRect(50, 50, W - 100, H - 100);

    // 标题
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1a0f14';
    ctx.font = '900 64px "Luckiest Guy","ZCOOL KuaiLe",sans-serif';
    ctx.fillText('AD 时光守护者', W / 2, 180);
    ctx.font = '400 22px "Fredoka","PingFang SC",sans-serif';
    ctx.fillStyle = '#8a5a30';
    ctx.fillText('CERTIFICATE OF TIME-KEEPER', W / 2, 220);

    // 分隔线
    ctx.strokeStyle = '#d4a84b';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(120, 260); ctx.lineTo(W - 120, 260); ctx.stroke();

    // 正文
    ctx.fillStyle = '#1a0f14';
    ctx.font = '500 26px "Noto Sans SC","PingFang SC",sans-serif';
    ctx.fillText('兹证明', W / 2, 340);
    // 编号
    const no = String(localStorage.getItem('ad_cert_no') || '00000').padStart(5, '0');
    ctx.font = '900 72px "Luckiest Guy","ZCOOL KuaiLe",sans-serif';
    ctx.fillStyle = '#d94a4a';
    ctx.fillText('第 ' + no + ' 位', W / 2, 430);
    ctx.font = '500 24px "Noto Sans SC","PingFang SC",sans-serif';
    ctx.fillStyle = '#1a0f14';
    ctx.fillText('时光守护者，于 2026 年集齐五片记忆晶片，', W / 2, 490);
    ctx.fillText('成功复原了 AD 钙奶的时光配方。', W / 2, 530);

    // 本命口味
    const flv = (window.__state && window.__state.flavor) || '原味';
    ctx.font = '700 30px "ZCOOL KuaiLe","Noto Sans SC",sans-serif';
    ctx.fillStyle = '#9b5de5';
    ctx.fillText('本命口味 · ' + flv, W / 2, 620);

    // 圆形印章（红色）
    ctx.save();
    ctx.translate(W - 160, H - 200);
    ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 2);
    ctx.strokeStyle = '#d94a4a'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.strokeStyle = '#d94a4a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#d94a4a';
    ctx.font = '900 26px "Luckiest Guy","ZCOOL KuaiLe",sans-serif';
    ctx.fillText('30', 0, -2);
    ctx.font = '700 14px "Fredoka",sans-serif';
    ctx.fillText('TH', 0, 22);
    ctx.restore();

    // 底部分隔线
    ctx.strokeStyle = '#d4a84b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(120, H - 150); ctx.lineTo(W - 120, H - 150); ctx.stroke();

    // 底部
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8a5a30';
    ctx.font = '500 22px "Noto Sans SC","PingFang SC",sans-serif';
    ctx.fillText('娃哈哈 AD 钙奶 · 1996 — 2026', W / 2, H - 100);

    // 下载
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `AD守护者证书_No${no}.png`;
    a.click();
    if (window.toast) window.toast('📥 证书已保存到相册 / 下载目录', 2400);
  }

  // ---------- 时光胶囊 ----------
  function openCapsule() { $('#capsuleModal').classList.remove('hidden'); }
  function closeCapsule() { $('#capsuleModal').classList.add('hidden'); }
  function confirmCapsule() {
    const txt = $('#capText').value.trim();
    if (!txt) { if (window.toast) window.toast('写一句话再封存哦～'); return; }
    localStorage.setItem('ad_capsule_2030', txt);
    closeCapsule();
    if (window.toast) window.toast('🌠 胶囊已封存，2030 年 5 月见！', 3200);
    if (window.__Audio) window.__Audio.success();
  }

  // ---------- 珍藏信件长图（简单版：截取信纸 DOM 生成 Canvas） ----------
  function saveLetterPoster() {
    // 用 SVG foreignObject 方案，但为了稳定，这里直接引导截屏
    if (window.toast) window.toast('📸 建议长按 / 截屏保存这封信', 3000);
  }

  // 事件绑定
  document.addEventListener('DOMContentLoaded', bind);
  if (document.readyState !== 'loading') bind();

  function bind() {
    const btnCert = $('#btnCert');
    const btnReply = $('#btnReply');
    const btnSave = $('#btnSavePoster');
    const certClose = $('#certClose');
    const certSave = $('#certSave');
    const capCancel = $('#capCancel');
    const capConfirm = $('#capConfirm');
    const capText = $('#capText');

    if (btnCert) btnCert.addEventListener('click', showCert);
    if (btnReply) btnReply.addEventListener('click', openCapsule);
    if (btnSave) btnSave.addEventListener('click', saveLetterPoster);
    if (certClose) certClose.addEventListener('click', hideCert);
    if (certSave) certSave.addEventListener('click', saveCert);
    if (capCancel) capCancel.addEventListener('click', closeCapsule);
    if (capConfirm) capConfirm.addEventListener('click', confirmCapsule);
    if (capText) capText.addEventListener('input', () => {
      $('#capCount').textContent = capText.value.length;
    });
  }

  window.__Letter = { start, reset };
})();

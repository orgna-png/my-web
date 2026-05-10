/* ==========================================================
   《消失的AD配方》· 商业级 H5 · 交互逻辑
   ========================================================== */
(function () {
  'use strict';

  // ---------- 全局状态 ----------
  const state = {
    current: 'cover',
    fragments: [false, false, false, false, false],
    flavor: null,
    fragInfo: [
      { idx: '①', name: '原味记忆', color: '#7be37b', img: 'assets/props/frag-green.png',  sub: '1996 · 小卖部的第一次心动 · "520 是爱你的味道"' },
      { idx: '②', name: '草莓记忆', color: '#ff8ab0', img: 'assets/props/frag-pink.png',   sub: '2000 · 课桌抽屉里的秘密 · 新口味在等你' },
      { idx: '③', name: '蜜桃记忆', color: '#ffad6a', img: 'assets/props/frag-orange.png', sub: '2010 · 夕阳老街的追踪 · 酸甜升级，桃你喜欢' },
      { idx: '④', name: '乳酸菌记忆', color: '#6abfff', img: 'assets/props/frag-blue.png',  sub: '2020 · 深夜加班的慰藉 · 一口治愈的童年' },
      { idx: '⑤', name: '天选记忆', color: '#d89fff', img: 'assets/props/frag-purple.png', sub: '2026 · 万人现场的仪式 · 属于你的 AD 人格' },
    ],
    actToFrag: { act2: 0, act3: 1, act4: 2, act5: 3, act6: 4 },
    actToGate: { act2: 0, act3: 1, act4: 2, act5: 3, act6: 4 },
    personaByFlavor: {
      '原味':       { title: '原味复古科学家', tag: '童心保鲜度 100%', bg: '1996 · 小卖部' },
      '草莓':       { title: '草莓甜系侦探',   tag: '酸甜敏锐度 99%',  bg: '2000 · 小学教室' },
      '蜜桃':       { title: '蜜桃街头少年',   tag: '滑板自由度 95%',  bg: '2010 · 夕阳老街' },
      '胶原蛋白':   { title: '胶原优雅贵妇',   tag: '少女感续航 ∞',    bg: '2020 · 深夜写字楼' },
      '乳酸菌':     { title: '乳酸菌未来航员', tag: '气泡动力 100%',   bg: '2026 · 天选现场' },
    },
  };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  const SFX = () => window.__Audio;

  // 统一：所有按钮点击都播 tap 音
  document.addEventListener('pointerdown', e => {
    const btn = e.target.closest('button');
    if (btn && SFX()) SFX().tap();
  }, { passive: true });

  // ---------- 预加载 ----------
  const preloadList = [
    'assets/scenes/cover-hero.png',
    'assets/scenes/act1-factory.png',
    'assets/scenes/act2-shop.png',
    'assets/scenes/act3-classroom.png',
    'assets/scenes/act4-street.png',
    'assets/scenes/act5-office.png',
    'assets/scenes/act6-stage.png',
    'assets/scenes/final-cosmic.png',
    'assets/props/final-bottle.png',
    'assets/props/frag-green.png',
    'assets/props/frag-pink.png',
    'assets/props/frag-orange.png',
    'assets/props/frag-blue.png',
    'assets/props/frag-purple.png',
  ];
  function preload() {
    let loaded = 0;
    const total = preloadList.length;
    const bar = $('#loaderBar');
    preloadList.forEach(src => {
      const img = new Image();
      const done = () => {
        loaded++;
        if (bar) bar.style.width = (loaded / total * 100) + '%';
        if (loaded >= total) {
          setTimeout(() => {
            const l = $('#loader');
            l.classList.add('done');
            setTimeout(() => l.remove(), 900);
            initParticles();
          }, 300);
        }
      };
      img.onload = done;
      img.onerror = done;
      img.src = src;
    });
  }

  // ---------- 粒子 ----------
  const BUBBLE_EMOJI = ['✨','⭐','🫧','💫','🌟','⭐','✨','💖'];
  function makeParticles(container, count = 18) {
    if (!container) return;
    if (container.dataset.inited) return;
    container.dataset.inited = '1';
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.textContent = BUBBLE_EMOJI[Math.floor(Math.random() * BUBBLE_EMOJI.length)];
      const size = 14 + Math.random() * 14;
      s.style.fontSize = size + 'px';
      s.style.left = Math.random() * 100 + '%';
      s.style.top = (80 + Math.random() * 30) + '%';
      s.style.animationDuration = (10 + Math.random() * 10) + 's';
      s.style.animationDelay = (Math.random() * 10) + 's';
      s.style.opacity = (0.5 + Math.random() * 0.4).toFixed(2);
      container.appendChild(s);
    }
  }
  function initParticles() {
    makeParticles($('#coverParticles'), 14);
    makeParticles($('#act1Particles'), 18);
    makeParticles($('#finalParticles'), 28);
  }

  // ================================================================
  //  互动角色 · 小哇 Buddy
  // ================================================================
  const Buddy = (function () {
    const scripts = {
      act1_enter: [
        { emo: 'think', text: '咦～保险柜怎么是空的？🤔 快点那个金色的把手看看！' },
        { emo: 'happy', text: '便签上有字！五扇门，五片碎片……走起！' },
      ],
      act2_enter: [
        { emo: 'happy', text: '1996 年的小卖部！闻到糖罐子的味道了吗？' },
        { emo: 'think', text: '黑板上说 A=1 · D=4 · Ca=20……拼起来就是 4 位密码哦。' },
      ],
      act3_enter: [
        { emo: 'happy', text: '叮铃铃～这是 2000 年的教室！' },
        { emo: 'think', text: '周三值日员……讲台下的粉笔灰好像写着"张"字呢。' },
      ],
      act4_enter: [
        { emo: 'wow', text: '三条路！选错了可是会被野狗追的 🐕💨' },
        { emo: 'think', text: '中间那条地上画着瓶盖，感觉对对对！' },
      ],
      act5_enter: [
        { emo: 'sleep', text: '呼……打工人凌晨三点的 DNA 动了 💻' },
        { emo: 'think', text: '总共 5 种口味，Ca + milk 就是童年的 __ 呀。' },
      ],
      act6_enter: [
        { emo: 'cheer', text: '哇！这是 2026 万人演唱会！灯牌都举起来了！' },
        { emo: 'happy', text: '选一个你最爱的口味，我帮你生成 AD 人格～' },
      ],

      right: [
        { emo: 'cheer', text: '答对啦！✨ 我就知道你最聪明！' },
        { emo: 'cheer', text: '叮！解锁一片记忆碎片！🎉' },
        { emo: 'happy', text: '完美！你真的是天选 AD 人 👏' },
      ],
      wrong: [
        { emo: 'sad', text: '呜…差一点点，再想想嘛！' },
        { emo: 'think', text: '嗯……这个答案不太对诶。' },
        { emo: 'sad', text: '别急别急，再试一次吧～' },
      ],
      idle: [
        { emo: 'happy', text: '卡住了？点我头顶再想想～' },
        { emo: 'think', text: '提示就藏在画面里哦，仔细看看。' },
        { emo: 'happy', text: '嘿嘿，我可是经验丰富的侦探！' },
        { emo: 'sleep', text: '嗯～困了，要不要喝一瓶 AD 钙奶？' },
      ],
    };

    const el = $('#buddy');
    const bubble = $('#buddyBubble');
    const textEl = $('#bubbleText');
    const dot = $('#buddyDot');

    let queue = [];
    let playing = false;
    let idleTimer = null;
    let bubbleTimer = null;

    function setEmo(emo) {
      if (el) el.dataset.emo = emo || 'happy';
    }

    function show() { if (el) el.classList.remove('hidden'); }
    function hide() { if (el) el.classList.add('hidden'); }

    function hideBubble() {
      bubble && bubble.classList.add('hide');
      dot && dot.classList.remove('hidden');
    }
    function showBubble(text, emo = 'happy', duration = 1800) {
      if (!el) return;
      setEmo(emo);
      bubble.classList.remove('hide');
      dot.classList.add('hidden');
      if (window.__Audio) window.__Audio.pop();
      // 打字效果
      textEl.textContent = '';
      let i = 0;
      clearInterval(showBubble._ti);
      showBubble._ti = setInterval(() => {
        textEl.textContent = text.slice(0, ++i);
        if (i >= text.length) clearInterval(showBubble._ti);
      }, 40);
      // 自动消失
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(hideBubble, duration);
    }

    function playQueue(lines) {
      queue = Array.isArray(lines) ? lines.slice() : [];
      if (playing) return;
      playing = true;
      next();
    }
    function next() {
      if (!queue.length) {
        playing = false;
        scheduleIdle();
        return;
      }
      const line = queue.shift();
      showBubble(line.text, line.emo, 3600);
      setTimeout(next, 3800);
    }

    function say(key) {
      if (scripts[key]) {
        playQueue(scripts[key]);
      }
    }

    function random(key) {
      const arr = scripts[key];
      if (!arr || !arr.length) return;
      const line = arr[Math.floor(Math.random() * arr.length)];
      showBubble(line.text, line.emo);
    }

    function scheduleIdle() {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (!playing) {
          dot.classList.remove('hidden');
          idleTimer = setTimeout(() => random('idle'), 3000);
        }
      }, 10000);
    }

    // 点击头像：若气泡开着则关掉，关着则随机说一句
    if (el) {
      $('#buddyAvatar').addEventListener('click', () => {
        if (bubble && !bubble.classList.contains('hide')) {
          hideBubble();
          clearTimeout(bubbleTimer);
          return;
        }
        if (playing) return;
        random('idle');
      });
    }

    return { show, hide, setEmo, say, random, showBubble };
  })();
  window.__Buddy = Buddy;

  // ---------- 场景切换 ----------
  function showScene(name, withTransition = true) {
    const go = () => {
      const prevName = state.current;
      $$('.scene').forEach(s => s.classList.remove('active'));
      const t = document.querySelector(`.scene[data-scene="${name}"]`);
      if (t) t.classList.add('active');
      state.current = name;
      $('#hud').classList.toggle('hidden', name === 'cover');
      // 滚动回顶（终章可能滚动）
      if (t) t.scrollTop = 0;

      // Buddy：根据场景显隐并说话
      if (name === 'cover' || name === 'final' || name === 'puzzle' || name === 'jigsaw' || name === 'letter' || name === 'act5') {
        if (window.__Buddy) window.__Buddy.hide();
        if (name === 'puzzle' && window.__Timeline) {
          window.__Timeline.start();
        }
        if (name === 'jigsaw' && window.__Puzzle) {
          window.__Puzzle.start();
          setTimeout(() => toast('🧩 把配方拼图复原吧！', 2000), 600);
        }
        if (name === 'letter' && window.__Letter) {
          window.__Letter.start();
          // 切温柔轻音乐
          if (SFX() && SFX().startSoftBgm) SFX().startSoftBgm();
        }
      } else if (window.__Buddy) {
        window.__Buddy.show();
        setTimeout(() => window.__Buddy.say(name + '_enter'), 500);
      }
      // 离开 letter 场景时恢复主 BGM
      if (state.current !== 'letter' && prevName === 'letter') {
        if (SFX() && SFX().startBgm) SFX().startBgm();
      }
    };
    if (!withTransition) { go(); return; }
    const trans = $('#transition');
    trans.classList.remove('hidden');
    if (SFX()) SFX().whoosh();
    setTimeout(() => {
      go();
      setTimeout(() => trans.classList.add('hidden'), 550);
    }, 850);
  }
  // 暴露给 puzzle.js 使用
  window.showScene = showScene;
  window.toast = toast;
  window.__state = state;

  // ---------- Toast ----------
  let toastTimer = null;
  function toast(msg, duration = 2000) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), duration);
  }

  // ---------- 获得碎片 ----------
  function gainFragment(fromAct) {
    const fragIdx = state.actToFrag[fromAct];
    if (fragIdx === undefined || state.fragments[fragIdx]) return;
    state.fragments[fragIdx] = true;

    if (SFX()) SFX().frag();

    const dot = document.querySelector(`.frag-dot[data-idx="${fragIdx}"]`);
    if (dot) dot.classList.add('got');

    // 更新门的 done 状态
    const gates = $$('.gate');
    if (gates[state.actToGate[fromAct]]) gates[state.actToGate[fromAct]].classList.add('done');

    const count = state.fragments.filter(Boolean).length;
    const fc = $('#fragCount'); if (fc) fc.textContent = count;

    const info = state.fragInfo[fragIdx];
    $('#fmCrystal').src = info.img;
    $('#fmCrystal').style.color = info.color;
    $('#fmIdx').textContent = info.idx;
    $('#fmSub').textContent = info.sub;
    $('#fmCount').textContent = count;
    $('#fragModal').classList.remove('hidden');
  }
  function closeFragModal() {
    $('#fragModal').classList.add('hidden');
    if (state.fragments.every(Boolean)) {
      // 集齐 5 片 → 进入时光瓶拼合
      setTimeout(() => {
        renderPersona();
        showUnlockToast();
        setTimeout(() => showScene('puzzle'), 1200);
      }, 300);
    } else {
      setTimeout(() => showScene('act1'), 200);
    }
  }

  // 拼图解锁横幅提示
  function showUnlockToast() {
    let t = document.getElementById('pzUnlockToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'pzUnlockToast';
      t.className = 'pz-unlock-toast';
      t.innerHTML = '<span class="big">✨ 时光瓶苏醒</span><span class="sm">五片记忆晶片准备归位……</span>';
      document.getElementById('stage').appendChild(t);
    } else {
      t.classList.remove('hidden');
    }
    setTimeout(() => t.remove(), 2800);
  }

  // ---------- 通用 [data-go] ----------
  document.addEventListener('click', e => {
    const goT = e.target.closest('[data-go]');
    if (goT) {
      const name = goT.dataset.go;
      showScene(name, name !== 'act1');
    }
  });

  // ---------- 封面：点击开始 ----------
  $('#coverCta').addEventListener('click', () => {
    // 用户首次交互 → 启动音频上下文与 BGM
    if (SFX()) {
      SFX().resume();
      SFX().startBgm();
      SFX().whoosh();
    }
    // 隐藏"开启音效"提示
    const hint = document.querySelector('.audio-hint');
    if (hint) hint.style.display = 'none';
    showScene('act1');
  });

  // ---------- 第一幕：保险柜 + 光之门 ----------
  $('#safePrompt').addEventListener('click', () => {
    const sp = $('#safePrompt');
    sp.style.opacity = '0';
    sp.style.pointerEvents = 'none';
    $('#safeNote').classList.remove('hidden');
    setTimeout(() => $('#gatePortal').classList.remove('hidden'), 2000);
  });

  // ---------- 第二幕：4 位密码锁 ----------
  const ACT2_TARGET = '2420';
  const act2State = { wheels: [0, 0, 0, 0], attempts: 0, solved: false };
  const ACT2_HINTS = [
    '不对……A、D、Ca 是三个独立的数字',
    '提示：看元素周期表，A=2，D=4',
    '钙（Ca）在周期表中是第 20 号元素',
    '答案是 4 位数：2, 4, 2, 0',
  ];

  function renderLock() {
    for (let i = 0; i < 4; i++) {
      const el = document.getElementById('lw' + i);
      if (el) el.textContent = act2State.wheels[i];
    }
  }
  $$('#lockRow .lw-up, #lockRow .lw-down').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = +btn.dataset.i;
      const d = +btn.dataset.d;
      act2State.wheels[i] = (act2State.wheels[i] + d + 10) % 10;
      renderLock();
      if (SFX()) SFX().click();
    });
  });

  // ---------- 通用 submit ----------
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (btn) handleSubmit(btn.dataset.act);
  });

  function handleSubmit(act) {
    const buddy = window.__Buddy;
    const sfx = SFX();
    if (act === '2') {
      const code = act2State.wheels.join('');
      if (code === ACT2_TARGET) {
        act2State.solved = true;
        sfx && sfx.success();
        toast('咔哒——保险柜开了！');
        buddy && buddy.random('right');
        setTimeout(() => gainFragment('act2'), 900);
      } else {
        sfx && sfx.fail();
        const hintIdx = Math.min(act2State.attempts, ACT2_HINTS.length - 1);
        const hint = ACT2_HINTS[hintIdx];
        act2State.attempts++;
        const hintEl = $('#lockHint');
        if (hintEl) {
          hintEl.textContent = hint;
          hintEl.classList.add('show');
        }
        toast('密码错误，保险柜发出警告声……');
        buddy && buddy.showBubble(hint, 'think');
      }
    } else if (act === '5') {
      // 第五幕：扫描后所有积木已自动归位，直接校验
      const slots = $$('#formulaSlots .fs-slot');
      const allFilled = slots.every(s => s.classList.contains('filled'));
      if (allFilled) {
        sfx && sfx.success();
        toast('✅ 配方解密成功：2 + 4 + 20 + 220 = 246');
        buddy && buddy.random('right');
        setTimeout(() => gainFragment('act5'), 1100);
      } else {
        sfx && sfx.fail();
        toast('先点击「📷 提交」扫描瓶身，积木会自动归位');
        buddy && buddy.showBubble('先扫描瓶身数字哦～', 'think');
      }
    }
  }

  // ---------- 第三幕：点名册推理（4 线索 + 6 候选） ----------
  const ACT3_CLUES = [
    { id: 1, text: '点名册：周三值日生姓"张"，名字三个字' },
    { id: 2, text: '同桌：他名字和"强壮"有关，但不是"力"字' },
    { id: 3, text: '抽屉：粉笔灰里残留"大壮"两字的笔画' },
    { id: 4, text: '成绩单：他数学考 58 分，不及格' },
  ];
  const ACT3_UNLOCKED = new Set();
  const ACT3_RIGHT = '张大壮';

  $$('#clueBoard .clue-item').forEach(it => {
    it.addEventListener('click', () => {
      // 已解锁才显示，未解锁需点 explore
    });
  });
  $$('.explore-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = +btn.dataset.explore;
      if (ACT3_UNLOCKED.has(id)) return;
      ACT3_UNLOCKED.add(id);
      const item = document.querySelector(`#clueBoard .clue-item[data-clue="${id}"]`);
      const c = ACT3_CLUES.find(c => c.id === id);
      if (item && c) {
        item.classList.remove('locked');
        item.classList.add('unlocked');
        item.querySelector('.clue-txt').textContent = c.text;
      }
      btn.classList.add('used');
      btn.disabled = true;
      if (SFX()) SFX().click();
      const buddy = window.__Buddy;
      buddy && buddy.showBubble('线索 ' + id + ' 解锁！', 'cheer');
    });
  });

  // 名字选项：必须解锁≥3条线索才能选
  $$('#nameChoices .nc-item').forEach(item => {
    item.addEventListener('click', () => {
      const buddy = window.__Buddy;
      const sfx = SFX();
      if (ACT3_UNLOCKED.size < 3) {
        sfx && sfx.fail();
        toast('线索还不够！至少解锁 3 条再选');
        buddy && buddy.showBubble('点点上面的物件先收集线索～', 'think');
        return;
      }
      const name = item.dataset.name;
      if (item.classList.contains('right')) {
        item.classList.add('chosen');
        $('#dutySlot').textContent = name;
        sfx && sfx.success();
        toast(`就是 ${name}！讲台抽屉弹开……`);
        buddy && buddy.random('right');
        setTimeout(() => gainFragment('act3'), 1100);
      } else {
        item.classList.add('shake');
        setTimeout(() => item.classList.remove('shake'), 600);
        sfx && sfx.fail();
        // 给具体反驳
        let why = '不对，再交叉验证下线索';
        if (name === '张小明') why = '张小明名字里没"大"字';
        else if (name === '张大力') why = '同桌说不是"力"字';
        else if (name === '张大山') why = '"大山"和"强壮"没关系';
        else if (name === '张大伟') why = '"大伟"是高大伟岸，不是强壮';
        else if (name === '陈思齐') why = '不姓张，且是周五值日';
        toast(why);
        buddy && buddy.showBubble(why, 'think');
      }
    });
  });

  // ---------- 第四幕：岔路（3 路线 × 3 线索） ----------
  // [routeId][idx] = { text, real, detail }
  const ACT4_ROUTES = {
    A: [
      { text: '辣条包装袋', real: true,  detail: '袋子还是温的，刚吃完' },
      { text: 'AD 钙奶涂鸦', real: false, detail: '油漆已经干了，是上周画的（假线索）' },
      { text: '空辣条味',     real: true,  detail: '味道很浓，刚走过' },
    ],
    B: [
      { text: 'AD 钙奶瓶盖', real: true,  detail: '内侧还有奶渍，刚打开' },
      { text: '阿姨的证词',   real: true,  detail: '"刚有人买了一整箱，急用"' },
      { text: '新鲜奶渍',     real: true,  detail: '还没干，踩上去有点滑' },
    ],
    C: [
      { text: '一张试卷',     real: true,  detail: '昨天的数学测验卷' },
      { text: 'AD 钙奶空瓶', real: false, detail: '瓶子是昨天的，标签已皱（假线索）' },
      { text: '粉笔灰味',     real: true,  detail: '补习班刚下课' },
    ],
  };
  const ACT4_EXAMINED = { A: new Set(), B: new Set(), C: new Set() };

  $$('.rc-clue').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = btn.dataset.route, i = +btn.dataset.idx;
      const data = ACT4_ROUTES[r][i];
      ACT4_EXAMINED[r].add(i);
      btn.classList.add('examined');
      btn.classList.toggle('fake', !data.real);
      btn.classList.toggle('real', data.real);
      if (SFX()) SFX().click();
      const buddy = window.__Buddy;
      buddy && buddy.showBubble(`【${data.text}】${data.detail}`, data.real ? 'happy' : 'wow', 4200);
      // 更新状态徽章
      const status = document.getElementById('rs-' + r);
      const examinedCount = ACT4_EXAMINED[r].size;
      if (status) {
        status.textContent = `已勘察 ${examinedCount} / 3`;
        if (examinedCount === 3) status.classList.add('done');
      }
    });
  });

  $$('.rc-pick').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = btn.dataset.pick;
      const buddy = window.__Buddy;
      const sfx = SFX();
      if (ACT4_EXAMINED[r].size < 3) {
        sfx && sfx.fail();
        toast(`先把这条路 3 个线索都看完再决定`);
        buddy && buddy.showBubble('每个线索都点一下哦～', 'think');
        return;
      }
      const fakeCount = ACT4_ROUTES[r].filter(c => !c.real).length;
      if (fakeCount > 0) {
        sfx && sfx.fail();
        toast(`不对！这条路有 ${fakeCount} 个假线索`);
        buddy && buddy.showBubble('黑斗篷人故意留下假线索！换一条', 'sad');
        return;
      }
      // B 通过
      sfx && sfx.success();
      toast('线索都对上了！黑斗篷人果然往这跑了！');
      buddy && buddy.showBubble('就是这条！', 'cheer');
      setTimeout(() => $('#ruin').classList.remove('hidden'), 600);
    });
  });

  $('#ruinBack').addEventListener('click', () => {
    $('#ruin').classList.add('hidden');
  });

  // ---------- 第四幕：烧焦纸四选一 ----------
  $$('#feelChoices .fc-item').forEach(item => {
    item.addEventListener('click', () => {
      const feel = item.dataset.feel;
      const buddy = window.__Buddy;
      const sfx = SFX();
      const fill = $('#heartFill');
      if (item.classList.contains('right')) {
        item.classList.add('chosen');
        fill.style.width = '100%';
        $('#inkBlock').textContent = feel;
        $('#inkBlock').classList.add('reveal');
        sfx && sfx.success();
        toast('纸张自燃，真相浮现！');
        buddy && buddy.showBubble(`就是这个！心里那份${feel}～`, 'cheer');
        setTimeout(() => gainFragment('act4'), 1100);
      } else {
        item.classList.add('shake');
        setTimeout(() => item.classList.remove('shake'), 600);
        fill.style.width = '40%';
        sfx && sfx.fail();
        toast('不对，心里留下的不是这个……');
        buddy && buddy.showBubble('再想想，甜蜜的感觉是？', 'think');
      }
    });
  });

  // ---------- 第五幕：扫描瓶身 → 自动归位（黑客终端风） ----------
  initFormulaScan();
  function initFormulaScan() {
    const slots = () => $$('#formulaSlots .fs-slot');
    const slotOf = (k) => slots().find(s => s.dataset.need === k);

    // ---- 打字机日志 ----
    const LOG_START = Date.now();
    function ts() {
      const s = Math.floor((Date.now() - LOG_START) / 1000);
      return `[${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}]`;
    }
    function termType(text, kind) {
      return new Promise(resolve => {
        const box = $('#termLog');
        if (!box) return resolve();
        // 移除旧光标
        box.querySelectorAll('.tl-caret').forEach(c => c.remove());
        const row = document.createElement('p');
        row.className = 'tl-row';
        const tsSpan = document.createElement('span');
        tsSpan.className = 'tl-ts';
        tsSpan.textContent = ts();
        const body = document.createElement('span');
        if (kind === 'ok') body.className = 'tl-ok';
        else if (kind === 'err') body.className = 'tl-err';
        const caret = document.createElement('span');
        caret.className = 'tl-caret';
        row.appendChild(tsSpan);
        row.appendChild(body);
        row.appendChild(caret);
        box.appendChild(row);
        // 滚动到底
        box.scrollTop = box.scrollHeight;
        // 限制日志条数
        while (box.children.length > 6) box.removeChild(box.firstElementChild);

        let i = 0;
        const speed = 22;
        const tick = () => {
          if (i >= text.length) { resolve(); return; }
          body.textContent += text[i++];
          box.scrollTop = box.scrollHeight;
          setTimeout(tick, speed);
        };
        tick();
      });
    }

    // ---- 进度条 ----
    function setProgress(pct, done) {
      const fill = $('#tpFill'), pctEl = $('#tpPct'), box = $('#termProgress');
      if (fill) fill.style.width = Math.min(100, Math.max(0, pct)) + '%';
      if (pctEl) pctEl.textContent = Math.round(pct) + '%';
      if (box) box.classList.toggle('done', !!done);
    }
    function animateProgress(from, to, duration) {
      return new Promise(resolve => {
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const v = from + (to - from) * t;
          setProgress(v, to >= 100 && t >= 1);
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });
    }

    // ---- 粒子爆炸 ----
    function burstAt(targetEl) {
      if (!targetEl) return;
      const host = document.querySelector('.puzzle-card.terminal .term-body') || targetEl.parentElement;
      if (!host) return;
      const hostRect = host.getBoundingClientRect();
      const rect = targetEl.getBoundingClientRect();
      const cx = rect.left - hostRect.left + rect.width / 2;
      const cy = rect.top - hostRect.top + rect.height / 2;
      const burst = document.createElement('div');
      burst.className = 'fx-burst';
      burst.style.left = cx + 'px';
      burst.style.top = cy + 'px';
      const colors = ['#39ff88', '#ffd44d', '#ff8ab8', '#7ac6ff', '#ffffff'];
      const N = 14;
      for (let i = 0; i < N; i++) {
        const p = document.createElement('i');
        const angle = (Math.PI * 2 * i) / N + Math.random() * 0.4;
        const dist = 42 + Math.random() * 34;
        p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
        p.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
        p.style.color = colors[i % colors.length];
        p.style.background = colors[i % colors.length];
        p.style.animationDelay = (Math.random() * 80) + 'ms';
        p.style.width = p.style.height = (5 + Math.floor(Math.random() * 5)) + 'px';
        burst.appendChild(p);
      }
      // 宿主需要定位
      const cs = getComputedStyle(host);
      if (cs.position === 'static') host.style.position = 'relative';
      host.appendChild(burst);
      setTimeout(() => burst.remove(), 900);
    }

    // 把一块积木放入对应槽（带粒子爆炸）
    function placeBlock(b) {
      if (b.classList.contains('missing') || b.classList.contains('used')) return;
      const target = slotOf(b.dataset.k);
      if (!target) return;
      target.classList.add('filled');
      target.innerHTML = `<b>${b.dataset.k}</b><small>${b.dataset.v}</small>`;
      b.classList.add('used');
      if (SFX()) SFX().click();
      burstAt(target);
      updateFormulaSum();
    }

    // 扫描提交按钮：校验 220 → 打字机日志 + 进度条 + 依次归位 + 粒子
    const scanBtn = $('#scanBtn');
    if (scanBtn) scanBtn.addEventListener('click', async () => {
      const milk = document.querySelector('#blockPool .fb-block[data-k="milk"]');
      const val = parseInt(($('#milkInput').value || '').trim(), 10);
      if (val !== 220) {
        if (SFX()) SFX().fail();
        await termType(`> scan --target=milk_bottle --input=${isNaN(val) ? 'NULL' : val}`);
        await termType(`✗ ERROR: invalid volume. expected 220ml.`, 'err');
        toast('数字不对！再看看 AD 钙奶的瓶子上的 ml 数');
        const buddy = window.__Buddy;
        buddy && buddy.showBubble('提示：常见包装是 ___ml', 'think');
        return;
      }
      // 锁定按钮
      scanBtn.disabled = true;
      scanBtn.textContent = '⏳ 解密中…';
      // 展开日志区
      const _logBox = $('#termLog'); if (_logBox) _logBox.classList.add('active');
      if (SFX()) SFX().whoosh();

      // 日志 1
      await termType('> scan --target=milk_bottle --input=220');
      await termType('> decrypt --key=wahaha30 --payload=AD_calcium');
      // 进度 0 → 35%
      animateProgress(0, 35, 800);

      // 激活 milk
      if (milk) {
        milk.classList.remove('missing');
        milk.dataset.v = '220';
        milk.innerHTML = 'milk<small>220</small>';
      }
      await new Promise(r => setTimeout(r, 500));
      await termType('✓ bottle volume verified: 220ml', 'ok');
      $('#milkHint').innerHTML = '✅ <em>milk</em> = 220 ✓ 守护者正在归位……';

      // 依次归位并推进进度
      const order = ['A', 'D', 'Ca', 'milk'];
      const labels = { A: 'Vitamin_A (idx=2)', D: 'Vitamin_D (idx=4)', Ca: 'Calcium (idx=20)', milk: 'Milk (220ml)' };
      for (let i = 0; i < order.length; i++) {
        const k = order[i];
        await new Promise(r => setTimeout(r, 240));
        const b = document.querySelector(`#blockPool .fb-block[data-k="${k}"]`);
        if (b) placeBlock(b);
        await termType(`+ mount ${labels[k]} → slot#${i + 1}`, 'ok');
        const pct = 35 + (i + 1) * (60 / order.length);
        animateProgress(0, pct, 280);
        setProgress(pct);
      }
      // 收尾
      await new Promise(r => setTimeout(r, 200));
      setProgress(100, true);
      await termType('✓ formula reconstructed. ready to execute.', 'ok');
      if (SFX()) SFX().success();
      $('#milkHint').innerHTML = '🎉 积木已全部归位，点击「运行解密 ▶」完成配方';
      scanBtn.textContent = '✅ 已扫描';
      toast('📷 扫描通过 → 220ml ✓ 自动归位完成！', 1800);
    });
  }
  function updateFormulaSum() {
    const slots = $$('#formulaSlots .fs-slot');
    if (slots.every(s => s.classList.contains('filled'))) {
      $('#formulaSum').textContent = '2 + 4 + 20 + 220 = 246';
      const fr = $('#formulaResult');
      if (fr) { fr.style.display = ''; fr.classList.add('revealed'); }
      if (SFX()) SFX().success();
    }
  }

  // ---------- 第六幕：三问灵魂测试 ----------
  const soulState = { step: 1, answers: [] };
  $$('#soulQuiz .sq-opt').forEach(opt => {
    opt.addEventListener('click', () => {
      const flv = opt.dataset.flv;
      soulState.answers.push(flv);
      if (SFX()) SFX().click();
      const curSlide = opt.closest('.sq-slide');
      curSlide.classList.remove('active');
      const next = soulState.step + 1;
      if (next <= 4) {
        soulState.step = next;
        $('#sqStep').textContent = next;
        const nxt = document.querySelector(`.sq-slide[data-step="${next}"]`);
        if (nxt) nxt.classList.add('active');
      } else {
        // 结果：出现频率最高的口味
        const count = {};
        soulState.answers.forEach(a => { count[a] = (count[a] || 0) + 1; });
        const winner = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
        state.flavor = winner;
        showSoulResult(winner);
      }
    });
  });
  const PERSONA_META = {
    '原味':   { emoji: '🥛', persona: '复古科学家' },
    '草莓':   { emoji: '🍓', persona: '甜系侦探' },
    '蜜桃':   { emoji: '🍑', persona: '街头少年' },
    '胶原蛋白':{ emoji: '💎', persona: '优雅贵妇' },
    '乳酸菌': { emoji: '🫧', persona: '未来航员' },
  };
  function showSoulResult(flv) {
    const meta = PERSONA_META[flv] || PERSONA_META['原味'];
    $('#srEmoji').textContent = meta.emoji;
    $('#srName').textContent = flv;
    $('#srPersona').textContent = meta.persona;
    $('#soulQuiz').classList.add('hidden');
    $('#soulResult').classList.remove('hidden');
    if (SFX()) SFX().success();
  }
  $('#srConfirm').addEventListener('click', () => {
    const buddy = window.__Buddy;
    buddy && buddy.showBubble(`【${state.flavor}】味？我的最爱之一！🎉`, 'cheer');
    if (SFX()) SFX().success();
    setTimeout(() => gainFragment('act6'), 600);
  });

  // ---------- 碎片弹窗关闭 ----------
  $('#fmOk').addEventListener('click', closeFragModal);

  // ---------- 人格渲染 ----------
  function renderPersona() {
    const card = $('#personaCard');
    if (!state.flavor) { card.classList.add('hidden'); return; }
    const p = state.personaByFlavor[state.flavor];
    card.innerHTML =
      `🎊 恭喜你成为 <b>【${p.title}】</b><br/>` +
      `${p.tag} · 可爱暴击 2.7 亿<br/>` +
      `<span style="color:#ffd8b8">本命年代：${p.bg}</span>`;
    card.classList.remove('hidden');
  }

  // ---------- 重新开始 ----------
  $('#btnReplay').addEventListener('click', () => {
    state.fragments = [false, false, false, false, false];
    state.flavor = null;
    $$('.frag-dot').forEach(d => d.classList.remove('got'));
    $$('.gate').forEach(g => g.classList.remove('done'));
    const sp = $('#safePrompt'); sp.style.opacity = ''; sp.style.pointerEvents = '';
    $('#safeNote').classList.add('hidden');
    $('#gatePortal').classList.add('hidden');

    // 第二幕：密码锁
    act2State.wheels = [0, 0, 0, 0];
    act2State.attempts = 0;
    act2State.solved = false;
    renderLock();
    const lockHint = $('#lockHint');
    if (lockHint) { lockHint.textContent = '— 输入 4 位密码 —'; lockHint.classList.remove('show'); }

    // 第三幕：点名册推理
    ACT3_UNLOCKED.clear();
    $$('#clueBoard .clue-item').forEach(it => {
      it.classList.add('locked');
      it.classList.remove('unlocked');
      it.querySelector('.clue-txt').textContent = '???';
    });
    $$('.explore-btn').forEach(b => { b.classList.remove('used'); b.disabled = false; });
    $('#dutySlot').textContent = '＿＿＿';
    $$('#nameChoices .nc-item').forEach(i => i.classList.remove('chosen', 'shake'));

    // 第四幕：3 路线 × 3 线索
    Object.keys(ACT4_EXAMINED).forEach(r => ACT4_EXAMINED[r].clear());
    $$('.rc-clue').forEach(b => b.classList.remove('examined', 'fake', 'real'));
    ['A', 'B', 'C'].forEach(r => {
      const s = document.getElementById('rs-' + r);
      if (s) { s.textContent = '未勘察'; s.classList.remove('done'); }
    });

    // 第四幕：烧焦纸
    $('#ruin').classList.add('hidden');
    $('#inkBlock').textContent = '　　';
    $('#inkBlock').classList.remove('reveal');
    $('#heartFill').style.width = '0%';
    $$('#feelChoices .fc-item').forEach(i => i.classList.remove('chosen', 'shake'));

    // 第五幕：扫描瓶身 → 自动归位
    $$('#formulaSlots .fs-slot').forEach(s => {
      s.classList.remove('filled');
      s.innerHTML = '<span class="fs-k">?</span>';
    });
    $$('#blockPool .fb-block').forEach(b => {
      b.classList.remove('used', 'dragging');
      b.style.transform = '';
    });
    const milkBlk = document.querySelector('#blockPool .fb-block[data-k="milk"]');
    if (milkBlk) {
      milkBlk.classList.add('missing');
      milkBlk.setAttribute('draggable', 'false');
      milkBlk.dataset.v = '?';
      milkBlk.innerHTML = 'milk<small>?</small>';
    }
    const milkHint = $('#milkHint');
    if (milkHint) milkHint.innerHTML = '💡 <em>milk</em> = 娃哈哈 AD 钙奶的瓶身 ml 数 = <b>220</b>';
    const milkInput = $('#milkInput');
    if (milkInput) milkInput.value = '';
    const scanBtn = $('#scanBtn');
    if (scanBtn) { scanBtn.disabled = false; scanBtn.textContent = '📷 提交'; }
    // 重置终端日志 + 进度条
    const logBox = $('#termLog');
    if (logBox) {
      logBox.classList.remove('active');
      logBox.innerHTML = '<p class="tl-row"><span class="tl-ts">[00:00]</span>system ready. awaiting input…<span class="tl-caret"></span></p>';
    }
    const tpFill = $('#tpFill'); if (tpFill) tpFill.style.width = '0%';
    const tpPct = $('#tpPct'); if (tpPct) tpPct.textContent = '0%';
    const tpBox = $('#termProgress'); if (tpBox) tpBox.classList.remove('done');
    document.querySelectorAll('.fx-burst').forEach(b => b.remove());
    const fSum = $('#formulaSum');
    if (fSum) fSum.textContent = '?';
    const fRes = $('#formulaResult');
    if (fRes) { fRes.classList.remove('revealed'); fRes.style.display = 'none'; }

    // 第六幕：灵魂测试
    soulState.step = 1;
    soulState.answers = [];
    $('#sqStep').textContent = '1';
    $$('#soulQuiz .sq-slide').forEach((s, i) => s.classList.toggle('active', i === 0));
    $('#soulQuiz').classList.remove('hidden');
    $('#soulResult').classList.add('hidden');

    // 终章：时光瓶、拼图、信件
    if (window.__Timeline) window.__Timeline.reset();
    if (window.__Puzzle) window.__Puzzle.reset();
    if (window.__Letter) window.__Letter.reset();

    $('#fragCount').textContent = '0';
    $('#personaCard').classList.add('hidden');
    showScene('cover', false);
  });

  // ---------- 海报生成 ----------
  $('#btnPoster').addEventListener('click', generatePoster);

  function generatePoster() {
    const W = 720, H = 1280;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');

    // 1. 卡通纯色底 + 斜纹
    ctx.fillStyle = '#9b5de5';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    for (let i = -H; i < W; i += 40) {
      ctx.fillRect(i, 0, 20, H * 2);
    }

    // 彩色圆点装饰
    const dots = [['#ffd44d', 80, 180], ['#ff8ab8', 640, 120], ['#7ac6ff', 70, 1120], ['#a6e34a', 640, 1150], ['#ff4a6a', 600, 700]];
    dots.forEach(([c, x, y]) => {
      ctx.fillStyle = c;
      ctx.strokeStyle = '#1a0f14';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(x, y, 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // 2. 顶部标签
    drawStickerTag(ctx, W / 2, 120, '娃哈哈 AD 钙奶 · 30 周年', '#fff2d6', '#ff4a6a', 28);

    // 3. 主标题
    ctx.save();
    ctx.translate(W / 2, 280);
    ctx.rotate(-0.035);
    ctx.textAlign = 'center';
    ctx.font = '900 110px "Luckiest Guy","Fredoka","PingFang SC",sans-serif';
    // 描边
    ctx.strokeStyle = '#1a0f14';
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.strokeText('消失的AD配方', 0, 0);
    // 填充
    const mg = ctx.createLinearGradient(0, -60, 0, 60);
    mg.addColorStop(0, '#ffd44d'); mg.addColorStop(1, '#ff8b3c');
    ctx.fillStyle = mg;
    ctx.fillText('消失的AD配方', 0, 0);
    ctx.restore();

    // 副标签
    drawStickerTag(ctx, W / 2, 380, 'The Missing Formula', '#ff8ab8', '#1a0f14', 24);

    // 4. 瓶子
    drawImageFit('assets/props/final-bottle.png', ctx, W / 2 - 180, 420, 360, 440).then(() => {
      // 5. 人格
      const p = state.flavor ? state.personaByFlavor[state.flavor] : null;
      if (p) {
        drawStickerTag(ctx, W / 2, 910, `【${p.title}】`, '#ffd44d', '#1a0f14', 34);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff2d6';
        ctx.font = '700 22px "Fredoka","PingFang SC",sans-serif';
        ctx.strokeStyle = '#1a0f14';
        ctx.lineWidth = 4;
        ctx.strokeText(`${p.tag} · 本命：${p.bg}`, W / 2, 965);
        ctx.fillText(`${p.tag} · 本命：${p.bg}`, W / 2, 965);
      }

      // 6. 碎片
      const got = state.fragments.filter(Boolean).length;
      drawStickerTag(ctx, W / 2, 1010, `记忆碎片 ${got} / 5`, '#7ac6ff', '#1a0f14', 20);

      // 7. Slogan
      ctx.save();
      ctx.translate(W / 2, 1080);
      ctx.rotate(-0.025);
      ctx.textAlign = 'center';
      ctx.font = '900 58px "Luckiest Guy","Fredoka","PingFang SC",sans-serif';
      ctx.strokeStyle = '#1a0f14'; ctx.lineWidth = 10; ctx.lineJoin = 'round';
      ctx.strokeText('陪你酸酸甜甜', 0, 0);
      ctx.fillStyle = '#ffd44d'; ctx.fillText('陪你酸酸甜甜', 0, 0);
      ctx.restore();

      ctx.save();
      ctx.translate(W / 2, 1160);
      ctx.rotate(0.015);
      ctx.textAlign = 'center';
      ctx.font = '900 58px "Luckiest Guy","Fredoka","PingFang SC",sans-serif';
      ctx.strokeStyle = '#1a0f14'; ctx.lineWidth = 10; ctx.lineJoin = 'round';
      ctx.strokeText('懂你可可爱爱', 0, 0);
      ctx.fillStyle = '#ff8ab8'; ctx.fillText('懂你可可爱爱', 0, 0);
      ctx.restore();

      // 8. 底
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff2d6';
      ctx.font = '700 20px "Fredoka","PingFang SC",sans-serif';
      ctx.fillText('— 天选 AD 人 · 2026 —', W / 2, 1240);

      showPoster(canvas.toDataURL('image/png'));
    });
  }

  // 绘制贴纸式标签（圆角矩形+描边+阴影）
  function drawStickerTag(ctx, cx, cy, text, bgColor, textColor, fontSize) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${fontSize}px "Fredoka","PingFang SC",sans-serif`;
    const tw = ctx.measureText(text).width;
    const w = tw + 44, h = fontSize + 28;
    const x = cx - w / 2, y = cy - h / 2;
    const r = h / 2;
    // 阴影
    ctx.fillStyle = '#1a0f14';
    roundRect(ctx, x + 5, y + 5, w, h, r); ctx.fill();
    // 底色
    ctx.fillStyle = bgColor;
    roundRect(ctx, x, y, w, h, r); ctx.fill();
    // 描边
    ctx.strokeStyle = '#1a0f14'; ctx.lineWidth = 5;
    roundRect(ctx, x, y, w, h, r); ctx.stroke();
    // 文字
    ctx.fillStyle = textColor;
    ctx.fillText(text, cx, cy);
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawImageFit(src, ctx, x, y, w, h) {
    return new Promise(resolve => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        // 保持宽高比居中绘制
        const ar = img.width / img.height;
        let dw = w, dh = w / ar;
        if (dh > h) { dh = h; dw = h * ar; }
        ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = src;
    });
  }

  function showPoster(url) {
    let modal = document.getElementById('posterModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'posterModal';
      modal.innerHTML =
        '<img id="posterImg" alt="poster" />' +
        '<p class="poster-tip">长按图片保存到相册 · 或点击下方按钮下载</p>' +
        '<div class="poster-actions">' +
        '<a id="posterDl" class="btn-primary big" download="AD钙奶30周年海报.png">💾 下载海报</a>' +
        '<button id="posterClose" class="btn-ghost">关闭</button>' +
        '</div>';
      document.body.appendChild(modal);
      modal.querySelector('#posterClose').addEventListener('click', () => modal.remove());
    }
    modal.querySelector('#posterImg').src = url;
    modal.querySelector('#posterDl').href = url;
  }

  // ---------- 启动 ----------
  // ---------- 静音按钮 ----------
  const muteBtn = $('#hudMute');
  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      if (!SFX()) return;
      SFX().resume();
      const muted = SFX().toggleMute();
      muteBtn.classList.toggle('muted', muted);
    });
  }

  // ---------- 启动 ----------
  preload();

})();

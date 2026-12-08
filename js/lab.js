/* =========================================================
   韩硕 · 个人主页 —— 实验室升级（15 项微交互与功能）
   复用现有 CSS 变量 / Toast / 事件总线（hs:langchange），不引入第三方库
   ========================================================= */
(function () {
  'use strict';

  var I18N = window.HS_I18N;
  function t(key) { return I18N ? I18N.t(key) : key; }
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isFine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  function showToast(msg) {
    var toast = $('#toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
  }

  /* =======================================================
     5. Web Audio 轻量机械微音效（默认关闭）
     ======================================================= */
  var SOUND_KEY = 'hs_ui_sound';
  var soundOn = false;
  try { soundOn = window.localStorage.getItem(SOUND_KEY) === '1'; } catch (e) { /* ignore */ }

  var actx = null;
  function ensureCtx() {
    if (actx) return actx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { actx = new AC(); } catch (e) { return null; }
    return actx;
  }

  // 约 30 行：合成一声克制的机械微点击（短促方波 + 指数衰减）
  function click(freq, dur, gain) {
    if (!soundOn) return;
    var c = ensureCtx();
    if (!c) return;
    try {
      if (c.state === 'suspended') c.resume();
      var now = c.currentTime;
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq || 880, now);
      osc.frequency.exponentialRampToValueAtTime((freq || 880) * 0.5, now + (dur || 0.04));
      g.gain.setValueAtTime(gain || 0.04, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (dur || 0.04));
      osc.connect(g); g.connect(c.destination);
      osc.start(now); osc.stop(now + (dur || 0.04) + 0.01);
    } catch (e) { /* 音频失败不影响功能 */ }
  }
  var sfx = {
    open: function () { click(980, 0.045, 0.045); },
    close: function () { click(620, 0.05, 0.04); },
    tick: function () { click(1200, 0.03, 0.035); },
    ok: function () { click(1320, 0.05, 0.05); setTimeout(function () { click(1760, 0.05, 0.04); }, 55); }
  };

  function setSound(on) {
    soundOn = !!on;
    try { window.localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0'); } catch (e) { /* ignore */ }
    if (soundOn) sfx.ok();
    return soundOn;
  }
  window.HS_SOUND = {
    toggle: function () { return setSound(!soundOn); },
    play: function (k) { if (sfx[k]) sfx[k](); },
    get on() { return soundOn; }
  };

  /* =======================================================
     1. Preloader 会话记忆 + Replay intro
     ======================================================= */
  var SEEN_KEY = 'hs_loader_seen';
  var loader = $('#loader');
  var loaderFill = $('#loaderFill');
  var loaderNum = $('#loaderNum');

  // 完整重播一次开场（093 → 100 的仪式感）
  function replayIntro() {
    if (!loader) return;
    var DURATION = 900;
    var t0 = performance.now();
    loader.style.display = '';
    loader.classList.remove('is-done');
    document.body.classList.add('is-loading');
    document.body.classList.remove('is-ready');
    (function step() {
      var p = Math.min((performance.now() - t0) / DURATION, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      if (loaderFill) loaderFill.style.transform = 'scaleX(' + eased + ')';
      if (loaderNum) loaderNum.textContent = String(Math.round(eased * 100)).padStart(3, '0');
      if (p < 1) requestAnimationFrame(step);
      else {
        setTimeout(function () {
          loader.classList.add('is-done');
          document.body.classList.remove('is-loading');
          document.body.classList.add('is-ready');
          // 兜底：动画结束后彻底隐藏，避免 fixed 的 loader 拦截滚动与点击
          setTimeout(function () { loader.style.display = 'none'; }, 1200);
        }, 160);
      }
    })();
  }
  window.HS_REPLAY = replayIntro;

  // 会话内二次访问：把已播过的加载动画缩短到 ~0.25s 快速掠过
  (function quickPass() {
    var seen = false;
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === '1';
      window.sessionStorage.setItem(SEEN_KEY, '1');
    } catch (e) { /* ignore */ }
    if (!seen || !loader || reduce) return;
    // 注意：main.js 在 seen 时已用 finishLoad(true) 隐藏了 loader。
    // 这里若把 display 重新打开，fixed 的 loader 会盖住全屏并拦截滚动与点击，
    // 因此只做进度条快闪，不再重新显示 loader 容器。
    var t0 = performance.now();
    var D = 250;
    (function step() {
      var p = Math.min((performance.now() - t0) / D, 1);
      if (loaderFill) loaderFill.style.transform = 'scaleX(' + p + ')';
      if (loaderNum) loaderNum.textContent = String(Math.round(p * 100)).padStart(3, '0');
      if (p < 1) requestAnimationFrame(step);
    })();
  })();

  /* =======================================================
     2. BEIJING 时钟时段微状态
     ======================================================= */
  var heroPhase = $('#heroPhase');
  function phaseKey(h) {
    if (h >= 23 || h < 2) return 'clock.late';       // 23:00–02:00 深夜写代码
    if (h < 6) return 'clock.night';
    if (h < 9) return 'clock.morning';
    if (h < 12) return 'clock.lab';
    if (h < 14) return 'clock.noon';
    if (h < 18) return 'clock.afternoon';
    if (h < 22) return 'clock.evening';
    return 'clock.night';
  }
  function paintPhase() {
    if (!heroPhase) return;
    var h = -1;
    try {
      var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Shanghai', hour: '2-digit', hourCycle: 'h23' });
      h = parseInt(fmt.format(new Date()), 10);
    } catch (e) { h = new Date().getHours(); }
    if (isNaN(h)) h = new Date().getHours();
    heroPhase.textContent = t(phaseKey(h));
  }
  paintPhase();
  setInterval(paintPhase, 60000);

  /* =======================================================
     3. 粒子网络滚动惯性（复用 main.js 的 canvas 绘制）
     通过 CSS 变量向粒子场注入速度脉冲，停止滚动后平滑衰减
     ======================================================= */
  var lastScrollY = window.scrollY || 0;
  var scrollVel = 0;
  var scrollBoost = 0;
  var fieldCanvas = $('#field');
  function onScrollInertia() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var v = y - lastScrollY;
    lastScrollY = y;
    scrollVel = scrollVel * 0.82 + v * 0.18;
    scrollBoost = Math.min(1, Math.abs(scrollVel) / 60);
    if (fieldCanvas) fieldCanvas.style.setProperty('--scroll-boost', scrollBoost.toFixed(3));
  }
  window.addEventListener('scroll', onScrollInertia, { passive: true });
  // 衰减回原本的缓慢漂浮
  (function decay() {
    if (scrollBoost > 0.002) {
      scrollVel *= 0.9;
      scrollBoost = Math.min(1, Math.abs(scrollVel) / 60);
      if (fieldCanvas) fieldCanvas.style.setProperty('--scroll-boost', scrollBoost.toFixed(3));
    } else if (scrollBoost !== 0) {
      scrollBoost = 0;
      if (fieldCanvas) fieldCanvas.style.setProperty('--scroll-boost', '0');
    }
    requestAnimationFrame(decay);
  })();

  /* =======================================================
     4. 追踪光标坐标彩蛋（悬停可点击按钮 / 按住 Shift）
     ======================================================= */
  var xhairCoord = $('#xhairCoord');
  var shiftDown = false;
  var hoveringClickable = false;
  var mouseX = 0, mouseY = 0;

  function paintCoord() {
    if (!xhairCoord) return;
    var show = document.body.classList.contains('track-cursor') && (shiftDown || hoveringClickable);
    xhairCoord.classList.toggle('is-on', show);
    if (show) {
      xhairCoord.textContent = 'X ' + String(Math.round(mouseX)).padStart(3, '0') +
        ' · Y ' + String(Math.round(mouseY)).padStart(3, '0');
      xhairCoord.style.transform = 'translate3d(' + (mouseX + 34) + 'px,' + (mouseY - 26) + 'px,0)';
    }
  }
  if (isFine) {
    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX; mouseY = e.clientY;
      paintCoord();
    }, { passive: true });
    document.addEventListener('mouseover', function (e) {
      var el = e.target.closest ? e.target.closest('a,button,[data-cursor]') : null;
      hoveringClickable = !!el;
      paintCoord();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Shift' && !shiftDown) { shiftDown = true; paintCoord(); }
    });
    document.addEventListener('keyup', function (e) {
      if (e.key === 'Shift') { shiftDown = false; paintCoord(); }
    });
    window.addEventListener('blur', function () { shiftDown = false; paintCoord(); });
  }

  /* =======================================================
     8. Skills ↔ Projects 双向高亮联动
     ======================================================= */
  var LINK_MAP = {
    proj1: '#proj1', proj2: '#proj2', work1: '#work1', work2: '#work2'
  };
  var linkedCard = null;

  function highlight(id, on) {
    var sel = LINK_MAP[id];
    var el = sel && $(sel);
    if (!el) return;
    el.classList.toggle('is-linked', on);
    if (on) linkedCard = el; else if (linkedCard === el) linkedCard = null;
  }

  $$('.chip[data-link]').forEach(function (chip) {
    var id = chip.getAttribute('data-link');
    chip.addEventListener('mouseenter', function () { highlight(id, true); });
    chip.addEventListener('mouseleave', function () { highlight(id, false); });
    chip.addEventListener('focus', function () { highlight(id, true); });
    chip.addEventListener('blur', function () { highlight(id, false); });
    chip.addEventListener('click', function () {
      var el = $(LINK_MAP[id]);
      if (!el) return;
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      // 短暂的电光绿边框脉冲
      el.classList.remove('is-pulse');
      void el.offsetWidth;
      el.classList.add('is-pulse');
      setTimeout(function () { el.classList.remove('is-pulse'); }, 1400);
      if (window.HS_SOUND) window.HS_SOUND.play('tick');
    });
  });

  /* =======================================================
     11. Notes 技术笔记浮层（复用毛玻璃弹窗样式）
     ======================================================= */
  var notesModal = $('#notesModal');
  var notesTitle = $('#notesTitle');
  var notesSteps = $('#notesSteps');
  var NOTES = {
    p1: { title: 'notes.p1h', steps: ['notes.p1s1', 'notes.p1s2', 'notes.p1s3'] },
    p2: { title: 'notes.p2h', steps: ['notes.p2s1', 'notes.p2s2', 'notes.p2s3'] }
  };

  function openModal(m) {
    if (!m) return;
    m.classList.add('is-open');
    m.setAttribute('aria-hidden', 'false');
    if (window.HS_SOUND) window.HS_SOUND.play('open');
  }
  function closeModal(m) {
    if (!m) return;
    m.classList.remove('is-open');
    m.setAttribute('aria-hidden', 'true');
    if (window.HS_SOUND) window.HS_SOUND.play('close');
  }

  function openNotes(which) {
    var cfg = NOTES[which];
    if (!cfg || !notesModal) return;
    notesTitle.textContent = t(cfg.title);
    notesSteps.innerHTML = '';
    cfg.steps.forEach(function (key, i) {
      var li = document.createElement('li');
      li.className = 'notes-step';
      var no = document.createElement('i');
      no.textContent = String(i + 1).padStart(2, '0');
      var body = document.createElement('div');
      var h = document.createElement('b');
      h.textContent = t(key);
      var d = document.createElement('p');
      d.textContent = t(key + 'd');
      body.appendChild(h); body.appendChild(d);
      li.appendChild(no); li.appendChild(body);
      notesSteps.appendChild(li);
    });
    openModal(notesModal);
  }

  $$('[data-notes]').forEach(function (b) {
    b.addEventListener('click', function () { openNotes(b.getAttribute('data-notes')); });
  });
  var notesClose = $('#notesClose'), notesBackdrop = $('#notesBackdrop');
  if (notesClose) notesClose.addEventListener('click', function () { closeModal(notesModal); });
  if (notesBackdrop) notesBackdrop.addEventListener('click', function () { closeModal(notesModal); });

  /* =======================================================
     14. 微信二维码名片弹窗
     ======================================================= */
  var wechatModal = $('#wechatModal');
  var qrImg = $('#qrImg'), qrFallback = $('#qrFallback');
  if (qrImg) {
    qrImg.addEventListener('error', function () {
      qrImg.hidden = true;
      if (qrFallback) qrFallback.hidden = false;
    });
    qrImg.addEventListener('load', function () {
      if (qrFallback) qrFallback.hidden = true;
    });
  }
  function closeWechat() { closeModal(wechatModal); }
  var wechatClose = $('#wechatClose'), wechatBackdrop = $('#wechatBackdrop');
  if (wechatClose) wechatClose.addEventListener('click', closeWechat);
  if (wechatBackdrop) wechatBackdrop.addEventListener('click', closeWechat);
  // WeChat 按钮：复制 + 弹名片（main.js 已负责复制与 Toast）
  $$('[data-copy="hs19856872203"]').forEach(function (b) {
    b.addEventListener('click', function () {
      setTimeout(function () { openModal(wechatModal); }, 120);
    });
  });

  /* =======================================================
     12. Promo reel 媒体弹窗（可配置视频地址）
     ======================================================= */
  var reelModal = $('#reelModal');
  var reelVideo = $('#reelVideo'), reelEmpty = $('#reelEmpty');
  var REEL_SRC = '';   // 填入 MP4 地址即可启用，如 'https://.../reel.mp4'
  function openReel() {
    if (REEL_SRC && reelVideo) {
      reelVideo.src = REEL_SRC;
      reelVideo.hidden = false;
      if (reelEmpty) reelEmpty.hidden = true;
    } else {
      if (reelVideo) reelVideo.hidden = true;
      if (reelEmpty) reelEmpty.hidden = false;
      showToast(t('toast.reelSoon'));
    }
    openModal(reelModal);
  }
  function closeReel() {
    if (reelVideo) { try { reelVideo.pause(); } catch (e) { /* ignore */ } }
    closeModal(reelModal);
  }
  window.HS_REEL = openReel;
  var reelClose = $('#reelClose'), reelBackdrop = $('#reelBackdrop');
  if (reelClose) reelClose.addEventListener('click', closeReel);
  if (reelBackdrop) reelBackdrop.addEventListener('click', closeReel);

  /* ESC 关闭所有弹窗 */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    [notesModal, wechatModal, reelModal].forEach(function (m) {
      if (m && m.classList.contains('is-open')) closeModal(m);
    });
  });

  /* =======================================================
     12. 复制个人简介
     ======================================================= */
  function bioText() {
    var url = 'https://riley.dadaohuifu.cn/';
    var zh = '韩硕（Riley），北京科技大学自动化专业 2026 级本科生，正在导师指导下做双轴视觉追踪研究，并准备 SRTP 项目。\n' + url;
    var en = 'Han Shuo (Riley) — Automation undergraduate at USTB, working on dual-axis visual tracking research with my advisor and preparing my SRTP project.\n' + url;
    var lang = I18N ? I18N.lang : 'en';
    return lang === 'zh' ? zh : en;
  }
  function copyBio() {
    var text = bioText();
    function done() {
      showToast(t('toast.bioCopied'));
      if (window.HS_SOUND) window.HS_SOUND.play('ok');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text, done); });
    } else fallback(text, done);
  }
  function fallback(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); cb(); } catch (e) { showToast(t('toast.copyFail')); }
    document.body.removeChild(ta);
  }
  window.HS_BIO = copyBio;

  /* =======================================================
     13. URL 直达参数
     ======================================================= */
  (function deepLink() {
    var q;
    try { q = new URLSearchParams(window.location.search); } catch (e) { return; }
    var track = q.get('track');
    if (track && track.toLowerCase() === 'pid' && window.HS_TRACK) {
      // 延后一点，确保追踪模块与布局都已就绪
      setTimeout(function () {
        var el = $('#proj2');
        if (el && location.hash !== '#projects') {
          el.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
        window.HS_TRACK.setAlgo('pid');
        window.HS_TRACK.setMode('fig8');
      }, 700);
    }
  })();

  /* =======================================================
     9b. 页脚大字：触屏高亮
     桌面端靠 hover 点亮；触屏没有 hover，改为点按点亮 + 滚到底部自动点亮一次
     ======================================================= */
  (function footerGlow() {
    var nameEl = document.querySelector('.footer-name');
    if (!nameEl) return;
    var litTimer = 0;

    function lit(on) {
      $$('.footer-name span').forEach(function (s) { s.classList.toggle('is-lit', on); });
    }
    function flash(ms) {
      lit(true);
      clearTimeout(litTimer);
      litTimer = setTimeout(function () { lit(false); }, ms || 900);
    }

    // 点按任意一个字母/汉字 → 点亮
    $$('.footer-name span').forEach(function (s) {
      s.addEventListener('click', function () { flash(1100); });
      s.addEventListener('touchstart', function () { flash(1100); }, { passive: true });
    });

    // 滚到页脚可见时自动点亮一次，像金属铭牌亮一下
    var footer = document.querySelector('.footer');
    if (footer && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { flash(1400); io.disconnect(); }
        });
      }, { threshold: 0.5 });
      io.observe(nameEl);
    }
  })();

  /* =======================================================
     语言切换后刷新动态文案
     ======================================================= */
  window.addEventListener('hs:langchange', function () {
    paintPhase();
    if (notesModal && notesModal.classList.contains('is-open')) {
      var open = notesModal.getAttribute('data-open');
      if (open) openNotes(open);
    }
  });

  // 记录当前打开的笔记类型，便于语言切换时重绘
  var _openNotes = openNotes;
  openNotes = function (which) {
    if (notesModal) notesModal.setAttribute('data-open', which);
    _openNotes(which);
  };
})();

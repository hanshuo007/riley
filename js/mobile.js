/* =========================================================
   韩硕 · 个人主页 —— 手机端（< 768px）原生级触控交互
   1) 底部灵动胶囊导航（章节指示 / 目录 / 搜索 / 语言 / 回顶部）
   2) Bottom Sheet 抽屉（拖拽条、遮罩关闭、下滑手势关闭）
   3) 横向划卡（Skills 圆点指示、PROJECT 01 主图滑动切换）
   4) 触控反馈（按压回弹 + 轻震动）、PROJECT 02 画布防冲突锁
   5) 滚动惯性视差（背景粒子速度差漂移）
   桌面端（>= 1024px）不执行任何逻辑
   ========================================================= */
(function () {
  'use strict';

  var mq = window.matchMedia('(max-width: 767px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var I18N = window.HS_I18N;
  function t(key) { return I18N ? I18N.t(key) : key; }

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // 只在手机端运行；桌面端直接退出，零副作用
  function isMobile() { return mq.matches; }
  var booted = false;

  /* ---------------- 轻震动反馈（安卓生效，iOS 静默忽略） ---------------- */
  function buzz(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 10);
    } catch (e) { /* 不支持就算了 */ }
  }

  /* ---------------- 底部胶囊：章节指示 ---------------- */
  var SECTIONS = ['top', 'about', 'work', 'projects', 'skills', 'contact'];
  var dock = $('#dock');
  var dockNo = $('#dockNo');
  var dockLabel = $('#dockLabel');
  var dockIndex = $('#dockIndex');

  function currentSection() {
    var current = 'top';
    for (var i = 0; i < SECTIONS.length; i++) {
      var el = document.getElementById(SECTIONS[i]);
      if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.42) current = SECTIONS[i];
    }
    return current;
  }

  function syncDock() {
    var cur = currentSection();
    var idx = SECTIONS.indexOf(cur);
    if (dockNo) dockNo.textContent = String(idx).padStart(2, '0');
    if (dockLabel) dockLabel.textContent = t('dock.sec.' + cur);
    $$('[data-dock-link]').forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-dock-link') === cur);
    });
  }

  /* ---------------- 底部胶囊：下滚收窄、上滚展开 ---------------- */
  var lastY = window.scrollY || 0;
  var compact = false;
  var footerEl = document.querySelector('.footer');
  function onScrollDock() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var dy = y - lastY;
    if (Math.abs(dy) > 6) {
      // 向下滚 → 收窄；向上滚 → 完整显示
      var next = dy > 0 && y > 120;
      if (next !== compact) {
        compact = next;
        if (dock) dock.classList.toggle('is-compact', compact);
      }
      lastY = y;
    }
    // 滚到页脚区域时把胶囊收到底部之外，绝不遮挡页脚文字
    if (dock && footerEl) {
      var fr = footerEl.getBoundingClientRect();
      var hide = fr.top < window.innerHeight - 40;
      dock.classList.toggle('is-hidden', hide);
    }
    syncDock();
    parallaxTick(y);
  }

  var scrollTicking = false;
  window.addEventListener('scroll', function () {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () { scrollTicking = false; onScrollDock(); });
  }, { passive: true });

  /* ---------------- Bottom Sheet 通用：拖拽条 + 下滑关闭 ---------------- */
  function bindSheet(root, panel, onClose) {
    if (!root || !panel) return;
    var startY = 0, curY = 0, dragging = false;

    function onStart(e) {
      var tp = e.touches ? e.touches[0] : e;
      startY = tp.clientY; curY = startY; dragging = true;
      panel.style.transition = 'none';
    }
    function onMove(e) {
      if (!dragging) return;
      var tp = e.touches ? e.touches[0] : e;
      curY = tp.clientY;
      var d = Math.max(0, curY - startY);
      panel.style.transform = 'translate3d(0,' + d + 'px,0)';
      if (e.cancelable) e.preventDefault();   // 阻止页面跟随滚动
    }
    function onEnd() {
      if (!dragging) return;
      dragging = false;
      panel.style.transition = '';
      var d = curY - startY;
      // 下拉超过 80px 或快速下滑 → 关闭
      if (d > 80 || (d > 30 && (curY - startY) > 0)) { panel.style.transform = ''; onClose(); }
      else panel.style.transform = '';
    }

    panel.addEventListener('touchstart', onStart, { passive: true });
    panel.addEventListener('touchmove', onMove, { passive: false });
    panel.addEventListener('touchend', onEnd);
    panel.addEventListener('touchcancel', onEnd);
  }

  /* ---------------- 章节目录 Sheet ---------------- */
  var sheet = $('#dockSheet');
  var sheetPanel = $('#dockSheetPanel');
  var sheetBackdrop = $('#dockSheetBackdrop');

  function openSheet() {
    if (!sheet) return;
    sheet.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    if (dockIndex) dockIndex.setAttribute('aria-expanded', 'true');
    syncDock();
    buzz(10);
  }
  function closeSheet() {
    if (!sheet) return;
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    if (dockIndex) dockIndex.setAttribute('aria-expanded', 'false');
  }

  if (dockIndex) dockIndex.addEventListener('click', function () {
    if (sheet && sheet.classList.contains('is-open')) closeSheet(); else openSheet();
  });
  if (sheetBackdrop) sheetBackdrop.addEventListener('click', closeSheet);
  bindSheet(sheet, sheetPanel, closeSheet);

  // 目录项点击：先跳转再关闭
  $$('[data-dock-link]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var id = a.getAttribute('data-dock-link');
      var el = document.getElementById(id);
      buzz(10);
      closeSheet();
      if (el) {
        requestAnimationFrame(function () {
          el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        });
      }
    });
  });

  /* ---------------- 胶囊：搜索 / 命令 ---------------- */
  var dockSearch = $('#dockSearch');
  var cmd = $('#cmd');
  if (dockSearch) dockSearch.addEventListener('click', function () {
    buzz(10);
    // 复用现有命令面板（main.js 已把它挂到 body 最外层）
    var cmdOpen = $('#cmdOpen');
    if (cmdOpen) cmdOpen.click();
  });

  // 命令面板的拖拽条：下滑关闭
  var cmdPanel = cmd && cmd.querySelector('.cmd-panel');
  bindSheet(cmd, cmdPanel, function () {
    if (cmd) {
      cmd.classList.remove('is-open');
      cmd.setAttribute('aria-hidden', 'true');
      var input = $('#cmdInput');
      if (input) input.blur();
    }
  });
  var cmdGrab = $('#cmdGrab');
  if (cmdGrab) cmdGrab.addEventListener('click', function () {
    if (cmd) {
      cmd.classList.remove('is-open');
      cmd.setAttribute('aria-hidden', 'true');
      var input = $('#cmdInput');
      if (input) input.blur();
    }
  });

  // 输入框聚焦时把面板顶到可视区域，避免被虚拟键盘顶出屏幕
  var cmdInput = $('#cmdInput');
  if (cmdInput) {
    cmdInput.addEventListener('focus', function () {
      setTimeout(function () {
        if (cmdPanel && cmdPanel.scrollIntoView) {
          cmdPanel.scrollIntoView({ block: 'end', behavior: 'auto' });
        }
      }, 260);
    });
  }

  /* ---------------- 胶囊：语言切换 / 回顶部 ---------------- */
  var dockLang = $('#dockLang');
  if (dockLang) dockLang.addEventListener('click', function (e) {
    e.preventDefault();
    buzz(10);
    if (I18N) I18N.toggle();
  });

  var dockTop = $('#dockTop');
  if (dockTop) dockTop.addEventListener('click', function () {
    buzz(10);
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  window.addEventListener('hs:langchange', function () {
    syncDock();
    var lockBtn = $('#trackingLock');
    if (lockBtn) {
      var on = lockBtn.getAttribute('aria-pressed') === 'true';
      var span = lockBtn.querySelector('span');
      if (span) span.textContent = t(on ? 'sim.unlock' : 'sim.lock');
    }
  });

  /* ---------------- Skills 横向划卡：圆点进度 ---------------- */
  var skills = $('.skills');
  var dots = $$('#skillsDots i');
  if (skills && dots.length) {
    var syncDots = function () {
      var cards = $$('.skill-card', skills);
      if (!cards.length) return;
      var center = skills.scrollLeft + skills.clientWidth / 2;
      var best = 0, bestD = Infinity;
      cards.forEach(function (c, i) {
        var cc = c.offsetLeft + c.offsetWidth / 2;
        var d = Math.abs(cc - center);
        if (d < bestD) { bestD = d; best = i; }
      });
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === best); });
    };
    skills.addEventListener('scroll', function () {
      requestAnimationFrame(syncDots);
    }, { passive: true });
    syncDots();
    // 圆点可点击直达
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () {
        var cards = $$('.skill-card', skills);
        if (cards[i]) cards[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      });
    });
  }

  /* ---------------- PROJECT 01：主预览图左右滑动切换 ---------------- */
  var projMain = $('#projMain');
  var projStage = projMain && projMain.closest('.proj-stage');
  var thumbs = $$('.proj-thumb');
  if (projStage && thumbs.length > 1) {
    var sx = 0, sy = 0, tracking = false;
    projStage.addEventListener('touchstart', function (e) {
      var tp = e.touches[0];
      sx = tp.clientX; sy = tp.clientY; tracking = true;
    }, { passive: true });
    projStage.addEventListener('touchend', function (e) {
      if (!tracking) return;
      tracking = false;
      var tp = e.changedTouches[0];
      var dx = tp.clientX - sx, dy = tp.clientY - sy;
      // 横向滑动明显大于纵向 → 切换图片，不干扰上下滚动
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      var cur = thumbs.findIndex(function (b) { return b.classList.contains('is-on'); });
      if (cur < 0) cur = 0;
      var next = dx < 0 ? cur + 1 : cur - 1;
      if (next < 0) next = 0;
      if (next > thumbs.length - 1) next = thumbs.length - 1;
      if (next === cur) return;
      thumbs[next].click();
      buzz(10);
    }, { passive: true });
  }

  /* ---------------- PROJECT 02：画布防冲突锁 ---------------- */
  var pad = $('#tracking-pad');
  var lockBtn = $('#trackingLock');
  var consoleEl = pad && pad.closest('.tracking-console');
  var locked = false;

  function setLocked(on) {
    locked = !!on;
    if (lockBtn) {
      lockBtn.setAttribute('aria-pressed', locked ? 'true' : 'false');
      var span = lockBtn.querySelector('span');
      if (span) span.textContent = t(locked ? 'sim.unlock' : 'sim.lock');
    }
    if (consoleEl) consoleEl.classList.toggle('is-locked', locked);
    if (pad) pad.style.touchAction = locked ? 'none' : 'pan-y';
  }

  if (lockBtn && pad) {
    lockBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      setLocked(!locked);
      buzz(10);
    });

    // 锁定后：手指拖动实时移动蓝色 Target
    var drag = false;
    function place(tp) {
      var plane = pad.querySelector('.tracking-grid');
      if (!plane) return;
      var r = plane.getBoundingClientRect();
      if (!r.width || !r.height) return;
      if (window.HS_TRACK && window.HS_TRACK.setTarget) {
        window.HS_TRACK.setTarget((tp.clientX - r.left) * 100 / r.width, (tp.clientY - r.top) * 100 / r.height);
      }
    }
    pad.addEventListener('touchstart', function (e) {
      if (!locked) return;               // 未锁定：放行，让页面正常滚动
      drag = true;
      if (window.HS_TRACK) window.HS_TRACK.setMode('manual');
      place(e.touches[0]);
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    pad.addEventListener('touchmove', function (e) {
      if (!locked || !drag) return;
      place(e.touches[0]);
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    pad.addEventListener('touchend', function () { drag = false; });

    // 未锁定时点击画布 → 自动锁定并放置 Target（符合"点击画布即可拖动"）
    pad.addEventListener('click', function (e) {
      if (locked) return;
      // 只有真实指针点击才锁定，键盘触发不处理
      if (!e.detail) return;
      setLocked(true);
      buzz(10);
    });

    setLocked(false);
  }

  /* ---------------- 关键动作轻震动 ---------------- */
  $$('[data-copy]').forEach(function (el) {
    el.addEventListener('click', function () { buzz(10); });
  });
  $$('[data-track-mode],[data-track-algo]').forEach(function (el) {
    el.addEventListener('click', function () { buzz(10); });
  });
  $$('.proj-thumb').forEach(function (el) {
    el.addEventListener('click', function () { buzz(10); });
  });

  /* ---------------- 滚动惯性视差：背景粒子速度差漂移 ---------------- */
  var bg = document.querySelector('.bg');
  var lastScroll = window.scrollY || 0;
  var vel = 0;
  var shift = 0;

  function parallaxTick(y) {
    if (reduce || !bg) return;
    var v = y - lastScroll;
    lastScroll = y;
    vel = vel * 0.8 + v * 0.2;          // 惯性平滑
    shift = shift * 0.86 + vel * 0.5;    // 速度差 → 位移
    // 限制幅度，避免背景跳动
    shift = Math.max(-46, Math.min(46, shift));
    bg.style.transform = 'translate3d(0,' + (-shift) + 'px,0) scale(1.06)';
  }
  if (reduce && bg) bg.style.transform = '';

  syncDock();

  /* ---------------- 启动 ---------------- */
  function boot() {
    syncDock();
    setLocked(false);
  }

  // 手机端立即启动；桌面端不执行任何逻辑。
  // 视口在运行中从桌面缩到手机时再初始化。
  if (isMobile()) {
    booted = true;
    boot();
  } else {
    var onChange = function () {
      if (isMobile() && !booted) { booted = true; boot(); }
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }
})();
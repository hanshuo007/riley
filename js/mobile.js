/* =========================================================
   韩硕 · 个人主页 —— 手机端（< 768px）原生级触控交互
   1) 底部灵动胶囊导航（章节指示 / 目录 / 搜索 / 语言 / 回顶部）
   2) Bottom Sheet 抽屉（拖拽条、遮罩关闭、下滑手势关闭）
   3) 横向划卡（Skills 圆点指示、PROJECT 01 主图滑动切换）
   4) 触控反馈（按压回弹 + 轻震动）、PROJECT 02 画布防冲突锁
   5) 滚动惯性视差（背景粒子速度差漂移）
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var I18N = window.HS_I18N;
  function t(key) { return I18N ? I18N.t(key) : key; }

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------- 轻震动反馈（安卓生效，iOS 静默忽略） ---------------- */
  function buzz(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 10);
    } catch (e) { /* 不支持就算了 */ }
  }

  // 章节顺序和胶囊进度由 main.js 与桌面导航同步更新。
  var dockIndex = $('#dockIndex');
  var scrollTicking = false;
  window.addEventListener('scroll', function () {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () { scrollTicking = false; parallaxTick(window.scrollY || 0); });
  }, { passive: true });

  /* ---------------- Bottom Sheet 通用：拖拽条 + 下滑关闭 ---------------- */
  function bindSheet(root, panel, onClose) {
    if (!root || !panel) return;
    var startY = 0, curY = 0, dragging = false;

    function onStart(e) {
      if (e.target.closest('.cmd-list, .cmd-input')) return;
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
  $('#dockSheetGrab').addEventListener('click', closeSheet);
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
        if (cmd.classList.contains('is-open') && cmdPanel && cmdPanel.scrollIntoView) {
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
    var lockBtn = $('#trackingLock');
    if (lockBtn) {
      var on = lockBtn.getAttribute('aria-pressed') === 'true';
      lockBtn.setAttribute('aria-label', t(on ? 'sim.unlock' : 'sim.lock'));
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
  var dialog = $('#simDialog');
  var tip = $('#simTip');
  var locked = false;

  function updateTip() {
    var key = dialog.open ? 'sim.drag' : (locked ? 'sim.lockOn' : 'sim.tap');
    tip.dataset.i18n = key;
    tip.textContent = t(key);
  }

  function setLocked(on) {
    locked = !!on;
    if (lockBtn) {
      lockBtn.setAttribute('aria-pressed', locked ? 'true' : 'false');
      lockBtn.setAttribute('aria-label', t(locked ? 'sim.unlock' : 'sim.lock'));
      var span = lockBtn.querySelector('span');
      if (span) span.textContent = t(locked ? 'sim.unlock' : 'sim.lock');
    }
    if (consoleEl) consoleEl.classList.toggle('is-locked', locked);
    updateTip();
  }

  if (window.HS_TRACK) window.HS_TRACK.setLocked = setLocked;
  function challenging() { return window.HS_TRACK && window.HS_TRACK.mode === 'challenge'; }

  if (lockBtn && pad) {
    lockBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      setLocked(!locked);
      buzz(10);
    });

    // 轻点后恢复连续拖动。未锁定时，空白处的纵向手势仍交给页面。
    pad.addEventListener('click', function (e) {
      if (locked || dialog.open || challenging() || !e.detail) return;
      var touch = e.pointerType ? e.pointerType === 'touch' : matchMedia('(pointer:coarse)').matches;
      if (touch) setLocked(true);
    });

    // 直接按住蓝点也能拖动，全屏无需改变页面内的锁定状态。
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
      if (challenging() || e.touches.length !== 1) return;
      if (!dialog.open && !locked) {
        if (!e.target.closest('.tracking-target')) return;
        setLocked(true);
      }
      drag = true;
      if (window.HS_TRACK) window.HS_TRACK.setMode('manual');
      place(e.touches[0]);
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    pad.addEventListener('touchmove', function (e) {
      if (challenging() || !drag || e.touches.length !== 1) return;
      place(e.touches[0]);
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    pad.addEventListener('touchend', function () { drag = false; });

    pad.addEventListener('touchcancel', function () { drag = false; });
    setLocked(false);
  }

  /* 同一个模拟器在卡片和全屏之间移动，保留轨迹、参数和挑战进度。 */
  var advanced = $('#simAdvanced');
  var expand = $('#simExpand');
  var panelAnimation;
  advanced.addEventListener('click', function () {
    var controls = $('.tracking-controls', consoleEl);
    var height = controls.offsetHeight;
    var open = consoleEl.classList.toggle('is-advanced');
    if (!reduce && controls.animate) {
      if (panelAnimation) panelAnimation.cancel();
      panelAnimation = controls.animate([{ height: height + 'px' }, { height: controls.offsetHeight + 'px' }],
        { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' });
    }
    advanced.setAttribute('aria-expanded', String(open));
    buzz(8);
  });

  function labelExpand(full) {
    var key = full ? 'sim.close' : 'sim.expand';
    var label = $('span', expand);
    label.dataset.i18n = key;
    label.textContent = t(key);
  }
  if (dialog.showModal) {
    var quickPlay = $('#quickPlay');
    var spacer = document.createElement('div');
    var opener;
    quickPlay.hidden = false;
    function openConsole(button) {
      opener = button;
      spacer.style.height = consoleEl.offsetHeight + 'px';
      consoleEl.replaceWith(spacer);
      dialog.appendChild(consoleEl);
      labelExpand(true);
      document.documentElement.classList.add('sim-open');
      dialog.showModal();
      updateTip();
      dialog.scrollTop = 0;
      expand.focus({ preventScroll: true });
    }
    // 过渡只捕捉追踪台。真实画布始终使用最终尺寸，坐标、误差和触摸区域不参与缩放。
    var swapping = false;
    function transitionConsole(change) {
      if (swapping) return;
      if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        change();
        return;
      }
      swapping = true;
      document.documentElement.classList.add('sim-swapping');
      var transition = document.startViewTransition(change);
      transition.finished.finally(function () {
        document.documentElement.classList.remove('sim-swapping');
        swapping = false;
      });
    }
    function restoreConsole() {
      if (dialog.open || !spacer.isConnected) return;
      if (opener === quickPlay && challenging()) window.HS_TRACK.setMode('manual');
      spacer.replaceWith(consoleEl);
      document.documentElement.classList.remove('sim-open');
      labelExpand(false);
      updateTip();
      opener.focus({ preventScroll: true });
    }
    function closeConsole() {
      transitionConsole(function () {
        dialog.close();
        restoreConsole();
      });
    }
    quickPlay.addEventListener('click', function () {
      transitionConsole(function () {
        openConsole(quickPlay);
        if (!challenging()) window.HS_TRACK.play();
      });
    });
    $('#challengeExit').addEventListener('click', function () {
      if (dialog.open && opener === quickPlay) closeConsole();
    });
    expand.addEventListener('click', function () {
      if (dialog.open) closeConsole();
      else transitionConsole(function () { openConsole(expand); });
    });
    dialog.addEventListener('cancel', function (e) {
      if (!e.cancelable) return;
      e.preventDefault();
      closeConsole();
    });
    dialog.addEventListener('close', restoreConsole);
  } else {
    expand.hidden = true;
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
})();

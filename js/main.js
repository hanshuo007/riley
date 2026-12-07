/* =========================================================
   韩硕 · 个人主页 —— 交互脚本
   ========================================================= */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var isFine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------------- 双语 ---------------- */
  var I18N = window.HS_I18N;
  function t(key) { return I18N ? I18N.t(key) : key; }
  // 先按当前语言把文案铺好，后面的拆分 / 乱码 / 打字机才能拿到正确文本
  if (I18N) I18N.apply();

  /* ---------------- 加载层 ---------------- */
  var loader = $('#loader');
  var fill = $('#loaderFill');
  var num = $('#loaderNum');
  var loaded = false;

  // 同一会话只播一次开屏；减少动效时直接跳过
  var SEEN_KEY = 'hs_loader_seen';
  var seen = false;
  try {
    seen = window.sessionStorage.getItem(SEEN_KEY) === '1';
    window.sessionStorage.setItem(SEEN_KEY, '1');
  } catch (e) { /* 隐私模式下 sessionStorage 不可用，忽略 */ }
  var skipLoader = reduce || seen;

  function finishLoad(instant) {
    if (loaded) return;
    loaded = true;
    if (fill) fill.style.transform = 'scaleX(1)';
    if (num) num.textContent = '100';
    if (loader) {
      if (instant) loader.style.display = 'none';
      else loader.classList.add('is-done');
    }
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
    if (instant) document.body.classList.add('hero-settled');
    if (!reduce) startTypewriter();
    else { var tw = $('#typewriter'); if (tw) tw.textContent = tw.textContent.trim(); }
    if (!instant) setTimeout(function () { document.body.classList.add('hero-settled'); }, 1700);
  }

  if (skipLoader) {
    finishLoad(true);
  } else {
    var t0 = performance.now();
    var DURATION = 900;
    (function step() {
      if (loaded) return;
      var p = clamp((performance.now() - t0) / DURATION, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      if (fill) fill.style.transform = 'scaleX(' + eased + ')';
      if (num) num.textContent = String(Math.round(eased * 100)).padStart(3, '0');
      if (p < 1) requestAnimationFrame(step);
      else setTimeout(function () { finishLoad(false); }, 160);
    })();
    // 兜底：标签页在后台被节流时也必须揭开
    setTimeout(function () { finishLoad(false); }, 2600);
  }

  /* ---------------- 时钟 ---------------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  function tickClock() {
    var d = new Date();
    var s = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    var c = $('#clock'); if (c) c.textContent = s;
    var h = $('#heroClock'); if (h) h.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  tickClock();
  setInterval(tickClock, 1000);
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* ---------------- 打字机 ---------------- */
  function startTypewriter() {
    var el = $('#typewriter');
    if (!el) return;
    var text = el.textContent.trim();
    el.textContent = '';
    var i = 0;
    (function step() {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        i++;
        setTimeout(step, 90);
      }
    })();
  }

  /* ---------------- 自定义光标 ---------------- */
  var cursor = $('#cursor');
  var dot = $('#cursorDot');
  var ring = $('#cursorRing');
  var label = $('#cursorLabel');
  var mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  var ringPos = { x: mouse.x, y: mouse.y };
  var dotPos = { x: mouse.x, y: mouse.y };

  if (isFine && cursor) {
    document.body.classList.add('cursor-ready');
    window.addEventListener('mousemove', function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY;
    }, { passive: true });

    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('a,button,.note,[data-cursor]');
      if (!t) { cursor.classList.remove('is-hover', 'has-label'); return; }
      cursor.classList.add('is-hover');
      var txt = t.getAttribute('data-cursor');
      if (txt) { label.textContent = txt; cursor.classList.add('has-label'); }
      else { cursor.classList.remove('has-label'); }
    });
    document.addEventListener('mousedown', function () { cursor.classList.add('is-down'); });
    document.addEventListener('mouseup', function () { cursor.classList.remove('is-down'); });

    (function renderCursor() {
      dotPos.x = lerp(dotPos.x, mouse.x, 0.5);
      dotPos.y = lerp(dotPos.y, mouse.y, 0.5);
      ringPos.x = lerp(ringPos.x, mouse.x, 0.16);
      ringPos.y = lerp(ringPos.y, mouse.y, 0.16);
      dot.style.transform = 'translate3d(' + dotPos.x + 'px,' + dotPos.y + 'px,0)';
      ring.style.transform = 'translate3d(' + ringPos.x + 'px,' + ringPos.y + 'px,0)';
      label.style.setProperty('--lx', ringPos.x + 'px');
      label.style.setProperty('--ly', ringPos.y + 'px');
      requestAnimationFrame(renderCursor);
    })();
  }

  /* ---------------- 磁吸按钮 ---------------- */
  if (isFine && !reduce) {
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.28;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.34;
        el.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------------- 卡片聚光 ---------------- */
  $$('[data-spot]').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------------- 文字乱码（scramble） ---------------- */
  var GLYPHS = '!<>-_\\/[]{}—=+*^?#01';
  function scramble(el, finalText) {
    var orig = finalText || el.textContent;
    var iter = 0;
    clearInterval(el._sc);
    el._sc = setInterval(function () {
      el.textContent = orig.split('').map(function (ch, i) {
        if (ch === ' ') return ' ';
        if (i < iter) return orig[i];
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }).join('');
      iter += 1 / 2;
      if (iter >= orig.length) { clearInterval(el._sc); el.textContent = orig; }
    }, 26);
  }
  $$('[data-scramble]').forEach(function (el) {
    var target = el.querySelector('span') || el;
    // 每次悬停都重新读取文本，语言切换后无需重新绑定
    el.addEventListener('mouseenter', function () { scramble(target, target.textContent); });
  });

  /* ---------------- 逐词点亮（关于段落） ---------------- */
  function splitText(el) {
    var frag = document.createDocumentFragment();
    Array.prototype.forEach.call(el.childNodes, function (node) {
      if (node.nodeType === 3) {
        var parts = node.textContent.split(/(\s+)/);
        parts.forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span');
          s.className = 'w'; s.textContent = p;
          frag.appendChild(s);
        });
      } else {
        frag.appendChild(node.cloneNode(true));
      }
    });
    el.innerHTML = '';
    el.appendChild(frag);
  }
  $$('[data-split]').forEach(splitText);
  // 语言切换后文案被整体替换，需要重新拆词
  function resplit() { $$('[data-split]').forEach(splitText); }
  function lightText() {
    $$('[data-split]').forEach(function (el) {
      var r = el.getBoundingClientRect();
      var start = innerHeight * 0.86;
      var end = innerHeight * 0.24;
      var p = clamp((start - r.top) / (start - end), 0, 1);
      var words = $$('.w', el);
      var lit = Math.round(p * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < lit); });
    });
  }

  /* ---------------- 滚动揭示 ---------------- */
  $$('.section-head, .about-side, .tl-item, .proj, .skill-card, .note, .contact-big, .mail-btn, .contact-links, .contact-note, .skills-note, .footer-name, .footer-meta')
    .forEach(function (el, i) { el.setAttribute('data-reveal', ''); el.style.transitionDelay = ((i % 4) * 60) + 'ms'; });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal]').forEach(function (el) { io.observe(el); });

  /* ---------------- 导航 / 进度轨 / 时间线 ---------------- */
  var nav = $('#nav');
  var railFill = $('#railFill');
  var tlFill = $('#timelineFill');
  var timeline = $('#timeline');
  var sections = ['top', 'about', 'work', 'projects', 'skills', 'contact'];
  var railItems = $$('.rail-item');
  var navLinks = $$('.nav-links a');

  function onScroll() {
    var sy = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle('is-scrolled', sy > 40);

    var docH = document.documentElement.scrollHeight - innerHeight;
    var p = docH > 0 ? clamp(sy / docH, 0, 1) : 0;
    if (railFill) railFill.style.transform = 'scaleY(' + p + ')';

    // 当前章节
    var current = 'top';
    sections.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= innerHeight * 0.42) current = id;
    });
    railItems.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-rail') === current); });
    navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + current); });

    // 时间线填充
    if (timeline && tlFill) {
      var r = timeline.getBoundingClientRect();
      var tp = clamp((innerHeight * 0.72 - r.top) / r.height, 0, 1);
      tlFill.style.transform = 'scaleY(' + tp + ')';
    }
    lightText();
  }
  var ticking = false;
  function requestScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; onScroll(); });
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  onScroll();
  /* ---------------- 移动菜单 ---------------- */
  var burger = $('#burger');
  var menu = $('#menu');
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    if (burger) { burger.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('.menu-links a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
  }

  /* ---------------- 粒子场（背景 canvas） ---------------- */
  var canvas = $('#field');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pts = [];
    var fx = -9999, fy = -9999;

    function resize() {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(clamp((W * H) / 15000, 40, 110));
      pts = [];
      for (var i = 0; i < count; i++) {
        pts.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() * 1.3 + 0.5
        });
      }
    }
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('mousemove', function (e) { fx = e.clientX; fy = e.clientY; }, { passive: true });
    window.addEventListener('mouseleave', function () { fx = -9999; fy = -9999; });

    function drawFrame() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

        var dx = fx - p.x, dy = fy - p.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var near = dist < 190;

        ctx.beginPath();
        ctx.arc(p.x, p.y, near ? p.r + 1 : p.r, 0, Math.PI * 2);
        ctx.fillStyle = near ? 'rgba(212,255,90,.85)' : 'rgba(255,255,255,.2)';
        ctx.fill();

        // 与鼠标连线
        if (near) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y); ctx.lineTo(fx, fy);
          ctx.strokeStyle = 'rgba(212,255,90,' + (0.16 * (1 - dist / 190)) + ')';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        // 点与点连线
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j];
          var ex = p.x - q.x, ey = p.y - q.y;
          var d2 = ex * ex + ey * ey;
          if (d2 < 13000) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.06 * (1 - d2 / 13000)) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    }

    // 页面不可见时暂停 rAF 循环，回到前台再恢复
    var rafId = null;
    function loop() {
      drawFrame();
      rafId = requestAnimationFrame(loop);
    }
    function start() {
      if (rafId !== null || document.hidden) return;
      rafId = requestAnimationFrame(loop);
    }
    function stop() {
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });

    if (reduce) {
      drawFrame();                 // 减少动效：只静态绘制一帧
      window.addEventListener('resize', function () { resize(); drawFrame(); });
    } else {
      start();
    }
  }

  /* ---------------- 项目截图切换 ---------------- */
  var projMain = $('#projMain');
  var projStage = projMain && projMain.closest('.proj-stage');
  $$('.proj-thumb').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!projMain || btn.classList.contains('is-on')) return;
      var src = btn.getAttribute('data-src');
      var altKey = btn.getAttribute('data-alt-key');
      var alt = altKey ? t(altKey) : (btn.getAttribute('data-alt') || '');
      $$('.proj-thumb').forEach(function (b) { b.classList.toggle('is-on', b === btn); });
      if (projStage) projStage.classList.add('is-swapping');
      setTimeout(function () {
        projMain.src = src;
        projMain.alt = alt;
        if (projStage) projStage.classList.remove('is-swapping');
      }, 180);
    });
  });

  /* ---------------- Toast ---------------- */
  var toast = $('#toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
  }

  /* ---------------- 复制（邮箱 / 微信） ---------------- */
  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text, done); });
    } else { fallback(text, done); }
  }
  var copyBtn = $('#copyMail');
  $$('[data-copy]').forEach(function (el) {
    el.addEventListener('click', function () {
      var text = el.getAttribute('data-copy');
      copyText(text, function () { showToast(t('toast.copied') + text); });
    });
  });
  function fallback(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); cb(); } catch (e) { showToast(t('toast.copyFail')); }
    document.body.removeChild(ta);
  }

  /* ---------------- 命令面板 ---------------- */
  var cmd = $('#cmd');
  var cmdInput = $('#cmdInput');
  var cmdList = $('#cmdList');
  var cmdOpen = $('#cmdOpen');
  var cmdBackdrop = $('#cmdBackdrop');
  var sel = 0;
  var items = [];

  // 兜底：确保面板挂载在 body 最外层，且是最后一个子节点，
  // 避免祖先容器的 transform / filter / opacity / 局部 z-index 形成受限层叠上下文
  if (cmd && cmd.parentNode !== document.body) document.body.appendChild(cmd);
  else if (cmd) document.body.appendChild(cmd);

  var ICO = {
    cmd: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9V6.5A2.5 2.5 0 1 0 6.5 9H9zM15 9V6.5A2.5 2.5 0 1 1 17.5 9H15zM9 15v2.5A2.5 2.5 0 1 1 6.5 15H9zM15 15v2.5a2.5 2.5 0 1 0 2.5-2.5H15z"/><rect x="9" y="9" width="6" height="6"/></svg>',
    out: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
    up: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>'
  };

  // 命令列表随语言重建
  var COMMANDS = [];
  function buildCommands() {
    COMMANDS = [
      { icon: '01', label: t('cmd.goAbout'), sub: t('nav.about'), act: function () { go('#about'); } },
      { icon: '02', label: t('cmd.goWork'), sub: t('nav.work'), act: function () { go('#work'); } },
      { icon: '03', label: t('cmd.goProjects'), sub: t('nav.projects'), act: function () { go('#projects'); } },
      { icon: '04', label: t('cmd.goSkills'), sub: t('nav.skills'), act: function () { go('#skills'); } },
      { icon: '05', label: t('cmd.goContact'), sub: t('nav.contact'), act: function () { go('#contact'); } },
      { icon: ICO.cmd, label: t('cmd.copyMail'), sub: t('cmd.copyMailSub'), act: function () { if (copyBtn) copyBtn.click(); } },
      { icon: ICO.cmd, label: t('cmd.copyWechat'), sub: t('cmd.copyWechatSub'), act: function () { copyText('hs19856872203', function () { showToast(t('toast.copied') + 'hs19856872203'); }); } },
      { icon: ICO.out, label: t('cmd.openGithub'), sub: 'GitHub', act: function () { window.open('https://github.com/hanshuo007', '_blank', 'noopener'); } },
      { icon: ICO.out, label: t('cmd.openProj'), sub: t('cmd.openProjSub'), act: function () { window.open('https://dadaohuifu.cn', '_blank', 'noopener'); } },
      { icon: ICO.up, label: t('cmd.top'), sub: t('cmd.topSub'), act: function () { go('#top'); } },
      { icon: '文', label: t('cmd.lang'), sub: t('cmd.langSub'), act: function () { if (I18N) I18N.toggle(); } }
    ];
  }
  buildCommands();

  function go(hash) {
    var el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function isCmdOpen() { return !!cmd && cmd.classList.contains('is-open'); }

  function renderCmd(q) {
    var list = COMMANDS.filter(function (c) {
      return !q || c.label.toLowerCase().indexOf(q.toLowerCase()) > -1 || c.sub.indexOf(q) > -1;
    });
    items = list;
    sel = 0;
    cmdList.innerHTML = '';
    if (!list.length) {
      var empty = document.createElement('li');
      empty.className = 'cmd-empty';
      empty.textContent = t('cmd.empty');
      cmdList.appendChild(empty);
      return;
    }
    list.forEach(function (c, i) {
      var li = document.createElement('li');
      li.className = 'cmd-item' + (i === sel ? ' is-sel' : '');
      li.setAttribute('role', 'option');
      li.innerHTML = '<span class="ci-icon"></span><span class="ci-label"></span><span class="ci-sub"></span>';
      var iconEl = li.querySelector('.ci-icon');
      if (c.icon.indexOf('<svg') === 0) iconEl.innerHTML = c.icon;   // 固定字符串，安全
      else iconEl.textContent = c.icon;
      li.querySelector('.ci-label').textContent = c.label;
      li.querySelector('.ci-sub').textContent = c.sub;
      li.addEventListener('click', function (e) { e.preventDefault(); runCmd(i); });
      li.addEventListener('mouseenter', function () { setSel(i); });
      cmdList.appendChild(li);
    });
  }

  function setSel(i) {
    sel = i;
    var els = $$('.cmd-item', cmdList);
    els.forEach(function (el, idx) {
      el.classList.toggle('is-sel', idx === sel);
      el.setAttribute('aria-selected', idx === sel ? 'true' : 'false');
    });
    if (els[sel] && els[sel].scrollIntoView) els[sel].scrollIntoView({ block: 'nearest' });
  }

  // 先执行跳转/动作，再关闭面板（避免关闭动作打断平滑滚动）
  function runCmd(i) {
    var c = items[i];
    if (!c) return;
    try { c.act(); } finally { closeCmd(); }
  }

  function openCmd() {
    if (!cmd) return;
    cmd.classList.add('is-open');
    cmd.setAttribute('aria-hidden', 'false');
    if (cmdInput) cmdInput.value = '';
    renderCmd('');
    if (cmdInput) {
      requestAnimationFrame(function () {
        try { cmdInput.focus({ preventScroll: true }); } catch (e) { cmdInput.focus(); }
      });
    }
  }

  function closeCmd() {
    if (!cmd) return;
    cmd.classList.remove('is-open');
    cmd.setAttribute('aria-hidden', 'true');
    if (cmdInput) cmdInput.blur();
  }

  function toggleCmd() { isCmdOpen() ? closeCmd() : openCmd(); }

  function moveSel(step) {
    if (!items.length) return;
    setSel((sel + step + items.length) % items.length);
  }

  if (cmdOpen) cmdOpen.addEventListener('click', function (e) { e.preventDefault(); toggleCmd(); });
  if (cmdBackdrop) cmdBackdrop.addEventListener('click', closeCmd);
  if (cmdInput) cmdInput.addEventListener('input', function () { renderCmd(cmdInput.value.trim()); });

  // 全局键盘：Ctrl/Command+K 唤起与切换、Esc 关闭、上下方向键选择、Enter 执行
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((e.metaKey || e.ctrlKey) && k === 'k') {
      e.preventDefault();
      toggleCmd();
      return;
    }
    if (!isCmdOpen()) {
      if (e.key === 'Escape') closeMenu();
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); closeCmd(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); moveSel(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); runCmd(sel); }
  });

  /* ---------------- 语言切换 ---------------- */
  if (I18N) {
    ['#langToggle', '#langToggleMenu'].forEach(function (sel) {
      var b = $(sel);
      if (b) b.addEventListener('click', function (e) { e.preventDefault(); I18N.toggle(); });
    });

    window.addEventListener('hs:langchange', function () {
      resplit();
      buildCommands();
      if (isCmdOpen()) renderCmd(cmdInput ? cmdInput.value.trim() : '');
      // 打字机按新语言重播
      var tw = $('#typewriter');
      if (tw) {
        if (reduce) tw.textContent = tw.textContent.trim();
        else startTypewriter();
      }
      // 主截图的 alt 跟随语言
      var on = $('.proj-thumb.is-on');
      if (projMain && on) {
        var k = on.getAttribute('data-alt-key');
        if (k) projMain.alt = t(k);
      }
      onScroll();
    });
  }

  /* ---------------- Hero 视差 ---------------- */
  if (isFine && !reduce) {
    var heroName = $('#heroName');
    var chars = $$('.hero-char', heroName);
    window.addEventListener('mousemove', function (e) {
      if (window.scrollY > innerHeight || !document.body.classList.contains('hero-settled')) return;
      var nx = (e.clientX / innerWidth - 0.5);
      var ny = (e.clientY / innerHeight - 0.5);
      chars.forEach(function (c, i) {
        var f = (i + 1) * 10;
        c.style.transform = 'translate3d(' + (nx * f) + 'px,' + (ny * f * 0.6) + 'px,0)';
      });
    }, { passive: true });
  }
})();

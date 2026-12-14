/* =========================================================
   Hero 追踪准星 (tracking reticle)
   - 鼠标在首屏内：准星用二阶 (PD) 动力学追踪指针，有轻微超调
   - 闲置 / 触屏：自动依次锁定名字里的每个字母 (R-I-L-E-Y / 韩-硕)
   - 触屏点按某个字母：锁定该字母
   - 减少动效：静态锁定第一个字母，不做动画
   纯增量：只在 .hero 内新增一个 aria-hidden 图层
   ========================================================= */
(function () {
  'use strict';
  var hero = document.getElementById('hero');
  var nameEl = document.getElementById('heroName');
  if (!hero || !nameEl) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------- DOM ---------- */
  var layer = document.createElement('div');
  layer.className = 'rt';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    '<i class="rt-ax rt-ax--h"></i><i class="rt-ax rt-ax--v"></i>' +
    '<div class="rt-box"><i class="rt-c rt-c--tl"></i><i class="rt-c rt-c--tr"></i>' +
    '<i class="rt-c rt-c--bl"></i><i class="rt-c rt-c--br"></i><i class="rt-pip"></i>' +
    '<span class="rt-tag"><b class="rt-mode">LOCK</b> <span class="rt-id">R</span>' +
    '<span class="rt-err">ERR 0.0px</span></span></div>';
  hero.appendChild(layer);

  var box = layer.querySelector('.rt-box');
  var axH = layer.querySelector('.rt-ax--h');
  var axV = layer.querySelector('.rt-ax--v');
  var tagMode = layer.querySelector('.rt-mode');
  var tagId = layer.querySelector('.rt-id');
  var tagErr = layer.querySelector('.rt-err');

  function chars() {
    var lang = document.documentElement.getAttribute('data-lang') === 'zh' ? '.hero-name--zh' : '.hero-name--en';
    var wrap = nameEl.querySelector(lang) || nameEl;
    return Array.prototype.slice.call(wrap.querySelectorAll('.hero-char'));
  }

  /* ---------- 状态 ---------- */
  // 当前位置 / 速度 (中心 x,y 与宽高 w,h)
  var s = { x: 0, y: 0, w: 60, h: 60, vx: 0, vy: 0, vw: 0, vh: 0 };
  var t = { x: 0, y: 0, w: 60, h: 60 };
  var mode = 'lock';          // 'lock' | 'track'
  var idx = 0;
  var locked = null;
  var lastPointer = 0;
  var cycleAt = 0;
  var holdUntil = 0;
  var visible = true;
  var started = false;

  function heroRect() { return hero.getBoundingClientRect(); }

  function targetChar(i) {
    var list = chars();
    if (!list.length) return;
    idx = (i + list.length) % list.length;
    var el = list[idx];
    var r = el.getBoundingClientRect(), hr = heroRect();
    // 字形视觉框比行盒略窄，向内收一点
    var padX = r.width * 0.04, padY = r.height * 0.08;
    t.x = r.left - hr.left + r.width / 2;
    t.y = r.top - hr.top + r.height / 2 + padY * 0.2;
    t.w = r.width - padX * 2 + 18;
    t.h = r.height - padY * 2 + 10;
    if (locked !== el) {
      tagId.textContent = el.dataset.final || el.textContent.trim();
      if (locked) locked.classList.remove('is-locked');
      el.classList.add('is-locked');
      locked = el;
    }
  }

  function release() {
    if (locked) { locked.classList.remove('is-locked'); locked = null; }
  }

  function render(err) {
    box.style.transform = 'translate3d(' + (s.x - s.w / 2) + 'px,' + (s.y - s.h / 2) + 'px,0)';
    // 右侧字母的误差读数也要留在屏幕内。
    box.style.setProperty('--tag-limit', (hero.clientWidth - (s.x - s.w / 2) - 12) + 'px');
    box.style.width = s.w + 'px';
    box.style.height = s.h + 'px';
    axH.style.transform = 'translate3d(0,' + s.y + 'px,0)';
    axV.style.transform = 'translate3d(' + s.x + 'px,0,0)';
    tagErr.textContent = 'ERR ' + err.toFixed(1) + 'px';
    layer.classList.toggle('is-settled', err < 1.5);
  }

  /* ---------- 减少动效：静态锁定 ---------- */
  if (reduce) {
    var place = function () {
      targetChar(0);
      s.x = t.x; s.y = t.y; s.w = t.w; s.h = t.h;
      render(0);
      layer.classList.add('is-on');
    };
    window.addEventListener('load', function () {
      // 名字有入场位移，等它停稳后多量几次
      [0, 400, 1200, 2500, 4500].forEach(function (ms) { setTimeout(place, ms); });
    });
    window.addEventListener('resize', place);
    new MutationObserver(function () { release(); setTimeout(place, 50); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
    return;
  }

  /* ---------- 输入 ---------- */
  if (fine) {
    hero.addEventListener('pointermove', function (e) {
      var hr = heroRect();
      // 指针落在名字字母上时：直接锁定那个字母（比跟一个空框更有意思）
      var hit = e.target.closest && e.target.closest('.hero-char');
      if (hit) {
        mode = 'lock';
        var list = chars();
        var k = list.indexOf(hit);
        if (k > -1) { targetChar(k); holdUntil = performance.now() + 1200; }
      } else {
        mode = 'track';
        release();
        t.x = e.clientX - hr.left; t.y = e.clientY - hr.top; t.w = 64; t.h = 64;
      }
      lastPointer = performance.now();
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { lastPointer = 0; cycleAt = 0; });
  }

  // 只监听浏览器确认的轻点，滑动翻页和按钮操作不参与收集。
  var meter = hero.querySelector('.tap-meter');
  var prompt = hero.querySelector('.hero-taps [data-i18n]');
  var resetTimer;
  function resetTaps() {
    clearTimeout(resetTimer);
    nameEl.querySelectorAll('.is-lit').forEach(function (el) { el.classList.remove('is-lit'); });
    meter.replaceChildren();
    chars().forEach(function () { meter.appendChild(document.createElement('i')); });
    prompt.textContent = window.HS_I18N.t('hero.tap');
  }
  function burst(x, y, complete) {
    var n = complete ? 32 : 10;
    for (var i = 0; i < n; i++) {
      var spark = document.createElement('i');
      spark.className = 'tap-spark';
      spark.style.left = x + 'px';
      spark.style.top = y + 'px';
      spark.style.setProperty('--angle', i * 360 / n + 'deg');
      spark.style.setProperty('--reach', (complete ? 86 : 32) * (1 + Math.random()) + 'px');
      spark.onanimationend = function () { this.remove(); };
      layer.appendChild(spark);
    }
  }
  resetTaps();
  window.addEventListener('hs:langchange', resetTaps);
  hero.addEventListener('click', function (e) {
    if ((fine && e.pointerType !== 'touch' && innerWidth > 767) || !e.detail ||
        e.target.closest('a,button,input,select,textarea')) return;
    var hr = heroRect();
    var x = e.clientX - hr.left, y = e.clientY - hr.top;
    var list = chars();
    var k = list.indexOf(e.target.closest('.hero-char'));
    lastPointer = performance.now();
    if (k === -1) {
      mode = 'track';
      release();
      t.x = x; t.y = y; t.w = t.h = 54;
      holdUntil = cycleAt = 0;
      burst(x, y, false);
      return;
    }
    mode = 'lock';
    targetChar(k);
    cycleAt = holdUntil = lastPointer + 3200;
    list[k].classList.add('is-lit');
    meter.children[k].classList.add('is-lit');
    var done = list.every(function (el) { return el.classList.contains('is-lit'); });
    if (done) prompt.textContent = window.HS_I18N.t('hero.lit');
    burst(x, y, done);
    clearTimeout(resetTimer);
    resetTimer = setTimeout(resetTaps, done ? 2400 : 10000);
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) kick();
    }, { threshold: 0.05 }).observe(hero);
  }
  document.addEventListener('visibilitychange', kick);
  window.addEventListener('resize', function () { if (mode === 'lock') targetChar(idx); });
  // 切换中英文时，字母换了，要重新锁定
  new MutationObserver(function () { release(); idx = 0; targetChar(0); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });

  /* ---------- 动力学：PD 控制，欠阻尼（略带超调） ---------- */
  var KP = 120, KD = 17;       // ζ ≈ 0.78
  var last = 0, raf = 0;

  function step(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    var dt = Math.min((now - (last || now)) / 1000, 1 / 30);
    last = now;

    var idle = !lastPointer || now - lastPointer > 1800;
    if (idle && now > holdUntil) {
      if (mode !== 'lock') { mode = 'lock'; cycleAt = 0; }
      if (now >= cycleAt) { targetChar(cycleAt ? idx + 1 : idx); cycleAt = now + 1700; }
    }
    if (mode === 'lock' && locked) {
      targetChar(idx);   // 字母有视差位移，持续跟随
    }
    tagMode.textContent = mode === 'lock' ? 'LOCK' : 'TRACK';
    layer.classList.toggle('is-track', mode === 'track');

    ['x', 'y', 'w', 'h'].forEach(function (k) {
      var v = 'v' + k;
      var a = KP * (t[k] - s[k]) - KD * s[v];
      s[v] += a * dt;
      s[k] += s[v] * dt;
    });
    var err = Math.hypot(t.x - s.x, t.y - s.y);
    render(err);
    raf = requestAnimationFrame(step);
  }

  function kick() {
    if (!raf && visible && !document.hidden && started) { last = 0; raf = requestAnimationFrame(step); }
  }

  // 等名字的入场动画结束后再出现
  function start() {
    if (started) return;
    started = true;
    targetChar(0);
    var hr = heroRect();
    s.x = hr.width * 0.5; s.y = hr.height * 0.5; s.w = 140; s.h = 140;
    layer.classList.add('is-on');
    cycleAt = performance.now() + 1400;
    kick();
  }
  function waitReady() {
    if (document.body.classList.contains('hero-settled')) return start();
    var mo = new MutationObserver(function () {
      if (document.body.classList.contains('hero-settled')) { mo.disconnect(); setTimeout(start, 250); }
    });
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    setTimeout(start, 4500);   // 兜底
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', waitReady);
  else waitReady();
})();

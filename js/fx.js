/* =========================================================
   韩硕 · 个人主页 —— 轻量化交互特效（增量补丁）
   1) 鼠标点击「微粒爆裂」
   2) Hero 主标题「字符解码（Text Scramble）」
   两者均为纯增量：不改动现有布局 / 配色 / 双语 / ⌘K / PROJECT 01·02 / 粒子背景
   ========================================================= */
(function () {
  'use strict';

  // 减少动效：两个特效都不触发
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  /* =======================================================
     一、鼠标点击「微粒爆裂」
     独立透明 Canvas，不参与现有 #field 粒子场的开关与脉冲逻辑
     ======================================================= */

  // 现有品牌色：荧光绿 --accent:#d4ff5a → 青色 --accent-2:#5ee6ff
  var C1 = [212, 255, 90];
  var C2 = [94, 230, 255];
  var GRAVITY = 0.14;          // 轻微重力下坠（px / 帧²）
  var MAX_SPARKS = 420;        // 连续狂点时的保护上限

  var canvas = document.createElement('canvas');
  canvas.id = 'burst';
  canvas.setAttribute('aria-hidden', 'true');
  // 固定全屏 + pointer-events:none —— 绝不拦截按钮、链接、画布的点击
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:148;pointer-events:none;';
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  var W = 0, H = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var sparks = [];
  var rafId = 0;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  // 绿 → 青渐变，t ∈ [0,1]
  function mix(t) {
    return 'rgb(' +
      Math.round(C1[0] + (C2[0] - C1[0]) * t) + ',' +
      Math.round(C1[1] + (C2[1] - C1[1]) * t) + ',' +
      Math.round(C1[2] + (C2[2] - C1[2]) * t) + ')';
  }

  function spawn(x, y) {
    if (document.hidden) return;
    var n = 10 + Math.floor(Math.random() * 5);   // 10~14 颗
    var base = Math.random() * Math.PI * 2;
    var now = performance.now();
    for (var i = 0; i < n; i++) {
      var ang = base + (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      var spd = 1.4 + Math.random() * 2.2;
      sparks.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.4,
        r: 0.75 + Math.random() * 0.75,            // 直径 1.5px ~ 3px
        color: mix(n > 1 ? i / (n - 1) : 0),
        born: now,
        max: 450 + Math.random() * 150             // 450ms ~ 600ms
      });
    }
    if (sparks.length > MAX_SPARKS) sparks.splice(0, sparks.length - MAX_SPARKS);
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function loop() {
    rafId = 0;
    ctx.clearRect(0, 0, W, H);
    var now = performance.now();
    var alive = 0;
    for (var i = 0; i < sparks.length; i++) {
      var s = sparks[i];
      var age = now - s.born;
      if (age >= s.max) continue;
      sparks[alive++] = s;
      s.x += s.vx;
      s.y += s.vy;
      s.vy += GRAVITY;
      ctx.globalAlpha = 1 - age / s.max;          // 透明度渐隐
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    sparks.length = alive;
    if (alive) rafId = requestAnimationFrame(loop);
    else ctx.clearRect(0, 0, W, H);               // 空闲时画布保持干净
  }

  function clearSparks() {
    sparks.length = 0;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    ctx.clearRect(0, 0, W, H);
  }

  // pointerdown 覆盖鼠标 / 触摸 / 笔，且即时跟手；不支持时退回 click
  var EVT = window.PointerEvent ? 'pointerdown' : 'click';
  window.addEventListener(EVT, function (e) {
    if (typeof e.clientX !== 'number' || typeof e.clientY !== 'number') return;
    spawn(e.clientX, e.clientY);
  }, { passive: true });

  // 页面不可见时自动清理粒子
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clearSparks();
  });

  /* =======================================================
     二、Hero 主标题「字符解码（Text Scramble）」
     只替换 .hero-char 的文本节点：字体 / 字号 / 金属渐变 / 排版均不变
     ======================================================= */

  var heroName = document.getElementById('heroName');
  if (!heroName) return;

  var GLYPHS = '01_#/$%*';        // 科技感乱码字符
  var DURATION = 500;             // 约 500ms
  var scrRaf = 0;
  var scrSafety = 0;

  function chars() {
    return Array.prototype.slice.call(heroName.querySelectorAll('.hero-char'));
  }

  // 记录最终文案，保证任何中断后都能准确还原
  chars().forEach(function (c) {
    if (!c.hasAttribute('data-final')) c.setAttribute('data-final', c.textContent);
  });

  function unlock(c) {
    if (c.hasAttribute('data-w')) {
      c.style.width = '';
      c.style.textAlign = '';
      c.removeAttribute('data-w');
    }
  }

  // 完整还原：文本 + 解除宽度锁定（消除上一轮任何残留）
  function restoreAll() {
    chars().forEach(function (c) {
      var f = c.getAttribute('data-final');
      if (f !== null && c.textContent !== f) c.textContent = f;
      unlock(c);
    });
  }

  // 锁定当前宽度：乱码字符宽度不同也不会推动后续字符位移
  function lockWidth(c) {
    var w = c.getBoundingClientRect().width;
    if (w > 0) {
      c.style.width = w + 'px';
      c.style.textAlign = 'center';
      c.setAttribute('data-w', '1');
    }
  }

  function cancelScramble() {
    if (scrRaf) { cancelAnimationFrame(scrRaf); scrRaf = 0; }
    if (scrSafety) { clearTimeout(scrSafety); scrSafety = 0; }
  }

  function playScramble() {
    // 动画锁：取消上一轮帧循环，先还原，再开始新一轮
    cancelScramble();
    restoreAll();

    // 只播放当前语言可见的那套标题
    var active = chars().filter(function (c) { return c.offsetParent !== null; });
    if (!active.length) return;

    var finals = active.map(function (c) { return c.getAttribute('data-final') || c.textContent; });
    var n = active.length;
    active.forEach(lockWidth);

    var start = performance.now();
    var lastTick = 0;

    function frame(now) {
      var p = (now - start) / DURATION;
      var tick = now - lastTick > 34;             // 乱码约每 34ms 闪一次
      for (var i = 0; i < n; i++) {
        // 从左到右逐字锁定：第 i 个字符的锁定进度
        var lockAt = n > 1 ? 0.12 + (i / (n - 1)) * 0.7 : 0.4;
        if (p >= lockAt) {
          if (active[i].textContent !== finals[i]) active[i].textContent = finals[i];
        } else if (tick) {
          active[i].textContent = GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
        }
      }
      if (tick) lastTick = now;

      if (p < 1) {
        scrRaf = requestAnimationFrame(frame);
      } else {
        scrRaf = 0;
        finish();
      }
    }

    function finish() {
      active.forEach(function (c, i) {
        if (c.textContent !== finals[i]) c.textContent = finals[i];
        unlock(c);
      });
      if (scrSafety) { clearTimeout(scrSafety); scrSafety = 0; }
    }

    scrRaf = requestAnimationFrame(frame);

    // 兜底：rAF 被后台标签页节流时也一定还原为完整标题，绝不残留乱码
    scrSafety = setTimeout(function () {
      scrSafety = 0;
      cancelScramble();
      restoreAll();
    }, DURATION + 400);
  }

  // 触发 1：鼠标悬停主标题
  heroName.addEventListener('mouseenter', playScramble);

  // 触发 2：切换 EN / 中 语言（i18n 派发 hs:langchange，此时 data-lang 已更新）
  window.addEventListener('hs:langchange', function () {
    playScramble();
  });
})();

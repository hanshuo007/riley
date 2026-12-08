/* =========================================================
   PROJECT 02 · 双轴视觉追踪模拟
   - 目标运动：手动 / 8 字巡航
   - 追踪算法：标准跟随（一阶滞后）/ PID 阻尼（PD + 积分，带轻微超调）
   - 画布内绘制最近 26 帧的追踪框轨迹，并实时输出误差（px）
   - 点击或方向键操作会自动回到「手动」模式
   ========================================================= */
(function () {
  'use strict';

  var pad = document.getElementById('tracking-pad');
  if (!pad) return;

  var plane = pad.querySelector('.tracking-grid');
  var coordinates = document.getElementById('tracking-coordinates');
  var errorOut = document.getElementById('tracking-error');
  var trailLine = document.getElementById('tracking-trail');
  var modeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-track-mode]'));
  var algoButtons = Array.prototype.slice.call(document.querySelectorAll('[data-track-algo]'));
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  var TRAIL_FRAMES = 26;          // 轨迹保留的帧数（要求 20–30）
  var FIG8_SPEED = 0.95;          // 8 字巡航角速度（rad/s）
  var FIG8_AX = 32, FIG8_AY = 24; // 8 字幅度（百分比）

  var target = { x: 50, y: 50 };
  var tracker = { x: 50, y: 50 };
  var vel = { x: 0, y: 0 };
  var integ = { x: 0, y: 0 };
  var prevErr = { x: 0, y: 0 };
  var history = [];

  var mode = 'manual';
  var algo = 'direct';
  var phase = 0;
  var frame = 0;
  var lastTime = 0;
  var lastStep = 0;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------------- 渲染 ---------------- */
  function render() {
    pad.style.setProperty('--tracker-x', tracker.x + '%');
    pad.style.setProperty('--tracker-y', tracker.y + '%');
  }

  function paintTrail() {
    if (!trailLine) return;
    var pts = history.map(function (p) {
      return p.x.toFixed(2) + ',' + p.y.toFixed(2);
    }).join(' ');
    trailLine.setAttribute('points', pts);
  }

  function paintError() {
    if (!errorOut) return;
    var r = plane.getBoundingClientRect();
    var dx = (target.x - tracker.x) / 100 * r.width;
    var dy = (target.y - tracker.y) / 100 * r.height;
    errorOut.textContent = Math.hypot(dx, dy).toFixed(1);
  }

  function paintTarget() {
    pad.style.setProperty('--target-x', target.x + '%');
    pad.style.setProperty('--target-y', target.y + '%');
    if (coordinates) {
      coordinates.textContent = 'X ' + String(Math.round(target.x)).padStart(3, '0') +
        ' · Y ' + String(Math.round(100 - target.y)).padStart(3, '0');
    }
  }

  /* ---------------- 控制 ---------------- */
  // 只更新目标，不触发调度（step 内部使用，避免重复排帧）
  function assign(x, y) {
    target.x = clamp(x, 0, 100);
    target.y = clamp(y, 0, 100);
    paintTarget();
  }

  function setTarget(x, y) {
    assign(x, y);
    start();
  }

  function resetController() {
    vel.x = vel.y = 0;
    integ.x = integ.y = 0;
    prevErr.x = target.x - tracker.x;
    prevErr.y = target.y - tracker.y;
  }

  function step(time) {
    frame = 0;
    var elapsed = lastTime ? Math.min(time - lastTime, 80) : 16;
    lastTime = time;
    var reduce = reduced.matches;

    // 8 字巡航：目标沿双轴连续运动
    if (mode === 'fig8') {
      if (!reduce) phase += (elapsed / 1000) * FIG8_SPEED;
      else if (time - lastStep < 800) { frame = requestAnimationFrame(step); return; }
      lastStep = time;
      assign(50 + FIG8_AX * Math.sin(phase), 50 + FIG8_AY * Math.sin(phase * 2));
    }

    var errX = target.x - tracker.x;
    var errY = target.y - tracker.y;

    if (reduce) {
      // 减少动效：直接到位，不做过渡
      tracker.x = target.x; tracker.y = target.y;
      vel.x = vel.y = 0;
    } else if (algo === 'pid') {
      // PID 阻尼：加速度 = Kp·e + Ki·∫e − Kd·v
      var dt = Math.min(elapsed, 50) / 1000;
      var KP = 60, KI = 4, KD = 9;
      integ.x = clamp(integ.x + errX * dt, -20, 20);
      integ.y = clamp(integ.y + errY * dt, -20, 20);
      vel.x += (KP * errX + KI * integ.x - KD * vel.x) * dt;
      vel.y += (KP * errY + KI * integ.y - KD * vel.y) * dt;
      tracker.x += vel.x * dt;
      tracker.y += vel.y * dt;
    } else {
      // 标准跟随：一阶指数滞后，无超调
      var blend = 1 - Math.exp(-elapsed / 145);
      tracker.x += errX * blend;
      tracker.y += errY * blend;
    }
    prevErr.x = errX; prevErr.y = errY;

    tracker.x = clamp(tracker.x, -4, 104);
    tracker.y = clamp(tracker.y, -4, 104);

    // 收敛阈值取 0.6%（约 3px）：肉眼已完全贴合，避免积分尾巴长时间拖尾
    var moving = Math.hypot(target.x - tracker.x, target.y - tracker.y) > 0.6;
    if (!moving && mode !== 'fig8') {
      tracker.x = target.x; tracker.y = target.y;
      vel.x = vel.y = 0;
    }

    history.push({ x: tracker.x, y: tracker.y });
    if (history.length > TRAIL_FRAMES) history.shift();

    render();
    paintTrail();
    paintError();

    if (moving || mode === 'fig8') frame = requestAnimationFrame(step);
    else lastTime = 0;
  }

  function start() {
    if (frame) return;
    lastTime = 0;
    frame = requestAnimationFrame(step);
  }

  /* ---------------- 模式 / 算法切换 ---------------- */
  function markButtons(list, attr, value) {
    list.forEach(function (b) {
      var on = b.getAttribute(attr) === value;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function setMode(next) {
    if (next !== 'manual' && next !== 'fig8') return mode;
    mode = next;
    markButtons(modeButtons, 'data-track-mode', mode);
    if (mode === 'fig8') {
      phase = 0;
      history = [];
      start();
    } else {
      setTarget(target.x, target.y);
    }
    return mode;
  }

  function setAlgo(next) {
    if (next !== 'direct' && next !== 'pid') return algo;
    algo = next;
    markButtons(algoButtons, 'data-track-algo', algo);
    resetController();
    start();
    return algo;
  }

  modeButtons.forEach(function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-track-mode')); });
  });
  algoButtons.forEach(function (b) {
    b.addEventListener('click', function () { setAlgo(b.getAttribute('data-track-algo')); });
  });

  /* ---------------- 指针 / 键盘 ---------------- */
  function placeAtPointer(event) {
    var rect = plane.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setTarget((event.clientX - rect.left) * 100 / rect.width, (event.clientY - rect.top) * 100 / rect.height);
  }

  pad.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'touch' || mode !== 'manual') return;
    placeAtPointer(event);
  });

  pad.addEventListener('click', function (event) {
    // 任何点击都回到手动模式
    if (mode !== 'manual') setMode('manual');
    if (event.detail) placeAtPointer(event);
    else setTarget(target.x < 60 ? 75 : 25, target.y < 50 ? 68 : 32);   // 键盘触发的 click
  });

  var steps = { ArrowUp: [0, -5], ArrowDown: [0, 5], ArrowLeft: [-5, 0], ArrowRight: [5, 0] };
  pad.addEventListener('keydown', function (event) {
    var step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    if (mode !== 'manual') setMode('manual');
    setTarget(target.x + step[0], target.y + step[1]);
  });

  // 初始化
  paintTarget();
  render();
  paintError();
  markButtons(modeButtons, 'data-track-mode', mode);
  markButtons(algoButtons, 'data-track-algo', algo);

  window.HS_TRACK = {
    setMode: setMode,
    setAlgo: setAlgo,
    setTarget: setTarget,
    get mode() { return mode; },
    get algo() { return algo; }
  };
})();

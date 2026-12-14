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
  var gap = document.getElementById('tracking-gap');
  var gradient = document.getElementById('errorGradient');
  var modeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-track-mode]'));
  var algoButtons = Array.prototype.slice.call(document.querySelectorAll('[data-track-algo]'));
  var dampButtons = Array.prototype.slice.call(document.querySelectorAll('[data-track-damp]'));
  var scopeLine = document.getElementById('trackingScope');
  var rippleEl = document.getElementById('trackingRipple');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  var TRAIL_FRAMES = 26;          // 轨迹保留的帧数（要求 20–30）
  var FIG8_SPEED = 0.95;          // 8 字巡航角速度（rad/s）
  var FIG8_AX = 32, FIG8_AY = 24; // 8 字幅度（百分比）
  var STEP_INTERVAL = 2000;       // 阶跃模式：每约 2 秒跳变一次
  var SCOPE_POINTS = 60;          // 示波器采样点数

  var target = { x: 50, y: 50 };
  var tracker = { x: 50, y: 50 };
  var vel = { x: 0, y: 0 };
  var integ = { x: 0, y: 0 };
  var prevErr = { x: 0, y: 0 };
  var history = [];
  var scope = [];                  // 误差随时间变化（px）

  var mode = 'manual';
  var algo = 'direct';
  var damping = 'under';           // under = 欠阻尼（超调震荡）/ critical = 临界阻尼（平稳收敛）
  var phase = 0;
  var frame = 0;
  var lastTime = 0;
  var lastStep = 0;
  var stepTimer = 0;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------------- 渲染 ---------------- */
  function render() {
    pad.style.setProperty('--tracker-x', tracker.x + '%');
    pad.style.setProperty('--tracker-y', tracker.y + '%');
  }

  // 连续采样的轨迹在快速移动时自然拉长。分段绘制，转弯处也能按先后顺序渐隐。
  var segments = [];
  var wasApart = false;
  for (var i = 1; i < TRAIL_FRAMES; i++) {
    var segment = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    var strength = 1 - (i - 1) / (TRAIL_FRAMES - 1);
    segment.style.display = 'none';
    segment.setAttribute('vector-effect', 'non-scaling-stroke');
    segment.setAttribute('opacity', strength * strength);
    segment.setAttribute('stroke-width', 0.6 + strength * 1.9);
    segments.push(trailLine.appendChild(segment));
  }

  function connect(line, a, b) {
    line.setAttribute('x1', a.x);
    line.setAttribute('y1', a.y);
    line.setAttribute('x2', b.x);
    line.setAttribute('y2', b.y);
  }

  function paintTrail(err, rect) {
    var now = performance.now();
    history.push({ x: tracker.x, y: tracker.y, time: now });
    while (history.length > TRAIL_FRAMES || now - history[0].time > 420) history.shift();
    segments.forEach(function (line, index) {
      var j = history.length - 1 - index;
      if (j > 0) connect(line, history[j - 1], history[j]);
      line.style.display = j > 0 ? '' : 'none';
    });
    trailLine.classList.toggle('is-resting', mode === 'manual' && err === 0);

    // 虚线和锁定波纹仅依赖本帧读数，不改变误差、控制器或挑战判定。
    if (err > 10) {
      connect(gap, tracker, target);
      connect(gradient, tracker, target);
      var distance = err / Math.max(1, Math.min(rect.width, rect.height));
      var hue = Math.max(12, 68 - distance * 120);
      gradient.style.setProperty('--gap-color', 'hsl(' + hue + ',100%,66%)');
    }
    gap.style.opacity = Math.min(1, Math.max(0, (err - 10) / 14));
    if (err > 18) {
      wasApart = true;
      plane.classList.remove('is-acquired');
    } else if (wasApart && err < 4) {
      wasApart = false;
      if (!reduced.matches && mode !== 'challenge') plane.classList.add('is-acquired');
    }
  }

  // 读数与示波器共享本帧的尺寸和误差，避免写入 DOM 后再次触发布局。
  function paintError(rect) {
    var dx = (target.x - tracker.x) / 100 * rect.width;
    var dy = (target.y - tracker.y) / 100 * rect.height;
    var err = Math.hypot(dx, dy);
    if (errorOut) errorOut.textContent = err.toFixed(1);
    if (scopeLine && rect.width) paintScope(err);
    return err;
  }

  function paintScope(err) {
    scope.push(err);
    if (scope.length > SCOPE_POINTS) scope.shift();
    if (scope.length < 2) return;
    var max = Math.max.apply(null, scope.concat([8]));   // 至少 8px 量程，避免平坦
    var pts = scope.map(function (v, i) {
      var x = (i / (SCOPE_POINTS - 1)) * 100;
      var y = 34 - (v / max) * 30;
      return x.toFixed(2) + ',' + y.toFixed(2);
    }).join(' ');
    scopeLine.setAttribute('points', pts);
  }

  // 触控涟漪：手指点按画布时的轻量反馈
  function ripple(clientX, clientY) {
    if (!rippleEl || reduced.matches) return;
    var r = pad.getBoundingClientRect();
    rippleEl.style.left = (clientX - r.left) + 'px';
    rippleEl.style.top = (clientY - r.top) + 'px';
    rippleEl.classList.remove('is-on');
    void rippleEl.offsetWidth;
    rippleEl.classList.add('is-on');
  }

  function paintTarget() {
    pad.style.setProperty('--light-u', target.x / 100);
    pad.style.setProperty('--light-v', target.y / 100);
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
    if (mode === 'challenge') return;
    assign(x, y);
    start();
  }

  function resetController() {
    vel.x = vel.y = 0;
    integ.x = integ.y = 0;
    prevErr.x = target.x - tracker.x;
    prevErr.y = target.y - tracker.y;
  }

  // 自动演示和挑战共用控制器、坐标系与读数。
  function gains() {
    return { kp: 60, ki: 4, kd: damping === 'critical' ? 15.5 : 9 };
  }

  function advance(elapsed, reduce) {
    var errX = target.x - tracker.x;
    var errY = target.y - tracker.y;

    if (reduce) {
      // 减少动效：直接到位，不做过渡
      tracker.x = target.x; tracker.y = target.y;
      vel.x = vel.y = 0;
    } else if (algo === 'pid') {
      // PID 阻尼：加速度 = Kp·e + Ki·∫e − Kd·v
      // 欠阻尼：低阻尼 → 明显超调与震荡；临界阻尼：阻尼更大 → 平稳收敛无超调
      var dt = Math.min(elapsed, 50) / 1000;
      var k = gains();
      integ.x = clamp(integ.x + errX * dt, -20, 20);
      integ.y = clamp(integ.y + errY * dt, -20, 20);
      vel.x += (k.kp * errX + k.ki * integ.x - k.kd * vel.x) * dt;
      vel.y += (k.kp * errY + k.ki * integ.y - k.kd * vel.y) * dt;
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
  }

  function renderFrame(rect) {
    render();
    var err = paintError(rect);
    paintTrail(err, rect);
    return err;
  }

  function step(time) {
    frame = 0;
    var elapsed = lastTime ? Math.min(time - lastTime, 80) : 16;
    lastTime = time;
    var reduce = reduced.matches;
    var rect = plane.getBoundingClientRect();

    // 8 字巡航：目标沿双轴连续运动
    if (mode === 'fig8') {
      // 减少动效时仍要推进相位，否则巡航会一直停在中心。
      if (reduce && time - lastStep < 800) { frame = requestAnimationFrame(step); return; }
      phase += (reduce ? 0.8 : elapsed / 1000) * FIG8_SPEED;
      lastStep = time;
      assign(50 + FIG8_AX * Math.sin(phase), 50 + FIG8_AY * Math.sin(phase * 2));
    }

    // 阶跃响应：目标每隔约 2 秒随机跳变到新位置
    if (mode === 'step') {
      if (time - stepTimer >= STEP_INTERVAL) {
        stepTimer = time;
        assign(18 + Math.random() * 64, 18 + Math.random() * 64);
      }
    }

    advance(elapsed, reduce);

    // 收敛阈值取 0.6%（约 3px）：肉眼已完全贴合，避免积分尾巴长时间拖尾
    var moving = Math.hypot(target.x - tracker.x, target.y - tracker.y) > 0.6;
    var autoMode = mode === 'fig8' || mode === 'step';
    if (!moving && !autoMode) {
      tracker.x = target.x; tracker.y = target.y;
      vel.x = vel.y = 0;
    }

    renderFrame(rect);

    if (moving || autoMode) frame = requestAnimationFrame(step);
    else lastTime = 0;
  }

  // 离开视口时冻结演示，保留当前模式和 PID 状态。返回时从小时间步继续。
  var visible = true;
  var pending = false;
  function start() {
    if (frame || mode === 'challenge') return;
    if (!visible || document.hidden) { pending = true; return; }
    pending = false;
    lastTime = 0;
    frame = requestAnimationFrame(step);
  }

  function syncPlayback() {
    if (!visible || document.hidden) {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        pending = true;
      }
    } else if (pending) {
      start();
    }
  }
  document.addEventListener('visibilitychange', syncPlayback);
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      syncPlayback();
    });
    observer.observe(pad.closest('.tracking-console') || pad);
  }

  /* ---------------- 模式 / 算法切换 ---------------- */
  function markButtons(list, attr, value) {
    list.forEach(function (b) {
      var on = b.getAttribute(attr) === value;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  // 挑战期间由比赛时钟推进 PID，避免两个动画循环同时写入画布。
  var leaveChallenge = null;
  var previousAlgo;
  function beginChallenge(onLeave) {
    if (leaveChallenge) setMode('manual');
    previousAlgo = algo;
    leaveChallenge = onLeave;
    cancelAnimationFrame(frame);
    frame = lastTime = 0;
    pending = false;
    mode = 'challenge';
    algo = 'pid';
    markButtons(modeButtons, 'data-track-mode', mode);
    markButtons(algoButtons, 'data-track-algo', algo);
    history = [];
    scope = [];
    if (scopeLine) scopeLine.setAttribute('points', '');
    tracker.x = tracker.y = 50;
    assign(50, 50);
    resetController();
    renderFrame(plane.getBoundingClientRect());
    return function (x, y, elapsed, rect) {
      assign(x, y);
      advance(elapsed, false);
      return renderFrame(rect);
    };
  }

  function setMode(next) {
    if (next !== 'manual' && next !== 'fig8' && next !== 'step') return mode;
    if (leaveChallenge) {
      leaveChallenge();
      leaveChallenge = null;
      algo = previousAlgo;
      markButtons(algoButtons, 'data-track-algo', algo);
      resetController();
    }
    mode = next;
    markButtons(modeButtons, 'data-track-mode', mode);
    if (mode === 'fig8') {
      phase = 0;
      history = [];
      start();
    } else if (mode === 'step') {
      stepTimer = performance.now();
      history = [];
      assign(18 + Math.random() * 64, 18 + Math.random() * 64);
      start();
    } else {
      setTarget(target.x, target.y);
    }
    return mode;
  }

  function setAlgo(next) {
    if (next !== 'direct' && next !== 'pid') return algo;
    if (leaveChallenge) setMode('manual');
    algo = next;
    markButtons(algoButtons, 'data-track-algo', algo);
    resetController();
    start();
    return algo;
  }

  // 阻尼预设：欠阻尼（超调震荡）/ 临界阻尼（平稳收敛）
  function setDamping(next) {
    if (next !== 'under' && next !== 'critical') return damping;
    damping = next;
    markButtons(dampButtons, 'data-track-damp', damping);
    resetController();
    start();
    return damping;
  }

  function sfx() { if (window.HS_SOUND) window.HS_SOUND.play('tick'); }
  modeButtons.forEach(function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-track-mode')); sfx(); });
  });
  algoButtons.forEach(function (b) {
    b.addEventListener('click', function () { setAlgo(b.getAttribute('data-track-algo')); sfx(); });
  });
  dampButtons.forEach(function (b) {
    b.addEventListener('click', function () { setDamping(b.getAttribute('data-track-damp')); sfx(); });
  });

  /* ---------------- 指针 / 键盘 ---------------- */
  function placeAtPointer(event) {
    var rect = plane.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setTarget((event.clientX - rect.left) * 100 / rect.width, (event.clientY - rect.top) * 100 / rect.height);
  }

  pad.addEventListener('pointerdown', function (event) {
    if (mode === 'challenge') return;
    ripple(event.clientX, event.clientY);
  });

  pad.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'touch' || mode !== 'manual') return;
    placeAtPointer(event);
  });

  pad.addEventListener('click', function (event) {
    if (mode === 'challenge') return;
    // 任何点击都回到手动模式
    if (mode !== 'manual') setMode('manual');
    if (event.detail) placeAtPointer(event);
    else setTarget(target.x < 60 ? 75 : 25, target.y < 50 ? 68 : 32);   // 键盘触发的 click
  });

  var steps = { ArrowUp: [0, -5], ArrowDown: [0, 5], ArrowLeft: [-5, 0], ArrowRight: [5, 0] };
  pad.addEventListener('keydown', function (event) {
    if (mode === 'challenge') return;
    var step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    if (mode !== 'manual') setMode('manual');
    setTarget(target.x + step[0], target.y + step[1]);
  });

  // 初始化
  paintTarget();
  render();
  paintError(plane.getBoundingClientRect());
  markButtons(modeButtons, 'data-track-mode', mode);
  markButtons(algoButtons, 'data-track-algo', algo);
  markButtons(dampButtons, 'data-track-damp', damping);

  window.HS_TRACK = {
    beginChallenge: beginChallenge,
    gains: gains,
    setMode: setMode,
    setAlgo: setAlgo,
    setDamping: setDamping,
    setTarget: setTarget,
    get mode() { return mode; },
    get algo() { return algo; },
    get damping() { return damping; }
  };
})();

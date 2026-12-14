/* 手机动效不拦截滚动。追踪画布使用它自己的光轨。 */
(function () {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const root = document.documentElement;
  const tilt = $('#tiltToggle');
  const coarse = matchMedia('(pointer:coarse)');
  const clamp = n => Math.max(-1, Math.min(1, n));
  let origin, timer, enabled = false;

  function toast(key) {
    const el = $('#toast');
    el.textContent = HS_I18N.t(key);
    el.classList.add('is-on');
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('is-on'), 2100);
  }
  function depth(x, y) {
    root.style.setProperty('--depth-x', x * 16 + 'px');
    root.style.setProperty('--depth-y', y * 16 + 'px');
  }
  function orient(e) {
    if (e.beta == null || e.gamma == null || !enabled || document.hidden) return;
    if (!origin) {
      origin = { x:e.gamma, y:e.beta };
      toast('tilt.on');
    }
    const a = (screen.orientation?.angle || window.orientation || 0) * Math.PI / 180;
    const x = clamp((e.gamma - origin.x) / 20);
    const y = clamp((e.beta - origin.y) / 20);
    depth(x * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - x * Math.sin(a));
  }
  function stopTilt() {
    enabled = false;
    tilt.setAttribute('aria-pressed', 'false');
    window.removeEventListener('deviceorientation', orient);
    depth(0, 0);
  }
  tilt.hidden = !coarse.matches;
  window.addEventListener('orientationchange', () => { origin = null; });
  tilt.addEventListener('click', async () => {
    if (enabled) { stopTilt(); toast('tilt.off'); return; }
    const sensor = window.DeviceOrientationEvent;
    try {
      if (!sensor || (sensor.requestPermission && await sensor.requestPermission() !== 'granted')) {
        toast('tilt.fallback');
        return;
      }
      enabled = true;
      origin = null;
      tilt.setAttribute('aria-pressed','true');
      window.addEventListener('deviceorientation', orient);
      setTimeout(() => {
        if (enabled && !origin) { stopTilt(); toast('tilt.fallback'); }
      }, 2200);
    } catch (_) { stopTilt(); toast('tilt.fallback'); }
  });

  const sky = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  sky.setAttribute('viewBox', '0 0 360 180');
  sky.setAttribute('aria-hidden', 'true');
  sky.classList.add('sky-orbit');
  ['#5ee6ff','#d4ff5a'].forEach((color, i) => {
    const path = 'M -172 0 a 172 66 0 1 1 344 0 a 172 66 0 1 1 -344 0';
    sky.insertAdjacentHTML('beforeend',
      '<g transform="translate(180 90) rotate(' + (i ? -13 : 18) + ')">' +
      '<path d="' + path + '" fill="none" stroke="' + color + '" stroke-opacity=".17" stroke-width=".7"/>' +
      '<g fill="' + color + '"><circle r="7" opacity=".09"/><circle r="2"/>' +
      '<animateMotion path="' + path + '" dur="' + (i ? 14 : 20) + 's" begin="-' + (i ? 4 : 11) +
      's" repeatCount="indefinite"/></g></g>');
  });
  $('#heroName').prepend(sky);

  const light = document.createElement('div');
  const canvas = document.createElement('canvas');
  light.className = 'touch-light';
  canvas.className = 'motion-trail';
  canvas.setAttribute('aria-hidden', 'true');
  $('.bg').after(light, canvas);
  const ctx = canvas.getContext('2d');
  const points = [];
  let frame, card;
  const cards = '.proj-stage,.portrait,.skill-card,.tl-item,.now-card,.info-card';
  function size() {
    const d = Math.min(devicePixelRatio, 2);
    canvas.width = innerWidth * d;
    canvas.height = innerHeight * d;
    ctx.setTransform(d,0,0,d,0,0);
  }
  size();
  window.addEventListener('resize', size);
  function trail(now) {
    frame = 0;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    while (points.length && now - points[0].t > 540) points.shift();
    points.forEach((p,i) => {
      const age = Math.max(0, (now - p.t) / 540);
      const prev = points[i-1];
      ctx.globalAlpha = (1-age) ** 2;
      ctx.fillStyle = i % 2 ? '#d4ff5a' : '#92efff';
      ctx.shadowBlur = 9 + 9*p.speed;
      ctx.shadowColor = '#5ee6ff';
      ctx.beginPath();
      ctx.arc(p.x + Math.sin(p.t) * age * 19, p.y - age * 26, 1.7 + p.speed*.7 - age, 0, 2*Math.PI);
      ctx.fill();
      if (!prev || p.first || age > .6) return;
      ctx.strokeStyle = '#9ef8ff';
      ctx.lineWidth = (2 + p.speed*1.5) * (1 - age * 1.6);
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(p.x,p.y);
      ctx.stroke();
    });
    if (points.length) frame = requestAnimationFrame(trail);
  }
  function glow(el, x, y) {
    if (card && card !== el) {
      card.classList.remove('glint');
      if (coarse.matches && card.animate && !reduced.matches) {
        card.animate([{scale:'.985'}, {scale:'1.008',offset:.54}, {scale:'1'}],
          {duration:380,easing:'cubic-bezier(.2,.7,.28,1)'});
      }
    }
    card = el;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const u = (x - box.left) / box.width, v = (y - box.top) / box.height;
    el.style.setProperty('--tilt-axis', (0.5-v) + ' ' + (u-0.5) + ' 0 ' + Math.min(5,Math.hypot(u-.5,v-.5)*9) + 'deg');
    el.style.setProperty('--gx', u * 100 + '%');
    el.style.setProperty('--gy', v * 100 + '%');
    el.classList.add('glint');
  }
  function move(e) {
    if (reduced.matches || e.touches.length !== 1 ||
        e.target.closest('button,a,dialog,.sheet,.cmd,.modal,.tracking-console,input')) return;
    const {clientX:x, clientY:y} = e.touches[0];
    light.style.setProperty('--x', x + 'px');
    light.style.setProperty('--y', y + 'px');
    light.classList.add('on');
    if (!enabled) depth(clamp(x/innerWidth*2-1), clamp(y/innerHeight*2-1));
    const now = performance.now();
    const prev = points[points.length - 1];
    const first = e.type === 'touchstart';
    const speed = first || !prev ? 0 : Math.min(1, Math.hypot(x-prev.x, y-prev.y) / Math.max(1, now-prev.t) / 2);
    points.push({x,y,t:now,first,speed});
    if (!frame) frame = requestAnimationFrame(trail);
    glow(e.target.closest(cards),x,y);
  }
  function release() {
    glow(null);
    light.classList.remove('on');
    if (!enabled) depth(0,0);
  }
  ['touchstart','touchmove'].forEach(type => window.addEventListener(type,move,{passive:true}));
  ['touchend','touchcancel'].forEach(type => window.addEventListener(type,release,{passive:true}));

  document.querySelectorAll('.proj-stage,.portrait,.skill-card').forEach(el => {
    el.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' && !reduced.matches) glow(el,e.clientX,e.clientY);
    });
    el.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse' && card === el) glow(null);
    });
  });

  const dock = $('#dock');
  const ink = document.createElement('i');
  ink.className = 'dock-ink';
  ink.setAttribute('aria-hidden','true');
  dock.prepend(ink);
  const home = $('#dockIndex');
  let pressed, settleTimer;
  function flow() {
    const target = pressed || home;
    ink.style.translate = target.offsetLeft + 'px 0';
    ink.style.width = target.offsetWidth + 'px';
  }
  dock.addEventListener('pointerdown', e => { clearTimeout(settleTimer); pressed = e.target.closest('button'); flow(); });
  function settle() { pressed = null; flow(); }
  window.addEventListener('pointerup', () => { if (pressed) settleTimer = setTimeout(settle,180); });
  dock.addEventListener('pointercancel',settle);
  if (window.ResizeObserver) new ResizeObserver(flow).observe(home);
  window.addEventListener('resize',flow);
  flow();

  // 按实际按钮位置移动高亮，兼容双语和屏幕旋转。
  document.querySelectorAll('.tracking-controls .tracking-seg,.tune-row').forEach(row => {
    function slide() {
      const active = row.querySelector('[aria-pressed=true]');
      if (!active || !active.offsetWidth) { row.classList.remove('has-slider'); return; }
      row.style.setProperty('--tab-x', active.offsetLeft + 'px');
      row.style.setProperty('--tab-y', active.offsetTop + 'px');
      row.style.setProperty('--tab-w', active.offsetWidth + 'px');
      row.style.setProperty('--tab-h', active.offsetHeight + 'px');
      row.classList.add('has-slider');
    }
    new MutationObserver(slide).observe(row, {subtree:true,attributes:true,attributeFilter:['aria-pressed']});
    if (window.ResizeObserver) new ResizeObserver(slide).observe(row);
    slide();
  });
})();

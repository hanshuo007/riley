(function () {
  'use strict';
  var pad = document.getElementById('tracking-pad');
  var coordinates = document.getElementById('tracking-coordinates');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var target = { x: 50, y: 50 };
  var tracker = { x: 50, y: 50 };
  var frame = 0;
  var lastTime = 0;

  function update(time) {
    var elapsed = lastTime ? Math.min(time - lastTime, 80) : 16;
    var blend = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed / 145);
    tracker.x += (target.x - tracker.x) * blend;
    tracker.y += (target.y - tracker.y) * blend;
    var moving = Math.hypot(target.x - tracker.x, target.y - tracker.y) > 0.05;
    if (!moving) {
      tracker.x = target.x;
      tracker.y = target.y;
    }
    pad.style.setProperty('--tracker-x', tracker.x + '%');
    pad.style.setProperty('--tracker-y', tracker.y + '%');
    lastTime = moving ? time : 0;
    frame = moving ? requestAnimationFrame(update) : 0;
  }

  function place(x, y) {
    target.x = Math.max(0, Math.min(100, x));
    target.y = Math.max(0, Math.min(100, y));
    pad.style.setProperty('--target-x', target.x + '%');
    pad.style.setProperty('--target-y', target.y + '%');
    coordinates.textContent = 'X ' + String(Math.round(target.x)).padStart(3, '0') +
      ' · Y ' + String(Math.round(100 - target.y)).padStart(3, '0');
    if (!frame) frame = requestAnimationFrame(update);
  }

  var plane = pad.querySelector('.tracking-grid');
  function placeAtPointer(event) {
    var rect = plane.getBoundingClientRect();
    place((event.clientX - rect.left) * 100 / rect.width, (event.clientY - rect.top) * 100 / rect.height);
  }
  pad.addEventListener('pointermove', function (event) {
    if (event.pointerType !== 'touch') placeAtPointer(event);
  });
  pad.addEventListener('click', function (event) {
    if (event.detail) placeAtPointer(event);
    else place(target.x < 60 ? 75 : 25, target.y < 50 ? 68 : 32);
  });
  var steps = { ArrowUp: [0, -5], ArrowDown: [0, 5], ArrowLeft: [-5, 0], ArrowRight: [5, 0] };
  pad.addEventListener('keydown', function (event) {
    var step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    place(target.x + step[0], target.y + step[1]);
  });
})();

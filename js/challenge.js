/* Project 02 · 十秒追踪挑战 */
(function () {
  'use strict';
  var track = window.HS_TRACK;
  var pad = document.getElementById('tracking-pad');
  if (!track || !pad) return;

  var panel = pad.closest('.tracking-console');
  function find(selector) { return panel.querySelector(selector); }
  function t(key) { return window.HS_I18N.t('game.' + key); }
  var grid = find('.tracking-grid');
  var player = find('.challenge-player');
  var start = find('#challengeStart');
  var count = find('#challengeCount');
  var status = find('.challenge-status');
  var you = find('#challengeYou');
  var pid = find('#challengePid');
  var clock = find('#challengeTime');
  var result = find('.challenge-result');
  var again = find('#challengeAgain');
  var lock = find('#trackingLock');
  var controls = panel.querySelectorAll('[data-track-algo], [data-track-damp], #trackingLock');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var duration = 10000;
  var bestKey = 'hs_challenge_best';
  var game, frame, previous, best;
  var x, y;
  var moves = { ArrowUp: [0, -4], ArrowDown: [0, 4], ArrowLeft: [-4, 0], ArrowRight: [4, 0] };

  function move(px, py) {
    x = Math.max(0, Math.min(100, px));
    y = Math.max(0, Math.min(100, py));
    player.style.left = x + '%';
    player.style.top = y + '%';
  }
  function point(event) {
    if (!game || game.done || !event.isPrimary) return;
    var rect = grid.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (event.type === 'pointerdown') pad.setPointerCapture(event.pointerId);
    move((event.clientX - rect.left) / rect.width * 100, (event.clientY - rect.top) / rect.height * 100);
  }
  pad.addEventListener('pointerdown', point);
  pad.addEventListener('pointermove', point);
  pad.addEventListener('keydown', function (e) {
    if (!game || game.done || !moves[e.key]) return;
    e.preventDefault();
    move(x + moves[e.key][0], y + moves[e.key][1]);
  });

  // 每轴三项振幅之和为 43，轨迹始终落在画布内，并从中心起步。
  function path() {
    var a = 1.1 + Math.random() * 0.6;
    var b = 2.3 + Math.random() * 0.9;
    var c = 4.5 + Math.random() * 1.6;
    var dir = Math.random() < 0.5 ? 1 : -1;
    var bend = Math.random() < 0.5 ? 1 : -1;
    return function (s) {
      return 50 + dir * (26 * Math.sin(a * s) + bend * 12 * Math.sin(b * s) + 5 * Math.sin(c * s));
    };
  }

  function px(v) { return v.toFixed(1) + 'px'; }
  function readout() {
    you.textContent = t('you') + ' ' + px(game.human);
    pid.textContent = 'PID ' + px(game.auto);
    status.style.setProperty('--time-left', 1 - Math.max(0, game.time) / duration);
    clock.textContent = ((duration - Math.max(0, game.time)) / 1000).toFixed(1) + 's';
  }
  function summary() {
    var human = game.sumHuman / duration;
    var auto = game.sumAuto / duration;
    var grade = human <= auto ? 'S' : human <= 1.5 * auto ? 'A' : human <= 2.5 * auto ? 'B' : 'C';
    find('#challengeGrade').textContent = t('grade') + ' ' + grade;
    find('#challengeMean').textContent = t('mean') + ' — ' + t('you') + ' ' + px(human) + ' · PID ' + px(auto);
    find('#challengeWin').hidden = human >= auto;
    find('#challengeBest').textContent = t('best') + ' ' + px(best);
  }
  function finish() {
    game.done = true;
    var score = game.sumHuman / duration;
    best = best == null ? score : Math.min(best, score);
    try {
      var stored = localStorage.getItem(bestKey);
      if (stored && isFinite(+stored) && +stored >= 0) best = Math.min(best, +stored);
      localStorage.setItem(bestKey, String(best));
    } catch (e) { /* 禁用存储时保留本页最佳成绩。 */ }
    if (track.setLocked) track.setLocked(game.locked);
    summary();
    result.hidden = false;
    if (document.activeElement === pad) again.focus({ preventScroll: true });
    pad.disabled = true;
  }

  function tick(now) {
    var elapsed = previous === null ? 0 : now - previous;
    previous = now;
    var before = Math.max(0, game.time);
    game.time = Math.min(duration, game.time + elapsed);
    if (game.time < 0) {
      var digit = String(Math.ceil(-game.time / 1000));
      if (digit !== count.textContent) {
        count.textContent = digit;
        if (!reduced.matches && count.animate) {
          count.animate([{ transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 200 });
        }
      }
    } else {
      count.hidden = true;
      var dt = game.time - before;
      var rect = grid.getBoundingClientRect();
      game.phase += dt / (reduced.matches ? 2000 : 1000);
      var tx = game.pathX(game.phase);
      var ty = game.pathY(game.phase);
      game.auto = game.step(tx, ty, dt, rect);
      game.human = Math.hypot((tx - x) * rect.width / 100, (ty - y) * rect.height / 100);
      // 时间加权，最后一帧只计入剩余的比赛时间。
      game.sumHuman += game.human * dt;
      game.sumAuto += game.auto * dt;
      readout();
      if (game.time >= duration) { finish(); return; }
    }
    frame = requestAnimationFrame(tick);
  }
  function resume() {
    cancelAnimationFrame(frame);
    previous = null;
    if (game && !game.done && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function active(on) {
    panel.classList.toggle('is-challenging', on);
    start.classList.toggle('is-on', on);
    start.setAttribute('aria-pressed', String(on));
    start.disabled = on;
    Array.prototype.forEach.call(controls, function (button) { button.disabled = on; });
    status.hidden = !on;
    pad.setAttribute('data-i18n-aria-label', on ? 'game.control' : 'sim.control');
    pad.setAttribute('aria-label', window.HS_I18N.t(pad.getAttribute('data-i18n-aria-label')));
    if (on) pad.removeAttribute('aria-describedby');
    else pad.setAttribute('aria-describedby', 'tracking-help');
  }
  function leave() {
    cancelAnimationFrame(frame);
    if (track.setLocked) track.setLocked(game.locked);
    game = null;
    active(false);
    pad.disabled = false;
    result.hidden = count.hidden = true;
  }
  function launch() {
    var step = track.beginChallenge(leave);
    game = {
      step: step, time: -3000, phase: 0, pathX: path(), pathY: path(),
      human: 0, auto: 0, sumHuman: 0, sumAuto: 0,
      locked: lock.getAttribute('aria-pressed') === 'true'
    };
    active(true);
    if (track.setLocked) track.setLocked(true);
    move(50, 50);
    readout();
    count.textContent = '';
    count.hidden = false;
    pad.focus({ preventScroll: true });
    var box = pad.getBoundingClientRect();
    if (!panel.closest('dialog') && (box.bottom > innerHeight - 80 || box.top < 70)) {
      pad.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' });
    }
    resume();
  }
  function exit() {
    track.setMode('manual');
    start.focus({ preventScroll: true });
  }
  document.addEventListener('visibilitychange', resume);
  panel.addEventListener('keydown', function (e) {
    if (game && e.key === 'Escape') exit();
  });
  window.addEventListener('hs:langchange', function () {
    if (!game) return;
    readout();
    if (game.done) summary();
  });
  start.addEventListener('click', launch);
  again.addEventListener('click', launch);
  find('#challengeExit').addEventListener('click', exit);
  track.play = launch;
})();

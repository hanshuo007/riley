/* 手机导航与触屏仿真提示 */
(function () {
  'use strict';
  var dock = document.getElementById('dock');
  var sheet = document.getElementById('dockSheet');
  var mobile = matchMedia('(max-width:767px)');
  var touch = matchMedia('(pointer:coarse)');
  var last = window.scrollY, frame = 0, idle;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function expand() {
    clearTimeout(idle);
    dock.classList.remove('is-compact');
  }
  function update() {
    frame = 0;
    var y = Math.max(0, window.scrollY);
    var travel = Math.abs(y - last);
    last = y;
    if (!mobile.matches || reduced.matches || y <= 48 ||
        y + innerHeight >= document.documentElement.scrollHeight - 2 ||
        sheet.classList.contains('is-open') || dock.querySelector(':focus-visible')) {
      expand();
    } else if (travel > 1) {
      dock.classList.add('is-compact');
      clearTimeout(idle);
      idle = setTimeout(expand, 340);
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  if (dock && sheet) {
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    dock.addEventListener('focusin', schedule);
    // 手指落下后保持按钮位置不动，抬起后再展开。
    dock.addEventListener('pointerdown', function () { clearTimeout(idle); });
    ['pointerup','pointercancel','lostpointercapture'].forEach(function (name) {
      dock.addEventListener(name, function () { clearTimeout(idle); idle = setTimeout(expand, 100); });
    });
    new MutationObserver(schedule).observe(sheet, { attributes: true, attributeFilter: ['class'] });
  }
  function hint() {
    var el = document.getElementById('tracking-help');
    var key = touch.matches ? 'sim.helpTouch' : 'sim.help';
    el.setAttribute('data-i18n', key);
    el.textContent = window.HS_I18N.t(key);
  }
  hint();
  if (touch.addEventListener) touch.addEventListener('change', hint);
  else touch.addListener(hint);
})();

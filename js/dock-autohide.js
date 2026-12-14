/* 手机导航与触屏仿真提示 */
(function () {
  'use strict';
  var dock = document.getElementById('dock');
  var sheet = document.getElementById('dockSheet');
  var mobile = matchMedia('(max-width:767px)');
  var touch = matchMedia('(pointer:coarse)');
  var last = window.scrollY, down = 0, frame = 0;
  function update() {
    frame = 0;
    var y = Math.max(0, window.scrollY);
    var dy = y - last;
    last = y;
    if (!mobile.matches || y <= 1 || y + innerHeight >= document.documentElement.scrollHeight - 2 ||
        dy < 0 || sheet.classList.contains('is-open') || dock.querySelector(':focus-visible')) {
      down = 0;
      dock.classList.remove('is-hidden');
    } else {
      down += dy;
      if (down > 12) dock.classList.add('is-hidden');
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  if (dock && sheet) {
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    dock.addEventListener('focusin', schedule);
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

/* 北京时间，访客所在时区不参与计算。 */
(function () {
  'use strict';
  var root = document.documentElement;
  var forced = new URLSearchParams(location.search).get('daypart');
  if (/^(dawn|day|dusk|night|late)$/.test(forced)) {
    root.setAttribute('data-daypart', forced);
    return;
  }
  var clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai', hourCycle: 'h23', hour: '2-digit'
  });
  function update() {
    var h = Number(clock.format(new Date()));
    var next = h < 5 ? 'late' : h < 8 ? 'dawn' : h < 17 ? 'day' : h < 20 ? 'dusk' : 'night';
    if (root.getAttribute('data-daypart') !== next) root.setAttribute('data-daypart', next);
  }
  update();
  setInterval(update, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) update(); });
})();

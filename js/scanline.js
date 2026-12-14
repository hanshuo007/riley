/* 只在首次进入视口时生成临时副本。原始标题始终保留在无障碍树中。 */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || !window.IntersectionObserver) return;

  function scan(head) {
    var copy = document.createElement('div');
    copy.className = 'scan-copy';
    copy.setAttribute('aria-hidden', 'true');
    Array.prototype.forEach.call(head.children, function (el) {
      copy.appendChild(el.cloneNode(true));
    });
    head.appendChild(copy);
    head.classList.add('scanning');
    // 只在副本上解码，保持原始标题、宽度和读屏顺序。
    var title = copy.querySelector('.section-title');
    var original = head.querySelector('.section-title');
    var start = performance.now();
    var glyphs = '01+/×#';
    title.style.width = original.offsetWidth + 'px';
    title.style.whiteSpace = 'nowrap';
    title.style.overflow = 'hidden';
    function decode(now) {
      if (!copy.isConnected) return;
      var tick = Math.floor((now - start) / 55);
      var text = original.textContent;
      title.textContent = text.split('').map(function (letter, i) {
        return tick >= 3 + i * 7 / text.length ? letter : glyphs[(tick + i) % glyphs.length];
      }).join('');
      if (tick < 10) requestAnimationFrame(decode);
    }
    requestAnimationFrame(decode);
    function finish() {
      if (!copy.parentNode) return;
      head.removeChild(copy);
      head.classList.remove('scanning');
      head.classList.add('scanned');
      setTimeout(function () { head.classList.remove('scanned'); }, 220);
    }
    copy.addEventListener('animationend', finish);
    setTimeout(finish, 850);
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.intersectionRatio < 0.4) return;
      observer.unobserve(entry.target);
      if (!reduce.matches) scan(entry.target);
    });
  }, { threshold: 0.4 });
  Array.prototype.forEach.call(document.querySelectorAll('.section-head'), function (head) {
    observer.observe(head);
  });
})();

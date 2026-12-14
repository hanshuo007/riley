/* 技术标签按可用空间折叠；不依赖脚本时直接显示完整列表。 */
(function () {
  'use strict';
  var narrow = matchMedia('(max-width:767px)');
  Array.prototype.forEach.call(document.querySelectorAll('.proj .tags'), function (group) {
    var tags = group.querySelectorAll('span');
    if (tags.length <= 4) return;
    var toggle = document.createElement('button');
    var expanded = false;
    toggle.type = 'button';
    toggle.className = 'tag-toggle';
    group.appendChild(toggle);
    function render() {
      var limit = narrow.matches ? 4 : 6;
      var extra = Math.max(tags.length - limit, 0);
      Array.prototype.forEach.call(tags, function (tag, i) { tag.hidden = i >= limit && !expanded; });
      toggle.hidden = !extra;
      toggle.textContent = expanded ? '−' : '+' + extra;
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.setAttribute('aria-label', window.HS_I18N.t(expanded ? 'tags.less' : 'tags.more'));
    }
    toggle.addEventListener('click', function () { expanded = !expanded; render(); });
    window.addEventListener('hs:langchange', render);
    if (narrow.addEventListener) narrow.addEventListener('change', render);
    else narrow.addListener(render);
    render();
  });
})();

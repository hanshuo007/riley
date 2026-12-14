/* ⌘K · 精确输入才执行；普通筛选与选中逻辑仍交给主面板。 */
(function () {
  'use strict';
  var panel = document.getElementById('cmd');
  var input = document.getElementById('cmdInput');
  var list = document.getElementById('cmdList');
  if (!panel || !input || !list) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var timer, output, stopRain;
  var fortunes = [
    ["sizeof is an operator, not a function — sizeof x works without parentheses when x is an expression.","sizeof 是运算符，不是函数——对表达式使用时可以不加括号：sizeof x。"],
    ["a[i] is defined as *(a + i), so i[a] is also legal: 2[\"abc\"] == 'c'.","a[i] 的定义就是 *(a + i)，所以 i[a] 也合法：2[\"abc\"] == 'c'。"],
    ["In C, the character literal 'a' has type int, so sizeof('a') == sizeof(int).","在 C 里字符常量 'a' 的类型是 int，所以 sizeof('a') == sizeof(int)。"],
    ["printf returns the number of characters it printed.","printf 的返回值是它输出的字符个数。"],
    ["Since C99, reaching the end of main without a return is the same as return 0.","从 C99 起，main 函数执行到末尾没有 return，相当于 return 0。"],
    ["i = i++; is undefined behavior — the compiler may do anything.","i = i++; 是未定义行为 (undefined behavior)，编译器怎么处理都算\"对\"。"],
    ["Every recursive call gets its own stack frame. Forget the base case and you get a stack overflow.","每次递归调用都有自己的栈帧 (stack frame)；忘了写终止条件，就会栈溢出。"],
    ["Dereferencing a NULL pointer is undefined behavior, not a guaranteed crash.","解引用空指针是未定义行为，并不保证一定会崩溃。"]
  ];

  function text(en, zh) {
    return document.documentElement.getAttribute('data-lang') === 'zh' ? zh : en;
  }
  function cancel() {
    clearTimeout(timer);
    if (stopRain) stopRain();
    output = null;
  }
  function close() {
    document.getElementById('cmdBackdrop').click();
  }
  function reset() {
    cancel();
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function print(lines, action, interval) {
    list.textContent = '';
    output = document.createElement('li');
    output.className = 'cmd-output';
    output.setAttribute('role', 'log');
    list.appendChild(output);
    input.select();
    var index = 0;
    function next() {
      var line = document.createElement('div');
      line.textContent = lines[index++];
      output.appendChild(line);
      list.scrollTop = list.scrollHeight;
      if (index < lines.length) timer = setTimeout(next, interval || 120);
      else if (action) timer = setTimeout(action, 620);
    }
    next();
  }
  function simulator(play) {
    close();
    var consoleEl = document.querySelector('.tracking-console');
    if (!consoleEl || !window.HS_TRACK) return;
    consoleEl.scrollIntoView({ block: 'center', behavior: play || reduce.matches ? 'instant' : 'smooth' });
    if (play) window.HS_TRACK.play();
    else {
      window.HS_TRACK.setAlgo('pid');
      window.HS_TRACK.setMode('fig8');
    }
  }
  function contact() {
    close();
    var section = document.getElementById('contact');
    var title = section.querySelector('.section-head');
    section.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'instant' : 'smooth' });
    if (reduce.matches) return;
    function flash() {
      title.classList.add('contact-flash');
      setTimeout(function () { title.classList.remove('contact-flash'); }, 580);
    }
    if (!window.IntersectionObserver) { flash(); return; }
    var observer = new IntersectionObserver(function (entries) {
      if (entries[0].intersectionRatio < 0.95) return;
      observer.disconnect();
      flash();
    }, { threshold: 0.95 });
    observer.observe(title);
    setTimeout(function () { observer.disconnect(); }, 2400);
  }

  // 代码雨仅在命令运行期间创建；关闭面板、输入和点击均可提前结束。
  function matrix() {
    print([text('Wake up, visitor.', '醒醒，访客。')]);
    if (reduce.matches) return;
    var canvas = document.createElement('canvas');
    canvas.className = 'cmd-matrix';
    canvas.setAttribute('aria-hidden', 'true');
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var chars = '01{}();*&';
    var drops = [];
    var size = 18;
    function resize() {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      ctx.fillStyle = '#070a0d';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = '16px monospace';
      drops.length = 0;
      for (var x = 0; x < canvas.width; x += size) drops.push(Math.random() * canvas.height);
    }
    function draw() {
      ctx.fillStyle = 'rgba(7,10,13,.12)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#d4ff5a';
      drops.forEach(function (y, i) {
        ctx.fillText(chars.charAt(Math.floor(Math.random() * chars.length)), i * size, y);
        drops[i] = y > canvas.height && Math.random() > 0.85 ? 0 : y + size;
      });
    }
    resize();
    document.body.appendChild(canvas);
    window.addEventListener('resize', resize);
    var rain = setInterval(draw, 44);
    var stop = setTimeout(end, 3000);
    function end() {
      clearTimeout(stop);
      clearInterval(rain);
      window.removeEventListener('resize', resize);
      canvas.remove();
      stopRain = null;
    }
    stopRain = end;
    canvas.addEventListener('click', function () { end(); input.focus({ preventScroll: true }); });
  }

  function ping() {
    var lines = [];
    for (var i = 1; i <= 4; i++) {
      var ms = 8 + Math.floor(Math.random() * 23);
      lines.push(text('64 bytes from ustb: icmp_seq=' + i + ' time=' + ms + 'ms',
        '来自 ustb 的回复：64 字节，序号 ' + i + '，时间 ' + ms + 'ms'));
    }
    lines.push(text('4 packets transmitted, 4 received, 0% packet loss', '已发送 4 个数据包，收到 4 个，丢包率 0%'));
    print(lines);
  }

  var commands = {
    'help': function () {
      print([
        text('Type a section name to jump to it.', '输入栏目名称即可跳转。'),
        text('Search “copy” to copy email or WeChat ID.', '搜索「复制」可复制邮箱或微信号。'),
        text('↑ ↓ Select · Enter Run · Esc Back', '↑ ↓ 选择 · 回车执行 · Esc 返回'),
        text('Some commands are not listed. Curious?', '有些命令没有列出来。好奇吗？')
      ]);
    },
    'whoami': function () {
      print([text('riley — automation undergrad @ USTB, tracking things that move.',
        'riley —— 北京科技大学自动化本科生，追踪一切会动的东西。')]);
    },
    'sudo hire riley': function () {
      print([text('[sudo] password for visitor: ********', '[sudo] 访客密码：********'),
        text('Permission granted. Opening contact channel…', '已获授权。正在打开联系渠道……')], contact, 800);
    },
    'pid --tune': function () {
      var k = window.HS_TRACK.gains();
      print(['Kp=' + k.kp + ' Ki=' + k.ki + ' Kd=' + k.kd,
        text('Switching simulator to PID mode…', '正在将仿真器切换至 PID 模式……')], function () { simulator(false); });
    },
    'play': function () { simulator(true); },
    'fortune': function () {
      var pair = fortunes[Math.floor(Math.random() * fortunes.length)];
      print([text(pair[0], pair[1])]);
    },
    'matrix': matrix,
    'ping ustb': ping,
    'exit': close
  };

  input.addEventListener('keydown', function (event) {
    if (event.isComposing || event.keyCode === 229) return;
    var key = event.key;
    if (key === 'Enter') {
      var raw = input.value.trim();
      var name = raw.toLowerCase();
      var known = Object.prototype.hasOwnProperty.call(commands, name);
      if (!name || (!known && list.querySelector('.cmd-item'))) return;
      cancel();
      if (known) commands[name]();
      else print([text('zsh: command not found: ', 'zsh: 未找到命令：') + raw]);
    } else if (output && key === 'Escape') reset();
    else if (!output || (key !== 'ArrowUp' && key !== 'ArrowDown')) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  input.addEventListener('input', cancel, true);
  window.addEventListener('hs:langchange', cancel);
  new MutationObserver(function () {
    if (!panel.classList.contains('is-open')) cancel();
  }).observe(panel, { attributes: true, attributeFilter: ['class'] });
})();

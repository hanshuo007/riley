/* =========================================================
   韩硕 · 个人主页 —— 双语词典（中 / EN）
   默认英文；?lang=zh|en 可强制指定；选择会记在 localStorage
   ========================================================= */
(function () {
  'use strict';

  var DICT = {
    en: {
      'meta.title': 'Han Shuo (Riley) · Personal Site',
      'meta.desc': 'Han Shuo (Riley) — Automation engineering undergraduate at the University of Science and Technology Beijing. Working on dual-axis visual tracking research, learning C, Python and deep learning.',

      'aria.nav': 'Main navigation',
      'aria.cmd': 'Open command palette (Ctrl or Command + K)',
      'aria.cmdTitle': 'Ctrl / Command + K',
      'aria.burger': 'Open menu',
      'aria.cmdPanel': 'Command palette',
      'aria.cmdInput': 'Search commands',
      'aria.thumbs': 'Switch screenshot',
      'aria.top': 'Back to top',
      'aria.lang': 'Switch language',
      'aria.scroll': 'Scroll down',
      'aria.heroName': 'Han Shuo, Riley',
      'aria.loader': 'Loading',

      'nav.brand': 'Riley',
      'nav.sub': 'HAN SHUO',
      'nav.about': 'About',
      'nav.work': 'Experience',
      'nav.projects': 'Projects',
      'nav.skills': 'Skills',
      'nav.contact': 'Contact',
      'nav.lang': 'Switch language',
      'menu.foot': 'HAN SHUO RILEY · PERSONAL SITE',

      'hero.hi': "Hi, I'm",
      'hero.role': "At USTB, I’m working on dual-axis visual tracking with my advisor and preparing my student research project (SRTP).",
      'hero.btnWork': "Explore Projects",
      'hero.try': 'Try tracking',
      'hero.tap': 'Tap to light up RILEY',
      'hero.lit': 'All targets locked',
      'sim.advanced': 'Tune',
      'sim.expand': 'Expand',
      'sim.close': 'Exit full screen',
      'sim.tap': 'Tap to move the dot. Lock to drag.',
      'game.tip': 'Follow the dot with the cyan box for 10s.',
      'hero.btnContact': 'Get in Touch',
      'hero.cursorWork': "Projects",
      'hero.cursorTalk': "Let's talk",
      'hero.scroll': 'SCROLL',
      'hero.cursorTop': 'Back to top',

      'about.title': 'About',
      'about.en': '关于',
      'about.p1': "I'm Han Shuo (Riley), a 2026-entry undergraduate in Automation at the University of Science and Technology Beijing. I'm currently working on a dual-axis visual tracking research project under my advisor's supervision, and preparing my SRTP project.",
      'about.p2': 'This year is mostly about building fundamentals: getting solid at C and Python, and starting on deep learning. Outside coursework, most of my time goes to the lab and to code — this page is here to introduce me and to keep track of what I am working on.',
      'about.name': 'Han Shuo · Riley',
      'about.school': 'USTB · Automation',
      'about.photoAlt': 'Photo of Han Shuo',

      'info.role': 'Role',
      'info.roleV': 'Automation · Undergraduate',
      'info.school': 'School',
      'info.schoolV': 'University of Science and Technology Beijing',
      'info.years': 'Years',
      'info.yearsV': '2026 — 2030',
      'info.focus': 'Focus',
      'info.focusV': 'Visual tracking · Deep learning · AI applications',
      'info.status': 'Status',
      'info.statusV': 'Open to collaboration',

      'now.title': 'Now',
      'now.1t': 'Do',
      'now.1v': 'Dual-axis visual tracking research',
      'now.2t': 'Prep',
      'now.2v': 'SRTP project',
      'now.3t': 'Learn',
      'now.3v': 'C · Python · Deep learning',
      'now.4t': 'Lead',
      'now.4v': 'Winter innovation camp team (AI + software track)',

      'work.title': 'Experience',
      'work.en': '经历',
      'work.1year': '2026 — Present',
      'work.1h': 'Dual-Axis Visual Tracking Research',
      'work.1org': 'Advisor-supervised · Research member',
      'work.1p': 'Working on dual-axis visual tracking research under my advisor\'s supervision, learning visual tracking and deep learning methods from the ground up.',
      'work.1t1': 'Visual tracking',
      'work.1t2': 'Deep learning',
      'work.1t3': 'Research training',
      'work.2year': 'Winter',
      'work.2h': 'Innovation Camp · AI + Software Track',
      'work.2org': 'Team captain',
      'work.2p': 'Leading a team in the AI + software track of the winter innovation camp, delivering the assigned challenge.',
      'work.2t1': 'AI applications',
      'work.2t2': 'Software development',
      'work.2t3': 'Teamwork',
      'work.3year': '2026 — 2030',
      'work.3h': 'University of Science and Technology Beijing · Automation',
      'work.3org': 'Undergraduate',
      'work.3p': 'Enrolled in 2026, expected to graduate in 2030. Currently focused on C, Python and deep learning fundamentals.',
      'work.3t1': 'Automation',
      'work.3t2': 'C',
      'work.3t3': 'Python',

      'projects.title': 'Projects',
      'projects.en': '项目',
      'p1.h': 'Dadao Huifu Team · Official Site',
      'p1.role': 'Site builder / Tech lead',
      'p1.p': "I wrote the Markdown renderer and page templates for our Fuyang winter recruitment site. Each push triggers GitHub Actions to build the pages and publish them to our custom domain via GitHub Pages.",
      'p1.sub': 'The site includes admissions guides, Q&A, downloadable materials and announcements, plus a Netlify mirror as a backup route.',
      'p1.t1': 'Static site',
      'p1.t2': 'Node.js',
      'p1.t3': 'Markdown',
      'p1.t4': 'GitHub Actions',
      'p1.t5': 'GitHub Pages',
      'p1.t6': 'Custom domain',
      'p1.link1': 'Visit site',
      'p1.link2': 'Source',
      'p1.cursorOpen': 'Open',
      'p1.cursorSrc': 'Source',
      'p1.alt1': 'Screenshot of the Dadao Huifu team site homepage',
      'p1.alt2': 'Screenshot of an inner page of the Dadao Huifu team site',
      'p1.alt3': 'Mobile screenshot of the Dadao Huifu team site',
      'p1.thumb1': 'Homepage',
      'p1.thumb2': 'Inner page',
      'p1.thumb3': 'Mobile',
      'p1.cursorSwitch': 'Switch',
      'p2.bar': "Tracking simulation",
      'sim.control': "Place a tracking target",
      'sim.target': "Target",
      'sim.frame': "Tracker",
      'sim.helpTouch': "Tap to move the target. Lock the canvas to drag.",
      'tags.more': "Show more technologies",
      'tags.less': "Show fewer technologies",
      'game.quick': '10s challenge',
      'game.start': "Challenge",
      'game.you': "YOU",
      'game.mean': "Mean error",
      'game.grade': "Grade",
      'game.win': "You out-tracked the controller.",
      'game.best': "Best",
      'game.again': "Again",
      'game.exit': "Exit",
      'game.control': "Follow the target with the cyan box using the pointer or arrow keys",
      'sim.help': "Move the pointer, tap, or use the arrow keys to place a target.",
      'p2.h': 'Dual-Axis Visual Tracking Research',
      'p2.role': 'Research member · Advisor-supervised',
      'p2.p': "I’m studying visual tracking with my advisor. This browser simulation illustrates one question: how does a tracker catch up when a target changes position on two axes?",
      'p2.t1': 'Visual tracking',
      'p2.t2': 'Deep learning',
      'p2.t3': 'Research training',
      'p2.t4': 'In progress',

      'skills.title': 'Skills',
      'skills.en': '技能',
      'sA.h': 'Programming Languages',
      'sA.desc': 'From syntax to being able to write complete small programs on my own — still focused on building a solid foundation.',
      'sA.c1': 'C',
      'sA.c2': 'Python',
      'sB.h': 'Machine Learning',
      'sB.desc': 'Just getting started with deep learning, learning as I go through the project, with a focus on vision.',
      'sB.c1': 'Deep learning',
      'sB.c2': 'Visual tracking',
      'sB.c3': 'AI applications',
      'sC.h': 'Research & Collaboration',
      'sC.desc': "Doing research under my advisor's supervision, and learning how to see one thing through properly.",
      'sC.c1': 'SRTP project',
      'sC.c2': 'Dual-axis visual tracking',
      'sC.c3': 'Leading a camp team',
      'sD.h': 'Frontend & Tooling',
      'sD.desc': 'The stack I use to build sites: writing the pages and the build scripts myself, then building and publishing automatically on push.',
      'sD.c1': 'HTML / CSS / JS',
      'sD.c2': 'Node.js',
      'sD.c3': 'GitHub Actions',
      'sD.c4': 'GitHub Pages',

      'contact.title': 'Contact',
      'contact.en': '联系',
      'contact.big': 'Have an idea?<br>Let\'s talk.',
      'contact.mailHint': 'Click to copy',
      'contact.cursorCopy': 'Copy',
      'contact.send': 'Send email',
      'contact.cursorMail': 'Email',
      'contact.wechat': 'WeChat',
      'contact.note': 'Click the email or WeChat to copy it, or hit “Send email” to open your mail client.',

      'sim.modeGroup': 'Target motion mode',
      'sim.algoGroup': 'Tracking algorithm',
      'sim.modeManual': 'Manual',
      'sim.modeFig8': 'Figure-8',
      'sim.algoDirect': 'Direct',
      'sim.algoPid': 'PID Damped',
      'sim.error': 'Error',

      'cmd.particles': 'Toggle background particles',
      'cmd.particlesSub': 'Particles',
      'cmd.trackCursor': 'Toggle tracking cursor',
      'cmd.trackCursorSub': 'T',
      'cmd.eggUstb': 'Easter egg · USTB',
      'cmd.eggUstbSub': 'ustb',
      'cmd.eggTrack': 'Easter egg · Tracking',
      'cmd.eggTrackSub': 'tracking',

      'toast.particlesOn': 'Background particles: ON',
      'toast.particlesOff': 'Background particles: OFF',
      'toast.trackOn': 'Tracking cursor: ON',
      'toast.trackOff': 'Tracking cursor: OFF',
      'toast.trackDesktop': 'The tracking cursor needs a mouse — try it on desktop.',
      'hint.trackOn': 'Tracking Cursor: ON',
      'hint.trackOff': 'Tracking Cursor: OFF',

      'egg.ustb1': '$ whoami',
      'egg.ustb2': 'han shuo · riley — automation @ USTB',
      'egg.ustb3': 'class of 2026 — 2030 · status: building things',
      'egg.track1': '$ track --target dual-axis',
      'egg.track2': 'tracker locked · error converging',
      'egg.track3': 'hint: press T for the tracking cursor',

      'footer.major': 'USTB Automation',
      'footer.copy': 'Han Shuo RILEY',

      'footer.tag': 'Personal site · Updated regularly',
      'footer.top': 'Back to top',

      'cmd.placeholder': 'Type a command or search…',
      'cmd.select': 'select',
      'cmd.run': 'run',
      'cmd.empty': 'No matching commands',
      'cmd.goAbout': 'Go to · About',
      'cmd.goWork': 'Go to · Experience',
      'cmd.goProjects': 'Go to · Projects',
      'cmd.goSkills': 'Go to · Skills',
      'cmd.goContact': 'Go to · Contact',
      'cmd.copyMail': 'Copy email',
      'cmd.copyMailSub': 'Copy',
      'cmd.copyWechat': 'Copy WeChat ID',
      'cmd.copyWechatSub': 'WeChat',
      'cmd.openGithub': 'Open GitHub',
      'cmd.openProj': 'Open · Dadao Huifu team site',
      'cmd.openProjSub': 'Project',
      'cmd.top': 'Back to top',
      'cmd.topSub': 'Top',
      'cmd.lang': 'Switch language · 中文',
      'cmd.langSub': 'Language',

      'toast.copied': 'Copied: ',
      'toast.copyFail': 'Copy failed — please copy manually',

      /* —— 手机端：底部胶囊导航 / 抽屉 / 划卡 —— */
      'aria.dock': 'Quick navigation',
      'aria.dockIndex': 'Open section index',
      'aria.dockSearch': 'Search and commands',
      'aria.dockTop': 'Back to top',
      'aria.dockClose': 'Close',
      'dock.index': 'Contents',
      'dock.search': 'Search',
      'dock.top': 'Top',
      'dock.sec.top': 'Home',
      'dock.sec.about': 'About',
      'dock.sec.work': 'Experience',
      'dock.sec.projects': 'Projects',
      'dock.sec.skills': 'Skills',
      'dock.sec.contact': 'Contact',
      'sheet.hint': 'Swipe down to close',
      'sim.lock': 'Lock canvas',
      'sim.unlock': 'Unlock',
      'sim.lockOn': 'Canvas locked — drag the blue target',
      'sim.lockOff': 'Canvas unlocked — swipe to scroll',
      'skills.swipe': 'Swipe to browse',
      'p1.swipe': 'Swipe to switch screenshots',

      /* —— 时段状态（BEIJING 时钟旁） —— */
      'clock.lab': 'Lab / Coursework',
      'clock.morning': 'Morning session',
      'clock.noon': 'Lunch break',
      'clock.afternoon': 'Lab / Coursework',
      'clock.evening': 'Evening study',
      'clock.night': 'Winding down',
      'clock.late': 'Late-night coding',

      /* —— 大学四年进度刻度条 —— */
      'years.title': 'Degree progress',
      'years.y1': 'Year 1 · Foundations',
      'years.y2': 'Year 2 · Core',
      'years.y3': 'Year 3 · Projects',
      'years.y4': 'Year 4 · Thesis',
      'years.now': 'Now',

      /* —— Now 卡片新增行 —— */
      'now.5t': 'Focus',
      'now.5v': 'Tracking algorithms · Control theory',

      /* —— Skills ↔ Projects 联动 —— */
      'skill.linkHint': 'Linked project',
      'skill.linked': 'Linked to',

      /* —— Project 02 新增模式 / 预设 / 示波器 —— */
      'sim.modeStep': 'Step',
      'sim.dampUnder': 'Underdamped',
      'sim.dampCritical': 'Critical',
      'sim.dampGroup': 'Damping preset',
      'sim.scope': 'Error over time',
      'sim.stepHint': 'Target jumps to a new position every ~2s',

      /* —— Project 01 双路线 + Notes 浮层 —— */
      'p1.routePrimary': 'Primary · GitHub Pages',
      'p1.routeMirror': 'Mirror · Netlify',
      'p1.notes': 'Notes',
      'p2.notes': 'Notes',
      'notes.title': 'Technical notes',
      'notes.close': 'Close',
      'notes.p1h': 'Dadao Huifu Team · Build pipeline',
      'notes.p1s1': 'Markdown sources',
      'notes.p1s1d': 'Guides, Q&A and announcements written as Markdown files.',
      'notes.p1s2': 'Node.js renderer',
      'notes.p1s2d': 'Custom renderer and page templates turn Markdown into static HTML.',
      'notes.p1s3': 'GitHub Actions → Pages / Netlify',
      'notes.p1s3d': 'Every push builds the site and publishes to the custom domain, with a Netlify mirror as backup.',
      'notes.p2h': 'Dual-axis visual tracking · Research notes',
      'notes.p2s1': 'Problem',
      'notes.p2s1d': 'How does a tracker catch up when the target moves on two axes at once?',
      'notes.p2s2': 'Model',
      'notes.p2s2d': 'Compare a first-order follower against a PID-damped controller — overshoot versus smooth convergence.',
      'notes.p2s3': 'Status',
      'notes.p2s3d': 'Research in progress with my advisor. Notes will be expanded as the work continues.',

      /* —— ⌘K 新增命令 —— */
      'cmd.bio': 'Copy short bio',
      'cmd.bioSub': '2 sentences + link',
      'cmd.sound': 'Toggle UI sound',
      'cmd.soundSub': 'Web Audio',
      'cmd.soundOn': 'UI sound: ON',
      'cmd.soundOff': 'UI sound: OFF',
      'cmd.replay': 'Replay intro',
      'cmd.replaySub': 'Preloader',
      'cmd.print': 'Print / Save as Resume PDF',
      'cmd.printSub': 'A4',
      'cmd.reel': 'Watch promo reel',
      'cmd.reelSub': 'Video',
      'reel.title': 'Promo reel',
      'reel.coming': 'Coming soon — the reel has not been published yet.',
      'reel.close': 'Close',

      'toast.soundOn': 'UI sound: ON',
      'toast.soundOff': 'UI sound: OFF',
      'toast.bioCopied': 'Short bio copied',
      'toast.replay': 'Replaying intro…',
      'toast.reelSoon': 'Promo reel — coming soon',

      /* —— 微信二维码名片 —— */
      'wechat.title': 'WeChat',
      'wechat.hint': 'Scan to add me, or copy the ID below',
      'wechat.id': 'WeChat ID',
      'wechat.noqr': 'QR code slot — add img/wechat-qr.png to enable',

      /* —— 打印简历 —— */
      'print.resume': 'Resume'
    },

    zh: {
      'meta.title': '韩硕 Riley · 个人主页',
      'meta.desc': '韩硕（Riley）的个人主页 —— 北京科技大学自动化专业在读，做双轴视觉追踪研究，正在学 C、Python 与深度学习。',

      'aria.nav': '主导航',
      'aria.cmd': '打开命令面板（Ctrl 或 Command + K）',
      'aria.cmdTitle': 'Ctrl / Command + K',
      'aria.burger': '打开菜单',
      'aria.cmdPanel': '命令面板',
      'aria.cmdInput': '搜索命令',
      'aria.thumbs': '切换截图',
      'aria.top': '回到顶部',
      'aria.lang': '切换语言',
      'aria.scroll': '向下滚动',
      'aria.heroName': '韩硕 Riley',
      'aria.loader': '加载中',

      'nav.brand': '韩硕',
      'nav.sub': 'RILEY',
      'nav.about': '关于',
      'nav.work': '经历',
      'nav.projects': '项目',
      'nav.skills': '技能',
      'nav.contact': '联系',
      'nav.lang': '切换语言',
      'menu.foot': '韩硕 RILEY · 个人主页',

      'hero.hi': '你好，我是',
      'hero.role': "我在北京科技大学跟随导师研究双轴视觉追踪，也在筹备本科生科研训练项目（SRTP）。",
      'hero.btnWork': "查看项目",
      'hero.try': '体验视觉追踪',
      'hero.tap': '点亮名字里的每个字',
      'hero.lit': '全部锁定',
      'sim.advanced': '调参',
      'sim.expand': '全屏',
      'sim.close': '退出全屏',
      'sim.tap': '轻点放置目标，锁定后可拖动。',
      'game.tip': '拖动青色方框，跟紧蓝点 10 秒。',
      'hero.btnContact': '联系我',
      'hero.cursorWork': "看项目",
      'hero.cursorTalk': '聊一聊',
      'hero.scroll': 'SCROLL',
      'hero.cursorTop': '回到顶部',

      'about.title': '关于',
      'about.en': 'ABOUT',
      'about.p1': '我是韩硕，北京科技大学自动化专业 2026 级本科生。现在在导师指导下参与双轴视觉追踪的研究项目，同时在准备 SRTP 项目。',
      'about.p2': '这一年主要在打基础：把 C 和 Python 写扎实，开始接触深度学习。课业之外的时间基本都花在实验室和代码上 —— 这个主页用来介绍我自己，也记录正在做的事。',
      'about.name': '韩硕 · Riley',
      'about.school': '北京科技大学 · 自动化',
      'about.photoAlt': '韩硕的照片',

      'info.role': '身份',
      'info.roleV': '自动化专业 · 本科在读',
      'info.school': '学校',
      'info.schoolV': '北京科技大学',
      'info.years': '学年',
      'info.yearsV': '2026 — 2030',
      'info.focus': '关注',
      'info.focusV': '视觉追踪 · 深度学习 · AI 应用',
      'info.status': '状态',
      'info.statusV': '开放交流与合作',

      'now.title': '最近在',
      'now.1t': '做',
      'now.1v': '双轴视觉追踪研究项目',
      'now.2t': '备',
      'now.2v': 'SRTP 项目',
      'now.3t': '学',
      'now.3v': 'C · Python · 深度学习',
      'now.4t': '带',
      'now.4v': '寒假科创营 AI+软件赛道小队',

      'work.title': '经历',
      'work.en': 'EXPERIENCE',
      'work.1year': '2026 — 至今',
      'work.1h': '双轴视觉追踪研究项目',
      'work.1org': '导师指导 · 研究成员',
      'work.1p': '在导师指导下参与双轴视觉追踪方向的研究，从基础开始学习视觉追踪与深度学习的相关方法。',
      'work.1t1': '视觉追踪',
      'work.1t2': '深度学习',
      'work.1t3': '科研训练',
      'work.2year': '寒假',
      'work.2h': '科创营 · AI+软件赛道',
      'work.2org': '小队队长',
      'work.2p': '作为小队队长参加寒假科创营 AI+软件赛道，带队完成赛题。',
      'work.2t1': 'AI 应用',
      'work.2t2': '软件开发',
      'work.2t3': '团队协作',
      'work.3year': '2026 — 2030',
      'work.3h': '北京科技大学 · 自动化专业',
      'work.3org': '本科在读',
      'work.3p': '2026 年入学，预计 2030 年毕业。目前主要在学 C、Python 与深度学习基础。',
      'work.3t1': '自动化',
      'work.3t2': 'C',
      'work.3t3': 'Python',

      'projects.title': '项目',
      'projects.en': 'PROJECTS',
      'p1.h': '打道回阜队 · 小队官网',
      'p1.role': '建站 / 技术负责人',
      'p1.p': "我为北科大安徽分团阜阳队的寒招网站编写了 Markdown 渲染器和页面模板。每次推送内容后，GitHub Actions 都会自动构建页面，通过 GitHub Pages 发布到自有域名。",
      'p1.sub': '站点包含报考手册、答疑、资料下载与公告，另同步一份 Netlify 镜像作为备用线路。',
      'p1.t1': '静态站点',
      'p1.t2': 'Node.js',
      'p1.t3': 'Markdown',
      'p1.t4': 'GitHub Actions',
      'p1.t5': 'GitHub Pages',
      'p1.t6': '自有域名',
      'p1.link1': '访问站点',
      'p1.link2': '源码',
      'p1.cursorOpen': '打开',
      'p1.cursorSrc': '源码',
      'p1.alt1': '打道回阜队官网首页截图',
      'p1.alt2': '打道回阜队官网页面截图',
      'p1.alt3': '打道回阜队官网手机端截图',
      'p1.thumb1': '首页',
      'p1.thumb2': '内页',
      'p1.thumb3': '手机端',
      'p1.cursorSwitch': '切换',
      'p2.bar': "追踪模拟",
      'sim.control': "设置追踪目标",
      'sim.target': "目标点",
      'sim.frame': "追踪框",
      'sim.helpTouch': "轻点放置目标，锁定画布后可拖动。",
      'tags.more': "展开更多技术标签",
      'tags.less': "收起技术标签",
      'game.quick': '10 秒挑战',
      'game.start': "挑战",
      'game.you': "你",
      'game.mean': "平均误差",
      'game.grade': "评级",
      'game.win': "你跟得比控制器还准。",
      'game.best': "最佳",
      'game.again': "再来一局",
      'game.exit': "退出",
      'game.control': "用指针或方向键移动青色方框跟随目标",
      'sim.help': "移动鼠标、点按画面或使用方向键设置目标。",
      'p2.h': '双轴视觉追踪研究项目',
      'p2.role': '研究成员 · 导师指导',
      'p2.p': "我正在导师指导下学习视觉追踪。这个浏览器模拟演示了一个问题：当目标在两个轴上改变位置时，追踪框如何逐步追上它？",
      'p2.t1': '视觉追踪',
      'p2.t2': '深度学习',
      'p2.t3': '科研训练',
      'p2.t4': '进行中',

      'skills.title': '技能',
      'skills.en': 'SKILLS',
      'sA.h': '编程语言',
      'sA.desc': '从语法到能独立写出完整的小程序，现在还在把基础打扎实。',
      'sA.c1': 'C',
      'sA.c2': 'Python',
      'sB.h': '机器学习',
      'sB.desc': '刚开始接触深度学习，跟着项目边做边学，重点在视觉方向。',
      'sB.c1': '深度学习',
      'sB.c2': '视觉追踪',
      'sB.c3': 'AI 应用',
      'sC.h': '科研与协作',
      'sC.desc': '在导师指导下做研究，也在学怎么把一件事从头做扎实。',
      'sC.c1': 'SRTP 项目',
      'sC.c2': '双轴视觉追踪',
      'sC.c3': '科创营带队',
      'sD.h': '前端与工程化',
      'sD.desc': '做站点时用到的技术栈：自己写页面和构建脚本，推送后自动构建发布。',
      'sD.c1': 'HTML / CSS / JS',
      'sD.c2': 'Node.js',
      'sD.c3': 'GitHub Actions',
      'sD.c4': 'GitHub Pages',

      'contact.title': '联系',
      'contact.en': 'CONTACT',
      'contact.big': '有想法，<br>一起聊聊？',
      'contact.mailHint': '点击复制',
      'contact.cursorCopy': '复制',
      'contact.send': '发送邮件',
      'contact.cursorMail': '发邮件',
      'contact.wechat': '微信',
      'contact.note': '邮箱与微信点击即可复制，也可以直接点「发送邮件」打开邮件客户端。',

      'sim.modeGroup': '目标运动模式',
      'sim.algoGroup': '追踪算法',
      'sim.modeManual': '手动目标',
      'sim.modeFig8': '8 字巡航',
      'sim.algoDirect': '标准跟随',
      'sim.algoPid': 'PID 阻尼',
      'sim.error': '误差',

      'cmd.particles': '开启 / 关闭背景粒子连线',
      'cmd.particlesSub': '粒子',
      'cmd.trackCursor': '切换追踪准星光标',
      'cmd.trackCursorSub': 'T',
      'cmd.eggUstb': '彩蛋 · 北科大',
      'cmd.eggUstbSub': 'ustb',
      'cmd.eggTrack': '彩蛋 · 追踪',
      'cmd.eggTrackSub': 'tracking',

      'toast.particlesOn': '背景粒子连线：已开启',
      'toast.particlesOff': '背景粒子连线：已关闭',
      'toast.trackOn': '追踪准星光标：已开启',
      'toast.trackOff': '追踪准星光标：已关闭',
      'toast.trackDesktop': '追踪准星需要鼠标，请在电脑端体验。',
      'hint.trackOn': '追踪准星光标：已开启',
      'hint.trackOff': '追踪准星光标：已关闭',

      'egg.ustb1': '$ whoami',
      'egg.ustb2': '韩硕 · riley —— 北京科技大学 自动化',
      'egg.ustb3': '2026 — 2030 级 · 状态：正在做事',
      'egg.track1': '$ track --target dual-axis',
      'egg.track2': '追踪器已锁定 · 误差收敛中',
      'egg.track3': '提示：按 T 开启追踪准星光标',

      'footer.major': '北京科技大学 自动化',
      'footer.copy': '韩硕 RILEY',

      'footer.tag': '个人主页 · 持续更新',
      'footer.top': '回到顶部',

      'cmd.placeholder': '输入命令或搜索…',
      'cmd.select': '选择',
      'cmd.run': '执行',
      'cmd.empty': '没有匹配的命令',
      'cmd.goAbout': '跳到 · 关于',
      'cmd.goWork': '跳到 · 经历',
      'cmd.goProjects': '跳到 · 项目',
      'cmd.goSkills': '跳到 · 技能',
      'cmd.goContact': '跳到 · 联系',
      'cmd.copyMail': '复制邮箱',
      'cmd.copyMailSub': '复制',
      'cmd.copyWechat': '复制微信号',
      'cmd.copyWechatSub': '微信',
      'cmd.openGithub': '打开 GitHub',
      'cmd.openProj': '打开 · 打道回阜队官网',
      'cmd.openProjSub': '项目',
      'cmd.top': '回到顶部',
      'cmd.topSub': '顶部',
      'cmd.lang': '切换语言 · English',
      'cmd.langSub': '语言',

      'toast.copied': '已复制：',
      'toast.copyFail': '复制失败，请手动复制',

      /* —— 手机端：底部胶囊导航 / 抽屉 / 划卡 —— */
      'aria.dock': '快捷导航',
      'aria.dockIndex': '展开章节目录',
      'aria.dockSearch': '搜索与命令',
      'aria.dockTop': '回到顶部',
      'aria.dockClose': '关闭',
      'dock.index': '目录',
      'dock.search': '搜索',
      'dock.top': '顶部',
      'dock.sec.top': '首页',
      'dock.sec.about': '关于',
      'dock.sec.work': '经历',
      'dock.sec.projects': '项目',
      'dock.sec.skills': '技能',
      'dock.sec.contact': '联系',
      'sheet.hint': '下滑关闭',
      'sim.lock': '锁定画布',
      'sim.unlock': '解锁',
      'sim.lockOn': '画布已锁定 —— 拖动蓝色目标',
      'sim.lockOff': '画布已解锁 —— 滑动可滚动页面',
      'skills.swipe': '左右滑动浏览',
      'p1.swipe': '左右滑动切换截图',

      /* —— 时段状态（BEIJING 时钟旁） —— */
      'clock.lab': '实验室 / 上课',
      'clock.morning': '上午时段',
      'clock.noon': '午间休息',
      'clock.afternoon': '实验室 / 上课',
      'clock.evening': '晚间自习',
      'clock.night': '收工休息',
      'clock.late': '深夜写代码',

      /* —— 大学四年进度刻度条 —— */
      'years.title': '本科学业进度',
      'years.y1': '大一 · 基础',
      'years.y2': '大二 · 核心',
      'years.y3': '大三 · 项目',
      'years.y4': '大四 · 毕设',
      'years.now': '当前',

      /* —— Now 卡片新增行 —— */
      'now.5t': '聚焦',
      'now.5v': '追踪算法 · 控制理论',

      /* —— Skills ↔ Projects 联动 —— */
      'skill.linkHint': '关联项目',
      'skill.linked': '关联到',

      /* —— Project 02 新增模式 / 预设 / 示波器 —— */
      'sim.modeStep': '阶跃',
      'sim.dampUnder': '欠阻尼',
      'sim.dampCritical': '临界阻尼',
      'sim.dampGroup': '阻尼预设',
      'sim.scope': '误差随时间变化',
      'sim.stepHint': '目标每隔约 2 秒随机跳变到新位置',

      /* —— Project 01 双路线 + Notes 浮层 —— */
      'p1.routePrimary': '主线路 · GitHub Pages',
      'p1.routeMirror': '备用镜像 · Netlify',
      'p1.notes': '技术笔记',
      'p2.notes': '技术笔记',
      'notes.title': '技术笔记',
      'notes.close': '关闭',
      'notes.p1h': '打道回阜队 · 构建流程',
      'notes.p1s1': 'Markdown 源文件',
      'notes.p1s1d': '招生指南、问答与公告都以 Markdown 文件编写。',
      'notes.p1s2': 'Node.js 渲染器',
      'notes.p1s2d': '自写的渲染器与页面模板把 Markdown 转成静态 HTML。',
      'notes.p1s3': 'GitHub Actions → Pages / Netlify',
      'notes.p1s3d': '每次推送自动构建并发布到自定义域名，Netlify 镜像作为备用线路。',
      'notes.p2h': '双轴视觉追踪 · 研究笔记',
      'notes.p2s1': '问题',
      'notes.p2s1d': '当目标同时在两个轴上移动时，追踪器如何追上？',
      'notes.p2s2': '模型',
      'notes.p2s2d': '对比一阶跟随与 PID 阻尼控制器 —— 超调震荡与平稳收敛的差别。',
      'notes.p2s3': '状态',
      'notes.p2s3d': '正在导师指导下推进中，笔记会随研究进展持续补充。',

      /* —— ⌘K 新增命令 —— */
      'cmd.bio': '复制个人简介',
      'cmd.bioSub': '2 句话 + 网址',
      'cmd.sound': '开关界面音效',
      'cmd.soundSub': 'Web Audio',
      'cmd.soundOn': '界面音效：已开启',
      'cmd.soundOff': '界面音效：已关闭',
      'cmd.replay': '重播开场动画',
      'cmd.replaySub': '加载条',
      'cmd.print': '打印 / 导出简历 PDF',
      'cmd.printSub': 'A4',
      'cmd.reel': '观看宣传短片',
      'cmd.reelSub': '视频',
      'reel.title': '宣传短片',
      'reel.coming': '敬请期待 —— 短片尚未发布。',
      'reel.close': '关闭',

      'toast.soundOn': '界面音效：已开启',
      'toast.soundOff': '界面音效：已关闭',
      'toast.bioCopied': '个人简介已复制',
      'toast.replay': '正在重播开场动画…',
      'toast.reelSoon': '宣传短片 —— 敬请期待',

      /* —— 微信二维码名片 —— */
      'wechat.title': '微信',
      'wechat.hint': '扫码添加，或复制下方微信号',
      'wechat.id': '微信号',
      'wechat.noqr': '二维码位 —— 放入 img/wechat-qr.png 即可启用',

      /* —— 打印简历 —— */
      'print.resume': '简历'
    }
  };

  var KEY = 'hs_lang';
  var lang = 'en';

  try {
    var q = new URLSearchParams(window.location.search).get('lang');
    var saved = window.localStorage.getItem(KEY);
    if (q === 'zh' || q === 'en') lang = q;
    else if (saved === 'zh' || saved === 'en') lang = saved;
  } catch (e) { /* 隐私模式下存储不可用，用默认语言 */ }

  function t(key) {
    var d = DICT[lang] || DICT.en;
    return (key in d) ? d[key] : ((key in DICT.en) ? DICT.en[key] : key);
  }

  // 属性映射：data-i18n-xxx → 目标属性名
  var ATTRS = {
    'aria-label': 'aria-label',
    'title': 'title',
    'placeholder': 'placeholder',
    'alt': 'alt',
    'cursor': 'data-cursor'
  };

  function apply(target) {
    var root = target || document;
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');
    document.documentElement.setAttribute('data-lang', lang);

    Array.prototype.forEach.call(root.querySelectorAll('[data-i18n]'), function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-i18n-html]'), function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    Object.keys(ATTRS).forEach(function (k) {
      Array.prototype.forEach.call(root.querySelectorAll('[data-i18n-' + k + ']'), function (el) {
        el.setAttribute(ATTRS[k], t(el.getAttribute('data-i18n-' + k)));
      });
    });

    // 标题与分享元信息
    document.title = t('meta.title');
    var metas = {
      'meta[name="description"]': 'content',
      'meta[property="og:title"]': 'content',
      'meta[property="og:description"]': 'content',
      'meta[name="twitter:title"]': 'content',
      'meta[name="twitter:description"]': 'content'
    };
    Object.keys(metas).forEach(function (sel) {
      var m = document.querySelector(sel);
      if (m) m.setAttribute('content', t(sel.indexOf('description') > -1 ? 'meta.desc' : 'meta.title'));
    });
    var ogl = document.querySelector('meta[property="og:locale"]');
    if (ogl) ogl.setAttribute('content', lang === 'zh' ? 'zh_CN' : 'en_US');

    // 分享预览图随语言切换
    var ogImg = lang === 'zh' ? 'https://riley.dadaohuifu.cn/img/og-cover.png'
                             : 'https://riley.dadaohuifu.cn/img/og-cover-en.png';
    ['meta[property="og:image"]', 'meta[name="twitter:image"]'].forEach(function (sel) {
      var m = document.querySelector(sel);
      if (m) m.setAttribute('content', ogImg);
    });
    var ogAlt = document.querySelector('meta[property="og:image:alt"]');
    if (ogAlt) ogAlt.setAttribute('content', lang === 'zh' ? '韩硕 Riley 个人主页预览图' : 'Han Shuo (Riley) personal site preview');

    // 语言开关高亮
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang-opt]'), function (el) {
      el.classList.toggle('is-on', el.getAttribute('data-lang-opt') === lang);
    });
  }

  function set(next) {
    if (next !== 'zh' && next !== 'en') return;
    lang = next;
    try { window.localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
    apply();
    try {
      window.dispatchEvent(new CustomEvent('hs:langchange', { detail: { lang: lang } }));
    } catch (e) {
      var ev = document.createEvent('Event');
      ev.initEvent('hs:langchange', true, true);
      window.dispatchEvent(ev);
    }
  }

  function toggle() { set(lang === 'en' ? 'zh' : 'en'); }

  window.HS_I18N = { t: t, apply: apply, set: set, toggle: toggle, get lang() { return lang; }, DICT: DICT };
})();

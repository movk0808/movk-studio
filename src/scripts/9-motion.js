// 9-motion.js — 사이트의 모든 움직임 (GSAP + ScrollTrigger + SplitText, Lenis).
//   ① 로딩 화면  ② 페이지 전환 막  ③ 메인 슬라이드 넘김  ④ 스크롤하면 글자·사진이 등장
//   ⑤ 작업 썸네일이 색 블록으로 먼저 뜬 뒤 사진이 드러남  ⑥ 메뉴·상세 화면 펼침  ⑦ 마우스를 따라다니는 원
//   ⑧ 메인의 사진 비교: 가운데 선이 저절로 열리고 오간다 (직접 조작은 2-home.js)
// '움직임 줄이기' 설정이거나 라이브러리를 못 불러오면 아무것도 하지 않고, 화면은 그대로 다 보인다.
(function () {
  var M = window.MOVK, root = document.documentElement, page = root.dataset.page;
  var loaderEl = document.getElementById('loader');
  if (root.classList.contains('no-motion') || !window.gsap || !window.ScrollTrigger || !window.SplitText) {
    root.classList.add('no-motion');
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  var OUT = 'power3.out', INOUT = 'power4.inOut';                 // 감속 곡선 두 가지만 쓴다
  var FULL = 'inset(0% 0% 0% 0%)', FROM_BOTTOM = 'inset(100% 0% 0% 0%)', TO_TOP = 'inset(0% 0% 100% 0%)';
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ── 부드러운 스크롤 (마우스 기기만). 메뉴·상세 화면이 열리면 멈춘다
  var lenis = null;
  if (fine && window.Lenis) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  var lock = function (on) { if (lenis) { if (on) lenis.stop(); else lenis.start(); } };

  // ── 등장 방식 세 가지
  // 글자가 줄 단위로 아래에서 올라온다. now=true 면 스크롤을 기다리지 않고 바로
  function lines(sel, now, delay) {
    $(sel).forEach(function (el, i) {
      el._split = SplitText.create(el, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: function (self) {
          var v = { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.09, delay: (delay || 0) + (now ? i * 0.08 : 0) };
          if (!now) v.scrollTrigger = { trigger: el, start: 'top 90%', once: true };
          return gsap.from(self.lines, v);
        },
      });
    });
  }
  // 조금 아래에서 떠오르며 나타난다
  function rise(sel) {
    var els = $(sel);
    if (!els.length) return;
    gsap.set(els, { y: 28, opacity: 0 });
    ScrollTrigger.batch(els, { start: 'top 93%', once: true, onEnter: function (b) { gsap.to(b, { y: 0, opacity: 1, duration: 0.9, ease: OUT, stagger: 0.07, overwrite: true }); } });
  }
  // 사진이 아래에서 위로 열리듯 드러난다
  function unveil(sel) {
    var els = $(sel);
    if (!els.length) return;
    gsap.set(els, { clipPath: FROM_BOTTOM });
    ScrollTrigger.batch(els, { start: 'top 92%', once: true, onEnter: function (b) { gsap.to(b, { clipPath: FULL, duration: 1.2, ease: INOUT, stagger: 0.1, overwrite: true }); } });
  }
  // 작업 썸네일: 색 블록이 먼저 떠오르고, 블록이 아래로 빠지며 사진이 보인다
  function tiles(list) {
    list.forEach(function (t, i) {
      var veil = t.querySelector('.veil');
      gsap.killTweensOf([t, veil]);
      gsap.set(veil, { y: 0, yPercent: 0 });
      gsap.fromTo(t, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.6, ease: OUT, delay: i * 0.07 });
      gsap.to(veil, { yPercent: 101, duration: 0.8, ease: INOUT, delay: 0.3 + i * 0.07 });
    });
  }

  // ── 스크롤 등장 설정. 언어를 바꾸면 한 번 되돌리고(teardown) 다시 건다
  var ctx = null, undo = [];
  function setup() {
    ctx = gsap.context(function () {
      lines('.statement .display, .look-copy .display, .sec-head .display-s, .process > .display-s, .foot-cta .display, .ab-lead, .ab-big, .ab-co .display, .sv h3');
      rise('.statement .body-l, .look-copy .body-l, .look-points li, .services .kicker, .sv .mk, .sv p, .sv ul, .steps li, .card-name, .sec-head .link, .n-word, .n-label, .ab-rows .kicker, .ab-caps .kicker, .ab-caps li, .ab-co .body-l, .ct-head .body-l, .mailbox, .form > *, .foot-cta .btn');
      unveil('.card-media, .ba, .ab-photo, .ab-co figure');

      // 사진 비교: 화면에 들어오면 선이 왼쪽 끝(전부 After)에서 가운데로 열리고, 그 뒤로는 천천히 좌우로 오간다.
      // 사람이 직접 움직이는 동안(ba:hold)은 멈추고, 손을 떼면(ba:free) 그 자리에서 다시 오간다
      (M.compare || []).forEach(function (it, i) {
        var o = { p: 100 }, show = function () { if (!it.busy && !dead) it.set(o.p); }, loop = null, seen = false, dead = false;
        var sway = function () { o.p = it.p; loop = gsap.timeline({ repeat: -1, yoyo: true }).to(o, { p: 30, duration: 2.6, ease: 'sine.inOut', onUpdate: show }).to(o, { p: 70, duration: 2.6, ease: 'sine.inOut', onUpdate: show }); };
        var stop = function () { if (loop) { loop.kill(); loop = null; } gsap.killTweensOf(o); };
        it.set(100);
        ScrollTrigger.create({
          trigger: it.el, start: 'top 80%', end: 'bottom 5%',
          onEnter: function () { seen = true; stop(); gsap.to(o, { p: 50, duration: 1.6, ease: INOUT, delay: 0.5 + i * 0.12, onUpdate: show, onComplete: function () { if (!it.busy) sway(); } }); },
          onEnterBack: function () { if (seen && !it.busy) { stop(); sway(); } },
          onLeave: stop, onLeaveBack: stop,
        });
        var held = function () { stop(); }, freed = function () { if (seen && ScrollTrigger.isInViewport(it.el)) { stop(); gsap.delayedCall(1.2, function () { if (!it.busy && !loop && !dead) sway(); }); } };
        it.el.addEventListener('ba:hold', held); it.el.addEventListener('ba:free', freed);
        undo.push(function () { dead = true; stop(); it.el.removeEventListener('ba:hold', held); it.el.removeEventListener('ba:free', freed); it.set(50); });   // 언어를 바꿔 되돌릴 때
      });

      // 숫자가 0에서 올라간다
      $('.ab-nums b').forEach(function (b) {
        var end = parseInt(b.textContent, 10), o = { v: 0 };
        gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: b, start: 'top 90%', once: true }, onUpdate: function () { b.textContent = Math.round(o.v); } });
      });
      // 스크롤에 따라 사진이 천천히 어긋나 움직인다
      if ($('.hero-slides').length) gsap.to('.hero-slides', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      if ($('.ab-photo img').length) gsap.fromTo('.ab-photo img', { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: 'none', scrollTrigger: { trigger: '.ab-photo', start: 'top bottom', end: 'bottom top', scrub: true } });

      // 작업 목록 썸네일
      var grid = $('#work-grid .tile:not([hidden])');
      if (grid.length) {
        gsap.set(grid, { opacity: 0 });
        ScrollTrigger.batch(grid, { start: 'top 96%', once: true, onEnter: tiles });
      }
    });
    ScrollTrigger.refresh();
  }
  function teardown() { undo.forEach(function (f) { f(); }); undo = []; if (ctx) { ctx.revert(); ctx = null; } }

  // ── 페이지 첫 장면 (로딩 화면이나 전환 막이 걷히는 순간에 시작)
  function intro() {
    gsap.from('.top > *', { y: -24, opacity: 0, duration: 0.9, ease: OUT, stagger: 0.08, clearProps: 'all' });
    if (page === 'home') {
      var img = document.querySelector('.hero-slide.on .hero-media');
      if (M.heroPlay) M.heroPlay();                                       // 첫 장면이 영상이면 막이 걷히는 순간 처음부터
      var film = img.tagName === 'VIDEO';                                 // 영상은 카메라가 이미 움직이므로 천천히 미는 효과를 더하지 않는다
      gsap.fromTo(img, { scale: 1.4 }, { scale: film ? 1 : 1.06, duration: 2.4, ease: OUT });
      if (!film) gsap.to(img, { scale: 1.13, duration: 9, ease: 'none', delay: 2.4 });
      lines('.hero-title', true, 0.25);
      gsap.from('.hero-eyebrow, .hero-sub, .hero-btn, .hero-meta > *, .hero-nav > *', { y: 24, opacity: 0, duration: 0.9, ease: OUT, stagger: 0.08, delay: 0.9, clearProps: 'all' });
      progress();
    }
    if (page === 'work') {
      gsap.from('.works-count', { y: 16, opacity: 0, duration: 0.7, ease: OUT });
      gsap.from('.filters button', { xPercent: -24, opacity: 0, duration: 1, ease: 'power4.out', stagger: 0.09, clearProps: 'all' });
    }
    if (page === 'about') lines('#ab-words li', true, 0.1);
    if (page === 'contact') lines('.ct-head .display', true, 0.2);
  }

  // ① 로딩 화면: 도형 네 개가 차례로 찍히고 숫자가 올라간 뒤, 화면이 위로 걷힌다
  function loader(done) {
    var num = document.getElementById('loader-num'), shapes = $('.loader-mark svg', loaderEl), o = { v: 0 };
    var show = function () { num.textContent = ('00' + Math.round(o.v)).slice(-3); };
    var first = document.querySelector('.hero-slide.on .hero-media, .ab-photo img, #work-grid img');
    var isVideo = first && first.tagName === 'VIDEO', loaded = first && (isVideo ? first.readyState >= 2 : first.complete);
    var ready = Promise.race([
      Promise.all([document.fonts ? document.fonts.ready : 0, first && !loaded ? new Promise(function (r) { first.addEventListener(isVideo ? 'loadeddata' : 'load', r); first.addEventListener('error', r); }) : 0]),
      new Promise(function (r) { setTimeout(r, 3500); }),
    ]);
    gsap.set(shapes, { scale: 0, rotation: -90, transformOrigin: '50% 50%' });
    var build = gsap.timeline()
      .to(shapes, { scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.7)', stagger: 0.14 }, 0.1)
      .to(o, { v: 84, duration: 1.5, ease: 'power2.out', onUpdate: show }, 0);
    Promise.all([ready, build.then()]).then(function () {
      try { sessionStorage.setItem('movk-seen', '1'); } catch (e) {}
      gsap.timeline()
        .to(o, { v: 100, duration: 0.4, ease: 'power2.in', onUpdate: show })
        .to(shapes, { yPercent: -160, opacity: 0, duration: 0.5, ease: 'power3.in', stagger: 0.05 }, '+=0.12')
        .to('.loader-row', { opacity: 0, duration: 0.3 }, '<')
        .add(done, '-=0.1')
        .to(loaderEl, { clipPath: TO_TOP, duration: 1, ease: INOUT }, '<')
        .set(loaderEl, { display: 'none' });
    });
  }

  // ② 페이지 전환 막
  var wipes = $('#wipe i');
  function wipeOut() { gsap.to(wipes[1], { yPercent: -101, duration: 0.9, ease: INOUT, delay: 0.05, onComplete: function () { gsap.set(wipes, { y: 0, yPercent: 101 }); } }); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.origin !== location.origin) return;
    if (a.pathname === location.pathname) return;                       // 같은 페이지 안의 이동(#작업)은 그대로
    e.preventDefault();
    try { sessionStorage.setItem('movk-seen', '1'); } catch (err) {}
    gsap.set(wipes, { y: 0, yPercent: 101 });
    gsap.to(wipes, { yPercent: 0, duration: 0.55, ease: INOUT, stagger: 0.12 });
    setTimeout(function () { location.href = a.href; }, 700);   // 창이 가려져 애니메이션이 멈춰도 이동은 반드시 한다
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) gsap.set(wipes, { y: 0, yPercent: 101 }); });   // 뒤로 가기로 돌아왔을 때

  // ③ 메인 슬라이드: 새 장면이 아래(또는 위)에서 열리며 덮는다
  function progress() { gsap.fromTo('.hero-num i', { '--p': 0 }, { '--p': 1, duration: M.heroSeconds ? M.heroSeconds() : M.site.heroSeconds, ease: 'none', overwrite: true }); }
  M.motion = {
    slide: function (from, to, dir) {
      var a = from.querySelector('.hero-media'), b = to.querySelector('.hero-media');
      $('.hero-slide.leaving').forEach(function (s) { if (s !== from) { s.classList.remove('leaving'); gsap.set(s, { clearProps: 'zIndex,clipPath' }); } });
      gsap.killTweensOf([from, to, a, b]);
      from.classList.remove('on'); from.classList.add('leaving'); to.classList.add('on');
      gsap.set(from, { zIndex: 1, clipPath: FULL });
      gsap.fromTo(to, { zIndex: 2, clipPath: dir > 0 ? FROM_BOTTOM : TO_TOP }, { clipPath: FULL, duration: 1.3, ease: INOUT });
      var film = b.tagName === 'VIDEO';
      gsap.fromTo(b, { scale: 1.35, yPercent: dir > 0 ? 10 : -10 }, { scale: film ? 1 : 1.06, yPercent: 0, duration: 1.9, ease: OUT });
      if (!film) gsap.to(b, { scale: 1.13, duration: 9, ease: 'none', delay: 1.9 });
      gsap.to(a, { yPercent: dir > 0 ? -10 : 10, duration: 1.3, ease: INOUT, onComplete: function () { from.classList.remove('leaving'); gsap.set(from, { clearProps: 'zIndex,clipPath' }); gsap.set(a, { clearProps: 'all' }); } });
    },
    // ⑥ 메뉴: 위에서 아래로 펼쳐지고, 항목이 차례로 올라온다
    menu: function (menu, open) {
      gsap.killTweensOf(menu);
      lock(open);
      if (open) {
        menu.hidden = false;
        gsap.fromTo(menu, { clipPath: TO_TOP }, { clipPath: FULL, duration: 0.8, ease: INOUT });
        gsap.fromTo($('.menu-links a', menu), { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power4.out', stagger: 0.08, delay: 0.3 });
        gsap.fromTo($('.menu-foot > *', menu), { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.7 });
      } else {
        gsap.to(menu, { clipPath: TO_TOP, duration: 0.6, ease: INOUT });
        clearTimeout(menu._t);
        menu._t = setTimeout(function () { if (document.getElementById('menu-btn').getAttribute('aria-expanded') !== 'true') menu.hidden = true; }, 650);   // 애니메이션이 늦어져도 반드시 숨긴다
      }
    },
  };
  document.addEventListener('movk:slide', function () {
    gsap.fromTo('#hero-cap > *', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: OUT, stagger: 0.06, delay: 0.35 });
    gsap.fromTo('#hero-now', { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: OUT, delay: 0.35 });
    progress();
  });

  // ⑤ 필터를 바꾸면 남은 썸네일이 다시 차례로 등장
  document.addEventListener('click', function (e) { if (e.target.closest('[data-filter]')) tiles($('#work-grid .tile:not([hidden])')); });

  // ⑥ 상세 화면: 아래에서 위로 열리고, 글과 사진이 차례로 나타난다
  var detail = document.getElementById('detail');
  function detailContent(delay) {
    gsap.fromTo('.detail-info > *', { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: OUT, stagger: 0.07, delay: delay, overwrite: true });
    gsap.fromTo('.detail-media > *', { clipPath: FROM_BOTTOM }, { clipPath: FULL, duration: 1.1, ease: INOUT, stagger: 0.12, delay: delay, overwrite: true });
  }
  if (detail) {
    var wasOpen = false;
    new MutationObserver(function () {
      var open = !detail.hidden;
      if (open === wasOpen) return;
      wasOpen = open; lock(open);
      if (open) { gsap.fromTo(detail, { clipPath: FROM_BOTTOM }, { clipPath: FULL, duration: 0.8, ease: INOUT, clearProps: 'clipPath' }); detailContent(0.45); }
    }).observe(detail, { attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('hashchange', function () { if (wasOpen && !detail.hidden) detailContent(0.05); });
  }

  // ⑦ 마우스를 따라다니는 원: 작업 썸네일·카드 위에서만 커진다
  if (fine) {
    var cur = document.getElementById('cursor'), x = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' }), y = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' }), on = false;
    gsap.set(cur, { scale: 0 });
    window.addEventListener('mousemove', function (e) {
      x(e.clientX); y(e.clientY);
      var hit = !!(e.target.closest && e.target.closest('.tile, .card'));
      if (hit !== on) { on = hit; gsap.to(cur, { scale: on ? 1 : 0, duration: 0.35, ease: OUT }); }
    });
  }

  // ── 시작 순서. 문구가 채워진 뒤(movk:lang) 움직임을 건다
  var started = false;
  document.addEventListener('click', function (e) {
    if (!started || !e.target.closest('[data-lang]')) return;
    teardown();
    // 첫 화면 제목의 줄 나누기는 intro()에서 걸려 teardown 밖에 있다. 그대로 두면 제목 폭이 바뀔 때 처음 언어의 문구로 되돌아간다
    $('.hero-title').forEach(function (el) { if (el._split) { el._split.revert(); el._split = null; } });
  }, true);   // 언어 버튼: 문구가 바뀌기 전에 되돌린다
  document.addEventListener('movk:lang', function () {
    if (started) return setup();
    started = true;
    var go = function () { setup(); intro(); };
    if (root.classList.contains('seen')) { go(); wipeOut(); } else loader(go);
  });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

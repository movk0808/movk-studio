// 2-home.js — 메인 페이지: 첫 화면 슬라이드, 사진 비교, 주요 작업 카드
(function () {
  var M = window.MOVK;
  if (document.documentElement.dataset.page !== 'home') return;
  var slidesBox = document.getElementById('hero-slides'), cap = document.getElementById('hero-cap');
  var list = M.site.hero, at = 0, timer = null;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;   // 움직임 줄이기를 켠 사람에게는 영상 대신 첫 장면만 보여준다
  slidesBox.innerHTML = list.map(function (s, i) {
    var media = s.video && !still
      ? '<video class="hero-media" src="' + s.video + '" poster="' + s.src + '" muted playsinline preload="' + (i === 0 ? 'auto' : 'none') + '"></video>'
      : '<img class="hero-media" src="' + s.src + '" alt=""' + (i === 0 ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
    return '<div class="hero-slide' + (i === 0 ? ' on' : '') + '">' + media + '</div>';
  }).join('');
  var slides = slidesBox.children;
  // 영상 장면은 보일 때마다 처음부터 재생하고, 끝나면 마지막 장면에서 멈춘다
  function play(slide) {
    var v = slide.querySelector('video');
    if (!v) return;
    try { v.currentTime = 0; } catch (e) {}
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  M.heroPlay = function () { play(slides[at]); auto(); };   // 로딩 화면이 걷힐 때 9-motion.js 가 부른다: 영상과 넘김 시간을 그 순간부터 다시 센다
  M.heroSeconds = function () { return list[at].seconds || M.site.heroSeconds; };
  document.getElementById('hero-total').textContent = pad(list.length);
  document.getElementById('hero-count').textContent = M.works.length;

  function caption() {
    var w = M.work(list[at].slug), t = w.t[M.lang];
    cap.href = 'work.html#' + w.slug;
    cap.innerHTML = '<b>' + t.title + '</b><span>' + t.kind + '</span><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    document.getElementById('hero-now').textContent = pad(at + 1);
  }
  function go(i, dir) {
    var from = slides[at];
    at = (i + list.length) % list.length;
    var to = slides[at];
    var img = to.querySelector('img'); if (img) img.loading = 'eager';
    if (M.motion && M.motion.slide) M.motion.slide(from, to, dir || 1);   // 움직임이 켜져 있으면 9-motion.js 가 넘긴다
    else { from.classList.remove('on'); to.classList.add('on'); }
    play(to);
    caption();
    document.dispatchEvent(new CustomEvent('movk:slide'));
    auto();
  }
  // 장면마다 머무는 시간이 다를 수 있어, 넘길 때마다 다음 차례를 새로 잡는다
  function auto() {
    clearTimeout(timer);
    if (still) return;
    timer = setTimeout(function () { if (document.hidden) auto(); else go(at + 1); }, M.heroSeconds() * 1000);
  }
  document.getElementById('hero-prev').addEventListener('click', function () { go(at - 1, -1); });
  document.getElementById('hero-next').addEventListener('click', function () { go(at + 1, 1); });
  play(slides[0]);
  auto();

  // 사진 비교: 왼쪽은 받은 그대로(Before), 오른쪽은 다시 만든 컷(After). 가운데 선의 위치 --p(0~100%)만 바꾼다.
  // 마우스는 올려서 움직이면 따라오고, 손가락은 좌우로 끌고, 키보드는 선에 초점을 두고 ←→ 로 옮긴다.
  // 저절로 움직이는 부분은 9-motion.js 가 맡는다 (M.compare 의 set·busy 를 쓴다)
  var baGrid = document.getElementById('ba-grid');
  baGrid.innerHTML = M.site.compare.map(function (c) {
    var src = 'assets/compare/' + c.id;
    return '<figure class="ba" data-from="' + c.from + '">'
      + '<div class="ba-layer ba-a"><img src="' + src + '-a.webp" alt="" loading="lazy" decoding="async" draggable="false"><span class="ba-tag">After</span></div>'
      + '<div class="ba-layer ba-b"><img src="' + src + '-b.webp" alt="" loading="lazy" decoding="async" draggable="false"><span class="ba-tag">Before</span></div>'
      + '<figcaption class="ba-name"><b>' + c.name + '</b><span></span></figcaption>'
      + '<button type="button" class="ba-handle" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></span></button>'
      + '</figure>';
  }).join('');
  M.compare = Array.prototype.map.call(baGrid.children, function (el) {
    var handle = el.querySelector('.ba-handle'), it = { el: el, p: 50, busy: false };
    it.set = function (p) {
      it.p = Math.max(0, Math.min(100, p));
      el.style.setProperty('--p', it.p + '%');
      handle.setAttribute('aria-valuenow', Math.round(it.p));
    };
    var fromX = function (e) { var r = el.getBoundingClientRect(); it.set((e.clientX - r.left) / r.width * 100); };
    var hold = function (on) { it.busy = on; el.dispatchEvent(new CustomEvent(on ? 'ba:hold' : 'ba:free')); };
    var drag = false, down = null;
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold(true); });
    el.addEventListener('pointermove', function (e) {
      if (down && !drag && Math.abs(e.clientX - down.x) > 6) { drag = true; hold(true); }   // 손가락: 좌우로 끌기 시작하면 따라온다 (세로로 밀면 페이지가 움직인다)
      if (e.pointerType === 'mouse' || drag) fromX(e);
    });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hold(false); });
    el.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; down = { x: e.clientX }; try { el.setPointerCapture(e.pointerId); } catch (err) {} });
    el.addEventListener('pointerup', function (e) {
      if (!down) return;
      if (!drag) { hold(true); fromX(e); }                                                   // 톡 누르면 그 자리로
      down = null; drag = false; hold(false);
    });
    el.addEventListener('pointercancel', function () { if (drag) hold(false); down = null; drag = false; });
    handle.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: -5, ArrowRight: 5, ArrowDown: -5, ArrowUp: 5 }[e.key];
      if (d) it.set(it.p + d); else if (e.key === 'Home') it.set(0); else if (e.key === 'End') it.set(100); else return;
      e.preventDefault();
    });
    handle.addEventListener('focus', function () { hold(true); });
    handle.addEventListener('blur', function () { hold(false); });
    it.set(50);
    return it;
  });
  function baText() {
    M.compare.forEach(function (it) {
      var from = M.t(it.el.dataset.from);
      it.el.querySelector('.ba-name span').textContent = from;
      it.el.querySelector('.ba-handle').setAttribute('aria-label', it.el.querySelector('.ba-name b').textContent + ' · ' + from + ' · ' + M.t('ba.aria'));
    });
  }

  // 주요 작업 3장
  var grid = document.getElementById('sel-grid');
  function cards() {
    grid.innerHTML = M.site.featured.map(function (slug) {
      var w = M.work(slug), t = w.t[M.lang];
      return '<a class="card" href="' + (w.case || 'work.html#' + slug) + '"><div class="card-media">' + M.media(w.tile, t.title) + '</div><div class="card-name"><b>' + t.title + '</b><span>' + t.kind + '</span></div></a>';
    }).join('');
    M.watchVideos(grid);
  }
  document.addEventListener('movk:lang', function () { caption(); cards(); baText(); });
})();

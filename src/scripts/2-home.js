// 2-home.js — 메인 페이지: 첫 화면 슬라이드, 톤 띠, 주요 작업 카드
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

  // 톤 띠: 작업 썸네일 6장을 나란히
  var strip = document.getElementById('look-strip');
  strip.innerHTML = M.site.look.map(function (slug) { return '<div>' + M.media(M.work(slug).tile) + '</div>'; }).join('');
  M.watchVideos(strip);

  // 주요 작업 3장
  var grid = document.getElementById('sel-grid');
  function cards() {
    grid.innerHTML = M.site.featured.map(function (slug) {
      var w = M.work(slug), t = w.t[M.lang];
      return '<a class="card" href="work.html#' + slug + '"><div class="card-media">' + M.media(w.tile, t.title) + '</div><div class="card-name"><b>' + t.title + '</b><span>' + t.kind + '</span></div></a>';
    }).join('');
    M.watchVideos(grid);
  }
  document.addEventListener('movk:lang', function () { caption(); cards(); });
})();

// 3-work.js — 작업 페이지: 썸네일 목록, 필터(All/Web/App/Visual), 상세 화면(주소 끝의 #slug 로 열림)
(function () {
  var M = window.MOVK;
  if (document.documentElement.dataset.page !== 'work') return;
  var grid = document.getElementById('work-grid'), detail = document.getElementById('detail');
  var filter = 'all', lastFocus = null;

  function render() {
    grid.innerHTML = M.works.map(function (w, i) {
      var t = w.t[M.lang], media = M.media(w.tile, t.title);
      if (i < 6) media = media.replace(' loading="lazy"', ''); // 첫 화면에 보이는 썸네일은 바로 불러온다
      return '<a class="tile" href="#' + w.slug + '" data-cat="' + w.cat + '" style="--tone:' + w.tone + '"' + (filter !== 'all' && w.cat !== filter ? ' hidden' : '') + '>' +
        media + '<i class="veil"></i><span class="tile-cap"><b>' + t.title + '</b><span>' + t.kind + '</span></span></a>';
    }).join('');
    M.watchVideos(grid);
    count();
  }
  function count() {
    var n = M.works.filter(function (w) { return filter === 'all' || w.cat === filter; }).length;
    document.getElementById('works-count').textContent = n;
  }
  document.querySelectorAll('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      grid.querySelectorAll('.tile').forEach(function (t) { t.hidden = filter !== 'all' && t.dataset.cat !== filter; });
      count();
    });
  });

  // 상세 화면
  function open(slug) {
    var w = M.work(slug);
    if (!w) return close(true);
    var t = w.t[M.lang], i = M.works.indexOf(w), next = M.works[(i + 1) % M.works.length];
    document.getElementById('detail-kind').innerHTML = '<svg class="mk"><use href="#mk-' + ({ web: 1, visual: 2, app: 3 })[w.cat] + '"/></svg>' + t.kind;
    document.getElementById('detail-title').textContent = t.title;
    document.getElementById('detail-desc').textContent = t.desc;
    document.getElementById('detail-scope').innerHTML = t.scope.map(function (s) { return '<li>' + s + '</li>'; }).join('');
    document.getElementById('detail-year').textContent = w.year;
    var cs = document.getElementById('detail-case');
    cs.hidden = !w.case;
    if (w.case) cs.href = w.case;
    document.getElementById('detail-next-name').textContent = next.t[M.lang].title;
    document.getElementById('detail-next').onclick = function () { location.hash = next.slug; };
    var media = document.getElementById('detail-media');
    media.innerHTML = w.gallery.map(function (m) { return '<div' + (m.fit ? ' class="fit-' + m.fit + '"' : '') + '>' + M.media(m, t.title).replace('loading="lazy"', '') + '</div>'; }).join('');
    M.watchVideos(media);
    if (detail.hidden) lastFocus = document.activeElement;
    detail.hidden = false; detail.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    document.getElementById('detail-close').focus({ preventScroll: true });
  }
  function close(silent) {
    if (detail.hidden) return;
    detail.hidden = true;
    document.body.style.overflow = '';
    document.getElementById('detail-media').innerHTML = '';
    if (!silent && lastFocus) lastFocus.focus({ preventScroll: true });
  }
  function route() { var slug = location.hash.slice(1); if (slug) open(slug); else close(); }
  document.getElementById('detail-close').addEventListener('click', function () { history.pushState(null, '', location.pathname + location.search); close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !detail.hidden) document.getElementById('detail-close').click(); });
  window.addEventListener('hashchange', route);
  document.addEventListener('movk:lang', function () { render(); route(); });
})();

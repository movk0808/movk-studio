// 1-app.js — 모든 페이지 공통: 언어 전환, 상단 흐르는 문구, 메뉴, 이메일 표시, 사진·영상 태그 만들기
(function () {
  var M = window.MOVK, site = M.site, page = document.documentElement.dataset.page;

  // ── 언어: 주소의 ?lang=ko → 지난번 선택 → 브라우저 언어 → 영어 순으로 고른다
  function pickLang() {
    var q = new URLSearchParams(location.search).get('lang');
    if (M.i18n[q]) { try { localStorage.setItem('movk-lang', q); } catch (e) {} return q; }   // 주소로 정한 언어는 다음 페이지에서도 유지
    try { var s = localStorage.getItem('movk-lang'); if (M.i18n[s]) return s; } catch (e) {}
    var n = (navigator.language || 'en').toLowerCase();
    return n.indexOf('ko') === 0 ? 'ko' : n.indexOf('ja') === 0 ? 'ja' : 'en';
  }
  M.lang = pickLang();
  M.t = function (key) { var v = M.i18n[M.lang][key]; return v == null ? M.i18n.en[key] : v; };

  function applyLang() {
    document.documentElement.lang = M.lang;
    document.title = M.t('meta.' + page) || site.name;
    document.querySelectorAll('[data-t]').forEach(function (el) { el.innerHTML = M.t(el.dataset.t); });
    document.querySelectorAll('[data-tl]').forEach(function (el) { el.innerHTML = M.t(el.dataset.tl).map(function (s) { return '<li>' + s + '</li>'; }).join(''); });
    document.querySelectorAll('[data-tp]').forEach(function (el) { el.placeholder = M.t(el.dataset.tp); });
    document.querySelectorAll('[data-to]').forEach(function (el) {
      var keep = el.selectedIndex;
      el.innerHTML = M.t(el.dataset.to).map(function (s, i) { return '<option value="' + i + '">' + s + '</option>'; }).join('');
      el.selectedIndex = keep < 0 ? 0 : keep;
    });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === M.lang)); });
    var line = M.t('marquee').map(function (s) { return '<span>' + s + '</span>'; }).join('');
    var track = document.getElementById('marquee');
    if (track) track.innerHTML = line + line;
    document.dispatchEvent(new CustomEvent('movk:lang'));
  }
  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      M.lang = b.dataset.lang;
      try { localStorage.setItem('movk-lang', M.lang); } catch (e) {}
      try { var u = new URL(location.href); u.searchParams.set('lang', M.lang); history.replaceState(null, '', u); } catch (e) {}   // 주소를 못 바꾸는 환경(미리보기 틀 안)에서도 언어는 바뀐다
      applyLang();
    });
  });

  // ── 이메일: 주소를 그대로 보여 준다 (설정은 data/site.js)
  document.querySelectorAll('[data-email]').forEach(function (a) { a.textContent = site.email; a.href = 'mailto:' + site.email; });

  // ── 메뉴 열고 닫기
  var btn = document.getElementById('menu-btn'), menu = document.getElementById('menu');
  function setMenu(open) {
    btn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (M.motion && M.motion.menu) M.motion.menu(menu, open);   // 움직임이 켜져 있으면 9-motion.js 가 펼치고 접는다
    else menu.hidden = !open;
  }
  var isOpen = function () { return btn.getAttribute('aria-expanded') === 'true'; };
  btn.addEventListener('click', function () { setMenu(!isOpen()); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) setMenu(false); });
  document.querySelectorAll('.menu a, .top-nav a').forEach(function (a) { if (a.getAttribute('href') === page + '.html') a.setAttribute('aria-current', 'page'); });

  // ── 사진·영상 태그. 영상은 소리 없이 반복하고, 화면에 보일 때만 재생한다
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); });
  }, { threshold: 0.2 }) : null;
  M.media = function (m, alt) {
    if (m.type === 'video') return '<video muted loop playsinline preload="none" poster="' + (m.poster || '') + '" src="' + m.src + '"></video>';
    return '<img src="' + m.src + '" alt="' + (alt || '') + '" loading="lazy" decoding="async">';
  };
  M.watchVideos = function (root) {
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.querySelectorAll('video').forEach(function (v) { if (still) v.controls = true; else if (io) io.observe(v); });
  };
  M.work = function (slug) { return M.works.filter(function (w) { return w.slug === slug; })[0]; };

  M.applyLang = applyLang;
  document.addEventListener('DOMContentLoaded', applyLang);
})();

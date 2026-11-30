// 4-pages.js — 소개 페이지의 큰 단어, 문의 페이지의 브리프 만들기·복사
(function () {
  var M = window.MOVK, page = document.documentElement.dataset.page;

  if (page === 'about') {
    document.addEventListener('movk:lang', function () {
      document.getElementById('ab-words').innerHTML = M.t('ab.words').map(function (w) { return '<li>' + w + '</li>'; }).join('');
    });
  }

  function copy(btn, text, restKey) {
    var done = function (key) { btn.textContent = M.t(key); setTimeout(function () { btn.textContent = M.t(restKey); }, 2400); };
    try { navigator.clipboard.writeText(text).then(function () { done('brief.copied'); }, function () { done('brief.fail'); }); } catch (e) { done('brief.fail'); }
  }
  document.querySelectorAll('[data-copy-mail]').forEach(function (b) { b.addEventListener('click', function () { copy(b, M.site.email, 'ct.copy'); }); });

  if (page !== 'contact') return;
  var form = document.getElementById('brief-form'), box = document.getElementById('brief'), out = document.getElementById('brief-text');
  // 접수 서버가 아직 없어서, 입력 내용을 정리한 글을 만들어 복사하게 한다
  function build() {
    var f = form.elements, L = M.t('brief.labels');
    var langs = Array.prototype.filter.call(form.querySelectorAll('input[name="lang"]'), function (c) { return c.checked; }).map(function (c) { return c.value; }).join(', ') || '-';
    var rows = [[L[0], f.name.value.trim()], [L[1], f.email.value.trim()], [L[2], f.link.value.trim() || '-'], [L[3], M.t('f.types')[f.type.selectedIndex]], [L[4], langs], [L[5], M.t('f.whens')[f.when.selectedIndex]], [L[6], f.msg.value.trim() || '-']];
    out.value = M.t('brief.head') + '\n' + rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = document.getElementById('f-err');
    if (!form.elements.name.value.trim() || !form.elements.email.value.trim()) { err.textContent = M.t('f.need'); return; }
    err.textContent = '';
    build();
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  document.getElementById('brief-copy').addEventListener('click', function () { out.select(); copy(this, out.value, 'brief.copy'); });
  document.addEventListener('movk:lang', function () { if (!box.hidden) build(); });
})();

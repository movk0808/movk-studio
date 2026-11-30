// src/ → dist/ 로 사이트를 만든다. 외부 패키지 없음. 실행: node scripts/build.js
//   · templates/pages/*.html 을 layout.html 에 끼워 페이지를 만든다 ({{> 이름}} 은 partials/이름.html)
//   · styles/*.css 를 이름순으로 합쳐 assets/site.css
//   · data/ → data/i18n/ → scripts/ 순서로 합쳐 assets/site.js
//   · assets/ 는 그대로 복사
// Windows 한글 경로에서 Node 24의 fs.cpSync/rmSync가 멈추는 문제가 있어 복사·삭제를 직접 구현했다.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'dist');
const SITE = (process.env.SITE_URL || 'https://movk0808.github.io/movk-studio/').replace(/\/?$/, '/');   // 배포 주소. 도메인을 바꾸면 SITE_URL 환경변수로 넘긴다
const PAGES = { home: 'index.html', work: 'work.html', about: 'about.html', contact: 'contact.html' };
const TITLES = { home: 'MOVK STUDIO · Brand websites, visuals and apps', work: 'Work · MOVK STUDIO', about: 'About · MOVK STUDIO', contact: 'Contact · MOVK STUDIO' };

const read = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8');
const list = (dir, ext) => fs.readdirSync(path.join(SRC, dir)).filter(f => f.endsWith(ext)).sort().map(f => path.join(dir, f));
function copy(src, dst) {
  if (fs.statSync(src).isDirectory()) { fs.mkdirSync(dst, { recursive: true }); for (const f of fs.readdirSync(src)) copy(path.join(src, f), path.join(dst, f)); }
  else fs.copyFileSync(src, dst);
}
function remove(p) {
  if (!fs.existsSync(p)) return;
  if (fs.statSync(p).isDirectory()) { for (const f of fs.readdirSync(p)) remove(path.join(p, f)); fs.rmdirSync(p); } else fs.unlinkSync(p);
}

function build() {
  remove(OUT);
  fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });

  const layout = read('templates', 'layout.html');
  const partial = name => read('templates', 'partials', name + '.html');
  for (const [page, file] of Object.entries(PAGES)) {
    const html = layout
      .replace(/\{\{>\s*(\w+)\s*\}\}/g, (_, n) => partial(n))
      .replace('{{body}}', read('templates', 'pages', page + '.html'))
      .replace(/\{\{page\}\}/g, page)
      .replace(/\{\{title\}\}/g, TITLES[page])
      .replace(/\{\{site\}\}/g, SITE)
      .replace(/\{\{file\}\}/g, file === 'index.html' ? '' : file);
    fs.writeFileSync(path.join(OUT, file), html);
  }

  const css = list('styles', '.css').map(f => read(f)).join('\n');
  fs.writeFileSync(path.join(OUT, 'assets', 'site.css'), css);

  const js = [...list('data', '.js'), ...list(path.join('data', 'i18n'), '.js'), ...list('scripts', '.js')].map(f => `/* ${f.replace(/\\/g, '/')} */\n` + read(f)).join('\n');
  fs.writeFileSync(path.join(OUT, 'assets', 'site.js'), js);

  copy(path.join(SRC, 'assets'), path.join(OUT, 'assets'));
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
  // 검색엔진용 파일과 (있으면) 개인 도메인 설정
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
  const urls = Object.values(PAGES).map(f => `<url><loc>${SITE}${f === 'index.html' ? '' : f}</loc></url>`).join('');
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`);
  if (process.env.CUSTOM_DOMAIN) fs.writeFileSync(path.join(OUT, 'CNAME'), process.env.CUSTOM_DOMAIN + '\n');
  fs.writeFileSync(path.join(OUT, '404.html'), '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · MOVK STUDIO</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#121110;color:#F1EEE8;font:17px/1.6 system-ui,sans-serif;text-align:center;padding:24px}a{color:#E4492F}</style><div><p style="font-size:56px;margin:0">404</p><p>This page does not exist · 페이지를 찾을 수 없어요 · ページが見つかりません</p><p><a href="index.html">MOVK STUDIO</a></p></div>\n');
  return Object.keys(PAGES).length;
}

if (require.main === module) console.log(`built ${build()} pages → dist/`);
module.exports = { build, SRC, OUT };

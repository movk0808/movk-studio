// src/ → dist/ 로 사이트를 만든다. 외부 패키지 없음. 실행: node scripts/build.js
//   · templates/pages/*.html 을 layout.html 에 끼워 페이지를 만든다 ({{> 이름}} 은 partials/이름.html)
//   · styles/*.css 를 이름순으로 합쳐 assets/site.css
//   · data/ → data/i18n/ → scripts/ 순서로 합쳐 assets/site.js
//   · assets/ 는 그대로 복사, case/ (케이스 스터디. 한 폴더 = 한 편, 따로 선 HTML) 도 그대로 복사하되 {{site}} 만 배포 주소로 바꾼다
//   · 검색용: 페이지별 제목·설명(SEO), 구조화 정보, sitemap.xml(케이스 스터디 포함), robots.txt, 404
// Windows 한글 경로에서 Node 24의 fs.cpSync/rmSync가 멈추는 문제가 있어 복사·삭제를 직접 구현했다.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'dist');
const SITE = (process.env.SITE_URL || 'https://studio.mov-k.com/').replace(/\/?$/, '/');   // 배포 주소. 도메인을 바꾸면 SITE_URL 환경변수로 넘긴다
const PAGES = { home: 'index.html', work: 'work.html', about: 'about.html', contact: 'contact.html' };
// 페이지별 검색 제목·설명. 파일 자체(검색엔진이 처음 읽는 것)는 영어이고, 화면에서는 언어에 따라 제목이 바뀐다(src/data/i18n 의 meta.*)
const SEO = {
  home: { title: 'MOVK STUDIO · Brand websites, visuals and apps', desc: 'MOVK STUDIO plans, designs and builds brand websites, product visuals and apps for product brands. Send phone photos and a short brief to start. English, Korean and Japanese.' },
  work: { title: 'Work · MOVK STUDIO', desc: 'Selected work by MOVK STUDIO: brand websites, web apps, campaign visuals and product films, with case studies.' },
  about: { title: 'About · MOVK STUDIO', desc: 'MOVK STUDIO is the creative studio of MOV-K Inc. We make products, and the websites, films and apps that sell them.' },
  contact: { title: 'Contact · MOVK STUDIO', desc: 'Tell MOVK STUDIO what you are making. The form turns your answers into a short brief you can send by email.' },
};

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

// src/data 의 설정(site.js)과 작업 목록(works.js)을 빌드에서도 읽는다. 브라우저용 파일이라 window 를 흉내 내어 실행한다
function loadData() {
  const ctx = {}; ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of ['site.js', 'works.js']) vm.runInContext(read('data', f), ctx, { filename: f });
  return ctx.MOVK;
}
const hash = text => crypto.createHash('sha1').update(text).digest('hex').slice(0, 10);

function build() {
  // dist 폴더 자체는 지우지 않고 안만 비운다 (탐색기나 터미널이 dist 를 열어 두고 있으면 폴더 삭제가 실패해 빈 채로 남는다)
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) remove(path.join(OUT, f));
  fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
  const data = loadData();

  // 스타일·스크립트를 먼저 합친다. 내용 지문(?v=)을 주소에 붙여, 고친 뒤에도 방문자 브라우저가 옛 파일을 쓰지 않게 한다
  const css = list('styles', '.css').map(f => read(f)).join('\n');
  const js = [...list('data', '.js'), ...list(path.join('data', 'i18n'), '.js'), ...list('scripts', '.js')].map(f => `/* ${f.replace(/\\/g, '/')} */\n` + read(f)).join('\n');
  const v = hash(css + js);
  // 구조화 정보: 검색엔진에 스튜디오와 회사를 알려 준다
  const jsonld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': SITE + '#studio', name: data.site.name, url: SITE, email: data.site.email, logo: SITE + 'assets/studio/og.jpg', parentOrganization: { '@type': 'Organization', name: data.site.company, url: 'https://mov-k.com/' } },
    { '@type': 'WebSite', '@id': SITE + '#site', name: data.site.name, url: SITE, inLanguage: data.site.langs, publisher: { '@id': SITE + '#studio' } },
  ] }).replace(/</g, '\\u003c');

  const layout = read('templates', 'layout.html');
  const partial = name => read('templates', 'partials', name + '.html');
  for (const [page, file] of Object.entries(PAGES)) {
    const html = layout
      .replace(/\{\{>\s*(\w+)\s*\}\}/g, (_, n) => partial(n))
      .replace('{{body}}', read('templates', 'pages', page + '.html'))
      .replace(/\{\{page\}\}/g, page)
      .replace(/\{\{title\}\}/g, SEO[page].title)
      .replace(/\{\{desc\}\}/g, SEO[page].desc)
      .replace(/\{\{v\}\}/g, v)
      .replace('{{jsonld}}', () => jsonld)
      .replace(/\{\{site\}\}/g, SITE)
      .replace(/\{\{file\}\}/g, file === 'index.html' ? '' : file);
    fs.writeFileSync(path.join(OUT, file), html);
  }

  fs.writeFileSync(path.join(OUT, 'assets', 'site.css'), css);
  fs.writeFileSync(path.join(OUT, 'assets', 'site.js'), js);
  copy(path.join(SRC, 'assets'), path.join(OUT, 'assets'));

  // 케이스 스터디: src/case/<이름>/ 을 그대로 옮기고, 그 안 HTML 의 {{site}} 를 배포 주소로 바꾼다
  const caseDir = path.join(SRC, 'case');
  if (fs.existsSync(caseDir)) {
    copy(caseDir, path.join(OUT, 'case'));
    for (const name of fs.readdirSync(caseDir)) {
      const f = path.join(OUT, 'case', name, 'index.html');
      if (fs.existsSync(f)) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\{\{site\}\}/g, SITE));
    }
  }
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
  // 검색엔진용 파일과 (있으면) 개인 도메인 설정
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
  // 사이트맵: 네 페이지 + 케이스 스터디(works.js 에 case 가 적힌 작업)
  const locs = [...Object.values(PAGES).map(f => f === 'index.html' ? '' : f), ...data.works.filter(w => w.case).map(w => w.case.replace(/index\.html$/, ''))];
  const urls = locs.map(l => `<url><loc>${SITE}${l}</loc></url>`).join('');
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`);
  if (process.env.CUSTOM_DOMAIN) fs.writeFileSync(path.join(OUT, 'CNAME'), process.env.CUSTOM_DOMAIN + '\n');
  fs.writeFileSync(path.join(OUT, '404.html'), '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · MOVK STUDIO</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#121110;color:#F1EEE8;font:17px/1.6 system-ui,sans-serif;text-align:center;padding:24px}a{color:#E4492F}</style><div><p style="font-size:56px;margin:0">404</p><p>This page does not exist · 페이지를 찾을 수 없어요 · ページが見つかりません</p><p><a href="index.html">MOVK STUDIO</a></p></div>\n');
  return Object.keys(PAGES).length;
}

if (require.main === module) console.log(`built ${build()} pages → dist/`);
module.exports = { build, SRC, OUT };

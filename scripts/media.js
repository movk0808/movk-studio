// 원본 사진·영상을 사이트용으로 변환한다: 같은 톤으로 보정 → 크기 맞춤 → src/assets/ 에 저장.
// 사이트를 고칠 때마다 돌릴 필요는 없고, 작업 사례의 사진·영상을 바꿀 때만 실행한다.
//   필요: ffmpeg(PATH), sharp(환경변수 SHARP_DIR = sharp가 설치된 폴더)
//   실행: node scripts/media.js            (GEN_DIR = Magnific에서 받은 원본 폴더가 있으면 스튜디오 비주얼도 다시 만든다)
//         ONLY=oxybag node scripts/media.js   (저장 경로에 그 글자가 들어간 파일만 다시 만든다)
// 톤 보정 값은 scripts/grade.js 한 곳에 있다 (KLOZET 캠페인 룩: 차가운 청회색, 포인트 색 하나).
// ffmpeg가 한글 경로에서 실패하는 경우가 있어, 영상은 임시 폴더(영문 경로)에서 처리한 뒤 복사한다.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const sharp = require(path.join(process.env.SHARP_DIR || '.', 'node_modules', 'sharp'));
const G = require('./grade');

const DESK = path.join(os.homedir(), 'OneDrive', 'Desktop');
const AGENT = path.join(__dirname, '..', '..');
const OUT = path.join(__dirname, '..', 'src', 'assets');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'movk-media-'));

const KLOZET = path.join(DESK, 'KLOZET_사진GIF_모음_20261130', 'KLOZET_사진GIF_모음_20261130', '사진');
const KLOZET_VID = path.join(DESK, 'KLOZET_랜딩페이지_제출_20261127', 'HTML', 'assets');
const NOTE = path.join(DESK, '카드대금앱');
const MOVING = path.join(AGENT, 'moving-site', 'src', 'assets');
const DETAIL = path.join(AGENT, 'site', 'assets', 'detail');
const OXY = path.join(AGENT, 'references', 'mov-k-com', 'files', 'wp-content', 'uploads', '2025', '06'); // mov-k.com 에서 받아 둔 OXYBAG 원본
const OXY_NEW = path.join(AGENT, 'outputs', 'images');   // 캠페인 룩으로 다시 만든 OXYBAG 컷 (20261202-oxybag-*-campaignlook.png)
const BEANIE = path.join(DESK, '영상에이전트');           // 아이언비니: 휴대폰 원본(00_레퍼런스)과 다시 만든 컷(02_이미지)
const ONLY = process.env.ONLY || '';   // 일부만 다시 만들 때
const GEN = process.env.GEN_DIR || TMP; // Magnific에서 받은 원본(hero.mp4, hero.png, k-detail.png, bts.png, person.png) 폴더

const ensure = f => (fs.mkdirSync(path.dirname(f), { recursive: true }), f);
const ff = args => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit', cwd: TMP });
const log = [];
let n = 0;

// 캠페인 룩의 배경지: 가운데가 밝고 가장자리가 어두운 청회색. 배경이 투명한 그림을 올릴 때 쓴다.
const backdrop = (w, h) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><radialGradient id="g" cx="50%" cy="46%" r="75%"><stop offset="0" stop-color="#B7C8CE"/><stop offset=".55" stop-color="#7F949C"/><stop offset="1" stop-color="#3F5159"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);

// 사진 한 장: 크기 맞춤 → 공통 톤 → WebP. opt.raw 는 이미 룩에 맞는 스튜디오 컷(보정 없이 크기만), opt.on 은 투명 그림을 배경지 위에 올림,
// opt.contain 은 세로 사진을 가로 칸에 자르지 않고 통째로 넣는다(true 는 가운데, 'west' 는 왼쪽. 빈 곳은 같은 사진을 흐리고 어둡게 깔아 채운다. 사진 자체는 손대지 않는다)
async function still(src, dst, w, h, opt = {}) {
  if (ONLY && !dst.includes(ONLY)) return;
  const out = ensure(path.join(OUT, dst));
  let img = sharp(src);
  if (opt.on) {
    const art = await sharp(src).resize({ width: Math.round(w * opt.on), height: Math.round(h * opt.on), fit: 'inside' }).toBuffer();
    img = sharp(backdrop(w, h)).composite([{ input: art }]);
  } else if (opt.contain) {
    const fill = await sharp(src).resize(w, h, { fit: 'cover' }).blur(36).modulate({ brightness: 0.72 }).toBuffer();
    const art = await sharp(src).resize({ width: w, height: h, fit: 'inside' }).toBuffer();
    img = sharp(fill).composite([{ input: art, gravity: opt.contain === true ? 'centre' : opt.contain }]);   // 'west' 면 왼쪽에 붙인다(선이 가운데 있을 때 받은 사진이 통째로 보인다)
  } else img = h ? img.resize(w, h, { fit: 'cover', position: opt.position || 'centre' }) : img.resize({ width: w, withoutEnlargement: true });
  if (!opt.raw) {
    const { data, info } = await img.flatten({ background: '#ffffff' }).raw().toBuffer({ resolveWithObject: true });
    G.apply(data, info.channels, G.measure(data, info.channels));
    img = sharp(data, { raw: info });
  }
  const info = await img.webp({ quality: opt.q || 80 }).toFile(out);
  log.push(`${dst}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)}KB`);
}

// 움직이는 WebP: 모든 장면을 같은 값으로 보정해 다시 저장
async function animated(src, dst) {
  if (ONLY && !dst.includes(ONLY)) return;
  const out = ensure(path.join(OUT, dst));
  const meta = await sharp(src, { animated: true }).metadata();
  const { data, info } = await sharp(src, { animated: true }).raw().toBuffer({ resolveWithObject: true });
  const first = data.subarray(0, info.width * meta.pageHeight * info.channels);
  G.apply(data, info.channels, G.measure(first, info.channels));
  const res = await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels, pageHeight: meta.pageHeight } })
    .webp({ quality: 72, effort: 4, delay: meta.delay, loop: meta.loop || 0 }).toFile(out);
  log.push(`${dst}  ${meta.pages}장면  ${Math.round(res.size / 1024)}KB`);
}

// 영상: 가운데 장면에서 색 기운을 재고, 같은 보정을 LUT 파일로 만들어 ffmpeg에 넘긴다
async function video(src, dst, vf, opt = {}) {
  if (ONLY && !dst.includes(ONLY)) return;
  const out = ensure(path.join(OUT, dst));
  const id = ++n, a = `in${id}${path.extname(src)}`, b = `out${id}.mp4`;
  fs.copyFileSync(src, path.join(TMP, a));
  let filter = vf;
  if (!opt.raw) {
    ff(['-ss', '1', '-i', a, '-frames:v', '1', '-vf', 'scale=480:-2', `probe${id}.png`]);
    const { data, info } = await sharp(path.join(TMP, `probe${id}.png`)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    fs.writeFileSync(path.join(TMP, `g${id}.cube`), G.cube(G.measure(data, info.channels)));
    filter += `,lut3d=g${id}.cube`;
  }
  const args = ['-i', a];
  if (opt.complex) args.push('-filter_complex', filter); else args.push('-vf', filter);
  ff([...args, '-an', '-c:v', 'libx264', '-crf', String(opt.crf || 24), '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', b]);
  fs.copyFileSync(path.join(TMP, b), out);
  // 첫 화면용 정지 이미지(poster). 검은 화면에서 시작하는 영상은 opt.posterAt(초)로 다른 장면을 고른다
  ff(['-ss', String(opt.posterAt || 0), '-i', b, '-frames:v', '1', '-q:v', '2', `poster${id}.jpg`]);
  await sharp(path.join(TMP, `poster${id}.jpg`)).webp({ quality: 80 }).toFile(out.replace(/\.mp4$/, '.webp'));
  log.push(`${dst}  ${Math.round(fs.statSync(out).size / 1024)}KB`);
}

const TILE = [800, 1280]; // 작업 목록의 세로형 타일 (5:8)
const cropTile = 'crop=ih*5/8:ih,scale=640:1024';

(async () => {
  const k = name => path.join(KLOZET, name);
  const gen = name => path.join(GEN, name);
  const has = name => fs.existsSync(gen(name));

  // 스튜디오 비주얼 (Magnific 생성, 이미 캠페인 룩이라 보정하지 않는다)
  if (has('hero.mp4')) await video(gen('hero.mp4'), 'studio/hero.mp4', 'scale=1920:1068', { raw: true, crf: 23 });  // 메인 첫 화면 영상 + 첫 장면(hero.webp)
  if (has('hero.png')) await sharp(gen('hero.png')).resize(1200, 630, { fit: 'cover', position: 'right' }).jpeg({ quality: 84 }).toFile(ensure(path.join(OUT, 'studio', 'og.jpg'))).then(() => log.push('studio/og.jpg  1200x630')); // 링크 공유 미리보기
  if (has('hero.png')) await still(gen('hero.png'), 'studio/hero-still.webp', 2400, 0, { raw: true, q: 82 });
  if (has('bts.png')) await still(gen('bts.png'), 'studio/bts.webp', 2400, 0, { raw: true, q: 82 });
  if (has('k-detail.png')) await still(gen('k-detail.png'), 'studio/k-detail.webp', 1400, 0, { raw: true, q: 82 });
  if (has('k-detail.png')) await still(gen('k-detail.png'), 'work/movk-identity/tile.webp', ...TILE, { raw: true });
  if (has('person.png')) await still(gen('person.png'), 'work/klozet-campaign/wide.webp', 2400, 0, { raw: true, q: 82 });

  // KLOZET (스튜디오 컷이 기준 톤)
  await still(k('1_제품컷/20261126-KLOZET-랜딩-N16-닫힘정면-3x4.jpg'), 'work/klozet-landing/tile.webp', ...TILE);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-M1-히어로여백-16x9.jpg'), 'work/klozet-landing/wide.webp', 2400);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-02-히어로상승-16x9.jpg'), 'work/klozet-landing/g1.webp', 1600);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-N02-모듈정면-4x3.jpg'), 'work/klozet-landing/g2.webp', 1600);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-08-쌍바퀴-1x1.jpg'), 'work/klozet-landing/g3.webp', 1200);
  await still(k('5_캠페인룩/20261125-KLOZET-캠페인룩-P3-3x4.jpg'), 'work/klozet-campaign/tile.webp', ...TILE);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-13-공항워킹-16x9.jpg'), 'work/klozet-campaign/g0.webp', 2400);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-14-도심정면-16x9.jpg'), 'work/klozet-campaign/g1.webp', 1600);
  await still(k('6_장면_P4_크리에이터/20261125-KLOZET-P4-S27-A-16x9.jpg'), 'work/klozet-campaign/g2.webp', 1600);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-N07-시니어터미널-16x9.jpg'), 'work/klozet-campaign/g3.webp', 1600);
  await video(path.join(KLOZET_VID, 'gif-closed.mp4'), 'work/klozet-film/tile.mp4', cropTile);
  await video(path.join(KLOZET_VID, 'g-roll.mp4'), 'work/klozet-film/g1.mp4', 'scale=854:480');
  await video(path.join(KLOZET_VID, 'exploded.mp4'), 'work/klozet-film/g2.mp4', 'scale=854:480');
  await video(path.join(KLOZET_VID, 'g-lift.mp4'), 'work/klozet-film/g3.mp4', 'scale=854:480');

  // 거래노트 (배경이 투명한 3D 그림은 캠페인 룩 배경지 위에 올린다)
  await video(path.join(NOTE, 'brand', 'images', 'app-demo.mp4'), 'work/georaenote-app/tile.mp4', 'scale=360:740,pad=464:742:52:1:color=0x2C3A40,scale=640:1024');
  await still(path.join(NOTE, 'brand', 'images', 'banner-shop.webp'), 'work/georaenote-app/g1.webp', 1600);
  await still(path.join(NOTE, 'brand', 'images', 'hero-3d.webp'), 'work/georaenote-web/tile.webp', ...TILE, { on: 0.92 });
  await still(path.join(NOTE, 'brand', 'images', 'hero-3d.webp'), 'work/georaenote-web/wide.webp', 2000, 1125, { on: 0.6 });
  await still(path.join(NOTE, 'web', 'public', 'img', 'og-image.png'), 'work/georaenote-web/g1.webp', 1600);

  // JONE LOGICS
  await video(path.join(MOVING, 'videos', 'moving-loop.mp4'), 'work/jone-logics/tile.mp4', cropTile);
  await still(path.join(MOVING, 'images', 'moving-office.jpg'), 'work/jone-logics/wide.webp', 2400);
  await still(path.join(MOVING, 'images', 'feature-office.jpg'), 'work/jone-logics/g1.webp', 1600);
  await still(path.join(MOVING, 'images', 'disposal-loading.jpg'), 'work/jone-logics/g2.webp', 1600);

  // OXYBAG 골프 클럽 보호 커버 (자체 제품). 사진 4장은 mov-k.com 원본을 참조로 캠페인 룩에 맞춰 다시 만든 컷(제품 모양·로고·글자는 원본 그대로),
  // GIF는 원본을 영상으로 바꿔 가볍게
  const o = name => path.join(OXY, name);
  const on = name => path.join(OXY_NEW, '20261202-oxybag-' + name + '-campaignlook.png');
  await still(on('glove'), 'work/oxybag/tile.webp', ...TILE, { raw: true, position: 'top' });
  await still(on('hero'), 'work/oxybag/wide.webp', 2400, 0, { raw: true, q: 82 });
  await video(o('001_HD.gif'), 'work/oxybag/g1.mp4', 'scale=1280:720', { posterAt: 2.4 });
  await still(on('flat'), 'work/oxybag/g2.webp', 2000, 0, { raw: true });
  await video(o('08.gif'), 'work/oxybag/g3.mp4', 'scale=854:480');
  await video(o('02.gif'), 'work/oxybag/g4.mp4', 'scale=854:480');
  await still(on('side'), 'work/oxybag/g5.webp', 1600, 0, { raw: true });

  // 메인 '받은 사진 → 다시 만든 컷' 비교 (compare/<이름>-b.webp = 받은 그대로, -a.webp = 다시 만든 컷). 둘 다 보정하지 않고 크기만 맞춘다
  const pair = async (id, before, after, w, h, bopt = {}) => {
    await still(before, `compare/${id}-b.webp`, w, h, { raw: true, position: 'centre', q: 78, ...bopt });
    await still(after, `compare/${id}-a.webp`, w, h, { raw: true, q: 82 });
  };
  const braw = name => path.join(BEANIE, '00_레퍼런스', '아이언비니', '패키지_20261202', name);
  const bnew = name => path.join(BEANIE, '02_이미지', '아이언비니', '와디즈새소식', '20261202-아이언비니-새소식-' + name + '-3x4.jpg');
  await pair('oxybag-hero', o('화질개선-썸네일.png'), on('hero'), 1920, 1080);
  // KLOZET: 휴대폰으로 찍은 정면 사진(세로) → 거리 캠페인 컷(가로). 세로 사진은 자르지 않고 통째로 넣는다
  await pair('klozet-city', path.join(BEANIE, '02_이미지', 'KLOZET', '제품기준', '닫힘-정면-넓은면.jpg'), k('6_장면_P3_패션여행객/20261125-KLOZET-P3-S25-E-16x9.jpg'), 1920, 1080, { contain: 'west' });
  await pair('partee-box', braw('04_닫힘_정면.jpg'), bnew('01-손선물'), 1080, 1440);
  await pair('partee-open', braw('03_열림_민트.jpg'), bnew('02-열림민트'), 1080, 1440);

  // PARTEE · OXYBAG 상세페이지 (세로로 긴 이미지의 윗부분을 타일로) 와 움직이는 컷
  await still(path.join(DETAIL, 'beanie-01.webp'), 'work/partee-detail/tile.webp', ...TILE, { position: 'top' });
  await still(path.join(DETAIL, 'beanie-02.webp'), 'work/partee-detail/g1.webp', 860);
  await still(path.join(DETAIL, 'pump-01.webp'), 'work/oxybag-detail/tile.webp', ...TILE, { position: 'top' });
  await still(path.join(DETAIL, 'pump-02.webp'), 'work/oxybag-detail/g1.webp', 860);
  for (const name of ['pump-gif-01', 'pump-gif-03', 'pump-gif-05', 'beanie-04'])
    await animated(path.join(DETAIL, name + '.webp'), `work/${name.startsWith('pump') ? 'oxybag-gifs' : 'partee-detail'}/${name}.webp`);

  console.log(log.join('\n'));
})().catch(e => { console.error(e); process.exit(1); });

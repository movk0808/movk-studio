// 원본 사진·영상을 사이트용으로 변환한다: 같은 톤으로 보정 → 크기 맞춤 → src/assets/ 에 저장.
// 사이트를 고칠 때마다 돌릴 필요는 없고, 작업 사례의 사진·영상을 바꿀 때만 실행한다.
//   필요: ffmpeg(PATH), sharp(환경변수 SHARP_DIR = sharp가 설치된 폴더)
//   실행: node scripts/media.js
// ffmpeg가 한글 경로에서 실패하는 경우가 있어, 영상은 임시 폴더(영문 경로)에서 처리한 뒤 복사한다.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const sharp = require(path.join(process.env.SHARP_DIR || '.', 'node_modules', 'sharp'));

const DESK = path.join(os.homedir(), 'OneDrive', 'Desktop');
const AGENT = path.join(__dirname, '..', '..');
const OUT = path.join(__dirname, '..', 'src', 'assets');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'movk-media-'));

const KLOZET = path.join(DESK, 'KLOZET_사진GIF_모음_20261130', 'KLOZET_사진GIF_모음_20261130', '사진');
const KLOZET_VID = path.join(DESK, 'KLOZET_랜딩페이지_제출_20261127', 'HTML', 'assets');
const NOTE = path.join(DESK, '카드대금앱');
const MOVING = path.join(AGENT, 'moving-site', 'src', 'assets');
const DETAIL = path.join(AGENT, 'site', 'assets', 'detail');
const GEN = process.env.GEN_DIR || TMP; // Magnific에서 받은 원본 PNG 폴더

// 공통 톤: 채도를 조금 낮추고 대비를 살짝 올려, 출처가 다른 사진이 한 세트로 보이게 한다
const grade = img => img.modulate({ saturation: 0.9, brightness: 0.98 }).linear(1.05, -6);
const VF_GRADE = 'eq=saturation=0.9:contrast=1.05:brightness=-0.01';

const ensure = f => fs.mkdirSync(path.dirname(f), { recursive: true });
const log = [];

async function still(src, dst, w, h, position = 'centre') {
  const out = path.join(OUT, dst); ensure(out);
  let img = sharp(src);
  img = h ? img.resize(w, h, { fit: 'cover', position }) : img.resize({ width: w, withoutEnlargement: true });
  const info = await grade(img).webp({ quality: 80 }).toFile(out);
  log.push(`${dst}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)}KB`);
}

function video(src, dst, vf, seconds) {
  const out = path.join(OUT, dst); ensure(out);
  const a = path.join(TMP, 'in' + path.extname(src)), b = path.join(TMP, 'out.mp4');
  fs.copyFileSync(src, a);
  const args = ['-y', '-loglevel', 'error', '-i', a];
  if (seconds) args.push('-t', String(seconds));
  args.push('-vf', `${vf},${VF_GRADE}`, '-an', '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', b);
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  fs.copyFileSync(b, out);
  // 첫 화면용 정지 이미지(poster)
  const p = path.join(TMP, `poster-${log.length}.jpg`); // sharp가 파일을 잡고 있어 이름을 매번 바꾼다
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', b, '-frames:v', '1', '-q:v', '3', p], { stdio: 'inherit' });
  return sharp(p).webp({ quality: 78 }).toFile(out.replace(/\.mp4$/, '.webp')).then(() => log.push(`${dst}  ${Math.round(fs.statSync(out).size / 1024)}KB`));
}

const TILE = [800, 1280]; // 작업 목록의 세로형 타일 (5:8)
const cropTile = 'crop=ih*5/8:ih,scale=640:1024';

(async () => {
  const k = n => path.join(KLOZET, n);

  // 스튜디오 비주얼 (Magnific 생성)
  for (const [f, dst, w, h] of [
    ['hero.png', 'studio/hero.webp', 2400], ['hero-softbox.png', 'studio/hero-softbox.webp', 2400],
    ['k-detail.png', 'studio/k-detail.webp', 1400], ['bts.png', 'studio/bts.webp', 2400],
  ]) if (fs.existsSync(path.join(GEN, f))) await sharp(path.join(GEN, f)).resize({ width: w }).webp({ quality: 82 }).toFile((ensure(path.join(OUT, dst)), path.join(OUT, dst))).then(i => log.push(`${dst}  ${i.width}x${i.height}  ${Math.round(i.size / 1024)}KB`));
  // 링크를 공유할 때 보이는 미리보기 이미지
  if (fs.existsSync(path.join(GEN, 'hero.png'))) await sharp(path.join(GEN, 'hero.png')).resize(1200, 630, { fit: 'cover', position: 'right' }).jpeg({ quality: 84 }).toFile(path.join(OUT, 'studio', 'og.jpg')).then(() => log.push('studio/og.jpg  1200x630'));
  if (fs.existsSync(path.join(GEN, 'k-detail.png'))) await still(path.join(GEN, 'k-detail.png'), 'work/movk-identity/tile.webp', ...TILE);

  // KLOZET
  await still(k('1_제품컷/20261126-KLOZET-랜딩-N16-닫힘정면-3x4.jpg'), 'work/klozet-landing/tile.webp', ...TILE);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-M1-히어로여백-16x9.jpg'), 'work/klozet-landing/wide.webp', 2400);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-02-히어로상승-16x9.jpg'), 'work/klozet-landing/g1.webp', 1600);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-09-이너모듈-4x3.jpg'), 'work/klozet-landing/g2.webp', 1600);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-08-쌍바퀴-1x1.jpg'), 'work/klozet-landing/g3.webp', 1200);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-13-공항워킹-16x9.jpg'), 'work/klozet-campaign/wide.webp', 2400);
  await still(k('6_장면_P3_패션여행객_V2/20261125-KLOZET-P3V2-S12-A-16x9.jpg'), 'work/klozet-campaign/tile.webp', ...TILE);
  await still(k('6_장면_P3_패션여행객_V2/20261125-KLOZET-P3V2-S24-A-16x9.jpg'), 'work/klozet-campaign/g1.webp', 1600);
  await still(k('6_장면_P4_크리에이터/20261125-KLOZET-P4-S27-A-16x9.jpg'), 'work/klozet-campaign/g2.webp', 1600);
  await still(k('1_제품컷/20261126-KLOZET-랜딩-N07-시니어터미널-16x9.jpg'), 'work/klozet-campaign/g3.webp', 1600);
  await video(path.join(KLOZET_VID, 'gif-closed.mp4'), 'work/klozet-film/tile.mp4', cropTile);
  await video(path.join(KLOZET_VID, 'g-roll.mp4'), 'work/klozet-film/g1.mp4', 'scale=854:480');
  await video(path.join(KLOZET_VID, 'exploded.mp4'), 'work/klozet-film/g2.mp4', 'scale=854:480');
  await video(path.join(KLOZET_VID, 'g-lift.mp4'), 'work/klozet-film/g3.mp4', 'scale=854:480');

  // 거래노트
  await video(path.join(NOTE, 'brand', 'images', 'app-demo.mp4'), 'work/georaenote-app/tile.mp4', 'scale=360:740,pad=464:742:52:1:color=0x101A2B,scale=640:1024');
  await still(path.join(NOTE, 'brand', 'images', 'banner-shop.webp'), 'work/georaenote-app/g1.webp', 1600);
  await still(path.join(NOTE, 'brand', 'images', 'hero-3d.webp'), 'work/georaenote-web/tile.webp', ...TILE);
  await still(path.join(NOTE, 'brand', 'images', 'hero-3d.webp'), 'work/georaenote-web/wide.webp', 2000);
  await still(path.join(NOTE, 'web', 'public', 'img', 'og-image.png'), 'work/georaenote-web/g1.webp', 1600);

  // JONE LOGICS
  await video(path.join(MOVING, 'videos', 'moving-loop.mp4'), 'work/jone-logics/tile.mp4', cropTile);
  await still(path.join(MOVING, 'images', 'moving-office.jpg'), 'work/jone-logics/wide.webp', 2400);
  await still(path.join(MOVING, 'images', 'feature-office.jpg'), 'work/jone-logics/g1.webp', 1600);
  await still(path.join(MOVING, 'images', 'disposal-loading.jpg'), 'work/jone-logics/g2.webp', 1600);

  // PARTEE · OXYBAG 상세페이지 (세로로 긴 이미지의 윗부분을 타일로)
  await still(path.join(DETAIL, 'beanie-01.webp'), 'work/partee-detail/tile.webp', ...TILE, 'top');
  await still(path.join(DETAIL, 'beanie-02.webp'), 'work/partee-detail/g1.webp', 860);
  await still(path.join(DETAIL, 'pump-01.webp'), 'work/oxybag-detail/tile.webp', ...TILE, 'top');
  await still(path.join(DETAIL, 'pump-02.webp'), 'work/oxybag-detail/g1.webp', 860);
  for (const n of ['pump-gif-01', 'pump-gif-03', 'pump-gif-05', 'beanie-04']) {
    const dst = path.join(OUT, 'work', n.startsWith('pump') ? 'oxybag-gifs' : 'partee-detail', n + '.webp');
    ensure(dst); fs.copyFileSync(path.join(DETAIL, n + '.webp'), dst); // 움직이는 WebP는 그대로 복사
    log.push(path.relative(OUT, dst));
  }

  console.log(log.join('\n'));
})().catch(e => { console.error(e); process.exit(1); });

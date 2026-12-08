// 다른 사람에게 보내서 더블클릭으로 열어 볼 수 있는 묶음(zip)을 만든다. 외부 패키지 없음.
//   실행: node scripts/portable.js   (또는 npm run portable)
//   결과: ../outputs/movk-studio-preview/MOVK-STUDIO/            (폴더)
//         ../outputs/movk-studio-preview/MOVK-STUDIO-날짜.zip    (보낼 파일)
//   받은 사람: 압축을 풀고 "MOVK STUDIO 열기.html" 을 더블클릭한다. 웹 서버·설치 필요 없음.
//
// dist/ 와 다른 점: 검색엔진·호스팅용 파일(robots.txt, sitemap.xml, 404.html, .nojekyll, CNAME)을 빼고,
// 맨 위에 여는 파일 하나를 둔다. 페이지·스타일·스크립트·사진·영상은 dist/ 와 같다.
// 글꼴(Archivo, Noto Sans KR·JP)은 구글에서 받아 오므로 인터넷이 없으면 기본 글꼴로 보인다.
// 묶음은 저장소 밖(outputs/)에 만든다. 이 저장소는 공개라서 묶음을 올리지 않기 위해서다.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { build, OUT: DIST } = require('./build');

const OUT = path.join(__dirname, '..', '..', 'outputs', 'movk-studio-preview');
const NAME = 'MOVK-STUDIO';
const OPENER = 'MOVK STUDIO 열기.html';
const SKIP = new Set(['robots.txt', 'sitemap.xml', '404.html', '.nojekyll', 'CNAME']);

// build.js 와 같은 이유로 fs.cpSync / fs.rmSync 를 쓰지 않는다 (Windows 한글 경로에서 Node 24가 멈춘다)
function copy(from, to) {
  if (fs.statSync(from).isDirectory()) { fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(from)) copy(path.join(from, f), path.join(to, f)); }
  else fs.copyFileSync(from, to);
}
function remove(p) {
  if (!fs.existsSync(p)) return;
  if (fs.statSync(p).isDirectory()) { for (const f of fs.readdirSync(p)) remove(path.join(p, f)); fs.rmdirSync(p); } else fs.unlinkSync(p);
}
function listFiles(dir, base = dir) {
  return fs.readdirSync(dir).flatMap(f => {
    const full = path.join(dir, f);
    return fs.statSync(full).isDirectory() ? listFiles(full, base) : [path.relative(base, full).split(path.sep).join('/')];
  });
}

// ---- zip 쓰기 ---- 파일 이름은 UTF-8(플래그 0x0800)로 적어 한글 이름이 Windows·Mac 어디서나 풀린다.
// 이미 압축된 파일(사진·영상)은 다시 줄지 않으므로 그대로 담는다.
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = buf => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const STORED = /\.(webp|jpe?g|png|mp4|webm|woff2?)$/i;
function writeZip(zipFile, dir, prefix) {
  const now = new Date();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const chunks = [], central = [];
  let offset = 0;
  for (const rel of listFiles(dir)) {
    const data = fs.readFileSync(path.join(dir, rel));
    const stored = STORED.test(rel);
    const packed = stored ? data : zlib.deflateRawSync(data, { level: 9 });
    const name = Buffer.from(`${prefix}/${rel}`, 'utf8');
    const common = Buffer.alloc(26);   // 버전, 플래그, 압축 방식, 시각, CRC, 크기, 이름 길이
    common.writeUInt16LE(20, 0);
    common.writeUInt16LE(0x0800, 2);
    common.writeUInt16LE(stored ? 0 : 8, 4);
    common.writeUInt16LE(time, 6);
    common.writeUInt16LE(date, 8);
    common.writeUInt32LE(crc32(data), 10);
    common.writeUInt32LE(packed.length, 14);
    common.writeUInt32LE(data.length, 18);
    common.writeUInt16LE(name.length, 22);
    const local = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), common, name, packed]);
    const tail = Buffer.alloc(14);     // 마지막 4바이트가 이 파일의 시작 위치
    tail.writeUInt32LE(offset, 10);
    central.push(Buffer.concat([Buffer.from([0x50, 0x4b, 0x01, 0x02, 20, 0]), common, tail, name]));
    chunks.push(local);
    offset += local.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(central.length, 8);
  end.writeUInt16LE(central.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  fs.writeFileSync(zipFile, Buffer.concat([...chunks, directory, end]));
  return central.length;
}

function portable() {
  const pages = build();
  const folder = path.join(OUT, NAME);
  const siteDir = path.join(folder, 'site');
  remove(folder);
  fs.mkdirSync(siteDir, { recursive: true });
  for (const f of fs.readdirSync(DIST)) if (!SKIP.has(f)) copy(path.join(DIST, f), path.join(siteDir, f));

  // 받은 사람이 찾기 쉽도록 맨 위에 여는 파일을 하나 둔다
  fs.writeFileSync(path.join(folder, OPENER), `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=site/index.html">
<title>MOVK STUDIO</title>
</head>
<body>
<p><a href="site/index.html">MOVK STUDIO 열기 (Open)</a></p>
</body>
</html>
`);

  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const zipFile = path.join(OUT, `${NAME}-${stamp}.zip`);
  const files = writeZip(zipFile, folder, NAME);
  return { pages, files, folder, zipFile, size: fs.statSync(zipFile).size };
}

if (require.main === module) {
  const r = portable();
  console.log(`묶음 완료: 페이지 ${r.pages}개, 파일 ${r.files}개 → ${r.zipFile} (${(r.size / 1048576).toFixed(1)}MB)`);
}
module.exports = { portable };

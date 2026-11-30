// 미리보기 서버: http://localhost:5176 . src/ 를 고치면 자동으로 다시 만든다. 실행: node scripts/dev.js
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { build, SRC, OUT } = require('./build.js');

const PORT = 5176;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.json': 'application/json' };

build();
let wait = null;
fs.watch(SRC, { recursive: true }, () => { clearTimeout(wait); wait = setTimeout(() => { try { build(); console.log('rebuilt', new Date().toLocaleTimeString()); } catch (e) { console.error(e.message); } }, 150); });

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  let file = path.join(OUT, url.endsWith('/') ? url + 'index.html' : url);
  if (!file.startsWith(OUT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404, { 'Content-Type': TYPES['.html'] }); return res.end(fs.readFileSync(path.join(OUT, '404.html'))); }
  const type = TYPES[path.extname(file)] || 'application/octet-stream';
  const size = fs.statSync(file).size, range = req.headers.range;
  if (range) { // 영상 탐색용 부분 전송
    const [s, e] = range.replace('bytes=', '').split('-'); const start = Number(s), end = e ? Number(e) : size - 1;
    res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`MOVK STUDIO preview ready http://localhost:${PORT}`));

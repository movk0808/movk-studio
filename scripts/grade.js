// 공통 톤(KLOZET 캠페인 룩)으로 색을 맞추는 계산. media.js가 사진·움직이는 WebP·영상에 똑같이 쓴다.
//   1) 회색 부분의 색 기운을 재서 차가운 청회색 기준(TARGET)으로 끌어온다 → 햇빛·실내등 사진도 같은 온도가 된다
//   2) 주홍·주황(포인트 색)과 피부색만 남기고 나머지 색은 채도를 낮춘다 → 초록 잔디, 노란 조명, 보라가 가라앉는다
//   3) 어두운 부분에 옅은 청록 기운, 살짝 올린 대비
// 값을 바꾸면 사이트의 모든 이미지 톤이 함께 바뀐다. 바꾼 뒤에는 node scripts/media.js 를 다시 돌린다.

// 회색(무채색) 부분이 가져야 할 R:G:B 비율. KLOZET 스튜디오 컷의 배경지에서 잰 값을 조금 누그러뜨렸다.
const TARGET = [0.925, 1.0, 1.06];
const STRENGTH = 0.85;            // 1) 을 얼마나 세게 적용할지 (0 = 안 함, 1 = 기준에 완전히 맞춤)
const GAIN_LIMIT = [0.8, 1.22];   // 한 사진을 지나치게 비틀지 않도록 하는 한계

// 색상(0~360도)별로 채도를 얼마나 남길지. 주홍·주황·피부색(345~38도)은 그대로, 나머지는 줄인다.
// 청회색 배경지의 파랑(185~245도)도 룩의 일부라 거의 그대로 둔다.
const KEEP = [[0, 1], [38, 1], [62, 0.42], [95, 0.26], [160, 0.3], [185, 0.92], [245, 0.92], [275, 0.32], [325, 0.36], [345, 1], [360, 1]];
function keep(h) {
  for (let i = 1; i < KEEP.length; i++) if (h <= KEEP[i][0]) {
    const [h0, k0] = KEEP[i - 1], [h1, k1] = KEEP[i];
    return k0 + (k1 - k0) * ((h - h0) / (h1 - h0 || 1));
  }
  return 1;
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// 사진에서 회색에 가까운 중간 밝기 화소의 평균 색을 재고, 기준으로 끌어오는 배율(R, G, B)을 돌려준다.
function measure(buf, channels) {
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < buf.length; i += channels * 4) {            // 4화소마다 하나씩이면 충분하다
    const R = buf[i], G = buf[i + 1], B = buf[i + 2];
    const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
    if (mx < 50 || mx > 235 || (mx - mn) / mx > 0.3) continue;
    r += R; g += G; b += B; n++;
  }
  if (n < 500) return [1, 1, 1];                                  // 회색이 거의 없는 사진은 건드리지 않는다
  const m = (r + g + b) / 3, t = (TARGET[0] + TARGET[1] + TARGET[2]) / 3;
  const gains = [r, g, b].map((v, i) => {
    const want = (TARGET[i] / t) / (v / m);
    return 1 + (Math.min(GAIN_LIMIT[1], Math.max(GAIN_LIMIT[0], want)) - 1) * STRENGTH;
  });
  if (gains[0] >= gains[2]) return [1, 1, 1];                     // 이미 기준만큼(또는 더) 차가운 사진은 따뜻하게 되돌리지 않는다
  const top = Math.max(...gains);
  return gains.map(v => v / top);                                 // 가장 큰 값을 1로: 밝은 부분이 날아가지 않게
}

// 화소 하나(0~1 범위의 r, g, b)를 보정한다.
function pixel(r, g, b, gains) {
  // 1) 색 온도. 아주 밝은 부분(흰 화면, 종이)은 절반만 물들인다
  let L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const w = 1 - 0.5 * smooth(0.78, 1, L);
  r *= 1 + (gains[0] - 1) * w; g *= 1 + (gains[1] - 1) * w; b *= 1 + (gains[2] - 1) * w;
  // 2) 색상별 채도
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d > 1e-4) {
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    const k = keep(h);
    L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    r = L + (r - L) * k; g = L + (g - L) * k; b = L + (b - L) * k;
  }
  // 3) 어두운 부분에 청록 기운 + 대비
  L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const sh = 1 - smooth(0, 0.45, L);
  r -= 0.014 * sh; g += 0.004 * sh; b += 0.01 * sh;
  const c = v => { v = Math.min(1, Math.max(0, v)); return v + 0.06 * (v - 0.5) * (1 - Math.abs(2 * v - 1)) * 2; };
  return [c(r), c(g), c(b)];
}

// 화소 묶음(raw RGB 또는 RGBA)을 그 자리에서 보정한다.
function apply(buf, channels, gains) {
  for (let i = 0; i < buf.length; i += channels) {
    const p = pixel(buf[i] / 255, buf[i + 1] / 255, buf[i + 2] / 255, gains);
    buf[i] = Math.round(p[0] * 255); buf[i + 1] = Math.round(p[1] * 255); buf[i + 2] = Math.round(p[2] * 255);
  }
  return buf;
}

// 같은 보정을 영상(ffmpeg lut3d)에 쓰기 위한 .cube 파일 내용
function cube(gains, size = 33) {
  const rows = [`LUT_3D_SIZE ${size}`];
  for (let b = 0; b < size; b++) for (let g = 0; g < size; g++) for (let r = 0; r < size; r++)
    rows.push(pixel(r / (size - 1), g / (size - 1), b / (size - 1), gains).map(v => Math.min(1, Math.max(0, v)).toFixed(5)).join(' '));
  return rows.join('\n') + '\n';
}

module.exports = { measure, apply, cube, pixel };

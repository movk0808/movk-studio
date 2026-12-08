// 사이트 기본 설정. 연락처·이름을 바꿀 때는 이 파일만 고친다.
window.MOVK = window.MOVK || {};
MOVK.site = {
  name: 'MOVK STUDIO',
  company: 'MOV-K Inc.',
  email: 'movk0808@gmail.com',
  langs: ['en', 'ko', 'ja'],   // 언어 버튼 순서
  heroSeconds: 6,              // 메인 슬라이드가 넘어가는 간격(초)
  // 메인 첫 화면 슬라이드: works.js 의 slug 와 그 작업의 가로 이미지.
  // video 를 적으면 그 장면은 영상으로 재생된다 (src 는 영상이 뜨기 전에 보이는 첫 장면, seconds 는 그 장면이 머무는 시간)
  hero: [
    { slug: 'movk-identity', src: 'assets/studio/hero.webp', video: 'assets/studio/hero.mp4', seconds: 5 },
    { slug: 'klozet-landing', src: 'assets/work/klozet-landing/wide.webp' },
    { slug: 'oxybag', src: 'assets/work/oxybag/wide.webp' },
    { slug: 'klozet-campaign', src: 'assets/work/klozet-campaign/wide.webp' },
    { slug: 'jone-logics', src: 'assets/work/jone-logics/wide.webp' },
  ],
  // 메인 '받은 사진 → 다시 만든 컷' 비교 4칸 (1·4번은 가로 16:9, 2·3번은 세로 3:4).
  // 사진은 assets/compare/<id>-b.webp(받은 그대로)와 <id>-a.webp(다시 만든 컷), from 은 받은 사진의 종류(문구 키)
  compare: [
    { id: 'oxybag-hero', name: 'OXYBAG', from: 'ba.old' },
    { id: 'partee-box', name: 'PARTEE Iron Beanie', from: 'ba.phone' },
    { id: 'partee-open', name: 'PARTEE Iron Beanie', from: 'ba.phone' },
    { id: 'klozet-city', name: 'KLOZET', from: 'ba.phone' },
  ],
  // 메인 '선택한 작업'에 크게 보여줄 3개 (케이스 스터디가 있는 작업은 카드를 누르면 케이스 스터디가 바로 열린다)
  featured: ['ykwon', 'jone-logics', 'klozet-landing'],
};

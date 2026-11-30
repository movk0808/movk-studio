// 사이트 기본 설정. 연락처·이름을 바꿀 때는 이 파일만 고친다.
window.MOVK = window.MOVK || {};
MOVK.site = {
  name: 'MOVK STUDIO',
  company: 'MOV-K Inc.',
  email: 'movk0808@gmail.com',
  langs: ['en', 'ko', 'ja'],   // 언어 버튼 순서
  heroSeconds: 6,              // 메인 슬라이드가 넘어가는 간격(초)
  // 메인 첫 화면 슬라이드: works.js 의 slug 와 그 작업의 가로 이미지
  hero: [
    { slug: 'movk-identity', src: 'assets/studio/hero.webp' },
    { slug: 'klozet-landing', src: 'assets/work/klozet-landing/wide.webp' },
    { slug: 'klozet-campaign', src: 'assets/work/klozet-campaign/wide.webp' },
    { slug: 'jone-logics', src: 'assets/work/jone-logics/wide.webp' },
  ],
  // 메인 '하나의 톤' 띠에 나란히 놓을 6개 (사진·영상 위주)
  look: ['klozet-landing', 'klozet-campaign', 'jone-logics', 'klozet-film', 'movk-identity', 'oxybag-gifs'],
  // 메인 '선택한 작업'에 크게 보여줄 3개
  featured: ['klozet-landing', 'georaenote-app', 'jone-logics'],
};

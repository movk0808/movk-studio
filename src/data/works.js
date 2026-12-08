// 작업 사례 목록. 위에서부터 순서대로 작업 페이지에 나온다.
//   cat: 'web' | 'app' | 'visual'  (작업 페이지의 필터)
//   tone: 썸네일이 나타날 때 먼저 보이는 색 블록의 색
//   tile: 목록에 보이는 세로형 썸네일(5:8). 영상이면 poster(첫 장면 이미지)도 함께 적는다
//   gallery: 상세 화면에 순서대로 나오는 사진·영상
//   t: 언어별 문구 (title 제목, kind 종류, scope 한 일 목록, desc 설명)
//   case: 케이스 스터디 페이지 주소 (있으면 상세 화면에 '케이스 스터디 보기' 버튼이 생긴다)
window.MOVK = window.MOVK || {};
const W = 'assets/work/';
MOVK.works = [
  {
    slug: 'klozet-landing', tone: '#9FB4BF', cat: 'web', year: 2026,
    tile: { type: 'image', src: W + 'klozet-landing/tile.webp' },
    gallery: [
      { type: 'image', src: W + 'klozet-landing/wide.webp' },
      { type: 'video', src: W + 'klozet-film/g3.mp4', poster: W + 'klozet-film/g3.webp' },
      { type: 'image', src: W + 'klozet-landing/g1.webp' },
      { type: 'image', src: W + 'klozet-landing/g2.webp' },
      { type: 'image', src: W + 'klozet-landing/g3.webp' },
    ],
    t: {
      en: { title: 'KLOZET', kind: 'Product landing page', scope: ['Page planning', 'Copy in English and Korean', 'Design and build', 'Product visuals'], desc: 'Landing page for a suitcase whose inner shelves rise out of the case. The page opens on the lift itself, then answers the questions a first-time buyer asks, in the order they ask them.' },
      ko: { title: 'KLOZET', kind: '제품 랜딩페이지', scope: ['페이지 기획', '영문·국문 카피', '디자인·제작', '제품 비주얼'], desc: '내부 선반이 위로 올라오는 캐리어의 랜딩 페이지입니다. 첫 화면에서 선반이 올라오는 모습을 보여 주고, 제품을 처음 보는 사람이 궁금해할 내용을 차례로 설명합니다.' },
      ja: { title: 'KLOZET', kind: '製品ランディングページ', scope: ['ページ企画', '英語・韓国語コピー', 'デザイン・実装', '製品ビジュアル'], desc: '内側の棚がせり上がるスーツケースのランディングページです。冒頭でその動きを見せ、初めて見る人が抱く疑問に順を追って答えます。' },
    },
  },
  {
    slug: 'oxybag', tone: '#2B3033', cat: 'web', year: 2025,
    tile: { type: 'image', src: W + 'oxybag/tile.webp' },
    gallery: [
      { type: 'image', src: W + 'oxybag/wide.webp' },
      { type: 'video', src: W + 'oxybag/g1.mp4', poster: W + 'oxybag/g1.webp' },
      { type: 'image', src: W + 'oxybag/g2.webp' },
      { type: 'video', src: W + 'oxybag/g3.mp4', poster: W + 'oxybag/g3.webp' },
      { type: 'video', src: W + 'oxybag/g4.mp4', poster: W + 'oxybag/g4.webp' },
      { type: 'image', src: W + 'oxybag/g5.webp' },
    ],
    t: {
      en: { title: 'OXYBAG', kind: 'In-house product and brand site', scope: ['Product planning and development', 'Brand site in English', 'Studio stills and 13 GIFs', 'Crowdfunding pre-order'], desc: 'An inflatable protector that fits over the clubs in a golf bag. Its five air chambers inflate in about a minute and keep the clubs from knocking against each other. MOV-K developed and sold it as its own product, and we made the brand site, studio stills and GIFs for it.' },
      ko: { title: 'OXYBAG', kind: '자체 제품·브랜드 사이트', scope: ['제품 기획·개발', '영문 브랜드 사이트', '스튜디오 컷·GIF 13개', '크라우드펀딩 사전 주문'], desc: '골프백에 꽂힌 클럽 위에 씌우는 공기 주입식 보호 커버입니다. 공기실 다섯 개가 약 1분 만에 부풀어 클럽끼리 부딪히는 것을 막아 줍니다. 모브케이가 직접 개발해 판매한 제품이고, 브랜드 사이트와 스튜디오 컷, GIF를 저희가 만들었습니다.' },
      ja: { title: 'OXYBAG', kind: '自社製品・ブランドサイト', scope: ['製品企画・開発', '英語のブランドサイト', 'スタジオカット・GIF 13点', 'クラウドファンディングでの予約販売'], desc: 'ゴルフバッグに入れたクラブにかぶせる空気注入式の保護カバーです。5つの空気室が約1分でふくらみ、クラブ同士がぶつかるのを防ぎます。MOV-Kが自社で開発・販売した製品で、ブランドサイト、スタジオカット、GIFを制作しました。' },
    },
  },
  {
    slug: 'georaenote-app', tone: '#1E3A5F', cat: 'app', year: 2026,
    tile: { type: 'video', src: W + 'georaenote-app/tile.mp4', poster: W + 'georaenote-app/tile.webp' },
    gallery: [
      { type: 'video', src: W + 'georaenote-app/tile.mp4', poster: W + 'georaenote-app/tile.webp', fit: 'phone' },
      { type: 'image', src: W + 'georaenote-app/g1.webp' },
    ],
    t: {
      en: { title: 'Georaenote', kind: 'Android app', scope: ['Service planning', 'UI design', 'Kotlin and Jetpack Compose', 'Sign-up, contract and payment flows'], desc: 'An app that lets small-business owners pay suppliers by card. Sign-up, contract registration, split payments and receipts all run end to end in the trial build. Payments are simulated until the payment provider is connected.' },
      ko: { title: '거래노트', kind: '안드로이드 앱', scope: ['서비스 기획', 'UI 디자인', 'Kotlin·Jetpack Compose', '가입·계약·결제 흐름'], desc: '소상공인이 거래처 대금을 카드로 결제할 수 있는 앱입니다. 체험판에서는 가입, 계약 등록, 분할 결제, 영수증 발급까지 이용할 수 있습니다. 현재는 결제대행사 연동 전이라 모의 결제만 가능합니다.' },
      ja: { title: 'Georaenote（取引ノート）', kind: 'Androidアプリ', scope: ['サービス企画', 'UIデザイン', 'Kotlin・Jetpack Compose', '登録・契約・決済フロー'], desc: '小規模事業者が仕入れ代金をカードで支払えるアプリです。体験版では、アカウント作成、契約登録、分割決済、領収書の発行まで試せます。決済代行サービスとの連携前のため、決済はシミュレーションです。' },
    },
  },
  {
    slug: 'jone-logics', tone: '#6B7378', cat: 'web', year: 2026, case: 'case/jone-logics/index.html',
    tile: { type: 'video', src: W + 'jone-logics/tile.mp4', poster: W + 'jone-logics/tile.webp' },
    gallery: [
      { type: 'image', src: W + 'jone-logics/wide.webp' },
      { type: 'image', src: W + 'jone-logics/g1.webp' },
      { type: 'image', src: W + 'jone-logics/g2.webp' },
    ],
    t: {
      en: { title: 'JONE LOGICS', kind: 'Corporate website', scope: ['Site structure for two brands', '44 pages from one template set', 'Looping films and photos', 'Quote request flow'], desc: 'A site for corporate relocation and disposal services. Two brands share the first screen, and every menu item opens its own page. In progress.' },
      ko: { title: 'JONE LOGICS', kind: '기업 홈페이지', scope: ['두 브랜드 사이트 구조 설계', '틀 하나로 만든 44페이지', '반복 영상·사진', '견적 문의 흐름'], desc: '기업이사와 이전폐기 서비스를 소개하는 홈페이지입니다. 첫 화면에서 두 브랜드를 골라 보고, 메뉴마다 별도 페이지가 열립니다. 현재 제작 중입니다.' },
      ja: { title: 'JONE LOGICS', kind: 'コーポレートサイト', scope: ['2ブランドのサイト構成設計', '共通テンプレートで44ページ', 'ループ映像・写真', '見積もり依頼フロー'], desc: 'オフィス移転と廃棄サービスを紹介するサイトです。最初の画面で2つのブランドを選べ、メニューごとに個別ページが開きます。現在制作中です。' },
    },
  },
  {
    slug: 'ykwon', tone: '#0B0B0B', cat: 'web', year: 2026, case: 'case/ykwon/index.html',
    tile: { type: 'image', src: W + 'ykwon/tile.webp' },
    gallery: [
      { type: 'image', src: W + 'ykwon/wide.webp' },
      { type: 'image', src: W + 'ykwon/g1.webp' },
      { type: 'image', src: W + 'ykwon/g2.webp' },
      { type: 'image', src: W + 'ykwon/g3.webp' },
    ],
    t: {
      en: { title: 'YKWON', kind: 'Website redesign', scope: ['Started from office and service photos only', 'Scanning concept and interaction', 'Y-Scan and Ysole service pages', 'Desktop and mobile mockups'], desc: 'Website redesign for YKWON, a sports biomechanics startup that uses 3D motion analysis to design training, rehab and custom insoles. With only photos of the office and the measuring process to work from, we built the site so visitors experience a scan on screen before they ever step into the lab. Currently at the visual mockup stage.' },
      ko: { title: 'YKWON', kind: '웹사이트 리뉴얼', scope: ['사무실·서비스 사진만으로 시작', '스캐닝 콘셉트·인터랙션', 'Y-Scan·Ysole 서비스 소개', 'PC·모바일 시안'], desc: '3D 동작 분석으로 트레이닝, 재활, 맞춤 인솔을 설계하는 운동역학 스타트업 와이권의 웹사이트 리뉴얼입니다. 사무실과 측정 과정 사진만 받아, 고객이 측정실에 들어서기 전에 화면에서 먼저 스캔을 경험하도록 만들었습니다. 현재 비주얼 시안 단계입니다.' },
      ja: { title: 'YKWON', kind: 'Webサイトリニューアル', scope: ['オフィスとサービスの写真だけでスタート', 'スキャンをテーマにしたコンセプト・インタラクション', 'Y-Scan・Ysoleのサービス紹介', 'PC・モバイルのデザイン案'], desc: '3D動作解析でトレーニング、リハビリ、オーダーメイドインソールを設計するスポーツバイオメカニクスのスタートアップ、YKWONのWebサイトリニューアルです。オフィスと測定の様子の写真だけをもとに、測定室を訪れる前に画面上でスキャンを体験できるサイトにしました。現在はデザイン案の段階です。' },
    },
  },
  {
    slug: 'klozet-film', tone: '#4F6672', cat: 'visual', year: 2026,
    tile: { type: 'video', src: W + 'klozet-film/tile.mp4', poster: W + 'klozet-film/tile.webp' },
    gallery: [
      { type: 'video', src: W + 'klozet-film/g1.mp4', poster: W + 'klozet-film/g1.webp' },
      { type: 'video', src: W + 'klozet-film/g2.mp4', poster: W + 'klozet-film/g2.webp' },
      { type: 'video', src: W + 'klozet-film/g3.mp4', poster: W + 'klozet-film/g3.webp' },
    ],
    t: {
      en: { title: 'KLOZET motion set', kind: 'Product GIFs and film', scope: ['Storyboard', 'Image generation and regrade', '26 looping clips', 'Exploded view'], desc: 'Twenty-six short loops for one product: the lift, the roll, the handle, the exploded view. All graded to the same cool studio light, so they sit together on one page.' },
      ko: { title: 'KLOZET 모션 세트', kind: '제품 GIF·영상', scope: ['스토리보드', '이미지 생성·색 보정', '반복 클립 26개', '분해도'], desc: '제품 하나를 위해 만든 짧은 반복 영상 26개입니다. 선반 상승, 주행, 손잡이, 분해도까지 같은 스튜디오 조명 톤으로 맞춰, 한 페이지에 나란히 놓아도 어색하지 않습니다.' },
      ja: { title: 'KLOZET モーションセット', kind: '製品GIF・映像', scope: ['絵コンテ', '画像生成・カラー調整', 'ループ映像26本', '分解図'], desc: 'ひとつの製品のために制作した26本の短いループ映像です。棚の上昇、走行、ハンドル、分解図まで同じスタジオライトのトーンにそろえ、1ページに並べても違和感がありません。' },
    },
  },
  {
    slug: 'partee-detail', tone: '#E9E5DD', cat: 'web', year: 2026,
    tile: { type: 'image', src: W + 'partee-detail/tile.webp' },
    gallery: [
      { type: 'image', src: W + 'partee-detail/beanie-04.webp' },
      { type: 'image', src: W + 'partee-detail/g1.webp', fit: 'page' },
    ],
    t: {
      en: { title: 'PARTEE Iron Beanie', kind: 'Product detail page', scope: ['Page structure', 'Copy', '21 panels and 4 GIFs', 'Marketplace format, 860px wide'], desc: 'A cover that protects a full set of irons at once. The page opens on the hassle of covering clubs one by one, then lets the GIFs show the fix.' },
      ko: { title: 'PARTEE 아이언비니', kind: '상품 상세페이지', scope: ['페이지 구성', '카피', '21컷·GIF 4개', '오픈마켓 규격 860px'], desc: '아이언 헤드 여러 개를 한 번에 덮는 커버입니다. 하나씩 씌우는 번거로움에서 시작해, 해결되는 장면을 GIF로 보여줍니다.' },
      ja: { title: 'PARTEE アイアンビーニー', kind: '商品詳細ページ', scope: ['ページ構成', 'コピー', '全21カット・GIF 4点', 'ECモール規格 幅860px'], desc: '複数のアイアンヘッドをまとめて覆うカバーです。一本ずつカバーを付ける手間から始め、解決するシーンをGIFで見せます。' },
    },
  },
  {
    slug: 'klozet-campaign', tone: '#D8C9B4', cat: 'visual', year: 2026,
    tile: { type: 'image', src: W + 'klozet-campaign/tile.webp' },
    gallery: [
      { type: 'image', src: W + 'klozet-campaign/wide.webp' },
      { type: 'image', src: W + 'klozet-campaign/g0.webp' },
      { type: 'image', src: W + 'klozet-campaign/g1.webp' },
      { type: 'image', src: W + 'klozet-campaign/g2.webp' },
      { type: 'image', src: W + 'klozet-campaign/g3.webp' },
    ],
    t: {
      en: { title: 'KLOZET campaign scenes', kind: 'Campaign visuals', scope: ['Persona and scene planning', 'Location and wardrobe direction', 'Stills for web and ads'], desc: 'A couple on a cruise, a style-conscious traveler, a creator and a family on a golf trip. The four scenes show how the same suitcase is used on different kinds of trips.' },
      ko: { title: 'KLOZET 캠페인 장면', kind: '캠페인 비주얼', scope: ['페르소나·장면 기획', '장소·의상 디렉션', '웹·광고용 스틸'], desc: '크루즈 여행을 떠나는 부부, 패션에 관심이 많은 여행객, 크리에이터, 골프를 즐기는 가족. 네 가지 여행에서 같은 캐리어가 어떻게 쓰이는지 보여 줍니다.' },
      ja: { title: 'KLOZET キャンペーンシーン', kind: 'キャンペーンビジュアル', scope: ['ペルソナ・シーン企画', 'ロケーション・衣装ディレクション', 'Web・広告用スチール'], desc: 'クルーズ旅行の夫婦、ファッション好きの旅行者、クリエイター、ゴルフを楽しむ家族。4つの旅の中で、同じスーツケースがどう使われるかを描きました。' },
    },
  },
  {
    slug: 'georaenote-web', tone: '#2563EB', cat: 'web', year: 2026,
    tile: { type: 'image', src: W + 'georaenote-web/tile.webp' },
    gallery: [
      { type: 'image', src: W + 'georaenote-web/wide.webp' },
      { type: 'image', src: W + 'georaenote-web/g1.webp' },
    ],
    t: {
      en: { title: 'Georaenote web', kind: 'Website and web app', scope: ['React and Vite', 'Installable web app (PWA)', 'Fee calculator', '3D key visual in Blender'], desc: 'The marketing site and the web app share a single codebase. Both use the same colors and fee rules as the Android app. On an iPhone, you install the web app from Safari.' },
      ko: { title: '거래노트 웹', kind: '웹사이트·웹앱', scope: ['React·Vite', '설치형 웹앱(PWA)', '수수료 계산기', 'Blender 3D 키 비주얼'], desc: '소개 사이트와 웹앱을 한 코드로 만들었고, 안드로이드 앱과 같은 색·계산 규칙을 씁니다. 아이폰에서는 Safari에서 홈 화면에 추가해 앱처럼 씁니다.' },
      ja: { title: 'Georaenote Web', kind: 'Webサイト・Webアプリ', scope: ['React・Vite', 'インストールできるWebアプリ（PWA）', '手数料シミュレーター', 'Blenderによる3Dキービジュアル'], desc: '紹介サイトとWebアプリをひとつのコードで構築し、Androidアプリと同じ配色・計算ルールを使っています。iPhoneではSafariからホーム画面に追加して利用します。' },
    },
  },
  {
    slug: 'oxybag-gifs', tone: '#3A3D40', cat: 'visual', year: 2026,
    tile: { type: 'image', src: W + 'oxybag-gifs/pump-gif-03.webp' },
    gallery: [
      { type: 'image', src: W + 'oxybag-gifs/pump-gif-01.webp' },
      { type: 'image', src: W + 'oxybag-gifs/pump-gif-03.webp' },
      { type: 'image', src: W + 'oxybag-gifs/pump-gif-05.webp' },
    ],
    t: {
      en: { title: 'OXYBAG motion set', kind: 'Product GIFs', scope: ['Shot selection from supplied footage', '5 loops under 5MB each', 'Marketplace upload format'], desc: 'Five loops cut from product footage: the controls, inflating, on the ride, size, and what is in the box. Each stays under the marketplace limit of 5MB.' },
      ko: { title: 'OXYBAG 모션 세트', kind: '제품 GIF', scope: ['제공 영상에서 장면 선별', '5MB 이하 GIF 5개', '오픈마켓 업로드 규격'], desc: '제품 영상에서 뽑은 반복 장면 5개입니다. 조작, 공기 주입, 사용 장면, 크기 비교, 구성품. 모두 오픈마켓 제한인 5MB 아래로 맞췄습니다.' },
      ja: { title: 'OXYBAG モーションセット', kind: '製品GIF', scope: ['ご提供映像からシーンを選定', '各5MB以下のGIF 5点', 'ECモールのアップロード規格'], desc: '製品映像から切り出した5本のループです。操作、空気入れ、使用シーン、サイズ比較、付属品。すべてECモールの上限である5MB以下に収めました。' },
    },
  },
  {
    slug: 'oxybag-detail', tone: '#E4492F', cat: 'web', year: 2026,
    tile: { type: 'image', src: W + 'oxybag-detail/tile.webp' },
    gallery: [
      { type: 'image', src: W + 'oxybag-gifs/pump-gif-05.webp' },
      { type: 'image', src: W + 'oxybag-detail/g1.webp', fit: 'page' },
    ],
    t: {
      en: { title: 'OXYBAG Mini Pump', kind: 'Launch detail page', scope: ['Page structure', 'Copy', '13 panels and 5 GIFs', 'Limited launch offer'], desc: 'A palm-size electric air pump. The page leads with the limited launch offer, then covers performance, how to use it and the specs.' },
      ko: { title: 'OXYBAG 미니펌프', kind: '런칭 상세페이지', scope: ['페이지 구성', '카피', '13컷·GIF 5개', '한정 런칭 특가'], desc: '손바닥만 한 전동 공기 펌프입니다. 한정 런칭 특가를 첫 화면에 두고 성능, 사용법, 사양 순으로 정리했습니다.' },
      ja: { title: 'OXYBAG ミニポンプ', kind: '発売記念の商品ページ', scope: ['ページ構成', 'コピー', '全13カット・GIF 5点', '数量限定の発売記念価格'], desc: '手のひらサイズの電動空気入れです。数量限定の発売記念価格を冒頭に置き、性能、使い方、仕様の順に整理しました。' },
    },
  },
  {
    slug: 'movk-identity', tone: '#C43219', cat: 'visual', year: 2026,
    tile: { type: 'image', src: W + 'movk-identity/tile.webp' },
    gallery: [
      { type: 'image', src: 'assets/studio/hero-still.webp' },
      { type: 'image', src: 'assets/studio/bts.webp' },
      { type: 'image', src: 'assets/studio/k-detail.webp' },
    ],
    t: {
      en: { title: 'MOVK STUDIO', kind: 'Identity and key visuals', scope: ['Symbol redraw', 'Favicon and app icon', 'Key visual set'], desc: 'Our own identity. The four shapes of the MOVK symbol became four red slabs in a dark studio, and that one set runs through this whole site.' },
      ko: { title: 'MOVK STUDIO', kind: '아이덴티티·키 비주얼', scope: ['심볼 다시 그리기', '파비콘·앱 아이콘', '키 비주얼 세트'], desc: '저희 스튜디오의 아이덴티티입니다. MOVK 심볼의 네 도형을 어두운 스튜디오에 세운 붉은 조형물로 만들고, 그 한 세트로 사이트 전체를 채웠습니다.' },
      ja: { title: 'MOVK STUDIO', kind: 'アイデンティティ・キービジュアル', scope: ['シンボルの再設計', 'ファビコン・アプリアイコン', 'キービジュアル一式'], desc: '私たち自身のアイデンティティです。MOVKシンボルの4つの図形を、暗いスタジオに立つ赤い立体として表現し、その一式でこのサイト全体を構成しました。' },
    },
  },
];

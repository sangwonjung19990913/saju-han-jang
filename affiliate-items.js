/* 사주 한 장 — 결과값별 소품 안내 (쿠팡 파트너스 제휴 블록 · 공통 모듈)
 *
 * - `saju.html`·`newyear.html`(오행별 개운 소품, lucky-items.js) 과 `hair.html`(머리 연출 아이템, hair-items.js)은
 *   기존 블록을 그대로 두고, 나머지 11개 결과 페이지가 이 모듈을 쓴다.
 *   대상: daeun · business · pastlife · today · gwansang · more · match · couple · tarot · astro · zodiac
 * - 결과값(오행 · 용신 · 4원소 · 궁합 점수대 · 약한 케미 · 타로 갈래 · 띠/삼재/뽑기/혈액형)마다
 *   문구(title · lead · reason)와 상품(item), subId(페이지 이름)를 모두 따로 둔다.
 *   → 결과가 바뀌면 같은 페이지에서도 다른 상품이 뜬다.
 * - 모든 링크: https://link.coupang.com/a/<단축코드>?subId=<페이지명> (쿠팡 파트너스 단축 링크, 2026-12-29 302 확인)
 * - 대가성 문구(쿠팡 파트너스 공식 권장 문장):
 *     "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다." + '[광고] · 쿠팡 파트너스' 칩
 * - 효능·"운이 좋아진다" 같은 단정 표현은 쓰지 않는다. 분위기·일상 소품으로만 안내.
 * - 클릭 시 GA4 비식별 이벤트 lucky_item_click { element: <결과키>, page: <페이지>, item: <상품 id> } 만 보낸다.
 *   이름·생년월일·사진 등 입력값은 절대 보내지 않는다.
 * - i18n: window.SajuI18n 이 있으면 aff.* 키로 번역(없으면 한국어 원문 fallback).
 *   한국어 원문은 이 파일의 PAGES 에, EN/JA/ZH 사전은 i18n.js 의 aff 절에 있다.
 */
(function () {
  'use strict';

  var DISCLOSURE = '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';
  var LINK_BASE = 'https://link.coupang.com/a/';

  var EL_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水', 불: '火', 흙: '土', 공기: '風', 물: '水' };

  /* ============================================================
     상품 카탈로그 — 2026-12-17 ~ 12-28 쿠팡 파트너스에서 발급해 둔 단축 링크 46종
     (가격은 발급 당시 파트너스 화면 기준 · 바뀔 수 있음)
     ============================================================ */
  var ITEMS = {
    /* 목(木) 계열 — 책 · 종이 · 문서 */
    money_book:      { name: '돈의 심리학 50만 부 기념 뉴 에디션, 모건 하우절', price: '22,320원', ship: '로켓배송', url: 'jvp5UfP952' },
    household_book:  { name: '2027 한눈에 가계부', price: '8,960원', ship: '로켓배송', url: 'jvCRxeMfTw' },
    doc_bag:         { name: '유인지화 A4 문서보관 가죽 서류가방 파우치, 블랙, 2개', price: '14,400원', ship: '', url: 'jvWvD3xQLk' },
    accordion:       { name: '모던앳 아코디언파일 13칸 정리함, 블랙', price: '4,620원', ship: '', url: 'jzmzQjIbNk' },
    bankbook_case:   { name: '라리브 통장케이스 지갑 도큐멘트, 그레이', price: '6,890원', ship: '', url: 'jA1WPtMyvR' },
    desk_calendar:   { name: '탐사 2027 오피스 베이직 가로형 데스크 캘린더, 블루', price: '4,390원', ship: '', url: 'jCGsqx3dOm' },
    box_tape:        { name: '코멧 투명 박스 테이프 48mm x 50m + 커터기 세트', price: '3,190원', ship: '로켓배송', url: 'jDi1qOF7My' },
    file_case:       { name: '코멧 A4 파일케이스, 반투명, 2개', price: '7,040원', ship: '', url: 'jOVli2x22S' },

    /* 화(火) 계열 — 온기 · 불빛 · 전기 */
    blanket:         { name: 'MANTU 사계절용 밀크 벨벳 극세사 담요', price: '7,830원', ship: '로켓직구', url: 'jHFRl1GetM' },
    hotpack:         { name: '충성 포켓용 핫팩 대형 160g, 30개', price: '13,200원', ship: '로켓배송', url: 'jLBZDIqEMu' },
    hotpack_pouch:   { name: '인라이프 프렌즈 핫팩 극세사 고급형 파우치, 2개', price: '5,000원', ship: '', url: 'jBrtz4SIvI' },
    multitap:        { name: '에코파워탭 순동 고용량 16A 개별스위치 멀티탭 4구, 2m', price: '14,200원', ship: '', url: 'jzMmDM5Lga' },
    smart_plug:      { name: '티피링크 16A 에너지 모니터링 IoT 스마트 Wi-Fi 플러그', price: '19,700원', ship: '', url: 'jDvRHn9LVc' },
    power_pouch:     { name: '유엠투 기내반입휴대용 보조배터리 난연 파우치, 그레이', price: '9,550원', ship: '', url: 'jx7ZP8Z2Cy' },
    door_draft:      { name: '코멧 국내생산 사계절 우레탄 문풍지 3M, 5개', price: '6,010원', ship: '로켓배송', url: 'jvyJh1g9qS' },
    neck_warmer:     { name: '네파 넥워머 넥게이터 safety, 네이비', price: '11,120원', ship: '', url: 'jyxARoKoQ8' },
    heating_tent:    { name: '알뜨리 트리플 원터치 난방텐트', price: '22,110원', ship: '', url: 'jxIF04LmvI' },
    hoodie:          { name: '럭키제이 여성 겨울 기모 패치 맨투맨 레터링 루즈핏', price: '22,800원', ship: '', url: 'jxU5gQaTzE' },

    /* 토(土) 계열 — 그릇 · 담기 · 살림 */
    glasslock:       { name: '글라스락 퍼플에디션 원형 밀폐용기세트, 4개, 400ml', price: '14,400원', ship: '로켓배송', url: 'jGCSueMLS0' },
    rice_box:        { name: '모어리빙 냉동밥 보관 소분 밥용기, 10개, 그레이', price: '11,700원', ship: '', url: 'jykA92tdnM' },
    mini_cooker:     { name: '보아르 혼요 미니 전기밥솥 3인용, VO-KI017, 화이트', price: '44,800원', ship: '로켓배송', url: 'jvmzzNCKho' },
    kitchen_scale:   { name: '홈플래닛 스테인리스 디지털 백라이팅 주방저울 1kg', price: '6,590원', ship: '로켓배송', url: 'jvuoS2q1QG' },
    shopping_cart:   { name: '홈플래닛 접이식 다용도 쇼핑카트 중형, 블랙', price: '11,550원', ship: '', url: 'jzzhcZOYUK' },
    shopping_bag:    { name: '트리에 1초뚝딱 대용량 펼쳐지는 장바구니 가방, 블랙', price: '16,900원', ship: '', url: 'jExZhx7hyC' },
    first_aid:       { name: '탐사 구급 상자 대형', price: '10,200원', ship: '', url: 'jEmGHyVWr6' },
    pill_case:       { name: '하스몰 요일별 파스텔 영양제 알약케이스 소+대형 세트', price: '11,900원', ship: '', url: 'jzY9vj0DTw' },
    recycle_stand:   { name: '깔끔꽂이 택배박스 쇼핑백 분리수거 정리함 스탠드', price: '27,000원', ship: '', url: 'jAcgkfS2Ts' },
    gel_tape:        { name: '몬스터겔 다용도 실리콘 양면테이프, 30mm x 1m, 2개', price: '9,990원', ship: '', url: 'jGqlOS0NwW' },

    /* 금(金) 계열 — 쇠 · 숫자 · 정밀 */
    battery:         { name: '듀라셀 알카라인 AA 건전지, 20개입', price: '10,430원', ship: '로켓배송', url: 'jF0xZpAGTA' },
    calculator:      { name: '카시오 일반용 계산기 AX-120ST, 혼합색상', price: '14,390원', ship: '', url: 'jvPDvtnHNI' },
    watch:           { name: '카시오 MQ-24-7B 시계 + 액정필름·행운카드·배터리교환권', price: '21,900원', ship: '', url: 'jvHaiKo5SK' },
    car_mount:       { name: '스마텍 차량용 무선 고속 충전거치대, 블랙, ST-CD350', price: '15,900원', ship: '', url: 'jvLODRDUgS' },
    phone_stand:     { name: '홈플래닛 탁상용 접이식 스마트폰 거치대, 화이트, 2개', price: '6,380원', ship: '', url: 'jC6eSO94Dc' },
    rfid_case:       { name: '[RFID차단] 범죄예방 신종사기 여권·카드 케이스 10종 세트', price: '8,900원', ship: '', url: 'jEKPITMFS8' },
    thermometer:     { name: '아이사랑 비접촉 적외선방식 가정용 온도계, 화이트', price: '9,900원', ship: '', url: 'jBQ9QDeQ4y' },
    tire_gauge:      { name: 'Tree 디지털 타이어 공기압 측정기', price: '14,900원', ship: '', url: 'jBeFdUUu5s' },
    privacy_film:    { name: '연화삼월 갤럭시 사생활보호필름 강화유리, 2개', price: '12,800원', ship: '', url: 'jNhxjJPn88' },
    backpack:        { name: '스위스톤 대용량 노트북 백팩 확장형 ST4D18', price: '29,800원', ship: '', url: 'jwST1LOiaW' },
    robot_dog:       { name: 'KANGAROO 스턴트 독 로봇애완동물, 화이트, 1개', price: '24,560원', ship: '로켓배송', url: 'ju4LyOK1RI' },

    /* 수(水) 계열 — 물 · 씻김 · 잠 */
    shaker:          { name: '코멧 스포츠 컴팩트 쉐이커 보틀, 블랙, 800ml', price: '2,490원', ship: '', url: 'jBD9XbYQvI' },
    hand_soap:       { name: '아이깨끗해 항균 폼 핸드솝 순 보송보송 파우더향, 490ml, 3개', price: '14,030원', ship: '로켓배송', url: 'jCTgIQXod2' },
    cleanser:        { name: '센카 퍼펙트 휩 프레시 클렌징 폼, 100g, 3개', price: '14,400원', ship: '로켓배송', url: 'jIhSFhI0zI' },
    toothpaste:      { name: '페리오 46cm 스피아민트 펌핑치약, 285g, 4개', price: '15,380원', ship: '', url: 'jHR39TI4pE' },
    bleach:          { name: '유한락스 멀티액션 레귤러, 1.8L, 2개', price: '7,900원', ship: '', url: 'jGQnoLgC1A' },
    wipes:           { name: 'Bebeen 120 유아물티슈 캡형, 120매, 10개', price: '9,600원', ship: '', url: 'jGdf5pmnxk' },
    sleep_mask:      { name: '모아든 프리미엄 암막 여행용 숙면 수면안대', price: '16,900원', ship: '로켓배송', url: 'jQAH31FLtA' }
  };

  /* ============================================================
     페이지별 결과키 → 문구 · 상품
     각 페이지 안에서 결과키가 다르면 상품도 문구도 달라진다.
     ============================================================ */
  var PAGES = {

    /* 1) 10년 대운 — 부족한 오행 → 약한 오행 (daeun.js affKey) */
    daeun: {
      sub: 'daeun', name: '10년 대운',
      keys: {
        목: { el: '목', tag: '목(木) 기운 · 10년 대운', item: 'desk_calendar',
          title: '대운에 목(木) 기운을 보태는 소품',
          lead: '팔자에 목이 비어 있거나 가장 귀하오. 새로 뻗어 나가는 기운을 곁에 두어 보시오.',
          reason: '일 년 열두 달을 한 장씩 넘기는 2027 데스크 달력. 열 해의 큰 흐름을 적어 가며 준비하기 좋소.' },
        화: { el: '화', tag: '화(火) 기운 · 10년 대운', item: 'blanket',
          title: '대운에 화(火) 기운을 보태는 소품',
          lead: '팔자에 화가 비어 있거나 가장 귀하오. 은근한 온기로 마음의 불씨를 지펴 보시오.',
          reason: '사계절 밀크 벨벳 극세사 담요. 차가운 아침마다 몸을 데워 주는 가장 가까운 온기요.' },
        토: { el: '토', tag: '토(土) 기운 · 10년 대운', item: 'glasslock',
          title: '대운에 토(土) 기운을 보태는 소품',
          lead: '팔자에 토가 비어 있거나 가장 귀하오. 담아 두고 지켜 주는 그릇의 기운을 곁에 두시오.',
          reason: '글라스락 원형 밀폐용기 4개 세트. 살림의 기반을 닦는 대운에, 매일의 밥과 반찬을 담아 두기 좋소.' },
        금: { el: '금', tag: '금(金) 기운 · 10년 대운', item: 'watch',
          title: '대운에 금(金) 기운을 보태는 소품',
          lead: '팔자에 금이 비어 있거나 가장 귀하오. 또렷하게 재고 끊어 내는 기운을 손목에 두시오.',
          reason: '카시오 MQ-24 시계. 열 해의 대운을 한 눈금씩 새기는 데 어울리는, 값싸고 단단한 쇠 시계요.' },
        수: { el: '수', tag: '수(水) 기운 · 10년 대운', item: 'shaker',
          title: '대운에 수(水) 기운을 보태는 소품',
          lead: '팔자에 수가 비어 있거나 가장 귀하오. 막힘없이 흐르는 물의 기운을 머금어 보시오.',
          reason: '코멧 쉐이커 보틀 800ml. 물을 자주 들이켜며 대운의 흐름을 따라가는 습관을 들이기 좋소.' }
      }
    },

    /* 2) 사업운 한 장 — 용신(favEls[0]) 오행 (business.js affKey) */
    business: {
      sub: 'business', name: '사업운 한 장',
      keys: {
        목: { el: '목', tag: '목(木) 기운 · 사업운', item: 'money_book',
          title: '사업운의 목(木) 기운을 돕는 소품',
          lead: '일간의 벗이 되는 목(木) 기운. 사업의 씨앗이 될 생각을 키워 주는 책 한 권이요.',
          reason: '모건 하우절 『돈의 심리학』. 돈을 대하는 태도를 다잡는 책으로, 창업과 투자 앞에서 마음의 기준을 세우기 좋소.' },
        화: { el: '화', tag: '화(火) 기운 · 사업운', item: 'smart_plug',
          title: '사업운의 화(火) 기운을 돕는 소품',
          lead: '일간의 벗이 되는 화(火) 기운. 보이지 않는 에너지를 재어 보는 도구 하나로 활로를 틔워 보시오.',
          reason: '티피링크 16A 에너지 모니터링 스마트 플러그. 전기가 어디에 얼마나 쓰이는지 재는 습관이, 사업의 비용을 재는 눈을 만들어 주오.' },
        토: { el: '토', tag: '토(土) 기운 · 사업운', item: 'mini_cooker',
          title: '사업운의 토(土) 기운을 돕는 소품',
          lead: '일간의 벗이 되는 토(土) 기운. 사업의 밥그릇을 단단히 챙겨 두는 물건이요.',
          reason: '보아르 혼요 미니 전기밥솥 3인용. 혼자서도 끼니를 챙기며 버텨야 하는 창업 초기의 살림을 넉넉히 받쳐 주오.' },
        금: { el: '금', tag: '금(金) 기운 · 사업운', item: 'calculator',
          title: '사업운의 금(金) 기운을 돕는 소품',
          lead: '일간의 벗이 되는 금(金) 기운. 숫자를 또렷하게 세는 도구로 손익의 결을 잡으시오.',
          reason: '카시오 AX-120ST 계산기. 단가·마진·세금을 바로바로 두드려 보는 데 만만한 사무실의 오랜 벗이요.' },
        수: { el: '수', tag: '수(水) 기운 · 사업운', item: 'shaker',
          title: '사업운의 수(水) 기운을 돕는 소품',
          lead: '일간의 벗이 되는 수(水) 기운. 현금이 막히지 않고 흐르듯, 물 한 모금을 자주 챙겨 보시오.',
          reason: '코멧 쉐이커 보틀 800ml. 책상 위에 두고 물을 자주 들이켜며, 흐름이 끊기지 않게 하는 작은 습관이요.' }
      }
    },

    /* 3) 전생의 나 — 일간 오행(res.el) (pastlife.js) */
    pastlife: {
      sub: 'pastlife', name: '전생의 나',
      keys: {
        목: { el: '목', tag: '목(木) 기운 · 전생', item: 'doc_bag',
          title: '전생의 목(木) 기운을 닮은 소품',
          lead: '전생을 이끈 목(木) 기운. 책과 문서를 곁에 두던 선비의 물건이오.',
          reason: '유인지화 A4 가죽 서류가방 파우치 2개. 서류를 넣어 다니던 옛 선비의 손때를 떠올리게 하는 가죽 가방이요.' },
        화: { el: '화', tag: '화(火) 기운 · 전생', item: 'hotpack_pouch',
          title: '전생의 화(火) 기운을 닮은 소품',
          lead: '전생을 이끈 화(火) 기운. 손난로를 감싸던 극세사 파우치를 곁에 두시오.',
          reason: '인라이프 프렌즈 핫팩 극세사 파우치 2개. 추운 겨울 손을 데워 주는, 옛 겨울나기의 온기를 담았소.' },
        토: { el: '토', tag: '토(土) 기운 · 전생', item: 'glasslock',
          title: '전생의 토(土) 기운을 닮은 소품',
          lead: '전생을 이끈 토(土) 기운. 곡식을 담아 두던 그릇의 기운을 곁에 두시오.',
          reason: '글라스락 원형 밀폐용기 4개 세트. 반찬과 곡식을 담아 두는 그릇이 곧 살림의 뿌리요.' },
        금: { el: '금', tag: '금(金) 기운 · 전생', item: 'watch',
          title: '전생의 금(金) 기운을 닮은 소품',
          lead: '전생을 이끈 금(金) 기운. 오래 두고 쓰던 옛 시계 하나를 손목에 차 보시오.',
          reason: '카시오 MQ-24-7B 시계. 군더더기 없는 쇠 시계는 오랜 세월 손때가 묻어도 견디는 물건이요.' },
        수: { el: '수', tag: '수(水) 기운 · 전생', item: 'sleep_mask',
          title: '전생의 수(水) 기운을 닮은 소품',
          lead: '전생을 이끈 수(水) 기운. 잠이 곧 꿈으로 전생을 잇는 문이오.',
          reason: '모아든 암막 숙면 수면안대. 빛을 가리고 푹 자면 전생의 기억이 꿈결에 스칠지니 한번 써 보시오.' }
      }
    },

    /* 4) 오늘의 흐름 — 오늘 나를 낳아 주는 기운(res.lucky.helpEl) (today.js) */
    today: {
      sub: 'today', name: '오늘의 흐름',
      keys: {
        목: { el: '목', tag: '목(木) 기운 · 오늘', item: 'accordion',
          title: '오늘의 목(木) 기운을 돕는 소품',
          lead: '오늘 나를 낳아 주는 목(木) 기운. 오늘 할 일을 칸칸이 나누어 꽂아 두시오.',
          reason: '모던앳 아코디언파일 13칸 정리함. 할 일을 열세 칸에 나누어 꽂으면 오늘의 동선이 어지럽지 않소.' },
        화: { el: '화', tag: '화(火) 기운 · 오늘', item: 'door_draft',
          title: '오늘의 화(火) 기운을 돕는 소품',
          lead: '오늘 나를 낳아 주는 화(火) 기운. 문틈으로 새는 찬기를 막아 방의 온기를 지키시오.',
          reason: '코멧 사계절 우레탄 문풍지 3M 5개. 바람을 막아 방을 따뜻하게 지키는 데 몇천 원이면 족하오.' },
        토: { el: '토', tag: '토(土) 기운 · 오늘', item: 'rice_box',
          title: '오늘의 토(土) 기운을 돕는 소품',
          lead: '오늘 나를 낳아 주는 토(土) 기운. 오늘 한 끼를 넉넉히 담아 두고 챙겨 드시오.',
          reason: '모어리빙 냉동밥 소분 밥용기 10개. 한 번 지어 두고 나눠 담으면 바쁜 날에도 끼니를 거르지 않소.' },
        금: { el: '금', tag: '금(金) 기운 · 오늘', item: 'phone_stand',
          title: '오늘의 금(金) 기운을 돕는 소품',
          lead: '오늘 나를 낳아 주는 금(金) 기운. 눈높이에 맞춰 가지런히 놓아 둘 자리 하나를 마련하시오.',
          reason: '홈플래닛 탁상용 접이식 스마트폰 거치대 2개. 책상 위 휴대폰을 세워 두면 고개를 숙이는 일이 줄어드오.' },
        수: { el: '수', tag: '수(水) 기운 · 오늘', item: 'hand_soap',
          title: '오늘의 수(水) 기운을 돕는 소품',
          lead: '오늘 나를 낳아 주는 수(水) 기운. 손을 씻으며 하루의 먼지를 털어 내시오.',
          reason: '아이깨끗해 항균 폼 핸드솝 490ml 3개. 손 씻는 일만으로도 하루의 기운은 한결 맑아지오.' }
      }
    },

    /* 5) 조선 관상 한 장 — 2027 어울리는 기운(res.gi.el, 木·土·金·水) / 실제 사진 결과에서만 */
    gwansang: {
      sub: 'gwansang', name: '조선 관상 한 장',
      keys: {
        木: { el: '목', tag: '소나무의 기운 · 木', item: 'file_case',
          title: '소나무의 기운(木)을 곁에 두는 소품',
          lead: '긴형 — 길고 단정한 세로 윤곽이오. 2027년에는 책상 위 문서를 가지런히 꽂아 두는 기운을 더해 보시오.',
          reason: '코멧 A4 파일케이스 2개. 서류를 반투명 파일에 나누어 꽂아 두면, 선비의 책상처럼 눈이 편해지오.' },
        土: { el: '토', tag: '한지의 기운 · 土', item: 'kitchen_scale',
          title: '한지의 기운(土)을 곁에 두는 소품',
          lead: '둥근형 — 복스러운 만월의 얼굴이오. 2027년에는 살림의 눈금을 재어 주는 기운을 더해 보시오.',
          reason: '홈플래닛 스테인리스 디지털 주방저울 1kg. 아침 한 잔, 장마다 계량 하나로 살림이 고르게 잡히오.' },
        金: { el: '금', tag: '놋쇠의 기운 · 金', item: 'rfid_case',
          title: '놋쇠의 기운(金)을 곁에 두는 소품',
          lead: '각진형 — 반듯한 턱선과 단단한 골격이오. 2027년에는 지갑 곁에 두는 쇠의 기운을 더해 보시오.',
          reason: '[RFID차단] 여권·카드 케이스 10종 세트. 카드를 가지런히 넣어 다니며 지갑 속을 맑게 지켜 주오.' },
        水: { el: '수', tag: '달빛의 기운 · 水', item: 'cleanser',
          title: '달빛의 기운(水)을 곁에 두는 소품',
          lead: '계란형 — 매끈하고 알맞은 윤곽이오. 2027년에는 달 뜬 저녁의 느린 물기운을 더해 보시오.',
          reason: '센카 퍼펙트 휩 클렌징 폼 3개. 하루의 티끌을 씻어 내고 달빛 아래 마음을 가라앉히기 좋소.' }
      }
    },

    /* 6) 운세 모음 — 띠별 오늘 · 삼재 · 운세뽑기 · 혈액형 (more.js) */
    more: {
      sub: 'more', name: '운세 모음',
      keys: {
        'animal-목': { el: '목', tag: '목(木) 띠 · 오늘', item: 'household_book',
          title: '오늘 띠의 목(木) 기운을 돕는 소품',
          lead: '寅·卯 띠의 오늘은 자라나는 목(木) 기운이 이끄오. 오늘의 수입과 지출을 한 줄씩 적어 보시오.',
          reason: '2027 한눈에 가계부. 매일 한 칸씩 적는 것만으로 한 해의 살림이 또렷해지오.' },
        'animal-화': { el: '화', tag: '화(火) 띠 · 오늘', item: 'hotpack',
          title: '오늘 띠의 화(火) 기운을 돕는 소품',
          lead: '巳·午 띠의 오늘은 타오르는 화(火) 기운이 이끄오. 온기를 나누어 쓸 물건을 챙겨 두시오.',
          reason: '충성 포켓용 핫팩 대형 30개. 한 겨울 내내 주머니에 하나씩 넣어 두기 좋은 손난로요.' },
        'animal-토': { el: '토', tag: '토(土) 띠 · 오늘', item: 'shopping_cart',
          title: '오늘 띠의 토(土) 기운을 돕는 소품',
          lead: '丑·辰·未·戌 띠의 오늘은 다지는 토(土) 기운이 이끄오. 장 보는 길을 든든히 하시오.',
          reason: '홈플래닛 접이식 다용도 쇼핑카트 중형. 장을 한 번에 싣고 다니며 허리를 덜 굽히게 하는 살림 카트요.' },
        'animal-금': { el: '금', tag: '금(金) 띠 · 오늘', item: 'battery',
          title: '오늘 띠의 금(金) 기운을 돕는 소품',
          lead: '申·酉 띠의 오늘은 또렷한 금(金) 기운이 이끄오. 기운을 채워 줄 알맹이를 챙겨 두시오.',
          reason: '듀라셀 알카라인 AA 건전지 20개입. 리모컨·시계·손전등이 멈추지 않게 채워 두는 기본이요.' },
        'animal-수': { el: '수', tag: '수(水) 띠 · 오늘', item: 'wipes',
          title: '오늘 띠의 수(水) 기운을 돕는 소품',
          lead: '子·亥 띠의 오늘은 흐르는 수(水) 기운이 이끄오. 하루의 티끌을 닦아 내며 가볍게 보내시오.',
          reason: 'Bebeen 120 유아물티슈 캡형 120매 10개. 손과 책상을 한 장으로 닦아 내는 데 부담 없는 넉넉한 한 묶음이요.' },

        'samjae-수': { el: '수', tag: '수(水) 국 · 삼재운', item: 'toothpaste',
          title: '삼재의 수(水) 국 — 몸을 씻어 지키는 소품',
          lead: '申子辰(원숭이·쥐·용) 삼합의 삼재요. 눌린 기운을 씻어 내듯 몸을 단정히 하시오.',
          reason: '페리오 46cm 스피아민트 펌핑치약 285g 4개. 아침저녁 이를 닦는 일과 하나로 몸을 돌보는 첫걸음이요.' },
        'samjae-화': { el: '화', tag: '화(火) 국 · 삼재운', item: 'heating_tent',
          title: '삼재의 화(火) 국 — 찬 기운을 막는 소품',
          lead: '寅午戌(호랑이·말·개) 삼합의 삼재요. 삼재의 해일수록 몸을 따뜻이 데워 지키시오.',
          reason: '알뜨리 트리플 원터치 난방텐트. 방 한 칸을 감싸 찬바람을 막아 주는 겨울철 방한 텐트요.' },
        'samjae-금': { el: '금', tag: '금(金) 국 · 삼재운', item: 'thermometer',
          title: '삼재의 금(金) 국 — 몸의 눈금을 재는 소품',
          lead: '巳酉丑(뱀·닭·소) 삼합의 삼재요. 몸이 보내는 작은 신호를 숫자로 재어 두시오.',
          reason: '아이사랑 비접촉 적외선방식 가정용 온도계. 얼굴에 대지 않고도 체온을 재어 주는 온도계요.' },
        'samjae-목': { el: '목', tag: '목(木) 국 · 삼재운', item: 'pill_case',
          title: '삼재의 목(木) 국 — 매일을 챙겨 먹는 소품',
          lead: '亥卯未(돼지·토끼·양) 삼합의 삼재요. 챙겨 먹는 일이 곧 버티는 힘이 되오.',
          reason: '하스몰 요일별 파스텔 영양제 알약케이스 세트. 월요일부터 일요일까지 나누어 담아 빠뜨리지 않게 하오.' },

        'draw-good': { el: '화', tag: '大吉 · 운세뽑기', item: 'robot_dog',
          title: '大吉 — 기운이 트인 날을 북돋는 소품',
          lead: '대길(大吉)의 한 장을 뽑았소. 기운이 활짝 트인 날에는 웃음부터 먼저 들이시오.',
          reason: 'KANGAROO 스턴트 독 로봇애완동물. 장난감 하나가 책상 위에 있으면 하루의 기분이 한결 가볍다오.' },
        'draw-mid': { el: '목', tag: '中吉 · 평吉 · 운세뽑기', item: 'box_tape',
          title: '中吉 — 흩어진 것을 묶어 두는 소품',
          lead: '중길(中吉)·평길(平)의 한 장을 뽑았소. 오늘은 새로 벌이기보다 다듬고 묶어 두는 날이오.',
          reason: '코멧 투명 박스 테이프 48mm x 50m + 커터기 세트. 흩어진 것을 한데 묶어 정리하기에 딱 좋소.' },
        'draw-low': { el: '금', tag: '注意 · 운세뽑기', item: 'neck_warmer',
          title: '注意 — 몸을 감싸고 한 박자 쉬어 가는 소품',
          lead: '주의(注意)의 한 장을 뽑았소. 말과 몸을 아끼면 작은 탈도 무사히 지나가오.',
          reason: '네파 넥워머 넥게이터 safety. 찬 바람을 막고 목을 감싸 주는 겨울 목도리요.' },

        'blood-A': { el: '수', tag: 'A형 · 혈액형 운세', item: 'privacy_film',
          title: '조용히 챙기는 A형 — 화면을 가려 주는 소품',
          lead: '겉은 차분하고 속은 섬세한 A형이오. 옆에서 들여다보지 못하게 화면을 한 겹 가려 두시오.',
          reason: '연화삼월 갤럭시 사생활보호필름 강화유리 2개. 옆에서 보면 까맣게 가려져, 남의 눈을 의식하지 않게 하오.' },
        'blood-B': { el: '목', tag: 'B형 · 혈액형 운세', item: 'backpack',
          title: '거침없는 B형 — 어디든 메는 소품',
          lead: '하고 싶은 일에 온 마음을 쏟는 B형이오. 떠날 준비가 늘 되어 있는 가방 하나를 챙기시오.',
          reason: '스위스톤 대용량 노트북 백팩 확장형 ST4D18. 노트북과 책을 넉넉히 담고 지퍼 하나로 확장되는 백팩이요.' },
        'blood-O': { el: '화', tag: 'O형 · 혈액형 운세', item: 'car_mount',
          title: '사람을 챙기는 O형 — 차에서 충전하는 소품',
          lead: '사람을 가리지 않고 챙기는 O형이오. 차 안에서도 배터리 걱정 없이 곁을 지키시오.',
          reason: '스마텍 차량용 무선 고속 충전거치대, 블랙, ST-CD350. 대시보드에 붙여 두고 내려놓으면 알아서 충전되는 거치대요.' },
        'blood-AB': { el: '금', tag: 'AB형 · 혈액형 운세', item: 'tire_gauge',
          title: '남다른 눈의 AB형 — 숫자로 재는 소품',
          lead: '겉은 담담하나 안으로 생각이 깊은 AB형이오. 눈대중 대신 숫자로 재어 확인하시오.',
          reason: 'Tree 디지털 타이어 공기압 측정기. 바퀴 공기압을 한 번에 수치로 재어 주는 작은 장비요.' }
      }
    },

    /* 7) 둘이 궁합 — 궁합 점수대 (match.js affBand) */
    match: {
      sub: 'match', name: '둘이 궁합',
      keys: {
        best: { el: '화', tag: '85점 이상 · 천생연분', item: 'blanket',
          title: '천생연분 — 두 사람이 나눠 덮기 좋은 소품',
          lead: '점수가 85점이 넘는 높은 궁합이오. 함께 나눌 온기를 하나 곁에 두시오.',
          reason: 'MANTU 사계절용 밀크 벨벳 극세사 담요. 소파에 하나 놓아 두고 둘이 나눠 덮기 좋은 담요요.' },
        good: { el: '화', tag: '72~84점 · 찰떡 호흡', item: 'hotpack_pouch',
          title: '찰떡 호흡 — 두 손을 함께 데우는 소품',
          lead: '점수가 72점 이상인 잘 맞는 궁합이오. 손 닿는 온기를 나누어 보시오.',
          reason: '인라이프 프렌즈 핫팩 극세사 고급형 파우치 2개. 하나씩 나누어 쓰기 좋은 손난로 파우치 세트요.' },
        balance: { el: '토', tag: '60~71점 · 맞춰 가는 사이', item: 'kitchen_scale',
          title: '맞춰 가는 사이 — 살림의 눈금을 맞추는 소품',
          lead: '점수가 60점 이상인 고른 궁합이오. 작은 습관부터 하나씩 맞춰 보시오.',
          reason: '홈플래닛 스테인리스 디지털 주방저울 1kg. 살림의 눈금을 함께 재면 말로 다투는 일이 줄어드오.' },
        real: { el: '목', tag: '48~59점 · 천천히 맞추는 사이', item: 'desk_calendar',
          title: '천천히 맞추는 사이 — 약속을 적어 두는 소품',
          lead: '점수가 48점 이상인 결이 다른 궁합이오. 말로만 말고 적어 두며 맞춰 가시오.',
          reason: '탐사 2027 데스크 캘린더. 둘의 약속과 기념일을 한눈에 적어 두기 좋은 책상 달력이요.' },
        care: { el: '수', tag: '48점 미만 · 다툼 주의', item: 'sleep_mask',
          title: '다툼 주의 — 한숨 돌리고 푹 자는 소품',
          lead: '점수가 48점 미만이오. 조급해할수록 어긋나니, 잘 자고 마음을 가라앉히시오.',
          reason: '모아든 암막 숙면 수면안대. 빛을 가리고 푹 자면 화가 가신 자리에 말이 통하는 마음이 돌아오오.' }
      }
    },

    /* 8) 연인 깊은 궁합 — 가장 약한 케미 지표 (couple.js affWeak) */
    couple: {
      sub: 'couple', name: '연인 깊은 궁합',
      keys: {
        flutter: { el: '화', tag: '설렘 보완 · 연애 케미', item: 'hotpack_pouch',
          title: '설렘을 한 박자 올리는 소품',
          lead: '네 지표 가운데 설렘이 가장 약하오. 손에 닿는 온기부터 다시 쌓아 보시오.',
          reason: '인라이프 프렌즈 핫팩 극세사 파우치 2개. 겨울 데이트 때 하나씩 나눠 쓰는 손난로가 온기를 더하오.' },
        talk: { el: '목', tag: '대화 보완 · 연애 케미', item: 'desk_calendar',
          title: '대화를 다시 잇는 소품',
          lead: '네 지표 가운데 대화가 가장 약하오. 함께 볼 날을 정해 두면 말문이 트이오.',
          reason: '탐사 2027 데스크 캘린더. 둘만의 날을 적어 두고 한 줄씩 늘려 가기 좋은 달력이요.' },
        real: { el: '토', tag: '현실 보완 · 연애 케미', item: 'glasslock',
          title: '현실을 함께 챙기는 소품',
          lead: '네 지표 가운데 현실 케미가 가장 약하오. 밥 한 끼를 같이 챙기는 일부터 맞춰 보시오.',
          reason: '글라스락 원형 밀폐용기 4개 세트. 반찬을 나누어 담고 같이 나눠 먹으면 살림의 결도 맞춰지오.' },
        trust: { el: '금', tag: '신뢰 보완 · 연애 케미', item: 'watch',
          title: '시간을 지키며 신뢰를 쌓는 소품',
          lead: '네 지표 가운데 신뢰가 가장 약하오. 약속한 시간은 꼭 지키는 습관부터 빚어 보시오.',
          reason: '카시오 MQ-24-7B 시계. 돌아갈 때를 알려 주는 시계 하나가 약속을 지키는 마음을 다잡아 주오.' }
      }
    },

    /* 9) 조선 타로 한 장 — 선택한 갈래(res.cat.id) (tarot.js) */
    tarot: {
      sub: 'tarot', name: '조선 타로 한 장',
      keys: {
        today: { el: '화', tag: '오늘 전체 · 타로', item: 'blanket',
          title: '오늘 전체의 흐름을 감싸 주는 소품',
          lead: '오늘 하루의 전체를 물은 한 장이오. 하루의 온기를 지켜 줄 물건 하나를 곁에 두시오.',
          reason: 'MANTU 사계절용 밀크 벨벳 극세사 담요. 아침저녁 쌀쌀할 때 어깨에 걸치는 온기요.' },
        love: { el: '화', tag: '연애·인연 · 타로', item: 'hotpack_pouch',
          title: '연애·인연의 온기를 더하는 소품',
          lead: '연애와 인연을 물은 한 장이오. 마음이 닿을 자리에 온기를 하나 더해 보시오.',
          reason: '인라이프 프렌즈 핫팩 극세사 파우치 2개. 둘이 하나씩 나눠 쓰는 손난로 파우치 세트요.' },
        work: { el: '금', tag: '일·공부 · 타로', item: 'battery',
          title: '일·공부의 힘을 채우는 소품',
          lead: '일과 공부를 물은 한 장이오. 멈춘 것들을 다시 움직이게 할 알맹이를 채우시오.',
          reason: '듀라셀 알카라인 AA 건전지 20개입. 책상 위 시계·마우스·손전등이 멈추지 않게 채워 두는 기본이요.' },
        money: { el: '목', tag: '재물 · 타로', item: 'household_book',
          title: '재물의 흐름을 적어 보는 소품',
          lead: '재물을 물은 한 장이오. 들어오고 나가는 돈을 적어야 흐름이 보이오.',
          reason: '2027 한눈에 가계부. 한 달을 한눈에 펼쳐 보며 새는 돈을 붙잡기 좋은 가계부요.' }
      }
    },

    /* 10) 서양 출생 차트 — 4원소 중 가장 적은 원소 (astro.js affEl) */
    astro: {
      sub: 'astro', name: '서양 출생 차트',
      keys: {
        불: { el: '불', tag: '불의 원소 보완 · 4원소', item: 'hotpack',
          title: '비어 있는 불(火) 원소를 채우는 소품',
          lead: '차트에 불의 원소가 가장 적으니, 손에 닿는 온기로 열정의 불씨를 지펴 보시오.',
          reason: '충성 포켓용 핫팩 대형 30개. 주머니에 하나 넣어 두면 찬 바람 속에서도 몸이 먼저 데워지오.' },
        흙: { el: '흙', tag: '흙의 원소 보완 · 4원소', item: 'mini_cooker',
          title: '비어 있는 흙(土) 원소를 채우는 소품',
          lead: '차트에 흙의 원소가 가장 적으니, 꾸준히 밥을 짓는 살림의 기운을 더해 보시오.',
          reason: '보아르 혼요 미니 전기밥솥 3인용. 혼자서도 갓 지은 밥 한 공기를 챙기는 것이 흙의 기운을 다지는 길이요.' },
        공기: { el: '공기', tag: '공기의 원소 보완 · 4원소', item: 'money_book',
          title: '비어 있는 공기(風) 원소를 채우는 소품',
          lead: '차트에 공기의 원소가 가장 적으니, 생각과 말을 채워 줄 책 한 권을 곁에 두시오.',
          reason: '모건 하우절 『돈의 심리학』. 남의 생각을 읽고 내 생각을 가다듬는 데 좋은 책이요.' },
        물: { el: '물', tag: '물의 원소 보완 · 4원소', item: 'cleanser',
          title: '비어 있는 물(水) 원소를 채우는 소품',
          lead: '차트에 물의 원소가 가장 적으니, 씻어 내고 흘려보내는 물의 기운을 더해 보시오.',
          reason: '센카 퍼펙트 휩 프레시 클렌징 폼 3개. 하루의 티끌을 씻어 내며 마음의 물기를 채우기 좋소.' }
      }
    },

    /* 11) 별자리 오늘 — 별자리 4원소(sign.el) (zodiac.js) */
    zodiac: {
      sub: 'zodiac', name: '별자리 오늘',
      keys: {
        불: { el: '불', tag: '불의 별자리 · 오늘', item: 'hoodie',
          title: '불의 별자리 — 열정을 데워 주는 소품',
          lead: '불의 별자리는 열정과 시작의 힘이 앞서오. 몸을 따뜻이 감싸면 그 기운이 더 잘 돌지니.',
          reason: '럭키제이 여성 겨울 기모 패치 맨투맨. 안쪽이 기모로 되어 있어 찬 바람 속에서도 온기를 지켜 주오.' },
        흙: { el: '흙', tag: '흙의 별자리 · 오늘', item: 'rice_box',
          title: '흙의 별자리 — 살림을 담아 두는 소품',
          lead: '흙의 별자리는 현실감각과 꾸준함이 강하오. 오늘의 끼니를 담아 두고 단단히 챙기시오.',
          reason: '모어리빙 냉동밥 보관 소분 밥용기 10개. 한 번 지어 두고 나눠 담아 두면 바쁜 날에도 끼니가 든든하오.' },
        공기: { el: '공기', tag: '공기의 별자리 · 오늘', item: 'accordion',
          title: '공기의 별자리 — 생각을 나누어 담는 소품',
          lead: '공기의 별자리는 생각과 말이 샘솟는 기운이오. 떠오르는 생각을 칸칸이 담아 두시오.',
          reason: '모던앳 아코디언파일 13칸 정리함. 생각과 문서를 열세 칸에 나누어 꽂아 두면 머리가 맑아지오.' },
        물: { el: '물', tag: '물의 별자리 · 오늘', item: 'sleep_mask',
          title: '물의 별자리 — 마음을 가라앉히는 소품',
          lead: '물의 별자리는 감정과 상상이 깊은 기운이오. 빛을 가리고 푹 자며 마음을 가라앉히시오.',
          reason: '모아든 암막 숙면 수면안대. 빛을 차단하고 잠들면 지친 마음이 물결처럼 가라앉으오.' }
      }
    }
  };

  var FALLBACK_KEY = {
    daeun: '목', business: '목', pastlife: '목', today: '목', gwansang: '木', more: 'draw-mid',
    match: 'balance', couple: 'talk', tarot: 'today', astro: '불', zodiac: '불'
  };

  /* ============================================================
     다국어(i18n.js) — 없으면 한국어 원문
     ============================================================ */
  function fmt(s, vars) {
    if (!vars) return s;
    return String(s).replace(/\{(\w+)\}/g, function (m, k) {
      return (vars[k] !== undefined && vars[k] !== null) ? String(vars[k]) : m;
    });
  }
  function tr(key, fallback, vars) {
    if (window.SajuI18n && typeof window.SajuI18n.t === 'function') {
      return window.SajuI18n.t(key, vars, fallback);
    }
    return fmt(fallback, vars);
  }
  function curLang() {
    return (window.SajuI18n && window.SajuI18n.getLang) ? window.SajuI18n.getLang() : 'ko';
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function priceL(p) {
    var lang = curLang();
    if (lang === 'ko') return p;
    var num = String(p).replace(/원대?/, '');
    if (lang === 'en') return '₩' + num;
    if (lang === 'ja') return num + 'ウォン';
    return num + ' 韩元';
  }

  /* 결과키로 슬롯 꺼내기 — 없는 키면 페이지 기본 키 → 없으면 '' */
  function slotOf(page, key) {
    var P = PAGES[page];
    if (!P) return null;
    var k = (key != null && P.keys[key]) ? key : FALLBACK_KEY[page];
    if (!P.keys[k]) return null;
    return { page: page, P: P, key: k, slot: P.keys[k], item: ITEMS[P.keys[k].item] };
  }

  function html(page, key, opts) {
    opts = opts || {};
    var s = slotOf(page, key);
    if (!s || !s.item) return '';
    var P = s.P, slot = s.slot, it = s.item, k = s.key;
    var lang = curLang();
    var prefix = 'aff.' + page + '.' + (k === '木' ? 'mok' : k === '土' ? 'to' : k === '金' ? 'geum' : k === '水' ? 'su' : k);
    var title = tr(prefix + '.title', slot.title);
    var lead = tr(prefix + '.lead', slot.lead);
    var reason = tr(prefix + '.reason', slot.reason);
    var name = tr('aff.item.' + slot.item + '.name', it.name);
    var ship = it.ship ? tr('aff.ship.' + it.ship, it.ship) : '';
    var meta = '<b>' + esc(priceL(it.price)) + '</b>' + (ship ? ' · ' + esc(ship) : '');
    var href = LINK_BASE + it.url + '?subId=' + encodeURIComponent(P.sub);
    var el = slot.el;
    var hanja = EL_HANJA[el] || '';
    var disc = esc(tr('aff.disc', DISCLOSURE));
    if (lang !== 'ko') {
      disc = esc(DISCLOSURE) + '<br><span class="aff__disc-tr">' + esc(tr('aff.disc', DISCLOSURE)) + '</span>';
    }
    var aria = tr('aff.aria', '{name} 결과에 맞춘 소품 안내', { name: P.name });
    var tag = tr('aff.' + page + '.tag.' + k, slot.tag);

    return '<section class="aff" data-page="' + esc(page) + '" data-key="' + esc(k) + '" data-el="' + esc(el) + '" aria-label="' + esc(aria) + '">' +
      '<p class="aff__ad">' + esc(tr('aff.ad', '[광고] · 쿠팡 파트너스')) + '</p>' +
      '<h3 class="aff__title">' + esc(title) + '</h3>' +
      '<p class="aff__lead">' + esc(lead) + '</p>' +
      '<article class="aff-card" data-item="' + esc(slot.item) + '">' +
        '<div class="aff-card__seal" aria-hidden="true"><b>' + esc(hanja) + '</b><small>' + esc(el) + '</small></div>' +
        '<div class="aff-card__body">' +
          '<p class="aff-card__tag">' + esc(tag) + '</p>' +
          '<h4 class="aff-card__name">' + esc(name) + '</h4>' +
          '<p class="aff-card__meta">' + meta + '</p>' +
          '<p class="aff-card__desc">' + esc(reason) + '</p>' +
          '<a class="aff-card__btn" href="' + esc(href) + '" target="_blank" rel="sponsored noopener noreferrer" ' +
            'data-aff-page="' + esc(page) + '" data-aff-key="' + esc(k) + '" data-aff-item="' + esc(slot.item) + '">' +
            esc(tr('aff.btn', '쿠팡에서 보기 →')) + '</a>' +
        '</div>' +
      '</article>' +
      '<p class="aff__note">' + esc(tr('aff.note', '가격·재고는 2026년 12월 기준이고 바뀔 수 있어요. 소품은 분위기를 채워 주는 선택지일 뿐, 운을 보장하지는 않아요.')) + '</p>' +
      '<p class="aff__disc">' + disc + '</p>' +
    '</section>';
  }

  /* 클릭 추적: 이벤트 위임 한 번만 등록. 비식별 값(결과키·페이지·상품 id)만 보낸다. */
  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      var a = null;
      while (t && t !== document) {
        if (t.nodeType === 1 && t.classList && t.classList.contains('aff-card__btn')) { a = t; break; }
        t = t.parentNode;
      }
      if (!a) return;
      try {
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'lucky_item_click', {
            element: a.getAttribute('data-aff-key') || '',
            page: a.getAttribute('data-aff-page') || '',
            item: a.getAttribute('data-aff-item') || ''
          });
        }
      } catch (e) {}
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

  window.SAJU_AFF = { html: html, items: ITEMS, pages: PAGES, slotOf: slotOf, bind: bind };
})();

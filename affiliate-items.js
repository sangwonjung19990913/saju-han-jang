/* 사주 한 장 — 결과값별 소품 안내 (쿠팡 파트너스 제휴 블록 · 공통 모듈)
 *
 * - `saju.html`·`newyear.html`(오행별 개운 소품, lucky-items.js) 과 `hair.html`(머리 연출 아이템, hair-items.js)은
 *   기존 블록을 그대로 두고, 나머지 11개 결과 페이지가 이 모듈을 쓴다.
 *   대상: daeun · business · pastlife · today · gwansang · more · match · couple · tarot · astro · zodiac
 * - ★ 매칭 원칙(2026-12-29 상원 님 강조): 결과값의 의미·결에 자연스럽게 어울리는 상품만 붙인다.
 *     · 오행 계열 키(목·화·토·금·수 / 4원소 불·흙·공기·물 = 화·토·목·수)만
 *       기존 검증된 오행 소품 5종(디퓨저·무드등·머그컵·메탈 트레이·텀볼러)을 그대로 쓴다.
 *     · 그 밖의 키(궁합 점수대 · 약한 케미 · 타로 갈래 · 뽑기 등급 · 혈액형)는
 *       아직 딱 맞는 상품 링크가 없으므로 `item: null` 로 두어 **아무 블록도 그리지 않는다**(억지 링크 금지).
 *       대신 키마다 `keyword`(신규 상품 검색어) 와 `reason`(추천 이유)을 적어 두었다 →
 *       쿠팡 파트너스 검색이 복구되면 ITEMS 에 그 상품을 넣고 `item` 에 id만 끼우면 바로 노출된다.
 * - 모든 링크: https://link.coupang.com/a/<단축코드>?subId=<페이지명> (쿠팡 파트너스 단축 링크)
 * - 대가성 문구(쿠팡 파트너스 공식 권장 문장):
 *     "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다." + '[광고] · 쿠팡 파트너스' 칩
 * - 효능·"운이 좋아진다" 같은 단정 표현은 쓰지 않는다. 분위기·일상 소품으로만 안내.
 * - 클릭 시 GA4 비식별 이벤트 lucky_item_click { element: <결과키>, page: <페이지>, item: <상품 id> } 만 보낸다.
 *   이름·생년월일·사진 등 입력값은 절대 보내지 않는다.
 * - i18n: window.SajuI18n 이 있으면 aff.* 키로 번역(없으면 한국어 원문 fallback).
 *   EN/JA/ZH 사전은 i18n.js 의 aff 절에 있다(gwansang 4개 기운).
 */
(function () {
  'use strict';

  var DISCLOSURE = '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';
  var LINK_BASE = 'https://link.coupang.com/a/';

  var EL_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水', 불: '火', 흙: '土', 공기: '風', 물: '水' };

  /* ============================================================
     상품 카탈로그 — 오행 소품 5종 (lucky-items.js 와 같은 검증 상품 · 사진·가격 그대로)
     ============================================================ */
  var ITEMS = {
    mok:  { name: '헤트라스 오브제 디퓨저 선물세트, 편백, 200ml × 4개', price: '22,300원대', ship: '로켓배송',
            img: 'img/lucky/mok.webp', alt: '헤트라스 오브제 디퓨저 선물세트 편백 200ml 네 개', url: 'jG2oPgzeqy' },
    hwa:  { name: 'SUNJIN 감성 달 무드등 + 리모컨', price: '12,900원대', ship: '로켓배송',
            img: 'img/lucky/hwa.webp', alt: '달 모양 감성 무드등과 리모컨', url: 'jG11wZZAei' },
    to:   { name: '쓰임 데일리 빅 머그컵 525ml, 브라운레드', price: '10,900원', ship: '로켓배송',
            img: 'img/lucky/to.webp', alt: '브라운레드 빅 도자기 머그컵', url: 'jG13r3tEBg' },
    geum: { name: '대한 타원형 메탈 트레이 4p', price: '12,300원', ship: '로켓배송',
            img: 'img/lucky/geum.webp', alt: '은빛 타원형 메탈 트레이 네 개', url: 'jG15gDpU5I' },
    su:   { name: '카르닉 이중진공 스테인리스 보온보냉 텀블러', price: '10,200원대', ship: '로켓배송',
            img: 'img/lucky/su.webp', alt: '짙은 남색 스테인리스 보온보냉 텀블러', url: 'jG17nl5v6y' }
  };

  /* ============================================================
     페이지별 결과키 → 문구 · 상품
     item: 오행 계열 키만 5종 id, 그 밖의 키는 null + keyword(신규 상품 검색어) + reason(추천 이유)
     ============================================================ */
  var PAGES = {

    /* 1) 10년 대운 — 부족한 오행 → 약한 오행 (daeun.js affKey) */
    daeun: {
      sub: 'daeun', name: '10년 대운',
      keys: {
        목: { el: '목', tag: '목(木) 기운 · 10년 대운', item: 'mok',
          title: '대운에 목(木) 기운을 보태는 소품',
          lead: '팔자에 목이 비어 있거나 가장 귀하오. 새로 뻗어 나가는 기운을 곁에 두어 보시오.',
          reason: '편백 향을 담은 오브제 디퓨저 200ml 네 개. 방 한쪽에 두고 나무 향의 공기를 채우며 새 대운을 준비하시오.' },
        화: { el: '화', tag: '화(火) 기운 · 10년 대운', item: 'hwa',
          title: '대운에 화(火) 기운을 보태는 소품',
          lead: '팔자에 화가 비어 있거나 가장 귀하오. 은근한 불빛으로 마음의 불씨를 지펴 보시오.',
          reason: '둥근 달 모양에서 은은한 빛이 퍼지는 무드등. 열 해의 저녁을 작은 달빛처럼 데워 주오.' },
        토: { el: '토', tag: '토(土) 기운 · 10년 대운', item: 'to',
          title: '대운에 토(土) 기운을 보태는 소품',
          lead: '팔자에 토가 비어 있거나 가장 귀하오. 담아 두고 지켜 주는 그릇의 기운을 곁에 두시오.',
          reason: '흙으로 빚은 도자기 머그컵. 한 잔을 오래 붙들고 앉아 대운의 흐름을 차분히 헤아리기 좋소.' },
        금: { el: '금', tag: '금(金) 기운 · 10년 대운', item: 'geum',
          title: '대운에 금(金) 기운을 보태는 소품',
          lead: '팔자에 금이 비어 있거나 가장 귀하오. 또렷하게 재고 끊어 내는 기운을 곁에 두시오.',
          reason: '매끈한 실버 메탈 트레이 네 개. 열 해의 계획을 가지런히 내려놓는 자리가 되어 주오.' },
        수: { el: '수', tag: '수(水) 기운 · 10년 대운', item: 'su',
          title: '대운에 수(水) 기운을 보태는 소품',
          lead: '팔자에 수가 비어 있거나 가장 귀하오. 막힘없이 흐르는 물의 기운을 머금어 보시오.',
          reason: '이중진공 스테인리스 텀블러. 차가운 물도 따뜻한 차도 오래 간직해, 대운의 흐름을 따라 마시기 좋소.' }
      }
    },

    /* 2) 사업운 한 장 — 용신(favEls[0]) 오행 (business.js affKey) */
    business: {
      sub: 'business', name: '사업운 한 장',
      keys: {
        목: { el: '목', tag: '목(木) 기운 · 사업운', item: 'mok',
          title: '사업운의 목(木) 기운을 돕는 소품',
          lead: '일간의 벗이 되는 목(木) 기운. 사업의 씨앗이 될 생각이 자라는 공간을 만들어 보시오.',
          reason: '편백 향 오브제 디퓨저 4개. 책상 곁 공기를 나무 향으로 채우며 급한 마음을 가라앉히기 좋소.' },
        화: { el: '화', tag: '화(火) 기운 · 사업운', item: 'hwa',
          title: '사업운의 화(火) 기운을 돕는 소품',
          lead: '일간의 벗이 되는 화(火) 기운. 어두운 계획에 작은 불빛 하나를 더해 보시오.',
          reason: '달 모양 감성 무드등. 늦은 밤 사업의 밑그림을 그릴 때, 방을 은은한 달빛으로 데워 주오.' },
        토: { el: '토', tag: '토(土) 기운 · 사업운', item: 'to',
          title: '사업운의 토(土) 기운을 돕는 소품',
          lead: '일간의 벗이 되는 토(土) 기운. 사업의 밥그릇을 단단히 챙겨 두는 물건이요.',
          reason: '흙으로 빚은 도자기 머그컵 525ml. 한 잔의 차를 오래 붙들며 회의 전 마음을 가다듬기 좋소.' },
        금: { el: '금', tag: '금(金) 기운 · 사업운', item: 'geum',
          title: '사업운의 금(金) 기운을 돕는 소품',
          lead: '일간의 벗이 되는 금(金) 기운. 숫자와 서류를 또렷하게 정리하는 자리 하나를 마련하시오.',
          reason: '실버 메탈 트레이 4개. 영수증·명함·열쇠를 가지런히 내려놓는 자리가 사무실의 결을 잡아 주오.' },
        수: { el: '수', tag: '수(水) 기운 · 사업운', item: 'su',
          title: '사업운의 수(水) 기운을 돕는 소품',
          lead: '일간의 벗이 되는 수(水) 기운. 현금이 막히지 않고 흐르듯, 물 한 모금을 자주 챙겨 보시오.',
          reason: '이중진공 스테인리스 텀블러. 책상 위에 두고 물을 자주 들이켜며, 흐름이 끊기지 않게 하는 작은 습관이요.' }
      }
    },

    /* 3) 전생의 나 — 일간 오행(res.el) (pastlife.js) */
    pastlife: {
      sub: 'pastlife', name: '전생의 나',
      keys: {
        목: { el: '목', tag: '목(木) 기운 · 전생', item: 'mok',
          title: '전생의 목(木) 기운을 닮은 소품',
          lead: '전생을 이끈 목(木) 기운. 책과 서재의 나무 향을 곁에 두시오.',
          reason: '편백 향 오브제 디퓨저 4개. 옛 선비의 서재에 가득하던 나무 향을 오늘의 방에 채워 보시오.' },
        화: { el: '화', tag: '화(火) 기운 · 전생', item: 'hwa',
          title: '전생의 화(火) 기운을 닮은 소품',
          lead: '전생을 이끈 화(火) 기운. 등불처럼 은은한 빛 하나를 곁에 두시오.',
          reason: '달 모양 감성 무드등. 늦은 밤 촛불처럼 방을 데워 주는, 옛 등불의 온기요.' },
        토: { el: '토', tag: '토(土) 기운 · 전생', item: 'to',
          title: '전생의 토(土) 기운을 닮은 소품',
          lead: '전생을 이끈 토(土) 기운. 곡식을 담아 두던 그릇의 기운을 곁에 두시오.',
          reason: '흙으로 빚은 도자기 머그컵. 차 한 잔을 오래 붙들고 앉아 전생의 이야기를 헤아리기 좋소.' },
        금: { el: '금', tag: '금(金) 기운 · 전생', item: 'geum',
          title: '전생의 금(金) 기운을 닮은 소품',
          lead: '전생을 이끈 금(金) 기운. 오래 두고 쓰던 놋그릇의 기운을 곁에 두시오.',
          reason: '실버 메탈 트레이 4개. 반지·열쇠·작은 물건을 가지런히 놓으며 옛 살림의 결을 떠올려 보시오.' },
        수: { el: '수', tag: '수(水) 기운 · 전생', item: 'su',
          title: '전생의 수(水) 기운을 닮은 소품',
          lead: '전생을 이끈 수(水) 기운. 마시고 담아 두는 물의 기운을 곁에 두시오.',
          reason: '이중진공 스테인리스 텀블러. 물 한 모금을 오래 간직하며 전생의 흐름을 따라가 보시오.' }
      }
    },

    /* 4) 오늘의 흐름 — 오늘 나를 낳아 주는 기운(res.lucky.helpEl) (today.js) */
    today: {
      sub: 'today', name: '오늘의 흐름',
      keys: {
        목: { el: '목', tag: '목(木) 기운 · 오늘', item: 'mok',
          title: '오늘의 목(木) 기운을 돕는 소품',
          lead: '오늘 나를 낳아 주는 목(木) 기운. 오늘 하루의 공기를 나무 향으로 바꿔 보시오.',
          reason: '편백 향 오브제 디퓨저 4개. 방 한쪽에 두고 깊게 숨을 쉬며 오늘의 첫 문장을 시작하시오.' },
        화: { el: '화', tag: '화(火) 기운 · 오늘', item: 'hwa',
          title: '오늘의 화(火) 기운을 돕는 소품',
          lead: '오늘 나를 낳아 주는 화(火) 기운. 저녁의 공기에 작은 달빛 하나를 더해 보시오.',
          reason: '달 모양 감성 무드등. 오늘이 저물 무렵 방을 은은한 빛으로 데워 주오.' },
        토: { el: '토', tag: '토(土) 기운 · 오늘', item: 'to',
          title: '오늘의 토(土) 기운을 돕는 소품',
          lead: '오늘 나를 낳아 주는 토(土) 기운. 오늘 한 잔을 오래 붙드는 그릇을 하나 고르시오.',
          reason: '흙으로 빚은 도자기 머그컵 525ml. 오늘의 차 한 잔을 천천히 비우며 속도를 늦추시오.' },
        금: { el: '금', tag: '금(金) 기운 · 오늘', item: 'geum',
          title: '오늘의 금(金) 기운을 돕는 소품',
          lead: '오늘 나를 낳아 주는 금(金) 기운. 책상 위 작은 물건들을 가지런히 내려놓을 자리를 만드시오.',
          reason: '실버 메탈 트레이 4개. 열쇠·반지·동전을 정리하며 오늘의 머리를 맑게 트이시오.' },
        수: { el: '수', tag: '수(水) 기운 · 오늘', item: 'su',
          title: '오늘의 수(水) 기운을 돕는 소품',
          lead: '오늘 나를 낳아 주는 수(水) 기운. 물 한 모금을 자주 챙기며 하루의 기운을 맑게 하시오.',
          reason: '이중진공 스테인리스 텀블러. 차가운 물도 따뜻한 차도 오래 가니, 오늘 자주 손이 가오.' }
      }
    },

    /* 5) 조선 관상 한 장 — 2027 어울리는 기운(res.gi.el, 木·土·金·水) / 실제 사진 결과에서만 */
    gwansang: {
      sub: 'gwansang', name: '조선 관상 한 장',
      keys: {
        木: { el: '목', tag: '소나무의 기운 · 木', item: 'mok',
          title: '소나무의 기운(木)을 곁에 두는 소품',
          lead: '긴형 — 길고 단정한 세로 윤곽이오. 2027년에는 책상 위에 나무 향의 기운을 더해 보시오.',
          reason: '편백 향 오브제 디퓨저 4개. 서재 같은 나무 향이 방을 채우면 마음이 차분히 가라앉으오.' },
        土: { el: '토', tag: '한지의 기운 · 土', item: 'to',
          title: '한지의 기운(土)을 곁에 두는 소품',
          lead: '둥근형 — 복스러운 만월의 얼굴이오. 2027년에는 손에 닿는 그릇의 기운을 더해 보시오.',
          reason: '흙으로 빚은 도자기 머그컵 525ml. 따뜻한 차 한 잔을 오래 붙들고 앉기 좋은 넉넉한 크기요.' },
        金: { el: '금', tag: '놋쇠의 기운 · 金', item: 'geum',
          title: '놋쇠의 기운(金)을 곁에 두는 소품',
          lead: '각진형 — 반듯한 턱선과 단단한 골격이오. 2027년에는 놋쇠·은빛 소품을 지갑 곁에 두시오.',
          reason: '매끈한 실버 메탈 트레이 4개. 지갑·열쇠·반지를 가지런히 놓아 두는 자리가 되어 주오.' },
        水: { el: '수', tag: '달빛의 기운 · 水', item: 'su',
          title: '달빛의 기운(水)을 곁에 두는 소품',
          lead: '계란형 — 매끈하고 알맞은 윤곽이오. 2027년에는 달 뜬 저녁의 물기운을 손에 쥐어 보시오.',
          reason: '이중진공 스테인리스 텀블러. 달 뜬 저녁, 물 한 모금을 오래 간직해 마시기 좋소.' }
      }
    },

    /* 6) 운세 모음 — 띠별 오늘(지지 오행) · 삼재(삼합 국) · 뽑기 등급 · 혈액형 (more.js) */
    more: {
      sub: 'more', name: '운세 모음',
      keys: {
        'animal-목': { el: '목', tag: '목(木) 띠 · 오늘', item: 'mok',
          title: '오늘 띠의 목(木) 기운을 돕는 소품',
          lead: '寅·卯 띠의 오늘은 자라나는 목(木) 기운이 이끄오. 오늘의 공기를 나무 향으로 바꿔 보시오.',
          reason: '편백 향 오브제 디퓨저 4개. 방 한쪽에 두고 깊게 숨을 쉬며 오늘의 기운을 틔우시오.' },
        'animal-화': { el: '화', tag: '화(火) 띠 · 오늘', item: 'hwa',
          title: '오늘 띠의 화(火) 기운을 돕는 소품',
          lead: '巳·午 띠의 오늘은 타오르는 화(火) 기운이 이끄오. 저녁의 공기에 작은 불빛을 더해 보시오.',
          reason: '달 모양 감성 무드등. 늦은 밤 방을 은은한 달빛처럼 데워 주오.' },
        'animal-토': { el: '토', tag: '토(土) 띠 · 오늘', item: 'to',
          title: '오늘 띠의 토(土) 기운을 돕는 소품',
          lead: '丑·辰·未·戌 띠의 오늘은 다지는 토(土) 기운이 이끄오. 손에 닿는 그릇 하나로 속도를 늦춰 보시오.',
          reason: '흙으로 빚은 도자기 머그컵 525ml. 오늘의 차 한 잔을 오래 붙들고 앉기 좋소.' },
        'animal-금': { el: '금', tag: '금(金) 띠 · 오늘', item: 'geum',
          title: '오늘 띠의 금(金) 기운을 돕는 소품',
          lead: '申·酉 띠의 오늘은 또렷한 금(金) 기운이 이끄오. 작은 물건들을 가지런히 내려놓아 보시오.',
          reason: '매끈한 실버 메탈 트레이 4개. 열쇠·동전·반지를 정리하며 머리를 맑게 하시오.' },
        'animal-수': { el: '수', tag: '수(水) 띠 · 오늘', item: 'su',
          title: '오늘 띠의 수(水) 기운을 돕는 소품',
          lead: '子·亥 띠의 오늘은 흐르는 수(水) 기운이 이끄오. 물 한 모금을 자주 챙기시오.',
          reason: '이중진공 스테인리스 텀블러. 차가운 물도 따뜻한 차도 오래 가니, 오늘 자주 손이 가오.' },

        'samjae-수': { el: '수', tag: '수(水) 국 · 삼재운', item: 'su',
          title: '삼재의 수(水) 국 — 물 한 모금으로 몸을 지키는 소품',
          lead: '申子辰(원숭이·쥐·용) 삼합의 삼재요. 눌린 기운을 씻어 내듯 물을 자주 챙기시오.',
          reason: '이중진공 스테인리스 텀블러. 삼재의 해일수록 물을 자주 마셔 몸의 흐름을 맑게 두시오.' },
        'samjae-화': { el: '화', tag: '화(火) 국 · 삼재운', item: 'hwa',
          title: '삼재의 화(火) 국 — 작은 불빛으로 방을 데우는 소품',
          lead: '寅午戌(호랑이·말·개) 삼합의 삼재요. 삼재의 해일수록 방의 온기와 불빛을 아끼지 마시오.',
          reason: '달 모양 감성 무드등. 늦은 밤 방을 은은히 밝혀 주어 마음이 가라앉는 시간을 만들어 주오.' },
        'samjae-금': { el: '금', tag: '금(金) 국 · 삼재운', item: 'geum',
          title: '삼재의 금(金) 국 — 쇠의 자리로 살림을 다스리는 소품',
          lead: '巳酉丑(뱀·닭·소) 삼합의 삼재요. 잃어버림을 조심하라는 말이 있으니, 작은 물건들을 가지런히 두시오.',
          reason: '매끈한 실버 메탈 트레이 4개. 열쇠·반지·동전을 한자리에 내려놓아 잃어버림을 막기 좋소.' },
        'samjae-목': { el: '목', tag: '목(木) 국 · 삼재운', item: 'mok',
          title: '삼재의 목(木) 국 — 나무 향으로 마음을 가다듬는 소품',
          lead: '亥卯未(돼지·토끼·양) 삼합의 삼재요. 새 일을 벌이기보다 안으로 기운을 모으는 해요.',
          reason: '편백 향 오브제 디퓨저 4개. 방에 나무 향을 채우고 깊게 숨을 쉬며 마음을 가라앉히시오.' },

        /* ↓ 여기부터는 아직 딱 맞는 상품 링크가 없어 노출하지 않는다(item: null) — 신규 상품 대기 */
        'draw-good': { el: '화', tag: '大吉 · 운세뽑기', item: null,
          keyword: '복권 대신 소소한 기념 선물 · 미니 액자 · 행운 문구 스티커',
          title: '大吉 — 기운이 트인 날을 북돋는 소품',
          lead: '대길(大吉)의 한 장을 뽑았소. 기운이 활짝 트인 날에는 웃음부터 먼저 들이시오.',
          reason: '대길의 날에 어울리는, 기리고 남는 작은 기념 소품을 고를 것.' },
        'draw-mid': { el: '목', tag: '中吉 · 평吉 · 운세뽑기', item: null,
          keyword: '손글씨 노트 · 데스크 캘린더 · 문구 정리',
          title: '中吉 — 흩어진 것을 다잡아 두는 소품',
          lead: '중길(中吉)·평길(平)의 한 장을 뽑았소. 오늘은 새로 벌이기보다 다듬고 적어 두는 날이오.',
          reason: '다듬고 기록하기에 좋은 노트·달력 쪽 상품을 고를 것.' },
        'draw-low': { el: '수', tag: '注意 · 운세뽑기', item: null,
          keyword: '따뜻한 차 · 담요 · 릴랙스 아이템(눈 안대 등)',
          title: '注意 — 몸을 감싸고 한 박자 쉬어 가는 소품',
          lead: '주의(注意)의 한 장을 뽑았소. 말과 몸을 아끼면 작은 탈도 무사히 지나가오.',
          reason: '말과 몸을 아끼며 쉬어 가는 날에 어울리는, 몸을 데워 주는 상품을 고를 것.' },

        'blood-A': { el: '수', tag: 'A형 · 혈액형 운세', item: null,
          keyword: '손수건 · 정리 파우치 · 다이어리(차분하게 챙기는 A형)',
          title: '조용히 챙기는 A형 — 손때 묻지 않는 정갈한 소품',
          lead: '겉은 차분하고 속은 섬세한 A형이오. 작은 것도 제자리에 두는 습관이 곧 복이 되오.',
          reason: '차분하게 챙기는 A형의 결에 맞는 정갈한 소품을 고를 것.' },
        'blood-B': { el: '목', tag: 'B형 · 혈액형 운세', item: null,
          keyword: '카드지갑 · 크로스백 · 캐주얼 문구(자유로운 B형)',
          title: '거침없는 B형 — 어디든 들고 다니기 좋은 소품',
          lead: '하고 싶은 일에 온 마음을 쏟는 B형이오. 자유롭게 들고 다니기 좋은 물건 하나를 챙기시오.',
          reason: '자유롭게 들고 다니는 B형의 결에 맞는 소품을 고를 것.' },
        'blood-O': { el: '화', tag: 'O형 · 혈액형 운세', item: null,
          keyword: '커피 텀블러 · 파티용품 · 다 함께 나누는 간식(사람 좋아하는 O형)',
          title: '사람을 챙기는 O형 — 여럿이 나눠 쓰기 좋은 소품',
          lead: '사람을 가리지 않고 챙기는 O형이오. 곁의 사람과 나눌 수 있는 물건이 잘 어울리오.',
          reason: '여럿이 나누는 O형의 결에 맞는 소품을 고를 것.' },
        'blood-AB': { el: '금', tag: 'AB형 · 혈액형 운세', item: null,
          keyword: '퍼즐 · 보드게임 · 독서대(남다른 눈의 AB형)',
          title: '남다른 눈의 AB형 — 혼자 깊이 파고들 소품',
          lead: '겉은 담담하나 안으로 생각이 깊은 AB형이오. 한 가지를 오래 파고들 수 있는 물건이 어울리오.',
          reason: '혼자 깊이 파고드는 AB형의 결에 맞는 소품을 고를 것.' }
      }
    },

    /* 7) 둘이 궁합 — 궁합 점수대 (match.js affBand) — 신규 상품 대기(현재 미노출) */
    match: {
      sub: 'match', name: '둘이 궁합',
      keys: {
        best: { el: '화', tag: '85점 이상 · 천생연분', item: null,
          keyword: '커플 질문 카드 · 커플 담요 · 짝 선물(커플 머그컵)',
          title: '천생연분 — 두 사람이 나눠 쓰기 좋은 소품',
          lead: '점수가 85점이 넘는 높은 궁합이오. 함께 나눌 온기를 하나 곁에 두시오.',
          reason: '두 사람이 함께 쓰고 나누는 선물 — 데이트 질문 카드나 커플 담요가 잘 어울릴 것.' },
        good: { el: '화', tag: '72~84점 · 찰떡 호흡', item: null,
          keyword: '커플 텀블러 · 짝 맞는 잔 세트 · 커플 인센스',
          title: '찰떡 호흡 — 두 손이 함께 닿는 소품',
          lead: '점수가 72점 이상인 잘 맞는 궁합이오. 손 닿는 온기를 나누어 보시오.',
          reason: '하나씩 나눠 쓰기 좋은 짝 세트 — 커플 텀블러나 짝 잔이 잘 어울릴 것.' },
        balance: { el: '토', tag: '60~71점 · 맞춰 가는 사이', item: null,
          keyword: '커플 다이어리 · 약속 캘린더 · 커플 가계부',
          title: '맞춰 가는 사이 — 함께 적어 두는 소품',
          lead: '점수가 60점 이상인 고른 궁합이오. 작은 습관부터 하나씩 맞춰 보시오.',
          reason: '함께 적고 맞춰 가는 데 쓰는 커플 다이어리·캘린더가 잘 어울릴 것.' },
        real: { el: '목', tag: '48~59점 · 천천히 맞추는 사이', item: null,
          keyword: '플래너 · 정리용품(정리함·파일) · 가계부',
          title: '천천히 맞추는 사이 — 현실을 함께 챙기는 소품',
          lead: '점수가 48점 이상인 결이 다른 궁합이오. 말로만 말고 적어 두며 맞춰 가시오.',
          reason: '현실을 함께 정리하는 플래너·정리용품이 잘 어울릴 것.' },
        care: { el: '수', tag: '48점 미만 · 다툼 주의', item: null,
          keyword: '대화법 책 · 감정 조절 책 · 커뮤니케이션 워크북',
          title: '다툼 주의 — 말과 마음을 가라앉히는 소품',
          lead: '점수가 48점 미만이오. 조급해할수록 어긋나니, 말을 다듬는 법부터 배워 보시오.',
          reason: '다툼을 줄이는 대화법 책이 잘 어울릴 것.' }
      }
    },

    /* 8) 연인 깊은 궁합 — 가장 약한 케미 지표 (couple.js affWeak) — 신규 상품 대기(현재 미노출) */
    couple: {
      sub: 'couple', name: '연인 깊은 궁합',
      keys: {
        flutter: { el: '화', tag: '설렘 보완 · 연애 케미', item: null,
          keyword: '데이트 질문 카드 · 캔들 · 커플 선물',
          title: '설렘을 한 박자 올리는 소품',
          lead: '네 지표 가운데 설렘이 가장 약하오. 손에 닿는 설렘부터 다시 쌓아 보시오.',
          reason: '데이트 질문 카드나 캔들처럼 둘 사이의 설렘을 돋우는 선물이 잘 어울릴 것.' },
        talk: { el: '목', tag: '대화 보완 · 연애 케미', item: null,
          keyword: '대화 주제 카드 · 보드게임 · 커플 다이어리',
          title: '대화를 다시 잇는 소품',
          lead: '네 지표 가운데 대화가 가장 약하오. 함께 이야기할 거리를 곁에 두시오.',
          reason: '대화 주제 카드·보드게임처럼 말문을 트여 주는 상품이 잘 어울릴 것.' },
        real: { el: '토', tag: '현실 보완 · 연애 케미', item: null,
          keyword: '가계부 · 플래너 · 정리용품',
          title: '현실을 함께 챙기는 소품',
          lead: '네 지표 가운데 현실 케미가 가장 약하오. 밥 한 끼, 살림 하나를 같이 챙기는 일부터 맞춰 보시오.',
          reason: '가계부·플래너 같은 살림 정리용품이 잘 어울릴 것.' },
        trust: { el: '금', tag: '신뢰 보완 · 연애 케미', item: null,
          keyword: '커플 다이어리 · 약속 캘린더 · 커플링',
          title: '시간을 지키며 신뢰를 쌓는 소품',
          lead: '네 지표 가운데 신뢰가 가장 약하오. 약속한 시간은 꼭 지키는 습관부터 빚어 보시오.',
          reason: '약속을 적어 두고 지키는 커플 다이어리·캘린더가 잘 어울릴 것.' }
      }
    },

    /* 9) 조선 타로 한 장 — 선택한 갈래(res.cat.id) (tarot.js) — 신규 상품 대기(현재 미노출) */
    tarot: {
      sub: 'tarot', name: '조선 타로 한 장',
      keys: {
        today: { el: '화', tag: '오늘 전체 · 타로', item: null,
          keyword: '데스크 캘린더 · 오늘의 노트 · 미니 액자',
          title: '오늘 전체의 흐름을 담아 두는 소품',
          lead: '오늘 하루의 전체를 물은 한 장이오. 오늘의 할 일과 마음을 담아 둘 물건 하나를 곁에 두시오.',
          reason: '하루를 적어 두는 데스크 캘린더·노트가 잘 어울릴 것.' },
        love: { el: '화', tag: '연애·인연 · 타로', item: null,
          keyword: '데이트 질문 카드 · 커플 선물 · 캔들',
          title: '연애·인연의 온기를 더하는 소품',
          lead: '연애와 인연을 물은 한 장이오. 마음이 닿을 자리에 온기를 하나 더해 보시오.',
          reason: '데이트 질문 카드·캔들 같은 연애 선물이 잘 어울릴 것.' },
        work: { el: '금', tag: '일·공부 · 타로', item: null,
          keyword: '플래너 · 집중 타이머 · 파일 정리용품',
          title: '일·공부의 힘을 채우는 소품',
          lead: '일과 공부를 물은 한 장이오. 멈춘 것들을 다시 움직이게 할 물건 하나를 챙기시오.',
          reason: '일과 공부를 정리하는 플래너·파일 정리용품이 잘 어울릴 것.' },
        money: { el: '목', tag: '재물 · 타로', item: null,
          keyword: '가계부 · 명함지갑 · 용돈기입장',
          title: '재물의 흐름을 적어 보는 소품',
          lead: '재물을 물은 한 장이오. 들어오고 나가는 돈을 적어야 흐름이 보이오.',
          reason: '가계부나 명함지갑처럼 재물을 챙기는 상품이 잘 어울릴 것.' }
      }
    },

    /* 10) 서양 출생 차트 — 4원소 중 가장 적은 원소 (astro.js affEl)
     *   사이트 안내대로 서양 4원소를 동양 오행에 견줌: 불=화 · 흙=토 · 공기=목 · 물=수 */
    astro: {
      sub: 'astro', name: '서양 출생 차트',
      keys: {
        불: { el: '불', tag: '불의 원소 보완 · 4원소', item: 'hwa',
          title: '비어 있는 불(火) 원소를 채우는 소품',
          lead: '차트에 불의 원소가 가장 적으니, 은은한 불빛으로 열정의 불씨를 지펴 보시오.',
          reason: '달 모양 감성 무드등. 어두운 저녁 방에 빛 하나를 더하면 마음의 온도가 오르오.' },
        흙: { el: '흙', tag: '흙의 원소 보완 · 4원소', item: 'to',
          title: '비어 있는 흙(土) 원소를 채우는 소품',
          lead: '차트에 흙의 원소가 가장 적으니, 손에 닿는 그릇의 기운으로 뿌리를 다져 보시오.',
          reason: '흙으로 빚은 도자기 머그컵 525ml. 매일 한 잔을 오래 붙드는 일부터 꾸준함의 기운을 쌓으시오.' },
        공기: { el: '공기', tag: '공기의 원소 보완 · 4원소', item: 'mok',
          title: '비어 있는 공기(風) 원소를 채우는 소품',
          lead: '차트에 공기의 원소가 가장 적으니, 방의 공기를 바꿔 주는 향으로 생각의 숨통을 틔우시오.',
          reason: '편백 향 오브제 디퓨저 4개. 방 안의 공기를 나무 향으로 바꾸면 머리가 한결 맑아지오.' },
        물: { el: '물', tag: '물의 원소 보완 · 4원소', item: 'su',
          title: '비어 있는 물(水) 원소를 채우는 소품',
          lead: '차트에 물의 원소가 가장 적으니, 마시고 간직하는 물의 기운을 곁에 두시오.',
          reason: '이중진공 스테인리스 텀블러. 차가운 물도 오래 간직해, 물의 기운을 하루 내내 머금기 좋소.' }
      }
    },

    /* 11) 별자리 오늘 — 별자리 4원소(sign.el) (zodiac.js) — 불=화 · 흙=토 · 공기=목 · 물=수 */
    zodiac: {
      sub: 'zodiac', name: '별자리 오늘',
      keys: {
        불: { el: '불', tag: '불의 별자리 · 오늘', item: 'hwa',
          title: '불의 별자리 — 은은한 불빛을 곁에 두는 소품',
          lead: '불의 별자리는 열정과 시작의 힘이 앞서오. 저녁의 불빛 하나면 그 기운이 더 잘 돌지니.',
          reason: '달 모양 감성 무드등. 어두운 방에 빛 하나를 더해, 시작하는 힘을 은은하게 채우시오.' },
        흙: { el: '흙', tag: '흙의 별자리 · 오늘', item: 'to',
          title: '흙의 별자리 — 손에 닿는 그릇을 곁에 두는 소품',
          lead: '흙의 별자리는 현실감각과 꾸준함이 강하오. 매일 쓰는 그릇 하나부터 단단히 챙기시오.',
          reason: '흙으로 빚은 도자기 머그컵 525ml. 매일의 차 한 잔을 오래 붙드는 데서 꾸준함이 자라오.' },
        공기: { el: '공기', tag: '공기의 별자리 · 오늘', item: 'mok',
          title: '공기의 별자리 — 방의 공기를 바꿔 주는 소품',
          lead: '공기의 별자리는 생각과 말이 샘솟는 기운이오. 방의 공기를 나무 향으로 바꾸며 머리를 맑히시오.',
          reason: '편백 향 오브제 디퓨저 4개. 방 한쪽에 두고 깊게 숨을 쉬면 생각이 한결 맑아지오.' },
        물: { el: '물', tag: '물의 별자리 · 오늘', item: 'su',
          title: '물의 별자리 — 물 한 모금을 오래 간직하는 소품',
          lead: '물의 별자리는 감정과 상상이 깊은 기운이오. 물을 자주 챙겨 마시며 마음을 가라앉히시오.',
          reason: '이중진공 스테인리스 텀블러. 차가운 물도 따뜻한 차도 오래 간직해, 하루 내내 물의 기운을 곁에 두오.' }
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
    var plus = /원대/.test(p);
    var num = String(p).replace(/원대?/, '');
    if (lang === 'en') return '₩' + num + (plus ? '+' : '');
    if (lang === 'ja') return num + 'ウォン' + (plus ? '〜' : '');
    return num + ' 韩元' + (plus ? '起' : '');
  }

  /* 결과키로 슬롯 꺼내기 — 없는 키면 페이지 기본 키 → 없으면 null */
  function slotOf(page, key) {
    var P = PAGES[page];
    if (!P) return null;
    var k = (key != null && P.keys[key]) ? key : FALLBACK_KEY[page];
    if (!P.keys[k]) return null;
    var slot = P.keys[k];
    return { page: page, P: P, key: k, slot: slot, item: slot.item ? ITEMS[slot.item] : null };
  }

  /* 지금 링크를 걸 수 있는 키인지 (오행 계열 · 상품 있음) */
  function hasItem(page, key) {
    var s = slotOf(page, key);
    return !!(s && s.item);
  }

  function html(page, key, opts) {
    opts = opts || {};
    var s = slotOf(page, key);
    /* 딱 맞는 상품이 없는 키는 아무것도 그리지 않는다 — 억지 링크 금지 */
    if (!s || !s.item) return '';
    var P = s.P, slot = s.slot, it = s.item, k = s.key;
    var lang = curLang();
    var prefix = 'aff.' + page + '.' + (k === '木' ? 'mok' : k === '土' ? 'to' : k === '金' ? 'geum' : k === '水' ? 'su' : k);
    var title = tr(prefix + '.title', slot.title);
    var lead = tr(prefix + '.lead', slot.lead);
    var reason = tr(prefix + '.reason', slot.reason);
    var name = tr('aff.item.' + slot.item + '.name', it.name);
    var alt = tr('aff.item.' + slot.item + '.alt', it.alt || it.name);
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
    var thumb = it.img
      ? '<div class="aff-card__thumb"><img src="' + esc(it.img) + '" alt="' + esc(alt) + '" width="96" height="96" loading="lazy" decoding="async"></div>'
      : '<div class="aff-card__seal" aria-hidden="true"><b>' + esc(hanja) + '</b><small>' + esc(el) + '</small></div>';

    return '<section class="aff" data-page="' + esc(page) + '" data-key="' + esc(k) + '" data-el="' + esc(el) + '" data-item="' + esc(slot.item) + '" aria-label="' + esc(aria) + '">' +
      '<p class="aff__ad">' + esc(tr('aff.ad', '[광고] · 쿠팡 파트너스')) + '</p>' +
      '<h3 class="aff__title">' + esc(title) + '</h3>' +
      '<p class="aff__lead">' + esc(lead) + '</p>' +
      '<article class="aff-card">' +
        thumb +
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

  window.SAJU_AFF = { html: html, items: ITEMS, pages: PAGES, slotOf: slotOf, hasItem: hasItem, bind: bind };
})();

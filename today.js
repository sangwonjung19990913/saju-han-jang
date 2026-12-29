/* 사주 한 장 — 오늘의 흐름 (today.html)
   * 계산: vendor/lunar.js (lunar-javascript 1.7.9, MIT)
   *   - 오늘(KST)의 년·월·일 간지를 만세력으로 뽑고, 내 사주 일간·일지와 맞대어
   *     십신 · 오행 상생상극 · 일지 육합/삼합/충을 판별한다.
   *   - 총운 점수와 문장은 '내 일주 + 오늘 날짜(KST)'로 만든 결정론적 씨앗에서 나온다.
   *     같은 날 같은 사주는 새로고침해도 같은 풀이, 날짜(한국 시간 자정)가 바뀌면 갱신.
   * 서버 전송·쿠키·추적 없음. 입력값은 주소 쿼리에만 담긴다.
   * 풀이 문장은 모두 창작한 오락·참고용이며 실제 통계·후기는 없다. */
(function () {
  'use strict';

  var F = window.Fortune;
  var esc = F.esc, pad2 = F.pad2, pick = F.pick;

  /* ============================================================
     상수 · 매핑
     ============================================================ */
  var WX = ['목', '화', '토', '금', '수'];
  var WX_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
  var WX_COLOR = { 목: '#2f9587', 화: '#cf4b34', 토: '#b07a3c', 금: '#7e8794', 수: '#2f4f9e' };
  var GAN_WX = { 甲: '목', 乙: '목', 丙: '화', 丁: '화', 戊: '토', 己: '토', 庚: '금', 辛: '금', 壬: '수', 癸: '수' };
  var ZHI_WX = { 子: '수', 丑: '토', 寅: '목', 卯: '목', 辰: '토', 巳: '화', 午: '화', 未: '토', 申: '금', 酉: '금', 戌: '토', 亥: '수' };
  var GAN_KO = { 甲: '갑', 乙: '을', 丙: '병', 丁: '정', 戊: '무', 己: '기', 庚: '경', 辛: '신', 壬: '임', 癸: '계' };
  var ZHI_KO = { 子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사', 午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해' };
  var ZHI_ORDER = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var GENERATES = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' }; // 내가 낳는 기운
  var CONTROLS = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };  // 내가 다스리는 기운
  var HELP_EL = { 목: '수', 화: '목', 토: '화', 금: '토', 수: '금' };   // 나를 낳아 주는 기운(인성)

  var SHISHEN_GROUP = {
    '比肩': '비겁', '劫财': '비겁', '食神': '식상', '伤官': '식상', '偏财': '재성', '正财': '재성',
    '七杀': '관성', '正官': '관성', '偏印': '인성', '正印': '인성'
  };
  var GROUP_COLOR = { 비겁: '#2f4f9e', 식상: '#2f9587', 재성: '#a97f34', 관성: '#b93a2b', 인성: '#6d4b9e' };
  var SS_INFO = {
    '比肩': { ko: '비견', hanja: '比肩', line: '나와 어깨를 나란히 하는 기운이오. 내 페이스대로 밀고 나가기 좋으나 고집은 한 줌 덜어 내시오.' },
    '劫财': { ko: '겁재', hanja: '劫財', line: '사람과 재물이 다투듯 오가는 기운이오. 지출과 약속을 한 번 더 살피고 탐내지 마시오.' },
    '食神': { ko: '식신', hanja: '食神', line: '먹고 베푸는 복이 따르는 기운이오. 좋아하는 일에 손을 대면 그대로 재주가 되오.' },
    '伤官': { ko: '상관', hanja: '傷官', line: '재주와 말이 앞서는 기운이오. 날카로움을 다스리면 오늘의 말이 빛이 되오.' },
    '偏财': { ko: '편재', hanja: '偏財', line: '뜻밖의 재물이 흘러 들어오는 기운이오. 손이 빠른 만큼 주머니도 단단히 묶으시오.' },
    '正财': { ko: '정재', hanja: '正財', line: '정성껏 일한 만큼 차곡차곡 쌓이는 기운이오. 성실함이 곧 오늘의 재산이 되오.' },
    '七杀': { ko: '칠살', hanja: '七殺', line: '무거운 압박이 오나 그 안에서 단단해지는 기운이오. 무리하지 말고 버티면 벼려지오.' },
    '正官': { ko: '정관', hanja: '正官', line: '자리와 이름, 책임이 따르는 기운이오. 격식과 약속을 지키면 사람들이 따르오.' },
    '偏印': { ko: '편인', hanja: '偏印', line: '남다른 눈과 직관이 열리는 기운이오. 생각이 깊어지니 손이 늦지 않게 하시오.' },
    '正印': { ko: '정인', hanja: '正印', line: '배움과 돌봄이 나를 받쳐 주는 기운이오. 앉아서 익히는 만큼 복이 쌓이오.' }
  };

  function isYang(g) { return '甲丙戊庚壬'.indexOf(g) !== -1; }
  function shiShen(dayGan, otherGan) {
    var DE = GAN_WX[dayGan], OE = GAN_WX[otherGan];
    if (!DE || !OE) return '';
    var same = isYang(dayGan) === isYang(otherGan);
    if (DE === OE) return same ? '比肩' : '劫财';
    if (GENERATES[DE] === OE) return same ? '食神' : '伤官';
    if (CONTROLS[DE] === OE) return same ? '偏财' : '正财';
    if (CONTROLS[OE] === DE) return same ? '七杀' : '正官';
    if (GENERATES[OE] === DE) return same ? '偏印' : '正印';
    return '';
  }

  /* 지지 관계 — 육합 · 삼합 · 충 · 동일 · 평온 */
  var CHUNG = { 子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅', 卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳' };
  var YUKHAP = { 子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯', 辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午' };
  var SAMHAP = [
    { zhi: ['申', '子', '辰'], name: '申子辰', el: '수' },
    { zhi: ['寅', '午', '戌'], name: '寅午戌', el: '화' },
    { zhi: ['巳', '酉', '丑'], name: '巳酉丑', el: '금' },
    { zhi: ['亥', '卯', '未'], name: '亥卯未', el: '목' }
  ];
  function zhiRelation(a, b) {
    if (!a || !b) return { type: '평온', label: '평온', tone: 0, color: '#6a5c44', desc: '' };
    if (a === b) {
      return {
        type: '동일', label: '같은 지지', tone: 0, color: '#a97f34',
        desc: '같은 지지가 겹쳤소. 기운이 두 겹이 되어 힘은 세나 한 곳에 몰리기 쉬우니, 고집을 내려놓고 한 발 물러서시오.'
      };
    }
    if (CHUNG[a] === b) {
      return {
        type: '충', label: '충(沖)', tone: -1, color: '#b93a2b',
        desc: '두 지지가 정면으로 부딪히는 충이오. 일이 흔들리기 쉬우니 큰 결정과 말다툼을 한 박자 늦추시오.'
      };
    }
    if (YUKHAP[a] === b) {
      return {
        type: '육합', label: '육합(六合)', tone: 1, color: '#2f9587',
        desc: '두 지지가 서로 끌어안는 육합이오. 사람과 일이 부드럽게 이어지고 합의와 인연이 잘 이루어지오.'
      };
    }
    for (var i = 0; i < SAMHAP.length; i++) {
      if (SAMHAP[i].zhi.indexOf(a) !== -1 && SAMHAP[i].zhi.indexOf(b) !== -1) {
        return {
          type: '삼합', label: '삼합(三合) · ' + SAMHAP[i].name, tone: 1, color: '#2f4f9e',
          desc: '두 지지가 ' + SAMHAP[i].name + ' 삼합의 한 식구요. 같은 기운이 모여 일이 커지고 뜻밖의 도움이 따르오.'
        };
      }
    }
    return {
      type: '평온', label: '평온', tone: 0, color: '#6a5c44',
      desc: '두 지지가 서로 다투지도, 끌어당기지도 않는 평온한 사이요. 오늘의 흐름은 내 손끝에 달렸소.'
    };
  }

  /* 오행 관계 — 오늘의 기운이 내 일간에게 어떤 결인가 */
  function wxRelation(myEl, otherEl) {
    if (myEl === otherEl) {
      return {
        key: 'same', label: myEl + WX_HANJA[myEl] + ' · 같은 기운(비화)', color: '#a97f34',
        text: '오늘의 ' + otherEl + ' 기운은 나와 같은 기운이오. 힘이 오르나 고집이 앞서기 쉬우니 한 발 양보하시오.'
      };
    }
    var pair = myEl + WX_HANJA[myEl] + ' · ' + otherEl + WX_HANJA[otherEl];
    if (GENERATES[otherEl] === myEl) {
      return {
        key: 'in', label: otherEl + '生' + myEl + ' · 나를 낳는 기운(인성)', color: '#6d4b9e',
        text: '오늘의 ' + otherEl + ' 기운이 나를 낳아 주오. 누군가의 도움과 배움이 따르는 날이오.'
      };
    }
    if (GENERATES[myEl] === otherEl) {
      return {
        key: 'out', label: myEl + '生' + otherEl + ' · 내가 낳는 기운(식상)', color: '#2f9587',
        text: '내가 오늘의 ' + otherEl + ' 기운을 낳아 주오. 기운이 밖으로 흐르니 표현하고 나누기 좋소.'
      };
    }
    if (CONTROLS[myEl] === otherEl) {
      return {
        key: 'jae', label: myEl + '剋' + otherEl + ' · 내가 다스리는 기운(재성)', color: '#a97f34',
        text: '내가 오늘의 ' + otherEl + ' 기운을 다스리오. 재물과 결실이 따르나 욕심은 한 줌 덜어 내시오.'
      };
    }
    return {
      key: 'gwan', label: otherEl + '剋' + myEl + ' · 나를 누르는 기운(관성)', color: '#b93a2b',
      text: '오늘의 ' + otherEl + ' 기운이 나를 누르오. 책임과 규율이 따르니 몸과 마음을 단단히 가지시오.'
    };
  }
  function elGenerating(el) { for (var k in GENERATES) if (GENERATES[k] === el) return k; return el; }

  /* 좋은 기운(나를 낳아 주는 기운)의 시간 · 방향 · 색 */
  var ZHI_TIME = {
    子: { ko: '자시', hanja: '子時', range: '23~01시' }, 丑: { ko: '축시', hanja: '丑時', range: '01~03시' },
    寅: { ko: '인시', hanja: '寅時', range: '03~05시' }, 卯: { ko: '묘시', hanja: '卯時', range: '05~07시' },
    辰: { ko: '진시', hanja: '辰時', range: '07~09시' }, 巳: { ko: '사시', hanja: '巳時', range: '09~11시' },
    午: { ko: '오시', hanja: '午時', range: '11~13시' }, 未: { ko: '미시', hanja: '未時', range: '13~15시' },
    申: { ko: '신시', hanja: '申時', range: '15~17시' }, 酉: { ko: '유시', hanja: '酉時', range: '17~19시' },
    戌: { ko: '술시', hanja: '戌時', range: '19~21시' }, 亥: { ko: '해시', hanja: '亥時', range: '21~23시' }
  };
  var EL_DIR = { 목: '동쪽', 화: '남쪽', 토: '남서쪽', 금: '서쪽', 수: '북쪽' };
  var EL_COLOR = {
    목: { name: '청록빛', hex: '#2f9587' }, 화: { name: '단청 붉은빛', hex: '#cf4b34' },
    토: { name: '한지 황금빛', hex: '#c9a04b' }, 금: { name: '은빛', hex: '#aab4c4' }, 수: { name: '쪽빛', hex: '#2f4f9e' }
  };

  /* ============================================================
     오늘의 운세 문장 (원문 창작 · 하오체)
     ============================================================ */
  var KEYWORDS = {
    5: ['대길(大吉)의 날', '일진이 활짝 돕는 날', '문이 활짝 열리는 날'],
    4: ['순풍에 돛 단 날', '기운이 곱게 트이는 날', '귀인이 따르는 날', '빛이 머무는 날'],
    3: ['잔잔히 흐르는 날', '한 걸음씩 가는 날', '균형을 지키는 날', '고요히 익는 날'],
    2: ['숨을 고르는 날', '한 박자 쉬어 가는 날', '조심이 복이 되는 날'],
    1: ['쉬어 가는 날', '내일을 기다리는 날', '말과 몸을 아끼는 날']
  };

  var MASCOT_LINES = {
    5: [
      '오늘 일진이 내 편이라네. 마음먹은 일 하나를 그대로 밀어붙여도 좋은 날이오.',
      '기운이 크게 트이는 날이오. 웃는 얼굴로 문을 열면 복이 먼저 들어오리다.'
    ],
    4: [
      '오늘의 기운이 곱게 흐르오. 조금만 더 나서면 좋은 소식이 따라오리다.',
      '순한 일진을 만났으니 작은 기회를 놓치지 마시오. 오늘의 한 걸음이 내일을 이끌 것이오.'
    ],
    3: [
      '잔잔한 물결 같은 날이오. 서두르지 않으면 제 길로 흘러가리다.',
      '큰 오르내림은 없으나 곁을 살피면 작은 복이 숨어 있소. 차분히 가시오.'
    ],
    2: [
      '오늘은 바람이 조금 거스르오. 말과 지갑을 아끼면 탈 없이 지나가리다.',
      '일진이 곱지 않으니 나서기보다 쉬어 가는 편이 이롭소. 내일이 더 밝으리다.'
    ],
    1: [
      '오늘 일진은 무겁소. 큰일은 내일로 미루고 몸과 마음을 돌보는 것만으로 족하오.',
      '기운이 가리었소. 무리하지 말고 일찍 쉬는 것이 내일의 복을 부르오.'
    ]
  };

  var CATS = [
    {
      id: 'money', label: '재물', hanja: '財',
      heads: {
        good: ['트이는 물꼬', '작게 써서 크게 남기기', '뜻밖의 횡재'],
        mid: ['셈을 맞추는 날', '고만고만한 살림', '작은 장부의 힘'],
        low: ['닫아 둘 지갑', '지출을 적어 두기', '욕심을 한 줌 덜기']
      },
      texts: {
        good: [
          '들어오는 물꼬가 트이는 날이오. 미뤄 둔 수입이나 거래를 확인해 보시오.',
          '작은 지출이 큰 이익으로 돌아오는 날이오. 쓸 곳을 아는 만큼 모이오.',
          '뜻밖의 소소한 횡재가 있소. 다만 욕심을 한 줌 덜면 복이 오래 남소.'
        ],
        mid: [
          '새로 벌이기보다 셈을 맞추기 좋은 날이오. 장부를 한 번 들여다보시오.',
          '수입과 지출이 고만고만하오. 작은 약속 하나만 정리해 두어도 든든하오.',
          '큰 손보다 작은 살림이 이로운 날이오. 필요한 것과 원하는 것을 나누어 보시오.'
        ],
        low: [
          '지갑이 헐거운 날이오. 충동구매와 큰 계약은 하루 미루시오.',
          '남의 부탁에 돈을 보태기보다 내 살림의 눈금을 먼저 지키시오.',
          '들뜬 씀씀이가 발목을 잡소. 오늘은 지출을 적어 두는 것만으로 족하오.'
        ]
      }
    },
    {
      id: 'love', label: '애정', hanja: '緣',
      heads: {
        good: ['먼저 건넨 온기', '마음이 닿는 날', '한 마디의 다정함'],
        mid: ['듣는 쪽이 이기는 날', '안부 한 줄의 힘', '고요한 온도'],
        low: ['한 박자 쉬어 말하기', '기대를 낮추는 지혜', '가만히 곁을 지키기']
      },
      texts: {
        good: [
          '곁의 사람에게 먼저 웃어 주시오. 오늘은 그 작은 온기가 그대로 되돌아오오.',
          '마음에 둔 이가 있다면 한 마디 건네기 좋은 날이오. 길게 말하지 않아도 통하오.',
          '오랜 만남이 새로워지는 날이오. 고마웠던 일 하나를 입 밖에 꺼내 보시오.'
        ],
        mid: [
          '서두르기보다 듣는 쪽이 이롭소. 상대의 말끝을 한 번 더 들어 주시오.',
          '평소와 다름없는 하루요. 다만 안부 한 줄이 관계의 온도를 지켜 주오.',
          '오해는 작게, 설명은 짧게. 오늘은 그 눈금만 지키면 흐름이 고요하오.'
        ],
        low: [
          '말이 앞서면 마음이 멀어지오. 오늘은 한 박자 쉬었다 말하시오.',
          '기대를 크게 걸지 마시오. 상대의 사정을 한 번 더 헤아리면 다툼을 피하오.',
          '지난 일을 다시 꺼내기 좋지 않소. 오늘은 가만히 곁을 지키는 편이 낫소.'
        ]
      }
    },
    {
      id: 'work', label: '일 · 학업', hanja: '業',
      heads: {
        good: ['손끝이 풀리는 날', '맑게 트이는 생각', '오래 가는 집중'],
        mid: ['순서대로 적어 두기', '결을 다듬는 날', '조용히 쌓이는 배움'],
        low: ['한 가지 일만 골라 끝내기', '서두르면 꼬이는 날', '약속을 한 번 더 확인']
      },
      texts: {
        good: [
          '손끝이 풀리는 날이오. 미뤄 둔 일 하나를 마무리하면 기세가 붙소.',
          '생각이 맑게 트이오. 발표나 제안처럼 남 앞에 서는 자리에 좋은 날이오.',
          '집중이 오래가는 날이오. 어려운 문제일수록 먼저 손을 대 보시오.'
        ],
        mid: [
          '평소의 걸음이면 충분한 날이오. 해야 할 일을 순서대로 적어 두시오.',
          '일의 속도보다 결을 다듬기 좋은 날이오. 틀린 곳을 고치면 내일이 가벼워지오.',
          '배움이 조용히 쌓이는 날이오. 짧게라도 책장을 넘기거나 복습을 하시오.'
        ],
        low: [
          '일이 꼬이기 쉬우니 중요한 결정은 미루시오. 서두르면 고칠 것이 늘오.',
          '집중이 흩어지는 날이오. 한 가지 일만 골라 짧게 끝내고 쉬시오.',
          '윗사람이나 동료와의 약속을 한 번 더 확인하시오. 작은 착오가 크게 번지오.'
        ]
      }
    },
    {
      id: 'caution', label: '조심할 점', hanja: '慎',
      heads: {
        good: ['가벼운 주의 하나', '서두름만 피하면', '탈 없이 지나가는 날'],
        mid: ['한 박자 쉬어 가기', '말과 지갑을 아끼기', '서두르면 꺼지는 날'],
        low: ['말과 몸을 아끼기', '큰일은 내일로', '고요히 지켜 내기']
      },
      texts: {
        good: [
          '큰 탈은 없으나 말이 앞서지 않게 한 번만 입을 다무시오.',
          '일정이 겹치면 하나만 미루시오. 그 밖에는 부딪힐 것이 없소.',
          '이른 귀가길이나 낯선 약속만 피하면 탈 없이 지나가오.'
        ],
        mid: [
          '말을 한 번 더 곱씹고 보내시오. 작은 오해가 커지기 쉬운 날이오.',
          '갈림길에서는 서둘러 정하지 말고 하룻밤 묵혀 두시오.',
          '잃어버림과 약속 착오를 조심하시오. 나가기 전에 주머니를 한 번 더 살피시오.'
        ],
        low: [
          '바람이 세니 나서는 일을 줄이고 말과 몸을 아끼시오. 오늘은 지키는 것이 이롭소.',
          '중요한 결정과 큰 지출은 내일로 미루시오. 밤길과 낯선 자리도 피하시오.',
          '감정이 앞서면 일이 꼬이오. 오늘은 응답을 짧게 하고 일찍 쉬시오.'
        ]
      }
    }
  ];

  function clampScore(n) { return Math.max(1, Math.min(5, n)); }
  function starsOf(n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }

  /* ============================================================
     입력 검증 · 계산
     ============================================================ */
  function validateInput(o) {
    if (o.calendar === 'solar') {
      if (!(o.y >= 1900 && o.y <= 2100)) return '태어난 날을 1900년부터 2100년 사이로 골라 주세요.';
      var dim = new Date(o.y, o.m, 0).getDate();
      if (!(o.m >= 1 && o.m <= 12) || !(o.d >= 1 && o.d <= dim)) return '달력에 없는 날짜예요. 태어난 날을 다시 확인해 주세요.';
    } else {
      if (!(o.y >= 1900 && o.y <= 2100)) return '음력은 1900년부터 2100년 사이로 골라 주세요.';
      if (!(o.m >= 1 && o.m <= 12)) return '음력 달을 다시 골라 주세요.';
      try {
        var ly = LunarYear.fromYear(o.y);
        var lm = ly.getMonth(o.leap ? -o.m : o.m);
        if (!lm) {
          if (o.leap) {
            var leapM = ly.getLeapMonth();
            if (leapM === 0) return o.y + '년은 윤달이 없는 해예요. ‘윤달이에요’ 체크를 풀어 주세요.';
            return o.y + '년의 윤달은 윤' + leapM + '월이에요. 달을 다시 골라 주세요.';
          }
          return '음력 ' + o.y + '년에는 ' + o.m + '월이 없어요. 달을 다시 골라 주세요.';
        }
        var days = lm.getDayCount();
        if (o.d < 1) return '음력 날짜를 다시 골라 주세요.';
        if (o.d > days) return '음력 ' + o.y + '년 ' + (o.leap ? '윤' : '') + o.m + '월은 ' + days + '일까지예요. 날짜를 다시 골라 주세요.';
      } catch (e) {
        return '음력 날짜를 확인하지 못했어요. 날짜를 다시 골라 주세요.';
      }
    }
    if (o.hour !== null && o.hour !== undefined && !(o.hour >= 0 && o.hour <= 23)) return '태어난 시각을 다시 골라 주세요.';
    return null;
  }

  function dateOf(y, m, d) {
    var wk = ['일', '월', '화', '수', '목', '금', '토'][new Date(y, m - 1, d).getDay()];
    return { y: y, m: m, d: d, weekday: wk, dateStr: y + '-' + pad2(m) + '-' + pad2(d), label: y + '년 ' + m + '월 ' + d + '일 (' + wk + ')' };
  }

  function buildPillarRow(gan, zhi, myGan, myGanEl, myZhi) {
    var gz = gan + zhi, ko = GAN_KO[gan] + ZHI_KO[zhi];
    var ssKey = shiShen(myGan, gan);
    var info = SS_INFO[ssKey] || { ko: '', hanja: '', line: '' };
    var group = SHISHEN_GROUP[ssKey] || '';
    var zr = zhiRelation(myZhi, zhi);
    var wr = wxRelation(myGanEl, GAN_WX[gan]);
    return {
      gz: gz, ko: ko, gan: gan, zhi: zhi,
      ganEl: GAN_WX[gan], zhiEl: ZHI_WX[zhi],
      ssKey: ssKey, ssKo: info.ko, ssHanja: info.hanja, ssGroup: group, ssLine: info.line,
      ssColor: GROUP_COLOR[group] || '#6a5c44',
      zhiRel: zr, wxRel: wr
    };
  }

  function calc(o, date) {
    var day = date || F.kstToday();
    var hourUnknown = (o.hour === null || o.hour === undefined);
    var hCalc = hourUnknown ? 12 : o.hour;

    /* 내 사주: 일간 · 일지 (일주) */
    var lunar, solar;
    if (o.calendar === 'lunar') {
      lunar = Lunar.fromYmdHms(o.y, o.leap ? -o.m : o.m, o.d, hCalc, 0, 0);
      solar = lunar.getSolar();
    } else {
      solar = Solar.fromYmdHms(o.y, o.m, o.d, hCalc, 0, 0);
      lunar = solar.getLunar();
    }
    var ec = lunar.getEightChar();
    var myGan = ec.getDayGan(), myZhi = ec.getDayZhi(), myGz = myGan + myZhi;
    var myGanEl = GAN_WX[myGan], myZhiEl = ZHI_WX[myZhi];
    var my = {
      gan: myGan, zhi: myZhi, gz: myGz, ko: GAN_KO[myGan] + ZHI_KO[myZhi],
      ganEl: myGanEl, zhiEl: myZhiEl
    };

    /* 오늘(KST)의 년·월·일 간지 — 정오 기준(자시 경계 혼선을 피한다) */
    var tl = Solar.fromYmdHms(day.y, day.m, day.d, 12, 0, 0).getLunar();
    var yGz = tl.getYearInGanZhiExact(), mGz = tl.getMonthInGanZhiExact(), dGz = tl.getDayInGanZhiExact();
    var yearRow = buildPillarRow(yGz.charAt(0), yGz.charAt(1), myGan, myGanEl, myZhi);
    var monthRow = buildPillarRow(mGz.charAt(0), mGz.charAt(1), myGan, myGanEl, myZhi);
    var dayRow = buildPillarRow(dGz.charAt(0), dGz.charAt(1), myGan, myGanEl, myZhi);
    yearRow.label = '년주'; monthRow.label = '월주'; dayRow.label = '일주';

    /* 총운 점수 — 결정론적 씨앗 + 일지 관계(합 +, 충 -) 보정 */
    var seed = 'saju-today|' + myGz + '|' + day.dateStr;
    var rng0 = F.makeRng(seed + '|score');
    var r = rng0();
    var base = r < 0.06 ? 1 : r < 0.18 ? 2 : r < 0.48 ? 3 : r < 0.82 ? 4 : 5;
    var extraTone = 0;
    [yearRow.zhiRel, monthRow.zhiRel].forEach(function (zr) { if (zr.tone) extraTone += zr.tone * 0.5; });
    if (extraTone > 1) extraTone = 1;
    if (extraTone < -1) extraTone = -1;
    var tone = dayRow.zhiRel.tone + extraTone;
    var score = clampScore(base + (tone >= 1 ? 1 : tone <= -1 ? -1 : 0));

    var rng = F.makeRng(seed + '|detail');
    var keyword = pick(rng, KEYWORDS[score]);
    var mascotLine = pick(rng, MASCOT_LINES[score]);

    var cats = CATS.map(function (c) {
      var delta = Math.floor(rng() * 3) - 1;
      var sub = clampScore(score + delta);
      var tier = sub >= 4 ? 'good' : sub === 3 ? 'mid' : 'low';
      return {
        id: c.id, label: c.label, hanja: c.hanja, score: sub, tier: tier,
        head: pick(rng, c.heads[tier]), text: pick(rng, c.texts[tier])
      };
    });

    /* 좋은 기운 — 나를 낳아 주는 기운(인성)의 시간 · 방향 · 색 */
    var helpEl = HELP_EL[myGanEl] || myGanEl;
    var timeCands = ZHI_ORDER.filter(function (z) { return ZHI_WX[z] === helpEl; });
    var timeZhi = pick(rng, timeCands);
    var lucky = {
      helpEl: helpEl, helpHanja: WX_HANJA[helpEl], helpColor: WX_COLOR[helpEl],
      time: ZHI_TIME[timeZhi], timeZhi: timeZhi,
      dir: EL_DIR[helpEl], color: EL_COLOR[helpEl]
    };

    var rel = {
      day: dayRow,
      ss: { key: dayRow.ssKey, ko: dayRow.ssKo, hanja: dayRow.ssHanja, group: dayRow.ssGroup, color: dayRow.ssColor, line: dayRow.ssLine },
      wx: dayRow.wxRel,
      zhi: dayRow.zhiRel
    };

    return {
      o: o, name: (o.name || '').trim(), hourUnknown: hourUnknown,
      my: my, year: yearRow, month: monthRow, today: dayRow, pillars: [yearRow, monthRow, dayRow],
      rel: rel, score: score, keyword: keyword, mascotLine: mascotLine, cats: cats, lucky: lucky,
      date: day, seed: seed
    };
  }

  /* ============================================================
     결과 HTML
     ============================================================ */
  function glyphHtml(ch, isGan, el) {
    return '<span class="td-glyph" style="--wx:' + WX_COLOR[el] + '">' +
      '<b>' + esc(ch) + '</b>' +
      '<small>' + esc((isGan ? GAN_KO[ch] : ZHI_KO[ch]) + ' · ' + el + ' ' + WX_HANJA[el]) + '</small>' +
      '</span>';
  }
  function duoHtml(res) {
    var my = res.my, t = res.today;
    return '<div class="td-duo reveal" style="--i:1">' +
      '<div class="td-duo__side">' +
        '<span class="td-duo__label">내 일주</span>' +
        '<div class="td-glyphs">' + glyphHtml(my.gan, true, my.ganEl) + glyphHtml(my.zhi, false, my.zhiEl) + '</div>' +
        '<span class="td-duo__ko">' + esc(my.ko) + ' · 일간 ' + esc(GAN_KO[my.gan] + my.ganEl) + '</span>' +
      '</div>' +
      '<span class="td-duo__vs" aria-hidden="true">對</span>' +
      '<div class="td-duo__side">' +
        '<span class="td-duo__label">오늘 일진</span>' +
        '<div class="td-glyphs">' + glyphHtml(t.gan, true, t.ganEl) + glyphHtml(t.zhi, false, t.zhiEl) + '</div>' +
        '<span class="td-duo__ko">' + esc(t.ko) + ' · 오늘의 일진</span>' +
      '</div>' +
    '</div>';
  }
  function catHtml(c, i) {
    return '<article class="td-cat reveal" style="--i:' + (4 + i) + '" aria-label="' + esc(c.label + ' ' + c.head) + '">' +
      '<div class="td-cat__top">' +
        '<span class="td-cat__label">' + esc(c.label) + '</span>' +
        '<span class="td-cat__hanja" aria-hidden="true">' + esc(c.hanja) + '</span>' +
        '<span class="td-cat__stars" role="img" aria-label="별 다섯 개 중 ' + c.score + '개">' + starsOf(c.score) + '</span>' +
        '<h4 class="td-cat__head">' + esc(c.head) + '</h4>' +
      '</div>' +
      '<p>' + esc(c.text) + '</p>' +
    '</article>';
  }
  function pillarTableHtml(res) {
    return '<div class="td-table reveal" style="--i:8" role="table" aria-label="오늘의 년주·월주·일주와 내 일간·일지의 관계">' +
      '<div class="td-table__row td-table__row--head" role="row">' +
        '<span role="columnheader">오늘 간지</span><span role="columnheader">천간 십신</span><span role="columnheader">지지 관계</span><span role="columnheader">오행</span>' +
      '</div>' +
      res.pillars.map(function (p) {
        return '<div class="td-table__row' + (p === res.today ? ' is-day' : '') + '" role="row">' +
          '<span role="cell" class="td-table__gz"><b>' + esc(p.gz) + '</b><small>' + esc(p.label + ' · ' + p.ko) + '</small></span>' +
          '<span role="cell" class="td-table__ss" style="--bc:' + p.ssColor + '">' + esc(p.ssKo + '(' + p.ssHanja + ')') + '</span>' +
          '<span role="cell" class="td-table__zr" style="--bc:' + p.zhiRel.color + '">' + esc(p.zhiRel.label) + '</span>' +
          '<span role="cell" class="td-table__wx">' + esc(p.ganEl + '·' + p.zhiEl) + '</span>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  function buildResultHtml(res) {
    var d = res.date, my = res.my, rel = res.rel;
    var todayLine = '오늘은 ' + res.year.gz + '(' + res.year.ko + ')년 · ' + res.month.gz + '(' + res.month.ko + ')월 · ' +
      res.today.gz + '(' + res.today.ko + ')일이오.';
    var nameHtml = res.name ? '<p class="result__who">' + esc(res.name) + ' 님의 오늘</p>' : '';
    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">사주 한 장 · 오늘의 흐름</p>' +
          '<span class="result__theme">오늘의 흐름</span>' +
          nameHtml +
          '<p class="td-date">' + esc(d.label) + ' · 서울 기준</p>' +
        '</header>' +

        duoHtml(res) +
        '<p class="td-gzline reveal" style="--i:1">' + esc(todayLine) + '</p>' +

        '<div class="td-badges reveal" style="--i:2">' +
          '<span class="td-badge" style="--bc:' + rel.ss.color + '">십신 · ' + esc(rel.ss.ko + '(' + rel.ss.hanja + ')') + '</span>' +
          '<span class="td-badge" style="--bc:' + rel.wx.color + '">오행 · ' + esc(rel.wx.label) + '</span>' +
          '<span class="td-badge" style="--bc:' + rel.zhi.color + '">일지 · ' + esc(rel.zhi.label) + '</span>' +
        '</div>' +
        '<div class="td-relbox reveal" style="--i:2">' +
          '<p><b>십신</b> ' + esc(rel.ss.line) + '</p>' +
          '<p><b>오행</b> ' + esc(rel.wx.text) + '</p>' +
          '<p><b>일지</b> ' + esc(rel.zhi.desc) + '</p>' +
        '</div>' +

        '<div class="td-score reveal" style="--i:3">' +
          '<span class="td-score__label">오늘의 총운</span>' +
          '<span class="td-stars" role="img" aria-label="별 다섯 개 중 ' + res.score + '개">' + starsOf(res.score) + '</span>' +
          '<b class="td-score__num">' + res.score + '</b><span class="td-score__of">/ 5</span>' +
          '<span class="td-keyword">' + esc(res.keyword) + '</span>' +
        '</div>' +

        '<div class="ny-closing td-lady reveal" style="--i:3">' +
          '<span class="ny-closing__lady" aria-hidden="true"><span class="mascot mascot--ny-closing"></span></span>' +
          '<div class="ny-closing__bubble">' +
            '<p class="ny-closing__name">달이 한마디</p>' +
            '<p>' + esc(res.mascotLine) + '</p>' +
          '</div>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:4">오늘의 네 갈래<small>運</small></h3>' +
        '<div class="td-cats">' + res.cats.map(catHtml).join('') + '</div>' +

        '<h3 class="sec-title reveal" style="--i:8">좋은 기운<small>LUCKY</small></h3>' +
        '<p class="td-lucky-note reveal" style="--i:8">나를 낳아 주는 <b>' + esc(res.lucky.helpEl + '(' + res.lucky.helpHanja + ')') + '</b> 기운이 깃든 시간과 방향, 색이오.</p>' +
        '<div class="td-lucky reveal" style="--i:8">' +
          '<div class="td-lucky__item"><span>좋은 시간대</span><b>' + esc(res.lucky.time.hanja) + ' <small>' + esc(res.lucky.time.range) + '</small></b></div>' +
          '<div class="td-lucky__item"><span>좋은 방향</span><b>' + esc(res.lucky.dir) + '</b></div>' +
          '<div class="td-lucky__item"><span>좋은 색</span><b><i class="td-swatch" style="background:' + res.lucky.color.hex + '"></i>' + esc(res.lucky.color.name) + '</b></div>' +
        '</div>' +
        (window.SAJU_AFF ? window.SAJU_AFF.html('today', res.lucky.helpEl) : '') +

        '<h3 class="sec-title reveal" style="--i:8">오늘 간지 한눈에<small>干支</small></h3>' +
        pillarTableHtml(res) +
        '<p class="td-table-note reveal" style="--i:8">어제 일과 오늘 일진이 다르면 풀이도 새로워요. 오늘 일진은 서울 기준 날짜의 낮(정오) 기준 만세력으로 뽑았소.</p>' +

        '<div class="result__actions reveal" style="--i:9">' +
          '<button class="btn btn--primary btn--sm" type="button" id="td-btn-copy">결과 링크 복사</button>' +
          '<button class="btn btn--gold btn--sm" type="button" id="td-btn-card">오늘의 흐름 카드 저장</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:9">' +
          '<button class="btn btn--ghost btn--sm" type="button" id="td-btn-again">다시 보기</button>' +
          '<a class="btn btn--ghost btn--sm" href="more.html">운세 모음</a>' +
        '</div>' +
        (window.SajuFunnel ? window.SajuFunnel.html('today') : '') +
        '<p class="ny-disclaimer reveal" style="--i:9">이 풀이는 오락·참고용이오. 오늘의 간지는 lunar-javascript 만세력 값을 쓰되, 십신·합충 풀이와 문장은 창작한 참고용이며 의료·법률·투자 같은 중요한 결정의 근거로 삼지 마시오.</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
  }

  /* ============================================================
     1080×1350 오늘의 흐름 카드 (순수 canvas)
     ============================================================ */
  function drawBadge(g, text, cx, cy, color, font) {
    g.font = font || ('800 20px ' + F.FONT_SANS);
    var w = g.measureText(text).width + 30;
    F.rr(g, cx - w / 2, cy - 18, w, 36, 18);
    g.fillStyle = color; g.fill();
    g.fillStyle = '#fffdf6';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, cx, cy + 1);
  }

  function renderCard(res) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var d = res.date, my = res.my, rel = res.rel;

    F.drawNightSky(g, W, H, { seed: F.seedFrom(res.seed + '|card'), horizon: 396 });
    var px = 60, py = 378, pw = 960, ph = 884;
    F.drawHanjiPanel(g, px, py, pw, ph);
    var cx = px + pw / 2;

    g.textAlign = 'center'; g.textBaseline = 'middle';

    // 제목 띠
    g.font = '800 28px ' + F.FONT_SANS;
    var pill = '오늘의 흐름';
    var pw2 = g.measureText(pill).width + 58;
    F.rr(g, cx - pw2 / 2, py + 24, pw2, 44, 22);
    g.fillStyle = '#b93a2b'; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pill, cx, py + 47);

    // 이름 · 날짜
    g.fillStyle = '#2a2113';
    g.font = '800 46px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, (res.name ? res.name + ' 님' : '나') + '의 ' + d.y + '년 ' + d.m + '월 ' + d.d + '일 (' + d.weekday + ')', pw - 120), cx, py + 104);
    g.fillStyle = '#6a5c44';
    g.font = '600 20px ' + F.FONT_SANS;
    g.fillText('서울 기준 · 오늘의 간지와 내 일주', cx, py + 140);

    // 점선
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 166); g.lineTo(px + pw - 70, py + 166); g.stroke();
    g.setLineDash([]);

    // 내 일주 對 오늘 일진
    function drawPair(label, gan, zhi, ganEl, zhiEl, ko, baseX, alignLeft) {
      var bw = 150, gap = 10, by = py + 198, bh = 96;
      g.textAlign = alignLeft ? 'left' : 'right';
      g.fillStyle = '#a97f34';
      g.font = '800 20px ' + F.FONT_SANS;
      g.fillText(label, alignLeft ? baseX : baseX + bw * 2 + gap, py + 184);
      var x0 = alignLeft ? baseX : baseX - (bw * 2 + gap);
      [{ ch: gan, el: ganEl, gan: true }, { ch: zhi, el: zhiEl, gan: false }].forEach(function (it, i) {
        var bx = x0 + i * (bw + gap);
        F.rr(g, bx, by, bw, bh, 14);
        g.fillStyle = 'rgba(255,253,246,0.82)'; g.fill();
        g.lineWidth = 2; g.strokeStyle = WX_COLOR[it.el]; g.stroke();
        g.textAlign = 'center';
        g.fillStyle = '#2a2113';
        g.font = '800 48px ' + F.FONT_SERIF;
        g.fillText(it.ch, bx + bw / 2, by + 38);
        g.fillStyle = WX_COLOR[it.el];
        g.font = '800 18px ' + F.FONT_SANS;
        g.fillText((it.gan ? GAN_KO[it.ch] : ZHI_KO[it.ch]) + ' · ' + it.el + ' ' + WX_HANJA[it.el], bx + bw / 2, by + 78);
      });
      g.textAlign = 'center';
      g.fillStyle = '#43392a';
      g.font = '700 19px ' + F.FONT_SERIF;
      g.fillText(ko, x0 + bw + gap / 2, by + bh + 17);
    }
    drawPair('내 일주', my.gan, my.zhi, my.ganEl, my.zhiEl, my.ko, px + 84, true);
    drawPair('오늘 일진', res.today.gan, res.today.zhi, res.today.ganEl, res.today.zhiEl, res.today.ko, px + pw - 84, false);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#a97f34';
    g.font = '800 30px ' + F.FONT_SERIF;
    g.fillText('對', cx, py + 242);

    // 관계 배지
    var badgeY = py + 344;
    var wxParts = rel.wx.label.split(' · ');
    var wxBadge = wxParts.length > 1 ? (wxParts[0] + ' · ' + wxParts[1].replace(/\(.*\)$/, '')) : wxParts[0];
    var badges = [
      '십신 · ' + rel.ss.ko + '(' + rel.ss.hanja + ')',
      '오행 · ' + wxBadge,
      '일지 · ' + rel.zhi.label
    ];
    g.font = '800 20px ' + F.FONT_SANS;
    var widths = badges.map(function (t) { return g.measureText(t).width + 30; });
    var totalW = widths.reduce(function (a, b) { return a + b; }, 0) + 12 * (badges.length - 1);
    var bx0 = cx - totalW / 2;
    var colors = [rel.ss.color, rel.wx.color, rel.zhi.color];
    badges.forEach(function (t, i) {
      drawBadge(g, t, bx0 + widths[i] / 2, badgeY, colors[i]);
      bx0 += widths[i] + 12;
    });

    // 총운
    var scoreY = py + 388;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    var lab = '오늘의 총운', st = starsOf(res.score), num = res.score + ' / 5';
    g.font = '800 27px ' + F.FONT_SANS;
    var wLab = g.measureText(lab).width, wSt = g.measureText(st).width + 34, wNum = g.measureText(num).width;
    var tot = wLab + 16 + wSt + 12 + wNum;
    var sx0 = cx - tot / 2;
    g.fillStyle = '#6a5c44'; g.fillText(lab, sx0, scoreY);
    g.fillStyle = '#b93a2b'; g.font = '700 32px ' + F.FONT_SANS;
    g.fillText(st, sx0 + wLab + 16, scoreY - 1);
    g.fillStyle = '#2a2113'; g.font = '800 27px ' + F.FONT_SANS;
    g.fillText(num, sx0 + wLab + 16 + wSt + 8, scoreY);
    g.textAlign = 'center';
    g.fillStyle = '#b93a2b';
    g.font = '800 25px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, '“' + res.keyword + '”', pw - 160), cx, scoreY + 34);

    // 달이 한마디 (2줄)
    g.fillStyle = '#2a2113';
    g.font = '700 23px ' + F.FONT_SERIF;
    var ml = F.wrapLines(g, res.mascotLine, 820, 2);
    var my0 = scoreY + 82 - (ml.length - 1) * 14;
    ml.forEach(function (line, i) { g.fillText(line, cx, my0 + i * 29); });

    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, scoreY + 122); g.lineTo(px + pw - 70, scoreY + 122); g.stroke();
    g.setLineDash([]);

    // 네 갈래 (한 줄씩)
    var cursor = scoreY + 144;
    res.cats.forEach(function (c) {
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = '#b93a2b';
      g.font = '800 20px ' + F.FONT_SANS;
      g.fillText(c.label, px + 78, cursor);
      var lw = g.measureText(c.label).width;
      g.fillStyle = '#2a2113';
      g.font = '800 25px ' + F.FONT_SERIF;
      g.fillText('· ' + c.head, px + 78 + lw + 8, cursor);
      g.textAlign = 'right';
      g.fillStyle = '#c9a04b';
      g.font = '700 20px ' + F.FONT_SANS;
      g.fillText(starsOf(c.score), px + pw - 78, cursor);

      g.textAlign = 'left';
      g.fillStyle = '#43392a';
      g.font = '600 21px ' + F.FONT_SANS;
      var lines = F.wrapLines(g, c.text, pw - 156, 1);
      g.fillText(lines[0] || '', px + 78, cursor + 25);
      cursor += 53;
    });

    // 좋은 기운 세 칸
    var luckyY = py + 758;
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, luckyY - 12); g.lineTo(px + pw - 70, luckyY - 12); g.stroke();
    g.setLineDash([]);
    var lx0 = px + 48, lw3 = 288, lgap = 24, lh = 80;
    var luckyItems = [
      { label: '좋은 시간대', value: res.lucky.time.hanja + ' ' + res.lucky.time.range },
      { label: '좋은 방향', value: res.lucky.dir },
      { label: '좋은 색', value: res.lucky.color.name, swatch: res.lucky.color.hex }
    ];
    luckyItems.forEach(function (it, i) {
      var bx = lx0 + i * (lw3 + lgap);
      F.rr(g, bx, luckyY, lw3, lh, 14);
      g.fillStyle = 'rgba(255,253,246,0.78)'; g.fill();
      g.lineWidth = 1.8; g.strokeStyle = 'rgba(120,95,45,0.35)'; g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#a97f34';
      g.font = '800 18px ' + F.FONT_SANS;
      g.fillText(it.label, bx + lw3 / 2, luckyY + 22);
      if (it.swatch) {
        g.font = '800 23px ' + F.FONT_SANS;
        var tw = g.measureText(it.value).width;
        var startX = bx + lw3 / 2 - (tw + 24) / 2;
        g.fillStyle = it.swatch;
        g.beginPath(); g.arc(startX + 10, luckyY + 56, 10, 0, Math.PI * 2); g.fill();
        g.lineWidth = 1.5; g.strokeStyle = 'rgba(42,33,19,0.35)'; g.stroke();
        g.fillStyle = '#2a2113'; g.textAlign = 'left';
        g.fillText(it.value, startX + 25, luckyY + 58);
      } else {
        g.fillStyle = '#2a2113';
        g.font = '800 23px ' + F.FONT_SANS;
        g.fillText(F.fitText(g, it.value, lw3 - 30), bx + lw3 / 2, luckyY + 58);
      }
    });

    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#6a5c44';
    g.font = '600 18px ' + F.FONT_SANS;
    g.fillText(todayLineShort(res) + ' · 같은 날 같은 일주는 늘 같은 풀이 · 오락·참고용', cx, py + 860);

    F.drawFooter(g, W, '/today.html');
    return cv;
  }
  function todayLineShort(res) {
    return '오늘 ' + res.year.gz + '년 ' + res.month.gz + '월 ' + res.today.gz + '일';
  }

  /* ============================================================
     URL 쿼리
     ============================================================ */
  function buildQuery(o) {
    var p = new URLSearchParams();
    p.set('b', o.y + '-' + pad2(o.m) + '-' + pad2(o.d));
    if (o.calendar === 'lunar') { p.set('c', 'lunar'); if (o.leap) p.set('l', '1'); }
    if (o.hour !== null && o.hour !== undefined) p.set('h', String(o.hour));
    if (o.name) p.set('n', o.name);
    return p.toString();
  }
  function readQuery() {
    var p = new URLSearchParams(location.search);
    var b = F.parseDateStr(p.get('b'));
    if (!b) return null;
    var nv = (p.get('n') || '').trim().slice(0, 16);
    if (!nv) return null;
    var o = { calendar: p.get('c') === 'lunar' ? 'lunar' : 'solar', leap: p.get('l') === '1', y: b.y, m: b.m, d: b.d, hour: null, name: nv };
    var hv = p.get('h');
    if (hv !== null && /^\d{1,2}$/.test(hv)) {
      var h = parseInt(hv, 10);
      if (h >= 0 && h <= 23) o.hour = h;
    }
    return o;
  }

  /* ============================================================
     화면 동작
     ============================================================ */
  var state = { res: null, o: null, shareUrl: '' };

  function showErr(msg) {
    var el = document.getElementById('td-form-error');
    if (!el) return;
    if (msg) { el.textContent = msg; el.hidden = false; } else { el.textContent = ''; el.hidden = true; }
  }
  function buildHourSelect() {
    var sel = document.getElementById('td-hour');
    if (!sel) return;
    var html = '<option value="">시간 모름 · 시주 빼고 보기</option>';
    for (var h = 0; h < 24; h++) html += '<option value="' + h + '">' + h + '시</option>';
    sel.innerHTML = html;
  }
  function buildLunarSelects() {
    var ySel = document.getElementById('td-lunar-y'), mSel = document.getElementById('td-lunar-m'), dSel = document.getElementById('td-lunar-d');
    if (!ySel) return;
    var yh = '', mh = '', dh = '';
    for (var y = 1900; y <= 2100; y++) yh += '<option value="' + y + '"' + (y === 1999 ? ' selected' : '') + '>' + y + '</option>';
    for (var m = 1; m <= 12; m++) mh += '<option value="' + m + '">' + m + '</option>';
    for (var d = 1; d <= 30; d++) dh += '<option value="' + d + '">' + d + '</option>';
    ySel.innerHTML = yh; mSel.innerHTML = mh; dSel.innerHTML = dh;
  }
  function setCalendarUI(cal) {
    var sf = document.getElementById('td-field-solar'), lf = document.getElementById('td-field-lunar');
    if (!sf || !lf) return;
    sf.hidden = cal !== 'solar';
    lf.hidden = cal !== 'lunar';
  }
  function readForm() {
    var calEl = document.querySelector('input[name="td-calendar"]:checked');
    var cal = calEl ? calEl.value : 'solar';
    var name = (document.getElementById('td-name').value || '').trim().slice(0, 16);
    var hv = document.getElementById('td-hour').value;
    var hour = hv === '' ? null : parseInt(hv, 10);
    var o = { calendar: cal, name: name, hour: hour, leap: false, y: 0, m: 0, d: 0 };
    if (cal === 'solar') {
      var p = F.parseDateStr(document.getElementById('td-birth-solar').value);
      if (!p) return { error: '태어난 날(양력)을 골라 주세요.' };
      o.y = p.y; o.m = p.m; o.d = p.d;
    } else {
      o.y = parseInt(document.getElementById('td-lunar-y').value, 10);
      o.m = parseInt(document.getElementById('td-lunar-m').value, 10);
      o.d = parseInt(document.getElementById('td-lunar-d').value, 10);
      o.leap = !!document.getElementById('td-lunar-leap').checked;
    }
    return o;
  }

  function showResult(res, o, scroll) {
    state.res = res; state.o = o;
    state.shareUrl = location.origin + location.pathname + '?' + buildQuery(o);

    var resultEl = document.getElementById('td-result');
    resultEl.innerHTML = buildResultHtml(res);
    var landing = document.getElementById('td-landing');
    if (landing) landing.hidden = true;
    var section = document.getElementById('td-result-section');
    section.hidden = false;
    document.body.classList.add('has-result');

    if (window.SajuMascot) {
      var ms = resultEl.querySelectorAll('.mascot');
      for (var i = 0; i < ms.length; i++) window.SajuMascot.attach(ms[i]);
      setTimeout(function () { try { window.SajuMascot.greet(); } catch (e) {} }, 450);
    }
    resultEl.classList.remove('is-open');
    void resultEl.offsetWidth;
    resultEl.classList.add('is-open');
    F.markTalk(res.mascotLine);

    var btnCopy = document.getElementById('td-btn-copy');
    var btnCard = document.getElementById('td-btn-card');
    var btnAgain = document.getElementById('td-btn-again');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      F.copyText(state.shareUrl).then(function () { F.toast('결과 링크를 복사했어요!'); })
        .catch(function () { F.toast('링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.'); });
    });
    if (btnCard) btnCard.addEventListener('click', function () {
      var cv;
      try { cv = renderCard(res); }
      catch (e) { F.toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
      var filename = 'saju-han-jang_today_' + F.dateStamp() + '.png';
      F.saveCanvas(cv, filename, '오늘의 흐름 — 사주 한 장', '오늘의 흐름 · 사주 한 장', btnCard);
    });
    if (btnAgain) btnAgain.addEventListener('click', function () {
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      resultEl.innerHTML = '';
      section.hidden = true;
      if (landing) landing.hidden = false;
      document.body.classList.remove('has-result');
      F.markTalk(HERO_LINE);
      try { window.scrollTo({ top: 0, behavior: F.reduceMotion() ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
      var nm = document.getElementById('td-name'); if (nm) { try { nm.focus(); } catch (e) {} }
    });

    if (scroll !== false) {
      setTimeout(function () {
        try {
          var y = section.getBoundingClientRect().top + window.scrollY - 62;
          window.scrollTo({ top: Math.max(0, y), behavior: F.reduceMotion() ? 'auto' : 'smooth' });
        } catch (e) {}
      }, 70);
    }
  }

  var HERO_LINE = '오늘 하늘의 간지와 당신의 일주를 맞대어 볼게요. 태어난 날을 알려주시면 오늘의 기운을 읽어 드릴게요.';

  function init() {
    var root = document.getElementById('td-main');
    if (!root) return;

    buildHourSelect();
    buildLunarSelects();

    var cals = document.querySelectorAll('input[name="td-calendar"]');
    for (var i = 0; i < cals.length; i++) {
      cals[i].addEventListener('change', function () { setCalendarUI(this.value); });
    }
    var form = document.getElementById('td-form');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      showErr('');
      var o = readForm();
      if (o.error) { showErr(o.error); return; }
      if (!o.name) {
        showErr('성함이 어떻게 되세요? 이름은 꼭 알려주셔야 해요.');
        try { document.getElementById('td-name').focus(); } catch (e) {}
        return;
      }
      var err = validateInput(o);
      if (err) { showErr(err); return; }
      var res;
      try { res = calc(o); } catch (e) {
        showErr('오늘의 흐름을 계산하지 못했어요. 날짜를 다시 확인해 주세요.');
        return;
      }
      try { history.pushState(null, '', location.pathname + '?' + buildQuery(o)); } catch (e) {}
      showResult(res, o, true);
      if (F.Bgm) F.Bgm.pluck([392, 523.25, 659.25, 783.99]);
    });

    if (F.Bgm) F.Bgm.init();
    function upd() { document.body.classList.toggle('is-scrolled', window.scrollY > 24); }
    window.addEventListener('scroll', upd, { passive: true });
    upd();

    var q = readQuery();
    if (q) {
      var err0 = validateInput(q);
      if (!err0) {
        try {
          var res0 = calc(q);
          showResult(res0, q, false);
          return;
        } catch (e) {}
      }
    }
    F.markTalk(HERO_LINE);
  }

  window.SajuToday = {
    calc: calc, validate: validateInput, buildQuery: buildQuery, readQuery: readQuery,
    renderCard: renderCard, shiShen: shiShen, zhiRelation: zhiRelation, wxRelation: wxRelation,
    dateOf: dateOf, SS_INFO: SS_INFO, CATS: CATS, ZHI_TIME: ZHI_TIME,
    getState: function () { return state; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();

/* 사주 한 장 — 별자리 오늘의 운세 (zodiac.html)
   * 12별자리 선택 → 오늘 날짜(Asia/Seoul)와 별자리로 만든 결정론적 씨앗 → 하루 운세 한 장
   * 같은 날·같은 별자리는 새로고침해도 같은 결과, 날짜(한국 시간 자정)가 바뀌면 갱신.
   * 서버 전송·쿠키·추적 없음. 고른 별자리는 주소의 ?s= 에만 담긴다.
   * 내용은 모두 창작한 오락·참고용 문장이며, 실제 통계·후기는 없다. */
(function () {
  'use strict';

  var F = window.Fortune;
  var esc = F.esc, pick = F.pick, shuffle = F.shuffle;

  /* ============================================================
     열두 별자리 (양력 날짜 범위 · 별자리 기호 · 원소)
     ============================================================ */
  var ELEM_COLOR = { '불': '#cf4b34', '흙': '#b07a3c', '공기': '#6b8fa8', '물': '#2f4f9e' };
  var SIGNS = [
    { id: 'aries',       ko: '양자리',     en: 'ARIES',       sym: '♈', from: [3, 21],  to: [4, 19],  el: '불',   ruler: '화성',   tag: '먼저 달려가는 불의 개척자' },
    { id: 'taurus',      ko: '황소자리',   en: 'TAURUS',      sym: '♉', from: [4, 20],  to: [5, 20],  el: '흙',   ruler: '금성',   tag: '천천히, 그러나 굳게 쌓는 흙의 수호자' },
    { id: 'gemini',      ko: '쌍둥이자리', en: 'GEMINI',      sym: '♊', from: [5, 21],  to: [6, 21],  el: '공기', ruler: '수성',   tag: '바람처럼 오가는 공기의 이야기꾼' },
    { id: 'cancer',      ko: '게자리',     en: 'CANCER',      sym: '♋', from: [6, 22],  to: [7, 22],  el: '물',   ruler: '달',     tag: '품고 지키는 물의 보금자리' },
    { id: 'leo',         ko: '사자자리',   en: 'LEO',         sym: '♌', from: [7, 23],  to: [8, 22],  el: '불',   ruler: '태양',   tag: '가운데서 빛나는 불의 왕' },
    { id: 'virgo',       ko: '처녀자리',   en: 'VIRGO',       sym: '♍', from: [8, 23],  to: [9, 22],  el: '흙',   ruler: '수성',   tag: '가장 알맞은 것을 찾는 흙의 장인' },
    { id: 'libra',       ko: '천칭자리',   en: 'LIBRA',       sym: '♎', from: [9, 23],  to: [10, 22], el: '공기', ruler: '금성',   tag: '저울처럼 고르게 재는 공기의 조율사' },
    { id: 'scorpio',     ko: '전갈자리',   en: 'SCORPIO',     sym: '♏', from: [10, 23], to: [11, 22], el: '물',   ruler: '명왕성', tag: '깊이 파고드는 물의 탐험가' },
    { id: 'sagittarius', ko: '사수자리',   en: 'SAGITTARIUS', sym: '♐', from: [11, 23], to: [12, 21], el: '불',   ruler: '목성',   tag: '먼 곳을 향해 쏘아 오르는 불의 궁수' },
    { id: 'capricorn',   ko: '염소자리',   en: 'CAPRICORN',   sym: '♑', from: [12, 22], to: [1, 19],  el: '흙',   ruler: '토성',   tag: '꼭대기를 향해 오르는 흙의 등반가' },
    { id: 'aquarius',    ko: '물병자리',   en: 'AQUARIUS',    sym: '♒', from: [1, 20],  to: [2, 18],  el: '공기', ruler: '천왕성', tag: '남다른 물결을 꿈꾸는 공기의 혁신가' },
    { id: 'pisces',      ko: '물고기자리', en: 'PISCES',      sym: '♓', from: [2, 19],  to: [3, 20],  el: '물',   ruler: '해왕성', tag: '꿈과 바다를 헤엄치는 물의 시인' }
  ];

  // 별자리 기호(U+2648~)는 이모지로도 쓰여, 문자 표현 선택자(U+FE0E)를 붙여 글자 기호로 그린다.
  SIGNS.forEach(function (s) { s.sym = s.sym + '\uFE0E'; });

  function signById(id) {
    for (var i = 0; i < SIGNS.length; i++) if (SIGNS[i].id === id) return SIGNS[i];
    return null;
  }
  function signIndex(sign) {
    for (var i = 0; i < SIGNS.length; i++) if (SIGNS[i].id === sign.id) return i;
    return 0;
  }
  function inRange(sign, m, d) {
    var f = sign.from, t = sign.to;
    var v = m * 100 + d, a = f[0] * 100 + f[1], b = t[0] * 100 + t[1];
    if (a <= b) return v >= a && v <= b;
    return v >= a || v <= b; // 염소자리(12.22 ~ 1.19)처럼 해를 넘는 범위
  }
  function signOfDate(m, d) {
    for (var i = 0; i < SIGNS.length; i++) if (inRange(SIGNS[i], m, d)) return SIGNS[i];
    return null;
  }
  function dateRangeText(s) {
    return s.from[0] + '월 ' + s.from[1] + '일 ~ ' + s.to[0] + '월 ' + s.to[1] + '일';
  }
  function dateRangeShort(s) {
    return s.from[0] + '.' + s.from[1] + '~' + s.to[0] + '.' + s.to[1];
  }

  /* ============================================================
     오늘의 운세 문장 (원문 창작 · 하오체)
     ============================================================ */
  var KEYWORDS = {
    5: ['대길(大吉)의 날', '별이 이끄는 날', '문이 활짝 열리는 날'],
    4: ['순풍에 돛 단 날', '기회가 보이는 날', '귀인이 따르는 날', '빛이 머무는 날'],
    3: ['잔잔히 흐르는 날', '한 걸음씩 가는 날', '균형을 지키는 날', '고요히 익는 날'],
    2: ['숨을 고르는 날', '한 박자 쉬어 가는 날', '조심이 복이 되는 날'],
    1: ['쉬어 가는 날', '내일을 기다리는 날', '말과 몸을 아끼는 날']
  };

  var MASCOT_LINES = {
    5: [
      '오늘은 하늘의 별이 당신 편이오. 마음먹은 일 하나를 그대로 밀어붙여도 좋은 날이오.',
      '기운이 크게 트이는 날이오. 웃는 얼굴로 문을 열면 복이 먼저 들어오리다.'
    ],
    4: [
      '별빛이 고맙게 비치는 날이오. 조금만 더 나서면 좋은 소식이 따라오리다.',
      '흐름이 순조로우니 작은 기회를 놓치지 마시오. 오늘의 한 걸음이 내일을 이끌 것이오.'
    ],
    3: [
      '잔잔한 물결 같은 날이오. 서두르지 않으면 제 길로 흘러가리다.',
      '큰 오르내림은 없으나 곁을 살피면 작은 복이 숨어 있소. 차분히 가시오.'
    ],
    2: [
      '구름이 조금 끼는 날이오. 말과 지갑을 아끼면 탈 없이 지나가리다.',
      '바람이 거스르는 날이오. 오늘은 나서기보다 쉬어 가는 편이 이롭소.'
    ],
    1: [
      '날이 흐리니 큰일은 내일로 미루시오. 오늘은 몸과 마음을 돌보는 것만으로 족하오.',
      '별빛이 가리었소. 무리하지 말고 일찍 쉬는 것이 내일의 복을 부르오.'
    ]
  };

  var CATS = [
    { id: 'love',  label: '연애 · 대인', hanja: '緣', heads: { good: ['먼저 건넨 온기', '마음이 닿는 날', '한 마디의 다정함'], mid: ['듣는 쪽이 이기는 날', '안부 한 줄의 힘', '고요한 온도'], low: ['한 박자 쉬어 말하기', '기대를 낮추는 지혜', '가만히 곁을 지키기'] } },
    { id: 'money', label: '재물',        hanja: '財', heads: { good: ['트이는 물꼬', '작게 써서 크게 남기기', '뜻밖의 횡재'], mid: ['셈을 맞추는 날', '고만고만한 살림', '작은 장부의 힘'], low: ['닫아 둘 지갑', '지출을 적어 두기', '욕심을 한 줌 덜기'] } },
    { id: 'work',  label: '일 · 학업',   hanja: '業', heads: { good: ['손끝이 풀리는 날', '맑게 트이는 생각', '오래 가는 집중'], mid: ['순서대로 적어 두기', '결을 다듬는 날', '조용히 쌓이는 배움'], low: ['한 가지 일만 골라 끝내기', '서두르면 꼬이는 날', '약속을 한 번 더 확인'] } }
  ];

  var TEXTS = {
    love: {
      good: [
        '곁의 사람에게 먼저 웃어 주시오. 오늘은 그 작은 온기가 그대로 되돌아오오.',
        '마음에 둔 이가 있다면 한 마디 건네기 좋은 날이오. 길게 말하지 않아도 통하오.',
        '오랜 만남이 새로워지는 날이오. 고마웠던 일 하나를 입 밖에 꺼내 보시오.',
        '낯선 자리에서도 누군가 먼저 반겨 줄 것이오. 마음을 열어 두면 인연이 들어오오.'
      ],
      mid: [
        '서두르기보다 듣는 쪽이 이롭소. 상대의 말끝을 한 번 더 들어 주시오.',
        '평소와 다름없는 하루요. 다만 안부 한 줄이 관계의 온도를 지켜 주오.',
        '오해는 작게, 설명은 짧게. 오늘은 그 눈금만 지키면 흐름이 고요하오.',
        '마음은 있으나 표현이 늦어지기 쉬운 날이오. 짧은 한 줄이면 충분하오.'
      ],
      low: [
        '말이 앞서면 마음이 멀어지오. 오늘은 한 박자 쉬었다 말하시오.',
        '기대를 크게 걸지 마시오. 상대의 사정을 한 번 더 헤아리면 다툼을 피하오.',
        '지난 일을 다시 꺼내기 좋지 않소. 오늘은 가만히 곁을 지키는 편이 낫소.',
        '피곤이 말투로 새어 나오기 쉬우니, 오늘의 대화는 짧게 끝내는 편이 좋소.'
      ]
    },
    money: {
      good: [
        '들어오는 물꼬가 트이는 날이오. 미뤄 둔 수입이나 거래를 확인해 보시오.',
        '작은 지출이 큰 이익으로 돌아오는 날이오. 쓸 곳을 아는 만큼 모이오.',
        '뜻밖의 소소한 횡재가 있소. 다만 욕심을 한 줌 덜면 복이 오래 남소.',
        '귀한 사람이 물길을 열어 주는 날이오. 마음을 담은 선물 하나가 더 크게 돌아오오.'
      ],
      mid: [
        '새로 벌이기보다 셈을 맞추기 좋은 날이오. 장부를 한 번 들여다보시오.',
        '수입과 지출이 고만고만하오. 작은 약속 하나만 정리해 두어도 든든하오.',
        '큰 손보다 작은 살림이 이로운 날이오. 필요한 것과 원하는 것을 나누어 보시오.',
        '어제와 다름없는 살림이오. 다만 새어 나가는 작은 돈을 한 군데 막으면 너그러워지오.'
      ],
      low: [
        '지갑이 헐거운 날이오. 충동구매와 큰 계약은 하루 미루시오.',
        '남의 부탁에 돈을 보태기보다 내 살림의 눈금을 먼저 지키시오.',
        '들뜬 씀씀이가 발목을 잡소. 오늘은 지출을 적어 두는 것만으로 족하오.',
        '작은 손해가 생기면 오늘은 웃어넘기시오. 그 자리를 오래 붙들면 더 나가오.'
      ]
    },
    work: {
      good: [
        '손끝이 풀리는 날이오. 미뤄 둔 일 하나를 마무리하면 기세가 붙소.',
        '생각이 맑게 트이오. 발표나 제안처럼 남 앞에 서는 자리에 좋은 날이오.',
        '집중이 오래가는 날이오. 어려운 문제일수록 먼저 손을 대 보시오.',
        '귀인의 도움이 곁에서 일을 거들어 주오. 혼자 고민하지 말고 한 번 물어보시오.'
      ],
      mid: [
        '평소의 걸음이면 충분한 날이오. 해야 할 일을 순서대로 적어 두시오.',
        '일의 속도보다 결을 다듬기 좋은 날이오. 틀린 곳을 고치면 내일이 가벼워지오.',
        '배움이 조용히 쌓이는 날이오. 짧게라도 책장을 넘기거나 복습을 하시오.',
        '크게 나서기보다 곁의 흐름을 보기 좋은 날이오. 하나만 제대로 끝내시오.'
      ],
      low: [
        '일이 꼬이기 쉬우니 중요한 결정은 미루시오. 서두르면 고칠 것이 늘오.',
        '집중이 흩어지는 날이오. 한 가지 일만 골라 짧게 끝내고 쉬시오.',
        '윗사람이나 동료와의 약속을 한 번 더 확인하시오. 작은 착오가 크게 번지오.',
        '몸이 무겁다면 억지로 버티지 마시오. 오늘은 정리와 정돈만으로 족하오.'
      ]
    }
  };

  var COLORS = [
    { name: '쪽빛', hex: '#2f4f9e' }, { name: '단청 붉은빛', hex: '#cf4b34' },
    { name: '한지 미색', hex: '#e9d9b4' }, { name: '금빛', hex: '#d8b15f' },
    { name: '청록빛', hex: '#2f9587' }, { name: '살구빛', hex: '#e8a87c' },
    { name: '연둣빛', hex: '#8fb573' }, { name: '자줏빛', hex: '#6d4b9e' },
    { name: '하늘빛', hex: '#6fa8dc' }, { name: '은빛', hex: '#aab4c4' },
    { name: '촛불 주황', hex: '#e08a3c' }, { name: '먹빛', hex: '#2a2a35' }
  ];
  var DIRS = ['동쪽', '서쪽', '남쪽', '북쪽', '남동쪽', '북동쪽', '남서쪽', '북서쪽'];

  /* 궁합이 좋은 별자리: 같은 원소(삼합) · 정반대(대충) · 우호 원소(육합) */
  function compatList(sign) {
    var idx = signIndex(sign);
    var friendEl = sign.el === '불' ? '공기' : sign.el === '공기' ? '불' : sign.el === '흙' ? '물' : '흙';
    var out = [];
    function add(i) { var s = SIGNS[((i % 12) + 12) % 12]; if (s.id !== sign.id && out.indexOf(s.id) === -1) out.push(s.id); }
    add(idx + 4); add(idx - 4); add(idx + 6); add(idx + 2); add(idx - 2);
    out = out.filter(function (id) {
      var s = signById(id);
      if (s.el === sign.el) return true;
      if (SIGNS[((idx + 6) % 12)].id === id) return true;
      return s.el === friendEl;
    });
    return out;
  }

  function clampScore(n) { return Math.max(1, Math.min(5, n)); }
  function starsOf(n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }

  /* ============================================================
     오늘의 운세 계산 (결정론적)
     ============================================================ */
  function buildFortune(sign, date) {
    var rng = F.makeRng('saju-zodiac|' + sign.id + '|' + date.dateStr);
    var r = rng();
    var score = r < 0.05 ? 1 : r < 0.17 ? 2 : r < 0.42 ? 3 : r < 0.80 ? 4 : 5;
    var keyword = pick(rng, KEYWORDS[score]);
    var mascotLine = pick(rng, MASCOT_LINES[score]);

    var cats = CATS.map(function (c) {
      var delta = Math.floor(rng() * 3) - 1; // -1, 0, +1
      var sub = clampScore(score + delta);
      var tier = sub >= 4 ? 'good' : sub === 3 ? 'mid' : 'low';
      var head = pick(rng, c.heads[tier]);
      var text = pick(rng, TEXTS[c.id][tier]);
      return { id: c.id, label: c.label, hanja: c.hanja, score: sub, tier: tier, head: head, text: text };
    });

    var luckyColor = pick(rng, COLORS);
    var luckyNumber = 1 + Math.floor(rng() * 9);
    var luckyDir = pick(rng, DIRS);
    var compat = shuffle(rng, compatList(sign)).slice(0, 2).map(function (id) { return signById(id); });

    return {
      sign: sign, date: date, score: score, keyword: keyword, mascotLine: mascotLine,
      cats: cats, luckyColor: luckyColor, luckyNumber: luckyNumber, luckyDir: luckyDir, compat: compat,
      seed: 'saju-zodiac|' + sign.id + '|' + date.dateStr
    };
  }

  /* ============================================================
     결과 HTML
     ============================================================ */
  function catHtml(c, i) {
    return '<article class="zod-cat reveal" style="--i:' + (3 + i) + '" aria-label="' + esc(c.label + ' ' + c.head) + '">' +
      '<div class="zod-cat__top">' +
        '<span class="zod-cat__label">' + esc(c.label) + '</span>' +
        '<span class="zod-cat__stars" role="img" aria-label="별 다섯 개 중 ' + c.score + '개">' + starsOf(c.score) + '</span>' +
        '<h4 class="zod-cat__head">' + esc(c.head) + '</h4>' +
      '</div>' +
      '<p>' + esc(c.text) + '</p>' +
    '</article>';
  }

  function buildResultHtml(f) {
    var s = f.sign, d = f.date;
    var elColor = ELEM_COLOR[s.el] || '#b07a3c';
    var catsHtml = f.cats.map(catHtml).join('');
    var compatHtml = f.compat.map(function (c) { return '<span class="zod-compat__sign">' + c.sym + ' ' + esc(c.ko) + '</span>'; }).join('');

    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">사주 한 장 · 별자리 오늘의 운세</p>' +
          '<span class="result__theme">오늘의 별자리</span>' +
          '<p class="zod-date">' + esc(d.label) + ' · 서울 기준</p>' +
        '</header>' +

        '<div class="zod-sign reveal" style="--i:1">' +
          '<span class="zod-sign__sym" aria-hidden="true">' + s.sym + '</span>' +
          '<h2 class="zod-sign__name">' + esc(s.ko) + ' <small>' + esc(s.en) + '</small></h2>' +
          '<p class="zod-sign__range">' + esc(dateRangeText(s)) + ' · ' + esc(s.el) + '의 별자리 · 수호성 ' + esc(s.ruler) + '</p>' +
          '<p class="zod-sign__tag">‘' + esc(s.tag) + '’</p>' +
        '</div>' +

        '<div class="zod-score reveal" style="--i:2">' +
          '<span class="zod-score__label">오늘의 총운</span>' +
          '<span class="zod-stars" role="img" aria-label="별 다섯 개 중 ' + f.score + '개">' + starsOf(f.score) + '</span>' +
          '<b class="zod-score__num">' + f.score + '</b><span class="zod-score__of">/ 5</span>' +
          '<span class="zod-keyword" style="--el:' + elColor + '">' + esc(f.keyword) + '</span>' +
        '</div>' +

        '<div class="ny-closing zod-lady reveal" style="--i:3">' +
          '<span class="ny-closing__lady" aria-hidden="true"><span class="mascot mascot--ny-closing"></span></span>' +
          '<div class="ny-closing__bubble">' +
            '<p class="ny-closing__name">달이 한마디</p>' +
            '<p>' + esc(f.mascotLine) + '</p>' +
          '</div>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:3">오늘의 세 갈래<small>運</small></h3>' +
        '<div class="zod-cats">' + catsHtml + '</div>' +

        '<h3 class="sec-title reveal" style="--i:6">오늘의 행운<small>LUCKY</small></h3>' +
        '<div class="zod-lucky reveal" style="--i:6">' +
          '<div class="zod-lucky__item"><span>행운의 색</span><b><i class="zod-swatch" style="background:' + f.luckyColor.hex + '"></i>' + esc(f.luckyColor.name) + '</b></div>' +
          '<div class="zod-lucky__item"><span>행운의 숫자</span><b>' + f.luckyNumber + '</b></div>' +
          '<div class="zod-lucky__item"><span>행운의 방향</span><b>' + esc(f.luckyDir) + '</b></div>' +
          '<div class="zod-lucky__item zod-lucky__item--compat"><span>궁합 좋은 별자리</span><b>' + compatHtml + '</b></div>' +
        '</div>' +
        (window.SAJU_AFF ? window.SAJU_AFF.html('zodiac', f.sign.el) : '') +

        '<div class="result__actions reveal" style="--i:7">' +
          '<button class="btn btn--primary btn--sm" type="button" id="zod-btn-copy">결과 링크 복사</button>' +
          '<button class="btn btn--gold btn--sm" type="button" id="zod-btn-card">결과 카드 저장</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:7">' +
          '<button class="btn btn--ghost btn--sm" type="button" id="zod-btn-again">다른 별자리 보기</button>' +
          '<a class="btn btn--ghost btn--sm" href="index.html">홈으로</a>' +
        '</div>' +
        (window.SajuFunnel ? window.SajuFunnel.html('zodiac') : '') +
        '<p class="ny-disclaimer reveal" style="--i:7">이 풀이는 오락·참고용이오. 별자리 운세는 과학적 근거를 주장하지 않으며, 의료·법률·투자 같은 중요한 결정의 근거로 삼지 마시오.</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
  }

  /* ============================================================
     1080×1350 결과 카드 (순수 canvas)
     ============================================================ */
  function renderCard(f) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var s = f.sign, d = f.date;

    F.drawNightSky(g, W, H, { seed: F.seedFrom('zod-card|' + s.id + '|' + d.dateStr), horizon: 396 });
    var px = 60, py = 378, pw = 960, ph = 884;
    F.drawHanjiPanel(g, px, py, pw, ph);
    var cx = px + pw / 2;

    g.textAlign = 'center'; g.textBaseline = 'middle';

    // 제목 띠
    g.font = '800 28px ' + F.FONT_SANS;
    var pillText = '오늘의 별자리 운세';
    var pillW = g.measureText(pillText).width + 58;
    F.rr(g, cx - pillW / 2, py + 30, pillW, 48, 24);
    g.fillStyle = '#b93a2b'; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pillText, cx, py + 55);

    // 별자리 기호(왼쪽) + 이름·날짜·성향(오른쪽)
    var symX = px + 196, symY = py + 150;
    g.fillStyle = '#a97f34';
    g.font = '700 104px ' + F.FONT_SANS;
    g.fillText(s.sym, symX, symY);

    var tx0 = px + 318;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = '#2a2113';
    g.font = '800 60px ' + F.FONT_SERIF;
    g.fillText(s.ko, tx0, py + 118);
    var koW = g.measureText(s.ko).width;
    g.fillStyle = '#a97f34';
    g.font = '800 24px ' + F.FONT_SANS;
    g.fillText(s.en, tx0 + koW + 16, py + 128);

    g.fillStyle = '#43392a';
    g.font = '600 23px ' + F.FONT_SANS;
    g.fillText(F.fitText(g, dateRangeShort(s) + '  ·  ' + s.el + '의 별자리  ·  수호성 ' + s.ruler, pw - 378), tx0, py + 168);

    g.fillStyle = '#a97f34';
    g.font = '700 23px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, '‘' + s.tag + '’', pw - 378), tx0, py + 202);

    // 점선
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 232); g.lineTo(px + pw - 70, py + 232); g.stroke();
    g.setLineDash([]);

    // 총운
    g.textBaseline = 'middle';
    var lab = '오늘의 총운';
    var st = starsOf(f.score);
    var num = f.score + ' / 5';
    g.font = '800 30px ' + F.FONT_SANS;
    var wLab = g.measureText(lab).width, wSt = g.measureText(st).width + 46, wNum = g.measureText(num).width;
    var total = wLab + 18 + wSt + 14 + wNum;
    var x0 = cx - total / 2;
    g.textAlign = 'left';
    g.fillStyle = '#6a5c44';
    g.fillText(lab, x0, py + 268);
    g.fillStyle = '#b93a2b';
    g.font = '700 36px ' + F.FONT_SANS;
    g.fillText(st, x0 + wLab + 18, py + 267);
    g.fillStyle = '#2a2113';
    g.font = '800 30px ' + F.FONT_SANS;
    g.fillText(num, x0 + wLab + 18 + wSt + 8, py + 268);

    // 키워드
    g.textAlign = 'center';
    g.fillStyle = '#b93a2b';
    g.font = '800 28px ' + F.FONT_SERIF;
    g.fillText(f.keyword, cx, py + 308);

    // 달이 한마디 (2줄까지)
    g.fillStyle = '#2a2113';
    g.font = '700 26px ' + F.FONT_SERIF;
    var ml = F.wrapLines(g, f.mascotLine, 820, 2);
    var my0 = py + 352 - (ml.length - 1) * 16;
    ml.forEach(function (line, i) { g.fillText(line, cx, my0 + i * 32); });

    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 404); g.lineTo(px + pw - 70, py + 404); g.stroke();
    g.setLineDash([]);

    // 세 갈래 운세 (줄 수에 따라 아래로 흐르게)
    var cursor = py + 432;
    f.cats.forEach(function (c) {
      g.textAlign = 'left';
      g.fillStyle = '#b93a2b';
      g.font = '800 21px ' + F.FONT_SANS;
      g.fillText(c.label, px + 78, cursor);
      var lw = g.measureText(c.label).width;
      g.fillStyle = '#2a2113';
      g.font = '800 27px ' + F.FONT_SERIF;
      g.fillText('· ' + c.head, px + 78 + lw + 10, cursor);
      g.textAlign = 'right';
      g.fillStyle = '#c9a04b';
      g.font = '700 22px ' + F.FONT_SANS;
      g.fillText(starsOf(c.score), px + pw - 78, cursor);

      g.textAlign = 'left';
      g.fillStyle = '#43392a';
      g.font = '600 23px ' + F.FONT_SANS;
      var lines = F.wrapLines(g, c.text, pw - 156, 2);
      lines.forEach(function (line, k) { g.fillText(line, px + 78, cursor + 30 + k * 29); });
      cursor += 30 + lines.length * 29 + 6;
    });

    // 행운 네 칸
    var luckyY = Math.max(py + 700, cursor + 14);
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, luckyY - 12); g.lineTo(px + pw - 70, luckyY - 12); g.stroke();
    g.setLineDash([]);

    var bx0 = px + 48, bw = 204, bgap = 16, bh = 100;
    var lucky = [
      { label: '행운의 색', value: f.luckyColor.name, swatch: f.luckyColor.hex },
      { label: '행운의 숫자', value: String(f.luckyNumber) },
      { label: '행운의 방향', value: f.luckyDir },
      { label: '궁합 좋은 별자리', value: f.compat[0] ? f.compat[0].ko : '-', value2: f.compat[1] ? f.compat[1].ko : '' }
    ];
    lucky.forEach(function (it, i) {
      var bx = bx0 + i * (bw + bgap);
      F.rr(g, bx, luckyY, bw, bh, 14);
      g.fillStyle = 'rgba(255,253,246,0.78)'; g.fill();
      g.lineWidth = 1.8; g.strokeStyle = 'rgba(120,95,45,0.35)'; g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#a97f34';
      g.font = '800 18px ' + F.FONT_SANS;
      g.fillText(it.label, bx + bw / 2, luckyY + 22);
      g.fillStyle = '#2a2113';
      if (it.swatch) {
        g.font = '800 25px ' + F.FONT_SANS;
        var tw = g.measureText(it.value).width;
        var startX = bx + bw / 2 - (tw + 24) / 2;
        g.fillStyle = it.swatch;
        g.beginPath(); g.arc(startX + 10, luckyY + 61, 11, 0, Math.PI * 2); g.fill();
        g.lineWidth = 1.5; g.strokeStyle = 'rgba(42,33,19,0.35)'; g.stroke();
        g.fillStyle = '#2a2113';
        g.textAlign = 'left';
        g.fillText(it.value, startX + 26, luckyY + 63);
        g.textAlign = 'center';
      } else if (it.value2) {
        g.font = '800 22px ' + F.FONT_SANS;
        g.fillText(it.value, bx + bw / 2, luckyY + 52);
        g.font = '700 19px ' + F.FONT_SANS;
        g.fillStyle = '#6a5c44';
        g.fillText(it.value2, bx + bw / 2, luckyY + 78);
      } else {
        g.font = '800 29px ' + F.FONT_SANS;
        g.fillText(it.value, bx + bw / 2, luckyY + 61);
      }
    });

    // 날짜 줄
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#6a5c44';
    g.font = '600 19px ' + F.FONT_SANS;
    g.fillText(d.label + ' · 서울 기준 · 같은 날 같은 별자리는 늘 같은 풀이', cx, py + 852);

    F.drawFooter(g, W, '/zodiac.html');
    return cv;
  }

  /* ============================================================
     화면 동작
     ============================================================ */
  var state = { sign: null, fortune: null, date: null };

  function readSignQuery() {
    var p = new URLSearchParams(location.search);
    return signById(p.get('s') || '');
  }

  function showPick(scroll) {
    state.sign = null; state.fortune = null;
    var pickEl = document.getElementById('zod-pick');
    var res = document.getElementById('zod-result-section');
    if (pickEl) pickEl.hidden = false;
    if (res) res.hidden = true;
    var r = document.getElementById('zod-result'); if (r) r.innerHTML = '';
    document.body.classList.remove('has-result');
    if (scroll) {
      try { window.scrollTo({ top: 0, behavior: F.reduceMotion() ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    }
  }

  function showResult(sign, opts) {
    opts = opts || {};
    var date = opts.date || F.kstToday();
    var f = buildFortune(sign, date);
    state.sign = sign; state.fortune = f; state.date = date;

    var resSection = document.getElementById('zod-result-section');
    var resEl = document.getElementById('zod-result');
    var pickEl = document.getElementById('zod-pick');

    resEl.innerHTML = buildResultHtml(f);
    if (pickEl) pickEl.hidden = true;
    resSection.hidden = false;
    document.body.classList.add('has-result');

    if (window.SajuMascot) {
      var ms = resEl.querySelectorAll('.mascot');
      for (var i = 0; i < ms.length; i++) window.SajuMascot.attach(ms[i]);
      setTimeout(function () { try { window.SajuMascot.greet(); } catch (e) {} }, 400);
    }
    resEl.classList.remove('is-open');
    void resEl.offsetWidth;
    resEl.classList.add('is-open');
    F.markTalk(f.mascotLine);

    var shareUrl = location.origin + location.pathname + '?s=' + sign.id;
    var btnCopy = document.getElementById('zod-btn-copy');
    var btnCard = document.getElementById('zod-btn-card');
    var btnAgain = document.getElementById('zod-btn-again');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      F.copyText(shareUrl).then(function () { F.toast('결과 링크를 복사했어요!'); })
        .catch(function () { F.toast('링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.'); });
    });
    if (btnCard) btnCard.addEventListener('click', function () {
      var cv;
      try { cv = renderCard(f); }
      catch (e) { F.toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
      var filename = 'saju-han-jang_zodiac_' + sign.id + '_' + F.dateStamp() + '.png';
      F.saveCanvas(cv, filename, sign.ko + ' 오늘의 별자리 운세 — 사주 한 장', sign.ko + ' 오늘의 별자리 운세 · 사주 한 장', btnCard);
    });
    if (btnAgain) btnAgain.addEventListener('click', function () {
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      showPick(true);
      F.markTalk(HERO_LINE);
    });

    if (opts.scroll !== false) {
      setTimeout(function () {
        try {
          var y = resSection.getBoundingClientRect().top + window.scrollY - 62;
          window.scrollTo({ top: Math.max(0, y), behavior: F.reduceMotion() ? 'auto' : 'smooth' });
        } catch (e) {}
      }, 70);
    }
  }

  var HERO_LINE = '오늘 밤하늘엔 당신의 별이 떠 있어요. 태어난 달을 알려주시면, 오늘의 기운을 읽어 드릴게요.';

  function renderGrid() {
    var grid = document.getElementById('zod-grid');
    if (!grid) return;
    grid.innerHTML = SIGNS.map(function (s) {
      return '<button type="button" class="zod-card" data-sign="' + s.id + '" aria-label="' + esc(s.ko + ' ' + dateRangeText(s) + ' 오늘의 운세 보기') + '">' +
        '<span class="zod-card__sym" style="--el:' + ELEM_COLOR[s.el] + '" aria-hidden="true">' + s.sym + '</span>' +
        '<span class="zod-card__name">' + esc(s.ko) + '</span>' +
        '<span class="zod-card__range">' + esc(dateRangeShort(s)) + '</span>' +
      '</button>';
    }).join('');
    grid.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.zod-card') : null;
      if (!btn) return;
      var s = signById(btn.getAttribute('data-sign'));
      if (!s) return;
      try { history.pushState(null, '', location.pathname + '?s=' + s.id); } catch (e) {}
      if (F.Bgm) F.Bgm.pluck([523.25, 659.25, 783.99]);
      showResult(s, { scroll: true });
    });
  }

  function init() {
    var root = document.getElementById('zod-main');
    if (!root) return;

    renderGrid();

    // 생일로 별자리 찾기
    var form = document.getElementById('zod-birth-form');
    var input = document.getElementById('zod-birth');
    var help = document.getElementById('zod-birth-help');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var p = F.parseDateStr(input && input.value);
        if (!p || !(p.y >= 1900 && p.y <= 2100)) {
          if (help) { help.textContent = '양력 생일을 먼저 골라 주세요.'; help.classList.add('is-error'); }
          F.toast('태어난 날(양력)을 골라 주세요.');
          try { if (input) input.focus(); } catch (e) {}
          return;
        }
        var dim = new Date(p.y, p.m, 0).getDate();
        if (p.m < 1 || p.m > 12 || p.d < 1 || p.d > dim) {
          if (help) { help.textContent = '달력에 없는 날짜예요. 다시 확인해 주세요.'; help.classList.add('is-error'); }
          return;
        }
        var s = signOfDate(p.m, p.d);
        if (!s) return;
        if (help) { help.textContent = p.y + '년 ' + p.m + '월 ' + p.d + '일은 ' + s.ko + '(' + s.en + ')예요. 오늘의 운세를 펼쳐 드릴게요.'; help.classList.remove('is-error'); }
        try { history.pushState(null, '', location.pathname + '?s=' + s.id); } catch (e) {}
        if (F.Bgm) F.Bgm.pluck([523.25, 659.25, 783.99]);
        showResult(s, { scroll: true });
      });
    }

    // 풍악 · 스크롤 그림자
    if (F.Bgm) F.Bgm.init();
    function upd() { document.body.classList.toggle('is-scrolled', window.scrollY > 24); }
    window.addEventListener('scroll', upd, { passive: true });
    upd();

    // 주소에 별자리가 있으면 바로 결과
    var q = readSignQuery();
    if (q) { showResult(q, { scroll: false }); return; }
    F.markTalk(HERO_LINE);
  }

  window.SajuZodiac = {
    SIGNS: SIGNS,
    signOfDate: signOfDate,
    signById: signById,
    compatList: compatList,
    buildFortune: buildFortune,
    renderCard: renderCard,
    showResult: showResult,
    getState: function () { return state; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();

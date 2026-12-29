/* 사주 한 장 — 둘이 궁합 (match.html)
   * 계산: vendor/lunar.js (lunar-javascript 1.7.9, MIT)
   *   - 두 사람의 만세력 일주(천간·지지)와 오행을 뽑아
   *     천간 합(天干合)/충(沖)/상생·상극, 지지 육합(六合)/삼합(三合)/충(沖)을 판별한다.
   *   - (태어난 시각을 아는 경우) 두 사람의 시지(時支) 관계도 조금 보탠다.
   *   - 총점(0~100)·4가지 지표·이유·부딪힘·한마디는 두 사람 일주의 결정론적 씨앗에서 나온다.
   *     같은 두 사람이면 관계(연인/친구)를 바꾸어도 점수는 같고 문구만 달라진다.
   * 서버 전송·쿠키·추적 없음. 입력값은 주소 쿼리에만 담긴다.
   * 풀이 문장은 모두 창작한 오락·참고용이며 실제 통계·심리 검사가 아니다. */
(function () {
  'use strict';

  var F = window.Fortune;
  var esc = F.esc, pad2 = F.pad2, pick = F.pick;

  /* ============================================================
     상수 · 매핑
     ============================================================ */
  var WX_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
  var WX_COLOR = { 목: '#2f9587', 화: '#cf4b34', 토: '#b07a3c', 금: '#7e8794', 수: '#2f4f9e' };
  var GAN_WX = { 甲: '목', 乙: '목', 丙: '화', 丁: '화', 戊: '토', 己: '토', 庚: '금', 辛: '금', 壬: '수', 癸: '수' };
  var ZHI_WX = { 子: '수', 丑: '토', 寅: '목', 卯: '목', 辰: '토', 巳: '화', 午: '화', 未: '토', 申: '금', 酉: '금', 戌: '토', 亥: '수' };
  var GAN_KO = { 甲: '갑', 乙: '을', 丙: '병', 丁: '정', 戊: '무', 己: '기', 庚: '경', 辛: '신', 壬: '임', 癸: '계' };
  var ZHI_KO = { 子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사', 午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해' };
  var ZHI_ANIMAL = { 子: '쥐', 丑: '소', 寅: '호랑이', 卯: '토끼', 辰: '용', 巳: '뱀', 午: '말', 未: '양', 申: '원숭이', 酉: '닭', 戌: '개', 亥: '돼지' };
  var GENERATES = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' }; // 내가 낳는 기운
  var CONTROLS = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };  // 내가 다스리는 기운
  var GENDER_KO = { f: '여성', m: '남성' };
  /* 여섯 관계 — 연인 · 부부 · 우정 · 형제 · 남매 · 자매 */
  var REL_KEYS = ['love', 'spouse', 'friend', 'brother', 'sibling_mf', 'sister'];
  var REL_KO = {
    love: '연인 궁합', spouse: '부부 궁합', friend: '우정 궁합',
    brother: '형제 궁합', sibling_mf: '남매 궁합', sister: '자매 궁합'
  };
  function normRel(v) { return REL_KEYS.indexOf(v) !== -1 ? v : 'love'; }

  /* 천간 합(天干五合) · 충(天干沖) */
  var GAN_HAP = { 甲: '己', 己: '甲', 乙: '庚', 庚: '乙', 丙: '辛', 辛: '丙', 丁: '壬', 壬: '丁', 戊: '癸', 癸: '戊' };
  var GAN_HAP_EL = { 甲: '토', 己: '토', 乙: '금', 庚: '금', 丙: '수', 辛: '수', 丁: '목', 壬: '목', 戊: '화', 癸: '화' };
  var GAN_CHUNG = { 甲: '庚', 庚: '甲', 乙: '辛', 辛: '乙', 丙: '壬', 壬: '丙', 丁: '癸', 癸: '丁' };

  /* 지지 관계 — 육합 · 삼합 · 충 */
  var CHUNG = { 子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅', 卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳' };
  var YUKHAP = { 子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯', 辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午' };
  var YUKHAP_EL = { 子: '토', 丑: '토', 寅: '목', 亥: '목', 卯: '화', 戌: '화', 辰: '금', 酉: '금', 巳: '수', 申: '수', 午: '토', 未: '토' };
  var SAMHAP = [
    { zhi: ['申', '子', '辰'], name: '申子辰', el: '수' },
    { zhi: ['寅', '午', '戌'], name: '寅午戌', el: '화' },
    { zhi: ['巳', '酉', '丑'], name: '巳酉丑', el: '금' },
    { zhi: ['亥', '卯', '未'], name: '亥卯未', el: '목' }
  ];

  /* ============================================================
     관계 판별
     ============================================================ */
  function elRelation(e1, e2) {
    if (e1 === e2) return { key: 'same', tone: 1, label: e1 + ' 비화' };
    if (GENERATES[e1] === e2) return { key: 'gen', tone: 1, label: e1 + '生' + e2 };
    if (GENERATES[e2] === e1) return { key: 'gen2', tone: 1, label: e2 + '生' + e1 };
    if (CONTROLS[e1] === e2) return { key: 'ctl', tone: -1, label: e1 + '剋' + e2 };
    return { key: 'ctl2', tone: -1, label: e2 + '剋' + e1 };
  }

  function stemRelation(g1, g2) {
    if (GAN_HAP[g1] === g2) {
      var hel = GAN_HAP_EL[g1];
      return {
        type: 'hap', short: '천간 합(合)', label: '천간 합(合) · ' + g1 + g2 + ' → ' + hel + ' 기운',
        tone: 2, score: 10, color: '#2f9587',
        good: '천간이 합(合)을 이루오. ' + g1 + '(' + GAN_WX[g1] + ')과 ' + g2 + '(' + GAN_WX[g2] + ')이 서로 끌어당겨 ' + hel + ' 기운으로 뭉치는 사이요.',
        bad: ''
      };
    }
    if (GAN_CHUNG[g1] === g2) {
      return {
        type: 'chung', short: '천간 충(沖)', label: '천간 충(沖) · ' + g1 + g2,
        tone: -2, score: -8, color: '#b93a2b', good: '',
        bad: '천간이 정면으로 부딪히는 충(沖)이오. ' + g1 + '(' + GAN_WX[g1] + ')과 ' + g2 + '(' + GAN_WX[g2] + ')이 서로 밀어내니, 말 한 마디가 날카로워지지 않게 한 박자 늦춰 말하시오.'
      };
    }
    if (g1 === g2) {
      return {
        type: 'same', short: '천간 비화', label: '같은 천간 · ' + g1 + g1,
        tone: 1, score: 4, color: '#a97f34',
        good: '두 사람의 일간이 같은 ' + g1 + '(' + GAN_WX[g1] + ') 기운이오. 생각의 결이 닮아 말이 통하고 곁에 있으면 마음이 놓이는 사이요.',
        bad: ''
      };
    }
    var e1 = GAN_WX[g1], e2 = GAN_WX[g2];
    if (e1 === e2) {
      return {
        type: 'same', short: '천간 비화', label: '천간 비화 · ' + g1 + g2 + ' (' + e1 + ')',
        tone: 1, score: 4, color: '#a97f34',
        good: '두 사람의 천간이 같은 ' + e1 + '(' + WX_HANJA[e1] + ') 기운이오. 생각의 결이 닮아 말이 통하고 곁에 있으면 마음이 놓이는 사이요.',
        bad: ''
      };
    }
    var er = elRelation(e1, e2);
    if (er.tone > 0) {
      return {
        type: 'gen', short: '천간 상생', label: '천간 상생 · ' + er.label,
        tone: 1, score: 6, color: '#2f9587',
        good: '한쪽의 ' + e1 + ' 기운과 다른 쪽의 ' + e2 + ' 기운이 서로를 낳아 주는 상생이오. 먼저 다가가 챙겨 주고 키워 주는 사이요.',
        bad: ''
      };
    }
    return {
      type: 'ctl', short: '천간 상극', label: '천간 상극 · ' + er.label,
      tone: -1, score: -4, color: '#b93a2b', good: '',
      bad: '한쪽의 ' + e1 + ' 기운과 다른 쪽의 ' + e2 + ' 기운이 서로 누르는 상극이오. 한쪽이 앞서면 다른 쪽이 지치기 쉬우니, 옥죄기보다 납작한 말로 풀어 보시오.'
    };
  }

  function branchRelation(z1, z2) {
    if (z1 === z2) {
      return {
        type: 'same', short: '지지 동일', label: '지지 동일 · ' + z1 + z1,
        tone: 1, score: 3, color: '#a97f34',
        good: '일지가 같은 ' + z1 + '(' + ZHI_ANIMAL[z1] + ')요. 닮은꼴이라 편안하고 말이 통하나, 고집까지 닮았으니 한 발씩 물러서면 더 좋소.',
        bad: ''
      };
    }
    if (CHUNG[z1] === z2) {
      return {
        type: 'chung', short: '지지 충(沖)', label: '지지 충(沖) · ' + z1 + z2,
        tone: -2, score: -9, color: '#b93a2b', good: '',
        bad: '일지가 정면으로 부딪히는 충(沖)이오. ' + z1 + '(' + ZHI_ANIMAL[z1] + ')과 ' + z2 + '(' + ZHI_ANIMAL[z2] + ')이 서로 밀어내니, 고집과 생활 리듬이 어긋나기 쉬워 각자의 시간을 존중해야 하오.'
      };
    }
    if (YUKHAP[z1] === z2) {
      var yel = YUKHAP_EL[z1];
      return {
        type: 'yukhap', short: '지지 육합(六合)', label: '지지 육합(六合) · ' + z1 + z2 + ' → ' + yel + ' 기운',
        tone: 2, score: 10, color: '#2f9587',
        good: '일지가 육합(六合)을 이루오. ' + z1 + '(' + ZHI_ANIMAL[z1] + ')과 ' + z2 + '(' + ZHI_ANIMAL[z2] + ')이 ' + yel + ' 기운으로 끌어안으니, 생활 리듬과 속마음이 착 붙는 사이요.',
        bad: ''
      };
    }
    for (var i = 0; i < SAMHAP.length; i++) {
      if (SAMHAP[i].zhi.indexOf(z1) !== -1 && SAMHAP[i].zhi.indexOf(z2) !== -1) {
        return {
          type: 'samhap', short: '지지 삼합', label: '지지 삼합(三合) · ' + SAMHAP[i].name,
          tone: 2, score: 8, color: '#2f4f9e',
          good: '일지가 ' + SAMHAP[i].name + ' 삼합(三合)의 한 식구요. 같은 ' + SAMHAP[i].el + ' 기운이 모여, 함께 무슨 일을 벌이면 뜻이 커지는 사이요.',
          bad: ''
        };
      }
    }
    return {
      type: 'neutral', short: '지지 평온', label: '지지 평온 · ' + z1 + z2,
      tone: 0, score: 0, color: '#6a5c44', good: '', bad: ''
    };
  }

  /* ============================================================
     등급 · 문구
     ============================================================ */
  /* 관계별 등급 이름 (같은 총점이라도 관계마다 다른 이름) */
  var GRADE_TABLE = {
    love: [[92, '천생연분'], [82, '찰떡궁합'], [72, '설레는 인연'], [62, '천천히 맞춰 가는 사이'], [50, '결이 다른 사이'], [0, '느린 인연, 오래 볼 인연']],
    spouse: [[92, '백년해로'], [82, '평안한 부부'], [72, '정 드는 부부'], [62, '맞춰 가는 부부'], [50, '손발을 맞춰 갈 부부'], [0, '느리게 익는 부부']],
    friend: [[92, '평생 단짝'], [82, '찰떡 호흡'], [72, '잘 통하는 사이'], [62, '맞춰 가는 친구'], [50, '결이 다른 친구'], [0, '천천히 가까워질 사이']],
    brother: [[92, '한솥밥 같은 형제'], [82, '든든한 형제'], [72, '정 두터운 형제'], [62, '맞춰 가는 형제'], [50, '결이 다른 형제'], [0, '천천히 가까워질 형제']],
    sibling_mf: [[92, '환상의 남매'], [82, '찰떡 남매'], [72, '티격태격 정 드는 남매'], [62, '맞춰 가는 남매'], [50, '결이 다른 남매'], [0, '천천히 가까워질 남매']],
    sister: [[92, '환상의 자매'], [82, '찰떡 자매'], [72, '정 두터운 자매'], [62, '맞춰 가는 자매'], [50, '결이 다른 자매'], [0, '천천히 가까워질 자매']]
  };
  function gradeOf(total, rel) {
    var table = GRADE_TABLE[normRel(rel)];
    for (var i = 0; i < table.length; i++) if (total >= table[i][0]) return table[i][1];
    return table[table.length - 1][1];
  }
  function tierOf(n) { return n >= 80 ? 'high' : n >= 60 ? 'mid' : 'low'; }

  /* 4지표 — 순서와 계산(chem·talk·real·fight)은 같고 관계마다 이름이 달라진다 */
  var METRIC_DEFS = [
    { key: 'chem', labels: { love: '설렘·케미', spouse: '생활 합', friend: '의리·신뢰', brother: '자존심·균형', sibling_mf: '현실 케미', sister: '공감·정서' }, color: '#cf4b34' },
    { key: 'talk', labels: { love: '티키타카', spouse: '재정·살림', friend: '티키타카', brother: '역할 분담', sibling_mf: '선 넘기 주의', sister: '대화·수다' }, color: '#2f9587' },
    { key: 'real', labels: { love: '현실 합', spouse: '대화·배려', friend: '여행·돈 합', brother: '부모·집안 소통', sibling_mf: '서로 챙길 때', sister: '비교심 거리' }, color: '#a97f34' },
    { key: 'fight', labels: { love: '싸울 때', spouse: '다툴 때', friend: '서운할 때', brother: '부딪힐 때', sibling_mf: '화해 타이밍', sister: '오래 지키는 법' }, color: '#2f4f9e' }
  ];
  var METRIC_NOTES = {
    chem: {
      love: { high: '눈이 마주치면 먼저 웃게 되는 사이요.', mid: '천천히 온기가 번지는 사이요.', low: '아직은 마음의 속도를 맞춰 가는 중이오.' },
      spouse: { high: '아침저녁 부대끼는 살림 속에서도 손발이 척척 맞소.', mid: '생활은 맞춰 가는 중이오. 작은 습관부터 하나씩 맞춰 보시오.', low: '생활 리듬이 달라 초반엔 부딪히기 쉬우니 집안일 규칙을 정해 두시오.' },
      friend: { high: '말없이도 의리가 통하는, 오래 믿고 갈 사이요.', mid: '알수록 믿음이 쌓이는 사이요.', low: '믿음을 쌓아 가는 중이오. 작은 약속부터 지켜 보시오.' },
      brother: { high: '각자의 자리를 지키며 힘의 균형이 잘 맞는 사이요.', mid: '자존심 세우지 않고 서로를 인정하면 좋아지오.', low: '서로 앞서려는 마음이 크니 한 발씩 물러서는 연습이 필요하오.' },
      sibling_mf: { high: '현실 감각이 잘 통해, 함께 일을 도모하면 척척 굴러가오.', mid: '현실적인 이야기는 맞춰 가면 되오.', low: '현실 문제를 보는 눈이 달라 자주 부딪히니 말로 정해 두시오.' },
      sister: { high: '말하지 않아도 마음의 결이 착 감기는 사이요.', mid: '정서는 천천히 닿아 가는 중이오.', low: '공감의 방식이 달라 서운할 수 있으니 한 번 더 물어 보시오.' }
    },
    talk: {
      love: { high: '말을 던지면 받아치는 호흡이 착착 맞소.', mid: '대화가 고만고만하게 이어지오.', low: '한 마디가 어색할 땐 문자로 한 걸음 늦춰 보시오.' },
      spouse: { high: '돈 쓰는 셈과 살림 솜씨가 찰떡이오. 한 사람이 맡아도 다른 사람이 믿을 만하오.', mid: '재정은 기록하고 살림은 나누면 금세 맞춰지오.', low: '돈 이야기는 서로 다르게 태어났으니 통장을 함께 열어 두는 편이 좋소.' },
      friend: { high: '농담을 던지면 받아치는 호흡이 착착 맞소. 말이 끊이지 않는 사이요.', mid: '대화가 고만고만하게 이어져도 웃으며 넘기는 사이요.', low: '말문이 막힐 땐 급한 이야기부터 천천히 꺼내 보시오.' },
      brother: { high: '역할 분담이 척척이오. 힘든 자리도 서로 나눠 맡는 사이요.', mid: '집안일이든 부모님 일이든 나누는 말이 잘 통하면 좋아지오.', low: '역할이 한쪽에 쏠리기 쉬우니 무슨 일을 누가 맡을지 분명히 정하시오.' },
      sibling_mf: { high: '선을 잘 지키는 사이요. 농담에도 선이 있어 서로 편하오.', mid: '장난이 지나치지 않게만 하면 좋은 사이요.', low: '선을 넘는 장난이나 말이 생기기 쉬우니 멈출 때를 서로 정해 두시오.' },
      sister: { high: '말이 통하는 수다 친구 같은 사이요. 이야기판이 열리면 끝이 없소.', mid: '대화는 가끔 어긋나도 웃으며 넘길 수 있소.', low: '말이 길어지면 서운한 말이 섞이니 짧게라도 쉬어 가시오.' }
    },
    real: {
      love: { high: '돈·일정·생활 리듬까지 손발이 맞소.', mid: '현실적인 부분은 맞춰 가면 되오.', low: '현실 문제는 미리 말로 정해 두어야 하오.' },
      spouse: { high: '부부 대화에 고맙다는 말을 아끼지 않는 사이요.', mid: '배려는 말로 해야 통하오. 고마우면 고맙다고 하시오.', low: '말이 짧아지기 쉬우니 하루 한 마디라도 다정하게 건네 보시오.' },
      friend: { high: '여행을 가든 돈을 나누든 셈이 깔끔해 뒤탈이 없소.', mid: '돈 이야기는 미리 정해 두면 편하게 오가는 사이요.', low: '여행이나 돈 문제는 미리 기준을 정해 두어야 서운함이 없소.' },
      brother: { high: '부모님과 집안 이야기가 잘 통하는 사이요. 집안 일에도 손발이 맞소.', mid: '집안 이야기는 한쪽만 짊어지지 말고 함께 나누시오.', low: '부모님·집안 문제에 생각이 달라 부딪히기 쉬우니 서로의 입장을 먼저 들어 주시오.' },
      sibling_mf: { high: '없는 것도 챙겨 주는, 뒤구멍을 막아 주는 사이요.', mid: '챙겨 주는 마음은 있으나 표현이 조금 서툴 뿐이오.', low: '챙기려는 마음이 통하기 전에 서운함이 쌓이니 먼저 물어 보시오.' },
      sister: { high: '서로를 비교하지 않고 각자의 자리를 응원하는 사이요.', mid: '잦은 비교로 서운해지지 않도록 조심하면 좋소.', low: '남과 비교하는 마음이 커지기 쉬우니 각자의 속도를 인정해 주시오.' }
    },
    fight: {
      love: { high: '어긋나도 금방 풀고 금방 웃는 사이요.', mid: '한숨 돌리면 풀리는 사이요.', low: '화가 오르면 하룻밤 식히고 말하시오.' },
      spouse: { high: '다투어도 밤을 넘기지 않소. 한 사람이 먼저 손을 내미는 사이요.', mid: '한숨 돌리면 풀리오. 화가 가시기 전에 결론 내지 마시오.', low: '말다툼이 길어지면 등 돌리기 쉬우니 먼저 한 박자 쉬시오.' },
      friend: { high: '의견이 갈려도 금방 풀리는 사이요.', mid: '한 번 쉬었다 말하면 풀리오.', low: '서운해도 말을 아끼지 말고 짧게라도 이유를 말하시오.' },
      brother: { high: '부딪혀도 금방 돌아서는 사이요. 남는 건 정뿐이오.', mid: '한 번 쉬었다가 말하면 풀리오.', low: '부딪히면 서로 말을 아끼기 쉬우니 먼저 안부라도 건네 보시오.' },
      sibling_mf: { high: '화해의 때를 아는 사이요. 한 김 식으면 먼저 다가가오.', mid: '한 박자 쉬었다가 먼저 말을 트면 풀리오.', low: '화해 타이밍을 놓치면 서운함이 오래 남으니 그날 안에 털어 보시오.' },
      sister: { high: '오래오래 정을 지키는 법을 아는 사이요.', mid: '작은 다툼도 고맙다는 말 한 마디면 녹아요.', low: '정이 쌓이기까지 시간이 걸리오. 서두르지 말고 작은 약속부터 지키시오.' }
    }
  };

  var REASON_POOL = {
    love: [
      '함께 있으면 마음이 놓이고, 없는 자리가 허전하게 느껴질 만큼 정이 드는 결이오.',
      '서로의 부족한 기운을 채워 주어, 둘이 있으면 온기가 한 겹 더 도는 사이요.',
      '싸우고도 금방 다시 손을 잡는, 정이 깊은 인연의 결이오.',
      '한 사람이 지칠 때 다른 한 사람이 기대어 주는, 등 뒤처럼 든든한 사이요.'
    ],
    spouse: [
      '한솥밥을 먹는 두 사람의 기운이 서로를 채워, 밥상머리에 온기가 도는 사이요.',
      '서로의 부족한 기운을 채워 주어, 한 사람이 기울면 다른 사람이 기대어 주는 사이요.',
      '살림과 집안의 큰일을 함께 지려는 의리가 기운에 배어 있소.',
      '다투어도 자리를 뜨지 않는, 정이 깊은 부부의 인연이오.'
    ],
    friend: [
      '함께 있으면 시간 가는 줄 모르고 웃는, 편한 친구의 결이오.',
      '한 사람이 지칠 때 다른 한 사람이 말없이 곁을 지켜 주는 사이요.',
      '취향이 달라도 서로의 세계를 재미있게 바라봐 주는, 넓어지는 인연이오.',
      '오래 떨어져 있어도 만나면 어제처럼 이어지는, 끈끈한 정이 있소.'
    ],
    brother: [
      '한 핏줄로 태어난 기운이 서로를 북돋아, 어려울 때 먼저 손을 내미는 사이요.',
      '각자의 자리를 지키면서도 집안의 큰일에는 발을 맞추는 든든한 결이오.',
      '말은 투박해도 속정은 깊어, 곁에 있으면 마음이 놓이는 사이요.',
      '멀리 살아도 안부 한 마디면 어릴 적처럼 가까워지는 사이요.'
    ],
    sibling_mf: [
      '남매로 태어난 기운이 현실 감각을 보태, 무슨 일을 벌여도 서로를 챙기는 사이요.',
      '농담은 과해도 위기 앞에서는 누구보다 먼저 나서는 의리가 있소.',
      '서로의 부족한 기운을 현실 속에서 채워 주는, 손발이 맞는 남매요.',
      '티격태격해도 남는 것은 서로를 향한 정뿐인 사이요.'
    ],
    sister: [
      '자매로 태어난 기운이 마음결을 닮아, 말하지 않아도 서로의 속을 읽는 사이요.',
      '기쁜 일도 슬픈 일도 나눠 이야기하고 싶어지는, 정서가 통하는 사이요.',
      '각자의 삶을 응원하며 멀리서도 마음으로 이어지는 정이 깊은 결이오.',
      '오래된 이야기와 최근의 이야기를 나눌 수 있는, 곁이 편한 사이요.'
    ]
  };
  var CAUTION_POOL = {
    love: [
      '서로 다르게 태어났으니 표현 방식을 바꿔 주는 연습이 필요하오. 서운함은 그날 안에 말로 풀어 두시오.',
      '서로를 너무 짐작하고 넘어가지 마시오. 물어보고 확인하는 한 마디가 오해를 막소.',
      '기대를 크게 걸어 두면 작은 어긋남에도 크게 다치오. 서로의 속도를 맞춰 가시오.',
      '바쁠 때일수록 안부 한 줄이 관계의 온도를 지켜 주오. 연락을 아끼지 마시오.'
    ],
    spouse: [
      '부부일수록 당연하다 여기지 말고 고마움을 말로 해야 정이 마르지 않소. 한 달에 한 번은 둘만의 밥상을 차려 보시오.',
      '살림과 돈의 몫을 한쪽에 몰아 두면 서운함이 쌓이오. 규칙은 함께 정하고 함께 고치시오.',
      '집안 일과 부모님 사이에서 서로를 탓하기 전에, 같은 편에 서서 생각하시오.',
      '다툰 날일수록 말이 짧아지니 한 박자 쉬었다가 손을 먼저 내미시오.'
    ],
    friend: [
      '친할수록 말이 앞서기 쉬우니, 서운한 일은 그날 안에 짧게라도 말해 두어야 하오.',
      '서로의 시간은 다르니 약속과 부탁은 미리 정해 두는 편이 좋소.',
      '가까운 사이일수록 고마움을 표현하면 관계가 더 오래가오. 챙긴 것을 당연히 여기지 마시오.'
    ],
    brother: [
      '어릴 적 서열과 자존심이 어른이 되어서도 남기 쉬우니, 말 한 마디에 힘을 빼 보시오.',
      '부모님 일과 집안 일을 한쪽만 떠안지 않도록 역할을 글로 정해 두시오.',
      '서로 다른 길을 살아도 자주 안부를 물어야 정이 마르지 않소.'
    ],
    sibling_mf: [
      '가까운 사이라고 선을 넘는 농담이나 간섭을 삼가야 서운함이 쌓이지 않소.',
      '돈을 빌리거나 부탁할 일은 말로 그르지 말고 기한과 형식을 분명히 하시오.',
      '화해 타이밍을 놓치면 서운함이 오래 남으니 한 김 식으면 먼저 말을 트시오.'
    ],
    sister: [
      '서로를 비교하는 마음이 드는 순간 정이 상하니, 각자의 속도와 자리를 인정해 주시오.',
      '가까운 사이라 말이 짧아지고 고마움을 잊기 쉬우니 표현을 아끼지 마시오.',
      '서운함은 쌓기 전에 한 번 더 물어보고 풀어 두어야 오래 지키는 법이오.'
    ]
  };

  var MASCOT_LINES = {
    love: {
      high: [
        '두 사람의 기운이 곱게 맞물렸소. 서로가 서로에게 복이 되는 인연이니, 오늘 한 마디 다정하게 건네 보시오.',
        '합이 살아 있는 사이요. 마음에 들어 두었거든 서두르지 말고 오래오래 꾸준히 챙기시오.'
      ],
      mid: [
        '크게 부딪히지는 않으나 작은 온도를 맞춰 가야 하는 사이요. 상대의 말끝을 한 번 더 들어 주시오.',
        '기운이 고만고만하게 흐르오. 서로가 편한 쪽으로만 기대지 말고 한 걸음씩 다가가시오.'
      ],
      low: [
        '두 사람의 기운이 서로 다른 결로 태어났소. 다름을 탓하기보다 서로의 속도를 맞춰 가는 정성이 필요하오.',
        '쉽게 뜨겁지 않아도 오래 볼 인연이오. 서두르지 말고 서로를 알아 가는 시간을 가지시오.'
      ]
    },
    spouse: {
      high: [
        '두 사람의 기운이 살림처럼 곱게 어울렸소. 서로가 서로에게 의지가 되는 부부요, 오늘도 고맙다는 한 마디를 건네 보시오.',
        '한솥밥 먹는 사이에 정이 깊이 배었소. 큰일일수록 먼저 같은 편에 서는 부부가 되시오.'
      ],
      mid: [
        '부대끼며 맞춰 가는 사이요. 작은 습관 하나를 함께 정하면 살림이 한결 편안해지오.',
        '기운이 고만고만하게 흐르오. 서로의 시간을 존중하고 고마움을 말로 하면 정이 더 깊어지오.'
      ],
      low: [
        '생활 리듬이 달라 초반엔 어긋남이 있겠으나, 말로 정하고 양보하는 정성이 부부를 지키오.',
        '쉽게 뜨겁지 않아도 오래 가는 부부의 결이오. 서로의 속도를 맞춰 가는 시간을 가지시오.'
      ]
    },
    friend: {
      high: [
        '두 사람의 기운이 서로를 북돋아 주오. 함께 있으면 좋은 일이 두 배가 되는 사이니, 오늘 한 번 크게 웃어 보시오.',
        '호흡이 척척 맞는 사이요. 어려운 일이 있거든 혼자 끙끙대지 말고 이 사람에게 털어놓으시오.'
      ],
      mid: [
        '편하게 오갈 수 있는 사이요. 작은 약속 하나를 지키면 정이 더 두터워지오.',
        '기운이 고만고만하게 흐르오. 서로의 영역을 존중하면 오래오래 좋은 친구로 남을 것이오.'
      ],
      low: [
        '서로 다른 결이라 처음엔 어색할 수 있소. 다름을 배우는 마음으로 한 걸음씩 다가가시오.',
        '가까워지는 데 시간이 걸리는 인연이오. 조급해하지 말고 자주 얼굴을 보는 편이 좋소.'
      ]
    },
    brother: {
      high: [
        '한 핏줄의 기운이 서로를 든든하게 받쳐 주오. 어려운 일이 있거든 형제끼리 손을 맞잡으시오.',
        '자존심을 내려놓고 등을 보여도 되는 사이요. 오늘 한 번 안부를 먼저 건네 보시오.'
      ],
      mid: [
        '자존심 사이에 거리감이 조금 있으나, 말 한 마디면 가까워질 사이요.',
        '각자의 자리가 다르듯 생각도 다르오. 다름을 인정하면 오래 든든한 형제로 남을 것이오.'
      ],
      low: [
        '어릴 적 서열이 남아 부딪히기 쉬우나, 한 발씩 물러서면 정이 다시 흐르오.',
        '멀어지기 쉬운 시기이니 작은 안부와 집안 일을 함께 나누는 편이 좋소.'
      ]
    },
    sibling_mf: {
      high: [
        '티격태격해도 위기 앞에서는 누구보다 먼저 나서는 남매요. 오늘 한 번 웃으며 연락해 보시오.',
        '현실 감각이 잘 통하는 사이요. 무슨 일이 있어도 서로를 챙기는 마음을 아끼지 마시오.'
      ],
      mid: [
        '장난과 진담 사이를 오가는 사이요. 선만 지키면 오래 편한 남매로 남을 것이오.',
        '기운이 고만고만하게 흐르오. 서운한 일은 그날 안에 웃으며 풀어 두시오.'
      ],
      low: [
        '선을 넘는 말에 서운함이 쌓이기 쉬우니, 한 박자 늦춰 말하는 남매가 되시오.',
        '화해 타이밍을 놓치지 말고 한 김 식으면 먼저 말을 트시오. 남매는 늘 같은 편이오.'
      ]
    },
    sister: {
      high: [
        '말하지 않아도 마음이 통하는 자매요. 기쁜 일이 있거든 먼저 이 사람에게 알리시오.',
        '서로의 삶을 응원하는 정이 깊은 사이요. 오늘 한 번 다정한 이야기를 나누어 보시오.'
      ],
      mid: [
        '이야기는 잘 통하나 비교하는 마음이 들지 않게 조심하면 더 가까워지오.',
        '기운이 고만고만하게 흐르오. 고맙고 미안한 말을 아끼지 않으면 정이 깊어지오.'
      ],
      low: [
        '각자의 속도가 달라 서운한 일이 있을 수 있으나, 비교하지 않고 곁을 지키면 정이 자라요.',
        '선을 지키며 한 걸음씩 다가가시오. 자매의 정은 천천히 오래 익는 법이오.'
      ]
    }
  };

  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  /* ============================================================
     입력 검증 · 계산
     ============================================================ */
  function validatePerson(o) {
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
  function validateInput(o) {
    if (!o || !o.a || !o.b) return '두 사람의 생년월일을 모두 알려주세요.';
    var ea = validatePerson(o.a);
    if (ea) return '나: ' + ea;
    var eb = validatePerson(o.b);
    if (eb) return '상대방: ' + eb;
    return null;
  }

  function pillarsOf(o) {
    var hourKnown = !(o.hour === null || o.hour === undefined);
    var hCalc = hourKnown ? o.hour : 12;
    var lunar, solar;
    if (o.calendar === 'lunar') {
      lunar = Lunar.fromYmdHms(o.y, o.leap ? -o.m : o.m, o.d, hCalc, 0, 0);
      solar = lunar.getSolar();
    } else {
      solar = Solar.fromYmdHms(o.y, o.m, o.d, hCalc, 0, 0);
      lunar = solar.getLunar();
    }
    var ec = lunar.getEightChar();
    var gan = ec.getDayGan(), zhi = ec.getDayZhi();
    var p = {
      gan: gan, zhi: zhi, gz: gan + zhi, ko: GAN_KO[gan] + ZHI_KO[zhi],
      ganEl: GAN_WX[gan], zhiEl: ZHI_WX[zhi],
      monthGan: ec.getMonthGan(), monthZhi: ec.getMonthZhi(),
      yearGan: ec.getYearGan(), yearZhi: ec.getYearZhi(),
      timeGan: hourKnown ? ec.getTimeGan() : '', timeZhi: hourKnown ? ec.getTimeZhi() : '',
      hourKnown: hourKnown,
      animal: ZHI_ANIMAL[ec.getYearZhi()],
      gender: o.gender || '', name: (o.name || '').trim(),
      calendar: o.calendar, leap: !!o.leap, y: o.y, m: o.m, d: o.d, hour: o.hour
    };
    return p;
  }

  function pickDistinct(rng, pool, n, taken) {
    var out = [], guard = 0;
    while (out.length < n && guard < 40) {
      guard++;
      var t = pick(rng, pool);
      if ((!taken || taken.indexOf(t) === -1) && out.indexOf(t) === -1) out.push(t);
    }
    return out;
  }

  function calc(o) {
    var A = pillarsOf(o.a), B = pillarsOf(o.b);
    var rel = normRel(o.rel);

    var stemRel = stemRelation(A.gan, B.gan);
    var branchRel = branchRelation(A.zhi, B.zhi);
    var timeRel = null;
    if (A.timeZhi && B.timeZhi) timeRel = branchRelation(A.timeZhi, B.timeZhi);

    /* 결정론적 씨앗 — 순서를 바꿔도, 관계를 바꿔도 점수는 같다 */
    var pairKey = [A.gz, B.gz].sort().join('|');
    var seed = 'saju-match|' + pairKey;

    /* 총점 (0~100) */
    var rngScore = F.makeRng(seed + '|score');
    var base = 57 + Math.floor(rngScore() * 16); // 57~72
    var jitter = Math.round(rngScore() * 4 - 2);  // -2~+2
    var timeScore = timeRel ? timeRel.tone * 2 : 0;
    var total = clamp(base + stemRel.score + branchRel.score + timeScore + jitter, 28, 99);

    /* 4가지 지표 (0~100) */
    var rngM = F.makeRng(seed + '|metrics');
    var r1 = rngM(), r2 = rngM(), r3 = rngM(), r4 = rngM();
    var chem = clamp(Math.round(48 + stemRel.score * 1.6 + branchRel.score * 1.5 + timeScore + (r1 * 22 - 11)), 15, 99);
    var talk = clamp(Math.round(50 + stemRel.score * 1.1 + branchRel.score * 0.8 + (r2 * 24 - 12)), 15, 99);
    var real = clamp(Math.round(50 + branchRel.score * 0.9 + (stemRel.type === 'same' ? 4 : 0) + (branchRel.type === 'same' ? 3 : 0) + (r3 * 24 - 12)), 15, 99);
    var fight = clamp(Math.round(55 + (stemRel.score > 0 ? stemRel.score * 0.6 : stemRel.score * 0.9) + branchRel.score * 0.7 + (r4 * 24 - 12)), 15, 99);
    var values = { chem: chem, talk: talk, real: real, fight: fight };
    var metrics = METRIC_DEFS.map(function (d) {
      var v = values[d.key];
      var tier = tierOf(v);
      var note = METRIC_NOTES[d.key][rel][tier];
      return { key: d.key, label: d.labels[rel], value: v, tier: tier, note: note, color: d.color };
    });

    /* 잘 맞는 이유 · 부딪히는 포인트 */
    var reasons = [], cautions = [];
    if (stemRel.good) reasons.push(stemRel.good);
    if (stemRel.bad) cautions.push(stemRel.bad);
    if (branchRel.good) reasons.push(branchRel.good);
    if (branchRel.bad) cautions.push(branchRel.bad);
    if (timeRel) {
      if (timeRel.type === 'yukhap' || timeRel.type === 'samhap') {
        reasons.push('두 사람의 시지(時支)까지 ' + (timeRel.type === 'yukhap' ? '육합(六合)' : '삼합(三合)') + '을 이루오. 시간이 흘러도 정이 깊어지는 결이오.');
      } else if (timeRel.type === 'chung') {
        cautions.push('두 사람의 시지(時支)가 충(沖)을 이루오. 늦은 밤의 말다툼과 생활 시간대의 어긋남을 조심하시오.');
      } else if (timeRel.type === 'same') {
        reasons.push('두 사람의 시지(時支)도 같은 ' + A.timeZhi + '요. 생활 박자가 닮아 편해지는 사이요.');
      }
    }
    var rngR = F.makeRng(seed + '|reasons');
    var needR = Math.max(0, 2 - reasons.length);
    var addR = pickDistinct(rngR, REASON_POOL[rel], Math.min(needR, 3), reasons);
    reasons = reasons.concat(addR);
    if (reasons.length > 3) reasons = reasons.slice(0, 3);
    if (cautions.length === 0) {
      cautions = pickDistinct(rngR, CAUTION_POOL[rel], 1, []);
    } else if (cautions.length < 2 && reasons.length >= 3) {
      // 이미 부딪힘 항목이 하나 있으면 더 넣지 않는다
    }
    if (cautions.length > 2) cautions = cautions.slice(0, 2);

    var rngSay = F.makeRng(seed + '|say');
    var tier = tierOf(total);
    var say = pick(rngSay, MASCOT_LINES[rel][tier]);

    var aLabel = A.name || '나';
    var bLabel = B.name || '상대';
    var who = (A.name ? A.name + ' 님' : '나') + ' × ' + (B.name ? B.name + ' 님' : '상대');
    var genderLine = [];
    if (A.gender) genderLine.push(GENDER_KO[A.gender]);
    if (B.gender) genderLine.push(GENDER_KO[B.gender]);

    return {
      o: o, rel: rel, relKo: REL_KO[rel],
      A: A, B: B, aLabel: aLabel, bLabel: bLabel, who: who,
      genderA: A.gender ? GENDER_KO[A.gender] : '', genderB: B.gender ? GENDER_KO[B.gender] : '',
      stemRel: stemRel, branchRel: branchRel, timeRel: timeRel,
      total: total, grade: { name: gradeOf(total, rel), tier: tier },
      metrics: metrics, reasons: reasons, cautions: cautions,
      say: say, seed: seed
    };
  }

  /* ============================================================
     결과 HTML
     ============================================================ */
  function glyphHtml(ch, isGan, el) {
    return '<span class="mt-glyph" style="--wx:' + WX_COLOR[el] + '">' +
      '<b>' + esc(ch) + '</b>' +
      '<small>' + esc((isGan ? GAN_KO[ch] : ZHI_KO[ch]) + ' · ' + el + ' ' + WX_HANJA[el]) + '</small>' +
      '</span>';
  }
  function duoHtml(res) {
    var A = res.A, B = res.B;
    function side(label, p, sub) {
      return '<div class="mt-duo__side">' +
        '<span class="mt-duo__label">' + esc(label) + '</span>' +
        '<div class="mt-glyphs">' + glyphHtml(p.gan, true, p.ganEl) + glyphHtml(p.zhi, false, p.zhiEl) + '</div>' +
        '<span class="mt-duo__ko">' + esc(sub) + '</span>' +
      '</div>';
    }
    return '<div class="mt-duo reveal" style="--i:1">' +
      side(res.aLabel, A, A.ko + ' · 일간 ' + GAN_KO[A.gan] + A.ganEl) +
      '<span class="mt-duo__vs" aria-hidden="true">合</span>' +
      side(res.bLabel, B, B.ko + ' · 일간 ' + GAN_KO[B.gan] + B.ganEl) +
    '</div>';
  }
  function badgeHtml(text, color) {
    return '<span class="mt-badge" style="--bc:' + color + '">' + esc(text) + '</span>';
  }
  function metricHtml(m, i) {
    return '<div class="mt-metric reveal" style="--i:' + (4 + i) + '" aria-label="' + esc(m.label + ' 100점 만점에 ' + m.value + '점') + '">' +
      '<div class="mt-metric__top">' +
        '<span class="mt-metric__label">' + esc(m.label) + '</span>' +
        '<span class="mt-metric__num">' + m.value + '<small> / 100</small></span>' +
      '</div>' +
      '<div class="mt-metric__track" aria-hidden="true"><span class="mt-metric__fill" style="--w:' + m.value + '%;--bc:' + m.color + '"></span></div>' +
      '<p class="mt-metric__note">' + esc(m.note) + '</p>' +
    '</div>';
  }
  function tableRowHtml(p, label, gender) {
    return '<div class="mt-table__row" role="row">' +
      '<span role="cell" class="mt-table__who"><b>' + esc(label) + '</b><small>' + esc((gender || '성별 미상') + ' · ' + p.animal + '띠') + '</small></span>' +
      '<span role="cell" class="mt-table__gz">' + esc(p.gz) + '<small>' + esc(p.ko + ' · ' + p.ganEl + '·' + p.zhiEl) + '</small></span>' +
      '<span role="cell" class="mt-table__el">천간 <b style="color:' + WX_COLOR[p.ganEl] + '">' + esc(p.ganEl + '(' + WX_HANJA[p.ganEl] + ')') + '</b> · 지지 <b style="color:' + WX_COLOR[p.zhiEl] + '">' + esc(p.zhiEl + '(' + WX_HANJA[p.zhiEl] + ')') + '</b></span>' +
    '</div>';
  }

  function coupleBannerHtml(res) {
    var href = 'couple.html?' + buildCoupleQuery(res.o);
    return '<a class="mt-couple-banner reveal" style="--i:4" href="' + esc(href) + '">' +
      '<span class="mt-couple-banner__seal" aria-hidden="true">戀</span>' +
      '<span class="mt-couple-banner__body">' +
        '<b>연인 깊은 궁합</b>' +
        '<span>결혼운·속궁합·2027 권태기·화해법 깊게 보기 →</span>' +
      '</span>' +
    '</a>';
  }

  /* 결과값별 쿠팡 소품 키 — 궁합 점수대 5단계 */
  function affBand(total) {
    if (total >= 85) return 'best';
    if (total >= 72) return 'good';
    if (total >= 60) return 'balance';
    if (total >= 48) return 'real';
    return 'care';
  }

  function buildResultHtml(res) {
    var A = res.A, B = res.B;
    var timeNote = res.timeRel
      ? '시지 ' + A.timeZhi + ' × ' + B.timeZhi + ' — ' + res.timeRel.short
      : '시지 — 한쪽이라도 시각을 모르면 시지는 보지 않소';
    var badges = badgeHtml(res.stemRel.short, res.stemRel.color) +
      badgeHtml(res.branchRel.short, res.branchRel.color) +
      (res.timeRel ? badgeHtml('시지 · ' + res.timeRel.short, res.timeRel.color) : '') +
      badgeHtml(A.animal + '띠 × ' + B.animal + '띠', '#6a5c44');
    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">사주 한 장 · 둘이 궁합</p>' +
          '<span class="result__theme">궁합 한 장</span>' +
          '<p class="result__who">' + esc(res.who) + '</p>' +
          '<p class="mt-relbadge">' + esc(res.relKo) + '</p>' +
          '<p class="mt-date">' + esc(A.gz + '(' + A.ko + ') × ' + B.gz + '(' + B.ko + ') · 만세력 기준') + '</p>' +
        '</header>' +

        duoHtml(res) +

        '<div class="mt-badges reveal" style="--i:2">' + badges + '</div>' +

        '<div class="mt-score reveal" style="--i:3">' +
          '<span class="mt-score__label">두 사람의 궁합 점수</span>' +
          '<div class="mt-score__row"><b class="mt-score__num">' + res.total + '</b><span class="mt-score__of">/ 100</span></div>' +
          '<span class="mt-score__grade">' + esc(res.grade.name) + '</span>' +
          '<div class="mt-score__gauge" role="img" aria-label="궁합 점수 100점 만점에 ' + res.total + '점"><span class="mt-score__fill" style="--w:' + res.total + '%"></span></div>' +
        '</div>' +

        (res.rel === 'love' ? coupleBannerHtml(res) : '') +

        '<h3 class="sec-title reveal" style="--i:4">네 가지 지표<small>指標</small></h3>' +
        '<div class="mt-metrics">' + res.metrics.map(metricHtml).join('') + '</div>' +

        '<h3 class="sec-title reveal" style="--i:5">잘 맞는 이유<small>緣</small></h3>' +
        '<ul class="mt-list mt-list--good reveal" style="--i:5">' + res.reasons.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +

        '<h3 class="sec-title reveal" style="--i:6">부딪히는 포인트<small>謹</small></h3>' +
        '<ul class="mt-list mt-list--caution reveal" style="--i:6">' + res.cautions.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        (window.SAJU_AFF ? window.SAJU_AFF.html('match', affBand(res.total)) : '') +

        '<div class="ny-closing mt-lady reveal" style="--i:6">' +
          '<span class="ny-closing__lady" aria-hidden="true"><span class="mascot mascot--ny-closing"></span></span>' +
          '<div class="ny-closing__bubble">' +
            '<p class="ny-closing__name">달이 한마디</p>' +
            '<p>' + esc(res.say) + '</p>' +
          '</div>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:7">두 사람 살펴보기<small>干支</small></h3>' +
        '<div class="mt-table reveal" style="--i:7" role="table" aria-label="두 사람의 일주와 오행">' +
          '<div class="mt-table__row mt-table__row--head" role="row"><span role="columnheader">사람</span><span role="columnheader">일주</span><span role="columnheader">일간·일지 오행</span></div>' +
          tableRowHtml(A, res.aLabel, res.genderA) +
          tableRowHtml(B, res.bLabel, res.genderB) +
        '</div>' +
        '<p class="mt-table-note reveal" style="--i:7">' + esc(res.stemRel.label) + ' · ' + esc(res.branchRel.label) + ' · ' + esc(timeNote) + '. 점수는 일간·일지(아는 경우 시지)의 합충·상생상극에 씨앗 난수를 더해 매긴 오락용 점수요. 같은 두 사람이면 관계를 바꾸어도 점수는 같고, 성별은 표시에만 쓰오.</p>' +

        '<div class="result__actions reveal" style="--i:8">' +
          '<button class="btn btn--primary btn--sm" type="button" id="mt-btn-copy">결과 링크 복사</button>' +
          '<button class="btn btn--gold btn--sm" type="button" id="mt-btn-card">궁합 카드 저장</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:8">' +
          '<button class="btn btn--ghost btn--sm" type="button" id="mt-btn-again">다시 보기</button>' +
          '<a class="btn btn--ghost btn--sm" href="index.html#fun">재미 운세 전체</a>' +
        '</div>' +
        (window.SajuFunnel ? window.SajuFunnel.html('match') : '') +
        '<p class="ny-disclaimer reveal" style="--i:8">이 궁합은 오락·참고용이오. 일주·오행·합충은 lunar-javascript 만세력 값으로 계산했으나, 점수와 문장은 창작한 참고용이며 인연을 단정하지 않소. 의료·법률·투자 같은 중요한 결정의 근거로 삼지 마시오.</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
  }

  /* ============================================================
     1080×1350 궁합 카드 (순수 canvas)
     ============================================================ */
  function renderCard(res) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var A = res.A, B = res.B;

    F.drawNightSky(g, W, H, { seed: F.seedFrom(res.seed + '|card'), horizon: 396 });
    var px = 60, py = 378, pw = 960, ph = 884;
    F.drawHanjiPanel(g, px, py, pw, ph);
    var cx = px + pw / 2;
    g.textAlign = 'center'; g.textBaseline = 'middle';

    // 제목 띠
    g.font = '800 28px ' + F.FONT_SANS;
    var pill = res.relKo;
    var pillW = g.measureText(pill).width + 58;
    F.rr(g, cx - pillW / 2, py + 24, pillW, 44, 22);
    g.fillStyle = '#b93a2b'; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pill, cx, py + 47);

    // 이름
    g.fillStyle = '#2a2113';
    g.font = '800 48px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, res.aLabel + ' × ' + res.bLabel, pw - 120), cx, py + 106);
    g.fillStyle = '#6a5c44';
    g.font = '600 20px ' + F.FONT_SANS;
    g.fillText('두 사람의 일주와 오행으로 본 ' + res.relKo, cx, py + 142);

    // 점선
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 168); g.lineTo(px + pw - 70, py + 168); g.stroke();
    g.setLineDash([]);

    // 두 사람 일주
    function drawSide(label, p, x0, alignLeft) {
      var bw = 120, gap = 8, by = py + 198, bh = 86;
      g.textAlign = alignLeft ? 'left' : 'right';
      g.fillStyle = '#a97f34';
      g.font = '800 20px ' + F.FONT_SANS;
      g.fillText(F.fitText(g, label, 250), alignLeft ? x0 : x0 + bw * 2 + gap, py + 184);
      [{ ch: p.gan, el: p.ganEl, gan: true }, { ch: p.zhi, el: p.zhiEl, gan: false }].forEach(function (it, i) {
        var bx = x0 + i * (bw + gap);
        F.rr(g, bx, by, bw, bh, 14);
        g.fillStyle = 'rgba(255,253,246,0.82)'; g.fill();
        g.lineWidth = 2; g.strokeStyle = WX_COLOR[it.el]; g.stroke();
        g.textAlign = 'center';
        g.fillStyle = '#2a2113';
        g.font = '800 46px ' + F.FONT_SERIF;
        g.fillText(it.ch, bx + bw / 2, by + 34);
        g.fillStyle = WX_COLOR[it.el];
        g.font = '800 17px ' + F.FONT_SANS;
        g.fillText((it.gan ? GAN_KO[it.ch] : ZHI_KO[it.ch]) + ' · ' + it.el + ' ' + WX_HANJA[it.el], bx + bw / 2, by + 70);
      });
      g.textAlign = 'center';
      g.fillStyle = '#43392a';
      g.font = '700 19px ' + F.FONT_SERIF;
      g.fillText(p.ko + ' · 일간 ' + GAN_KO[p.gan] + p.ganEl, x0 + bw + gap / 2, by + bh + 18);
    }
    drawSide(res.aLabel, A, px + 84, true);
    drawSide(res.bLabel, B, px + pw - 84 - (120 * 2 + 8), false);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#a97f34';
    g.font = '800 32px ' + F.FONT_SERIF;
    g.fillText('合', cx, py + 240);

    // 총점
    g.fillStyle = '#6a5c44';
    g.font = '800 22px ' + F.FONT_SANS;
    g.fillText('두 사람의 궁합 점수', cx, py + 322);
    g.fillStyle = '#b93a2b';
    g.font = '800 104px ' + F.FONT_SERIF;
    g.fillText(String(res.total), cx - 34, py + 390);
    g.fillStyle = '#6a5c44';
    g.font = '800 30px ' + F.FONT_SANS;
    g.fillText('/ 100', cx + 92, py + 406);
    g.fillStyle = '#2a2113';
    g.font = '800 34px ' + F.FONT_SERIF;
    g.fillText('“' + res.grade.name + '”', cx, py + 458);

    // 게이지
    var gx = cx - 300, gw = 600, gy = py + 486;
    F.rr(g, gx, gy, gw, 14, 7);
    g.fillStyle = 'rgba(90,70,30,0.15)'; g.fill();
    var fillW = Math.max(16, gw * res.total / 100);
    F.rr(g, gx, gy, fillW, 14, 7);
    var grd = g.createLinearGradient(gx, 0, gx + gw, 0);
    grd.addColorStop(0, '#d8b15f'); grd.addColorStop(1, '#cf4b34');
    g.fillStyle = grd; g.fill();

    // 4지표 (2×2)
    g.textAlign = 'left';
    res.metrics.forEach(function (m, i) {
      var col = i % 2, row = Math.floor(i / 2);
      var mx = px + 68 + col * 424;
      var my = py + 536 + row * 52;
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = '#a97f34';
      g.font = '800 20px ' + F.FONT_SANS;
      g.fillText(m.label, mx, my);
      g.textAlign = 'right';
      g.fillStyle = '#2a2113';
      g.font = '800 22px ' + F.FONT_SANS;
      g.fillText(String(m.value), mx + 384, my);
      F.rr(g, mx, my + 14, 384, 8, 4);
      g.fillStyle = 'rgba(90,70,30,0.13)'; g.fill();
      F.rr(g, mx, my + 14, Math.max(10, 384 * m.value / 100), 8, 4);
      g.fillStyle = m.color; g.fill();
    });

    // 점선
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 652); g.lineTo(px + pw - 70, py + 652); g.stroke();
    g.setLineDash([]);

    // 달이 한마디
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#b93a2b';
    g.font = '800 22px ' + F.FONT_SANS;
    g.fillText('달이 한마디', cx, py + 688);
    g.fillStyle = '#2a2113';
    g.font = '700 26px ' + F.FONT_SERIF;
    var ml = F.wrapLines(g, res.say, 820, 3);
    var my0 = py + 734 - (ml.length - 1) * 17;
    ml.forEach(function (line, i) { g.fillText(line, cx, my0 + i * 36); });

    // 안내
    g.fillStyle = '#6a5c44';
    g.font = '600 18px ' + F.FONT_SANS;
    g.fillText(res.stemRel.short + ' · ' + res.branchRel.short + ' · 같은 두 사람은 늘 같은 점수 · 오락·참고용', cx, py + 858);

    F.drawFooter(g, W, '/match.html');
    return cv;
  }

  /* ============================================================
     URL 쿼리
     ============================================================ */
  function appendPersons(p, o) {
    function addPerson(pre, x) {
      p.set(pre, x.y + '-' + pad2(x.m) + '-' + pad2(x.d));
      if (x.calendar === 'lunar') { p.set(pre + 'c', 'lunar'); if (x.leap) p.set(pre + 'l', '1'); }
      if (x.hour !== null && x.hour !== undefined) p.set(pre + 'h', String(x.hour));
      if (x.name) p.set(pre + 'n', x.name);
      if (x.gender) p.set(pre + 'g', x.gender);
    }
    addPerson('a', o.a);
    addPerson('b', o.b);
  }
  function buildQuery(o) {
    var p = new URLSearchParams();
    p.set('rel', normRel(o.rel));
    appendPersons(p, o);
    return p.toString();
  }
  /* 연인 깊은 궁합(couple.html)과 같은 사람 쿼리 형식(a·b)을 쓴다 */
  function buildCoupleQuery(o) {
    var p = new URLSearchParams();
    appendPersons(p, o);
    return p.toString();
  }
  function readPersonQuery(q, pre) {
    var b = F.parseDateStr(q.get(pre));
    if (!b) return null;
    var p = {
      calendar: q.get(pre + 'c') === 'lunar' ? 'lunar' : 'solar',
      leap: q.get(pre + 'l') === '1',
      y: b.y, m: b.m, d: b.d, hour: null,
      name: (q.get(pre + 'n') || '').trim().slice(0, 12),
      gender: (q.get(pre + 'g') === 'f' || q.get(pre + 'g') === 'm') ? q.get(pre + 'g') : ''
    };
    var hv = q.get(pre + 'h');
    if (hv !== null && /^\d{1,2}$/.test(hv)) {
      var h = parseInt(hv, 10);
      if (h >= 0 && h <= 23) p.hour = h;
    }
    return p;
  }
  function readQuery() {
    var q = new URLSearchParams(location.search);
    var a = readPersonQuery(q, 'a'), b = readPersonQuery(q, 'b');
    if (!a || !b) return null;
    return { rel: normRel(q.get('rel')), a: a, b: b };
  }

  /* ============================================================
     화면 동작
     ============================================================ */
  var state = { res: null, o: null, shareUrl: '' };
  var HERO_LINE = '두 사람의 생년월일을 알려주세요. 연인·부부·우정·형제·남매·자매, 여섯 관계의 궁합을 일주와 오행, 합과 충으로 한 장에 읽어 드릴게요.';

  function setRelUI(rel) {
    var k = normRel(rel);
    var els = document.querySelectorAll('input[name="mt-rel"]');
    for (var i = 0; i < els.length; i++) els[i].checked = (els[i].value === k);
  }

  function showErr(msg) {
    var el = document.getElementById('mt-form-error');
    if (!el) return;
    if (msg) { el.textContent = msg; el.hidden = false; } else { el.textContent = ''; el.hidden = true; }
  }
  function buildHours(id) {
    var sel = document.getElementById(id);
    if (!sel) return;
    var html = '<option value="">시간 모름 · 시지 빼고 보기</option>';
    for (var h = 0; h < 24; h++) html += '<option value="' + h + '">' + h + '시</option>';
    sel.innerHTML = html;
  }
  function buildLunar(pre) {
    var ySel = document.getElementById('mt-' + pre + '-lunar-y');
    var mSel = document.getElementById('mt-' + pre + '-lunar-m');
    var dSel = document.getElementById('mt-' + pre + '-lunar-d');
    if (!ySel) return;
    var yh = '', mh = '', dh = '';
    for (var y = 1900; y <= 2100; y++) yh += '<option value="' + y + '"' + (y === 1999 ? ' selected' : '') + '>' + y + '</option>';
    for (var m = 1; m <= 12; m++) mh += '<option value="' + m + '">' + m + '</option>';
    for (var d = 1; d <= 30; d++) dh += '<option value="' + d + '">' + d + '</option>';
    ySel.innerHTML = yh; mSel.innerHTML = mh; dSel.innerHTML = dh;
  }
  function setCalendarUI(pre, cal) {
    var sf = document.getElementById('mt-' + pre + '-field-solar');
    var lf = document.getElementById('mt-' + pre + '-field-lunar');
    if (!sf || !lf) return;
    sf.hidden = cal !== 'solar';
    lf.hidden = cal !== 'lunar';
  }
  function readPersonForm(pre, label) {
    var calEl = document.querySelector('input[name="mt-' + pre + '-cal"]:checked');
    var cal = calEl ? calEl.value : 'solar';
    var name = (document.getElementById('mt-' + pre + '-name').value || '').trim().slice(0, 12);
    var gEl = document.querySelector('input[name="mt-' + pre + '-gender"]:checked');
    var gender = gEl ? gEl.value : '';
    var hv = document.getElementById('mt-' + pre + '-hour').value;
    var hour = hv === '' ? null : parseInt(hv, 10);
    var o = { calendar: cal, name: name, gender: gender, hour: hour, leap: false, y: 0, m: 0, d: 0 };
    if (cal === 'solar') {
      var p = F.parseDateStr(document.getElementById('mt-' + pre + '-birth-solar').value);
      if (!p) return { error: label + ': 태어난 날(양력)을 골라 주세요.' };
      o.y = p.y; o.m = p.m; o.d = p.d;
    } else {
      o.y = parseInt(document.getElementById('mt-' + pre + '-lunar-y').value, 10);
      o.m = parseInt(document.getElementById('mt-' + pre + '-lunar-m').value, 10);
      o.d = parseInt(document.getElementById('mt-' + pre + '-lunar-d').value, 10);
      o.leap = !!document.getElementById('mt-' + pre + '-lunar-leap').checked;
    }
    return o;
  }

  function showResult(res, o, scroll) {
    state.res = res; state.o = o;
    state.shareUrl = location.origin + location.pathname + '?' + buildQuery(o);
    setRelUI(res.rel);

    var resultEl = document.getElementById('mt-result');
    resultEl.innerHTML = buildResultHtml(res);
    var landing = document.getElementById('mt-landing');
    if (landing) landing.hidden = true;
    var section = document.getElementById('mt-result-section');
    section.hidden = false;
    document.body.classList.add('has-result');

    // 「내 기록에 저장」 막대 — Google 로그인(선택)으로 Supabase user_results 에 저장
    try {
      if (window.HanjangAuth && window.HanjangAuth.mountSaveBar) {
        var saySave = String(res.say || '');
        if (saySave.length > 110) saySave = saySave.slice(0, 110) + '…';
        var relTitle = '둘이 궁합 · ' + res.relKo;
        window.HanjangAuth.mountSaveBar(resultEl, {
          service: 'match',
          resultCode: res.rel,
          title: relTitle,
          name: res.who || '',
          payload: {
            v: 1,
            url: 'match.html?' + buildQuery(o),
            title: relTitle,
            name: res.who || '',
            summary: res.total + '점 / 100 · ' + res.grade.name + (saySave ? ' — ' + saySave : ''),
            rel: res.rel,
            relKo: res.relKo,
            lang: 'ko'
          }
        });
      }
    } catch (e) {}

    if (window.SajuMascot) {
      var ms = resultEl.querySelectorAll('.mascot');
      for (var i = 0; i < ms.length; i++) window.SajuMascot.attach(ms[i]);
      setTimeout(function () { try { window.SajuMascot.greet(); } catch (e) {} }, 450);
    }
    resultEl.classList.remove('is-open');
    void resultEl.offsetWidth;
    resultEl.classList.add('is-open');
    F.markTalk(res.say);

    var btnCopy = document.getElementById('mt-btn-copy');
    var btnCard = document.getElementById('mt-btn-card');
    var btnAgain = document.getElementById('mt-btn-again');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      F.copyText(state.shareUrl).then(function () { F.toast('결과 링크를 복사했어요!'); })
        .catch(function () { F.toast('링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.'); });
    });
    if (btnCard) btnCard.addEventListener('click', function () {
      var cv;
      try { cv = renderCard(res); }
      catch (e) { F.toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
      var filename = 'saju-han-jang_match_' + res.rel + '_' + F.dateStamp() + '.png';
      F.saveCanvas(cv, filename, res.relKo + ' — 사주 한 장', res.relKo + ' · 사주 한 장', btnCard);
    });
    if (btnAgain) btnAgain.addEventListener('click', function () {
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      resultEl.innerHTML = '';
      section.hidden = true;
      if (landing) landing.hidden = false;
      document.body.classList.remove('has-result');
      F.markTalk(HERO_LINE);
      try { window.scrollTo({ top: 0, behavior: F.reduceMotion() ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
      var nm = document.getElementById('mt-a-name'); if (nm) { try { nm.focus(); } catch (e) {} }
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

  function init() {
    var root = document.getElementById('mt-main');
    if (!root) return;

    ['a', 'b'].forEach(function (pre) {
      buildHours('mt-' + pre + '-hour');
      buildLunar(pre);
      var cals = document.querySelectorAll('input[name="mt-' + pre + '-cal"]');
      for (var i = 0; i < cals.length; i++) {
        cals[i].addEventListener('change', function () { setCalendarUI(pre, this.value); });
      }
    });

    var form = document.getElementById('mt-form');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      showErr('');
      var relEl = document.querySelector('input[name="mt-rel"]:checked');
      var rel = relEl ? relEl.value : 'love';
      var a = readPersonForm('a', '나');
      if (a.error) { showErr(a.error); return; }
      var b = readPersonForm('b', '상대방');
      if (b.error) { showErr(b.error); return; }
      var o = { rel: rel, a: a, b: b };
      var err = validateInput(o);
      if (err) { showErr(err); return; }
      var res;
      try { res = calc(o); } catch (e) {
        showErr('궁합을 계산하지 못했어요. 날짜를 다시 확인해 주세요.');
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

    /* ?rel=spouse 처럼 관계만 담겨 온 주소면 해당 관계 칩을 바로 골라 둔다 */
    try {
      var relParam = new URLSearchParams(location.search).get('rel');
      if (relParam !== null) setRelUI(relParam);
    } catch (e) {}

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

  window.SajuMatch = {
    calc: calc, validate: validateInput, buildQuery: buildQuery, buildCoupleQuery: buildCoupleQuery, readQuery: readQuery,
    normRel: normRel, REL_KEYS: REL_KEYS, REL_KO: REL_KO,
    buildResultHtml: buildResultHtml, coupleBannerHtml: coupleBannerHtml,
    METRIC_NOTES: METRIC_NOTES, MASCOT_LINES: MASCOT_LINES, REASON_POOL: REASON_POOL, CAUTION_POOL: CAUTION_POOL, GRADE_TABLE: GRADE_TABLE,
    renderCard: renderCard, stemRelation: stemRelation, branchRelation: branchRelation, elRelation: elRelation,
    pillarsOf: pillarsOf, gradeOf: gradeOf, GAN_HAP: GAN_HAP, GAN_CHUNG: GAN_CHUNG, YUKHAP: YUKHAP,
    CHUNG: CHUNG, SAMHAP: SAMHAP, METRIC_DEFS: METRIC_DEFS,
    getState: function () { return state; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();

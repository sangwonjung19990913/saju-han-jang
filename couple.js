/* 사주 한 장 — 연인 깊은 궁합 (couple.html)
   * 계산: vendor/lunar.js (lunar-javascript 1.7.9, MIT)
   *   - 두 사람의 만세력 사주(일간·일지, 월간·월지, 년간·년지, 아는 경우 시지)를 뽑아
   *     천간 합(天干合)/충(沖)/상생·상극, 지지 육합(六合)/삼합(三合)/충(沖)/형(刑)/파(破)/해(害)를 판별한다.
   *   - ① 연인 총점·한 줄 별칭 ② 겉궁합(천간) vs 속궁합(지지) ③ 결혼운·장기 인연
   *     ④ 권태기·위기 타이밍(올해 세운·절기 월운을 lunar.js로 실제 계산 — 12월에는 다가오는 내년 세운을 미리) ⑤ 싸울 때 패턴·화해법
   *     ⑥ 연애 케미 4지표 ⑦ 데이트·기념일 추천·달이 한마디.
   *   - 점수는 두 사람 일주(천간·지지)의 결정론적 씨앗에서 나오며, 순서(A↔B)를 바꾸거나 연애 상태를 바꿔도 같다.
   * 서버 전송·쿠키·추적 없음. 입력값은 주소 쿼리에만 담긴다(analytics.js가 쿼리를 떼고 보냄).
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

  var STATUS = {
    crush: { key: 'crush', ko: '썸 · 초기', short: '썸·초기', badge: '설렘 궁합' },
    dating: { key: 'dating', ko: '연애 중', short: '연애 중', badge: '연인 궁합' },
    long: { key: 'long', ko: '결혼 · 장기', short: '결혼·장기', badge: '부부 궁합' }
  };
  function statusOf(v) { return STATUS[v] || STATUS.dating; }

  /* 천간 합(天干五合) · 충(天干沖) */
  var GAN_HAP = { 甲: '己', 己: '甲', 乙: '庚', 庚: '乙', 丙: '辛', 辛: '丙', 丁: '壬', 壬: '丁', 戊: '癸', 癸: '戊' };
  var GAN_HAP_EL = { 甲: '토', 己: '토', 乙: '금', 庚: '금', 丙: '수', 辛: '수', 丁: '목', 壬: '목', 戊: '화', 癸: '화' };
  var GAN_CHUNG = { 甲: '庚', 庚: '甲', 乙: '辛', 辛: '乙', 丙: '壬', 壬: '丙', 丁: '癸', 癸: '丁' };

  /* 지지 관계 — 충 · 육합 · 삼합 · 형 · 파 · 해 */
  var CHUNG = { 子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅', 卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳' };
  var YUKHAP = { 子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯', 辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午' };
  var YUKHAP_EL = { 子: '토', 丑: '토', 寅: '목', 亥: '목', 卯: '화', 戌: '화', 辰: '금', 酉: '금', 巳: '수', 申: '수', 午: '토', 未: '토' };
  var SAMHAP = [
    { zhi: ['申', '子', '辰'], name: '申子辰', el: '수' },
    { zhi: ['寅', '午', '戌'], name: '寅午戌', el: '화' },
    { zhi: ['巳', '酉', '丑'], name: '巳酉丑', el: '금' },
    { zhi: ['亥', '卯', '未'], name: '亥卯未', el: '목' }
  ];
  /* 형(刑): 寅巳申 무은지형 · 丑戌未 지세지형 · 子卯 무례지형 · 辰午酉亥 자형 */
  var HYUNG = {
    子: ['卯'], 卯: ['子'],
    寅: ['巳', '申'], 巳: ['寅', '申'], 申: ['寅', '巳'],
    丑: ['戌', '未'], 戌: ['丑', '未'], 未: ['丑', '戌'],
    辰: ['辰'], 午: ['午'], 酉: ['酉'], 亥: ['亥']
  };
  /* 파(破): 子酉 · 丑辰 · 寅亥 · 卯午 · 巳申 · 未戌 */
  var PA = { 子: '酉', 酉: '子', 丑: '辰', 辰: '丑', 寅: '亥', 亥: '寅', 卯: '午', 午: '卯', 巳: '申', 申: '巳', 未: '戌', 戌: '未' };
  /* 해(害): 子未 · 丑午 · 寅巳 · 卯辰 · 申亥 · 酉戌 */
  var HAE = { 子: '未', 未: '子', 丑: '午', 午: '丑', 寅: '巳', 巳: '寅', 卯: '辰', 辰: '卯', 申: '亥', 亥: '申', 酉: '戌', 戌: '酉' };

  var REL_TYPE_META = {
    chung: { short: '충(沖)', hanja: '沖', score: -9, tone: -2, color: '#b93a2b', order: 0 },
    yukhap: { short: '육합(六合)', hanja: '合', score: 10, tone: 2, color: '#2f9587', order: 1 },
    samhap: { short: '삼합(三合)', hanja: '三合', score: 8, tone: 2, color: '#2f4f9e', order: 2 },
    hyung: { short: '형(刑)', hanja: '刑', score: -5, tone: -1, color: '#b93a2b', order: 3 },
    pa: { short: '파(破)', hanja: '破', score: -4, tone: -1, color: '#b93a2b', order: 4 },
    hae: { short: '해(害)', hanja: '害', score: -3, tone: -1, color: '#b97a2b', order: 5 },
    same: { short: '동일', hanja: '同', score: 3, tone: 1, color: '#a97f34', order: 6 },
    neutral: { short: '평온', hanja: '平', score: 0, tone: 0, color: '#6a5c44', order: 7 }
  };

  var STEM_TYPE_META = {
    hap: { short: '천간 합(合)', color: '#2f9587', score: 10, tone: 2 },
    gen: { short: '천간 상생', color: '#2f9587', score: 6, tone: 1 },
    same: { short: '천간 비화', color: '#a97f34', score: 4, tone: 1 },
    ctl: { short: '천간 상극', color: '#b93a2b', score: -4, tone: -1 },
    chung: { short: '천간 충(沖)', color: '#b93a2b', score: -8, tone: -2 }
  };

  var JIE_NAMES = ['小寒', '立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪'];

  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function tierOf(n) { return n >= 80 ? 'high' : n >= 60 ? 'mid' : 'low'; }
  function particleOf(word, kind) {
    var raw = String(word == null ? '' : word);
    var s = raw.replace(/\s*\([^)]*\)\s*$/, '').trim() || raw;
    if (!s) return '';
    var ch = s.charCodeAt(s.length - 1);
    var has = (ch >= 0xAC00 && ch <= 0xD7A3) ? ((ch - 0xAC00) % 28 !== 0) : false;
    if (kind === '은는') return has ? '은' : '는';
    if (kind === '이가') return has ? '이' : '가';
    if (kind === '을를') return has ? '을' : '를';
    if (kind === '과와') return has ? '과' : '와';
    if (kind === '으로로') return has ? '으로' : '로';
    return '';
  }
  function josa(word, kind) { return String(word == null ? '' : word) + particleOf(word, kind); }
  function BJ(zhi, kind) { return zhi + '(' + ZHI_ANIMAL[zhi] + ')' + particleOf(ZHI_ANIMAL[zhi], kind); }

  /* ============================================================
     관계 판별 — 천간
     ============================================================ */
  function elRelation(e1, e2) {
    if (e1 === e2) return { key: 'same', tone: 1, label: e1 + ' 비화' };
    if (GENERATES[e1] === e2) return { key: 'gen', tone: 1, label: e1 + '生' + e2 };
    if (GENERATES[e2] === e1) return { key: 'gen2', tone: 1, label: e2 + '生' + e1 };
    if (CONTROLS[e1] === e2) return { key: 'ctl', tone: -1, label: e1 + '剋' + e2 };
    return { key: 'ctl2', tone: -1, label: e2 + '剋' + e1 };
  }

  function stemCore(g1, g2) {
    if (GAN_HAP[g1] === g2) return { type: 'hap', score: 10, tone: 2 };
    if (GAN_CHUNG[g1] === g2) return { type: 'chung', score: -8, tone: -2 };
    if (g1 === g2) return { type: 'same', score: 4, tone: 1 };
    var e1 = GAN_WX[g1], e2 = GAN_WX[g2];
    if (e1 === e2) return { type: 'same', score: 4, tone: 1 };
    var er = elRelation(e1, e2);
    if (er.tone > 0) return { type: 'gen', score: 6, tone: 1, rel: er };
    return { type: 'ctl', score: -4, tone: -1, rel: er };
  }

  /* 겉궁합 풀이용 상세 (천간 한 쌍) */
  function stemRel(g1, g2) {
    var core = stemCore(g1, g2);
    var meta = STEM_TYPE_META[core.type];
    var e1 = GAN_WX[g1], e2 = GAN_WX[g2];
    var out = { type: core.type, short: meta.short, color: meta.color, score: core.score, tone: core.tone };
    if (core.type === 'hap') {
      var hel = GAN_HAP_EL[g1];
      out.badge = '천간 합 · ' + g1 + g2 + ' → ' + hel;
      out.label = '천간 합(合) · ' + g1 + '(' + e1 + ') × ' + g2 + '(' + e2 + ') → ' + hel + ' 기운';
      out.text = g1 + '(' + e1 + ')과 ' + g2 + '(' + e2 + ')이 서로 끌어당겨 ' + hel + ' 기운으로 뭉치는 겉궁합이오. 말투와 표정, 첫인상부터 ‘어? 통한다’ 싶은 끌림이 있어, 남들 보기에도 금세 한 쌍으로 보이는 사이요.';
    } else if (core.type === 'chung') {
      out.badge = '천간 충 · ' + g1 + g2;
      out.label = '천간 충(沖) · ' + g1 + '(' + e1 + ') × ' + g2 + '(' + e2 + ')';
      out.text = g1 + '(' + e1 + ')과 ' + g2 + '(' + e2 + ')이 정면으로 부딪히는 천간 충(沖)이오. 생각을 꺼내는 방식이 정반대라 말 한 마디가 날카로워지기 쉬우니, 화가 오르면 한 박자 늦춰 말하는 것만으로도 겉궁합이 살아나오.';
    } else if (core.type === 'same') {
      out.badge = '천간 비화 · ' + g1 + g2;
      out.label = '천간 비화 · ' + g1 + '(' + e1 + ') × ' + g2 + '(' + e2 + ')';
      if (g1 === g2) out.text = '두 사람의 천간이 같은 ' + g1 + '(' + e1 + ') 기운이오. 표현 방식이 닮아 말이 통하고 곁에 있으면 마음이 놓이나, 같은 자리에서 서로 양보를 기다리기 쉬우니 먼저 한 걸음 떼는 쪽이 이기오.';
      else out.text = '두 사람의 천간이 같은 ' + e1 + '(' + WX_HANJA[e1] + ') 기운(' + g1 + '·' + g2 + ')이오. 결이 닮아 말이 통하고 함께 있으면 편안하나, 같은 자리에서 양보를 기다리기 쉬우니 먼저 한 걸음 떼는 쪽이 이기오.';
    } else if (core.type === 'gen') {
      var er = core.rel;
      var gs = er.key === 'gen' ? [e1, e2] : [e2, e1];
      out.badge = '천간 상생 · ' + er.label;
      out.label = '천간 상생 · ' + er.label + ' (' + g1 + ' × ' + g2 + ')';
      out.text = '두 사람의 천간이 ' + er.label + ' 상생을 이루오. 한쪽의 ' + gs[0] + ' 기운이 다른 쪽의 ' + gs[1] + ' 기운을 살려 주어, 먼저 챙겨 주고 받아 키워 주는 고운 겉궁합이오.';
    } else {
      var ec = core.rel;
      var cs = ec.key === 'ctl' ? [e1, e2] : [e2, e1];
      out.badge = '천간 상극 · ' + ec.label;
      out.label = '천간 상극 · ' + ec.label + ' (' + g1 + ' × ' + g2 + ')';
      out.text = '두 사람의 천간이 ' + ec.label + ' 상극을 이루오. 한쪽의 ' + cs[0] + ' 기운이 다른 쪽의 ' + cs[1] + ' 기운을 누르는 결이라, 말로 주도권을 잡으려 하기 쉬우니 옥죄기보다 ‘어떻게 생각해?’ 하고 묻는 말투가 약이오.';
    }
    return out;
  }

  /* ============================================================
     관계 판별 — 지지 (충·육합·삼합·형·파·해·동일·평온)
     ============================================================ */
  function mkBranchRel(type, z1, z2, extra) {
    var m = REL_TYPE_META[type];
    var o = { type: type, short: m.short, hanja: m.hanja, score: m.score, tone: m.tone, color: m.color, order: m.order };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) o[k] = extra[k];
    return o;
  }

  function branchRelationsAll(z1, z2) {
    var out = [];
    if (CHUNG[z1] === z2) out.push(mkBranchRel('chung', z1, z2));
    if (YUKHAP[z1] === z2) out.push(mkBranchRel('yukhap', z1, z2, { el: YUKHAP_EL[z1] }));
    if (z1 !== z2) {
      for (var i = 0; i < SAMHAP.length; i++) {
        if (SAMHAP[i].zhi.indexOf(z1) !== -1 && SAMHAP[i].zhi.indexOf(z2) !== -1) {
          out.push(mkBranchRel('samhap', z1, z2, { name: SAMHAP[i].name, el: SAMHAP[i].el }));
          break;
        }
      }
    }
    if (HYUNG[z1] && HYUNG[z1].indexOf(z2) !== -1) out.push(mkBranchRel('hyung', z1, z2, { self: z1 === z2 }));
    if (PA[z1] === z2) out.push(mkBranchRel('pa', z1, z2));
    if (HAE[z1] === z2) out.push(mkBranchRel('hae', z1, z2));
    if (z1 === z2) out.push(mkBranchRel('same', z1, z2));
    if (!out.length) out.push(mkBranchRel('neutral', z1, z2));
    out.sort(function (a, b) { return a.order - b.order; });
    return out;
  }

  /* 주(主) 관계 — 충 > 육합 > 삼합 > 형 > 파 > 해 > 동일 > 평온 */
  function branchMain(rels) {
    var best = rels[0];
    for (var i = 1; i < rels.length; i++) if (rels[i].order < best.order) best = rels[i];
    return best;
  }

  /* 지지 한 쌍의 점수 원값: 좋은 관계가 있으면 가장 좋은 것 + 나쁜 것의 절반, 없으면 나쁜 것 합 */
  function branchRaw(rels) {
    var pos = 0, neg = 0;
    rels.forEach(function (r) {
      if (r.score > 0) { if (r.score > pos) pos = r.score; }
      else neg += r.score;
    });
    return pos > 0 ? pos + neg * 0.5 : neg;
  }

  function relsKo(rels) {
    return rels.map(function (r) { return r.short; }).join(' · ');
  }

  function branchText(z1, z2, rel) {
    switch (rel.type) {
      case 'chung':
        return '지지 충(沖) — ' + BJ(z1, '과와') + ' ' + BJ(z2, '이가') + ' 정면으로 밀어내는 사이요. 끌림이 센 만큼 생활 리듬과 감정 온도가 어긋나기 쉬워, 붙어 있기보다 각자의 시간을 존중할 때 오히려 밀착감이 깊어지오.';
      case 'yukhap':
        return '지지 육합(六合) — ' + BJ(z1, '과와') + ' ' + BJ(z2, '이가') + ' ' + rel.el + ' 기운으로 서로를 끌어안는 사이요. 함께 있으면 몸과 마음의 속도가 자연스레 맞아, 곁에 있는 것만으로 마음이 놓이는 밀착감이오.';
      case 'samhap':
        return '지지 삼합(三合) — ' + BJ(z1, '과와') + ' ' + BJ(z2, '이가') + ' ' + rel.name + ' 삼합의 한 식구요. 같은 ' + rel.el + ' 기운이 모여, 둘이 손을 잡으면 어느 한 사람보다 훨씬 큰 힘이 나는 사이요.';
      case 'hyung':
        return '지지 형(刑) — ' + BJ(z1, '과와') + ' ' + BJ(z2, '이가') + ' 서로를 옥죄는 형(刑)이 걸렸소. 가까울수록 서운함이 쌓이기 쉬우니, 작은 감정도 그날그날 말로 풀어 두는 것이 속궁합을 지키는 길이오.';
      case 'pa':
        return '지지 파(破) — ' + BJ(z1, '과와') + ' ' + BJ(z2, '이가') + ' 서로 긁는 파(破)가 있소. 사소한 약속·생활 습관에서 티격태격하기 쉬우니, 기대치를 미리 말로 맞춰 두시오.';
      case 'hae':
        return '지지 해(害) — ' + BJ(z1, '과와') + ' ' + BJ(z2, '이가') + ' 은근히 서운함을 주고받는 해(害)가 있소. 오해가 쌓이기 전에 확인하는 한 마디가 오래 가는 비결이오.';
      case 'same':
        return '지지 동일 — 일지가 같은 ' + z1 + '(' + ZHI_ANIMAL[z1] + ')요. 생활 습관과 감정 리듬이 닮아 편안하고 말이 통하나, 고집까지 닮았으니 한 번씩 서로 한 발 물러서면 더 좋소.';
      default:
        return '지지 평온 — ' + BJ(z1, '과와') + ' ' + BJ(z2, '이가') + ' 부딪히지도 엉기지도 않는 담백한 결이오. 극적인 끌림은 적어도 서로를 해치지 않는 편안함으로 오래 곁을 지키는 사이요.';
    }
  }

  function extraBranchNote(mainRel, rels) {
    var extras = rels.filter(function (r) { return r !== mainRel && r.type !== 'neutral'; });
    if (!extras.length) return '';
    var names = extras.map(function (r) { return r.short; }).join('·');
    if (mainRel.type === 'hyung' && extras.some(function (r) { return r.type === 'same'; })) {
      return '일지가 같아 닮은꼴이면서 자형(自刑)까지 겹쳤소. 편한 만큼 서로에게 기대는 마음이 커져 서운함도 크게 다가오니, 기대를 말로 확인하시오.';
    }
    var mainPos = mainRel.score > 0;
    var extraNeg = extras.some(function (r) { return r.score < 0; });
    if (mainPos && extraNeg) {
      return '다만 ' + names + '도 함께 걸려 있어, 끌림과 부딪힘이 한 끗 차이로 오가는 사이요. 좋을 땐 세상에 둘뿐이고 어긋날 땐 작은 말 한 마디가 오래 남으니, 말을 골라 하시오.';
    }
    if (mainPos) return '여기에 ' + names + '까지 보태져, 함께 있을수록 기운이 더 단단해지오.';
    if (extraNeg) return '여기에 ' + names + '까지 겹쳐 생활 리듬이 어긋나기 쉬우니, 규칙과 시간표를 미리 정해 두는 것이 특히 중요하오.';
    return '여기에 ' + names + '도 함께 보태지는 결이오.';
  }

  /* ============================================================
     입력 검증 · 사주 뽑기
     ============================================================ */
  function validatePerson(o) {
    if (!o) return '생년월일을 알려주세요.';
    if (o.calendar === 'lunar') {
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
    } else {
      if (!(o.y >= 1900 && o.y <= 2100)) return '태어난 날을 1900년부터 2100년 사이로 골라 주세요.';
      var dim = new Date(o.y, o.m, 0).getDate();
      if (!(o.m >= 1 && o.m <= 12) || !(o.d >= 1 && o.d <= dim)) return '달력에 없는 날짜예요. 태어난 날을 다시 확인해 주세요.';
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
    return {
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
  }

  /* ============================================================
     세운 · 월운 (절기 기준, lunar.js)
     ============================================================ */
  var MONTH_CACHE = {};
  function jieqiOf(year) {
    var t = Solar.fromYmd(year, 6, 15).getLunar().getJieQiTable();
    var out = {};
    for (var i = 0; i < JIE_NAMES.length; i++) if (t[JIE_NAMES[i]]) out[JIE_NAMES[i]] = t[JIE_NAMES[i]];
    return out;
  }
  function yearPillar(year) {
    var ec = Solar.fromYmdHms(year, 6, 15, 12, 0, 0).getLunar().getEightChar();
    var g = ec.getYearGan(), z = ec.getYearZhi();
    return { gan: g, zhi: z, gz: g + z };
  }
  /* 세운 기준 연도 — 12월에는 다가오는 내년을 미리 보여 주고, 그 밖의 달에는 지금 해(올해)를 보여 준다.
     (전에는 늘 kstToday().y + 1 이라 2027-01-01에는 2028 戊申년이 나왔다 — 2027-01-01 수정) */
  function seunYear(today) {
    var d = today || F.kstToday();
    return (d.m === 12) ? d.y + 1 : d.y;
  }
  function yearMonths(year) {
    var ck = String(year);
    if (MONTH_CACHE[ck]) return MONTH_CACHE[ck];
    var t = jieqiOf(year), t2 = jieqiOf(year + 1);
    var months = [];
    for (var i = 0; i < 12; i++) {
      var st = t[JIE_NAMES[i]];
      var en = (i < 11) ? t[JIE_NAMES[i + 1]] : t2['小寒'];
      var dt = new Date(Date.UTC(st.getYear(), st.getMonth() - 1, st.getDay() + 1));
      var sample = Solar.fromYmdHms(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), 12, 0, 0);
      var ec = sample.getLunar().getEightChar();
      var g = ec.getMonthGan(), z = ec.getMonthZhi();
      months.push({
        idx: i + 1,
        label: st.getMonth() + '월',
        gan: g, zhi: z, gz: g + z,
        start: st.toYmd(), end: en.toYmd(),
        rangeLabel: st.getMonth() + '월 ' + st.getDay() + '일~' + en.getMonth() + '월 ' + en.getDay() + '일'
      });
    }
    MONTH_CACHE[ck] = months;
    return months;
  }

  function monthRisk(month, A, B, aLabel, bLabel) {
    var total = 0, people = [];
    var pairs = [[A, aLabel], [B, bLabel]];
    for (var pi = 0; pi < pairs.length; pi++) {
      var P = pairs[pi][0], lb = pairs[pi][1];
      var bad = [], good = [], wsum = 0;
      branchRelationsAll(month.zhi, P.zhi).forEach(function (r) {
        if (r.type === 'chung') { wsum += 3; bad.push({ kind: '일지', basis: P.zhi, hit: month.zhi, rel: r }); }
        else if (r.type === 'hyung') { wsum += 2; bad.push({ kind: '일지', basis: P.zhi, hit: month.zhi, rel: r }); }
        else if (r.type === 'pa') { wsum += 2; bad.push({ kind: '일지', basis: P.zhi, hit: month.zhi, rel: r }); }
        else if (r.type === 'hae') { wsum += 2; bad.push({ kind: '일지', basis: P.zhi, hit: month.zhi, rel: r }); }
        else if (r.type === 'yukhap' || r.type === 'samhap') { wsum -= 1; good.push({ kind: '일지', basis: P.zhi, hit: month.zhi, rel: r }); }
      });
      var sc = stemCore(month.gan, P.gan);
      if (sc.type === 'chung') { wsum += 2; bad.push({ kind: '일간', basis: P.gan, hit: month.gan, rel: { short: '천간 충(沖)', type: 'chung' } }); }
      else if (sc.type === 'ctl') { wsum += 1.5; bad.push({ kind: '일간', basis: P.gan, hit: month.gan, rel: { short: '천간 상극', type: 'ctl' } }); }
      else if (sc.type === 'hap') { wsum -= 1.5; good.push({ kind: '일간', basis: P.gan, hit: month.gan, rel: { short: '천간 합(合)', type: 'hap' } }); }
      else if (sc.type === 'gen') { wsum -= 0.5; good.push({ kind: '일간', basis: P.gan, hit: month.gan, rel: { short: '천간 상생', type: 'gen' } }); }
      total += wsum;
      people.push({ label: lb, weight: wsum, bad: bad, good: good });
    }
    return { total: total, people: people };
  }

  var PREVENT = {
    chung: [
      '큰 지출·큰 결정·먼 여행 일정은 하룻밤 묵혀 두고 결정하시오. 다툼이 나면 그 자리에서 결론 짓지 말고 “내일 다시 얘기하자”로 끊으시오.',
      '연락 텀과 귀가 시간을 미리 정해 두시오. 충의 달에는 사소한 지연이 오해로 커지기 쉬우니, 늦을 땐 한 줄이라도 먼저 보내시오.'
    ],
    hyung: [
      '서운함을 안고 자지 말고 그날 안에 한 문장으로 말해 두시오. 작은 약속을 어겼을 때는 바로 사과하는 것이 약이오.',
      '서로의 방식에 간섭하지 말고 “나는 이렇게 하면 좋겠어”로 부탁하시오. 형의 달에는 옥죄는 말이 특히 오래 남소.'
    ],
    pa: [
      '약속 시간·역할 분담을 글로 적어 확인하시오. 기대치가 어긋난 부분은 그 자리에서 “나는 이랬으면 좋겠어”로 말하시오.',
      '기념일·일정은 캘린더에 함께 적고, 돈이 오가는 일은 메모를 남기시오. 사소한 어긋남이 커지지 않게 하시오.'
    ],
    hae: [
      '제3자(친구·가족) 이야기로 서로를 평가하지 말고, 오해가 생기면 사실만 확인하시오.',
      '표정·말투를 짐작하지 말고 “방금 그 말, 이런 뜻이었어?”라고 한 번 더 물어보시오. 해의 달에는 짐작이 서운함을 키우오.'
    ],
    mixed: [
      '서로의 말이 날카로워지기 쉬운 달이니, 중요한 이야기는 식사 후에 짧게 꺼내고 잠자리 전에는 화해의 한 마디를 남기시오.',
      '한 사람이 흥분하면 다른 한 사람은 30분만 자리를 비켜 주시오. 그리고 돌아와서 “다시 얘기해 줄래?”라고 먼저 말하시오.'
    ]
  };

  function buildWarnings(tyear, A, B, aLabel, bLabel) {
    var months = yearMonths(tyear);
    var rows = [];
    for (var i = 0; i < months.length; i++) {
      var mr = monthRisk(months[i], A, B, aLabel, bLabel);
      rows.push({ month: months[i], risk: mr.total, people: mr.people });
    }
    var sorted = rows.slice().sort(function (x, y) {
      if (y.risk !== x.risk) return y.risk - x.risk;
      return x.month.idx - y.month.idx;
    });
    var warnings = sorted.slice(0, 2).map(function (row) {
      /* 우세한 나쁜 관계 */
      var tally = {};
      row.people.forEach(function (p) {
        p.bad.forEach(function (b) {
          var k = b.rel.type === 'chung' ? 'chung' : b.rel.type === 'hyung' ? 'hyung' : b.rel.type === 'pa' ? 'pa' : b.rel.type === 'hae' ? 'hae' : 'mixed';
          tally[k] = (tally[k] || 0) + 1.5;
        });
      });
      var dom = 'mixed', best = 0, sum = 0;
      for (var k in tally) { if (Object.prototype.hasOwnProperty.call(tally, k)) { sum += tally[k]; if (tally[k] > best) { best = tally[k]; dom = k; } } }
      if (sum > 0 && best / sum < 0.6) dom = 'mixed';
      var pool = PREVENT[dom] || PREVENT.mixed;
      var prevention = pool[row.month.idx % pool.length];
      var badPeople = row.people.filter(function (p) { return p.bad.length > 0; });
      var whoText = badPeople.length >= 2 ? '두 사람 모두' : (badPeople.length === 1 ? badPeople[0].label + ' 쪽' : '가볍게 스치는 달');
      var mixed = row.people.some(function (p) { return p.bad.length && p.good.length; });
      return {
        month: row.month, risk: row.risk, people: row.people, whoText: whoText,
        dominant: dom, prevention: prevention, mixed: mixed
      };
    });
    var sortedAsc = rows.slice().sort(function (x, y) {
      if (x.risk !== y.risk) return x.risk - y.risk;
      return x.month.idx - y.month.idx;
    });
    return { year: tyear, months: months, warnings: warnings, best: sortedAsc[0] };
  }

  var BRANCH_YEAR_TXT = {
    chung: '세운 지지가 일지와 충(沖)을 이루어 변화·이동이 많은 해요. 이직·이사·큰 결정은 서두르지 말고, 말다툼은 하룻밤 묵혀 두시오.',
    yukhap: '세운 지지가 일지와 육합(六合)을 이루어 관계가 깊어지기 좋은 해요. 함께 새 계획을 세우면 힘이 배로 나오.',
    samhap: '세운 지지가 일지와 삼합(三合)을 이루어 뜻을 모으기 좋은 해요. 둘이 함께 무언가를 시작하면 좋은 결실이 나오.',
    hyung: '세운 지지가 일지와 형(刑)을 이루어 감정을 곱씹기 쉬운 해요. 서운함은 쌓지 말고 그날 안에 말로 풀어 두시오.',
    pa: '세운 지지가 일지와 파(破)를 이루어 작은 균열이 생기기 쉬운 해요. 약속과 돈은 꼼꼼히 챙기시오.',
    hae: '세운 지지가 일지와 해(害)를 이루어 오해가 생기기 쉬운 해요. 확인하지 않은 말은 흘려보내시오.',
    same: '세운 지지가 일지와 같아 리듬이 닮는 해요. 익숙함에 기대지 말고 함께 새 추억을 만드시오.',
    neutral: '세운 지지와 일지가 담담히 흘러 큰 파란은 없는 해요. 쌓아 온 관계를 다지기에 좋소.'
  };
  var STEM_YEAR_TXT = {
    hap: '천간 합(合)이 들어와 마음이 서로 끌리는 해',
    gen: '천간 상생이라 서로 도움을 주고받기 좋은 해',
    same: '천간 비화라 생각이 닮아 편안한 해',
    ctl: '천간 상극이라 주도권 다툼을 조심할 해',
    chung: '천간 충(沖)이라 말다툼이 잦아지기 쉬운 해'
  };

  function yearLine(P, yp, label) {
    var sc = stemCore(yp.gan, P.gan);
    var rels = branchRelationsAll(yp.zhi, P.zhi);
    var main = branchMain(rels);
    return josa(label, '은는') + ' 일간 ' + P.gan + ' × 세운 ' + yp.gan + ' — ' + STEM_YEAR_TXT[sc.type] + ', 일지 ' + P.zhi + ' × 세운 ' + yp.zhi + ' — ' + relsKo(rels) + '. ' + BRANCH_YEAR_TXT[main.type];
  }

  /* ============================================================
     싸울 때 패턴
     ============================================================ */
  var FIGHT_STYLE = {
    화: { kind: 'flare', tag: '먼저 불타는 쪽', desc: '감정이 올라오면 말과 표정이 먼저 뜨거워지는 쪽' },
    목: { kind: 'flare', tag: '먼저 따지는 쪽', desc: '이유를 캐묻고 논리로 밀어붙이는 쪽' },
    금: { kind: 'silent', tag: '말을 자르고 냉정해지는 쪽', desc: '선을 긋고 짧게 말을 끊으며 벽을 세우는 쪽' },
    수: { kind: 'silent', tag: '먼저 침묵하는 쪽', desc: '말없이 가라앉아 마음의 문을 닫는 쪽' },
    토: { kind: 'silent', tag: '꾹 참다가 터뜨리는 쪽', desc: '오래 참고 참다가 한꺼번에 쏟아내는 쪽' }
  };

  function fightPatternText(key, A, B, la, lb) {
    var fa = FIGHT_STYLE[A.ganEl], fb = FIGHT_STYLE[B.ganEl];
    var A_ = la, B_ = lb;
    if (key === 'flare-silent') {
      return josa(A_, '은는') + ' ' + fa.desc + '이고, ' + josa(B_, '은는') + ' ' + fb.desc + '이오. 그래서 ' + A_ + '의 목소리가 커질수록 ' + B_ + '의 입은 더 닫히고, ' + B_ + '의 침묵을 ' + josa(A_, '은는') + ' ‘포기·무시’로, ' + A_ + '의 열기를 ' + josa(B_, '은는') + ' ‘공격’으로 잘못 읽기 쉬우오. 화해의 열쇠는 ' + josa(B_, '이가') + ' 침묵의 이유를 한 문장으로 말하고, ' + josa(A_, '이가') + ' 한 박자 낮춰 듣는 데 있소.';
    }
    if (key === 'silent-flare') {
      return josa(A_, '은는') + ' ' + fa.desc + '이고, ' + josa(B_, '은는') + ' ' + fb.desc + '이오. 그래서 ' + B_ + '의 목소리가 커질수록 ' + A_ + '의 입은 더 닫히고, ' + A_ + '의 침묵을 ' + josa(B_, '은는') + ' ‘포기·무시’로, ' + B_ + '의 열기를 ' + josa(A_, '은는') + ' ‘공격’으로 잘못 읽기 쉬우오. 화해의 열쇠는 ' + josa(A_, '이가') + ' 침묵의 이유를 한 문장으로 말하고, ' + josa(B_, '이가') + ' 한 박자 낮춰 듣는 데 있소.';
    }
    if (key === 'both-flare') {
      return '둘 다 불을 품은 쪽이라 싸움이 시작되면 말의 속도부터 빨라지오. ' + josa(A_, '은는') + ' ' + fa.tag + ', ' + josa(B_, '은는') + ' ' + fb.tag + '이니, 누가 이겼는지를 가리는 순간 관계가 상하오. “잠깐 10분만 쉬었다 하자”는 신호를 먼저 보내는 쪽이 이기는 사이요.';
    }
    return '둘 다 침묵하는 쪽이라 화가 나도 말이 없어지고, 서로의 침묵을 ‘상대가 화났나’ 짐작만 하다 시간이 흘러오. ' + josa(A_, '은는') + ' ' + fa.tag + ', ' + josa(B_, '은는') + ' ' + fb.tag + '. 싸웠을 땐 10분 안에 “나 지금 화났지만 너랑 풀고 싶어” 같은 짧은 한 줄이 벽을 먼저 깨는 열쇠요.';
  }

  var FIGHT_TIPS = {
    'flare-silent': [
      { t: '침묵에는 ‘시간’을 물어보시오', a: '{A}가 다급하게 캐묻지 말고 “정리할 시간이 필요해? 나는 여기 있을게.”라고 한 줄만 남기시오.', line: '“지금 말하고 싶지 않으면 나중에 해도 돼. 나는 화 풀린 게 아니라 너와 풀고 싶어.”' },
      { t: '{B}는 이유를 한 문장으로', a: '{B}가 사라지기 전에 “나 지금 말이 잘 안 나와”처럼 이유만이라도 한 문장 말하고 30분 뒤 돌아오시오.', line: '“나 화난 게 아니라 어떻게 말할지 정리가 안 돼서 그래.”' },
      { t: '목소리 한 톤 낮추기', a: '{A}는 첫 문장을 평소보다 한 톤 낮춰 말하고, {B}는 등을 돌리지 말고 눈을 마주 보시오.', line: '“천천히 말해. 내가 다 들을게.”' },
      { t: '사과는 행동으로 먼저', a: '싸움 다음 날 {A}는 따뜻한 음료나 음식을 가져다주고, {B}는 짧은 문자라도 먼저 답장하시오.', line: '“어제 내 목소리가 너무 컸어. 미안.”' },
      { t: '‘화해 시간’을 미리 정해 두기', a: '다음 싸움 때는 “30분 뒤에 거실에서 얘기하자”처럼 시간과 장소를 정해 두고, 그때는 휴대폰을 내려놓으시오.', line: '“30분 뒤에 다시 이야기하자. 나 이길 생각 없어.”' }
    ],
    'silent-flare': [
      { t: '{B}는 한 박자 낮춰서', a: '{B}가 목소리를 낮추고 “너는 어떻게 생각해?” 하고 먼저 물으면 {A}의 입이 열리오.', line: '“내가 너무 급했어. 너는 어떻게 느꼈어?”' },
      { t: '{A}는 침묵 대신 한 줄', a: '{A}가 문을 닫기 전에 “정리할 시간이 필요해”라고 한 줄만 남기고 30분 뒤 돌아오시오.', line: '“나 지금 정리 좀 하고 30분 뒤에 얘기하자.”' },
      { t: '화해의 순서 바꾸기', a: '{B}는 결론을 내려 하지 말고 {A}의 말을 끝까지 들은 뒤 “그렇게 느꼈구나” 하고 되짚어 주시오.', line: '“그렇게 느꼈구나. 내가 잘못 들었어.”' },
      { t: '사과는 행동으로 먼저', a: '싸움 다음 날 {B}가 좋아하는 간식이나 음료를 건네고, {A}는 짧게라도 먼저 문자를 보내시오.', line: '“어제 목소리 크게 해서 미안해.”' },
      { t: '‘화해 시간’을 미리 정해 두기', a: '다음 싸움 때는 “30분 뒤에 다시 얘기하자” 하고 시간과 장소를 정해 그때는 휴대폰을 내려놓으시오.', line: '“30분 뒤에 이야기하자. 나는 이길 생각 없어.”' }
    ],
    'both-flare': [
      { t: '10분 정지 신호 정하기', a: '누가 먼저든 “잠깐 10분만”이라고 말하면 각자 다른 방에서 숨을 고르고, 10분 뒤 반드시 다시 마주 앉으시오.', line: '“10분만 쉬었다 하자. 너랑 싸우려는 거 아니야.”' },
      { t: '화 다스리는 말 금지', a: '“원래 너는 그래” “언제나” 같은 말은 금지어로 정하시오. 그 말이 나오면 “다시 말할게”로 바꾸시오.', line: '“내가 지금 화나서 그런 말이 나왔어. 다시 말할게.”' },
      { t: '한 번에 한 사람만', a: '말이 겹치면 {A}부터 1분간 말하고 {B}는 요약만 하며 듣기, 그다음에 바꾸시오.', line: '“내 말 끝나면 네가 말해. 내가 들을게.”' },
      { t: '목소리는 낮게, 말은 짧게', a: '화가 오르면 문장을 하나만 말하시오. “나 지금 화났어”처럼 사실만 말하면 불이 확 번지지 않소.', line: '“나 지금 많이 화났어. 조금 있다가 얘기하자.”' },
      { t: '화해는 문자로 한 번 더', a: '얼굴을 보고 풀었어도 그날 밤 “고마워, 이야기해 줘서” 문자를 보내 마무리를 지으시오.', line: '“오늘 잘 풀어서 다행이야. 고마워.”' }
    ],
    'both-silent': [
      { t: '10분 안에 먼저 한 줄', a: '화가 나도 10분 안에 “나 지금 화났지만 너랑 풀고 싶어”라고 한 줄만 보내 침묵의 벽을 먼저 깨시오.', line: '“지금 화났지만, 너랑 풀고 싶어.”' },
      { t: '얼굴 보지 말고 글자로', a: '마주 보면 더 굳어 버리니, 문자나 쪽지로 “나는 이게 서운했어”처럼 한 가지만 적어 보내시오.', line: '“아까 그 말이 나는 좀 서운했어.”' },
      { t: '먼저 들어주는 쪽 정하기', a: '이번엔 {A}, 다음엔 {B}가 먼저 “무슨 일 있었어?” 하고 물어보기로 번갈아 정하시오.', line: '“먼저 말해 줘. 네 얘기부터 들을게.”' },
      { t: '화해의 표시를 정해 두기', a: '싸운 뒤 화해했다는 신호(따뜻한 차 한 잔, 손잡기, 짧은 이모지)를 미리 정해 두면 침묵을 깰 문이 생기오.', line: '“차 한 잔 마실래? 나는 이제 괜찮아.”' },
      { t: '그날 안에 한 마디', a: '침묵이 길어지면 서운함이 굳으니, 잠자리 전에는 짧게라도 “사랑해” 또는 “내일 다시 얘기하자”를 남기시오.', line: '“오늘은 여기까지 하자. 우리 내일 이야기해.”' }
    ]
  };

  function fillTokens(s, la, lb) {
    return String(s).replace(/\{(A|B)\}(은|는|이|가|을|를|과|와)?/g, function (m, who, p) {
      var v = who === 'A' ? la : lb;
      if (!p) return v;
      var kind = (p === '은' || p === '는') ? '은는' : (p === '이' || p === '가') ? '이가' : (p === '을' || p === '를') ? '을를' : '과와';
      return josa(v, kind);
    });
  }

  /* ============================================================
     연애 케미 4지표
     ============================================================ */
  var METRIC_DEFS = [
    {
      key: 'flutter', label: '설렘', color: '#cf4b34',
      notes: {
        high: '눈이 마주치면 심장이 한 박자 빨라지는 사이요. 스킨십·표현을 서둘러도 온기가 먼저 번지오.',
        mid: '천천히 데워지는 설렘이오. 작은 침찬·접촉 한 마디가 온도를 올리오.',
        low: '설렘은 뒤에서 오는 법. 함께 웃을 일을 자주 만들어 보시오.'
      }
    },
    {
      key: 'talk', label: '대화 · 티키타카', color: '#2f9587',
      notes: {
        high: '말을 던지면 받아치는 호흡이 착착 맞소. 사소한 것까지 이야기하고 싶어지는 사이요.',
        mid: '대화가 고만고만하게 이어지오. 질문을 하나 더 붙이면 대화가 길어지오.',
        low: '말의 속도가 달라 어긋나기 쉬우니, 짧게 묻고 기다려 주시오.'
      }
    },
    {
      key: 'real', label: '현실 · 금전 합', color: '#a97f34',
      notes: {
        high: '돈·일정·집안 살림까지 손발이 맞소. 함께 모으면 불어나는 결이오.',
        mid: '현실 문제는 말로 정해 두면 무난하오. 큰 지출은 미리 상의하시오.',
        low: '금전·생활 습관이 달라 규칙이 필요하오. 공동 통장·용돈 규칙을 정해 두시오.'
      }
    },
    {
      key: 'trust', label: '신뢰 · 배려', color: '#2f4f9e',
      notes: {
        high: '어려울 때 가장 먼저 떠오르는 존재요. 서로의 등을 맡겨도 되는 사이요.',
        mid: '쌓아 가는 신뢰가 있소. 약속을 지키는 작은 일이 쌓이면 단단해지오.',
        low: '마음이 급하면 서운함이 먼저 보이오. 고마움을 말로 자주 표현하시오.'
      }
    }
  ];

  /* ============================================================
     별칭 · 등급 · 역할 · 문구
     ============================================================ */
  var SURF_ALIAS = {
    hap: '첫눈에 자석처럼 끌리지만',
    gen: '서로를 낳아 키워 주면서',
    same: '닮은꼴이라 말이 통하지만',
    ctl: '밀고 당기는 긴장이 흐르지만',
    chung: '정반대 매력에 불꽃이 튀지만'
  };
  var INNER_ALIAS = {
    yukhap: '속에서는 서로를 끌어안아 끝까지 가는 인연',
    samhap: '함께 뜻을 모으면 저절로 팀이 되는 인연',
    same: '같은 리듬이라 편안하게 오래 가는 인연',
    neutral: '서로 다른 속도를 맞춰 가며 오래 가는 인연',
    chung: '생활 리듬이 부딪혀 속도를 맞출 때 끝까지 가는 인연',
    hyung: '서로를 살뜰히 달래 주면 끝까지 가는 인연',
    pa: '작은 약속을 지켜 가면 오래 가는 인연',
    hae: '오해를 풀어 주면 정이 더 깊어지는 인연'
  };
  var ALIAS_SPECIAL = {
    'hap|yukhap': '운명처럼 붙은 천생연분 — 끌림도 밀착감도 최고인 인연',
    'hap|chung': '불꽃처럼 끌리지만 속도를 맞추면 끝까지 가는 인연',
    'chung|yukhap': '정반대에 끌려 부딪히다 껴안게 되는, 잊지 못할 인연',
    'ctl|yukhap': '밀고 당기다 서로에게 녹아드는, 긴장감 있는 인연',
    'gen|samhap': '서로를 낳아 주며 한 뜻을 이루는, 복 짝 인연',
    'same|yukhap': '닮은 리듬에 꼭 맞아떨어지는 찰떡 인연',
    'chung|chung': '정면으로 부딪히며 불꽃이 튀는, 맞춰 갈수록 단단해지는 인연',
    'hap|same': '첫눈에 끌려 같은 리듬으로 편안히 오래 가는 인연'
  };
  function aliasOf(surfType, innerType) {
    var k = surfType + '|' + innerType;
    if (ALIAS_SPECIAL[k]) return ALIAS_SPECIAL[k];
    return SURF_ALIAS[surfType] + ' ' + INNER_ALIAS[innerType];
  }

  function gradeOf(total) {
    if (total >= 90) return '천생연분급';
    if (total >= 82) return '찰떡 커플';
    if (total >= 74) return '설레는 인연';
    if (total >= 64) return '맞춰 가는 사이';
    if (total >= 52) return '천천히 익는 사이';
    return '느리지만 오래 볼 인연';
  }
  function marriageGradeOf(n) {
    if (n >= 85) return '혼인운이 활짝 연 사이';
    if (n >= 75) return '장기 인연으로 든든한 사이';
    if (n >= 65) return '살림은 맞춰 가면 되는 사이';
    if (n >= 52) return '현실 조건을 말로 맞춰야 하는 사이';
    return '서두르지 말고 오래 지켜볼 사이';
  }

  var EL_ROLE_LONG = {
    목: '큰 그림과 방향을 잡는 쪽',
    화: '분위기를 띄우고 마음을 표현하는 쪽',
    토: '생활 리듬과 중심을 지키는 쪽',
    금: '약속·돈·기준을 매듭짓는 쪽',
    수: '상대 마음을 읽고 흐름을 맞추는 쪽'
  };
  var EL_ROLE_SHORT = {
    목: '방향 잡기', 화: '분위기 띄우기', 토: '생활 리듬 잡기', 금: '약속·돈 정리', 수: '마음 읽기'
  };
  var ROLE_SAME_NOTE = {
    목: '큰 그림은 한 사람이, 실행 체크리스트는 다른 한 사람이 맡아 보시오.',
    화: '표현은 한 사람이 아끼고, 분위기는 다른 한 사람이 띄우는 식으로 번갈아 맡으시오.',
    토: '살림의 큰 틀은 한 사람이, 사소한 취향은 다른 한 사람이 맡아 보시오.',
    금: '돈·약속은 한 사람이, 기준은 다른 한 사람이 맡되 최종 결정은 번갈아 하시오.',
    수: '마음 읽기는 번갈아 하고, 결정할 때는 한 사람이 중심을 잡아 보시오.'
  };
  var STATUS_ROLE = {
    crush: '아직은 서로를 알아 가는 때이니, 역할을 크게 나누기보다 “이번 데이트는 내가 준비할게”처럼 번갈아 맡아 보시오.',
    dating: '연애 중에는 한 사람이 일정·계획, 다른 한 사람이 분위기·기념일을 맡으면 싸울 일이 줄어드오.',
    long: '결혼·장기에는 살림·돈·집안일 가운데 하나씩은 확실히 나눠 맡고, 한 달에 한 번 재고하는 시간을 두시오.'
  };

  var EL_DATE = {
    목: { place: '공원·숲길 산책이나 서점 나들이', food: '나물·비빔밥 같은 산뜻한 한 끼나 허브차', gift: '책·화분·손글씨 책갈피' },
    화: { place: '노을 보기 좋은 전망대나 공연·전시·포토 스팟', food: '매콤한 떡볶이·불고기 같은 열기 있는 메뉴', gift: '향수·무드등·즉석 사진' },
    토: { place: '동네 시장·맛집 골목이나 집에서 함께 해 먹는 집밥', food: '든든한 한식·국물 요리·수제 디저트', gift: '도자기 머그·담요·손편지' },
    금: { place: '미술관·편집숍·정갈한 파인다이닝', food: '코스 요리·스테이크·시즌 디저트', gift: '손목시계·펜·깔끔한 소품' },
    수: { place: '야경·바다·조용한 재즈바나 음악 카페', food: '해산물·어묵탕·따뜻한 차', gift: '향초·플레이리스트·우산' }
  };

  var MASCOT_LINES = {
    crush: {
      high: [
        '첫눈부터 불꽃이 튀는 사이요. 다만 서두르면 귀한 설렘이 식을 수 있으니, 오늘은 한 걸음만 가까이 가 보시오.',
        '끌림이 또렷한 인연이오. 상대의 속도를 살피며 다가가면 인연이 곱게 이어질 것이오.'
      ],
      mid: [
        '알수록 궁금해지는 사이요. 서로의 이야기를 한 가지씩 주고받으면 사이가 훌쩍 가까워지오.',
        '설렘과 어색함이 반반 섞인 때요. 자주 얼굴을 보고 웃을 일을 만들면 마음의 문이 열리오.'
      ],
      low: [
        '천천히 알아 가야 할 인연이오. 급하게 마음을 확인하기보다 자주 얼굴 보고 웃을 일을 만드시오.',
        '서로의 속도가 달라 조급해질 수 있소. 한 걸음씩 다가가는 정성이 이 인연의 열쇠요.'
      ]
    },
    dating: {
      high: [
        '겉으로도 속으로도 잘 맞은 사이요. 다만 익숙함에 기대지 말고, 오늘도 고마운 한 마디와 작은 접촉을 잊지 마시오.',
        '서로가 서로에게 복이 되는 연인이오. 이 온기를 당연히 여기지 말고 자주 표현하시오.'
      ],
      mid: [
        '작은 온도를 맞춰 가면 오래 가는 사이요. 서운함은 그날 안에, 고마움은 크게 말해 주시오.',
        '기운이 고만고만하게 흐르오. 한 사람만 기대지 말고 한 걸음씩 서로에게 다가가시오.'
      ],
      low: [
        '다름이 보이는 사이지만, 그 다름이 서로를 넓혀 주오. 싸운 뒤 풀어 내는 시간을 가질수록 정이 깊어지오.',
        '쉽게 뜨겁지 않아도 오래 볼 인연이오. 서두르지 말고 서로를 알아 가는 시간을 가지시오.'
      ]
    },
    long: {
      high: [
        '살림도 마음도 착 붙는 장기 인연이오. 한 달에 한 번은 처음 만나던 날처럼 데이트해 보시오.',
        '오래 곁을 지켜 온 만큼 정이 깊은 사이요. 고마움을 말과 행동으로 표현하면 더 단단해지오.'
      ],
      mid: [
        '살아가며 맞춰 가야 할 일이 있지만, 말로 정하면 충분히 오래 가는 사이요. 고마움을 자주 표현하시오.',
        '익숙함이 권태로 바뀌지 않게, 작은 기념일과 새로운 약속을 하나씩 만들어 보시오.'
      ],
      low: [
        '오래 볼수록 서로의 속도를 확인해야 하는 사이요. 큰 결정은 함께, 서운함은 그날 말로 풀어 두시오.',
        '생활의 규칙과 시간표를 함께 정해 두면 마음의 여유가 생기오. 서로의 시간을 존중하시오.'
      ]
    }
  };

  /* ============================================================
     계산
     ============================================================ */
  function pickDistinct(rng, pool, n) {
    var out = [], guard = 0;
    while (out.length < n && guard < 60) {
      guard++;
      var t = pick(rng, pool);
      if (out.indexOf(t) === -1) out.push(t);
    }
    return out;
  }

  function surfaceTierLine(tier) {
    if (tier === 'high') return '겉으로 비치는 성격·말투·표정이 잘 맞소. 처음 만난 자리에서도 어색함이 적고, 주변에서도 “둘이 닮았다”는 말을 듣기 쉬우오.';
    if (tier === 'mid') return '겉으로 보이는 결은 무난하오. 취향과 말투가 조금씩 다르니, 서로의 표현 방식을 웃으며 받아 주는 연습이 겉궁합을 올려 주오.';
    return '겉으로 드러나는 성격과 표현 방식은 결이 꽤 다르오. 다름을 고치려 하기보다 “이 사람은 이렇게 말하는구나” 하고 알아 가면 오해가 크게 줄어드오.';
  }
  function innerTierLine(tier) {
    if (tier === 'high') return '둘만 알면 보이는 감정과 밀착감의 리듬이 찰떡이오. 가만히 곁에 있어도 기운이 차오르고, 스킨십·표현의 온도도 자연스레 맞아 함께 있는 시간이 곧 충전이 되는 사이요.';
    if (tier === 'mid') return '속으로 느끼는 온도는 고만고만하오. 서로의 애정 표현 방식을 조금만 맞춰 주면 밀착감이 한 단계 올라가오.';
    return '감정의 온도와 밀착감의 속도가 서로 다르오. 한 사람이 원하는 거리와 다른 사람이 원하는 거리를 말로 확인하면, 서로를 다치게 하지 않고 가까워질 수 있소.';
  }

  function marriageDayPara(mainRel, dayRels) {
    var s;
    switch (mainRel.type) {
      case 'yukhap': s = '일지가 육합(六合)을 이루어, 결혼·동거를 해도 둘의 생활 리듬이 착 붙는 편이오. 한 사람이 늦으면 다른 한 사람이 기다려 주는 결이니, 살림은 대체로 잔잔하게 흐르오.'; break;
      case 'samhap': s = '일지가 삼합(三合)의 한 식구라, 살림을 함께 꾸리면 어느 한 사람보다 큰 힘이 나오. 집안일·재테크를 같이 굴리면 좋소.'; break;
      case 'chung': s = '일지가 정면으로 부딪히는 충(沖)이 있어, 동거·결혼 후 생활 시간대가 어긋나기 쉬우오. 방과 시간표를 ‘반 따로 반 같이’ 두는 방식이 오히려 오래 가오.'; break;
      case 'hyung': s = '일지에 형(刑)이 걸려 가까울수록 서운함이 쌓이기 쉬우오. 결혼 전에 돈·집안일 규칙을 글로 정해 두면 형의 날을 덜어 낼 수 있소.'; break;
      case 'pa': s = '일지에 파(破)가 있어 사소한 약속에서 티격태격하기 쉬우오. 기념일·약속을 캘린더에 적어 공유하는 것만으로도 절반은 풀리오.'; break;
      case 'hae': s = '일지에 해(害)가 있어 오해가 은근히 쌓일 수 있오. 결혼·동거 전에 서로의 가족·친구 경계를 말로 정해 두시오.'; break;
      case 'same': s = '일지가 같아 생활 습관이 닮았소. 편한 만큼 고집도 닮았으니, 집안일은 번갈아 맡는 규칙을 두면 좋소.'; break;
      default: s = '일지가 평온해 결혼·동거에도 큰 파란은 적은 편이오. 다만 담백함에 기대지 말고 작은 기념일을 만들어 가는 게 오래 가는 비결이오.';
    }
    var extras = dayRels.filter(function (r) { return r.type !== 'neutral' && r.type !== mainRel.type; });
    if (extras.length) {
      s += ' 다만 ' + extras.map(function (r) { return r.short; }).join('·') + '도 함께 걸려 있어, 좋을 땐 찰떡이고 어긋날 땐 말이 날카로워지는 기복이 있소.';
    }
    return s;
  }

  function familyPara(monthRels, yearRels) {
    var mPos = monthRels.some(function (r) { return r.score > 0; });
    var mNeg = monthRels.some(function (r) { return r.score < 0; });
    var yPos = yearRels.some(function (r) { return r.score > 0; });
    var yNeg = yearRels.some(function (r) { return r.score < 0; });
    var mPart, yPart;
    if (mPos && !mNeg) mPart = '월지(집안·가정 리듬)도 잘 맞아, 함께 장을 보고 살림을 꾸리는 일이 오히려 정을 키워 주오.';
    else if (mNeg && !mPos) mPart = '월지(집안·가정 리듬)에 ' + josa(relsKo(monthRels), '이가') + ' 걸려 집안일·명절 일정에서 서로의 리듬이 어긋나기 쉬우니, 양가 행사는 미리 나눠 정하고 서로의 편을 들어 주시오.';
    else if (mPos && mNeg) mPart = '월지(집안·가정 리듬)에 ' + josa(relsKo(monthRels), '이가') + ' 함께 걸려 살림이 잘 맞을 때와 부딪힐 때가 갈리오. 규칙을 글로 정해 두면 흔들림이 줄어드오.';
    else mPart = '월지(집안·가정 리듬)는 담백해 큰 파란은 적으니, 함께 정하는 살림 규칙을 몇 가지만 정해 두시오.';
    if (yNeg && !yPos) yPart = '년지(가족·뿌리)에 ' + josa(relsKo(yearRels), '이가') + ' 있어 양가·가족 이야기가 두 사람 사이의 골이 되기 쉬우니, 서로의 집안은 ‘네 편’으로서 감싸 주시오.';
    else if (yPos && !yNeg) yPart = '년지(가족·뿌리)도 무난해, 양가와의 거리 두기나 명절·집안 행사가 관계의 걸림돌이 되지는 않소.';
    else if (yNeg && yPos) yPart = '년지(가족·뿌리)에 ' + josa(relsKo(yearRels), '이가') + ' 섞여 있어, 양가 일은 서로의 편을 들어 주는 한마디가 관건이오.';
    else yPart = '년지(가족·뿌리)는 평온하니, 양가와의 예와 거리는 두 사람이 미리 합의해 두시오.';
    return mPart + ' ' + yPart;
  }

  function dayCondition(mainRel) {
    switch (mainRel.type) {
      case 'yukhap': return '붙어 있는 만큼 각자의 친구·취미·혼자만의 시간을 반드시 남겨 두시오.';
      case 'samhap': return '함께 여행·취미·일정을 만들 때 가장 빛나오. 연 1회 둘만의 여행을 정식 일정으로 잡으시오.';
      case 'chung': return '각자의 시간을 떼어 두시오 — 주말 반나절은 혼자만의 시간으로 남겨 두면 훨씬 편해지오.';
      case 'hyung': return '서운한 일은 하룻밤 넘기지 말고 그날 안에 한 문장으로 말하시오.';
      case 'pa': return '약속은 말로만 하지 말고 캘린더에 적어 공유하시오.';
      case 'hae': return '가족·친구 이야기로 서로를 평가하지 말고, 사실만 확인하시오.';
      case 'same': return '고집이 닮았으니 의견이 갈리면 한 사람이 정하고 다음엔 다른 사람이 정하는 ‘번갈아 결정’ 규칙을 두시오.';
      default: return '리듬이 다르니 생활 시간표를 함께 정해 눈에 보이는 곳에 붙여 두시오.';
    }
  }
  function statusCondition(st) {
    if (st === 'crush') return '고백·관계 진전은 상대의 속도를 먼저 물어보고 정하시오. 썸의 설렘을 오래 끌기보다 솔직하게 확인하는 한 마디가 약이오.';
    if (st === 'long') return '고마움을 한 달에 한 번은 말과 행동으로 표현하시오. 익숙함이 권태로 바뀌지 않게 작은 기념일을 남겨 두시오.';
    return '싸운 뒤 ‘다시 이야기하는 시간’을 정해 두시오. 감정이 식은 뒤 한 번 더 말하는 습관이 오래 가는 비결이오.';
  }

  function dateTips(A, B, la, lb, st, lucky) {
    var da = EL_DATE[A.ganEl], db = EL_DATE[B.ganEl];
    var course = '‘' + la + '’의 ' + A.ganEl + '(' + WX_HANJA[A.ganEl] + ') 기운 : ' + da.place + ' / ‘' + lb + '’의 ' + B.ganEl + '(' + WX_HANJA[B.ganEl] + ') 기운 : ' + db.place + '. 둘을 겹친 코스 — ‘' + da.place + ' → ' + db.place + '’. 이번엔 ' + josa(la, '이가') + ' 이끌고 다음엔 ' + josa(lb, '이가') + ' 이끌며 번갈아 가면 둘 다 좋아하게 되오.';
    var anniv;
    if (st === 'crush') {
      anniv = '썸·초기에는 큰 기념일보다 ‘다음 만남 약속’이 설렘을 키우오. 두 사람에게 맞는 숫자는 매달 ' + lucky + '일 — 그날 짧은 안부 한 줄을 보내 보시오.';
    } else if (st === 'long') {
      anniv = '결혼·장기에는 한 달에 한 번 ‘' + lucky + '일 데이트’를 달력에 미리 박아 두시오. 그날만큼은 휴대폰을 내려놓고, 고마운 일 하나를 말로 꺼내시오.';
    } else {
      anniv = '연애 중에는 매달 ' + lucky + '일을 작은 기념일로 정해 두시오. 비싼 선물보다 그날 함께 먹은 메뉴를 사진과 한 줄 메모로 남기면 오래 남소.';
    }
    var gift = '함께 먹기 좋은 메뉴는 ' + da.food + ' 또는 ' + db.food + '. 서로에게 건네기 좋은 선물은 ' + da.gift + ', ' + db.gift + '.';
    return { course: course, anniversary: anniv, gift: gift, lucky: lucky };
  }

  function calc(o) {
    var A = pillarsOf(o.a), B = pillarsOf(o.b);
    var status = statusOf(o.status || o.st).key;

    /* --- 천간: 일간·월간·년간 --- */
    var stemDay = stemRel(A.gan, B.gan);
    var stemMonth = stemRel(A.monthGan, B.monthGan);
    var stemYear = stemRel(A.yearGan, B.yearGan);
    var surfaceRaw = stemDay.score + stemMonth.score * 0.35 + stemYear.score * 0.2;

    /* --- 지지: 일지·월지·년지·(시지) --- */
    var branchDayRels = branchRelationsAll(A.zhi, B.zhi);
    var branchMonthRels = branchRelationsAll(A.monthZhi, B.monthZhi);
    var branchYearRels = branchRelationsAll(A.yearZhi, B.yearZhi);
    var branchTimeRels = (A.timeZhi && B.timeZhi) ? branchRelationsAll(A.timeZhi, B.timeZhi) : null;
    var mainDay = branchMain(branchDayRels);
    var mainMonth = branchMain(branchMonthRels);
    var mainYear = branchMain(branchYearRels);
    var mainTime = branchTimeRels ? branchMain(branchTimeRels) : null;
    var brDay = branchRaw(branchDayRels), brMonth = branchRaw(branchMonthRels), brYear = branchRaw(branchYearRels);
    var brTime = branchTimeRels ? branchRaw(branchTimeRels) : 0;
    var innerRaw = brDay + brMonth * 0.3 + brYear * 0.2 + (branchTimeRels ? brTime * 0.25 : 0);

    /* --- 결정론적 씨앗 (두 사람 일주, 순서 무관) --- */
    var pairKey = [A.gz, B.gz].sort().join('|');
    var seed = 'saju-couple|' + pairKey;
    var rng = F.makeRng(seed + '|couple');
    var rnd = [];
    for (var i = 0; i < 12; i++) rnd.push(rng());
    var jit = function (i, span) { return rnd[i] * span - span / 2; };

    var surfaceScore = clamp(Math.round(68 + surfaceRaw * 1.85 + jit(0, 8)), 24, 99);
    var innerScore = clamp(Math.round(68 + innerRaw * 1.9 + jit(1, 8)), 24, 99);
    var total = clamp(Math.round(surfaceScore * 0.45 + innerScore * 0.55 + (rnd[2] * 2 - 1)), 20, 99);

    var alias = aliasOf(stemDay.type, mainDay.type);
    var grade = { name: gradeOf(total), tier: tierOf(total) };

    /* --- ② 겉궁합·속궁합 --- */
    var surface = {
      score: surfaceScore, tier: tierOf(surfaceScore),
      rel: stemDay, monthRel: stemMonth, yearRel: stemYear,
      line: surfaceTierLine(tierOf(surfaceScore))
    };
    var inner = {
      score: innerScore, tier: tierOf(innerScore),
      rel: mainDay, all: branchDayRels, monthRel: mainMonth, monthAll: branchMonthRels,
      yearRel: mainYear, yearAll: branchYearRels, timeRel: mainTime, timeAll: branchTimeRels,
      line: innerTierLine(tierOf(innerScore))
    };
    var innerPara = branchText(A.zhi, B.zhi, mainDay) + ' ' + extraBranchNote(mainDay, branchDayRels);
    if (branchTimeRels) {
      innerPara += ' 시지(時支)는 ' + relsKo(branchTimeRels) + ' — ' + (mainTime.score < 0 ? '늦은 밤의 말다툼과 생활 시간대의 어긋남을 조심하시오.' : mainTime.score > 0 ? '시간이 흘러도 정이 깊어지는 결이오.' : '담백하게 흐르오.');
    }

    /* --- ③ 결혼운 --- */
    var marriageScore = clamp(Math.round(64 + brDay * 1.3 + brMonth * 1.0 + brYear * 0.7 + stemDay.score * 0.3 + jit(7, 8)), 20, 99);
    var marriage = {
      score: marriageScore, tier: tierOf(marriageScore), grade: marriageGradeOf(marriageScore),
      dayRel: mainDay, dayAll: branchDayRels,
      monthAll: branchMonthRels, yearAll: branchYearRels,
      dayPara: marriageDayPara(mainDay, branchDayRels),
      familyPara: familyPara(branchMonthRels, branchYearRels)
    };

    /* --- 역할 분담 --- */
    var rolePara = josa(A.name || '나', '은는') + ' ' + EL_ROLE_LONG[A.ganEl] + ', ' + josa(B.name || '상대', '은는') + ' ' + EL_ROLE_LONG[B.ganEl] + '이오. ';
    if (A.ganEl === B.ganEl) rolePara += '둘 다 ' + A.ganEl + '(' + WX_HANJA[A.ganEl] + ') 기운이라 잘 통하는 대신 같은 자리에서 겹치기 쉬우니, ' + ROLE_SAME_NOTE[A.ganEl] + ' ';
    else rolePara += '그래서 ' + (A.name || '나') + '에게는 ' + EL_ROLE_SHORT[A.ganEl] + '를, ' + (B.name || '상대') + '에게는 ' + EL_ROLE_SHORT[B.ganEl] + '를 맡기면 역할이 겹치지 않아 좋소. ';
    rolePara += STATUS_ROLE[status];
    marriage.rolePara = rolePara;
    marriage.conditions = [dayCondition(mainDay), statusCondition(status)];
    if (branchMonthRels.some(function (r) { return r.score < 0; }) || branchYearRels.some(function (r) { return r.score < 0; })) {
      marriage.conditions.push('집안일·명절·양가 일정은 미리 나눠 정하고, 서로의 집안은 ‘네 편’으로서 감싸 주시오.');
    } else {
      marriage.conditions.push('고마움을 한 달에 한 번은 말로 표현하고, 기념일·작은 약속을 지켜 서로의 신뢰를 쌓으시오.');
    }

    /* --- ④ 권태기·위기 타이밍 --- */
    var aLabel = A.name || '나', bLabel = B.name || '상대';
    var tyear = (o && o.year) ? o.year : seunYear();
    var yp = yearPillar(tyear);
    var timing = buildWarnings(tyear, A, B, aLabel, bLabel);
    timing.yearGz = yp.gz;
    timing.yearGan = yp.gan;
    timing.yearZhi = yp.zhi;
    timing.lineA = yearLine(A, yp, aLabel);
    timing.lineB = yearLine(B, yp, bLabel);
    timing.bestText = timing.best.month.label + '(' + timing.best.month.gz + '월, ' + timing.best.month.rangeLabel + ')';

    /* --- ⑤ 싸울 때 패턴 --- */
    var styleA = FIGHT_STYLE[A.ganEl], styleB = FIGHT_STYLE[B.ganEl];
    var patternKey = (styleA.kind === 'flare' && styleB.kind === 'flare') ? 'both-flare' : (styleA.kind === 'silent' && styleB.kind === 'silent') ? 'both-silent' : styleA.kind + '-' + styleB.kind;
    var fightRng = F.makeRng(seed + '|fight');
    var tipPool = FIGHT_TIPS[patternKey].map(function (t) {
      return { t: fillTokens(t.t, aLabel, bLabel), a: fillTokens(t.a, aLabel, bLabel), line: fillTokens(t.line, aLabel, bLabel) };
    });
    var fightTips = pickDistinct(fightRng, tipPool, 3);
    var relNote = '';
    if (stemDay.type === 'chung' || stemDay.type === 'ctl') {
      relNote += '게다가 일간 ' + A.gan + ' × ' + B.gan + '이 ' + stemDay.short + '이라 말다툼에서 결이 정면으로 갈리기 쉬우오. 이긴 말보다 따뜻한 말이 오래 남는다는 것을 기억하시오. ';
    } else if (stemDay.type === 'hap' || stemDay.type === 'gen' || stemDay.type === 'same') {
      relNote += '일간 ' + A.gan + ' × ' + B.gan + '이 ' + stemDay.short + '이라 크게 부딪혀도 정은 쉽게 끊기지 않소. ';
    }
    if (mainDay.score < 0) {
      relNote += '일지에도 ' + josa(relsKo(branchDayRels), '이가') + ' 걸려 생활 리듬에서 부딪히기 쉬우니, 싸움의 불씨는 대개 사소한 습관에서 시작된다는 점을 알아 두시오.';
    } else if (mainDay.score > 0) {
      relNote += '일지에 ' + josa(relsKo(branchDayRels), '이가') + ' 있어 싸운 뒤에도 금방 정이 돌아오는 사이요.';
    } else {
      relNote += '일지는 평온하니 싸움의 원인은 대개 생활 습관의 작은 어긋남에서 비롯되오.';
    }
    var fight = {
      styleA: styleA, styleB: styleB, patternKey: patternKey,
      patternText: fightPatternText(patternKey, A, B, aLabel, bLabel),
      relationNote: relNote, tips: fightTips
    };

    /* --- ⑥ 연애 케미 4지표 --- */
    var mv = {
      flutter: clamp(Math.round(surfaceScore * 0.55 + innerScore * 0.45 + jit(3, 10)), 15, 99),
      talk: clamp(Math.round(56 + stemDay.score * 1.5 + stemMonth.score * 0.5 + (brDay > 0 ? 4 : 0) + jit(4, 18)), 15, 99),
      real: clamp(Math.round(56 + brDay * 0.9 + brMonth * 1.3 + brYear * 1.0 + jit(5, 18)), 15, 99),
      trust: clamp(Math.round(56 + brDay * 1.5 + stemDay.score * 0.5 + jit(6, 18)), 15, 99)
    };
    var metrics = METRIC_DEFS.map(function (d) {
      var v = mv[d.key], tier = tierOf(v);
      return { key: d.key, label: d.label, value: v, tier: tier, note: d.notes[tier], color: d.color };
    });

    /* --- ⑦ 데이트·기념일 --- */
    var lucky = (F.seedFrom(seed + '|lucky') % 9) + 1;
    var date = dateTips(A, B, aLabel, bLabel, status, lucky);

    /* --- 달이 한마디 --- */
    var say = pick(F.makeRng(seed + '|say-hour'), MASCOT_LINES[status][grade.tier]);

    return {
      o: o, status: STATUS[status], statusKey: status,
      A: A, B: B, aLabel: aLabel, bLabel: bLabel,
      who: (A.name ? A.name + ' 님' : '나') + ' × ' + (B.name ? B.name + ' 님' : '상대'),
      genderA: A.gender ? GENDER_KO[A.gender] : '', genderB: B.gender ? GENDER_KO[B.gender] : '',
      total: total, grade: grade, alias: alias,
      surface: surface, inner: inner, innerPara: innerPara,
      marriage: marriage, timing: timing, fight: fight,
      metrics: metrics, date: date, say: say, seed: seed,
      stemDay: stemDay, stemMonth: stemMonth, stemYear: stemYear,
      branchDayRels: branchDayRels, branchMonthRels: branchMonthRels, branchYearRels: branchYearRels, branchTimeRels: branchTimeRels,
      mainDay: mainDay, mainMonth: mainMonth, mainYear: mainYear, mainTime: mainTime,
      scores: { surface: surfaceScore, inner: innerScore, total: total, marriage: marriageScore, metrics: mv }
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
    return '<div class="mt-metric reveal" style="--i:' + (8 + i) + '" aria-label="' + esc(m.label + ' 100점 만점에 ' + m.value + '점') + '">' +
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
  function stemFact(g1, g2, rel) {
    var tail = rel.type === 'hap' ? ' → ' + GAN_HAP_EL[g1] + ' 기운' : '';
    return esc(g1 + '(' + GAN_WX[g1] + ') × ' + g2 + '(' + GAN_WX[g2] + ') — ' + rel.short + tail);
  }
  function branchFact(z1, z2, rels) {
    return esc(z1 + '(' + ZHI_ANIMAL[z1] + ') × ' + z2 + '(' + ZHI_ANIMAL[z2] + ') — ' + relsKo(rels));
  }
  function duelCardHtml(kind, title, hanja, sub, score, relText, color) {
    return '<div class="cp-duel__card cp-duel__card--' + kind + '">' +
      '<span class="cp-duel__tag">' + esc(title) + ' <em>' + esc(hanja) + '</em></span>' +
      '<span class="cp-duel__sub">' + esc(sub) + '</span>' +
      '<div class="cp-duel__score"><b>' + score + '</b><small>/ 100</small></div>' +
      '<div class="cp-duel__track" aria-hidden="true"><span style="--w:' + score + '%;--bc:' + color + '"></span></div>' +
      '<span class="cp-duel__rel">' + esc(relText) + '</span>' +
      '</div>';
  }
  function warnCardHtml(w) {
    var lines = w.people.map(function (p) {
      var bad = p.bad.map(function (b) { return b.kind + ' ' + b.basis + ' × ' + b.hit + ' — ' + b.rel.short; });
      var good = p.good.map(function (g) { return g.kind + ' ' + g.basis + ' × ' + g.hit + ' — ' + g.rel.short; });
      var txt = [];
      if (bad.length) txt.push(bad.join(', '));
      if (good.length) txt.push(good.join(', ') + ' (끌림)');
      if (!txt.length) return '';
      return '<li><b>' + esc(p.label) + '</b> ' + esc(txt.join(' / ')) + '</li>';
    }).join('');
    return '<div class="cp-warn" data-month="' + w.month.idx + '">' +
      '<div class="cp-warn__head"><b>' + esc(w.month.label) + ' <em>' + esc(w.month.gz) + '월</em></b>' +
        '<span class="cp-warn__who">' + esc(w.whoText) + '</span></div>' +
      '<p class="cp-warn__range">' + esc(w.month.rangeLabel) + ' 절기 무렵 · 기운 부딪힘 ' + (Math.round(w.risk * 10) / 10) + '</p>' +
      '<ul class="cp-warn__why">' + lines + '</ul>' +
      '<p class="cp-warn__tip"><b>예방법</b> ' + esc(w.prevention) + '</p>' +
      '</div>';
  }

  /* 결과값별 쿠팡 소품 키 — 네 케미 지표 중 가장 약한 곳(보완 요소) */
  function affWeak(res) {
    var m = res.metrics || [], best = null;
    for (var i = 0; i < m.length; i++) { if (!best || m[i].value < best.value) best = m[i]; }
    return best ? best.key : 'talk';
  }

  function buildResultHtml(res) {
    var A = res.A, B = res.B;
    var s = res.surface, n = res.inner, mg = res.marriage, tm = res.timing, fg = res.fight;
    var badges = badgeHtml(res.status.badge, '#b93a2b') +
      badgeHtml(s.rel.short, s.rel.color) +
      badgeHtml('일지 ' + relsKo(res.branchDayRels), res.mainDay.color) +
      badgeHtml(A.animal + '띠 × ' + B.animal + '띠', '#6a5c44');

    /* ② 겉궁합 vs 속궁합 */
    var duel = '<div class="cp-duel reveal" style="--i:4">' +
      duelCardHtml('out', '겉궁합', '表', '사람들 앞에서 보이는 성격·표현', s.score, s.rel.badge || s.rel.short, '#cf4b34') +
      duelCardHtml('in', '속궁합', '裏', '둘만 알면 보이는 감정·밀착감', n.score, '일지 ' + relsKo(res.branchDayRels), '#2f4f9e') +
      '</div>' +
      '<div class="cp-explain reveal" style="--i:4">' +
        '<div class="cp-explain__block">' +
          '<h4>겉궁합 풀이 <small>천간 · 오행</small></h4>' +
          '<p>' + esc(s.rel.text) + ' ' + esc(s.line) + '</p>' +
          '<ul class="cp-facts">' +
            '<li><span>일간</span>' + stemFact(A.gan, B.gan, res.stemDay) + '</li>' +
            '<li><span>월간</span>' + stemFact(A.monthGan, B.monthGan, res.stemMonth) + '</li>' +
            '<li><span>년간</span>' + stemFact(A.yearGan, B.yearGan, res.stemYear) + '</li>' +
          '</ul>' +
        '</div>' +
        '<div class="cp-explain__block">' +
          '<h4>속궁합 풀이 <small>지지 · 감정 리듬</small></h4>' +
          '<p>' + esc(res.innerPara) + ' ' + esc(n.line) + '</p>' +
          '<ul class="cp-facts">' +
            '<li><span>일지</span>' + branchFact(A.zhi, B.zhi, res.branchDayRels) + '</li>' +
            '<li><span>월지</span>' + branchFact(A.monthZhi, B.monthZhi, res.branchMonthRels) + '</li>' +
            '<li><span>년지</span>' + branchFact(A.yearZhi, B.yearZhi, res.branchYearRels) + '</li>' +
            (res.branchTimeRels ? '<li><span>시지</span>' + branchFact(A.timeZhi, B.timeZhi, res.branchTimeRels) + '</li>' : '') +
          '</ul>' +
        '</div>' +
      '</div>';

    /* ③ 결혼운 & 장기 인연 */
    var marry = '<div class="cp-marry reveal" style="--i:5">' +
      '<div class="cp-marry__head">' +
        '<div class="cp-marry__score"><span>결혼 · 장기 인연 점수</span><b>' + mg.score + '</b><small>/ 100</small></div>' +
        '<span class="cp-marry__grade">' + esc(mg.grade) + '</span>' +
      '</div>' +
      '<div class="cp-table" role="table" aria-label="두 사람의 일지·월지·년지 관계">' +
        '<div class="cp-table__row cp-table__row--head" role="row"><span>자리</span><span>두 사람</span><span>관계</span></div>' +
        '<div class="cp-table__row" role="row"><span><b>일지</b><small>속·생활 리듬</small></span><span>' + esc(A.zhi + '(' + ZHI_ANIMAL[A.zhi] + ') × ' + B.zhi + '(' + ZHI_ANIMAL[B.zhi] + ')') + '</span><span class="cp-table__rel">' + esc(relsKo(res.branchDayRels)) + '</span></div>' +
        '<div class="cp-table__row" role="row"><span><b>월지</b><small>집안·가정 리듬</small></span><span>' + esc(A.monthZhi + '(' + ZHI_ANIMAL[A.monthZhi] + ') × ' + B.monthZhi + '(' + ZHI_ANIMAL[B.monthZhi] + ')') + '</span><span class="cp-table__rel">' + esc(relsKo(res.branchMonthRels)) + '</span></div>' +
        '<div class="cp-table__row" role="row"><span><b>년지</b><small>가족·뿌리</small></span><span>' + esc(A.yearZhi + '(' + ZHI_ANIMAL[A.yearZhi] + ') × ' + B.yearZhi + '(' + ZHI_ANIMAL[B.yearZhi] + ')') + '</span><span class="cp-table__rel">' + esc(relsKo(res.branchYearRels)) + '</span></div>' +
        (res.branchTimeRels ? '<div class="cp-table__row" role="row"><span><b>시지</b><small>잠자리·노후</small></span><span>' + esc(A.timeZhi + '(' + ZHI_ANIMAL[A.timeZhi] + ') × ' + B.timeZhi + '(' + ZHI_ANIMAL[B.timeZhi] + ')') + '</span><span class="cp-table__rel">' + esc(relsKo(res.branchTimeRels)) + '</span></div>' : '') +
      '</div>' +
      '<p>' + esc(mg.dayPara) + '</p>' +
      '<p>' + esc(mg.familyPara) + '</p>' +
      '<h4 class="cp-sub">역할 분담 <small>두 사람의 일간 오행</small></h4>' +
      '<p>' + esc(mg.rolePara) + '</p>' +
      '<h4 class="cp-sub">오래 가는 조건</h4>' +
      '<ul class="mt-list mt-list--good">' + mg.conditions.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '</div>';

    /* ④ 권태기·위기 타이밍 */
    var timing = '<div class="cp-timing reveal" style="--i:6">' +
      '<p class="cp-timing__year"><b>' + tm.year + ' ' + esc(tm.yearGz) + '년 세운</b> · 절기 월운 기준</p>' +
      '<ul class="cp-yearflow">' +
        '<li><b>' + esc(res.aLabel) + '</b> ' + esc(tm.lineA) + '</li>' +
        '<li><b>' + esc(res.bLabel) + '</b> ' + esc(tm.lineB) + '</li>' +
      '</ul>' +
      '<h4 class="cp-sub">권태기 · 위기 주의 달 <small>' + tm.warnings.length + '곳</small></h4>' +
      tm.warnings.map(warnCardHtml).join('') +
      '<p class="cp-timing__best">기운이 가장 맑은 달 — <b>' + esc(tm.bestText) + '</b>. 여행·기념일·고백처럼 마음을 키우는 일정을 잡기 좋소.</p>' +
      '<p class="cp-note">세운과 월운은 lunar-javascript로 절기(節氣)가 드는 날을 기준으로 계산한 간지요. 권태기·위기 시기는 오락·참고용이오.</p>' +
      '</div>';

    /* ⑤ 싸울 때 패턴 & 화해법 */
    var fight = '<div class="cp-fight reveal" style="--i:7">' +
      '<div class="cp-fight__people">' +
        '<div class="cp-fight__who"><span class="cp-fight__tag">' + esc(fg.styleA.tag) + '</span><b>' + esc(res.aLabel) + '</b><small>' + esc(A.ganEl + '(' + WX_HANJA[A.ganEl] + ') 일간 · ' + fg.styleA.desc) + '</small></div>' +
        '<div class="cp-fight__who cp-fight__who--b"><span class="cp-fight__tag">' + esc(fg.styleB.tag) + '</span><b>' + esc(res.bLabel) + '</b><small>' + esc(B.ganEl + '(' + WX_HANJA[B.ganEl] + ') 일간 · ' + fg.styleB.desc) + '</small></div>' +
      '</div>' +
      '<p>' + esc(fg.patternText) + '</p>' +
      '<p class="cp-fight__rel">' + esc(fg.relationNote) + '</p>' +
      '<h4 class="cp-sub">화해 처방 3가지 <small>멘트 · 행동</small></h4>' +
      '<ol class="cp-tips">' + fg.tips.map(function (t) {
        return '<li><b>' + esc(t.t) + '</b><p>' + esc(t.a) + '</p><q class="cp-tips__line">' + esc(t.line) + '</q></li>';
      }).join('') + '</ol>' +
      '</div>';

    /* ⑥ 연애 케미 4지표 */
    var metrics = '<div class="mt-metrics">' + res.metrics.map(metricHtml).join('') + '</div>';

    /* ⑦ 데이트·기념일 */
    var dateHtml = '<div class="cp-date reveal" style="--i:9">' +
      '<div class="cp-date__card"><span class="cp-date__k">데이트 코스</span><p>' + esc(res.date.course) + '</p></div>' +
      '<div class="cp-date__card"><span class="cp-date__k">' + esc(res.status.ko) + ' 기념일 팁</span><p>' + esc(res.date.anniversary) + '</p></div>' +
      '<div class="cp-date__card"><span class="cp-date__k">메뉴 · 선물</span><p>' + esc(res.date.gift) + '</p></div>' +
      '</div>';

    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">사주 한 장 · 연인 깊은 궁합</p>' +
          '<span class="result__theme">깊은 궁합 한 장</span>' +
          '<p class="result__who">' + esc(res.who) + '</p>' +
          '<p class="mt-relbadge">' + esc(res.status.ko) + ' · ' + esc(res.status.badge) + '</p>' +
          '<p class="mt-date">' + esc(A.gz + '(' + A.ko + ') × ' + B.gz + '(' + B.ko + ') · 만세력 기준') + '</p>' +
        '</header>' +

        duoHtml(res) +
        '<div class="mt-badges reveal" style="--i:2">' + badges + '</div>' +

        '<h3 class="sec-title reveal" style="--i:3">① 연인 총점<small>總合</small></h3>' +
        '<div class="mt-score reveal" style="--i:3">' +
          '<span class="mt-score__label">두 사람의 연인 총점</span>' +
          '<div class="mt-score__row"><b class="mt-score__num">' + res.total + '</b><span class="mt-score__of">/ 100</span></div>' +
          '<span class="mt-score__grade">' + esc(res.grade.name) + '</span>' +
          '<div class="mt-score__gauge" role="img" aria-label="연인 총점 100점 만점에 ' + res.total + '점"><span class="mt-score__fill" style="--w:' + res.total + '%"></span></div>' +
        '</div>' +
        '<div class="cp-alias reveal" style="--i:3">' +
          '<span class="cp-alias__label">한 줄 별칭</span>' +
          '<p class="cp-alias__text">“' + esc(res.alias) + '”</p>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:4">② 겉궁합 vs 속궁합<small>表裏</small></h3>' +
        duel +

        '<h3 class="sec-title reveal" style="--i:5">③ 결혼운 &amp; 장기 인연<small>婚姻</small></h3>' +
        marry +

        '<h3 class="sec-title reveal" style="--i:6">④ 권태기 · 위기 타이밍<small>危機</small></h3>' +
        timing +

        '<h3 class="sec-title reveal" style="--i:7">⑤ 싸울 때 패턴 &amp; 화해법<small>和解</small></h3>' +
        fight +

        '<h3 class="sec-title reveal" style="--i:8">⑥ 연애 케미 4지표<small>指標</small></h3>' +
        metrics +
        (window.SAJU_AFF ? window.SAJU_AFF.html('couple', affWeak(res)) : '') +

        '<h3 class="sec-title reveal" style="--i:9">⑦ 데이트 · 기념일 맞춤 추천<small>約</small></h3>' +
        dateHtml +

        '<div class="ny-closing mt-lady reveal" style="--i:9">' +
          '<span class="ny-closing__lady" aria-hidden="true"><span class="mascot mascot--ny-closing"></span></span>' +
          '<div class="ny-closing__bubble">' +
            '<p class="ny-closing__name">달이 한마디</p>' +
            '<p>' + esc(res.say) + '</p>' +
          '</div>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:10">두 사람 살펴보기<small>干支</small></h3>' +
        '<div class="mt-table reveal" style="--i:10" role="table" aria-label="두 사람의 일주와 오행">' +
          '<div class="mt-table__row mt-table__row--head" role="row"><span role="columnheader">사람</span><span role="columnheader">일주</span><span role="columnheader">일간·일지 오행</span></div>' +
          tableRowHtml(A, res.aLabel, res.genderA) +
          tableRowHtml(B, res.bLabel, res.genderB) +
        '</div>' +
        '<p class="mt-table-note reveal" style="--i:10">일주·월지·년지' + (res.branchTimeRels ? '·시지' : '') + '와 세운·월운 간기는 lunar-javascript 만세력 값이오. 겉궁합은 천간, 속궁합은 지지의 합·충·형·파·해로 매긴 점수에 씨앗 난수를 더했으며, 같은 두 사람이면 순서나 연애 상태를 바꾸어도 점수는 같고 문구만 달라지오. 성별은 표시에만 쓰오.</p>' +

        '<div class="result__actions reveal" style="--i:11">' +
          '<button class="btn btn--primary btn--sm" type="button" id="cp-btn-copy">결과 링크 복사</button>' +
          '<button class="btn btn--gold btn--sm" type="button" id="cp-btn-card">커플 카드 저장</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:11">' +
          '<button class="btn btn--ghost btn--sm" type="button" id="cp-btn-again">다시 보기</button>' +
          '<a class="btn btn--ghost btn--sm" href="index.html#fun">재미 운세 전체</a>' +
        '</div>' +
        (window.SajuFunnel ? window.SajuFunnel.html('couple') : '') +
        '<p class="ny-disclaimer reveal" style="--i:11">이 깊은 궁합은 오락·참고용이오. 만세력 간지와 합충·형파해는 lunar-javascript로 계산했으나, 점수와 풀이 문장은 창작한 참고용이며 인연을 단정하지 않소. 의료·법률·투자 같은 중요한 결정의 근거로 삼지 마시오.</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
  }

  /* ============================================================
     1080×1350 커플 카드 (순수 canvas)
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

    /* 제목 띠 */
    g.font = '800 26px ' + F.FONT_SANS;
    var pill = res.status.ko + ' · 연인 깊은 궁합';
    var pillW = Math.min(pw - 90, g.measureText(pill).width + 62);
    F.rr(g, cx - pillW / 2, py + 22, pillW, 44, 22);
    g.fillStyle = '#b93a2b'; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pill, cx, py + 45);

    /* 이름 */
    g.fillStyle = '#2a2113';
    g.font = '800 48px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, res.aLabel + ' × ' + res.bLabel, pw - 120), cx, py + 102);
    g.fillStyle = '#6a5c44';
    g.font = '600 20px ' + F.FONT_SANS;
    g.fillText(A.gz + '(' + A.ko + ') × ' + B.gz + '(' + B.ko + ') · 만세력 깊은 궁합', cx, py + 138);

    /* 점선 */
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 162); g.lineTo(px + pw - 70, py + 162); g.stroke();
    g.setLineDash([]);

    /* 한 줄 별칭 */
    g.fillStyle = '#b93a2b';
    g.font = '800 20px ' + F.FONT_SANS;
    g.fillText('한 줄 별칭', cx, py + 188);
    g.fillStyle = '#2a2113';
    g.font = '700 30px ' + F.FONT_SERIF;
    var al = F.wrapLines(g, '“' + res.alias + '”', 820, 2);
    al.forEach(function (line, i) { g.fillText(line, cx, py + 228 + i * 40); });

    /* 총점 */
    var sy = py + 308;
    g.fillStyle = '#6a5c44';
    g.font = '800 20px ' + F.FONT_SANS;
    g.fillText('두 사람의 연인 총점', cx, sy);
    g.fillStyle = '#b93a2b';
    g.font = '800 100px ' + F.FONT_SERIF;
    g.fillText(String(res.total), cx - 34, sy + 64);
    g.fillStyle = '#6a5c44';
    g.font = '800 28px ' + F.FONT_SANS;
    g.fillText('/ 100', cx + 90, sy + 78);
    g.fillStyle = '#2a2113';
    g.font = '800 28px ' + F.FONT_SERIF;
    g.fillText('“' + res.grade.name + '”', cx, sy + 118);

    /* 겉궁합 · 속궁합 상자 */
    function duelBox(x, w, title, hanja, score, color) {
      var y = py + 456, h = 126;
      F.rr(g, x, y, w, h, 16);
      g.fillStyle = 'rgba(255,253,246,0.82)'; g.fill();
      g.lineWidth = 2; g.strokeStyle = 'rgba(169,127,52,0.45)'; g.stroke();
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = '#a97f34';
      g.font = '800 22px ' + F.FONT_SANS;
      g.fillText(title + ' ' + hanja, x + 24, y + 30);
      g.fillStyle = '#6a5c44';
      g.font = '600 16px ' + F.FONT_SANS;
      g.fillText(title === '겉궁합' ? '천간 · 성격과 표현' : '지지 · 감정과 밀착감', x + 24, y + 54);
      g.textAlign = 'right';
      g.fillStyle = color;
      g.font = '800 54px ' + F.FONT_SERIF;
      g.fillText(String(score), x + w - 64, y + 52);
      g.fillStyle = '#6a5c44';
      g.font = '700 18px ' + F.FONT_SANS;
      g.fillText('/ 100', x + w - 22, y + 58);
      F.rr(g, x + 24, y + 92, w - 48, 12, 6);
      g.fillStyle = 'rgba(90,70,30,0.14)'; g.fill();
      F.rr(g, x + 24, y + 92, Math.max(14, (w - 48) * score / 100), 12, 6);
      g.fillStyle = color; g.fill();
      g.textAlign = 'center'; g.textBaseline = 'middle';
    }
    var bw = 410, bx1 = px + 58, bx2 = px + pw - 58 - bw;
    duelBox(bx1, bw, '겉궁합', '表', res.surface.score, '#cf4b34');
    duelBox(bx2, bw, '속궁합', '裏', res.inner.score, '#2f4f9e');

    /* 점선 */
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 606); g.lineTo(px + pw - 70, py + 606); g.stroke();
    g.setLineDash([]);

    /* 4지표 (2×2) */
    res.metrics.forEach(function (m, i) {
      var col = i % 2, row = Math.floor(i / 2);
      var mx = px + 68 + col * 424;
      var my = py + 636 + row * 58;
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = '#a97f34';
      g.font = '800 20px ' + F.FONT_SANS;
      g.fillText(m.label, mx, my);
      g.textAlign = 'right';
      g.fillStyle = '#2a2113';
      g.font = '800 22px ' + F.FONT_SANS;
      g.fillText(String(m.value), mx + 384, my);
      F.rr(g, mx, my + 16, 384, 8, 4);
      g.fillStyle = 'rgba(90,70,30,0.13)'; g.fill();
      F.rr(g, mx, my + 16, Math.max(10, 384 * m.value / 100), 8, 4);
      g.fillStyle = m.color; g.fill();
    });

    /* 점선 */
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 750); g.lineTo(px + pw - 70, py + 750); g.stroke();
    g.setLineDash([]);

    /* 워터마크 · 안내 */
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#a97f34';
    g.font = '800 26px ' + F.FONT_SANS;
    g.fillText('@saju-han-jang', cx, py + 786);
    g.fillStyle = '#6a5c44';
    g.font = '600 19px ' + F.FONT_SANS;
    g.fillText('겉궁합 · 속궁합 · 결혼운 · 권태기 · 화해법 한 장에', cx, py + 822);
    g.fillText('오락·참고용 · 같은 두 사람은 늘 같은 점수', cx, py + 850);

    F.drawFooter(g, W, '/couple.html');
    return cv;
  }

  /* ============================================================
     URL 쿼리
     ============================================================ */
  function buildQuery(o) {
    var p = new URLSearchParams();
    p.set('st', STATUS[o.status] ? o.status : 'dating');
    function addPerson(pre, x) {
      p.set(pre, x.y + '-' + pad2(x.m) + '-' + pad2(x.d));
      if (x.calendar === 'lunar') { p.set(pre + 'c', 'lunar'); if (x.leap) p.set(pre + 'l', '1'); }
      if (x.hour !== null && x.hour !== undefined) p.set(pre + 'h', String(x.hour));
      if (x.name) p.set(pre + 'n', x.name);
      if (x.gender) p.set(pre + 'g', x.gender);
    }
    addPerson('a', o.a);
    addPerson('b', o.b);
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
    var st = q.get('st');
    return { status: STATUS[st] ? st : 'dating', a: a, b: b };
  }

  /* ============================================================
     화면 동작
     ============================================================ */
  var state = { res: null, o: null, shareUrl: '' };
  var HERO_LINE = '두 사람의 생년월일을 알려주세요. 겉궁합과 속궁합, 결혼운과 권태기까지 — 연인을 위한 깊은 궁합을 한 장으로 읽어 드릴게요.';

  function showErr(msg) {
    var el = document.getElementById('cp-form-error');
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
    var ySel = document.getElementById('cp-' + pre + '-lunar-y');
    var mSel = document.getElementById('cp-' + pre + '-lunar-m');
    var dSel = document.getElementById('cp-' + pre + '-lunar-d');
    if (!ySel) return;
    var yh = '', mh = '', dh = '';
    for (var y = 1900; y <= 2100; y++) yh += '<option value="' + y + '"' + (y === 1999 ? ' selected' : '') + '>' + y + '</option>';
    for (var m = 1; m <= 12; m++) mh += '<option value="' + m + '">' + m + '</option>';
    for (var d = 1; d <= 30; d++) dh += '<option value="' + d + '">' + d + '</option>';
    ySel.innerHTML = yh; mSel.innerHTML = mh; dSel.innerHTML = dh;
  }
  function setCalendarUI(pre, cal) {
    var sf = document.getElementById('cp-' + pre + '-field-solar');
    var lf = document.getElementById('cp-' + pre + '-field-lunar');
    if (!sf || !lf) return;
    sf.hidden = cal !== 'solar';
    lf.hidden = cal !== 'lunar';
  }
  function readPersonForm(pre, label) {
    var calEl = document.querySelector('input[name="cp-' + pre + '-cal"]:checked');
    var cal = calEl ? calEl.value : 'solar';
    var name = (document.getElementById('cp-' + pre + '-name').value || '').trim().slice(0, 12);
    var gEl = document.querySelector('input[name="cp-' + pre + '-gender"]:checked');
    var gender = gEl ? gEl.value : '';
    var hv = document.getElementById('cp-' + pre + '-hour').value;
    var hour = hv === '' ? null : parseInt(hv, 10);
    var o = { calendar: cal, name: name, gender: gender, hour: hour, leap: false, y: 0, m: 0, d: 0 };
    if (cal === 'solar') {
      var p = F.parseDateStr(document.getElementById('cp-' + pre + '-birth-solar').value);
      if (!p) return { error: label + ': 태어난 날(양력)을 골라 주세요.' };
      o.y = p.y; o.m = p.m; o.d = p.d;
    } else {
      o.y = parseInt(document.getElementById('cp-' + pre + '-lunar-y').value, 10);
      o.m = parseInt(document.getElementById('cp-' + pre + '-lunar-m').value, 10);
      o.d = parseInt(document.getElementById('cp-' + pre + '-lunar-d').value, 10);
      o.leap = !!document.getElementById('cp-' + pre + '-lunar-leap').checked;
    }
    return o;
  }

  function showResult(res, o, scroll) {
    state.res = res; state.o = o;
    state.shareUrl = location.origin + location.pathname + '?' + buildQuery(o);

    var resultEl = document.getElementById('cp-result');
    resultEl.innerHTML = buildResultHtml(res);
    var landing = document.getElementById('cp-landing');
    if (landing) landing.hidden = true;
    var section = document.getElementById('cp-result-section');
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
    F.markTalk(res.say);

    var btnCopy = document.getElementById('cp-btn-copy');
    var btnCard = document.getElementById('cp-btn-card');
    var btnAgain = document.getElementById('cp-btn-again');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      F.copyText(state.shareUrl).then(function () { F.toast('결과 링크를 복사했어요!'); })
        .catch(function () { F.toast('링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.'); });
    });
    if (btnCard) btnCard.addEventListener('click', function () {
      var cv;
      try { cv = renderCard(res); }
      catch (e) { F.toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
      var filename = 'saju-han-jang_couple_' + F.dateStamp() + '.png';
      F.saveCanvas(cv, filename, '연인 깊은 궁합 — 사주 한 장', '연인 깊은 궁합 · 사주 한 장', btnCard);
    });
    if (btnAgain) btnAgain.addEventListener('click', function () {
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      resultEl.innerHTML = '';
      section.hidden = true;
      if (landing) landing.hidden = false;
      document.body.classList.remove('has-result');
      F.markTalk(HERO_LINE);
      try { window.scrollTo({ top: 0, behavior: F.reduceMotion() ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
      var nm = document.getElementById('cp-a-name'); if (nm) { try { nm.focus(); } catch (e) {} }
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
    var root = document.getElementById('cp-main');
    if (!root) return;

    ['a', 'b'].forEach(function (pre) {
      buildHours('cp-' + pre + '-hour');
      buildLunar(pre);
      var cals = document.querySelectorAll('input[name="cp-' + pre + '-cal"]');
      for (var i = 0; i < cals.length; i++) {
        cals[i].addEventListener('change', function () { setCalendarUI(pre, this.value); });
      }
    });

    var form = document.getElementById('cp-form');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      showErr('');
      var stEl = document.querySelector('input[name="cp-status"]:checked');
      var status = stEl ? stEl.value : 'dating';
      var a = readPersonForm('a', '나');
      if (a.error) { showErr(a.error); return; }
      var b = readPersonForm('b', '상대방');
      if (b.error) { showErr(b.error); return; }
      var o = { status: status, a: a, b: b };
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

  window.SajuCouple = {
    calc: calc, validate: validateInput, buildQuery: buildQuery, readQuery: readQuery,
    renderCard: renderCard, buildResultHtml: buildResultHtml,
    stemRel: stemRel, stemCore: stemCore, branchRelationsAll: branchRelationsAll,
    branchMain: branchMain, branchRaw: branchRaw, elRelation: elRelation,
    pillarsOf: pillarsOf, gradeOf: gradeOf, marriageGradeOf: marriageGradeOf,
    yearMonths: yearMonths, yearPillar: yearPillar, seunYear: seunYear, monthRisk: monthRisk,
    STATUS: STATUS, METRIC_DEFS: METRIC_DEFS, JIE_NAMES: JIE_NAMES,
    getState: function () { return state; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();

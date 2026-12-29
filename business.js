/* 사주 한 장 — 사업운 한 장 (business.html)
   * 계산: vendor/lunar.js (lunar-javascript 1.7.9, MIT)
   *   - 만세력 사주(연·월·일·시주)를 뽑아 오행 분포, 간이 신강·신약과 용신, 십신(비겁·식상·재성·관성·인성) 비중을 계산한다.
   *   - ① 사업 체질 5종(십신 비중) + 100점 사업운 4지표(창업·추진력 / 돈·현금흐름 / 동업·사람복 / 확장·버티는 힘)
   *     ② 동업 해도 될까(비겁·재성·관성 비중) ③ 2027 정미년 사업 흐름과 힘 실리는 달·조심할 달 TOP 2
   *        (lunar.js로 2027 절기 월건 12개를 실제 계산해 월간 십신·일지 합충·용신 기운으로 점수화)
   *     ④ 달이의 사업 처방 3가지 ⑤ 1080×1350 사업운 카드 PNG 저장.
   *   - 점수와 문장은 모두 입력값에서 결정론적으로 계산·조합하며, 창작한 오락·참고용이다.
   * 서버 전송·쿠키·추적 없음. 입력값은 주소 쿼리에만 담긴다(analytics.js가 쿼리를 떼고 보냄). */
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
  var ZHI_ANIMAL = { 子: '쥐', 丑: '소', 寅: '호랑이', 卯: '토끼', 辰: '용', 巳: '뱀', 午: '말', 未: '양', 申: '원숭이', 酉: '닭', 戌: '개', 亥: '돼지' };
  var ZHI_MAIN_GAN = { 子: '癸', 丑: '己', 寅: '甲', 卯: '乙', 辰: '戊', 巳: '丙', 午: '丁', 未: '己', 申: '庚', 酉: '辛', 戌: '戊', 亥: '壬' };
  var GENERATES = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' }; // 내가 낳는 기운
  var CONTROLS = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };  // 내가 다스리는 기운
  var GENDER_KO = { f: '여성', m: '남성' };

  var SHISHEN_GROUP = {
    '比肩': '비겁', '劫财': '비겁', '食神': '식상', '伤官': '식상', '偏财': '재성', '正财': '재성',
    '七杀': '관성', '正官': '관성', '偏印': '인성', '正印': '인성'
  };
  var SHISHEN_KO = {
    '比肩': '비견', '劫财': '겁재', '食神': '식신', '伤官': '상관', '偏财': '편재', '正财': '정재',
    '七杀': '칠살', '正官': '정관', '偏印': '편인', '正印': '정인'
  };
  var SHISHEN_HANJA = {
    '比肩': '比肩', '劫财': '劫財', '食神': '食神', '伤官': '傷官', '偏财': '偏財', '正财': '正財',
    '七杀': '七殺', '正官': '正官', '偏印': '偏印', '正印': '正印'
  };
  var GROUPS = ['비겁', '식상', '재성', '관성', '인성'];
  var GROUP_HANJA = { 비겁: '比劫', 식상: '食傷', 재성: '財星', 관성: '官星', 인성: '印星' };
  var GROUP_TAG = { 비겁: '자립·추진', 식상: '기획·표현', 재성: '돈·현금흐름', 관성: '조직·신뢰', 인성: '배움·전략' };
  var GROUP_COLOR = { 비겁: '#b93a2b', 식상: '#cf4b34', 재성: '#b07a3c', 관성: '#2f4f9e', 인성: '#2f9587' };

  /* 천간 합(天干五合) · 충(天干沖) */
  var GAN_HAP = { 甲: '己', 己: '甲', 乙: '庚', 庚: '乙', 丙: '辛', 辛: '丙', 丁: '壬', 壬: '丁', 戊: '癸', 癸: '戊' };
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
  var HYUNG = {
    子: ['卯'], 卯: ['子'],
    寅: ['巳', '申'], 巳: ['寅', '申'], 申: ['寅', '巳'],
    丑: ['戌', '未'], 戌: ['丑', '未'], 未: ['丑', '戌'],
    辰: ['辰'], 午: ['午'], 酉: ['酉'], 亥: ['亥']
  };
  var PA = { 子: '酉', 酉: '子', 丑: '辰', 辰: '丑', 寅: '亥', 亥: '寅', 卯: '午', 午: '卯', 巳: '申', 申: '巳', 未: '戌', 戌: '未' };
  var HAE = { 子: '未', 未: '子', 丑: '午', 午: '丑', 寅: '巳', 巳: '寅', 卯: '辰', 辰: '卯', 申: '亥', 亥: '申', 酉: '戌', 戌: '酉' };

  var JIE_NAMES = ['小寒', '立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪'];

  /* 현재 상황 4종 */
  var SITS = [
    { key: 'prep', ko: '창업 준비', hanja: '創', sub: '아이템·사업자등록을 앞둔 단계' },
    { key: 'shop', ko: '자영업·장사', hanja: '店', sub: '매장·온라인 판매를 이미 하는 단계' },
    { key: 'side', ko: '부업·N잡', hanja: '兼', sub: '본업 곁에 두 번째 수입을 만드는 단계' },
    { key: 'scale', ko: '확장·이직창업', hanja: '擴', sub: '키우거나 판을 옮기는 갈림길' }
  ];
  var SIT_MAP = {};
  SITS.forEach(function (s) { SIT_MAP[s.key] = s; });
  function normSit(v) { return SIT_MAP[v] ? v : 'prep'; }

  /* ============================================================
     단순 도우미
     ============================================================ */
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function isYang(g) { return '甲丙戊庚壬'.indexOf(g) !== -1; }
  function elGenerating(el) { for (var k in GENERATES) if (GENERATES[k] === el) return k; return el; }
  function elControlling(el) { for (var k in CONTROLS) if (CONTROLS[k] === el) return k; return el; }
  function elLabel(el) { return el + '(' + WX_HANJA[el] + ')'; }
  function josa(word, noB, withB) {
    var last = String(word || '').slice(-1);
    var c = last.charCodeAt(0);
    var batim = (c >= 0xAC00 && c <= 0xD7A3) ? ((c - 0xAC00) % 28 > 0) : false;
    return batim ? withB : noB;
  }

  /* 십신: 일간(dayGan) 대비 다른 천간(otherGan)의 관계 */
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

  /* 천간 한 쌍의 관계: 합 · 충 · 비화 · 상생 · 상극 */
  function stemRel(g1, g2) {
    if (GAN_HAP[g1] === g2) return { type: 'hap', w: 1.0 };
    if (GAN_CHUNG[g1] === g2) return { type: 'chung', w: -1.5 };
    if (g1 === g2) return { type: 'same', w: 0 };
    var e1 = GAN_WX[g1], e2 = GAN_WX[g2];
    if (e1 === e2) return { type: 'same', w: 0 };
    if (GENERATES[e1] === e2 || GENERATES[e2] === e1) return { type: 'gen', w: 0.4 };
    return { type: 'ctl', w: -0.5 };
  }

  /* 지지 한 쌍의 모든 관계 (충·육합·삼합·형·파·해·동일·평온) */
  function branchRelationsAll(z1, z2) {
    var out = [];
    if (CHUNG[z1] === z2) out.push({ type: 'chung', w: -2.6, order: 0 });
    if (YUKHAP[z1] === z2) out.push({ type: 'yukhap', w: 1.6, el: YUKHAP_EL[z1], order: 1 });
    if (z1 !== z2) {
      for (var i = 0; i < SAMHAP.length; i++) {
        if (SAMHAP[i].zhi.indexOf(z1) !== -1 && SAMHAP[i].zhi.indexOf(z2) !== -1) {
          out.push({ type: 'samhap', w: 1.2, name: SAMHAP[i].name, el: SAMHAP[i].el, order: 2 });
          break;
        }
      }
    }
    if (HYUNG[z1] && HYUNG[z1].indexOf(z2) !== -1) out.push({ type: 'hyung', w: -1.5, order: 3 });
    if (PA[z1] === z2) out.push({ type: 'pa', w: -1.3, order: 4 });
    if (HAE[z1] === z2) out.push({ type: 'hae', w: -1.0, order: 5 });
    if (z1 === z2) out.push({ type: 'same', w: -0.3, order: 6 });
    if (!out.length) out.push({ type: 'neutral', w: 0, order: 7 });
    out.sort(function (a, b) { return a.order - b.order; });
    return out;
  }
  function branchMain(rels) {
    var best = rels[0];
    for (var i = 1; i < rels.length; i++) if (rels[i].order < best.order) best = rels[i];
    return best;
  }

  /* ============================================================
     입력 검증 · 사주 뽑기
     ============================================================ */
  function validatePerson(o) {
    if (!o) return '생년월일을 알려주세요.';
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
    if (!o) return '생년월일을 알려주세요.';
    return validatePerson(o);
  }

  /* 사주 네 기둥 + 오행·신강신약·용신·십신 비중 */
  function calcCore(o) {
    var hourUnknown = (o.hour === null || o.hour === undefined);
    var hCalc = hourUnknown ? 12 : o.hour;
    var solar, lunar;
    if (o.calendar === 'lunar') {
      lunar = Lunar.fromYmdHms(o.y, o.leap ? -o.m : o.m, o.d, hCalc, 0, 0);
      solar = lunar.getSolar();
    } else {
      solar = Solar.fromYmdHms(o.y, o.m, o.d, hCalc, 0, 0);
      lunar = solar.getLunar();
    }
    var ec = lunar.getEightChar();
    var yearGan = ec.getYearGan(), yearZhi = ec.getYearZhi();
    var monthGan = ec.getMonthGan(), monthZhi = ec.getMonthZhi();
    var dayGan = ec.getDayGan(), dayZhi = ec.getDayZhi();
    var timeGan = hourUnknown ? '' : ec.getTimeGan();
    var timeZhi = hourUnknown ? '' : ec.getTimeZhi();
    var dayEl = GAN_WX[dayGan];

    var pillars = [
      { key: 'year', label: '연주', gan: yearGan, zhi: yearZhi },
      { key: 'month', label: '월주', gan: monthGan, zhi: monthZhi },
      { key: 'day', label: '일주', gan: dayGan, zhi: dayZhi },
      hourUnknown ? { key: 'time', label: '시주', unknown: true } : { key: 'time', label: '시주', gan: timeGan, zhi: timeZhi }
    ];
    pillars.forEach(function (p) {
      if (p.unknown) return;
      p.ganEl = GAN_WX[p.gan]; p.zhiEl = ZHI_WX[p.zhi];
      p.gz = p.gan + p.zhi; p.ko = GAN_KO[p.gan] + ZHI_KO[p.zhi];
      p.ganSs = shiShen(dayGan, p.gan);
      p.zhiSs = shiShen(dayGan, ZHI_MAIN_GAN[p.zhi]);
      p.ganGroup = SHISHEN_GROUP[p.ganSs] || '';
    });

    /* 오행 분포 — 천간·지지 여덟 글자(시간 모름이면 여섯 글자) */
    var wxCount = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    pillars.forEach(function (p) {
      if (p.unknown) return;
      wxCount[p.ganEl]++; wxCount[p.zhiEl]++;
    });
    var chars = hourUnknown ? 6 : 8;
    var counts = WX.map(function (w) { return wxCount[w]; });
    var maxN = Math.max.apply(null, counts), minN = Math.min.apply(null, counts);
    var wxStrong = WX.filter(function (w) { return wxCount[w] === maxN; });
    var wxWeak = WX.filter(function (w) { return wxCount[w] === minN; });
    var wxMissing = WX.filter(function (w) { return wxCount[w] === 0; });

    /* 간이 신강·신약 — 일간을 돕는 비겁·인성의 무게 (daeun.js와 같은 잣대) */
    var sup = 0, tot = 0;
    function weigh(el, weight) {
      var w = weight || 1;
      tot += w;
      if (el === dayEl || GENERATES[el] === dayEl) sup += w;
    }
    weigh(GAN_WX[yearGan], 1);
    weigh(GAN_WX[monthGan], 1);
    if (!hourUnknown) weigh(GAN_WX[timeGan], 1);
    weigh(ZHI_WX[yearZhi], 1);
    weigh(ZHI_WX[monthZhi], 2);
    weigh(ZHI_WX[dayZhi], 1.2);
    if (!hourUnknown) weigh(ZHI_WX[timeZhi], 1);
    var ratio = tot ? sup / tot : 0;
    var strength = ratio >= 0.52 ? '신강' : ratio <= 0.38 ? '신약' : '중화';
    var strengthHanja = strength === '신강' ? '身强' : strength === '신약' ? '身弱' : '中和';

    /* 간이 용신 — 신강이면 식상·재성·관성, 신약이면 인성·비겁, 중화면 모자란 오행 */
    var favMap = {}, unfavMap = {};
    var favEls = [];
    if (strength === '신강') {
      favEls = [GENERATES[dayEl], CONTROLS[dayEl], elControlling(dayEl)];
      favEls.forEach(function (e) { favMap[e] = 1; });
      unfavMap[dayEl] = 1; unfavMap[elGenerating(dayEl)] = 1;
    } else if (strength === '신약') {
      favEls = [elGenerating(dayEl), dayEl];
      favEls.forEach(function (e) { favMap[e] = 1; });
      unfavMap[GENERATES[dayEl]] = 1; unfavMap[CONTROLS[dayEl]] = 1; unfavMap[elControlling(dayEl)] = 1;
    } else {
      favEls = WX.filter(function (el) { return wxCount[el] === minN; });
      favEls.forEach(function (e) { favMap[e] = 1; });
    }
    var seasonNote;
    var mEl = ZHI_WX[monthZhi];
    if (mEl === dayEl) seasonNote = '태어난 달이 같은 기운이라 뿌리가 깊은 편이오.';
    else if (GENERATES[mEl] === dayEl) seasonNote = '태어난 달이 나를 낳아 주니 뿌리가 든든하오.';
    else if (GENERATES[dayEl] === mEl) seasonNote = '태어난 달이 내가 낳아 주는 기운이라 기운이 밖으로 흐르오.';
    else if (CONTROLS[dayEl] === mEl) seasonNote = '태어난 달이 내가 다스리는 기운이라 재물을 쫓아 힘을 쓰오.';
    else seasonNote = '태어난 달이 나를 누르는 기운이라 기운이 아직 여리오.';

    /* 십신 — 일간 자신은 빼고 연간·월간·시간 + 지지 본기(寅月 등은 무게를 더) */
    var ssItems = [];
    function addSS(label, gan, w) {
      var ss = shiShen(dayGan, gan);
      if (!ss) return;
      ssItems.push({ label: label, gan: gan, ss: ss, ko: SHISHEN_KO[ss], hanja: SHISHEN_HANJA[ss], group: SHISHEN_GROUP[ss], weight: w });
    }
    addSS('연간', yearGan, 1);
    addSS('월간', monthGan, 1);
    if (!hourUnknown) addSS('시간', timeGan, 1);
    addSS('연지', ZHI_MAIN_GAN[yearZhi], 1);
    addSS('월지', ZHI_MAIN_GAN[monthZhi], 1.4);
    addSS('일지', ZHI_MAIN_GAN[dayZhi], 1);
    if (!hourUnknown) addSS('시지', ZHI_MAIN_GAN[timeZhi], 1);

    var gw = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
    var totalW = 0;
    ssItems.forEach(function (it) { gw[it.group] += it.weight; totalW += it.weight; });
    var share = {};
    GROUPS.forEach(function (g) { share[g] = totalW ? gw[g] / totalW : 0; });

    var order = GROUPS.slice().sort(function (a, b) {
      var d = share[b] - share[a];
      return d !== 0 ? d : GROUPS.indexOf(a) - GROUPS.indexOf(b);
    });
    var pct = {};
    var psum = 0;
    GROUPS.forEach(function (g) { pct[g] = Math.round(share[g] * 100); psum += pct[g]; });
    pct[order[0]] += (100 - psum);

    return {
      o: o, hourUnknown: hourUnknown,
      solar: solar, lunar: lunar, ec: ec,
      yearGan: yearGan, yearZhi: yearZhi, monthGan: monthGan, monthZhi: monthZhi,
      dayGan: dayGan, dayZhi: dayZhi, timeGan: timeGan, timeZhi: timeZhi,
      dayEl: dayEl, dayKo: GAN_KO[dayGan], dayGz: dayGan + dayZhi,
      dayGzKo: GAN_KO[dayGan] + ZHI_KO[dayZhi], monthGz: monthGan + monthZhi,
      pillars: pillars, wxCount: wxCount, chars: chars,
      maxN: maxN, minN: minN, wxStrong: wxStrong, wxWeak: wxWeak, wxMissing: wxMissing,
      strength: strength, strengthHanja: strengthHanja, strengthRatio: ratio,
      favMap: favMap, unfavMap: unfavMap, favEls: favEls, seasonNote: seasonNote,
      ssItems: ssItems, gw: gw, share: share, pct: pct, order: order,
      topGroup: order[0], secondGroup: order[1], weakest: order[order.length - 1],
      animal: ZHI_ANIMAL[yearZhi],
      name: (o.name || '').trim(), gender: o.gender || ''
    };
  }

  /* ============================================================
     세운 · 절기 월운 (lunar.js, couple.js와 같은 방식)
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
    return { gan: g, zhi: z, gz: g + z, ko: GAN_KO[g] + ZHI_KO[z] };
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
        gan: g, zhi: z, gz: g + z, ko: GAN_KO[g] + ZHI_KO[z],
        ganEl: GAN_WX[g], zhiEl: ZHI_WX[z],
        start: st.toYmd(), end: en.toYmd(),
        rangeLabel: st.getMonth() + '월 ' + st.getDay() + '일~' + (i === 11 ? en.getYear() + '년 ' : '') + en.getMonth() + '월 ' + en.getDay() + '일'
      });
    }
    MONTH_CACHE[ck] = months;
    return months;
  }

  /* 월건 십신·합충 문구 */
  var SS_TX = {
    비겁: { w: -0.4, good: '비겁 — 동료·경쟁이 늘어 지출이 생기기 쉬운 달', bad: '비겁 — 경쟁·동료 지출이 붙는 달' },
    식상: { w: 2.0, good: '식상 — 기획·홍보·상품이 잘 나가는 달', bad: '식상 — 말과 재주가 앞서 규칙을 놓치기 쉬운 달' },
    재성: { w: 2.2, good: '재성 — 매출·현금이 움직이는 달', bad: '재성 — 돈이 오가되 씀씀이가 커지기 쉬운 달' },
    관성: { w: 1.0, good: '관성 — 계약·인허가·직함이 정리되는 달', bad: '관성 — 책임과 압박이 무겁게 오는 달' },
    인성: { w: 0.8, good: '인성 — 배움·문서·자격이 도움이 되는 달', bad: '인성 — 생각만 깊어지고 손이 늦어지기 쉬운 달' }
  };
  var BR_TX = {
    chung: { good: '일지와 충 — 큰일을 벌이기보다 지키는 달', bad: '일지와 충(沖) — 계약·일정이 어긋나기 쉬운 달' },
    yukhap: { good: '일지와 육합(六合) — 사람이 모이고 일이 잘 맞는 달', bad: '일지와 육합 — 사람 사이에 얽힘이 생기기 쉬운 달' },
    samhap: { good: '일지와 삼합(三合) — 같은 기운이 모여 판이 커지는 달', bad: '일지와 삼합 — 사람이 모이나 몫을 나눠야 하는 달' },
    hyung: { good: '일지와 형 — 서류를 다듬으면 단단해지는 달', bad: '일지와 형(刑) — 말과 관계가 꼬이기 쉬운 달' },
    pa: { good: '일지와 파 — 매듭을 다시 정리하면 좋은 달', bad: '일지와 파(破) — 예상 밖 지출·차질이 있는 달' },
    hae: { good: '일지와 해 — 오해를 풀면 가까워지는 달', bad: '일지와 해(害) — 오해·서운함이 생기기 쉬운 달' },
    same: { good: '일지 비화 — 익숙하고 편한 달', bad: '일지 비화 — 경쟁·지출이 겹치기 쉬운 달' },
    neutral: { good: '', bad: '' }
  };
  var GANREL_TX = {
    hap: { good: '천간 합(合) — 거래·계약에 좋은 달', bad: '천간 합 — 묶이는 일이 생기기 쉬운 달' },
    chung: { good: '천간 충 — 정리하면 나아지는 달', bad: '천간 충(沖) — 말·서류가 부딪히기 쉬운 달' },
    gen: { good: '천간 상생 — 도움을 받기 좋은 달', bad: '' },
    ctl: { good: '', bad: '천간 상극 — 주도권 다툼이 붙기 쉬운 달' },
    same: { good: '', bad: '' }
  };

  /* 신호 묶음에서 같은 까닭(key)은 한 번만 — 두 해의 문장을 두 개까지 이어 붙인다 */
  function joinTop(list, n) {
    var seen = {}, out = [];
    for (var i = 0; i < list.length && out.length < n; i++) {
      var it = list[i];
      if (!it || !it.text || seen[it.key]) continue;
      seen[it.key] = 1; out.push(it.text);
    }
    return out.join(' · ');
  }

  /* 한 달의 사업 월운 점수 — 월건 간지 × 내 일주(일간·일지)의 십신·합충·용신 */
  function monthScore(m, res) {
    var dayGan = res.dayGan, dayZhi = res.dayZhi;
    var ssGan = shiShen(dayGan, m.gan), gGan = SHISHEN_GROUP[ssGan];
    var ssZhi = shiShen(dayGan, ZHI_MAIN_GAN[m.zhi]), gZhi = SHISHEN_GROUP[ssZhi];
    var w = 0;
    var pos = [], neg = [];
    if (gGan) {
      w += SS_TX[gGan].w;
      if (SS_TX[gGan].w > 0) pos.push({ w: SS_TX[gGan].w, key: 'ss:' + gGan, text: SS_TX[gGan].good });
      else neg.push({ w: SS_TX[gGan].w, key: 'ss:' + gGan, text: SS_TX[gGan].bad });
    }
    if (gZhi) {
      w += SS_TX[gZhi].w * 0.8;
      if (SS_TX[gZhi].w > 0) pos.push({ w: SS_TX[gZhi].w * 0.8, key: 'ss:' + gZhi, text: SS_TX[gZhi].good.replace('천간', '지지') });
      else neg.push({ w: SS_TX[gZhi].w * 0.8, key: 'ss:' + gZhi, text: SS_TX[gZhi].bad.replace('천간', '지지') });
    }
    /* 일지와 월지의 합충 */
    var rels = branchRelationsAll(dayZhi, m.zhi);
    var main = branchMain(rels);
    rels.forEach(function (r) {
      if (r.type === 'neutral') return;
      var tx = BR_TX[r.type];
      if (!tx) return;
      w += r.w;
      if (r.w > 0 && tx.good) pos.push({ w: r.w, key: 'br:' + r.type, text: tx.good });
      else if (r.w < 0 && tx.bad) neg.push({ w: r.w, key: 'br:' + r.type, text: tx.bad });
    });
    /* 일간과 월간의 합충 */
    var sr = stemRel(dayGan, m.gan);
    var stx = GANREL_TX[sr.type];
    if (stx) {
      w += sr.w;
      if (sr.w > 0 && stx.good) pos.push({ w: sr.w, key: 'gr:' + sr.type, text: stx.good });
      if (sr.w < 0 && stx.bad) neg.push({ w: sr.w, key: 'gr:' + sr.type, text: stx.bad });
    }
    /* 용신·기신 오행 (천간·지지가 같은 기운이면 한 번만) */
    var ganFav = !!res.favMap[m.ganEl], zhiFav = !!res.favMap[m.zhiEl];
    var ganUnfav = !!res.unfavMap[m.ganEl], zhiUnfav = !!res.unfavMap[m.zhiEl];
    if (ganFav) w += 1.2;
    if (zhiFav) w += 1.4;
    if (ganFav || zhiFav) {
      var favEl = zhiFav ? m.zhiEl : m.ganEl;
      pos.push({ w: (ganFav ? 1.2 : 0) + (zhiFav ? 1.4 : 0), key: 'fav:' + favEl, text: '용신 ' + elLabel(favEl) + ' 기운이 ' + (zhiFav ? '지지' : '천간') + '에 받쳐 주는 달' });
    }
    if (ganUnfav) w -= 0.6;
    if (zhiUnfav) w -= 0.8;
    if (ganUnfav || zhiUnfav) {
      var unfEl = zhiUnfav ? m.zhiEl : m.ganEl;
      neg.push({ w: -(ganUnfav ? 0.6 : 0) - (zhiUnfav ? 0.8 : 0), key: 'unfav:' + unfEl, text: '기운을 누르는 ' + elLabel(unfEl) + ' 기운이 ' + (zhiUnfav ? '지지' : '천간') + '에 들어온 달' });
    }

    pos.sort(function (a, b) { return b.w - a.w; });
    neg.sort(function (a, b) { return a.w - b.w; });
    var goodText = joinTop(pos, 2) || '무난하게 흘러가는 달';
    var badText = joinTop(neg, 2) || '특별히 조심할 기운은 적은 달';

    return {
      idx: m.idx, label: m.label, gz: m.gz, ko: m.ko, gan: m.gan, zhi: m.zhi,
      ganEl: m.ganEl, zhiEl: m.zhiEl, start: m.start, end: m.end, rangeLabel: m.rangeLabel,
      ssGan: ssGan, ssZhi: ssZhi, ssGanKo: SHISHEN_KO[ssGan] || '', ssZhiKo: SHISHEN_KO[ssZhi] || '',
      mainRel: main.type,
      score: Math.round(w * 100) / 100,
      pos: pos, neg: neg,
      goodText: goodText, badText: badText,
      goodTop: pos.length ? joinTop(pos, 1) : '무난하게 흘러가는 달',
      badTop: neg.length ? joinTop(neg, 1) : '특별히 조심할 기운은 적은 달',
      tier: 'mid'
    };
  }

  /* 2027 정미년 열두 달 사업 월운 + 힘 실리는 달·조심할 달 TOP 2 */
  function buildMonths2027(res) {
    var raw = yearMonths(2027);
    var months = raw.map(function (m) { return monthScore(m, res); });
    var desc = months.slice().sort(function (a, b) { return b.score - a.score || a.idx - b.idx; });
    var asc = months.slice().sort(function (a, b) { return a.score - b.score || a.idx - b.idx; });
    var goodMonths = desc.slice(0, 2);
    var badMonths = asc.slice(0, 2);
    var goodIdx = {}, badIdx = {};
    goodMonths.forEach(function (m, i) { goodIdx[m.idx] = i + 1; });
    badMonths.forEach(function (m) { badIdx[m.idx] = 1; });
    months.forEach(function (m) {
      if (goodIdx[m.idx]) { m.tier = 'good'; m.rank = goodIdx[m.idx]; }
      else if (badIdx[m.idx]) { m.tier = 'bad'; }
      else m.tier = 'mid';
    });
    return { months: months, good: goodMonths, bad: badMonths };
  }

  var YEAR_GROUP_LINE = {
    비겁: '내 편을 세우고 경쟁자와 부딪히는 해요 — 동업·지출을 조심하고 내 이름을 다지는 데 쓰시오.',
    식상: '아이디어와 상품·콘텐츠가 잘 나오는 해요 — 만들어 둔 것을 밖에 꺼내 보이는 데 쓰시오.',
    재성: '돈과 거래가 오가는 해요 — 실제 매출로 이어지도록 현금 흐름을 매주 확인하시오.',
    관성: '책임·계약·자리 이름이 움직이는 해요 — 약속과 서류를 갖추면 신뢰가 붙소.',
    인성: '배움·문서·자격이 힘이 되는 해요 — 공부한 것을 상품과 자격으로 바꾸는 데 쓰시오.'
  };
  function yearRelLine(type, dayZhi) {
    var dz = dayZhi + '(' + ZHI_ANIMAL[dayZhi] + ')';
    var wa = josa(ZHI_ANIMAL[dayZhi], '와', '과');
    switch (type) {
      case 'chung': return '정미년 지지 미(未)가 내 일지 ' + dz + wa + ' 충(沖)이 걸려 옮기거나 바꾸는 일이 생기기 쉬우니, 큰 결정은 문서와 숫자로 확인하시오.';
      case 'yukhap': return '정미년 지지 미(未)가 내 일지 ' + dz + wa + ' 육합(六合)이 걸려 사람과 일이 잘 맞아떨어지는 해요.';
      case 'samhap': return '정미년 지지 미(未)가 내 일지 ' + dz + wa + ' 삼합(三合)의 한 식구라 같은 결의 사람과 일이 모이오.';
      case 'hyung': return '정미년 지지 미(未)가 내 일지 ' + dz + wa + ' 형(刑)이 걸려 가까운 사람과 부딪히기 쉬우니 말을 고르시오.';
      case 'pa': return '정미년 지지 미(未)가 내 일지 ' + dz + wa + ' 파(破)가 걸려 예상 밖 지출이 생기니 예비비를 두시오.';
      case 'hae': return '정미년 지지 미(未)가 내 일지 ' + dz + wa + ' 해(害)가 걸려 은근한 오해가 생기기 쉬우니 확인하는 말을 먼저 하시오.';
      case 'same': return '정미년 지지 미(未)는 내 일지와 같은 未라 편하나, 경쟁과 지출이 겹치기 쉬우니 차분히 가시오.';
      default: return '정미년 지지 미(未)는 내 일지 ' + dz + wa + ' 담백한 결이라 무리 없이 흘러가는 해요.';
    }
  }
  function buildYear2027(res) {
    var yp = yearPillar(2027);
    var ss = shiShen(res.dayGan, yp.gan);
    var group = SHISHEN_GROUP[ss] || '';
    var rels = branchRelationsAll(res.dayZhi, yp.zhi);
    var main = branchMain(rels);
    var text = '2027 정미년(丁未)은 일간 ' + res.dayGan + '(' + res.dayEl + ')에게 ' +
      (SHISHEN_KO[ss] || '') + '(' + group + ')이 드는 해요. ' +
      (YEAR_GROUP_LINE[group] || '') + ' ' + yearRelLine(main.type, res.dayZhi);
    return { gz: yp.gz, ko: yp.ko, gan: yp.gan, zhi: yp.zhi, ss: ss, ssKo: SHISHEN_KO[ss] || '', group: group, mainRel: main.type, text: text };
  }

  /* ============================================================
     사업 체질 5종 · 지표 · 동업 · 처방
     ============================================================ */
  var CONS = {
    비겁: {
      name: '단독·전문가형', hanja: '自立',
      one: '내 손으로 뚝딱 만들어 내 이름으로 파는, 1인 전문가의 체질이오.',
      desc: '비겁이 넉넉해 스스로 서는 힘이 강하오. 남 밑에 있기보다 내 이름을 걸고 좁고 깊게 파는 일에서 빛나오. 다만 고집과 지출이 함께 커지니, 판을 넓히기보다 한 우물에 집중하고 동업·보증은 문서로 못 박으시오.',
      watch: '고집·과로·보증과 지출'
    },
    식상: {
      name: '기획·확장형', hanja: '表現',
      one: '만들고 표현하고 퍼뜨리는 재주로 판을 키우는 체질이오.',
      desc: '식상이 넉넉해 기획·제작·홍보·영상 같은 표현의 재주가 좋소. 상품을 기획하고 콘텐츠로 알리는 일에서 손이 빨리 움직이오. 다만 만들기만 하고 팔지 않으면 재주만 남으니, 결과를 밖에 내보이고 가격을 붙이는 것이 관건이오.',
      watch: '말이 앞서는 계약·만들기만 하고 파는 걸 미루는 것'
    },
    재성: {
      name: '현금흐름형', hanja: '財流',
      one: '돈이 도는 감각으로 작은 거래를 현금으로 바꾸는 체질이오.',
      desc: '재성이 넉넉해 무엇이 팔리는지, 어디에 돈이 남는지 보는 눈이 밝소. 장사·중개·온라인 판매처럼 회전이 빠른 일에 강하오. 다만 씀씀이가 커지고 욕심이 앞서면 손에 남는 것이 없으니, 번 돈을 나누어 두는 규칙이 약이오.',
      watch: '과한 지출·빚·욕심'
    },
    관성: {
      name: '조직·브랜드형', hanja: '組織',
      one: '약속과 형식, 이름을 세워 사람을 모으는 체질이오.',
      desc: '관성이 넉넉해 책임·약속·격식을 지키는 힘이 좋소. 자격·상호·약관을 갖춰 공식의 판을 만들 때 신뢰가 붙고 사람이 모이오. 다만 격식에 매여 몸이 굳지 않게, 작게 시작해 이름을 쌓아 가는 편이 좋소.',
      watch: '책임 과부하·융통성 부족'
    },
    인성: {
      name: '연구·콘텐츠형', hanja: '探究',
      one: '배우고 파고들어 아는 것을 콘텐츠와 자문으로 바꾸는 체질이오.',
      desc: '인성이 넉넉해 공부·기록·직관이 좋소. 남들이 모르는 것을 정리해 콘텐츠·강의·자문·템플릿으로 파는 일이 잘 맞소. 다만 생각만 깊어지고 손이 늦어지지 않게, 작게라도 밖에 내놓는 결단이 필요하오.',
      watch: '시작이 늦어짐·고립'
    }
  };

  /* 첫째 기운 × 둘째 기운 한 줄 */
  var PAIR_LINES = {
    '비겁|비겁': '같은 결이 겹쳐 고집이 세니, 한 우물을 깊게 파시오.',
    '비겁|식상': '만들고 표현하는 손이 빨라 1인 창작자·전문가로 서기 좋소.',
    '비겁|재성': '내 손으로 벌어 내 손으로 지키는 단독 장사 체질이오.',
    '비겁|관성': '혼자서도 책임을 지고 이름을 세우는 단독 대표 체질이오.',
    '비겁|인성': '혼자 배우고 연구해 전문가로 서는 체질이오.',
    '식상|비겁': '기획과 추진이 함께해 빠르게 만들고 바로 내보이는 체질이오.',
    '식상|식상': '재주가 넘쳐 여러 상품을 펼치기 쉬우니, 하나에 집중하는 것이 관건이오.',
    '식상|재성': '만드는 재주가 돈으로 이어지는 기획·현금흐름 체질이오.',
    '식상|관성': '기획을 이름·브랜드로 묶어 사람에게 파는 체질이오.',
    '식상|인성': '배운 것을 콘텐츠와 기획으로 풀어내는 체질이오.',
    '재성|비겁': '내 손으로 직접 벌어 현금을 쥐는 실전 장사 체질이오.',
    '재성|식상': '재주가 곧 상품이 되어 팔리는 기획·판매 체질이오.',
    '재성|재성': '돈을 보는 눈이 밝아 여러 길을 오가는 현금흐름 체질이오.',
    '재성|관성': '거래를 공식·계약으로 키우는 브랜드 사업 체질이오.',
    '재성|인성': '아는 것을 자산으로 바꾸는 콘텐츠·자문 사업 체질이오.',
    '관성|비겁': '혼자서도 책임을 지고 이름을 세우는 단독 대표 체질이오.',
    '관성|식상': '기획을 이름·브랜드로 묶어 사람에게 파는 체질이오.',
    '관성|재성': '거래를 공식·계약으로 키우는 브랜드 사업 체질이오.',
    '관성|관성': '조직과 규칙을 세워 키우는 대표·관리자 체질이오.',
    '관성|인성': '자격과 배움을 신뢰로 바꾸는 전문가·기관 체질이오.',
    '인성|비겁': '혼자 배우고 연구해 전문가로 서는 체질이오.',
    '인성|식상': '배운 것을 콘텐츠와 기획으로 풀어내는 체질이오.',
    '인성|재성': '아는 것을 자산으로 바꾸는 콘텐츠·자문 사업 체질이오.',
    '인성|관성': '자격과 배움을 신뢰로 바꾸는 전문가·기관 체질이오.',
    '인성|인성': '깊이 파고드는 연구·콘텐츠 체질이오 — 밖에 내놓는 연습이 관건이오.'
  };

  var METRIC_NOTES = {
    drive: {
      high: '첫 걸음이 빠르오. 벼르기보다 작게라도 먼저 열어 보는 쪽이 맞소.',
      mid: '추진력은 고른 편이오. 할 일을 셋으로 줄여 마감을 정하면 속도가 붙소.',
      low: '생각이 앞서 손이 늦으니, 오늘 당장 할 한 가지를 정해 끝내는 연습이 약이오.'
    },
    cash: {
      high: '돈이 들어오고 머무는 결이 좋소. 매출과 지출을 매주 적어 흐름을 놓치지 마시오.',
      mid: '현금은 도는 대로 남소. 단가보다 회전 횟수를 늘리고, 세금 몫은 먼저 떼어 두시오.',
      low: '들어오는 돈이 새기 쉬우니, 큰 지출과 빌려주기는 한 박자 늦추고 선입금으로 받으시오.'
    },
    people: {
      high: '사람이 모여 도움이 되는 결이오. 다만 지분과 역할은 처음부터 글로 남기시오.',
      mid: '사람복은 고른 편이오. 기대지 말고 역할을 나누면 오래 가는 인연이 되오.',
      low: '혼자 감당하기 쉬우니, 약속과 몫을 문서로 못 박고 소수만 가까이 두시오.'
    },
    endure: {
      high: '버티는 힘이 좋아 오래 끌고 가는 일에 강하오. 중간 점검을 정해 두면 더 멀리 가오.',
      mid: '버티는 힘은 고른 편이오. 한 달에 하루는 쉬며 숫자를 점검하시오.',
      low: '쉽게 지치니 판을 넓히기보다 몸과 돈의 여유를 먼저 챙기고, 무리한 확장은 한 박자 늦추시오.'
    }
  };
  var METRIC_DEFS = [
    { key: 'drive', label: '창업·추진력', color: '#cf4b34' },
    { key: 'cash', label: '돈·현금흐름', color: '#b07a3c' },
    { key: 'people', label: '동업·사람복', color: '#2f9587' },
    { key: 'endure', label: '확장·버티는 힘', color: '#2f4f9e' }
  ];

  var PARTNER = {
    solo: {
      ko: '단독 추천', seal: '單', color: '#b93a2b', head: '동업보다 단독이 맞소',
      line: '단독 추천 — 지분·계약·정산은 글로 남기시오',
      reason: '비겁이 넉넉해 내 판을 내 손으로 여는 힘이 강하오. 동업을 하면 말이 앞서 주도권 다툼이 나기 쉬우니, 단독으로 가되 사람이 꼭 필요하면 지분·역할·정산을 문서로 못 박은 소수 파트너가 낫소.',
      tips: [
        '동업한다면 지분은 5:5 말고 한쪽이 대표·결정권을 갖도록 못 박으시오.',
        '보증·공동명의 계좌는 사업에선 피하고, 정산은 매월 같은 날 글로 남기시오.',
        '혼자 벅찰 땐 동업보다 직원·외주로 업무 단위를 나누는 편이 안전하오.'
      ]
    },
    few: {
      ko: '소수 파트너 추천', seal: '三', color: '#2f9587', head: '2~3인 소수 파트너가 맞소',
      line: '소수 파트너 추천 — 지분·역할·정산은 처음에 글로',
      reason: '비겁과 재성·관성이 고루 받쳐, 혼자보다 둘~셋이 역할을 나눌 때 판이 커지는 결이오. 다만 똑같이 나누는 동업보다 한쪽이 결정권을 갖는 지분으로 시작하고, 정산은 매월 같은 날 글로 남기시오.',
      tips: [
        '파트너와의 지분·역할·정산 방식을 시작 전에 문서로 적으시오.',
        '돈이 오가는 일은 대표 한 명의 계좌로 모으고, 매월 같은 날 정산하시오.',
        '결정이 갈리면 최종 결정권자가 누구인지 미리 정해 두시오.'
      ]
    },
    role: {
      ko: '역할 분담 추천', seal: '分', color: '#2f4f9e', head: '역할 분담형 동업이 맞소',
      line: '역할 분담 추천 — 내 몫을 정하고 나머지는 맡기시오',
      reason: '관성·식상이 받쳐 시스템과 역할 분담이 맞는 결이오. 기획·운영·영업 중 내 몫을 정하고 나머지를 넘기면 동업이 오래 가오. 역할과 지분을 처음에 글로 적는 것이 관건이오.',
      tips: [
        '기획·운영·영업 중 내 몫을 정하고, 나머지 역할은 맡길 사람을 두시오.',
        '역할마다 결과를 어떻게 확인할지 숫자로 정해 두시오.',
        '권한과 지분을 처음에 글로 남기고, 갈렸을 때의 해결 방법도 적으시오.'
      ]
    },
    caution: {
      ko: '동업 신중', seal: '慎', color: '#a1592a', head: '동업·보증은 문서 없으면 마시오',
      line: '동업 신중 — 재다신약, 투자·보증·빌려주기는 한 박자 늦추시오',
      reason: '재성이 앞서는데 일간이 아직 여린 재다신약의 결이오. 동업·투자·보증으로 남의 돈을 끌어오면 내가 감당하기 어려우니, 단독 소규모로 시작하거나 계약서·정산 규칙 없이는 손을 잡지 마시오.',
      tips: [
        '보증·동업·투자 유치는 계약서와 정산 규칙 없이 하지 마시오.',
        '빌려준 돈은 잃어도 될 만큼만, 큰 지출은 하룻밤 묵혀 결정하시오.',
        '동업을 꼭 해야 하면 지분을 작게, 역할은 내 전문 분야로 좁히시오.'
      ]
    }
  };

  function buildPartner(res) {
    var s = res.share, b = s.비겁, j = s.재성, g = s.관성, i = s.인성, x = s.식상;
    var v;
    if (j >= 0.30 && res.strength === '신약' && b < 0.30) v = 'caution';
    else if (b >= 0.30) v = (j >= 0.28 || x >= 0.28 || g >= 0.28) ? 'few' : 'solo';
    else if (g >= 0.28) v = 'role';
    else if (i >= 0.28) v = 'few';
    else if (x >= 0.28) v = 'role';
    else if (b >= 0.20 && j >= 0.20) v = 'few';
    else if (b >= 0.20) v = 'solo';
    else v = 'role';
    var meta = PARTNER[v];
    var p = res.pct;
    var numLine = '비겁 ' + p.비겁 + '% · 재성 ' + p.재성 + '% · 관성 ' + p.관성 + '%';
    return {
      key: v, ko: meta.ko, seal: meta.seal, color: meta.color, head: meta.head, line: meta.line,
      why: numLine + ' — ' + meta.reason, tips: meta.tips.slice(), numLine: numLine
    };
  }

  var STRENGTH_RX = {
    비겁: {
      title: '내 이름을 건 1인 상품으로 좁히시오',
      body: '비겁이 넉넉하니 남 밑에 얹히기보다 내 이름을 걸고 내 실력을 바로 파는 쪽이 잘 맞소. 이번 달에 크몽·스마트스토어·인스타 같은 내 채널 하나를 정해, 전문 분야 하나만 걸어 놓으시오. 판을 넓히기보다 한 우물을 깊게 파는 편이 이기오.'
    },
    식상: {
      title: '만든 것을 오늘 안에 밖으로 내보이시오',
      body: '식상이 좋으니 기획·제작·표현의 재주가 돈이 되는 결이오. 다만 만들기만 하고 파는 걸 미루면 재주만 남소. 오늘 쓴 글·만든 상품·찍은 영상 중 하나를 바로 올리고, 가격과 주문 방법을 함께 적어 두시오.'
    },
    재성: {
      title: '작은 거래를 자주, 번 돈은 셋으로 나누시오',
      body: '재성이 좋으니 회전이 빠른 작은 거래에서 현금이 도는 감각을 살리시오. 매출은 매일 적고, 들어온 돈은 세금·재투자·생활비 셋으로 나누어 두시오. 큰 한 방보다 작게 자주 파는 쪽이 남소.'
    },
    관성: {
      title: '이름·약관·계약서, 공식의 형식을 갖추시오',
      body: '관성이 좋으니 자격·상호·약관·계약서처럼 공식의 형식을 갖출 때 신뢰가 붙소. 사업자 정보와 환불·배송 규정을 먼저 적어 두고, 손님과의 약속은 글로 남기시오. 이름을 세우는 데 시간을 쓰는 것이 아깝지 않소.'
    },
    인성: {
      title: '배운 것을 파는 구조(콘텐츠·자문)로 바꾸시오',
      body: '인성이 좋으니 아는 것이 많소. 그 지식을 콘텐츠·강의·자문·템플릿처럼 손님이 바로 살 수 있는 모양으로 바꾸시오. 생각이 길어지기 전에 첫 상품 하나를 정해 밖에 내놓는 것이 관건이오.'
    }
  };
  var WEAK_RX = {
    비겁: {
      title: '부족한 비겁 — 혼자 다 하지 마시오',
      body: '비겁이 적으니 마음대로 밀어붙이는 힘보다 곁의 사람이 필요하오. 나를 도와줄 동료·외주·멘토 한 명을 정해, 작은 일 하나를 맡겨 보시오.'
    },
    식상: {
      title: '부족한 식상 — 알리고 표현하는 일을 더 하시오',
      body: '식상이 적으니 잘 만들어도 알리는 데 손이 느려지기 쉬우오. 상품 소개 글·릴스·가격표를 매주 하나씩 직접 써서 올리시오.'
    },
    재성: {
      title: '부족한 재성 — 가격과 현금부터 정하시오',
      body: '재성이 적으니 일은 하는데 돈이 남는 구조가 약하오. 견적서·가격표를 먼저 정하고, 매출과 지출을 매일 한 줄로 적는 습관을 들이시오.'
    },
    관성: {
      title: '부족한 관성 — 일정·계약·신고를 달력에 박으시오',
      body: '관성이 적으니 일이 계획 없이 흘러가기 쉬우오. 사업자 신고·세금·계약 만료일을 달력에 박고, 손님과의 약속은 글로 확인하시오.'
    },
    인성: {
      title: '부족한 인성 — 배움·자료로 판단을 받치시오',
      body: '인성이 적으니 경험만으로 밀어붙이기 쉬우오. 돈을 쓰기 전에 최신 자료와 전문가 글을 하루 이십 분 읽고, 숫자와 근거를 확인하고 결정하시오.'
    }
  };
  var FAV_RX = {
    목: '새로운 것에 배우고 기획을 펼치는 쪽(木 — 시작·성장)을 늘리시오.',
    화: '만든 것을 알리고 드러내는 쪽(火 — 표현·홍보)을 늘리시오.',
    토: '숫자·서류·터전을 다지는 쪽(土 — 안정·정산)을 늘리시오.',
    금: '규칙·계약·정산을 갖추는 쪽(金 — 절제·결단)을 늘리시오.',
    수: '현금 흐름·네트워크·유연함(水 — 흐름·소통)을 늘리시오.'
  };
  var SIT_RX = {
    prep: {
      title: '창업 준비 — 돈 쓰기 전에 예약·대기 명단부터',
      body: '사업자등록과 간판보다 먼저, 잠재 고객 열 명에게 직접 물어 예약·대기 명단을 받아 보시오. 신청·결제 버튼 하나와 환불·약관을 먼저 갖추고, 첫 달은 매출보다 고객의 거절 사유를 적는 데 쓰시오.'
    },
    shop: {
      title: '자영업·장사 — 단골 열 명의 재구매 이유를 적으시오',
      body: '이미 장사 중이라면, 이번 달은 단골 열 명에게 다시 오는 이유를 물어 적으시오. 매출·원가·남는 돈을 주마다 한 줄로 적고, 안 팔리는 품목은 과감히 줄이시오.'
    },
    side: {
      title: '부업·N잡 — 하루 네 시간, 한 가지에만 쓰시오',
      body: '부업이라면 본업 시간을 지키고, 저녁 여섯 시 반부터 열 시 반까지 네 시간을 한 가지 일에만 쓰시오. 부업 수입은 생활비와 섞지 말고 따로 통장에 모아 재투자에 쓰시오.'
    },
    scale: {
      title: '확장·이직창업 — 지금 버는 일과 새 판을 숫자로 비교하시오',
      body: '판을 키우거나 옮기기 전에, 지금 일의 시간당 수익과 새 판의 초기 비용·회수 기간을 나란히 적어 비교하시오. 새 일이 지금 수입의 절반을 넘어설 때까지는 본업·기존 일을 접지 마시오.'
    }
  };

  var SAY = {
    비겁: ['내 이름 걸고 한 우물을 파시오. 혼자서도 판을 여는 결이오.', '동업보다 단독, 보증보다 문서요. 내 손끝에서 돈이 나오오.'],
    식상: ['만든 것을 숨기지 말고 오늘 하나라도 세상에 내보이시오.', '재주는 이미 넘치오. 이제 가격을 붙이고 팔 길만 내면 되오.'],
    재성: ['돈은 머물 줄을 알아야 굴러 들어오오. 들어오는 즉시 나누어 두시오.', '작게 자주 파시오. 현금이 도는 횟수가 곧 재산이오.'],
    관성: ['이름과 약속을 지키면 사람이 따라오오. 서류 한 장이 곧 무기요.', '격식을 갖추시오. 상호·약관·계약서가 브랜드를 만드오.'],
    인성: ['아는 것을 파는 법을 익히시오. 콘텐츠와 자문이 곧 밭이오.', '생각이 길어지면 손이 늦소. 작게라도 밖에 내놓는 결단을 내리시오.']
  };

  function gradeOf(total) {
    if (total >= 80) return '판을 크게 벌일 사업운';
    if (total >= 65) return '꾸준히 키울 사업운';
    if (total >= 50) return '차근차근 다질 사업운';
    return '작게 시작해 익힐 사업운';
  }
  function tierOf(v) { return v >= 70 ? 'high' : v >= 50 ? 'mid' : 'low'; }

  function buildMetrics(res) {
    var s = res.share, st = res.strength;
    var favCash = res.favMap[CONTROLS[res.dayEl]] ? 1 : 0;
    var values = {
      drive: clamp(Math.round(52 + (s.비겁 * 1.1 + s.식상 - 0.42) * 120 + (st === '신강' ? 8 : st === '신약' ? -5 : 0)), 25, 97),
      cash: clamp(Math.round(52 + (s.재성 * 1.3 + s.식상 * 0.5 - 0.30) * 115 + (favCash ? 8 : -5) + (st === '신강' ? 4 : st === '신약' ? -5 : 0)), 25, 97),
      people: clamp(Math.round(52 + (s.비겁 + s.관성 + s.인성 - 0.56) * 110 + (s.비겁 >= 0.15 && s.비겁 <= 0.32 ? 4 : -2)), 25, 97),
      endure: clamp(Math.round(52 + (res.strengthRatio - 0.48) * 110 + (s.인성 - 0.2) * 120 + (s.비겁 - 0.2) * 80), 25, 97)
    };
    return METRIC_DEFS.map(function (d) {
      var v = values[d.key];
      var tier = tierOf(v);
      return { key: d.key, label: d.label, color: d.color, value: v, tier: tier, note: METRIC_NOTES[d.key][tier] };
    });
  }

  function buildRx(res) {
    var top = res.topGroup, weak = res.weakest;
    var fav0 = res.favEls[0] || res.dayEl;
    var s1 = STRENGTH_RX[top];
    var wk = WEAK_RX[weak];
    var s2 = {
      title: wk.title,
      body: wk.body + ' 용신은 ' + res.favEls.map(elLabel).join('·') + ' — ' + (FAV_RX[fav0] || '')
    };
    var s3 = SIT_RX[res.sit.key];
    return [
      { key: 'strength', title: s1.title, body: s1.body },
      { key: 'weak', title: s2.title, body: s2.body },
      { key: 'sit', title: s3.title, body: s3.body }
    ];
  }

  /* ============================================================
     계산
     ============================================================ */
  function calc(o) {
    var core = calcCore(o);
    var sit = SIT_MAP[normSit(o.sit)];

    var cons = CONS[core.topGroup];
    var second = core.secondGroup;
    var pairLine = '두 번째 기운은 ' + second + '(' + GROUP_HANJA[second] + ' · ' + GROUP_TAG[second] + '). ' +
      (PAIR_LINES[core.topGroup + '|' + second] || '');

    var res = {
      o: o, sit: sit,
      hourUnknown: core.hourUnknown,
      pillars: core.pillars, wxCount: core.wxCount, chars: core.chars,
      maxN: core.maxN, minN: core.minN, wxStrong: core.wxStrong, wxWeak: core.wxWeak, wxMissing: core.wxMissing,
      dayGan: core.dayGan, dayZhi: core.dayZhi, dayEl: core.dayEl, dayKo: core.dayKo,
      dayGz: core.dayGz, dayGzKo: core.dayGzKo, monthGz: core.monthGz,
      yearGan: core.yearGan, yearZhi: core.yearZhi, monthGan: core.monthGan, monthZhi: core.monthZhi,
      timeGan: core.timeGan, timeZhi: core.timeZhi,
      yearZhi: core.yearZhi, monthZhi: core.monthZhi, timeZhi: core.timeZhi,
      strength: core.strength, strengthHanja: core.strengthHanja, strengthRatio: core.strengthRatio,
      favMap: core.favMap, unfavMap: core.unfavMap, favEls: core.favEls, seasonNote: core.seasonNote,
      ssItems: core.ssItems, gw: core.gw, share: core.share, pct: core.pct, order: core.order,
      topGroup: core.topGroup, secondGroup: second, weakest: core.weakest,
      animal: core.animal, name: core.name, gender: core.gender,
      genderKo: core.gender ? GENDER_KO[core.gender] : '',
      cons: { key: core.topGroup, name: cons.name, hanja: cons.hanja, one: cons.one, desc: cons.desc, watch: cons.watch },
      pairLine: pairLine,
      who: (core.name ? core.name + ' 님' : '나') + '의 사업운',
      label: core.name ? core.name + ' 님' : '나',
      dateLine: '일주 ' + core.dayGan + core.dayZhi + '(' + core.dayGzKo + ') · 일간 ' + core.dayGan + '(' + core.dayKo + ') ' + core.dayEl +
        ' · 2027 정미년(丁未)'
    };

    res.metrics = buildMetrics(res);
    res.overall = Math.round((res.metrics[0].value + res.metrics[1].value + res.metrics[2].value + res.metrics[3].value) / 4);
    res.grade = gradeOf(res.overall);
    res.partner = buildPartner(res);
    res.year2027 = buildYear2027(res);
    var m2027 = buildMonths2027(res);
    res.months = m2027.months;
    res.goodMonths = m2027.good;
    res.badMonths = m2027.bad;
    res.rx = buildRx(res);

    var seedKey = 'saju-business|' + [o.y, o.m, o.d, o.calendar, o.leap ? 1 : 0, (o.hour === null || o.hour === undefined) ? 'x' : o.hour, normSit(o.sit)].join('|');
    var rng = F.makeRng(F.seedFrom(seedKey + '|say'));
    var pool = SAY[core.topGroup] || SAY.비겁;
    res.say = pick(rng, pool) + ' 2027년에는 ' + res.goodMonths[0].label + '에 힘이 실리고 ' + res.badMonths[0].label + '은 조심하시오.';
    res.seed = seedKey;
    return res;
  }

  /* ============================================================
     결과 HTML
     ============================================================ */
  function wxRowsHtml(res) {
    return WX.map(function (el) {
      var n = res.wxCount[el];
      var w = res.maxN ? Math.round(n / res.maxN * 100) : 0;
      return '<div class="bz-row" aria-label="' + el + ' ' + n + '개">' +
        '<span class="bz-row__name" style="color:' + WX_COLOR[el] + '">' + el + '</span>' +
        '<span class="bz-row__track"><span class="bz-row__fill" style="--w:' + w + '%;--bc:' + WX_COLOR[el] + '"></span></span>' +
        '<span class="bz-row__num">' + n + '개</span>' +
      '</div>';
    }).join('');
  }
  function ssRowsHtml(res) {
    return GROUPS.map(function (g) {
      var pc = res.pct[g];
      return '<div class="bz-row" aria-label="' + g + ' ' + pc + '%">' +
        '<span class="bz-row__name">' + g + '</span>' +
        '<span class="bz-row__track"><span class="bz-row__fill" style="--w:' + pc + '%;--bc:' + GROUP_COLOR[g] + '"></span></span>' +
        '<span class="bz-row__num">' + pc + '%</span>' +
      '</div>';
    }).join('');
  }

  function metricHtml(m, i) {
    return '<div class="mt-metric reveal" style="--i:' + (5 + i) + '" aria-label="' + esc(m.label + ' 100점 만점에 ' + m.value + '점') + '">' +
      '<div class="mt-metric__top">' +
        '<span class="mt-metric__label">' + esc(m.label) + '</span>' +
        '<span class="mt-metric__num">' + m.value + '<small> / 100</small></span>' +
      '</div>' +
      '<div class="mt-metric__track" aria-hidden="true"><span class="mt-metric__fill" style="--w:' + m.value + '%;--bc:' + m.color + '"></span></div>' +
      '<p class="mt-metric__note">' + esc(m.note) + '</p>' +
    '</div>';
  }

  function monthCardHtml(m, kind) {
    var bad = kind === 'bad';
    var tone = bad ? '#b93a2b' : '#2f9587';
    return '<div class="bz-monthcard' + (bad ? ' bz-monthcard--bad' : '') + ' reveal" style="--i:7;--tc:' + tone + '">' +
      '<div class="bz-monthcard__when">' +
        '<b>' + esc(m.label) + '</b>' +
        '<small>' + esc(m.rangeLabel) + '</small>' +
      '</div>' +
      '<div class="bz-monthcard__body">' +
        '<span class="bz-monthcard__gz">' + esc(m.gz + '(' + m.ko + ') 월건 · ' + (bad ? '조심' : '힘')) + '</span>' +
        '<p>' + esc(bad ? m.badText : m.goodText) + '</p>' +
      '</div>' +
    '</div>';
  }

  function pillarsHtml(res) {
    return res.pillars.map(function (p) {
      if (p.unknown) {
        return '<div class="bz-pillar"><span>시주</span><b>—</b><small>시간 모름</small></div>';
      }
      var ss = p.key === 'day' ? '일간' : (SHISHEN_KO[p.ganSs] || '');
      return '<div class="bz-pillar' + (p.key === 'day' ? ' bz-pillar--day' : '') + '">' +
        '<span>' + esc(p.label) + '</span>' +
        '<b>' + esc(p.gz) + '</b>' +
        '<small>' + esc(ss + ' · ' + p.ganEl + '/' + p.zhiEl) + '</small>' +
      '</div>';
    }).join('');
  }

  function crossNavHtml() {
    return '<nav class="fun-cross bz-cross reveal" style="--i:10" aria-label="다음으로 보면 딱 맞는 사주">' +
      '<a class="fun-cross__card" href="saju.html" data-funnel-to="saju"><b>테마 사주</b><span>건물주·코인·인연 등 6종 →</span></a>' +
      '<a class="fun-cross__card" href="daeun.html" data-funnel-to="daeun"><b>10년 대운</b><span>열 해의 큰 흐름 보기 →</span></a>' +
      '<a class="fun-cross__card" href="newyear.html" data-funnel-to="newyear"><b>2027 신년사주</b><span>정미년 열두 달 흐름 →</span></a>' +
      '<a class="fun-cross__card" href="match.html" data-funnel-to="match"><b>둘이 궁합 · 6종</b><span>연인·부부·우정·형제·남매·자매 →</span></a>' +
    '</nav>';
  }

  /* 결과값별 쿠팡 소품 키 — 용신 오행 → 부족한 오행 → 기본 '목' */
  function affKey(res) {
    if (res.favEls && res.favEls.length) return res.favEls[0];
    if (res.wxMissing && res.wxMissing.length) return res.wxMissing[0];
    return '목';
  }

  function buildResultHtml(res) {
    var p = res.pct;
    var favText = res.favEls.map(elLabel).join('·');
    var monthsStrip = res.months.map(function (m) {
      return '<span class="bz-mchip bz-mchip--' + m.tier + (m.tier === 'good' ? ' bz-mchip--top' : '') + '" aria-label="' + esc(m.label + ' ' + m.gz + (m.tier === 'good' ? ' 힘 실리는 달' : m.tier === 'bad' ? ' 조심할 달' : '')) + '">' +
        '<b>' + esc(m.label) + '</b><small>' + esc(m.gz) + '</small></span>';
    }).join('');

    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">사주 한 장 · 사업운 한 장</p>' +
          '<span class="result__theme">사업운 한 장</span>' +
          '<p class="result__who">' + esc(res.who) + '</p>' +
          '<p class="mt-relbadge">' + esc(res.sit.ko) + '</p>' +
          '<p class="mt-date">' + esc(res.dateLine) + '</p>' +
        '</header>' +

        '<div class="bz-constitution reveal" style="--i:1">' +
          '<span class="bz-constitution__label">사업 체질</span>' +
          '<div class="bz-constitution__name"><b>' + esc(res.cons.name) + '</b><em>' + esc(res.cons.hanja) + '</em></div>' +
          '<p class="bz-constitution__one">' + esc(res.cons.one) + '</p>' +
        '</div>' +

        '<div class="bz-const-desc reveal" style="--i:2">' +
          '<p>' + esc(res.cons.desc) + '</p>' +
          '<p>' + esc(res.pairLine) + '</p>' +
        '</div>' +

        '<div class="bz-dist reveal" style="--i:3">' +
          '<div class="bz-dist__col">' +
            '<span class="bz-dist__title">오행 분포 <small>五行 · ' + res.chars + '글자</small></span>' +
            wxRowsHtml(res) +
          '</div>' +
          '<div class="bz-dist__col">' +
            '<span class="bz-dist__title">십신 분포 <small>十神</small></span>' +
            ssRowsHtml(res) +
          '</div>' +
        '</div>' +
        '<p class="bz-meta reveal" style="--i:3"><b>' + esc(res.strength) + '(' + res.strengthHanja + ')</b> · 용신 <b>' + esc(favText) + '</b> · ' + esc(res.seasonNote) + (res.hourUnknown ? ' (시각을 몰라 여섯 글자와 정오 기준으로 헤아렸소.)' : '') + '</p>' +

        (window.SAJU_AFF ? window.SAJU_AFF.html('business', affKey(res)) : '') +
        '<h3 class="sec-title reveal" style="--i:4">100점 사업운 지표<small>指標</small></h3>' +
        '<div class="mt-score reveal" style="--i:4">' +
          '<span class="mt-score__label">사업운 종합</span>' +
          '<div class="mt-score__row"><b class="mt-score__num">' + res.overall + '</b><span class="mt-score__of">/ 100</span></div>' +
          '<span class="mt-score__grade">' + esc(res.grade) + '</span>' +
          '<div class="mt-score__gauge" role="img" aria-label="사업운 종합 100점 만점에 ' + res.overall + '점"><span class="mt-score__fill" style="--w:' + res.overall + '%"></span></div>' +
        '</div>' +
        '<div class="mt-metrics">' + res.metrics.map(metricHtml).join('') + '</div>' +

        '<h3 class="sec-title reveal" style="--i:5">동업 해도 될까?<small>同業</small></h3>' +
        '<div class="bz-partner reveal" style="--i:5;--pc:' + res.partner.color + '">' +
          '<div class="bz-partner__head">' +
            '<span class="bz-partner__seal" aria-hidden="true">' + esc(res.partner.seal) + '</span>' +
            '<div><b>' + esc(res.partner.head) + '</b><small>' + esc(res.partner.ko + ' · ' + res.partner.numLine) + '</small></div>' +
          '</div>' +
          '<p class="bz-partner__why">' + esc(res.partner.why) + '</p>' +
          '<ul class="bz-partner__tips">' + res.partner.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:6">2027 정미년 사업 흐름<small>丁未</small></h3>' +
        '<p class="bz-year reveal" style="--i:6">' + esc(res.year2027.text) + '</p>' +
        '<div class="bz-mstrip reveal" style="--i:6" aria-label="2027년 열두 달 월건 (절기 기준)">' + monthsStrip + '</div>' +
        '<p class="bz-mlegend reveal" style="--i:6"><i class="bz-dot bz-dot--good"></i>힘 실리는 달<i class="bz-dot bz-dot--bad"></i>돈·계약 조심할 달 · 2027 절기 월건 기준</p>' +

        '<div class="bz-top2 reveal" style="--i:7;--tc:#2f9587">' +
          '<h4 class="bz-top2__title">힘 실리는 달 <small>TOP 2</small></h4>' +
          res.goodMonths.map(function (m) { return monthCardHtml(m, 'good'); }).join('') +
        '</div>' +
        '<div class="bz-top2 reveal" style="--i:7;--tc:#b93a2b">' +
          '<h4 class="bz-top2__title">돈·계약 조심할 달 <small>TOP 2</small></h4>' +
          res.badMonths.map(function (m) { return monthCardHtml(m, 'bad'); }).join('') +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:8">달이의 사업 처방 3가지<small>處方</small></h3>' +
        '<ol class="bz-rx reveal" style="--i:8">' +
          res.rx.map(function (x) { return '<li><b>' + esc(x.title) + '</b><p>' + esc(x.body) + '</p></li>'; }).join('') +
        '</ol>' +
        '<p class="bz-note reveal" style="--i:8">이 처방은 생년월일시의 오행·십신·용신으로 만든 <b>오락·참고용</b> 조언이오. 투자·창업·법무·세무처럼 중요한 결정은 반드시 전문가와 상담하시오.</p>' +

        '<div class="ny-closing mt-lady reveal" style="--i:9">' +
          '<span class="ny-closing__lady" aria-hidden="true"><span class="mascot mascot--ny-closing"></span></span>' +
          '<div class="ny-closing__bubble">' +
            '<p class="ny-closing__name">달이 한마디</p>' +
            '<p>' + esc(res.say) + '</p>' +
          '</div>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:9">내 사주 살펴보기<small>四柱</small></h3>' +
        '<div class="bz-pillars reveal" style="--i:9">' + pillarsHtml(res) + '</div>' +
        '<p class="mt-table-note reveal" style="--i:9">' + esc('십신 비중은 일간(일주 천간)을 기준으로 연·월·시 간과 지지 본기에 견주어 계산했소. 점수와 문장은 규칙에 따라 만든 오락·참고용이오.') + '</p>' +

        '<div class="result__actions reveal" style="--i:10">' +
          '<button class="btn btn--primary btn--sm" type="button" id="bz-btn-copy">결과 링크 복사</button>' +
          '<button class="btn btn--gold btn--sm" type="button" id="bz-btn-card">사업운 카드 저장</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:10">' +
          '<button class="btn btn--ghost btn--sm" type="button" id="bz-btn-again">다시 보기</button>' +
          '<a class="btn btn--ghost btn--sm" href="index.html">홈으로</a>' +
        '</div>' +
        crossNavHtml() +
        '<p class="ny-disclaimer reveal" style="--i:10">이 사업운은 오락·참고용이오. 일주·오행·십신·용신과 2027 월건은 lunar-javascript 만세력 값으로 계산했으나, 점수와 문장은 규칙에 따라 만든 참고용이며 투자·창업·법무·세무 같은 중요한 결정의 근거로 삼지 마시오.</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
  }

  /* ============================================================
     1080×1350 사업운 카드 (순수 canvas)
     ============================================================ */
  function renderCard(res) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');

    F.drawNightSky(g, W, H, { seed: F.seedFrom(res.seed + '|card'), horizon: 396 });
    var px = 60, py = 378, pw = 960, ph = 884;
    F.drawHanjiPanel(g, px, py, pw, ph);
    var cx = px + pw / 2;
    g.textAlign = 'center'; g.textBaseline = 'middle';

    /* 상단 pill — 사업운 한 장 · 현재 상황 */
    g.font = '800 28px ' + F.FONT_SANS;
    var pill = '사업운 한 장 · ' + res.sit.ko;
    var pillW = g.measureText(pill).width + 58;
    F.rr(g, cx - pillW / 2, py + 24, pillW, 44, 22);
    g.fillStyle = '#b93a2b'; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pill, cx, py + 47);

    /* 이름 */
    g.fillStyle = '#2a2113';
    g.font = '800 48px ' + F.FONT_SERIF;
    var title = res.name ? res.name + ' 님의 사업운' : '사업운 한 장';
    g.fillText(F.fitText(g, title, pw - 120), cx, py + 106);
    g.fillStyle = '#6a5c44';
    g.font = '600 20px ' + F.FONT_SANS;
    g.fillText(F.fitText(g, '2027 정미년(丁未) · 일주 ' + res.dayGz + '(' + res.dayGzKo + ') · 일간 ' + res.dayGan + '(' + res.dayKo + ') ' + res.dayEl, pw - 120), cx, py + 142);

    /* 점선 */
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 166); g.lineTo(px + pw - 70, py + 166); g.stroke();
    g.setLineDash([]);

    /* 사업 체질 */
    g.fillStyle = '#b93a2b';
    g.font = '800 22px ' + F.FONT_SANS;
    g.fillText('사업 체질', cx, py + 196);
    g.fillStyle = '#2a2113';
    g.font = '800 56px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, res.cons.name, pw - 160), cx, py + 246);
    g.fillStyle = '#43392a';
    g.font = '700 23px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, res.cons.one, pw - 120), cx, py + 292);

    /* 4지표 2×2 */
    res.metrics.forEach(function (m, i) {
      var col = i % 2, row = Math.floor(i / 2);
      var mx = px + 68 + col * 424;
      var my = py + 338 + row * 54;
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

    /* 점선 */
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 434); g.lineTo(px + pw - 70, py + 434); g.stroke();
    g.setLineDash([]);

    /* 동업 한 줄 */
    g.fillStyle = '#b93a2b';
    g.font = '800 22px ' + F.FONT_SANS;
    g.fillText('동업 한 줄', cx, py + 464);
    g.fillStyle = '#2a2113';
    g.font = '700 26px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, res.partner.line, pw - 120), cx, py + 500);

    /* 2027 힘 실리는 달 */
    g.textAlign = 'left';
    g.fillStyle = '#a97f34';
    g.font = '800 22px ' + F.FONT_SANS;
    g.fillText('2027 정미년 · 힘 실리는 달', px + 68, py + 542);
    g.textAlign = 'center';

    res.goodMonths.forEach(function (m, i) {
      var bw = 400, bh = 100, by = py + 558;
      var bx = px + 68 + i * 424;
      F.rr(g, bx, by, bw, bh, 16);
      g.fillStyle = 'rgba(255,253,246,0.86)'; g.fill();
      g.lineWidth = 2.5; g.strokeStyle = '#2f9587'; g.stroke();
      g.textAlign = 'left';
      g.fillStyle = '#2a2113';
      g.font = '800 30px ' + F.FONT_SERIF;
      g.fillText(m.label, bx + 18, by + 30);
      var lw = g.measureText(m.label).width;
      g.fillStyle = '#2f9587';
      g.font = '800 22px ' + F.FONT_SANS;
      g.fillText(m.gz + '(' + m.ko + ')', bx + 18 + lw + 10, by + 32);
      g.fillStyle = '#43392a';
      g.font = '700 19px ' + F.FONT_SANS;
      var lines = F.wrapLines(g, m.goodTop, bw - 36, 2);
      lines.forEach(function (line, li) { g.fillText(line, bx + 18, by + 60 + li * 24); });
    });

    /* 조심할 달 한 줄 */
    var badTxt = '조심할 달: ' + res.badMonths.map(function (m) { return m.label + ' ' + m.gz; }).join(' · ') + ' — 계약·지출 두 번 확인';
    g.textAlign = 'center';
    g.fillStyle = '#9c2f22';
    g.font = '800 21px ' + F.FONT_SANS;
    g.fillText(F.fitText(g, badTxt, pw - 120), cx, py + 692);

    /* 달이 한마디 (두 줄) */
    g.fillStyle = '#b93a2b';
    g.font = '800 22px ' + F.FONT_SANS;
    g.fillText('달이 한마디', cx, py + 742);
    g.fillStyle = '#2a2113';
    g.font = '700 23px ' + F.FONT_SERIF;
    var sl = F.wrapLines(g, res.say, 840, 2);
    sl.forEach(function (line, li) { g.fillText(line, cx, py + 782 + li * 32); });

    /* 안내 */
    g.fillStyle = '#6a5c44';
    g.font = '600 18px ' + F.FONT_SANS;
    g.fillText('오락·참고용 · 투자·창업·법무·세무 결정은 전문가 상담', cx, py + 846);

    F.drawFooter(g, W, '/business.html');
    return cv;
  }

  /* ============================================================
     URL 쿼리 — s(상황) · b · c · l · h · g · n
     ============================================================ */
  function buildQuery(o) {
    var p = new URLSearchParams();
    p.set('s', normSit(o.sit));
    p.set('b', o.y + '-' + pad2(o.m) + '-' + pad2(o.d));
    if (o.calendar === 'lunar') { p.set('c', 'lunar'); if (o.leap) p.set('l', '1'); }
    if (o.hour !== null && o.hour !== undefined) p.set('h', String(o.hour));
    if (o.gender === 'm' || o.gender === 'f') p.set('g', o.gender);
    if (o.name) p.set('n', o.name);
    return p.toString();
  }
  function readQuery() {
    var q = new URLSearchParams(location.search);
    var b = F.parseDateStr(q.get('b'));
    if (!b) return null;
    var gv = q.get('g');
    var o = {
      sit: normSit(q.get('s')),
      calendar: q.get('c') === 'lunar' ? 'lunar' : 'solar',
      leap: q.get('l') === '1',
      y: b.y, m: b.m, d: b.d, hour: null,
      gender: (gv === 'm' || gv === 'f') ? gv : '',
      name: (q.get('n') || '').trim().slice(0, 12)
    };
    var hv = q.get('h');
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
  var HERO_LINE = '장사를 하고 있거나 창업을 앞두셨나요? 성함과 태어난 날을 알려주세요. 내 사주의 십신과 오행으로 사업 체질, 동업, 2027 사업 흐름을 한 장에 읽어 드릴게요.';

  function setSitUI(sit) {
    var k = normSit(sit);
    var els = document.querySelectorAll('input[name="bz-sit"]');
    for (var i = 0; i < els.length; i++) els[i].checked = (els[i].value === k);
  }
  function showErr(msg) {
    var el = document.getElementById('bz-form-error');
    if (!el) return;
    if (msg) { el.textContent = msg; el.hidden = false; } else { el.textContent = ''; el.hidden = true; }
  }
  function buildHours() {
    var sel = document.getElementById('bz-hour');
    if (!sel) return;
    var html = '<option value="">시간 모름 · 시지 빼고 보기</option>';
    for (var h = 0; h < 24; h++) html += '<option value="' + h + '">' + h + '시</option>';
    sel.innerHTML = html;
  }
  function buildLunar() {
    var ySel = document.getElementById('bz-lunar-y');
    var mSel = document.getElementById('bz-lunar-m');
    var dSel = document.getElementById('bz-lunar-d');
    if (!ySel) return;
    var yh = '', mh = '', dh = '';
    for (var y = 1900; y <= 2100; y++) yh += '<option value="' + y + '"' + (y === 1999 ? ' selected' : '') + '>' + y + '</option>';
    for (var m = 1; m <= 12; m++) mh += '<option value="' + m + '">' + m + '</option>';
    for (var d = 1; d <= 30; d++) dh += '<option value="' + d + '">' + d + '</option>';
    ySel.innerHTML = yh; mSel.innerHTML = mh; dSel.innerHTML = dh;
  }
  function setCalendarUI(cal) {
    var sf = document.getElementById('bz-field-solar');
    var lf = document.getElementById('bz-field-lunar');
    if (!sf || !lf) return;
    sf.hidden = cal !== 'solar';
    lf.hidden = cal !== 'lunar';
  }
  function readForm() {
    var sitEl = document.querySelector('input[name="bz-sit"]:checked');
    var sit = sitEl ? sitEl.value : 'prep';
    var calEl = document.querySelector('input[name="bz-cal"]:checked');
    var cal = calEl ? calEl.value : 'solar';
    var name = (document.getElementById('bz-name').value || '').trim().slice(0, 12);
    var gEl = document.querySelector('input[name="bz-gender"]:checked');
    var gender = gEl ? gEl.value : '';
    var hv = document.getElementById('bz-hour').value;
    var hour = hv === '' ? null : parseInt(hv, 10);
    var o = { sit: sit, calendar: cal, name: name, gender: gender, hour: hour, leap: false, y: 0, m: 0, d: 0 };
    if (cal === 'solar') {
      var p = F.parseDateStr(document.getElementById('bz-birth-solar').value);
      if (!p) return { error: '태어난 날(양력)을 골라 주세요.' };
      o.y = p.y; o.m = p.m; o.d = p.d;
    } else {
      o.y = parseInt(document.getElementById('bz-lunar-y').value, 10);
      o.m = parseInt(document.getElementById('bz-lunar-m').value, 10);
      o.d = parseInt(document.getElementById('bz-lunar-d').value, 10);
      o.leap = !!document.getElementById('bz-lunar-leap').checked;
    }
    return o;
  }

  function showResult(res, o, scroll) {
    state.res = res; state.o = o;
    state.shareUrl = location.origin + location.pathname + '?' + buildQuery(o);
    setSitUI(res.sit.key);

    var resultEl = document.getElementById('bz-result');
    resultEl.innerHTML = buildResultHtml(res);
    var landing = document.getElementById('bz-landing');
    if (landing) landing.hidden = true;
    var section = document.getElementById('bz-result-section');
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

    var btnCopy = document.getElementById('bz-btn-copy');
    var btnCard = document.getElementById('bz-btn-card');
    var btnAgain = document.getElementById('bz-btn-again');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      F.copyText(state.shareUrl).then(function () { F.toast('결과 링크를 복사했어요!'); })
        .catch(function () { F.toast('링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.'); });
    });
    if (btnCard) btnCard.addEventListener('click', function () {
      var cv;
      try { cv = renderCard(res); }
      catch (e) { F.toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
      var filename = 'saju-han-jang_business_' + res.sit.key + '_' + F.dateStamp() + '.png';
      F.saveCanvas(cv, filename, '사업운 한 장 — 사주 한 장', '사업운 한 장 · 사주 한 장', btnCard);
    });
    if (btnAgain) btnAgain.addEventListener('click', function () {
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      resultEl.innerHTML = '';
      section.hidden = true;
      if (landing) landing.hidden = false;
      document.body.classList.remove('has-result');
      F.markTalk(HERO_LINE);
      try { window.scrollTo({ top: 0, behavior: F.reduceMotion() ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
      var nm = document.getElementById('bz-name'); if (nm) { try { nm.focus(); } catch (e) {} }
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
    var root = document.getElementById('bz-main');
    if (!root) return;

    buildHours();
    buildLunar();
    var cals = document.querySelectorAll('input[name="bz-cal"]');
    for (var i = 0; i < cals.length; i++) {
      cals[i].addEventListener('change', function () { setCalendarUI(this.value); });
    }

    var form = document.getElementById('bz-form');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      showErr('');
      var o = readForm();
      if (o.error) { showErr(o.error); return; }
      var err = validateInput(o);
      if (err) { showErr(err); return; }
      var res;
      try { res = calc(o); } catch (e) {
        showErr('사업운을 계산하지 못했어요. 날짜를 다시 확인해 주세요.');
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

    try {
      var sitParam = new URLSearchParams(location.search).get('s');
      if (sitParam !== null) setSitUI(sitParam);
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

  window.SajuBusiness = {
    calc: calc, calcCore: calcCore, validate: validateInput, buildQuery: buildQuery, readQuery: readQuery,
    buildResultHtml: buildResultHtml, renderCard: renderCard,
    pillarsOf: calcCore, shiShen: shiShen, yearPillar: yearPillar, yearMonths: yearMonths,
    monthScore: monthScore, SITS: SITS, normSit: normSit, GROUPS: GROUPS,
    CONS: CONS, METRIC_DEFS: METRIC_DEFS, METRIC_NOTES: METRIC_NOTES, PARTNER: PARTNER,
    PAIR_LINES: PAIR_LINES, STRENGTH_RX: STRENGTH_RX, WEAK_RX: WEAK_RX, SIT_RX: SIT_RX, SAY: SAY,
    getState: function () { return state; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();

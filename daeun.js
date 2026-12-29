/* 사주 한 장 — 10년 대운 · 평생흐름 (daeun.html)
   * 계산: vendor/lunar.js (lunar-javascript 1.7.9, MIT)의 EightChar.getYun(gender) → getDaYun(10)
   *   - gender: 남 1 · 여 0 (library 규격). 순행/역행·대운 시작 나이·10년 간지는 라이브러리 만세력 값을 그대로 쓰고,
   *     십신·오행·풀이 문장만 이 파일에서 규칙 기반으로 만든다.
   * 서버 전송·쿠키·추적 없음. 입력값은 브라우저 안에서만 계산되고 주소 쿼리에만 담긴다.
   * 풀이는 모두 창작한 오락·참고용 문장이며, 용신·신강신약은 간이 추정이다. */
(function () {
  'use strict';

  var F = window.Fortune;
  var esc = F.esc, pad2 = F.pad2;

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
  var ZHI_MAIN_GAN = { 子: '癸', 丑: '己', 寅: '甲', 卯: '乙', 辰: '戊', 巳: '丙', 午: '丁', 未: '己', 申: '庚', 酉: '辛', 戌: '戊', 亥: '壬' };
  var SHENGXIAO = { 子: '쥐', 丑: '소', 寅: '호랑이', 卯: '토끼', 辰: '용', 巳: '뱀', 午: '말', 未: '양', 申: '원숭이', 酉: '닭', 戌: '개', 亥: '돼지' };
  var DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var GENERATES = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' };
  var CONTROLS = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };
  var GAN_TAG = {
    甲: '곧게 자라는 큰 나무', 乙: '유연하게 감기는 덩굴', 丙: '세상을 밝히는 태양', 丁: '어둠을 밝히는 촛불', 戊: '흔들림 없는 큰 산',
    己: '만물을 키우는 밭흙', 庚: '다듬어지는 강철', 辛: '정교하게 빛나는 보석', 壬: '모든 강을 받는 바다', 癸: '조용히 스며드는 이슬비'
  };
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
  var GROUP_PHRASE = { 비겁: '나를 세우는 비겁', 식상: '재주를 펴는 식상', 재성: '재물을 다루는 재성', 관성: '이름을 세우는 관성', 인성: '배움을 쌓는 인성' };

  /* ============================================================
     십신 10종 — 키워드 · 짧은 풀이 · 10년 상세(재물·일·인연·조심)
     ============================================================ */
  var SS = {
    '比肩': {
      ko: '비견', hanja: '比肩', kw: '자립과 동행',
      line: '내가 내 편이 되어 서는 기운이오. 남을 따라가지 말고 내 걸음을 굳게 내디디시오.',
      money: '돈은 내 손으로 벌어 내 손으로 지키는 때요. 동업이나 보증은 몫을 글로 남겨야 다투지 않소.',
      work: '남의 눈치보다 내 판단이 앞서는 열 해요. 이름을 걸고 맡은 일에서 신뢰가 쌓이오.',
      love: '나와 닮은 사람과 마음이 통하는 때요. 서로 고집이 세니 양보할 몫을 미리 정해 두시오.',
      warn: '자존심이 앞서 곁의 사람을 밀어내지 않게 하시오. 몫을 나누는 데 인색하지 마시오.'
    },
    '劫财': {
      ko: '겁재', hanja: '劫財', kw: '경쟁과 결단',
      line: '사람과 재물이 다투듯 오가는 기운이오. 빼앗기지 않되 탐내지도 마시오.',
      money: '돈이 들어와도 머물기 전에 흩어지기 쉬운 때요. 큰 지출과 동업은 한 번 더 셈을 해 보시오.',
      work: '경쟁자가 가까이 있고 판이 바뀌는 때요. 남을 이기려 하기보다 내 자리를 다지시오.',
      love: '인연에 시험과 경쟁이 따르는 때요. 의심보다 솔직한 말이 관계를 지켜 주오.',
      warn: '빌려주고 못 받거나 보증으로 얽히기 쉬우니, 금전 거래는 정중히 거절하시오.'
    },
    '食神': {
      ko: '식신', hanja: '食神', kw: '표현과 복록',
      line: '먹고 베푸는 복이 따르는 기운이오. 좋아하는 것을 오래 하면 그대로 재주가 되오.',
      money: '먹고 즐기는 데서 복이 따르고, 재주가 곧 수입이 되는 때요. 꾸준히 만드는 일에 손을 대시오.',
      work: '내가 좋아하는 일로 이름을 얻는 열 해요. 결과를 남에게 보여 주는 자리에 서시오.',
      love: '편안하고 다정한 기운이 도는 때요. 함께 밥을 먹고 웃는 사이에서 정이 깊어지오.',
      warn: '편안함에 기대어 살이 찌고 게을러지기 쉬우니, 리듬을 놓치지 마시오.'
    },
    '伤官': {
      ko: '상관', hanja: '傷官', kw: '재주와 반항',
      line: '재주가 넘쳐 말이 앞서는 기운이오. 날카로움을 다스리면 이름이 나오오.',
      money: '재주와 입담이 돈이 되는 때요. 말로 번 만큼 말로 잃기 쉬우니 계약을 문서로 남기시오.',
      work: '새로운 시도와 발명이 통하는 열 해요. 윗사람과 부딪히기보다 결과로 말하시오.',
      love: '끌림이 강하나 말이 날카로워 다툼이 잦은 때요. 이기는 말보다 다정한 말을 고르시오.',
      warn: '규칙을 거스르거나 윗사람과 각을 세우기 쉬우니, 나서기 전에 한 번 더 살피시오.'
    },
    '偏财': {
      ko: '편재', hanja: '偏財', kw: '기회와 유동',
      line: '뜻밖의 재물이 흘러 들어오는 기운이오. 손이 빠른 만큼 주머니도 단단히 묶으시오.',
      money: '고정된 월급 너머로 뜻밖의 수입과 큰 거래가 오가는 때요. 기회는 잡되 욕심은 덜어 내시오.',
      work: '한 곳에 앉기보다 여러 길을 오가는 때요. 사람을 넓게 만나는 자리에서 기회가 오오.',
      love: '만남이 잦고 인연이 화려한 때요. 겉의 설렘보다 오래 갈 사람인지 눈을 크게 뜨시오.',
      warn: '쉽게 벌고 쉽게 쓰기 쉬우니, 큰돈은 들어오는 즉시 나누어 두시오.'
    },
    '正财': {
      ko: '정재', hanja: '正財', kw: '알뜰과 축적',
      line: '정성껏 일한 만큼 차곡차곡 쌓이는 기운이오. 성실함이 곧 재산이 되오.',
      money: '땀 흘려 일한 만큼 쌓이는 때요. 알뜰한 살림과 꾸준한 저축이 가장 큰 재산이 되오.',
      work: '맡은 자리에서 성실함이 인정받는 열 해요. 서두르지 않고 한 우물을 파시오.',
      love: '현실을 함께 챙기는 사람이 곁에 오는 때요. 결혼과 살림처럼 안정된 약속에 좋소.',
      warn: '쓸 곳이 많아지니 남을 위해 내 살림을 비우지 마시오. 욕심내지 않으면 지켜지오.'
    },
    '七杀': {
      ko: '칠살', hanja: '七殺', kw: '압박과 도약',
      line: '무거운 압박이 오나 그 안에서 단단해지는 기운이오. 겁내지 않고 맞서면 벼려지오.',
      money: '돈이 압박과 함께 들어오는 때요. 빚이나 큰 지출을 조심하고, 버틸 힘을 미리 남겨 두시오.',
      work: '힘든 자리가 주어지지만 그 안에서 단단해지는 열 해요. 책임을 피하지 않으면 이름이 서오.',
      love: '강한 끌림과 긴장이 함께하는 때요. 서로를 다그치기보다 힘든 날을 나누어 보시오.',
      warn: '몸과 마음이 쉽게 지치니 잠과 쉼을 아끼지 마시오. 무리한 도전은 한 박자 늦추시오.'
    },
    '正官': {
      ko: '정관', hanja: '正官', kw: '명예와 책임',
      line: '자리와 이름, 책임이 따르는 기운이오. 격식과 약속을 지키면 사람이 넓어지오.',
      money: '자리와 이름이 값이 되는 때요. 승진·자격·계약처럼 공식의 길에서 재물이 따라오오.',
      work: '책임과 직책이 오르는 열 해요. 격식과 원칙을 지키면 사람들의 신뢰가 붙으시오.',
      love: '공식적이고 바른 인연이 오는 때요. 약속과 예의를 갖추면 관계가 오래가오.',
      warn: '책임을 혼자 떠안아 굳지 말고, 아는 어른과 윗사람의 지혜를 빌리시오.'
    },
    '偏印': {
      ko: '편인', hanja: '偏印', kw: '직관과 탐구',
      line: '남다른 눈과 조용한 재주가 열리는 기운이오. 남들이 가지 않은 길에서 답을 찾으시오.',
      money: '남다른 감각과 틈새에서 수입이 트이는 때요. 남들이 잘 모르는 분야에서 답을 찾으시오.',
      work: '연구와 탐구, 자격과 전문성이 힘이 되는 열 해요. 혼자 깊이 파고들기에 좋소.',
      love: '마음이 예민해지고 혼자만의 시간이 늘기 쉬운 때요. 마음을 열어 말로 표현하시오.',
      warn: '생각만 깊어지고 손이 늦어지지 않게 하시오. 의심과 고립을 경계하시오.'
    },
    '正印': {
      ko: '정인', hanja: '正印', kw: '배움과 보호',
      line: '배움과 어른의 돌봄이 나를 받쳐 주는 기운이오. 앉아서 익히는 만큼 복이 쌓이오.',
      money: '배움과 자격이 밥이 되는 때요. 문서와 제도, 윗사람의 도움으로 살림이 든든해지오.',
      work: '배우고 익혀 이름을 얻는 열 해요. 책과 자격증, 스승의 가르침을 가까이 하시오.',
      love: '나를 아끼고 감싸 주는 사람이 곁에 오는 때요. 받는 마음에 고마움을 잊지 마시오.',
      warn: '편안한 보호 속에서 의욕이 식지 않게 하시오. 생각을 행동으로 옮기는 연습을 하시오.'
    }
  };

  var ZHI_LINE = {
    비겁: '지지에 나와 어깨를 나란히 하는 기운이 깔려, 내 편이 늘어나는 만큼 나눌 몫도 늘어나오.',
    식상: '지지에 표현의 기운이 받쳐, 말과 손끝이 활발히 움직이오.',
    재성: '지지에 재물의 기운이 깔려, 천간의 뜻이 현실의 결실로 이어지기 좋소.',
    관성: '지지에 책임의 기운이 받쳐, 일의 자리가 단단해지오.',
    인성: '지지에 배움의 기운이 깔려, 생각이 깊어지고 뿌리가 자라오.'
  };

  var FAV_LABEL = { good: '힘을 주는 대운', mid: '고른 대운', low: '다스릴 대운' };
  var FAV_LINE = {
    good: '일간에게 힘이 되는 기운이 넉넉하니, 나서기에 좋은 열 해요.',
    mid: '힘이 되는 기운과 다스릴 기운이 반반이라, 고르게 쓰는 지혜가 필요하오.',
    low: '일간이 애써 다스려야 할 기운이 많으니, 욕심을 줄이고 내실을 다지시오.'
  };

  var PERIODS = [
    { name: '초년', title: '뿌리를 내리는 초년', from: 0, to: 1, advice: '어린 시절의 배움과 가정의 돌봄이 평생의 바탕이 되오. 그때 맺은 인연을 오래 아끼시오.' },
    { name: '청년', title: '길을 여는 청년', from: 2, to: 3, advice: '처음 내 힘으로 길을 고르는 때요. 겁나더라도 한 발 먼저 문을 두드리시오.' },
    { name: '중년', title: '열매를 거두는 중년', from: 4, to: 6, advice: '가장 많은 짐을 지는 때요. 벌이는 일과 지키는 일의 균형이 한평생을 가르오.' },
    { name: '말년', title: '빛을 나누는 말년', from: 7, to: 8, advice: '쌓아 둔 것을 곁의 사람과 나누는 때요. 욕심을 내려놓으면 마음이 편안하오.' }
  ];

  var HERO_LINE = '사람의 운은 열 해마다 한 번 크게 바뀌어요. 성함과 성별, 태어난 날을 알려주시면 그 큰 흐름을 짚어 드릴게요.';

  function isYang(g) { return '甲丙戊庚壬'.indexOf(g) !== -1; }
  // 받침 유무에 따라 조사를 고른다: josa('토', '가', '이') → '가', josa('금', '가', '이') → '이'
  function josa(word, noB, withB) {
    var last = String(word || '').slice(-1);
    var c = last.charCodeAt(0);
    var batim = (c >= 0xAC00 && c <= 0xD7A3) ? ((c - 0xAC00) % 28 > 0) : false;
    return batim ? withB : noB;
  }
  function elGenerating(el) { for (var k in GENERATES) if (GENERATES[k] === el) return k; return el; }
  function elControlling(el) { for (var k in CONTROLS) if (CONTROLS[k] === el) return k; return el; }
  function elLabel(el) { return el + '(' + WX_HANJA[el] + ')'; }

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

  /* ============================================================
     입력 검증 · 계산
     ============================================================ */
  function validateInput(o) {
    if (o.gender !== 'm' && o.gender !== 'f') return '남녀 중 하나를 골라 주세요. 대운의 순행·역행이 성별에 따라 갈려요.';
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

  function buildItem(d, dayGan, favMap) {
    var gz = d.getGanZhi();
    var gan = gz.charAt(0), zhi = gz.charAt(1);
    var ganEl = GAN_WX[gan], zhiEl = ZHI_WX[zhi];
    var ssGan = shiShen(dayGan, gan);
    var ssZhi = shiShen(dayGan, ZHI_MAIN_GAN[zhi]);
    var hit = (favMap[ganEl] ? 1 : 0) + (favMap[zhiEl] ? 1 : 0);
    var favor = hit === 2 ? 'good' : hit === 1 ? 'mid' : 'low';
    return {
      index: d.getIndex(),
      startYear: d.getStartYear(), endYear: d.getEndYear(),
      startAge: d.getStartAge(), endAge: d.getEndAge(),
      gz: gz, ko: GAN_KO[gan] + ZHI_KO[zhi], gan: gan, zhi: zhi,
      ganEl: ganEl, zhiEl: zhiEl,
      ssGan: ssGan, ssZhi: ssZhi,
      ssGanKo: SHISHEN_KO[ssGan] || '', ssZhiKo: SHISHEN_KO[ssZhi] || '',
      ssGanHanja: SHISHEN_HANJA[ssGan] || '', ssZhiHanja: SHISHEN_HANJA[ssZhi] || '',
      ssGroup: SHISHEN_GROUP[ssGan] || '', ssZhiGroup: SHISHEN_GROUP[ssZhi] || '',
      kw: (SS[ssGan] || {}).kw || '', line: (SS[ssGan] || {}).line || '',
      favor: favor, favLabel: FAV_LABEL[favor], hit: hit
    };
  }

  function calc(o) {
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

    var pillars = [
      { key: 'year', label: '연주', gan: ec.getYearGan(), zhi: ec.getYearZhi() },
      { key: 'month', label: '월주', gan: ec.getMonthGan(), zhi: ec.getMonthZhi() },
      { key: 'day', label: '일주', gan: ec.getDayGan(), zhi: ec.getDayZhi() },
      hourUnknown ? { key: 'time', label: '시주', unknown: true } : { key: 'time', label: '시주', gan: ec.getTimeGan(), zhi: ec.getTimeZhi() }
    ];
    pillars.forEach(function (p) {
      if (p.unknown) return;
      p.ganEl = GAN_WX[p.gan]; p.zhiEl = ZHI_WX[p.zhi];
      p.ko = GAN_KO[p.gan] + ZHI_KO[p.zhi];
    });

    // 오행 분포 (천간·지지 여덟 글자, 시간 모름이면 여섯 글자)
    var wxCount = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    pillars.forEach(function (p) {
      if (p.unknown) return;
      wxCount[GAN_WX[p.gan]]++;
      wxCount[ZHI_WX[p.zhi]]++;
    });
    var chars = hourUnknown ? 6 : 8;
    var counts = WX.map(function (w) { return wxCount[w]; });
    var maxN = Math.max.apply(null, counts), minN = Math.min.apply(null, counts);
    var wxStrong = WX.filter(function (w) { return wxCount[w] === maxN; });
    var wxWeak = WX.filter(function (w) { return wxCount[w] === minN; });
    var wxMissing = WX.filter(function (w) { return wxCount[w] === 0; });

    var dayGan = ec.getDayGan(), dayEl = GAN_WX[dayGan];
    var yearGan = ec.getYearGan(), monthGan = ec.getMonthGan(), monthZhi = ec.getMonthZhi();
    var monthGz = monthGan + monthZhi, monthKo = GAN_KO[monthGan] + ZHI_KO[monthZhi];

    /* ---- 간이 신강·신약 (일간을 돕는 비겁·인성의 무게) ---- */
    var sup = 0, tot = 0;
    function weigh(el, weight) {
      var w = weight || 1;
      tot += w;
      if (el === dayEl || GENERATES[el] === dayEl) sup += w;
    }
    weigh(GAN_WX[ec.getYearGan()], 1);
    weigh(GAN_WX[ec.getMonthGan()], 1);
    if (!hourUnknown) weigh(GAN_WX[ec.getTimeGan()], 1);
    weigh(ZHI_WX[ec.getYearZhi()], 1);
    weigh(ZHI_WX[ec.getMonthZhi()], 2);      // 월지(계절)에 무게를 더
    weigh(ZHI_WX[ec.getDayZhi()], 1.2);
    if (!hourUnknown) weigh(ZHI_WX[ec.getTimeZhi()], 1);
    var ratio = tot ? sup / tot : 0;
    var strength = ratio >= 0.52 ? '신강' : ratio <= 0.38 ? '신약' : '중화';
    var strengthHanja = strength === '신강' ? '身强' : strength === '신약' ? '身弱' : '中和';

    var favMap = {};
    var favLabel;
    if (strength === '신강') {
      favMap[GENERATES[dayEl]] = 1;            // 식상
      favMap[CONTROLS[dayEl]] = 1;             // 재성
      favMap[elControlling(dayEl)] = 1;        // 관성
      favLabel = '일간이 이미 넉넉하니, 내 힘을 덜어 내고 다스리는 기운(식상·재성·관성)이 벗이 되오.';
    } else if (strength === '신약') {
      favMap[dayEl] = 1;                       // 비겁
      favMap[elGenerating(dayEl)] = 1;         // 인성
      favLabel = '일간이 아직 여리니, 나를 낳아 주고 함께해 주는 기운(인성·비겁)이 벗이 되오.';
    } else {
      var minC = Math.min(wxCount['목'], wxCount['화'], wxCount['토'], wxCount['금'], wxCount['수']);
      WX.forEach(function (el) { if (wxCount[el] === minC) favMap[el] = 1; });
      favLabel = '팔자가 고르게 놓였으니, 모자란 기운(' + WX.filter(function (el) { return favMap[el]; }).map(elLabel).join('·') + ')을 보태 주는 것이 벗이 되오.';
    }
    var mEl = ZHI_WX[monthZhi];
    var seasonNote;
    if (mEl === dayEl) seasonNote = '태어난 달이 같은 기운이라 뿌리가 깊은 편이오';
    else if (GENERATES[mEl] === dayEl) seasonNote = '태어난 달이 나를 낳아 주니 뿌리가 든든하오';
    else if (GENERATES[dayEl] === mEl) seasonNote = '태어난 달이 내가 낳아 주는 기운이라 기운이 밖으로 흐르오';
    else if (CONTROLS[dayEl] === mEl) seasonNote = '태어난 달이 내가 다스리는 기운이라 재물을 쫓아 힘을 쓰오';
    else seasonNote = '태어난 달이 나를 누르는 기운이라 기운이 아직 여리오';

    /* ---- 만세력 대운: EightChar.getYun(gender) → getDaYun(10) ---- */
    var genderNum = o.gender === 'm' ? 1 : 0;
    var yun = ec.getYun(genderNum);
    var forward = yun.isForward();
    var startSolar = yun.getStartSolar();
    var raw = yun.getDaYun(10);
    var pre = raw && raw[0] ? {
      startYear: raw[0].getStartYear(), endYear: raw[0].getEndYear(),
      startAge: raw[0].getStartAge(), endAge: raw[0].getEndAge()
    } : null;
    var items = [];
    for (var i = 1; i < raw.length && items.length < 9; i++) {
      var gz = raw[i].getGanZhi();
      if (!gz) continue;
      items.push(buildItem(raw[i], dayGan, favMap));
    }

    var today = F.kstToday();
    var curYear = today.y;
    var currentIndex = -1;
    for (var k = 0; k < items.length; k++) {
      if (curYear >= items[k].startYear && curYear <= items[k].endYear) { currentIndex = k; break; }
    }

    var yunInfo = {
      forward: forward,
      startYear: yun.getStartYear(), startMonth: yun.getStartMonth(), startDay: yun.getStartDay(), startHour: yun.getStartHour(),
      startSolar: { y: startSolar.getYear(), m: startSolar.getMonth(), d: startSolar.getDay() },
      startAge: items.length ? items[0].startAge : (pre ? pre.endAge + 1 : 1),
      firstGz: items.length ? items[0].gz : '', firstKo: items.length ? items[0].ko : '',
      monthGz: monthGz, monthKo: monthKo, yearGan: yearGan, yearYang: isYang(yearGan),
      gender: o.gender, pre: pre,
      dirKo: forward ? '순행(順行)' : '역행(逆行)',
      ruleText: (isYang(yearGan) ? '양(陽)' : '음(陰)') + '의 해 ' + yearGan + '(' + (isYang(yearGan) ? '양간' : '음간') + ') · ' +
        (o.gender === 'm' ? '남자' : '여자') + ' → ' + (forward ? '순행' : '역행')
    };

    var dates = {
      solarY: solar.getYear(), solarM: solar.getMonth(), solarD: solar.getDay(),
      lunarY: lunar.getYear(), lunarM: Math.abs(lunar.getMonth()), lunarD: lunar.getDay(), lunarLeap: lunar.getMonth() < 0
    };
    var weekday = DAY_KO[new Date(dates.solarY, dates.solarM - 1, dates.solarD).getDay()];
    var timeZhi = hourUnknown ? null : ec.getTimeZhi();

    var res = {
      o: o, hourUnknown: hourUnknown,
      pillars: pillars, wxCount: wxCount, chars: chars,
      maxN: maxN, minN: minN, wxStrong: wxStrong, wxWeak: wxWeak, wxMissing: wxMissing,
      dayGan: dayGan, dayEl: dayEl, dayKo: GAN_KO[dayGan], dayTag: GAN_TAG[dayGan],
      yearGan: yearGan, monthGz: monthGz,
      yearZhi: ec.getYearZhi(), monthZhi: monthZhi, dayZhi: ec.getDayZhi(), timeZhi: timeZhi,
      zodiac: SHENGXIAO[ec.getYearZhi()],
      dates: dates, weekday: weekday,
      hourLabel: hourUnknown ? null : (o.hour + '시 (' + ZHI_KO[timeZhi] + '시)'),
      strength: strength, strengthHanja: strengthHanja, strengthRatio: ratio,
      seasonNote: seasonNote, favMap: favMap, favLabel: favLabel,
      yun: yunInfo, items: items, currentIndex: currentIndex, currentYear: curYear, todayLabel: today.label
    };
    res.balanceNote = balanceNote(res);
    res.life = buildLife(res);
    res.closing = buildClosing(res);
    return res;
  }

  function balanceNote(res) {
    var c = res.wxCount;
    var parts = WX.map(function (el) { return el + ' ' + c[el]; }).join(' · ');
    var out = parts + '. ';
    if (res.wxMissing.length) out += '팔자에 ' + res.wxMissing.map(elLabel).join('·') + ' 기운이 아예 없어, ' + (res.strength === '신강' ? '대운에서 그 기운이 들어올 때 균형이 맞아 들어오오.' : '그 기운을 보태 주는 때가 힘이 되오.');
    else out += res.wxStrong.map(elLabel).join('·') + ' 기운이 가장 넉넉하고 ' + res.wxWeak.map(elLabel).join('·') + ' 기운이 가장 귀하오.';
    if (res.hourUnknown) out += ' (태어난 시각을 몰라 여섯 글자로 헤아렸고, 대운 시작 나이는 정오 기준으로 계산했소.)';
    return out;
  }

  /* ---- 평생흐름: 실제 대운 오행과 간이 용신 밸런스로 네 시기 요약 ---- */
  function buildLife(res) {
    var its = res.items;
    var out = [];
    PERIODS.forEach(function (p) {
      var from = Math.min(p.from, its.length - 1);
      var to = Math.min(p.to, its.length - 1);
      var sub = its.slice(from, to + 1);
      if (!sub.length) return;
      var ages = sub[0].startAge + '~' + sub[sub.length - 1].endAge;
      var years = sub[0].startYear + '~' + sub[sub.length - 1].endYear;
      var gzText = sub.map(function (it) { return it.gz; }).join('·');
      var koText = sub.map(function (it) { return it.ko; }).join('·');

      var eCount = {};
      sub.forEach(function (it) { eCount[it.ganEl] = (eCount[it.ganEl] || 0) + 1; eCount[it.zhiEl] = (eCount[it.zhiEl] || 0) + 1; });
      var els = Object.keys(eCount).sort(function (a, b) { return eCount[b] - eCount[a]; });
      var elsText = els.map(elLabel).join('·');

      var gCount = {};
      sub.forEach(function (it) {
        gCount[it.ssGroup] = (gCount[it.ssGroup] || 0) + 1;
        gCount[it.ssZhiGroup] = (gCount[it.ssZhiGroup] || 0) + 1;
      });
      var groups = Object.keys(gCount).sort(function (a, b) { return gCount[b] - gCount[a]; });
      var topText = groups.slice(0, 2).map(function (g) { return GROUP_PHRASE[g]; }).join(' · ');

      var hits = 0, total = 0;
      sub.forEach(function (it) { total += 2; if (res.favMap[it.ganEl]) hits++; if (res.favMap[it.zhiEl]) hits++; });
      var hitRatio = total ? hits / total : 0;
      var verdict, cardShort;
      if (hitRatio >= 0.6) { verdict = '벗이 되는 기운이 넉넉하여 매사에 힘이 실리오'; cardShort = '힘이 실리는 때'; }
      else if (hitRatio >= 0.35) { verdict = '벗이 되는 기운과 눌러야 할 기운이 고르게 오가오'; cardShort = '고른 흐름의 때'; }
      else { verdict = '다스려야 할 기운이 많아 애쓰는 만큼 값이 남오'; cardShort = '애써 여무는 때'; }

      out.push({
        name: p.name, title: p.title, ages: ages, years: years, gz: gzText, ko: koText, els: elsText,
        topText: topText, hitRatio: hitRatio, verdict: verdict, cardShort: cardShort,
        body: ages + '세, ' + gzText + '(' + koText + ')의 대운이 이어지오. ' + elsText + '의 기운이 흐르며 ' + topText + '의 결이 가장 짙으니, ' + verdict + '. ' + p.advice
      });
    });
    return out;
  }

  function buildClosing(res) {
    var ci = res.currentIndex;
    if (ci >= 0) {
      var c = res.items[ci];
      var tail = c.favor === 'good' ? '힘이 실리는 때이니 두려워 말고 나아가시오.'
        : c.favor === 'mid' ? '오르내림이 고른 때이니 한 걸음씩 박자를 맞추시오.'
        : '무거운 짐이 지워지는 때이니 몸과 마음을 아끼며 버티시오.';
      return '지금은 ' + c.gz + '(' + c.ko + ') ' + c.ssGanKo + '의 대운을 지나고 있소. ' + tail + ' 다음 문 앞에서는 겁내지 마시오.';
    }
    if (res.items.length && res.currentYear < res.items[0].startYear) {
      var f = res.items[0];
      return '아직 첫 대운이 문 앞에 있소. ' + f.startYear + '년부터 ' + f.gz + '(' + f.ko + ')의 대운이 들어오니, 그때까지 몸과 마음을 고이 길러 두시오.';
    }
    return '대운의 긴 흐름을 다 지나왔소. 쌓아 둔 것을 곁의 사람과 나누며 하루하루를 고이 보내시오.';
  }

  /* ============================================================
     URL 쿼리
     ============================================================ */
  function buildQuery(o) {
    var p = new URLSearchParams();
    p.set('b', o.y + '-' + pad2(o.m) + '-' + pad2(o.d));
    p.set('g', o.gender);
    if (o.calendar === 'lunar') { p.set('c', 'lunar'); if (o.leap) p.set('l', '1'); }
    if (o.hour !== null && o.hour !== undefined) p.set('h', String(o.hour));
    if (o.name) p.set('n', o.name);
    return p.toString();
  }
  function readQuery() {
    var p = new URLSearchParams(location.search);
    var b = F.parseDateStr(p.get('b'));
    if (!b) return null;
    var g = p.get('g');
    if (g !== 'm' && g !== 'f') return null;
    var nv = (p.get('n') || '').trim().slice(0, 16);
    if (!nv) return null;
    var o = {
      calendar: p.get('c') === 'lunar' ? 'lunar' : 'solar', leap: p.get('l') === '1',
      y: b.y, m: b.m, d: b.d, hour: null, gender: g, name: nv
    };
    var hv = p.get('h');
    if (hv !== null && /^\d{1,2}$/.test(hv)) {
      var h = parseInt(hv, 10);
      if (h >= 0 && h <= 23) o.hour = h;
    }
    return o;
  }

  /* ============================================================
     결과 HTML
     ============================================================ */
  function pillarHtml(p, idx) {
    if (p.unknown) {
      return '<div class="pillar pillar--unknown reveal" style="--i:' + idx + '" role="group" aria-label="시주 모름">' +
        '<span class="pillar__label">시주</span>' +
        '<div class="glyph glyph--unknown"><span>모름</span></div>' +
        '</div>';
    }
    var se = p.ganEl, ze = p.zhiEl;
    var isDay = p.key === 'day';
    var aria = p.label + ' ' + p.gan + p.zhi + ' ' + p.ko + ' (천간 ' + se + ', 지지 ' + ze + ')' + (isDay ? ', 일간 ' + GAN_KO[p.gan] + se + ' 나' : '');
    return '<div class="pillar de-pillar' + (isDay ? ' pillar--day' : '') + ' reveal" style="--i:' + idx + '" role="group" aria-label="' + esc(aria) + '">' +
      '<span class="pillar__label">' + p.label + '</span>' +
      '<div class="glyph glyph--stem" style="--wx:' + WX_COLOR[se] + '">' +
        '<span class="glyph__char">' + p.gan + '</span>' +
        '<span class="glyph__tag">' + se + ' ' + WX_HANJA[se] + '</span>' +
        (isDay ? '<span class="glyph__me">나</span>' : '') +
      '</div>' +
      '<div class="glyph glyph--branch" style="--wx:' + WX_COLOR[ze] + '">' +
        '<span class="glyph__char">' + p.zhi + '</span>' +
        '<span class="glyph__tag">' + ze + ' ' + WX_HANJA[ze] + '</span>' +
      '</div>' +
      '<p class="de-pillar__ko">' + esc(p.ko) + '</p>' +
      '</div>';
  }

  function wxRowsHtml(res) {
    return WX.map(function (el, i) {
      var n = res.wxCount[el];
      var w = Math.round((n / res.chars) * 100);
      var isFav = !!res.favMap[el];
      return '<div class="wx-row" style="--wx:' + WX_COLOR[el] + '">' +
        '<div class="wx-row__name">' + el + '<span>' + WX_HANJA[el] + '</span></div>' +
        '<div class="wx-row__track" role="img" aria-label="' + el + ' ' + n + '개' + (isFav ? ', 벗이 되는 기운' : '') + '"><div class="wx-row__fill" style="--w:' + w + '%;--i:' + i + '"></div></div>' +
        '<div class="wx-row__count">' + n + '<span>개</span></div>' +
      '</div>';
    }).join('');
  }

  function detailHtml(it) {
    var s = SS[it.ssGan] || SS['比肩'];
    var s2 = SS[it.ssZhi] || SS['比肩'];
    return '<p class="de-detail__lead">천간 ' + esc(it.gan + '(' + it.ganEl + ')') + josa(it.ganEl, '는', '은') + ' ' + esc(s.ko + '(' + s.hanja + '), ') +
        '지지 ' + esc(it.zhi + '(' + it.zhiEl + ')') + josa(it.zhiEl, '는', '은') + ' ' + esc(s2.ko + '(' + s2.hanja + ')') + josa(s2.ko, '로', '으로') + ' 들어오는 대운이오. ' +
        esc(FAV_LINE[it.favor]) + '</p>' +
      '<dl class="de-detail__list">' +
        '<div><dt>재물</dt><dd>' + esc(s.money) + '</dd></div>' +
        '<div><dt>일</dt><dd>' + esc(s.work) + '</dd></div>' +
        '<div><dt>인연</dt><dd>' + esc(s.love) + '</dd></div>' +
        '<div><dt>조심</dt><dd>' + esc(s.warn) + '</dd></div>' +
      '</dl>' +
      '<p class="de-detail__zhi"><b>지지의 결</b> ' + esc(ZHI_LINE[it.ssZhiGroup] || '') + '</p>';
  }

  function daeunCardHtml(it, idx, isCurrent) {
    var id = 'de-d-' + it.index, hid = 'de-h-' + it.index;
    return '<article class="de-daeun reveal' + (isCurrent ? ' is-current is-open' : '') + '" style="--i:' + Math.min(6 + idx, 9) + '" data-index="' + it.index + '">' +
      '<button type="button" class="de-daeun__head" id="' + hid + '" aria-expanded="' + (isCurrent ? 'true' : 'false') + '" aria-controls="' + id + '">' +
        '<span class="de-daeun__top">' +
          '<span class="de-daeun__age">' + it.startAge + '~' + it.endAge + '세<small>' + it.startYear + '~' + it.endYear + '</small></span>' +
          '<span class="de-daeun__gz">' + it.gz + '<small>' + it.ko + '</small></span>' +
        '</span>' +
        '<span class="de-daeun__mid">' +
          (isCurrent ? '<span class="de-daeun__badge">지금 지나고 있는 대운</span>' : '') +
          '<span class="de-daeun__kw">' + esc(it.kw) + '</span>' +
          '<span class="de-daeun__ten">' + esc(it.ssGanKo + ' · ' + it.ssZhiKo) + '</span>' +
          '<span class="de-daeun__favor de-daeun__favor--' + it.favor + '">' + esc(it.favLabel) + '</span>' +
        '</span>' +
        '<span class="de-daeun__more" aria-hidden="true"><span></span><i>▾</i></span>' +
      '</button>' +
      '<div class="de-daeun__detail" id="' + id + '"' + (isCurrent ? '' : ' hidden') + '>' + detailHtml(it) + '</div>' +
    '</article>';
  }

  /* 결과값별 쿠팡 소품 키 — 부족한 오행 → 가장 약한 오행 → 기본 '목' */
  function affKey(res) {
    if (res.wxMissing && res.wxMissing.length) return res.wxMissing[0];
    if (res.wxWeak && res.wxWeak.length) return res.wxWeak[0];
    return '목';
  }

  function buildResultHtml(res, o) {
    var d = res.dates;
    var name = (o.name || '').trim();
    var lunarStr = '음력 ' + d.lunarY + '년 ' + (d.lunarLeap ? '윤' : '') + d.lunarM + '월 ' + d.lunarD + '일';
    var solarStr = '양력 ' + d.solarY + '년 ' + d.solarM + '월 ' + d.solarD + '일 (' + res.weekday + ')';
    var bits = [res.hourLabel ? res.hourLabel : '시간 모름', o.gender === 'm' ? '남' : '여'];
    var mainDate, subDate;
    if (o.calendar === 'lunar') {
      mainDate = lunarStr + ' · ' + bits.join(' · ');
      subDate = solarStr + ' · 띠 ' + res.zodiac + ' (' + res.yearZhi + ')';
    } else {
      mainDate = solarStr + ' · ' + bits.join(' · ');
      subDate = lunarStr + ' · 띠 ' + res.zodiac + ' (' + res.yearZhi + ')';
    }
    var ilganName = res.dayKo + res.dayEl + '(' + res.dayGan + WX_HANJA[res.dayEl] + ')';
    var y = res.yun;
    var afterText = '태어나고 ' + y.startYear + '년 ' + y.startMonth + '개월 ' + y.startDay + '일' + (y.startHour ? ' ' + y.startHour + '시간' : '') + ' 뒤, ' +
      y.startSolar.y + '년 ' + y.startSolar.m + '월 ' + y.startSolar.d + '일에 첫 대운이 들어오오.';
    var ruleExplain = '월주 ' + y.monthGz + '(' + y.monthKo + ')에서 ' + (y.forward ? '다음 간지로' : '앞 간지로 거슬러') +
      ' 열 해마다 한 칸씩 흐르오. 대운이 시작되는 나이는 태어난 때로부터 절기까지의 날수를 사흘로 나누어 셈하오.';
    var preText = (y.pre && y.pre.endAge >= 1) ? ('첫 대운 전 ' + y.pre.startAge + '~' + y.pre.endAge + '세는 유년(童限)으로 따로 세지 않았소.') : '';

    var itemsHtml = res.items.map(function (it, i) { return daeunCardHtml(it, i, i === res.currentIndex); }).join('');

    var lifeHtml = res.life.map(function (p, i) {
      return '<article class="de-life__item reveal" style="--i:8" aria-label="' + esc(p.name + ' ' + p.ages + '세 ' + p.gz) + '">' +
        '<header class="de-life__head">' +
          '<span class="de-life__badge">' + esc(p.name) + '</span>' +
          '<h4>' + esc(p.title) + '</h4>' +
        '</header>' +
        '<p class="de-life__meta">' + esc(p.ages + '세 · ' + p.years + ' · ' + p.gz + '(' + p.ko + ')') + '</p>' +
        '<p class="de-life__body">' + esc(p.body) + '</p>' +
      '</article>';
    }).join('');

    var currentNote = res.currentIndex >= 0
      ? '오늘(' + res.todayLabel + ') 기준 지금은 <b>' + esc(res.items[res.currentIndex].gz + '(' + res.items[res.currentIndex].ko + ') · ' + res.items[res.currentIndex].startAge + '~' + res.items[res.currentIndex].endAge + '세') + '</b> 대운을 지나고 있소. 금빛 카드를 눌러 열 해의 결을 살펴보시오.'
      : (res.items.length && res.currentYear < res.items[0].startYear
        ? '오늘(' + res.todayLabel + ') 기준 아직 첫 대운 전이오. 첫 대운은 ' + res.items[0].startYear + '년부터 시작하오.'
        : '오늘(' + res.todayLabel + ') 기준 표에 담긴 대운을 모두 지나온 뒤요.');

    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">사주 한 장 · 10년 대운</p>' +
          '<span class="result__theme">10년 대운 · 평생흐름</span>' +
          (name ? '<p class="result__who">' + esc(name) + ' 님의 대운</p>' : '') +
          '<p class="result__date">' + esc(mainDate) + '</p>' +
          '<p class="result__conv">' + esc(subDate) + '</p>' +
        '</header>' +
        '<div class="pillars" role="group" aria-label="사주 네 기둥: 연주, 월주, 일주, 시주">' + res.pillars.map(pillarHtml).join('') + '</div>' +
        '<p class="result__ilgan reveal" style="--i:5">일간 <b>' + ilganName + '</b> <span>— ' + esc(res.dayTag) + '</span></p>' +

        '<h3 class="sec-title reveal" style="--i:5">오행의 분포<small>五行</small></h3>' +
        '<div class="wx-list">' + wxRowsHtml(res) + '</div>' +
        '<p class="ny-balance reveal" style="--i:5">' + esc(res.balanceNote) + '</p>' +

        '<h3 class="sec-title reveal" style="--i:6">대운의 문<small>起運</small></h3>' +
        '<div class="de-yun reveal" style="--i:6">' +
          '<div class="de-yun__main">' +
            '<span class="de-yun__label">대운 시작</span>' +
            '<b class="de-yun__age">기운 나이 ' + y.startAge + '세</b>' +
            '<span class="de-yun__when">' + y.startSolar.y + '년 ' + y.startSolar.m + '월 ' + y.startSolar.d + '일부터</span>' +
          '</div>' +
          '<p class="de-yun__after">' + esc(afterText) + '</p>' +
          '<div class="de-yun__dir">' +
            '<span class="de-yun__dirbadge' + (y.forward ? ' is-forward' : ' is-reverse') + '">' + esc(y.dirKo) + '</span>' +
            '<span class="de-yun__rule">' + esc(y.ruleText) + '</span>' +
          '</div>' +
          '<p class="de-yun__explain">' + esc(ruleExplain) + '</p>' +
          (preText ? '<p class="de-yun__pre">' + esc(preText) + '</p>' : '') +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:7">일간과 기운의 균형<small>用神 추정</small></h3>' +
        '<div class="de-balance reveal" style="--i:7">' +
          '<p class="de-balance__grade"><b>' + esc(res.strength + '(' + res.strengthHanja + ')') + '</b> — 일간 ' + esc(res.dayKo + res.dayEl) + josa(res.dayEl, '가', '이') + ' ' + esc(res.seasonNote) + '.</p>' +
          '<p>' + esc(res.favLabel) + ' 대운마다 이 벗이 되는 기운이 몇 개 들어오는지로 <b>힘을 주는 대운 · 고른 대운 · 다스릴 대운</b>을 나누었소.</p>' +
          '<p class="de-balance__note">신강·신약과 용신은 팔자의 무게를 간단히 헤아린 추정이오. 정통 용신론과는 다를 수 있으니 오락·참고로만 보시오.</p>' +
        '</div>' +
        (window.SAJU_AFF ? window.SAJU_AFF.html('daeun', affKey(res)) : '') +

        '<h3 class="sec-title reveal" style="--i:7">10년 대운<small>大運</small></h3>' +
        '<p class="ny-note reveal" style="--i:7">' + currentNote + '</p>' +
        '<p class="ny-note reveal" style="--i:7">열 해마다 간지가 한 칸씩 바뀌오. 카드를 누르면 그 열 해의 재물·일·인연과 조심할 점이 펼쳐지오.</p>' +
        '<div class="de-timeline" id="de-timeline">' + itemsHtml + '</div>' +

        '<h3 class="sec-title reveal" style="--i:8">평생흐름<small>一生</small></h3>' +
        '<p class="ny-note reveal" style="--i:8">실제 대운의 오행과 일간·용신 밸런스를 견주어 초년·청년·중년·말년 네 시기로 나눠 보았소. 추정이 섞인 오락·참고용 풀이요.</p>' +
        '<div class="de-life">' + lifeHtml + '</div>' +

        '<div class="ny-closing reveal" style="--i:9">' +
          '<span class="ny-closing__lady" aria-hidden="true"><span class="mascot mascot--ny-closing"></span></span>' +
          '<div class="ny-closing__bubble">' +
            '<p class="ny-closing__name">달이 한마디</p>' +
            '<p>' + esc(res.closing) + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="result__actions reveal" style="--i:9">' +
          '<button class="btn btn--primary btn--sm" type="button" id="de-btn-copy">결과 링크 복사</button>' +
          '<button class="btn btn--gold btn--sm" type="button" id="de-btn-card">대운 카드 저장</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:9">' +
          '<button class="btn btn--ghost btn--sm" type="button" id="de-btn-again">다시 보기</button>' +
          '<a class="btn btn--ghost btn--sm" href="index.html">홈으로</a>' +
        '</div>' +
        (window.SajuFunnel ? window.SajuFunnel.html('daeun') : '') +
        '<p class="ny-disclaimer reveal" style="--i:9">이 풀이는 오락·참고용이오. 대운 계산은 lunar-javascript 만세력 값을 쓰되, 풀이 문장과 용신 추정은 창작한 참고용이며 의료·법률·투자 같은 중요한 결정의 근거로 삼지 마시오.</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
  }

  /* ============================================================
     1080×1350 대운 요약 카드 (순수 canvas)
     ============================================================ */
  function drawElementPill(g, cx, cy, el) {
    var txt = el + ' ' + WX_HANJA[el];
    g.font = '800 20px ' + F.FONT_SANS;
    var w = g.measureText(txt).width + 20;
    F.rr(g, cx - w / 2, cy - 14, w, 28, 14);
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.fill();
    g.lineWidth = 1.6;
    g.strokeStyle = WX_COLOR[el];
    g.stroke();
    g.fillStyle = WX_COLOR[el];
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, cx, cy + 1);
  }

  function renderCard(res, o) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var name = (o.name || '').trim();

    F.drawNightSky(g, W, H, { seed: F.seedFrom('daeun-card|' + o.y + '-' + o.m + '-' + o.d + '|' + o.gender), horizon: 310 });

    var px = 60, py = 300, pw = 960, ph = 962; // 300 .. 1262
    F.drawHanjiPanel(g, px, py, pw, ph);
    var cx = px + pw / 2;

    // 제목 띠
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 28px ' + F.FONT_SANS;
    var pillText = '10년 대운 · 평생흐름';
    var pillW = g.measureText(pillText).width + 58;
    F.rr(g, cx - pillW / 2, py + 26, pillW, 48, 24);
    g.fillStyle = '#b93a2b'; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pillText, cx, py + 51);

    // 이름 · 생년 정보
    g.fillStyle = '#a97f34';
    g.font = '700 38px ' + F.FONT_SERIF;
    g.fillText(name ? name + ' 님의 10년 대운' : '달 아래, 10년 대운', cx, py + 112);

    var d = res.dates;
    var dateLine = (o.calendar === 'lunar'
      ? '음력 ' + d.lunarY + '·' + (d.lunarLeap ? '윤' : '') + d.lunarM + '·' + d.lunarD
      : '양력 ' + d.solarY + '·' + d.solarM + '·' + d.solarD + ' (' + res.weekday + ')')
      + (res.hourLabel ? ' · ' + res.hourLabel : ' · 시간 모름')
      + ' · ' + (o.gender === 'm' ? '남' : '여');
    g.fillStyle = '#43392a';
    g.font = '600 23px ' + F.FONT_SANS;
    g.fillText(F.fitText(g, dateLine, pw - 120), cx, py + 150);

    // 네 기둥 (작은 타일 4개)
    var tileW = 186, tileGap = 14, tileH = 156;
    var tilesX0 = px + (pw - (tileW * 4 + tileGap * 3)) / 2;
    var tileY = py + 180;
    res.pillars.forEach(function (p, idx) {
      var tx = tilesX0 + idx * (tileW + tileGap);
      var tcx = tx + tileW / 2;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#a97f34';
      g.font = '700 21px ' + F.FONT_SERIF;
      g.fillText(p.label, tcx, tileY + 16);
      F.rr(g, tx, tileY, tileW, tileH, 16);
      g.fillStyle = idx === 2 ? '#fffbf2' : 'rgba(255,253,246,0.72)';
      g.fill();
      g.lineWidth = idx === 2 ? 3.5 : 2;
      g.strokeStyle = idx === 2 ? '#a97f34' : 'rgba(120,95,45,0.35)';
      g.stroke();
      if (p.unknown) {
        g.fillStyle = 'rgba(106,92,68,0.75)';
        g.font = '700 26px ' + F.FONT_SANS;
        g.fillText('모름', tcx, tileY + 92);
        return;
      }
      g.fillStyle = WX_COLOR[p.ganEl];
      g.font = '700 46px ' + F.FONT_SERIF;
      g.fillText(p.gan, tcx, tileY + 50);
      g.fillStyle = WX_COLOR[p.zhiEl];
      g.fillText(p.zhi, tcx, tileY + 96);
      g.fillStyle = '#43392a';
      g.font = '700 19px ' + F.FONT_SANS;
      g.fillText(p.ko + '  ' + p.ganEl + '·' + p.zhiEl, tcx, tileY + 134);
    });

    // 대운 시작 · 순행/역행
    var y = res.yun;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#a97f34';
    g.font = '800 25px ' + F.FONT_SERIF;
    g.fillText('대운 시작 기운 나이 ' + y.startAge + '세 (' + y.startSolar.y + '년)  ·  ' + y.dirKo, cx, py + 368);

    // 십신/용신 요약 한 줄
    g.fillStyle = '#43392a';
    g.font = '600 21px ' + F.FONT_SANS;
    g.fillText(F.fitText(g, '일간 ' + res.dayKo + res.dayEl + ' · ' + res.strength + ' 추정 · ' + y.ruleText, pw - 120), cx, py + 400);

    // 10년 대운 3×3 타일
    var tw = 292, th = 112, tgap = 14;
    var gx0 = px + (pw - (tw * 3 + tgap * 2)) / 2;
    var gy0 = py + 422;
    res.items.forEach(function (it, i) {
      var col = i % 3, row = Math.floor(i / 3);
      var tx = gx0 + col * (tw + tgap), ty = gy0 + row * (th + tgap);
      var cur = i === res.currentIndex;
      F.rr(g, tx, ty, tw, th, 14);
      if (cur) {
        var cg = g.createLinearGradient(0, ty, 0, ty + th);
        cg.addColorStop(0, '#fff3cf'); cg.addColorStop(1, '#eccf88');
        g.fillStyle = cg;
      } else {
        g.fillStyle = 'rgba(255,253,246,0.76)';
      }
      g.fill();
      g.lineWidth = cur ? 4 : 2;
      g.strokeStyle = cur ? '#a97f34' : 'rgba(120,95,45,0.32)';
      g.stroke();

      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = '#2a2113';
      g.font = '800 25px ' + F.FONT_SANS;
      g.fillText(it.startAge + '~' + it.endAge + '세', tx + 16, ty + 27);
      g.fillStyle = '#6a5c44';
      g.font = '600 17px ' + F.FONT_SANS;
      g.fillText(it.startYear + '~' + it.endYear, tx + 16, ty + 54);

      g.textAlign = 'right';
      g.fillStyle = cur ? '#8a2c1f' : '#b93a2b';
      g.font = '800 34px ' + F.FONT_SERIF;
      g.fillText(it.gz, tx + tw - 16, ty + 30);
      g.fillStyle = '#a97f34';
      g.font = '700 19px ' + F.FONT_SANS;
      g.fillText(it.ko + ' · ' + it.ssGanKo, tx + tw - 16, ty + 57);

      g.textAlign = 'left';
      g.fillStyle = cur ? '#7a3b12' : '#6a5c44';
      g.font = '700 18px ' + F.FONT_SANS;
      g.fillText(F.fitText(g, it.kw + ' · ' + it.favLabel, tw - 30), tx + 16, ty + 86);

      if (cur) {
        var bt = '지금';
        g.font = '800 17px ' + F.FONT_SANS;
        var btw = g.measureText(bt).width + 18;
        F.rr(g, tx + tw - btw - 10, ty + th - 26, btw, 22, 11);
        g.fillStyle = '#b93a2b'; g.fill();
        g.fillStyle = '#fff'; g.textAlign = 'center';
        g.fillText(bt, tx + tw - btw / 2 - 10, ty + th - 14);
      }
    });

    // 평생흐름 2×2 요약
    var ly0 = gy0 + 3 * th + 2 * tgap + 18; // ~ py+422+336+28+18 = py+804
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = '#b93a2b';
    g.font = '800 21px ' + F.FONT_SANS;
    g.fillText('평생흐름', px + 84, ly0 + 6);
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(px + 168, ly0 + 6); g.lineTo(px + pw - 84, ly0 + 6); g.stroke();

    res.life.forEach(function (p, i) {
      var col = i % 2, row = Math.floor(i / 2);
      var lx = px + 84 + col * (pw - 168) / 2;
      var lyy = ly0 + 34 + row * 48;
      g.textAlign = 'left';
      g.fillStyle = '#2a2113';
      g.font = '800 22px ' + F.FONT_SERIF;
      g.fillText(p.name + ' ' + p.ages + '세', lx, lyy);
      var w1 = g.measureText(p.name + ' ' + p.ages + '세').width;
      g.fillStyle = '#6a5c44';
      g.font = '600 17px ' + F.FONT_SANS;
      g.fillText(F.fitText(g, ' ' + p.gz + ' · ' + p.cardShort, (pw - 168) / 2 - w1 - 4), lx + w1, lyy + 1);
    });

    // 날짜 꼬리표
    g.textAlign = 'center';
    g.fillStyle = '#6a5c44';
    g.font = '600 17px ' + F.FONT_SANS;
    g.fillText('오늘(' + res.todayLabel + ') 기준 · 순행/역행과 10년 간지는 만세력 계산값, 풀이는 오락·참고용', cx, py + 930);

    // 구분선 하나 (패널 여백 확인용으로 얇게)
    F.drawFooter(g, W, '/daeun.html');
    return cv;
  }

  /* ============================================================
     화면 동작
     ============================================================ */
  var state = { res: null, o: null, shareUrl: '' };

  function showErr(msg) {
    var el = document.getElementById('de-form-error');
    if (!el) return;
    if (msg) { el.textContent = msg; el.hidden = false; } else { el.textContent = ''; el.hidden = true; }
  }

  function buildHourSelect() {
    var sel = document.getElementById('de-hour');
    if (!sel) return;
    var html = '<option value="">시간 모름 · 시주 빼고 보기</option>';
    for (var h = 0; h < 24; h++) {
      var z = ZHI_ORDER[Math.floor(((h + 1) % 24) / 2)];
      html += '<option value="' + h + '">' + h + '시 (' + ZHI_KO[z] + '시)</option>';
    }
    sel.innerHTML = html;
  }
  function buildLunarSelects() {
    var ySel = document.getElementById('de-lunar-y'), mSel = document.getElementById('de-lunar-m'), dSel = document.getElementById('de-lunar-d');
    if (!ySel) return;
    var yh = '', mh = '', dh = '';
    for (var y = 1900; y <= 2100; y++) yh += '<option value="' + y + '"' + (y === 1999 ? ' selected' : '') + '>' + y + '</option>';
    for (var m = 1; m <= 12; m++) mh += '<option value="' + m + '">' + m + '</option>';
    for (var d = 1; d <= 30; d++) dh += '<option value="' + d + '">' + d + '</option>';
    ySel.innerHTML = yh; mSel.innerHTML = mh; dSel.innerHTML = dh;
  }
  function setCalendarUI(cal) {
    var sf = document.getElementById('de-field-solar'), lf = document.getElementById('de-field-lunar');
    if (!sf || !lf) return;
    sf.hidden = cal !== 'solar';
    lf.hidden = cal !== 'lunar';
  }

  function readForm() {
    var calEl = document.querySelector('input[name="de-calendar"]:checked');
    var cal = calEl ? calEl.value : 'solar';
    var gEl = document.querySelector('input[name="de-gender"]:checked');
    var gender = gEl ? gEl.value : '';
    var name = (document.getElementById('de-name').value || '').trim().slice(0, 16);
    var hv = document.getElementById('de-hour').value;
    var hour = hv === '' ? null : parseInt(hv, 10);
    var o = { calendar: cal, gender: gender, name: name, hour: hour, leap: false, y: 0, m: 0, d: 0 };
    if (cal === 'solar') {
      var p = F.parseDateStr(document.getElementById('de-birth-solar').value);
      if (!p) return { error: '태어난 날(양력)을 골라 주세요.' };
      o.y = p.y; o.m = p.m; o.d = p.d;
    } else {
      o.y = parseInt(document.getElementById('de-lunar-y').value, 10);
      o.m = parseInt(document.getElementById('de-lunar-m').value, 10);
      o.d = parseInt(document.getElementById('de-lunar-d').value, 10);
      o.leap = !!document.getElementById('de-lunar-leap').checked;
    }
    return o;
  }

  function toggleCard(article, open) {
    if (!article) return;
    var btn = article.querySelector('.de-daeun__head');
    var detail = article.querySelector('.de-daeun__detail');
    if (!btn || !detail) return;
    var willOpen = (typeof open === 'boolean') ? open : !article.classList.contains('is-open');
    article.classList.toggle('is-open', willOpen);
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    detail.hidden = !willOpen;
  }

  function bindTimeline(root) {
    var tl = root.querySelector('#de-timeline');
    if (!tl) return;
    var cards = tl.querySelectorAll('.de-daeun');
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        var btn = card.querySelector('.de-daeun__head');
        if (!btn) return;
        btn.addEventListener('click', function () {
          var willOpen = !card.classList.contains('is-open');
          toggleCard(card, willOpen);
          if (willOpen) {
            var it = state.res && state.res.items ? state.res.items.filter(function (x) { return String(x.index) === card.getAttribute('data-index'); })[0] : null;
            if (it) {
              F.markTalk(it.line);
              if (F.Bgm) F.Bgm.pluck([523.25, 659.25]);
              if (window.SajuMascot) { try { window.SajuMascot.greet(); } catch (e) {} }
            }
          }
        });
      })(cards[i]);
    }
  }

  function showResult(res, o, scroll) {
    state.res = res; state.o = o;
    state.shareUrl = location.origin + location.pathname + '?' + buildQuery(o);

    var resultEl = document.getElementById('de-result');
    resultEl.innerHTML = buildResultHtml(res, o);
    var landing = document.getElementById('de-landing');
    if (landing) landing.hidden = true;
    var section = document.getElementById('de-result-section');
    section.hidden = false;
    document.body.classList.add('has-result');

    if (window.SajuMascot) {
      var rms = resultEl.querySelectorAll('.mascot');
      for (var r = 0; r < rms.length; r++) window.SajuMascot.attach(rms[r]);
      setTimeout(function () { try { window.SajuMascot.greet(); } catch (e) {} }, 500);
    }
    resultEl.classList.remove('is-open');
    void resultEl.offsetWidth;
    resultEl.classList.add('is-open');
    F.markTalk('열 해의 문을 모두 펼쳐 보았어요. 금빛으로 빛나는 대운이 어느 문인지 살펴보세요.');
    bindTimeline(resultEl);

    var btnCopy = document.getElementById('de-btn-copy');
    var btnCard = document.getElementById('de-btn-card');
    var btnAgain = document.getElementById('de-btn-again');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      F.copyText(state.shareUrl).then(function () { F.toast('결과 링크를 복사했어요!'); })
        .catch(function () { F.toast('링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.'); });
    });
    if (btnCard) btnCard.addEventListener('click', function () {
      var cv;
      try { cv = renderCard(res, o); }
      catch (e) { F.toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
      var filename = 'saju-han-jang_daeun_' + F.dateStamp() + '.png';
      F.saveCanvas(cv, filename, '10년 대운 · 평생흐름 — 사주 한 장', '10년 대운 · 평생흐름 · 사주 한 장', btnCard);
    });
    if (btnAgain) btnAgain.addEventListener('click', function () {
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      resultEl.innerHTML = '';
      section.hidden = true;
      if (landing) landing.hidden = false;
      document.body.classList.remove('has-result');
      F.markTalk(HERO_LINE);
      try { window.scrollTo({ top: 0, behavior: F.reduceMotion() ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
      var nm = document.getElementById('de-name'); if (nm) { try { nm.focus(); } catch (e) {} }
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
    var root = document.getElementById('de-main');
    if (!root) return;

    buildHourSelect();
    buildLunarSelects();

    var cals = document.querySelectorAll('input[name="de-calendar"]');
    for (var i = 0; i < cals.length; i++) {
      cals[i].addEventListener('change', function () { setCalendarUI(this.value); });
    }
    var form = document.getElementById('de-form');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      showErr('');
      var o = readForm();
      if (o.error) { showErr(o.error); return; }
      if (!o.name) {
        showErr('성함이 어떻게 되세요? 이름은 꼭 알려주셔야 해요.');
        try { document.getElementById('de-name').focus(); } catch (e) {}
        return;
      }
      if (o.gender !== 'm' && o.gender !== 'f') {
        showErr('남녀 중 하나를 골라 주세요. 대운의 순행·역행이 성별에 따라 갈려요.');
        return;
      }
      var err = validateInput(o);
      if (err) { showErr(err); return; }
      var res;
      try { res = calc(o); } catch (e) {
        showErr('대운을 계산하지 못했어요. 날짜를 다시 확인해 주세요.');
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

  window.SajuDaeun = {
    calc: calc, validate: validateInput, buildQuery: buildQuery, readQuery: readQuery,
    renderCard: renderCard, shiShen: shiShen, SS: SS,
    getState: function () { return state; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();

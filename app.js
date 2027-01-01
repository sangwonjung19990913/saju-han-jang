/* 사주 한 장 — 앱 로직 (홈 카드 렌더 + 테마 페이지 계산/결과/카드 이미지)
   * 계산: vendor/lunar.js (lunar-javascript 1.7.9, MIT) — 완전히 브라우저 안에서만 동작
   * 서버 전송·저장·쿠키·추적 없음. 입력값은 URL 쿼리에만 담겨 공유·새로고침에 쓰인다. */
(function () {
  'use strict';

  /* ============================================================
     상수 · 매핑
     ============================================================ */
  var WX = ['목', '화', '토', '금', '수'];
  var WX_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
  var WX_COLOR = { 목: '#2f9587', 화: '#cf4b34', 토: '#b07a3c', 금: '#7e8794', 수: '#2f4f9e' };
  var GAN_WX = { 甲: '목', 乙: '목', 丙: '화', 丁: '화', 戊: '토', 己: '토', 庚: '금', 辛: '금', 壬: '수', 癸: '수' };
  var ZHI_WX = { 子: '수', 丑: '토', 寅: '목', 卯: '목', 辰: '토', 巳: '화', 午: '화', 未: '토', 申: '금', 酉: '금', 戌: '토', 亥: '수' };
  var GAN_KO = { 甲: '갑', 乙: '을', 丙: '병', 丁: '정', 戊: '무', 己: '기', 庚: '경', 辛: '신', 壬: '임', 癸: '계' };
  var ZHI_ORDER = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ZHI_KO = { 子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사', 午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해' };
  var SHENGXIAO = { 子: '쥐', 丑: '소', 寅: '호랑이', 卯: '토끼', 辰: '용', 巳: '뱀', 午: '말', 未: '양', 申: '원숭이', 酉: '닭', 戌: '개', 亥: '돼지' };
  var BRANCH_MONTH = { 寅: 1, 卯: 2, 辰: 3, 巳: 4, 午: 5, 未: 6, 申: 7, 酉: 8, 戌: 9, 亥: 10, 子: 11, 丑: 12 };
  var DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var GAN_TAG = {
    甲: '곧게 자라는 큰 나무', 乙: '유연하게 감기는 덩굴', 丙: '세상을 밝히는 태양', 丁: '어둠을 밝히는 촛불', 戊: '흔들림 없는 큰 산',
    己: '만물을 키우는 밭흙', 庚: '다듬어지는 강철', 辛: '정교하게 빛나는 보석', 壬: '모든 강을 받는 바다', 癸: '조용히 스며드는 이슬비'
  };
  var SHISHEN_GROUP = {
    '比肩': '비겁', '劫财': '비겁', '食神': '식상', '伤官': '식상', '偏财': '재성', '正财': '재성',
    '七杀': '관성', '正官': '관성', '偏印': '인성', '正印': '인성'
  };
  var STRONG_FLAVOR = {
    목: '목은 성장·기획·사람을 키우는 기운이에요. 새로운 걸 배우고 시작하는 자리에서 유난히 힘이 나요.',
    화: '화는 표현·열정·분위기의 기운이에요. 기회가 왔을 때 남보다 빨리 반짝이는 쪽이에요.',
    토: '토는 신뢰·중재·자리 잡기의 기운이에요. 사람들이 나를 통해 안심하는 자리에 잘 어울려요.',
    금: '금은 결단·정리·기준의 기운이에요. 망설임을 잘라내고 마무리 짓는 힘이 좋아요.',
    수: '수는 지혜·유연함·소통의 기운이에요. 새로운 곳에 들어가도 길을 찾아내는 편이에요.'
  };
  var MISSING_TIP = {
    목: '초록색 소품, 산책하며 나무 보기, 새로 하나 배워보기처럼 가볍게 채워보세요.',
    화: '햇빛 쬐기, 좋아하는 사람과 수다 떨기, 밝은 색 옷 한 벌이 잘 맞아요.',
    토: '정해진 시간에 챙겨 먹기, 책상 정리, 작은 화분 하나가 잘 맞아요.',
    금: '오늘 할 일 하나만 골라 끝내기, 책상 한쪽 비우기처럼 작은 결단이 잘 맞아요.',
    수: '물 자주 마시기, 물가 걷기, 생각을 글로 세 줄 적어보기가 잘 맞아요.'
  };

  var FONT_SERIF = '"Noto Serif KR", "Apple SD Gothic Neo", "NanumMyeongjo", "Nanum Myeongjo", serif';
  var FONT_SANS = '"Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';

  /* ============================================================
     작은 도우미
     ============================================================ */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  /* 다국어(i18n.js) — 없으면 한국어 fallback */
  function tr(key, fallback, vars) {
    if (window.SajuI18n && window.SajuI18n.t) return window.SajuI18n.t(key, vars, fallback);
    return fallback;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function parseDateStr(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    return { y: +m[1], m: +m[2], d: +m[3] };
  }
  function elLabel(el) { return el + '(' + WX_HANJA[el] + ')'; }
  function elListLabel(list) { return list.map(elLabel).join('·'); }
  function hasBatchim(el) { return el === '목' || el === '금'; }
  function elJosa(list, type) {
    var last = list[list.length - 1];
    var b = hasBatchim(last);
    if (type === '은') return list.map(elLabel).join('·') + (b ? '은' : '는');
    if (type === '이') return list.map(elLabel).join('·') + (b ? '이' : '가');
    if (type === '을') return list.map(elLabel).join('·') + (b ? '을' : '를');
    return list.map(elLabel).join('·');
  }
  function firstSentence(t) {
    var i = t.indexOf('. ');
    var j = t.indexOf('.\n');
    if (i === -1 || (j !== -1 && j < i)) i = j;
    return i === -1 ? t : t.slice(0, i + 1);
  }
  function toast(msg) {
    var t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { t.classList.remove('is-show'); }, 2400);
  }
  function reduceMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error('copy failed'));
      } catch (e) { reject(e); }
    });
  }

  /* ============================================================
     풍악(고전 음악) BGM + 짧은 연출음
     * audio/pungnyu.mp3 (느리고 긴장감 도는 조선 풍악, 78초 루프) — 기본 켜짐
     * iOS Safari 자동재생 제한 때문에 첫 사용자 제스처(탭·터치·포인터·키) 안에서
       곧바로 HTMLAudioElement.play() 를 부른다. 페이드·음량은 audio.volume 으로.
     * WebAudio 는 '가야금 뜯기' 짧은 연출음용으로만, 첫 제스처 안에서 지연 생성.
     * 상태는 localStorage에 저장. 오디오가 없거나 실패해도 조용히 넘어간다
     ============================================================ */
  var Bgm = (function () {
    var audio = null, ctx = null;
    var on = true, started = false, starting = false, fadeTimer = 0, unlockBound = false;
    try { if (localStorage.getItem('saju-bgm') === '0') on = false; } catch (e) {}
    var BASE_VOL = 0.5;

    function ensureEl() {
      if (audio) return audio;
      audio = new Audio('audio/pungnyu.mp3');
      audio.loop = true;
      audio.preload = 'auto';
      audio.playsInline = true;
      audio.setAttribute('playsinline', '');
      audio.setAttribute('webkit-playsinline', '');
      try { audio.volume = 0; } catch (e) {}
      return audio;
    }
    // 짧은 연출음용 WebAudio. 첫 사용자 제스처 안에서만 만든다 (iOS는 제스처 밖에서 만들면 잠긴 채로 시작).
    function ensureCtx() {
      if (ctx) {
        if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
        return true;
      }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = new AC();
        if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
        return true;
      } catch (e) { ctx = null; return false; }
    }
    function fadeTo(target, ms, done) {
      ensureEl();
      clearInterval(fadeTimer);
      var from = 0;
      try { from = (typeof audio.volume === 'number' && isFinite(audio.volume)) ? audio.volume : target; } catch (e) { from = target; }
      var t0 = Date.now();
      if (ms <= 0 || from === target) {
        try { audio.volume = target; } catch (e) {}
        if (done) setTimeout(done, 30);
        return;
      }
      fadeTimer = setInterval(function () {
        var k = Math.min(1, (Date.now() - t0) / ms);
        try { audio.volume = from + (target - from) * k; } catch (e) {}
        if (k >= 1) {
          clearInterval(fadeTimer);
          fadeTimer = 0;
          if (done) done();
        }
      }, 40);
    }
    function bindUnlock() {
      if (unlockBound) return;
      unlockBound = true;
      document.addEventListener('touchend', unlock, true);
      document.addEventListener('pointerup', unlock, true);
      document.addEventListener('click', unlock, true);
      document.addEventListener('keydown', unlock, true);
      document.addEventListener('touchstart', unlock, true);
    }
    function unbindUnlock() {
      if (!unlockBound) return;
      unlockBound = false;
      document.removeEventListener('touchend', unlock, true);
      document.removeEventListener('pointerup', unlock, true);
      document.removeEventListener('click', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      document.removeEventListener('touchstart', unlock, true);
    }
    function unlock(ev) {
      // 풍악 버튼 자체의 탭은 버튼 핸들러에서 처리한다 (꺼짐→켜짐 토글과 겹치지 않게)
      var t = ev && ev.target;
      if (t && t.closest && t.closest('#bgm-btn')) return;
      if (!on) { unbindUnlock(); return; }
      ensureCtx();          // 제스처 안에서 연출음 컨텍스트도 함께 깨워 둔다
      play();
    }
    function play() {
      if (starting) return;
      ensureEl();
      if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      var p;
      try { p = audio.play(); } catch (e) { bindUnlock(); return; }
      starting = true;
      var after = function () {
        starting = false;
        if (!on) { try { audio.pause(); } catch (e) {} syncBtn(); return; }
        started = true;
        unbindUnlock();
        fadeTo(BASE_VOL, 1400);
        syncBtn();
      };
      var fail = function () {
        starting = false;
        started = false;
        syncBtn();
        if (on) bindUnlock();   // 자동재생이 막히면 첫 탭·터치·키 입력에서 바로 시작
      };
      if (p && typeof p.then === 'function') p.then(after, fail);
      else after();
    }
    function setOn(v, silent) {
      on = !!v;
      try { localStorage.setItem('saju-bgm', on ? '1' : '0'); } catch (e) {}
      if (on) {
        unbindUnlock();
        ensureCtx();
        play();
      } else {
        started = false;
        unbindUnlock();
        fadeTo(0, 450, function () { try { if (audio) audio.pause(); } catch (e) {} });
      }
      syncBtn();
      if (!silent) toast(on ? tr('common.bgm.toast_on', '풍악을 켰어요. 긴장이 감도는 풍악이 흘러요.') : tr('common.bgm.toast_off', '풍악을 껐어요.'));
    }
    function pluck(notes) {
      // 풍악이 켜져 있을 때만: 가야금 느낌의 짧은 뜯는 소리 (ctx가 없으면 조용히 넘어간다)
      if (!on || !started || !ctx) return;
      try {
        if (ctx.state === 'suspended') ctx.resume();
        var t = ctx.currentTime;
        (notes || [523.25, 659.25]).forEach(function (f, i) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'triangle';
          var at = t + i * 0.1;
          o.frequency.setValueAtTime(f, at);
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(0.085, at + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, at + 0.6);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(at);
          o.stop(at + 0.65);
        });
      } catch (e) {}
    }
    function syncBtn() {
      var btn = document.getElementById('bgm-btn');
      if (!btn) return;
      btn.classList.toggle('is-on', on);
      btn.classList.toggle('is-waiting', on && !started);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? tr('common.bgm.off', '풍악 끄기') : tr('common.bgm.on', '풍악 켜기'));
      var lb = btn.querySelector('.bgm-btn__label');
      if (lb) lb.textContent = on ? tr('common.bgm.off', '풍악 끄기') : tr('common.bgm.on', '풍악 켜기');
      var hint = btn.querySelector('.bgm-btn__hint');
      if (hint) hint.hidden = !(on && !started);
    }
    function init() {
      var btn = document.getElementById('bgm-btn');
      syncBtn();
      if (btn) {
        btn.addEventListener('click', function () {
          // 대기 중(켜짐·아직 소리 없음)이면 첫 탭으로 곧바로 재생 시작
          if (on && !started) { unbindUnlock(); ensureCtx(); play(); return; }
          setOn(!on);
        });
      }
      // 기본 켜짐: 바로 재생을 시도하고, 자동재생이 막히면 첫 제스처(탭·터치·키)에서 시작
      if (on) {
        ensureEl();
        play();
      }
      // 화면 밖으로 나갔다 오면(visibility) 상태만 맞춰 둔다
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden && on && started && audio && audio.paused) play();
      });
    }
    function isOn() { return on; }
    return { init: init, setOn: setOn, pluck: pluck, isOn: isOn, syncBtn: syncBtn };
  })();

  function markTalk(text) {
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    var V = window.SajuVoice || (window.SajuVoice = { level: 0, speaking: false, muted: false, talkUntil: 0 });
    V.talkUntil = now + Math.max(1100, String(text || '').length * 42 + 500);
  }

  /* ============================================================
     사주 계산 (lunar-javascript)
     ============================================================ */
  function validateInput(o) {
    if (o.calendar === 'solar') {
      if (!(o.y >= 1900 && o.y <= 2100)) return '태어난 날을 1900년부터 2100년 사이로 골라주세요.';
      var dim = new Date(o.y, o.m, 0).getDate();
      if (!(o.m >= 1 && o.m <= 12) || !(o.d >= 1 && o.d <= dim)) return '달력에 없는 날짜예요. 태어난 날을 다시 확인해 주세요.';
    } else {
      if (!(o.y >= 1900 && o.y <= 2100)) return '음력은 1900년부터 2100년 사이로 골라주세요.';
      if (!(o.m >= 1 && o.m <= 12)) return '음력 달을 다시 골라주세요.';
      try {
        var ly = LunarYear.fromYear(o.y);
        var lm = ly.getMonth(o.leap ? -o.m : o.m);
        if (!lm) {
          if (o.leap) {
            var leapM = ly.getLeapMonth();
            if (leapM === 0) return o.y + '년은 윤달이 없는 해예요. ‘윤달’ 체크를 풀어주세요.';
            return o.y + '년의 윤달은 윤' + leapM + '월이에요. 달을 다시 골라주세요.';
          }
          return '음력 ' + o.y + '년에는 ' + o.m + '월이 없어요. 달을 다시 골라주세요.';
        }
        var days = lm.getDayCount();
        if (o.d < 1) return '음력 날짜를 다시 골라주세요.';
        if (o.d > days) return '음력 ' + o.y + '년 ' + (o.leap ? '윤' : '') + o.m + '월은 ' + days + '일까지예요. 날짜를 다시 골라주세요.';
      } catch (e) {
        return '음력 날짜를 확인하지 못했어요. 날짜를 다시 골라주세요.';
      }
    }
    if (o.hour !== null && !(o.hour >= 0 && o.hour <= 23)) return '태어난 시각을 다시 골라주세요.';
    return null;
  }

  function calc(o) {
    var hCalc = o.hour === null ? 12 : o.hour;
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
      o.hour === null
        ? { key: 'time', label: '시주', unknown: true }
        : { key: 'time', label: '시주', gan: ec.getTimeGan(), zhi: ec.getTimeZhi() }
    ];

    // 오행 세기 (천간 4 + 지지 4; 시간 모름이면 6글자)
    var wxCount = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    pillars.forEach(function (p) {
      if (p.unknown) return;
      wxCount[GAN_WX[p.gan]]++;
      wxCount[ZHI_WX[p.zhi]]++;
    });
    var chars = o.hour === null ? 6 : 8;
    var counts = WX.map(function (w) { return wxCount[w]; });
    var maxN = Math.max.apply(null, counts);
    var minN = Math.min.apply(null, counts);
    var strong = WX.filter(function (w) { return wxCount[w] === maxN; });
    var weak = WX.filter(function (w) { return wxCount[w] === minN; });
    var missing = WX.filter(function (w) { return wxCount[w] === 0; });

    // 십신 다섯 묶음 세기 (일간 자신은 제외)
    var groups = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
    var shi = [];
    shi.push(ec.getYearShiShenGan(), ec.getMonthShiShenGan());
    if (o.hour !== null) shi.push(ec.getTimeShiShenGan());
    function addZhi(arr) { if (arr && arr.length) for (var i = 0; i < arr.length; i++) shi.push(arr[i]); }
    addZhi(ec.getYearShiShenZhi());
    addZhi(ec.getMonthShiShenZhi());
    addZhi(ec.getDayShiShenZhi());
    if (o.hour !== null) addZhi(ec.getTimeShiShenZhi());
    shi.forEach(function (s) { var g = SHISHEN_GROUP[s]; if (g) groups[g]++; });

    var lunarMonth = lunar.getMonth();
    var dates = {
      solarY: solar.getYear(), solarM: solar.getMonth(), solarD: solar.getDay(),
      lunarY: lunar.getYear(), lunarM: Math.abs(lunarMonth), lunarD: lunar.getDay(), lunarLeap: lunarMonth < 0
    };
    var weekday = DAY_KO[new Date(dates.solarY, dates.solarM - 1, dates.solarD).getDay()];

    function clashOf(z) { return ZHI_ORDER[(ZHI_ORDER.indexOf(z) + 6) % 12]; }
    var clashMonths = [];
    [clashOf(ec.getDayZhi()), clashOf(ec.getMonthZhi())].forEach(function (z) {
      var label = BRANCH_MONTH[z] + '월';
      if (clashMonths.indexOf(label) === -1) clashMonths.push(label);
    });

    var dayGan = ec.getDayGan();
    var timeZhi = o.hour === null ? null : ec.getTimeZhi();
    var hourLabel = o.hour === null ? null : (o.hour + '시 ' + ZHI_KO[timeZhi] + '시');

    return {
      pillars: pillars,
      wxCount: wxCount, chars: chars,
      maxN: maxN, minN: minN, strong: strong, weak: weak, missing: missing,
      groups: groups,
      dayGan: dayGan, dayEl: GAN_WX[dayGan],
      yearZhi: ec.getYearZhi(), monthZhi: ec.getMonthZhi(), dayZhi: ec.getDayZhi(), timeZhi: timeZhi,
      zodiac: SHENGXIAO[ec.getYearZhi()],
      dates: dates, weekday: weekday,
      clashMonths: clashMonths, hourLabel: hourLabel,
      signalCtx: {
        groups: groups, wxCount: wxCount, chars: chars,
        maxN: maxN, minN: minN, strong: strong, weak: weak, missing: missing,
        dayGan: dayGan, dayEl: GAN_WX[dayGan], hourKnown: o.hour !== null,
        monthZhi: ec.getMonthZhi(), dayZhi: ec.getDayZhi(), clashMonths: clashMonths
      }
    };
  }

  /* ============================================================
     URL 쿼리
     ============================================================ */
  function buildQuery(themeId, o) {
    var p = new URLSearchParams();
    p.set('t', themeId);
    p.set('b', o.y + '-' + pad2(o.m) + '-' + pad2(o.d));
    if (o.calendar === 'lunar') {
      p.set('c', 'lunar');
      if (o.leap) p.set('l', '1');
    }
    if (o.hour !== null && o.hour !== undefined) p.set('h', String(o.hour));
    if (o.gender === 'm' || o.gender === 'f') p.set('g', o.gender);
    if (o.name) p.set('n', o.name);
    return p.toString();
  }

  function readQuery() {
    var p = new URLSearchParams(location.search);
    var b = parseDateStr(p.get('b'));
    if (!b) return null;
    var o = {
      calendar: p.get('c') === 'lunar' ? 'lunar' : 'solar',
      leap: p.get('l') === '1',
      y: b.y, m: b.m, d: b.d,
      hour: null, gender: 'none', name: ''
    };
    var hv = p.get('h');
    if (hv !== null && /^\d{1,2}$/.test(hv)) {
      var h = parseInt(hv, 10);
      if (h >= 0 && h <= 23) o.hour = h;
    }
    var gv = p.get('g');
    o.gender = (gv === 'm' || gv === 'f') ? gv : 'none';
    var nv = p.get('n');
    if (nv) o.name = nv.trim().slice(0, 16);
    return o;
  }

  /* ============================================================
     홈: 테마 카드
     ============================================================ */
  function initHome() {
    var grid = $('theme-grid');
    if (!grid) return;
    var badge = tr('home.themes.badge', '무료');
    grid.innerHTML = window.SAJU_THEMES.map(function (t) {
      var tName = tr('home.theme.' + t.id + '.name', t.name);
      var tHook = tr('home.theme.' + t.id + '.hook', t.hook);
      // 제목 앞 단어를 주홍으로 강조: '건물주 사주' → <em>건물주</em> 사주
      var sp = tName.lastIndexOf(' ');
      var main = sp > 0 ? tName.slice(0, sp) : tName;
      var tail = sp > 0 ? tName.slice(sp) : '';
      return '<a class="tcard" href="saju.html?t=' + encodeURIComponent(t.id) + '" style="--accent:' + t.accent + '" aria-label="' + esc(tName + ' — ' + tHook + ' (' + badge + ')') + '">' +
        '<img class="tcard__img" src="' + esc(t.img) + '" alt="' + esc(tr('home.theme.' + t.id + '.alt', t.imgAlt)) + '" width="720" height="960" loading="lazy" decoding="async">' +
        '<span class="tcard__shade" aria-hidden="true"></span>' +
        '<span class="tcard__top"><span class="tcard__badge">' + esc(badge) + '</span><span class="tcard__seal" aria-hidden="true">' + t.seal + '</span></span>' +
        '<span class="tcard__body">' +
          '<span class="tcard__name"><em>' + esc(main) + '</em>' + esc(tail) + '</span>' +
          '<span class="tcard__hook">' + esc(tHook) + '</span>' +
        '</span>' +
        '</a>';
    }).join('');
  }

  /* ============================================================
     테마 페이지
     ============================================================ */
  var state = { res: null, theme: null, o: null, shareUrl: '' };
  var resetChatFn = null;

  function getTheme(id) {
    var list = window.SAJU_THEMES;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  // 테마 인물 마스코트 — 테마 페이지에서는 공용 아가씨 대신 그 테마 카드의 인물이 말한다
  function themeLadyLabel(theme) {
    var n = (theme && theme.name) ? String(theme.name).replace(/\s*사주$/, '') : '';
    return n ? n + ' 한마디' : '한마디';
  }

  function buildHourSelect() {
    var sel = $('hour');
    if (!sel) return;
    var html = '<option value="">시간 모름 · 시주 빼고 보기</option>';
    for (var h = 0; h < 24; h++) {
      var z = ZHI_ORDER[Math.floor(((h + 1) % 24) / 2)];
      html += '<option value="' + h + '">' + h + '시 (' + ZHI_KO[z] + '시)</option>';
    }
    sel.innerHTML = html;
  }

  function buildLunarSelects() {
    var ySel = $('lunar-y'), mSel = $('lunar-m'), dSel = $('lunar-d');
    if (!ySel) return;
    var yh = '', mh = '', dh = '';
    for (var y = 1900; y <= 2100; y++) yh += '<option value="' + y + '"' + (y === 1999 ? ' selected' : '') + '>' + y + '</option>';
    for (var m = 1; m <= 12; m++) mh += '<option value="' + m + '">' + m + '</option>';
    for (var d = 1; d <= 30; d++) dh += '<option value="' + d + '">' + d + '</option>';
    ySel.innerHTML = yh; mSel.innerHTML = mh; dSel.innerHTML = dh;
  }

  function setCalendarUI(cal) {
    var solarField = $('field-solar'), lunarField = $('field-lunar');
    if (!solarField || !lunarField) return;
    solarField.hidden = cal !== 'solar';
    lunarField.hidden = cal !== 'lunar';
  }

  function readForm() {
    var calEl = document.querySelector('input[name="calendar"]:checked');
    var cal = calEl ? calEl.value : 'solar';
    var gEl = document.querySelector('input[name="gender"]:checked');
    var gender = gEl ? gEl.value : 'none';
    var name = ($('name').value || '').trim().slice(0, 16);
    var hv = $('hour').value;
    var hour = hv === '' ? null : parseInt(hv, 10);
    var o = { calendar: cal, gender: gender, name: name, hour: hour, leap: false, y: 0, m: 0, d: 0 };
    if (cal === 'solar') {
      var dv = $('birth-solar').value;
      var p = parseDateStr(dv);
      if (!p) return { error: '태어난 날(양력)을 골라주세요.' };
      o.y = p.y; o.m = p.m; o.d = p.d;
    } else {
      o.y = parseInt($('lunar-y').value, 10);
      o.m = parseInt($('lunar-m').value, 10);
      o.d = parseInt($('lunar-d').value, 10);
      o.leap = !!$('lunar-leap').checked;
    }
    return o;
  }

  function fillForm(o) {
    if (!o) return;
    // 성별
    var gVal = (o.gender === 'm' || o.gender === 'f') ? o.gender : 'none';
    var gEl = document.querySelector('input[name="gender"][value="' + gVal + '"]');
    if (gEl) gEl.checked = true;
    // 달력
    var cEl = document.querySelector('input[name="calendar"][value="' + (o.calendar === 'lunar' ? 'lunar' : 'solar') + '"]');
    if (cEl) cEl.checked = true;
    setCalendarUI(o.calendar === 'lunar' ? 'lunar' : 'solar');
    if (o.calendar === 'lunar') {
      $('lunar-y').value = String(o.y);
      $('lunar-m').value = String(o.m);
      $('lunar-d').value = String(Math.min(30, o.d));
      $('lunar-leap').checked = !!o.leap;
    } else {
      $('birth-solar').value = o.y + '-' + pad2(o.m) + '-' + pad2(o.d);
    }
    $('hour').value = (o.hour === null || o.hour === undefined) ? '' : String(o.hour);
    $('name').value = o.name || '';
  }

  function showFormError(msg) {
    var el = $('form-error');
    if (!el) return;
    if (msg) { el.textContent = msg; el.hidden = false; }
    else { el.textContent = ''; el.hidden = true; }
  }

  /* ---------- 결과 HTML ---------- */
  function pillarHtml(p, idx) {
    if (p.unknown) {
      return '<div class="pillar pillar--unknown reveal" style="--i:' + idx + '" role="group" aria-label="시주 모름">' +
        '<span class="pillar__label">시주</span>' +
        '<div class="glyph glyph--unknown"><span>모름</span></div>' +
        '</div>';
    }
    var se = GAN_WX[p.gan], ze = ZHI_WX[p.zhi];
    var isDay = p.key === 'day';
    var aria = p.label + ' ' + p.gan + p.zhi + ' (천간 ' + se + ', 지지 ' + ze + ')' + (isDay ? ', 일간 ' + GAN_KO[p.gan] + se + ' 나' : '');
    return '<div class="pillar' + (isDay ? ' pillar--day' : '') + ' reveal" style="--i:' + idx + '" role="group" aria-label="' + esc(aria) + '">' +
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
      '</div>';
  }

  function buildResultHtml(res, theme, o) {
    var rd = theme.readings[res.dayGan] || theme.readings['甲'];
    var d = res.dates;
    var name = (o.name || '').trim();
    var lunarStr = '음력 ' + d.lunarY + '년 ' + (d.lunarLeap ? '윤' : '') + d.lunarM + '월 ' + d.lunarD + '일';
    var solarStr = '양력 ' + d.solarY + '년 ' + d.solarM + '월 ' + d.solarD + '일 (' + res.weekday + ')';
    var bits = [res.hourLabel ? res.hourLabel : '시간 모름'];
    if (o.gender === 'm') bits.push('남');
    if (o.gender === 'f') bits.push('여');
    var mainDate, subDate;
    if (o.calendar === 'lunar') {
      mainDate = lunarStr + ' · ' + bits.join(' · ');
      subDate = solarStr + ' · 띠 ' + res.zodiac + ' (' + res.yearZhi + ')';
    } else {
      mainDate = solarStr + ' · ' + bits.join(' · ');
      subDate = lunarStr + ' · 띠 ' + res.zodiac + ' (' + res.yearZhi + ')';
    }

    var pillarsHtml = res.pillars.map(pillarHtml).join('');

    // 오행 막대
    var wxRows = WX.map(function (el, i) {
      var n = res.wxCount[el];
      var w = Math.round((n / 8) * 100);
      return '<div class="wx-row" style="--wx:' + WX_COLOR[el] + '">' +
        '<div class="wx-row__name">' + el + '<span>' + WX_HANJA[el] + '</span></div>' +
        '<div class="wx-row__track" role="img" aria-label="' + el + ' ' + n + '개"><div class="wx-row__fill" style="--w:' + w + '%;--i:' + i + '"></div></div>' +
        '<div class="wx-row__count">' + n + '<span>개</span></div>' +
      '</div>';
    }).join('');

    var sumText = '가장 넉넉한 기운은 ' + elListLabel(res.strong) + ' ' + res.maxN + '개, 가장 적은 기운은 ' + elListLabel(res.weak) + ' ' + res.minN + '개예요. ' + STRONG_FLAVOR[res.strong[0]];
    var missText;
    if (res.missing.length) {
      missText = '아직 비어 있는 기운은 ' + elListLabel(res.missing) + '. ' + res.missing.map(function (el) { return MISSING_TIP[el]; }).join(' ');
    } else {
      missText = '다섯 기운이 모두 들어 있어요. 어느 하나 치지 않은 고른 사주예요.';
    }
    if (res.chars < 8) missText += ' (시간을 몰라 여섯 글자 기준이에요 — 시주가 더해지면 달라질 수 있어요.)';

    // 테마 신호
    var signalHtml = '';
    try {
      var sig = theme.signal ? theme.signal(res.signalCtx) : null;
      if (sig && sig.text) {
        signalHtml = '<div class="signal reveal" style="--i:6">' +
          '<span class="signal__label">사주에서 읽은 열쇠 · ' + esc(sig.label) + '</span>' +
          '<p class="signal__text">' + esc(sig.text) + '</p>' +
          '</div>';
      }
    } catch (e) { signalHtml = ''; }

    var secTexts = [rd.s1, rd.s2, rd.s3];
    var rblocks = theme.sections.map(function (title, i) {
      return '<div class="rblock reveal" style="--i:' + (7 + i) + '">' +
        '<h4>' + esc(title) + '</h4><p>' + esc(secTexts[i] || '') + '</p></div>';
    }).join('');

    var caution = theme.caution
      ? '<p class="result__caution reveal" style="--i:10">' + esc(theme.caution) + '</p>'
      : '';

    // 다른 테마 링크 (같은 사주 입력을 그대로 넘겨 바로 결과를 보여준다)
    var all = window.SAJU_THEMES;
    var idx = 0;
    for (var k = 0; k < all.length; k++) if (all[k].id === theme.id) idx = k;
    var more = '';
    for (var m = 1; m <= 3 && m < all.length; m++) {
      var t = all[(idx + m) % all.length];
      more += '<a class="more-link" href="saju.html?' + esc(buildQuery(t.id, o)) + '">' +
        '<span class="seal" aria-hidden="true">' + t.seal + '</span>' +
        '<span class="txt">' + esc(t.name) + '<small>' + esc(t.hook) + '</small></span>' +
        '<em>보기 →</em></a>';
    }

    var ilganName = GAN_KO[res.dayGan] + res.dayEl + '(' + res.dayGan + WX_HANJA[res.dayEl] + ')';

    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">사주 한 장</p>' +
          '<span class="result__theme">' + esc(theme.name) + '</span>' +
          (name ? '<p class="result__who">' + esc(name) + ' 님의 사주</p>' : '') +
          '<p class="result__date">' + esc(mainDate) + '</p>' +
          '<p class="result__conv">' + esc(subDate) + '</p>' +
        '</header>' +
        '<div class="pillars" role="group" aria-label="사주 네 기둥: 연주, 월주, 일주, 시주">' + pillarsHtml + '</div>' +
        '<p class="result__ilgan reveal" style="--i:4">일간 <b>' + ilganName + '</b> <span>— ' + esc(GAN_TAG[res.dayGan]) + '</span></p>' +

        '<h3 class="sec-title reveal" style="--i:5">오행의 균형<small>五行</small></h3>' +
        '<div class="wx-list">' + wxRows + '</div>' +
        '<p class="ohaeng__sum reveal" style="--i:6">' + esc(sumText) + '</p>' +
        '<p class="ohaeng__missing reveal" style="--i:7">' + esc(missText) + '</p>' +
        (window.SAJU_LUCKY ? window.SAJU_LUCKY.html(res, 'saju') : '') +

        '<h3 class="sec-title reveal" style="--i:7">' + esc(theme.name) + ' 풀이<small>한 장</small></h3>' +
        signalHtml +
        rblocks +
        caution +
        '<blockquote class="rquote reveal" style="--i:11">' +
          '<span class="rquote__label">한 마디</span>' +
          '<p>' + esc(rd.q) + '</p>' +
        '</blockquote>' +

        '<div class="result__actions reveal" style="--i:12">' +
          '<button class="btn btn--primary btn--sm" type="button" id="btn-copy">결과 링크 복사</button>' +
          '<button class="btn btn--gold btn--sm" type="button" id="btn-card">카드 이미지로 저장</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:12">' +
          '<button class="btn btn--ghost btn--sm" type="button" id="btn-edit" style="grid-column:1 / -1">다시 적기</button>' +
        '</div>' +

        '<div class="more-themes reveal" style="--i:13">' +
          '<h4>같은 사주, 다른 테마로 보기</h4>' +
          '<div class="more-links">' + more + '</div>' +
        '</div>' +

        '<div class="result__lady reveal" style="--i:14">' +
          '<span class="msg__lady result__lady-fig" aria-hidden="true"><span class="mascot mascot--result" data-mascot-theme="' + esc(theme.id) + '" aria-hidden="true"></span></span>' +
          '<div class="result__lady-bubble">' +
            '<p class="result__lady-name">' + esc(themeLadyLabel(theme)) + '</p>' +
            '<p>여덟 글자, 모두 펼쳐 보았소. 마음에 드는 한 줄이 있었으면 좋겠구려.</p>' +
          '</div>' +
        '</div>' +
        (window.SajuFunnel ? window.SajuFunnel.html('saju') : '') +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
  }

  function showResult(res, theme, o, scroll) {
    var resultEl = $('result');
    var inputPanel = $('input');
    state.res = res; state.theme = theme; state.o = o;
    state.shareUrl = location.origin + location.pathname + '?' + buildQuery(theme.id, o);

    resultEl.innerHTML = buildResultHtml(res, theme, o);
    resultEl.hidden = false;
    document.body.classList.add('has-result');

    // 「내 기록에 저장」 막대 — Google 로그인(선택)으로 Supabase user_results 에 저장
    try {
      if (window.HanjangAuth && window.HanjangAuth.mountSaveBar) {
        var rdSave = theme.readings[res.dayGan] || theme.readings['甲'];
        var sumSave = firstSentence(rdSave.s1 || '');
        if (sumSave.length > 110) sumSave = sumSave.slice(0, 110) + '…';
        var whoSave = (o.name || '').trim();
        window.HanjangAuth.mountSaveBar(resultEl, {
          service: 'saju',
          resultCode: theme.id,
          title: theme.name,
          name: whoSave,
          payload: {
            v: 1,
            url: 'saju.html?' + buildQuery(theme.id, o),
            title: theme.name,
            name: whoSave,
            summary: sumSave,
            hook: theme.hook || '',
            dayGan: res.dayGan,
            lang: 'ko'
          }
        });
      }
    } catch (e) {}
    if (window.SajuMascot) {
      var rms = resultEl.querySelectorAll('.mascot');
      for (var r = 0; r < rms.length; r++) window.SajuMascot.attach(rms[r]);
      setTimeout(function () { window.SajuMascot.greet(); }, 500);
    }
    resultEl.classList.remove('is-open');
    // 애니메이션 재시작을 위한 리플로우
    void resultEl.offsetWidth;
    resultEl.classList.add('is-open');
    if (inputPanel) inputPanel.hidden = true;

    var btnCopy = $('btn-copy'), btnCard = $('btn-card'), btnEdit = $('btn-edit');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      copyText(state.shareUrl).then(function () { toast('결과 링크를 복사했어요!'); })
        .catch(function () { toast('링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.'); });
    });
    if (btnCard) btnCard.addEventListener('click', saveCard);
    if (btnEdit) btnEdit.addEventListener('click', function () {
      resultEl.hidden = true;
      resultEl.classList.remove('is-open');
      document.body.classList.remove('has-result');
      if (inputPanel) inputPanel.hidden = false;
      fillForm(state.o);
      if (resetChatFn) resetChatFn();
      showFormError('');
      try { history.replaceState(null, '', location.pathname + '?t=' + encodeURIComponent(theme.id)); } catch (e) {}
      if (inputPanel) inputPanel.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    });

    if (scroll !== false) {
      setTimeout(function () {
        resultEl.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
      }, 70);
    }
  }

  function applyFromLocation() {
    var theme = getTheme(new URLSearchParams(location.search).get('t'));
    if (!theme) return;
    var q = readQuery();
    var resultEl = $('result');
    var inputPanel = $('input');
    if (!q) {
      if (resultEl) { resultEl.hidden = true; resultEl.classList.remove('is-open'); }
      document.body.classList.remove('has-result');
      if (inputPanel) inputPanel.hidden = false;
      return;
    }
    fillForm(q);
    var err = validateInput(q);
    if (err) {
      if (inputPanel) inputPanel.hidden = false;
      if (resultEl) resultEl.hidden = true;
      showFormError(err);
      return;
    }
    showFormError('');
    var res;
    try { res = calc(q); } catch (e) {
      if (inputPanel) inputPanel.hidden = false;
      showFormError('사주를 계산하지 못했어요. 날짜를 다시 확인해 주세요.');
      return;
    }
    showResult(res, theme, q, false);
  }

  function initSaju() {
    var root = $('saju-page');
    if (!root) return;

    buildHourSelect();
    buildLunarSelects();

    var theme = getTheme(new URLSearchParams(location.search).get('t'));
    if (!theme) {
      // 테마가 없거나 잘못된 경우
      theme = window.SAJU_THEMES[0];
    }
    state.theme = theme;

    // 이 테마의 인물이 직접 말한다 — 우하단 마스코트와 대화·결과 인물을 테마 인물로 (홈 히어로 아가씨는 그대로)
    document.body.setAttribute('data-theme', theme.id);
    if (window.SajuMascot) {
      var pageMascot = $('saju-mascot');
      if (pageMascot) window.SajuMascot.setTheme(pageMascot, theme.id);
    }

    $('theme-seal').textContent = theme.seal;
    $('theme-title').textContent = theme.name;
    $('theme-hook').textContent = theme.hook;
    $('theme-sub').textContent = theme.heroSub;
    $('theme-q').innerHTML = theme.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('');
    var heroEl = $('theme-hero');
    if (heroEl && theme.img) {
      heroEl.style.setProperty('--theme-img', 'url("' + theme.img + '")');
      heroEl.classList.add('theme-hero--img');
    }
    document.title = theme.name + ' — 사주 한 장';
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', theme.name + ' — ' + theme.hook + ' ' + theme.desc + ' 생년월일시로 보는 무료 사주 한 장.');

    // 달력 토글
    var cals = document.querySelectorAll('input[name="calendar"]');
    for (var i = 0; i < cals.length; i++) {
      cals[i].addEventListener('change', function () { setCalendarUI(this.value); });
    }
    // 윤달 체크는 음력일 때만
    var leap = $('lunar-leap');
    if (leap) leap.closest('.check').hidden = false;

    var form = $('saju-form');
    var chatLog = $('chat-log');
    var steps = form ? Array.prototype.slice.call(form.querySelectorAll('.chat-step')) : [];
    var chat = { step: 0, started: false, timers: [], allowScroll: false };

    var CHAT_ASK = {
      start: '오늘의 운세를 한번 볼까요?',
      name: '성함이 어떻게 되세요? 이름은 꼭 알려주셔야 해요.',
      birth: '태어난 날을 알려주세요.',
      hour: '몇 시에 태어났는지 알면 더 정확하게 알 수 있어요. 모르면 모른다고 하셔도 돼요.',
      reveal: '좋아요. 여덟 글자를 펼쳐 볼게요.'
    };
    var CHAT_CHIME = {
      start: [523.25, 659.25],
      name: [587.33, 659.25],
      birth: [523.25, 783.99],
      hour: [659.25, 783.99],
      reveal: [523.25, 659.25, 783.99]
    };

    function clearChatTimers() {
      chat.timers.forEach(function (id) { clearInterval(id); clearTimeout(id); });
      chat.timers = [];
    }
    function scrollToSoon(el) {
      if (!el) return;
      // 첫 로드(resetChat)에는 히어로를 건너뛰지 않도록, 사용자가 대화를 시작한 뒤에만 스크롤한다
      if (!chat.allowScroll) return;
      setTimeout(function () {
        try { el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' }); } catch (e) {}
      }, 70);
    }
    var botMsgCount = 0;
    function appendMsg(role, text, typing, chimeKey, intro) {
      if (!chatLog) return;
      var wrap = document.createElement('div');
      wrap.className = 'msg msg--' + role;
      if (role === 'bot') {
        wrap.classList.add('is-latest');
        if (intro) wrap.classList.add('msg--intro');
        // 지금 묻는 말풍선 옆에만 아가씨가 크게 선다. 이전 말풍선의 아가씨는 작게 접힌다
        var prev = chatLog.querySelectorAll('.msg--bot.is-latest');
        for (var k = 0; k < prev.length; k++) prev[k].classList.remove('is-latest');
        var holder = document.createElement('span');
        holder.className = 'msg__lady';
        holder.setAttribute('aria-hidden', 'true');
        if (window.SajuMascot) {
          var cls = 'mascot--chat' + (intro ? ' mascot--intro' : '') + ((!intro && (botMsgCount % 2 === 1)) ? ' is-flip' : '');
          holder.appendChild(window.SajuMascot.create({ className: cls, theme: theme.id }));
          botMsgCount += 1;
        } else {
          holder.textContent = theme.seal;
        }
        wrap.appendChild(holder);
      }
      var bubble = document.createElement('div');
      bubble.className = 'msg__bubble';
      var p = document.createElement('p');
      bubble.appendChild(p);
      wrap.appendChild(bubble);
      chatLog.appendChild(wrap);
      if (role === 'bot') {
        markTalk(text);
        if (chimeKey && CHAT_CHIME[chimeKey]) Bgm.pluck(CHAT_CHIME[chimeKey]);
      }
      if (role === 'bot' && typing && !reduceMotion()) {
        p.className = 'typing';
        p.textContent = '';
        var i = 0;
        var iv = setInterval(function () {
          i += 1;
          p.textContent = text.slice(0, i);
          if (i >= text.length) { clearInterval(iv); p.className = ''; p.textContent = text; }
        }, 36);
        chat.timers.push(iv);
      } else {
        p.textContent = text;
      }
      var cur = steps[chat.step];
      scrollToSoon(cur && !cur.hidden ? cur : chatLog);
    }
    function showStep(i) {
      chat.step = i;
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      showFormError('');
      scrollToSoon(steps[i]);
    }
    function birthText(o) {
      if (o.calendar === 'lunar') return '음력 ' + o.y + '년 ' + (o.leap ? '윤' : '') + o.m + '월 ' + o.d + '일';
      return '양력 ' + o.y + '년 ' + o.m + '월 ' + o.d + '일';
    }
    function hourText(h) {
      if (h === null || h === undefined) return '모르겠어요';
      var z = ZHI_ORDER[Math.floor(((h + 1) % 24) / 2)];
      return h + '시 (' + ZHI_KO[z] + '시)';
    }
    function doComputeAndShow(o) {
      var err = validateInput(o);
      if (err) { showFormError(err); return false; }
      showFormError('');
      var res;
      try { res = calc(o); } catch (e) {
        showFormError('사주를 계산하지 못했어요. 날짜를 다시 확인해 주세요.');
        return false;
      }
      var qs = buildQuery(theme.id, o);
      try { history.pushState(null, '', location.pathname + '?' + qs); } catch (e) {}
      showResult(res, theme, o, true);
      Bgm.pluck([392, 523.25, 659.25, 783.99]);
      return true;
    }

    function chatAction(action) {
      if (!form) return;
      if (action === 'start') {
        clearChatTimers();
        appendMsg('user', '볼게요', false);
        appendMsg('bot', CHAT_ASK.name, true, 'name');
        showStep(1);
        return;
      }
      if (action === 'prev') {
        if (chat.step === 3) { appendMsg('bot', CHAT_ASK.birth, true, 'birth'); showStep(2); }
        else if (chat.step === 2) { appendMsg('bot', CHAT_ASK.name, true, 'name'); showStep(1); }
        return;
      }
      if (action === 'skip' && chat.step === 1) {
        showFormError('성함을 알려주셔야 사주를 펼쳐 볼 수 있어요.');
        return;
      }
      if (chat.step === 1) {
        var name = ($('name').value || '').trim().slice(0, 16);
        if (!name) {
          showFormError('성함을 알려주셔야 사주를 펼쳐 볼 수 있어요.');
          var nEl = $('name');
          if (nEl) { try { nEl.focus(); } catch (e) {} }
          return;
        }
        var gEl = document.querySelector('input[name="gender"]:checked');
        var g = gEl ? gEl.value : 'none';
        var gTxt = g === 'm' ? '남' : g === 'f' ? '여' : '';
        var parts = [name];
        if (gTxt) parts.push(gTxt);
        appendMsg('user', parts.join(' · '), false);
        appendMsg('bot', CHAT_ASK.birth, true, 'birth');
        showStep(2);
        return;
      }
      if (chat.step === 2) {
        var o2 = readForm();
        if (o2.error) { showFormError(o2.error); return; }
        var err2 = validateInput(o2);
        if (err2) { showFormError(err2); return; }
        showFormError('');
        appendMsg('user', birthText(o2), false);
        appendMsg('bot', CHAT_ASK.hour, true, 'hour');
        showStep(3);
        return;
      }
      if (chat.step === 3) {
        var o3 = readForm();
        if (o3.error) { showFormError(o3.error); return; }
        var err3 = validateInput(o3);
        if (err3) { showFormError(err3); return; }
        showFormError('');
        appendMsg('user', hourText(o3.hour), false);
        appendMsg('bot', CHAT_ASK.reveal, true, 'reveal');
        var delay = reduceMotion() ? 0 : 520;
        setTimeout(function () { doComputeAndShow(o3); }, delay);
      }
    }

    function resetChat() {
      if (!chatLog) return;
      clearChatTimers();
      chatLog.innerHTML = '';
      botMsgCount = 0;
      chat.started = false;
      chat.step = 0;
      steps.forEach(function (s, k) { s.hidden = k !== 0; });
      if (!chat.started) {
        chat.started = true;
        // 첫 인사는 아가씨가 주인공처럼 크게 등장해 묻는다
        appendMsg('bot', CHAT_ASK.start, true, 'start', true);
        if (window.SajuMascot) window.SajuMascot.greet();
      }
    }

    if (form) {
      form.classList.add('is-chat');
      var panelEl = $('input');
      if (panelEl) panelEl.classList.add('panel--chat');

      // JS 없이도 폼 전체가 보이도록 HTML은 그대로 두고, JS가 켜지면 한 단계씩 보여준다
      document.querySelectorAll('#saju-form .chat-step').forEach(function (s, k) { s.hidden = k !== 0; });
      setCalendarUI('solar');

      form.addEventListener('click', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('[data-chat]') : null;
        if (!btn) return;
        chat.allowScroll = true;
        chatAction(btn.getAttribute('data-chat'));
      });
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        chat.allowScroll = true;
        if (chat.step <= 0) { chatAction('start'); return; }
        chatAction('next');
      });
      resetChatFn = resetChat;
      resetChat();
    }

    window.addEventListener('popstate', applyFromLocation);

    applyFromLocation();
  }

  /* ============================================================
     카드 이미지 (1080×1350, 순수 canvas)
     ============================================================ */
  function rr(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function lcg(seed) {
    var s = seed >>> 0;
    return function () { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function fitText(g, text, maxW) {
    if (g.measureText(text).width <= maxW) return text;
    var t = text;
    while (t.length > 1 && g.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t + '…';
  }
  function wrapLines(g, text, maxW, maxLines) {
    var words = String(text || '').split(' ');
    var lines = [], cur = '', truncated = false;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var test = cur ? cur + ' ' + w : w;
      if (g.measureText(test).width <= maxW) { cur = test; continue; }
      if (cur) { lines.push(cur); cur = w; }
      else {
        var part = '';
        for (var k = 0; k < w.length; k++) {
          if (g.measureText(part + w[k]).width > maxW && part) { lines.push(part); part = w[k]; }
          else part += w[k];
        }
        cur = part;
      }
      if (lines.length >= maxLines) { truncated = true; break; }
    }
    if (!truncated && cur) { if (lines.length < maxLines) lines.push(cur); else truncated = true; }
    if (truncated && lines.length) {
      var last = lines[lines.length - 1];
      while (last.length > 1 && g.measureText(last + '…').width > maxW) last = last.slice(0, -1);
      lines[lines.length - 1] = last + '…';
    }
    return lines;
  }

  function drawTag(g, cx, cy, el) {
    var txt = el + ' ' + WX_HANJA[el];
    g.font = '800 22px ' + FONT_SANS;
    var w = g.measureText(txt).width + 26;
    rr(g, cx - w / 2, cy - 16, w, 32, 16);
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.fill();
    g.lineWidth = 1.6;
    g.strokeStyle = WX_COLOR[el];
    g.stroke();
    g.fillStyle = WX_COLOR[el];
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(txt, cx, cy + 1);
  }

  function renderCard(res, theme, o) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var rand = lcg(20261220);

    /* 1) 쪽빛 밤하늘 */
    var sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0a143c');
    sky.addColorStop(0.42, '#132257');
    sky.addColorStop(1, '#070c24');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // 별
    for (var i = 0; i < 180; i++) {
      var sx = rand() * W, sy = rand() * 440, sr = 0.7 + rand() * 2.1, sa = 0.22 + rand() * 0.65;
      g.fillStyle = 'rgba(228,236,255,' + sa.toFixed(2) + ')';
      g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    }

    /* 2) 보름달 · 팔괘 궤도 */
    var mx = 540, my = 176, mr = 88;
    var halo = g.createRadialGradient(mx, my, mr * 0.3, mx, my, mr * 4.4);
    halo.addColorStop(0, 'rgba(255,232,170,0.45)');
    halo.addColorStop(0.4, 'rgba(255,220,150,0.14)');
    halo.addColorStop(1, 'rgba(255,210,130,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(mx, my, mr * 4.4, 0, Math.PI * 2); g.fill();

    g.strokeStyle = 'rgba(216,177,95,0.6)'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(mx, my, mr * 1.95, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(216,177,95,0.3)'; g.lineWidth = 1.4;
    g.beginPath(); g.arc(mx, my, mr * 2.22, 0, Math.PI * 2); g.stroke();
    for (var t = 0; t < 8; t++) {
      var ang = t * Math.PI / 4 + Math.PI / 8;
      var px = mx + Math.cos(ang) * mr * 1.95, py = my + Math.sin(ang) * mr * 1.95;
      g.fillStyle = '#d8b15f';
      g.beginPath(); g.arc(px, py, 5, 0, Math.PI * 2); g.fill();
    }
    var mg = g.createRadialGradient(mx - 28, my - 30, 6, mx, my, mr);
    mg.addColorStop(0, '#fff9ea'); mg.addColorStop(0.55, '#f4e4bb'); mg.addColorStop(1, '#d0b377');
    g.fillStyle = mg;
    g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fill();
    g.save();
    g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.clip();
    [[-26, -18, 21], [17, 8, 17], [-6, 30, 13], [32, -28, 10]].forEach(function (b) {
      var gr = g.createRadialGradient(mx + b[0], my + b[1], 0, mx + b[0], my + b[1], b[2]);
      gr.addColorStop(0, 'rgba(186,162,112,0.3)');
      gr.addColorStop(1, 'rgba(186,162,112,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(mx + b[0], my + b[1], b[2], 0, Math.PI * 2); g.fill();
    });
    g.restore();

    /* 3) 겹겹이 산 실루엣 */
    function mountain(baseY, amp, seed, color, phase) {
      g.beginPath();
      g.moveTo(0, H);
      for (var x = 0; x <= W; x += 10) {
        var xx = x * 0.0035;
        var y = baseY - amp * (
          0.55 * Math.abs(Math.sin(xx * 2.5 + seed)) +
          0.30 * Math.abs(Math.sin(xx * 5.2 + seed * 1.9 + phase)) +
          0.15 * Math.sin(xx * 1.8 + seed * 0.7)
        );
        g.lineTo(x, y);
      }
      g.lineTo(W, H);
      g.closePath();
      g.fillStyle = color;
      g.fill();
    }
    mountain(360, 96, 0.6, '#2d4382', 0);
    mountain(374, 74, 2.3, '#1c2d63', 1.1);
    mountain(388, 52, 4.0, '#0e1842', 2.2);
    g.fillStyle = '#070c24';
    g.fillRect(0, 396, W, H - 396);

    /* 4) 한지 두루마리 패널 */
    var px = 60, py = 378, pw = 960, ph = 884; // 378 .. 1262
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.55)';
    g.shadowBlur = 44; g.shadowOffsetY = 20;
    rr(g, px, py, pw, ph, 30);
    var pg = g.createLinearGradient(0, py, 0, py + ph);
    pg.addColorStop(0, '#f9f3e5'); pg.addColorStop(1, '#ece0c6');
    g.fillStyle = pg; g.fill();
    g.restore();

    // 단청 띠
    g.save();
    rr(g, px, py, pw, ph, 30); g.clip();
    var stripe = ['#cf4b34', '#d8b15f', '#2f9587', '#2f4f9e'];
    for (var s = 0; s < 4; s++) {
      g.fillStyle = stripe[s];
      g.fillRect(px + (pw / 4) * s, py, pw / 4 + 1, 11);
    }
    g.restore();

    // 안쪽 테두리
    g.strokeStyle = 'rgba(140,108,52,0.34)'; g.lineWidth = 2;
    rr(g, px + 16, py + 16, pw - 32, ph - 32, 18); g.stroke();

    // 도장 (테마 글자)
    g.save();
    g.translate(128, 462); g.rotate(-0.06);
    rr(g, -41, -41, 82, 82, 16); g.fillStyle = '#b93a2b'; g.fill();
    g.strokeStyle = 'rgba(245,238,220,0.75)'; g.lineWidth = 2.5;
    rr(g, -35, -35, 70, 70, 11); g.stroke();
    g.fillStyle = '#f5eedc';
    g.font = '700 44px ' + FONT_SERIF;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(theme.seal, 0, 3);
    g.restore();

    // 테마 이름 띠 (가운데)
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 30px ' + FONT_SANS;
    var pillText = theme.name;
    var pillW = g.measureText(pillText).width + 58;
    rr(g, px + pw / 2 - pillW / 2, py + 34, pillW, 52, 26);
    g.fillStyle = theme.accent; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pillText, px + pw / 2, py + 61);

    // 이름(또는 기본 문구)
    var name = (o.name || '').trim();
    g.fillStyle = '#a97f34';
    g.font = '700 42px ' + FONT_SERIF;
    g.fillText(name ? name + ' 님의 사주' : '달 아래, 여덟 글자', px + pw / 2, py + 130);

    // 날짜 줄
    var d = res.dates;
    var dateLine = (o.calendar === 'lunar'
      ? '음력 ' + d.lunarY + '·' + (d.lunarLeap ? '윤' : '') + d.lunarM + '·' + d.lunarD
      : '양력 ' + d.solarY + '·' + d.solarM + '·' + d.solarD + ' (' + res.weekday + ')')
      + (res.hourLabel ? ' · ' + res.hourLabel : ' · 시간 모름')
      + (o.gender === 'm' ? ' · 남' : o.gender === 'f' ? ' · 여' : '');
    g.fillStyle = '#43392a';
    g.font = '600 27px ' + FONT_SANS;
    g.fillText(fitText(g, dateLine, pw - 130), px + pw / 2, py + 180);

    // 네 기둥
    var tileW = 204, tileGap = 16;
    var tilesX0 = px + (pw - (tileW * 4 + tileGap * 3)) / 2;
    var tileY = py + 232, tileH = 292;
    res.pillars.forEach(function (p, idx) {
      var tx = tilesX0 + idx * (tileW + tileGap);
      var cx = tx + tileW / 2;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#a97f34';
      g.font = '700 27px ' + FONT_SERIF;
      g.fillText(p.label, cx, tileY - 22);

      rr(g, tx, tileY, tileW, tileH, 20);
      g.fillStyle = idx === 2 ? '#fffbf2' : 'rgba(255,253,246,0.72)';
      g.fill();
      g.lineWidth = idx === 2 ? 4 : 2;
      g.strokeStyle = idx === 2 ? '#a97f34' : 'rgba(120,95,45,0.35)';
      g.stroke();

      if (p.unknown) {
        g.fillStyle = 'rgba(106,92,68,0.75)';
        g.font = '700 30px ' + FONT_SANS;
        g.fillText('모름', cx, tileY + tileH / 2);
        return;
      }
      var se = GAN_WX[p.gan], ze = ZHI_WX[p.zhi];
      g.fillStyle = WX_COLOR[se];
      g.font = '700 86px ' + FONT_SERIF;
      g.fillText(p.gan, cx, tileY + 74);
      drawTag(g, cx, tileY + 134, se);

      g.save();
      g.strokeStyle = 'rgba(120,95,45,0.35)'; g.lineWidth = 2;
      g.setLineDash([6, 6]);
      g.beginPath(); g.moveTo(tx + 22, tileY + 160); g.lineTo(tx + tileW - 22, tileY + 160); g.stroke();
      g.restore();

      g.fillStyle = WX_COLOR[ze];
      g.font = '700 86px ' + FONT_SERIF;
      g.fillText(p.zhi, cx, tileY + 218);
      drawTag(g, cx, tileY + 268, ze);
    });

    // 오행 미니 막대 5줄
    var wxY0 = py + 566; // 944
    WX.forEach(function (el, i) {
      var y = wxY0 + i * 30;
      var n = res.wxCount[el];
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.fillStyle = WX_COLOR[el];
      g.font = '800 25px ' + FONT_SERIF;
      g.fillText(el + ' ' + WX_HANJA[el], 122, y);
      rr(g, 232, y - 8, 700, 16, 8);
      g.fillStyle = 'rgba(90,70,30,0.14)';
      g.fill();
      if (n > 0) {
        var w = Math.max(26, 700 * n / 8);
        rr(g, 232, y - 8, w, 16, 8);
        g.fillStyle = WX_COLOR[el];
        g.fill();
      }
      g.textAlign = 'right';
      g.fillStyle = '#221c12';
      g.font = '800 25px ' + FONT_SANS;
      g.fillText(n + '개', 966, y);
    });

    // 한 줄 핵심 문장
    var rd = theme.readings[res.dayGan] || theme.readings['甲'];
    var key = firstSentence(rd.s1);
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(122, py + 720); g.lineTo(958, py + 720); g.stroke();
    g.setLineDash([]);

    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#b93a2b';
    g.font = '800 22px ' + FONT_SANS;
    g.fillText('한 마디', px + pw / 2, py + 744);

    g.fillStyle = '#2a2113';
    g.font = '700 30px ' + FONT_SERIF;
    var lines = wrapLines(g, key, 820, 3);
    var ly = py + 780;
    lines.forEach(function (line) {
      g.fillText(line, px + pw / 2, ly);
      ly += 38;
    });

    /* 5) 하단 브랜드 · 주소 · 안내 */
    rr(g, 60, 1284, 38, 38, 9);
    g.fillStyle = '#b93a2b'; g.fill();
    g.strokeStyle = 'rgba(245,238,220,0.6)'; g.lineWidth = 1.5;
    rr(g, 64, 1288, 30, 30, 6); g.stroke();
    g.fillStyle = '#f5eedc';
    g.font = '700 22px ' + FONT_SERIF;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('四', 79, 1304);

    g.textAlign = 'left';
    g.fillStyle = '#f5eedc';
    g.font = '800 30px ' + FONT_SERIF;
    g.fillText('사주 한 장', 110, 1304);

    g.textAlign = 'right';
    g.fillStyle = 'rgba(245,238,220,0.82)';
    g.font = '600 21px ' + FONT_SANS;
    // 카드에는 항상 공식 주소를 적는다 (미리보기 주소에서 저장해도 같은 주소)
    var host = 'sangwonjung19990913.github.io/saju-han-jang';
    g.fillText(fitText(g, host, 560), 1020, 1302);

    g.textAlign = 'center';
    g.fillStyle = 'rgba(245,238,220,0.62)';
    g.font = '500 20px ' + FONT_SANS;
    g.fillText('오락·참고용 · 의료·법률·투자 같은 중요한 결정의 근거가 아니에요', W / 2, 1331);

    return cv;
  }

  function dateStamp() {
    var d = new Date();
    return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate());
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1500);
    toast('카드 이미지를 저장했어요!');
  }

  function saveCard() {
    if (!state.res || !state.theme || !state.o) return;
    var cv;
    try { cv = renderCard(state.res, state.theme, state.o); }
    catch (e) { toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
    var filename = 'saju-han-jang_' + state.theme.id + '_' + dateStamp() + '.png';
    var btn = $('btn-card');
    if (btn) btn.disabled = true;

    function handleBlob(blob) {
      if (btn) btn.disabled = false;
      if (!blob) { toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
      var file = null;
      var touch = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
      try { file = new File([blob], filename, { type: 'image/png' }); } catch (e) { file = null; }
      // 모바일(터치 기기)에서는 공유 시트를 먼저, 데스크톱은 바로 내려받기
      if (file && touch && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({
          files: [file],
          title: '사주 한 장 — ' + state.theme.name,
          text: state.theme.hook + ' · 사주 한 장'
        }).then(function () {
          toast('공유 창을 열었어요!');
        }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          downloadBlob(blob, filename);
        });
      } else {
        downloadBlob(blob, filename);
      }
    }

    try {
      if (cv.toBlob) cv.toBlob(handleBlob, 'image/png');
      else {
        var parts = cv.toDataURL('image/png').split(',');
        var bin = atob(parts[1]);
        var arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        handleBlob(new Blob([arr], { type: 'image/png' }));
      }
    } catch (e) {
      if (btn) btn.disabled = false;
      toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.');
    }
  }

  /* ============================================================
     시작
     ============================================================ */
  window.SajuOne = {
    calc: calc,
    validate: validateInput,
    renderCard: renderCard,
    buildQuery: buildQuery,
    getState: function () { return state; }
  };

  /* ---------- 홈 히어로: 아가씨 말풍선 ---------- */
  function initMascot() {
    var bubble = $('mascot-bubble');
    if (!bubble) return;
    var goBtn = $('mascot-go');
    var textEl = $('mascot-text');
    function mascotLines() {
      return [
        tr('home.mascot.0', '오늘의 운세를 한번 볼까요?'),
        tr('home.mascot.1', '태어난 날을 알려주시면 여덟 글자를 펼쳐 볼게요.'),
        tr('home.mascot.2', '어떤 사주가 궁금하세요? 여기 재미난 운세가 많아요.'),
        tr('home.mascot.3', '마음에 드는 사주를 골라 보세요.')
      ];
    }
    var lines = mascotLines();
    var idx = 0, timer = null;
    var reduce = reduceMotion();
    function typeLine(line, done) {
      markTalk(line);
      Bgm.pluck([523.25, 659.25]);
      if (idx === 0 && !typeLine._greeted) {
        // 첫 등장: 아가씨가 말을 걸며 살짝 인사
        typeLine._greeted = true;
        try { window.dispatchEvent(new CustomEvent('mascot-greet')); } catch (e) {}
      }
      if (reduce) { textEl.textContent = line; timer = setTimeout(done, 4200); return; }
      var i = 0;
      textEl.textContent = '';
      clearInterval(timer); clearTimeout(timer);
      timer = setInterval(function () {
        i += 1;
        textEl.textContent = line.slice(0, i);
        if (i >= line.length) {
          clearInterval(timer);
          timer = setTimeout(next, 3000);
        }
      }, 55);
    }
    function next() { idx = (idx + 1) % lines.length; typeLine(lines[idx], next); }
    function go() {
      try { window.dispatchEvent(new CustomEvent('mascot-greet')); } catch (e) {}
      var target = $('themes');
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
    if (goBtn) goBtn.addEventListener('click', go);
    if (reduce) {
      textEl.textContent = lines[0];
    } else {
      setTimeout(function () { typeLine(lines[0], next); }, 900);
    }
    window.addEventListener('saju:langchange', function () {
      lines = mascotLines();
      idx = 0;
      clearInterval(timer); clearTimeout(timer);
      textEl.textContent = lines[0];
    });
  }

  function initScrim() {
    function upd() { document.body.classList.toggle('is-scrolled', window.scrollY > 40); }
    window.addEventListener('scroll', upd, { passive: true });
    upd();
  }

  function boot() {
    initHome();
    initSaju();
    initMascot();
    Bgm.init();
    initScrim();
    if (window.SajuI18n && window.SajuI18n.onChange) {
      window.SajuI18n.onChange(function () {
        initHome();
        Bgm.syncBtn();
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

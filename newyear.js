/* 사주 한 장 — 2027 정미년 신년사주 특집 (newyear.html)
   * 계산: vendor/lunar.js (lunar-javascript 1.7.9, MIT) — 완전히 브라우저 안에서만 동작
   * 서버 전송·저장·쿠키·추적 없음. 입력값은 URL 쿼리에만 담겨 공유·새로고침에 쓰인다.
   * 내용: 랜딩 → 선택형 질문(궁금한 것·관계·하는 일) → 기본 정보 → 두루마리 결과(총운·맞춤 풀이·1~3월 상세·4~12월 예고·카드 저장) */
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
  var DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var ZHI_MAIN_GAN = { 子: '癸', 丑: '己', 寅: '甲', 卯: '乙', 辰: '戊', 巳: '丙', 午: '丁', 未: '己', 申: '庚', 酉: '辛', 戌: '戊', 亥: '壬' };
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

  var YEAR = 2027;
  var YEAR_GZ = '丁未';
  var YEAR_GAN = '丁';
  var YEAR_ZHI = '未';

  var FONT_SERIF = '"Noto Serif KR", "Apple SD Gothic Neo", "NanumMyeongjo", "Nanum Myeongjo", serif';
  var FONT_SANS = '"Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
  var SITE_HOST = 'sangwonjung19990913.github.io/saju-han-jang';
  var HERO_LINE = '새해가 왔어요. 2027년의 바람은 어느 쪽에서 부는지, 내가 당신의 여덟 글자로 읽어 드릴게요.';

  /* ============================================================
     작은 도우미
     ============================================================ */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function parseDateStr(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    return { y: +m[1], m: +m[2], d: +m[3] };
  }
  function elLabel(el) { return el + '(' + WX_HANJA[el] + ')'; }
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
  function isYang(g) { return '甲丙戊庚壬'.indexOf(g) !== -1; }

  /* ---------- 다국어 도우미 (i18n.js) ---------- */
  function L() { return (window.SajuI18n && window.SajuI18n.getLang) ? window.SajuI18n.getLang() : 'ko'; }
  function T(key, fallback, vars) {
    if (window.SajuI18n && window.SajuI18n.t) return window.SajuI18n.t(key, vars, fallback);
    return fallback;
  }
  function elName(el) { return T('ny.el.' + el, el); }
  function elLabelL(el) {
    if (L() === 'ko') return el + '(' + WX_HANJA[el] + ')';
    var nm = elName(el);
    if (L() === 'en') return nm + ' (' + WX_HANJA[el] + ')';
    return nm;
  }
  function elListL(list) {
    if (L() === 'ko') return list.map(elLabel).join('·');
    var sep = L() === 'en' ? ' and ' : (L() === 'ja' ? '・' : '、');
    return list.map(elName).join(sep);
  }
  function glyphTag(el) {
    var nm = elName(el);
    return nm === WX_HANJA[el] ? nm : nm + ' ' + WX_HANJA[el];
  }
  function monthName(m) { return T('ny.monthname.' + m, m + '월', { m: m }); }
  function monthLabel(m) { return T('ny.res.month.no', m + '월', { m: m, mn: monthName(m) }); }
  function pillarLabel(p) {
    var map = { year: ['ny.res.pillar.label.year', '연주'], month: ['ny.res.pillar.label.month', '월주'], day: ['ny.res.pillar.label.day', '일주'], time: ['ny.res.pillar.label.time', '시주'] };
    var m = map[p.key] || [null, p.label];
    return T(m[0], p.label || m[1]);
  }
  function hourLabelL(res) {
    if (res.hour === null || res.hour === undefined) return T('ny.hour.unknown', '시간 모름');
    var z = res.hourZhi;
    var zl = (L() === 'en') ? T('ny.zhi.' + z, ZHI_KO[z]) : z;
    return T('ny.hour.opt', res.hour + '시 (' + ZHI_KO[z] + '시)', { h: res.hour, z: zl });
  }
  function termText(term) {
    if (L() === 'ko') return term.text;
    var name = T('ny.term.' + term.h, term.dis, { h: term.h });
    if (!term.month) return T('ny.term.approx', term.text, { name: name });
    return T('ny.term.from', term.text, { name: name, m: term.month, d: term.day, h: term.hour });
  }

  /* ============================================================
     풍악(고전 음악) BGM + 짧은 연출음 — app.js와 같은 방식 (순수 HTMLAudioElement)
     * audio/pungnyu.mp3 (78초 루프) — 기본 켜짐, localStorage 'saju-bgm' 유지
     * 첫 사용자 제스처 안에서 play()를 부른다 (iOS Safari 자동재생 제한 대응)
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
    function unlock(ev) {
      var t = ev && ev.target;
      if (t && t.closest && t.closest('#bgm-btn')) return;
      if (!on) { unbindUnlock(); return; }
      ensureCtx();
      play();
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
        if (on) bindUnlock();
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
      if (!silent) toast(on ? T('common.bgm.toast_on', '풍악을 켰어요. 긴장이 감도는 풍악이 흘러요.') : T('common.bgm.toast_off', '풍악을 껐어요.'));
    }
    function pluck(notes) {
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
      btn.setAttribute('aria-label', on ? T('common.bgm.off', '풍악 끄기') : T('common.bgm.on', '풍악 켜기'));
      var lb = btn.querySelector('.bgm-btn__label');
      if (lb) lb.textContent = on ? T('common.bgm.off', '풍악 끄기') : T('common.bgm.on', '풍악 켜기');
      var hint = btn.querySelector('.bgm-btn__hint');
      if (hint) hint.hidden = !(on && !started);
    }
    function init() {
      var btn = document.getElementById('bgm-btn');
      syncBtn();
      if (btn) {
        btn.addEventListener('click', function () {
          if (on && !started) { unbindUnlock(); ensureCtx(); play(); return; }
          setOn(!on);
        });
      }
      if (on) {
        ensureEl();
        play();
      }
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
    V.talkUntil = now + Math.max(1200, String(text || '').length * 42 + 500);
  }

  /* ============================================================
     2027 정미년 내용 데이터 (원문 창작 · 결정론적)
     ============================================================ */

  // 일간별 2027 정미년 총운 두 문단 · 핵심 한 줄 · 맺음 한 줄
  var DAY_READINGS = {
    '甲': {
      p1: '甲木 일간에게 2027 정미년은 내 안의 생각과 재주를 세상에 꺼내 보이는 상관(傷官)의 해요. 丁火는 어둠을 밝히는 촛불처럼 당신의 말과 손끝을 비추고, 未土는 정재(正財)로 그 씨앗이 알맞은 결실을 맺도록 돕소. 무언가를 새로 배워 남에게 보여 주는 자리에서 내년의 문이 열리오.',
      p2: '다만 상관은 기세가 좋은 만큼 말이 앞서기 쉬우니, 고개 숙일 줄 아는 겸손이 내년의 재물을 지켜 줄 것이오. 큰 나무가 곧게 자라되 바람을 피하지 않듯, 2월과 3월에 작은 시작 하나를 골라 첫 걸음을 떼면 한 해의 방향이 잡히오.',
      key: '내 안의 것을 꺼내 보일수록 길이 열리는 해.',
      close: '큰 나무는 바람을 탓하지 않고, 제 뿌리를 깊이 내리오.'
    },
    '乙': {
      p1: '乙木 일간에게 2027 정미년은 부드럽게 감기는 덩굴이 촛불을 만나는 식신(食神)의 해요. 丁火가 당신의 섬세한 감각을 비추고, 未土는 편재(偏財)로 뜻밖의 수입과 인연의 자리를 만들어 주오. 마음에 드는 것을 오래 즐기며 해 보이는 자리에서 재물이 따라오니, 억지로 밀어붙이기보다 흐름을 타는 쪽이 길하오.',
      p2: '편재는 왔다가 가기 쉬우니, 작은 돈도 기록으로 남겨 두면 내년의 살림이 단단해지오. 2월과 3월에 새 사람과 새 일이 가볍게 문을 두드리니, 인연을 겁내지 말고 한 번의 만남을 오래 이어 보시오.',
      key: '흐름을 타면 뜻밖의 재물과 인연이 따라오는 해.',
      close: '덩굴은 기댈 곳을 잘 고를 때 가장 높이 오르오.'
    },
    '丙': {
      p1: '丙火 일간에게 2027 정미년은 한낮의 해가 촛불을 만나 겁재(劫財)의 기운이 오가는 해요. 동료와 경쟁이 가까워지고, 未土는 상관(傷官)으로 그 뜨거운 열기를 표현과 결과로 바꾸어 내오. 내가 가진 빛을 함께 나누는 자리에서 오히려 기회가 커지오.',
      p2: '다만 함께 이기려는 마음이 지나치면 실속이 빠질 수 있으니, 나눌 몫과 지킬 몫을 미리 정해 두시오. 기세를 자랑하기보다 마무리를 잘 보이는 자리가 귀하오. 5월과 6월에 열기가 가장 높으니, 한여름의 속도를 스스로 다스리시오.',
      key: '함께할수록 크고, 나눌 줄 알수록 남는 해.',
      close: '해는 지는 듯하다가도 다음 날 다시 떠오르오.'
    },
    '丁': {
      p1: '丁火 일간에게 2027 정미년은 나와 같은 불꽃이 다시 불어오는 비견(比肩)의 해요. 세운의 천간이 일간과 같은 기운이라, 내가 내 편이 되어 주는 해요. 未土는 식신(食神)으로 그 기운을 먹고 자라게 하니, 내가 직접 나서는 자리를 아끼지 마시오.',
      p2: '비견은 고집이 세지기 쉬우니, 다른 사람의 말을 반쯤 들을 줄 알면 더 멀리 가오. 작은 촛불 하나를 오래 켜 두는 마음으로, 2월과 3월에 시작한 일을 조급해하지 말고 익히시오.',
      key: '내가 나서는 자리에서 운이 열리는 해.',
      close: '작은 촛불도 오래 켜 두면 방 하나가 환해지오.'
    },
    '戊': {
      p1: '戊土 일간에게 2027 정미년은 큰 산에 따뜻한 촛불이 비치는 정인(正印)의 해요. 배움과 자격, 윗사람의 도움이 내 편이 되고, 未土는 겁재(劫財)로 땅이 넓어지며 함께 나눌 사람이 늘어나오. 한번 맡은 일을 끝까지 해내는 믿음이 책이 되어 돌아오오.',
      p2: '다만 주변과 재물을 나누는 일이 잦으니, 내 살림의 눈금을 흐트러뜨리지 마시오. 2월부터 3월에 배움의 결실이 첫 자리와 수입으로 이어지니, 미루던 공부나 자격에 손을 대기 좋은 해요.',
      key: '배움이 내 살림을 받쳐 주는 해.',
      close: '큰 산은 움직이지 않아도 사람들이 산을 찾아오오.'
    },
    '己': {
      p1: '己土 일간에게 2027 정미년은 밭흙이 촛불을 받아 편인(偏印)이 이는 해요. 남다른 감각과 조용한 재주가 손에 잡히는 기운이라, 남들은 잘 만지지 않는 분야에서 소득을 찾기 좋소. 未土는 비견(比肩)으로 내 땅을 단단하게 하니, 흔들리지 않고 버티는 힘이 곧 재산이오.',
      p2: '다만 생각이 앞서고 손이 늦어지지 않게 하시오. 마음속으로만 그리던 계획을 2월과 3월에 종이 위로 꺼내 적으면, 반드시 거둘 때가 찾아오오.',
      key: '남다른 재주로 조용히 쌓이는 해.',
      close: '좋은 밭은 한 해를 묵혀야 다음 해가 풍년이오.'
    },
    '庚': {
      p1: '庚金 일간에게 2027 정미년은 강철이 촛불의 단련을 받는 정관(正官)의 해요. 자리와 책임, 공식의 무대가 당신 앞에 서며, 未土는 정인(正印)으로 그 이름을 단단히 받쳐 주오. 관인상생(官印相生)의 좋은 결이라 시험·자격·승진·계약처럼 공식의 길로 나아가면 길이 열리오.',
      p2: '다만 책임을 혼자 떠안지 말고, 아는 윗사람과 어른의 조언을 빌리시오. 2월과 3월에 공식의 문이 열리니, 서류와 약속을 꼼꼼히 챙겨 준비하시오.',
      key: '공식의 길과 책임의 자리에서 이름이 오르는 해.',
      close: '강철은 벼릴수록 단단해지지만, 벼리는 데는 시간이 걸리오.'
    },
    '辛': {
      p1: '辛金 일간에게 2027 정미년은 보석이 촛불 앞에서 빛을 갈고닦는 칠살(七殺)의 해요. 압박과 경쟁이 있지만 그 안에서 단단해지는 해라, 겁나는 자리일수록 피하지 말고 부딪히시오. 未土는 편인(偏印)으로 위기 속에서도 요령과 감각을 주오.',
      p2: '다만 칠살은 몸과 마음을 쉽게 지치게 하니, 잠과 식사를 챙기며 리듬을 지키시오. 5월과 6월에 압박이 가장 크니, 그때일수록 혼자 견디지 말고 곁의 사람에게 기대시오.',
      key: '압박을 갈고닦아 빛나는 해.',
      close: '보석은 작아도 제 빛을 아는 자리에서 가장 반짝이오.'
    },
    '壬': {
      p1: '壬水 일간에게 2027 정미년은 큰 물이 촛불과 만나 정재(正財)가 흐르는 해요. 돈과 현실적인 결실이 눈앞에 들어오며, 未土는 정관(正官)으로 그 돈이 자리와 책임으로 이어지게 하오. 재생관(財生官)의 좋은 결이라, 돈을 벌어 관리하고 책임을 지는 자리로 나아가기 좋소.',
      p2: '다만 물은 넘치면 둑을 무너뜨리니, 지출과 속도를 스스로 조절하시오. 2월과 3월에 새로운 출처가 보이면 작게라도 기록해 두고, 7월 일곱째 달에는 한 해의 절반을 돌아보시오.',
      key: '흐르는 돈이 내 자리를 만들어 주는 해.',
      close: '바다는 모든 강을 받지만 제 그릇은 잃지 않소.'
    },
    '癸': {
      p1: '癸水 일간에게 2027 정미년은 이슬비가 촛불을 만나 편재(偏財)가 이는 해요. 고정된 월급 너머로 작은 횡재와 부업의 기회가 스며들며, 未土는 칠살(七殺)로 그 기회가 나를 단련하는 압박으로 다가오오.',
      p2: '얻기 좋은 해인 만큼 지키는 일이 관건이니, 계약서와 약속을 눈으로 확인하시오. 이슬방울이 모여 아침 풀밭을 적시듯, 작은 수입을 1월부터 차곡차곡 모으면 3월 무렵 첫 결실을 보오.',
      key: '스며드는 기회를 지켜 내는 해.',
      close: '이슬방울이 모이면 아침 풀밭을 다 적시오.'
    }
  };

  // 궁금한 것 5가지 (질문 문구는 플랜에 정한 그대로)
  var WORRIES = [
    { id: 'money', label: '돈이 모이는 때가 궁금해요', short: '돈', title: '2027년, 돈은 어디서 모이는가' },
    { id: 'love', label: '새로운 인연이 찾아올지 궁금해요', short: '인연', title: '2027년, 인연은 어디서 오는가' },
    { id: 'work', label: '일에서 기회를 잡고 싶어요', short: '일', title: '2027년, 일의 기회는 어느 때인가' },
    { id: 'study', label: '공부와 시험을 잘 준비하고 싶어요', short: '공부', title: '2027년, 공부와 시험은 어떻게 흐르는가' },
    { id: 'year', label: '열두 달의 흐름이 궁금해요', short: '열두 달', title: '2027년, 열두 달의 큰 흐름' }
  ];

  var RELATIONS = [
    { id: 'none', label: '선택 안 함' },
    { id: 'single', label: '싱글' },
    { id: 'dating', label: '연애 중' },
    { id: 'married', label: '기혼' },
    { id: 'after', label: '이별·이혼 후' }
  ];

  var JOBS = [
    { id: 'none', label: '선택 안 함' },
    { id: 'office', label: '직장' },
    { id: 'seeking', label: '구직·이직' },
    { id: 'biz', label: '사업·자영업' },
    { id: 'free', label: '프리랜서' },
    { id: 'study', label: '학업·시험' },
    { id: 'care', label: '가사·돌봄' },
    { id: 'rest', label: '쉬는 중' },
    { id: 'custom', label: '직접 입력' }
  ];

  // 오행(일간) × 궁금한 것 맞춤 풀이
  var WX_WORRY = {
    목: {
      money: '2027년 당신의 돈은 ‘새로 심어 키운 씨앗’에서 옵니다. 丁火 상관이 未土 정재를 낳는 식상생재(食傷生財)의 해라, 배운 재주를 남에게 보여 주는 일이 곧 수입이 되오. 2월과 3월에 새로 시작한 일에 손을 붙이면, 4월 이후 그 씨앗이 조금씩 불어날 것이오.',
      love: '2027년 당신의 인연은 ‘함께 자라나는 사람’에서 찾아옵니다. 丁火 상관이 나의 감정을 솔직하게 표현하게 하고, 未土 정재가 그 말이 현실의 만남으로 이어지게 하오. 2월과 3월에 마음을 열어 보인 자리에서 인연이 싹트니, 계산보다 먼저 다가가시오.',
      work: '2027년 당신의 일은 ‘내 재주를 꺼내 보이는 무대’가 열립니다. 丁火 상관이 기획과 발표의 기운을 주고 未土 정재가 그 결과를 수입으로 맺어 주는 해요. 2월과 3월에 맡고 싶던 일이 눈앞에 오면 주저하지 말고 손을 드시오.',
      study: '2027년 당신의 공부는 ‘배운 것을 말과 글로 꺼내 보일 때’ 실력이 됩니다. 丁火 상관이 표현력과 응용력을 살려 주고 未土 정재가 결과를 눈에 보이게 맺어 주는 해요. 2월과 3월에 기초를 다지고 4월 이후 실전에 옮기면 좋소.',
      year: '2027년 당신의 한 해는 ‘배우고 보여 주고 거두는’ 순서로 흐릅니다. 1월에 정리하고 2~3월에 새 씨앗을 심으면, 봄과 여름에 丁火 상관의 기세로 꺼내 보이고 가을에 未土 정재로 거두는 그림이오. 5월과 6월의 들뜬 속도만 다스리면 한 해가 알차오.'
    },
    화: {
      money: '2027년 당신의 돈은 ‘함께 나눌수록 커지는’ 쪽에서 옵니다. 未土 식상이 丁火 겁재의 열기를 결과물로 바꾸어 내는 해라, 내가 표현하고 만든 것을 동료와 나눌 때 수입이 따라오오. 단, 5월과 6월에는 지출이 함께 커지니 나눌 몫과 지킬 몫을 미리 정해 두시오.',
      love: '2027년 당신의 인연은 ‘곁에서 함께 빛나는 사람’에서 찾아옵니다. 丁火 겁재로 친구·동료와의 거리가 가까워지고, 未土 식상으로 표현하는 만큼 마음이 전해지는 해요. 다만 5월과 6월에는 열기가 앞서 속도를 재촉하기 쉬우니, 상대의 걸음에 맞추시오.',
      work: '2027년 당신의 일은 ‘동료와 함께 성과를 내는 자리’에서 기회가 옵니다. 丁火 겁재로 경쟁자가 아니라 함께 할 사람이 가까워지고, 未土 식상으로 만들어 낸 결과가 평가받는 해요. 5월과 6월의 열기를 지나 7월에 한 번 매듭짓는 마음가짐이 중요하오.',
      study: '2027년 당신의 공부는 ‘함께 공부할 사람’을 만날 때 빛이 납니다. 丁火 겁재로 자극을 주는 동료가 생기고 未土 식상으로 이해한 것을 남에게 설명하며 실력이 굳는 해요. 5월과 6월에 집중력이 흔들리니, 시험 일정을 미리 달력에 박아 두시오.',
      year: '2027년 당신의 한 해는 ‘함께 모여 결과를 내는’ 순서로 흐릅니다. 1월에 지난해를 매듭짓고 2~3월에 사람을 만나 힘을 합치면, 6월 전후의 열기를 지나 가을에 결과물이 남는 해요. 11월과 12월에는 쉬며 다음 해를 그리시오.'
    },
    토: {
      money: '2027년 당신의 돈은 ‘버티는 자리에서 나오는’ 쪽입니다. 丁火 정인이 나를 받쳐 주고 未土 겁재가 땅을 넓히는 해라, 지금 자리의 신뢰가 곧 수입이 되오. 남의 돈을 대신 내거나 보증을 서는 일만 피하면, 2월과 3월에 배운 것이 첫 결실로 돌아오오.',
      love: '2027년 당신의 인연은 ‘믿음을 주는 사람’에서 찾아옵니다. 丁火 정인이 내 마음을 따뜻하게 받쳐 주고 未土 겁재로 곁의 사람이 늘어나는 해라, 오래 알고 지낸 사이에서 새로운 마음이 싹트기 좋소. 2월과 3월에 모임 자리를 한 번 더 가 보시오.',
      work: '2027년 당신의 일은 ‘한 번 맡으면 끝까지 해내는 신뢰’가 기회로 바뀝니다. 丁火 정인이 배움과 자격으로 나를 받쳐 주고 未土 겁재로 일의 폭이 넓어지는 해라, 지금 자리에서 인정받기 좋소. 2월과 3월에 새로운 자격이나 교육에 손을 대면 한 해 내내 힘이 되오.',
      study: '2027년 당신의 공부는 ‘꾸준히 앉아 있는 힘’이 가장 큰 무기입니다. 丁火 정인이 배움의 문을 열어 주고 未土 겁재로 흔들리지 않는 기반을 주는 해라, 급하게 벼락치기하기보다 매일 조금씩 쌓으시오. 2월과 3월에 만든 공부 리듬이 한 해를 좌우하오.',
      year: '2027년 당신의 한 해는 ‘기반을 다지고 넓히는’ 순서로 흐릅니다. 1월에 살림을 살피고 2~3월에 배움과 자격에 투자하면, 한 해 내내 丁火 정인의 도움과 未土 겁재의 사람들이 남는 해요. 재물을 나누는 일만 살펴 조절하시오.'
    },
    금: {
      money: '2027년 당신의 돈은 ‘이름과 자리가 값이 되는’ 쪽에서 옵니다. 丁火 정관이 자리를 주고 未土 정인이 그것을 받쳐 주는 관인상생의 해라, 승진·자격·계약처럼 공식의 길에서 수입이 자라오. 2월과 3월에 서류와 준비를 갖추면, 한 해의 살림이 단단해질 것이오.',
      love: '2027년 당신의 인연은 ‘서로의 자리를 존중하는 사람’과 이어집니다. 丁火 정관이 관계의 이름과 약속을 분명하게 하고, 未土 정인이 그 사이를 넉넉하게 받쳐 주오. 2월과 3월에 공식적인 자리나 소개에서 인연이 트이기 좋으니, 격식을 차린 만남을 두려워하지 마시오.',
      work: '2027년 당신의 일은 ‘공식의 무대’에서 기회가 옵니다. 丁火 정관이 책임과 직책을 주고 未土 정인이 그 이름을 받쳐 주는 관인상생의 해라, 시험·승진·계약·이직 모두 공식의 길로 가야 결이 맞소. 2월과 3월에 준비를 마치시오.',
      study: '2027년 당신의 공부는 ‘공식 시험과 자격’에서 결실을 봅니다. 丁火 정관이 시험의 문을 열고 未土 정인이 그 문을 통과할 실력을 받쳐 주는 해라, 자격증·시험·면접처럼 격식 있는 자리에 좋소. 2월과 3월에 지원할 곳을 정하고 서류를 준비하시오.',
      year: '2027년 당신의 한 해는 ‘준비하고 공식의 문을 여는’ 순서로 흐릅니다. 1월에 정리하고 2~3월에 서류와 자격을 갖추면, 봄과 여름에 丁火 정관의 무대가 열리고 가을에 未土 정인의 결실이 남는 해요. 서두르지 말고 순서를 지키시오.'
    },
    수: {
      money: '2027년 당신의 돈은 ‘흐르며 자리를 잡는’ 쪽에서 옵니다. 丁火 정재가 눈앞에 결실로 들어오고 未土 정관이 그 돈을 책임과 자리로 이어 주는 해라, 벌어들이는 만큼 관리가 중요하오. 2월과 3월에 새 수입의 물꼬가 보이면 작게라도 기록해 두시오.',
      love: '2027년 당신의 인연은 ‘현실을 함께 챙기는 사람’과 이어집니다. 丁火 정재로 마음이 현실적인 자리에서 만나고 未土 정관으로 책임 있는 만남으로 자라오. 2월과 3월에 일이나 공부를 통해 가까워진 사람에게서 인연의 기미가 보이오.',
      work: '2027년 당신의 일은 ‘돈이 움직이는 자리’에서 기회가 옵니다. 丁火 정재로 보수가 오르는 자리가 보이고, 未土 정관으로 그 자리가 책임 있는 이름으로 바뀌는 해요. 2월과 3월에 제안이나 계약이 오면 조건을 눈으로 확인하고 받아들이시오.',
      study: '2027년 당신의 공부는 ‘실무와 연결된 공부’에서 성과가 납니다. 丁火 정재로 배운 것이 돈이나 결과와 이어지고 未土 정관으로 책임 있는 자리를 주는 해요. 2월과 3월에 실전 문제를 풀어 보며 감각을 익히시오.',
      year: '2027년 당신의 한 해는 ‘돈이 들어오고 자리가 잡히는’ 순서로 흐릅니다. 1월에 살림을 매듭짓고 2~3월에 새 수입의 물꼬를 트면, 여름의 열기를 지나 가을에 책임 있는 이름이 붙는 해요. 지출과 속도만 조절하면 한 해가 넉넉하오.'
    }
  };

  var REL_CTX = {
    none: '관계는 따로 고르지 않으셨으니, 사람과의 인연은 어느 쪽으로도 열어 두고 보았소.',
    single: '지금은 홀로이시오. 2027년에는 새로운 인연을 받아들일 자리를 넓게 열어 두시오.',
    dating: '지금은 연인이 있는 몸이오. 내년에는 두 사람의 속도와 방향을 맞춰 보는 달이 늘어나오.',
    married: '이미 가정을 이룬 몸이오. 내년에는 설렘보다 생활의 리듬과 신뢰가 인연의 바탕이 되오.',
    after: '한 번의 인연을 매듭지은 자리이오. 서두르지 말고 내 마음을 먼저 돌보는 시간이 내년의 밑거름이 되오.'
  };

  var JOB_CTX = {
    none: '하는 일은 따로 적지 않으셨으니, 일의 흐름은 넓게 보았소.',
    office: '직장에 다니고 계시오. 맡은 자리에서의 평가와 새로운 기회를 함께 살펴보았소.',
    seeking: '구직·이직 중이시오. 내년 첫 몇 달은 자리를 고르는 데 필요한 신호를 읽기 좋은 때요.',
    biz: '사업·자영업을 하고 계시오. 매출의 리듬과 거래처·동료와의 관계를 중심으로 보았소.',
    free: '프리랜서로 일하고 계시오. 일의 매듭과 다음 계약이 이어지는 시기를 살펴보았소.',
    study: '학업·시험의 자리에 있소. 집중이 오래가는 달과 흔들리는 달을 나누어 보았소.',
    care: '가사·돌봄에 시간을 쓰고 계시오. 내년에는 남을 돌보는 일과 내 몫을 함께 챙기는 것이 중요하오.',
    rest: '지금은 쉬고 있는 중이오. 재충전의 시간을 일의 흐름으로 이어 붙이는 법을 보았소.',
    custom: '직접 적어 주신 "{x}" — 그 일의 흐름을 2027년의 기운에 견주어 보았소. 적어 주신 분야의 세부 사정까지는 알 수 없어, 한 해의 큰 기운에 기대어 읽었소.'
  };

  var WORRY_NUDGE = {
    money: '내년의 돈은 서두르는 손보다 오래 쥐는 손에 머무오.',
    love: '마음을 열되 조급해하지 않으면 인연은 제때 찾아오오.',
    work: '기회가 보이면 한 발 먼저 손을 들되, 약속은 글로 남기시오.',
    study: '오늘 푼 한 문제가 내년의 합격을 만드오.',
    year: '달력을 벽에 걸고, 내가 움직일 달을 표시해 두시오.'
  };

  // 절기로 나눈 12달 (1~3월 상세, 4~12월 티저)
  var MONTH_INFO = {
    1: { kw: '정리와 준비', intro: '한 해의 문턱에서 지난해를 매듭짓고 새해의 그릇을 닦는 달이오. 무리하게 벌이기보다 계획을 다듬는 쪽이 길하오.' },
    2: { kw: '출발과 기획', intro: '입춘이 지나며 새로운 기운이 싹트는 달이오. 작은 시작 하나를 골라 첫 걸음을 떼기에 좋소.' },
    3: { kw: '성장과 펼침', intro: '봄기운이 오르며 사람과 기회가 함께 문을 두드리는 달이오. 만남의 자리를 가벼이 여기지 마시오.' },
    4: { kw: '확장과 조율', teaser: '문이 넓어지는 달 — 벌이기 전에 조율하는 이가 이기오.' },
    5: { kw: '표현과 주목', teaser: '내 이야기를 꺼내 놓기 좋은 달 — 말이 지나치면 흠이 되오.' },
    6: { kw: '열기와 추진', teaser: '한여름의 기세 — 속도를 다스리는 이가 남는 달이오.' },
    7: { kw: '점검과 중심', teaser: '세운과 같은 간지의 달 — 나를 돌아보면 한 해의 방향이 잡히오.' },
    8: { kw: '결단과 수확', teaser: '미루던 일을 매듭짓기 좋은 달 — 성급한 손절은 금물이오.' },
    9: { kw: '정리와 다듬기', teaser: '거두어들이고 다듬기 좋은 달 — 서두르지 마시오.' },
    10: { kw: '평가와 안정', teaser: '드러난 실력이 값이 되는 달 — 겸손이 곧 재물이오.' },
    11: { kw: '휴식과 충전', teaser: '쉼 속에서 다음 해의 그림이 그려지는 달이오.' },
    12: { kw: '결산과 새 문', teaser: '한 해를 마무리하고 새해의 문을 여는 달이오.' }
  };

  var TERM_DATA = [
    { h: '小寒', dis: '소한(小寒)' },
    { h: '立春', dis: '입춘(立春)' },
    { h: '惊蛰', dis: '경칩(驚蟄)' },
    { h: '清明', dis: '청명(清明)' },
    { h: '立夏', dis: '입하(立夏)' },
    { h: '芒种', dis: '망종(芒種)' },
    { h: '小暑', dis: '소서(小暑)' },
    { h: '立秋', dis: '입추(立秋)' },
    { h: '白露', dis: '백로(白露)' },
    { h: '寒露', dis: '한로(寒露)' },
    { h: '立冬', dis: '입동(立冬)' },
    { h: '大雪', dis: '대설(大雪)' }
  ];

  var SHISHEN_TEXT = {
    비겁: {
      opp: '동료·친구와 힘을 합치기 좋은 달이오. 함께하는 자리에서 기회가 오니 내 몫만 앞세우지 마시오.',
      cau: '욕심과 자존심의 경쟁이 과해지면 실속이 빠지오. 한 걸음 물러서는 지혜가 필요하오.'
    },
    식상: {
      opp: '내 생각을 밖으로 꺼내기 좋은 달이오. 발표·제안·새로운 시도가 통하니 손을 드시오.',
      cau: '말이 앞서 생기는 오해에 조심하시오. 한 번 더 듣고 나서 말하시오.'
    },
    재성: {
      opp: '돈과 실무가 움직이는 달이오. 수입·계약·거래에 눈을 크게 뜨고 기회를 놓치지 마시오.',
      cau: '들뜬 지출과 무리한 약속은 금물이오. 지갑의 눈금을 지키시오.'
    },
    관성: {
      opp: '책임과 자리가 오가는 달이오. 윗사람·시험·직책의 기회를 잡기 좋소.',
      cau: '규칙과 책임이 무겁게 눌리니 일정에 여유를 두시오.'
    },
    인성: {
      opp: '배움과 준비가 힘이 되는 달이오. 공부·서류·자격에 집중하기 좋소.',
      cau: '생각만 깊어지고 실행이 늦어지지 않게 하시오.'
    }
  };

  /* ============================================================
     사주 계산 (lunar-javascript)
     ============================================================ */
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

  function termInfo(year, m) {
    var base = TERM_DATA[m - 1];
    try {
      var l = Solar.fromYmdHms(year, 1, 15, 12, 0, 0).getLunar();
      var tbl = l.getJieQiTable();
      var s = tbl && tbl[base.h];
      if (s) {
        var mo = s.getMonth(), d = s.getDay(), hr = s.getHour();
        return { h: base.h, dis: base.dis, text: base.dis + ' ' + mo + '월 ' + d + '일 ' + hr + '시 무렵', month: mo, day: d, hour: hr };
      }
    } catch (e) {}
    return { h: base.h, dis: base.dis, text: base.dis + ' 무렵', month: 0, day: 0, hour: 0 };
  }

  function validateInput(o) {
    if (o.calendar === 'solar') {
      if (!(o.y >= 1900 && o.y <= 2100)) return T('ny.err.date.range', '태어난 날을 1900년부터 2100년 사이로 골라 주세요.');
      var dim = new Date(o.y, o.m, 0).getDate();
      if (!(o.m >= 1 && o.m <= 12) || !(o.d >= 1 && o.d <= dim)) return T('ny.err.date.invalid', '달력에 없는 날짜예요. 태어난 날을 다시 확인해 주세요.');
    } else {
      if (!(o.y >= 1900 && o.y <= 2100)) return T('ny.err.lunar.range', '음력은 1900년부터 2100년 사이로 골라 주세요.');
      if (!(o.m >= 1 && o.m <= 12)) return T('ny.err.lunar.month', '음력 달을 다시 골라 주세요.');
      try {
        var ly = LunarYear.fromYear(o.y);
        var lm = ly.getMonth(o.leap ? -o.m : o.m);
        if (!lm) {
          if (o.leap) {
            var leapM = ly.getLeapMonth();
            if (leapM === 0) return T('ny.err.lunar.noleap', o.y + '년은 윤달이 없는 해예요. ‘윤달이에요’ 체크를 풀어 주세요.', { y: o.y });
            return T('ny.err.lunar.leapmonth', o.y + '년의 윤달은 윤' + leapM + '월이에요. 달을 다시 골라 주세요.', { y: o.y, lm: leapM });
          }
          return T('ny.err.lunar.missing', '음력 ' + o.y + '년에는 ' + o.m + '월이 없어요. 달을 다시 골라 주세요.', { y: o.y, m: o.m });
        }
        var days = lm.getDayCount();
        if (o.d < 1) return T('ny.err.lunar.day', '음력 날짜를 다시 골라 주세요.');
        if (o.d > days) return T('ny.err.lunar.dayrange', '음력 ' + o.y + '년 ' + (o.leap ? '윤' : '') + o.m + '월은 ' + days + '일까지예요. 날짜를 다시 골라 주세요.', { y: o.y, l: o.leap ? (L() === 'ko' ? '윤' : T('ny.res.leapchar', '윤')) : '', m: o.m, days: days });
      } catch (e) {
        return T('ny.err.lunar.unknown', '음력 날짜를 확인하지 못했어요. 날짜를 다시 골라 주세요.');
      }
    }
    if (o.hour !== null && o.hour !== undefined && !(o.hour >= 0 && o.hour <= 23)) return T('ny.err.hour', '태어난 시각을 다시 골라 주세요.');
    return null;
  }

  function calc(o) {
    var hCalc = o.hour === null || o.hour === undefined ? 12 : o.hour;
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
      (o.hour === null || o.hour === undefined)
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
    var chars = (o.hour === null || o.hour === undefined) ? 6 : 8;
    var counts = WX.map(function (w) { return wxCount[w]; });
    var maxN = Math.max.apply(null, counts);
    var minN = Math.min.apply(null, counts);
    var strong = WX.filter(function (w) { return wxCount[w] === maxN; });
    var weak = WX.filter(function (w) { return wxCount[w] === minN; });
    var missing = WX.filter(function (w) { return wxCount[w] === 0; });

    var lunarMonth = lunar.getMonth();
    var wdNum = new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay()).getDay();
    var dates = {
      solarY: solar.getYear(), solarM: solar.getMonth(), solarD: solar.getDay(),
      lunarY: lunar.getYear(), lunarM: Math.abs(lunarMonth), lunarD: lunar.getDay(), lunarLeap: lunarMonth < 0,
      weekdayN: wdNum
    };
    var weekday = DAY_KO[wdNum];

    var dayGan = ec.getDayGan();
    var dayEl = GAN_WX[dayGan];
    var timeZhi = (o.hour === null || o.hour === undefined) ? null : ec.getTimeZhi();
    var hourLabel = (o.hour === null || o.hour === undefined) ? null : (o.hour + '시 (' + ZHI_KO[timeZhi] + '시)');

    // 2027 정미년 세운: lunar.js로 2027년의 간지를 다시 확인한다 (丁未)
    var yl = Solar.fromYmdHms(YEAR, 7, 1, 12, 0, 0).getLunar();
    var ygz = yl.getYearInGanZhiExact();
    var yGan = ygz.charAt(0), yZhi = ygz.charAt(1);

    var saeun = {
      gz: ygz, gan: yGan, zhi: yZhi,
      ganKo: GAN_KO[yGan] + GAN_WX[yGan], zhiKo: ZHI_KO[yZhi] + ZHI_WX[yZhi],
      ssGan: shiShen(dayGan, yGan),
      ssZhi: shiShen(dayGan, ZHI_MAIN_GAN[yZhi])
    };

    // 2027년 절기 기준 월별 간지 (1~12월)
    var months = [];
    for (var m = 1; m <= 12; m++) {
      var gz = Solar.fromYmdHms(YEAR, m, 15, 12, 0, 0).getLunar().getMonthInGanZhiExact();
      var gan = gz.charAt(0), zhi = gz.charAt(1);
      var ss = shiShen(dayGan, gan);
      months.push({
        m: m, gz: gz, gan: gan, zhi: zhi, ko: GAN_KO[gan] + ZHI_KO[zhi],
        ss: ss, ssKo: SHISHEN_KO[ss] || '', ssGroup: SHISHEN_GROUP[ss] || '',
        term: termInfo(YEAR, m), info: MONTH_INFO[m]
      });
    }

    return {
      pillars: pillars, wxCount: wxCount, chars: chars,
      maxN: maxN, minN: minN, strong: strong, weak: weak, missing: missing,
      dayGan: dayGan, dayEl: dayEl,
      yearZhi: ec.getYearZhi(), monthZhi: ec.getMonthZhi(), dayZhi: ec.getDayZhi(), timeZhi: timeZhi,
      zodiac: SHENGXIAO[ec.getYearZhi()],
      dates: dates, weekday: weekday, hourLabel: hourLabel,
      hour: (o.hour === null || o.hour === undefined) ? null : o.hour, hourZhi: timeZhi,
      saeun: saeun, months: months, targetYear: YEAR
    };
  }

  function balanceNote(res) {
    var b = res.wxCount;
    var after = { 목: b['목'], 화: b['화'] + 1, 토: b['토'] + 1, 금: b['금'], 수: b['수'] };
    var filled = ['화', '토'].filter(function (w) { return b[w] === 0; });
    var maxA = Math.max(after['목'], after['화'], after['토'], after['금'], after['수']);
    var topA = WX.filter(function (w) { return after[w] === maxA; });
    var out = '';
    if (filled.length) out += T('ny.res.balance.filled', '세운 丁未가 비어 있던 ' + filled.map(elLabel).join('·') + ' 기운을 채워 주니, 막혀 있던 자리에 숨통이 트이오. ', { els: elListL(filled) });
    if (topA.indexOf('화') !== -1 || topA.indexOf('토') !== -1) {
      out += T('ny.res.balance.top1', '丁(정화)과 未(미토)가 보태져 ' + topA.map(elLabel).join('·') + ' 기운이 가장 넉넉해진 한 해라, 기세가 좋은 만큼 절제가 귀하오.', { els: elListL(topA) });
    } else {
      out += T('ny.res.balance.top2', '丁(정화)과 未(미토)가 보태져도 ' + topA.map(elLabel).join('·') + ' 기운이 가장 넉넉하니, 타고난 기운을 그대로 살리며 火·土의 숨결을 곁들이시오.', { els: elListL(topA) });
    }
    if (res.chars < 8) out += T('ny.res.balance.six', ' (시간을 몰라 여섯 글자로 본 것이오 — 시주가 더해지면 결이 조금 달라질 수 있소.)');
    return out;
  }

  /* ============================================================
     URL 쿼리
     ============================================================ */
  function buildQuery(o) {
    var p = new URLSearchParams();
    p.set('w', o.worry || 'year');
    p.set('r', o.relation || 'none');
    p.set('j', o.job || 'none');
    if (o.job === 'custom' && o.jobText) p.set('jf', o.jobText);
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

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function readQuery() {
    var p = new URLSearchParams(location.search);
    var b = parseDateStr(p.get('b'));
    if (!b) return null;
    var w = p.get('w'); if (!findById(WORRIES, w)) w = 'year';
    var r = p.get('r'); if (!findById(RELATIONS, r)) r = 'none';
    var j = p.get('j'); if (!findById(JOBS, j)) j = 'none';
    var nv = (p.get('n') || '').trim().slice(0, 16);
    if (!nv) return null;
    var o = {
      worry: w, relation: r, job: j,
      jobText: (p.get('jf') || '').trim().slice(0, 40),
      calendar: p.get('c') === 'lunar' ? 'lunar' : 'solar',
      leap: p.get('l') === '1',
      y: b.y, m: b.m, d: b.d, hour: null, gender: 'none', name: nv
    };
    var hv = p.get('h');
    if (hv !== null && /^\d{1,2}$/.test(hv)) {
      var h = parseInt(hv, 10);
      if (h >= 0 && h <= 23) o.hour = h;
    }
    var gv = p.get('g');
    o.gender = (gv === 'm' || gv === 'f') ? gv : 'none';
    return o;
  }

  /* ============================================================
     결과 HTML (한지 두루마리)
     ============================================================ */
  function pillarHtml(p, idx) {
    var label = pillarLabel(p);
    if (p.unknown) {
      return '<div class="pillar pillar--unknown reveal" style="--i:' + idx + '" role="group" aria-label="' + esc(T('ny.res.pillar.unknown.aria', '시주 모름')) + '">' +
        '<span class="pillar__label">' + esc(label) + '</span>' +
        '<div class="glyph glyph--unknown"><span>' + esc(T('ny.res.pillar.unknown.tag', '모름')) + '</span></div>' +
        '</div>';
    }
    var se = GAN_WX[p.gan], ze = ZHI_WX[p.zhi];
    var isDay = p.key === 'day';
    var gz = p.gan + p.zhi;
    var aria = T('ny.res.pillar.aria', label + ' ' + gz + ' (천간 ' + se + ', 지지 ' + ze + ')', { label: label, gz: gz, se: elName(se), ze: elName(ze) });
    if (isDay) aria += T('ny.res.pillar.aria.me', ', 일간 ' + GAN_KO[p.gan] + se + ' 나', { gan: (L() === 'ko') ? (GAN_KO[p.gan] + se) : (p.gan + (L() === 'en' ? ' ' : '') + elName(se)) });
    return '<div class="pillar' + (isDay ? ' pillar--day' : '') + ' reveal" style="--i:' + idx + '" role="group" aria-label="' + esc(aria) + '">' +
      '<span class="pillar__label">' + esc(label) + '</span>' +
      '<div class="glyph glyph--stem" style="--wx:' + WX_COLOR[se] + '">' +
        '<span class="glyph__char">' + p.gan + '</span>' +
        '<span class="glyph__tag">' + glyphTag(se) + '</span>' +
        (isDay ? '<span class="glyph__me">' + esc(T('ny.res.pillar.me', '나')) + '</span>' : '') +
      '</div>' +
      '<div class="glyph glyph--branch" style="--wx:' + WX_COLOR[ze] + '">' +
        '<span class="glyph__char">' + p.zhi + '</span>' +
        '<span class="glyph__tag">' + glyphTag(ze) + '</span>' +
      '</div>' +
      '</div>';
  }

  function wxRowsHtml(res) {
    var uc = T('ny.unit.count', '개');
    return WX.map(function (el, i) {
      var n = res.wxCount[el];
      var w = Math.round((n / 8) * 100);
      return '<div class="wx-row" style="--wx:' + WX_COLOR[el] + '">' +
        '<div class="wx-row__name">' + esc(elName(el)) + '<span>' + WX_HANJA[el] + '</span></div>' +
        '<div class="wx-row__track" role="img" aria-label="' + esc(elName(el) + ' ' + n + uc) + '"><div class="wx-row__fill" style="--w:' + w + '%;--i:' + i + '"></div></div>' +
        '<div class="wx-row__count">' + n + '<span>' + esc(uc) + '</span></div>' +
      '</div>';
    }).join('');
  }

  function monthCardHtml(mo) {
    var st = SHISHEN_TEXT[mo.ssGroup] || SHISHEN_TEXT['인성'];
    var kw = T('ny.month.' + mo.m + '.kw', mo.info.kw);
    var intro = T('ny.month.' + mo.m + '.intro', mo.info.intro || '');
    var term = termText(mo.term);
    var ssName = T('ny.ssname.' + mo.ss, SHISHEN_KO[mo.ss] || '');
    var ssHn = SHISHEN_HANJA[mo.ss] || '';
    var ssDisp = (L() !== 'ko' && L() !== 'en') ? ssName : ((ssName === ssHn) ? ssName : (ssName + (L() === 'en' ? ' (' : '(') + ssHn + ')'));
    var ssGroup = T('ny.ssgroup.' + mo.ssGroup, mo.ssGroup);
    var opp = T('ny.ss.' + mo.ssGroup + '.opp', st.opp);
    var cau = T('ny.ss.' + mo.ssGroup + '.cau', st.cau);
    var ml = monthLabel(mo.m);
    return '<article class="ny-month reveal" style="--i:9" aria-label="' + esc(ml + ' ' + mo.gz + (L() === 'ko' ? ' ' + mo.ko : '') + ' ' + kw) + '">' +
      '<header class="ny-month__head">' +
        '<span class="ny-month__no">' + esc(ml) + '</span>' +
        '<span class="ny-month__gz">' + mo.gz + (L() === 'ko' ? ' <small>' + mo.ko + '</small>' : '') + '</span>' +
        '<span class="ny-month__kw">' + esc(kw) + '</span>' +
      '</header>' +
      '<p class="ny-month__term">' + esc(T('ny.res.month.term', '절기 · ' + term + '부터', { term: term })) + '</p>' +
      '<span class="ny-month__ten">' + esc(ssDisp + ' · ' + ssGroup) + '</span>' +
      '<p class="ny-month__intro">' + esc(intro) + '</p>' +
      '<p class="ny-month__line ny-month__line--opp"><b>' + esc(T('ny.res.month.opp', '기회')) + '</b><span>' + esc(opp) + '</span></p>' +
      '<p class="ny-month__line ny-month__line--cau"><b>' + esc(T('ny.res.month.cau', '주의')) + '</b><span>' + esc(cau) + '</span></p>' +
    '</article>';
  }

  function teaserHtml(mo) {
    var st = SHISHEN_TEXT[mo.ssGroup] || SHISHEN_TEXT['인성'];
    var kw = T('ny.month.' + mo.m + '.kw', mo.info.kw);
    var teaser = T('ny.month.' + mo.m + '.teaser', mo.info.teaser || '');
    var opp = T('ny.ss.' + mo.ssGroup + '.opp', st.opp);
    var cau = T('ny.ss.' + mo.ssGroup + '.cau', st.cau);
    var aria = T('ny.res.teaser.aria', mo.m + '월 ' + kw + ' — 본문은 잠겨 있어요', { m: mo.m, mn: monthName(mo.m), kw: kw });
    return '<div class="ny-teaser ny-teaser--locked reveal" style="--i:9" aria-label="' + esc(aria) + '">' +
      '<div class="ny-teaser__head">' +
        '<span class="ny-teaser__gz">' + mo.gz + '</span>' +
        '<span class="ny-teaser__badge">' + esc(T('ny.res.teaser.badge', '잠금')) + '</span>' +
      '</div>' +
      '<span class="ny-teaser__kw">' + esc(T('ny.res.teaser.kw', mo.m + '월 — ' + kw, { m: mo.m, mn: monthName(mo.m), kw: kw })) + '</span>' +
      '<div class="ny-teaser__blur" aria-hidden="true">' +
        '<p>' + esc(teaser) + '</p>' +
        '<p class="ny-teaser__line"><b class="ny-teaser__tag ny-teaser__tag--opp">' + esc(T('ny.res.month.opp', '기회')) + '</b>' + esc(opp) + '</p>' +
        '<p class="ny-teaser__line"><b class="ny-teaser__tag ny-teaser__tag--cau">' + esc(T('ny.res.month.cau', '주의')) + '</b>' + esc(cau) + '</p>' +
      '</div>' +
    '</div>';
  }

  function buildResultHtml(res, o) {
    var day = DAY_READINGS[res.dayGan] || DAY_READINGS['甲'];
    var worry = findById(WORRIES, o.worry) || WORRIES[4];
    var rel = findById(RELATIONS, o.relation) || RELATIONS[0];
    var job = findById(JOBS, o.job) || JOBS[0];
    var jobLabel = job.id === 'custom'
      ? (o.jobText ? T('ny.job.custompref', '직접 입력: ' + o.jobText, { x: o.jobText }) : T('ny.job.custom.label', '직접 입력'))
      : T('ny.job.' + job.id + '.label', job.label);
    var jobCtx = job.id === 'custom'
      ? T('ny.jobctx.custom', JOB_CTX.custom.replace('{x}', o.jobText || ''), { x: o.jobText || '' })
      : T('ny.jobctx.' + job.id, JOB_CTX[job.id]);
    var worryText = T('ny.wxworry.' + res.dayEl + '.' + worry.id, WX_WORRY[res.dayEl][worry.id]);
    var worryShort = T('ny.worry.' + worry.id + '.short', worry.short);
    var worryTitle = T('ny.worry.' + worry.id + '.title', worry.title);
    var worryLabel = T('ny.worry.' + worry.id + '.label', worry.label);
    var relLabel = T('ny.rel.' + rel.id + '.label', rel.label);
    var relCtx = T('ny.relctx.' + rel.id, REL_CTX[rel.id]);
    var dayP1 = T('ny.day.' + res.dayGan + '.p1', day.p1);
    var dayP2 = T('ny.day.' + res.dayGan + '.p2', day.p2);
    var dayClose = T('ny.day.' + res.dayGan + '.close', day.close);
    var nudge = T('ny.nudge.' + worry.id, WORRY_NUDGE[worry.id]);

    var d = res.dates;
    var name = (o.name || '').trim();
    var wd = T('ny.weekday.' + d.weekdayN, res.weekday);
    var mnS = monthName(d.solarM), mnL = monthName(d.lunarM);
    var leapC = d.lunarLeap ? T('ny.res.leapchar', '윤') : '';
    var lunarStr = T('ny.res.date.lunar', '음력 ' + d.lunarY + '년 ' + (d.lunarLeap ? '윤' : '') + d.lunarM + '월 ' + d.lunarD + '일',
      { y: d.lunarY, m: d.lunarM, mn: mnL, d: d.lunarD, l: leapC, lw: d.lunarLeap ? T('ny.res.date.leapword', ' (윤달)') : '' });
    var solarStr = T('ny.res.date.solar', '양력 ' + d.solarY + '년 ' + d.solarM + '월 ' + d.solarD + '일 (' + res.weekday + ')',
      { y: d.solarY, m: d.solarM, mn: mnS, d: d.solarD, wd: wd });
    var bits = [hourLabelL(res)];
    if (o.gender === 'm') bits.push(T('ny.flow.gender.m', '남'));
    if (o.gender === 'f') bits.push(T('ny.flow.gender.f', '여'));
    var zodiacL = T('ny.zodiac.' + res.yearZhi, res.zodiac);
    var zodiacStr = T('ny.res.zodiac', '띠 ' + res.zodiac + ' (' + res.yearZhi + ')', { z: zodiacL, hz: res.yearZhi });
    var mainDate, subDate;
    if (o.calendar === 'lunar') {
      mainDate = lunarStr + ' · ' + bits.join(' · ');
      subDate = solarStr + ' · ' + zodiacStr;
    } else {
      mainDate = solarStr + ' · ' + bits.join(' · ');
      subDate = lunarStr + ' · ' + zodiacStr;
    }

    var se = res.saeun;
    var seSsGan = T('ny.ssname.' + se.ssGan, SHISHEN_KO[se.ssGan]);
    var seSsZhi = T('ny.ssname.' + se.ssZhi, SHISHEN_KO[se.ssZhi]);
    var seGanEl = elName(GAN_WX[se.gan]), seZhiEl = elName(ZHI_WX[se.zhi]);
    var sePlain = T('ny.res.saeun.plain',
      '丁未(정미) — 천간 ' + se.gan + '(' + GAN_WX[se.gan] + ') ' + SHISHEN_KO[se.ssGan] + '(' + SHISHEN_HANJA[se.ssGan] + ') · 지지 ' + se.zhi + '(' + ZHI_WX[se.zhi] + ') ' + SHISHEN_KO[se.ssZhi] + '(' + SHISHEN_HANJA[se.ssZhi] + ')',
      { gz: '丁未', ko: GAN_KO[se.gan] + ZHI_KO[se.zhi], g: se.gan, ge: seGanEl, ss: seSsGan, sh: SHISHEN_HANJA[se.ssGan], z: se.zhi, ze: seZhiEl, ssz: seSsZhi, shz: SHISHEN_HANJA[se.ssZhi] });

    var ilganName;
    if (L() === 'ko') ilganName = GAN_KO[res.dayGan] + res.dayEl + '(' + res.dayGan + WX_HANJA[res.dayEl] + ')';
    else if (L() === 'en') ilganName = res.dayGan + ' ' + elName(res.dayEl) + ' (' + res.dayGan + WX_HANJA[res.dayEl] + ')';
    else ilganName = res.dayGan + elName(res.dayEl);
    var ganTag = T('ny.gantag.' + res.dayGan, GAN_TAG[res.dayGan]);
    var pillarsHtml = res.pillars.map(pillarHtml).join('');

    var wxRows = wxRowsHtml(res);
    var closing = dayClose + ' ' + nudge;

    var m123 = res.months.slice(0, 3).map(monthCardHtml).join('');
    var m412 = res.months.slice(3).map(teaserHtml).join('');

    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">' + esc(T('ny.res.eyebrow', '사주 한 장 · 2027 신년사주')) + '</p>' +
          '<span class="result__theme">' + esc(T('ny.res.theme', '2027 정미년 신년사주')) + '</span>' +
          (name ? '<p class="result__who">' + esc(T('ny.res.who', name + ' 님의 2027', { name: name })) + '</p>' : '') +
          '<p class="result__date">' + esc(mainDate) + '</p>' +
          '<p class="result__conv">' + esc(subDate) + '</p>' +
        '</header>' +
        '<div class="pillars" role="group" aria-label="' + esc(T('ny.res.pillars.aria', '사주 네 기둥: 연주, 월주, 일주, 시주')) + '">' + pillarsHtml + '</div>' +
        '<p class="result__ilgan reveal" style="--i:5">' + esc(T('ny.res.ilgan', '일간')) + ' <b>' + esc(ilganName) + '</b> <span>— ' + esc(ganTag) + '</span></p>' +

        '<div class="ny-saeun reveal" style="--i:6">' +
          '<span class="ny-saeun__label">' + esc(T('ny.res.saeun.label', '2027 세운')) + '</span>' +
          '<b class="ny-saeun__gz">' + se.gz + (L() === 'ko' ? '<small>' + GAN_KO[se.gan] + ZHI_KO[se.zhi] + '</small>' : '') + '</b>' +
          '<div class="ny-saeun__tags">' +
            '<span>' + esc(T('ny.res.saeun.tag', '천간 ' + se.gan + '(' + GAN_WX[se.gan] + ') · ' + SHISHEN_KO[se.ssGan] + '(' + SHISHEN_HANJA[se.ssGan] + ')', { c: se.gan, we: seGanEl, ss: seSsGan, hn: SHISHEN_HANJA[se.ssGan] })) + '</span>' +
            '<span>' + esc(T('ny.res.saeun.tagz', '지지 ' + se.zhi + '(' + ZHI_WX[se.zhi] + ') · ' + SHISHEN_KO[se.ssZhi] + '(' + SHISHEN_HANJA[se.ssZhi] + ')', { c: se.zhi, we: seZhiEl, ss: seSsZhi, hn: SHISHEN_HANJA[se.ssZhi] })) + '</span>' +
          '</div>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:7">' + esc(T('ny.res.sec.total', '2027 정미년 총운')) + '<small>' + esc(T('ny.res.sec.total.small', '丁未 總運')) + '</small></h3>' +
        '<div class="rblock reveal" style="--i:8"><p>' + esc(dayP1) + '</p></div>' +
        '<div class="rblock reveal" style="--i:8"><p>' + esc(dayP2) + '</p></div>' +
        '<p class="ny-balance reveal" style="--i:9">' + esc(balanceNote(res)) + '</p>' +

        '<h3 class="sec-title reveal" style="--i:9">' + esc(T('ny.res.sec.balance', '오행의 균형')) + '<small>' + esc(T('ny.res.sec.balance.small', '五行')) + '</small></h3>' +
        '<div class="wx-list">' + wxRows + '</div>' +
        (window.SAJU_LUCKY ? window.SAJU_LUCKY.html(res, 'newyear') : '') +

        '<h3 class="sec-title reveal" style="--i:9">' + esc(T('ny.res.sec.worry', '선택한 고민 맞춤 풀이')) + '<small>' + esc(T('ny.res.sec.worry.small', '맞춤')) + '</small></h3>' +
        '<div class="ny-worry reveal" style="--i:9">' +
          '<span class="ny-worry__pill">' + esc(T('ny.res.worry.pill', '궁금한 것 · ' + worry.short, { short: worryShort })) + '</span>' +
          '<h4>' + esc(worryTitle) + '</h4>' +
          '<p>' + esc(worryText) + '</p>' +
        '</div>' +
        '<div class="rblock reveal" style="--i:9"><h4>' + esc(T('ny.res.rel.title', '지금의 관계 · ' + rel.label, { label: relLabel })) + '</h4><p>' + esc(relCtx) + '</p></div>' +
        '<div class="rblock reveal" style="--i:9"><h4>' + esc(T('ny.res.job.title', '지금 하는 일 · ' + jobLabel, { label: jobLabel })) + '</h4><p>' + esc(jobCtx) + '</p></div>' +
        '<p class="ny-qa reveal" style="--i:9"><b>' + esc(T('ny.res.qa.question', '고른 질문')) + '</b> ' + esc(worryLabel) + ' <span aria-hidden="true">·</span> <b>' + esc(T('ny.res.qa.saeun', '세운')) + '</b> ' + esc(sePlain) + '</p>' +

        '<h3 class="sec-title reveal" style="--i:9">' + esc(T('ny.res.sec.m123', '첫 세 달(1~3월) 무료 흐름')) + '<small>' + esc(T('ny.res.sec.m123.small', '절기 기준')) + '</small></h3>' +
        '<p class="ny-note reveal" style="--i:9">' + esc(T('ny.res.m123.note', '2027년 1월부터 3월까지, 절기(節氣)로 나눈 달마다의 간지와 기회·주의를 풀어 두었어요. 달의 간지는 그 달의 절기가 시작되는 때에 바뀌어요.')) + '</p>' +
        '<div class="ny-months">' + m123 + '</div>' +

        '<h3 class="sec-title reveal" style="--i:9">' + esc(T('ny.res.sec.m412', '4~12월 흐름')) + '<small>' + esc(T('ny.res.sec.m412.small', '4~12월 전체 풀이')) + '</small></h3>' +
        '<p class="ny-note reveal" style="--i:9">' + esc(T('ny.res.m412.note', '4월부터 12월까지, 절기로 나눈 달마다의 간지와 한 줄 제목만 먼저 보여 드려요. 본문 풀이는 흐리게 가려 두었어요.')) + '</p>' +
        '<div class="ny-paywall reveal" style="--i:9">' +
          '<div class="ny-teasers ny-teasers--locked">' + m412 + '</div>' +
          '<div class="ny-lock" role="group" aria-label="' + esc(T('ny.res.lock.aria', '2027 정미년 4~12월 전체 풀이 잠금 안내')) + '">' +
            '<p class="ny-lock__eyebrow">' + esc(T('ny.res.lock.eyebrow', '2027 정미년 · 4~12월')) + '</p>' +
            '<h4 class="ny-lock__title">' + esc(T('ny.res.lock.title', '2027 정미년 4~12월 전체 풀이')) + '</h4>' +
            '<p class="ny-lock__sub">' + esc(T('ny.res.lock.sub', '돈·일·인연 들어오는 달 · 조심할 달 · 내 고민 행동 타이밍')) + '</p>' +
            '<p class="ny-lock__price"><s>' + esc(T('ny.res.lock.price.orig', '정가 9,900원')) + '</s> <span aria-hidden="true">→</span> <b>' + esc(T('ny.res.lock.price.now', '런칭 예정 3,900원')) + '</b></p>' +
            '<button class="btn btn--gold btn--sm ny-lock__cta" type="button" id="ny-paywall-cta">' + esc(T('ny.res.lock.cta', '3,900원으로 전체 열기')) + '</button>' +
            '<p class="ny-lock__note">' + esc(T('ny.res.lock.note', '아직 결제 전이에요. 버튼을 누르면 준비 중 안내를 보여 드려요.')) + '</p>' +
            '<p class="ny-lock__auth">' + esc(T('ny.res.lock.auth', '결제가 열리면 Google 로그인 후 구매해 어느 기기에서나 「내 기록」에서 다시 열람할 수 있어요.')) + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="ny-closing reveal" style="--i:9">' +
          '<span class="ny-closing__lady" aria-hidden="true"><span class="mascot mascot--ny-closing"></span></span>' +
          '<div class="ny-closing__bubble">' +
            '<p class="ny-closing__name">' + esc(T('ny.res.closing.name', '달이 한마디')) + '</p>' +
            '<p>' + esc(closing) + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="result__actions reveal" style="--i:9">' +
          '<button class="btn btn--primary btn--sm" type="button" id="ny-btn-copy">' + esc(T('ny.res.btn.copy', '결과 링크 복사')) + '</button>' +
          '<button class="btn btn--gold btn--sm" type="button" id="ny-btn-card">' + esc(T('ny.res.btn.card', '결과 카드 저장')) + '</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:9">' +
          '<button class="btn btn--ghost btn--sm" type="button" id="ny-btn-again">' + esc(T('ny.res.btn.again', '다시 보기')) + '</button>' +
          '<a class="btn btn--ghost btn--sm" href="index.html">' + esc(T('ny.res.btn.home', '홈으로')) + '</a>' +
        '</div>' +
        (window.SajuFunnel ? window.SajuFunnel.html('newyear') : '') +
        '<p class="ny-disclaimer reveal" style="--i:9">' + esc(T('ny.res.disclaimer', '이 풀이는 오락·참고용이에요. 의료·법률·투자 같은 중요한 결정의 근거로 삼지 마세요.')) + '</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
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
    var nm = elName(el);
    var txt = (nm === WX_HANJA[el]) ? nm : (nm + ' ' + WX_HANJA[el]);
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

  function renderCard(res, o) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var rand = lcg(20271231);
    var day = DAY_READINGS[res.dayGan] || DAY_READINGS['甲'];
    var worry = findById(WORRIES, o.worry) || WORRIES[4];
    var rel = findById(RELATIONS, o.relation) || RELATIONS[0];
    var job = findById(JOBS, o.job) || JOBS[0];
    var jobLabel = job.id === 'custom'
      ? (o.jobText ? T('ny.job.custompref', '직접 입력: ' + o.jobText, { x: o.jobText }) : T('ny.job.custom.label', '직접 입력'))
      : T('ny.job.' + job.id + '.label', job.label);
    var dayKey = T('ny.day.' + res.dayGan + '.key', day.key);
    var worryShort = T('ny.worry.' + worry.id + '.short', worry.short);
    var relLabel = T('ny.rel.' + rel.id + '.label', rel.label);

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

    // 도장
    g.save();
    g.translate(128, 462); g.rotate(-0.06);
    rr(g, -41, -41, 82, 82, 16); g.fillStyle = '#b93a2b'; g.fill();
    g.strokeStyle = 'rgba(245,238,220,0.75)'; g.lineWidth = 2.5;
    rr(g, -35, -35, 70, 70, 11); g.stroke();
    g.fillStyle = '#f5eedc';
    g.font = '700 44px ' + FONT_SERIF;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('未', 0, 3);
    g.restore();

    // 제목 띠 (가운데)
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 30px ' + FONT_SANS;
    var pillText = T('ny.card.pill', '2027 정미년 신년사주');
    var pillW = g.measureText(pillText).width + 58;
    rr(g, px + pw / 2 - pillW / 2, py + 34, pillW, 52, 26);
    g.fillStyle = '#b93a2b'; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pillText, px + pw / 2, py + 61);

    // 이름
    var name = (o.name || '').trim();
    g.fillStyle = '#a97f34';
    g.font = '700 42px ' + FONT_SERIF;
    g.fillText(name ? T('ny.card.name', name + ' 님의 2027 정미년', { name: name }) : T('ny.card.noname', '달 아래, 2027 정미년'), px + pw / 2, py + 130);

    // 날짜 줄
    var d = res.dates;
    var wdC = T('ny.weekday.' + d.weekdayN, res.weekday);
    var leapC = d.lunarLeap ? T('ny.res.leapchar', '윤') : '';
    var dateLine = (o.calendar === 'lunar'
      ? T('ny.card.dateline.lunar', '음력 ' + d.lunarY + '·' + (d.lunarLeap ? '윤' : '') + d.lunarM + '·' + d.lunarD, { y: d.lunarY, m: d.lunarM, d: d.lunarD, l: leapC })
      : T('ny.card.dateline.solar', '양력 ' + d.solarY + '·' + d.solarM + '·' + d.solarD + ' (' + res.weekday + ')', { y: d.solarY, m: d.solarM, d: d.solarD, wd: wdC }))
      + ' · ' + hourLabelL(res)
      + (o.gender === 'm' ? T('ny.card.gender.m', ' · 남') : o.gender === 'f' ? T('ny.card.gender.f', ' · 여') : '');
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
      g.fillText(pillarLabel(p), cx, tileY - 22);

      rr(g, tx, tileY, tileW, tileH, 20);
      g.fillStyle = idx === 2 ? '#fffbf2' : 'rgba(255,253,246,0.72)';
      g.fill();
      g.lineWidth = idx === 2 ? 4 : 2;
      g.strokeStyle = idx === 2 ? '#a97f34' : 'rgba(120,95,45,0.35)';
      g.stroke();

      if (p.unknown) {
        g.fillStyle = 'rgba(106,92,68,0.75)';
        g.font = '700 30px ' + FONT_SANS;
        g.fillText(T('ny.card.unknown', '모름'), cx, tileY + tileH / 2);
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

    // 핵심 한 줄
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(122, py + 548); g.lineTo(958, py + 548); g.stroke();
    g.setLineDash([]);

    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#b93a2b';
    g.font = '800 22px ' + FONT_SANS;
    g.fillText(T('ny.card.word', '달이의 한 마디'), px + pw / 2, py + 574);

    g.fillStyle = '#2a2113';
    g.font = '700 31px ' + FONT_SERIF;
    var lines = wrapLines(g, dayKey, 820, 3);
    var ly = py + 618;
    lines.forEach(function (line) {
      g.fillText(line, px + pw / 2, ly);
      ly += 42;
    });

    // 고른 질문 · 관계 · 일
    var ctxLine = T('ny.card.ctx', '궁금한 것 · ' + worry.short + '   |   관계 · ' + rel.label + '   |   하는 일 · ' + jobLabel, { w: worryShort, r: relLabel, j: jobLabel });
    g.fillStyle = '#43392a';
    g.font = '600 25px ' + FONT_SANS;
    g.fillText(fitText(g, ctxLine, pw - 120), px + pw / 2, py + 792);

    // 세운 십신
    var se2 = res.saeun;
    var se2ssG = T('ny.ssname.' + se2.ssGan, SHISHEN_KO[se2.ssGan]);
    var se2ssZ = T('ny.ssname.' + se2.ssZhi, SHISHEN_KO[se2.ssZhi]);
    var dayGanLabel = (L() === 'ko') ? (GAN_KO[res.dayGan] + res.dayEl) : (res.dayGan + (L() === 'en' ? ' ' : '') + elName(res.dayEl));
    var seLine = T('ny.card.se', '일간 ' + GAN_KO[res.dayGan] + res.dayEl + '   ·   2027 ' + se2.gz + ' — ' + SHISHEN_KO[se2.ssGan] + ' · ' + SHISHEN_KO[se2.ssZhi], { g: dayGanLabel, gz: se2.gz, ss: se2ssG, ssz: se2ssZ });
    g.fillStyle = '#a97f34';
    g.font = '700 25px ' + FONT_SERIF;
    g.fillText(fitText(g, seLine, pw - 120), px + pw / 2, py + 834);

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
    g.fillText(T('common.nav.brand', '사주 한 장'), 110, 1304);

    g.textAlign = 'right';
    g.fillStyle = 'rgba(245,238,220,0.82)';
    g.font = '600 19px ' + FONT_SANS;
    g.fillText(fitText(g, SITE_HOST + '/newyear.html', 790), 1020, 1302);

    g.textAlign = 'center';
    g.fillStyle = 'rgba(245,238,220,0.62)';
    g.font = '500 20px ' + FONT_SANS;
    g.fillText(T('ny.card.footer', '오락·참고용 · 의료·법률·투자 같은 중요한 결정의 근거가 아니에요'), W / 2, 1331);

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
    toast(T('ny.toast.card.ok', '카드 이미지를 저장했어요!'));
  }

  function saveCard() {
    if (!state.res || !state.o) return;
    var cv;
    try { cv = renderCard(state.res, state.o); }
    catch (e) { toast(T('ny.toast.card.fail', '카드를 만들지 못했어요. 다시 한 번 눌러주세요.')); return; }
    var filename = 'saju-han-jang_newyear_' + dateStamp() + '.png';
    var btn = $('ny-btn-card');
    if (btn) btn.disabled = true;

    function handleBlob(blob) {
      if (btn) btn.disabled = false;
      if (!blob) { toast(T('ny.toast.card.fail', '카드를 만들지 못했어요. 다시 한 번 눌러주세요.')); return; }
      var file = null;
      var touch = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
      try { file = new File([blob], filename, { type: 'image/png' }); } catch (e) { file = null; }
      if (file && touch && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({
          files: [file],
          title: T('ny.share.title', '2027 정미년 달이의 신년사주 — 사주 한 장'),
          text: T('ny.share.text', '2027 정미년 신년사주 · 사주 한 장')
        }).then(function () {
          toast(T('ny.toast.card.share', '공유 창을 열었어요!'));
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
      toast(T('ny.toast.card.fail', '카드를 만들지 못했어요. 다시 한 번 눌러주세요.'));
    }
  }

  /* ============================================================
     플로우 · 화면 전환
     ============================================================ */
  var state = { res: null, o: null, shareUrl: '' };
  var flow = { worry: null, relation: null, job: null, jobText: '', step: 1 };

  var STEP_Q = {
    1: '2027년, 제일 궁금한 건 무엇인가요?',
    2: '인연의 흐름을 읽기 전에, 지금 어떤 관계에 있나요?',
    3: '일의 흐름을 읽기 전에, 지금 어떤 일을 하고 계세요?',
    4: '성함이 어떻게 되세요? 이름은 꼭 알려주셔야 해요.'
  };
  var STEP_SUB = {
    1: '가장 마음에 걸리는 하나를 골라 주세요. 거기에 맞춰 풀이를 펴 드릴게요.',
    2: '고른 관계에 따라 인연의 풀이가 달라져요. 지금 몸에 맞는 하나를 골라 주세요.',
    3: '고른 일에 따라 2027년의 기회를 다르게 짚어 드려요.',
    4: '태어난 날과 시각을 아는 만큼만 적어 주세요. 시간을 몰라도 괜찮아요.'
  };
  var STEP_CHIME = {
    1: [523.25, 659.25],
    2: [587.33, 659.25],
    3: [523.25, 783.99],
    4: [659.25, 783.99]
  };
  function stepQ(n) { return T('ny.step.q' + n, STEP_Q[n]); }
  function stepSub(n) { return T('ny.step.s' + n, STEP_SUB[n]); }
  function topOffset() {
    var tb = document.querySelector('.topbar');
    return (tb && tb.offsetHeight ? tb.offsetHeight : 56) + 6;
  }

  function showErr(msg) {
    var el = $('ny-form-error');
    if (!el) return;
    if (msg) { el.textContent = msg; el.hidden = false; }
    else { el.textContent = ''; el.hidden = true; }
  }

  function scrollToTop() {
    try { window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }
  function scrollToFlow() {
    var el = $('ny-flow');
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.scrollY - topOffset();
    try { window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (e) {}
  }
  function scrollToResult() {
    var el = $('ny-result-section');
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.scrollY - topOffset();
    try { window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (e) {}
  }
  /* 공유 링크(newyear.html?w=…&b=…)로 바로 들어오면 결과 섹션이 #pdf-preview(약 1365px) 아래
     y≈1515px에 있어 첫 화면에 심층 리포트 PDF 미리보기만 보인다. 결과로 곧장 이동시켜 준다. */
  function jumpToResult() {
    var el = $('ny-result-section');
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.scrollY - topOffset();
    try { window.scrollTo(0, Math.max(0, y)); } catch (e) {}
  }

  function showLanding() {
    $('ny-flow').hidden = true;
    $('ny-result-section').hidden = true;
    $('ny-landing').hidden = false;
    document.body.classList.remove('has-result');
    markTalk(T('ny.hero.line', HERO_LINE));
  }

  /* 주소에 결과 값(?w=…&b=…)이 있으면 그 결과를 바로 복원한다. 없거나 잘못된 값이면 false. */
  function showFromQuery(q) {
    if (!q) return false;
    if (validateInput(q)) return false;
    try {
      var res = calc(q);
      flow.worry = q.worry; flow.relation = q.relation; flow.job = q.job; flow.jobText = q.jobText || '';
      showResult(res, q, false);
      jumpToResult();
      setTimeout(jumpToResult, 120);
      return true;
    } catch (e) { return false; }
  }

  function renderChoices(container, items, selectedId, onPick, prefix) {
    container.innerHTML = items.map(function (it) {
      var sel = selectedId === it.id;
      var lb = prefix ? T(prefix + '.' + it.id + '.label', it.label) : it.label;
      return '<button type="button" class="ny-choice' + (sel ? ' is-selected' : '') + '" data-val="' + esc(it.id) + '" aria-pressed="' + (sel ? 'true' : 'false') + '">' + esc(lb) + '</button>';
    }).join('');
    container.onclick = function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.ny-choice') : null;
      if (!btn || !container.contains(btn)) return;
      markChoice(container, btn.getAttribute('data-val'));
      onPick(btn.getAttribute('data-val'));
    };
  }

  function markChoice(container, val) {
    var btns = container.querySelectorAll('.ny-choice');
    for (var i = 0; i < btns.length; i++) {
      var sel = btns[i].getAttribute('data-val') === val;
      btns[i].classList.toggle('is-selected', sel);
      btns[i].setAttribute('aria-pressed', sel ? 'true' : 'false');
    }
  }

  function updateStep3UI() {
    var btns = document.querySelectorAll('#ny-job-choices .ny-choice');
    for (var i = 0; i < btns.length; i++) {
      var sel = btns[i].getAttribute('data-val') === flow.job;
      btns[i].classList.toggle('is-selected', sel);
      btns[i].setAttribute('aria-pressed', sel ? 'true' : 'false');
    }
    var isCustom = flow.job === 'custom';
    $('ny-job-custom-wrap').hidden = !isCustom;
    $('ny-step3-next').disabled = !flow.job;
    if (isCustom) { try { $('ny-job-custom').focus(); } catch (e) {} }
  }

  function goStep(n) {
    flow.step = n;
    var steps = document.querySelectorAll('#ny-flow .ny-step');
    for (var i = 0; i < steps.length; i++) {
      steps[i].hidden = (parseInt(steps[i].getAttribute('data-step'), 10) !== n);
    }
    $('ny-question').textContent = stepQ(n);
    $('ny-step-sub').textContent = stepSub(n);
    $('ny-stepcount').textContent = n + ' / 4';
    showErr('');
    markTalk(stepQ(n));
    Bgm.pluck(STEP_CHIME[n]);
    if (window.SajuMascot) { try { window.SajuMascot.greet(); } catch (e) {} }
    scrollToFlow();
  }

  function enterFlow(reset) {
    $('ny-landing').hidden = true;
    $('ny-result-section').hidden = true;
    $('ny-result').innerHTML = '';
    $('ny-flow').hidden = false;
    document.body.classList.remove('has-result');
    if (reset) {
      flow.worry = null;
      flow.relation = null;
      flow.job = null;
      flow.jobText = '';
      flow.step = 1;
      var ci = $('ny-job-custom'); if (ci) ci.value = '';
      var ef = $('ny-form'); if (ef) ef.reset();
      var sf = $('ny-birth-solar'); if (sf) sf.value = '';
      setCalendarUI('solar');
    }
    renderChoices($('ny-worry-choices'), WORRIES, flow.worry, function (val) {
      flow.worry = val;
      goStep(2);
    }, 'ny.worry');
    renderChoices($('ny-rel-choices'), RELATIONS, flow.relation, function (val) {
      flow.relation = val;
      goStep(3);
    }, 'ny.rel');
    renderChoices($('ny-job-choices'), JOBS, flow.job, function (val) {
      flow.job = val;
      updateStep3UI();
    }, 'ny.job');
    updateStep3UI();
    goStep(flow.step || 1);
  }

  function buildHourSelect() {
    var sel = $('ny-hour');
    if (!sel) return;
    var cur = sel.value;
    var html = '<option value="">' + esc(T('ny.hour.select.unknown', '시간 모름 · 시주 빼고 보기')) + '</option>';
    for (var h = 0; h < 24; h++) {
      var z = ZHI_ORDER[Math.floor(((h + 1) % 24) / 2)];
      var zl = (L() === 'en') ? T('ny.zhi.' + z, ZHI_KO[z]) : z;
      html += '<option value="' + h + '">' + esc(T('ny.hour.opt', h + '시 (' + ZHI_KO[z] + '시)', { h: h, z: zl })) + '</option>';
    }
    sel.innerHTML = html;
    if (cur !== '' && sel.querySelector('option[value="' + cur + '"]')) sel.value = cur;
  }
  function buildLunarSelects() {
    var ySel = $('ny-lunar-y'), mSel = $('ny-lunar-m'), dSel = $('ny-lunar-d');
    if (!ySel) return;
    var yh = '', mh = '', dh = '';
    for (var y = 1900; y <= 2100; y++) yh += '<option value="' + y + '"' + (y === 1999 ? ' selected' : '') + '>' + y + '</option>';
    for (var m = 1; m <= 12; m++) mh += '<option value="' + m + '">' + m + '</option>';
    for (var d = 1; d <= 30; d++) dh += '<option value="' + d + '">' + d + '</option>';
    ySel.innerHTML = yh; mSel.innerHTML = mh; dSel.innerHTML = dh;
  }
  function setCalendarUI(cal) {
    var solarField = $('ny-field-solar'), lunarField = $('ny-field-lunar');
    if (!solarField || !lunarField) return;
    solarField.hidden = cal !== 'solar';
    lunarField.hidden = cal !== 'lunar';
  }

  function readForm() {
    var calEl = document.querySelector('input[name="ny-calendar"]:checked');
    var cal = calEl ? calEl.value : 'solar';
    var gEl = document.querySelector('input[name="ny-gender"]:checked');
    var gender = gEl ? gEl.value : 'none';
    var name = ($('ny-name').value || '').trim().slice(0, 16);
    var hv = $('ny-hour').value;
    var hour = hv === '' ? null : parseInt(hv, 10);
    var o = { calendar: cal, gender: gender, name: name, hour: hour, leap: false, y: 0, m: 0, d: 0 };
    if (cal === 'solar') {
      var p = parseDateStr($('ny-birth-solar').value);
      if (!p) return { error: T('ny.err.solar.required', '태어난 날(양력)을 골라 주세요.') };
      o.y = p.y; o.m = p.m; o.d = p.d;
    } else {
      o.y = parseInt($('ny-lunar-y').value, 10);
      o.m = parseInt($('ny-lunar-m').value, 10);
      o.d = parseInt($('ny-lunar-d').value, 10);
      o.leap = !!$('ny-lunar-leap').checked;
    }
    return o;
  }

  /* ============================================================
     4~12월 전체 풀이 — 결제 전 안내 모달 (실제 결제 없음)
     ============================================================ */
  var paywallBound = false;
  var paywallLastFocus = null;

  function openPaywallModal() {
    var modal = $('ny-paywall-modal');
    if (!modal) return;
    paywallLastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('ny-modal-open');
    var closeBtn = $('ny-paywall-close');
    if (closeBtn) setTimeout(function () { try { closeBtn.focus(); } catch (e) {} }, 30);
  }

  function closePaywallModal() {
    var modal = $('ny-paywall-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('ny-modal-open');
    if (paywallLastFocus && paywallLastFocus.focus) { try { paywallLastFocus.focus(); } catch (e) {} }
  }

  function bindPaywall() {
    if (paywallBound) return;
    paywallBound = true;
    document.addEventListener('click', function (ev) {
      var t = ev.target, cta = null, close = null, fb = null, dim = null, login = null;
      while (t && t !== document) {
        if (t.nodeType === 1) {
          if (t.id === 'ny-paywall-cta') cta = t;
          else if (t.id === 'ny-paywall-close') close = t;
          else if (t.id === 'ny-paywall-feedback') fb = t;
          else if (t.id === 'ny-paywall-login') login = t;
          else if (t.getAttribute && t.getAttribute('data-paywall-dismiss') !== null) dim = t;
        }
        t = t.parentNode;
      }
      if (cta) {
        ev.preventDefault();
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'paywall_cta_click', { product: 'newyear_2027_full', price: 3900 });
        }
        openPaywallModal();
      } else if (login) {
        /* 「Google 로그인하고 이 결과 저장하기」 — 결제 전에 로그인해 두면 구매 후 어느 기기에서나 내 기록에서 재열람 */
        ev.preventDefault();
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'paywall_login_click', { product: 'newyear_2027_full' });
        }
        closePaywallModal();
        if (window.HanjangAuth) {
          if (window.HanjangAuth.isSignedIn()) {
            window.HanjangAuth.saveCurrent();
          } else {
            window.HanjangAuth.ensureLoginForSave('newyear', '2027_newyear');
          }
        }
      } else if (close || dim) {
        closePaywallModal();
      } else if (fb) {
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'paywall_feedback_click', { product: 'newyear_2027_full' });
        }
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' || ev.key === 'Esc') {
        var modal = $('ny-paywall-modal');
        if (modal && !modal.hidden) closePaywallModal();
      }
    });
  }

  function shareQuery(o) {
    var q = buildQuery(o);
    if (L() !== 'ko') q = 'lang=' + L() + '&' + q;
    return q;
  }

  function showResult(res, o, scroll) {
    state.res = res; state.o = o;
    state.shareUrl = location.origin + location.pathname + '?' + shareQuery(o);

    var resultEl = $('ny-result');
    resultEl.innerHTML = buildResultHtml(res, o);
    $('ny-landing').hidden = true;
    $('ny-flow').hidden = true;
    $('ny-result-section').hidden = false;
    document.body.classList.add('has-result');

    // 「내 기록에 저장」 막대 — Google 로그인(선택)으로 Supabase user_results 에 저장
    try {
      if (window.HanjangAuth && window.HanjangAuth.mountSaveBar) {
        var daySave = DAY_READINGS[res.dayGan] || DAY_READINGS['甲'];
        var sumSave = T('ny.day.' + res.dayGan + '.p1', daySave.p1) || '';
        if (sumSave.length > 110) sumSave = sumSave.slice(0, 110) + '…';
        var worrySave = findById(WORRIES, o.worry) || WORRIES[4];
        var nyTitle = T('ny.res.theme', '2027 정미년 신년사주');
        window.HanjangAuth.mountSaveBar(resultEl, {
          service: 'newyear',
          resultCode: '2027_newyear',
          title: nyTitle,
          name: o.name || '',
          payload: {
            v: 1,
            url: 'newyear.html?' + shareQuery(o),
            title: nyTitle,
            name: o.name || '',
            summary: sumSave,
            worry: T('ny.worry.' + worrySave.id + '.short', worrySave.short),
            lang: L()
          }
        });
      }
    } catch (e) {}

    if (window.SajuMascot) {
      var rms = resultEl.querySelectorAll('.mascot');
      for (var r = 0; r < rms.length; r++) window.SajuMascot.attach(rms[r]);
      setTimeout(function () { try { window.SajuMascot.greet(); } catch (e) {} }, 500);
    }
    resultEl.classList.remove('is-open');
    void resultEl.offsetWidth;
    resultEl.classList.add('is-open');
    markTalk(T('ny.talk.result', '여덟 글자, 모두 펼쳐 보았어요. 2027년의 문을 여는 한 줄이 있었으면 좋겠어요.'));

    var btnCopy = $('ny-btn-copy'), btnCard = $('ny-btn-card'), btnAgain = $('ny-btn-again');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      copyText(state.shareUrl).then(function () { toast(T('ny.toast.copy.ok', '결과 링크를 복사했어요!')); })
        .catch(function () { toast(T('ny.toast.copy.fail', '링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.')); });
    });
    if (btnCard) btnCard.addEventListener('click', saveCard);
    if (btnAgain) btnAgain.addEventListener('click', function () {
      try { history.replaceState(null, '', location.pathname + (L() !== 'ko' ? '?lang=' + L() : '')); } catch (e) {}
      enterFlow(true);
    });

    if (scroll !== false) {
      setTimeout(scrollToResult, 70);
    }
  }

  /* ---------- 언어가 바뀌면 화면의 동적 문구를 다시 그린다 ---------- */
  function refreshFlowLang() {
    var fl = $('ny-flow');
    if (!fl || fl.hidden) return;
    renderChoices($('ny-worry-choices'), WORRIES, flow.worry, function (val) { flow.worry = val; goStep(2); }, 'ny.worry');
    renderChoices($('ny-rel-choices'), RELATIONS, flow.relation, function (val) { flow.relation = val; goStep(3); }, 'ny.rel');
    renderChoices($('ny-job-choices'), JOBS, flow.job, function (val) { flow.job = val; updateStep3UI(); }, 'ny.job');
    $('ny-question').textContent = stepQ(flow.step);
    $('ny-step-sub').textContent = stepSub(flow.step);
    updateStep3UI();
  }

  function onLangChange() {
    buildHourSelect();
    Bgm.syncBtn();
    if ($('ny-landing') && !$('ny-landing').hidden) markTalk(T('ny.hero.line', HERO_LINE));
    refreshFlowLang();
    if (state.res && state.o && $('ny-result-section') && !$('ny-result-section').hidden) {
      showResult(state.res, state.o, false);
    }
  }

  /* ============================================================
     시작
     ============================================================ */
  function init() {
    var root = $('newyear-main');
    if (!root) return;

    bindPaywall();
    buildHourSelect();
    buildLunarSelects();

    if (window.SajuI18n && window.SajuI18n.onChange) window.SajuI18n.onChange(onLangChange);

    // 랜딩 CTA
    var startBtn = $('ny-start');
    if (startBtn) startBtn.addEventListener('click', function () { enterFlow(true); });

    // 뒤로
    var backBtn = $('ny-back');
    if (backBtn) backBtn.addEventListener('click', function () {
      if (flow.step <= 1) { showLanding(); scrollToTop(); return; }
      goStep(flow.step - 1);
    });

    // 3단계 다음으로
    var nextBtn = $('ny-step3-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (!flow.job) return;
      if (flow.job === 'custom') {
        var t = ($('ny-job-custom').value || '').trim().slice(0, 40);
        if (!t) {
          toast(T('ny.err.job.custom', '어떤 일을 하고 계신지 한 줄 적어 주세요.'));
          try { $('ny-job-custom').focus(); } catch (e) {}
          return;
        }
        flow.jobText = t;
      } else {
        flow.jobText = '';
      }
      showErr('');
      goStep(4);
    });
    var jobCustomInput = $('ny-job-custom');
    if (jobCustomInput) jobCustomInput.addEventListener('input', function () { /* 선택 시 다음 버튼은 활성 유지 */ });

    // 달력 토글
    var cals = document.querySelectorAll('input[name="ny-calendar"]');
    for (var i = 0; i < cals.length; i++) {
      cals[i].addEventListener('change', function () { setCalendarUI(this.value); });
    }

    // 4단계 제출
    var form = $('ny-form');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      showErr('');
      var o = readForm();
      if (o.error) { showErr(o.error); return; }
      if (!o.name) {
        showErr(T('ny.flow.name.help', '성함이 어떻게 되세요? 이름은 꼭 알려주셔야 해요.'));
        try { $('ny-name').focus(); } catch (e) {}
        return;
      }
      var err = validateInput(o);
      if (err) { showErr(err); return; }
      o.worry = flow.worry || 'year';
      o.relation = flow.relation || 'none';
      o.job = flow.job || 'none';
      o.jobText = flow.job === 'custom' ? (flow.jobText || ($('ny-job-custom').value || '').trim().slice(0, 40)) : '';
      var res;
      try { res = calc(o); } catch (e) {
        showErr(T('ny.err.calc', '사주를 계산하지 못했어요. 날짜를 다시 확인해 주세요.'));
        return;
      }
      try { history.pushState(null, '', location.pathname + '?' + shareQuery(o)); } catch (e) {}
      showResult(res, o, true);
      Bgm.pluck([392, 523.25, 659.25, 783.99]);
    });

    // 풍악
    Bgm.init();

    // 스크롤 그림자
    function upd() { document.body.classList.toggle('is-scrolled', window.scrollY > 24); }
    window.addEventListener('scroll', upd, { passive: true });
    upd();

    // 첫 화면: 링크로 들어오면 결과를 바로 재현, 아니면 랜딩
    if (showFromQuery(readQuery())) return;
    showLanding();
    markTalk(T('ny.hero.line', HERO_LINE));

    /* 브라우저 뒤로/앞으로 가기(popstate): 제출 때 pushState로 바뀐 주소에 맞춰 화면을 되돌린다.
       주소에 결과 값이 있으면 결과를, 없으면 랜딩을 보여 준다. (없으면 뒤로 가기를 눌러도
       주소만 newyear.html 로 바뀌고 결과 화면이 그대로 남아 있었다.) */
    window.addEventListener('popstate', function () {
      if (showFromQuery(readQuery())) return;
      /* 랜딩으로 돌아갈 때 스크롤은 브라우저 기본 복원(그 화면에서 떠난 위치)에 맡긴다. */
      showLanding();
    });
  }

  window.SajuNewyear = {
    calc: calc,
    validate: validateInput,
    buildQuery: buildQuery,
    readQuery: readQuery,
    renderCard: renderCard,
    getState: function () { return state; },
    getFlow: function () { return flow; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

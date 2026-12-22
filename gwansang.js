/* 사주 한 장 — 조선 관상 한 장 (gwansang.html)
 *
 *   · 사진은 100% 브라우저 안에서만 분석한다. 서버·클라우드·GA4 어디로도 사진을 보내지 않는다.
 *   · 구글 오픈소스 MediaPipe Tasks Vision(@mediapipe/tasks-vision) FaceLandmarker 를 CDN 에서
 *     불러와 얼굴 랜드마크 478개를 측정하고, 삼정(上中下停)·눈매·콧날·입매·얼굴형 비율을 계산한다.
 *   · 결과는 전통 삼정·오관에서 본뜬 긍정적·위트 있는 오락/참고용 문장이며, 외모 평가·점수화·
 *     확정적 미래 단정은 하지 않는다.
 *   · 예시로 맛보기(사진 없음)는 합성 기본 비율로 미리 보는 풀이이며 실제 사진 분석과 구분해 표시한다.
 *   · GA4 로는 비식별 이벤트 두 개만 보낸다: gwansang_analyze_done({source:'upload'|'camera'}),
 *     gwansang_save_card. 이미지·얼굴 지표·개인정보는 보내지 않는다.
 */
(function () {
  'use strict';

  var F = window.Fortune || {};
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function fmt(v, d) { return (isFinite(v) ? Number(v).toFixed(d == null ? 2 : d) : '0'); }
  function signed(v, d) {
    if (!isFinite(v)) return '0';
    var s = Number(v).toFixed(d == null ? 1 : d);
    return (v > 0 ? '+' : (v < 0 ? '−' : '')) + s.replace('-', '');
  }
  function toast(msg) {
    if (F.toast) F.toast(msg);
    else {
      var t = $('toast');
      if (t) { t.textContent = msg; t.classList.add('is-show'); setTimeout(function () { t.classList.remove('is-show'); }, 2400); }
    }
  }
  function ga(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
  }

  var MP_VER = '0.10.14';
  var MP_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + MP_VER;
  var MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
  var MAX_SIDE = 1024; /* 분석용으로 줄이는 최대 변 길이(px). 원본은 카드에 사진을 넣을 때만 메모리에 둔다 */
  var MAX_FILE_BYTES = 30 * 1024 * 1024;

  /* ---------- 얼굴 랜드마크 인덱스 (MediaPipe Face Mesh 478) ---------- */
  var P = {
    top: 10, chin: 152,
    browR: 105, browL: 334,
    noseTip: 4, nasion: 168,
    alaR: 48, alaL: 278,
    eyeROut: 33, eyeRIn: 133, eyeRTop: 159, eyeRBot: 145,
    eyeLIn: 362, eyeLOut: 263, eyeLTop: 386, eyeLBot: 374,
    mouthR: 61, mouthL: 291, lipTop: 0, lipBot: 17,
    cheekR: 234, cheekL: 454, jawR: 172, jawL: 397
  };

  /* ============================================================
     풀이 문장 (전통 삼정·오관에서 본뜬 오락용 문장)
     ============================================================ */
  var SAM_TEXT = {
    upper: {
      label: '상정(上停) 우세',
      short: '이마가 넓어 머리로 먼저 그리는 초년의 상',
      reading: '이마에서 눈썹까지, 상정이 넓게 자리했소. 머리로 먼저 그려 보고 일찍 눈을 뜨는 초년의 결이오. 생각이 앞서 걱정도 앞서니, 가끔은 펼쳐 둔 지도를 접고 손부터 움직여 보면 운이 더 붙소.'
    },
    middle: {
      label: '중정(中停) 우세',
      short: '코가 우뚝해 손으로 이루는 중년의 상',
      reading: '눈썹에서 코끝까지, 중정이 우뚝하오. 손으로 직접 벌이고 밀어붙여 이루는 중년의 결이오. 벌여 놓은 일을 끝까지 해내는 힘이 있으니, 중년에 큰일 한 판 벌일 기운이오.'
    },
    lower: {
      label: '하정(下停) 우세',
      short: '턱이 넉넉해 저녁이 긴 말년의 상',
      reading: '코끝에서 턱까지, 하정이 넉넉하오. 아래가 받쳐 주니 나이 들수록 사람과 재물이 곁에 남는 말년의 결이오. 서두르지 않아도 저녁 빛이 길게 비치는 상이니, 오래 가는 것에 마음을 두시오.'
    },
    even: {
      label: '삼정 균형',
      short: '삼정이 고르게 놓인 꾸준함의 상',
      reading: '이마·코·턱, 삼정이 고르게 놓였소. 아침·점심·저녁 어느 때 하나 크게 기울지 않고 꾸준히 쌓아 올리는 결이오. 남들보다 늦게 핀다 해도 뿌리가 깊어 잘 지고, 한 번 얻은 것은 잘 놓지 않는 상이오.'
    }
  };

  var EYE_TILT_TEXT = {
    up: {
      label: '눈꼬리가 살짝 올라간 눈매',
      card: '눈꼬리 올라간 야무진 인연의 결',
      reading: '눈꼬리가 살짝 올라가 있소. 사람의 마음을 곧잘 읽고 일의 눈치가 빠른, 야무진 인연의 결이오. 끌리는 사람에게는 먼저 손을 내밀되, 서두르지 않으면 오래가는 인연을 만나오.'
    },
    down: {
      label: '눈꼬리가 부드럽게 내려앉은 눈매',
      card: '눈꼬리 내려앉은 다정한 인연의 결',
      reading: '눈꼬리가 부드럽게 내려앉았소. 마음이 넓고 사람을 품어 주는 다정한 결이오. 다만 거절을 못 해 짐을 혼자 지기도 하니, 가끔은 아니라고 말해도 괜찮소.'
    },
    even: {
      label: '한쪽으로 기울지 않은 고른 눈매',
      card: '고른 눈매, 오래 곁을 지키는 인연의 결',
      reading: '눈매가 한쪽으로 치우치지 않고 고르오. 사람을 담담하게 오래 바라보는 안정된 결이오. 한순간 반짝이는 인연보다 오래 곁을 지키는 인연이 잘 맞소.'
    }
  };
  function eyeRatioPhrase(r) {
    if (r >= 3.25) return '가로로 길고 시원한 눈이라 멀리 내다보는 눈이오.';
    if (r <= 2.45) return '동그랗고 깊은 눈이라 한곳을 파고드는 눈이오.';
    return '가로세로가 알맞아 보는 눈과 파고드는 눈을 겸했소.';
  }

  var NOSE_TEXT = {
    long: {
      label: '길고 또렷한 콧날',
      card: '길고 또렷한 콧날, 우물 파는 추진력',
      reading: '콧날이 길고 너비가 단정하오. 자기 길을 또박또박 우물 파는 추진력의 결이오. 한번 정한 방향은 쉽게 꺾지 않으니, 묵묵히 모아 결국 그릇을 채우는 재물의 상이오.'
    },
    wide: {
      label: '넓고 너그러운 코끝',
      card: '넓고 너그러운 코끝, 굵게 버는 재물 그릇',
      reading: '콧날에 비해 너비가 넉넉하고 코끝이 풍만하오. 넓게 품고 굵게 버는 재물 그릇의 결이오. 작은 이익에 쫓기지 않고 큰 길을 보니, 오래 보면 곳간이 차는 상이오.'
    },
    even: {
      label: '고르게 반듯한 콧날',
      card: '고르게 반듯한 콧날, 새지 않는 재물 그릇',
      reading: '콧날의 길이와 너비가 고르게 반듯하오. 맡은 일을 담담히 해내고 들어오는 재물도 새지 않게 지키는 결이오. 큰 욕심보다 한 달 한 달 알맞게 모으는 쪽이 이 상에 잘 맞소.'
    }
  };

  var MOUTH_LIFT_TEXT = {
    up: {
      label: '입꼬리가 올라간 웃는 입매',
      card: '입꼬리 올라간 웃는 입매, 사람을 부르는 말',
      reading: '입꼬리가 살짝 올라가 있소. 말이 사람을 부르고 웃음이 인연을 끌어오는 표현의 결이오. 무슨 말을 해도 기분 좋게 들리니, 장사와 사람을 상대하는 자리에 복이 있소.'
    },
    down: {
      label: '입꼬리가 차분히 내려앉은 단정한 입매',
      card: '단정한 입매, 말을 아끼고 무게를 싣는 결',
      reading: '입꼬리가 차분히 내려앉았소. 말을 아끼고 무게 있게 하는 결이오. 겉으론 조용해도 속은 곧고 진심이 있어, 오래 보면 사람들이 믿고 맡기는 입매요.'
    },
    even: {
      label: '한쪽으로 기울지 않은 고른 입매',
      card: '고른 입매, 작은 약속을 꼭 지키는 결',
      reading: '입꼬리가 한쪽으로 기울지 않고 고르오. 표현은 절제하되 할 말은 하는, 진심과 말이 반반인 결이오. 큰 약속보다 작은 약속을 꼭 지키는 데서 신뢰를 쌓는 상이오.'
    }
  };
  function mouthWidthPhrase(r) {
    if (r >= 1.55) return '입이 넓게 놓여 사람을 넓게 만나는 사교의 판이오.';
    if (r <= 1.22) return '입이 단정하게 놓여 한두 사람과 깊게 가는 결이오.';
    return '입의 너비가 코와 알맞게 놓여 말의 그릇이 고른 편이오.';
  }

  var FACE_TEXT = {
    oval: {
      nick: '달빛 서생',
      label: '계란형 — 매끈하고 알맞은 윤곽',
      card: '계란형 · 매끈한 윤곽',
      reading: '계란형 — 윤곽이 매끈하고 위아래 길이가 알맞소. 두루 어울리고 어디에 놓아도 격이 있어 보이는, 사람 좋은 인상을 주는 얼굴형이오. 어떤 자리에서든 무난히 신뢰를 얻는 상이오.'
    },
    round: {
      nick: '보름 만월',
      label: '둥근형 — 부드럽게 오른 볼살과 완만한 턱선',
      card: '둥근형 · 복스러운 만월',
      reading: '둥근형 — 볼살이 부드럽게 오르고 턱선이 완만하오. 복스럽고 정감 가는 인상으로, 사람들이 먼저 말을 걸고 곁에 두고 싶어 하는 얼굴형이오. 만월 같은 넉넉함이 재물과 인복을 부르는 상이오.'
    },
    square: {
      nick: '단단한 반석',
      label: '각진형 — 반듯한 턱선과 단단한 골격',
      card: '각진형 · 단단한 골격',
      reading: '각진형 — 턱선이 반듯하고 골격이 단단하오. 결정이 굳고 책임을 지는 강단 있는 인상으로, 큰일을 맡아도 흔들리지 않는 얼굴형이오. 말보다 행동으로 신뢰를 쌓는 상이오.'
    },
    long: {
      nick: '긴 붓 선비',
      label: '긴형 — 길고 단정한 세로 윤곽',
      card: '긴형 · 선비 같은 윤곽',
      reading: '긴형 — 얼굴의 세로가 길고 윤곽이 단정하오. 생각이 깊고 눈이 멀리 닿는 선비 같은 인상으로, 한 우물을 오래 파는 얼굴형이오. 서두르지 않으면 학문·기술에서 이름을 얻는 상이오.'
    }
  };

  var TONE = {
    upper: { tone: '차분한', role: '전략가' },
    middle: { tone: '반듯한', role: '개척자' },
    lower: { tone: '넉넉한', role: '큰그릇' },
    even: { tone: '담담한', role: '균형' }
  };

  var GI_TEXT = {
    oval: {
      el: '水', name: '달빛의 기운',
      title: '달빛의 기운 · 水',
      cardTitle: '2027 어울리는 기운 · 水 달빛',
      line: '2027년에는 쪽빛·은빛 소품을 곁에 두고, 달 뜬 저녁에 잠시 걸어 보시오. 느린 저녁이 복을 불러들이오.',
      tip: '어울리는 색: 쪽빛 · 은회색 / 소품: 손수건 · 유리잔'
    },
    round: {
      el: '土', name: '한지의 기운',
      title: '한지의 기운 · 土',
      cardTitle: '2027 어울리는 기운 · 土 한지',
      line: '2027년에는 누런 한지색 소품과 따뜻한 차 한 잔으로 아침을 여시오. 고요한 아침이 복을 불러들이오.',
      tip: '어울리는 색: 한지색 · 황토색 / 소품: 찻잔 · 가죽 수첩'
    },
    square: {
      el: '金', name: '놋쇠의 기운',
      title: '놋쇠의 기운 · 金',
      cardTitle: '2027 어울리는 기운 · 金 놋쇠',
      line: '2027년에는 놋쇠·은빛 소품을 지갑 곁에 두고, 결정할 일은 오전에 해치우시오. 또렷한 수가 복을 불러들이오.',
      tip: '어울리는 색: 은빛 · 흰빛 / 소품: 놋쇠 열쇠고리 · 금속 펜'
    },
    long: {
      el: '木', name: '소나무의 기운',
      title: '소나무의 기운 · 木',
      cardTitle: '2027 어울리는 기운 · 木 소나무',
      line: '2027년에는 책상 위 작은 초록 화분 하나를 들이고, 새 일은 오전에 시작하시오. 뻗어 나가는 기운이 복을 불러들이오.',
      tip: '어울리는 색: 푸른빛 · 초록 / 소품: 화분 · 나무 펜'
    }
  };

  var CLOSING = {
    upper: '머리로 먼저 그리는 상이라 했으니, 2027년에는 그린 지도를 한 번쯤 접고 손부터 움직여 보시오. 타고난 결은 지도요, 길은 걸어서 내는 것이오.',
    middle: '손으로 이루는 상이라 했으니, 2027년에는 벌여 둔 일 하나를 끝까지 마무리해 보시오. 타고난 결은 씨앗이요, 열매는 땀으로 맺는 것이오.',
    lower: '저녁이 긴 상이라 했으니, 2027년에는 서두르지 말고 오래 갈 것을 골라 보시오. 타고난 결은 마당이요, 잔치는 천천히 차려도 좋소.',
    even: '삼정이 고른 상이라 했으니, 2027년에는 한 가지에 마음을 모아 보시오. 타고난 결은 길고, 걸음은 스스로 내딛는 것이오.'
  };

  /* ============================================================
     측정값 계산 — 실제 랜드마크 좌표(픽셀) 비율
     ============================================================ */
  function dist(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }

  function computeMetrics(L, W, H) {
    if (!L || L.length < 468 || !W || !H) throw new Error('bad landmarks');
    var p = {};
    for (var k in P) {
      var idx = P[k];
      p[k] = { x: L[idx].x * W, y: L[idx].y * H };
    }

    /* 고개가 기울어도 비율이 흔들리지 않게, 두 눈 바깥 꼬리(33 → 263)를 가로축으로 맞춰 회전 */
    var ax = p.eyeLOut.x - p.eyeROut.x, ay = p.eyeLOut.y - p.eyeROut.y;
    var alen = Math.sqrt(ax * ax + ay * ay) || 1;
    var cosT = ax / alen, sinT = ay / alen;
    function R(q) {
      var x = q.x - p.eyeROut.x, y = q.y - p.eyeROut.y;
      return { x: x * cosT + y * sinT, y: -x * sinT + y * cosT };
    }

    /* 1) 삼정(三停): 이마(10) ~ 눈썹(105·334) ~ 코끝(4) ~ 턱끝(152) */
    var rTop = R(p.top), rBrowR = R(p.browR), rBrowL = R(p.browL), rTip = R(p.noseTip), rChin = R(p.chin);
    var browY = (rBrowR.y + rBrowL.y) / 2;
    var upLen = Math.max(1, browY - rTop.y);
    var midLen = Math.max(1, rTip.y - browY);
    var lowLen = Math.max(1, rChin.y - rTip.y);
    var total = upLen + midLen + lowLen;
    var upper = Math.round(upLen / total * 100);
    var middle = Math.round(midLen / total * 100);
    var lower = Math.max(0, 100 - upper - middle);

    /* 2) 눈매: 가로/세로 비율, 눈꼬리 기울기(바깥꼬리가 위로 = +) */
    var eyeW = (dist(p.eyeROut, p.eyeRIn) + dist(p.eyeLIn, p.eyeLOut)) / 2;
    var eyeH = (dist(p.eyeRTop, p.eyeRBot) + dist(p.eyeLTop, p.eyeLBot)) / 2;
    var eyeRatio = eyeW / Math.max(1, eyeH);
    var rROut = R(p.eyeROut), rRIn = R(p.eyeRIn), rLIn = R(p.eyeLIn), rLOut = R(p.eyeLOut);
    var tiltR = Math.atan2(rRIn.y - rROut.y, Math.abs(rRIn.x - rROut.x) || 1);
    var tiltL = Math.atan2(rLIn.y - rLOut.y, Math.abs(rLOut.x - rLIn.x) || 1);
    var eyeTilt = (tiltR + tiltL) / 2 * 180 / Math.PI;

    /* 3) 콧날·코끝: 길이(168→4) / 너비(48↔278) */
    var noseLen = dist(p.nasion, p.noseTip);
    var noseW = dist(p.alaR, p.alaL);
    var noseRatio = noseLen / Math.max(1, noseW);

    /* 4) 입매: 너비(61↔291) / 코 너비, 입꼬리 들림(위로 = +) */
    var mouthW = dist(p.mouthR, p.mouthL);
    var mouthNoseRatio = mouthW / Math.max(1, noseW);
    var rMR = R(p.mouthR), rML = R(p.mouthL), rLT = R(p.lipTop), rLB = R(p.lipBot);
    var cornerY = (rMR.y + rML.y) / 2;
    var lipMidY = (rLT.y + rLB.y) / 2;
    var lipLiftDeg = Math.atan2(lipMidY - cornerY, mouthW / 2) * 180 / Math.PI;

    /* 5) 얼굴형: 세로(10↔152) / 가로(234↔454), 턱 너비(172↔397) / 가로 */
    var faceH = dist(p.top, p.chin);
    var faceW = dist(p.cheekR, p.cheekL);
    var jawW = dist(p.jawR, p.jawL);
    var faceHw = faceH / Math.max(1, faceW);
    var jawRatio = jawW / Math.max(1, faceW);

    return {
      upper: upper, middle: middle, lower: lower,
      eyeRatio: eyeRatio, eyeTilt: eyeTilt,
      noseRatio: noseRatio,
      mouthNoseRatio: mouthNoseRatio, lipLiftDeg: lipLiftDeg,
      faceHw: faceHw, jawRatio: jawRatio,
      /* 일러스트 비율용 보조값 */
      eyeWidthRel: eyeW / Math.max(1, faceW),
      noseWidthRel: noseW / Math.max(1, faceW),
      mouthWidthRel: mouthW / Math.max(1, faceW),
      landmarkCount: L.length
    };
  }

  function samjeongInfo(m) {
    var u = m.upper, mid = m.middle, l = m.lower;
    var mx = Math.max(u, mid, l), mn = Math.min(u, mid, l);
    var dom = 'even';
    if (mx - mn > 4) dom = (mx === u ? 'upper' : (mx === mid ? 'middle' : 'lower'));
    var t = SAM_TEXT[dom];
    return { upper: u, middle: mid, lower: l, dominant: dom, label: t.label, short: t.short, reading: t.reading };
  }
  function eyeTiltKey(deg) { return deg > 2.2 ? 'up' : (deg < -2.2 ? 'down' : 'even'); }
  function noseKey(r) { return r >= 1.55 ? 'long' : (r < 1.28 ? 'wide' : 'even'); }
  function mouthLiftKey(deg) { return deg > 2.6 ? 'up' : (deg < -2.0 ? 'down' : 'even'); }
  function classifyFace(hw, jw) {
    if (hw >= 1.5) return 'long';
    if (jw >= 0.82) return 'square';
    if (hw < 1.24) return 'round';
    return 'oval';
  }

  function buildResult(m, meta) {
    meta = meta || {};
    var sam = samjeongInfo(m);
    var eyeKey = eyeTiltKey(m.eyeTilt);
    var eyeT = EYE_TILT_TEXT[eyeKey];
    var noseT = NOSE_TEXT[noseKey(m.noseRatio)];
    var mouthT = MOUTH_LIFT_TEXT[mouthLiftKey(m.lipLiftDeg)];
    var faceKey = classifyFace(m.faceHw, m.jawRatio);
    var faceT = FACE_TEXT[faceKey];
    var tone = TONE[sam.dominant];
    var gi = GI_TEXT[faceKey];

    var nickname = tone.tone + ' ' + tone.role + '형, ' + faceT.nick + '의 상';
    var nicknameLines = [tone.tone + ' ' + tone.role + '형,', faceT.nick + '의 상'];

    var parts = [
      {
        seal: '眼', name: '눈매', label: eyeT.label,
        measured: '가로:세로 약 ' + fmt(m.eyeRatio, 1) + ':1 · 눈꼬리 기울기 ' + signed(m.eyeTilt, 1) + '°',
        reading: eyeT.reading + ' ' + eyeRatioPhrase(m.eyeRatio),
        card: eyeT.card
      },
      {
        seal: '鼻', name: '콧날·코끝', label: noseT.label,
        measured: '콧날 길이:너비 약 ' + fmt(m.noseRatio, 2) + ':1',
        reading: noseT.reading,
        card: noseT.card
      },
      {
        seal: '口', name: '입매', label: mouthT.label,
        measured: '입 너비 코의 ' + fmt(m.mouthNoseRatio, 2) + '배 · 입꼬리 들림 ' + signed(m.lipLiftDeg, 1) + '°',
        reading: mouthT.reading + ' ' + mouthWidthPhrase(m.mouthNoseRatio),
        card: mouthT.card
      },
      {
        seal: '面', name: '얼굴형', label: faceT.label,
        measured: '세로:가로 약 ' + fmt(m.faceHw, 2) + ':1 · 턱 너비 비 ' + fmt(m.jawRatio, 2),
        reading: faceT.reading,
        card: faceT.card
      }
    ];

    return {
      demo: !!meta.demo,
      mode: meta.mode || (meta.demo ? 'demo' : 'upload'),
      metrics: m,
      samjeong: sam,
      eyeKey: eyeKey, noseKey: noseKey(m.noseRatio), mouthKey: mouthLiftKey(m.lipLiftDeg), faceKey: faceKey,
      parts: parts,
      nickname: nickname,
      nicknameLines: nicknameLines,
      subtitle: sam.short + ' · ' + eyeT.label,
      gi: gi,
      closing: CLOSING[sam.dominant],
      detectCount: meta.detectCount || 0
    };
  }

  /* 예시로 맛보기 — 사진 없이 쓰는 합성 기본 비율 */
  function demoMetrics() {
    return {
      upper: 36, middle: 33, lower: 31,
      eyeRatio: 3.08, eyeTilt: 2.8,
      noseRatio: 1.46,
      mouthNoseRatio: 1.38, lipLiftDeg: 3.4,
      faceHw: 1.38, jawRatio: 0.75,
      eyeWidthRel: 0.30, noseWidthRel: 0.24, mouthWidthRel: 0.40,
      landmarkCount: 0
    };
  }

  /* ============================================================
     얼굴 일러스트(비율에서 그린 도식) — SVG (화면용, 밤 톤)
     ============================================================ */
  function faceGeometry(m) {
    var cx = 100, topY = 30, chinY = 232, h = chinY - topY;
    var hw = clamp(m.faceHw, 1.05, 1.75);
    var rx = clamp((h / hw) / 2, 34, 74);
    var yBrow = topY + h * (m.upper / 100);
    var yNose = yBrow + h * (m.middle / 100);
    var jf = clamp(0.58 + (m.jawRatio - 0.72) * 1.5, 0.42, 0.92);
    var round = clamp((m.roundness == null ? 0 : m.roundness), 0, 1);
    return { cx: cx, topY: topY, chinY: chinY, h: h, rx: rx, yBrow: yBrow, yNose: yNose, jf: jf, round: round };
  }

  function schematicSvg(m) {
    var g = faceGeometry(m);
    var cx = g.cx, rx = g.rx, yB = g.yBrow, yN = g.yNose;
    var eyeY = yB + g.h * 0.058;
    var eyeW = rx * 0.44;
    var eyeHh = clamp(eyeW / Math.max(2, m.eyeRatio) / 2, 2.2, 6.5);
    var tiltLift = clamp(Math.tan(m.eyeTilt * Math.PI / 180) * (eyeW / 2), -6, 6);
    var noseHalf = clamp(rx * (m.noseWidthRel || 0.24) * 0.5, 5, rx * 0.36);
    var mouthHalf = clamp(rx * (m.mouthWidthRel || 0.40) * 0.45, rx * 0.2, rx * 0.52);
    var mouthY = yN + (g.chinY - yN) * 0.40;
    var lift = clamp(Math.tan(m.lipLiftDeg * Math.PI / 180) * mouthHalf, -7, 7);

    var headTop = g.topY + g.h * 0.10;
    var side = g.topY + g.h * 0.45;
    var lowSide = g.topY + g.h * 0.62;
    var jaw = g.topY + g.h * 0.84;

    function eye(cxE, outerSign) {
      var xo = cxE + outerSign * eyeW / 2, xi = cxE - outerSign * eyeW / 2;
      /* 양수 eyeTilt = 바깥꼬리가 위(작은 y) */
      var yo = eyeY - tiltLift, yi = eyeY + tiltLift;
      var hh = eyeHh;
      return '<path d="M' + fmt1(xo) + ' ' + fmt1(yo) + ' Q' + fmt1(cxE) + ' ' + fmt1(eyeY - hh * 2.2) + ' ' + fmt1(xi) + ' ' + fmt1(yi) +
        ' Q' + fmt1(cxE) + ' ' + fmt1(eyeY + hh * 2.2) + ' ' + fmt1(xo) + ' ' + fmt1(yo) + ' Z" fill="rgba(245,238,220,0.14)" stroke="#f5eedc" stroke-width="2"/>' +
        '<circle cx="' + fmt1(cxE) + '" cy="' + fmt1(eyeY) + '" r="' + fmt1(Math.max(1.8, hh * 0.85)) + '" fill="#e8c87e"/>';
    }

    var browY = yB - 3;
    var brow = '<path d="M' + fmt1(cx - rx * 0.66) + ' ' + fmt1(browY + 2) + ' Q' + fmt1(cx - rx * 0.45) + ' ' + fmt1(browY - 7) + ' ' + fmt1(cx - rx * 0.22) + ' ' + fmt1(browY) + '" fill="none" stroke="#e8c87e" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M' + fmt1(cx + rx * 0.66) + ' ' + fmt1(browY + 2) + ' Q' + fmt1(cx + rx * 0.45) + ' ' + fmt1(browY - 7) + ' ' + fmt1(cx + rx * 0.22) + ' ' + fmt1(browY) + '" fill="none" stroke="#e8c87e" stroke-width="2.4" stroke-linecap="round"/>';

    var face = '<path d="M' + fmt1(cx) + ' ' + fmt1(g.topY) +
      ' C' + fmt1(cx + rx * 0.82) + ' ' + fmt1(g.topY) + ' ' + fmt1(cx + rx) + ' ' + fmt1(headTop + g.h * 0.12) + ' ' + fmt1(cx + rx) + ' ' + fmt1(side) +
      ' C' + fmt1(cx + rx) + ' ' + fmt1(lowSide) + ' ' + fmt1(cx + rx * g.jf) + ' ' + fmt1(jaw) + ' ' + fmt1(cx) + ' ' + fmt1(g.chinY) +
      ' C' + fmt1(cx - rx * g.jf) + ' ' + fmt1(jaw) + ' ' + fmt1(cx - rx) + ' ' + fmt1(lowSide) + ' ' + fmt1(cx - rx) + ' ' + fmt1(side) +
      ' C' + fmt1(cx - rx) + ' ' + fmt1(headTop + g.h * 0.12) + ' ' + fmt1(cx - rx * 0.82) + ' ' + fmt1(g.topY) + ' ' + fmt1(cx) + ' ' + fmt1(g.topY) + ' Z" fill="rgba(245,238,220,0.08)" stroke="#e8c87e" stroke-width="2.4"/>';

    var hair = '<circle cx="' + cx + '" cy="' + fmt1(g.topY - 15) + '" r="10" fill="rgba(232,200,126,0.2)" stroke="#e8c87e" stroke-width="2.2"/>' +
      '<path d="M' + fmt1(cx - 24) + ' ' + fmt1(g.topY - 15) + ' L' + fmt1(cx + 24) + ' ' + fmt1(g.topY - 15) + '" stroke="#e8c87e" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M' + fmt1(cx - rx * 0.86) + ' ' + fmt1(g.topY + g.h * 0.11) + ' Q' + fmt1(cx) + ' ' + fmt1(g.topY - 10) + ' ' + fmt1(cx + rx * 0.86) + ' ' + fmt1(g.topY + g.h * 0.11) + '" fill="none" stroke="#e8c87e" stroke-width="2.2" stroke-linecap="round"/>';

    var nose = '<path d="M' + fmt1(cx) + ' ' + fmt1(yB + 4) + ' L' + fmt1(cx) + ' ' + fmt1(yN - 4) + '" stroke="#f5eedc" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M' + fmt1(cx - noseHalf) + ' ' + fmt1(yN - 2) + ' Q' + fmt1(cx - noseHalf * 0.8) + ' ' + fmt1(yN + 4) + ' ' + fmt1(cx) + ' ' + fmt1(yN + 3) + ' Q' + fmt1(cx + noseHalf * 0.8) + ' ' + fmt1(yN + 4) + ' ' + fmt1(cx + noseHalf) + ' ' + fmt1(yN - 2) + '" fill="none" stroke="#f5eedc" stroke-width="2" stroke-linecap="round"/>';

    var mouth = '<path d="M' + fmt1(cx - mouthHalf) + ' ' + fmt1(mouthY - lift) + ' Q' + fmt1(cx) + ' ' + fmt1(mouthY + 8) + ' ' + fmt1(cx + mouthHalf) + ' ' + fmt1(mouthY - lift) + '" fill="none" stroke="#f5eedc" stroke-width="2.4" stroke-linecap="round"/>';

    return '<svg viewBox="0 0 200 250" role="img" aria-label="관상 비율로 그린 얼굴 일러스트">' +
      hair + face + brow + eye(cx - rx * 0.42, -1) + eye(cx + rx * 0.42, 1) + nose + mouth + '</svg>';
  }
  function fmt1(v) { return (Math.round(v * 10) / 10).toString(); }

  /* ============================================================
     결과 화면 HTML
     ============================================================ */
  /* 상세 관상 감정서(10p PDF) — 정직한 수요 테스트 카드 */
  function pdfCardHtml() {
    return '<div class="gs-pdf reveal" style="--i:8" id="gs-pdf-card">' +
      '<p class="gs-pdf__kicker">조선 관상 · 상세 감정서</p>' +
      '<h3 class="gs-pdf__title">내 얼굴 상세 관상 감정서 (10p PDF)</h3>' +
      '<p class="gs-pdf__desc">삼정·오관·오행·2027 정미년 조언까지 10페이지 맞춤 리포트 · 첫 20명 얼리버드 4,900원 (정가 9,900원)</p>' +
      '<img class="gs-pdf__cover" src="assets/gwansang_sample_cover.jpg" alt="조선 관상 상세 감정서 표지 미리보기" width="360" height="510" loading="lazy">' +
      '<div class="gs-pdf__btns">' +
        '<a class="btn btn--primary btn--sm gs-pdf__btn" href="assets/gwansang_sample_report.pdf" target="_blank" rel="noopener" id="gs-pdf-sample">샘플 PDF 미리보기</a>' +
        '<button class="btn btn--gold btn--sm gs-pdf__btn" type="button" id="gs-pdf-cta">4,900원으로 신청하기</button>' +
      '</div>' +
      '<p class="gs-pdf__note">※ 분석용 사진은 리포트 발송 후 즉시 영구 파기됩니다. (전통 관상학 기반 오락·참고용)</p>' +
    '</div>';
  }

  /* 결제 오픈 전 수요 테스트 모달 */
  var pdfModalPrevFocus = null;
  function openPdfModal() {
    var m = $('gs-pdf-modal');
    if (!m) return;
    pdfModalPrevFocus = document.activeElement;
    m.hidden = false;
    document.body.classList.add('is-modal-open');
    var fb = $('gs-pdf-feedback');
    if (fb) setTimeout(function () { try { fb.focus(); } catch (e) {} }, 30);
  }
  function closePdfModal() {
    var m = $('gs-pdf-modal');
    if (!m || m.hidden) return;
    m.hidden = true;
    document.body.classList.remove('is-modal-open');
    if (pdfModalPrevFocus && pdfModalPrevFocus.focus) { try { pdfModalPrevFocus.focus(); } catch (e) {} }
  }

  function buildResultHtml(res) {
    var m = res.metrics, sam = res.samjeong;
    var dom = function (k) { return sam.dominant === k ? ' is-dom' : ''; };
    var partsHtml = res.parts.map(function (p, i) {
      return '<li class="gs-part reveal" style="--i:' + (3 + i) + '">' +
        '<span class="gs-part__seal" aria-hidden="true">' + p.seal + '</span>' +
        '<div class="gs-part__body">' +
          '<div class="gs-part__head"><span class="gs-part__name">' + esc(p.name) + '</span><span class="gs-part__label">' + esc(p.label) + '</span></div>' +
          '<span class="gs-part__measured">' + esc(p.measured) + '</span>' +
          '<p class="gs-part__reading">' + esc(p.reading) + '</p>' +
        '</div>' +
      '</li>';
    }).join('');

    var sourceBadge = res.demo
      ? '<span class="gs-source gs-source--demo">예시 비율 미리보기 · 실제 사진 분석 아님</span>'
      : '<span class="gs-source">사진 분석 · 기기 안에서만 처리</span>';
    var sourceLine = res.demo
      ? '사진을 올리지 않고 기본 비율로 맛본 예시요'
      : '얼굴 특징점 ' + (res.detectCount || 478) + '개를 브라우저 안에서만 헤아렸소';

    var demoBanner = res.demo
      ? '<p class="gs-demo-note reveal" style="--i:1">이 풀이는 사진 없이 기본 비율로 맛보는 예시요. 실제 사진을 올리시면 그 얼굴의 비율로 다시 풀어 드리오.</p>'
      : '';

    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">사주 한 장 · 조선 관상</p>' +
          '<span class="result__theme">조선 관상 한 장</span>' +
          '<p class="result__who">' + (res.demo ? '예시 관상' : '사진으로 본 관상') + '</p>' +
          '<p class="result__conv">' + esc(sourceLine) + '</p>' +
          sourceBadge +
        '</header>' +
        demoBanner +
        '<div class="gs-hero-card reveal" style="--i:1">' +
          '<div class="gs-face-art" aria-hidden="true">' + schematicSvg(m) + '</div>' +
          '<div class="gs-hero-card__body">' +
            '<p class="gs-hero-card__kicker">한 줄 관상</p>' +
            '<h2 class="gs-nickname">' + esc(res.nicknameLines[0]) + '<br>' + esc(res.nicknameLines[1]) + '</h2>' +
            '<p class="gs-hero-card__sub">' + esc(res.subtitle) + '</p>' +
          '</div>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:2">삼정(三停) 비율<small>초년 · 중년 · 말년</small></h3>' +
        '<div class="gs-samjeong reveal" style="--i:2">' +
          '<div class="gs-samjeong__bar" role="img" aria-label="삼정 비율: 상정 ' + sam.upper + '%, 중정 ' + sam.middle + '%, 하정 ' + sam.lower + '%">' +
            '<span class="gs-samjeong__seg gs-samjeong__seg--upper' + dom('upper') + '" style="width:' + sam.upper + '%">상정 ' + sam.upper + '%</span>' +
            '<span class="gs-samjeong__seg gs-samjeong__seg--middle' + dom('middle') + '" style="width:' + sam.middle + '%">중정 ' + sam.middle + '%</span>' +
            '<span class="gs-samjeong__seg gs-samjeong__seg--lower' + dom('lower') + '" style="width:' + sam.lower + '%">하정 ' + sam.lower + '%</span>' +
          '</div>' +
          '<div class="gs-samjeong__legend">' +
            '<span class="' + (sam.dominant === 'upper' ? 'is-dom' : '') + '"><b>상정 上停</b>이마~눈썹 · 초년</span>' +
            '<span class="' + (sam.dominant === 'middle' ? 'is-dom' : '') + '"><b>중정 中停</b>눈썹~코끝 · 중년</span>' +
            '<span class="' + (sam.dominant === 'lower' ? 'is-dom' : '') + '"><b>하정 下停</b>코끝~턱끝 · 말년</span>' +
          '</div>' +
          '<p class="gs-samjeong__note"><b>' + esc(sam.label) + '</b> — ' + esc(sam.reading) + '</p>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:3">오관(五官)의 결<small>눈 · 코 · 입 · 얼굴형</small></h3>' +
        '<ul class="gs-parts">' + partsHtml + '</ul>' +

        '<div class="gs-gi reveal" style="--i:7">' +
          '<p class="gs-gi__label">2027 정미년, 어울리는 기운</p>' +
          '<p class="gs-gi__title">' + esc(res.gi.title) + '</p>' +
          '<p class="gs-gi__line">' + esc(res.gi.line) + '</p>' +
          '<p class="gs-gi__tip">' + esc(res.gi.tip) + '</p>' +
        '</div>' +

        '<div class="ny-closing reveal" style="--i:7">' +
          '<span class="ny-closing__lady" aria-hidden="true"><span class="mascot mascot--ny-closing"></span></span>' +
          '<div class="ny-closing__bubble">' +
            '<p class="ny-closing__name">달이 한마디</p>' +
            '<p>' + esc(res.closing) + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="gs-photo-opt reveal" style="--i:8">' +
          '<label><input type="checkbox" id="gs-with-photo"><span>카드에 내 사진도 함께 넣기 <small>(기본은 사진 없는 일러스트 카드)</small></span></label>' +
          '<p>사진을 넣어도 카드 그림은 이 기기 안에서만 만들어지고 어디에도 보내지 않소. 체크하지 않으면 얼굴 비율로 그린 일러스트 카드로 저장되오.</p>' +
        '</div>' +

        '<div class="result__actions reveal" style="--i:8">' +
          '<button class="btn btn--gold btn--sm" type="button" id="gs-btn-card">내 관상 카드 저장 (PNG)</button>' +
          '<button class="btn btn--ghost btn--sm" type="button" id="gs-btn-again">다른 사진 보기</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:8">' +
          '<a class="btn btn--ghost btn--sm" href="index.html#fun">재미 운세 전체</a>' +
          '<a class="btn btn--ghost btn--sm" href="index.html#themes">테마 사주 보기</a>' +
        '</div>' +
        pdfCardHtml() +
        (window.SajuFunnel ? window.SajuFunnel.html('gwansang') : '') +
        '<p class="ny-disclaimer reveal" style="--i:8">이 관상은 오락·참고용이오. 사진의 얼굴 비율로 재미 삼아 풀어 드리는 글이며, 외모를 평가하거나 점수를 매기는 글이 아니오. 미래를 단정하지 않으니 의료·법률·투자 같은 중요한 결정의 근거로 삼지 마시오.</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
  }

  /* ============================================================
     1080×1350 관상 카드 (순수 canvas, 사진은 선택)
     ============================================================ */
  function roundRect(g, x, y, w, h, r) {
    if (F.rr) { F.rr(g, x, y, w, h, r); return; }
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function drawImageCover(g, img, cx, cy, r) {
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var side = Math.min(iw, ih);
    var sx = (iw - side) / 2, sy = (ih - side) / 2;
    /* 얼굴이 위쪽에 오는 사진이 많아 살짝 위 중심 */
    sy = Math.max(0, sy - side * 0.06);
    g.save();
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.closePath();
    g.clip();
    g.drawImage(img, sx, sy, side, side, cx - r, cy - r, r * 2, r * 2);
    g.restore();
  }

  function drawSchematicCanvas(g, m, cx, cy, scale) {
    /* 화면용 SVG 와 같은 비율의 도식을 한지 위 먹빛으로 그린다 */
    var gg = faceGeometry(m);
    g.save();
    g.translate(cx - 100 * scale, cy - 131 * scale);
    g.scale(scale, scale);
    var rx = gg.rx, topY = gg.topY, chinY = gg.chinY, h = gg.h;
    var yB = gg.yBrow, yN = gg.yNose;
    var headTop = topY + h * 0.10, side = topY + h * 0.45, lowSide = topY + h * 0.62, jaw = topY + h * 0.84;
    var ink = '#43392a', gold = '#a97f34', red = '#b93a2b';

    /* 상투 */
    g.strokeStyle = gold; g.lineWidth = 2.4; g.fillStyle = 'rgba(169,127,52,0.16)';
    g.beginPath(); g.arc(100, topY - 15, 10, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(76, topY - 15); g.lineTo(124, topY - 15); g.stroke();

    /* 얼굴 윤곽 */
    g.beginPath();
    g.moveTo(100, topY);
    g.bezierCurveTo(100 + rx * 0.82, topY, 100 + rx, headTop + h * 0.12, 100 + rx, side);
    g.bezierCurveTo(100 + rx, lowSide, 100 + rx * gg.jf, jaw, 100, chinY);
    g.bezierCurveTo(100 - rx * gg.jf, jaw, 100 - rx, lowSide, 100 - rx, side);
    g.bezierCurveTo(100 - rx, headTop + h * 0.12, 100 - rx * 0.82, topY, 100, topY);
    g.closePath();
    g.fillStyle = 'rgba(169,127,52,0.07)'; g.fill();
    g.strokeStyle = ink; g.lineWidth = 2.8; g.stroke();

    /* 머리카락 선 */
    g.beginPath(); g.moveTo(100 - rx * 0.86, topY + h * 0.11); g.quadraticCurveTo(100, topY - 10, 100 + rx * 0.86, topY + h * 0.11); g.stroke();

    /* 눈썹 */
    var by = yB - 3;
    g.lineWidth = 2.8; g.lineCap = 'round'; g.strokeStyle = gold;
    g.beginPath(); g.moveTo(100 - rx * 0.66, by + 2); g.quadraticCurveTo(100 - rx * 0.45, by - 7, 100 - rx * 0.22, by); g.stroke();
    g.beginPath(); g.moveTo(100 + rx * 0.66, by + 2); g.quadraticCurveTo(100 + rx * 0.45, by - 7, 100 + rx * 0.22, by); g.stroke();

    /* 눈 */
    var eyeY = yB + h * 0.058;
    var eyeW = rx * 0.44;
    var hh = clamp(eyeW / Math.max(2, m.eyeRatio) / 2, 2.2, 6.5);
    var tLift = clamp(Math.tan(m.eyeTilt * Math.PI / 180) * (eyeW / 2), -6, 6);
    function eye(cxE, outerSign) {
      var xo = cxE + outerSign * eyeW / 2, xi = cxE - outerSign * eyeW / 2;
      var yo = eyeY - tLift, yi = eyeY + tLift;
      g.beginPath();
      g.moveTo(xo, yo);
      g.quadraticCurveTo(cxE, eyeY - hh * 2.2, xi, yi);
      g.quadraticCurveTo(cxE, eyeY + hh * 2.2, xo, yo);
      g.closePath();
      g.fillStyle = 'rgba(67,57,42,0.08)'; g.fill();
      g.strokeStyle = ink; g.lineWidth = 2.4; g.stroke();
      g.beginPath(); g.arc(cxE, eyeY, Math.max(1.8, hh * 0.85), 0, Math.PI * 2);
      g.fillStyle = ink; g.fill();
    }
    eye(100 - rx * 0.42, -1);
    eye(100 + rx * 0.42, 1);

    /* 코 */
    var noseHalf = clamp(rx * (m.noseWidthRel || 0.24) * 0.5, 5, rx * 0.36);
    g.strokeStyle = ink; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(100, yB + 4); g.lineTo(100, yN - 4); g.stroke();
    g.beginPath();
    g.moveTo(100 - noseHalf, yN - 2);
    g.quadraticCurveTo(100 - noseHalf * 0.8, yN + 4, 100, yN + 3);
    g.quadraticCurveTo(100 + noseHalf * 0.8, yN + 4, 100 + noseHalf, yN - 2);
    g.stroke();

    /* 입 */
    var mouthHalf = clamp(rx * (m.mouthWidthRel || 0.40) * 0.45, rx * 0.2, rx * 0.52);
    var mouthY = yN + (chinY - yN) * 0.40;
    var lift = clamp(Math.tan(m.lipLiftDeg * Math.PI / 180) * mouthHalf, -7, 7);
    g.strokeStyle = red; g.lineWidth = 3;
    g.beginPath();
    g.moveTo(100 - mouthHalf, mouthY - lift);
    g.quadraticCurveTo(100, mouthY + 8, 100 + mouthHalf, mouthY - lift);
    g.stroke();
    g.restore();
  }

  function renderCard(res, photoImg) {
    if (!F.drawNightSky || !F.drawHanjiPanel || !F.drawFooter) throw new Error('card helpers missing');
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var m = res.metrics, sam = res.samjeong;

    F.drawNightSky(g, W, H, { seed: F.seedFrom((res.nickname || '') + '|' + res.gi.el + '|' + (res.demo ? 'demo' : 'photo')), horizon: 396 });
    var px = 60, py = 378, pw = 960, ph = 884;
    F.drawHanjiPanel(g, px, py, pw, ph);
    var cx = px + pw / 2;
    g.textAlign = 'center'; g.textBaseline = 'middle';

    /* 제목 알약 */
    g.font = '800 28px ' + F.FONT_SANS;
    var pill = '조선 관상 한 장';
    var pillW = g.measureText(pill).width + 58;
    roundRect(g, cx - pillW / 2, py + 26, pillW, 44, 22);
    g.fillStyle = '#b93a2b'; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pill, cx, py + 49);

    /* 일러스트 또는 사진 원 */
    var artCx = cx, artCy = py + 158, artR = 74;
    g.save();
    g.beginPath(); g.arc(artCx, artCy, artR, 0, Math.PI * 2); g.closePath();
    g.fillStyle = 'rgba(169,127,52,0.10)'; g.fill();
    g.restore();
    g.strokeStyle = 'rgba(169,127,52,0.75)'; g.lineWidth = 2.4;
    g.beginPath(); g.arc(artCx, artCy, artR, 0, Math.PI * 2); g.stroke();
    if (photoImg) {
      drawImageCover(g, photoImg, artCx, artCy, artR - 3);
      g.strokeStyle = 'rgba(169,127,52,0.9)'; g.lineWidth = 2.4;
      g.beginPath(); g.arc(artCx, artCy, artR, 0, Math.PI * 2); g.stroke();
    } else {
      drawSchematicCanvas(g, m, artCx, artCy + 2, 0.56);
    }

    /* 별명 두 줄 */
    g.fillStyle = '#2a2113';
    g.font = '800 46px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, res.nicknameLines[0], pw - 120), cx, py + 268);
    g.fillText(F.fitText(g, res.nicknameLines[1], pw - 120), cx, py + 322);
    g.fillStyle = '#a97f34';
    g.font = '700 22px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, res.subtitle, pw - 150), cx, py + 362);

    /* 점선 */
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 386); g.lineTo(px + pw - 70, py + 386); g.stroke();
    g.setLineDash([]);

    /* 삼정 바 */
    g.textAlign = 'left';
    g.fillStyle = '#b93a2b';
    g.font = '800 20px ' + F.FONT_SANS;
    g.fillText('삼정(三停) 비율', px + 66, py + 412);
    g.textAlign = 'right';
    g.fillStyle = '#6a5c44';
    g.font = '700 19px ' + F.FONT_SANS;
    g.fillText('상정 · 중정 · 하정 = 초년 · 중년 · 말년', px + pw - 66, py + 412);

    var barX = px + 66, barY = py + 428, barW = pw - 132, barH = 34;
    roundRect(g, barX, barY, barW, barH, 9);
    g.fillStyle = 'rgba(120,95,45,0.10)'; g.fill();
    var cols = ['#3b63b8', '#cf4b34', '#3d9c8e'];
    var vals = [sam.upper, sam.middle, sam.lower];
    var labels = ['상정', '중정', '하정'];
    var bx = barX;
    g.save();
    roundRect(g, barX, barY, barW, barH, 9); g.clip();
    for (var i = 0; i < 3; i++) {
      var sw = barW * vals[i] / 100;
      g.fillStyle = cols[i];
      g.fillRect(bx, barY, sw + 1, barH);
      g.fillStyle = '#ffffff';
      g.font = '800 19px ' + F.FONT_SANS;
      g.textAlign = 'center';
      if (sw > 74) g.fillText(labels[i] + ' ' + vals[i] + '%', bx + sw / 2, barY + barH / 2 + 1);
      bx += sw;
    }
    g.restore();
    g.strokeStyle = 'rgba(120,95,45,0.5)'; g.lineWidth = 2;
    roundRect(g, barX, barY, barW, barH, 9); g.stroke();

    /* 부위 4행 */
    var rowY = py + 484;
    var rowH = 66;
    for (var k = 0; k < res.parts.length; k++) {
      var pt = res.parts[k];
      var y0 = rowY + k * rowH;
      roundRect(g, px + 60, y0, pw - 120, rowH - 8, 12);
      g.fillStyle = 'rgba(255,253,246,0.6)'; g.fill();
      g.strokeStyle = 'rgba(120,95,45,0.22)'; g.lineWidth = 1.5; g.stroke();

      /* 씰 */
      roundRect(g, px + 70, y0 + 8, 40, 40, 10);
      g.fillStyle = '#6e4f1a'; g.fill();
      g.fillStyle = '#f5eedc';
      g.font = '800 23px ' + F.FONT_SERIF;
      g.textAlign = 'center';
      g.fillText(pt.seal, px + 90, y0 + 29);

      g.textAlign = 'left';
      g.fillStyle = '#2a2113';
      g.font = '800 22px ' + F.FONT_SERIF;
      g.fillText(pt.name, px + 122, y0 + 19);
      g.fillStyle = '#b93a2b';
      g.font = '800 18px ' + F.FONT_SANS;
      g.fillText(F.fitText(g, pt.label, 330), px + 122, y0 + 43);

      g.fillStyle = '#43392a';
      g.font = '700 20px ' + F.FONT_SERIF;
      g.fillText(F.fitText(g, pt.card, pw - 520), px + 472, y0 + 29);
    }

    /* 2027 기운 상자 */
    var giY = py + 756;
    roundRect(g, px + 60, giY, pw - 120, 78, 14);
    g.fillStyle = 'rgba(27,45,102,0.94)'; g.fill();
    g.strokeStyle = 'rgba(216,177,95,0.7)'; g.lineWidth = 2; g.stroke();
    g.textAlign = 'left';
    g.fillStyle = '#e8c87e';
    g.font = '800 20px ' + F.FONT_SANS;
    g.fillText(res.gi.cardTitle, px + 78, giY + 21);
    g.fillStyle = '#fbf5e6';
    g.font = '700 21px ' + F.FONT_SERIF;
    var giLines = F.wrapLines(g, res.gi.line, pw - 160, 2);
    for (var li = 0; li < giLines.length; li++) {
      g.fillText(giLines[li], px + 78, giY + (giLines.length === 1 ? 51 : 45 + li * 22));
    }

    /* 안내 */
    g.textAlign = 'center';
    g.fillStyle = '#6a5c44';
    g.font = '600 18px ' + F.FONT_SANS;
    var foot = res.demo
      ? '예시 비율 기본값 · 실제 사진 분석 아님 · 오락·참고용'
      : (photoImg ? '사진은 기기 안에서만 분석·합성 · 오락·참고용' : '사진은 기기 안에서만 분석 · 사진 없는 일러스트 카드 · 오락·참고용');
    g.fillText(foot, cx, py + 858);

    F.drawFooter(g, W, '/gwansang.html');
    return cv;
  }

  /* ============================================================
     MediaPipe FaceLandmarker 로딩 · 분석 (100% 브라우저 안)
     ============================================================ */
  var landmarker = null, landmarkerPromise = null, busy = false;
  var state = { res: null, img: null, mode: '', withPhoto: false, landmarks: null, dims: null };

  function ensureLandmarker() {
    if (landmarker) return Promise.resolve(landmarker);
    if (landmarkerPromise) return landmarkerPromise;
    landmarkerPromise = (function () {
      return Promise.resolve().then(function () {
        return import(MP_BASE);
      }).then(function (vision) {
        return vision.FilesetResolver.forVisionTasks(MP_BASE + '/wasm').then(function (fileset) {
          var opts = {
            baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
            runningMode: 'IMAGE', numFaces: 1,
            outputFaceBlendshapes: false, outputFacialTransformationMatrixes: false,
            minFaceDetectionConfidence: 0.5, minFacePresenceConfidence: 0.5, minTrackingConfidence: 0.5
          };
          return vision.FaceLandmarker.createFromOptions(fileset, opts).catch(function () {
            opts.baseOptions.delegate = 'CPU';
            return vision.FaceLandmarker.createFromOptions(fileset, opts);
          });
        });
      }).then(function (lm) {
        landmarker = lm;
        return lm;
      }).catch(function (err) {
        landmarkerPromise = null;
        throw err;
      });
    })();
    return landmarkerPromise;
  }

  function loadImageFile(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { resolve({ img: img, url: url }); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image load failed')); };
      img.src = url;
    });
  }

  function prepareCanvas(img) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    var scale = Math.min(1, MAX_SIDE / Math.max(w, h));
    var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
    var cv = document.createElement('canvas');
    cv.width = cw; cv.height = ch;
    cv.getContext('2d').drawImage(img, 0, 0, cw, ch);
    return cv;
  }

  function setStatus(text, isError) {
    var el = $('gs-status');
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('is-error', !!isError);
  }
  function setBusy(v) {
    busy = v;
    var btns = document.querySelectorAll('.gs-drop__btn');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('is-busy', v);
    var d = $('gs-demo');
    if (d) d.disabled = v;
  }

  function analyzePhoto(file, mode) {
    if (busy) return;
    if (!file) return;
    if (file.type && file.type.indexOf('image/') !== 0) {
      setStatus('사진 파일(JPG·PNG 등)만 올릴 수 있소.', true);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setStatus('사진이 너무 크오. 30MB 이하의 사진으로 다시 시도해 주시오.', true);
      return;
    }
    setBusy(true);
    setStatus('사진을 살피는 중… 사진은 이 기기 밖으로 나가지 않소.');

    var loaded = null;
    loadImageFile(file).then(function (o) {
      loaded = o;
      setStatus('관상 보는 눈을 뜨는 중… 처음 한 번만 조금 걸리오.');
      return ensureLandmarker();
    }).then(function (lm) {
      setStatus('얼굴의 결을 헤아리는 중…');
      var cv = prepareCanvas(loaded.img);
      /* 무거운 계산이 화면을 멈추지 않게 한 틱 양보 */
      return new Promise(function (resolve, reject) {
        setTimeout(function () {
          try {
            var out = lm.detect(cv);
            resolve({ out: out, cv: cv });
          } catch (e) { reject(e); }
        }, 30);
      });
    }).then(function (r) {
      var faces = (r.out && r.out.faceLandmarks) || [];
      if (!faces.length || !faces[0] || faces[0].length < 468) {
        setStatus('사진에서 얼굴을 찾지 못했소. 정면을 바라보고, 밝은 곳에서, 마스크·선글라스·모자를 벗은 사진으로 다시 찍어 보시오.', true);
        try { URL.revokeObjectURL(loaded.url); } catch (e) {}
        setBusy(false);
        return;
      }
      var L = faces[0];
      var metrics;
      try {
        metrics = computeMetrics(L, r.cv.width, r.cv.height);
      } catch (e) {
        setStatus('얼굴 비율을 재지 못했소. 정면 사진으로 다시 시도해 주시오.', true);
        try { URL.revokeObjectURL(loaded.url); } catch (e2) {}
        setBusy(false);
        return;
      }
      var res = buildResult(metrics, { demo: false, mode: mode, detectCount: L.length });
      state.res = res;
      state.mode = mode;
      state.img = loaded.img;
      state.withPhoto = false;
      state.landmarks = L;
      state.dims = { w: r.cv.width, h: r.cv.height };
      showResult(res, true);
      ga('gwansang_analyze_done', { source: mode });
      setStatus('');
      setBusy(false);
    }).catch(function (err) {
      var msg = '관상 보는 눈(분석 모델)을 불러오지 못했소. 인터넷 연결을 확인하고 다시 시도해 주시오. 올린 사진은 어디에도 보내지 않았소.';
      if (err && /image load failed/.test(err.message)) msg = '이 사진은 브라우저에서 열 수 없소. JPG·PNG 사진으로 다시 시도해 보시오.';
      setStatus(msg, true);
      if (loaded) { try { URL.revokeObjectURL(loaded.url); } catch (e) {} }
      setBusy(false);
    });
  }

  function showDemo() {
    if (busy) return;
    var res = buildResult(demoMetrics(), { demo: true, mode: 'demo' });
    state.res = res; state.mode = 'demo'; state.img = null; state.withPhoto = false; state.landmarks = null; state.dims = null;
    showResult(res, true);
  }

  function hideResult() {
    var el = $('gs-result');
    if (el) el.innerHTML = '';
    var sec = $('gs-result-section');
    if (sec) sec.hidden = true;
    document.body.classList.remove('has-result');
  }

  function showResult(res, scroll) {
    var resultEl = $('gs-result');
    if (!resultEl) return;
    resultEl.innerHTML = buildResultHtml(res);
    var section = $('gs-result-section');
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
    if (F.markTalk) F.markTalk(res.closing);
    if (F.Bgm && F.Bgm.pluck) F.Bgm.pluck([523.25, 659.25, 783.99]);

    var cbPhoto = $('gs-with-photo');
    if (cbPhoto) cbPhoto.addEventListener('change', function () { state.withPhoto = !!this.checked; });

    var btnCard = $('gs-btn-card');
    if (btnCard) btnCard.addEventListener('click', function () {
      if (!state.res) return;
      var withPhoto = state.mode !== 'demo' && !!state.withPhoto && !!state.img;
      var cv;
      try { cv = renderCard(state.res, withPhoto ? state.img : null); }
      catch (e) { toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
      var filename = 'saju-han-jang_gwansang_' + (F.dateStamp ? F.dateStamp() : '') + '.png';
      if (F.saveCanvas) F.saveCanvas(cv, filename, '조선 관상 한 장 — 사주 한 장', '조선 관상 한 장 · 사주 한 장', btnCard);
      ga('gwansang_save_card', {});
    });

    var btnAgain = $('gs-btn-again');
    if (btnAgain) btnAgain.addEventListener('click', function () {
      resetToUpload();
    });

    var pdfSample = $('gs-pdf-sample');
    if (pdfSample) pdfSample.addEventListener('click', function () {
      ga('gwansang_pdf_sample_click', {});
    });
    var pdfCta = $('gs-pdf-cta');
    if (pdfCta) pdfCta.addEventListener('click', function () {
      ga('gwansang_pdf_cta_click', {});
      openPdfModal();
    });

    if (scroll !== false) {
      setTimeout(function () {
        try {
          var y = section.getBoundingClientRect().top + window.scrollY - 62;
          window.scrollTo({ top: Math.max(0, y), behavior: (F.reduceMotion && F.reduceMotion()) ? 'auto' : 'smooth' });
        } catch (e) {}
      }, 70);
    }
  }

  function resetToUpload() {
    hideResult();
    state.res = null; state.img = null; state.mode = ''; state.withPhoto = false; state.landmarks = null; state.dims = null;
    setStatus('');
    var up = $('gs-upload');
    if (up) {
      try {
        var y = up.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: Math.max(0, y), behavior: (F.reduceMotion && F.reduceMotion()) ? 'auto' : 'smooth' });
      } catch (e) {}
    }
    var cam = $('gs-camera');
    if (cam) cam.value = '';
    var f = $('gs-file');
    if (f) f.value = '';
  }

  /* ============================================================
     화면 동작
     ============================================================ */
  function init() {
    var root = $('gs-main');
    if (!root) return;

    var pdfModal = $('gs-pdf-modal');
    if (pdfModal) {
      var pdfClose = $('gs-pdf-modal-close');
      if (pdfClose) pdfClose.addEventListener('click', closePdfModal);
      var pdfBackdrop = $('gs-pdf-modal-backdrop');
      if (pdfBackdrop) pdfBackdrop.addEventListener('click', closePdfModal);
      var pdfFeedback = $('gs-pdf-feedback');
      if (pdfFeedback) pdfFeedback.addEventListener('click', function () {
        ga('gwansang_pdf_feedback_click', {});
      });
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') closePdfModal();
      });
    }

    var cam = $('gs-camera');
    if (cam) cam.addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      if (file) analyzePhoto(file, 'camera');
    });
    var f = $('gs-file');
    if (f) f.addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      if (file) analyzePhoto(file, 'upload');
    });
    var demo = $('gs-demo');
    if (demo) demo.addEventListener('click', showDemo);

    if (F.Bgm && F.Bgm.init) F.Bgm.init();
    function upd() { document.body.classList.toggle('is-scrolled', window.scrollY > 24); }
    window.addEventListener('scroll', upd, { passive: true });
    upd();

    var hero = $('gs-hero-line');
    if (hero && F.markTalk) F.markTalk(hero.textContent || '');
  }

  window.SajuGwansang = {
    computeMetrics: computeMetrics,
    buildResult: buildResult,
    demoMetrics: demoMetrics,
    classifyFace: classifyFace,
    schematicSvg: schematicSvg,
    buildResultHtml: buildResultHtml,
    renderCard: renderCard,
    analyzePhoto: analyzePhoto,
    showDemo: showDemo,
    getState: function () { return state; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();

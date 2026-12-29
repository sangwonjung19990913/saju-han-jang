/* 사주 한 장 — 머리 한 장 (hair.html)
 *
 *   · 사진에서 '얼굴형'만 잰다. 관상 풀이·삼정/오관 감정은 없다.
 *   · 사진은 100% 브라우저 안에서만 분석한다. 서버·클라우드·GA4 어디로도 사진을 보내지 않는다.
 *   · 구글 오픈소스 MediaPipe Tasks Vision(@mediapipe/tasks-vision) FaceLandmarker 를 CDN 에서
 *     불러와 얼굴 랜드마크 478개에서 세로/가로 비율(faceHw)과 턱선 너비 비율(jawRatio)을 잰다.
 *       faceHw    = dist(10 top, 152 chin) / dist(234 cheekL, 454 cheekR)
 *       jawRatio  = dist(172 jawR, 397 jawL) / dist(234 cheekL, 454 cheekR)
 *     분류는 gwansang.js 의 classifyFace 와 같은 기준:
 *       hw >= 1.50 → 긴형 · jaw >= 0.82 → 각진형 · hw < 1.24 → 둥근형 · 그 외 → 계란형
 *   · 결과는 측정 수치(비율·게이지)와 그 수치를 근거로 한 머리 추천(추천 3 + 피할 1)이며,
 *     외모 평가·점수화·의학적 조언·과장된 과학 주장은 하지 않는다. 오락·참고용 스타일 안내다.
 *   · 예시로 보기(사진 없음)는 4가지 얼굴형의 예시 수치로 미리 보는 것이며 실제 측정과 구분해 표시한다.
 *   · GA4 로는 비식별 이벤트 두 개만 보낸다: hair_analyze_done({source:'upload'|'camera'|'demo'}),
 *     hair_save_card. 이미지·얼굴 지표·개인정보는 보내지 않는다.
 *   · 4개 국어(KO·EN·JA·ZH)는 i18n.js / i18n-hair.js 와 함께 동작하며, 언어가 바뀌면 결과와 카드를
 *     그 언어로 다시 그린다.
 */
(function () {
  'use strict';

  var F = window.Fortune || {};
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function fmt(v, d) { return (isFinite(v) ? Number(v).toFixed(d == null ? 2 : d) : '0'); }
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

  /* ---------- 다국어 도우미 (i18n.js) — 사전 키는 'hr.' 접두사를 붙이고, 한국어 원문은 fallback ---------- */
  function T(key, fallback, vars) {
    var s;
    if (window.SajuI18n && typeof window.SajuI18n.t === 'function') {
      s = window.SajuI18n.t('hr.' + key, vars, fallback);
    } else {
      s = fallback;
      if (vars && typeof s === 'string') {
        s = s.replace(/\{(\w+)\}/g, function (m, k) { return (vars[k] !== undefined && vars[k] !== null) ? String(vars[k]) : m; });
      }
    }
    return s;
  }

  var MP_VER = '0.10.14';
  var MP_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + MP_VER;
  var MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
  var MAX_SIDE = 1024;
  var MAX_FILE_BYTES = 30 * 1024 * 1024;

  /* ---------- 얼굴 랜드마크 인덱스 (MediaPipe Face Mesh 478) — gwansang.js 와 같은 ID ---------- */
  var P = {
    top: 10, chin: 152,
    cheekR: 234, cheekL: 454, jawR: 172, jawL: 397,
    eyeROut: 33, eyeLOut: 263
  };

  var SHAPES = ['oval', 'round', 'square', 'long'];

  /* ---------- 한국어 원문 콘텐츠 (다른 언어는 i18n-hair.js 가 덮어쓴다) ---------- */
  var KO_SHAPE = {
    oval: {
      name: '계란형',
      sub: '균형이 좋아 웬만한 머리가 다 받는 얼굴',
      desc: '세로와 가로의 균형이 고르고 턱선이 부드럽게 좁아지는 얼굴형이오. 웬만한 머리가 다 어울려 크게 틀릴 일이 적은 타입이오.',
      closing: '계란형은 어떤 머리든 크게 틀리지 않는 팔방미인이오. 2027년에는 망설였던 가르마나 앞머리에도 한 번 도전해 보시오.'
    },
    round: {
      name: '둥근형',
      sub: '옆 볼륨을 줄이고 정수리·세로선을 살리면 얼굴이 길어 보이는 얼굴',
      desc: '세로가 가로보다 짧고 턱선이 완만하게 둥근 얼굴형이오. 옆을 붙이고 정수리에 볼륨을 주면 얼굴이 한 뼘 길어 보이오.',
      closing: '둥근형은 세로를 한 뼘 늘려 주는 머리가 약이오. 2027년에는 옆은 붙이고 정수리는 살린 머리로 한층 갸름해 보이시오.'
    },
    square: {
      name: '각진형',
      sub: '턱선 각을 부드럽게 눅이는 곡선·옆볼륨이 잘 어울리는 얼굴',
      desc: '광대에 비해 턱선이 넓고 각이 살아 있는 얼굴형이오. 직선보다 부드러운 곡선과 옆볼륨으로 턱 각을 눅여 주면 좋소.',
      closing: '각진형은 턱선의 각을 얼마나 부드럽게 눅이느냐가 열쇠요. 2027년에는 곡선과 옆볼륨으로 한결 부드러운 인상을 만들어 보시오.'
    },
    long: {
      name: '긴형',
      sub: '세로를 줄이는 앞머리와 옆볼륨이 잘 어울리는 얼굴',
      desc: '세로가 가로보다 길고 윤곽이 단정한 얼굴형이오. 앞머리로 세로를 나누고 옆에 볼륨을 두면 얼굴 비율이 한결 고르게 보이오.',
      closing: '긴형은 세로를 얼마나 나눠 주느냐가 열쇠요. 2027년에는 앞머리와 옆볼륨으로 세로를 나눠 한결 균형 잡힌 얼굴을 보이시오.'
    }
  };

  var KO_KO = {
    oval: {
      rec: [
        { name: '가르마 펌', why: '세로/가로 {hw} · 턱/광대 {jw} — 계란형 기준(1.24~1.50) 한가운데라 균형이 좋아, 가르마를 살짝 틀어도 얼굴 비율이 그대로 고르게 유지돼요.', short: '균형이 좋아 가르마를 어디로 내도 자연스러워요' },
        { name: '시스루 뱅', why: '세로/가로 {hw} — 세로가 짧지 않아 이마를 살짝 가려도 답답해 보이지 않아요.', short: '이마를 살짝 가려도 답답해 보이지 않아요' },
        { name: '레이어드 미디움 · 짧은 크롭', why: '턱/광대 {jw} — 턱선이 부드럽게 좁아진 윤곽이라 짧게 치거나 길게 기르는 것 모두 무난해요.', short: '짧게 치거나 길게 길러도 모두 무난해요' }
      ],
      avoid: { name: '무거운 일자 앞머리로 얼굴을 꽉 덮는 스타일', why: '계란형의 장점인 고른 이마·볼 윤곽이 가려져 균형이 보이지 않아요.', short: '고른 윤곽이 가려져 장점이 사라져요' }
    },
    round: {
      rec: [
        { name: '7:3 사이드 가르마', why: '세로/가로 {hw} — 둥근형 기준(1.24 미만). 옆으로 가르면 세로선이 생겨 얼굴이 길어 보여요.', short: '가르마가 세로선을 살려 얼굴이 길어 보여요' },
        { name: '정수리 볼륨 펌', why: '세로/가로 {hw}의 짧은 세로를 + — 정수리에 볼륨을 실어 세로/가로 비율을 1.24 쪽으로 끌어올려요.', short: '정수리 볼륨으로 세로를 + 해요' },
        { name: '앞머리를 옆으로 넘긴 레이어드', why: '턱/광대 {jw} — 옆볼륨을 줄이고 앞머리를 옆으로 넘겨 가로를 − 해요.', short: '옆 볼륨을 줄여 가로를 − 해요' }
      ],
      avoid: { name: '옆으로 퍼지는 단발 · 무거운 일자 앞머리', why: '옆 볼륨과 일자 앞머리가 가로를 더 퍼뜨려 둥근 느낌이 커져요.', short: '가로가 더 퍼져 둥근 느낌이 커져요' }
    },
    square: {
      rec: [
        { name: '부드러운 웨이브', why: '턱/광대 {jw} — 각진형 기준(0.82 이상). 굽이치는 곡선이 턱선의 각을 부드럽게 눅여 줘요.', short: '곡선 웨이브가 턱선 각을 눅여 줘요' },
        { name: '옆머리 볼륨 중단발 레이어드', why: '턱/광대 {jw} — 옆볼륨이 턱보다 위쪽을 넓혀 강한 턱 각에서 시선을 분산해요.', short: '옆볼륨이 턱 각을 부드럽게 감춰요' },
        { name: '옆으로 넘긴 앞머리', why: '가르마와 옆으로 넘기는 앞머리가 세로선과 곡선을 함께 더해 각진 느낌을 덜어요.', short: '옆으로 넘겨 곡선과 세로선을 더해요' }
      ],
      avoid: { name: '옆머리 딱 붙은 올백 · 각을 그대로 드러내는 스타일', why: '턱/광대 {jw}라 턱선 각이 그대로 드러나 더 단단해 보여요.', short: '턱선 각이 그대로 드러나요' }
    },
    long: {
      rec: [
        { name: '시스루뱅 · 처피뱅', why: '세로/가로 {hw} — 긴형 기준(1.50 이상). 앞머리가 긴 세로를 나눠 얼굴이 짧아 보여요.', short: '앞머리가 긴 세로를 나눠 짧아 보여요' },
        { name: '옆볼륨 웨이브 중단발', why: '세로/가로 {hw}의 긴 비율을 가로 +로 보완 — 옆볼륨으로 가로를 넓혀 비율을 맞춰요.', short: '옆볼륨으로 가로를 + 해요' },
        { name: '정수리 볼륨은 낮게 (뿌리 펌 자제)', why: '세로/가로 {hw}라 정수리를 덜 부풀려 세로를 −, 턱/광대 {jw}의 단정한 하관을 살려요.', short: '정수리를 낮춰 세로를 − 해요' }
      ],
      avoid: { name: '정수리 높은 볼륨 · 긴 생머리', why: '세로/가로 {hw}의 긴 세로가 더 길어 보여 얼굴이 더 길어져요.', short: '세로가 더 길어 보여요' }
    }
  };

  /* 전/후 예시 (AI 생성 가상 인물 이미지 · assets/hair/hair_<shape>_ba.jpg) — 왼쪽 전 / 오른쪽 후 */
  var KO_BA = {
    oval: {
      before: '무거운 일자 앞머리 + 힘없는 생머리',
      after: '사이드 가르마 + 시스루 커튼뱅 + 레이어드 숄더 기장',
      line: '균형이 좋은 얼굴형이라 이마를 살짝 드러내고 결을 주면 더 살아나요.',
      alt: 'AI로 만든 가상 인물 예시 — 계란형 전·후: 왼쪽은 무거운 일자 앞머리와 생머리, 오른쪽은 사이드 가르마와 시스루 커튼뱅의 레이어드 숄더 기장'
    },
    round: {
      before: '옆으로 퍼지는 단발 + 무거운 일자 앞머리',
      after: '7:3 사이드 가르마 + 정수리 볼륨 + 어깨 아래 레이어드',
      line: '옆 볼륨을 줄이고 세로선을 살려 가로·세로 비율을 길게 보여 주는 스타일이에요.',
      alt: 'AI로 만든 가상 인물 예시 — 둥근형 전·후: 왼쪽은 옆으로 퍼지는 단발과 일자 앞머리, 오른쪽은 7:3 사이드 가르마와 정수리 볼륨의 어깨 아래 레이어드'
    },
    square: {
      before: '빡센 올백',
      after: '옆볼륨 있는 부드러운 웨이브 + 옆으로 넘긴 앞머리',
      line: '턱선 각을 곡선과 옆볼륨으로 부드럽게 눅여 줘요.',
      alt: 'AI로 만든 가상 인물 예시 — 각진형 전·후: 왼쪽은 빡센 올백, 오른쪽은 옆볼륨 있는 부드러운 웨이브와 옆으로 넘긴 앞머리'
    },
    long: {
      before: '정수리 높은 볼륨 + 긴 생머리',
      after: '시스루뱅 + 옆볼륨 웨이브 중단발',
      line: '앞머리로 세로를 줄이고 정수리 볼륨은 낮춰 세로 비율을 보완해요.',
      alt: 'AI로 만든 가상 인물 예시 — 긴형 전·후: 왼쪽은 정수리 볼륨이 높은 긴 생머리, 오른쪽은 시스루뱅과 옆볼륨 웨이브 중단발'
    }
  };

  /* 예시로 보기 — 얼굴형별 예시 수치 (실제 측정값이 아님) */
  var EXAMPLE = {
    oval:   { hw: 1.33, jw: 0.74 },
    round:  { hw: 1.18, jw: 0.80 },
    square: { hw: 1.30, jw: 0.86 },
    long:   { hw: 1.62, jw: 0.75 }
  };

  /* 얼굴 윤곽 아이콘 (SVG path, viewBox 0 0 100 116) — 화면과 카드 캔버스에서 같은 길을 쓴다 */
  var FACE_PATH = {
    oval: {
      head: 'M50 14 C71 14 83 32 83 55 C83 79 68 102 50 102 C32 102 17 79 17 55 C17 32 29 14 50 14 Z',
      hair: 'M20 46 C22 24 36 15 50 15 C64 15 78 24 80 46',
      part: 'M50 15 C48 22 47 28 45 34',
      eyeY: 58, mouth: 'M41 84 q9 5 18 0'
    },
    round: {
      head: 'M50 18 C75 18 89 36 89 56 C89 79 72 98 50 98 C28 98 11 79 11 56 C11 36 25 18 50 18 Z',
      hair: 'M16 44 C20 26 34 19 50 19 C66 19 80 26 84 44',
      part: 'M50 19 C47 25 46 30 45 35',
      eyeY: 58, mouth: 'M40 81 q10 5 20 0'
    },
    square: {
      head: 'M50 13 C68 13 79 22 82 37 L84 72 C83 90 69 102 50 102 C31 102 17 90 16 72 L18 37 C21 22 32 13 50 13 Z',
      hair: 'M22 40 C26 22 38 15 50 15 C62 15 74 22 78 40',
      part: 'M50 15 C49 21 48 27 47 32',
      eyeY: 57, mouth: 'M40 85 q10 4 20 0'
    },
    long: {
      head: 'M50 5 C67 5 77 24 77 51 C77 81 66 111 50 111 C34 111 23 81 23 51 C23 24 33 5 50 5 Z',
      hair: 'M28 40 C31 20 40 8 50 8 C60 8 69 20 72 40',
      part: 'M50 8 C49 15 48 22 47 28',
      eyeY: 54, mouth: 'M41 86 q9 5 18 0'
    }
  };

  function faceSvg(shape) {
    var f = FACE_PATH[shape] || FACE_PATH.oval;
    var ey = f.eyeY;
    return '<svg viewBox="0 0 100 116" role="img" aria-label="' + esc(shapeName(shape)) + '">' +
      '<path d="' + f.head + '" fill="rgba(216,177,95,.13)" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="' + f.hair + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".92"/>' +
      '<path d="' + f.part + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M31 ' + ey + ' q6 -4 12 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M57 ' + ey + ' q6 -4 12 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M50 ' + (ey + 2) + ' L50 ' + (ey + 13) + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>' +
      '<path d="' + f.mouth + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* ---------- 얼굴형 콘텐츠 꺼내기 (한국어 원문은 fallback) ---------- */
  function shapeName(key) { return T('shape.' + key, KO_SHAPE[key].name); }
  function shapeSub(key) { return T('face.' + key + '.sub', KO_SHAPE[key].sub); }
  function shapeDesc(key) { return T('face.' + key + '.desc', KO_SHAPE[key].desc); }
  function shapeClosing(key) { return T('closing.' + key, KO_SHAPE[key].closing); }
  function recItem(shape, i, vars) {
    var ko = KO_KO[shape].rec[i];
    return {
      seal: ['一', '二', '三'][i],
      name: T('rec.' + shape + '.' + (i + 1) + '.name', ko.name, vars),
      why: T('rec.' + shape + '.' + (i + 1) + '.why', ko.why, vars),
      short: T('rec.' + shape + '.' + (i + 1) + '.short', ko.short, vars)
    };
  }
  function avoidItem(shape, vars) {
    var ko = KO_KO[shape].avoid;
    return {
      name: T('avoid.' + shape + '.name', ko.name, vars),
      why: T('avoid.' + shape + '.why', ko.why, vars),
      short: T('avoid.' + shape + '.short', ko.short, vars)
    };
  }

  /* ============================================================
     측정값 계산 — 실제 랜드마크 좌표(픽셀) 거리 비율
     ============================================================ */
  function dist(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }

  function computeMetrics(L, W, H) {
    if (!L || L.length < 468 || !W || !H) throw new Error('bad landmarks');
    function pt(i) { return { x: L[i].x * W, y: L[i].y * H }; }
    var top = pt(P.top), chin = pt(P.chin), cR = pt(P.cheekR), cL = pt(P.cheekL), jR = pt(P.jawR), jL = pt(P.jawL);
    var faceH = dist(top, chin);
    var faceW = Math.max(1, dist(cR, cL));
    var jawW = dist(jR, jL);
    return {
      faceHw: faceH / faceW,
      jawRatio: jawW / faceW,
      faceH: faceH, faceW: faceW, jawW: jawW,
      landmarkCount: L.length
    };
  }

  /* 두 눈 바깥 꼬리(33 → 263)를 이은 선이 수평에서 얼마나 기울었는지(도). 고개가 크게 기울면 NaN/오류 안내용 */
  function eyeTiltDeg(L, W, H) {
    var a = { x: L[P.eyeROut].x * W, y: L[P.eyeROut].y * H };
    var b = { x: L[P.eyeLOut].x * W, y: L[P.eyeLOut].y * H };
    return Math.abs(Math.atan2(b.y - a.y, Math.abs(b.x - a.x) || 1) * 180 / Math.PI);
  }

  /* gwansang.js 의 classifyFace 와 같은 기준 */
  function classifyFace(hw, jw) {
    if (hw >= 1.5) return 'long';
    if (jw >= 0.82) return 'square';
    if (hw < 1.24) return 'round';
    return 'oval';
  }
  function hwBand(hw) { return hw >= 1.5 ? 'long' : (hw < 1.24 ? 'round' : 'oval'); }
  function jwBand(jw) { return jw >= 0.82 ? 'square' : 'normal'; }

  /* ============================================================
     결과 만들기
     ============================================================ */
  function buildResult(m, meta) {
    meta = meta || {};
    var shape = classifyFace(m.faceHw, m.jawRatio);
    var vars = { hw: fmt(m.faceHw, 2), jw: fmt(m.jawRatio, 2), shape: shapeName(shape) };
    return {
      demo: !!meta.demo,
      mode: meta.mode || (meta.demo ? 'demo' : 'upload'),
      detectCount: meta.detectCount || m.landmarkCount || 478,
      metrics: m,
      shape: shape,
      shapeKey: shape,
      name: shapeName(shape),
      sub: shapeSub(shape),
      desc: shapeDesc(shape),
      recs: [recItem(shape, 0, vars), recItem(shape, 1, vars), recItem(shape, 2, vars)],
      avoid: avoidItem(shape, vars),
      closing: shapeClosing(shape),
      hwText: fmt(m.faceHw, 2),
      jwText: fmt(m.jawRatio, 2),
      hwBand: hwBand(m.faceHw),
      jwBand: jwBand(m.jawRatio)
    };
  }

  function demoResult(shape) {
    var ex = EXAMPLE[shape] || EXAMPLE.oval;
    var m = { faceHw: ex.hw, jawRatio: ex.jw, example: true, landmarkCount: 478 };
    return buildResult(m, { demo: true, mode: 'demo' });
  }

  /* ============================================================
     얼굴형 측정 상세 — 게이지 (세로/가로 · 턱/광대)
     ============================================================ */
  function gaugeHtml(kind, value) {
    /* kind: 'hw' → 1.00~1.80, 기준선 1.24(둥근형↑)·1.50(긴형↑) / 'jw' → 0.60~1.00, 기준선 0.82(각진형↑) */
    var lo = kind === 'hw' ? 1.00 : 0.60;
    var hi = kind === 'hw' ? 1.80 : 1.00;
    function pos(v) { return clamp((v - lo) / (hi - lo), 0, 1) * 100; }
    var zones, ticks;
    if (kind === 'hw') {
      zones = '<span class="hr-gauge__zone hr-gauge__zone--round" style="left:0%;width:' + pos(1.24) + '%"></span>' +
              '<span class="hr-gauge__zone hr-gauge__zone--oval" style="left:' + pos(1.24) + '%;width:' + (pos(1.50) - pos(1.24)) + '%"></span>' +
              '<span class="hr-gauge__zone hr-gauge__zone--long" style="left:' + pos(1.50) + '%;width:' + (100 - pos(1.50)) + '%"></span>';
      ticks = '<span class="hr-gauge__tick" style="left:' + pos(1.24) + '%"></span><span class="hr-gauge__tick" style="left:' + pos(1.50) + '%"></span>';
    } else {
      zones = '<span class="hr-gauge__zone hr-gauge__zone--normal" style="left:0%;width:' + pos(0.82) + '%"></span>' +
              '<span class="hr-gauge__zone hr-gauge__zone--square" style="left:' + pos(0.82) + '%;width:' + (100 - pos(0.82)) + '%"></span>';
      ticks = '<span class="hr-gauge__tick" style="left:' + pos(0.82) + '%"></span>';
    }
    var pin = '<span class="hr-gauge__pin" style="left:' + pos(value) + '%"></span>';
    return '<div class="hr-gauge" aria-hidden="true"><div class="hr-gauge__track">' + zones + '</div>' + ticks + pin + '</div>';
  }

  function metricsHtml(res) {
    var hw = res.metrics.faceHw, jw = res.metrics.jawRatio;
    var tag = res.demo
      ? '<span class="hr-metric__tag">' + esc(T('metric.example', '예시값')) + '</span>'
      : '<span class="hr-metric__tag" style="background:#b08b3f">' + esc(T('metric.measured', '측정값')) + '</span>';

    var hwCard = '<div class="hr-metric reveal" style="--i:3">' +
      '<div class="hr-metric__head"><span class="hr-metric__label">' + esc(T('metric.hw.label', '세로 / 가로 비율')) + '</span>' + tag + '</div>' +
      '<div class="hr-metric__row">' + gaugeHtml('hw', hw) +
        '<span class="hr-metric__val">' + esc(fmt(hw, 2)) + '</span></div>' +
      '<div class="hr-metric__range">' + esc(T('metric.hw.range', '긴형 1.50 이상 · 계란형 1.24~1.50 · 둥근형 1.24 미만')) + '</div>' +
      '<div class="hr-metric__formula">' + esc(T('metric.hw.formula', '세로(10↔152) ÷ 가로(234↔454) — 1에 가까울수록 짧고 둥근 얼굴')) + '</div>' +
      '</div>';

    var jwCard = '<div class="hr-metric reveal" style="--i:4">' +
      '<div class="hr-metric__head"><span class="hr-metric__label">' + esc(T('metric.jw.label', '턱선 너비 비율')) + '</span>' + tag + '</div>' +
      '<div class="hr-metric__row">' + gaugeHtml('jw', jw) +
        '<span class="hr-metric__val">' + esc(fmt(jw, 2)) + '</span></div>' +
      '<div class="hr-metric__range">' + esc(T('metric.jw.range', '각진형 0.82 이상 · 그 외 0.82 미만 (세로/가로 1.50 이상은 긴형 먼저)')) + '</div>' +
      '<div class="hr-metric__formula">' + esc(T('metric.jw.formula', '턱(172↔397) ÷ 광대(234↔454) — 1에 가까울수록 턱선이 넓고 각진 얼굴')) + '</div>' +
      '</div>';

    return hwCard + jwCard;
  }

  /* 전/후 예시 섹션 — 얼굴형에 맞는 가상 인물 전/후 이미지 (예시 · AI 생성 가상 인물) */
  function baHtml(res) {
    var shape = res.shapeKey;
    var ko = KO_BA[shape] || KO_BA.oval;
    var b = T('ba.' + shape + '.before', ko.before);
    var a = T('ba.' + shape + '.after', ko.after);
    var line = T('ba.' + shape + '.line', ko.line);
    var alt = T('ba.' + shape + '.alt', ko.alt);
    return '<div class="hr-ba reveal" style="--i:5" id="hr-ba">' +
      '<div class="hr-ba__head">' +
        '<p class="hr-ba__title">' + esc(T('ba.title', '전 → 후 예시')) + '</p>' +
        '<span class="hr-ba__badge">' + esc(T('ba.notice', '예시 · AI 생성 가상 인물(실존 인물 아님)')) + '</span>' +
      '</div>' +
      '<div class="hr-ba__frame">' +
        '<img class="hr-ba__img" src="assets/hair/hair_' + esc(shape) + '_ba.jpg" width="864" height="576" alt="' + esc(alt) + '" decoding="async">' +
        '<span class="hr-ba__label hr-ba__label--b" aria-hidden="true">' + esc(T('ba.before', '전')) + '</span>' +
        '<span class="hr-ba__label hr-ba__label--a" aria-hidden="true">' + esc(T('ba.after', '후')) + '</span>' +
      '</div>' +
      '<p class="hr-ba__cap"><span class="hr-ba__tag hr-ba__tag--b">' + esc(T('ba.before', '전')) + '</span>' + esc(b) + '</p>' +
      '<p class="hr-ba__cap"><span class="hr-ba__tag hr-ba__tag--a">' + esc(T('ba.after', '후')) + '</span>' + esc(a) + '</p>' +
      '<p class="hr-ba__line">' + esc(line) + '</p>' +
      '<p class="hr-ba__foot">' + esc(T('ba.foot', '※ 위 사진은 AI로 만든 가상 인물 예시이며, 실제 사진 분석 결과가 아니에요. 같은 얼굴형이라도 얼굴 비율·머리숱에 따라 어울리는 머리는 달라질 수 있어요.')) + '</p>' +
    '</div>';
  }

  /* ============================================================
     결과 화면 HTML
     ============================================================ */
  function buildResultHtml(res) {
    var vars = { shape: res.name, hw: fmt(res.metrics.faceHw, 2), jw: fmt(res.metrics.jawRatio, 2) };
    var hwBandText = T('band.hw.' + res.hwBand, res.hwBand === 'long' ? '1.50 이상' : (res.hwBand === 'round' ? '1.24 미만' : '1.24~1.50'));
    var jwBandText = T('band.jw.' + res.jwBand, res.jwBand === 'square' ? '0.82 이상' : '0.82 미만');
    var verdictVars = { shape: res.name, hw: res.hwText, jw: res.jwText, hwBand: hwBandText, jwBand: jwBandText };

    var sourceBadge = res.demo
      ? '<span class="hr-source hr-source--demo">' + esc(T('badge.demo', '예시 수치 미리보기 · 실제 사진 측정 아님')) + '</span>'
      : '<span class="hr-source">' + esc(T('badge.photo', '사진 측정 · 기기 안에서만 처리')) + '</span>';
    var sourceLine = res.demo
      ? T('srcline.demo', '사진 없이 예시 얼굴형·예시 수치로 맛본 머리 추천이에요')
      : T('srcline.photo', '얼굴 특징점 {n}개를 브라우저 안에서만 셌어요', { n: res.detectCount || 478 });

    var demoBanner = res.demo
      ? '<p class="hr-demo-note reveal" style="--i:1">' + esc(T('demo.banner', '이 결과는 사진 없이 예시 얼굴형과 예시 수치(계란형 1.33/0.74 · 둥근형 1.18/0.80 · 각진형 1.30/0.86 · 긴형 1.62/0.75)로 맛보는 예시예요. 실제 사진을 올리시면 그 얼굴의 비율로 다시 알려 드려요.')) + '</p>'
      : '';

    var recsHtml = res.recs.map(function (r, i) {
      return '<li class="hr-rec reveal" style="--i:' + (5 + i) + '">' +
        '<span class="hr-rec__seal" aria-hidden="true">' + r.seal + '</span>' +
        '<div class="hr-rec__body">' +
          '<span class="hr-rec__name">' + esc(r.name) + '</span>' +
          '<p class="hr-rec__why"><b>' + esc(T('why.label', '왜')) + '</b>' + esc(r.why) + '</p>' +
        '</div></li>';
    }).join('');

    var methodBody = T('method.body', 'MediaPipe Face Landmarker 478개 얼굴 랜드마크의 좌표 거리 비율로 계산 · 브라우저 안에서만 · 서버 전송 0건. 측정값은 사진 속 얼굴 비율을 잰 실제 수치이며, 머리 추천은 그 수치를 바탕으로 한 스타일 참고 가이드예요. 특정 연구 결과를 인용한 주장이 아니에요.');

    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">' + esc(T('hero.eyebrow', '사주 한 장 · 머리 한 장')) + '</p>' +
          '<span class="result__theme">' + esc(T('hero.title', '머리 한 장')) + '</span>' +
          '<p class="result__who">' + esc(res.demo ? T('who.demo', '예시 얼굴형으로 본 머리 추천') : T('who.photo', '사진으로 잰 얼굴형의 머리 추천')) + '</p>' +
          '<p class="result__conv">' + esc(sourceLine) + '</p>' +
          sourceBadge +
        '</header>' +
        demoBanner +
        '<div class="hr-hero-card reveal" style="--i:1">' +
          '<div class="hr-face-art" aria-hidden="true">' + faceSvg(res.shapeKey) + '</div>' +
          '<div class="hr-hero-card__body">' +
            '<p class="hr-hero-card__kicker">' + esc(T('herocard.kicker', '내 얼굴형')) + '</p>' +
            '<h2 class="hr-shape-name">' + esc(res.name) + '</h2>' +
            '<p class="hr-shape-sub">' + esc(res.sub) + '</p>' +
          '</div>' +
        '</div>' +
        '<p class="hr-desc reveal" style="--i:2">' + esc(res.desc) + '</p>' +

        '<h3 class="sec-title reveal" style="--i:3">' + esc(T('sec.measure', '얼굴형 측정 상세')) + '<small>' + esc(T('sec.measureSmall', '세로/가로 · 턱선 비율 게이지')) + '</small></h3>' +
        '<div class="hr-metrics">' + metricsHtml(res) + '</div>' +
        '<p class="hr-verdict reveal" style="--i:4">' + T('verdict.text', '판정: <b>{shape}</b> — 세로/가로 {hw}({hwBand}), 턱/광대 {jw}({jwBand})', verdictVars) + '</p>' +

        baHtml(res) +

        '<h3 class="sec-title reveal" style="--i:5">' + esc(T('sec.recs', '추천 머리 3')) + '<small>' + esc(T('sec.recsSmall', '왜 — 측정한 비율 근거')) + '</small></h3>' +
        '<ul class="hr-recs">' + recsHtml + '</ul>' +

        '<div class="hr-avoid reveal" style="--i:8">' +
          '<p class="hr-avoid__title"><span aria-hidden="true">✕</span>' + esc(T('sec.avoid', '피하면 좋을 머리')) + '</p>' +
          '<p class="hr-avoid__name">' + esc(res.avoid.name) + '</p>' +
          '<p class="hr-avoid__why"><b>' + esc(T('why.label', '왜')) + '</b>' + esc(res.avoid.why) + '</p>' +
        '</div>' +

        /* 머리 연출 아이템(쿠팡 파트너스 제휴·광고) — 실제 사진 업로드 결과에서만, 예시 보기에는 표시하지 않는다 */
        (!res.demo && window.SAJU_HAIR_ITEMS ? window.SAJU_HAIR_ITEMS.html(res.shapeKey) : '') +

        '<div class="hr-method reveal" style="--i:8">' +
          '<b>' + esc(T('method.title', '측정 방법')) + '</b>' + esc(methodBody) +
        '</div>' +

        '<div class="ny-closing reveal" style="--i:8">' +
          '<span class="ny-closing__lady" aria-hidden="true"><span class="mascot mascot--ny-closing"></span></span>' +
          '<div class="ny-closing__bubble">' +
            '<p class="ny-closing__name">' + esc(T('closing.name', '달이 한마디')) + '</p>' +
            '<p>' + esc(res.closing) + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="result__actions reveal" style="--i:8">' +
          '<button class="btn btn--gold btn--sm" type="button" id="hr-btn-card">' + esc(T('btn.card', '내 머리 카드 저장 (PNG)')) + '</button>' +
          '<button class="btn btn--ghost btn--sm" type="button" id="hr-btn-again">' + esc(T('btn.again', '다른 사진 보기')) + '</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:8">' +
          '<a class="btn btn--ghost btn--sm" href="index.html#fun">' + esc(T('btn.funall', '재미 운세 전체')) + '</a>' +
          '<a class="btn btn--ghost btn--sm" href="index.html#themes">' + esc(T('btn.themes', '테마 사주 보기')) + '</a>' +
        '</div>' +
        (window.SajuFunnel ? window.SajuFunnel.html('hair') : '') +
        '<p class="ny-disclaimer reveal" style="--i:8">' + esc(T('disclaimer', '이 머리 추천은 오락·참고용이에요. 사진의 얼굴 비율로 잰 얼굴형에 맞춰 보여 드리는 스타일 안내이며, 외모를 평가하거나 점수를 매기는 글이 아니에요. 의료·미용 시술의 근거로 삼지 마세요.')) + '</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
  }

  /* ============================================================
     1080×1350 머리 카드 (순수 canvas · 사진 없음)
     ============================================================ */
  function roundRect(g, x, y, w, h, r) {
    if (F.rr) { F.rr(g, x, y, w, h, r); return; }
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x + h, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function drawFaceCanvas(g, shape, cx, cy, s) {
    var f = FACE_PATH[shape] || FACE_PATH.oval;
    g.save();
    g.translate(cx - 50 * s, cy - 58 * s);
    g.scale(s, s);
    g.lineCap = 'round'; g.lineJoin = 'round';
    var head = new Path2D(f.head);
    g.fillStyle = 'rgba(169,127,52,0.12)';
    g.fill(head);
    g.strokeStyle = '#43392a'; g.lineWidth = 2.4; g.stroke(head);
    g.strokeStyle = '#a97f34'; g.lineWidth = 2.1;
    g.stroke(new Path2D(f.hair));
    g.globalAlpha = 0.6; g.lineWidth = 1.5;
    g.stroke(new Path2D(f.part));
    g.globalAlpha = 1; g.lineWidth = 2.1;
    var ey = f.eyeY;
    g.stroke(new Path2D('M31 ' + ey + ' q6 -4 12 0'));
    g.stroke(new Path2D('M57 ' + ey + ' q6 -4 12 0'));
    g.globalAlpha = 0.7; g.lineWidth = 1.5;
    g.stroke(new Path2D('M50 ' + (ey + 2) + ' L50 ' + (ey + 13)));
    g.globalAlpha = 1; g.lineWidth = 1.9;
    g.strokeStyle = '#b93a2b';
    g.stroke(new Path2D(f.mouth));
    g.restore();
  }

  function drawHairFooter(g, W) {
    roundRect(g, 60, 1284, 38, 38, 9);
    g.fillStyle = '#b93a2b'; g.fill();
    g.strokeStyle = 'rgba(245,238,220,0.6)'; g.lineWidth = 1.5;
    roundRect(g, 64, 1288, 30, 30, 6); g.stroke();
    g.fillStyle = '#f5eedc';
    g.font = '700 22px ' + (F.FONT_SERIF || 'serif');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('髮', 79, 1304);

    g.textAlign = 'left';
    g.fillStyle = '#f5eedc';
    g.font = '800 28px ' + (F.FONT_SERIF || 'serif');
    g.fillText(T('card.brand', '사주 한 장 · 머리 한 장'), 110, 1304);

    g.textAlign = 'right';
    g.fillStyle = 'rgba(245,238,220,0.82)';
    g.font = '600 17px ' + (F.FONT_SANS || 'sans-serif');
    g.fillText(F.fitText ? F.fitText(g, (F.SITE_HOST || 'sangwonjung19990913.github.io/saju-han-jang') + '/hair.html', 545) : '/hair.html', 1020, 1302);

    g.textAlign = 'center';
    g.fillStyle = 'rgba(245,238,220,0.62)';
    g.font = '500 20px ' + (F.FONT_SANS || 'sans-serif');
    g.fillText(F.fitText ? F.fitText(g, T('card.footerNote', '오락·참고용 · 측정은 기기 안에서만 · 의료·시술의 근거가 아니에요'), W - 60) : '', W / 2, 1331);
  }

  function renderCard(res) {
    if (!F.drawNightSky || !F.drawHanjiPanel) throw new Error('card helpers missing');
    var FS = F.FONT_SERIF || 'serif', FN = F.FONT_SANS || 'sans-serif';
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var vars = { shape: res.name, hw: res.hwText, jw: res.jwText };

    F.drawNightSky(g, W, H, { seed: F.seedFrom('hair|' + res.shapeKey + '|' + (res.demo ? 'demo' : 'photo')), horizon: 396 });
    var px = 60, py = 378, pw = 960, ph = 884;
    F.drawHanjiPanel(g, px, py, pw, ph);
    var cx = px + pw / 2;
    g.textAlign = 'center'; g.textBaseline = 'middle';

    /* 제목 알약 */
    g.font = '800 28px ' + FN;
    var pill = T('card.pill', '머리 한 장');
    var pillW = g.measureText(pill).width + 58;
    roundRect(g, cx - pillW / 2, py + 22, pillW, 42, 21);
    g.fillStyle = '#b93a2b'; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pill, cx, py + 44);

    /* 얼굴 윤곽 원 */
    var artCy = py + 130, artR = 60;
    g.beginPath(); g.arc(cx, artCy, artR, 0, Math.PI * 2);
    g.fillStyle = 'rgba(169,127,52,0.10)'; g.fill();
    g.strokeStyle = 'rgba(169,127,52,0.75)'; g.lineWidth = 2.4; g.stroke();
    drawFaceCanvas(g, res.shapeKey, cx, artCy + 1, 0.9);

    /* 얼굴형 이름 */
    g.fillStyle = '#2a2113';
    g.font = '800 50px ' + FS;
    g.fillText(F.fitText(g, res.name, pw - 120), cx, py + 230);
    g.fillStyle = '#a97f34';
    g.font = '700 20px ' + FS;
    g.fillText(F.fitText(g, res.sub, pw - 140), cx, py + 270);

    /* 지표 한 줄 상자 (세로/가로 · 턱/광대) */
    var mY = py + 290, mH = 54;
    roundRect(g, px + 60, mY, pw - 120, mH, 14);
    g.fillStyle = 'rgba(27,45,102,0.94)'; g.fill();
    g.strokeStyle = 'rgba(216,177,95,0.7)'; g.lineWidth = 2; g.stroke();
    var mLabel = T('card.metricLabel', '측정 비율');
    var mText = T('card.metric', '세로/가로 {hw} · 턱/광대 {jw}', vars);
    var demoLbl = res.demo ? ' (' + T('card.demoTag', '예시') + ')' : '';
    g.font = '800 27px ' + FN;
    var mtW = g.measureText(mText).width;
    g.font = '800 20px ' + FN;
    var mlW = g.measureText(mLabel).width;
    var demoW = res.demo ? g.measureText(demoLbl).width : 0;
    var totalW = mlW + 18 + mtW + demoW;
    var startX = cx - totalW / 2;
    g.textAlign = 'left';
    g.fillStyle = '#e8c87e';
    g.fillText(mLabel, startX, mY + mH / 2 + 1);
    g.fillStyle = '#fbf5e6';
    g.font = '800 27px ' + FN;
    g.fillText(mText, startX + mlW + 18, mY + mH / 2 + 1);
    if (res.demo) {
      g.fillStyle = '#c9b6f0';
      g.font = '700 19px ' + FN;
      g.fillText(demoLbl, startX + mlW + 18 + mtW, mY + mH / 2 + 2);
    }
    g.textAlign = 'center';

    /* 점선 */
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 362); g.lineTo(px + pw - 70, py + 362); g.stroke();
    g.setLineDash([]);

    /* 추천 머리 3 */
    g.textAlign = 'left';
    g.fillStyle = '#b93a2b';
    g.font = '800 20px ' + FN;
    g.fillText(T('card.recs', '추천 머리 3'), px + 66, py + 384);
    g.textAlign = 'right';
    g.fillStyle = '#6a5c44';
    g.font = '700 18px ' + FN;
    g.fillText(T('card.recsSub', '왜 — 측정 비율 근거'), px + pw - 66, py + 384);

    var rowY = py + 400, rowH = 92;
    for (var k = 0; k < res.recs.length && k < 3; k++) {
      var r = res.recs[k];
      var y0 = rowY + k * rowH;
      roundRect(g, px + 60, y0, pw - 120, 82, 12);
      g.fillStyle = 'rgba(255,253,246,0.62)'; g.fill();
      g.strokeStyle = 'rgba(120,95,45,0.22)'; g.lineWidth = 1.5; g.stroke();

      roundRect(g, px + 72, y0 + 11, 38, 38, 10);
      g.fillStyle = '#6e4f1a'; g.fill();
      g.fillStyle = '#f5eedc';
      g.font = '800 22px ' + FS;
      g.textAlign = 'center';
      g.fillText(r.seal, px + 91, y0 + 31);

      g.textAlign = 'left';
      g.fillStyle = '#2a2113';
      g.font = '800 25px ' + FS;
      g.fillText(F.fitText(g, r.name, pw - 250), px + 124, y0 + 25);
      g.fillStyle = '#43392a';
      g.font = '600 19px ' + FS;
      g.fillText(F.fitText(g, r.why ? r.short : '', pw - 250), px + 124, y0 + 56);
    }

    /* 피하면 좋을 머리 1 */
    var avY = rowY + 3 * rowH + 2, avH = 92;
    roundRect(g, px + 60, avY, pw - 120, avH, 12);
    g.fillStyle = 'rgba(185,58,43,0.08)'; g.fill();
    g.strokeStyle = 'rgba(185,58,43,0.4)'; g.lineWidth = 1.5; g.stroke();
    g.textAlign = 'left';
    g.fillStyle = '#b93a2b';
    g.font = '800 18px ' + FN;
    g.fillText(F.fitText(g, '✕ ' + T('card.avoid', '피하면 좋을 머리'), pw - 200), px + 82, avY + 22);
    g.fillStyle = '#2a2113';
    g.font = '800 23px ' + FS;
    g.fillText(F.fitText(g, res.avoid.name, pw - 170), px + 82, avY + 48);
    g.fillStyle = '#43392a';
    g.font = '600 18px ' + FS;
    g.fillText(F.fitText(g, res.avoid.short, pw - 170), px + 82, avY + 73);

    /* 안내 */
    g.textAlign = 'center';
    g.fillStyle = '#6a5c44';
    g.font = '600 17px ' + FN;
    var note1 = res.demo
      ? T('card.footDemo', '예시 수치 기본값 · 실제 사진 측정 아님 · 오락·참고용')
      : T('card.foot', '사진은 기기 안에서만 측정 · 오락·참고용');
    g.fillText(F.fitText(g, note1, pw - 70), cx, avY + avH + 20);
    g.fillStyle = '#7a6c52';
    g.font = '500 15px ' + FN;
    g.fillText(F.fitText(g, T('card.foot2', '사진 일러스트 없음 · MediaPipe 478 랜드마크 비율 · 서버 전송 0건'), pw - 70), cx, avY + avH + 42);

    drawHairFooter(g, W);
    return cv;
  }

  /* ============================================================
     MediaPipe FaceLandmarker 로딩 · 분석 (100% 브라우저 안)
     ============================================================ */
  var landmarker = null, landmarkerPromise = null, busy = false;
  var state = { res: null, mode: '', demoShape: '' };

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
            runningMode: 'IMAGE', numFaces: 3,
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
    var el = $('hr-status');
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('is-error', !!isError);
  }
  function setBusy(v) {
    busy = v;
    var btns = document.querySelectorAll('.hr-drop__btn');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('is-busy', v);
    var ss = document.querySelectorAll('.hr-sample');
    for (var j = 0; j < ss.length; j++) ss[j].disabled = v;
  }

  function analyzePhoto(file, mode) {
    if (busy) return;
    if (!file) return;
    if (file.type && file.type.indexOf('image/') !== 0) {
      setStatus(T('status.filetype', '사진 파일(JPG·PNG 등)만 올릴 수 있어요.'), true);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setStatus(T('status.toobig', '사진이 너무 커요. 30MB 이하의 사진으로 다시 시도해 주세요.'), true);
      return;
    }
    setBusy(true);
    setStatus(T('status.reading', '사진을 살피는 중… 사진은 이 기기 밖으로 나가지 않아요.'));

    var loaded = null;
    loadImageFile(file).then(function (o) {
      loaded = o;
      setStatus(T('status.waking', '얼굴형 보는 눈을 뜨는 중… 처음 한 번만 조금 걸려요.'));
      return ensureLandmarker();
    }).then(function (lm) {
      setStatus(T('status.measuring', '얼굴 비율을 재는 중…'));
      var cv = prepareCanvas(loaded.img);
      return new Promise(function (resolve, reject) {
        setTimeout(function () {
          try { resolve({ out: lm.detect(cv), cv: cv }); } catch (e) { reject(e); }
        }, 30);
      });
    }).then(function (r) {
      var faces = (r.out && r.out.faceLandmarks) || [];
      if (!faces.length || !faces[0] || faces[0].length < 468) {
        setStatus(T('status.noface', '사진에서 얼굴을 찾지 못했어요. 정면을 바라보고, 밝은 곳에서, 마스크·선글라스·모자를 벗은 사진으로 다시 찍어 보세요.'), true);
        try { URL.revokeObjectURL(loaded.url); } catch (e) {}
        setBusy(false);
        return;
      }
      /* 얼굴이 둘 이상이면 어느 얼굴을 잴지 정할 수 없어 안내한다 */
      var valid = faces.filter(function (f) { return f && f.length >= 468; });
      if (valid.length > 1) {
        setStatus(T('status.manyfaces', '사진에 얼굴이 둘 이상 보여요. 한 사람 얼굴만 나온 사진으로 다시 시도해 주세요.'), true);
        try { URL.revokeObjectURL(loaded.url); } catch (e) {}
        setBusy(false);
        return;
      }
      var L = faces[0];
      /* 고개가 크게 기울면 비율이 흔들리므로 정면 사진을 안내한다 */
      var tilt = eyeTiltDeg(L, r.cv.width, r.cv.height);
      if (tilt > 22) {
        setStatus(T('status.tilted', '사진의 고개가 많이 기울어져 있어요. 정면을 바라본 사진으로 다시 시도해 주세요.'), true);
        try { URL.revokeObjectURL(loaded.url); } catch (e) {}
        setBusy(false);
        return;
      }
      var metrics;
      try {
        metrics = computeMetrics(L, r.cv.width, r.cv.height);
      } catch (e) {
        setStatus(T('status.badmetrics', '얼굴 비율을 재지 못했어요. 정면 사진으로 다시 시도해 주세요.'), true);
        try { URL.revokeObjectURL(loaded.url); } catch (e2) {}
        setBusy(false);
        return;
      }
      try { URL.revokeObjectURL(loaded.url); } catch (e3) {}
      var res = buildResult(metrics, { demo: false, mode: mode, detectCount: L.length });
      state.res = res;
      state.mode = mode;
      state.demoShape = '';
      showResult(res, true);
      ga('hair_analyze_done', { source: mode });
      setStatus('');
      setBusy(false);
    }).catch(function (err) {
      var msg = T('status.modelfail', '얼굴형 보는 눈(분석 모델)을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요. 올린 사진은 어디에도 보내지 않았어요.');
      if (err && /image load failed/.test(err.message)) msg = T('status.imgfail', '이 사진은 브라우저에서 열 수 없어요. JPG·PNG 사진으로 다시 시도해 보세요.');
      setStatus(msg, true);
      if (loaded) { try { URL.revokeObjectURL(loaded.url); } catch (e) {} }
      setBusy(false);
    });
  }

  /* 예시로 보기 — 4가지 얼굴형 중 하나를 골라 예시 수치로 미리 본다 */
  function showDemo(shape) {
    if (busy) return;
    if (SHAPES.indexOf(shape) === -1) shape = 'oval';
    var res = demoResult(shape);
    state.res = res;
    state.mode = 'demo';
    state.demoShape = shape;
    showResult(res, true);
    ga('hair_analyze_done', { source: 'demo' });
  }

  function hideResult() {
    var el = $('hr-result');
    if (el) el.innerHTML = '';
    var sec = $('hr-result-section');
    if (sec) sec.hidden = true;
    document.body.classList.remove('has-result');
  }

  function showResult(res, scroll) {
    var resultEl = $('hr-result');
    if (!resultEl) return;
    resultEl.innerHTML = buildResultHtml(res);
    var section = $('hr-result-section');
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

    var btnCard = $('hr-btn-card');
    if (btnCard) btnCard.addEventListener('click', function () {
      if (!state.res) return;
      var cv;
      try { cv = renderCard(state.res); }
      catch (e) { toast(T('toast.cardfail', '카드를 만들지 못했어요. 다시 한 번 눌러주세요.')); return; }
      var filename = 'saju-han-jang_hair_' + (F.dateStamp ? F.dateStamp() : '') + '.png';
      if (F.saveCanvas) F.saveCanvas(cv, filename, T('hero.title', '머리 한 장') + ' — ' + T('card.brand', '사주 한 장 · 머리 한 장'), T('card.brand', '사주 한 장 · 머리 한 장'), btnCard);
      ga('hair_save_card', {});
    });

    var btnAgain = $('hr-btn-again');
    if (btnAgain) btnAgain.addEventListener('click', function () { resetToUpload(); });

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
    state.res = null; state.mode = ''; state.demoShape = '';
    setStatus('');
    var up = $('hr-upload');
    if (up) {
      try {
        var y = up.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: Math.max(0, y), behavior: (F.reduceMotion && F.reduceMotion()) ? 'auto' : 'smooth' });
      } catch (e) {}
    }
    var cam = $('hr-camera'); if (cam) cam.value = '';
    var f = $('hr-file'); if (f) f.value = '';
  }

  /* ---------- 언어 바뀔 때 화면 다시 그리기 ---------- */
  function TC(key, fallback) {
    if (window.SajuI18n && typeof window.SajuI18n.t === 'function') return window.SajuI18n.t(key, null, fallback);
    return fallback;
  }
  function syncBgmLabel() {
    var btn = $('bgm-btn');
    if (!btn) return;
    var on = (F.Bgm && F.Bgm.isOn) ? F.Bgm.isOn() : (btn.getAttribute('aria-pressed') === 'true');
    var lbl = on ? TC('common.bgm.off', '풍악 끄기') : TC('common.bgm.on', '풍악 켜기');
    var lb = btn.querySelector('.bgm-btn__label');
    if (lb && lb.textContent !== lbl) lb.textContent = lbl;
    var hint = btn.querySelector('.bgm-btn__hint');
    if (hint) hint.textContent = TC('common.bgm.hint', '탭하면 풍악이 흘러요');
    btn.setAttribute('aria-label', lbl);
  }
  function onLangChange() {
    if (state.res) {
      /* 문구를 새 언어로 다시 만들어 결과를 다시 그린다 (측정 수치는 그대로) */
      state.res = buildResult(state.res.metrics, { demo: state.res.demo, mode: state.res.mode, detectCount: state.res.detectCount });
      showResult(state.res, false);
    }
    syncBgmLabel();
  }

  /* ============================================================
     시작
     ============================================================ */
  function init() {
    /* 예시 버튼 아이콘 채우기 */
    var icons = document.querySelectorAll('.hr-sample[data-shape] .hr-sample__icon');
    for (var i = 0; i < icons.length; i++) {
      var shape = icons[i].getAttribute('data-icon') || (icons[i].closest ? icons[i].closest('.hr-sample').getAttribute('data-shape') : 'oval');
      icons[i].innerHTML = faceSvg(shape);
    }
    var samples = document.querySelectorAll('.hr-sample');
    for (var s = 0; s < samples.length; s++) {
      (function (btn) {
        btn.addEventListener('click', function () { showDemo(btn.getAttribute('data-shape')); });
      })(samples[s]);
    }

    var cam = $('hr-camera');
    if (cam) cam.addEventListener('change', function () {
      if (this.files && this.files[0]) analyzePhoto(this.files[0], 'camera');
    });
    var f = $('hr-file');
    if (f) f.addEventListener('change', function () {
      if (this.files && this.files[0]) analyzePhoto(this.files[0], 'upload');
    });

    var bgmBtn = $('bgm-btn');
    if (bgmBtn) {
      syncBgmLabel();
      bgmBtn.addEventListener('click', function () { setTimeout(syncBgmLabel, 0); });
    }

    var upd = function () { document.body.classList.toggle('is-scrolled', (window.scrollY || 0) > 24); };
    window.addEventListener('scroll', upd, { passive: true });
    upd();

    if (window.SajuI18n && window.SajuI18n.onChange) window.SajuI18n.onChange(onLangChange);
    document.addEventListener('saju:langchange', function () { setTimeout(syncBgmLabel, 0); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.SajuHair = {
    classifyFace: classifyFace,
    computeMetrics: computeMetrics,
    showDemo: showDemo,
    analyze: analyzePhoto,
    renderCard: renderCard,
    getState: function () { return { res: state.res, mode: state.mode, demoShape: state.demoShape };
    },
    _example: EXAMPLE
  };
})();

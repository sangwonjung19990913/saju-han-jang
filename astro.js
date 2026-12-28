/* 사주 한 장 — 서양 출생 차트 (astro.html)
 * 생년월일시 + 출생지(위도·경도·시간대)로 브라우저 안에서 직접 천문 계산해
 * 태양궁·달궁·상승궁(ASC)과 수성·금성·화성의 별자리, 4원소 균형을 한 장으로 읽어 드린다.
 *
 * 천문 알고리즘(외부 API·CDN 없음, 오프라인 계산):
 *  - 태양 황경      : Meeus, Astronomical Algorithms ch.25 (겉보기 황경, 정확도 ~0.01°)
 *  - 달 황경        : Meeus ch.47 주기항(상위 50여 항) (겉보기 황경, 정확도 ~0.01~0.1°)
 *  - 수성·금성·화성 : JPL 근사 궤도요소(1800~2050) + 케플러 방정식 + 춘분세차 보정 (~0.1~0.7°)
 *  - 상승궁 ASC     : GMST→지방항성시(LST)·황도경사각·출생 위도로 구면 공식 계산
 * 서버 전송·쿠키·추적 없음. 입력값은 주소의 ?d=·?t=·?c= 에만 담긴다.
 * 풀이 문장은 모두 창작한 오락·참고용이며, 실제 통계·후기는 없다. */
(function () {
  'use strict';

  var F = window.Fortune || {};
  function esc(s) {
    if (F && typeof F.esc === 'function') return F.esc(s);
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ============================================================
     별자리 · 원소 · 도시
     ============================================================ */
  var SIGNS = [
    { id: 'aries',       ko: '양자리',     en: 'ARIES',       sym: '♈', el: '불',   ruler: '화성',   tag: '불의 개척자' },
    { id: 'taurus',      ko: '황소자리',   en: 'TAURUS',      sym: '♉', el: '흙',   ruler: '금성',   tag: '흙의 수호자' },
    { id: 'gemini',      ko: '쌍둥이자리', en: 'GEMINI',      sym: '♊', el: '공기', ruler: '수성',   tag: '공기의 이야기꾼' },
    { id: 'cancer',      ko: '게자리',     en: 'CANCER',      sym: '♋', el: '물',   ruler: '달',     tag: '물의 보금자리' },
    { id: 'leo',         ko: '사자자리',   en: 'LEO',         sym: '♌', el: '불',   ruler: '태양',   tag: '불의 임금' },
    { id: 'virgo',       ko: '처녀자리',   en: 'VIRGO',       sym: '♍', el: '흙',   ruler: '수성',   tag: '흙의 장인' },
    { id: 'libra',       ko: '천칭자리',   en: 'LIBRA',       sym: '♎', el: '공기', ruler: '금성',   tag: '공기의 조율사' },
    { id: 'scorpio',     ko: '전갈자리',   en: 'SCORPIO',     sym: '♏', el: '물',   ruler: '명왕성', tag: '물의 탐험가' },
    { id: 'sagittarius', ko: '사수자리',   en: 'SAGITTARIUS', sym: '♐', el: '불',   ruler: '목성',   tag: '불의 궁수' },
    { id: 'capricorn',   ko: '염소자리',   en: 'CAPRICORN',   sym: '♑', el: '흙',   ruler: '토성',   tag: '흙의 등반가' },
    { id: 'aquarius',    ko: '물병자리',   en: 'AQUARIUS',    sym: '♒', el: '공기', ruler: '천왕성', tag: '공기의 혁신가' },
    { id: 'pisces',      ko: '물고기자리', en: 'PISCES',      sym: '♓', el: '물',   ruler: '해왕성', tag: '물의 시인' }
  ];
  // 별자리 기호는 이모지로도 그려져 문자 표현 선택자(U+FE0E)를 붙인다.
  SIGNS.forEach(function (s) { s.sym = s.sym + '\uFE0E'; });

  var ELEMENTS = [
    { id: '불',   hanja: '火', color: '#d4553f', light: '#ff9a7a',
      desc: '불이 가장 많소. 열정과 표현, 시작하는 힘이 앞선다는 뜻이오. 동양 오행의 화(火) 기운과 견주어 보면, 사주에 화가 많은 사람과 닮은 결이오.' },
    { id: '흙',   hanja: '土', color: '#b07a3c', light: '#e0b26e',
      desc: '흙이 가장 많소. 현실감각과 꾸준함, 쌓아 올리는 힘이 강하다는 뜻이오. 동양 오행의 토(土) 기운과 견주어 볼 만하오.' },
    { id: '공기', hanja: '風', color: '#6b8fa8', light: '#9cc4dc',
      desc: '공기가 가장 많소. 생각과 말, 사람 사이를 잇는 힘이 두드럽다는 뜻이오. 오행에는 공기가 없으니, 뻗어 나가는 목(木) 기운과 견주어 보면 재미있소.' },
    { id: '물',   hanja: '水', color: '#2f4f9e', light: '#7f9bf0',
      desc: '물이 가장 많소. 감정과 상상, 받아들이며 흘러가는 힘이 깊다는 뜻이오. 동양 오행의 수(水) 기운과 견주어 볼 만하오.' }
  ];
  function elemMeta(id) {
    for (var i = 0; i < ELEMENTS.length; i++) if (ELEMENTS[i].id === id) return ELEMENTS[i];
    return ELEMENTS[0];
  }

  /* 출생지 — 위도·경도(동경 +)·표준시각 오프셋(시간, 서머타임 제외) */
  var CITIES = [
    { id: 'seoul',     ko: '서울',           g: 'kr', lat: 37.5665, lng: 126.9780,  tz: 9 },
    { id: 'busan',     ko: '부산',           g: 'kr', lat: 35.1796, lng: 129.0756,  tz: 9 },
    { id: 'daegu',     ko: '대구',           g: 'kr', lat: 35.8714, lng: 128.6014,  tz: 9 },
    { id: 'incheon',   ko: '인천',           g: 'kr', lat: 37.4563, lng: 126.7052,  tz: 9 },
    { id: 'gwangju',   ko: '광주',           g: 'kr', lat: 35.1595, lng: 126.8526,  tz: 9 },
    { id: 'daejeon',   ko: '대전',           g: 'kr', lat: 36.3504, lng: 127.3845,  tz: 9 },
    { id: 'ulsan',     ko: '울산',           g: 'kr', lat: 35.5384, lng: 129.3114,  tz: 9 },
    { id: 'suwon',     ko: '수원',           g: 'kr', lat: 37.2636, lng: 127.0286,  tz: 9 },
    { id: 'jeju',      ko: '제주',           g: 'kr', lat: 33.4996, lng: 126.5312,  tz: 9 },
    { id: 'chuncheon', ko: '춘천',           g: 'kr', lat: 37.8813, lng: 127.7300,  tz: 9 },
    { id: 'cheongju',  ko: '청주',           g: 'kr', lat: 36.6424, lng: 127.4890,  tz: 9 },
    { id: 'jeonju',    ko: '전주',           g: 'kr', lat: 35.8242, lng: 127.1480,  tz: 9 },
    { id: 'changwon',  ko: '창원',           g: 'kr', lat: 35.2280, lng: 128.6811,  tz: 9 },
    { id: 'pohang',    ko: '포항',           g: 'kr', lat: 36.0190, lng: 129.3435,  tz: 9 },
    { id: 'gangneung', ko: '강릉',           g: 'kr', lat: 37.7519, lng: 128.8761,  tz: 9 },

    { id: 'tokyo',       ko: '도쿄',           g: 'ww', lat: 35.6762,  lng: 139.6503,  tz: 9 },
    { id: 'osaka',       ko: '오사카',         g: 'ww', lat: 34.6937,  lng: 135.5023,  tz: 9 },
    { id: 'beijing',     ko: '베이징',         g: 'ww', lat: 39.9042,  lng: 116.4074,  tz: 8 },
    { id: 'shanghai',    ko: '상하이',         g: 'ww', lat: 31.2304,  lng: 121.4737,  tz: 8 },
    { id: 'hongkong',    ko: '홍콩',           g: 'ww', lat: 22.3193,  lng: 114.1694,  tz: 8 },
    { id: 'taipei',      ko: '타이베이',       g: 'ww', lat: 25.0330,  lng: 121.5654,  tz: 8 },
    { id: 'singapore',   ko: '싱가포르',       g: 'ww', lat: 1.3521,   lng: 103.8198,  tz: 8 },
    { id: 'bangkok',     ko: '방콕',           g: 'ww', lat: 13.7563,  lng: 100.5018,  tz: 7 },
    { id: 'hanoi',       ko: '하노이',         g: 'ww', lat: 21.0278,  lng: 105.8342,  tz: 7 },
    { id: 'manila',      ko: '마닐라',         g: 'ww', lat: 14.5995,  lng: 120.9842,  tz: 8 },
    { id: 'jakarta',     ko: '자카르타',       g: 'ww', lat: -6.2088,  lng: 106.8456,  tz: 7 },
    { id: 'delhi',       ko: '뉴델리',         g: 'ww', lat: 28.6139,  lng: 77.2090,   tz: 5.5 },
    { id: 'dubai',       ko: '두바이',         g: 'ww', lat: 25.2048,  lng: 55.2708,   tz: 4 },
    { id: 'london',      ko: '런던',           g: 'ww', lat: 51.5074,  lng: -0.1278,   tz: 0 },
    { id: 'paris',       ko: '파리',           g: 'ww', lat: 48.8566,  lng: 2.3522,    tz: 1 },
    { id: 'berlin',      ko: '베를린',         g: 'ww', lat: 52.5200,  lng: 13.4050,   tz: 1 },
    { id: 'rome',        ko: '로마',           g: 'ww', lat: 41.9028,  lng: 12.4964,   tz: 1 },
    { id: 'madrid',      ko: '마드리드',       g: 'ww', lat: 40.4168,  lng: -3.7038,   tz: 1 },
    { id: 'moscow',      ko: '모스크바',       g: 'ww', lat: 55.7558,  lng: 37.6173,   tz: 3 },
    { id: 'newyork',     ko: '뉴욕',           g: 'ww', lat: 40.7128,  lng: -74.0060,  tz: -5 },
    { id: 'chicago',     ko: '시카고',         g: 'ww', lat: 41.8781,  lng: -87.6298,  tz: -6 },
    { id: 'losangeles',  ko: '로스앤젤레스',   g: 'ww', lat: 34.0522,  lng: -118.2437, tz: -8 },
    { id: 'vancouver',   ko: '밴쿠버',         g: 'ww', lat: 49.2827,  lng: -123.1207, tz: -8 },
    { id: 'toronto',     ko: '토론토',         g: 'ww', lat: 43.6532,  lng: -79.3832,  tz: -5 },
    { id: 'mexicocity',  ko: '멕시코시티',     g: 'ww', lat: 19.4326,  lng: -99.1332,  tz: -6 },
    { id: 'saopaulo',    ko: '상파울루',       g: 'ww', lat: -23.5505, lng: -46.6333,  tz: -3 },
    { id: 'buenosaires', ko: '부에노스아이레스', g: 'ww', lat: -34.6037, lng: -58.3816,  tz: -3 },
    { id: 'sydney',      ko: '시드니',         g: 'ww', lat: -33.8688, lng: 151.2093,  tz: 10 },
    { id: 'melbourne',   ko: '멜버른',         g: 'ww', lat: -37.8136, lng: 144.9631,  tz: 10 },
    { id: 'auckland',    ko: '오클랜드',       g: 'ww', lat: -36.8485, lng: 174.7633,  tz: 12 },
    { id: 'honolulu',    ko: '호놀룰루',       g: 'ww', lat: 21.3069,  lng: -157.8583, tz: -10 },
    { id: 'anchorage',   ko: '앵커리지',       g: 'ww', lat: 61.2181,  lng: -149.9003, tz: -9 }
  ];
  function cityById(id) {
    for (var i = 0; i < CITIES.length; i++) if (CITIES[i].id === id) return CITIES[i];
    return null;
  }
  function tzLabel(tz) {
    var h = Math.floor(Math.abs(tz));
    var m = Math.round((Math.abs(tz) - h) * 60);
    return 'UTC' + (tz < 0 ? '-' : '+') + (h < 10 ? '0' : '') + h + (m ? ':' + (m < 10 ? '0' : '') + m : '');
  }

  /* ============================================================
     천문 계산 (순수 JS)
     ============================================================ */
  var RAD = Math.PI / 180;
  function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function norm180(x) { x = x % 360; if (x > 180) x -= 360; if (x <= -180) x += 360; return x; }
  function sinD(x) { return Math.sin(x * RAD); }
  function cosD(x) { return Math.cos(x * RAD); }
  function tanD(x) { return Math.tan(x * RAD); }

  /* 그레고리력 날짜 + UT 시(소수) → 율리우스일 */
  function jdFromUT(y, m, d, utHour) {
    var yy = y, mm = m;
    if (mm <= 2) { yy -= 1; mm += 12; }
    var A = Math.floor(yy / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + B - 1524.5 + (utHour || 0) / 24;
  }

  /* 평균 황도경사각 (도) */
  function meanObliquity(T) {
    return 23.439291111 - (46.8150 * T + 0.00059 * T * T - 0.001813 * T * T * T) / 3600;
  }

  /* 그리니치 평균항성시 (도, 0~360) */
  function gmstDeg(jd) {
    var T = (jd - 2451545.0) / 36525;
    var s = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - T * T * T / 38710000;
    return norm360(s);
  }

  /* 태양 겉보기 황경 (도) — Meeus ch.25 저정밀 (오차 ~0.01°) */
  function sunLongitude(T) {
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sinD(M)
          + (0.019993 - 0.000101 * T) * sinD(2 * M)
          + 0.000289 * sinD(3 * M);
    var om = 125.04 - 1934.136 * T;
    return norm360(L0 + C - 0.00569 - 0.00478 * sinD(om));
  }

  /* 달 황경 (도) — Meeus ch.47 주기항 (Table 47.A 상위 60항) */
  var MOON_TERMS = [
    [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618],
    [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066],
    [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
    [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980],
    [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
    [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
    [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689],
    [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390], [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236],
    [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773],
    [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110], [3, 0, -1, 0, -892],
    [2, 1, 1, 0, -810], [4, -1, -2, 0, 759], [0, 2, -1, 0, -713], [2, 2, -1, 0, -700],
    [2, 1, -2, 0, 691], [2, -1, 0, -2, 596], [4, 0, 1, 0, 549], [0, 0, 4, 0, 537],
    [4, -1, 0, 0, 520], [1, 0, -2, 0, -487], [2, 1, 0, -2, -399], [0, 0, 2, -2, -381],
    [1, 1, 1, 0, 351], [3, 0, -2, 0, -340], [4, 0, -3, 0, 330], [2, -1, 2, 0, 327],
    [0, 2, 1, 0, -323], [1, 1, -1, 0, 299], [2, 0, 3, 0, 294]
  ];
  function moonLongitude(T) {
    var Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T * T * T / 538841 - T * T * T * T / 65194000;
    var D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T * T * T / 545868 - T * T * T * T / 113065000;
    var M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + T * T * T / 24490000;
    var Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T * T * T / 69699 - T * T * T * T / 14712000;
    var F = 93.2720950 + 483202.0175233 * T - 0.0036539 * T * T - T * T * T / 3526000 + T * T * T * T / 863310000;
    var E = 1 - 0.002516 * T - 0.0000074 * T * T;
    var sum = 0;
    for (var i = 0; i < MOON_TERMS.length; i++) {
      var t = MOON_TERMS[i];
      var arg = t[0] * D + t[1] * M + t[2] * Mp + t[3] * F;
      var e = t[1] === 0 ? 1 : (Math.abs(t[1]) === 1 ? E : E * E);
      sum += t[4] * e * sinD(arg);
    }
    var A1 = 119.75 + 131.849 * T;
    var A2 = 53.09 + 479264.290 * T;
    sum += 3958 * sinD(A1) + 1962 * sinD(Lp - F) + 318 * sinD(A2);
    return norm360(Lp + sum / 1000000);
  }

  /* JPL 근사 궤도요소 (1800~2050, J2000 황도·평균춘분 기준). [A, A', E, E', I, I', L, L', Peri, Peri', Node, Node'] */
  var ORBITS = {
    mercury: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.25032350, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
    venus:   [0.72333566, 0.00000390, 0.00677672, -0.00004107, 3.39467605, -0.00078890, 181.97909950, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
    earth:   [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0.0, 0.0],
    mars:    [1.52371034, 0.00001847, 0.09339410, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343]
  };
  /* 태양계 평균 춘분 기준으로 계산된 위치를 당일 춘분(열대 황경)으로 옮기는 세차 보정 (도) */
  function precessionDeg(T) {
    return (5029.0966 * T + 1.11161 * T * T) / 3600;
  }
  function helioXYZ(o, T) {
    var a = o[0] + o[1] * T;
    var e = o[2] + o[3] * T;
    var I = o[4] + o[5] * T;
    var L = o[6] + o[7] * T;
    var w = o[8] + o[9] * T;   // 근일점 경도 (longitude of perihelion)
    var O = o[10] + o[11] * T; // 승교점 경도 (longitude of ascending node)
    var M = norm180(L - w) * RAD;
    var E = M + e * Math.sin(M);
    for (var i = 0; i < 10; i++) {
      var dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-11) break;
    }
    var xv = a * (Math.cos(E) - e);
    var yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    var om = (w - O) * RAD, On = O * RAD, Ir = I * RAD;
    var cw = Math.cos(om), sw = Math.sin(om), co = Math.cos(On), so = Math.sin(On), ci = Math.cos(Ir), si = Math.sin(Ir);
    var x = (cw * co - sw * so * ci) * xv + (-sw * co - cw * so * ci) * yv;
    var y = (cw * so + sw * co * ci) * xv + (-sw * so + cw * co * ci) * yv;
    var z = (sw * si) * xv + (cw * si) * yv;
    return { x: x, y: y, z: z };
  }
  /* 수성·금성·화성의 지심 황경 (도, 열대 황경) */
  function planetLongitude(name, T) {
    var p = helioXYZ(ORBITS[name], T);
    var e = helioXYZ(ORBITS.earth, T);
    var lon = Math.atan2(p.y - e.y, p.x - e.x) / RAD;
    return norm360(lon + precessionDeg(T));
  }

  /* 상승궁 황경 (도) — 지방항성시(LST)·출생 위도·황도경사각으로 계산 */
  function ascendantLongitude(lstDeg, latDeg, epsDeg) {
    var ramc = lstDeg * RAD;
    var y = Math.cos(ramc);
    var x = -(Math.sin(ramc) * cosD(epsDeg) + tanD(latDeg) * sinD(epsDeg));
    return norm360(Math.atan2(y, x) / RAD);
  }

  function signIndex(lon) {
    var i = Math.floor(norm360(lon) / 30);
    return i < 0 ? 0 : (i > 11 ? 11 : i);
  }

  /* ============================================================
     출생 차트 계산
     ============================================================ */
  function computeChart(o) {
    // o: { y, m, d, hour, minute, known, lat, lng, tz, dst }
    var hour = o.known === false ? 12 : o.hour;
    var minute = o.known === false ? 0 : o.minute;
    var utHour = hour + minute / 60 - o.tz - (o.dst ? 1 : 0);
    var jd = jdFromUT(o.y, o.m, o.d, utHour);
    var T = (jd - 2451545.0) / 36525;

    var sunLon = sunLongitude(T);
    var moonLon = moonLongitude(T);
    var mercLon = planetLongitude('mercury', T);
    var venLon = planetLongitude('venus', T);
    var marsLon = planetLongitude('mars', T);

    var eps = meanObliquity(T);
    var lst = norm360(gmstDeg(jd) + o.lng);
    var ascLon = null;
    if (o.known !== false) ascLon = ascendantLongitude(lst, o.lat, eps);

    function pack(lon) {
      if (lon === null) return null;
      var si = signIndex(lon);
      return { lon: lon, sign: si, deg: lon - si * 30 };
    }
    var chart = {
      input: { y: o.y, m: o.m, d: o.d, hour: hour, minute: minute, known: o.known !== false,
               lat: o.lat, lng: o.lng, tz: o.tz, dst: !!o.dst },
      jd: jd, utHour: utHour, T: T, lst: lst, eps: eps,
      sun: pack(sunLon), moon: pack(moonLon), mercury: pack(mercLon),
      venus: pack(venLon), mars: pack(marsLon), asc: pack(ascLon)
    };

    // 4원소 균형 — 태양·달·수성·금성·화성 (+ 상승궁 알면 여섯)
    var counts = { '불': 0, '흙': 0, '공기': 0, '물': 0 };
    var bodies = [chart.sun, chart.moon, chart.mercury, chart.venus, chart.mars];
    if (chart.asc) bodies.push(chart.asc);
    bodies.forEach(function (b) { counts[SIGNS[b.sign].el] += 1; });
    var total = bodies.length;
    var balance = ELEMENTS.map(function (el) {
      return { id: el.id, hanja: el.hanja, color: el.color, light: el.light,
               count: counts[el.id], pct: Math.round(counts[el.id] / total * 100), desc: el.desc };
    });
    chart.balance = balance; chart.total = total;
    return chart;
  }

  /* ============================================================
     풀이 문장 (창작 · 오락용)
     ============================================================ */
  var SUN_TEXT = {
    aries: '먼저 달려가는 불의 개척자. 결심이 빠르고, 한번 정한 길은 앞장서서 밀고 나가오.',
    taurus: '천천히 그러나 단단히 쌓는 흙의 손. 서두르지 않아도 끝까지 해내는 끈기가 있소.',
    gemini: '궁금한 것이 많은 공기의 이야기꾼. 배우고 나누는 속도가 남보다 빠르오.',
    cancer: '품고 지키는 물의 보금자리. 겉은 부드러워도 안쪽은 여간 단단하오.',
    leo: '가운데서 빛나는 불의 임금. 사람들 앞에 서면 저절로 기운이 오르는 사람이오.',
    virgo: '가장 알맞은 것을 찾는 흙의 장인. 작은 결점까지 눈에 들어와 일의 완성도가 높소.',
    libra: '저울처럼 고르게 재는 공기의 조율사. 어느 한쪽으로 기울지 않게 마음을 쓰오.',
    scorpio: '겉이 아니라 속을 보는 물의 탐험가. 한번 마음을 열면 끝까지 깊게 가오.',
    sagittarius: '먼 곳을 향해 활을 쏘는 불의 궁수. 틀에 갇히기보다 넓은 세상을 좋아하오.',
    capricorn: '꼭대기를 향해 한 걸음씩 오르는 흙의 등반가. 책임을 맡으면 끝을 보는 사람이오.',
    aquarius: '남다른 물결을 꿈꾸는 공기의 혁신가. 남이 가는 길보다 새 길을 내는 데 끌리오.',
    pisces: '꿈과 바다를 헤엄치는 물의 시인. 남의 마음을 읽는 촉이 남다르게 예민하오.'
  };
  var MOON_TEXT = {
    aries: '속마음은 솔직하고 빠르오. 화가 나도 금방 식고, 기분이 얼굴에 그대로 드러나오.',
    taurus: '마음의 안정은 단단한 것에서 오오. 익숙한 곳과 사람 곁에서 제일 편안해하오.',
    gemini: '말하고 나눠야 마음이 풀리오. 혼자 오래 두면 생각이 여기저기 흩어지기 쉬우오.',
    cancer: '정이 많고 기억이 길오. 오래된 사람과 장소를 조용히 그리워하는 마음이 깊소.',
    leo: '인정받을 때 마음이 활짝 피오. 소중한 사람 앞에서 사랑을 크게 표현하고 싶어하오.',
    virgo: '마음을 살피고 챙기는 쪽으로 드러나오. 속으로는 생각이 많아 혼자 정리하는 시간이 필요하오.',
    libra: '관계의 균형이 무너지면 마음이 불편해지오. 다정하되, 혼자만 참지 않도록 조심하시오.',
    scorpio: '한번 닿은 감정은 깊고 오래가오. 쉽게 보여 주지 않지만, 일단 믿으면 온전히 거오.',
    sagittarius: '묶이지 않고 넓게 숨 쉬는 때에 마음이 밝아지오. 답답한 자리에서는 금방 지치오.',
    capricorn: '감정을 드러내기보다 안으로 다스리오. 겉은 담담해도 속에는 책임감이 가득하오.',
    aquarius: '남과 다른 시선으로 마음을 헤아리오. 가까운 사이에도 나만의 거리를 두고 싶어하오.',
    pisces: '마음이 사람과 분위기에 그대로 물들오. 경계를 흐리면 지치니, 혼자 쉬는 물속 시간이 필요하오.'
  };
  var ASC_TEXT = {
    aries: '첫인상은 활기차고 직진하는 사람. 낯선 자리에서도 먼저 말을 거는 편이오.',
    taurus: '첫인상은 차분하고 믿음직한 사람. 말보다 행동으로 신뢰를 쌓는 스타일이오.',
    gemini: '첫인상은 말재주가 있고 어린 감각이 남아 있는 사람. 대화가 곧 첫인상이오.',
    cancer: '첫인상은 부드럽고 돌봄이 묻어 있는 사람. 조금 낯을 가려도 곁에 있으면 편안해지오.',
    leo: '첫인상은 당당하고 존재감이 큰 사람. 무대에 서면 시선이 저절로 쏠리오.',
    virgo: '첫인상은 단정하고 깔끔한 사람. 차분히 챙기는 태도에서 신뢰가 먼저 가오.',
    libra: '첫인상은 우아하고 다정한 사람. 함께 있으면 분위기가 부드러워지오.',
    scorpio: '첫인상은 조용하지만 깊이가 느껴지는 사람. 쉽게 속을 보이지 않아 신비롭게 비치오.',
    sagittarius: '첫인상은 밝고 자유로운 사람. 웃음소리가 먼저 들려오는 타입이오.',
    capricorn: '첫인상은 차분하고 어른스러운 사람. 말에 무게가 실려 신뢰를 주오.',
    aquarius: '첫인상은 개성 있고 어디에도 없는 사람. 남들과 다른 공기로 기억에 남오.',
    pisces: '첫인상은 몽글고 다정한 사람. 눈빛에서 온기가 느껴져 사람들이 마음을 놓시오.'
  };
  var MERC_TEXT = {
    aries: '결론부터 짧고 빠르게 말하오. 생각을 입으로 하며 정리하는 타입이오.',
    taurus: '천천히 그러나 실속 있게 말하오. 한번 이해한 것은 오래 기억에 남소.',
    gemini: '머리 회전이 빠르고 말솜씨가 좋소. 여러 가지를 동시에 생각하는 데 능하오.',
    cancer: '감정이 배어 있는 말을 하오. 말보다 기억과 공감으로 소통하는 편이오.',
    leo: '말에 자신감과 힘이 실리오. 이야기를 풀어 놓으면 듣는 사람이 끌려들어 오오.',
    virgo: '정확하고 꼼꼼하게 따져 말하오. 논리와 세부를 잡는 데 강하오.',
    libra: '부드럽고 예쁘게 말을 고르오. 상대가 듣기 좋게 다듬는 재주가 있소.',
    scorpio: '말수는 적어도 질은 깊소. 핵심을 찌르는 한마디로 분위기를 가르오.',
    sagittarius: '큰 그림을 말하고 솔직하게 던지오. 재치 있되 가끔은 너무 직설적일 수 있소.',
    capricorn: '필요한 말만 정리해서 하오. 말이 신중하고 약속을 지키는 편이오.',
    aquarius: '엉뚱하고 새로운 생각을 말하오. 남들이 못 본 각도를 짚어내오.',
    pisces: '말보다 분위기와 느낌으로 통하오. 이미지가 풍부하고 상상력이 말에 깃들오.'
  };
  var VEN_TEXT = {
    aries: '끌리면 바로 표현하는 직진형. 선물도 사랑도 시원시원한 쪽을 좋아하오.',
    taurus: '한번 마음에 들면 오래 가는 쪽. 맛과 촉감, 예쁜 물건을 가까이에 두면 마음이 놓이오.',
    gemini: '재미있는 이야기와 웃음이 잘 통하는 사람에게 끌리오. 사랑도 대화로 키우오.',
    cancer: '마음으로 품어 주는 사람에게 약하오. 오래 고요한 정이 사랑이라 여기오.',
    leo: '빛나는 사람, 자랑스러운 사람에게 끌리오. 사랑을 크게 표현하고 특별한 순간을 좋아하오.',
    virgo: '깔끔하고 다정한 디테일에 마음이 가오. 조용히 챙겨 주는 방식으로 사랑을 보이오.',
    libra: '분위기와 균형이 맞는 사람에게 끌리오. 우아한 것, 조화로운 것을 좋아하오.',
    scorpio: '한 사람에게 깊고 오래 박히오. 겉보다 속, 진심에 약하오.',
    sagittarius: '함께 세상을 구경 다니는 사랑을 꿈꾸오. 자유와 웃음을 주는 사람에게 끌리오.',
    capricorn: '믿음직하고 책임 있는 사람에게 마음이 가오. 사랑을 꾸준히 쌓는 쪽이오.',
    aquarius: '친구처럼 편하고 색다른 사람에게 끌리오. 틀에 박힌 연애보다 자유로운 사이를 좋아하오.',
    pisces: '분위기와 감정에 물드는 사랑을 하오. 다정하고 로맨틱한 순간에 약하오.'
  };
  var MARS_TEXT = {
    aries: '불붙으면 누구보다 빠르게 달리오. 시작이 곧 행동인 사람이오.',
    taurus: '화가 나도 쉽게 흔들리지 않고 꾸준히 밀고 나가오. 끝내는 쪽이 바로 그대요.',
    gemini: '손이 빠르고 시도가 많으오. 여러 일을 나눠 빨리 처리하는 데 강하오.',
    cancer: '지키고 싶은 사람과 자리를 위해 힘을 내오. 감정이 움직임의 연료가 되오.',
    leo: '자존심을 걸면 누구보다 뜨겁게 밀어붙이오. 무대 위에서 힘이 오르는 타입이오.',
    virgo: '정밀하게 계획을 세워 차근차근 해내오. 작은 일도 제대로 끝내는 힘이 있소.',
    libra: '힘을 쓰기 전에 균형과 명분을 살피오. 다만 미루다 때를 놓치지 않게 조심하시오.',
    scorpio: '한번 목표를 잡으면 물러서지 않으오. 조용히 끝까지 파고드는 집념이 강하오.',
    sagittarius: '먼 목표를 향해 기분 좋게 달려가오. 자유롭고 시원하게 움직일 때 힘이 솟소.',
    capricorn: '길게 보고 꾸준히 해내오. 힘을 아껴 두었다가 고비에서 쓰는 지혜가 있소.',
    aquarius: '새로운 방식으로 판을 흔드는 데 힘이 솟오. 모두가 함께 이득을 보는 일에 끌리오.',
    pisces: '부드럽게 흘러가듯 밀고 나가오. 직관이 시키는 대로 움직일 때 감이 잘 맞소.'
  };

  /* ============================================================
     SVG 출생 차트 원
     ============================================================ */
  var P_GLYPH = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂' };
  var P_COLOR = { sun: '#ffd66e', moon: '#cfe3ff', mercury: '#b9e3c6', venus: '#f4b6c2', mars: '#ef8a6a' };

  function wheelSvg(chart) {
    var cx = 170, cy = 170, R = 160, R2 = 126, R3 = 64, RP = 102;
    var ref = chart.asc ? chart.asc.lon : 0;
    function ang(lon) { return 180 + (lon - ref); }
    function pt(r, aDeg) {
      var a = aDeg * RAD;
      return { x: cx + r * Math.cos(a), y: cy - r * Math.sin(a) };
    }
    function poly(points) {
      return points.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ');
    }
    var out = '<svg class="astro-svg" viewBox="0 0 340 340" role="img" aria-label="' + esc(wheelAria(chart)) + '">';
    out += '<defs>' +
      '<radialGradient id="astroDisc" cx="50%" cy="42%" r="62%">' +
        '<stop offset="0%" stop-color="#22367a"/><stop offset="58%" stop-color="#101b46"/><stop offset="100%" stop-color="#070d26"/>' +
      '</radialGradient>' +
      '<radialGradient id="astroGlow" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="rgba(216,177,95,.30)"/><stop offset="100%" stop-color="rgba(216,177,95,0)"/>' +
      '</radialGradient>' +
      '</defs>';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="url(#astroDisc)"/>';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R - 2) + '" fill="none" stroke="url(#astroGlow)" stroke-width="14" opacity=".7"/>';

    // 별밤 배경 (결정론적 작은 별)
    var seed = (Math.round(ref * 100) * 7919 + 13) % 233280;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var s = 0; s < 26; s++) {
      var sr = 20 + rnd() * (R - 30), sa = rnd() * 360;
      var sp = pt(sr, sa);
      out += '<circle cx="' + sp.x.toFixed(1) + '" cy="' + sp.y.toFixed(1) + '" r="' + (0.5 + rnd() * 0.7).toFixed(2) + '" fill="#f5eedc" opacity="' + (0.25 + rnd() * 0.4).toFixed(2) + '"/>';
    }

    // 12별자리 링 (30° 씩)
    for (var i = 0; i < 12; i++) {
      var s0 = i * 30, s1 = s0 + 30;
      var em = elemMeta(SIGNS[i].el);
      var pts = [];
      var a0 = ang(s0), a1 = ang(s1);
      for (var k = 0; k <= 6; k++) pts.push(pt(R2, a0 + (a1 - a0) * k / 6));
      for (var k2 = 6; k2 >= 0; k2--) pts.push(pt(R, a0 + (a1 - a0) * k2 / 6));
      out += '<polygon points="' + poly(pts) + '" fill="' + em.color + '" fill-opacity="' + (i % 3 === 0 ? 0.30 : 0.18) + '" stroke="rgba(216,177,95,.55)" stroke-width="1"/>';
      var mid = pt((R + R2) / 2 + 1, ang(s0 + 15));
      out += '<text x="' + mid.x.toFixed(1) + '" y="' + mid.y.toFixed(1) + '" text-anchor="middle" dominant-baseline="central" font-size="21" fill="' + em.light + '" font-family="\'Segoe UI Symbol\',\'Apple Symbols\',\'Noto Sans Symbols2\',sans-serif">' + SIGNS[i].sym + '</text>';
      // 5° 눈금
      for (var d = 0; d < 30; d += 5) {
        var tl = (d === 0) ? 10 : 5;
        var p1 = pt(R2, ang(s0 + d)), p2 = pt(R2 - tl, ang(s0 + d));
        out += '<line x1="' + p1.x.toFixed(1) + '" y1="' + p1.y.toFixed(1) + '" x2="' + p2.x.toFixed(1) + '" y2="' + p2.y.toFixed(1) + '" stroke="rgba(216,177,95,.45)" stroke-width=".8"/>';
      }
    }
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#d8b15f" stroke-width="2"/>';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R2 + '" fill="none" stroke="rgba(216,177,95,.9)" stroke-width="1.4"/>';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R3 + '" fill="rgba(8,13,38,.55)" stroke="rgba(216,177,95,.55)" stroke-width="1.2"/>';

    // 행성 마커 — 겹치면 안쪽 고리로 번갈아 배치
    var bodies = [
      { key: 'sun', lon: chart.sun.lon }, { key: 'moon', lon: chart.moon.lon },
      { key: 'mercury', lon: chart.mercury.lon }, { key: 'venus', lon: chart.venus.lon }, { key: 'mars', lon: chart.mars.lon }
    ];
    bodies.sort(function (a, b) { return ang(a.lon) - ang(b.lon); });
    var levels = [RP, RP - 22, RP - 44];
    var placed = [];
    bodies.forEach(function (b) {
      var a = ang(b.lon);
      var lv = 0;
      for (var j = 0; j < placed.length; j++) {
        var da = Math.abs(norm180(a - placed[j].a));
        if (da < 12 && placed[j].lv === lv) { lv += 1; j = -1; }
      }
      if (lv > levels.length - 1) lv = levels.length - 1;
      placed.push({ a: a, lv: lv });
      var p = pt(levels[lv], a);
      var col = P_COLOR[b.key];
      // 중심에서 마커까지 짧은 선
      var lp = pt(R2 - 5, a);
      out += '<line x1="' + lp.x.toFixed(1) + '" y1="' + lp.y.toFixed(1) + '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="' + col + '" stroke-width=".9" opacity=".5"/>';
      out += '<g transform="translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ')">' +
        '<circle r="12" fill="#0b1434" stroke="' + col + '" stroke-width="1.6"/>' +
        '<text x="0" y="0.5" text-anchor="middle" dominant-baseline="central" font-size="14.5" fill="' + col + '" font-family="\'Segoe UI Symbol\',\'Apple Symbols\',\'Noto Sans Symbols2\',sans-serif">' + P_GLYPH[b.key] + '</text>' +
        '</g>';
    });

    // 상승궁 ASC — 왼쪽(9시) 선
    if (chart.asc) {
      var ap = pt(R, ang(chart.asc.lon));
      out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ap.x.toFixed(1) + '" y2="' + ap.y.toFixed(1) + '" stroke="#f0d48a" stroke-width="2" stroke-dasharray="5 4"/>';
      out += '<g transform="translate(' + (cx - R + 13) + ',' + cy + ')">' +
        '<rect x="-15" y="-10" width="30" height="20" rx="6" fill="#b93a2b" stroke="#f0d48a" stroke-width="1.2"/>' +
        '<text x="0" y="0.5" text-anchor="middle" dominant-baseline="central" font-size="10.5" font-weight="800" fill="#fbf5e6" font-family="sans-serif">ASC</text>' +
        '</g>';
    }

    // 중심 — 태양궁
    var sunSign = SIGNS[chart.sun.sign];
    var sunEm = elemMeta(sunSign.el);
    out += '<text x="' + cx + '" y="' + (cy - 10) + '" text-anchor="middle" dominant-baseline="central" font-size="24" fill="#ffd66e" font-family="\'Segoe UI Symbol\',\'Apple Symbols\',\'Noto Sans Symbols2\',sans-serif">' + P_GLYPH.sun + '</text>';
    out += '<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" dominant-baseline="central" font-size="12.5" font-weight="800" fill="' + sunEm.light + '" font-family="\'Noto Serif KR\',serif">' + esc(sunSign.ko) + '</text>';
    out += '</svg>';
    return out;
  }

  function wheelAria(chart) {
    var parts = ['태양 ' + SIGNS[chart.sun.sign].ko, '달 ' + SIGNS[chart.moon.sign].ko,
      '수성 ' + SIGNS[chart.mercury.sign].ko, '금성 ' + SIGNS[chart.venus.sign].ko, '화성 ' + SIGNS[chart.mars.sign].ko];
    if (chart.asc) parts.push('상승궁 ' + SIGNS[chart.asc.sign].ko);
    return '출생 차트 원 — ' + parts.join(', ');
  }

  /* ============================================================
     결과 HTML
     ============================================================ */
  var WEEK_KO = ['일', '월', '화', '수', '목', '금', '토'];
  function fmtDeg(b) {
    return SIGNS[b.sign].ko + ' ' + b.deg.toFixed(1) + '°';
  }
  function whenText(chart, city) {
    var inp = chart.input;
    var dow = new Date(Date.UTC(inp.y, inp.m - 1, inp.d)).getUTCDay();
    var s = inp.y + '년 ' + inp.m + '월 ' + inp.d + '일 (' + WEEK_KO[dow] + ')';
    if (inp.known) s += ' ' + (inp.hour < 10 ? '0' : '') + inp.hour + '시 ' + (inp.minute < 10 ? '0' : '') + inp.minute + '분';
    else s += ' · 시각 모름(정오 기준)';
    s += ' · ' + city.ko + ' (' + tzLabel(inp.tz + (inp.dst ? 1 : 0)) + (inp.dst ? ' · DST' : '') + ')';
    return s;
  }

  function coreCard(kind, label, sub, glyph, sign, text, extra) {
    var em = elemMeta(sign.el);
    return '<article class="astro-core__card astro-core__card--' + kind + ' reveal" style="--i:1;--el:' + em.color + '">' +
      '<span class="astro-core__ico" aria-hidden="true">' + glyph + '</span>' +
      '<div class="astro-core__body">' +
        '<p class="astro-core__label">' + esc(label) + ' <span>' + esc(sub) + '</span></p>' +
        '<h4 class="astro-core__name">' + esc(sign.ko) + ' <small>' + sign.deg.toFixed(1) + '° · ' + esc(sign.el) + '</small></h4>' +
        '<p class="astro-core__tag">' + esc(sign.tag) + '</p>' +
        '<p class="astro-core__text">' + esc(text) + '</p>' +
        (extra || '') +
      '</div>' +
    '</article>';
  }

  function planetCard(kind, ko, sub, glyph, body, text, i) {
    var sign = SIGNS[body.sign];
    var em = elemMeta(sign.el);
    return '<article class="astro-planet reveal" style="--i:' + i + ';--el:' + em.color + '">' +
      '<div class="astro-planet__head">' +
        '<span class="astro-planet__ico" aria-hidden="true">' + glyph + '</span>' +
        '<div class="astro-planet__title"><span class="astro-planet__ko">' + esc(ko) + ' <small>' + esc(sub) + '</small></span>' +
        '<b>' + esc(sign.ko) + ' <em>' + body.deg.toFixed(1) + '°</em></b></div>' +
        '<span class="astro-planet__sym" aria-hidden="true">' + sign.sym + '</span>' +
      '</div>' +
      '<p>' + esc(text) + '</p>' +
    '</article>';
  }

  function balanceHtml(chart) {
    var top = 0;
    chart.balance.forEach(function (b) { if (b.count > top) top = b.count; });
    var dom = chart.balance.filter(function (b) { return b.count === top; });
    var zero = chart.balance.filter(function (b) { return b.count === 0; });
    var bars = chart.balance.map(function (b) {
      return '<div class="astro-el" style="--el:' + b.color + '">' +
        '<span class="astro-el__name">' + esc(b.id) + ' <small>' + b.hanja + '</small></span>' +
        '<span class="astro-el__bar"><i style="width:' + Math.max(b.pct, b.count ? 6 : 0) + '%"></i></span>' +
        '<span class="astro-el__num">' + b.count + ' · ' + b.pct + '%</span>' +
      '</div>';
    }).join('');
    var domText;
    if (dom.length === 1) domText = dom[0].desc;
    else domText = dom.map(function (d) { return d.id; }).join('과 ') + '이 고루 많소. 어느 한쪽으로 치우치지 않은 균형 잡힌 차트요. ' +
      '동양 오행의 ' + dom.map(function (d) { return ({ '불': '화(火)', '흙': '토(土)', '공기': '목(木)', '물': '수(水)' })[d.id]; }).join('·') + ' 기운을 함께 견주어 볼 만하오.';
    var zeroText = zero.length ? '<p class="astro-el__zero">한편 ' + zero.map(function (z) { return z.id; }).join('·') + ' 기운은 비어 있소. 일상에서 그런 기운을 곁들여 보면 균형을 이루기 쉬우오.</p>' : '';
    return '<div class="astro-el__list">' + bars + '</div>' +
      '<p class="astro-el__line">' + esc(domText) + '</p>' + zeroText +
      '<p class="astro-el__note">태양·달·수성·금성·화성' + (chart.asc ? '과 상승궁' : '') + ' ' + chart.total + '개 천체의 별자리로 셈했소. 서양 4원소와 동양 5행은 서로 다른 틀이지만, 이렇게 견주어 보면 내 사주 오행과 어디가 닮았는지 비교하는 재미가 있소.</p>';
  }

  /* 결과값별 쿠팡 소품 키 — 4원소 중 가장 적은 원소 */
  function affEl(chart) {
    var b = chart.balance || [], min = null;
    for (var i = 0; i < b.length; i++) { if (!min || b[i].count < min.count) min = b[i]; }
    return min ? min.id : '불';
  }

  function buildResultHtml(chart, city) {
    var inp = chart.input;
    var sun = chart.sun, moon = chart.moon;
    var sunSign = SIGNS[sun.sign], moonSign = SIGNS[moon.sign];
    var coreHtml = '';
    coreHtml += coreCard('sun', '태양궁', '본성', P_GLYPH.sun, { ko: sunSign.ko, deg: sun.deg, el: sunSign.el, tag: sunSign.tag }, SUN_TEXT[sunSign.id]);
    var moonExtra = inp.known ? '' : '<p class="astro-core__warn">시각을 몰라 정오 기준으로 계산했소. 달은 하루에 12~13도를 움직이니, 출생 시각에 따라 달궁이 달라질 수 있소.</p>';
    coreHtml += coreCard('moon', '달궁', '감정 · 속마음', P_GLYPH.moon, { ko: moonSign.ko, deg: moon.deg, el: moonSign.el, tag: moonSign.tag }, MOON_TEXT[moonSign.id], moonExtra);
    if (chart.asc) {
      var ascSign = SIGNS[chart.asc.sign];
      coreHtml += coreCard('asc', '상승궁', '첫인상', 'ASC', { ko: ascSign.ko, deg: chart.asc.deg, el: ascSign.el, tag: ascSign.tag }, ASC_TEXT[ascSign.id]);
    } else {
      coreHtml += '<article class="astro-core__card astro-core__card--asc is-unknown reveal" style="--i:1">' +
        '<span class="astro-core__ico" aria-hidden="true">ASC</span>' +
        '<div class="astro-core__body">' +
          '<p class="astro-core__label">상승궁 <span>첫인상</span></p>' +
          '<h4 class="astro-core__name">시간 입력 시 계산</h4>' +
          '<p class="astro-core__text">상승궁은 태어난 시각과 출생지에 따라 달라지오. 시간을 알고 있다면 &lsquo;시간을 몰라요&rsquo;를 풀고 다시 넣어 보시오.</p>' +
        '</div>' +
      '</article>';
    }

    var planetsHtml =
      planetCard('mercury', '수성', '소통 · 생각', P_GLYPH.mercury, chart.mercury, MERC_TEXT[SIGNS[chart.mercury.sign].id], 3) +
      planetCard('venus', '금성', '사랑 · 취향', P_GLYPH.venus, chart.venus, VEN_TEXT[SIGNS[chart.venus.sign].id], 4) +
      planetCard('mars', '화성', '추진력 · 에너지', P_GLYPH.mars, chart.mars, MARS_TEXT[SIGNS[chart.mars.sign].id], 5);

    var html = '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper astro-paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">사주 한 장 · 서양 출생 차트</p>' +
          '<span class="result__theme">출생 차트</span>' +
          '<p class="astro-when">' + esc(whenText(chart, city)) + '</p>' +
        '</header>' +

        '<h3 class="sec-title reveal" style="--i:1">세 가지 핵심<small>三柱</small></h3>' +
        '<div class="astro-core">' + coreHtml + '</div>' +

        '<h3 class="sec-title reveal" style="--i:2">출생 차트 원<small>CHART</small></h3>' +
        '<div class="astro-wheel reveal" style="--i:2">' + wheelSvg(chart) + '</div>' +
        '<p class="astro-wheel__legend reveal" style="--i:2"><i style="--c:#ffd66e">☉ 태양</i><i style="--c:#cfe3ff">☽ 달</i><i style="--c:#b9e3c6">☿ 수성</i><i style="--c:#f4b6c2">♀ 금성</i><i style="--c:#ef8a6a">♂ 화성</i>' + (chart.asc ? '<i style="--c:#f0d48a">ASC 상승궁</i>' : '') + '</p>' +

        '<h3 class="sec-title reveal" style="--i:3">개인 행성 3종<small>PERSONAL</small></h3>' +
        '<div class="astro-planets">' + planetsHtml + '</div>' +

        '<h3 class="sec-title reveal" style="--i:4">4원소 균형<small>ELEMENTS</small></h3>' +
        '<div class="astro-elems reveal" style="--i:4">' + balanceHtml(chart) + '</div>' +
        (window.SAJU_AFF ? window.SAJU_AFF.html('astro', affEl(chart)) : '') +

        '<div class="result__actions reveal" style="--i:5">' +
          '<button class="btn btn--primary btn--sm" type="button" id="astro-btn-copy">결과 링크 복사</button>' +
          '<button class="btn btn--gold btn--sm" type="button" id="astro-btn-again">다시 입력</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:5">' +
          '<a class="btn btn--ghost btn--sm" href="index.html">홈으로</a>' +
        '</div>' +
        (window.SajuFunnel ? window.SajuFunnel.html('astro') : '') +
        '<p class="ny-disclaimer reveal" style="--i:6">이 풀이는 전통 점성술에 기반한 오락·참고용이오. 천문 위치는 간이 계산이라 실제 천체력과 1도 안팎 차이가 날 수 있고, 별자리 해석은 과학적 근거를 주장하지 않으며 의료·투자·법률 같은 중요한 결정의 근거가 아니오.</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
    return html;
  }

  /* ============================================================
     상태 · 화면
     ============================================================ */
  var state = { chart: null, city: null };

  function showResult(chart, city, opts) {
    opts = opts || {};
    state.chart = chart; state.city = city;
    var resSection = document.getElementById('astro-result-section');
    var resEl = document.getElementById('astro-result');
    var pickEl = document.getElementById('astro-pick');
    if (!resEl || !resSection) return;
    resEl.innerHTML = buildResultHtml(chart, city);
    if (pickEl) pickEl.hidden = true;
    resSection.hidden = false;
    document.body.classList.add('has-result');

    if (window.SajuMascot) {
      var ms = resEl.querySelectorAll('.mascot');
      for (var i = 0; i < ms.length; i++) window.SajuMascot.attach(ms[i]);
    }
    resEl.classList.remove('is-open');
    void resEl.offsetWidth;
    resEl.classList.add('is-open');

    var btnCopy = document.getElementById('astro-btn-copy');
    var btnAgain = document.getElementById('astro-btn-again');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      var url = buildShareUrl(chart, city);
      if (F.copyText) F.copyText(url).then(function () { if (F.toast) F.toast('결과 링크를 복사했어요!'); })
        .catch(function () { if (F.toast) F.toast('링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.'); });
    });
    if (btnAgain) btnAgain.addEventListener('click', function () {
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      resSection.hidden = true;
      resEl.innerHTML = '';
      if (pickEl) pickEl.hidden = false;
      document.body.classList.remove('has-result');
      try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {}
      var d = document.getElementById('astro-date');
      if (d) { try { d.focus({ preventScroll: true }); } catch (e) {} }
    });

    if (opts.scroll !== false) {
      setTimeout(function () {
        try {
          var y = resSection.getBoundingClientRect().top + window.scrollY - 62;
          window.scrollTo({ top: y > 0 ? y : 0, behavior: (F.reduceMotion && F.reduceMotion()) ? 'auto' : 'smooth' });
        } catch (e) {}
      }, 70);
    }
  }

  function buildShareUrl(chart, city) {
    var inp = chart.input;
    var p = new URLSearchParams();
    p.set('d', inp.y + '-' + (inp.m < 10 ? '0' : '') + inp.m + '-' + (inp.d < 10 ? '0' : '') + inp.d);
    if (inp.known) p.set('t', (inp.hour < 10 ? '0' : '') + inp.hour + ':' + (inp.minute < 10 ? '0' : '') + inp.minute);
    else p.set('u', '1');
    p.set('c', city.id);
    p.set('tz', String(inp.tz));
    if (inp.dst) p.set('dst', '1');
    return location.origin + location.pathname + '?' + p.toString();
  }

  /* ---------- 입력값 읽기 ---------- */
  function parseDateStr(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var dim = new Date(y, mo, 0).getDate();
    if (mo < 1 || mo > 12 || d < 1 || d > dim) return null;
    return { y: y, m: mo, d: d };
  }
  function parseTimeStr(s) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var h = +m[1], mi = +m[2];
    if (h < 0 || h > 23 || mi < 0 || mi > 59) return null;
    return { hour: h, minute: mi };
  }

  function readForm() {
    var dateEl = document.getElementById('astro-date');
    var timeEl = document.getElementById('astro-time');
    var unkEl = document.getElementById('astro-unknown');
    var cityEl = document.getElementById('astro-city');
    var tzEl = document.getElementById('astro-tz');
    var dstEl = document.getElementById('astro-dst');
    var helpEl = document.getElementById('astro-help');
    function err(msg) {
      if (helpEl) { helpEl.textContent = msg; helpEl.classList.add('is-error'); }
      if (F.toast) F.toast(msg);
    }
    var dt = parseDateStr(dateEl && dateEl.value);
    if (!dt || dt.y < 1900 || dt.y > 2100) { err('양력 생년월일을 먼저 골라 주시오.'); return null; }
    var known = !(unkEl && unkEl.checked);
    var tm = { hour: 12, minute: 0 };
    if (known) {
      tm = parseTimeStr(timeEl && timeEl.value);
      if (!tm) { err('태어난 시각을 골라 주시오. 모르면 ‘시간을 몰라요’를 눌러 주시오.'); return null; }
    }
    var city = cityById(cityEl && cityEl.value) || cityById('daegu');
    var tz = tzEl ? parseFloat(tzEl.value) : city.tz;
    if (!isFinite(tz)) tz = city.tz;
    if (helpEl) helpEl.classList.remove('is-error');
    return { y: dt.y, m: dt.m, d: dt.d, hour: tm.hour, minute: tm.minute, known: known,
             lat: city.lat, lng: city.lng, tz: tz, dst: !!(dstEl && dstEl.checked), city: city };
  }

  function submitForm() {
    var v = readForm();
    if (!v) return;
    var chart = computeChart(v);
    if (F.Bgm && F.Bgm.pluck) F.Bgm.pluck([523.25, 659.25, 783.99]);
    try {
      var inp = chart.input;
      var params = [];
      params.push('d=' + inp.y + '-' + (inp.m < 10 ? '0' : '') + inp.m + '-' + (inp.d < 10 ? '0' : '') + inp.d);
      if (inp.known) params.push('t=' + (inp.hour < 10 ? '0' : '') + inp.hour + ':' + (inp.minute < 10 ? '0' : '') + inp.minute);
      else params.push('u=1');
      params.push('c=' + v.city.id); params.push('tz=' + inp.tz);
      if (inp.dst) params.push('dst=1');
      history.replaceState(null, '', location.pathname + '?' + params.join('&'));
    } catch (e) {}
    showResult(chart, v.city, { scroll: true });
  }

  /* ---------- 폼 채우기 ---------- */
  function fillCities() {
    var sel = document.getElementById('astro-city');
    if (!sel || sel.options.length) return;
    var g1 = document.createElement('optgroup'); g1.label = '한국';
    var g2 = document.createElement('optgroup'); g2.label = '해외';
    CITIES.forEach(function (c) {
      var o = document.createElement('option');
      o.value = c.id; o.textContent = c.ko + ' (' + tzLabel(c.tz) + ')';
      (c.g === 'kr' ? g1 : g2).appendChild(o);
    });
    sel.appendChild(g1); sel.appendChild(g2);
    sel.value = 'daegu';
  }
  function tzOptions() {
    var list = [-10, -9, -8, -7, -6, -5, -4, -3.5, -3, -2, -1, 0, 1, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7, 8, 8.75, 9, 9.5, 10, 11, 12];
    return list;
  }
  function fillTz() {
    var sel = document.getElementById('astro-tz');
    if (!sel || sel.options.length) return;
    tzOptions().forEach(function (tz) {
      var o = document.createElement('option');
      o.value = String(tz); o.textContent = tzLabel(tz);
      sel.appendChild(o);
    });
    var c = cityById((document.getElementById('astro-city') || {}).value) || cityById('daegu');
    sel.value = String(c.tz);
  }

  function syncTimeDisabled() {
    var unk = document.getElementById('astro-unknown');
    var timeEl = document.getElementById('astro-time');
    if (!unk || !timeEl) return;
    timeEl.disabled = !!unk.checked;
    var row = timeEl.closest ? timeEl.closest('.astro-time-row') : null;
    if (row) row.classList.toggle('is-off', !!unk.checked);
  }

  function readQuery() {
    var out = {};
    try {
      var sp = new URLSearchParams(location.search);
      if (!sp.get('d')) return null;
      out.d = sp.get('d');
      out.t = sp.get('t');
      out.u = sp.get('u') === '1' || !sp.get('t');
      out.c = sp.get('c');
      out.tz = sp.get('tz');
      out.dst = sp.get('dst') === '1';
    } catch (e) { return null; }
    return out;
  }

  /* ---------- 초기화 ---------- */
  function init() {
    var root = document.getElementById('astro-main');
    if (!root) return;

    fillCities();
    fillTz();
    syncTimeDisabled();

    var cityEl = document.getElementById('astro-city');
    var tzEl = document.getElementById('astro-tz');
    var unkEl = document.getElementById('astro-unknown');
    if (cityEl && tzEl) {
      cityEl.addEventListener('change', function () {
        var c = cityById(cityEl.value);
        if (c) tzEl.value = String(c.tz);
      });
    }
    if (unkEl) unkEl.addEventListener('change', syncTimeDisabled);

    var form = document.getElementById('astro-form');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        submitForm();
      });
    }

    if (F.Bgm && F.Bgm.init) F.Bgm.init();
    function upd() { document.body.classList.toggle('is-scrolled', window.scrollY > 24); }
    window.addEventListener('scroll', upd, { passive: true });
    upd();

    // 주소에 차트가 있으면 바로 결과
    var q = readQuery();
    if (q) {
      var dt = parseDateStr(q.d);
      if (dt && dt.y >= 1900 && dt.y <= 2100) {
        var city = cityById(q.c) || cityById('daegu');
        var tz = q.tz !== null && q.tz !== '' && isFinite(parseFloat(q.tz)) ? parseFloat(q.tz) : city.tz;
        var tm = q.u ? { hour: 12, minute: 0 } : (parseTimeStr(q.t) || { hour: 12, minute: 0 });
        var known = !q.u && !!parseTimeStr(q.t);
        // 폼에도 채워 둔다
        var dEl = document.getElementById('astro-date');
        var tEl = document.getElementById('astro-time');
        var cEl = document.getElementById('astro-city');
        if (dEl) dEl.value = q.d;
        if (tEl && known) tEl.value = q.t;
        if (cEl) cEl.value = city.id;
        if (tzEl) tzEl.value = String(tz);
        if (unkEl) { unkEl.checked = !known; syncTimeDisabled(); }
        var dstEl = document.getElementById('astro-dst');
        if (dstEl) dstEl.checked = !!q.dst;
        var chart = computeChart({ y: dt.y, m: dt.m, d: dt.d, hour: tm.hour, minute: tm.minute, known: known,
          lat: city.lat, lng: city.lng, tz: tz, dst: !!q.dst });
        showResult(chart, city, { scroll: false });
        return;
      }
    }
  }

  window.SajuAstro = {
    SIGNS: SIGNS, ELEMENTS: ELEMENTS, CITIES: CITIES,
    computeChart: computeChart, wheelSvg: wheelSvg, signIndex: signIndex,
    sunLongitude: sunLongitude, moonLongitude: moonLongitude, planetLongitude: planetLongitude,
    ascendantLongitude: ascendantLongitude, gmstDeg: gmstDeg, jdFromUT: jdFromUT, meanObliquity: meanObliquity,
    buildResultHtml: buildResultHtml, showResult: showResult,
    getState: function () { return state; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();

/* 사주 한 장 — 별자리(zodiac.html) · 10년 대운(daeun.html) 공용 도우미
   · 풍악 BGM (audio/pungnyu.mp3, 기본 켜짐, localStorage 'saju-bgm' 유지) — newyear.js와 같은 방식
   · 아가씨 입모양 신호(markTalk), 토스트·복사, 날짜(Asia/Seoul), 결정론적 씨앗 난수
   · 순수 canvas 그리기 도우미: 밤하늘·보름달·산·한지 두루마리 패널·브랜드 푸터·카드 저장/공유
   서버 전송·쿠키·추적 없음. */
(function () {
  'use strict';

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
  function reduceMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function toast(msg) {
    var t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { t.classList.remove('is-show'); }, 2400);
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

  /* ---------- 오늘 날짜 (Asia/Seoul 기준, 기기 시간대와 무관) ---------- */
  var DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
  function kstToday(nowMs) {
    var t = (typeof nowMs === 'number') ? nowMs : Date.now();
    var k = new Date(t + 9 * 3600 * 1000); // UTC+9
    var y = k.getUTCFullYear(), m = k.getUTCMonth() + 1, d = k.getUTCDate(), dow = k.getUTCDay();
    return {
      y: y, m: m, d: d, dow: dow, weekday: DAY_KO[dow],
      dateStr: y + '-' + pad2(m) + '-' + pad2(d),
      label: y + '년 ' + m + '월 ' + d + '일 (' + DAY_KO[dow] + ')'
    };
  }

  /* ---------- 결정론적 씨앗 난수: 같은 글자 → 같은 열, 같은 결과 ---------- */
  function seedFrom(str) {
    var s = String(str || '');
    var h = 1779033703 ^ s.length;
    for (var i = 0; i < s.length; i++) {
      h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function makeRng(seed) {
    var s = (typeof seed === 'string' ? seedFrom(seed) : seed) >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ============================================================
     풍악 BGM — newyear.js와 같은 방식 (순수 HTMLAudioElement)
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
      if (audio.setAttribute) {
        audio.setAttribute('playsinline', '');
        audio.setAttribute('webkit-playsinline', '');
      }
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
      if (!silent) toast(on ? '풍악을 켰어요. 긴장이 감도는 풍악이 흘러요.' : '풍악을 껐어요.');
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
      btn.setAttribute('aria-label', on ? '풍악 끄기' : '풍악 켜기');
      var lb = btn.querySelector('.bgm-btn__label');
      if (lb) lb.textContent = on ? '풍악 끄기' : '풍악 켜기';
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

  /* 아가씨(달이) 입모양 신호 — mascot.js의 SajuVoice.talkUntil 연장 */
  function markTalk(text) {
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    var V = window.SajuVoice || (window.SajuVoice = { level: 0, speaking: false, muted: false, talkUntil: 0 });
    V.talkUntil = now + Math.max(1200, String(text || '').length * 42 + 500);
  }

  /* ============================================================
     canvas 그리기 도우미 (1080×1350)
     ============================================================ */
  var FONT_SERIF = '"Noto Serif KR", "AppleMyungjo", "NanumMyeongjo", "Nanum Myeongjo", "Batang", serif';
  var FONT_SANS = '"Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
  var SITE_HOST = 'sangwonjung19990913.github.io/saju-han-jang';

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

  /* 쪽빛 밤하늘 + 별 + 보름달(팔괘 궤도) + 겹겹 산 — 1080×1350 */
  function drawNightSky(g, W, H, opts) {
    opts = opts || {};
    var rand = makeRng(opts.seed || 20261221);
    var horizon = opts.horizon || 396;
    var sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0a143c');
    sky.addColorStop(0.42, '#132257');
    sky.addColorStop(1, '#070c24');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    for (var i = 0; i < 190; i++) {
      var sx = rand() * W, sy = rand() * (horizon + 40), sr = 0.7 + rand() * 2.1, sa = 0.22 + rand() * 0.65;
      g.fillStyle = 'rgba(228,236,255,' + sa.toFixed(2) + ')';
      g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    }
    // 별자리를 잇는 듯한 옅은 선 몇 가닥
    g.strokeStyle = 'rgba(216,177,95,0.16)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(90, 120); g.lineTo(210, 70); g.lineTo(318, 128); g.lineTo(430, 84);
    g.moveTo(650, 92); g.lineTo(770, 60); g.lineTo(900, 118); g.lineTo(990, 78);
    g.stroke();

    // 보름달 · 팔괘 궤도
    var mx = 540, my = opts.moonY || 176, mr = opts.moonR || 88;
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
    mountain(horizon - 36, 96, 0.6, '#2d4382', 0);
    mountain(horizon - 22, 74, 2.3, '#1c2d63', 1.1);
    mountain(horizon - 8, 52, 4.0, '#0e1842', 2.2);
    g.fillStyle = '#070c24';
    g.fillRect(0, horizon, W, H - horizon);
  }

  /* 한지 두루마리 패널 + 단청 띠 + 안쪽 테두리 (새 긴 두루마리 없음) */
  function drawHanjiPanel(g, px, py, pw, ph) {
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.55)';
    g.shadowBlur = 44; g.shadowOffsetY = 20;
    rr(g, px, py, pw, ph, 30);
    var pg = g.createLinearGradient(0, py, 0, py + ph);
    pg.addColorStop(0, '#f9f3e5'); pg.addColorStop(1, '#ece0c6');
    g.fillStyle = pg; g.fill();
    g.restore();

    g.save();
    rr(g, px, py, pw, ph, 30); g.clip();
    var stripe = ['#cf4b34', '#d8b15f', '#2f9587', '#2f4f9e'];
    for (var s = 0; s < 4; s++) {
      g.fillStyle = stripe[s];
      g.fillRect(px + (pw / 4) * s, py, pw / 4 + 1, 11);
    }
    g.restore();

    g.strokeStyle = 'rgba(140,108,52,0.34)'; g.lineWidth = 2;
    rr(g, px + 16, py + 16, pw - 32, ph - 32, 18); g.stroke();
  }

  /* 하단 브랜드 · 주소 · 안내 (1080×1350 기준 y 1284~1332) */
  function drawFooter(g, W, path) {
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
    g.font = '600 19px ' + FONT_SANS;
    g.fillText(fitText(g, SITE_HOST + path, 790), 1020, 1302);

    g.textAlign = 'center';
    g.fillStyle = 'rgba(245,238,220,0.62)';
    g.font = '500 20px ' + FONT_SANS;
    g.fillText('오락·참고용 · 의료·법률·투자 같은 중요한 결정의 근거가 아니에요', W / 2, 1331);
  }

  /* 카드 저장/공유 — newyear.js saveCard와 같은 흐름 (손가락 기기면 공유 시트, 아니면 다운로드) */
  function dateStamp() {
    var k = kstToday();
    return '' + k.y + pad2(k.m) + pad2(k.d);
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
  function saveCanvas(cv, filename, shareTitle, shareText, btn) {
    if (btn) btn.disabled = true;
    function handleBlob(blob) {
      if (btn) btn.disabled = false;
      if (!blob) { toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
      var file = null;
      var touch = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
      try { file = new File([blob], filename, { type: 'image/png' }); } catch (e) { file = null; }
      if (file && touch && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({ files: [file], title: shareTitle, text: shareText })
          .then(function () { toast('공유 창을 열었어요!'); })
          .catch(function (err) {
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

  window.Fortune = {
    $: $, esc: esc, pad2: pad2, parseDateStr: parseDateStr, reduceMotion: reduceMotion,
    toast: toast, copyText: copyText, kstToday: kstToday,
    seedFrom: seedFrom, makeRng: makeRng, pick: pick, shuffle: shuffle,
    Bgm: Bgm, markTalk: markTalk,
    FONT_SERIF: FONT_SERIF, FONT_SANS: FONT_SANS, SITE_HOST: SITE_HOST,
    rr: rr, fitText: fitText, wrapLines: wrapLines,
    drawNightSky: drawNightSky, drawHanjiPanel: drawHanjiPanel, drawFooter: drawFooter,
    dateStamp: dateStamp, saveCanvas: saveCanvas
  };
})();

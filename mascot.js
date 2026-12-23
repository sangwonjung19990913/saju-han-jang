/* 사주 한 장 — 인물 마스코트 (일러스트 프레임: 기본 / 입 다문 / 눈 감은)
   · 프레임을 겹쳐 두고, 말하는 동안(기본 ↔ 입 다문) 입을 여닫고 가끔 눈을 깜빡인다.
   · window.SajuVoice.talkUntil (app.js의 markTalk) 이 지금보다 미래면 '말하는 중'.
   · window 이벤트 'mascot-greet' 이 오면 잠깐 인사 모션 (CSS .is-greet).
   · prefers-reduced-motion 이면 프레임을 바꾸지 않는다 (CSS 모션도 끔).
   · 테마 페이지: SajuMascot.create({ className, theme:'building' }) 또는
     <div class="mascot" data-mascot-theme="building"> / SajuMascot.setTheme(el, 'building').
     테마 프레임은 img/mascot/themes/{key}.webp · {key}-closed.webp (+ health는 -blink.webp).
     테마가 없으면 기존 공용 아가씨(img/mascot/base|closed|blink)로 폴백한다.
   · 정적 마크업 <div class="mascot"> 는 페이지가 그려지면 자동으로 붙고,
     대화 말풍선 옆 아바타처럼 나중에 만드는 것은 SajuMascot.create() 로 만든다. */
(function () {
  'use strict';

  var FALLBACK_ASPECT = 0.5478;
  // 테마 인물 프레임 — aspect = 넓이/높이 (img/mascot/themes/*.webp 실제 크기 기준)
  var THEMES = {
    building: { aspect: 0.4558 },
    coin:     { aspect: 0.6365 },
    inyeon:   { aspect: 0.6538 },
    quit:     { aspect: 0.4942 },
    health:   { aspect: 0.7288, blink: true },
    fire:     { aspect: 0.5654 }
  };
  var instances = [];
  var loopRunning = false;

  function reduceMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function nowMs() {
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }
  function themeConf(key) {
    if (key && THEMES.hasOwnProperty(String(key))) {
      var k = String(key);
      return { key: k, prefix: k, dir: 'img/mascot/themes/', blink: !!THEMES[k].blink, aspect: THEMES[k].aspect || FALLBACK_ASPECT };
    }
    return { key: null, prefix: '', dir: 'img/mascot/', blink: true, aspect: FALLBACK_ASPECT };
  }
  function frameHtml(conf, key) {
    var stem = conf.dir === 'img/mascot/themes/'
      ? conf.prefix + (key === 'base' ? '' : '-' + key)
      : key;
    return '<span class="mascot__frame mascot__frame--' + key + '">' +
      '<picture>' +
        '<source type="image/webp" srcset="' + conf.dir + stem + '.webp' + (conf.key ? '' : '?v=20261223m3') + '">' +
        '<img src="' + conf.dir + stem + '.png' + (conf.key ? '' : '?v=20261223m3') + '" alt="" draggable="false" decoding="async">' +
      '</picture>' +
    '</span>';
  }
  function fillFrames(el, conf) {
    var keys = conf.blink ? ['base', 'closed', 'blink'] : ['base', 'closed'];
    var html = '';
    for (var i = 0; i < keys.length; i++) html += frameHtml(conf, keys[i]);
    el.innerHTML = '<span class="mascot__inner">' + html + '</span>';
    if (conf.key) el.setAttribute('data-mascot-theme', conf.key);
    else el.removeAttribute('data-mascot-theme');
    el.style.setProperty('--mar', String(conf.aspect));
    el.classList.remove('is-closed');
    el.classList.remove('is-blink');
  }
  function elTheme(el) {
    if (!el) return null;
    var t = el.getAttribute('data-mascot-theme');
    if (!t && document.body) t = document.body.getAttribute('data-theme');
    return t || null;
  }

  function attach(el, themeKey) {
    if (!el) return null;
    var conf = themeConf(themeKey || elTheme(el));
    if (el.__sajuMascot) {
      var cur = el.__sajuMascot;
      if (cur.conf.key !== conf.key) {
        cur.conf = conf;
        cur.closed = false; cur.blink = false;
        fillFrames(el, conf);
      }
      return cur;
    }
    if (!el.querySelector('.mascot__inner')) fillFrames(el, conf);
    else {
      if (conf.key) el.setAttribute('data-mascot-theme', conf.key);
      el.style.setProperty('--mar', String(conf.aspect));
    }
    if (!el.hasAttribute('aria-hidden')) el.setAttribute('aria-hidden', 'true');
    var inst = {
      el: el,
      conf: conf,
      closed: false,
      blink: false,
      nextLip: 0,
      nextBlink: nowMs() + 1600 + Math.random() * 2400,
      blinkUntil: 0
    };
    el.__sajuMascot = inst;
    instances.push(inst);
    if (!loopRunning) {
      loopRunning = true;
      window.requestAnimationFrame(tick);
    }
    return inst;
  }

  function create(opts) {
    opts = opts || {};
    var el = document.createElement('span');
    el.className = 'mascot' + (opts.className ? ' ' + opts.className : '');
    el.setAttribute('aria-hidden', 'true');
    attach(el, opts.theme);
    return el;
  }

  // 이미 붙은 마스코트의 인물을 바꾼다 (없으면 새로 붙인다)
  function setTheme(el, themeKey) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (!el) return null;
    var conf = themeConf(themeKey);
    var inst = el.__sajuMascot || attach(el, themeKey);
    if (inst && inst.conf.key !== conf.key) {
      inst.conf = conf;
      inst.closed = false; inst.blink = false;
      fillFrames(el, conf);
    }
    return inst;
  }

  function tick() {
    if (!instances.length) { loopRunning = false; return; }
    window.requestAnimationFrame(tick);
    var t = nowMs();
    var V = window.SajuVoice;
    var reduce = reduceMotion();
    for (var i = 0; i < instances.length; i++) {
      var s = instances[i];
      if (reduce) {
        if (s.closed) { s.closed = false; s.el.classList.remove('is-closed'); }
        if (s.blink) { s.blink = false; s.el.classList.remove('is-blink'); }
        continue;
      }
      // 립싱크: 말하는 동안 입을 100~180ms 간격으로 여닫는다
      var talking = !!(V && t < (V.talkUntil || 0));
      if (talking) {
        if (t >= s.nextLip) {
          s.closed = !s.closed;
          if (s.closed) s.el.classList.add('is-closed');
          else s.el.classList.remove('is-closed');
          s.nextLip = t + (s.closed ? 105 : 95) + Math.random() * 75;
        }
      } else if (s.closed) {
        s.closed = false;
        s.el.classList.remove('is-closed');
      }
      // 눈 깜빡임: 3~6초마다 약 130ms (깜빡임 프레임이 있는 테마만)
      if (!s.conf.blink) {
        if (s.blink) { s.blink = false; s.el.classList.remove('is-blink'); }
        continue;
      }
      if (s.blink) {
        if (t >= s.blinkUntil) {
          s.blink = false;
          s.el.classList.remove('is-blink');
          s.nextBlink = t + 3000 + Math.random() * 3000;
        }
      } else if (t >= s.nextBlink) {
        s.blink = true;
        s.blinkUntil = t + 130;
        s.el.classList.add('is-blink');
      }
    }
  }

  // 인사 모션: 잠깐 고개를 갸웃하며 손을 흔드는 느낌
  window.addEventListener('mascot-greet', function () {
    if (reduceMotion()) return;
    for (var i = 0; i < instances.length; i++) {
      var el = instances[i].el;
      if (el.classList.contains('mascot--micro')) continue;
      if (el.__greetTimer) { clearTimeout(el.__greetTimer); el.classList.remove('is-greet'); }
      void el.offsetWidth;
      el.classList.add('is-greet');
      el.__greetTimer = setTimeout(function (target) {
        return function () { target.classList.remove('is-greet'); target.__greetTimer = 0; };
      }(el), 1150);
    }
  });

  function autoAttach() {
    var els = document.querySelectorAll('.mascot');
    for (var i = 0; i < els.length; i++) attach(els[i]);
  }

  window.SajuMascot = {
    attach: attach,
    create: create,
    setTheme: setTheme,
    themes: THEMES,
    greet: function () {
      try { window.dispatchEvent(new CustomEvent('mascot-greet')); } catch (e) {}
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoAttach);
  else autoAttach();
})();

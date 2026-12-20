/* 사주 한 장 — 조선 아가씨 마스코트 (일러스트 3프레임: 기본 / 입 다문 / 눈 감은)
   · 세 그림을 겹쳐 두고, 말하는 동안(기본 ↔ 입 다문) 입을 여닫고 가끔 눈을 깜빡인다.
   · window.SajuVoice.talkUntil (app.js의 markTalk) 이 지금보다 미래면 '말하는 중'.
   · window 이벤트 'mascot-greet' 이 오면 잠깐 인사 모션 (CSS .is-greet).
   · prefers-reduced-motion 이면 프레임을 바꾸지 않는다 (CSS 모션도 끔).
   · 정적 마크업 <div class="mascot"> 는 페이지가 그려지면 자동으로 붙고,
     대화 말풍선 옆 아바타처럼 나중에 만드는 것은 SajuMascot.create() 로 만든다. */
(function () {
  'use strict';

  var KEYS = ['base', 'closed', 'blink'];
  var BASE = 'img/mascot/';
  var instances = [];
  var loopRunning = false;

  function reduceMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function nowMs() {
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }
  function frameHtml(key) {
    return '<span class="mascot__frame mascot__frame--' + key + '">' +
      '<picture>' +
        '<source type="image/webp" srcset="' + BASE + key + '.webp">' +
        '<img src="' + BASE + key + '.png" alt="" draggable="false" decoding="async">' +
      '</picture>' +
    '</span>';
  }
  function innerHtml() {
    return '<span class="mascot__inner">' + KEYS.map(frameHtml).join('') + '</span>';
  }

  function attach(el) {
    if (!el) return null;
    if (el.__sajuMascot) return el.__sajuMascot;
    if (!el.querySelector('.mascot__inner')) el.innerHTML = innerHtml();
    var inst = {
      el: el,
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
    attach(el);
    return el;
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
      // 눈 깜빡임: 3~6초마다 약 130ms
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
    greet: function () {
      try { window.dispatchEvent(new CustomEvent('mascot-greet')); } catch (e) {}
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoAttach);
  else autoAttach();
})();

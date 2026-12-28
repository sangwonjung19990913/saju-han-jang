/* 사주 한 장 — 풍악 토글(#bgm-btn)이 주요 버튼·카드를 가리지 않게 자동으로 비켜 숨긴다.
 *
 *  - 우하단(홈은 좌하단) 고정 배지가 화면에 보이는 버튼·입력·카드
 *    (.btn, a[href], button, input, select, textarea, .tcard, .ny-card,
 *     .pdfp__tier, .pdfp__thumb, .ny-cta-box …)와 겹치면 .is-tucked로 몸을 숨기고,
 *    겹치지 않게 되면 다시 나타난다.
 *  - 배지는 position: fixed + opacity만 바꾸므로 숨은 상태에서도 자리(rect)가 그대로라
 *    겹침 판정을 계속할 수 있다.
 *  - 말풍선(.bgm-btn__hint)만 겹치면 말풍선만 숨긴다(.is-hint-off).
 */
(function () {
  'use strict';
  var SEL = 'a[href], button, input, select, textarea, label.chip, [role="button"], .btn, .tcard, .ny-card, .pdfp__tier, .pdfp__thumb, .ny-cta-box';
  var btn = null, raf = 0;

  function overlaps(a, b) {
    return a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;
  }
  function isShown(el) {
    if (!el || el.hidden) return false;
    if (!el.getClientRects().length) return false;
    var cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    return true;
  }
  function hitsAny(target, rects) {
    if (!target) return false;
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (r.bottom < target.top || r.top > target.bottom || r.right < target.left || r.left > target.right) continue;
      if (overlaps(target, r)) return true;
    }
    return false;
  }
  function check() {
    raf = 0;
    if (!btn || !document.body.contains(btn)) return;
    if (!btn.getClientRects().length) return; // display:none 인 페이지 등
    var br = btn.getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;
    var nodes = document.querySelectorAll(SEL);
    var rects = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el === btn || btn.contains(el)) continue;
      if (el.classList && el.classList.contains('skip-link')) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 0.5 || r.height < 0.5) continue;
      if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
      if (!isShown(el)) continue;
      rects.push(r);
    }
    var hitBtn = hitsAny(br, rects);
    btn.classList.toggle('is-tucked', hitBtn);
    if (hitBtn) {
      if (btn.getAttribute('aria-hidden') !== 'true') btn.setAttribute('aria-hidden', 'true');
      if (btn.tabIndex !== -1) btn.tabIndex = -1;
      btn.classList.remove('is-hint-off');
      return;
    }
    if (btn.hasAttribute('aria-hidden')) btn.removeAttribute('aria-hidden');
    if (btn.tabIndex === -1) btn.tabIndex = 0;
    var hint = btn.querySelector('.bgm-btn__hint');
    var hintHit = false;
    // 말풍선은 .is-hint-off 로 visibility만 감추므로(rect 유지) 겹침을 계속 안정적으로 판정할 수 있다
    if (hint && !hint.hidden && hint.getClientRects().length) {
      var hcs = window.getComputedStyle(hint);
      if (hcs.display !== 'none') hintHit = hitsAny(hint.getBoundingClientRect(), rects);
    }
    btn.classList.toggle('is-hint-off', hintHit);
  }
  function schedule() {
    if (raf) return;
    raf = window.requestAnimationFrame ? window.requestAnimationFrame(check) : setTimeout(check, 16);
  }
  function init() {
    btn = document.getElementById('bgm-btn');
    if (!btn) return;
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('orientationchange', schedule);
    window.addEventListener('load', function () { schedule(); setTimeout(schedule, 600); });
    document.addEventListener('saju:langchange', function () { schedule(); setTimeout(schedule, 250); });
    document.addEventListener('click', function () { setTimeout(schedule, 60); }, true);
    document.addEventListener('keydown', function () { setTimeout(schedule, 60); }, true);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(schedule).catch(function () {});
    }
    // 늦게 그려지는 이미지·결과 화면까지 놓치지 않도록 가끔 다시 본다
    setInterval(function () { if (!document.hidden) schedule(); }, 900);
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

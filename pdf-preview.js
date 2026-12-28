/* 사주 한 장 — 18쪽 심층 사주 리포트 PDF 미리보기 라이트박스 (newyear.html #pdf-preview)
 * - 갤러리 썸네일 탭 → 크게 보기 모달
 * - 닫기: ESC · 배경 클릭 · 닫기 버튼 / 이동: 좌우 버튼 · ArrowLeft/Right
 * - 「3,900원 신년사주 결제 준비 안내」 버튼은 기존 ny-paywall-modal 을 연다
 *   (기존 잠금 버튼 #ny-paywall-cta 의 GA4 paywall_cta_click 은 건드리지 않는다)
 */
(function () {
  'use strict';

  var items = [];
  var idx = 0;
  var modal = null, img = null, cap = null, count = null, closeBtn = null;
  var lastFocus = null;

  function $(id) { return document.getElementById(id); }

  function captionOf(i) {
    var b = items[i];
    if (!b) return '';
    var c = b.querySelector('.pdfp__cap');
    return c ? c.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function setCaption() {
    if (!cap) return;
    cap.textContent = captionOf(idx);
    if (count) count.textContent = (idx + 1) + ' / ' + items.length;
    var b = items[idx];
    if (img && b) {
      var t = b.querySelector('img');
      if (t) img.alt = t.alt || '';
    }
  }

  function show(i) {
    if (!items.length) return;
    idx = (i + items.length) % items.length;
    var b = items[idx];
    var full = b.getAttribute('data-pdfp-full');
    var t = b.querySelector('img');
    if (!full && t) full = t.currentSrc || t.src;
    if (img && full) img.src = full;
    setCaption();
  }

  function open(i) {
    if (!modal) return;
    lastFocus = document.activeElement;
    show(i);
    modal.hidden = false;
    document.body.classList.add('pdfp-modal-open');
    if (closeBtn) setTimeout(function () { try { closeBtn.focus(); } catch (e) {} }, 30);
    try {
      if (typeof window.gtag === 'function') window.gtag('event', 'pdf_preview_open', { page: idx + 1 });
    } catch (e) {}
  }

  function close() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('pdfp-modal-open');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  function openPaywall() {
    var m = $('ny-paywall-modal');
    if (!m) return;
    m.hidden = false;
    document.body.classList.add('ny-modal-open');
    var cb = $('ny-paywall-close');
    if (cb) setTimeout(function () { try { cb.focus(); } catch (e) {} }, 30);
    try {
      if (typeof window.gtag === 'function') window.gtag('event', 'pdf_preview_paywall_click', { product: 'newyear_2027_full', price: 3900 });
    } catch (e) {}
  }

  function init() {
    var gallery = $('pdfp-gallery');
    modal = $('pdfp-modal');
    if (!gallery || !modal) return;
    items = Array.prototype.slice.call(gallery.querySelectorAll('.pdfp__thumb'));
    img = modal.querySelector('.pdfp-modal__img');
    cap = modal.querySelector('.pdfp-modal__cap');
    count = modal.querySelector('.pdfp-modal__count');
    closeBtn = modal.querySelector('.pdfp-modal__close');

    gallery.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('.pdfp__thumb') : null;
      if (!b) return;
      var i = items.indexOf(b);
      if (i >= 0) open(i);
    });

    modal.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-pdfp-close]')) { close(); return; }
      if (t.closest('[data-pdfp-prev]')) { show(idx - 1); return; }
      if (t.closest('[data-pdfp-next]')) { show(idx + 1); return; }
    });

    document.addEventListener('keydown', function (ev) {
      if (!modal.hidden) {
        if (ev.key === 'Escape' || ev.key === 'Esc') { close(); return; }
        if (ev.key === 'ArrowLeft') { show(idx - 1); return; }
        if (ev.key === 'ArrowRight') { show(idx + 1); return; }
        if (ev.key === 'Tab') {
          // 모달 안에 보이는 버튼 사이에서만 포커스가 돌게 한다
          var focusables = [closeBtn, modal.querySelector('[data-pdfp-prev]'), modal.querySelector('[data-pdfp-next]')].filter(Boolean);
          if (focusables.length) {
            var at = focusables.indexOf(document.activeElement);
            if (at === -1) { ev.preventDefault(); focusables[0].focus(); }
            else if (!ev.shiftKey && at === focusables.length - 1) { ev.preventDefault(); focusables[0].focus(); }
            else if (ev.shiftKey && at === 0) { ev.preventDefault(); focusables[focusables.length - 1].focus(); }
          }
          return;
        }
      }
    });

    document.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-pdfp-paywall]') : null;
      if (!t) return;
      ev.preventDefault();
      openPaywall();
    });

    window.addEventListener('saju:langchange', function () {
      if (modal && !modal.hidden) setCaption();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

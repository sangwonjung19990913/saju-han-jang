/* 사주 한 장 — 의견 보내기: 폼 주소 복사 */
(function () {
  'use strict';
  var btn = document.getElementById('fb-copy');
  var toastEl = document.getElementById('toast');
  if (!btn) return;
  var timer = null;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(timer);
    timer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2400);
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

  btn.addEventListener('click', function () {
    var target = document.getElementById(btn.getAttribute('data-copy-target') || 'fb-form-url');
    var url = target ? target.textContent.trim() : '';
    if (!url) return;
    copyText(url).then(function () {
      btn.textContent = '복사했어요!';
      btn.classList.add('is-copied');
      toast('폼 주소를 복사했어요. 브라우저 주소창에 붙여 넣어 보세요.');
      clearTimeout(btn._timer);
      btn._timer = setTimeout(function () {
        btn.textContent = '주소 복사';
        btn.classList.remove('is-copied');
      }, 2200);
    }).catch(function () {
      if (window.getSelection && target) {
        var range = document.createRange();
        range.selectNodeContents(target);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      toast('주소를 선택했어요. 길게 눌러 복사해 주세요.');
    });
  });
})();

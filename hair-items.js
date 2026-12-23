/* 사주 한 장 — 머리 한 장 「오늘의 머리 연출 아이템」 (쿠팡 파트너스 제휴 블록)
 *
 * - 실제 사진 업로드로 결과가 나왔을 때만 보여 준다(예시로 보기 4형 탭·랜딩에는 표시하지 않음).
 *   호출은 hair.js 의 buildResultHtml() 이 `!res.demo && window.SAJU_HAIR_ITEMS` 일 때만 한다.
 * - 추천 머리 3 · 피하면 좋을 머리 다음, 측정 방법 앞에 붙는다.
 * - 모든 링크는 쿠팡 파트너스 단축 링크에 subId=hair 를 붙인 주소다.
 * - 대가성 문구 필수(쿠팡 파트너스 공식 권장 문장): "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."
 * - 효능·"운이 좋아진다" 같은 단정 표현은 쓰지 않는다. 머리 연출을 돕는 실용 소품으로만 안내.
 * - 클릭 시 GA4 비식별 이벤트(hair_item_click: item_id, face_shape)만 보낸다 — 사진·얼굴 지표는 보내지 않는다.
 */
(function () {
  'use strict';

  var DISCLOSURE = '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

  var ITEMS = [
    {
      id: 'volume_brush',
      tag: '정수리·앞머리 볼륨',
      name: '글로스앤글로우 볼륨팍팍 뿌리볼륨 롤브러쉬 1호 11파이',
      price: '6,900원대',
      ship: '로켓배송',
      desc: '뿌리에 꽂아 드라이 열을 주기 좋은 11파이 롤브러쉬. 정수리와 앞머리, 가르마 볼륨을 세우는 데 쓰는 빗이오.',
      url: 'https://link.coupang.com/a/jIcE8C40Yu?subId=hair'
    },
    {
      id: 'hair_serum',
      tag: '결·윤기 정리',
      name: '미쟝센 퍼펙트 오리지널 헤어 세럼 80ml',
      price: '8,570원',
      ship: '로켓배송',
      desc: '가볍게 발라 머릿결을 정리하는 헤어 세럼. 옆볼륨 웨이브와 시스루뱅 끝을 차분히 묶어 주오.',
      url: 'https://link.coupang.com/a/jIcAB4dnjw?subId=hair'
    },
    {
      id: 'hair_spray',
      tag: '볼륨·앞머리 고정',
      name: '제이숲 피토콜라겐 힐링픽서 헤어스프레이 200ml',
      price: '13,500원',
      ship: '로켓배송',
      desc: '세운 볼륨과 앞머리를 잡아 두는 픽서 스프레이. 가볍게 뿌려 오늘 머리를 마무리하기 좋소.',
      url: 'https://link.coupang.com/a/jIcL5tq4MC?subId=hair'
    }
  ];

  /* 다국어(i18n.js + i18n-hair.js) — 없으면 한국어 원문 */
  function tr(key, fallback, vars) {
    if (window.SajuI18n && typeof window.SajuI18n.t === 'function') {
      return window.SajuI18n.t('hr.' + key, vars, fallback);
    }
    return fallback;
  }
  function curLang() {
    return (window.SajuI18n && window.SajuI18n.getLang) ? window.SajuI18n.getLang() : 'ko';
  }

  /* 가격 표기: 한국어 "6,900원대 / 8,570원" → ₩6,900+ / 6,900ウォン〜 / 6,900 韩元起 */
  function priceL(p) {
    var lang = curLang();
    if (lang === 'ko') return p;
    var plus = /원대/.test(p);
    var num = p.replace(/원대?/, '');
    if (lang === 'en') return '₩' + num + (plus ? '+' : '');
    if (lang === 'ja') return num + 'ウォン' + (plus ? '〜' : '');
    return num + ' 韩元' + (plus ? '起' : '');
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function html(shapeKey) {
    var shape = shapeKey || 'oval';
    var itemsHtml = ITEMS.map(function (it) {
      var tag = tr('items.' + it.id + '.tag', it.tag);
      var name = tr('items.' + it.id + '.name', it.name);
      var desc = tr('items.' + it.id + '.desc', it.desc);
      return '<li class="hair-item">' +
        '<p class="hair-item__tag">' + esc(tag) + '</p>' +
        '<h4 class="hair-item__name">' + esc(name) + '</h4>' +
        '<p class="hair-item__meta"><b>' + esc(priceL(it.price)) + '</b> · ' + esc(tr('items.ship', it.ship)) + '</p>' +
        '<p class="hair-item__desc">' + esc(desc) + '</p>' +
        '<a class="hair-item__btn" href="' + esc(it.url) + '" target="_blank" rel="sponsored noopener noreferrer" data-item-id="' + esc(it.id) + '" data-face-shape="' + esc(shape) + '">' + esc(tr('items.btn', '쿠팡에서 보기 →')) + '</a>' +
      '</li>';
    }).join('');

    return '<section class="hair-items reveal" style="--i:8" aria-label="' + esc(tr('items.aria', '오늘의 머리 연출 아이템 (광고)')) + '">' +
      '<p class="hair-items__ad">' + esc(tr('items.ad', '[광고] · 쿠팡 파트너스')) + '</p>' +
      '<h3 class="hair-items__title">' + esc(tr('items.title', '오늘의 머리 연출 아이템')) + '</h3>' +
      '<p class="hair-items__lead">' + esc(tr('items.lead', '추천한 머리를 연출할 때 함께 쓰기 좋은 실용 소품 세 가지요. 가격·재고는 바뀔 수 있소.')) + '</p>' +
      '<ul class="hair-items__list">' + itemsHtml + '</ul>' +
      '<p class="hair-items__note">' + esc(tr('items.note', '가격·재고는 2026년 12월 23일 기준이며 바뀔 수 있어요. 소품은 연출을 돕는 선택지일 뿐, 특정 효과를 보장하지는 않아요.')) + '</p>' +
      '<p class="hair-items__disc">' + esc(tr('items.disc', DISCLOSURE)) + '</p>' +
    '</section>';
  }

  /* 클릭 추적: 이벤트 위임 한 번만 등록. 비식별 값(아이템 id · 얼굴형)만 보낸다. */
  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      var a = null;
      while (t && t !== document) {
        if (t.nodeType === 1 && t.classList && t.classList.contains('hair-item__btn')) { a = t; break; }
        t = t.parentNode;
      }
      if (!a) return;
      try {
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'hair_item_click', {
            item_id: a.getAttribute('data-item-id') || '',
            face_shape: a.getAttribute('data-face-shape') || ''
          });
        }
      } catch (e) {}
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

  window.SAJU_HAIR_ITEMS = { html: html, items: ITEMS, bind: bind };
})();

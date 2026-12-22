/* 사주 한 장 — 부족한 오행별 개운 소품 (쿠팡 파트너스 제휴 블록)
 *
 * - 결과 화면의 오행 균형(.wx-list / .ohaeng__missing) 바로 아래에 붙는다.
 * - 대상 오행: res.missing[0] → 없으면 res.weak[0] → 그래도 없으면 '목'.
 * - 모든 링크는 쿠팡 파트너스 단축 링크에 subId=saju 를 붙인 주소다.
 * - 대가성 문구 필수: "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."
 * - 효능·"운이 무조건 좋아진다" 같은 단정 표현은 쓰지 않는다. 분위기·생활 공감 소품으로만 안내.
 * - 클릭 시 GA4 비식별 이벤트(lucky_item_click)만 보낸다 — 이름·생년월일 등은 보내지 않는다.
 */
(function () {
  'use strict';

  var DISCLOSURE = '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

  var ITEMS = {
    목: {
      hanja: '木',
      lead: '비어 있는 기운을 일상의 작은 물건으로 살짝 채워 두는 것도 괜찮소.',
      name: '헤트라스 오브제 디퓨저 선물세트, 편백, 200ml × 4개',
      price: '22,300원대',
      ship: '로켓배송',
      desc: '편백 향을 담은 오브제 디퓨저 200ml 네 개. 방 한쪽에 두고 나무 향의 공기를 채워 보시오.',
      img: 'img/lucky/mok.webp',
      alt: '헤트라스 오브제 디퓨저 선물세트 편백 200ml 네 개',
      url: 'https://link.coupang.com/a/jG2oPgzeqy?subId=saju'
    },
    화: {
      hanja: '火',
      lead: '방 안에 은은한 불빛 하나 더해 두면, 저녁의 공기가 조금 다르게 느껴질 것이오.',
      name: 'SUNJIN 감성 달 무드등 + 리모컨',
      price: '12,900원대',
      ship: '로켓배송',
      desc: '둥근 달 모양에서 은은한 빛이 퍼지는 무드등. 늦은 밤 방을 작은 달빛처럼 데워 주오.',
      img: 'img/lucky/hwa.webp',
      alt: '달 모양 감성 무드등과 리모컨',
      url: 'https://link.coupang.com/a/jG11wZZAei?subId=saju'
    },
    토: {
      hanja: '土',
      lead: '손에 닿는 그릇 하나가 하루의 속도를 조금 늦춰 주기도 하오.',
      name: '쓰임 데일리 빅 머그컵 525ml, 브라운레드',
      price: '10,900원',
      ship: '로켓배송',
      desc: '흙으로 빚은 도자기 머그컵. 따뜻한 차 한 잔을 오래 붙들고 있기 좋은 넉넉한 크기요.',
      img: 'img/lucky/to.webp',
      alt: '브라운레드 빅 도자기 머그컵',
      url: 'https://link.coupang.com/a/jG13r3tEBg?subId=saju'
    },
    금: {
      hanja: '金',
      lead: '작은 물건들을 가지런히 내려놓을 자리 하나, 마음의 정리도 거기서 시작되오.',
      name: '대한 타원형 메탈 트레이 4p',
      price: '12,300원',
      ship: '로켓배송',
      desc: '매끈한 실버 메탈 트레이 네 개. 열쇠·반지·작은 물건을 가지런히 내려놓기 좋소.',
      img: 'img/lucky/geum.webp',
      alt: '은빛 타원형 메탈 트레이 네 개',
      url: 'https://link.coupang.com/a/jG15gDpU5I?subId=saju'
    },
    수: {
      hanja: '水',
      lead: '물 한 모금을 챙기는 일부터. 책상 위에 잔 하나 두어 보시오.',
      name: '카르닉 이중진공 스테인리스 보온보냉 텀블러',
      price: '10,200원대',
      ship: '로켓배송',
      desc: '이중진공 스테인리스 텀블러. 차가운 물도 따뜻한 차도 드문드문 오래 간직해 주오.',
      img: 'img/lucky/su.webp',
      alt: '짙은 남색 스테인리스 보온보냉 텀블러',
      url: 'https://link.coupang.com/a/jG17nl5v6y?subId=saju'
    }
  };

  var DEFAULT_EL = '목';

  /* 다국어(i18n.js) — 없으면 한국어 원문 */
  function tr(key, fallback, vars) {
    if (window.SajuI18n && window.SajuI18n.t) return window.SajuI18n.t(key, vars, fallback);
    return fallback;
  }
  function curLang() {
    return (window.SajuI18n && window.SajuI18n.getLang) ? window.SajuI18n.getLang() : 'ko';
  }
  function elLabel(el, hanja) {
    var lang = curLang();
    if (lang === 'ko') return el + '(' + hanja + ')';
    var nm = tr('ny.el.' + el, el);
    if (lang === 'en') return nm + ' (' + hanja + ')';
    return nm;
  }
  /* 가격 표기: 한국어 "22,300원대 / 10,900원" → ₩22,300+ 등 언어별 표기 */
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

  /* 대상 오행: 비어 있는 오행(missing) 우선 → 가장 적은 오행(weak) → 기본 '목' */
  function targetElement(res) {
    if (res && res.missing && res.missing.length && ITEMS[res.missing[0]]) return res.missing[0];
    if (res && res.weak && res.weak.length && ITEMS[res.weak[0]]) return res.weak[0];
    return DEFAULT_EL;
  }

  function html(res, page) {
    var el = targetElement(res);
    var it = ITEMS[el];
    if (!it) return '';
    var pageName = page === 'newyear' ? 'newyear' : 'saju';
    var label = elLabel(el, it.hanja);
    var lang = curLang();
    var lead = tr('lucky.el.' + el + '.lead', it.lead);
    var desc = tr('lucky.el.' + el + '.desc', it.desc);
    var alt = tr('lucky.el.' + el + '.alt', it.alt);
    var ship = tr('lucky.ship', it.ship);
    var disc = esc(DISCLOSURE);
    if (lang !== 'ko') disc += '<br><span class="lucky__disc-tr">' + esc(tr('lucky.disc', '')) + '</span>';
    return '<section class="lucky reveal" style="--i:8" data-el="' + esc(el) + '" aria-label="' + esc(tr('lucky.aria', '부족한 ' + label + ' 기운 채우는 소품 안내', { el: label })) + '">' +
      '<p class="lucky__ad">' + esc(tr('lucky.ad', '[광고] · 쿠팡 파트너스')) + '</p>' +
      '<h3 class="lucky__title">' + esc(tr('lucky.title', '부족한 ' + label + ' 기운 채우는 소품', { el: label })) + '</h3>' +
      '<p class="lucky__lead">' + esc(lead) + '</p>' +
      '<article class="lucky-card">' +
        '<div class="lucky-card__thumb"><img src="' + esc(it.img) + '" alt="' + esc(alt) + '" width="360" height="360" loading="lazy" decoding="async"></div>' +
        '<div class="lucky-card__body">' +
          '<h4 class="lucky-card__name">' + esc(it.name) + '</h4>' +
          '<p class="lucky-card__meta"><b>' + esc(priceL(it.price)) + '</b> · ' + esc(ship) + '</p>' +
          '<p class="lucky-card__desc">' + esc(desc) + '</p>' +
          '<a class="lucky-card__btn" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer sponsored" data-lucky-el="' + esc(el) + '" data-lucky-page="' + pageName + '">' + esc(tr('lucky.btn', '보러 가기 →')) + '</a>' +
        '</div>' +
      '</article>' +
      '<p class="lucky__note">' + esc(tr('lucky.note', '가격·재고는 2026년 12월 22일 기준이고 바뀔 수 있어요. 소품은 분위기를 채워 주는 선택지일 뿐, 운을 보장하지는 않아요.')) + '</p>' +
      '<p class="lucky__disc">' + disc + '</p>' +
    '</section>';
  }

  /* 클릭 추적: 이벤트 위임 한 번만 등록. 비식별 값(오행·페이지)만 보낸다. */
  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      var a = null;
      while (t && t !== document) {
        if (t.nodeType === 1 && t.classList && t.classList.contains('lucky-card__btn')) { a = t; break; }
        t = t.parentNode;
      }
      if (!a) return;
      try {
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'lucky_item_click', {
            element: a.getAttribute('data-lucky-el') || '',
            page: a.getAttribute('data-lucky-page') || ''
          });
        }
      } catch (e) {}
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

  window.SAJU_LUCKY = { html: html, items: ITEMS, targetElement: targetElement, bind: bind };
})();

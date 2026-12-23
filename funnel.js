/* 사주 한 장 — "다음으로 보면 딱 맞는 사주" 물꼬 배너(fun-next-saju) 공통 모듈
 *
 * - 결과 화면 하단에 페이지 맥락에 맞는 추천 카드 3장(+대표 CTA)을 그려 준다.
 * - [data-funnel-to] 요소를 누르면 GA4 로 funnel_cta_click 이벤트를 보낸다.
 *     gtag('event', 'funnel_cta_click', { from_page: '<page>', to_page: '<target>' })
 * - newyear.html 처럼 SajuI18n 사전이 있는 페이지에서는 ny.funnel.* 키로 번역하고,
 *   사전이 없으면 한국어 원문을 그대로 쓴다.
 */
(function () {
  'use strict';

  /* 추천 대상 페이지 */
  var TARGETS = {
    newyear:  { href: 'newyear.html',  title: '2027 신년사주',   sub: '정미년 열두 달 흐름 →' },
    daeun:    { href: 'daeun.html',    title: '10년 대운',       sub: '열 해의 큰 흐름 보기 →' },
    business: { href: 'business.html', title: '사업운 한 장',    sub: '창업·부업·2027 사업 흐름 →' },
    gwansang: { href: 'gwansang.html', title: '조선 관상 한 장', sub: '사진으로 보는 얼굴 관상 →' },
    hair:     { href: 'hair.html',     title: '머리 한 장',       sub: '얼굴형에 어울리는 머리 추천 →' },
    saju:     { href: 'saju.html',     title: '테마 사주 6종',   sub: '건물주·코인·인연·퇴사 등 6종 →' },
    match:    { href: 'match.html',    title: '둘이 궁합',       sub: '연인·부부·우정 여섯 관계 →' },
    tarot:    { href: 'tarot.html',    title: '조선 타로 한 장', sub: '카드 한 장 뒤집어 보기 →' },
    zodiac:   { href: 'zodiac.html',   title: '별자리 오늘',     sub: '12별자리 오늘의 운세 →' },
    astro:    { href: 'astro.html',    title: '서양 출생 차트',  sub: '생년월일시로 보는 태양·달·상승궁 →' },
    today:    { href: 'today.html',    title: '오늘의 흐름',     sub: '오늘 일진과 내 일주 →' },
    pastlife: { href: 'pastlife.html', title: '전생의 나',       sub: '조선 전생 보기 →' },
    couple:   { href: 'couple.html',   title: '연인 깊은 궁합',  sub: '결혼운·권태기·화해법 →' },
    more:     { href: 'more.html',     title: '운세 모음',       sub: '띠별·삼재·뽑기·꿈해몽 →' }
  };

  /* 페이지별 추천 조합 — 끝이 없이 사이트 전체를 돌고, 핵심·수익 페이지로 잇는다
   *   copy  : 배너 문구
   *   cta   : (선택) 대표 금테 버튼 { to, label }
   *   cards : 추천 카드 3장 (첫 카드가 대표 추천 = 금테 강조)
   */
  var PAGES = {
    gwansang: {
      copy: '얼굴로 본 기운, 타고난 사주랑 맞춰 보기',
      cta: { to: 'newyear', label: '2027 신년사주 무료 보기 →' },
      cards: ['saju', 'match', 'pastlife']
    },
    hair: {
      copy: '얼굴형에 맞는 머리 골랐다면, 얼굴 관상과 2027 신년사주까지',
      cta: { to: 'newyear', label: '2027 신년사주 무료 보기 →' },
      cards: ['gwansang', 'newyear', 'saju']
    },
    pastlife: {
      copy: '이 전생의 기운, 2027년엔 어떻게 흐를까?',
      cta: { to: 'newyear', label: '2027 신년사주 무료 보기 →' },
      cards: ['saju', 'match', 'tarot']
    },
    match: {
      copy: '둘이 케미 봤다면, 내 2027년 운세도 확인해 볼까?',
      cta: { to: 'newyear', label: '2027 신년사주 무료 보기 →' },
      cards: ['saju', 'pastlife', 'tarot']
    },
    tarot: {
      copy: '오늘 카드 한 장으로 아쉽다면, 열두 달 흐름까지',
      cta: { to: 'newyear', label: '2027 신년사주 무료 보기 →' },
      cards: ['saju', 'match', 'pastlife']
    },
    couple: {
      copy: '우리 둘의 2027년, 내 개인 신년사주로 더 깊게',
      cta: { to: 'newyear', label: '2027 신년사주 무료 보기 →' },
      cards: ['saju', 'match', 'pastlife']
    },
    newyear: {
      copy: '2027년 큰 흐름 봤다면, 내 평생·일·인연까지',
      cards: ['daeun', 'business', 'gwansang']
    },
    saju: {
      copy: '이 기운으로 맞이할 2027년은 어떨까?',
      cards: ['newyear', 'daeun', 'match']
    },
    today: {
      copy: '오늘 하루만으론 아쉽다면, 내 한 해·성향까지',
      cards: ['newyear', 'tarot', 'zodiac']
    },
    more: {
      copy: '가볍게 봤다면, 진짜 생년월일로 깊게 보기',
      cards: ['newyear', 'saju', 'pastlife']
    },
    zodiac: {
      copy: '서양 별자리랑 동양 사주, 같이 보면 더 재밌어요',
      cards: ['astro', 'newyear', 'gwansang']
    },
    astro: {
      copy: '서양 차트로 본 나, 동양 사주랑 비교해 볼까?',
      cta: { to: 'newyear', label: '2027 신년사주 무료 보기 →' },
      cards: ['saju', 'gwansang', 'zodiac']
    },
    daeun: {
      copy: '10년 큰 물줄기 속, 바로 다가오는 2027년은?',
      cards: ['newyear', 'business', 'couple']
    }
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function tr(key, ko) {
    try {
      if (window.SajuI18n && typeof window.SajuI18n.t === 'function') {
        return window.SajuI18n.t('ny.funnel.' + key, null, ko);
      }
    } catch (e) {}
    return ko;
  }

  function html(page) {
    var p = PAGES[page];
    if (!p) return '';
    var out = '<section class="fun-next-saju" aria-label="' + esc(tr('aria', '다음으로 보면 딱 맞는 사주')) + '">';
    out += '<p class="fun-next-saju__kicker">' + esc(tr('kicker', '사주 한 장 · 다음으로 보면 딱 맞는 사주')) + '</p>';
    out += '<p class="fun-next-saju__copy">' + esc(tr('copy', p.copy)) + '</p>';
    if (p.cta && TARGETS[p.cta.to]) {
      out += '<a class="btn btn--gold btn--big fun-next-saju__cta" href="' + TARGETS[p.cta.to].href +
        '" data-funnel-to="' + p.cta.to + '">' + esc(tr('cta', p.cta.label)) + '</a>';
    }
    out += '<div class="fun-next-saju__grid">';
    for (var i = 0; i < p.cards.length; i++) {
      var id = p.cards[i], t = TARGETS[id];
      if (!t) continue;
      out += '<a class="fun-cross__card' + (i === 0 ? ' fun-cross__card--main' : '') + '" href="' + t.href +
        '" data-funnel-to="' + id + '"><b>' + esc(tr('t.' + id, t.title)) + '</b><span>' + esc(tr('s.' + id, t.sub)) + '</span></a>';
    }
    out += '</div></section>';
    return out;
  }

  /* more.html 처럼 결과 영역이 여러 곳인 페이지에서 컨테이너에 직접 그린다 */
  function mount(el, page) {
    if (!el) return;
    el.innerHTML = html(page);
    el.hidden = false;
  }

  function pageName() {
    var f = (location.pathname || '').split('/').pop() || '';
    f = f.replace(/\.html?$/i, '');
    return f || 'index';
  }

  /* GA4 전환 이벤트 — 배너 CTA·추천 카드 클릭 */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var a = (t && t.closest) ? t.closest('[data-funnel-to]') : null;
    if (!a) return;
    var to = a.getAttribute('data-funnel-to');
    if (!to) return;
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'funnel_cta_click', { from_page: pageName(), to_page: to });
      }
    } catch (e) {}
  }, true);

  window.SajuFunnel = { html: html, mount: mount, pageName: pageName, TARGETS: TARGETS, PAGES: PAGES };
})();

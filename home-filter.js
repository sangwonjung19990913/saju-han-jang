/* 사주 한 장 홈 — 카테고리 필터 탭 (home-filter.css)
 *  전체 · 동양 사주 · 서양 차트 · 관상·타로·전생 · 궁합
 *  - 카드: data-cat="east|west|mystic|match"
 *  - 섹션: data-home-sec="ny|fmt|fun|themes|steps"
 *  - 탭: .home-filter__tab[data-filter] · aria-pressed 로 상태 표시
 */
(function () {
  'use strict';

  var RULES = {
    all:    { ny: 1, fmt: 1, fun: 1, themes: 1, steps: 1 },
    east:   { ny: 1, fmt: 1, fun: 0, themes: 1, steps: 1 },
    west:   { ny: 0, fmt: 1, fun: 0, themes: 0, steps: 0 },
    mystic: { ny: 0, fmt: 0, fun: 1, themes: 0, steps: 0 },
    match:  { ny: 0, fmt: 0, fun: 1, themes: 0, steps: 0 }
  };

  function init() {
    var nav = document.getElementById('home-filter');
    if (!nav) return;
    var tabs = nav.querySelectorAll('.home-filter__tab');
    var cards = document.querySelectorAll('#main [data-cat]');
    var secs = document.querySelectorAll('#main [data-home-sec]');

    function apply(filter) {
      if (!RULES[filter]) filter = 'all';
      var rule = RULES[filter];

      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var cat = c.getAttribute('data-cat');
        c.hidden = !(filter === 'all' || cat === filter);
      }

      for (var j = 0; j < secs.length; j++) {
        var s = secs[j];
        var key = s.getAttribute('data-home-sec');
        var vis = !!rule[key];
        if (vis && (key === 'fmt' || key === 'fun')) {
          var grid = s.querySelector('.fmt-hub__grid, .fun-grid');
          if (grid) {
            var any = false;
            for (var k = 0; k < grid.children.length; k++) {
              if (!grid.children[k].hidden) { any = true; break; }
            }
            vis = any;
          }
        }
        s.hidden = !vis;
      }

      for (var t = 0; t < tabs.length; t++) {
        var on = tabs[t].getAttribute('data-filter') === filter;
        tabs[t].setAttribute('aria-pressed', on ? 'true' : 'false');
        tabs[t].classList.toggle('is-active', on);
      }
      document.documentElement.setAttribute('data-home-filter', filter);
    }

    nav.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.home-filter__tab') : null;
      if (!btn) return;
      var f = btn.getAttribute('data-filter');
      apply(f);
      try { btn.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) {}
      try {
        if (typeof window.gtag === 'function') window.gtag('event', 'home_filter', { filter: f });
      } catch (e) {}
    });

    apply('all');
    window.SajuHomeFilter = { apply: apply };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

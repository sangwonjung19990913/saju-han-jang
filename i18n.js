/* 사주 한 장 — 다국어(KO · EN · JA · 中文) 공통 모듈
 *
 * - 선택 언어 순서: URL ?lang=en|ja|zh|ko (우선) → localStorage 'saju_lang' →
 *   브라우저 설정 언어 자동 감지(ko→ko, ja→ja, zh→zh, 그 외→en) → 'ko'
 * - 정적 문구: HTML 에 data-i18n(텍스트) / data-i18n-html(HTML) /
 *   data-i18n-aria-label·placeholder·content·alt·title(속성) 을 붙이면 apply() 가 바꾼다.
 *   한국어 원문은 첫 적용 때 요소에 기억해 두었다가 되돌린다.
 * - 동적 문구: SajuI18n.t(key, vars, fallback) — 사전에 없으면 fallback(한국어 원문).
 * - 언어 막대: [data-lang-bar] 요소에 KO · EN · JA · 中 버튼을 채운다.
 * - 언어 전환 시 document.documentElement.lang 갱신, 'saju:langchange' 이벤트,
 *   GA4 비식별 이벤트 gtag('event','lang_change',{lang:code}) 전송(개인정보 없음).
 * - 페이지별 사전은 SajuI18n.addDict({en:{...},ja:{...},zh:{...}}) 로 합친다.
 */
(function () {
  'use strict';

  var LANGS = ['ko', 'en', 'ja', 'zh'];
  var SHORT = { ko: 'KO', en: 'EN', ja: 'JA', zh: '中' };
  var HTML_LANG = { ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-CN' };
  var LS_KEY = 'saju_lang';
  var OG_LOCALE = { ko: 'ko_KR', en: 'en_US', ja: 'ja_JP', zh: 'zh_CN' };

  /* 공유 미리보기 언어 신호(og:locale)를 지금 언어에 맞춰 갱신.
     og:locale:alternate 는 '다른' 언어만 남긴다 — ?lang=en 일 때 en_US 가 alternate 에도
     들어가 있던 자기참조를 빼고, 나머지 세 언어(ko 포함)로 다시 채운다. */
  function syncOgLocale(code) {
    try {
      var cur = OG_LOCALE[code] || 'ko_KR';
      var m = document.querySelector('meta[property="og:locale"]');
      if (m) m.setAttribute('content', cur);
      var alts = document.querySelectorAll('meta[property="og:locale:alternate"]');
      if (!alts.length) return;
      var others = [];
      for (var i = 0; i < LANGS.length; i++) {
        if (LANGS[i] !== code && OG_LOCALE[LANGS[i]]) others.push(OG_LOCALE[LANGS[i]]);
      }
      for (var j = 0; j < alts.length; j++) {
        var v = others[j];
        if (v === undefined) v = others[others.length - 1] || '';
        if (alts[j].getAttribute('content') !== v) alts[j].setAttribute('content', v);
      }
    } catch (e) {}
  }

  /* 언어별 자기 주소로 canonical·og:url 을 맞춘다 (hreflang alternates 와 짝).
     ko 는 깨끗한 기본 주소, en/ja/zh 는 ?lang= 코드를 붙인 주소. */
  function canonicalBase() {
    var c = document.querySelector('link[rel="canonical"]');
    if (!c) return location.origin + location.pathname;
    var b = c.getAttribute('data-canonical-base');
    if (!b) {
      b = (c.getAttribute('href') || '').split('?')[0].split('#')[0];
      if (b) c.setAttribute('data-canonical-base', b);
    }
    return b || (location.origin + location.pathname);
  }
  function syncAlternateMeta(code) {
    try {
      var base = canonicalBase();
      var url = base + (code === 'ko' ? '' : '?lang=' + encodeURIComponent(code));
      var c = document.querySelector('link[rel="canonical"]');
      if (c) c.setAttribute('href', url);
      var o = document.querySelector('meta[property="og:url"]');
      if (o) o.setAttribute('content', url);
    } catch (e) {}
  }

  /* 상단 바 실제 높이를 CSS 변수(--topbar-h)에 반영한다.
     좁은 화면(320px EN 등)에서 상단 바가 3줄로 늘어나도 본문 padding-top 이
     그만큼 내려가 눈썹글씨·첫 제목을 가리지 않게 한다. */
  function syncTopbarHeight() {
    try {
      var bar = document.querySelector('nav.topbar');
      if (!bar) return;
      var h = Math.round(bar.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty('--topbar-h', h + 'px');
    } catch (e) {}
  }
  var topbarRO = null, topbarWatched = false;
  function watchTopbar() {
    syncTopbarHeight();
    try {
      var bar = document.querySelector('nav.topbar');
      if (bar && typeof ResizeObserver !== 'undefined') {
        if (!topbarRO) topbarRO = new ResizeObserver(function () { syncTopbarHeight(); });
        topbarRO.disconnect();
        topbarRO.observe(bar);
      }
      if (!topbarWatched) {
        topbarWatched = true;
        window.addEventListener('resize', syncTopbarHeight);
        window.addEventListener('orientationchange', syncTopbarHeight);
        window.addEventListener('load', syncTopbarHeight);
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(syncTopbarHeight).catch(function () {});
        }
      }
    } catch (e) {}
  }

  var DICT = { ko: {}, en: {}, ja: {}, zh: {} };
  var current = 'ko';
  var listeners = [];
  var inited = false;

  /* ---------- 사전 ---------- */
  function normCode(c) {
    c = String(c || '').toLowerCase().replace(/_/g, '-');
    if (c === 'zh' || c === 'zh-cn' || c === 'zh-hans' || c === 'zh-sg' || c === 'cn' || c === 'zh-tw' || c === 'zh-hant') return 'zh';
    if (c === 'ko' || c === 'kr' || c === 'ko-kr') return 'ko';
    if (c === 'en' || c === 'en-us' || c === 'en-gb') return 'en';
    if (c === 'ja' || c === 'jp' || c === 'ja-jp') return 'ja';
    return '';
  }
  function lookup(lang, key) {
    var node = DICT[lang];
    if (node == null) return undefined;
    var remaining = String(key);
    while (node && typeof node === 'object') {
      if (typeof node[remaining] === 'string') return node[remaining];
      var i = remaining.indexOf('.');
      if (i === -1) break;
      node = node[remaining.slice(0, i)];
      remaining = remaining.slice(i + 1);
    }
    return typeof node === 'string' ? node : undefined;
  }
  function merge(dst, src) {
    for (var k in src) {
      if (!Object.prototype.hasOwnProperty.call(src, k)) continue;
      if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k])) {
        if (!dst[k] || typeof dst[k] !== 'object') dst[k] = {};
        merge(dst[k], src[k]);
      } else {
        dst[k] = src[k];
      }
    }
  }
  function addDict(obj) {
    if (!obj) return;
    for (var i = 0; i < LANGS.length; i++) {
      var l = LANGS[i];
      if (obj[l]) merge(DICT[l], obj[l]);
    }
    // 페이지별 사전이 늦게(뒤의 defer 스크립트로) 합쳐지면 곧바로 다시 적용
    if (inited) {
      try { apply(document); syncBars(); syncTopbarHeight(); } catch (e) {}
    }
  }

  /* ---------- 번역 ---------- */
  function t(key, vars, fallback) {
    var s = lookup(current, key);
    if (s === undefined) s = (fallback !== undefined ? fallback : key);
    if (vars && typeof s === 'string') {
      s = s.replace(/\{(\w+)\}/g, function (m, k) {
        return (vars[k] !== undefined && vars[k] !== null) ? String(vars[k]) : m;
      });
    }
    return s;
  }

  /* ---------- 정적 DOM 적용 ---------- */
  function apply(root) {
    root = root || document;
    if (!root.querySelectorAll) return;
    var all = root.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (!el.attributes) continue;
      for (var a = 0; a < el.attributes.length; a++) {
        var name = el.attributes[a].name;
        if (name.indexOf('data-i18n') !== 0) continue;
        var key = el.attributes[a].value;
        var v = lookup(current, key);
        if (name === 'data-i18n') {
          if (el.__i18nKoText === undefined) el.__i18nKoText = el.textContent;
          el.textContent = (v !== undefined) ? v : el.__i18nKoText;
        } else if (name === 'data-i18n-html') {
          if (el.__i18nKoHtml === undefined) el.__i18nKoHtml = el.innerHTML;
          el.innerHTML = (v !== undefined) ? v : el.__i18nKoHtml;
        } else {
          var attr = name.slice(10); // 'aria-label' | 'placeholder' | 'content' | 'alt' | 'title' ...
          if (!el.__i18nAttrKo) el.__i18nAttrKo = {};
          if (el.__i18nAttrKo[attr] === undefined) el.__i18nAttrKo[attr] = el.getAttribute(attr) || '';
          el.setAttribute(attr, (v !== undefined) ? v : el.__i18nAttrKo[attr]);
        }
      }
    }
  }

  /* ---------- 언어 막대 ---------- */
  function buildBars() {
    var hosts = document.querySelectorAll('[data-lang-bar]');
    for (var h = 0; h < hosts.length; h++) {
      var host = hosts[h];
      host.innerHTML = '';
      host.classList.add('lang-bar');
      host.setAttribute('role', 'group');
      for (var i = 0; i < LANGS.length; i++) {
        (function (code) {
          if (i > 0) {
            var sep = document.createElement('span');
            sep.className = 'lang-bar__sep';
            sep.setAttribute('aria-hidden', 'true');
            sep.textContent = '·';
            host.appendChild(sep);
          }
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'lang-bar__btn';
          b.setAttribute('data-lang-code', code);
          b.setAttribute('lang', HTML_LANG[code]);
          b.textContent = SHORT[code];
          b.addEventListener('click', function () { setLang(code, { user: true }); });
          host.appendChild(b);
        })(LANGS[i]);
      }
    }
    syncBars();
  }
  function syncBars() {
    var hosts = document.querySelectorAll('[data-lang-bar]');
    for (var h = 0; h < hosts.length; h++) {
      var host = hosts[h];
      host.setAttribute('aria-label', t('common.lang.label', null, '언어'));
      var btns = host.querySelectorAll('.lang-bar__btn');
      for (var i = 0; i < btns.length; i++) {
        var code = btns[i].getAttribute('data-lang-code');
        var on = code === current;
        btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        btns[i].classList.toggle('is-active', on);
        btns[i].setAttribute('aria-label', t('common.lang.' + code, null, code));
        btns[i].title = t('common.lang.' + code, null, code);
      }
    }
  }

  /* ---------- URL 동기화 (?lang= 만 바꾸고 나머지 쿼리·해시는 그대로) ---------- */
  function syncUrl(code) {
    try {
      var p = new URLSearchParams(location.search);
      if (code === 'ko') p.delete('lang'); else p.set('lang', code);
      var q = p.toString();
      var url = location.pathname + (q ? '?' + q : '') + (location.hash || '');
      history.replaceState(history.state, '', url);
    } catch (e) {}
  }

  /* ---------- 언어 바꾸기 ---------- */
  function setLang(code, opts) {
    opts = opts || {};
    code = normCode(code);
    if (!code) return;
    var prev = current;
    var changed = code !== prev;
    current = code;
    try { localStorage.setItem(LS_KEY, code); } catch (e) {}
    if (opts.url !== false) syncUrl(code);
    var root = document.documentElement;
    root.lang = HTML_LANG[code];
    root.setAttribute('data-lang', code);
    syncOgLocale(code);
    syncAlternateMeta(code);
    apply(document);
    syncBars();
    syncTopbarHeight();
    if (changed) {
      for (var i = 0; i < listeners.length; i++) {
        try { listeners[i](code, prev); } catch (e) {}
      }
      try { document.dispatchEvent(new CustomEvent('saju:langchange', { detail: { lang: code, prev: prev } })); } catch (e) {}
      if (opts.user) {
        try {
          if (typeof window.gtag === 'function') window.gtag('event', 'lang_change', { lang: code });
        } catch (e) {}
      }
    }
  }

  function onChange(fn) {
    if (typeof fn === 'function' && listeners.indexOf(fn) === -1) listeners.push(fn);
  }

  /* ---------- 브라우저(폰) 설정 언어 자동 감지 ----------
   * URL ?lang= 도 저장된 선택도 없을 때만 쓴다.
   * ko → 한국어, ja → 일본어, zh → 중국어, en → 영어, 그 밖의 언어 → 영어.
   * 브라우저 설정 언어만 읽는다(IP·외부 호출 없음, 개인정보 안전).
   * 한 번 언어 버튼을 누르면 localStorage 의 선택이 우선한다. */
  function detectLang() {
    var list = [];
    try {
      if (navigator.languages && navigator.languages.length) {
        for (var i = 0; i < navigator.languages.length; i++) list.push(navigator.languages[i]);
      }
      if (navigator.language) list.push(navigator.language);
    } catch (e) {}
    for (var k = 0; k < list.length; k++) {
      var primary = String(list[k] || '').toLowerCase().split('-')[0];
      if (primary === 'ko' || primary === 'ja' || primary === 'zh' || primary === 'en') return primary;
    }
    return list.length ? 'en' : 'ko';
  }

  /* ---------- 시작 ---------- */
  function init() {
    if (inited) return;
    inited = true;
    var qLang = '';
    try { qLang = normCode(new URLSearchParams(location.search).get('lang')); } catch (e) {}
    var stored = '';
    try { stored = normCode(localStorage.getItem(LS_KEY)); } catch (e) {}
    current = qLang || stored || detectLang() || 'ko';
    if (qLang) { try { localStorage.setItem(LS_KEY, qLang); } catch (e) {} }
    var root = document.documentElement;
    root.lang = HTML_LANG[current];
    root.setAttribute('data-lang', current);
    syncOgLocale(current);
    syncAlternateMeta(current);
    buildBars();
    apply(document);
    watchTopbar();
  }

  window.SajuI18n = {
    LANGS: LANGS,
    HTML_LANG: HTML_LANG,
    getLang: function () { return current; },
    normCode: normCode,
    t: t,
    lookup: function (key) { return lookup(current, key); },
    addDict: addDict,
    apply: apply,
    setLang: setLang,
    onChange: onChange,
    refreshBars: syncBars
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else {
    init();
    // 뒤의 defer 스크립트가 사전을 더할 수 있으니 DOMContentLoaded 에 한 번 더 맞춘다
    document.addEventListener('DOMContentLoaded', function () {
      try { apply(document); syncBars(); syncTopbarHeight(); } catch (e) {}
    });
  }

  /* ============================================================
     사전: 공통(common) · 홈(home) · 오행 소품(lucky) — EN / JA / ZH
     (한국어는 HTML 원문과 호출부의 fallback 을 그대로 쓴다)
     ============================================================ */
  addDict({
    en: {
      common: {
        'lang.label': 'Language',
        'lang.ko': '한국어 (Korean)',
        'lang.en': 'English',
        'lang.ja': '日本語 (Japanese)',
        'lang.zh': '中文 (Chinese)',
        'nav.menu': 'Main menu',
        'nav.brand': 'Saju Han Jang',
        'nav.more': 'Fortune Hub',
        'nav.fun': 'Fun',
        'nav.themes': 'All Themes',
        'footer.disclaimer': 'This saju reading is for entertainment and reference only. It is not a basis for important decisions such as medical, legal or investment matters.',
        'footer.meta': 'Five-element items, hair styling items and result-based item guides on result pages are Coupang Partners affiliate links (disclosure shown) · Google sign-in (optional) saves readings to My records via Supabase · Visitor analytics Google Analytics · Saju calculation lunar-javascript (MIT) · © Saju Han Jang',
        'ogalt': 'Saju Han Jang — Joseon-style free saju, face reading, hair guide and 2027 New Year fortune (night sky, full moon and hanok illustration)',
        'footer.terms': 'Terms of Service',
        'footer.privacy': 'Privacy Policy',
        'footer.feedback': 'Send Feedback',
        'bgm.off': 'Music off',
        'bgm.on': 'Music on',
        'bgm.hint': 'Tap to let the music play',
        'bgm.toast_on': 'Music on. A slow, tense court melody begins to flow.',
        'bgm.toast_off': 'Music off.'
      },
      home: {
        title: 'Saju Han Jang — Six Free Saju Readings Under the Moon',
        desc: 'Under the moon, your eight characters unfold. Read six free saju themes — building owner, crypto, love, quitting, health and FIRE — one scroll at a time from your birth date and time. No login required — optional Google sign-in saves a result to My records. Result pages include Coupang Partners affiliate links for five-element items and hair styling items. For entertainment and reference only.',
        ogtitle: 'Saju Han Jang — Six Free Saju Readings Under the Moon',
        ogdesc: 'Under the moon, your eight characters unfold. One free saju scroll.',
        skip: 'Skip to the free saju themes',
        sealAria: 'Saju Han Jang seal',
        'hero.eyebrow': 'Under the moon, eight characters',
        'hero.title': 'Saju Han Jang',
        'hero.lede': 'Under the moon, your eight characters unfold.<br>Read the weave of your chart through six themes, one scroll at a time.',
        'hero.cta': 'Choose a theme',
        'hero.hint': 'Free · No login required',
        'mascot.aria': "Let's see today's fortune — choose a theme",
        'mascot.cta': "Let's see →",
        'mascot.0': "Shall we take a look at today's fortune?",
        'mascot.1': "Tell me the day you were born, and I'll unfold your eight characters.",
        'mascot.2': "Which saju are you curious about? There are lots of fun fortunes here.",
        'mascot.3': 'Pick the one that speaks to you.',
        'banner.eyebrow': '2027 丁未 · New Year Saju Special',
        'banner.title': '2027 New Year Saju — Dari reads the year ahead for you',
        'banner.sub': 'The year of the red goat: money, work, love and all twelve months in one scroll',
        'banner.cta': 'See the New Year Saju →',
        'hub.eyebrow': 'Classic Saju · Fortune Collection',
        'hub.title': "Today's stars, today's flow, and ten years of fortune",
        'fmt.zodiac.title': "Today's Horoscope by Star Sign",
        'fmt.zodiac.sub': "Pick your sign of the twelve and read today's fortune in one scroll. Find it instantly by birthday.",
        'fmt.zodiac.cta': "See today's sign →",
        'fmt.astro.title': 'Western Birth Chart',
        'fmt.astro.sub': 'Enter your birth date, time and place to map your Sun, Moon, Rising sign and five planets in one scroll — with a birth chart wheel.',
        'fmt.astro.cta': 'See my birth chart →',
        'filter.aria': 'Browse fortune categories',
        'filter.all': 'All',
        'filter.east': 'Eastern Saju',
        'filter.west': 'Western Chart',
        'filter.mystic': 'Face · Tarot · Past Life',
        'filter.match': 'Compatibility',
        'fmt.daeun.title': '10-Year Luck Cycles · Life Flow',
        'fmt.daeun.sub': "Ten-year tides from the lunar calendar, the cycle you're in now, and early years to late life.",
        'fmt.daeun.cta': 'Open my luck cycles →',
        'fmt.today.title': "Today's Flow",
        'fmt.today.sub': "Today's pillar meets your day pillar: ten gods, clashes, overall luck, plus good hours, directions and colors.",
        'fmt.today.cta': "See today's flow →",
        'fmt.more.title': 'Fortune Collection',
        'fmt.more.sub': 'Zodiac today · Samjae years · fortune draw · blood type · dream readings — five in one place.',
        'fmt.more.cta': 'Open the collection →',
        'fmt.biz.title': 'Business Saju',
        'fmt.biz.sub': 'Startup, shop, side hustle, partnership and your 2027 business flow in one scroll.',
        'fmt.biz.cta': 'See business fortune →',
        'fun.eyebrow': 'Just for Fun',
        'fun.title': 'One scroll with Dari — bonds and luck',
        'fun.match.title': 'Two of Us Compatibility · 6 kinds',
        'fun.match.sub': 'Lovers, spouses, friends, brothers, brother-sister, sisters — all on one screen.',
        'fun.match.cta': 'Check compatibility →',
        'fun.couple.title': 'Deep Couple Compatibility — One Scroll for Two',
        'fun.couple.sub': 'Surface and deep chemistry, marriage luck, when the spark may cool, and how to make up after a fight — for crushes, couples and engaged pairs.',
        'fun.couple.cta': 'See the deep reading →',
        'fun.pastlife.title': 'My Past Life — a Joseon-era past life reading',
        'fun.pastlife.sub': 'Twenty-two past lives found through your day pillar and five elements, with lingering habits and bonds.',
        'fun.pastlife.cta': 'See my past life →',
        'fun.tarot.title': 'One Joseon Tarot Card',
        'fun.tarot.sub': 'Choose one of three face-down cards and have the 22 Major Arcana read in Joseon style.',
        'fun.tarot.cta': 'Turn a card →',
        'fun.gwansang.title': 'One Joseon Face Reading — a photo, one card',
        'fun.gwansang.sub': 'Upload or snap one photo and get a three-zones, five-features reading in Joseon style — analyzed only on your device, never uploaded.',
        'fun.gwansang.cta': 'Read my face →',
        'fun.hair.title': 'One Hair Card — hairstyles that suit your face shape',
        'fun.hair.sub': 'One photo measures only your face shape, then gives three hairstyles that suit it and one to skip — with ratio gauges and before/after examples. Photo analyzed only on your device.',
        'fun.hair.cta': 'See my hairstyles →',
        'themes.eyebrow': 'Your saju reading starts free',
        'themes.title': 'Which saju are you curious about today?',
        'themes.sub': 'Pick a theme that calls to you, enter just your birth date and time, and a scroll unfolds.',
        'themes.badge': 'Free',
        'themes.note': 'Every reading is free, and no login is required. If you like, sign in with Google to save a result to My records. Result pages include Coupang Partners affiliate links for five-element items and hair styling items. Results are for entertainment and reference only.',
        'themes.noscript': 'Please enable JavaScript in your browser to see the theme cards.',
        'theme.building.name': 'Landlord Saju',
        'theme.building.hook': 'Is there a building tucked into my chart?',
        'theme.building.alt': 'A woman in hanbok standing before a hanok under the moonlight',
        'theme.coin.name': 'Crypto Saju',
        'theme.coin.hook': 'Am I the type to get stuck holding, or to cash out?',
        'theme.coin.alt': 'A night scene with gold coins rising above a candlelit table',
        'theme.inyeon.name': 'Love Saju',
        'theme.inyeon.hook': 'Are we in it for the long run, or just passing by?',
        'theme.inyeon.alt': 'A man and woman in hanbok linked by a red thread under the full moon',
        'theme.quit.name': 'Quitting Saju',
        'theme.quit.hook': 'Is now the time to leave, or to hold on?',
        'theme.quit.alt': 'A woman stepping out through the gate of a moonlit garden',
        'theme.health.name': 'Health Saju',
        'theme.health.hook': 'The signals my body sends first',
        'theme.health.alt': 'A woman meditating on a hanok wooden floor at night as lanterns float',
        'theme.fire.name': 'FIRE Saju',
        'theme.fire.hook': 'At what age can I live free of money worries?',
        'theme.fire.alt': 'A woman sipping tea in a pavilion over a pond',
        'steps.label': 'How it works',
        'steps.1': '<b>Choose a theme</b> — open the thematic saju scroll you are curious about.',
        'steps.2': '<b>Enter your birth date and time</b> — solar or lunar; not knowing the hour is fine.',
        'steps.3': '<b>Unroll the scroll</b> — read your four pillars, five elements and themed reading on one sheet, and save it as a card image.',
        'fb.label': 'Send feedback',
        'fb.text': 'Help us make a better scroll',
        'fb.cta': 'Send feedback →'
      },
      lucky: {
        ad: '[Ad] · Coupang Partners',
        title: 'A small item to fill your missing {el} energy',
        aria: 'Items to fill your missing {el} energy',
        btn: 'View →',
        ship: 'Rocket Delivery',
        note: 'Prices and stock are as of December 22, 2026 and may change. These items are only a choice to set the mood — they do not guarantee fortune.',
        disc: 'This post is part of Coupang Partners activity and receives a certain commission from qualifying purchases.',
        el: {
          '목': { lead: 'Filling an empty energy with a small everyday object is a gentle place to start.', desc: 'Four 200 ml object diffusers with hinoki cypress scent. Set one in a corner and let the room fill with the scent of wood.', alt: 'Hetras object diffuser gift set, hinoki cypress, four 200 ml bottles' },
          '화': { lead: 'Add one soft light to the room, and the evening air feels a little different.', desc: 'A soft glow spreads from a round, moon-shaped lamp. Warm a late-night room like a little moonlight.', alt: 'Moon-shaped mood lamp with remote control' },
          '토': { lead: 'A single bowl within reach can slow the pace of a day just a little.', desc: 'A ceramic mug shaped from earth. Generous enough to hold a warm cup of tea for a long while.', alt: 'Large brown-red ceramic mug' },
          '금': { lead: 'One place to lay small things neatly — tidying the mind starts there too.', desc: 'Four smooth silver metal trays. Handy for keys, rings and small objects.', alt: 'Four silver oval metal trays' },
          '수': { lead: 'Start with one sip of water. Keep a glass on your desk.', desc: 'A double-walled stainless steel tumbler. Keeps cold water and warm tea for a long while.', alt: 'Dark navy stainless steel insulated tumbler' }
        }
      },
      aff: {
        ad: '[Ad] · Coupang Partners',
        btn: 'View on Coupang →',
        note: 'Prices and stock are as of December 2026 and may change. Small items are only a choice to set the mood — they do not guarantee fortune.',
        disc: 'This post is part of Coupang Partners activity and receives a certain commission from qualifying purchases.',
        aria: 'A small item picked for your {name} result',
        ship: { '로켓배송': 'Rocket Delivery', '로켓직구': 'Rocket Direct' },
        gwansang: {
          tag: { '木': 'Pine energy · 木', '土': 'Hanji energy · 土', '金': 'Brass energy · 金', '水': 'Moonlight energy · 水' },
          mok: { title: 'A small item to keep the pine energy (木) close', lead: 'A long face — a tall, neat vertical outline. In 2027, add the scent of wood above your desk.', reason: 'Four 200 ml hinoki object diffusers. When a study-like scent of wood fills the room, the mind settles quietly.' },
          to: { title: 'A small item to keep the hanji energy (土) close', lead: 'A round face — a generous full-moon countenance. In 2027, add the energy of a vessel within reach.', reason: 'A ceramic mug shaped from earth, 525 ml. Generous enough to hold a warm cup of tea for a long while.' },
          geum: { title: 'A small item to keep the brass energy (金) close', lead: 'A square face — a straight jawline and a firm frame. In 2027, keep a brass-and-silver item beside your wallet.', reason: 'Four smooth silver metal trays. A place to lay your wallet, keys and rings neatly in order.' },
          su: { title: 'A small item to keep the moonlight energy (水) close', lead: 'An oval face — a smooth, well-proportioned outline. In 2027, hold the water energy of a moonlit evening in your hand.', reason: 'A double-walled stainless tumbler. On a moonlit evening, a sip of water kept warm or cool for a long while.' }
        }
      }
    },
    ja: {
      common: {
        'lang.label': '言語',
        'lang.ko': '한국어（韓国語）',
        'lang.en': 'English（英語）',
        'lang.ja': '日本語',
        'lang.zh': '中文（中国語）',
        'nav.menu': 'メインメニュー',
        'nav.brand': '四柱一枚',
        'nav.more': '占いまとめ',
        'nav.fun': 'お楽しみ',
        'nav.themes': 'テーマ一覧',
        'footer.disclaimer': 'この占いは娯楽・参考のためのものです。医療・法律・投資など重要な判断の根拠にはなりません。',
        'footer.meta': '結果画面の五行グッズ・ヘアアレンジアイテム・結果別グッズ案内はCoupangパートナーズ提携リンク（PR表記あり）・Google ログイン（任意）で「マイ記録」保存時は Supabase・アクセス解析 Google Analytics・四柱計算 lunar-javascript (MIT)・© 四柱一枚',
        'ogalt': '四柱一枚 — 朝鮮風の無料四柱・観相・ヘア・2027新年運勢（夜空・満月・韓屋のイラスト）',
        'footer.terms': '利用規約',
        'footer.privacy': 'プライバシーポリシー',
        'footer.feedback': 'ご意見を送る',
        'bgm.off': '音楽を止める',
        'bgm.on': '音楽を流す',
        'bgm.hint': 'タップすると音楽が流れます',
        'bgm.toast_on': '音楽をつけました。凛とした雅楽が流れます。',
        'bgm.toast_off': '音楽を止めました。'
      },
      home: {
        title: '四柱一枚 — 月の下、六つの無料四柱占い',
        desc: '月の下、あなたの八字がひらきます。不動産オーナー・コイン・ご縁・退職・健康・FIREの六つのテーマを、生年月日と時刻だけで無料で一枚ずつ。ログインは必須ではなく、Google ログインは結果を「マイ記録」に保存するときだけ任意で使えます。結果画面には五行グッズ・ヘアアレンジアイテムのCoupangパートナーズ提携リンクが含まれます。娯楽・参考用。',
        ogtitle: '四柱一枚 — 月の下、六つの無料四柱占い',
        ogdesc: '月の下、あなたの八字をひらきます。無料の四柱占い一枚。',
        skip: '無料の占いテーマへスキップ',
        sealAria: '四柱一枚の印章',
        'hero.eyebrow': '月の下、八つの文字',
        'hero.title': '四柱一枚',
        'hero.lede': '月の下、あなたの八字をひらきます。<br>六つのテーマで、自分の命式を一枚ずつ読んでみてください。',
        'hero.cta': 'テーマを選ぶ',
        'hero.hint': '無料・ログイン不要（任意）',
        'mascot.aria': '今日の運勢を見てみる — テーマを選ぶ',
        'mascot.cta': '見てみる →',
        'mascot.0': '今日の運勢、見てみますか？',
        'mascot.1': '生まれた日を教えてくだされば、八字をひらいてみせます。',
        'mascot.2': 'どんな占いが気になりますか？ここには楽しい占いがたくさんありますよ。',
        'mascot.3': '気になる占いを選んでみてください。',
        'banner.eyebrow': '2027 丁未年・新年四柱特集',
        'banner.title': '2027 新年四柱 — ダリが読む来年の流れ',
        'banner.sub': '赤い羊の年。お金・仕事・ご縁と十二か月の流れを一枚に',
        'banner.cta': '新年四柱を見る →',
        'hub.eyebrow': '本格四柱・占いまとめ',
        'hub.title': '今日の星と流れ、十年の運',
        'fmt.zodiac.title': '星座の今日の運勢',
        'fmt.zodiac.sub': '十二星座から自分の星を選び、今日一日の運を一枚に。誕生日からすぐに探せます。',
        'fmt.zodiac.cta': '今日の星を見る →',
        'fmt.astro.title': '西洋の出生チャート',
        'fmt.astro.sub': '生年月日・時刻・出生地から、太陽・月・アセンダントと五惑星の星座を一枚に。出生チャートの円まで。',
        'fmt.astro.cta': '出生チャートを見る →',
        'filter.aria': '占いの分類を選ぶ',
        'filter.all': 'すべて',
        'filter.east': '東洋四柱',
        'filter.west': '西洋チャート',
        'filter.mystic': '観相・タロット・前世',
        'filter.match': '相性',
        'fmt.daeun.title': '十年大運・一生の流れ',
        'fmt.daeun.sub': '万年暦で読む十年ごとの大きな運、いま巡っている大運、幼少期から晩年まで。',
        'fmt.daeun.cta': '自分の大運をひらく →',
        'fmt.today.title': '今日の流れ',
        'fmt.today.sub': '今日の干支と自分の日柱を照らし合わせ、十神・合冲・総運、そして良い時間・方角・色まで。',
        'fmt.today.cta': '今日の流れを見る →',
        'fmt.more.title': '占いまとめ',
        'fmt.more.sub': '干支別の今日・三災運・運勢くじ・血液型・夢占いの五つを一ヶ所に。',
        'fmt.more.cta': '占いまとめをひらく →',
        'fmt.biz.title': '事業運一枚',
        'fmt.biz.sub': '起業・商売・副業・共同事業・2027年の事業の流れまで一枚に。',
        'fmt.biz.cta': '事業運を見る →',
        'fun.eyebrow': 'お楽しみ占い',
        'fun.title': 'ダリと一枚、ご縁と運を占おう',
        'fun.match.title': '二人の相性・6種類',
        'fun.match.sub': '恋人・夫婦・友達・兄弟・兄妹・姉妹までを一画面に。',
        'fun.match.cta': '相性を見る →',
        'fun.couple.title': '恋人の深い相性 — カップル一枚',
        'fun.couple.sub': '表の相性・奥の相性、結婚運・倦怠期のタイミング、喧嘩の仲直り法まで — 両想い前・カップル・婚前の深い相性。',
        'fun.couple.cta': '深い相性を見る →',
        'fun.pastlife.title': '前世の私 — 朝鮮時代の前世',
        'fun.pastlife.sub': '日柱と五行から探す二十二の前世、残った癖とご縁まで。',
        'fun.pastlife.cta': '前世を見る →',
        'fun.tarot.title': '朝鮮タロット一枚',
        'fun.tarot.sub': '伏せられた三枚から一枚を選べば、大アルカナ22枚を朝鮮風に読み解きます。',
        'fun.tarot.cta': 'カードをめくる →',
        'fun.gwansang.title': '朝鮮観相 一枚 — 写真で見る顔相',
        'fun.gwansang.sub': '写真を一枚撮るか選ぶだけ。三停・五官を朝鮮風に読み解きます。写真は端末内だけで処理され、送信されません。',
        'fun.gwansang.cta': '観相を見る →',
        'fun.hair.title': '髪一枚 — 顔型に似合うヘアスタイル',
        'fun.hair.sub': '写真一枚で顔型だけを測って、似合うヘア3つと避けたいヘア1つを。比率ゲージとビフォー・アフター例つき。写真は端末内だけで処理されます。',
        'fun.hair.cta': '似合うヘアを見る →',
        'themes.eyebrow': '無料ではじめる自分の四柱占い',
        'themes.title': '今日はどんな占いが気になりますか？',
        'themes.sub': '心に響くテーマを選び、生まれた日と時刻を書くだけで、巻物が一枚ひらきます。',
        'themes.badge': '無料',
        'themes.note': 'すべての占いは無料で、ログインは必須ではありません。Google ログインで結果を「マイ記録」に保存しておくこともできます。結果画面には五行グッズ・ヘアアレンジアイテムのCoupangパートナーズ提携リンクが一緒に表示されます。結果は娯楽・参考用です。',
        'themes.noscript': 'テーマカードを見るにはブラウザでJavaScriptを有効にしてください。',
        'theme.building.name': '大家 四柱',
        'theme.building.hook': '自分の八字に、建物が一軒入っている？',
        'theme.building.alt': '月明かりの下、韓屋の前に立つ韓服姿の女性',
        'theme.coin.name': 'コイン 四柱',
        'theme.coin.hook': '自分は含み損を抱えるタイプ？それとも稼ぐタイプ？',
        'theme.coin.alt': 'ろうそくの灯る机の上に金貨が浮かぶ夜の風景',
        'theme.inyeon.name': 'ご縁 四柱',
        'theme.inyeon.hook': '私たちは長く続く仲？それともすれ違うだけ？',
        'theme.inyeon.alt': '満月の下、赤い糸で結ばれた韓服の男女',
        'theme.quit.name': '退職 四柱',
        'theme.quit.hook': '今は辞めどき？それとも踏ん張りどき？',
        'theme.quit.alt': '月明かりの庭の門をくぐる女性',
        'theme.health.name': '健康 四柱',
        'theme.health.hook': '体が先に送るサイン',
        'theme.health.alt': 'ランタンが浮かぶ夜、韓屋の板の間に座って瞑想する女性',
        'theme.fire.name': 'FIRE 四柱',
        'theme.fire.hook': '何歳からお金の心配なく暮らせる？',
        'theme.fire.alt': '池の上の楼閣でお茶を飲む女性',
        'steps.label': '使い方',
        'steps.1': '<b>テーマを選ぶ</b> — 気になるテーマの占いを一枚ひらきます。',
        'steps.2': '<b>生年月日と時刻を記入</b> — 新暦・旧暦どちらも、時刻がわからなくても大丈夫。',
        'steps.3': '<b>巻物をひらく</b> — 四柱と五行、テーマの読み解きを一枚で読み、カード画像としても保存できます。',
        'fb.label': 'ご意見を送る',
        'fb.text': 'もっと良い一枚のために',
        'fb.cta': 'ご意見を送る →'
      },
      lucky: {
        ad: '【広告】・Coupangパートナーズ',
        title: '不足している{el}の気を補うグッズ',
        aria: '不足している{el}の気を補うグッズのご案内',
        btn: '見てみる →',
        ship: 'ロケット配送',
        note: '価格・在庫は2026年12月22日時点のもので、変わる場合があります。グッズは雰囲気を整える選択肢にすぎず、運を保証するものではありません。',
        disc: '本投稿はCoupangパートナーズ活動の一環として、購入に応じて一定の手数料の提供を受けます。',
        el: {
          '목': { lead: '足りない気を、日常の小さな品でそっと満たしておくのも良いものです。', desc: 'ヒノキの香りのオブジェディフューザー200mlが四個。部屋の一角に置いて、木の香りの空気を満たしてみてください。', alt: 'Hetras オブジェディフューザー ギフトセット ヒノキ 200ml 四本' },
          '화': { lead: '部屋にやわらかな灯りを一つ足すと、夕暮れの空気が少し違って感じられます。', desc: '丸い月の形からほのかな光が広がるムードランプ。深夜の部屋を小さな月光のように温めます。', alt: '月形のムードランプとリモコン' },
          '토': { lead: '手に取れる器が一つあるだけで、一日の速度が少し緩むこともあります。', desc: '土から練られた陶器のマグカップ。温かいお茶を長く手に持っていられるゆったりした大きさです。', alt: 'ブラウンレッドの大きめ陶器マグカップ' },
          '금': { lead: '小さな物をきちんと置ける場所が一つあれば、心の整理もそこから始まります。', desc: 'なめらかなシルバーのメタルトレイ四枚。鍵や指輪、小さな物を整えて置くのに便利です。', alt: 'シルバーの楕円メタルトレイ四枚' },
          '수': { lead: '水を一口飲むことから。机の上にコップを一つ置いてみてください。', desc: '二重真空ステンレスのタンブラー。冷たい水も温かいお茶も、長く保ってくれます。', alt: '濃紺のステンレス保温タンブラー' }
        }
      },
      aff: {
        ad: '【広告】・Coupangパートナーズ',
        btn: 'Coupangで見る →',
        note: '価格・在庫は2026年12月時点のもので、変わる場合があります。グッズは雰囲気を整える選択肢にすぎず、運を保証するものではありません。',
        disc: '本投稿はCoupangパートナーズ活動の一環として、購入に応じて一定の手数料の提供を受けます。',
        aria: '{name}の結果に合わせたグッズのご案内',
        ship: { '로켓배송': 'ロケット配送', '로켓직구': 'ロケット直送' },
        gwansang: {
          tag: { '木': '松の気 · 木', '土': '韓紙の気 · 土', '金': '真鍮の気 · 金', '水': '月明かりの気 · 水' },
          mok: { title: '松の気（木）を身近に置くグッズ', lead: '長型——長く整った縦の輪郭です。2027年は、机の上に木の香りの気を足してみてください。', reason: 'ヒノキの香りのオブジェディフューザー200mlが四つ。書斎のような木の香りが部屋を満たすと、心が静かに落ち着きます。' },
          to: { title: '韓紙の気（土）を身近に置くグッズ', lead: '丸型——福々しい満月の顔です。2027年は、手に取れる器の気を足してみてください。', reason: '土から練られた陶器のマグカップ525ml。温かいお茶を長く手に持っていられる、ゆったりした大きさです。' },
          geum: { title: '真鍮の気（金）を身近に置くグッズ', lead: '角型——端正な顎の線と固い骨格です。2027年は、財布のそばに真鍮・銀色の小物を置いてみてください。', reason: 'なめらかなシルバーのメタルトレイ四枚。財布・鍵・指輪をきちんと置ける場所になります。' },
          su: { title: '月明かりの気（水）を身近に置くグッズ', lead: '卵型——なめらかで程よい輪郭です。2027年は、月の出た夜の水の気を手に取ってみてください。', reason: '二重真空ステンレスのタンブラー。月の出た夜、水を一口長く保って飲むのに良いです。' }
        }
      }
    },
    zh: {
      common: {
        'lang.label': '语言',
        'lang.ko': '한국어（韩语）',
        'lang.en': 'English（英语）',
        'lang.ja': '日本語（日语）',
        'lang.zh': '中文',
        'nav.menu': '主菜单',
        'nav.brand': '四柱一张',
        'nav.more': '运势合集',
        'nav.fun': '趣味占卜',
        'nav.themes': '全部主题',
        'footer.disclaimer': '本命理内容仅供娱乐与参考，不作为医疗、法律、投资等重要决定的依据。',
        'footer.meta': '结果页面的五行好物、发型造型小物、结果专属小物推荐为 Coupang Partners 推广链接（已标注推广说明）· Google 登录（可选）的「我的记录」保存使用 Supabase · 访问统计 Google Analytics · 八字计算 lunar-javascript (MIT) · © 四柱一张',
        'ogalt': '四柱一张 — 朝鲜风免费八字、观相、发型与2027新年运势（夜空、满月、韩屋插画）',
        'footer.terms': '使用条款',
        'footer.privacy': '隐私政策',
        'footer.feedback': '发送反馈',
        'bgm.off': '关闭配乐',
        'bgm.on': '播放配乐',
        'bgm.hint': '轻触即可播放配乐',
        'bgm.toast_on': '已开启配乐。庄严的古乐缓缓响起。',
        'bgm.toast_off': '已关闭配乐。'
      },
      home: {
        title: '四柱一张 — 月光下的六种免费八字',
        desc: '月光之下，展开你的八字。房产主、币圈、姻缘、离职、健康、财务自由六种主题，输入出生年月日时即可免费逐张阅读。无需登录（Google 登录可选，仅用于保存「我的记录」）。结果页面包含五行好物、发型造型小物的 Coupang Partners 推广链接，仅供娱乐与参考。',
        ogtitle: '四柱一张 — 月光下的六种免费八字',
        ogdesc: '月光之下，展开你的八字。免费八字一张。',
        skip: '跳到免费八字主题',
        sealAria: '四柱一张印章',
        'hero.eyebrow': '月光之下，八个字',
        'hero.title': '四柱一张',
        'hero.lede': '月光之下，展开你的八字。<br>六种主题，逐张细读你命盘的纹理。',
        'hero.cta': '选择主题',
        'hero.hint': '免费 · 无需登录（登录可选）',
        'mascot.aria': '要不要看看今天的运势 — 选择主题',
        'mascot.cta': '看看吧 →',
        'mascot.0': '要不要看看今天的运势？',
        'mascot.1': '告诉我你的出生日期，我便为你展开八字。',
        'mascot.2': '想算哪一种？这里有很多有趣的运势。',
        'mascot.3': '挑一个中意的主题吧。',
        'banner.eyebrow': '2027 丁未年 · 新年八字特辑',
        'banner.title': '2027 新年八字 — 达丽为你解读来年运势',
        'banner.sub': '红羊之年，把金钱、事业、姻缘与十二个月的走势写在一张里',
        'banner.cta': '查看新年八字 →',
        'hub.eyebrow': '正统八字 · 运势合集',
        'hub.title': '今日之星、今日之流、十年之运',
        'fmt.zodiac.title': '星座今日运势',
        'fmt.zodiac.sub': '从十二星座中选出你的星座，一张读完今日运势。用生日即可直达。',
        'fmt.zodiac.cta': '查看今日星座 →',
        'fmt.astro.title': '西洋出生星盘',
        'fmt.astro.sub': '用出生年月日时与出生地，算出太阳、月亮、上升星座和五颗行星的星座，一张读完，还附出生星盘圆图。',
        'fmt.astro.cta': '查看我的出生星盘 →',
        'filter.aria': '选择运势分类',
        'filter.all': '全部',
        'filter.east': '东方八字',
        'filter.west': '西洋星盘',
        'filter.mystic': '观相·塔罗·前世',
        'filter.match': '合盘',
        'fmt.daeun.title': '十年大运 · 人生走势',
        'fmt.daeun.sub': '用万年历解读每十年的大运、正行的大运，以及从少年到晚年的人生走势。',
        'fmt.daeun.cta': '展开我的大运 →',
        'fmt.today.title': '今日运势节奏',
        'fmt.today.sub': '以今日干支对照你的日柱，解读十神、合冲、总运，以及吉时、吉方、幸运色。',
        'fmt.today.cta': '查看今日运势 →',
        'fmt.more.title': '运势合集',
        'fmt.more.sub': '生肖今日 · 三灾运 · 运势抽签 · 血型 · 解梦，五类汇于一处。',
        'fmt.more.cta': '展开运势合集 →',
        'fmt.biz.title': '事业运一张',
        'fmt.biz.sub': '创业、做生意、副业、合伙、2027 事业走势，尽在一张。',
        'fmt.biz.cta': '查看事业运 →',
        'fun.eyebrow': '趣味占卜',
        'fun.title': '与达丽共读一张，看缘分与运气',
        'fun.match.title': '两人合盘 · 6种',
        'fun.match.sub': '恋人、夫妻、友情、兄弟、兄妹、姐妹，一屏尽览。',
        'fun.match.cta': '查看合盘 →',
        'fun.couple.title': '恋人深度合盘 — 情侣一张',
        'fun.couple.sub': '表层合盘与深层合盘、婚运、倦怠期时机、吵架后的和好法——暧昧、情侣、准夫妻的深度合盘。',
        'fun.couple.cta': '查看深度合盘 →',
        'fun.pastlife.title': '前世的我 — 看清朝鲜时代的前世',
        'fun.pastlife.sub': '凭日柱与五行找出二十二种前世，连同残留的习性与缘分。',
        'fun.pastlife.cta': '查看前世 →',
        'fun.tarot.title': '朝鲜塔罗一张',
        'fun.tarot.sub': '翻开三张背面朝上的牌之一，以朝鲜风为你解读大阿卡纳 22 张。',
        'fun.tarot.cta': '翻牌看看 →',
        'fun.gwansang.title': '朝鲜观相一张 — 用照片看面相',
        'fun.gwansang.sub': '拍照或上传一张照片，以三停五官为你解读朝鲜风观相。照片只在设备内分析，绝不上传。',
        'fun.gwansang.cta': '查看观相 →',
        'fun.hair.title': '发型一张 — 脸型适合的发型推荐',
        'fun.hair.sub': '一张照片只测脸型，告诉你适合的 3 种发型和 1 种最好避开的发型，附比例量表和前后对比示例。照片只在设备内分析。',
        'fun.hair.cta': '看我的发型 →',
        'themes.eyebrow': '免费开始你的八字解读',
        'themes.title': '今天想算哪一种？',
        'themes.sub': '选一个合心意的主题，只填出生日期与时辰，便展开一卷命书。',
        'themes.badge': '免费',
        'themes.note': '所有八字解读均免费，无需登录即可阅读；也可以选择用 Google 登录把结果存到「我的记录」。结果页面会附上五行好物、发型造型小物的 Coupang Partners 推广链接。结果仅供娱乐与参考。',
        'themes.noscript': '请开启浏览器中的 JavaScript 以查看主题卡片。',
        'theme.building.name': '房产主 八字',
        'theme.building.hook': '我的八字里，藏着一栋房吗？',
        'theme.building.alt': '月光下站在韩屋前的韩服女子',
        'theme.coin.name': '币圈 八字',
        'theme.coin.hook': '我是被套的命，还是赚钱的命？',
        'theme.coin.alt': '烛光桌面上浮起金币的夜景',
        'theme.inyeon.name': '姻缘 八字',
        'theme.inyeon.hook': '我们会久处，还是擦肩而过？',
        'theme.inyeon.alt': '满月下被红线相连的韩服男女',
        'theme.quit.name': '离职 八字',
        'theme.quit.hook': '现在是该离开，还是该坚持？',
        'theme.quit.alt': '走出月光花园之门的女子',
        'theme.health.name': '健康 八字',
        'theme.health.hook': '身体最先发出的信号',
        'theme.health.alt': '灯笼飘浮的夜晚，坐在韩屋木廊上冥想的女子',
        'theme.fire.name': '财务自由 八字',
        'theme.fire.hook': '从几岁起可以不为钱发愁？',
        'theme.fire.alt': '坐在池上亭阁中饮茶的女子',
        'steps.label': '使用方法',
        'steps.1': '<b>选择主题</b> — 展开你好奇的八字一张。',
        'steps.2': '<b>填写出生年月日时</b> — 公历、农历均可，不知道时辰也没关系。',
        'steps.3': '<b>展开卷轴</b> — 一张读完四柱、五行与主题解读，还可保存为卡片图片。',
        'fb.label': '发送反馈',
        'fb.text': '一起做出更好的一张',
        'fb.cta': '发送反馈 →'
      },
      lucky: {
        ad: '[广告] · Coupang Partners',
        title: '补足所缺{el}之气的小物',
        aria: '补足所缺{el}之气的小物介绍',
        btn: '去看看 →',
        ship: '火箭配送',
        note: '价格与库存以 2026 年 12 月 22 日为准，可能发生变动。小物只是营造氛围的选择，并不保证运势。',
        disc: '本内容为 Coupang Partners 推广活动的一环，并会因相关购买获得一定比例的佣金。',
        el: {
          '목': { lead: '用一件日常小物，轻轻补足所缺的气，也不错。', desc: '四瓶 200ml 扁柏香氛摆件。放在房间一角，让空气充满木香。', alt: 'Hetras 摆件香氛礼盒 扁柏 200ml 四瓶' },
          '화': { lead: '在房间里添一盏柔和的光，夜晚的空气也会有些不同。', desc: '圆月形状散发着柔和光晕的氛围灯。像一小片月光，温暖深夜的房间。', alt: '月亮形状氛围灯与遥控器' },
          '토': { lead: '手边有一只器物，一天的速度也会稍稍放慢。', desc: '以陶土烧制的马克杯。容量宽裕，适合捧着一杯热茶许久不放。', alt: '棕红色大号陶瓷马克杯' },
          '금': { lead: '有一个能整齐安放小物的地方，内心的整理也从这里开始。', desc: '四只光滑的银色金属托盘。适合把钥匙、戒指等小物摆放整齐。', alt: '四只银色椭圆金属托盘' },
          '수': { lead: '从喝一口水开始。在桌上放一只杯子吧。', desc: '双层真空不锈钢保温杯。冷水与热茶都能长久保持温度。', alt: '深蓝色不锈钢保温杯' }
        }
      },
      aff: {
        ad: '[广告] · Coupang Partners',
        btn: '去 Coupang 看看 →',
        note: '价格与库存以 2026 年 12 月为准，可能发生变动。小物只是营造氛围的选择，并不保证运势。',
        disc: '本内容为 Coupang Partners 推广活动的一环，并会因相关购买获得一定比例的佣金。',
        aria: '为你「{name}」结果搭配的小物推荐',
        ship: { '로켓배송': '火箭配送', '로켓직구': '火箭直购' },
        gwansang: {
          tag: { '木': '松之气 · 木', '土': '韩纸之气 · 土', '金': '黄铜之气 · 金', '水': '月光之气 · 水' },
          mok: { title: '把松之气（木）留在身边的小物', lead: '长型——修长端正的纵向轮廓。2027 年，在桌上添一分木香之气。', reason: '四瓶 200ml 扁柏香氛摆件。像书房一样的木香充满房间，心也会静静安定下来。' },
          to: { title: '把韩纸之气（土）留在身边的小物', lead: '圆型——圆润富态的满月面相。2027 年，添一分手边器皿的气。', reason: '以陶土烧制的马克杯 525ml。容量宽裕，适合捧着一杯热茶许久不放。' },
          geum: { title: '把黄铜之气（金）留在身边的小物', lead: '方型——下颌线端正、骨架结实。2027 年，把黄铜·银色的物件放在钱包旁。', reason: '四只光滑的银色金属托盘。用来整齐安放钱包、钥匙和戒指。' },
          su: { title: '把月光之气（水）留在身边的小物', lead: '鹅蛋型——轮廓光滑匀称。2027 年，把月夜的水之气握在手里。', reason: '双层真空不锈钢保温杯。月夜里，一口水也能长久保温或保冷。' }
        }
      }
    }
  });
})();

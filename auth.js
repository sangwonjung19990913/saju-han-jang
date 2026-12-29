/* 사주 한 장 — Supabase Google 로그인 · 결과 저장 공통 모듈 (auth.js)
 *
 * window.HanjangAuth
 *   getUser()                  → 로그인한 사용자(supabase User) 또는 null (캐시값, 동기)
 *   getUserAsync()             → 세션 확인 뒤 사용자 또는 null (Promise)
 *   signInWithGoogle(returnUrl) → Google OAuth 로그인 시작 (현재 주소의 쿼리를 유지한 채 복귀)
 *   signOut()                  → 로그아웃
 *   saveResult(service, resultCode, payload) → public.user_results 에 본인 결과 1건 저장
 *   listResults()              → 본인 저장 결과 목록 (최신순, 최대 100건)
 *   deleteResult(id)           → 본인 저장 결과 1건 삭제
 *   hasEntitlement(productCode) → public.entitlements 에 활성 권한이 있는지 (결제 웹훅 전엔 항상 false)
 *
 * 화면 부품
 *   - 상단 바 계정 칩: 「Google 로그인」 / 「내 기록」 (mountAuthChip, 모든 페이지 자동)
 *   - 결과 화면 저장 막대: HanjangAuth.mountSaveBar(결과 컨테이너, { service, resultCode, payload, title, ... })
 *   - 내 기록 모달: 저장한 결과 목록 · 다시 열기 · 삭제 · 로그아웃 (openRecords)
 *   - 홈(index.html, body.page-home) 「내 결과 보관함」 카드 (mountHomeCard)
 *
 * 원칙
 *   - 로그인은 선택: 로그인하지 않아도 모든 무료 결과를 그대로 볼 수 있다(로그인 벽 없음).
 *   - 프론트엔드에는 공개 키(publishable key)만 쓴다. service_role·DB 비밀번호·OAuth Secret 은 쓰지 않는다.
 *   - 세션은 supabase-js 가 브라우저 localStorage(키: hanjang-saju-auth — 같은 도메인의 다른 한장 사이트와 분리)에 보관한다.
 *   - 방문 통계(GA4)에는 이메일·이름·생년월일 같은 값을 보내지 않는다. 이벤트 이름과 service 코드만 보낸다.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://qxugipqddohrskqbdzqw.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_YmAM03Bj18LGzLRkrcIs5Q_LS_DHHvi';
  var TABLE_RESULTS = 'user_results';
  var TABLE_ENTITLEMENTS = 'entitlements';
  /* 같은 github.io 도메인에 한장 사이트가 여러 개라 localStorage 키를 사이트별로 분리한다 */
  var STORAGE_KEY = 'hanjang-saju-auth';
  var PENDING_KEY = 'hanjang_saju_pending_save';

  var client = null;
  var user = null;
  var readyPromise = null;
  var authResolved = false;

  /* ---------- 작은 도우미 ---------- */
  function tr(key, ko, vars) {
    try {
      if (window.SajuI18n && typeof window.SajuI18n.t === 'function') {
        return window.SajuI18n.t('auth.' + key, vars || null, ko);
      }
    } catch (e) {}
    if (vars) {
      return String(ko).replace(/\{(\w+)\}/g, function (m, k) {
        return (vars[k] !== undefined && vars[k] !== null) ? String(vars[k]) : m;
      });
    }
    return ko;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function gtag(name, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
    } catch (e) {}
  }
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('is-show'); }, 2600);
  }
  function relUrl(u) {
    /* 저장된 결과 주소는 이 사이트 안의 상대 주소만 허용한다 (예: saju.html?t=building&b=...) */
    var s = String(u || '');
    return /^[a-zA-Z0-9_\-]+\.html(\?[^#\s]*)?$/.test(s) ? s : '';
  }
  function currentRelUrl() {
    return (location.pathname.split('/').pop() || 'index.html') + location.search;
  }
  function fullUrl(rel) {
    try { return new URL(rel, location.href).href; } catch (e) { return location.href; }
  }

  /* ---------- Supabase 클라이언트와 세션 ---------- */
  function getClient() {
    if (client) return client;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    try {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'implicit',
          storageKey: STORAGE_KEY
        }
      });
    } catch (e) { client = null; }
    return client;
  }

  function cleanUrlHash() {
    /* OAuth 복귀 시 남은 해시(#access_token=…)나 빈 # 를 주소에서 지운다 (쿼리의 결과 주소는 그대로) */
    try {
      if (location.hash && /(^#|&)(access_token|refresh_token|error_description|error_code|provider_token)=/.test(location.hash)) {
        history.replaceState(history.state, '', location.pathname + location.search);
      } else if (location.href.slice(-1) === '#') {
        history.replaceState(history.state, '', location.pathname + location.search);
      }
    } catch (e) {}
  }

  function ensureReady() {
    if (readyPromise) return readyPromise;
    var c = getClient();
    if (!c) { readyPromise = Promise.resolve(null); authResolved = true; return readyPromise; }
    readyPromise = c.auth.getSession().then(function (r) {
      user = (r && r.data && r.data.session && r.data.session.user) ? r.data.session.user : null;
      authResolved = true;
      if (!user) {
        var h = '';
        try { h = location.hash || ''; } catch (e) {}
        if (/error_description=|error_code=/.test(h)) {
          setTimeout(function () { toast(tr('err.oauth', 'Google 로그인이 완료되지 않았어요. 다시 시도해 주세요.')); }, 300);
        }
      }
      cleanUrlHash();
      try { c.auth.onAuthStateChange(function (ev, session) {
        user = session ? session.user : null;
        authResolved = true;
        if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT' || ev === 'USER_UPDATED') {
          setTimeout(function () { cleanUrlHash(); notifyAllAndRender(); }, 0);
        }
      }); } catch (e) {}
      notifyAllAndRender();
      return user;
    }).catch(function () {
      authResolved = true;
      user = null;
      return null;
    });
    return readyPromise;
  }

  /* ---------- 공개 API ---------- */
  function getUser() { return user; }
  function getUserAsync() { return ensureReady().then(function () { return user; }); }
  function isSignedIn() { return !!user; }

  function signInWithGoogle(returnUrl) {
    var c = getClient();
    if (!c) return Promise.reject(new Error('auth_unavailable'));
    var back = returnUrl || (location.origin + location.pathname + location.search);
    back = String(back).split('#')[0]; /* 결과는 모두 쿼리로 재현되므로 해시는 떼고 보낸다 */
    return c.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: back }
    }).then(function (r) {
      if (r && r.error) throw r.error;
      return r;
    });
  }

  function signOut() {
    var c = getClient();
    if (!c) return Promise.resolve({ ok: true });
    return c.auth.signOut().then(function (r) {
      user = null;
      try { sessionStorage.removeItem(PENDING_KEY); } catch (e) {}
      notifyAll();
      return { ok: !(r && r.error), error: r && r.error ? r.error.message : null };
    }).catch(function (e) { return { ok: false, error: String(e && e.message || e) }; });
  }

  function saveResult(service, resultCode, payload) {
    return ensureReady().then(function () {
      if (!user) return { ok: false, error: 'not_signed_in' };
      var c = getClient();
      if (!c) return { ok: false, error: 'auth_unavailable' };
      var row = {
        user_id: user.id,
        service: String(service || 'saju'),
        result_code: resultCode ? String(resultCode).slice(0, 80) : null,
        payload: (payload && typeof payload === 'object') ? payload : {}
      };
      return c.from(TABLE_RESULTS).insert(row).select('id, created_at').single().then(function (r) {
        if (r.error) return { ok: false, error: r.error.message || 'insert_failed', code: r.error.code || null };
        return { ok: true, data: r.data };
      });
    }).catch(function (e) { return { ok: false, error: String(e && e.message || e) }; });
  }

  var listCache = { at: 0, data: null, uid: null };
  function invalidateCache() { listCache = { at: 0, data: null, uid: null }; }

  function listResults(force) {
    return ensureReady().then(function () {
      if (!user) return { ok: false, error: 'not_signed_in', data: [] };
      var now = Date.now();
      if (!force && listCache.data && listCache.uid === user.id && (now - listCache.at) < 15000) {
        return { ok: true, data: listCache.data };
      }
      var c = getClient();
      if (!c) return { ok: false, error: 'auth_unavailable', data: [] };
      return c.from(TABLE_RESULTS)
        .select('id, service, result_code, payload, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100)
        .then(function (r) {
          if (r.error) return { ok: false, error: r.error.message || 'select_failed', data: [] };
          listCache = { at: Date.now(), data: r.data || [], uid: user.id };
          return { ok: true, data: r.data || [] };
        });
    }).catch(function (e) { return { ok: false, error: String(e && e.message || e), data: [] }; });
  }

  function deleteResult(id) {
    return ensureReady().then(function () {
      if (!user) return { ok: false, error: 'not_signed_in' };
      var c = getClient();
      if (!c) return { ok: false, error: 'auth_unavailable' };
      return c.from(TABLE_RESULTS).delete().eq('id', id).eq('user_id', user.id).then(function (r) {
        if (r.error) return { ok: false, error: r.error.message || 'delete_failed' };
        invalidateCache();
        return { ok: true };
      });
    }).catch(function (e) { return { ok: false, error: String(e && e.message || e) }; });
  }

  function hasEntitlement(productCode) {
    return ensureReady().then(function () {
      if (!user || !productCode) return false;
      var c = getClient();
      if (!c) return false;
      return c.from(TABLE_ENTITLEMENTS)
        .select('product_code, status')
        .eq('user_id', user.id)
        .eq('product_code', String(productCode))
        .eq('status', 'active')
        .limit(1)
        .then(function (r) { return !r.error && !!(r.data && r.data.length); })
        .catch(function () { return false; });
    });
  }

  /* ---------- 로그인 후 저장 이어하기 (pending) ---------- */
  function setPending(service, resultCode) {
    try {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify({
        service: service || null,
        resultCode: resultCode || null,
        url: currentRelUrl(),
        at: Date.now()
      }));
    } catch (e) {}
  }
  function takePending(service, resultCode) {
    try {
      var raw = sessionStorage.getItem(PENDING_KEY);
      if (!raw) return false;
      var p = JSON.parse(raw);
      if (!p || Date.now() - (p.at || 0) > 30 * 60 * 1000) { sessionStorage.removeItem(PENDING_KEY); return false; }
      if (p.service && service && p.service !== service) return false;
      if (p.resultCode && resultCode && p.resultCode !== resultCode) return false;
      sessionStorage.removeItem(PENDING_KEY);
      return true;
    } catch (e) { return false; }
  }

  /* 로그인이 안 돼 있으면 지금 결과를 저장하겠다는 뜻을 남기고 Google 로그인으로 보낸다 */
  function ensureLoginForSave(service, resultCode) {
    if (user) return Promise.resolve(true);
    setPending(service, resultCode);
    gtag('auth_login_click', { from: 'save', service: service || 'unknown' });
    return signInWithGoogle(location.href).then(function () { return false; }).catch(function () {
      toast(tr('err.login', 'Google 로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.'));
      return false;
    });
  }

  /* ---------- 상태 변화 알림 ---------- */
  var listeners = [];
  function onAuthChange(fn) { if (typeof fn === 'function' && listeners.indexOf(fn) === -1) listeners.push(fn); }
  function notifyAll() {
    for (var i = 0; i < listeners.length; i++) { try { listeners[i](user); } catch (e) {} }
  }

  /* ---------- 상단 바 계정 칩 ---------- */
  var chipEl = null;
  function mountAuthChip() {
    if (chipEl) return;
    var nav = document.querySelector('nav.topbar');
    if (!nav) return;
    chipEl = document.createElement('span');
    chipEl.className = 'topbar__auth';
    chipEl.id = 'hj-auth-chip';
    chipEl.innerHTML =
      '<button class="hj-auth-btn" id="hj-auth-btn" type="button">' +
        '<span class="hj-auth-btn__dot" aria-hidden="true"></span>' +
        '<span class="hj-auth-btn__label" id="hj-auth-btn-label"></span>' +
      '</button>';
    nav.appendChild(chipEl);
    var btn = chipEl.querySelector('#hj-auth-btn');
    btn.addEventListener('click', function () {
      gtag('auth_chip_click', { signed_in: user ? 1 : 0, page: pageName() });
      if (user) openRecords();
      else {
        gtag('auth_login_click', { from: 'header', page: pageName() });
        signInWithGoogle(location.href).catch(function () {
          toast(tr('err.login', 'Google 로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.'));
        });
      }
    });
    renderAuthChip();
  }
  function renderAuthChip() {
    if (!chipEl) return;
    var btn = chipEl.querySelector('#hj-auth-btn');
    var label = chipEl.querySelector('#hj-auth-btn-label');
    if (!btn || !label) return;
    if (user) {
      btn.classList.add('is-in');
      label.textContent = tr('chip.records', '내 기록');
      btn.setAttribute('aria-label', tr('chip.records_aria', '내 기록 보기 — Google 계정으로 로그인됨'));
    } else {
      btn.classList.remove('is-in');
      label.textContent = tr('chip.login', 'Google 로그인');
      btn.setAttribute('aria-label', tr('chip.login_aria', 'Google 계정으로 로그인'));
    }
  }

  /* ---------- 결과 저장 막대 ---------- */
  var current = null;
  var saving = false;

  function mountSaveBar(container, opts) {
    if (!container || !opts) return;
    opts = opts || {};
    var payload = opts.payload || {};
    if (!payload.url) payload.url = opts.url ? String(opts.url) : currentRelUrl();
    current = {
      service: opts.service || 'saju',
      resultCode: opts.resultCode ? String(opts.resultCode) : null,
      payload: payload,
      title: opts.title || '',
      name: opts.name || ''
    };
    var paper = container.querySelector('.scroll__paper') || container;
    var old = paper.querySelector('#hj-save');
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var bar = document.createElement('div');
    bar.className = 'hj-save';
    bar.id = 'hj-save';
    bar.innerHTML =
      '<div class="hj-save__text">' +
        '<p class="hj-save__title" id="hj-save-title"></p>' +
        '<p class="hj-save__sub" id="hj-save-sub"></p>' +
      '</div>' +
      '<div class="hj-save__actions">' +
        '<button class="btn btn--gold btn--sm hj-save__btn" id="hj-save-btn" type="button"></button>' +
        '<button class="hj-btn hj-btn--ghost hj-save__rec" id="hj-save-records" type="button" hidden></button>' +
      '</div>';
    var firstActions = paper.querySelector('.result__actions');
    if (firstActions && firstActions.parentNode === paper) paper.insertBefore(bar, firstActions);
    else {
      var funnel = paper.querySelector('.fun-next-saju');
      if (funnel && funnel.parentNode === paper) paper.insertBefore(bar, funnel);
      else paper.appendChild(bar);
    }
    var btn = bar.querySelector('#hj-save-btn');
    var rec = bar.querySelector('#hj-save-records');
    btn.addEventListener('click', function () {
      if (!current) return;
      gtag('auth_save_click', { service: current.service, signed_in: user ? 1 : 0 });
      if (!user) { ensureLoginForSave(current.service, current.resultCode); return; }
      if (btn.getAttribute('data-state') === 'saved') { openRecords(); return; }
      doSave();
    });
    rec.addEventListener('click', function () { openRecords(); });
    refreshSaveBar(false);
  }

  function findSaved(service, resultCode, url) {
    return listResults().then(function (r) {
      if (!r.ok) return null;
      for (var i = 0; i < r.data.length; i++) {
        var it = r.data[i];
        var pl = it.payload || {};
        if (it.service === service && (it.result_code || null) === (resultCode || null) && pl.url === url) return it;
      }
      return null;
    });
  }

  function refreshSaveBar(forceList) {
    var bar = document.getElementById('hj-save');
    if (!bar || !current) return;
    var titleEl = bar.querySelector('#hj-save-title');
    var subEl = bar.querySelector('#hj-save-sub');
    var btn = bar.querySelector('#hj-save-btn');
    var rec = bar.querySelector('#hj-save-records');
    if (!titleEl || !subEl || !btn || !rec) return;
    rec.textContent = tr('save.records_btn', '내 기록 보기');

    if (!authResolved && !user) {
      titleEl.textContent = tr('save.title', '이 결과를 내 기록에 저장해 두기');
      subEl.textContent = tr('save.sub', '로그인 확인 중…');
      btn.textContent = tr('save.btn', '내 결과 저장하기'); btn.disabled = true; rec.hidden = true;
      return;
    }
    if (!user) {
      titleEl.textContent = tr('save.title', '이 결과를 내 기록에 저장해 두기');
      subEl.textContent = tr('save.sub', 'Google 로그인하면 이 결과를 「내 기록」에 저장해 두고 어느 기기에서나 다시 열 수 있어요. 로그인은 선택이에요 — 하지 않아도 이 결과는 그대로 보여요.');
      btn.textContent = tr('save.btn_login', '내 결과 저장하기 · Google 로그인');
      btn.disabled = false; btn.setAttribute('data-state', 'login'); btn.hidden = false; rec.hidden = true;
      return;
    }
    btn.disabled = true;
    btn.textContent = tr('save.checking', '확인 중…');
    findSaved(current.service, current.resultCode, current.payload.url).then(function (existing) {
      var b2 = document.getElementById('hj-save-btn');
      if (!b2 || !current) return;
      if (existing) {
        titleEl.textContent = tr('save.saved_title', '내 기록에 저장됐어요');
        subEl.textContent = tr('save.sub_saved', '{email} 계정의 「내 기록」에서 언제든 다시 볼 수 있어요.', {
          email: (user && user.email) ? user.email : tr('save.account', 'Google 계정')
        });
        b2.textContent = tr('save.records_btn', '내 기록 보기');
        b2.disabled = false; b2.setAttribute('data-state', 'saved');
        rec.hidden = true;
        return;
      }
      titleEl.textContent = tr('save.title_in', '내 결과 저장하기');
      subEl.textContent = tr('save.sub_in', '{email} 계정으로 로그인됨 · 이 결과를 저장해 두면 어느 기기에서나 다시 볼 수 있어요.', {
        email: (user && user.email) ? user.email : tr('save.account', 'Google 계정')
      });
      b2.textContent = tr('save.btn_in', '이 결과 저장하기');
      b2.disabled = false; b2.setAttribute('data-state', 'new');
      if (takePending(current.service, current.resultCode)) doSave();
    });
    void forceList;
  }

  function doSave() {
    if (!current || saving) return Promise.resolve();
    var c = current;
    saving = true;
    var btn = document.getElementById('hj-save-btn');
    if (btn) { btn.disabled = true; btn.textContent = tr('save.saving', '저장 중…'); }
    return findSaved(c.service, c.resultCode, c.payload.url).then(function (existing) {
      if (existing) {
        saving = false;
        toast(tr('save.already', '이미 내 기록에 저장돼 있어요.'));
        refreshSaveBar(true);
        return;
      }
      return saveResult(c.service, c.resultCode, c.payload).then(function (r) {
        saving = false;
        if (r.ok) {
          invalidateCache();
          gtag('auth_save_result', { service: c.service });
          toast(tr('save.done', '내 기록에 저장했어요. 「내 기록」에서 다시 볼 수 있어요.'));
          refreshSaveBar(true);
          var modal = document.getElementById('hj-records-modal');
          if (modal && !modal.hidden) openRecords();
        } else if (r.error === 'not_signed_in') {
          ensureLoginForSave(c.service, c.resultCode);
        } else {
          toast(tr('save.fail', '저장하지 못했어요. 잠시 후 다시 시도해 주세요.'));
          refreshSaveBar(true);
        }
      });
    });
  }

  /* ---------- 내 기록 모달 ---------- */
  var modalEl = null;
  var lastFocus = null;
  var SVC_LABEL = {
    saju: { ko: '테마 사주', en: 'Saju reading', ja: 'テーマ四柱', zh: '主题四柱' },
    newyear: { ko: '2027 신년사주', en: '2027 New Year Saju', ja: '2027 新年四柱', zh: '2027 新年四柱' },
    match: { ko: '둘이 궁합', en: 'Compatibility', ja: '二人の相性', zh: '两人合盘' }
  };
  function svcLabel(code) {
    var s = SVC_LABEL[code] || { ko: code || '결과' };
    var lang = 'ko';
    try { if (window.SajuI18n && SajuI18n.getLang) lang = SajuI18n.getLang(); } catch (e) {}
    return s[lang] || s.en || s.ko;
  }
  function fmtDate(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      var p = function (n) { return (n < 10 ? '0' : '') + n; };
      return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    } catch (e) { return ''; }
  }

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.className = 'hj-modal';
    modalEl.id = 'hj-records-modal';
    modalEl.hidden = true;
    modalEl.innerHTML =
      '<div class="hj-modal__dim" data-hj-close></div>' +
      '<div class="hj-modal__card" role="dialog" aria-modal="true" aria-labelledby="hj-records-title">' +
        '<header class="hj-modal__head">' +
          '<div>' +
            '<p class="hj-modal__eyebrow">' + esc(tr('records.eyebrow', '사주 한 장 · 내 기록')) + '</p>' +
            '<h2 class="hj-modal__title" id="hj-records-title">' + esc(tr('records.title', '내 저장 결과')) + '</h2>' +
            '<p class="hj-modal__who" id="hj-records-who"></p>' +
          '</div>' +
          '<button class="hj-modal__x" type="button" data-hj-close aria-label="' + esc(tr('records.close', '닫기')) + '">✕</button>' +
        '</header>' +
        '<div class="hj-modal__body" id="hj-records-body" aria-live="polite"></div>' +
        '<footer class="hj-modal__foot">' +
          '<button class="hj-btn hj-btn--ghost" id="hj-records-signout" type="button">' + esc(tr('records.signout', '로그아웃')) + '</button>' +
          '<button class="hj-btn hj-btn--ghost" type="button" data-hj-close>' + esc(tr('records.close', '닫기')) + '</button>' +
        '</footer>' +
      '</div>';
    document.body.appendChild(modalEl);
    modalEl.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t.closest && t.closest('[data-hj-close]')) { closeRecords(); return; }
      var del = t.closest ? t.closest('[data-hj-del]') : null;
      if (del) {
        var id = del.getAttribute('data-hj-del');
        if (del.getAttribute('data-confirm') !== '1') {
          del.setAttribute('data-confirm', '1');
          del.textContent = tr('records.confirm_del', '한 번 더 누르면 삭제돼요');
          return;
        }
        del.disabled = true;
        deleteResult(id).then(function (r) {
          if (!r.ok) { toast(tr('records.del_fail', '삭제하지 못했어요. 잠시 후 다시 시도해 주세요.')); del.disabled = false; return; }
          toast(tr('records.deleted', '내 기록에서 삭제했어요.'));
          openRecords();
        });
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && modalEl && !modalEl.hidden) closeRecords();
    });
    var so = modalEl.querySelector('#hj-records-signout');
    so.addEventListener('click', function () {
      signOut().then(function () {
        closeRecords();
        toast(tr('records.signed_out', '로그아웃했어요.'));
      });
    });
    return modalEl;
  }

  function closeRecords() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.classList.remove('hj-modal-open');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  function openRecords() {
    ensureModal();
    lastFocus = document.activeElement;
    modalEl.hidden = false;
    document.body.classList.add('hj-modal-open');
    gtag('auth_records_open', {});
    var who = modalEl.querySelector('#hj-records-who');
    var body = modalEl.querySelector('#hj-records-body');
    who.textContent = user && user.email ? user.email : '';
    body.innerHTML = '<p class="hj-rec__loading">' + esc(tr('records.loading', '불러오는 중…')) + '</p>';
    listResults(true).then(function (r) {
      if (!user) {
        body.innerHTML = '<p class="hj-rec__empty">' + esc(tr('records.signin_needed', '로그인이 필요해요.')) + '</p>';
        return;
      }
      if (!r.ok) {
        body.innerHTML = '<p class="hj-rec__empty">' + esc(tr('records.load_fail', '기록을 불러오지 못했어요. 잠시 후 다시 열어 보세요.')) + '</p>';
        return;
      }
      if (!r.data.length) {
        body.innerHTML =
          '<div class="hj-rec__empty">' +
            '<p>' + esc(tr('records.empty', '아직 저장한 결과가 없어요. 사주 결과 화면 아래 「내 결과 저장하기」를 누르면 여기에 모여요.')) + '</p>' +
            '<p class="hj-rec__empty-links">' +
              '<a class="btn btn--gold btn--sm" href="newyear.html">' + esc(tr('records.go_newyear', '2027 신년사주 보기 →')) + '</a>' +
              '<a class="btn btn--ghost btn--sm" href="saju.html?t=building">' + esc(tr('records.go_saju', '테마 사주 보기 →')) + '</a>' +
              '<a class="btn btn--ghost btn--sm" href="match.html">' + esc(tr('records.go_match', '둘이 궁합 보기 →')) + '</a>' +
            '</p>' +
          '</div>';
        return;
      }
      var html = '';
      for (var i = 0; i < r.data.length; i++) {
        var it = r.data[i];
        var p = it.payload || {};
        var url = relUrl(p.url);
        var title = p.title || svcLabel(it.service);
        html += '<article class="hj-rec" data-id="' + esc(it.id) + '">' +
          '<div class="hj-rec__top"><span class="hj-rec__badge">' + esc(svcLabel(it.service)) + '</span>' +
            '<time class="hj-rec__date" datetime="' + esc(it.created_at || '') + '">' + esc(fmtDate(it.created_at)) + '</time></div>' +
          '<h3 class="hj-rec__title">' + esc(title) + '</h3>' +
          (p.name ? '<p class="hj-rec__who">' + esc(p.name) + '</p>' : '') +
          (p.summary ? '<p class="hj-rec__sum">' + esc(p.summary) + '</p>' : '') +
          '<div class="hj-rec__actions">' +
            (url ? '<a class="btn btn--gold btn--sm" data-hj-open href="' + esc(url) + '">' + esc(tr('records.reopen', '다시 열기 →')) + '</a>'
                 : '<span class="hj-btn hj-btn--ghost is-disabled">' + esc(tr('records.no_link', '주소 없음')) + '</span>') +
            '<button class="hj-btn hj-btn--danger" type="button" data-hj-del="' + esc(it.id) + '">' + esc(tr('records.delete', '삭제')) + '</button>' +
          '</div>' +
        '</article>';
      }
      body.innerHTML = html;
      var opens = body.querySelectorAll('[data-hj-open]');
      for (var k = 0; k < opens.length; k++) {
        opens[k].addEventListener('click', function (ev) {
          if (window.SajuI18n && SajuI18n.getLang && SajuI18n.getLang() !== 'ko') {
            ev.preventDefault();
            var h = this.getAttribute('href');
            location.href = h + (h.indexOf('?') === -1 ? '?lang=' : '&lang=') + SajuI18n.getLang();
          }
        });
      }
    });
  }

  /* ---------- 홈(index.html) 내 결과 보관함 카드 ---------- */
  function mountHomeCard() {
    if (!document.body.classList.contains('page-home')) return;
    if (document.getElementById('hj-home-card')) return;
    var main = document.getElementById('main');
    if (!main) return;
    var sec = document.createElement('section');
    sec.className = 'hj-home-card';
    sec.id = 'hj-home-card';
    sec.setAttribute('aria-label', tr('home.aria', '내 결과 보관함'));
    sec.innerHTML =
      '<p class="hj-home-card__eyebrow">' + esc(tr('home.eyebrow', '내 결과 보관함')) + '</p>' +
      '<p class="hj-home-card__title">' + esc(tr('home.title', '본 사주를 저장해 두고, 어느 기기에서나 다시 볼 수 있어요')) + '</p>' +
      '<p class="hj-home-card__sub" id="hj-home-card-sub"></p>' +
      '<div class="hj-home-card__actions">' +
        '<button class="btn btn--gold btn--sm" id="hj-home-card-btn" type="button"></button>' +
        '<button class="hj-btn hj-btn--ghost" id="hj-home-card-rec" type="button" hidden>' + esc(tr('records.records_btn', '내 기록 보기')) + '</button>' +
      '</div>';
    var fb = main.querySelector('.fb-invite');
    if (fb && fb.parentNode === main) main.insertBefore(sec, fb);
    else main.appendChild(sec);
    var btn = sec.querySelector('#hj-home-card-btn');
    var rec = sec.querySelector('#hj-home-card-rec');
    btn.addEventListener('click', function () {
      if (user) { openRecords(); return; }
      gtag('auth_login_click', { from: 'home', page: 'index' });
      signInWithGoogle(location.href).catch(function () {
        toast(tr('err.login', 'Google 로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.'));
      });
    });
    rec.addEventListener('click', function () { openRecords(); });
    renderHomeCard();
  }
  function renderHomeCard() {
    var sec = document.getElementById('hj-home-card');
    if (!sec) return;
    var sub = sec.querySelector('#hj-home-card-sub');
    var btn = sec.querySelector('#hj-home-card-btn');
    var rec = sec.querySelector('#hj-home-card-rec');
    if (!sub || !btn || !rec) return;
    if (document.body.classList.contains('page-home')) {
      var eyebrow = sec.querySelector('.hj-home-card__eyebrow');
      var title = sec.querySelector('.hj-home-card__title');
      if (eyebrow) eyebrow.textContent = tr('home.eyebrow', '내 결과 보관함');
      if (title) title.textContent = tr('home.title', '본 사주를 저장해 두고, 어느 기기에서나 다시 볼 수 있어요');
      sec.setAttribute('aria-label', tr('home.aria', '내 결과 보관함'));
      rec.textContent = tr('records.records_btn', '내 기록 보기');
    }
    if (user) {
      sub.textContent = tr('home.sub_in', '{email} 계정으로 로그인됨 · 저장한 결과는 내 기록에서 다시 볼 수 있어요.', {
        email: user.email || tr('save.account', 'Google 계정')
      });
      btn.textContent = tr('records.records_btn', '내 기록 보기');
      rec.hidden = true;
      listResults().then(function (r) {
        if (!r.ok) return;
        sub.textContent = tr('home.sub_count', '{email} 계정 · 저장한 결과 {n}개 · 「내 기록」에서 다시 볼 수 있어요.', {
          email: user && user.email ? user.email : tr('save.account', 'Google 계정'), n: r.data.length
        });
      });
    } else if (authResolved) {
      sub.textContent = tr('home.sub', '무료 사주는 로그인 없이 그대로 볼 수 있어요. 결과 화면의 「내 결과 저장하기」를 누르면 Google 로그인으로 내 기록에 저장해 두고, 다른 기기에서도 다시 열 수 있어요.');
      btn.textContent = tr('chip.login', 'Google 로그인');
      rec.hidden = true;
    } else {
      sub.textContent = tr('home.sub_loading', '로그인 상태 확인 중…');
      btn.textContent = tr('chip.login', 'Google 로그인');
      rec.hidden = true;
    }
  }

  function pageName() {
    var f = (location.pathname || '').split('/').pop() || '';
    f = f.replace(/\.html?$/i, '');
    return f || 'index';
  }

  function notifyAllAndRender() {
    renderAuthChip();
    renderHomeCard();
    if (current) refreshSaveBar(false);
    if (modalEl && !modalEl.hidden) {
      /* 언어가 바뀌면 모달을 다시 그린다 */
      openRecords();
    }
    notifyAll();
  }

  /* ---------- 시작 ---------- */
  function boot() {
    ensureReady();
    mountAuthChip();
    mountHomeCard();
    document.addEventListener('saju:langchange', function () {
      try { notifyAllAndRender(); } catch (e) {}
    });
  }

  window.HanjangAuth = {
    url: SUPABASE_URL,
    getUser: getUser,
    getUserAsync: getUserAsync,
    isSignedIn: isSignedIn,
    signInWithGoogle: signInWithGoogle,
    signOut: signOut,
    saveResult: saveResult,
    listResults: listResults,
    deleteResult: deleteResult,
    hasEntitlement: hasEntitlement,
    ensureLoginForSave: ensureLoginForSave,
    mountSaveBar: mountSaveBar,
    saveCurrent: doSave,
    openRecords: openRecords,
    closeRecords: closeRecords,
    onAuthChange: onAuthChange,
    refresh: notifyAllAndRender,
    pageName: pageName
  };

  /* ---------- 4개 국어 사전 (i18n.js 가 있는 페이지에서만 쓰인다. 한국어는 원문 fallback) ---------- */
  try {
    if (window.SajuI18n && window.SajuI18n.addDict) {
      window.SajuI18n.addDict({
        en: {
          auth: {
            'chip.login': 'Google sign-in',
            'chip.login_aria': 'Sign in with Google',
            'chip.records': 'My records',
            'chip.records_aria': 'My saved readings — signed in with Google',
            'save.title': 'Keep this reading in My records',
            'save.sub': 'Sign in with Google to save this reading to My records and reopen it on any device. Signing in is optional — the reading stays free and visible without it.',
            'save.btn': 'Save my reading',
            'save.btn_login': 'Save my reading · Google sign-in',
            'save.title_in': 'Save to My records',
            'save.sub_in': 'Signed in as {email}. Save this reading to reopen it on any device.',
            'save.btn_in': 'Save this reading',
            'save.saving': 'Saving…',
            'save.checking': 'Checking…',
            'save.saved_title': 'Saved to My records',
            'save.sub_saved': 'You can reopen it anytime from My records on {email}.',
            'save.done': 'Saved to My records. You can reopen it in “My records”.',
            'save.fail': 'Could not save. Please try again in a moment.',
            'save.already': 'This reading is already saved in My records.',
            'save.records_btn': 'My records',
            'save.account': 'Google account',
            'err.login': 'Could not start Google sign-in. Please try again in a moment.',
            'err.oauth': 'Google sign-in was not completed. Please try again.',
            'records.eyebrow': 'Saju Han Jang · My records',
            'records.title': 'My saved readings',
            'records.loading': 'Loading…',
            'records.empty': 'No saved readings yet. Tap “Save my reading” below any reading and it will appear here.',
            'records.empty_links': '',
            'records.go_newyear': '2027 New Year Saju →',
            'records.go_saju': 'Theme saju →',
            'records.go_match': 'Compatibility →',
            'records.reopen': 'Open again →',
            'records.delete': 'Delete',
            'records.confirm_del': 'Tap again to delete',
            'records.deleted': 'Deleted from My records.',
            'records.del_fail': 'Could not delete. Please try again in a moment.',
            'records.signout': 'Sign out',
            'records.signed_out': 'Signed out.',
            'records.close': 'Close',
            'records.records_btn': 'My records',
            'records.no_link': 'No link',
            'records.signin_needed': 'Please sign in.',
            'records.load_fail': 'Could not load your records. Please reopen in a moment.',
            'home.aria': 'My reading shelf',
            'home.eyebrow': 'My records',
            'home.title': 'Keep the readings you took and reopen them on any device',
            'home.sub': 'All free readings stay open without signing in. Tap “Save my reading” on a result page to sign in with Google and keep it in My records — ready on any device.',
            'home.sub_in': 'Signed in as {email} · reopen your saved readings from My records.',
            'home.sub_count': '{email} · {n} saved reading(s) · reopen from My records.',
            'home.sub_loading': 'Checking sign-in status…'
          }
        },
        ja: {
          auth: {
            'chip.login': 'Google ログイン',
            'chip.login_aria': 'Google アカウントでログイン',
            'chip.records': 'マイ記録',
            'chip.records_aria': '保存した結果 — Google アカウントでログイン中',
            'save.title': 'この結果をマイ記録に残す',
            'save.sub': 'Google でログインすると、この結果を「マイ記録」に保存し、どの端末からでも開けます。ログインは任意です — しなくても結果はそのまま見られます。',
            'save.btn': '結果を保存する',
            'save.btn_login': '結果を保存 · Google ログイン',
            'save.title_in': 'マイ記録に保存',
            'save.sub_in': '{email} でログイン中 · 保存するとどの端末からでも開けます。',
            'save.btn_in': 'この結果を保存',
            'save.saving': '保存中…',
            'save.checking': '確認中…',
            'save.saved_title': 'マイ記録に保存済み',
            'save.sub_saved': '{email} の「マイ記録」からいつでも開けます。',
            'save.done': 'マイ記録に保存しました。「マイ記録」から開けます。',
            'save.fail': '保存できませんでした。しばらくしてからもう一度お試しください。',
            'save.already': 'この結果はすでにマイ記録に保存されています。',
            'save.records_btn': 'マイ記録',
            'save.account': 'Google アカウント',
            'err.login': 'Google ログインを開始できませんでした。しばらくしてからもう一度お試しください。',
            'err.oauth': 'Google ログインが完了しませんでした。もう一度お試しください。',
            'records.eyebrow': 'サジュハンジャン · マイ記録',
            'records.title': '保存した結果',
            'records.loading': '読み込み中…',
            'records.empty': 'まだ保存した結果はありません。結果画面の「結果を保存する」を押すとここに集まります。',
            'records.go_newyear': '2027 新年四柱を見る →',
            'records.go_saju': 'テーマ四柱を見る →',
            'records.go_match': '二人の相性を見る →',
            'records.reopen': 'もう一度開く →',
            'records.delete': '削除',
            'records.confirm_del': 'もう一度押すと削除します',
            'records.deleted': 'マイ記録から削除しました。',
            'records.del_fail': '削除できませんでした。しばらくしてからもう一度お試しください。',
            'records.signout': 'ログアウト',
            'records.signed_out': 'ログアウトしました。',
            'records.close': '閉じる',
            'records.records_btn': 'マイ記録',
            'records.no_link': 'リンクなし',
            'records.signin_needed': 'ログインが必要です。',
            'records.load_fail': '記録を読み込めませんでした。しばらくしてから開き直してください。',
            'home.aria': 'マイ結果ボックス',
            'home.eyebrow': 'マイ記録',
            'home.title': '見た四柱を残して、どの端末からでもまた見る',
            'home.sub': '無料の四柱はログインなしでそのまま見られます。結果画面の「結果を保存する」を押すと Google ログインでマイ記録に保存し、他の端末でも開けます。',
            'home.sub_in': '{email} でログイン中 · 保存した結果はマイ記録から開けます。',
            'home.sub_count': '{email} · 保存した結果 {n} 件 · マイ記録から開けます。',
            'home.sub_loading': 'ログイン状態を確認中…'
          }
        },
        zh: {
          auth: {
            'chip.login': 'Google 登录',
            'chip.login_aria': '使用 Google 账号登录',
            'chip.records': '我的记录',
            'chip.records_aria': '已保存的结果 — 已用 Google 登录',
            'save.title': '把这个结果存进我的记录',
            'save.sub': '用 Google 登录后，可把这个结果保存到「我的记录」，在任何设备上重新打开。登录可选 — 不登录也能照常查看结果。',
            'save.btn': '保存我的结果',
            'save.btn_login': '保存我的结果 · Google 登录',
            'save.title_in': '保存到我的记录',
            'save.sub_in': '已用 {email} 登录 · 保存后可在任何设备重新打开。',
            'save.btn_in': '保存这个结果',
            'save.saving': '保存中…',
            'save.checking': '确认中…',
            'save.saved_title': '已保存到我的记录',
            'save.sub_saved': '可随时在 {email} 的「我的记录」中重新打开。',
            'save.done': '已保存到我的记录，可在「我的记录」中重新打开。',
            'save.fail': '保存失败，请稍后再试。',
            'save.already': '这个结果已保存在我的记录中。',
            'save.records_btn': '我的记录',
            'save.account': 'Google 账号',
            'err.login': '无法开始 Google 登录，请稍后再试。',
            'err.oauth': 'Google 登录未完成，请再试一次。',
            'records.eyebrow': '四柱一张 · 我的记录',
            'records.title': '我保存的结果',
            'records.loading': '加载中…',
            'records.empty': '还没有保存的结果。在结果页面点「保存我的结果」，就会出现在这里。',
            'records.go_newyear': '查看 2027 新年四柱 →',
            'records.go_saju': '查看主题四柱 →',
            'records.go_match': '查看两人合盘 →',
            'records.reopen': '再次打开 →',
            'records.delete': '删除',
            'records.confirm_del': '再点一次即删除',
            'records.deleted': '已从我的记录中删除。',
            'records.del_fail': '删除失败，请稍后再试。',
            'records.signout': '退出登录',
            'records.signed_out': '已退出登录。',
            'records.close': '关闭',
            'records.records_btn': '我的记录',
            'records.no_link': '无链接',
            'records.signin_needed': '需要登录。',
            'records.load_fail': '无法加载记录，请稍后重新打开。',
            'home.aria': '我的结果收藏',
            'home.eyebrow': '我的记录',
            'home.title': '把看过的四柱存下来，在任何设备上再看',
            'home.sub': '免费四柱不登录也能照常查看。在结果页面点「保存我的结果」，用 Google 登录即可存入我的记录，在其他设备上也能打开。',
            'home.sub_in': '已用 {email} 登录 · 可在我的记录中重新打开保存的结果。',
            'home.sub_count': '{email} · 已保存 {n} 条结果 · 可在我的记录中打开。',
            'home.sub_loading': '正在确认登录状态…'
          }
        }
      });
    }
  } catch (e) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

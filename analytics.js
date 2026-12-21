/* 사주 한 장 — Google Analytics 4 방문 통계 (측정 ID G-FX72PQJCMX)
 *
 * 개인정보 보호 장치
 *  - 이 사이트의 주소에는 이름·생년월일·태어난 시각이 쿼리스트링으로 붙는다.
 *    예: saju.html?t=building&b=1999-09-13&h=13&g=m&n=김상원
 *  - 그 값이 Google로 전송되지 않도록, GA4에 보내는 page_location 은 쿼리스트링과 #해시를 뗀
 *    "출처 + 경로"(location.origin + location.pathname)만 쓴다.
 *  - 이전 페이지 주소(page_referrer)도 같은 방식으로 다듬어 보낸다.
 *  - GA4 관리 → 데이터 수집 및 수정 → 데이터 수정에서 URL 쿼리 매개변수 키
 *    (t, b, c, l, h, g, n, w, r, j, jf, s)를 "redacted"로 가려 두어 이중으로 막는다.
 *  - 향상된 측정의 "브라우저 방문 기록 이벤트를 토대로 한 페이지 변경사항"은 꺼 두었다
 *    (결과 화면에서 history.pushState 로 주소가 바뀔 때 다시 page_view 를 보내지 않는다).
 */
(function () {
  var GA_ID = 'G-FX72PQJCMX';

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  function clean(url) {
    try {
      var u = new URL(url, location.href);
      return u.origin + u.pathname;
    } catch (e) {
      return location.origin + location.pathname;
    }
  }

  var cleanPage = location.origin + location.pathname;

  gtag('js', new Date());

  var cfg = {
    page_location: cleanPage,
    page_title: document.title,
    send_page_view: true
  };
  if (document.referrer) cfg.page_referrer = clean(document.referrer);

  gtag('config', GA_ID, cfg);

  /* 결과 화면에서 history.pushState 로 주소에 입력값이 붙어도,
     이후 이벤트(스크롤·이탈 클릭 등)에 쿼리 없는 경로만 실리도록 고정한다. */
  gtag('set', 'page_location', cleanPage);
})();

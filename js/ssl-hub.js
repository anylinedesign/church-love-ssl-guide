/* SSL 안내 미리보기 인덱스(index.html) 동작
 * 왜 JS인가: 한 화면에서 모달/페이지 보기 전환, 페이지형 미리보기(iframe)의 사업군·넓이·높이 맞춤이 필요해서.
 *   - 보기 형태: 버튼 [data-hub-pick] → html[data-hub-mode], 주소 #page 로 공유 가능
 *   - 사업군: ssl-biz.js가 보내는 clssl:biz 이벤트를 받아 iframe 주소(page.html?biz=)를 바꾼다
 *   - 넓이: [data-hub-width] → 틀 넓이(--frame-w). 높이는 iframe 문서 높이에 맞춘다(같은 출처라 직접 읽음)
 */
(function () {
  'use strict';

  var html = document.documentElement;
  var frame = document.getElementById('ssl-hub-iframe');
  var frameBox = frame ? frame.parentNode : null;
  var pageLink = document.getElementById('ssl-hub-page-link');
  var currentBiz = 'church';

  function toArr(list) { return Array.prototype.slice.call(list); }
  function press(sel, attr, val) {
    toArr(document.querySelectorAll(sel)).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr) === val)); });
  }

  /* iframe 높이를 내용에 맞춘다. 사진이 늦게 뜨면 다시 맞춘다 */
  function fitFrame() {
    try {
      var doc = frame.contentDocument;
      if (!doc || !doc.body) { return; }
      frame.style.height = doc.documentElement.scrollHeight + 'px';
    } catch (e) { /* 다른 출처로 열린 경우: 기본 높이 유지 */ }
  }
  function loadPage() {
    if (!frame) { return; }
    var src = 'page.html?biz=' + currentBiz;
    if (pageLink) { pageLink.href = src; }
    if (html.getAttribute('data-hub-mode') === 'page' && frame.getAttribute('src') !== src) { frame.setAttribute('src', src); }
  }
  if (frame) {
    frame.addEventListener('load', function () {
      fitFrame();
      try {
        /* 사진이 늦게 뜨거나 근거를 펼치면 높이가 바뀌므로 다시 맞춘다 */
        if ('ResizeObserver' in window) { new ResizeObserver(fitFrame).observe(frame.contentDocument.body); }
        toArr(frame.contentDocument.images).forEach(function (img) { if (!img.complete) { img.addEventListener('load', fitFrame); } });
      } catch (e) { /* 무시 */ }
    });
  }

  function setMode(mode) {
    if (mode !== 'page') { mode = 'modal'; }
    html.setAttribute('data-hub-mode', mode);
    press('[data-hub-pick]', 'data-hub-pick', mode);
    toArr(document.querySelectorAll('[data-hub-panel]')).forEach(function (p) { p.hidden = p.getAttribute('data-hub-panel') !== mode; });
    if (mode === 'page') {
      if (window.CLSSLModal) { window.CLSSLModal.close(); }
      loadPage();
    }
    if (window.history && history.replaceState) { history.replaceState(null, '', mode === 'page' ? '#page' : location.pathname + location.search); }
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) { return; }
    var modeBtn = t.closest('[data-hub-pick]');
    if (modeBtn) { setMode(modeBtn.getAttribute('data-hub-pick')); return; }
    if (t.closest('[data-hub-open]') && window.CLSSLModal) { window.CLSSLModal.open(); return; }
    var wBtn = t.closest('[data-hub-width]');
    if (wBtn && frameBox) {
      var w = wBtn.getAttribute('data-hub-width');
      frameBox.style.setProperty('--frame-w', w + 'px');
      press('[data-hub-width]', 'data-hub-width', w);
      window.setTimeout(fitFrame, 300);   // 넓이 바뀐 뒤(전환 .25s) 높이 다시 맞춤
    }
  });

  document.addEventListener('clssl:biz', function (e) {
    currentBiz = e.detail.id;
    loadPage();
  });
  window.addEventListener('resize', fitFrame);

  /* ssl-biz.js가 먼저 실행되어 처음 사업군은 이미 정해졌다 */
  var modal = document.getElementById('clssl-modal');
  if (modal && modal.getAttribute('data-biz')) { currentBiz = modal.getAttribute('data-biz'); }
  setMode(location.hash === '#page' ? 'page' : 'modal');
})();

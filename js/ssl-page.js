/* SSL 안내 - 페이지 삽입판(#clssl-page) 동작
 * 왜 JS인가: 모달용 ssl-modal.js는 모달 열기·닫기·내부 스크롤에 묶여 있어, 페이지판에는 꼭 필요한 두 가지만 둔다.
 *   1) "근거" 버튼 → 맨 아래 근거·출처 펼치고 그 자리로 이동
 *   2) 섹션이 화면에 들어오면 살짝 올라오며 나타나기(움직임 줄이기 설정이거나 IntersectionObserver가 없으면 처음부터 다 보임)
 * 의존성 없음. 사업군 전환은 js/ssl-biz.js가 맡는다.
 */
(function () {
  'use strict';

  var root = document.getElementById('clssl-page');
  if (!root) { return; }

  /* 1) 근거 버튼 */
  root.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-clssl-refs]') : null;
    if (!btn) { return; }
    var refs = root.querySelector('.clssl-refs');
    if (!refs) { return; }
    refs.open = true;
    refs.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var sum = refs.querySelector('summary');
    if (sum) { sum.focus({ preventScroll: true }); }
  });

  /* 2) 나타나기 */
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var secs = Array.prototype.slice.call(root.querySelectorAll('.clssl-sec'));
  if (reduced || !('IntersectionObserver' in window)) {
    secs.forEach(function (s) { s.classList.add('is-in'); });
    return;
  }
  root.classList.add('clssl-anim-on');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  secs.forEach(function (s) { io.observe(s); });
})();

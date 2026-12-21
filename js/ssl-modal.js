/* 교회사랑넷 SSL 보안인증서 안내 모달 (1페이지 세로 스크롤판 · v3 크림 톤)
 * 전역 노출: window.CLSSLModal = { open(section), close() }
 *   section: 섹션 번호(1~6) 또는 id("what","risk","why","free","cost","done"). 생략하면 맨 위.
 * 의존성 없음. 마크업은 #clssl-modal (index.html 참고)
 * 쿼리(호스트 사이트 매개변수와 충돌하지 않도록 접두사 사용):
 *   ?clssl_open=1  /  ?clssl_section=cost  /  ?clssl_step=3   (section 또는 step이 있으면 자동으로 열림)
 */
(function () {
  'use strict';

  var root = document.getElementById('clssl-modal');
  if (!root) { return; }

  var dialog = root.querySelector('.clssl-dialog');
  var stage = root.querySelector('#clssl-stage');
  var fade = root.querySelector('#clssl-fade');
  var barI = root.querySelector('#clssl-bar-i');
  var sections = Array.prototype.slice.call(root.querySelectorAll('.clssl-sec'));
  var bands = Array.prototype.slice.call(root.querySelectorAll('.clssl-hero, .clssl-worry')).concat(sections);

  var FOCUSABLE = 'a[href], button:not([disabled]), summary, input, select, textarea, [tabindex]:not([tabindex="-1"])';

  var isOpen = false;
  var lastFocus = null;
  var locked = false;          // 스크롤 잠금 상태(닫힘 애니메이션 중에도 true)
  var prevBodyOverflow = '';
  var prevBodyPadding = '';
  var closeTimer = null;
  var downOnBg = false;
  var observer = null;
  var raf = 0;

  function reduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  sections.forEach(function (sec) {
    var h = sec.querySelector('.clssl-title');
    if (h) { h.setAttribute('tabindex', '-1'); }
  });

  /* ---------- 스크롤 진행 / 하단 페이드 ---------- */
  function updateScroll() {
    raf = 0;
    var max = stage.scrollHeight - stage.clientHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, stage.scrollTop / max)) : 0;
    barI.style.width = (p * 100).toFixed(1) + '%';
    fade.classList.toggle('is-on', max - stage.scrollTop > 6);
    // 화면 맨 아래에 걸린 띠(히어로·자주 듣는 말 띠 우선, 없으면 섹션) 배경색으로 페이드 색을 맞춤
    var y = stage.getBoundingClientRect().bottom - 2;
    for (var i = 0; i < bands.length; i++) {
      var r = bands[i].getBoundingClientRect();
      if (r.top <= y && y < r.bottom) {
        fade.style.setProperty('--fadebg', getComputedStyle(bands[i]).backgroundColor);
        break;
      }
    }
  }
  function queueUpdate() { if (!raf) { raf = window.requestAnimationFrame(updateScroll); } }
  stage.addEventListener('scroll', queueUpdate, { passive: true });
  window.addEventListener('resize', queueUpdate);

  /* ---------- 섹션 등장 애니메이션 ---------- */
  function startReveal() {
    sections.forEach(function (s) { s.classList.remove('is-in'); });
    if (observer) { observer.disconnect(); observer = null; }
    if (reduced() || !('IntersectionObserver' in window)) {
      root.classList.remove('clssl-anim-on');
      sections.forEach(function (s) { s.classList.add('is-in'); });
      return;
    }
    root.classList.add('clssl-anim-on');
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); observer.unobserve(en.target); }
      });
    }, { root: stage, threshold: 0.12 });
    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ---------- 섹션 찾기 / 이동 ---------- */
  function findSection(key) {
    if (key === undefined || key === null || key === '') { return null; }
    var n = parseInt(key, 10);
    if (!isNaN(n) && String(n) === String(key).trim()) { return sections[Math.min(Math.max(n, 1), sections.length) - 1]; }
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getAttribute('data-sec') === String(key)) { return sections[i]; }
    }
    return null;
  }

  function scrollToEl(el, instant) {
    var top = Math.max(0, el.offsetTop - 2);
    if (instant || reduced() || !stage.scrollTo) { stage.scrollTop = top; }
    else { stage.scrollTo({ top: top, behavior: 'smooth' }); }
  }

  function goTo(key, instant) {
    var el = findSection(key);
    if (!el) { return false; }
    scrollToEl(el, instant);
    var h = el.querySelector('.clssl-title');   // 키보드 사용자: 이동한 섹션 제목으로 포커스
    if (h) { h.focus({ preventScroll: true }); }
    return true;
  }

  /* ---------- 열기 / 닫기 ---------- */
  function lockScroll() {
    if (locked) { return; }   // 이미 잠겨 있으면(닫힘 애니메이션 중 재오픈) 원래 값을 덮어쓰지 않음
    locked = true;
    var sbw = window.innerWidth - document.documentElement.clientWidth;
    prevBodyOverflow = document.body.style.overflow;
    prevBodyPadding = document.body.style.paddingRight;
    document.body.style.overflow = 'hidden';
    document.documentElement.classList.add('clssl-lock-x');
    if (sbw > 0) { document.body.style.paddingRight = sbw + 'px'; }
  }
  function unlockScroll() {
    if (!locked) { return; }
    locked = false;
    document.body.style.overflow = prevBodyOverflow;
    document.documentElement.classList.remove('clssl-lock-x');
    document.body.style.paddingRight = prevBodyPadding;
  }

  function open(section) {
    if (isOpen) { goTo(section); return; }
    window.clearTimeout(closeTimer);
    if (!locked) { lastFocus = document.activeElement; }  // 처음 열 때만 열기 버튼을 기억
    isOpen = true;
    root.hidden = false;
    lockScroll();
    Array.prototype.forEach.call(root.querySelectorAll('details'), function (d) { d.open = false; });
    stage.scrollTop = 0;
    startReveal();
    var moved = goTo(section, true);
    updateScroll();
    window.requestAnimationFrame(function () { root.classList.add('is-open'); updateScroll(); });
    document.addEventListener('keydown', onKeydown, true);
    if (!moved) { stage.focus({ preventScroll: true }); }
  }

  function close() {
    if (!isOpen) { return; }
    isOpen = false;
    root.classList.remove('is-open');
    document.removeEventListener('keydown', onKeydown, true);
    if (observer) { observer.disconnect(); observer = null; }
    var finish = function () {
      if (isOpen) { return; }   // 닫히는 중에 다시 열렸다면 복원하지 않음
      root.hidden = true;
      unlockScroll();
      if (lastFocus && typeof lastFocus.focus === 'function' && document.contains(lastFocus)) { lastFocus.focus(); }
      lastFocus = null;
    };
    if (reduced()) { finish(); } else { closeTimer = window.setTimeout(finish, 260); }
  }

  /* ---------- 키보드 / 포커스 트랩 ---------- */
  function focusables() {
    return Array.prototype.filter.call(dialog.querySelectorAll(FOCUSABLE), function (el) {
      return el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden';
    });
  }

  function onKeydown(e) {
    if (!isOpen) { return; }
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      var list = focusables();
      if (!list.length) { e.preventDefault(); dialog.focus(); return; }
      var first = list[0];
      var last = list[list.length - 1];
      var active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialog)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
      else if (!dialog.contains(active)) { e.preventDefault(); first.focus(); }
    }
  }

  /* ---------- 클릭 위임 ---------- */
  root.addEventListener('pointerdown', function (e) { downOnBg = e.target === root; });
  root.addEventListener('click', function (e) {
    if (e.target === root) { if (downOnBg) { close(); } downOnBg = false; return; } // 누름과 뗌이 모두 배경일 때만
    var el = e.target.closest ? e.target.closest('[data-clssl-refs],[data-clssl-close],[data-clssl-goto],[data-clssl-cta]') : null;
    if (!el || !root.contains(el)) { return; }
    if (el.hasAttribute('data-clssl-refs')) {
      var refs = root.querySelector('.clssl-refs');
      if (refs) {
        refs.open = true;
        var done = refs.closest('.clssl-sec');
        if (done) { done.classList.add('is-in'); }
        var sum = refs.querySelector('summary');
        var top = refs.offsetTop;
        var p = refs.offsetParent;
        while (p && p !== stage) { top += p.offsetTop; p = p.offsetParent; }
        var target = Math.max(0, top - 80);
        if (reduced() || !stage.scrollTo) { stage.scrollTop = target; } else { stage.scrollTo({ top: target, behavior: 'smooth' }); }
        if (sum) { sum.focus({ preventScroll: true }); }
      }
    }
    else if (el.hasAttribute('data-clssl-close')) { close(); }
    else if (el.hasAttribute('data-clssl-goto')) { goTo(el.getAttribute('data-clssl-goto')); }
    else if (el.hasAttribute('data-clssl-cta')) {
      var ev;
      var detail = { action: el.getAttribute('data-clssl-cta') };
      try { ev = new CustomEvent('clssl:cta', { bubbles: true, detail: detail }); }
      catch (err) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('clssl:cta', true, false, detail); }
      root.dispatchEvent(ev);
    }
  });

  /* ---------- 공개 API ---------- */
  window.CLSSLModal = { open: open, close: close };

  /* ---------- 쿼리로 자동 열기 ---------- */
  try {
    var qs = new URLSearchParams(window.location.search);
    if (qs.get('clssl_open') === '1' || qs.has('clssl_section') || qs.has('clssl_step')) {
      open(qs.get('clssl_section') || qs.get('clssl_step') || undefined);
    }
  } catch (err) { /* URLSearchParams 미지원 환경은 무시 */ }
})();

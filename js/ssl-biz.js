/* SSL 안내 모달 - 사업군 전환
 * 왜 JS인가: 하나의 마크업에서 사업군별 명칭·문구·로고·이미지를 버튼 하나로 바꿔 보여야 해서,
 *   바뀌는 자리만 data-biz* 로 표시해 두고 여기서 글자·주소만 갈아 끼운다. 색은 CSS(#clssl-modal[data-biz])가 맡는다.
 * 사업군 목록: anyline-brain 업무 기록의 리뉴얼 7개 자매 사이트(교회·느티나무넷·병원·비즈윙·키드팍·펜션·학원)
 *   + 비즈라이즈(이름·로고만 다르고 문구·색·사진은 비즈윙과 같다)
 * 표시 규칙
 *   data-biz="키"        : 글자 바꿈 (교회 값은 마크업 원문 그대로)
 *   data-biz-logo="logo|logo-ink|mark" : 로고 이미지 바꿈
 *   data-biz-img="v5-..." : 사진을 사업군 색 버전(images/biz/)으로 바꿈
 *   alt·aria-label 안의 교회 예시 주소·"교회 홈페이지"도 함께 바꿈
 *   페이지판을 실제 사이트에 넣을 때는 <div id="clssl-page" data-biz-start="medi"> 처럼 사업군을 고정한다
 * 사용: 버튼 [data-biz-pick="hakwon"], 주소 ?biz=hakwon, 또는 CLSSLBiz.apply('hakwon')
 */
(function () {
  'use strict';

  /* 모달(#clssl-modal)과 페이지 삽입판(#clssl-page) 둘 다, 있는 것만 바꾼다 */
  var modal = document.getElementById('clssl-modal');
  var pageRoot = document.getElementById('clssl-page');
  var roots = [modal, pageRoot].filter(Boolean);
  if (!roots.length) { return; }
  function all(sel) {
    return roots.reduce(function (acc, r) { return acc.concat(Array.prototype.slice.call(r.querySelectorAll(sel))); }, []);
  }

  var STORE_KEY = 'clssl-biz';
  var DEFAULT = 'church';
  var CHURCH_DOMAIN = 'lovelight-church.kr';

  /* 사업군별 문구(글자만). 교회(church)는 마크업 원문을 쓰므로 이름·주소만 둔다.
     lawNote 가 빈 문자열이면 근거 목록에서 그 문장을 뺀다. */
  var BIZ = {
    church: { name: '교회사랑넷', domain: CHURCH_DOMAIN, org: '교회' },
    neuti: {
      name: '느티나무넷', domain: 'haneul-care.or.kr', org: '기관',
      ourOrg: '우리 기관은', pillMoney: '돈 받는 곳도 아닌데',
      lawT: '복지기관의 경우', lawRef: '개인정보 보호법 제29조',
      lawD: '복지관·요양원도 수집한 개인정보를 안전하게 관리할 보호조치 의무가 있습니다(개인정보 보호법 제29조).',
      orgOf: '기관의',
      applyWord: '이용 상담', lawNote: '',
      bundle: '복지기관 전문 업체 중에는 SSL을 호스팅·관리비에 묶어 받는 곳도 있습니다.',
      hand: '"기관은 기관 일에만 마음 쓰시면 됩니다."'
    },
    medi: {
      name: '병원사랑넷', domain: 'maeum-clinic.kr', org: '병원',
      ourOrg: '우리 병원은', pillMoney: '예약만 받는데',
      lawT: '병·의원의 경우', lawRef: '개인정보 보호법 제23조·제29조',
      lawD: '병·의원도 수집한 개인정보를 안전하게 관리할 보호조치 의무가 있고, 건강에 관한 정보는 민감정보로 더 엄격하게 다뤄야 합니다(개인정보 보호법 제23조·제29조).',
      orgOf: '병원의',
      applyWord: '진료 예약', lawNote: '건강정보 등 민감정보의 처리 제한: 같은 법 제23조. ',
      bundle: '병원 전문 업체 중에는 SSL을 호스팅·관리비에 묶어 받는 곳도 있습니다.',
      hand: '"병원은 병원 일에만 마음 쓰시면 됩니다."'
    },
    bizwing: {
      name: '비즈윙', domain: 'hanbit-corp.co.kr', org: '회사',
      ourOrg: '우리 회사는', pillMoney: '문의만 받는데',
      lawT: '기업·단체의 경우', lawRef: '개인정보 보호법 제29조',
      lawD: '기업·기관·단체도 수집한 개인정보를 안전하게 관리할 보호조치 의무가 있습니다(개인정보 보호법 제29조).',
      orgOf: '회사의',
      applyWord: '견적 요청', lawNote: '',
      bundle: '기업 홈페이지 업체 중에는 SSL을 호스팅·관리비에 묶어 받는 곳도 있습니다.',
      hand: '"회사는 회사 일에만 마음 쓰시면 됩니다."'
    },
    bizrise: {
      name: '비즈라이즈', domain: 'hanbit-corp.co.kr', org: '회사',
      ourOrg: '우리 회사는', pillMoney: '문의만 받는데',
      lawT: '기업·단체의 경우', lawRef: '개인정보 보호법 제29조',
      lawD: '기업·기관·단체도 수집한 개인정보를 안전하게 관리할 보호조치 의무가 있습니다(개인정보 보호법 제29조).',
      orgOf: '회사의',
      applyWord: '견적 요청', lawNote: '',
      bundle: '기업 홈페이지 업체 중에는 SSL을 호스팅·관리비에 묶어 받는 곳도 있습니다.',
      hand: '"회사는 회사 일에만 마음 쓰시면 됩니다."'
    },
    kidpark: {
      name: '키드팍', domain: 'saessak-kids.kr', org: '유치원',
      ourOrg: '우리 원은', pillMoney: '공지만 올리는데',
      lawT: '유치원·어린이집의 경우', lawRef: '개인정보 보호법 제29조',
      lawD: '유치원·어린이집도 수집한 개인정보를 안전하게 관리할 보호조치 의무가 있습니다(개인정보 보호법 제29조).',
      orgOf: '원의',
      applyWord: '입학 상담', lawNote: '',
      bundle: '유치원·어린이집 전문 업체 중에는 SSL을 호스팅·관리비에 묶어 받는 곳도 있습니다.',
      hand: '"유치원은 유치원 일에만 마음 쓰시면 됩니다."'
    },
    pension: {
      name: '펜션사랑넷', domain: 'soop-pension.kr', org: '펜션',
      ourOrg: '우리 펜션은', pillMoney: '예약 문의만 받는데',
      lawT: '펜션·숙박업의 경우', lawRef: '개인정보 보호법 제29조',
      lawD: '펜션도 수집한 개인정보를 안전하게 관리할 보호조치 의무가 있습니다(개인정보 보호법 제29조).',
      orgOf: '펜션의',
      applyWord: '예약', lawNote: '',
      bundle: '펜션 전문 업체 중에는 SSL을 호스팅·관리비에 묶어 받는 곳도 있습니다.',
      hand: '"펜션은 펜션 일에만 마음 쓰시면 됩니다."'
    },
    hakwon: {
      name: '학원사랑넷', domain: 'bit-academy.kr', org: '학원',
      ourOrg: '우리 학원은', pillMoney: '상담 신청만 받는데',
      lawT: '학원의 경우', lawRef: '개인정보 보호법 제29조',
      lawD: '학원도 수집한 개인정보를 안전하게 관리할 보호조치 의무가 있습니다(개인정보 보호법 제29조).',
      orgOf: '학원의',
      applyWord: '수강 신청', lawNote: '',
      bundle: '학원 전문 업체 중에는 SSL을 호스팅·관리비에 묶어 받는 곳도 있습니다.',
      hand: '"학원은 학원 일에만 마음 쓰시면 됩니다."'
    }
  };

  /* 이름 끝 받침에 맞춘 조사: brandEun=은/는, brandI=이/가, brandGwa=과/와 (비즈라이즈처럼 받침 없는 이름용) */
  var JOSA = { brandEun: ['은', '는'], brandI: ['이', '가'], brandGwa: ['과', '와'] };
  function withJosa(name, pair) { return name + pair[(name.charCodeAt(name.length - 1) - 0xAC00) % 28 ? 0 : 1]; }

  function toArr(list) { return Array.prototype.slice.call(list); }

  /* 교회 원문 기억: 교회로 돌아올 때 원래 노드(링크 포함)를 복제해 되돌린다 */
  var texts = all('[data-biz]');
  var logos = all('[data-biz-logo]');
  var photos = all('[data-biz-img]');
  var attrEls = all('[alt],[aria-label]');
  texts.forEach(function (el) { el._bizOrig = toArr(el.childNodes).map(function (n) { return n.cloneNode(true); }); });
  logos.forEach(function (el) { el._bizOrig = { src: el.getAttribute('src'), alt: el.getAttribute('alt') }; });
  photos.forEach(function (el) { el._bizOrig = el.getAttribute('src'); });
  attrEls.forEach(function (el) { el._bizAttr = { alt: el.getAttribute('alt'), aria: el.getAttribute('aria-label') }; });
  var origTitle = document.title;

  function restore(el) {
    while (el.firstChild) { el.removeChild(el.firstChild); }
    el._bizOrig.forEach(function (n) { el.appendChild(n.cloneNode(true)); });
  }

  function swapTokens(s, b) {
    if (!s) { return s; }
    return s.split(CHURCH_DOMAIN).join(b.domain).split('교회 홈페이지').join(b.org + ' 홈페이지');
  }

  function apply(id) {
    if (!BIZ[id]) { id = DEFAULT; }
    var b = BIZ[id];
    var isChurch = id === DEFAULT;
    roots.forEach(function (r) { r.setAttribute('data-biz', id); });   // 색: CSS 변수

    texts.forEach(function (el) {
      var key = el.getAttribute('data-biz');
      var val = JOSA[key] ? withJosa(b.name, JOSA[key]) : key === 'brand' ? b.name : key === 'domain' ? b.domain : key === 'org' ? b.org : b[key];
      if (isChurch || val === undefined) { restore(el); } else { el.textContent = val; }
    });
    logos.forEach(function (el) {
      var kind = el.getAttribute('data-biz-logo');
      if (isChurch) { el.src = el._bizOrig.src; el.alt = el._bizOrig.alt; el.classList.remove('is-biz-raster'); return; }
      el.src = 'images/biz/' + id + (kind === 'mark' ? '-mark.svg' : '-logo.png');
      if (el._bizOrig.alt) { el.alt = b.name; }
      el.classList.toggle('is-biz-raster', kind !== 'mark');
    });
    photos.forEach(function (el) {
      el.src = isChurch ? el._bizOrig : 'images/biz/' + el.getAttribute('data-biz-img') + '-' + id + '.webp';
    });
    attrEls.forEach(function (el) {
      if (el._bizAttr.alt && !el.hasAttribute('data-biz-logo')) { el.setAttribute('alt', swapTokens(el._bizAttr.alt, b)); }
      if (el._bizAttr.aria) { el.setAttribute('aria-label', swapTokens(el._bizAttr.aria, b)); }
    });
    if (origTitle.indexOf('SSL 보안인증서 안내') === 0) { document.title = origTitle.replace('교회사랑넷', b.name); }

    toArr(document.querySelectorAll('[data-biz-pick]')).forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-biz-pick') === id));
    });
    try { window.localStorage.setItem(STORE_KEY, id); } catch (e) { /* 저장 불가(사생활 보호 모드 등)면 기억만 안 함 */ }
    document.dispatchEvent(new CustomEvent('clssl:biz', { detail: { id: id } }));   // 인덱스(ssl-hub.js)가 페이지 미리보기를 맞춘다
    return id;
  }

  /* 사업군 버튼: 바꾸고, 모달 보기 상태에서 모달이 닫혀 있으면 열어서 바로 보여 준다 */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-biz-pick]') : null;
    if (!btn) { return; }
    apply(btn.getAttribute('data-biz-pick'));
    var pageMode = document.documentElement.getAttribute('data-hub-mode') === 'page';
    if (modal && modal.hidden && !pageMode && window.CLSSLModal) { window.CLSSLModal.open(); }
  });

  /* 처음 값: 주소 ?biz= > 실제 사이트에 넣은 페이지판의 고정값(data-biz-start) > 지난번 선택 > 교회 */
  var start = DEFAULT;
  var q = window.location.search.match(/[?&]biz=([a-z]+)/);
  var fixed = pageRoot && pageRoot.getAttribute('data-biz-start');
  if (q && BIZ[q[1]]) { start = q[1]; }
  else if (fixed && BIZ[fixed]) { start = fixed; }
  else {
    try { var saved = window.localStorage.getItem(STORE_KEY); if (saved && BIZ[saved]) { start = saved; } } catch (e) { /* 무시: 기본값 사용 */ }
  }
  apply(start);

  window.CLSSLBiz = { apply: apply, list: Object.keys(BIZ) };
})();

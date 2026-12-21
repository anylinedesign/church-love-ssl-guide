document.addEventListener("DOMContentLoaded", function () {
	/*퀵배너 클릭*/
	const quickArea = document.querySelector('.ch_quickArea');
	const quickOpenBtn = document.querySelector('.ch_quickArea .openBtn');
	const quickCloseBtn = document.querySelector('.ch_quickArea .closeBtn');

	if (quickOpenBtn && quickCloseBtn && quickArea) {
		quickOpenBtn.addEventListener('click', function () {
			quickArea.style.transition = 'right 0.3s ease';
			quickArea.style.right = '0';
			this.style.display = 'none';
			quickCloseBtn.style.display = 'block';
		});
		quickCloseBtn.addEventListener('click', function () {
			quickArea.style.transition = 'right 0.3s ease';
			quickArea.style.right = '-181px';
			this.style.display = 'none';
			quickOpenBtn.style.display = 'block';
		});
	}

	/*탑배너*/
	const topBanner = document.querySelector('.ch_topBanner');
	const topCloseBtn = document.querySelector('.ch_topBanner .closebtn');
	const topOpenBtn = document.querySelector('.ch_topBannerOpen .openbtn');
	const topBannerOpen = document.querySelector('.ch_topBannerOpen');

	if (topBanner && topCloseBtn && topBannerOpen) {
		topBanner.style.transition = 'margin-top 0.2s';

		topCloseBtn.addEventListener('click', function (e) {
			e.preventDefault();
			topBanner.style.marginTop = '-45px';
			topBannerOpen.style.display = 'block';
			// 살짝 딜레이 후 슬라이드 다운
			setTimeout(() => {
				if (topOpenBtn) topOpenBtn.style.top = '0px';
			}, 10);
		});

		if (topOpenBtn) {
			topOpenBtn.addEventListener('click', function (e) {
				e.preventDefault();
				topOpenBtn.style.top = '-45px';
				setTimeout(() => {
					topBannerOpen.style.display = 'none';
					topBanner.style.marginTop = '0px';
				}, 200);
			});
		}
	}

	/*전체메뉴*/
	const allMenu = document.querySelector('.allMenu');
	const sitemapBtn = document.querySelector('.sitemap');
	const allMenuCloseBtn = document.querySelector('.allMenu .close');

	if (allMenu) {
		allMenu.style.display = 'none';
	}

	function slideDown(el, duration) {
		el.style.display = 'block';
		el.style.transition = `height ${duration}ms`;
		el.style.overflow = 'hidden';
		const height = el.scrollHeight;
		el.style.height = '0px';
		el.offsetHeight; // force repaint
		el.style.height = height + 'px';
		setTimeout(() => {
			el.style.height = '';
			el.style.transition = '';
			el.style.overflow = '';
		}, duration);
	}

	function slideUp(el, duration, callback) {
		el.style.height = el.offsetHeight + 'px';
		el.style.transition = `height ${duration}ms`;
		el.style.overflow = 'hidden';
		el.offsetHeight; // force repaint
		el.style.height = '0px';
		setTimeout(() => {
			el.style.display = 'none';
			el.style.height = '';
			el.style.transition = '';
			el.style.overflow = '';
			if (callback) callback();
		}, duration);
	}

	if (sitemapBtn && allMenu && allMenuCloseBtn) {
		sitemapBtn.addEventListener('click', function (e) {
			e.preventDefault();
			if (window.innerWidth <= 1400) {
				allMenu.style.display = '';
				allMenu.classList.add('open');
			} else {
				slideDown(allMenu, 300);
				allMenu.style.boxShadow = '0 5px 10px rgba(0,0,0,0.1)';
			}
		});
		allMenuCloseBtn.addEventListener('click', function (e) {
			e.preventDefault();
			if (window.innerWidth <= 1400) {
				allMenu.classList.remove('open');
			} else {
				slideUp(allMenu, 300, function () {
					allMenu.style.boxShadow = 'none';
				});
			}
		});
	}

	/* 서브페이지 왼쪽메뉴 모바일 펼침 */
	const subLeftTitle = document.querySelector('.sub_left .left_title');
	const subLeft = document.querySelector('.sub_left');
	if (subLeftTitle && subLeft) {
		subLeftTitle.addEventListener('click', function (e) {
			if (window.innerWidth <= 1100) {
				e.preventDefault();
				subLeft.classList.toggle('active');
			}
		});
	}

	/* 비쥬얼 슬라이드 탭 이동 */
	const cdMarker = document.querySelector('.cd-hero__marker');
	const cdSelected = document.querySelector('.cd-selected');
	if (cdMarker && cdSelected) {
		cdMarker.style.width = cdSelected.offsetWidth + 'px';
	}

	/* 구축현황 카운트 */
	function animateValue(obj, start, end, duration) {
		let startTimestamp = null;
		const step = (timestamp) => {
			if (!startTimestamp) startTimestamp = timestamp;
			const progress = Math.min((timestamp - startTimestamp) / duration, 1);
			obj.innerHTML = Math.ceil(progress * (end - start) + start);
			if (progress < 1) {
				window.requestAnimationFrame(step);
			} else {
				obj.innerHTML = end;
			}
		};
		window.requestAnimationFrame(step);
	}

	function countAni() {
		const num2 = document.querySelector('.countNum2');
		if (num2) animateValue(num2, 0, 11, 1000);

		const num3 = document.querySelector('.countNum3');
		if (num3) animateValue(num3, 0, 22, 1000);

		const num4 = document.querySelector('.countNum4');
		if (num4) animateValue(num4, 0, 110, 1000);

		const num5 = document.querySelector('.countNum5');
		if (num5) animateValue(num5, 0, 110, 1000);

		const num6 = document.querySelector('.countNum6');
		if (num6) animateValue(num6, 0, 598, 1598);

		const num7 = document.querySelector('.countNum7');
		if (num7) animateValue(num7, 0, 566, 1566);

		const num8 = document.querySelector('.countNum8');
		if (num8) animateValue(num8, 0, 56, 1056);

		const num9 = document.querySelector('.countNum9');
		if (num9) animateValue(num9, 0, 543, 1543);
	}
	countAni();

	/*애니메이션 스크롤 반응*/
	const elements = document.querySelectorAll('[class^="ch_"]');

	function checkScroll() {
		const scrollTop = window.scrollY;
		const winHeight = window.innerHeight;

		elements.forEach(el => {
			// Find the class starting with ch_
			const currentClass = Array.from(el.classList).find(c => c.startsWith('ch_'));
			if (!currentClass) return;
			const newClass = currentClass.replace('ch_', 'ani_');

			const rect = el.getBoundingClientRect();
			// Get actual Y position of element relative to document
			const aniTop = rect.top + window.scrollY;
			const aniStart = aniTop - winHeight + 50;

			if (scrollTop > aniStart) {
				el.classList.add(newClass);
			} else if (scrollTop < (aniTop - winHeight)) {
				el.classList.remove(newClass);
			}
		});
	}

	checkScroll(); // trigger on load
	window.addEventListener('scroll', checkScroll);

	/* 포트폴리오 탭 전환 (Portfolio Tab) */
	const portfolioTabs = document.querySelectorAll('.portfolioTab a');
	const portfolioPanels = document.querySelectorAll('.portfolio1, .portfolio2');

	portfolioTabs.forEach((tab, index) => {
		tab.addEventListener('click', function (e) {
			e.preventDefault();
			// index 0,2: 국내(domestic), index 1,3: 해외(global)
			const targetIdx = (index % 2 === 0) ? 0 : 1;

			portfolioPanels.forEach((panel, pIdx) => {
				if (pIdx === targetIdx) {
					panel.style.display = 'block';
					panel.classList.add('ani_pf_con');
				} else {
					panel.style.display = 'none';
					panel.classList.remove('ani_pf_con');
				}
			});
		});
	});

	/* 탑 버튼 (GoTop Button) - Pure JS */
	const gotop = document.querySelector('.gotop');
	if (gotop) {
		gotop.style.display = 'none';

		window.addEventListener('scroll', function () {
			if (window.scrollY > 200) {
				gotop.style.display = 'block';
			} else {
				gotop.style.display = 'none';
			}
		});

		gotop.addEventListener('click', function (e) {
			e.preventDefault();
			window.scrollTo({
				top: 0,
				behavior: 'smooth'
			});
		});
	}
});
/* Layer Modal Control Functions */
window.openLayerModal = function (url) {
	const modalWrap = document.getElementById("layer_modal_wrap");
	const modalBody = document.getElementById("layer_modal_body");

	if (!modalWrap || !modalBody) return;

	// Bypassing CORS for local file:// protocol
	// Extract filename logic: pop_personal.html -> modal_content_pop_personal
	const filename = url.split('/').pop().split('.')[0];
	const localContent = document.getElementById('modal_content_' + filename);

	if (localContent) {
		modalBody.innerHTML = localContent.innerHTML;
		modalWrap.classList.add("active");
		document.body.style.overflow = "hidden";
		return;
	}

	// Fallback to Fetch (for server environments)
	modalBody.innerHTML = "<div style='text-align:center; padding:100px; color:#999; font-size:16px;'><span class='loading-spinner'></span> 데이터를 불러오는 중입니다...</div>";
	modalWrap.classList.add("active");
	document.body.style.overflow = "hidden";

	fetch(url)
		.then(response => {
			if (!response.ok) throw new Error("Network response was not ok");
			return response.text();
		})
		.then(html => {
			modalBody.innerHTML = html;
		})
		.catch(error => {
			console.error("Error loading modal content:", error);
			modalBody.innerHTML = "<div style='text-align:center; padding:100px; color:#ff4d4d; font-size:16px;'>콘텐츠를 불러오는 데 실패했습니다. 잠시 후 다시 시도해 주세요.</div>";
		});
};

window.closeLayerModal = function () {
	const modalWrap = document.getElementById("layer_modal_wrap");
	if (modalWrap) {
		modalWrap.classList.remove("active");
		document.body.style.overflow = "";
	}
};

// Close modal when clicking outside the container
document.addEventListener("click", function (e) {
	const modalWrap = document.getElementById("layer_modal_wrap");
	if (e.target === modalWrap) {
		closeLayerModal();
	}
});
(function () {
    'use strict';

    /* Global kill switch — set true to skip GSAP (faster navigation, no motion) */
    window.CATALOG_GSAP_DISABLED = false;

    /* ≥1600px: force root 14px so Tailwind rem utilities (text-2xl…) actually shrink.
       Inline style beats late-injected Tailwind <style> tags. */
    (function bindLargeDesktopRootType() {
        var mq = window.matchMedia('(min-width: 1600px)');
        function applyRootType() {
            document.documentElement.style.fontSize = mq.matches ? '14px' : '';
        }
        applyRootType();
        if (typeof mq.addEventListener === 'function') {
            mq.addEventListener('change', applyRootType);
        } else if (typeof mq.addListener === 'function') {
            mq.addListener(applyRootType);
        }
    })();

    /* FOUC: hide main until animation (or fallback) marks ready */
    if (!window.CATALOG_GSAP_DISABLED) {
        document.documentElement.classList.add('js-anim');
        /* Pages link catalog-gsap.css + .gsap-hide — do not also hide all of main (double blank flash) */
        if (document.querySelector('link[href*="catalog-gsap.css"]')) {
            document.documentElement.classList.add('catalog-anim-ready');
        }
        /* Last-resort: show main if GSAP scripts fail (avoid stuck blank screen) */
        setTimeout(function () {
            if (document.documentElement.classList.contains('catalog-anim-ready')) return;
            document.documentElement.classList.add('catalog-anim-ready', 'catalog-gsap-off');
        }, 2200);
    } else {
        document.documentElement.classList.add('catalog-anim-ready', 'catalog-gsap-off');
    }

    function getCurrentScript() {
        return document.currentScript || document.querySelector('script[src*="include-header.js"]');
    }

    function getRootPrefixFromPathname() {
        var pathname = decodeURIComponent((window.location.pathname || '').replace(/\\/g, '/')).toLowerCase();
        if (/\/products\/applications\/[^/]+$/.test(pathname)) return '../../';
        if (/\/(products|network|regulations|applications|company|technical|export|contactus)\/[^/]+$/.test(pathname)) return '../';
        return './';
    }

    var _script = getCurrentScript();
    var _src = (_script && _script.getAttribute('src')) || '';
    var _ups = (_src.match(/\.\.\//) ? _src.split('../').length - 1 : 0);
    var R    = _ups > 0 ? Array(_ups).fill('..').join('/') + '/' : getRootPrefixFromPathname();

    /* file://: Chrome blocks external woff2 CORS — load data-URI @font-face instead.
       http(s): keep light pretendardvariable.css + woff2 preload. */
    (function ensurePretendardForFileProtocol() {
        if (location.protocol !== 'file:') return;
        if (document.querySelector('link[data-pretendard-file]')) return;
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = R + 'assets/css/pretendardvariable.file.css';
        link.setAttribute('data-pretendard-file', '1');
        document.head.appendChild(link);
    })();
    /* ── 메뉴 구성 ─────────────────────────────────────────────
     * 메뉴를 바꿀 때는 이 목록만 고치면 PC 상단·휴대폰 하단 메뉴가 함께 바뀝니다. */
    var NAV = [
        { id: 'products', i18n: 'nav.products', label: '제품소개', tab: 'nav.tabProducts', tabLabel: '제품', mega: true, links: [
            { href: 'products/products-line.html', i18n: 'nav.productsLine', label: '토양개량제', items: [
                { modal: 'silicate-fertilizer', img: 'product-line-01-01.png', i18n: 'productsLine.item1Name', label: '입상규산질 비료' },
                { modal: 'limestone-fertilizer', img: 'product-line-01-02.png', i18n: 'productsLine.item2Name', label: '입상석회고토 비료' },
                { modal: 'calcium-sulfur-fertilizer', img: 'or-03.png', i18n: 'productsLine.item3Name', label: '칼슘유황비료' }
            ] },
            { href: 'products/organic.html', i18n: 'nav.organic', label: '유기농업자재', items: [
                { modal: 'organic-silicate', img: 'or-01.png', i18n: 'organic.item1Name', label: '생생나라 규산' },
                { modal: 'organic-limestone', img: 'or-02.png', i18n: 'organic.item2Name', label: '생생나라 석회고토' },
                { modal: 'organic-mag-sulfur', img: 'mag-01.png', i18n: 'organic.item3Name', label: '생생황 마그유황칼슘' }
            ] },
            { href: 'products/vita.html', i18n: 'nav.vita', label: '미량요소복합비료', items: [
                { modal: 'vita-40', img: 'vita-40.png', i18n: 'vita.item1Name', label: '생생비타 40' },
                { modal: 'vita-gold', img: 'vita-allinone.png', i18n: 'vita.item2Name', label: '생생비타 올인원' }
            ] }
        ] },
        { id: 'tech', i18n: 'nav.tech', label: '사용가이드', tab: 'nav.tabTech', tabLabel: '가이드', links: [
            { href: 'technical/crop-solutions.html', i18n: 'nav.cropSolutions', label: '작물 솔루션' },
            { href: 'technical/prescription-01.html', i18n: 'nav.prescription01', label: '수도작 핵심처방' },
            { href: 'technical/prescription-02.html', i18n: 'nav.prescription02', label: '밭작물 맞춤 처방' },
            { href: 'technical/prescription-03.html', i18n: 'nav.prescription03', label: '과수·시설재배 전용' },
            { href: 'technical/guide.html', i18n: 'nav.guide', label: '사용 가이드' },
            { calc: 'farm-fertilizer', i18n: 'nav.calcFarmShort', label: '시비량 계산', aria: 'nav.calcFarm' },
            { calc: 'vita-dilution', i18n: 'nav.calcVitaShort', label: '희석량 계산', aria: 'nav.calcVita' },
            { calc: 'orchard-profit', i18n: 'nav.calcOrchardShort', label: '과수 수익 계산', aria: 'nav.calcOrchard' }
        ] },
        { id: 'gov', i18n: 'nav.government', label: '정부지원', tab: 'nav.tabGov', tabLabel: '지원', links: [
            { href: 'technical/government.html', i18n: 'nav.government', label: '정부지원' }
        ] },
        { id: 'contact', i18n: 'nav.contact', label: '상담문의', tab: 'nav.tabContactShort', tabLabel: '상담', links: [
            { href: 'contactus/contact-us.html', i18n: 'nav.contact', label: '상담문의' },
            { href: 'contactus/qna.html', i18n: 'nav.qna', label: 'Q&amp;A 재배상담' },
            { helper: true, i18n: 'nav.helper', label: '흙 상담 도우미' }
        ] },
        { id: 'company', i18n: 'nav.company', label: '회사소개', tab: 'nav.tabCompany', tabLabel: '회사', links: [
            { href: 'company/greeting.html', i18n: 'nav.greeting', label: '인사말' },
            { href: 'company/history.html', i18n: 'nav.history', label: '연혁' },
            { href: 'company/certification.html', i18n: 'nav.certification', label: '인증서 및 특허' },
            { href: 'company/facility.html', i18n: 'nav.facility', label: '설비현황' },
            { href: 'export/global-exprot.html', i18n: 'nav.globalExport', label: '글로벌 수출' }
        ] }
    ];

    /* 지금 보고 있는 페이지 (Cloudflare는 주소에서 .html을 뺍니다) */
    var currentPage = (function () {
        var file = decodeURIComponent(location.pathname || '').replace(/\\/g, '/').toLowerCase().split('/').pop() || '';
        return file && file.indexOf('.') === -1 ? file + '.html' : file;
    })();
    function isCurrent(link) { return !!link.href && link.href.split('/').pop() === currentPage; }
    var section = NAV.filter(function (n) { return n.links.some(isCurrent); })[0] || null;

    function txt(item) { return '<span data-i18n="' + item.i18n + '">' + item.label + '</span>'; }

    function stripLink(l) {
        if (l.calc) return '<a href="#" class="site-strip__calc" data-catalog-modal="' + l.calc + '" data-i18n-title="' + l.aria + '">' + txt(l) + '</a>';
        if (l.helper) return '<button type="button" class="site-strip__calc" data-open-helper>' + txt(l) + '</button>';
        return '<a href="' + R + l.href + '"' + (isCurrent(l) ? ' class="is-on" aria-current="page"' : '') + '>' + txt(l) + '</a>';
    }

    var CHEVRON = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    var LANGS = [['ko', 'KO', ''], ['en', 'EN', ''], ['zh', '中文', ' lang="zh-CN"'], ['vi', 'VI', ' lang="vi"']];

    var HEADER_HTML =
        '<header class="site-hd">' +
        '<div class="site-bar">' +
        '<a href="' + R + 'index.html" class="site-logo"><img src="' + R + 'assets/img/heaer-logo.svg" alt="한일씨앤에스 첫 화면"></a>' +
        '<nav class="site-gnb" aria-label="주 메뉴" data-i18n-aria="nav.mainAria">' + NAV.map(function (n) {
            var on = n === section ? ' is-on' : '';
            return n.mega
                ? '<button type="button" class="site-gnb__i' + on + '" data-mega-btn aria-expanded="false" aria-controls="site-mega">' + txt(n) + CHEVRON + '</button>'
                : '<a class="site-gnb__i' + on + '" href="' + R + n.links[0].href + '">' + txt(n) + '</a>';
        }).join('') + '</nav>' +
        '<div class="site-tools">' +
        '<a class="site-tel" href="tel:0547629691" data-i18n-href="nav.phoneHref" data-i18n-aria="nav.phoneAria" aria-label="전화 걸기 054-762-9691"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.15 15.15 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.07 21 3 13.93 3 5c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg><span>054-762-9691</span></a>' +
        '<a href="https://www.youtube.com/@hanilcns" target="_blank" rel="noopener" class="yt-channel-btn" aria-label="한일씨앤에스 YouTube 채널 (새 창)" data-i18n-aria="nav.youtubeAria">흙 이야기</a>' +
        '<div class="lang-wrap" data-lang-wrap><div data-lang-switch data-lang-theme="header" role="group" aria-label="언어 선택" class="site-lang">' + LANGS.map(function (l) {
            return '<button type="button" data-lang="' + l[0] + '"' + l[2] + ' aria-pressed="' + (l[0] === 'ko') + '">' + l[1] + '</button>';
        }).join('') + '</div></div>' +
        '<button type="button" class="site-search-btn" data-search-btn aria-expanded="false" aria-controls="site-search" aria-label="검색" data-i18n-aria="search.open"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg></button>' +
        '</div></div>' +
        (section ? '<nav class="site-strip" aria-label="세부 메뉴" data-i18n-aria="nav.subAria">' + section.links.map(stripLink).join('') + '</nav>' : '') +
        '<div class="site-mega" id="site-mega" hidden>' + NAV[0].links.map(function (c) {
            return '<div><a class="site-mega__cat" href="' + R + c.href + '">' + txt(c) + '<small data-i18n="nav.viewAll">전체 보기</small></a>' +
                c.items.map(function (i) {
                    return '<a class="site-mega__item" href="' + R + c.href + '#' + i.modal + '"><img src="' + R + 'assets/img/' + i.img + '" alt="" loading="lazy">' + txt(i) + '</a>';
                }).join('') + '</div>';
        }).join('') + '</div>' +
        '<div class="site-search" id="site-search" hidden></div>' +
        '</header>';

    var TABBAR_HTML =
        '<nav class="site-tabbar catalog-mobile-nav" aria-label="하단 메뉴" data-i18n-aria="nav.tabbarAria">' + NAV.map(function (n) {
            return '<a href="' + R + n.links[0].href + '"' + (n === section ? ' class="is-on" aria-current="true"' : '') + '><span data-i18n="' + n.tab + '">' + n.tabLabel + '</span></a>';
        }).join('') + '</nav>';

    var catalogModalsPromise = null;

    function ensureCatalogModalsAssets(done) {
        done = typeof done === 'function' ? done : function () {};
        if (window.CatalogModal && typeof window.CatalogModal.open === 'function') {
            done();
            return;
        }
        if (!document.querySelector('link[href*="catalog-modals.css"]')) {
            var link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = R + 'assets/css/catalog-modals.css';
            document.head.appendChild(link);
        }
        if (!catalogModalsPromise) {
            catalogModalsPromise = new Promise(function (resolve) {
                function loadScript(src, onDone) {
                    var file = src.split('/').pop();
                    var existing = document.querySelector('script[src*="' + file + '"]');
                    if (existing) {
                        var alreadyReady =
                            (file.indexOf('catalog-modals-i18n.js') !== -1 && window.CatalogModalI18n) ||
                            (file.indexOf('catalog-modals.js') !== -1 && window.CatalogModal && typeof window.CatalogModal.open === 'function') ||
                            existing.getAttribute('data-loaded') === '1';
                        if (alreadyReady) {
                            onDone();
                            return;
                        }
                        existing.addEventListener('load', onDone);
                        existing.addEventListener('error', onDone);
                        return;
                    }
                    var script = document.createElement('script');
                    script.src = src;
                    script.async = true;
                    script.onload = function () {
                        script.setAttribute('data-loaded', '1');
                        onDone();
                    };
                    script.onerror = onDone;
                    document.body.appendChild(script);
                }
                loadScript(R + 'assets/js/catalog-modals-i18n.js', function () {
                    loadScript(R + 'assets/js/catalog-modals.js', resolve);
                });
            });
        }
        catalogModalsPromise.then(function () {
            done();
        });
    }

    function scheduleCatalogModalsPreload() {
        /* 주소에 제품이 지정돼 있으면(#limestone-fertilizer 등) 상세 창을 바로 준비합니다. */
        if (location.hash.length > 1) { ensureCatalogModalsAssets(); return; }
        var run = function () { ensureCatalogModalsAssets(); };
        if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(run, { timeout: 2500 });
        } else {
            setTimeout(run, 1500);
        }
    }

    /* Shared GSAP entrance animations for all catalog pages */
    function ensureCatalogGsapAssets() {
        if (!document.querySelector('link[href*="catalog-gsap.css"]')) {
            var css = document.createElement('link');
            css.rel = 'stylesheet';
            css.href = R + 'assets/css/catalog-gsap.css';
            document.head.appendChild(css);
        }
        function loadPageGsap() {
            if (document.querySelector('script[src*="catalog-gsap.js"]')) return;
            var page = document.createElement('script');
            page.src = R + 'assets/js/catalog-gsap.js';
            document.body.appendChild(page);
        }
        if (typeof window.gsap !== 'undefined') {
            loadPageGsap();
            return;
        }
        if (document.querySelector('script[src*="vendor/gsap.min.js"]')) {
            var existing = document.querySelector('script[src*="vendor/gsap.min.js"]');
            existing.addEventListener('load', loadPageGsap);
            if (typeof window.gsap !== 'undefined') loadPageGsap();
            return;
        }
        var gsapScript = document.createElement('script');
        gsapScript.src = R + 'assets/js/vendor/gsap.min.js';
        gsapScript.onload = loadPageGsap;
        gsapScript.onerror = function () {
            document.documentElement.classList.add('catalog-anim-ready', 'catalog-gsap-off');
        };
        document.body.appendChild(gsapScript);
    }

    /* Catch modal opens before catalog-modals.js finishes loading */
    document.addEventListener('click', function (e) {
        var trigger = e.target.closest && e.target.closest('[data-catalog-modal]');
        if (!trigger) return;
        if (window.CatalogModal && typeof window.CatalogModal.open === 'function') return;
        e.preventDefault();
        e.stopPropagation();
        var id = trigger.getAttribute('data-catalog-modal');
        ensureCatalogModalsAssets(function () {
            if (window.CatalogModal && typeof window.CatalogModal.open === 'function') {
                window.CatalogModal.open(id);
            }
        });
    }, true);

    function ensureCatalogAnimAssets() {
        if (!document.querySelector('link[href*="catalog-animations.css"]')) {
            var animCss = document.createElement('link');
            animCss.rel = 'stylesheet';
            animCss.href = R + 'assets/css/catalog-animations.css';
            document.head.appendChild(animCss);
        }
        function loadAnim() {
            if (document.querySelector('script[src*="catalog-animations.js"]')) return;
            var anim = document.createElement('script');
            anim.src = R + 'assets/js/catalog-animations.js';
            document.body.appendChild(anim);
        }
        function markAnimReadyFallback() {
            document.documentElement.classList.add('catalog-anim-ready');
        }
        if (typeof window.gsap !== 'undefined') {
            loadAnim();
            return;
        }
        var existingGsap = document.querySelector('script[src*="vendor/gsap.min.js"]');
        if (existingGsap) {
            existingGsap.addEventListener('load', loadAnim);
            existingGsap.addEventListener('error', markAnimReadyFallback);
            if (typeof window.gsap !== 'undefined') loadAnim();
            return;
        }
        var gsapScript = document.createElement('script');
        gsapScript.src = R + 'assets/js/vendor/gsap.min.js';
        gsapScript.onload = loadAnim;
        gsapScript.onerror = markAnimReadyFallback;
        document.body.appendChild(gsapScript);
    }

    function ensureCatalogLangAssets(done) {
        done = typeof done === 'function' ? done : function () {};
        if (window.CatalogLang && typeof window.CatalogLang.apply === 'function') {
            done();
            return;
        }
        var existing = document.querySelector('script[src*="catalog-lang.js"]');
        if (existing) {
            existing.addEventListener('load', done);
            if (window.CatalogLang && typeof window.CatalogLang.apply === 'function') done();
            return;
        }
        var script = document.createElement('script');
        script.src = R + 'assets/js/catalog-lang.js';
        script.onload = done;
        document.body.appendChild(script);
    }

    /* 휴대폰: 언어 버튼을 현재 언어 하나로 접고, 누르면 펼칩니다 (상단 아이콘이 잘리지 않도록) */
    function bindMobileLangMenu() {
        var wrap = document.querySelector('[data-lang-wrap]');
        if (!wrap) return;
        var group = wrap.querySelector('[data-lang-switch]');
        var mq = window.matchMedia('(max-width: 767.98px)');
        function setOpen(open) {
            /* 펼칠 때 자리를 그대로 지켜 옆 아이콘이 움직이지 않게 합니다 */
            if (open) { wrap.style.width = wrap.offsetWidth + 'px'; wrap.style.height = wrap.offsetHeight + 'px'; }
            else { wrap.style.width = ''; wrap.style.height = ''; }
            wrap.classList.toggle('is-open', open);
            var cur = group.querySelector('[aria-pressed="true"]');
            if (cur) cur.setAttribute('aria-expanded', mq.matches ? String(open) : 'false');
        }
        group.addEventListener('click', function (e) {
            if (!mq.matches) return;
            var btn = e.target.closest ? e.target.closest('[data-lang]') : null;
            if (!btn) return;
            if (!wrap.classList.contains('is-open')) {
                if (btn.getAttribute('aria-pressed') === 'true') setOpen(true);
            } else {
                setTimeout(function () { setOpen(false); }, 0);
            }
        });
        document.addEventListener('click', function (e) {
            if (wrap.classList.contains('is-open') && !wrap.contains(e.target)) setOpen(false);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && wrap.classList.contains('is-open')) {
                setOpen(false);
                var cur = group.querySelector('[aria-pressed="true"]');
                if (cur) cur.focus();
            }
        });
        var onMq = function () { setOpen(false); };
        if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
        setOpen(false);
    }

    function loadOnce(file, done) {
        var found = document.querySelector('script[src*="' + file + '"]');
        if (found) { if (done) done(); return; }
        var js = document.createElement('script');
        js.src = R + 'assets/js/' + file;
        js.async = true;
        if (done) js.onload = done;
        document.head.appendChild(js);
    }

    var s = getCurrentScript();
    if (!s) return;
    s.insertAdjacentHTML('beforebegin', HEADER_HTML);
    if (!document.getElementById('catalog-frame')) {
        document.body.insertAdjacentHTML(
            'afterbegin',
            '<div id="catalog-frame" class="fixed inset-[10px] rounded-[40px] pointer-events-none z-[100000] max-lg:hidden shadow-[0_0_0_10px_#fff,0_0_0_100vmax_#fff]" aria-hidden="true"></div>'
        );
    }
    bindMobileLangMenu();
    document.body.insertAdjacentHTML('beforeend', TABBAR_HTML);
    loadOnce('site-common.js');
    if (!document.querySelector('script[src*="catalog-helper.js"]')) {
        var helperJs = document.createElement('script');
        helperJs.src = R + 'assets/js/catalog-helper.js';
        helperJs.async = true;
        document.head.appendChild(helperJs);
    }
    if (!document.querySelector('script[src*="catalog-shorts.js"]')) {
        var shortsJs = document.createElement('script');
        shortsJs.src = R + 'assets/js/catalog-shorts.js';
        shortsJs.async = true;
        document.head.appendChild(shortsJs);
    }
    scheduleCatalogModalsPreload();
    if (!window.CATALOG_GSAP_DISABLED) {
        ensureCatalogGsapAssets();
        ensureCatalogAnimAssets();
    }

    ensureCatalogLangAssets();
    /* Prefetch Pretendard (skip on file:// — Chrome CORS blocks crossOrigin font loads) */
    if (location.protocol !== 'file:' && !document.querySelector('link[data-catalog-font-preload]')) {
        var fontPreload = document.createElement('link');
        fontPreload.rel = 'preload';
        fontPreload.as = 'font';
        fontPreload.type = 'font/woff2';
        fontPreload.href = R + 'assets/font/PretendardVariable.woff2';
        fontPreload.crossOrigin = 'anonymous';
        fontPreload.setAttribute('data-catalog-font-preload', '1');
        document.head.appendChild(fontPreload);
    }

    /* Lazy-load below-fold images without changing above-the-fold LCP candidates */
    (function applyLazyImages() {
        function run() {
            var vh = window.innerHeight || 800;
            var imgs = document.querySelectorAll('.catalog-app img:not([loading]), main img:not([loading])');
            Array.prototype.forEach.call(imgs, function (img) {
                if (img.closest('header, .catalog-mobile-nav, .catalog-calc-nav')) return;
                if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
                var top = img.getBoundingClientRect().top;
                if (top > vh * 0.95) img.setAttribute('loading', 'lazy');
            });
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function () {
                requestAnimationFrame(run);
            });
        } else {
            requestAnimationFrame(run);
        }
    })();

    /* ── 상단 메뉴 동작 ── */
    var hd = document.querySelector('.site-hd');
    var megaBtn = hd.querySelector('[data-mega-btn]');
    var mega = document.getElementById('site-mega');
    var searchBtn = hd.querySelector('[data-search-btn]');
    var searchBox = document.getElementById('site-search');
    var megaPinned = false;

    function setMega(open, pinned) {
        megaPinned = open && !!pinned;
        mega.hidden = !open;
        megaBtn.setAttribute('aria-expanded', String(open));
        if (open) setSearch(false);
    }
    function setSearch(open) {
        searchBox.hidden = !open;
        searchBtn.setAttribute('aria-expanded', String(open));
        if (!open) return;
        setMega(false);
        loadOnce('site-search.js', function () { if (window.SiteSearch) SiteSearch.mount(searchBox, R, openHelper); });
    }
    function openHelper() {
        setSearch(false);
        if (window.CatalogHelper) CatalogHelper.open();
    }
    /* 마우스로 열린 상태에서 눌러도 닫히지 않고, 눌러서 연 것은 다시 누르면 닫힙니다. */
    megaBtn.addEventListener('click', function () { setMega(!megaPinned, true); });
    megaBtn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && mega.hidden) setMega(true); });
    hd.querySelectorAll('a.site-gnb__i').forEach(function (a) {
        a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !megaPinned) setMega(false); });
    });
    hd.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !megaPinned) setMega(false); });
    searchBtn.addEventListener('click', function () { setSearch(searchBox.hidden); });
    document.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('[data-open-helper]')) { openHelper(); return; }
        if (!hd.contains(e.target)) { setMega(false); setSearch(false); }
    });
    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (!mega.hidden) { setMega(false); megaBtn.focus(); }
        if (!searchBox.hidden) { setSearch(false); searchBtn.focus(); }
    });
    /* 지금 페이지에 있는 제품이면 다시 불러오지 않고 상세 창을 바로 엽니다. */
    hd.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[href*="#"]') : null;
        if (!a || a.hasAttribute('data-catalog-modal')) return;
        var parts = a.getAttribute('href').split('#');
        if (!parts[1] || parts[0].split('/').pop() !== currentPage) return;
        if (!document.querySelector('[data-catalog-modal="' + parts[1] + '"]')) return;
        e.preventDefault();
        setMega(false); setSearch(false);
        ensureCatalogModalsAssets(function () { if (window.CatalogModal) CatalogModal.open(parts[1]); });
    });

    /* 휴대폰에서 지금 메뉴가 가려져 있으면 보이는 곳까지 옮깁니다. */
    var strip = hd.querySelector('.site-strip');
    function revealCurrent() {
        var on = strip && strip.querySelector('.is-on');
        if (on) strip.scrollLeft = Math.max(0, on.offsetLeft - 16);
    }
    revealCurrent();

    document.addEventListener('dragstart', function (e) {
        if (e.target && e.target.closest && e.target.closest('a, img')) e.preventDefault();
    }, false);

    ensureCatalogLangAssets(function () {
        if (window.CatalogLang && typeof window.CatalogLang.apply === 'function') window.CatalogLang.apply();
        revealCurrent();
    });
    document.addEventListener('catalog:langchange', revealCurrent);
})();

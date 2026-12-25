/* 모든 페이지 공통: 하단 회사정보 한 줄 + 방문 기록
 * - 방문 기록은 쿠키를 쓰지 않고, 이름·연락처·IP 주소를 저장하지 않습니다(worker/stats.js 참고).
 * - 관리자 화면에 로그인한 기기에서는 기록하지 않습니다.
 */
(function () {
    'use strict';
    if (window.HanilStat) return;

    var me = document.currentScript || document.querySelector('script[src*="site-common.js"]');
    var ROOT = me && me.src ? me.src.replace(/assets\/js\/site-common\.js.*$/, '') : '/';

    /* ── 하단 한 줄 ── */
    function footer() {
        if (document.querySelector('.site-ft')) return;
        var f = document.createElement('footer');
        f.className = 'site-ft';
        f.innerHTML =
            '<p><span data-i18n="footer.company">㈜한일씨앤에스 · 대표이사 김종옥</span>' +
            '<span data-i18n="contactUs.address">경상북도 경주시 안강읍 두류길 76</span>' +
            '<a href="tel:+82547629691" data-i18n="contactUs.tel">TEL (054) 762-9691~2</a>' +
            '<span data-i18n="contactUs.fax">FAX (054) 762-9695</span></p>' +
            '<a class="site-ft__pp" href="' + ROOT + 'privacy.html" data-i18n="footer.privacy">개인정보처리방침</a>';
        var tabbar = document.querySelector('.site-tabbar');
        document.body.insertBefore(f, tabbar && tabbar.parentNode === document.body ? tabbar : null);
        if (window.CatalogLang && CatalogLang.apply) CatalogLang.apply();
    }

    /* ── 방문 기록 ── */
    var VISIT_GAP = 30 * 60 * 1000;   // 30분 넘게 쉬었다 오면 새 방문
    var IDLE = 3 * 60 * 1000;         // 3분 동안 움직임이 없으면 체류시간을 멈춤
    var page = decodeURIComponent(location.pathname).toLowerCase().replace(/\.html$/, '').replace(/\/index$/, '/').replace(/(.)\/$/, '$1') || '/';

    function store(key, value) {
        try {
            if (value === undefined) return localStorage.getItem(key);
            localStorage.setItem(key, value);
        } catch (e) { /* 저장이 막힌 브라우저 */ }
        return null;
    }
    var off = location.protocol === 'file:' || store('hanil-staff') === '1';

    function send(data) {
        if (off) return;
        var body = JSON.stringify(data);
        if (navigator.sendBeacon && navigator.sendBeacon('/api/stat', body)) return;
        try { fetch('/api/stat', { method: 'POST', body: body, keepalive: true }).catch(function () {}); } catch (e) { /* 무시 */ }
    }

    var since = 0, spent = 0, lastMove = Date.now();
    function pause(at) { if (since) { spent += Math.max(0, at - since); since = 0; } }
    function resume() { if (!since && document.visibilityState === 'visible') since = Date.now(); }
    function flush() {
        pause(Math.min(Date.now(), lastMove + IDLE));
        var secs = Math.round(spent / 1000);
        if (secs > 0) { spent = 0; send({ t: 'time', p: page, s: secs }); }
        store('hanil-last', String(Date.now()));
    }
    function view() {
        var now = Date.now();
        var last = Number(store('hanil-last')) || 0;
        var visit = now - last > VISIT_GAP;
        store('hanil-last', String(now));
        lastMove = now;
        send(visit ? { t: 'view', p: page, v: 1, r: document.referrer } : { t: 'view', p: page });
        resume();
    }
    ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
        window.addEventListener(ev, function () {
            var now = Date.now();
            if (now - lastMove > IDLE) { pause(lastMove + IDLE); resume(); }
            lastMove = now;
        }, { passive: true });
    });
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') flush();
        else { lastMove = Date.now(); resume(); }
    });
    window.addEventListener('pagehide', flush);
    window.addEventListener('pageshow', function (e) { if (e.persisted) view(); });

    window.HanilStat = {
        search: function (q, found) { send({ t: 'search', q: String(q).slice(0, 80), n: found }); }
    };

    function start() { footer(); view(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();

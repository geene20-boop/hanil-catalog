/* 관리자 화면의 방문 통계 (admin/index.html). 로그인은 qna-admin.js가 맡고, 로그인되면 HanilAdmin.start()를 부릅니다. */
(function () {
    'use strict';

    var root = document.querySelector('[data-admin]');
    var st = function (k) { return root.querySelector('[data-st="' + k + '"]'); };
    var days = root.querySelector('[data-days]');
    var api = null, data = null, waiting = null, soon = 0;

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function num(n) { return Math.round(n).toLocaleString('ko-KR'); }
    function mmss(s) { s = Math.round(s); return Math.floor(s / 60) + '분 ' + String(s % 60).padStart(2, '0') + '초'; }
    function short(day) { var p = day.split('-'); return Number(p[1]) + '/' + Number(p[2]); }
    function week(day) { return '일월화수목금토'[new Date(day + 'T00:00:00Z').getUTCDay()]; }
    function per(a, b) { return b ? a / b : 0; }
    function change(now, prev) {
        if (!data.comparable || !prev) return '';
        var p = (now - prev) / prev * 100;
        return (p > 0 ? '▲ ' : p < 0 ? '▼ ' : '') + Math.abs(p).toFixed(1) + '%';
    }

    function bars(rows, empty) {
        if (!rows.length) return '<p class="ad-empty">' + empty + '</p>';
        var max = Math.max.apply(null, rows.map(function (r) { return r.v; })) || 1;
        return rows.map(function (r) {
            return '<div class="ad-bar"><span>' + esc(r.t) + '</span><i><b style="width:' + (r.v / max * 100) + '%"></b></i><em>' + esc(r.l) + '</em></div>';
        }).join('');
    }

    function chart() {
        var el = st('chart'), rows = data.series, W = el.clientWidth;
        if (!W) return;
        var H = 230, L = 40, B = 26, T = 12, n = rows.length;
        var most = Math.max.apply(null, rows.map(function (r) { return r.visits; }));
        var step = most <= 10 ? 10 : most <= 100 ? 20 : most <= 1000 ? 100 : 1000;
        var top = Math.max(step, Math.ceil(most / step) * step);
        var y = function (v) { return T + (H - T - B) * (1 - v / top); };
        var bw = (W - L) / n, w = Math.min(24, bw - (bw > 6 ? 2 : 1));
        var every = Math.max(1, Math.ceil(n / Math.max(3, Math.floor((W - L) / 70))));
        var s = '';
        [0, top / 2, top].forEach(function (g) {
            s += '<line x1="' + L + '" x2="' + W + '" y1="' + y(g) + '" y2="' + y(g) + '" stroke="var(--grid)"/><text x="' + (L - 8) + '" y="' + (y(g) + 4) + '" text-anchor="end">' + num(g) + '</text>';
        });
        rows.forEach(function (r, i) {
            var X = L + i * bw + (bw - w) / 2, Y = y(r.visits), h = H - B - Y, q = Math.min(4, w / 2, h);
            if (h > 0) s += '<path d="M' + X + ',' + (Y + h) + 'V' + (Y + q) + 'q0,' + -q + ' ' + q + ',' + -q + 'h' + (w - 2 * q) + 'q' + q + ',0 ' + q + ',' + q + 'V' + (Y + h) + 'z" fill="var(--bar)"/>';
            if ((n - 1 - i) % every === 0) s += '<text x="' + Math.min(X + w / 2, W - 16) + '" y="' + (H - 7) + '" text-anchor="middle">' + short(r.day) + '</text>';
            s += '<rect x="' + (L + i * bw) + '" y="0" width="' + bw + '" height="' + (H - B) + '" fill="transparent" data-tip="' + short(r.day) + '(' + week(r.day) + ') 방문 ' + num(r.visits) + '회 · 체류 ' + mmss(per(r.secs, r.visits)) + '"/>';
        });
        el.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="최근 ' + n + '일 일별 방문 횟수 막대 그래프">' + s + '</svg>';
    }

    function todo() {
        var li = [];
        if (waiting) li.push('<li><span>답변을 기다리는 상담이 <b>' + waiting + '건</b> 있습니다.</span><button type="button" data-to="s-qna">보기</button></li>');
        if (soon) li.push('<li><span>전화번호가 7일 안에 자동으로 지워지는 비공개 상담이 <b>' + soon + '건</b> 있습니다. 먼저 전화해 주십시오.</span><button type="button" data-to="s-qna">보기</button></li>');
        if (data && data.missed.length) {
            li.push('<li><span>찾아도 결과가 없던 검색어: <b>' + data.missed.slice(0, 5).map(function (t) { return esc(t.term) + ' ' + t.n + '회'; }).join(', ') + '</b>. 홈페이지에 안내를 추가하면 도움이 됩니다.</span><button type="button" data-to="s-term">보기</button></li>');
        }
        st('todo').innerHTML = li.join('') || '<li>지금 처리하실 일이 없습니다.</li>';
    }

    function draw() {
        var a = data.now, b = data.prev, n = data.days;
        var diff = b.visits ? (a.visits - b.visits) / b.visits * 100 : 0;
        st('headline').textContent = !data.start ? '아직 방문 기록이 없습니다'
            : !data.comparable || !b.visits ? '최근 ' + n + '일 동안 ' + num(a.visits) + '회 방문했습니다'
            : Math.abs(diff) < 0.05 ? '방문이 이전 ' + n + '일과 같습니다'
            : '방문이 이전 ' + n + '일보다 ' + Math.abs(diff).toFixed(1) + '% ' + (diff > 0 ? '늘었습니다' : '줄었습니다');
        st('period').textContent = data.from.replace(/-/g, '.') + ' ~ ' + data.to.replace(/-/g, '.') +
            (data.start ? (data.start > data.from ? ' · ' + data.start.replace(/-/g, '.') + '부터 기록 시작' : '') : ' · 방문이 생기면 여기에 나옵니다');
        st('nums').innerHTML = [
            ['방문 횟수', num(a.visits) + '회', change(a.visits, b.visits)],
            ['방문자 수', num(a.visitors) + '명', change(a.visitors, b.visitors)],
            ['페이지 조회', num(a.views) + '회', change(a.views, b.views)],
            ['평균 체류시간', mmss(per(a.secs, a.visits)), change(per(a.secs, a.visits), per(b.secs, b.visits))]
        ].map(function (x) { return '<div><small>' + x[0] + '</small><strong>' + x[1] + '</strong><small>' + x[2] + '</small></div>'; }).join('');
        chart();
        st('table').innerHTML = '<table><tr><th>날짜</th><th>방문</th><th>방문자</th><th>조회</th><th>평균 체류</th></tr>' + data.series.slice().reverse().map(function (r) {
            return '<tr><td>' + short(r.day) + '(' + week(r.day) + ')</td><td>' + num(r.visits) + '</td><td>' + num(r.visitors) + '</td><td>' + num(r.views) + '</td><td>' + mmss(per(r.secs, r.visits)) + '</td></tr>';
        }).join('') + '</table>';
        var missed = {};
        data.missed.forEach(function (t) { missed[t.term] = 1; });
        st('terms').innerHTML = bars(data.terms.slice(0, 15).map(function (t) { return { t: t.term + (missed[t.term] ? ' (결과 없음)' : ''), v: t.n, l: num(t.n) + '회' }; }), '아직 검색한 말이 없습니다.');
        st('pages').innerHTML = bars(data.pages.slice(0, 15).map(function (p) { return { t: p.name, v: p.avg, l: mmss(p.avg) }; }), '아직 기록이 없습니다.');
        var all = data.sources.reduce(function (t, s) { return t + s.visits; }, 0) || 1;
        st('sources').innerHTML = bars(data.sources.map(function (s) { return { t: s.src, v: s.visits, l: Math.round(s.visits / all * 100) + '%' }; }), '아직 기록이 없습니다.');
        todo();
    }

    var asked = 0;
    function load() {
        var mine = ++asked;
        return api('/api/admin/stats?days=' + days.value).then(function (d) {
            if (mine !== asked) return;
            data = d;
            st('error').hidden = true;
            draw();
        }).catch(function (err) {
            if (mine !== asked) return;
            st('error').textContent = '통계를 불러오지 못했습니다. ' + err.message;
            st('error').hidden = false;
        });
    }

    days.addEventListener('change', load);
    root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-to]');
        if (b) document.getElementById(b.dataset.to).scrollIntoView({ block: 'start' });
    });
    var timer;
    window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(function () { if (data) chart(); }, 120); });

    var tip = document.createElement('div');
    tip.className = 'ad-tip';
    tip.hidden = true;
    document.body.appendChild(tip);
    document.addEventListener('pointermove', function (e) {
        var t = e.target.closest ? e.target.closest('[data-tip]') : null;
        tip.hidden = !t;
        if (!t) return;
        tip.textContent = t.dataset.tip;
        tip.style.left = Math.min(e.clientX + 12, innerWidth - tip.offsetWidth - 8) + 'px';
        tip.style.top = Math.max(8, e.clientY - 44) + 'px';
    });

    window.HanilAdmin = {
        start: function (call) { api = call; return load(); },
        setWaiting: function (n, phoneSoon) {
            waiting = n;
            soon = phoneSoon || 0;
            var b = root.querySelector('[data-wait]');
            b.textContent = n;
            b.hidden = !n;
            todo();
        }
    };
})();

/* Q&A 재배상담 (contactus/qna.html) - 답변 목록, 작물 필터, 익명 질문 접수 */
(function () {
    'use strict';

    var root = document.querySelector('[data-qna]');
    if (!root) return;

    var API = '/api/qna';
    var PAGE = 20;
    var CROPS = [
        ['all', '전체', 'qi-all'], ['벼', '벼', 'qi-rice'], ['고추', '고추', 'qi-pepper'], ['사과', '사과', 'qi-apple'],
        ['배', '배', 'qi-pear'], ['복숭아', '복숭아', 'qi-peach'], ['포도', '포도', 'qi-grape'],
        ['시설채소', '시설', 'qi-house'], ['기타', '기타', 'qi-sprout']
    ];
    var ICON = {};
    CROPS.forEach(function (c) { ICON[c[0]] = c[2]; });
    var PRODUCT_PAGE = {
        'silicate-fertilizer': 'products-line', 'limestone-fertilizer': 'products-line', 'calcium-sulfur-fertilizer': 'products-line',
        'organic-silicate': 'organic', 'organic-limestone': 'organic', 'organic-mag-sulfur': 'organic',
        'vita-40': 'vita', 'vita-gold': 'vita'
    };
    var PRODUCT_SHORT_TAGS = {
        'silicate-fertilizer': '규산', 'organic-silicate': '규산',
        'limestone-fertilizer': '산성 석회', 'organic-limestone': '산성 석회',
        'calcium-sulfur-fertilizer': '칼슘', 'organic-mag-sulfur': '칼슘'
    };

    var $ = function (sel) { return root.querySelector(sel); };
    var state = { items: [], crop: 'all', shown: PAGE, picked: '', openedAt: Date.now(), loaded: false };

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function ic(id) { return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'; }

    /* ── 외국어 안내 ── */
    function syncLang() {
        var lang = window.CatalogLang && window.CatalogLang.get ? window.CatalogLang.get() : 'ko';
        var note = $('[data-qna-intl]');
        if (note) note.hidden = lang === 'ko';
    }
    document.addEventListener('catalog:langchange', syncLang);

    /* ── 작물 버튼 ── */
    var rail = $('[data-qna-rail]');
    CROPS.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'qna-crop';
        b.innerHTML = ic(c[2]) + '<span>' + c[1] + '</span>';
        b.setAttribute('aria-pressed', String(c[0] === 'all'));
        b.addEventListener('click', function () {
            state.crop = c[0];
            state.shown = PAGE;
            Array.prototype.forEach.call(rail.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            render();
        });
        rail.appendChild(b);
    });
    var mini = $('[data-qna-mini]');
    CROPS.slice(1).forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.dataset.v = c[0];
        b.innerHTML = ic(c[2]) + '<span>' + c[1] + '</span>';
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
            state.picked = state.picked === c[0] ? '' : c[0];
            Array.prototype.forEach.call(mini.children, function (x) { x.setAttribute('aria-pressed', String(x.dataset.v === state.picked)); });
            check();
        });
        mini.appendChild(b);
    });

    $('#qna-search').addEventListener('input', function () { state.shown = PAGE; render(); });

    /* ── 목록 ── */
    function answerHtml(it) {
        var a = it.answer || {};
        var prod = '';
        if (a.product && PRODUCT_PAGE[a.product.id]) {
            prod = '<dt>관련 제품</dt><dd><a class="qna-prod" href="../products/' + PRODUCT_PAGE[a.product.id] + '.html#' + esc(a.product.id) + '"><i>한일</i>' + esc(a.product.name) + ' <span>상세 보기 →</span></a></dd>';
            var st = PRODUCT_SHORT_TAGS[a.product.id];
            if (st) prod += '<dt>1분 영상</dt><dd><div class="shorts-related-wrap" data-shorts-related data-tags="' + st + '" data-label="관련 흙 이야기"></div></dd>';
        }
        return '<div class="qna-rx"><div class="qna-rx__h"><strong>재배 안내 답변</strong><small>한일씨앤에스 · ' + esc(a.date) + '</small></div>' +
            '<div class="qna-stamp" aria-hidden="true">한일<br>씨앤에스<br>답변</div>' +
            '<dl><dt>상황 판단</dt><dd>' + esc(a.judge) + '</dd><dt>관리 방법</dt><dd>' + esc(a.manage) + '</dd>' + prod +
            (a.check ? '<dt>함께 확인</dt><dd>' + esc(a.check) + '</dd>' : '') + '</dl>' +
            '<div class="qna-rx__fine">글만 보고 드린 일반 안내이며 재배 환경에 따라 결과가 다를 수 있습니다. 시용량은 토양검정 처방서를 우선하십시오. 당사 제품은 비료·토양개량제이며 농약이 아닙니다.</div></div>';
    }

    function filtered() {
        var q = $('#qna-search').value.trim();
        return state.items.filter(function (it) {
            if (state.crop !== 'all' && it.crop !== state.crop) return false;
            if (q) {
                var hay = (it.body || '') + ' ' + (it.answer ? [it.answer.judge, it.answer.manage, it.answer.check].join(' ') : '');
                if (hay.indexOf(q) < 0) return false;
            }
            return true;
        });
    }

    function render() {
        var box = $('[data-qna-list]');
        var countEl = $('[data-qna-count]');
        if (!state.loaded) return;
        var list = filtered();
        countEl.textContent = (state.crop === 'all' ? '전체' : state.crop) + ' 답변 ' + list.length + '건';
        box.innerHTML = '';
        if (!list.length) {
            box.innerHTML = '<div class="qna-empty">' + (state.items.length ? '조건에 맞는 답변이 없습니다.' : '아직 공개된 답변이 없습니다.') + '<br>접수란에서 익명으로 물어보실 수 있습니다.</div>';
            return;
        }
        list.slice(0, state.shown).forEach(function (it) {
            var el = document.createElement('article');
            el.className = 'qna-q';
            el.id = 'q-' + it.id;
            var title = esc((it.body || '').split('\n')[0].slice(0, 80)) + ((it.body || '').length > 80 ? '…' : '');
            el.innerHTML = '<button type="button" class="qna-q__head" aria-expanded="false"><span class="qna-q__ic">' + ic(ICON[it.crop] || 'qi-sprout') + '</span>' +
                '<span><span class="qna-q__t">' + title + '</span><span class="qna-q__m">' + '<span class="qna-pill qna-pill--done">답변완료</span><span>' + esc(it.crop) + ' · ' + (it.region ? esc(it.region) + ' · ' : '') + esc(it.date) + '</span></span></span>' +
                '<span class="qna-chev" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg></span></button>';
            var body = document.createElement('div');
            body.className = 'qna-q__body';
            body.hidden = true;
            var soil = it.soil ? '<span class="qna-soiltag">' + (it.soil.ph ? '<span>pH ' + esc(it.soil.ph) + '</span>' : '') + (it.soil.si ? '<span>유효규산 ' + esc(it.soil.si) + ' mg/kg</span>' : '') + '</span>' : '';
            var full = (it.body || '').length > 80 || (it.body || '').indexOf('\n') >= 0;
            body.innerHTML = (full ? '<p class="qna-q__ask">' + esc(it.body) + '</p>' : '') + soil + answerHtml(it) +
                '<p class="qna-hint">접수번호 ' + it.id + ' · 이 글에 문제가 있으면 <a href="tel:+82547629691">(054) 762-9691~2</a>로 삭제를 요청하실 수 있습니다.</p>';
            el.appendChild(body);
            var btn = el.querySelector('.qna-q__head');
            btn.addEventListener('click', function () { toggle(el, body.hidden); });
            box.appendChild(el);
        });
        if (list.length > state.shown) {
            var more = document.createElement('button');
            more.type = 'button';
            more.className = 'qna-more';
            more.textContent = '답변 더 보기 (' + (list.length - state.shown) + '건)';
            more.addEventListener('click', function () { state.shown += PAGE; render(); });
            box.appendChild(more);
        }
    }

    function toggle(el, open) {
        var body = el.querySelector('.qna-q__body');
        var btn = el.querySelector('.qna-q__head');
        body.hidden = !open;
        btn.setAttribute('aria-expanded', String(open));
        el.classList.toggle('is-open', open);
    }

    function openFromHash() {
        var m = /^#q-(\d+)$/.exec(location.hash || '');
        var el = m ? document.getElementById('q-' + m[1]) : null;
        if (!el && m) {
            // 걸러진 목록에 없으면 필터를 풀고 다시 찾기
            var exists = state.items.some(function (it) { return String(it.id) === m[1]; });
            if (exists) {
                state.crop = 'all'; state.shown = 100000; $('#qna-search').value = '';
                Array.prototype.forEach.call(rail.children, function (x, i) { x.setAttribute('aria-pressed', String(i === 0)); });
                render();
                el = document.getElementById('q-' + m[1]);
            }
        }
        if (el) {
            toggle(el, true);
            el.scrollIntoView({ block: 'start', behavior: 'smooth' });
            return true;
        }
        return false;
    }
    window.addEventListener('hashchange', openFromHash);

    function load() {
        return fetch(API, { headers: { Accept: 'application/json' }, cache: 'no-store' })
            .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
            .then(function (data) {
                state.items = data.items || [];
                state.loaded = true;
                var w = data.waiting || [], we = $('[data-qna-waiting]');
                we.hidden = !w.length;
                we.textContent = '담당자가 확인하고 있는 접수번호: ' + w.join(', ');
                render();
                if (!openFromHash()) {
                    var first = state.items[0];
                    var el = first && document.getElementById('q-' + first.id);
                    if (el) toggle(el, true);
                }
            })
            .catch(function () {
                $('[data-qna-count]').textContent = '';
                $('[data-qna-list]').innerHTML = '<div class="qna-empty">답변 목록을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.<br>급하시면 <a href="tel:+82547629691">TEL (054) 762-9691~2</a> 로 전화 주십시오.</div>';
            });
    }

    /* ── 접수 ── */
    var form = $('[data-qna-form]');
    var submitBtn = $('[data-qna-submit]');

    function check() {
        submitBtn.disabled = !(state.picked && $('#qna-body').value.trim().length >= 5 && $('#qna-region').value && $('#qna-agree').checked);
    }
    function say(text, err) {
        var m = $('[data-qna-msg]');
        m.textContent = text;
        m.classList.toggle('is-err', !!err);
    }
    ['#qna-body', '#qna-region', '#qna-agree'].forEach(function (s) {
        $(s).addEventListener('input', check);
        $(s).addEventListener('change', check);
    });
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (submitBtn.disabled) return;
        var fd = new FormData(form);
        fd.set('crop', state.picked);
        fd.set('agree_public', $('#qna-agree').checked ? 'yes' : '');
        fd.set('opened_at', String(state.openedAt));
        submitBtn.disabled = true;
        say('접수하고 있습니다…');
        fetch(API, { method: 'POST', body: fd })
            .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; }); })
            .then(function (res) {
                if (!res.ok) throw new Error(res.d.error || '접수하지 못했습니다. 잠시 후 다시 시도해 주세요.');
                form.reset();
                state.picked = '';
                Array.prototype.forEach.call(mini.children, function (x) { x.setAttribute('aria-pressed', 'false'); });
                state.openedAt = Date.now();
                say('접수번호 ' + res.d.id + '번으로 접수했습니다. 담당자가 확인한 뒤 답변과 함께 이 화면에 올립니다. 접수번호를 적어 두십시오.');
                return load();
            })
            .catch(function (err) { say(err.message, true); })
            .then(check);
    });

    /* 흙 상담 도우미에서 넘어올 때: ?crop=고추&q=질문 으로 미리 채우기 */
    (function prefill() {
        var qs;
        try { qs = new URLSearchParams(location.search); } catch (e) { return; }
        var crop = qs.get('crop'), q = qs.get('q');
        if (crop && CROPS.some(function (c) { return c[0] === crop; })) {
            state.picked = crop;
            Array.prototype.forEach.call(mini.children, function (x) { x.setAttribute('aria-pressed', String(x.dataset.v === crop)); });
        }
        if (q) $('#qna-body').value = q.slice(0, 2000);
        if (crop || q) { check(); setTimeout(function () { var f = $('[data-qna-form]'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'start' }); }, 400); }
    })();

    syncLang();
    if (window.CatalogLang) syncLang();
    else window.addEventListener('load', syncLang);
    load();
})();

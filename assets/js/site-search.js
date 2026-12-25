/* 홈페이지 검색 (상단 돋보기). 제품과 안내 페이지를 낱말로 찾습니다.
 * k: 찾을 때 쓰는 말. 고객이 자주 쓰는 말이 생기면 여기에 더하면 됩니다. */
(function () {
    'use strict';
    if (window.SiteSearch) return;

    var P = 'products/products-line.html', O = 'products/organic.html', V = 'products/vita.html';
    var INDEX = [
        { u: P + '#silicate-fertilizer', t: 'productsLine.item1Name', w: 'p', k: '입상 규산질 비료 규산 벼 논 도복 쓰러짐 쓰러져요 쓰러져 넘어져요 세포벽 수도작 토양개량제 silicate silicon rice lodging 硅肥 水稻 倒伏 silic lúa' },
        { u: P + '#limestone-fertilizer', t: 'productsLine.item2Name', w: 'p', k: '입상 석회고토 석회 고토 산성 산성이래요 산도 ph 밭 마그네슘 칼슘 토양개량제 lime limestone magnesia acid soil 石灰 酸性 vôi magie chua' },
        { u: P + '#calcium-sulfur-fertilizer', t: 'productsLine.item3Name', w: 'p', k: '칼슘유황 비료 칼슘 유황 석고 마늘 양파 저장성 맛 향 토양개량제 calcium sulfur garlic onion 钙硫 大蒜 洋葱 canxi lưu huỳnh' },
        { u: O + '#organic-silicate', t: 'organic.item1Name', w: 'p', k: '생생나라 규산 유기농 친환경 유기농업자재 벼 공시 organic silicate 有机 硅 hữu cơ silic' },
        { u: O + '#organic-limestone', t: 'organic.item2Name', w: 'p', k: '생생나라 석회고토 석회 유기농 친환경 유기농업자재 산성 공시 organic lime 有机 石灰 hữu cơ vôi' },
        { u: O + '#organic-mag-sulfur', t: 'organic.item3Name', w: 'p', k: '생생황 마그유황칼슘 유황 칼슘 마그네슘 황 유기농 친환경 유기농업자재 공시 organic magnesium sulfur calcium 有机 镁 硫 钙 hữu cơ' },
        { u: V + '#vita-40', t: 'vita.item1Name', w: 'p', k: '생생비타 40 액비 액상 비료 아미노산 엽면시비 미량요소 미량요소복합비료 영양제 vita amino liquid foliar 液肥 氨基酸 phân bón lá axit amin' },
        { u: V + '#vita-gold', t: 'vita.item2Name', w: 'p', k: '생생비타 올인원 액비 액상 비료 아미노산 관주 엽면시비 미량요소 미량요소복합비료 영양제 vita all in one amino liquid 液肥 灌根 tưới gốc' },
        { u: 'technical/prescription-01.html', t: 'nav.prescription01', w: 'g', k: '수도작 벼 논 도복 쓰러짐 쓰러져요 쓰러져 넘어져요 규산 규산질 시기 살포량 시용량 써레질 깨씨무늬 rice paddy dose 水稻 用量 lúa liều lượng' },
        { u: 'technical/prescription-02.html', t: 'nav.prescription02', w: 'g', k: '밭작물 고추 토마토 오이 마늘 양파 무 감자 당근 배추 상추 석회결핍 석회고토 살포량 시용량 시비량 시기 pepper tomato garlic onion potato cabbage 辣椒 番茄 大蒜 ớt cà chua tỏi' },
        { u: 'technical/prescription-03.html', t: 'nav.prescription03', w: 'g', k: '과수 사과 배 복숭아 포도 감귤 시설 하우스 딸기 염류 당도 착색 살포량 시기 fruit apple grape orchard greenhouse 果树 苹果 葡萄 大棚 táo nho nhà kính' },
        { u: 'technical/crop-solutions.html', t: 'nav.cropSolutions', w: 'g', k: '작물 솔루션 처방 벼 밭작물 과수 시설 crop solution 作物 cây trồng' },
        { u: 'technical/guide.html', t: 'nav.guide', w: 'g', k: '사용 가이드 사용법 방법 살포 살포량 시기 규산질 석회고토 흙 관리 이달 영상 흙 이야기 유튜브 자주 묻는 질문 guide how to use 使用 指南 hướng dẫn' },
        { u: 'technical/government.html', t: 'nav.government', w: 'g', k: '정부지원 무상 지원 신청 보조 사업 agrix 읍면동 농지 대상 유효규산 산성 ph government support free 政府 支持 hỗ trợ chính phủ' },
        { u: 'contactus/contact-us.html', t: 'nav.contact', w: 'g', k: '상담 문의 전화 전화번호 주소 팩스 연락처 위치 오시는 길 contact phone address 联系 电话 地址 liên hệ điện thoại' },
        { u: 'contactus/qna.html', t: 'nav.qna', w: 'g', k: 'q&a qna 재배상담 상담 질문 답변 증상 사진 잎 노랗게 누렇게 변해요 시들어요 반점 병 벌레 question 提问 hỏi đáp' },
        { u: 'company/certification.html', t: 'nav.certification', w: 'g', k: '인증서 인증 특허 공시 상표 벤처 친환경 유기농 certificate patent 认证 专利 chứng nhận' },
        { u: 'export/global-exprot.html', t: 'nav.globalExport', w: 'g', k: '수출 해외 베트남 가나 중국 oem odm export vietnam ghana china 出口 越南 xuất khẩu' },
        { u: 'company/facility.html', t: 'nav.facility', w: 'g', k: '설비 공장 생산 시설 facility factory 设备 工厂 nhà máy' },
        { u: 'company/history.html', t: 'nav.history', w: 'g', k: '연혁 회사 역사 history 历史 lịch sử' },
        { u: 'company/greeting.html', t: 'nav.greeting', w: 'g', k: '인사말 회사 소개 대표 한일씨앤에스 greeting company about 公司 công ty' }
    ];

    function t(key) { return window.CatalogLang ? CatalogLang.t(key) : key; }
    function plain(key) { return t(key).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); }
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

    /* '규산질은', '석회고토를'처럼 뒤에 붙은 조사는 떼고도 찾아봅니다. */
    function forms(word) {
        var s = word.replace(/(에서|으로|이|가|은|는|을|를|에|의|도|로)$/, '');
        return s !== word && s ? [word, s] : [word];
    }
    function find(q) {
        var words = q.toLowerCase().replace(/[?!.,~·"']/g, ' ').split(/\s+/).filter(Boolean);
        if (!words.length) return [];
        var joined = words.join('');
        return INDEX.filter(function (i) {
            var hay = (i.k + ' ' + plain(i.t)).toLowerCase();
            var tight = hay.replace(/\s+/g, '');
            if (joined.length > 1 && tight.indexOf(joined) >= 0) return true;
            return words.every(function (w) {
                return forms(w).some(function (f) { return hay.indexOf(f) >= 0 || (f.length > 2 && tight.indexOf(f) >= 0); });
            });
        });
    }

    var mounted = false;
    function mount(box, root, openHelper) {
        if (!mounted) {
            mounted = true;
            box.innerHTML =
                '<form role="search"><input type="search" maxlength="40" enterkeyhint="search" autocomplete="off" placeholder="작물, 증상, 제품 이름" aria-label="홈페이지 검색" data-i18n-placeholder="search.placeholder" data-i18n-aria="search.aria"><button type="submit" data-i18n="search.submit">찾기</button></form>' +
                '<div class="site-search__out" aria-live="polite"></div>' +
                '<button type="button" class="site-search__help" data-i18n="search.helper">흙 상담 도우미에게 물어보기</button>';
            var input = box.querySelector('input'), out = box.querySelector('.site-search__out'), last = '';
            var show = function () {
                if (!last) { out.innerHTML = ''; return 0; }
                var r = find(last);
                out.innerHTML = r.length
                    ? '<p><b>' + esc(last) + '</b> ' + esc(t('search.count').replace('{n}', r.length)) + '</p><ul>' + r.slice(0, 8).map(function (i) {
                        return '<li><a href="' + root + i.u + '"><span>' + esc(plain(i.t)) + '</span><small>' + esc(t(i.w === 'p' ? 'search.product' : 'search.guide')) + '</small></a></li>';
                    }).join('') + '</ul>'
                    : '<p><b>' + esc(last) + '</b> ' + esc(t('search.none')) + ' <a href="tel:+82547629691">054-762-9691</a></p>';
                return r.length;
            };
            box.querySelector('form').addEventListener('submit', function (e) {
                e.preventDefault();
                var q = input.value.trim(), again = q === last;
                last = q;
                var n = show();
                if (q && !again && window.HanilStat) HanilStat.search(q, n);
            });
            box.querySelector('.site-search__help').addEventListener('click', openHelper);
            document.addEventListener('catalog:langchange', show);
            if (window.CatalogLang) CatalogLang.apply();
        }
        box.querySelector('input').focus();
    }

    window.SiteSearch = { mount: mount, find: find };
})();

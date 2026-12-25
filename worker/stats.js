/**
 * 방문 통계 (assets/js/site-common.js 가 보내는 기록을 날짜별 합계로 저장)
 *
 *   POST /api/stat            방문·페이지·체류시간·검색어 기록
 *   GET  /api/admin/stats     담당자 화면용 집계 (로그인 필요)
 *
 * - IP 주소는 저장하지 않습니다. 같은 날 같은 방문자를 한 번만 세기 위해, 날마다 바뀌는
 *   임의 값과 섞은 암호값만 잠시 두었다가 다음 날 지웁니다.
 * - 검색어는 '낱말 + 횟수'만 남기고, 전화번호·주민번호처럼 긴 숫자나 이메일이 있으면 저장하지 않습니다.
 */

/* 통계를 남기는 페이지 (목록에 없는 주소는 기록하지 않음) */
const PAGES = {
  '/': '첫 화면',
  '/products/products-line': '토양개량제',
  '/products/organic': '유기농업자재',
  '/products/vita': '미량요소복합비료',
  '/technical/crop-solutions': '작물 솔루션',
  '/technical/prescription-01': '수도작 핵심처방',
  '/technical/prescription-02': '밭작물 맞춤 처방',
  '/technical/prescription-03': '과수·시설재배 전용',
  '/technical/guide': '사용 가이드',
  '/technical/government': '정부지원',
  '/contactus/contact-us': '상담문의',
  '/contactus/qna': 'Q&A 재배상담',
  '/company/greeting': '인사말',
  '/company/history': '연혁',
  '/company/certification': '인증서 및 특허',
  '/company/facility': '설비현황',
  '/export/global-exprot': '글로벌 수출',
  '/privacy': '개인정보처리방침'
};
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|scrapy/i;
const MAX_HITS_PER_DAY = 800;   // 한 방문자가 하루에 남길 수 있는 기록 수
const MAX_TERMS_PER_DAY = 500;  // 하루에 새로 저장하는 검색어 종류 수
const MAX_SECS = 1800;          // 한 번에 인정하는 체류시간(초)
const TERM_KEEP_DAYS = 400;

export const STATS_TABLES = [
  `CREATE TABLE IF NOT EXISTS st_day (
    day TEXT PRIMARY KEY, visits INTEGER NOT NULL DEFAULT 0, visitors INTEGER NOT NULL DEFAULT 0,
    views INTEGER NOT NULL DEFAULT 0, secs INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS st_page (
    day TEXT NOT NULL, page TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0, secs INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (day, page)
  )`,
  `CREATE TABLE IF NOT EXISTS st_src (
    day TEXT NOT NULL, src TEXT NOT NULL, visits INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, src)
  )`,
  `CREATE TABLE IF NOT EXISTS st_term (
    day TEXT NOT NULL, term TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, found INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (day, term)
  )`,
  `CREATE TABLE IF NOT EXISTS st_seen (
    day TEXT NOT NULL, vid TEXT NOT NULL, hits INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, vid)
  )`
];

export const dayOf = ms => new Date(ms + 9 * 3600_000).toISOString().slice(0, 10);
const shiftDay = (day, n) => new Date(Date.parse(day) + n * 86400_000).toISOString().slice(0, 10);

/** 기록을 남기고 항상 204를 돌려줍니다. */
export async function track(request, env, url, sha256) {
  const done = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  /* 확인용 미리보기 주소의 방문은 실제 통계에 넣지 않습니다. */
  if (/\.(workers|pages)\.dev$/.test(url.hostname)) return done();
  if (request.headers.get('origin') !== url.origin) return done();
  const ua = request.headers.get('user-agent') || '';
  if (!ua || BOT.test(ua)) return done();
  if (Number(request.headers.get('content-length') || 0) > 2000) return done();

  let b;
  try { b = JSON.parse((await request.text()).slice(0, 2000)); } catch (e) { return done(); }
  if (!b || typeof b !== 'object') return done();

  const db = env.DB;
  const day = dayOf(Date.now());
  const salt = await saltFor(db, day);
  const vid = (await sha256(`${salt}|${request.headers.get('cf-connecting-ip') || ''}|${ua}`)).slice(0, 22);
  const seen = await db.prepare(
    `INSERT INTO st_seen (day, vid, hits) VALUES (?, ?, 1)
     ON CONFLICT(day, vid) DO UPDATE SET hits = hits + 1 RETURNING hits`
  ).bind(day, vid).first();
  if (seen.hits > MAX_HITS_PER_DAY) return done();
  const isNew = seen.hits === 1 ? 1 : 0;

  const addDay = (visits, views, secs) => db.prepare(
    `INSERT INTO st_day (day, visits, visitors, views, secs) VALUES (?1, ?2, ?3, ?4, ?5)
     ON CONFLICT(day) DO UPDATE SET visits = visits + ?2, visitors = visitors + ?3, views = views + ?4, secs = secs + ?5`
  ).bind(day, visits, isNew, views, secs);

  const page = String(b.p || '');
  if (b.t === 'view' && Object.hasOwn(PAGES, page)) {
    const visit = b.v === 1 ? 1 : 0;
    const jobs = [
      addDay(visit, 1, 0),
      db.prepare(
        `INSERT INTO st_page (day, page, views) VALUES (?, ?, 1) ON CONFLICT(day, page) DO UPDATE SET views = views + 1`
      ).bind(day, page)
    ];
    if (visit) {
      jobs.push(db.prepare(
        `INSERT INTO st_src (day, src, visits) VALUES (?, ?, 1) ON CONFLICT(day, src) DO UPDATE SET visits = visits + 1`
      ).bind(day, sourceOf(b.r, url.hostname)));
    }
    await db.batch(jobs);
  } else if (b.t === 'time' && Object.hasOwn(PAGES, page)) {
    const secs = Math.min(MAX_SECS, Math.round(Number(b.s)));
    if (!(secs > 0)) return done();
    await db.batch([
      addDay(0, 0, secs),
      db.prepare(
        `INSERT INTO st_page (day, page, secs) VALUES (?1, ?2, ?3) ON CONFLICT(day, page) DO UPDATE SET secs = secs + ?3`
      ).bind(day, page, secs)
    ]);
  } else if (b.t === 'search') {
    const term = cleanTerm(b.q);
    if (!term) return done();
    const count = await db.prepare('SELECT COUNT(*) AS n FROM st_term WHERE day = ? AND term <> ?').bind(day, term).first();
    if (count.n >= MAX_TERMS_PER_DAY) return done();
    const found = Math.max(0, Math.min(99, Math.round(Number(b.n)) || 0));
    await db.batch([
      addDay(0, 0, 0),
      db.prepare(
        `INSERT INTO st_term (day, term, n, found) VALUES (?1, ?2, 1, ?3)
         ON CONFLICT(day, term) DO UPDATE SET n = n + 1, found = ?3`
      ).bind(day, term, found)
    ]);
  }
  return done();
}

/** 날마다 바뀌는 임의 값. 날이 바뀌면 전날 값과 방문자 암호값을 지웁니다. */
export async function saltFor(db, day) {
  const key = `stat_salt_${day}`;
  let row = await db.prepare('SELECT v FROM kv WHERE k = ?').bind(key).first();
  if (row) return row.v;
  await db.batch([
    db.prepare('INSERT OR IGNORE INTO kv (k, v) VALUES (?, ?)').bind(key, crypto.randomUUID()),
    db.prepare("DELETE FROM kv WHERE k LIKE 'stat_salt_%' AND k <> ?").bind(key),
    db.prepare('DELETE FROM st_seen WHERE day <> ?').bind(day),
    db.prepare('DELETE FROM st_term WHERE day < ?').bind(shiftDay(day, -TERM_KEEP_DAYS))
  ]);
  row = await db.prepare('SELECT v FROM kv WHERE k = ?').bind(key).first();
  return row.v;
}

function cleanTerm(q) {
  const s = String(q || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  if (s.length < 1 || s.length > 40) return '';
  if (s.includes('@') || s.replace(/[\s\-.()]/g, '').match(/\d{7,}/)) return '';
  return s;
}

function sourceOf(ref, own) {
  let h = '';
  try { h = new URL(String(ref || '')).hostname.toLowerCase(); } catch (e) { return '주소 직접 입력·즐겨찾기'; }
  if (h === own || h.endsWith('hanilcns.com')) return '홈페이지 다시 방문';
  if (/(^|\.)naver\.com$/.test(h)) return '네이버';
  if (/(^|\.)google\.[a-z.]+$/.test(h) || h === 'com.google.android.googlequicksearchbox') return '구글';
  if (/(^|\.)(daum\.net|kakao\.com)$/.test(h)) return '다음·카카오';
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(h)) return '유튜브';
  if (/(^|\.)bing\.com$/.test(h)) return '빙';
  if (/(^|\.)(facebook\.com|instagram\.com|threads\.net)$/.test(h)) return '페이스북·인스타그램';
  return '다른 사이트';
}

/** 최근 days일과 그 직전 같은 기간을 함께 돌려줍니다. */
export async function report(env, url) {
  const n = [7, 30, 90].includes(Number(url.searchParams.get('days'))) ? Number(url.searchParams.get('days')) : 30;
  const db = env.DB;
  const to = dayOf(Date.now());
  const from = shiftDay(to, -(n - 1));
  const prevTo = shiftDay(from, -1);
  const prevFrom = shiftDay(from, -n);
  const total = (a, b) => db.prepare(
    `SELECT COALESCE(SUM(visits),0) visits, COALESCE(SUM(visitors),0) visitors, COALESCE(SUM(views),0) views, COALESCE(SUM(secs),0) secs
     FROM st_day WHERE day BETWEEN ? AND ?`).bind(a, b);
  const [first, rows, now, prev, pages, srcs, terms, miss] = await db.batch([
    db.prepare('SELECT MIN(day) day FROM st_day'),
    db.prepare('SELECT day, visits, visitors, views, secs FROM st_day WHERE day BETWEEN ? AND ? ORDER BY day').bind(from, to),
    total(from, to),
    total(prevFrom, prevTo),
    db.prepare(`SELECT page, SUM(views) views, SUM(secs) secs FROM st_page WHERE day BETWEEN ? AND ? GROUP BY page
                HAVING SUM(views) > 0 ORDER BY SUM(secs) * 1.0 / SUM(views) DESC`).bind(from, to),
    db.prepare('SELECT src, SUM(visits) visits FROM st_src WHERE day BETWEEN ? AND ? GROUP BY src ORDER BY visits DESC').bind(from, to),
    db.prepare(`SELECT term, SUM(n) n, MAX(day) last FROM st_term WHERE day BETWEEN ? AND ? GROUP BY term ORDER BY n DESC, last DESC LIMIT 30`).bind(from, to),
    /* 가장 최근 검색에서 결과가 없던 말 */
    db.prepare(`SELECT t.term, SUM(t.n) n FROM st_term t WHERE t.day BETWEEN ?1 AND ?2
                AND (SELECT found FROM st_term x WHERE x.term = t.term ORDER BY x.day DESC LIMIT 1) = 0
                GROUP BY t.term ORDER BY n DESC LIMIT 20`).bind(from, to)
  ]);
  const byDay = Object.fromEntries(rows.results.map(r => [r.day, r]));
  const start = first.results[0].day;
  return {
    days: n, from, to, start,
    comparable: !!start && start <= prevFrom,
    series: Array.from({ length: n }, (_, i) => {
      const day = shiftDay(from, i);
      return byDay[day] || { day, visits: 0, visitors: 0, views: 0, secs: 0 };
    }),
    now: now.results[0], prev: prev.results[0],
    pages: pages.results.map(p => ({ name: PAGES[p.page] || p.page, views: p.views, avg: Math.round(p.secs / p.views) })),
    sources: srcs.results, terms: terms.results, missed: miss.results
  };
}

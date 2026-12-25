/**
 * 개인정보 자동 삭제 (privacy.html 에 적은 보관 기간을 지키는 코드)
 *
 * 지금은 익명 질문만 받습니다. 아래 전화번호·이름·사진 기간은 예전에 받은 상담에만 해당합니다.
 *
 * - 전화번호: 접수 30일 뒤. 답변을 게시한 비공개 상담은 3일 뒤(하루 한 번 돌아도 5일을 넘지 않게).
 * - 이름·지역·사진: 접수 1년 뒤. 공개된 답변완료 상담은 이 정보만 지우고, 나머지 상담은 글까지 모두 지웁니다.
 * - 공개하지 않은 질문: 접수 1년 뒤.
 * - 접속 주소 변환값: 반복 등록 방지용 1일, 로그인 실패 기록 1일.
 *
 * 이 기능을 켜기 전에 받은 상담은 켠 날부터 기간을 셉니다(켜자마자 지워지지 않게).
 * 기간을 바꾸면 privacy.html도 함께 고쳐야 합니다.
 */
const DAY = 86400_000;
export const PHONE_DAYS = 30;
const ANSWERED_PHONE_DAYS = 3;
const PERSON_DAYS = 365;

export async function purge(db) {
  const now = Date.now();
  const ago = d => new Date(now - d * DAY).toISOString();
  await db.prepare("INSERT OR IGNORE INTO kv (k, v) VALUES ('retention_start', ?)").bind(new Date(now).toISOString()).run();
  const start = (await db.prepare("SELECT v FROM kv WHERE k = 'retention_start'").first()).v;
  const old = "MAX(created_at, ?1) < ?2";
  const keep = "visibility = 'pub' AND status = 'done' AND hidden = 0";
  const year = ago(PERSON_DAYS);
  const today = new Date(now + 9 * 3600_000).toISOString().slice(0, 10);
  await db.batch([
    db.prepare(`UPDATE questions SET phone = NULL WHERE phone IS NOT NULL AND ${old}`).bind(start, ago(PHONE_DAYS)),
    db.prepare(`UPDATE questions SET phone = NULL WHERE phone IS NOT NULL AND status = 'done' AND answered_at IS NOT NULL AND MAX(answered_at, ?1) < ?2`)
      .bind(start, ago(ANSWERED_PHONE_DAYS)),
    db.prepare(`DELETE FROM photos WHERE qid IN (SELECT id FROM questions WHERE ${old})`).bind(start, year),
    db.prepare(`DELETE FROM questions WHERE ${old} AND NOT (${keep})`).bind(start, year),
    db.prepare(`UPDATE questions SET name = '', region = '', phone = NULL, ip_hash = NULL, photo_public = 0 WHERE ${old} AND name <> ''`).bind(start, year),
    db.prepare('UPDATE questions SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < ?').bind(ago(1)),
    db.prepare('DELETE FROM qna_rate WHERE at < ?').bind(now - DAY),
    db.prepare('DELETE FROM login_attempts WHERE at < ?').bind(now - DAY),
    db.prepare('DELETE FROM st_seen WHERE day <> ?').bind(today),
    db.prepare("DELETE FROM kv WHERE k LIKE 'stat_salt_%' AND k <> ?").bind(`stat_salt_${today}`)
  ]);
  return start;
}

/** 전화번호가 자동으로 지워지는 날 (관리자 화면 표시용) */
export function phoneUntil(row, start) {
  if (!row.phone) return null;
  const from = (a, d) => new Date(a > start ? a : start).getTime() + d * DAY;
  let t = from(row.created_at, PHONE_DAYS);
  if (row.status === 'done' && row.answered_at) t = Math.min(t, from(row.answered_at, ANSWERED_PHONE_DAYS));
  return new Date(t).toISOString();
}

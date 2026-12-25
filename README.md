# 한일씨앤에스 전자카탈로그

㈜한일씨앤에스 전자카탈로그의 원본 파일입니다. 서버 프로그램 없이 HTML, CSS, JavaScript 파일만으로 동작하는 사이트입니다.

## 폴더 구성

| 폴더 | 내용 |
|---|---|
| `index.html` | 첫 화면 |
| `company/` | 인사말, 연혁, 인증서, 설비 |
| `products/` | 토양개량제, 유기농업자재, 미량요소복합비료(생생비타) |
| `technical/` | 작물 솔루션, 사용 가이드, 수도작·밭작물·과수시설 처방 |
| `export/` | 글로벌 수출 제품 |
| `contactus/` | 상담문의 |
| `assets/js/` | 언어 전환(`catalog-lang.js`), 상세 창과 계산기(`catalog-modals.js`, `catalog-modals-i18n.js`) |
| `assets/img/`, `assets/video/` | 이미지와 인트로 영상 |

## 문구 수정 위치

- 화면 문구(한국어·영어·중국어·베트남어): `assets/js/catalog-lang.js`
- 제품 상세 창과 계산기 문구: `assets/js/catalog-modals-i18n.js`
- '이달의 흙 관리'와 정부지원 대상 확인 문구: `assets/js/catalog-extras.js`
- 한국어 화면은 일부 문구가 HTML 파일에 직접 들어 있으므로, 한국어 문구를 고칠 때는 해당 HTML 파일도 함께 확인합니다.

## 메뉴·검색·하단

- 메뉴: `assets/js/include-header.js`의 `NAV` 목록 하나로 PC 상단 메뉴, 제품 분류 펼침, 휴대폰 하단 메뉴가 함께 바뀝니다.
- 홈페이지 검색: `assets/js/site-search.js`의 `INDEX`. 고객이 찾는 말은 `k`에 더합니다.
- 하단 회사정보와 방문 기록: `assets/js/site-common.js`
- 개인정보처리방침: `privacy.html`. 수집 항목이나 통계 방식이 바뀌면 함께 고칩니다.

## 미리보기

폴더에서 아래 명령을 실행한 뒤 브라우저에서 `http://localhost:8000`을 엽니다.

```bash
python3 -m http.server 8000
```

## 공개 배포 (Cloudflare Pages, 무료)

- 이 저장소는 비공개로 유지하고, 공개 사이트는 Cloudflare Pages가 이 저장소를 읽어 배포합니다.
- `main` 분기에 저장하면 1~2분 안에 공개 사이트가 자동으로 갱신됩니다.
- 다른 분기에 저장하면 공개 사이트는 그대로 두고 확인용 미리보기 주소만 따로 만들어집니다.
- 기본 주소: `https://hanil-catalog.pages.dev` (회사 도메인 연결 시 예: `https://catalog.hanilcns.com`)

### Cloudflare Pages 설정값

| 항목 | 값 |
|---|---|
| Production branch | `main` |
| Framework preset | `None` |
| Build command | 비워 둠 |
| Build output directory | `/` |

### 응답 헤더

`_headers` 파일은 Cloudflare가 배포할 때 읽는 설정 파일입니다(공개되지 않음). 보안 헤더와 이미지·영상·글꼴의 브라우저 저장 기간(30일)을 정합니다. JS, CSS, HTML은 저장 기간을 두지 않아 수정 사항이 배포 직후 바로 보입니다.

## Q&A 재배상담 (contactus/qna.html)

농가가 익명으로 질문하고 담당자가 '재배 처방 카드' 형식으로 답하는 게시판입니다. 이름·전화번호·사진은 받지 않으며, 담당자가 확인하고 답변한 질문만 공개합니다. 사이트 파일은 그대로 정적 파일로 배포되고, `/api/` 주소만 `worker/index.js`가 처리합니다.

| 파일 | 내용 |
|---|---|
| `contactus/qna.html`, `assets/js/catalog-qna.js` | 농가가 보는 화면(답변 목록, 작물 필터, 익명 질문 접수) |
| `admin/index.html`, `assets/js/qna-admin.js` | 관리자 로그인과 상담 답변(답변 작성, 광고 표현 점검, 숨기기, 삭제, 전화번호 지우기) |
| `assets/js/admin-stats.js`, `assets/css/admin.css` | 관리자 화면의 방문 통계와 디자인 |
| `assets/css/qna.css` | 두 화면의 디자인 |
| `worker/index.js` | 저장·조회 API |
| `worker/stats.js` | 방문 통계 저장·집계 |
| `wrangler.jsonc`, `.assetsignore` | Cloudflare 배포 설정(서버 코드와 설정 파일은 공개되지 않음) |

- 저장소: Cloudflare D1 데이터베이스 `hanil-qna`. 처음 배포할 때 자동으로 만들어지고, 표는 첫 요청 때 자동으로 생성됩니다.
- 담당자 비밀번호: Cloudflare → Workers & Pages → `hanil-catalog` → Settings → Variables and Secrets → Add → Type `Secret`, 이름 `ADMIN_PASSWORD`. 비밀번호는 저장소에 넣지 않습니다.
- 관리자 아이디: 같은 곳에서 Type `Secret`, 이름 `ADMIN_ID`로 등록합니다(일반 변수로 넣으면 다음 배포 때 지워집니다). 등록 전에는 비밀번호만으로 로그인합니다.
- 담당자 화면 주소: `/admin/`
- 게시판은 한국어로만 운영합니다. 영어·중국어·베트남어 화면에서는 안내 문구만 바뀝니다.
- 비료관리법상 쓸 수 없는 표현(방제·예방·치료·살균·살충·특효·완치·100%)이 답변에 있으면 서버에서 게시를 막습니다.
- 전화번호·이메일·긴 번호가 든 질문은 접수되지 않습니다. 이름 등은 담당자가 '공개할 질문'에서 가린 뒤 게시합니다.
- 예전에 받은 이름·전화번호·사진은 관리자 화면에서만 보이고 공개되지 않습니다.
- 로컬 시험: `npx wrangler dev --var ADMIN_ID:시험용아이디 --var ADMIN_PASSWORD:시험용비밀번호`

## 방문 통계

- 관리자 화면(`/admin/`)에서 방문 횟수, 방문자 수, 검색어, 페이지별 체류시간, 들어온 경로를 봅니다. 적용한 날부터 쌓입니다.
- 같은 D1 데이터베이스의 `st_`로 시작하는 표에 날짜별 합계만 저장합니다. 상담 자료와는 별도 표입니다.
- IP 주소와 쿠키를 쓰지 않습니다. 긴 숫자나 이메일이 든 검색어는 저장하지 않습니다.
- 30분 넘게 쉬었다 다시 오면 새 방문으로 셉니다. 3분 동안 움직임이 없으면 체류시간을 멈춥니다.
- 관리자로 로그인한 기기, 검색 로봇, 확인용 미리보기 주소(`*.workers.dev`, `*.pages.dev`)의 방문은 세지 않습니다.

## 개인정보 보관과 삭제

- `worker/retention.js`가 매일 새벽 3시 17분과 관리자 화면을 열 때, 기간이 지난 정보를 지웁니다.
- 공개하지 않은 질문: 접수 1년. 반복 등록 방지용 접속 주소 변환값: 1일.
- (예전 상담) 전화번호: 통화 후 관리자 화면에서 바로 지움, 길어도 접수 30일(답변 게시 후에는 3일). 이름·지역·사진: 접수 1년.
- 이 기능을 켜기 전에 받은 상담은 켠 날부터 기간을 셉니다.
- 기간·항목을 바꾸면 `privacy.html`, `worker/retention.js`를 함께 고칩니다.

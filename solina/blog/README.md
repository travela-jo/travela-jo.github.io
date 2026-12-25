# SOLiNA. Blog — 솔리나 매거진 GitHub 블로그

`https://travela-jo.github.io/solina/blog/` — 만두가 글·이미지·링크·SEO를 직접 관리하는 자체 여행 매거진 블로그.
빌드 과정 없는 정적 HTML. GitHub Pages(`main` 브랜치 루트)에 푸시하면 바로 반영된다.

## 폴더 구조

```
solina/blog/
  index.html                  블로그 홈 (카테고리 필터 탭 + 발행 글 카드 목록 + 다음 편 예고)
  README.md                   이 파일 (운영 메모 — 화면에는 노출되지 않음)
  assets/                     모든 글의 이미지 (공용)
    qingdao-budget-table.png  1호 글 예산 요약 표 (1080px 폭)
    qingdao-prep-og.png       1호 글 OG 커버 (1200×630)
  qingdao-2026-prep/index.html   1호 글 (slug = qingdao-2026-prep)
```

- 새 글은 **`solina/blog/{slug}/index.html` + `assets/`** 규칙만 지키면 된다.
- 다른 폴더(`solina/index.html` 링크 허브, `office/`, 루트 꿀주먹트립 앱)는 건드리지 않는다.
- 사이트 루트의 `robots.txt`, `sitemap.xml`을 새 글 발행 때 함께 갱신한다.

## 새 글 추가 순서

1. `solina/blog/{slug}/index.html`을 만들고 `solina/blog/qingdao-2026-prep/index.html`의 `<head>`·CSS·푸터를 그대로 복사해 본문만 바꾼다.
   - 상대 경로 기준: 이미지 `../assets/파일명`, 목록 `../`, 링크 허브 `../../`
   - `<link rel="canonical">`, `og:url`, `og:image`, JSON-LD `mainEntityOfPage`의 URL을 새 주소로 바꾼다.
2. `solina/blog/index.html`의 `<section class="post-list">` 맨 위에 글 카드를 추가한다.
   - `<article class="post-card" data-cats="qingdao prep">` — 공백으로 구분된 카테고리 키
   - 카테고리 키: `qingdao`(칭다오) · `nhatrang`(나트랑) · `entry`(입국/필수앱) · `prep`(여행준비)
   - 탭의 `<span class="cnt">숫자</span>` 개수도 함께 고친다.
3. 새 카테고리가 필요하면 탭 버튼(`data-filter`)·아이콘·빌드 없이 `data-cats`에 키만 맞춰 추가한다.
4. `sitemap.xml`에 새 글 URL 한 줄을 추가한다.
5. 푸시 후 라이브 URL(`https://travela-jo.github.io/solina/blog/{slug}/`) HTTP 200과 모바일 390px 화면을 확인한다.

## 발행 원칙 (SOLiNA. 톤)

- 색: `#FAFAF7` 아이보리 · `#E85D4A` 코랄 · `#1A1A1A` 잉크 · 크림 하이라이트 `#FBF1D6`
- 글꼴: 본문·제목 **Gowun Dodum(고운돋움)**, UI·메타 **Noto Sans KR**, 영문 포인트 **Playfair Display Italic**
- 도입부: `안녕하세요. 솔리나입니다!✈️` → 요약 1줄(굵게+크림 하이라이트) → 구분선 박스 `아 잠깐! ❗️` → 본문
- 예산·비교·일정은 텍스트 표 대신 **PNG 요약 표(1080px)** 로 첨부 + `alt` 텍스트에 같은 내용을 담는다.
- 팁 섹션은 구어체(`~요`, `~해요`, `~더라고요`) 없이 담백한 정보체. `• -` 이중 불릿 금지.
- `QR` 표기(`OR` 금지). 개인정보(예약번호·카드번호·실명·상세 주소) 절대 노출 금지.
- 제휴 링크는 실제 승인 전에는 넣지 않는다. 글 하단 `<!-- AFFILIATE-SLOT: ... -->` 주석 자리에만 추가.

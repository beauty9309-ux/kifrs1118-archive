# K-IFRS 제1118호 쟁점 아카이브

회계기준원 공개자료를 근거로 K-IFRS 제1118호(재무제표 표시와 공시)를 쉽게 정리하는 **비영리 학습용 아카이브**. 포트폴리오 겸용.

## 프로젝트 개요
- **범위**: K-IFRS 제1118호만. 다른 주제로 확장하지 않는다.
- **세 축** (A·B가 본체, C는 성격이 다름):
  - `A 개정` (`/amendments`) — 개정 지도 1장(전체 영향도 표) + 실질 개정 소수만 상세 페이지. 40개를 페이지로 쪼개지 않는다.
  - `B 쟁점 해설` (`/issues`) — 실무 쟁점을 갑설·을설·결론으로 해설. **진짜 가치의 핵심 축.**
  - `C 기타자료` (`/notes`) — **회계기준원과 무관한 개인 학습·실험 노트.** A·B는 회계기준원 공개자료만 근거로 쓰므로, 그 규칙을 못 지키는 글(스스로 정리한 총론, 자동화 실험 기록 등)을 여기로 분리한다. A·B에 이미 있는 내용은 중복해 쓰지 않고 링크만 건다.
- **단계**: 초기. 콘텐츠를 하나씩 추가하는 중. 지금은 정적 HTML, 이후 Next.js 이전 예정.
- **대상 독자**: 회계사·감사인·회계 실무자·CPA 수험생.

## 절대 규칙 (어기면 재작업)
1. **저작권** — 기준서 문단 전문을 절대 복제하지 않는다. `문단번호 + 자기 표현 요약 + 회계기준원 링크`만 사용. 기준서/문단의 **내용**은 반드시 업로드된 원문에서 확인하고, 기억으로 추측하지 않는다. 기준서 제목·명칭은 그대로 인용 가능.
2. **출처** — 회계기준원(kasb.or.kr) 공개자료(정착지원 TF 논의·개정·질의회신·교육자료)만 본문 근거로 쓴다. 4대 법인 자료·유튜브·인강은 **링크만**, 본문 재수록 금지.
   - **예외는 `C 기타자료`(`/notes`)뿐이다.** 여기는 개인 학습·실험 산출물을 두는 자리이며, 대신 ① 페이지 상단에 `.lab` 성격 고지 배너를 **반드시** 넣고 ② 인용하는 문단번호는 여전히 `sources/` 원문에서 확인된 것만 쓴다. 확인 못 한 문단은 싣지 말고 '원문 확인 필요'로 남긴다. **C축이라고 규칙 1(전문 복제 금지)이 풀리는 것은 아니다.**
3. **고지** — 모든 페이지 하단에 출처·저작권·면책 문단을 포함한다.
4. **비영리** — 광고·유료화 요소를 넣지 않는다.

## 디자인 시스템 (그대로 재사용)
톤: 판례해설/케이스노트 에디토리얼. 명조 제목 + 산세리프 본문 + 모노 인용.

폰트 (Google Fonts):
```
https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@500;600;700&family=Noto+Sans+KR:wght@350;400;500;700&family=JetBrains+Mono:wght@500;600&display=swap
```
- 제목: `Noto Serif KR` · 본문: `Noto Sans KR` · 문단번호·라벨: `JetBrains Mono`

색 토큰 (`:root`):
```
--ink:#17233A; --ink-soft:#46536A; --muted:#7A8598;
--paper:#F7F8F6; --surface:#FFFFFF; --line:#E4E7EC; --line-soft:#EEF0F2;
--accent:#0F6E56; --accent-ink:#0A4C3B; --accent-tint:#E7F1EC;
--amber-ink:#7A4B12; --amber-tint:#FBF0DC;
--coral-ink:#8A3A1D; --coral-tint:#F7E4DA;
--slate:#54607A; --slate-tint:#EEF0F4;
```

레이아웃·접근성:
- 콘텐츠 페이지 `max-width:760px`, 홈 `820px`.
- 하한선: skip 링크, `:focus-visible` 아웃라인, `prefers-reduced-motion` 대응, 모바일 반응형, 시맨틱 HTML, `lang="ko"`.
- **콘텐츠 페이지(A/B)의 CSS는 `shared.css`에 있다.** 새 페이지는 `<link rel="stylesheet" href="/shared.css" />`(루트 절대경로)로 부르고, CSS를 새로 만들지 않는다. 이미 있는 컴포넌트를 클래스로만 쓴다:
  - B 쟁점: `.verdict` `.facts` `.views` `.commentary` `.pull` `.tldr`
  - A 상세: `.impact`(높음은 `.impact high` 앰버 톤) `.diff` `.callout` `.impl` `.eff`
  - A 지도: `.wrap.wide` `.impact-summary` `.amend-table`
  - C 기타자료: `.lab`(성격 고지 배너, 필수) `.flip`(BEFORE/AFTER) `.sieve`+`.chips`/`.gate`(배제 순서 인터랙션, `sieve.js`와 한 쌍) `.pair`(계정명 같고 답 다른 짝) `.cat.note`/`.cat.tax`/`.cat.unk`
  - 공용: `.grounds` `.src-link` `.notice`
- 새 페이지는 같은 유형의 기존 페이지를 복제한 뒤 본문 HTML만 교체한다.

## SEO 규칙
- `<title>`: `[핵심 주제] — K-IFRS 제1118호` 패턴.
- `meta description`, Open Graph, `canonical`, `lang="ko"` 필수.
- JSON-LD: 콘텐츠는 `Article`, 경로는 `BreadcrumbList`. 목록 페이지는 `CollectionPage`, 소개는 `AboutPage`.
- 슬러그는 영문: `/issues/[slug]`, `/amendments/k[번호]`.
- **도메인은 `https://kifrs1118-archive.vercel.app`** (Vercel 기본). `canonical`·`og:url`·JSON-LD `item`에 placeholder를 남기지 않는다.

## 운영 규칙 — 조용히 깨지는 것들 (Search Console 등록 이후)
검색 색인은 실패해도 에러가 안 뜬다. 아래 넷은 눈에 안 보이게 망가지므로 규칙으로 지킨다.

1. **`google-site-verification` meta 태그를 지우지 않는다.** `kifrs1118-home.html`의 `<head>`에 있고, 지우면 Search Console 소유권이 해제된다. **홈 리팩터링·Next.js 이전 때 head를 옮길 경우 이 태그가 따라갔는지 반드시 확인한다.**
2. **`sitemap.xml`은 수동 관리다.** 페이지를 추가하면 `<url>` 블록을 직접 넣는다(스킬의 '마무리 연결' 체크리스트에 포함). 빠뜨리면 새 페이지가 색인되지 않는다.
3. **색인된 URL의 경로를 바꾸지 않는다.** 바꿔야 하면 `vercel.json`에 301 리다이렉트를 함께 넣는다. 커스텀 도메인으로 이전할 때는 301 + Search Console 새 속성 등록 + sitemap 재제출이 한 묶음이다.
4. **사이트 검색 색인도 수동 생성이다.** 페이지를 추가하거나 제목·본문을 고치면 `node build-search-index.js`를 다시 돌린다. 빠뜨리면 그 글이 사이트 검색에 안 잡히는데, **페이지는 멀쩡히 보이고 에러도 없어서 알아채기 어렵다.** 색인은 `issues/`·`amendments/`·`notes/`의 본문을 훑어 `search-index.json`을 만들며, 홈의 검색창(`search.js`)이 이 파일 하나만 받아 쓴다. **새 디렉터리를 만들면 `build-search-index.js`의 `collect()` 호출과 `search.js`의 배지 분기를 함께 고쳐야 한다** — 안 고치면 그 축 전체가 검색에서 빠진다.
   - **본문을 JS로 그리는 페이지는 색인에서 통째로 빠진다.** 색인기는 HTML만 훑으므로, 표를 스크립트가 렌더링하면 그 안의 낱말이 하나도 안 잡힌다(`notes/case-explorer.html`이 그렇다). `build-search-index.js`의 `dataText()`에 데이터 파일을 물려 두었으니, 같은 방식의 페이지를 만들면 여기에도 추가할 것.

> **페이지를 추가하면 손대야 하는 곳은 넷이다** — ① 홈 피드 1줄 ② 해당 축 인덱스(`issues/index.html` · `amendments/index.html` · `notes/index.html`) 한 줄 ③ `sitemap.xml`의 `<url>` ④ `node build.js`(검색 색인 `search-index.json` + 공개용 아카이브 `archive.md`·`llms.txt`를 함께 만든다). 넷 다 자동이 아니다. ④를 빠뜨리면 CI가 'archive.md가 최신이 아님'으로 실패한다.

## 파일 규칙
배포 구조는 **하위폴더로 확정**됐다(평면 아님).
- `shared.css` — 콘텐츠 페이지(A/B) 공용 스타일. 디자인 토큰·컴포넌트가 모두 여기 있다. **A/B 새 페이지는 반드시 `/shared.css`로 링크한다.**
- `issues/[slug].html` — B 쟁점 페이지. `amendments/k[번호].html` — A 개정 상세.
- `notes/[slug].html` — C 기타자료. `notes/index.html`이 인덱스. 전용 스크립트는 루트에 둔다:
  - `sieve.js` — `notes/classification-order.html`의 배제 순서 인터랙션.
  - `cases.js` — 검증셋 58건 **데이터**(`window.CASES`). `case-explorer.js` — 그 표시·필터. 데이터와 표시를 나눈 이유는 **지표를 손으로 적지 않기 위해서다.** 점수·정밀도는 전부 `cases.js`에서 계산하므로 데이터를 고치면 본문 숫자가 따라 움직인다. 표에 숫자를 하드코딩하지 말 것.
- `amendments/index.html` — A 개정 지도(= `/amendments` 인덱스 겸용). **루트의 `amendments-map.html`이 아니다** — `amendments/` 디렉터리가 있으면 Vercel이 그 경로를 파일시스템으로 먼저 처리해서 `vercel.json` 리라이트가 안 먹고 404가 난다.
- `kifrs1118-home.html` — 홈. 단 하나뿐이라 CSS를 인라인으로 둔다(공유 이득 없음). `vercel.json`이 `/`를 여기로 리라이트한다.
- 본문 HTML만 작성, 인라인 CSS 금지. Next.js 이전 시 shared.css는 전역 import로 교체.

## 페이지 유형 템플릿
- `B 쟁점 페이지` → 스킬 `kifrs-issue-page`. 기준 파일: `issues/customer-financing-interest.html`
- `A 개정 지도(전체 1장)` → 스킬 `kifrs-amendment-map`. 마스터 소스 하나에서 영향도 표로 요약. 산출물: `amendments/index.html`
- `A 개정 상세(실질 소수)` → 스킬 `kifrs-amendment-page`. 실질 개정 기준서만. 기준 파일: `amendments/k1115.html`(가벼운 예) 또는 `amendments/k1007.html`(실질 개정 예)

## 소스 (sources/)
- `sources/1118-consequential-amendments.txt` — 1118호 제정에 따른 타 기준서 개정 **전체 신구대조본**. **A의 유일한 마스터 소스.** (기준서를 하나씩 뒤지지 않는다)
- `sources/tf-3rd-meeting.txt` — 정착지원 TF 3차 논의(쟁점 재료, B).
- `sources/standards/` — (선택) 실질 개정 기준서 원문 PDF. 깊은 A 페이지 맥락용.
- 원문이 HWP면 텍스트로 변환해 넣는다(Claude Code가 바로 읽게).

## 작업 방식
- **A(개정)**: 기준서를 하나씩 뒤지지 않는다. `sources/1118-consequential-amendments.txt`에서 해당 기준서 섹션을 찾는다. 지도 1장 + 실질 소수만 상세.
- **B(쟁점)**: 해당 TF/질의회신 소스에서 쟁점·갑설/을설·결론을 뽑는다. 마스터만으로 불분명하면 지어내지 말고 '대조본/원문 확인 필요'로 표시.
- 완료 전 자가 점검: ① 문단 전문 복제 없음 ② 근거 문단·출처 링크 포함 ③ 반응형·접근성 ④ 하단 고지 포함.
- 페이지 작성 후 `node check-copyright.js <파일>` 을 실행해 저작권 자가검사(전문 복제 자동 점검)를 통과시킨다. Git 커밋 시 pre-commit 훅으로도 자동 실행된다.

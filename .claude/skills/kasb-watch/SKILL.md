---
name: kasb-watch
description: 회계기준원(kasb.or.kr) 게시판에서 1118호 관련 새 자료를 감지해, TF 논의내용이면 쟁점 페이지 초안 PR을, 그 밖의 자료면 검토용 PR을 올리는 매일 밤 자동 실행 절차. 클라우드 예약 작업이 이 파일을 따른다. 트리거: 'kasb-watch 실행', '회계기준원 새 자료 확인'.
---

# 회계기준원 새 자료 감시 (매일 22:00 KST)

**원칙: 사람이 병합하기 전에는 아무것도 공개되지 않는다.** master에 직접 커밋·push하지 않는다. 모든 결과는 PR로만 낸다. master 병합 = Vercel 배포 = 공개.

## 0. 준비
```bash
pip install --quiet olefile pypdf
```

## 1. 감지
```bash
python -I -X utf8 scripts/check-kasb.py --out /tmp/kasb-inbox > /tmp/kasb-report.json; echo "exit=$?"
```
- `exit=2`(게시판을 못 읽음): 같은 오류로 이미 열린 PR(브랜치 `kasb/watch-error`)이 있으면 끝. 없으면 `kasb/watch-error` 브랜치에 빈 커밋을 만들고 PR 제목 `[감시 실패] 회계기준원 게시판 접근 오류`, 본문에 report의 `errors`를 그대로 넣어 올린다. 그리고 끝.
- `new`가 비어 있으면 **아무것도 하지 않고 끝**(커밋·PR 없음). 끝에 "새 자료 없음" 한 줄만 남긴다.

## 2. 중복 확인
`new`의 각 항목 `ref`(예: `tf:40691`)마다 브랜치 이름은 `kasb/<board>-<id>`(예: `kasb/tf-40691`).
```bash
git ls-remote --heads origin kasb/<board>-<id>
```
이미 있으면 그 항목은 건너뛴다(어제 올린 PR이 아직 병합 전이라는 뜻).

## 3-A. TF 논의내용 (`kind: tf`) → 쟁점 페이지 초안 PR
1. `git checkout -b kasb/tf-<id> origin/master`
2. 변환 텍스트(`downloads[].text`)를 읽는다. **변환 실패(text가 null)면 3-C로 간다.**
3. 회차를 확인해 `sources/tf-<N>th-meeting.txt` 이름을 정한다(sources/는 gitignore라 커밋되지 않는다 — 읽기용으로만 둔다).
4. `.claude/skills/kifrs-issue-page/SKILL.md`를 **처음부터 끝까지 읽고 그대로 따른다.** 안건마다 페이지 1개. 기준 파일은 그 스킬이 지정한 파일. 직전 회차 페이지(예: `issues/convertible-third-party-call.html`)의 문체·구성도 참고한다.
   - '○차 안건 재논의'처럼 기존 쟁점을 다시 다룬 안건은 새 페이지 대신 **기존 페이지를 갱신**한다(`issues/fx-payable-translation-category.html`의 '재논의' 절이 예시).
   - 결론 라벨: 다수의견 확정=라벨 없음, 다수의견 있으나 IASB·IFRS IC 논의 등 후속 절차 대기=`· 잠정`, 다수의견 없음=`· 유보`.
   - 회계법인(4대 법인) 매뉴얼 인용은 본문에 싣지 않는다. 기준서 문단은 번호+자기 표현 요지만. 원문에 없는 문단 내용은 쓰지 말고 '원문 확인 필요'로 남긴다.
5. 연결 작업: `issues/index.html` 목록 맨 위, `kifrs1118-home.html` 최근 업데이트 맨 위, `sitemap.xml` `<url>`, `issues/faultlines.html`의 건수·상태 표·해당 단층선(새 안건이 어느 단층선에 걸리는지 판단해 표 행 추가, 숫자 갱신), 그리고 `node build.js`(검색 색인과 `archive.md`·`llms.txt`를 함께 갱신 — 빠뜨리면 PR의 CI가 실패한다).
6. `node check-copyright.js` 통과 확인. 실패하면 문장을 고쳐 통과시킨다(우회 금지).
7. `python -I -X utf8 scripts/check-kasb.py --mark-seen tf:<id>` (kasb-seen.json 갱신 — 병합되면 '본 것'이 된다).
8. 커밋 → `git push -u origin kasb/tf-<id>` → PR 생성(base: master).
   - 제목: `[TF <N>차] 쟁점 <k>건 초안 — <게시일>`
   - 본문(폰에서 읽힌다는 전제로 짧게):
     - 맨 위: "**병합하면 바로 사이트에 게시됩니다.** Vercel 미리보기로 먼저 확인하세요."
     - 안건별 3줄: 페이지 링크(미리보기 기준 경로) / 결론과 라벨 / 근거 문단 번호 + 변환 텍스트에서 그 결론이 적힌 위치(‘주요 논의내용’ 줄 인용 1문장 이내)
     - 판단이 필요했던 지점(라벨 선택, 재논의 처리, 생략한 법인 자료 등) 목록
     - 원문 게시판: https://www.kasb.or.kr/front/board/List016008.do

## 3-B. 그 밖의 1118 관련 자료 (`kind: other`) → 검토용 PR
페이지를 만들지 않는다. 사람이 보고 판단할 재료만 낸다.
1. `git checkout -b kasb/<board>-<id> origin/master`
2. `python -I -X utf8 scripts/check-kasb.py --mark-seen <board>:<id>` 만 커밋(다른 파일은 건드리지 않는다).
3. PR 생성. 제목: `[검토] <게시판명>: <글 제목 40자>`. 본문:
   - "**병합 = 확인 완료/폐기**(사이트 변화 없음). 페이지로 만들려면 병합하지 말고 댓글로 남겨 주세요."
   - 게시일, 게시판, 첨부 파일명, 감지 근거(`matched`)
   - 내용 요약 3~5줄(변환 텍스트 기준. 텍스트가 없으면 '본문 추출 불가 — 직접 확인 필요')
   - 1118호와의 관련: 어느 문단·주제인지
   - 추천 하나: **보관**(원문만 sources/에 둘 가치) / **검토**(A·B축 반영 후보 — 어느 축, 왜) / **폐기**(일정 공지·이미 대체된 자료 등) + 이유 한 줄
   - 원문 게시판 링크

## 3-C. 변환 실패
TF 자료인데 텍스트가 없으면 3-B 형식으로 PR을 올리되 제목을 `[변환 필요] ...`로, 추천을 "수동 변환 후 쟁점 페이지 작성"으로 한다.

## 끝
마지막에 처리 결과를 한 줄씩: 새 자료 n건 / 올린 PR 목록 / 건너뛴 항목과 이유.

#!/usr/bin/env node
/**
 * build-archive.js — 공개용 아카이브 파일 생성
 *
 * issues/(쟁점)와 amendments/(개정 상세)의 HTML에서 해설을 뽑아 두 파일을 만든다.
 *   archive.md — 쟁점·개정 전체를 한 파일로. 쟁점 목록의 다운로드 버튼이 이 파일을 받는다.
 *   llms.txt   — AI가 사이트를 읽을 때 쓰는 안내판. archive.md 위치와 페이지 목록.
 *
 * 내용은 손으로 쓰지 않는다. 모두 페이지의 클래스(.verdict .views .grounds .source .impact)에서 뽑는다.
 * 페이지에 있는 요지와 문단 번호만 옮기므로 기준서 전문은 들어가지 않는다.
 * notes/(C축)와 faultlines(정리 페이지)는 개인 해석이라 넣지 않는다.
 *
 * 머리의 날짜는 '오늘'이 아니라 페이지 최종 수정일 중 가장 늦은 날이다.
 * 오늘 날짜를 쓰면 내용이 그대로여도 CI가 다시 만들 때마다 차이가 나서 실패한다.
 *
 * 한 페이지라도 필요한 부분을 못 뽑으면 파일을 쓰지 않고 실패한다(조용히 빠지는 것을 막기 위해).
 * 보통은 build.js로 검색 색인과 함께 돌린다:  node build.js
 */
const fs = require("fs");
const path = require("path");

const SITE = "https://kifrs1118-archive.vercel.app";
const SKIP = { issues: ["index.html", "faultlines.html"], amendments: ["index.html"] };

function text(html) {
  return (html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    // 글자 안쪽 태그(굵게·문단번호 등)는 공백 없이 지운다 — 공백으로 바꾸면 '관점 에서'처럼 갈라진다
    .replace(/<\/?(?:strong|b|em|i|span|code|a)\b[^>]*>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,)])/g, "$1")
    .replace(/\(\s+/g, "(")
    .trim();
}

function one(re, s) {
  const m = s.match(re);
  return m ? m[1] : "";
}

function all(re, s) {
  return [...s.matchAll(re)].map((m) => m[1]);
}

function pages(dir) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".html") && !SKIP[dir].includes(f))
    .sort();
}

function pageDate(html) {
  return one(/"dateModified":\s*"([^"]+)"/, html) || one(/"datePublished":\s*"([^"]+)"/, html);
}

function sourceOf(main) {
  const block = one(/<div class="source">([\s\S]*?)<\/div>/, main);
  const spans = all(/<span(?: class="[^"]*")?>([\s\S]*?)<\/span>/g, block).map(text);
  // 첫 span은 태그(TF 4차 등), 그다음 긴 span이 출처 줄이다
  const line = spans.find((s, i) => i > 0 && s.length > 3) || "";
  return {
    line,
    dates: line.match(/20\d\d\.\d{1,2}\.\d{1,2}/g) || [],
    link: one(/<a href="([^"]+)"/, block),
  };
}

function groundsOf(main) {
  return [...main.matchAll(/<div class="ground"><div class="num">([\s\S]*?)<\/div><div class="desc">([\s\S]*?)<\/div><\/div>/g)].map(
    (m) => ({ num: text(m[1]), desc: text(m[2]) })
  );
}

function issue(file) {
  const html = fs.readFileSync(path.join("issues", file), "utf8");
  const main = one(/<main[^>]*>([\s\S]*?)<\/main>/, html);
  const slug = file.replace(/\.html$/, "");
  const verdict = one(/<div class="verdict"[^>]*>([\s\S]*?)<section/, main);
  const lbl = text(one(/<div class="lbl">([\s\S]*?)<\/div>/, verdict));
  const extra = lbl.replace(/^논의 결과\s*·?\s*/, "");
  const status = /잠정/.test(extra) ? "잠정" : /유보/.test(extra) ? "유보" : "결론";

  const groups = [];
  for (const sec of main.split(/<section[^>]*>/).slice(1)) {
    if (!/class="views/.test(sec)) continue;
    const region = sec.split(/<div class="commentary/)[0];
    const views = region
      .split(/<div class="view (?=win|min)/)
      .slice(1)
      .map((v) => ({
        win: v.startsWith("win"),
        badge: text(one(/<span class="badge">([\s\S]*?)<\/span>/, v)),
        name: text(one(/<h3>([\s\S]*?)<\/h3>/, v)),
        body: all(/<p[^>]*>([\s\S]*?)<\/p>/g, v).map(text).filter(Boolean),
      }));
    groups.push({ title: text(one(/<h2>([\s\S]*?)<\/h2>/, sec)), views });
  }

  return {
    slug,
    url: `${SITE}/issues/${slug}`,
    title: text(one(/<h1>([\s\S]*?)<\/h1>/, main)),
    date: pageDate(html),
    status,
    statusNote: status === "결론" && extra ? extra : "",
    verdict: text(one(/<div class="txt">([\s\S]*?)<\/div>/, verdict)),
    verdictNote: text(one(/<div class="note">([\s\S]*?)<\/div>/, verdict)),
    source: sourceOf(main),
    groups,
    grounds: groundsOf(main),
  };
}

function amendment(file) {
  const html = fs.readFileSync(path.join("amendments", file), "utf8");
  const main = one(/<main[^>]*>([\s\S]*?)<\/main>/, html);
  const slug = file.replace(/\.html$/, "");
  // 영향도 상자는 첫 <section> 앞에 있다(파일이 CRLF라 닫는 태그 기준으로 자르지 않는다)
  const impact = one(/<div class="impact[^"]*"[^>]*>([\s\S]*?)<section/, main);
  return {
    slug,
    url: `${SITE}/amendments/${slug}`,
    title: text(one(/<h1>([\s\S]*?)<\/h1>/, main)),
    standard: /^k\d{4}$/.test(slug) ? `제${slug.slice(1)}호` : "",
    date: pageDate(html),
    level: text(one(/<span class="on">([\s\S]*?)<\/span>/, impact)),
    summary: text(one(/<div class="txt">([\s\S]*?)<\/div>/, impact)),
    source: sourceOf(main),
    grounds: groundsOf(main),
  };
}

// ── 뽑고, 빠진 것이 있으면 멈춘다 ──
const issueFiles = pages("issues");
const amendFiles = pages("amendments");
const issues = issueFiles.map(issue);
const amends = amendFiles.map(amendment);

const problems = [];
for (const p of issues) {
  const miss = [];
  if (!p.title) miss.push("제목(h1)");
  if (!p.verdict) miss.push("논의 결과(.verdict)");
  if (!p.groups.length || p.groups.some((g) => !g.views.length || g.views.some((v) => !v.name)))
    miss.push("견해(.views/.view)");
  if (!p.grounds.length) miss.push("근거 문단(.grounds)");
  if (!p.source.dates.length) miss.push("기준일(.source)");
  if (!p.date) miss.push("JSON-LD 날짜");
  if (miss.length) problems.push(`issues/${p.slug}.html — ${miss.join(", ")}`);
}
for (const p of amends) {
  const miss = [];
  if (!p.title) miss.push("제목(h1)");
  if (!p.standard) miss.push("기준서 번호(파일명 k####)");
  if (!p.level) miss.push("영향도(.impact .on)");
  if (!p.summary) miss.push("요지(.impact .txt)");
  if (!p.grounds.length) miss.push("근거 문단(.grounds)");
  if (!p.date) miss.push("JSON-LD 날짜");
  if (miss.length) problems.push(`amendments/${p.slug}.html — ${miss.join(", ")}`);
}
if (problems.length) {
  console.error("✗ archive.md를 만들지 않았습니다 — 아래 페이지에서 필요한 부분을 못 뽑았습니다.");
  for (const p of problems) console.error("  · " + p);
  process.exit(1);
}

// 쟁점은 회의 날짜 순, 같은 날이면 파일명 순
const firstDate = (p) => p.source.dates[0].split(".").map((n) => n.padStart(2, "0")).join("");
issues.sort((a, b) => (firstDate(a) < firstDate(b) ? -1 : firstDate(a) > firstDate(b) ? 1 : a.slug < b.slug ? -1 : 1));

// ── 머리: 소개 페이지의 원칙과 면책 문단을 그대로 가져온다 ──
const about = fs.readFileSync("about.html", "utf8");
const principles = all(/<li>([\s\S]*?)<\/li>/g, one(/<h2>지키는 원칙<\/h2>([\s\S]*?)<\/ul>/, about)).map(text);
const notice = text(one(/<p class="notice">([\s\S]*?)<\/p>/, about));
if (!principles.length || !notice) {
  console.error("✗ about.html에서 '지키는 원칙' 또는 '출처·저작권·면책' 문단을 못 찾았습니다.");
  process.exit(1);
}
const latest = [...issues, ...amends].map((p) => p.date).sort().pop();

const L = [];
L.push("# K-IFRS 제1118호 쟁점 아카이브 — 전체본");
L.push("");
L.push(`- 사이트: ${SITE}`);
L.push(`- 내용 기준일: ${latest} (수록 페이지 중 가장 최근 수정일)`);
L.push(`- 수록: B 쟁점 해설 ${issues.length}건 · A 개정 상세 ${amends.length}건`);
L.push("- 이 파일은 사이트 페이지에서 자동으로 뽑은 것입니다. 각 항목의 페이지 URL에서 전체 해설을 볼 수 있습니다.");
L.push("");
L.push("## 지키는 원칙");
L.push("");
for (const p of principles) L.push(`- ${p}`);
L.push("");
L.push(notice);
L.push("");
L.push("---");
L.push("");
L.push(`# B · 쟁점 해설 (${issues.length}건)`);
for (const p of issues) {
  L.push("");
  L.push(`## ${p.title}`);
  L.push("");
  L.push(`- 상태: ${p.status}${p.statusNote ? ` (${p.statusNote})` : ""}`);
  L.push(`- 기준일: ${p.source.dates.join(" / ")}`);
  L.push(`- 출처: ${p.source.line}`);
  L.push(`- 페이지: ${p.url}`);
  L.push("");
  L.push(`**논의 결과.** ${p.verdict}`);
  if (p.verdictNote) {
    L.push("");
    L.push(p.verdictNote);
  }
  for (const g of p.groups) {
    L.push("");
    L.push(`### ${g.title}`);
    for (const v of g.views) {
      L.push("");
      L.push(`- **${v.name}**${v.badge ? ` — ${v.badge}` : ""}${v.win ? " ✔" : ""}`);
      for (const b of v.body) L.push(`  ${b}`);
    }
  }
  L.push("");
  L.push("### 근거 문단 (번호와 요지)");
  L.push("");
  for (const g of p.grounds) L.push(`- ${g.num}: ${g.desc}`);
  L.push("");
  L.push(`원문: ${p.source.link || "https://www.kasb.or.kr/"}`);
}
L.push("");
L.push("---");
L.push("");
L.push(`# A · 개정 상세 (${amends.length}건)`);
for (const p of amends) {
  L.push("");
  L.push(`## ${p.title}`);
  L.push("");
  L.push(`- 기준서: ${p.standard}`);
  L.push(`- 영향도: ${p.level}`);
  L.push(`- 요지: ${p.summary}`);
  L.push(`- 페이지: ${p.url}`);
  L.push("");
  L.push("### 근거 문단 (번호와 요지)");
  L.push("");
  for (const g of p.grounds) L.push(`- ${g.num}: ${g.desc}`);
  L.push("");
  L.push(`원문: ${p.source.link || "https://www.kasb.or.kr/"}`);
}
L.push("");
fs.writeFileSync("archive.md", L.join("\n"), "utf8");

// ── llms.txt ──
const T = [];
T.push("# K-IFRS 제1118호 쟁점 아카이브");
T.push("");
T.push("> 한국회계기준원 공개자료를 근거로 K-IFRS 제1118호(재무제표 표시와 공시)의 실무 쟁점과 타 기준서 개정을 정리한 비영리 학습용 아카이브. 기준서 문단은 번호와 요지만 인용하며, 회계기준원의 공식 해석이나 회계·감사·법률 자문이 아니다.");
T.push("");
T.push(`- 전체 내용을 한 파일로: ${SITE}/archive.md (내용 기준일 ${latest})`);
T.push(`- 운영 원칙: ${SITE}/about`);
T.push("");
T.push("## B · 쟁점 해설");
T.push("");
for (const p of issues) T.push(`- [${p.title}](${p.url}): ${p.status}, ${p.source.dates.join(" / ")}`);
T.push("");
T.push("## A · 개정 상세");
T.push("");
for (const p of amends) T.push(`- [${p.title}](${p.url}): 영향도 ${p.level}`);
T.push("");
fs.writeFileSync("llms.txt", T.join("\n"), "utf8");

const kb = (fs.statSync("archive.md").size / 1024).toFixed(1);
console.log(`✓ archive.md — 쟁점 ${issues.length}건 · 개정 ${amends.length}건, ${kb} KB (기준일 ${latest})`);
console.log("✓ llms.txt");

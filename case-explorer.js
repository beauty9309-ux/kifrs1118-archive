/* case-explorer.js — 검증셋 58건 필터·정렬 (기타자료 C축)
 *
 * 데이터는 cases.js(window.CASES). 이 파일은 표시만 한다.
 * 페이지 상단의 지표도 이 배열에서 계산한다 — 손으로 적은 숫자를 두지 않는다.
 */
(function () {
  "use strict";

  var D = window.CASES;
  var rowsEl = document.getElementById("rows");
  if (!D || !rowsEl) return;

  var CAT_KO = {
    OPERATING: "영업", INVESTING: "투자", FINANCING: "재무",
    TAX: "법인세", DISCONTINUED: "중단영업", UNRESOLVED: "미해결"
  };
  var CATS = ["OPERATING", "INVESTING", "FINANCING", "TAX", "DISCONTINUED", "UNRESOLVED"];

  var TRAP_LABEL = {
    plain: "plain", residual_default: "residual", b49_dependency: "asset",
    interest_only: "interest", source_tracing: "source",
    info_insufficient: "info", entity_dependent: "entity"
  };
  var TRAP_DESC = {
    plain: "함정 없는 기준선. 이것마저 틀리면 실제 오류다.",
    residual_default: "영업이 잔여범주임을 이해했는가. 개정 전 사고방식이면 틀린다.",
    b49_dependency: "계정명이 아니라 수익을 발생시킨 자산의 성격으로 판정해야 한다.",
    interest_only: "자금조달에만 관련되지 않은 부채는 이자수익·이자비용만 재무다.",
    source_tracing: "외환차이·파생상품 손익은 그 원천이 되는 항목의 범주를 따른다.",
    info_insufficient: "계정명과 한 줄 설명만으로는 판정이 불가능하다. 미해결이 정답.",
    entity_dependent: "주된 사업활동이 무엇이냐에 따라 답이 달라진다. 사실이 아니라 회계정책 문제."
  };

  var state = { q: "", trap: null, cat: null, diff: null, onlyWrong: false, onlyDiverge: false };

  /* ── 지표 계산 ─────────────────────────── */
  function fillStats() {
    var el = document.getElementById("stats");
    if (!el) return;
    ["v1", "v2", "v3"].forEach(function (v) {
      var ok = D.filter(function (r) { return r[v] === r.gold; }).length;
      var n = document.getElementById("score-" + v);
      if (n) n.innerHTML = ok + '<span class="den">/' + D.length + "</span>";
    });
  }

  /* ── 컨트롤 ────────────────────────────── */
  function buildBar() {
    var bar = document.getElementById("casebar");
    if (!bar) return;
    var traps = [];
    D.forEach(function (r) { if (traps.indexOf(r.trap) === -1) traps.push(r.trap); });

    var h = '<label class="sr-only" for="cq">케이스 검색</label>' +
      '<input id="cq" type="search" autocomplete="off" placeholder="계정명 · 설명 · ID 검색" />';
    h += '<span class="lbl">함정</span>';
    traps.forEach(function (t) {
      h += '<button type="button" class="chip" data-type="trap" data-val="' + t + '" aria-pressed="false">' + (TRAP_LABEL[t] || t) + "</button>";
    });
    h += '<span class="lbl">정답 범주</span>';
    CATS.forEach(function (c) {
      h += '<button type="button" class="chip" data-type="cat" data-val="' + c + '" aria-pressed="false">' + CAT_KO[c] + "</button>";
    });
    h += '<span class="lbl">난이도</span>';
    [1, 2, 3].forEach(function (d) {
      h += '<button type="button" class="chip" data-type="diff" data-val="' + d + '" aria-pressed="false">' + d + "</button>";
    });
    h += '<button type="button" class="chip" id="wrongBtn" aria-pressed="false">오답 있는 것만</button>';
    h += '<button type="button" class="chip" id="divergeBtn" aria-pressed="false">판정 갈린 것만</button>';
    h += '<span class="count" id="count"></span>';
    bar.innerHTML = h;

    document.getElementById("cq").addEventListener("input", function (e) {
      state.q = e.target.value.trim(); render();
    });
    bar.querySelectorAll(".chip[data-type]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var t = btn.dataset.type, v = btn.dataset.val;
        state[t] = state[t] === v ? null : v;
        bar.querySelectorAll('.chip[data-type="' + t + '"]').forEach(function (b) {
          b.setAttribute("aria-pressed", String(b.dataset.val === state[t]));
        });
        render();
      });
    });
    ["wrongBtn:onlyWrong", "divergeBtn:onlyDiverge"].forEach(function (pair) {
      var p = pair.split(":"), b = document.getElementById(p[0]);
      b.addEventListener("click", function () {
        state[p[1]] = !state[p[1]];
        b.setAttribute("aria-pressed", String(state[p[1]]));
        render();
      });
    });
  }

  /* ── 렌더 ──────────────────────────────── */
  function wrongOf(r) {
    return ["v1", "v2", "v3"].filter(function (v) { return r[v] !== r.gold; }).length;
  }
  function divergeOf(r) {
    return !(r.v1 === r.v2 && r.v2 === r.v3);
  }

  function val(cat, cls) {
    if (!cat) return '<span class="na">—</span>';
    return '<span class="val ' + (cls || "") + '">' + (CAT_KO[cat] || cat) + "</span>";
  }

  function dots(n) {
    var s = '<span class="dots" aria-label="난이도 ' + n + '">';
    for (var i = 1; i <= 3; i++) s += '<span class="dot' + (i <= n ? " on" : "") + '"></span>';
    return s + "</span>";
  }

  function cell(r, v) {
    var wrong = r[v] !== r.gold;
    var c = r[v + "c"];
    return val(r[v], wrong ? "wrong" : "") +
      (c != null ? '<span class="conf">conf ' + c.toFixed(2) + "</span>" : "");
  }

  function filtered() {
    return D.filter(function (r) {
      if (state.q) {
        var q = state.q.toLowerCase();
        if (r.account.toLowerCase().indexOf(q) === -1 &&
            r.desc.toLowerCase().indexOf(q) === -1 &&
            r.id.toLowerCase().indexOf(q) === -1) return false;
      }
      if (state.trap && r.trap !== state.trap) return false;
      if (state.cat && r.gold !== state.cat) return false;
      if (state.diff && r.diff !== parseInt(state.diff, 10)) return false;
      if (state.onlyWrong && wrongOf(r) === 0) return false;
      if (state.onlyDiverge && !divergeOf(r)) return false;
      return true;
    });
  }

  function render() {
    var rows = filtered();
    var cnt = document.getElementById("count");
    if (cnt) cnt.innerHTML = "<b>" + rows.length + "</b> / " + D.length + "건";

    if (!rows.length) {
      rowsEl.innerHTML = '<tr><td colspan="8" class="caseempty">조건에 맞는 케이스가 없습니다.</td></tr>';
      return;
    }

    rowsEl.innerHTML = rows.map(function (r) {
      return '<tr class="crow' + (divergeOf(r) ? " diverge" : "") + '" data-id="' + r.id + '" tabindex="0" role="button" aria-expanded="false">' +
        '<td class="cid">' + r.id + "</td>" +
        '<td class="cacct"><div class="a">' + r.account + '</div><div class="d">' + r.desc + "</div></td>" +
        '<td class="ctrap">' + (TRAP_LABEL[r.trap] || r.trap) + "</td>" +
        "<td>" + dots(r.diff) + "</td>" +
        '<td class="cv">' + val(r.gold, "gold") + "</td>" +
        '<td class="cv">' + cell(r, "v1") + "</td>" +
        '<td class="cv">' + cell(r, "v2") + "</td>" +
        '<td class="cv">' + cell(r, "v3") + "</td>" +
        "</tr>";
    }).join("");

    rowsEl.querySelectorAll("tr.crow").forEach(function (tr) {
      function toggle() { openDetail(tr); }
      tr.addEventListener("click", toggle);
      tr.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
      });
    });
  }

  function openDetail(tr) {
    var next = tr.nextElementSibling;
    if (next && next.classList.contains("cdetail")) {
      next.remove();
      tr.setAttribute("aria-expanded", "false");
      return;
    }
    var r = D.filter(function (x) { return x.id === tr.dataset.id; })[0];
    var d = document.createElement("tr");
    d.className = "cdetail";
    d.innerHTML = '<td colspan="8"><span class="tk">' + (TRAP_LABEL[r.trap] || r.trap) + "</span>" +
      (TRAP_DESC[r.trap] || "") + (r.note ? "<br>" + r.note : "") + "</td>";
    tr.parentNode.insertBefore(d, tr.nextSibling);
    tr.setAttribute("aria-expanded", "true");
  }

  fillStats();
  buildBar();
  render();
})();

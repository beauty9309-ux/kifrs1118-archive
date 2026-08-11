/* sieve.js — 배제 순서 인터랙션 (기타자료 C축)
 *
 * 계정 칩을 누르면 네 개의 관문을 차례로 통과시켜, 어디서 걸리는지 보인다.
 * "이게 영업인가?"를 묻지 않고 나머지를 배제해 나가는 순서 자체가 요점이므로,
 * 결과만 보여 주지 않고 관문을 하나씩 순차 점등한다.
 *
 * 문단번호는 sources/ 의 TF 논의내용에서 확인된 것만 쓴다.
 * 정착지원 TF에서 아직 다투어지는 계정은 여기에 넣지 않는다 — 그건 B 쟁점 페이지의 몫이다.
 */
(function () {
  "use strict";

  var gatesEl = document.getElementById("gates");
  var resultEl = document.getElementById("sieve-result");
  if (!gatesEl || !resultEl) return;

  // stop:false = 통과, stop:true = 여기서 판정, stop:null = 앞에서 끝나 도달하지 않음
  var DATA = [
    {
      name: "유형자산처분이익",
      path: [
        { stop: false, why: "중단영업으로 분류된 사업부가 아님" },
        { stop: false, why: "법인세 항목이 아님" },
        { stop: false, why: "유형자산은 다른 자원과 결합해야 수익을 창출 — 투자범주 요건 미충족" },
        { stop: false, why: "부채에서 발생한 손익이 아님" }
      ],
      cat: "op", label: "영업", ref: "52 · B49",
      lesson: "가장 많이 틀리는 항목입니다. '처분'이라는 말 때문에 투자처럼 보이지만, 판정 기준은 거래의 형태가 아니라 그 자산이 다른 자원과 독립적으로 수익을 창출하는지입니다."
    },
    {
      name: "지분법손익",
      path: [
        { stop: false, why: "중단영업이 아님" },
        { stop: false, why: "법인세 항목이 아님" },
        { stop: true, why: "관계기업·공동기업 투자에서 발생 — 투자범주로 판정" },
        { stop: null, why: "" }
      ],
      cat: "inv", label: "투자", ref: "53",
      lesson: "관계기업·공동기업·비연결종속기업 투자는 자산의 종류만으로 투자범주가 정해집니다. 판단 여지가 거의 없는 몇 안 되는 항목입니다."
    },
    {
      name: "리스부채 이자비용",
      path: [
        { stop: false, why: "중단영업이 아님" },
        { stop: false, why: "법인세 항목이 아님" },
        { stop: false, why: "자산이 아니라 부채에서 발생" },
        { stop: true, why: "자금조달에만 관련된 부채는 아니지만, 이자비용이므로 재무범주" }
      ],
      cat: "fin", label: "재무", ref: "B53 · B54",
      lesson: "같은 리스계약에서 나온 사용권자산 감가상각비는 영업입니다. 자산 쪽과 부채 쪽이 갈리고, 부채 쪽에서도 이자만 재무로 갑니다."
    },
    {
      name: "퇴직급여 근무원가",
      path: [
        { stop: false, why: "중단영업이 아님" },
        { stop: false, why: "법인세 항목이 아님" },
        { stop: false, why: "자산에서 발생한 손익이 아님" },
        { stop: false, why: "확정급여부채는 자금조달 전용 부채가 아니고, 근무원가는 이자가 아님" }
      ],
      cat: "op", label: "영업", ref: "52 · B53",
      lesson: "바로 위 항목과 짝입니다. 순확정급여부채 이자비용은 재무, 당기근무원가는 영업. 부채의 종류가 아니라 '이자인가'가 가름길입니다."
    },
    {
      name: "배당금수익",
      path: [
        { stop: false, why: "중단영업이 아님" },
        { stop: false, why: "법인세 항목이 아님" },
        { stop: true, why: "독립적으로 수익을 창출하는 지분상품에서 발생 — 투자범주" },
        { stop: null, why: "" }
      ],
      cat: "inv", label: "투자", ref: "53 · B47",
      lesson: "개정 전 영업외수익이었고 개정 후에도 영업이 아닙니다. 드물게 방향이 직관과 일치하는 항목입니다."
    },
    {
      name: "사채상환이익",
      path: [
        { stop: false, why: "중단영업이 아님" },
        { stop: false, why: "법인세 항목이 아님" },
        { stop: false, why: "자산에서 발생한 손익이 아님" },
        { stop: true, why: "회사채는 자금조달에만 관련된 부채 — 이자 외 손익도 모두 재무범주" }
      ],
      cat: "fin", label: "재무", ref: "B51 · B52",
      lesson: "리스부채와 대비됩니다. 자금조달 전용 부채는 이자뿐 아니라 상환손익·공정가치손익까지 전부 재무입니다."
    },
    {
      name: "재고자산감모손실",
      path: [
        { stop: false, why: "중단영업이 아님" },
        { stop: false, why: "법인세 항목이 아님" },
        { stop: false, why: "재고자산은 다른 자원과 결합해 수익을 창출 — 투자범주 요건 미충족" },
        { stop: false, why: "부채에서 발생한 손익이 아님" }
      ],
      cat: "op", label: "영업", ref: "52",
      lesson: "변동성이 크거나 비반복적이라는 이유로 영업에서 뺄 수 없습니다. 네 관문에 걸리지 않으면 성격과 무관하게 영업입니다."
    },
    {
      name: "법인세비용",
      path: [
        { stop: false, why: "중단영업이 아님" },
        { stop: true, why: "법인세 범주로 판정" },
        { stop: null, why: "" },
        { stop: null, why: "" }
      ],
      cat: "tax", label: "법인세", ref: "52",
      lesson: "두 번째 관문에서 끝납니다. 사람이든 시스템이든 판단이 필요 없는 항목입니다."
    },
    {
      name: "잡이익",
      path: [
        { stop: false, why: "중단영업 여부는 확인 가능" },
        { stop: false, why: "법인세 항목은 아님" },
        { stop: null, why: "수익을 발생시킨 자산을 특정할 수 없음 — 판정 중단" },
        { stop: null, why: "" }
      ],
      cat: "unk", label: "판정 불가", ref: "—",
      lesson: "성격이 혼재된 집합계정입니다. 계정명만으로는 자리를 정할 수 없고, 하위 적요나 상대계정이 있어야 합니다. 이런 계정은 추측으로 분류하지 않는 것이 정확한 처리입니다."
    }
  ];

  var gates = [].slice.call(gatesEl.querySelectorAll(".gate"));
  var chips = [].slice.call(document.querySelectorAll(".chip"));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var timers = [];

  function reset() {
    timers.forEach(clearTimeout);
    timers = [];
    gates.forEach(function (g) {
      g.className = "gate idle";
      g.querySelector(".why").textContent = "";
      g.querySelector(".v").textContent = "—";
    });
  }

  function paint(gate, step) {
    var why = gate.querySelector(".why");
    var v = gate.querySelector(".v");
    if (step.stop === null) {
      gate.className = "gate idle";
      why.textContent = step.why || "";
      v.textContent = step.why ? "중단" : "—";
      return;
    }
    gate.className = "gate " + (step.stop ? "stop" : "pass");
    why.textContent = step.why;
    v.textContent = step.stop ? "해당" : "통과";
  }

  function showResult(d) {
    resultEl.className = "sieve-result";
    resultEl.innerHTML =
      '<span class="cat ' + d.cat + '">' + d.label + "</span>" +
      '<p class="txt"><strong>' + d.name + "</strong> · " +
      '문단 <code class="para">' + d.ref + "</code><br>" + d.lesson + "</p>";
  }

  function run(i) {
    reset();
    var d = DATA[i];
    var step = reduce ? 0 : 260;

    d.path.forEach(function (s, n) {
      timers.push(setTimeout(function () { paint(gates[n], s); }, step * (n + 1)));
    });
    timers.push(setTimeout(function () { showResult(d); }, step * (d.path.length + 1)));
  }

  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      chips.forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
      c.setAttribute("aria-pressed", "true");
      run(parseInt(c.dataset.i, 10));
    });
  });
})();

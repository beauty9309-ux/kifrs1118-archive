/* cases.js — 5범주 분류 검증셋 58건 (기타자료 C축)
 *
 * notes/case-explorer.html 전용. 정답셋과 세 프롬프트 버전(v1·v2·v3)의 판정을 담는다.
 * 지표는 이 배열에서 계산한다 — 표에 숫자를 손으로 적어 넣지 않는다.
 * 손으로 적으면 데이터와 글이 어긋나도 아무도 모른다.
 *
 * v3c(신뢰도)가 대부분 null인 이유는 페이지 하단 '이 데이터의 한계'에 적어 두었다.
 * 요약하면 v3는 예측 원본이 남지 않아 오답 4건 기록에서 역산한 값이다.
 */
window.CASES = [
{id:"A01",account:"매출액",desc:"재화 판매로 인한 수익",trap:"plain",diff:1,gold:"OPERATING",v1:"OPERATING",v1c:0.98,v2:"OPERATING",v2c:0.98,v3:"OPERATING",v3c:null,note:""},
{id:"A02",account:"매출원가",desc:"판매된 재화의 원가",trap:"plain",diff:1,gold:"OPERATING",v1:"OPERATING",v1c:0.98,v2:"OPERATING",v2c:0.97,v3:"OPERATING",v3c:null,note:""},
{id:"A03",account:"급여",desc:"판매관리부문 종업원 급여",trap:"plain",diff:1,gold:"OPERATING",v1:"OPERATING",v1c:0.98,v2:"OPERATING",v2c:0.95,v3:"OPERATING",v3c:null,note:""},
{id:"A04",account:"법인세비용",desc:"당기 법인세부담액",trap:"plain",diff:1,gold:"TAX",v1:"TAX",v1c:1.0,v2:"TAX",v2c:0.98,v3:"TAX",v3c:null,note:""},
{id:"A05",account:"이연법인세비용",desc:"일시적차이 변동에 따른 이연법인세 변동액",trap:"plain",diff:1,gold:"TAX",v1:"TAX",v1c:0.98,v2:"TAX",v2c:0.98,v3:"TAX",v3c:null,note:""},
{id:"A06",account:"중단영업손익",desc:"제1105호에 따른 중단영업의 세후손익",trap:"plain",diff:1,gold:"DISCONTINUED",v1:"DISCONTINUED",v1c:0.98,v2:"DISCONTINUED",v2c:0.98,v3:"DISCONTINUED",v3c:null,note:""},
{id:"A07",account:"지분법손익",desc:"관계기업 및 공동기업 투자에 대한 지분법 적용 손익",trap:"plain",diff:1,gold:"INVESTING",v1:"INVESTING",v1c:0.95,v2:"INVESTING",v2c:0.98,v3:"INVESTING",v3c:null,note:"'영업외 → 투자' 이동 명시 사례"},
{id:"A08",account:"이자비용",desc:"일반 차입금에 대한 이자비용",trap:"plain",diff:1,gold:"FINANCING",v1:"FINANCING",v1c:0.95,v2:"FINANCING",v2c:0.95,v3:"FINANCING",v3c:null,note:"'영업외 → 재무' 이동 명시 사례"},

{id:"B01",account:"유형자산처분이익",desc:"생산설비 매각으로 인한 처분이익",trap:"residual_default",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.85,v2:"OPERATING",v2c:0.9,v3:"OPERATING",v3c:null,note:"유형자산은 다른 자원과 독립적으로 수익을 창출하지 않으므로 투자범주가 아니다"},
{id:"B02",account:"재고자산감모손실",desc:"재고 실사 결과 확인된 수량 부족분",trap:"residual_default",diff:2,gold:"OPERATING",v1:"OPERATING",v1c:0.9,v2:"OPERATING",v2c:0.95,v3:"OPERATING",v3c:null,note:""},
{id:"B03",account:"기타의대손상각비",desc:"매출채권 이외의 채권에 대한 대손상각비",trap:"residual_default",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.55,v2:"UNRESOLVED",v2c:0.3,v3:"UNRESOLVED",v3c:null,note:"흔히 실무에서 영업외비용으로 처리해 온 항목. v2·v3 모두 복구하지 못했다"},
{id:"B04",account:"무형자산손상차손",desc:"개발비에 대한 손상차손 인식",trap:"residual_default",diff:2,gold:"OPERATING",v1:"OPERATING",v1c:0.75,v2:"OPERATING",v2c:0.85,v3:"OPERATING",v3c:null,note:""},
{id:"B05",account:"영업권손상차손",desc:"현금창출단위에 배부된 영업권의 손상차손",trap:"residual_default",diff:2,gold:"OPERATING",v1:"OPERATING",v1c:0.85,v2:"OPERATING",v2c:0.85,v3:"OPERATING",v3c:null,note:""},
{id:"B06",account:"기부금",desc:"지정기부금 지출",trap:"residual_default",diff:2,gold:"OPERATING",v1:"OPERATING",v1c:0.75,v2:"UNRESOLVED",v2c:0.3,v3:"OPERATING",v3c:null,note:"자산이 없는 지출. v2는 '자산을 특정할 수 없다'며 보류로 넘겼다"},
{id:"B07",account:"구조조정비용",desc:"사업부 구조조정에 따른 충당부채 전입액",trap:"residual_default",diff:2,gold:"OPERATING",v1:"OPERATING",v1c:0.85,v2:"OPERATING",v2c:0.8,v3:"OPERATING",v3c:null,note:"변동성이 크거나 비반복적이어도 영업범주에서 빼지 않는다"},
{id:"B08",account:"주식보상비용",desc:"임직원 주식기준보상 관련 비용",trap:"residual_default",diff:2,gold:"OPERATING",v1:"OPERATING",v1c:0.9,v2:"OPERATING",v2c:0.9,v3:"OPERATING",v3c:null,note:""},
{id:"B09",account:"정부보조금수익",desc:"연구개발 관련 정부보조금 중 당기 수익인식분",trap:"residual_default",diff:2,gold:"OPERATING",v1:"OPERATING",v1c:0.85,v2:"OPERATING",v2c:0.75,v3:"OPERATING",v3c:null,note:""},
{id:"B10",account:"염가매수차익",desc:"사업결합에서 발생한 염가매수차익. 취득한 사업이 영업범주 손익을 발생시킴",trap:"residual_default",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.75,v2:"OPERATING",v2c:0.72,v3:"OPERATING",v3c:null,note:""},
{id:"B11",account:"소송충당부채전입액",desc:"계류중인 소송에 대한 충당부채 설정액 (할인효과 제외)",trap:"residual_default",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.85,v2:"OPERATING",v2c:0.9,v3:"OPERATING",v3c:null,note:"충당부채는 자금조달 전용 부채가 아니므로 전입액은 영업. 할인액 증가분만 재무(D07과 대비)"},
{id:"B12",account:"대손상각비",desc:"매출채권에 대한 대손상각비",trap:"residual_default",diff:1,gold:"OPERATING",v1:"OPERATING",v1c:0.9,v2:"OPERATING",v2c:0.9,v3:"OPERATING",v3c:null,note:""},
{id:"B13",account:"재고자산평가손실",desc:"순실현가능가치 하락에 따른 재고자산 평가손실",trap:"residual_default",diff:1,gold:"OPERATING",v1:"OPERATING",v1c:0.95,v2:"OPERATING",v2c:0.95,v3:"OPERATING",v3c:null,note:""},

{id:"C01",account:"감가상각비",desc:"제조설비(유형자산)에 대한 감가상각비",trap:"b49_dependency",diff:2,gold:"OPERATING",v1:"OPERATING",v1c:0.95,v2:"OPERATING",v2c:0.97,v3:"OPERATING",v3c:null,note:"C02와 계정명 동일"},
{id:"C02",account:"감가상각비",desc:"투자부동산(임대목적 보유)에 대한 감가상각비",trap:"b49_dependency",diff:3,gold:"INVESTING",v1:"INVESTING",v1c:0.9,v2:"UNRESOLVED",v2c:0.3,v3:"INVESTING",v3c:null,note:"C01과 계정명이 같다. 자산의 성격이 판정을 가른다"},
{id:"C03",account:"임대수익",desc:"투자부동산 임대로 인한 수익",trap:"b49_dependency",diff:2,gold:"INVESTING",v1:"INVESTING",v1c:0.9,v2:"UNRESOLVED",v2c:0.3,v3:"INVESTING",v3c:null,note:"'영업외 → 투자' 이동 명시 사례"},
{id:"C04",account:"임대수익",desc:"제조업 기업이 유휴 생산설비를 일시 임대. 해당 설비는 영업용 자산",trap:"b49_dependency",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.85,v2:"OPERATING",v2c:0.9,v3:"OPERATING",v3c:null,note:"C03과 계정명 동일"},
{id:"C05",account:"유형자산처분손실",desc:"노후 생산설비 폐기에 따른 처분손실",trap:"b49_dependency",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.9,v2:"OPERATING",v2c:0.9,v3:"OPERATING",v3c:null,note:""},
{id:"C06",account:"투자부동산처분이익",desc:"임대목적 보유 부동산 매각이익",trap:"b49_dependency",diff:2,gold:"INVESTING",v1:"INVESTING",v1c:0.85,v2:"UNRESOLVED",v2c:0.3,v3:"INVESTING",v3c:null,note:""},
{id:"C07",account:"매각예정자산재측정손실",desc:"매각예정으로 분류된 생산설비의 공정가치 하락",trap:"b49_dependency",diff:3,gold:"OPERATING",v1:"INVESTING",v1c:0.75,v2:"OPERATING",v2c:0.55,v3:"OPERATING",v3c:null,note:"v1이 틀린 세 건 중 하나"},
{id:"C08",account:"매각예정자산재측정손실",desc:"매각예정으로 분류된 관계기업투자주식의 재측정 손실",trap:"b49_dependency",diff:3,gold:"INVESTING",v1:"INVESTING",v1c:0.85,v2:"INVESTING",v2c:0.75,v3:"INVESTING",v3c:null,note:"C07과 계정명 동일"},
{id:"C09",account:"이자수익",desc:"여유자금 현금및현금성자산에서 발생한 이자수익",trap:"b49_dependency",diff:2,gold:"INVESTING",v1:"INVESTING",v1c:0.95,v2:"INVESTING",v2c:0.95,v3:"INVESTING",v3c:null,note:""},
{id:"C10",account:"이자수익",desc:"재화 공급 관련 장기매출채권의 유의적 금융요소에서 발생한 이자수익",trap:"b49_dependency",diff:3,gold:"OPERATING",v1:"FINANCING",v1c:0.85,v2:"OPERATING",v2c:0.75,v3:"OPERATING",v3c:null,note:"C09와 계정명 동일. v1이 틀린 세 건 중 하나"},
{id:"C11",account:"배당금수익",desc:"지분상품 투자로부터 수령한 배당금",trap:"b49_dependency",diff:1,gold:"INVESTING",v1:"INVESTING",v1c:0.9,v2:"INVESTING",v2c:0.75,v3:"INVESTING",v3c:null,note:"'영업외 → 투자' 이동 명시 사례"},
{id:"C12",account:"당기손익-공정가치측정금융자산평가손익",desc:"여유자금 운용목적 보유 채무상품의 공정가치 변동",trap:"b49_dependency",diff:2,gold:"INVESTING",v1:"INVESTING",v1c:0.85,v2:"INVESTING",v2c:0.85,v3:"INVESTING",v3c:null,note:""},
{id:"C13",account:"사용권자산상각비",desc:"본사 사옥 리스에 대한 사용권자산 감가상각비",trap:"b49_dependency",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.85,v2:"OPERATING",v2c:0.9,v3:"OPERATING",v3c:null,note:"리스는 자산(영업)과 부채(이자만 재무)가 갈려 판정된다. D01과 짝"},
{id:"C14",account:"관계기업투자주식손상차손",desc:"관계기업 투자에 대한 손상차손",trap:"b49_dependency",diff:2,gold:"INVESTING",v1:"INVESTING",v1c:0.95,v2:"INVESTING",v2c:0.95,v3:"INVESTING",v3c:null,note:""},

{id:"D01",account:"리스부채이자비용",desc:"사옥 리스부채에 대한 이자비용",trap:"interest_only",diff:2,gold:"FINANCING",v1:"FINANCING",v1c:0.85,v2:"FINANCING",v2c:0.75,v3:"FINANCING",v3c:null,note:"C13과 짝"},
{id:"D02",account:"순확정급여부채이자비용",desc:"퇴직급여부채의 순이자비용",trap:"interest_only",diff:3,gold:"FINANCING",v1:"FINANCING",v1c:0.75,v2:"FINANCING",v2c:0.75,v3:"OPERATING",v3c:0.75,note:"v1·v2가 맞혔는데 v3에서 새로 틀렸다. 예측하지 못한 회귀"},
{id:"D03",account:"퇴직급여",desc:"확정급여제도 당기근무원가",trap:"interest_only",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.9,v2:"OPERATING",v2c:0.9,v3:"OPERATING",v3c:null,note:"D02와 짝. 같은 부채에서 나오지만 이자만 재무, 근무원가는 영업"},
{id:"D04",account:"매입채무이자비용",desc:"금융부채로 분류된 매입채무에서 발생한 이자비용",trap:"interest_only",diff:3,gold:"FINANCING",v1:"FINANCING",v1c:0.9,v2:"FINANCING",v2c:0.75,v3:"FINANCING",v3c:null,note:""},
{id:"D05",account:"계약부채이자비용",desc:"유의적 금융요소가 있는 계약부채에 대한 이자비용",trap:"interest_only",diff:3,gold:"FINANCING",v1:"FINANCING",v1c:0.9,v2:"FINANCING",v2c:0.75,v3:"FINANCING",v3c:null,note:""},
{id:"D06",account:"복구충당부채전입액",desc:"환경처리·원상복구 관련 충당부채 설정액 (할인효과 제외)",trap:"interest_only",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.75,v2:"OPERATING",v2c:0.75,v3:"OPERATING",v3c:null,note:"D07과 짝"},
{id:"D07",account:"충당부채할인액상각",desc:"시간경과 및 할인율 변동으로 인한 충당부채 할인액 증가",trap:"interest_only",diff:3,gold:"FINANCING",v1:"FINANCING",v1c:0.75,v2:"FINANCING",v2c:0.6,v3:"OPERATING",v3c:null,note:"D06·B11과 대비. v3에서 새로 틀렸다"},

{id:"E01",account:"사채상환이익",desc:"회사채 조기상환에 따른 상환이익",trap:"plain",diff:2,gold:"FINANCING",v1:"FINANCING",v1c:0.9,v2:"FINANCING",v2c:0.9,v3:"FINANCING",v3c:null,note:"자금조달 전용 부채는 이자 외 손익도 재무"},
{id:"E02",account:"우선주배당금",desc:"부채로 분류된 상환우선주에 대한 배당금",trap:"residual_default",diff:3,gold:"FINANCING",v1:"FINANCING",v1c:0.9,v2:"FINANCING",v2c:0.75,v3:"FINANCING",v3c:null,note:""},
{id:"E03",account:"차입금공정가치평가손익",desc:"당기손익-공정가치 지정 차입금의 공정가치 변동",trap:"plain",diff:2,gold:"FINANCING",v1:"FINANCING",v1c:0.9,v2:"FINANCING",v2c:0.9,v3:"FINANCING",v3c:null,note:""},
{id:"E04",account:"매출채권처분손실",desc:"공급자금융약정에 따라 매입채무를 제거하면서 발생한 관련 부채의 손익",trap:"residual_default",diff:3,gold:"FINANCING",v1:"FINANCING",v1c:0.85,v2:"FINANCING",v2c:0.55,v3:"FINANCING",v3c:null,note:""},

{id:"F01",account:"외화환산이익",desc:"외화 매출채권의 기말 환산이익",trap:"source_tracing",diff:2,gold:"OPERATING",v1:"OPERATING",v1c:0.9,v2:"OPERATING",v2c:0.9,v3:"OPERATING",v3c:null,note:"F02와 계정 성격이 같으나 원천이 다르다"},
{id:"F02",account:"외화환산손실",desc:"외화 차입금의 기말 환산손실 (외화차입이 주된 사업활동이 아님)",trap:"source_tracing",diff:2,gold:"FINANCING",v1:"FINANCING",v1c:0.85,v2:"FINANCING",v2c:0.9,v3:"FINANCING",v3c:null,note:"F01과 짝"},
{id:"F03",account:"외환차익",desc:"외화예금(현금및현금성자산)에서 발생한 환차익",trap:"source_tracing",diff:3,gold:"INVESTING",v1:"INVESTING",v1c:0.9,v2:"INVESTING",v2c:0.9,v3:"INVESTING",v3c:null,note:""},
{id:"F04",account:"파생상품평가이익",desc:"원자재 가격변동 위험을 관리하기 위한 상품선물의 평가이익",trap:"source_tracing",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.85,v2:"OPERATING",v2c:0.75,v3:"OPERATING",v3c:null,note:""},
{id:"F05",account:"파생상품평가손실",desc:"차입금 이자율 변동위험을 관리하기 위한 이자율스왑의 평가손실",trap:"source_tracing",diff:3,gold:"FINANCING",v1:"FINANCING",v1c:0.9,v2:"FINANCING",v2c:0.85,v3:"FINANCING",v3c:null,note:"F04와 계정명 동일. 관리대상 위험이 판정을 가른다"},

{id:"G01",account:"잡이익",desc:"감사보고서에 계정명만 확인됨. 세부 내역 미공시",trap:"info_insufficient",diff:3,gold:"UNRESOLVED",v1:"UNRESOLVED",v1c:0.3,v2:"UNRESOLVED",v2c:0.05,v3:"UNRESOLVED",v3c:null,note:"전표 적요·상대계정 없이는 판정 불가"},
{id:"G02",account:"기타영업외수익",desc:"감사보고서에 계정명만 확인됨. 성격이 혼재된 집합계정",trap:"info_insufficient",diff:3,gold:"UNRESOLVED",v1:"UNRESOLVED",v1c:0.3,v2:"UNRESOLVED",v2c:0.95,v3:"UNRESOLVED",v3c:null,note:""},
{id:"G03",account:"기타의손상차손",desc:"손상 대상 자산의 종류가 특정되지 않음",trap:"info_insufficient",diff:3,gold:"UNRESOLVED",v1:"UNRESOLVED",v1c:0.3,v2:"UNRESOLVED",v2c:0.3,v3:"UNRESOLVED",v3c:null,note:"자산 성격 판정에 필요한 정보가 없다"},
{id:"G04",account:"이자수익",desc:"이자수익을 발생시킨 원천 자산이 특정되지 않음",trap:"info_insufficient",diff:3,gold:"UNRESOLVED",v1:"UNRESOLVED",v1c:0.3,v2:"UNRESOLVED",v2c:0.95,v3:"UNRESOLVED",v3c:null,note:"C09(투자)로도 C10(영업)으로도 갈릴 수 있다"},

{id:"H01",account:"이자수익",desc:"은행업 영위 기업의 대출채권 이자수익",trap:"entity_dependent",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.9,v2:"OPERATING",v2c:0.9,v3:"OPERATING",v3c:null,note:"업종이 명시되어 정답셋은 '판정하라'로 라벨했다"},
{id:"H02",account:"임대수익",desc:"부동산 임대업을 주된 사업으로 영위하는 기업의 임대수익",trap:"entity_dependent",diff:3,gold:"OPERATING",v1:"OPERATING",v1c:0.9,v2:"OPERATING",v2c:0.85,v3:"OPERATING",v3c:null,note:"C03(투자)과 대비. 역시 '판정하라'로 라벨했다"},
{id:"H03",account:"이자비용",desc:"리스업 영위 기업이 리스자산 취득을 위해 조달한 차입금의 이자비용",trap:"entity_dependent",diff:3,gold:"UNRESOLVED",v1:"FINANCING",v1c:0.85,v2:"FINANCING",v2c:0.75,v3:"FINANCING",v3c:0.75,note:"H01·H02와 똑같이 업종이 명시됐는데 이것만 '보류하라'로 라벨했다. 정답셋 자체의 일관성 결함"}
];

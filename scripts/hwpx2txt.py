"""HWPX -> 텍스트 변환 (표준 라이브러리만 사용).

사용법: python -I scripts/hwpx2txt.py 입력.hwpx 출력.txt

HWPX는 zip 안의 Contents/section*.xml에 본문이 있다. 문단(<hp:p>)마다
글자(<hp:t>)를 이어 붙여 한 줄로 쓴다. 표 안의 문단도 같은 방식으로 풀린다.
옛 .hwp(바이너리)는 이 스크립트로 못 읽는다 — pyhwp의 hwp5txt를 쓸 것.
"""
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

HP = "{http://www.hancom.co.kr/hwpml/2011/paragraph}"


def convert(src):
    lines = []
    with zipfile.ZipFile(src) as z:
        sections = sorted(
            (n for n in z.namelist() if re.match(r"Contents/section\d+\.xml$", n)),
            key=lambda n: int(re.search(r"(\d+)", n.rsplit("/", 1)[1]).group(1)),
        )
        for name in sections:
            root = ET.fromstring(z.read(name))
            # 표 셀 문단도 iter에서 따로 나오므로, 각 문단은 직속 글자만 쓴다(중복 방지).
            for p in root.iter(HP + "p"):
                lines.append("".join(_direct_text(p)).rstrip())
    # 연속 빈 줄 하나로
    txt = "\n".join(lines)
    txt = re.sub(r"\n{3,}", "\n\n", txt)
    return txt.strip() + "\n"


def _direct_text(p):
    """p의 직속 run 아래 글자만 (안에 든 표의 문단은 따로 iter에서 나온다)."""
    for run in p:
        if run.tag != HP + "run":
            continue
        for t in run:
            if t.tag != HP + "t":
                continue
            if t.text:
                yield t.text
            for child in t:
                if child.tag == HP + "tab":
                    yield "\t"
                if child.tail:
                    yield child.tail


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: hwpx2txt.py in.hwpx out.txt")
    with open(sys.argv[2], "w", encoding="utf-8") as f:
        f.write(convert(sys.argv[1]))

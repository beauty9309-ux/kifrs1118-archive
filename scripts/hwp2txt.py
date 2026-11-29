"""HWP(5.0, 바이너리) -> 텍스트 변환.

사용법: python -I scripts/hwp2txt.py 입력.hwp 출력.txt
필요: pip install olefile

HWP 5.0은 OLE 복합파일이다. BodyText/Section* 스트림(보통 zlib raw deflate 압축)에
레코드가 이어져 있고, 그중 HWPTAG_PARA_TEXT(태그 67)가 문단 글자(UTF-16LE)다.
글자 사이에 끼는 제어문자(0~31)는 크기가 정해져 있어 건너뛴다.
배포용(암호화) 문서는 읽지 못한다 — 그 경우 오류로 멈춘다.
"""
import struct
import sys
import zlib

import olefile

PARA_TEXT = 67
# 8 wchar(16바이트)를 차지하는 확장/인라인 제어문자
EXTENDED = {1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23}
# (9=탭은 아래에서 따로 처리)


def para_text(data):
    out = []
    i = 0
    n = len(data) // 2
    while i < n:
        c = struct.unpack_from("<H", data, i * 2)[0]
        if c >= 32:
            out.append(chr(c))
            i += 1
        elif c == 9:  # 탭도 8 wchar짜리 인라인 제어문자다
            out.append("\t")
            i += 8
        elif c in EXTENDED:
            i += 8
        else:
            if c in (10, 13):
                out.append("\n")
            i += 1
    return "".join(out)


def convert(src):
    ole = olefile.OleFileIO(src)
    header = ole.openstream("FileHeader").read()
    flags = struct.unpack_from("<I", header, 36)[0]
    compressed = bool(flags & 1)
    if flags & 4:
        sys.exit("배포용(암호화) 문서라 변환할 수 없습니다.")
    sections = sorted(
        (e for e in ole.listdir() if e[0] == "BodyText"),
        key=lambda e: int(e[1].replace("Section", "")),
    )
    lines = []
    for sec in sections:
        raw = ole.openstream(sec).read()
        if compressed:
            raw = zlib.decompress(raw, -15)
        pos = 0
        while pos + 4 <= len(raw):
            h = struct.unpack_from("<I", raw, pos)[0]
            tag, size = h & 0x3FF, (h >> 20) & 0xFFF
            pos += 4
            if size == 0xFFF:
                size = struct.unpack_from("<I", raw, pos)[0]
                pos += 4
            if tag == PARA_TEXT:
                lines.append(para_text(raw[pos:pos + size]).rstrip())
            pos += size
    txt = "\n".join(lines)
    while "\n\n\n" in txt:
        txt = txt.replace("\n\n\n", "\n\n")
    return txt.strip() + "\n"


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: hwp2txt.py in.hwp out.txt")
    with open(sys.argv[2], "w", encoding="utf-8") as f:
        f.write(convert(sys.argv[1]))

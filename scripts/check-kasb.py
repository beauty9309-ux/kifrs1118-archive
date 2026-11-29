"""회계기준원 게시판에서 1118호 관련 새 글을 찾는다.

사용법
  python scripts/check-kasb.py --out kasb-inbox      # 새 글 감지 + 첨부 내려받기·텍스트 변환, JSON 보고
  python scripts/check-kasb.py --mark-seen tf:40690 edu:2482   # 처리(또는 폐기)한 글을 '본 것'으로 기록
  python scripts/check-kasb.py --seed               # 지금 게시판에 있는 글을 모두 '본 것'으로 기록

상태는 저장소 루트의 kasb-seen.json에 남는다(커밋 대상). sources/는 .gitignore라서
클라우드 실행에서는 상태를 둘 수 없기 때문이다.

종류(kind)
  tf    — 정착지원TF 게시판. 제목에 1118이 있으면 대상. 쟁점 페이지 초안으로 이어진다.
  other — 제정개정자료·행사교육·진행과제·의견조회·주요일정. 제목/첨부명에 키워드가 있거나,
          첨부(hwp·hwpx·pdf) 본문에 '1118'이 나오면 대상. 사람이 보고 판단할 후보다.
          (제목에 1118이 없는 1118 관련 글이 실제로 있었다 — '불확실성 공시 – 사례' 공개초안)

표준 라이브러리만 쓴다. .hwp 변환에는 olefile, .pdf 본문 확인에는 pypdf가 있으면 쓴다(없으면 건너뜀).
"""
import argparse
import html
import json
import os
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request

BASE = "https://www.kasb.or.kr"
UA = {"User-Agent": "Mozilla/5.0 (kifrs1118-archive watcher)"}
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
STATE = os.path.join(ROOT, "kasb-seen.json")

BOARDS = [
    # key, kind, 이름, 목록 URL
    ("tf", "tf", "정착지원TF", "/front/board/List016008.do"),
    ("rule", "other", "제정개정자료", "/front/boardA/AccList2002.do"),
    ("edu", "other", "행사·교육자료", "/front/boardA/AccList2003.do"),
    ("proj", "other", "진행과제", "/front/board/newAccPrepListA.do"),
    ("cmt", "other", "의견조회", "/front/board/cmtreadListA.do"),
    ("cal", "other", "주요일정", "/front/board/calListA.do"),
]
KEYWORDS = ["1118", "재무제표 표시", "재무제표표시", "IFRS 18", "IFRS18"]
MAX_DEEP = 6  # 한 번에 첨부 본문까지 열어 보는 'other' 글 수 상한


def fetch(path, data=None, tries=3):
    """연결이 가끔 끊긴다(클라우드에서 Connection reset 관찰). 3번까지 다시 시도한다."""
    body = urllib.parse.urlencode(data).encode() if data else None
    for n in range(tries):
        try:
            req = urllib.request.Request(BASE + path, headers=UA, data=body)
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except OSError:
            if n == tries - 1:
                raise
            time.sleep(5 * (n + 1))


def text_of(fragment):
    t = re.sub(r"<[^>]+>", " ", fragment)
    return re.sub(r"\s+", " ", html.unescape(t)).strip()


def parse_board(raw):
    """fn_Detail(...) 하나를 글 하나로 본다. 다음 fn_Detail 전까지의 첨부를 그 글의 것으로 묶는다."""
    s = raw.decode("utf-8", errors="ignore")
    marks = list(re.finditer(r"fn_Detail\(([^)]*)\)[^>]*>(.*?)</a>", s, re.S))
    posts = []
    for i, m in enumerate(marks):
        args = re.findall(r"'([^']*)'", m.group(1))
        if not args:
            continue
        # 게시판마다 인자 순서가 다르다: TF는 ('글ID','게시판'), 자료실은 ('2002','글ID'), 나머지는 ('글ID')
        if len(args) == 2 and re.fullmatch(r"20\d\d", args[0]):
            pid = args[1]
        else:
            pid = args[0]
        end = marks[i + 1].start() if i + 1 < len(marks) else len(s)
        seg = s[m.end():end]
        files = [(a, b, html.unescape(n).strip()) for a, b, n in
                 re.findall(r"fileDownload\('(-?\d+)','(\d+)'\)[^>]*>\s*<span>([^<]*)</span>", seg)]
        date = re.search(r"20\d\d-\d\d-\d\d", seg)
        title = text_of(m.group(2))
        if not title:
            continue
        posts.append({"id": pid, "title": title, "date": date.group(0) if date else "", "files": files})
    # 같은 ID가 두 번 잡히면(목록+공지 등) 첫 번째만
    seen, out = set(), []
    for p in posts:
        if p["id"] not in seen:
            seen.add(p["id"])
            out.append(p)
    return out


def load_state():
    if os.path.exists(STATE):
        with open(STATE, encoding="utf-8") as f:
            return json.load(f)
    return {}


def save_state(st):
    with open(STATE, "w", encoding="utf-8") as f:
        json.dump(st, f, ensure_ascii=False, indent=1, sort_keys=True)
        f.write("\n")


def convert(path):
    """첨부를 텍스트로. 성공하면 .txt 경로, 아니면 None."""
    low = path.lower()
    out = path + ".txt"
    try:
        if low.endswith(".hwpx"):
            script = "hwpx2txt.py"
        elif low.endswith(".hwp"):
            script = "hwp2txt.py"
        elif low.endswith(".pdf"):
            import pypdf  # noqa: 없으면 except로
            r = pypdf.PdfReader(path)
            with open(out, "w", encoding="utf-8") as f:
                f.write("\n".join((p.extract_text() or "") for p in r.pages))
            return out
        else:
            return None
        subprocess.run([sys.executable, "-I", os.path.join(HERE, script), path, out],
                       check=True, capture_output=True)
        return out
    except Exception as e:  # 변환 실패는 보고서에 남기고 계속
        print(f"[warn] 변환 실패 {os.path.basename(path)}: {e}", file=sys.stderr)
        return None


def safe(name):
    return re.sub(r'[\\/:*?"<>|]', "_", name)


def download(post, key, outdir):
    d = os.path.join(outdir, f"{key}-{post['id']}")
    os.makedirs(d, exist_ok=True)
    got = []
    for no, seq, name in post["files"]:
        p = os.path.join(d, safe(name))
        with open(p, "wb") as f:
            f.write(fetch("/commonFile/fileDownload.do", {"fileNo": no, "fileSeq": seq}))
        got.append({"file": p, "text": convert(p)})
    return got


def scan(outdir):
    st = load_state()
    report = {"new": [], "skipped": [], "errors": []}
    deep = 0
    for key, kind, name, url in BOARDS:
        try:
            posts = parse_board(fetch(url))
        except Exception as e:
            report["errors"].append(f"{name}: {e}")
            continue
        if not posts:
            report["errors"].append(f"{name}: 글을 하나도 못 읽음(페이지 구조 변경 의심)")
        seen = st.get(key, {})
        for p in posts:
            if p["id"] in seen:
                continue
            blob = p["title"] + " " + " ".join(f[2] for f in p["files"])
            hit = any(k in blob for k in KEYWORDS)
            item = {"board": key, "board_name": name, "kind": kind, **p, "ref": f"{key}:{p['id']}"}
            if kind == "tf":
                if not hit:
                    report["skipped"].append(item["ref"] + " " + p["title"])
                    continue
                item["downloads"] = download(p, key, outdir)
                report["new"].append(item)
                continue
            # other: 제목에 없으면 첨부 본문까지 본다
            if not hit and p["files"] and deep < MAX_DEEP:
                deep += 1
                dl = download(p, key, outdir)
                body_hit = False
                for g in dl:
                    if g["text"]:
                        with open(g["text"], encoding="utf-8", errors="ignore") as f:
                            if "1118" in f.read():
                                body_hit = True
                if body_hit:
                    item["downloads"] = dl
                    item["matched"] = "첨부 본문"
                    report["new"].append(item)
                else:
                    report["skipped"].append(item["ref"] + " " + p["title"])
                continue
            if hit:
                item["downloads"] = download(p, key, outdir) if p["files"] else []
                item["matched"] = "제목/첨부명"
                report["new"].append(item)
            else:
                report["skipped"].append(item["ref"] + " " + p["title"])
    return report


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(ROOT, "kasb-inbox"))
    ap.add_argument("--mark-seen", nargs="*", metavar="BOARD:ID")
    ap.add_argument("--seed", action="store_true")
    a = ap.parse_args()

    if a.seed:
        st = load_state()
        for key, _, name, url in BOARDS:
            posts = parse_board(fetch(url))
            st.setdefault(key, {}).update({p["id"]: p["title"][:80] for p in posts})
            print(f"{name}: {len(posts)}건 기록")
        save_state(st)
        return
    if a.mark_seen is not None:
        st = load_state()
        for ref in a.mark_seen:
            key, pid = ref.split(":", 1)
            st.setdefault(key, {})[pid] = st.get(key, {}).get(pid, "(처리됨)")
        save_state(st)
        print("기록:", " ".join(a.mark_seen))
        return

    os.makedirs(a.out, exist_ok=True)
    rep = scan(a.out)
    json.dump(rep, sys.stdout, ensure_ascii=False, indent=1)
    print()
    if rep["errors"]:
        sys.exit(2)


if __name__ == "__main__":
    main()

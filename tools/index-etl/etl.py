#!/usr/bin/env python3
# TQI Index ETL — Descriptor Index Sheet → build artefacts
#
# Consumes: the Descriptor Index Sheet exported as .xlsx (File → Download → xlsx,
#           or Drive API export). The sheet is CANONICAL and READ-ONLY: this
#           script never writes back; discrepancies go to the framework project.
#
# Usage:
#   python3 etl.py index_matrix.xlsx            outputs to ./dist/
#   python3 etl.py index_matrix.xlsx --out d/   custom output dir
#
# Emits (three consumers, one source):
#   dist/index.csv            — flat stage-cell export, tqi-lm-tools contract
#   dist/standards.json       — nested build artefact for the public website (Epic A2)
#   dist/seed/*.csv           — Supabase reference-table seeds (with 004 migration)
#   dist/etl_report.txt       — validation report
#
# Exit codes: 0 = pass, 1 = validation FAIL (no outputs written), 2 = usage.

import sys, os, csv, json, re
from collections import Counter, defaultdict

try:
    import openpyxl
except ImportError:
    sys.exit("pip install openpyxl --break-system-packages")

# ── Config: derivation rules for columns the sheet does not carry ─────────
# is_ai_descriptor is DERIVED, not canonical. Rule: all of substandard 10.3,
# plus stage-cell change flags marking v2.0 AI-age additions/replacements,
# plus the curated critical-engagement descriptors in 10.2.
# Refocused substandards 2.5 / 4.5 are NOT auto-flagged — classification
# pending framework-project confirmation; add codes to AI_EXPLICIT if confirmed.
AI_SUBSTANDARDS = {"10.3"}
AI_CHANGE_FLAGS = {"New descriptor (v2.0)", "Descriptor replaced (v2.0)"}
AI_EXPLICIT = {"10.2.3", "10.2.5", "10.2.6"}   # per architecture doc's AI-content list

HEADER_ROW = 4          # all tabs: rows 1–3 are banner text
EXPECTED = dict(domains=6, standards=10, substandards=43, descriptors=440, cells=2200)
CODE4 = re.compile(r"^([1-9]|10)\.\d{1,2}\.\d{1,2}\.[1-5]$")
CODE3 = re.compile(r"^([1-9]|10)\.\d{1,2}\.\d{1,2}$")

def cell(ws, r, c):
    v = ws.cell(r, c).value
    if v is None: return ""
    if isinstance(v, float) and v.is_integer(): return str(int(v))
    return str(v).strip()

def main():
    if len(sys.argv) < 2 or sys.argv[1].startswith("--"):
        sys.exit("Usage: python3 etl.py <index_matrix.xlsx> [--out dist]")
    src = sys.argv[1]
    out = sys.argv[sys.argv.index("--out")+1] if "--out" in sys.argv else "dist"

    wb = openpyxl.load_workbook(src, data_only=True)
    errors, warns = [], []

    # ── Framework Overview → domains & standards ──────────────────────────
    ws = wb["Framework Overview"]
    domains, standards = {}, {}          # domain_name -> id ; std_id -> {title, domain_id}
    for r in range(HEADER_ROW, ws.max_row + 1):
        dom, dom_title, std, std_title = cell(ws,r,1), cell(ws,r,2), cell(ws,r,3), cell(ws,r,4)
        if not std or not std.isdigit(): continue
        m = re.match(r"Domain (\d+)", dom)
        if not m: errors.append(f"Overview r{r}: unparseable domain '{dom}'"); continue
        did = int(m.group(1))
        domains[did] = dom_title
        standards[int(std)] = {"title": std_title, "domain_id": did}

    # ── Descriptor Index → descriptors & substandards ─────────────────────
    ws = wb["Descriptor Index"]
    descriptors, substandards = {}, {}   # code3 -> {...} ; code2 -> {...}
    for r in range(HEADER_ROW + 1, ws.max_row + 1):
        code3 = cell(ws, r, 7)
        if not code3: continue
        if not CODE3.match(code3): errors.append(f"Index r{r}: malformed code '{code3}'"); continue
        std, sub = cell(ws,r,1), cell(ws,r,2)
        code2 = f"{std}.{sub}"
        if code3 in descriptors: errors.append(f"Index r{r}: duplicate descriptor {code3}")
        descriptors[code3] = {
            "code2": code2, "standard_id": int(std),
            "title_en": cell(ws,r,8), "title_ru": cell(ws,r,9), "title_kk": cell(ws,r,10),
        }
        if code2 not in substandards:
            substandards[code2] = {"standard_id": int(std),
                                   "title_en": cell(ws,r,3), "title_ru": cell(ws,r,4), "title_kk": cell(ws,r,5)}
        else:
            # substandard trilingual titles sometimes appear only on later rows — backfill
            for i, k in ((3,"title_en"),(4,"title_ru"),(5,"title_kk")):
                if not substandards[code2][k] and cell(ws,r,i): substandards[code2][k] = cell(ws,r,i)

    # ── Stage_Descriptors → stage cells ───────────────────────────────────
    ws = wb["Stage_Descriptors"]
    cells, flags3 = {}, defaultdict(set)   # code4 -> {...} ; code3 -> change flags seen
    for r in range(HEADER_ROW + 1, ws.max_row + 1):
        code4 = cell(ws, r, 1)
        if not code4: continue
        if not CODE4.match(code4): errors.append(f"Stage r{r}: malformed code '{code4}'"); continue
        code3 = code4.rsplit(".", 1)[0]
        if code4 in cells: errors.append(f"Stage r{r}: duplicate cell {code4}")
        cells[code4] = {
            "code3": code3, "stage": int(code4.rsplit(".",1)[1]),
            "text_en": cell(ws,r,8), "text_ru": cell(ws,r,9), "text_kk": cell(ws,r,10),
            "change_flag": cell(ws,r,11),
        }
        if cells[code4]["change_flag"]: flags3[code3].add(cells[code4]["change_flag"])

    # ── Links → KZ anchors per descriptor / substandard ───────────────────
    ws = wb["Links"]
    kz_by3 = defaultdict(set)
    for r in range(HEADER_ROW + 1, ws.max_row + 1):
        src_t, src_c = cell(ws,r,2), cell(ws,r,3)
        tgt = cell(ws,r,5).strip("[]")
        if not tgt.startswith("KZ."): continue
        if src_t == "descriptor" and CODE3.match(src_c): kz_by3[src_c].add(tgt)
        elif src_t == "substandard":
            for c3, d in descriptors.items():
                if d["code2"] == src_c: kz_by3[c3].add(tgt)

    # ── Derive is_ai_descriptor ───────────────────────────────────────────
    def is_ai(code3):
        d = descriptors[code3]
        return (d["code2"] in AI_SUBSTANDARDS or code3 in AI_EXPLICIT
                or bool(flags3[code3] & AI_CHANGE_FLAGS))

    # ── Validation gate ───────────────────────────────────────────────────
    got = dict(domains=len(domains), standards=len(standards),
               substandards=len(substandards), descriptors=len(descriptors), cells=len(cells))
    for k, v in EXPECTED.items():
        if got[k] != v: errors.append(f"COUNT: {k} = {got[k]}, expected {v}")
    per3 = Counter(c["code3"] for c in cells.values())
    for c3, n in per3.items():
        if n != 5: errors.append(f"{c3}: {n} stage cells (expected 5)")
    orphan = set(per3) - set(descriptors); missing = set(descriptors) - set(per3)
    for c in sorted(orphan): errors.append(f"stage cells exist for {c} but no Index row")
    for c in sorted(missing): errors.append(f"Index row {c} has no stage cells")
    en_empty = [c for c, v in cells.items() if not v["text_en"]]
    for c in en_empty[:10]: errors.append(f"{c}: empty EN prose (EN is the published language)")
    ru_fill = sum(1 for v in cells.values() if v["text_ru"])
    kk_fill = sum(1 for v in cells.values() if v["text_kk"])
    warns.append(f"RU prose fill: {ru_fill}/{len(cells)} · KK prose fill: {kk_fill}/{len(cells)} (translation in progress — informational)")
    ai_count = sum(1 for c in descriptors if is_ai(c))
    warns.append(f"AI descriptors (derived): {ai_count} — rule: 10.3 + v2.0 new/replaced flags + explicit {sorted(AI_EXPLICIT)}")
    kz_count = sum(1 for c in descriptors if kz_by3[c])
    warns.append(f"Descriptors with KZ anchors (from Links tab): {kz_count} — grows as the Links tab is populated")

    if errors:
        print("✗ VALIDATION FAILED — no outputs written")
        for e in errors: print("  ✗", e)
        sys.exit(1)

    # ── Output 1: index.csv (tqi-lm-tools contract) ───────────────────────
    os.makedirs(out, exist_ok=True); os.makedirs(f"{out}/seed", exist_ok=True)
    with open(f"{out}/index.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["code_4p","code_3p","code_2p","standard_id","stage","descriptor_title_en",
                    "substandard_title_en","standard_title_en","is_ai_descriptor","stage_prose_en","kz_anchor_codes"])
        for code4 in sorted(cells, key=lambda c: [int(x) for x in c.split(".")]):
            v = cells[code4]; d = descriptors[v["code3"]]
            w.writerow([code4, v["code3"], d["code2"], d["standard_id"], v["stage"],
                        d["title_en"], substandards[d["code2"]]["title_en"],
                        standards[d["standard_id"]]["title"],
                        "true" if is_ai(v["code3"]) else "false",
                        v["text_en"], ";".join(sorted(kz_by3[v["code3"]]))])

    # ── Output 2: standards.json (website Epic A2) ────────────────────────
    tree = {"framework": "TQI Professional Teaching Standards",
            "counts": got, "languages": ["en","ru","kk"], "standards": []}
    for sid in sorted(standards):
        s = {"id": sid, "title": {"en": standards[sid]["title"]},
             "domain": {"id": standards[sid]["domain_id"], "title": {"en": domains[standards[sid]["domain_id"]]}},
             "substandards": []}
        for code2 in sorted((c for c in substandards if substandards[c]["standard_id"] == sid),
                            key=lambda c: [int(x) for x in c.split(".")]):
            ss = substandards[code2]
            node = {"code": code2,
                    "title": {"en": ss["title_en"], "ru": ss["title_ru"], "kk": ss["title_kk"]},
                    "descriptors": []}
            for code3 in sorted((c for c in descriptors if descriptors[c]["code2"] == code2),
                                key=lambda c: [int(x) for x in c.split(".")]):
                d = descriptors[code3]
                node["descriptors"].append({
                    "code": code3, "is_ai": is_ai(code3),
                    "title": {"en": d["title_en"], "ru": d["title_ru"], "kk": d["title_kk"]},
                    "kz_anchors": sorted(kz_by3[code3]),
                    "stages": {str(st): {
                        "code": f"{code3}.{st}",
                        "text": {L: cells[f"{code3}.{st}"][f"text_{L}"] or None for L in ("en","ru","kk")}
                    } for st in range(1, 6)}})
            s["substandards"].append(node)
        tree["standards"].append(s)
    with open(f"{out}/standards.json", "w", encoding="utf-8") as f:
        json.dump(tree, f, ensure_ascii=False, indent=1)

    # ── Output 3: Supabase seed CSVs ──────────────────────────────────────
    def seed(name, header, rows):
        with open(f"{out}/seed/{name}.csv", "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f); w.writerow(header); w.writerows(rows)
    seed("domains", ["id","title_en"], [(i, domains[i]) for i in sorted(domains)])
    seed("standards", ["id","domain_id","title_en"],
         [(i, standards[i]["domain_id"], standards[i]["title"]) for i in sorted(standards)])
    seed("substandards", ["code_2p","standard_id","title_en","title_ru","title_kk"],
         [(c, substandards[c]["standard_id"], substandards[c]["title_en"],
           substandards[c]["title_ru"], substandards[c]["title_kk"])
          for c in sorted(substandards, key=lambda c: [int(x) for x in c.split(".")])])
    seed("descriptors", ["code_3p","code_2p","standard_id","title_en","title_ru","title_kk","is_ai_descriptor"],
         [(c, descriptors[c]["code2"], descriptors[c]["standard_id"], descriptors[c]["title_en"],
           descriptors[c]["title_ru"], descriptors[c]["title_kk"], is_ai(c))
          for c in sorted(descriptors, key=lambda c: [int(x) for x in c.split(".")])])
    seed("stage_cells", ["code_4p","code_3p","stage","text_en","text_ru","text_kk","change_flag"],
         [(c4, cells[c4]["code3"], cells[c4]["stage"], cells[c4]["text_en"],
           cells[c4]["text_ru"], cells[c4]["text_kk"], cells[c4]["change_flag"])
          for c4 in sorted(cells, key=lambda c: [int(x) for x in c.split(".")])])

    # ── Report ────────────────────────────────────────────────────────────
    report = ["TQI Index ETL — PASS", f"source: {src}", "",
              *(f"count {k}: {v} ✓" for k, v in got.items()), "",
              *(f"note: {w_}" for w_ in warns)]
    with open(f"{out}/etl_report.txt", "w") as f: f.write("\n".join(report) + "\n")
    print("\n".join(report))
    print(f"\n✓ wrote {out}/index.csv · {out}/standards.json · {out}/seed/*.csv")

if __name__ == "__main__":
    main()

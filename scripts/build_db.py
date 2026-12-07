#!/usr/bin/env python3
"""Build offline bilingual JSON knowledge bases from local Excel & PDF files."""

from __future__ import annotations

import json
import re
import subprocess
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "raw_data"
OUT_DIR = ROOT / "src" / "data"

XLSX_PATH = RAW_DIR / "高美基因肿瘤易感风险基因与检测位点汇总（男21种+女22种）.xlsx"
FEMALE_PDF_PATH = RAW_DIR / "肿瘤易感风险基因检测报告- 女性.pdf"
MALE_PDF_PATH = RAW_DIR / "肿瘤易感风险基因检测报告- 男性.pdf"

CANCER_META: dict[str, dict[str, str]] = {
    "肺癌": {"id": "lung_cancer", "en": "Lung Cancer"},
    "胰腺癌": {"id": "pancreatic_cancer", "en": "Pancreatic Cancer"},
    "结直肠癌": {"id": "colorectal_cancer", "en": "Colorectal Cancer"},
    "胃癌": {"id": "gastric_cancer", "en": "Gastric Cancer"},
    "食管癌": {"id": "esophageal_cancer", "en": "Esophageal Cancer"},
    "肝癌": {"id": "liver_cancer", "en": "Liver Cancer"},
    "肾癌": {"id": "kidney_cancer", "en": "Kidney Cancer"},
    "膀胱癌": {"id": "bladder_cancer", "en": "Bladder Cancer"},
    "甲状腺癌": {"id": "thyroid_cancer", "en": "Thyroid Cancer"},
    "喉癌": {"id": "laryngeal_cancer", "en": "Laryngeal Cancer"},
    "口腔癌": {"id": "oral_cancer", "en": "Oral Cancer"},
    "慢性淋巴细胞白血病": {"id": "cll", "en": "Chronic Lymphocytic Leukemia"},
    "淋巴瘤": {"id": "lymphoma", "en": "Lymphoma"},
    "多发性骨髓瘤": {"id": "multiple_myeloma", "en": "Multiple Myeloma"},
    "基底细胞癌": {"id": "basal_cell_carcinoma", "en": "Basal Cell Carcinoma"},
    "神经胶质瘤": {"id": "glioma", "en": "Glioma"},
    "鼻咽癌": {"id": "nasopharyngeal_cancer", "en": "Nasopharyngeal Cancer"},
    "黑色素瘤": {"id": "melanoma", "en": "Melanoma"},
    "乳腺癌": {"id": "breast_cancer", "en": "Breast Cancer"},
    "宫颈癌": {"id": "cervical_cancer", "en": "Cervical Cancer"},
    "卵巢癌": {"id": "ovarian_cancer", "en": "Ovarian Cancer"},
    "子宫肌瘤": {"id": "uterine_fibroids", "en": "Uterine Fibroids"},
    "男性乳腺癌": {"id": "male_breast_cancer", "en": "Male Breast Cancer"},
    "前列腺癌": {"id": "prostate_cancer", "en": "Prostate Cancer"},
    "睾丸癌": {"id": "testicular_cancer", "en": "Testicular Cancer"},
}

ORDERED_CANCER_NAMES = [
    "肺癌", "胰腺癌", "结直肠癌", "胃癌", "食管癌", "肝癌", "肾癌", "膀胱癌",
    "甲状腺癌", "喉癌", "口腔癌", "慢性淋巴细胞白血病", "淋巴瘤", "多发性骨髓瘤",
    "基底细胞癌", "神经胶质瘤", "鼻咽癌", "黑色素瘤",
    "乳腺癌", "宫颈癌", "卵巢癌", "子宫肌瘤",
    "男性乳腺癌", "前列腺癌", "睾丸癌",
]

SECTION_HEADERS = {
    "病因": "etiology",
    "症状": "symptoms",
    "诊断": "diagnosis",
    "预防": "prevention",
    "科学依据": "scientific_basis",
    "参考文献": "references",
    "局限性": "limitations",
}

# Defects present in the source PDFs themselves, verified against raw_data/*.pdf.
# Left verbatim on purpose: the true page range cannot be established from the source.
KNOWN_SOURCE_DEFECTS = {
    "6. 贺媛,曾强,张玉梅,等. 子宫肌瘤的流行病学危险因素探讨. 中国生育健康杂志 4, 316318(2012).",
}

LIVER_HEPATITIS_TABLE_ZH = (
    "\n\n病毒性肝炎的传播途径和注意事项：\n"
    "• 甲肝、戊肝：一般容易通过“粪口传播”，还有水和食物，特别是水生贝类，往往是甲肝爆发的主要接触途径。若有甲肝、戊肝患者，需要采取分餐，粪便消毒等。\n"
    "• 乙肝：主要通过输血、性交、母婴、拔牙、吸毒等传播，而接吻、用餐、握手、飞沫不会传染。感染者≠携带者，携带者≠病人。\n"
    "• 丙肝：主要通过吸毒、母婴、性交、未经消毒的医疗器械或美容器械、共用剃须刀等传播，用餐、拥抱、握手等不传播。丙肝是可治愈的。\n"
    "• 丁肝：主要通过输血和母婴等传播，与乙型肝炎的传播方式相似。丁肝并不单独存在，它只存在于乙肝或丙肝的基础上。"
)


def read_xlsx_sheets(path: Path) -> dict[str, list[list[str]]]:
    ns = {
        "m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
        "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    }
    with zipfile.ZipFile(path) as z:
        sst: list[str] = []
        if "xl/sharedStrings.xml" in z.namelist():
            root = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in root.findall("m:si", ns):
                sst.append(
                    "".join(
                        t.text or ""
                        for t in si.iter("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t")
                    )
                )
        wb = ET.fromstring(z.read("xl/workbook.xml"))
        rels = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        rel_map = {r.attrib["Id"]: r.attrib["Target"] for r in rels}
        sheets: dict[str, list[list[str]]] = {}
        for sh in wb.findall(".//m:sheet", ns):
            name = sh.attrib["name"]
            rid = sh.attrib["{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"]
            sroot = ET.fromstring(z.read("xl/" + rel_map[rid].lstrip("/")))
            rows: list[list[str]] = []
            for row in sroot.findall(".//m:sheetData/m:row", ns):
                vals: list[str] = []
                for c in row.findall("m:c", ns):
                    t = c.attrib.get("t")
                    v = c.find("m:v", ns)
                    is_elem = c.find("m:is", ns)
                    if t == "s" and v is not None and v.text is not None:
                        vals.append(sst[int(v.text)])
                    elif t == "inlineStr" and is_elem is not None:
                        vals.append(
                            "".join(
                                x.text or ""
                                for x in is_elem.iter(
                                    "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t"
                                )
                            )
                        )
                    elif v is not None and v.text is not None:
                        vals.append(v.text)
                    else:
                        vals.append("")
                rows.append(vals)
            sheets[name] = rows
        return sheets


def clean_pdf_chars(text: str) -> str:
    text = text.replace("\u2edb", "风").replace("\u2edd", "食")
    out: list[str] = []
    for ch in text:
        o = ord(ch)
        if 0x2F00 <= o <= 0x2FDF:
            out.append(unicodedata.normalize("NFKC", ch))
        else:
            out.append(ch)
    cleaned = "".join(out)
    # Restore soft-hyphens dropped during PDF line wrapping
    cleaned = cleaned.replace("α-L岩藻甘酶", "α-L-岩藻甘酶")
    cleaned = cleaned.replace("singlenucleotide", "single-nucleotide")
    cleaned = cleaned.replace("metaanalysis", "meta-analysis")
    cleaned = cleaned.replace("314倍", "3-14倍")
    cleaned = cleaned.replace('"风高险"', '"高风险"')
    # PDF kerning artefacts: stray spaces between CJK and Latin/digits ("X 线", "50 岁的人群").
    # Only CJK<->Latin boundaries are touched, so "BioBank Japan" / "Nat. Genet." keep their spaces.
    # Full-width semicolon mis-used as a colon before an enumeration (source typo)
    cleaned = cleaned.replace("主要检查手段包括；", "主要检查手段包括：")
    return cleaned


# Lookaround (non-consuming) so chained mixes like "鉴定的 3 个" are fully joined.
# Prose only — applied in format_section_paragraphs, never to references/citations.
CJK_LATIN_SPACE = re.compile(
    r"(?<=[一-鿿])[ \t]+(?=[A-Za-z0-9%])|(?<=[A-Za-z0-9%])[ \t]+(?=[一-鿿])"
)


def normalize_reference(ref: str) -> str:
    """Academic citation shape: "1.Hu" / "1、" -> "1. "; repair broken page ranges."""
    ref = re.sub(r"^(\d+)、", r"\1.", ref)
    ref = re.sub(r"^(\d+)\.(?=\S)", r"\1. ", ref)
    # "81– 111" (page range split across a line) -> "81–111"
    ref = re.sub(r"(\d)\s*[–-]\s+(\d)", r"\1–\2", ref)
    # Source typesetting runs a CJK journal title into its volume: "疾病监测38, 1000-1006".
    # A volume is always followed by ", pages", so this cannot match a title-internal digit.
    ref = re.sub(r"([一-鿿])(\d+,)", r"\1 \2", ref)
    # "中国乳腺癌患者生活方式指南2017." — a guideline cited by its year, always before ". "
    ref = re.sub(r"([一-鿿])(\d{4}\.)", r"\1 \2", ref)
    return re.sub(r"\s{2,}", " ", ref).strip()


def is_cjk_char(ch: str) -> bool:
    o = ord(ch)
    return (0x4E00 <= o <= 0x9FFF) or ch in "，。、；：！？（）【】《》“”‘’—…"


def smart_join_two(prev: str, nxt: str) -> str:
    if not prev:
        return nxt
    if not nxt:
        return prev
    if prev.endswith("-"):
        return prev + nxt
    if is_cjk_char(prev[-1]) or is_cjk_char(nxt[0]):
        return prev + nxt
    return prev + " " + nxt


def is_new_block_line(line: str, prev_line: str | None) -> bool:
    if prev_line is None or prev_line == "":
        return True
    # Numbered or bulleted list items always start a new block
    if re.match(r"^(\d+[.、)）]|\(\d+\)|[①②③④⑤⑥⑦⑧⑨⑩]|注[:：])", line):
        return True
    # Previous line ended a sentence / header
    if prev_line[-1] in "。！？：:":
        return True
    # Previous line was a numbered/short section heading without trailing sentence punctuation
    if re.match(r"^(\d+[.、)）]|\(\d+\))", prev_line) and not any(p in prev_line for p in "。；"):
        return True
    if len(prev_line) <= 36 and not any(p in prev_line for p in "。；"):
        return True
    # Short subheading about to start
    if len(line) <= 22 and not any(p in line for p in "，。；") and prev_line[-1] in "。；":
        return True
    return False


def format_section_paragraphs(lines: list[str]) -> str:
    blocks: list[str] = []
    prev_raw: str | None = None
    for raw in lines:
        # PDF kerning artefact: stray space at a CJK<->Latin boundary ("X 线", "鉴定的 3 个")
        s = CJK_LATIN_SPACE.sub("", re.sub(r"\s+", " ", raw.strip()))
        if not s:
            prev_raw = ""
            continue
        if is_new_block_line(s, prev_raw):
            blocks.append(s)
        else:
            blocks[-1] = smart_join_two(blocks[-1], s)
        prev_raw = s
    # Deduplicate consecutive identical blocks (e.g. '无法站立排尿。' in prostate cancer)
    deduped: list[str] = []
    for b in blocks:
        if deduped and b == deduped[-1]:
            continue
        deduped.append(b)
    return "\n\n".join(deduped).strip()


def join_citation_lines(prev: str, nxt: str) -> str:
    """Re-join a wrapped citation line. A space is kept only where it belongs in the source:
    between a CJK journal title and its volume ("中华外科杂志\\n58, 561" -> "...杂志 58, 561"),
    or between two Latin tokens. A CJK word split by wrapping ("中华外科杂\\n志") stays tight."""
    if not prev:
        return nxt
    a, b = prev[-1], nxt[0]
    if is_cjk_char(a) and is_cjk_char(b):
        return prev + nxt
    if is_cjk_char(a) or is_cjk_char(b):
        return f"{prev} {nxt}" if b.isdigit() or a.isdigit() or (a.isascii() and a.isalnum()) or (b.isascii() and b.isalnum()) else prev + nxt
    return f"{prev} {nxt}"


def parse_numbered_items(lines: list[str], *, keep_spacing: bool = False) -> list[str]:
    """keep_spacing: for citations — wrapped lines re-join per join_citation_lines, whereas
    prose re-joins tight ("X\\n线" -> "X线")."""
    items: list[str] = []
    for raw in lines:
        s = re.sub(r"\s+", " ", raw.strip())
        if not s:
            continue
        if re.match(r"^\d+[、.]", s):
            items.append(s)
        elif items:
            items[-1] = join_citation_lines(items[-1], s) if keep_spacing else smart_join_two(items[-1], s)
    return items


def extract_pdf_data(pdf_path: Path) -> tuple[dict[str, list[str]], dict[str, dict]]:
    raw = subprocess.check_output(
        ["/opt/homebrew/bin/pdftotext", str(pdf_path), "-"],
        stderr=subprocess.DEVNULL,
    ).decode("utf-8", errors="replace")
    raw = clean_pdf_chars(raw)
    pages = raw.split("\x0c")

    # Parse Page 3 reading guide (0-indexed page 2)
    p3_lines = [l.strip() for l in pages[2].splitlines() if l.strip()]
    idx_notes = p3_lines.index("检测说明")
    idx_limits = p3_lines.index("检测局限性")
    reading_guide = {
        "detectionNotes": parse_numbered_items(p3_lines[idx_notes + 1 : idx_limits]),
        "limitations": parse_numbered_items(p3_lines[idx_limits + 1 :]),
    }

    # Find chapter boundaries
    starts: list[tuple[int, str]] = []
    end_page = len(pages)
    for idx, p in enumerate(pages):
        lines = [l.strip() for l in p.splitlines() if l.strip()]
        if lines and "易感风险基因检测" in lines[0] and len(lines) > 1 and lines[1].endswith("易感风险"):
            starts.append((idx, lines[1][:-4]))
        elif lines and lines[0] == "附录":
            end_page = idx
            break

    chapters: dict[str, dict] = {}
    for i, (st, cname) in enumerate(starts):
        ed = starts[i + 1][0] if i + 1 < len(starts) else end_page
        cleaned_pages: list[str] = []
        for p in pages[st:ed]:
            plines = [l.rstrip() for l in p.splitlines()]
            while plines and not plines[-1].strip():
                plines.pop()
            if plines and re.fullmatch(r"\d{1,3}", plines[-1].strip()):
                plines.pop()
            cleaned_pages.append("\n".join(plines))
        full_lines = "\n".join(cleaned_pages).splitlines()

        # Overview: between '<cname>易感风险' and '检测结果'
        idx_title = next(j for j, l in enumerate(full_lines) if l.strip() == f"{cname}易感风险")
        idx_res = next(j for j, l in enumerate(full_lines) if l.strip() == "检测结果")
        overview = format_section_paragraphs(full_lines[idx_title + 1 : idx_res])

        # Dynamic section slicing
        sec_positions: list[tuple[int, str]] = []
        for j, l in enumerate(full_lines):
            key = SECTION_HEADERS.get(l.strip())
            if key:
                sec_positions.append((j, key))

        sections: dict[str, list[str]] = {}
        for k, (pos, skey) in enumerate(sec_positions):
            next_pos = sec_positions[k + 1][0] if k + 1 < len(sec_positions) else len(full_lines)
            sections[skey] = full_lines[pos + 1 : next_pos]

        prevention_text = format_section_paragraphs(sections["prevention"])
        if cname == "肝癌":
            prevention_text += LIVER_HEPATITIS_TABLE_ZH

        chapters[cname] = {
            "overview": overview,
            "etiology": format_section_paragraphs(sections["etiology"]),
            "symptoms": format_section_paragraphs(sections["symptoms"]),
            "diagnosis": format_section_paragraphs(sections["diagnosis"]),
            "prevention": prevention_text,
            "scientific_basis": format_section_paragraphs(sections["scientific_basis"]),
            "references": [
                normalize_reference(r) for r in parse_numbered_items(sections["references"], keep_spacing=True)
            ],
            "limitations": parse_numbered_items(sections["limitations"]),
        }

    return reading_guide, chapters


def build_knowledge_bases() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sheets = read_xlsx_sheets(XLSX_PATH)

    overview_rows = sheets["肿瘤病种与基因总览"][1:]
    male_rows = sheets["男性21种肿瘤位点明细"][1:]
    female_rows = sheets["女性22种肿瘤位点明细"][1:]

    # Map applicable sex from overview sheet
    sex_by_cancer: dict[str, str] = {}
    counts_by_cancer: dict[str, tuple[int, int]] = {}
    for r in overview_rows:
        cname = r[1].strip()
        if cname == "合计 / 病种统计":
            continue
        sex_label = r[2].strip()
        m_cnt = int(r[3]) if r[3].strip().isdigit() else 0
        f_cnt = int(r[4]) if r[4].strip().isdigit() else 0
        if cname == "乳腺癌 / 男性乳腺癌":
            sex_by_cancer["乳腺癌"] = "female"
            sex_by_cancer["男性乳腺癌"] = "male"
            counts_by_cancer["乳腺癌"] = (0, f_cnt)
            counts_by_cancer["男性乳腺癌"] = (m_cnt, 0)
        elif "男女共有" in sex_label:
            sex_by_cancer[cname] = "both"
            counts_by_cancer[cname] = (m_cnt, f_cnt)
        elif "男性" in sex_label:
            sex_by_cancer[cname] = "male"
            counts_by_cancer[cname] = (m_cnt, 0)
        elif "女性" in sex_label:
            sex_by_cancer[cname] = "female"
            counts_by_cancer[cname] = (0, f_cnt)

    # Parse PDFs
    reading_guide_zh, female_chapters = extract_pdf_data(FEMALE_PDF_PATH)
    _, male_chapters = extract_pdf_data(MALE_PDF_PATH)
    all_chapters = {**female_chapters}
    for k, v in male_chapters.items():
        if k not in all_chapters:
            all_chapters[k] = v

    # Parse Excel locus-cancer associations
    assoc_map: dict[tuple[str, str], dict] = {}
    cancer_rsid_order: dict[str, list[str]] = defaultdict(list)

    def ingest_rows(rows: list[list[str]], report_sex: str) -> None:
        for r in rows:
            if len(r) < 7:
                continue
            cname = r[1].strip()
            loc = r[2].strip()
            gene = r[3].strip()
            rsid = r[4].strip()
            ref = r[6].strip()
            cid = CANCER_META[cname]["id"]
            key = (rsid.lower(), cid)
            if rsid not in cancer_rsid_order[cid]:
                cancer_rsid_order[cid].append(rsid)
            if key not in assoc_map:
                assoc_map[key] = {
                    "rsid": rsid,
                    "cancerId": cid,
                    "cancerNameZh": cname,
                    "gene": gene,
                    "referenceGenotype": ref,
                    "applicableSex": sex_by_cancer[cname],
                    "maleSourceLocation": loc if report_sex == "male" else None,
                    "femaleSourceLocation": loc if report_sex == "female" else None,
                }
            else:
                if report_sex == "male":
                    assoc_map[key]["maleSourceLocation"] = loc
                else:
                    assoc_map[key]["femaleSourceLocation"] = loc

    ingest_rows(male_rows, "male")
    ingest_rows(female_rows, "female")

    # Build Chinese knowledge base
    cancers_zh: dict[str, dict] = {}
    for cname in ORDERED_CANCER_NAMES:
        meta = CANCER_META[cname]
        cid = meta["id"]
        ch = all_chapters[cname]
        m_cnt, f_cnt = counts_by_cancer[cname]
        cancers_zh[cid] = {
            "id": cid,
            "name": cname,
            "nameZh": cname,
            "nameEn": meta["en"],
            "applicableSex": sex_by_cancer[cname],
            "maleLociCount": m_cnt,
            "femaleLociCount": f_cnt,
            "overview": ch["overview"],
            "etiology": ch["etiology"],
            "symptoms": ch["symptoms"],
            "diagnosis": ch["diagnosis"],
            "prevention": ch["prevention"],
            "scientific_basis": ch["scientific_basis"],
            "references": ch["references"],
            "limitations": ch["limitations"],
            "rsids": cancer_rsid_order[cid],
        }

    loci_zh: dict[str, dict] = {}
    genes_zh: dict[str, dict] = {}

    loci_grouped: dict[str, list[dict]] = defaultdict(list)
    for (_, _), entry in assoc_map.items():
        loci_grouped[entry["rsid"].lower()].append(entry)

    for rsid_lower, entries in sorted(loci_grouped.items()):
        canonical_rsid = entries[0]["rsid"]
        # Sort associations according to ORDERED_CANCER_NAMES
        order_idx = {CANCER_META[n]["id"]: idx for idx, n in enumerate(ORDERED_CANCER_NAMES)}
        entries.sort(key=lambda e: order_idx.get(e["cancerId"], 999))

        assoc_list_zh = []
        unique_genes: list[str] = []
        sexes = set()
        for e in entries:
            if e["gene"] not in unique_genes:
                unique_genes.append(e["gene"])
            sexes.add(e["applicableSex"])
            m_loc = e["maleSourceLocation"]
            f_loc = e["femaleSourceLocation"]
            if m_loc and f_loc:
                presence = "both"
                src_loc = m_loc if m_loc == f_loc else f"男性:{m_loc} / 女性:{f_loc}"
            elif m_loc:
                presence = "male"
                src_loc = m_loc
            else:
                presence = "female"
                src_loc = f_loc or ""

            assoc_item = {
                "cancerId": e["cancerId"],
                "cancerName": e["cancerNameZh"],
                "gene": e["gene"],
                "referenceGenotype": e["referenceGenotype"],
                "sourceLocation": src_loc,
                "applicableSex": e["applicableSex"],
                "reportPresence": presence,
            }
            if m_loc:
                assoc_item["maleSourceLocation"] = m_loc
            if f_loc:
                assoc_item["femaleSourceLocation"] = f_loc
            assoc_list_zh.append(assoc_item)

            # Gene index (skip Intergenic as a specific gene search key? Keep Intergenic searchable or include all?
            # Include all gene names except Intergenic in gene index? Actually keeping Intergenic or excluding?
            # Wait: let's include all non-Intergenic genes, and also allow Intergenic if someone searches it, or better keep all!)
            g_key = e["gene"].lower()
            if g_key not in genes_zh:
                genes_zh[g_key] = {"gene": e["gene"], "rsids": [], "cancerIds": []}
            if canonical_rsid not in genes_zh[g_key]["rsids"]:
                genes_zh[g_key]["rsids"].append(canonical_rsid)
            if e["cancerId"] not in genes_zh[g_key]["cancerIds"]:
                genes_zh[g_key]["cancerIds"].append(e["cancerId"])

        if "both" in sexes or ("male" in sexes and "female" in sexes):
            locus_sex = "both"
        else:
            locus_sex = next(iter(sexes))

        loci_zh[rsid_lower] = {
            "rsid": canonical_rsid,
            "genes": unique_genes,
            "applicableSex": locus_sex,
            "associations": assoc_list_zh,
        }

    multi_cancer_count = sum(1 for v in loci_zh.values() if len(v["associations"]) > 1)
    kb_zh = {
        "lang": "zh",
        "meta": {
            "version": "1.0.0",
            "totalCancers": len(cancers_zh),
            "totalUniqueRsids": len(loci_zh),
            "totalAssociations": len(assoc_map),
            "multiCancerRsids": multi_cancer_count,
            "sourceFiles": [
                XLSX_PATH.name,
                FEMALE_PDF_PATH.name,
                MALE_PDF_PATH.name,
            ],
        },
        "readingGuide": {
            "detectionNotes": reading_guide_zh["detectionNotes"],
            "limitations": reading_guide_zh["limitations"],
            "riskLegend": {
                "increased": "↑ 代表该位点会增加患病风险",
                "normal": "— 代表该位点风险正常",
                "decreased": "↓ 代表该位点会降低患病风险",
            },
        },
        "cancers": cancers_zh,
        "loci": loci_zh,
        "genes": genes_zh,
    }

    zh_out = OUT_DIR / "knowledge_zh.json"
    zh_out.write_text(json.dumps(kb_zh, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[ZH] Wrote {zh_out}")
    validate_kb(kb_zh, is_en=False, kb_ref=kb_zh)

    # Try building EN knowledge base if translation modules are present
    try:
        from translations_en_part1 import EN_COMMON, EN_CANCERS_PART1
        from translations_en_part2 import EN_CANCERS_PART2
        from translations_en_part3 import EN_CANCERS_PART3
    except ImportError as exc:
        print(f"[INFO] English translation modules not complete yet ({exc}); skipping EN build.")
        return

    en_cancers_tr = {**EN_CANCERS_PART1, **EN_CANCERS_PART2, **EN_CANCERS_PART3}
    loc_en_map = {
        "正文主表": "Main Report Table",
        "附录列表": "Appendix Locus List",
    }

    cancers_en: dict[str, dict] = {}
    for cid, cdata in cancers_zh.items():
        tr = en_cancers_tr[cid]
        cancers_en[cid] = {
            **cdata,
            "name": cdata["nameEn"],
            "overview": tr["overview"],
            "etiology": tr["etiology"],
            "symptoms": tr["symptoms"],
            "diagnosis": tr["diagnosis"],
            "prevention": tr["prevention"],
            "scientific_basis": tr["scientific_basis"],
            "references": cdata["references"],  # keep references verbatim
            "limitations": EN_COMMON["chapterLimitations"],
        }

    loci_en: dict[str, dict] = {}
    for rsid_lower, ldata in loci_zh.items():
        assoc_en = []
        for a in ldata["associations"]:
            m_loc = loc_en_map.get(a.get("maleSourceLocation", ""), a.get("maleSourceLocation", ""))
            f_loc = loc_en_map.get(a.get("femaleSourceLocation", ""), a.get("femaleSourceLocation", ""))
            if m_loc and f_loc:
                src_loc = m_loc if m_loc == f_loc else f"Male: {m_loc} / Female: {f_loc}"
            else:
                src_loc = m_loc or f_loc
            item = {
                **a,
                "cancerName": cancers_en[a["cancerId"]]["name"],
                "sourceLocation": src_loc,
            }
            if m_loc:
                item["maleSourceLocation"] = m_loc
            if f_loc:
                item["femaleSourceLocation"] = f_loc
            assoc_en.append(item)
        loci_en[rsid_lower] = {**ldata, "associations": assoc_en}

    kb_en = {
        "lang": "en",
        "meta": kb_zh["meta"],
        "readingGuide": EN_COMMON["readingGuide"],
        "cancers": cancers_en,
        "loci": loci_en,
        "genes": genes_zh,
    }
    en_out = OUT_DIR / "knowledge_en.json"
    en_out.write_text(json.dumps(kb_en, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[EN] Wrote {en_out}")
    validate_kb(kb_en, is_en=True, kb_ref=kb_zh)


def validate_kb(kb: dict, is_en: bool, kb_ref: dict) -> None:
    """kb_ref: the ZH build, used to prove the EN build mirrors it locus-for-locus."""
    cancers = kb["cancers"]
    loci = kb["loci"]
    assert len(cancers) == 25, f"Expected 25 cancers, got {len(cancers)}"
    req_fields = ["overview", "etiology", "symptoms", "diagnosis", "prevention", "scientific_basis"]
    for cid, c in cancers.items():
        for f in req_fields:
            assert c[f] and len(c[f].strip()) > 20, f"Empty/short {f} for {cid}"
        assert len(c["references"]) > 0, f"No references for {cid}"
        assert len(c["limitations"]) == 7, f"Expected 7 limitations for {cid}, got {len(c['limitations'])}"
        assert len(c["rsids"]) > 0, f"No rsids for {cid}"
        for rsid in c["rsids"]:
            assert rsid.lower() in loci, f"Missing locus {rsid} from loci map"

    for rsid_lower, l in loci.items():
        assert len(l["associations"]) >= 1
        for a in l["associations"]:
            assert a["cancerId"] in cancers

    # Check for Kangxi radicals
    serialized = json.dumps(kb, ensure_ascii=False)
    radicals = re.findall(r"[\u2e80-\u2fdf\uf900-\ufaff\ufffd]", serialized)
    assert not radicals, f"Found uncleaned radical/replacement chars: {set(radicals)}"

    # PDF extraction artefacts must not survive the cleaning pass
    assert "\u98ce\u9ad8\u9669" not in serialized, "OCR typo \u98ce\u9ad8\u9669 survived"
    assert "\u75c5\u79cd\u6613\u611f\u98ce\u9669\u57fa\u56e0\u68c0\u6d4b" not in serialized, "page header residue survived"
    assert not re.search(r"(?m)^\d{1,3}$", serialized), "isolated page number survived"
    for c in cancers.values():
        for f in req_fields:
            assert not CJK_LATIN_SPACE.search(c[f]), f"CJK/Latin stray space in {c['id']}.{f}"
        for ref in c["references"]:
            assert re.match(r"^\d+\. \S", ref), f"Bad reference numbering in {c['id']}: {ref[:30]}"
        # Citations keep the source spacing: "中华肿瘤杂志 41, 19-28" must not become "杂志41".
        # "第9版" (edition) is legitimately unspaced in the source and is exempt.
        for ref in c["references"]:
            if ref in KNOWN_SOURCE_DEFECTS:
                continue
            body = re.sub(r"^\d+\. ", "", ref).replace("第", "第 ")
            assert not re.search(r"[一-鿿]\d", body), f"Citation spacing damaged in {c['id']}: {ref}"

    # EN must mirror ZH structurally: same loci, same verbatim references
    if is_en:
        for rsid_lower, l in loci.items():
            assert l["rsid"] == kb_ref["loci"][rsid_lower]["rsid"], f"EN locus {rsid_lower} missing"
            assert [a["cancerId"] for a in l["associations"]] == [
                a["cancerId"] for a in kb_ref["loci"][rsid_lower]["associations"]
            ], f"EN associations differ for {rsid_lower}"
        for cid, c in cancers.items():
            assert c["references"] == kb_ref["cancers"][cid]["references"], f"EN references differ for {cid}"
            assert c["rsids"] == kb_ref["cancers"][cid]["rsids"], f"EN rsids differ for {cid}"

    print(
        f"[VERIFIED {'EN' if is_en else 'ZH'}] "
        f"cancers={len(cancers)}, unique_rsids={len(loci)}, "
        f"associations={kb['meta']['totalAssociations']}, "
        f"multi_cancer_rsids={kb['meta']['multiCancerRsids']}, "
        f"genes={len(kb['genes'])}"
    )


def self_check() -> None:
    """Runnable checks for the cleaning rules. Run: python3 scripts/build_db.py --selfcheck"""
    # Prose: stray CJK<->Latin spaces are removed, including chained mixes.
    assert CJK_LATIN_SPACE.sub("", "X 线胸片、PET 等方法") == "X线胸片、PET等方法"
    assert CJK_LATIN_SPACE.sub("", "鉴定的 3 个新的位点") == "鉴定的3个新的位点"
    # …but Latin<->Latin spacing is never touched.
    assert CJK_LATIN_SPACE.sub("", "BioBank Japan Nat. Genet.") == "BioBank Japan Nat. Genet."

    # Citations keep the source spacing between a journal title and its volume …
    assert join_citation_lines("中华外科杂志", "58, 561–585 (2020).") == "中华外科杂志 58, 561–585 (2020)."
    # …while a CJK word split by wrapping is rejoined tight.
    assert join_citation_lines("中华外科杂", "志 55, 81-85 (2017).") == "中华外科杂志 55, 81-85 (2017)."
    assert join_citation_lines("Nat. Genet. 43,", "792–6 (2011).") == "Nat. Genet. 43, 792–6 (2011)."

    # Citation numbering and repairs.
    assert normalize_reference("1.Hu, Z. et al.") == "1. Hu, Z. et al."
    assert normalize_reference("3、郑荣寿. 2015年.") == "3. 郑荣寿. 2015年."
    assert normalize_reference("5. 中国肿瘤 30, 81– 111 (2021).") == "5. 中国肿瘤 30, 81–111 (2021)."
    assert normalize_reference("2.崔静. 疾病监测38, 1000-1006 (2023).") == "2. 崔静. 疾病监测 38, 1000-1006 (2023)."
    # An edition marker inside a title is not a volume and must stay as-is.
    assert normalize_reference("4. 内科学(第9版).") == "4. 内科学(第9版)."
    print("[SELFCHECK OK] cleaning rules behave as specified")


if __name__ == "__main__":
    import sys

    if "--selfcheck" in sys.argv[1:]:
        self_check()
    else:
        build_knowledge_bases()

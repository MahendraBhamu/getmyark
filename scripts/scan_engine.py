#!/usr/bin/env python3
"""
Free local scanner for MyArk.

No paid APIs. Stages:
  1. Fetch HTML or PDF (stdlib only, including FlateDecode streams)
  2. Extract a deadline only when it sits next to a deadline phrase
  3. Read class ranges, including Roman numerals used on Indian circulars
  4. Reject pages that are not for school students
  5. Score what remains with an explainable reason list
  6. Re-check official links already in the catalog

A date, fee, or prize is left blank when the page does not state it.
"""

from __future__ import annotations

import io
import logging
import re
import zlib
from datetime import datetime, timezone
from html.parser import HTMLParser

try:
    from bs4 import BeautifulSoup
    _HAS_BS4 = True
except Exception:
    _HAS_BS4 = False

try:
    import pymupdf
    pymupdf.TOOLS.mupdf_display_errors(False)
    pymupdf.TOOLS.mupdf_display_warnings(False)
    _HAS_PYMUPDF = True
except Exception:
    _HAS_PYMUPDF = False

try:
    from pypdf import PdfReader
    logging.getLogger("pypdf").setLevel(logging.ERROR)
    _HAS_PYPDF = True
except Exception:
    _HAS_PYPDF = False

MONTHS = {
    "jan": 1, "january": 1, "feb": 2, "february": 2, "mar": 3, "march": 3,
    "apr": 4, "april": 4, "may": 5, "jun": 6, "june": 6, "jul": 7, "july": 7,
    "aug": 8, "august": 8, "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10, "nov": 11, "november": 11, "dec": 12, "december": 12,
}
MONTH_NAME = {
    1: "January", 2: "February", 3: "March", 4: "April", 5: "May", 6: "June",
    7: "July", 8: "August", 9: "September", 10: "October", 11: "November", 12: "December",
}
ROMAN = {
    "i": 1, "ii": 2, "iii": 3, "iv": 4, "v": 5, "vi": 6,
    "vii": 7, "viii": 8, "ix": 9, "x": 10, "xi": 11, "xii": 12,
}

OPPORTUNITY_WORDS = (
    "olympiad", "scholarship", "fellowship", "stipend", "competition", "contest",
    "hackathon", "challenge", "quiz", "science fair", "exhibition", "inspire",
    "manak", "nmms", "yasasvi", "debate", "mun", "essay", "kala utsav",
    "talent search", "hackathon", "coding", "robotics", "yuvika",
)

# Adult, staff, or procurement pages. These are not a child's opportunity.
HARD_REJECT = (
    "recruitment", "vacancy", "walk-in interview", "tender", "quotation",
    "corrigendum", "pension", "superannuation", "appointment of",
    "faculty position", "professor", "phd admission", "ph.d",
    "teacher eligibility", "ctet", "uptet", "b.ed", "d.el.ed", "deled",
    "staff selection", "sarkari naukri",
)

DEADLINE_CUES = re.compile(
    r"(?:last\s+date(?:\s+(?:of|for)\s+(?:application|registration|submission|receipt))?|"
    r"closing\s+(?:date|on)|deadline|apply\s+(?:by|on\s+or\s+before)|"
    r"submit\s+(?:by|before|on\s+or\s+before)|"
    r"registration\s+(?:closes|ends|till|open\s+till)|"
    r"extended\s+(?:up\s*to|upto|till)|valid\s+till|due\s+date|ends\s+on)",
    re.IGNORECASE,
)

DATE_TEXT = re.compile(
    r"\b(\d{1,2})(?:st|nd|rd|th)?\s+"
    r"(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|"
    r"Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
    r"\s*,?\s*(20\d{2})\b",
    re.IGNORECASE,
)
DATE_TEXT_REV = re.compile(
    r"\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|"
    r"Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
    r"\s+(\d{1,2})(?:st|nd|rd|th)?\s*,?\s*(20\d{2})\b",
    re.IGNORECASE,
)
DATE_ISO = re.compile(r"\b(20\d{2})-([01]?\d)-([0-3]?\d)\b")
DATE_NUMERIC = re.compile(r"\b([0-3]?\d)[./-]([01]?\d)[./-](20\d{2})\b")


class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self._skip = 0
        self._chunks = []

    def handle_starttag(self, tag, attrs):
        if tag.lower() in ("script", "style", "noscript"):
            self._skip += 1

    def handle_endtag(self, tag):
        if tag.lower() in ("script", "style", "noscript") and self._skip:
            self._skip -= 1

    def handle_data(self, data):
        if self._skip:
            return
        piece = data.strip()
        if piece:
            self._chunks.append(piece)

    def text(self):
        return re.sub(r"\s+", " ", " ".join(self._chunks))


def html_to_text(raw):
    if not raw:
        return ""
    if _HAS_BS4:
        try:
            soup = BeautifulSoup(raw, "html.parser")
            for tag in soup(["script", "style", "noscript", "svg"]):
                tag.decompose()
            text = soup.get_text(" ", strip=True)
            return re.sub(r"\s+", " ", text)
        except Exception:
            pass
    parser = TextExtractor()
    try:
        parser.feed(raw)
    except Exception:
        return re.sub(r"<[^>]+>", " ", raw)
    return parser.text()


def _pdf_literals(blob):
    parts = []
    if not blob:
        return parts
    for match in re.finditer(rb"\((?:\\.|[^\\)]){4,200}\)", blob):
        raw = match.group(0)[1:-1]
        raw = raw.replace(b"\\n", b" ").replace(b"\\r", b" ").replace(b"\\t", b" ")
        raw = re.sub(rb"\\[0-7]{1,3}", b" ", raw)
        raw = raw.replace(b"\\(", b"(").replace(b"\\)", b")").replace(b"\\\\", b"\\")
        try:
            text = raw.decode("latin-1", errors="ignore")
        except Exception:
            continue
        letters = sum(ch.isalpha() for ch in text)
        if letters >= 4 and letters / max(len(text), 1) > 0.4:
            parts.append(text)
    return parts


def pdf_to_text(data):
    if not data:
        return ""
    if not data.lstrip().startswith(b"%PDF"):
        return ""
    # 1) PyMuPDF (handles CID fonts, compressed object streams, tables cleanly)
    if _HAS_PYMUPDF:
        try:
            parts = []
            with pymupdf.open(stream=data, filetype="pdf") as doc:
                for page in doc[:12]:
                    txt = page.get_text("text") or ""
                    if txt.strip():
                        parts.append(txt)
                    if sum(len(p) for p in parts) >= 18000:
                        break
            joined = re.sub(r"\s+", " ", " ".join(parts)).strip()
            if len(joined) >= 40:
                return joined[:15000]
        except Exception:
            pass

    # 2) pypdf fallback
    if _HAS_PYPDF:
        try:
            reader = PdfReader(io.BytesIO(data))
            parts = []
            for page in reader.pages[:12]:
                txt = page.extract_text() or ""
                if txt.strip():
                    parts.append(txt)
                if sum(len(p) for p in parts) >= 18000:
                    break
            joined = re.sub(r"\s+", " ", " ".join(parts)).strip()
            if len(joined) >= 40:
                return joined[:15000]
        except Exception:
            pass

    # 3) Zero-dependency zlib stream literal fallback
    chunks = []
    for match in re.finditer(rb"stream\r?\n(.*?)\r?\n?endstream", data, re.S):
        raw = match.group(1).strip(b"\r\n")
        decoded = None
        for attempt in (raw,):
            try:
                decoded = zlib.decompress(attempt)
                break
            except Exception:
                try:
                    decoded = zlib.decompress(attempt, -15)
                    break
                except Exception:
                    decoded = None
        chunks.extend(_pdf_literals(decoded or raw))
    chunks.extend(_pdf_literals(data[:600000]))
    return re.sub(r"\s+", " ", " ".join(chunks))[:15000]


def fetch_document(url, timeout=8, prefer_playwright=False):
    """Fetch one official page. Returns text, HTTP status, and a link status."""
    try:
        from fetch_client import fetch_page
    except ImportError:
        from scripts.fetch_client import fetch_page  # type: ignore

    page = fetch_page(url, prefer_playwright=prefer_playwright, timeout=timeout)
    if not page.get("ok"):
        return {
            "ok": False,
            "httpStatus": page.get("httpStatus") or 0,
            "finalUrl": page.get("finalUrl") or url,
            "text": "",
            "linkStatus": page.get("linkStatus") or "unreachable",
            "error": page.get("error") or "",
            "via": page.get("via"),
        }

    if page.get("isPdf"):
        text = pdf_to_text(page.get("data") or b"")
    else:
        text = html_to_text(page.get("html") or "")
    return {
        "ok": True,
        "httpStatus": page.get("httpStatus") or 200,
        "finalUrl": page.get("finalUrl") or url,
        "text": text[:15000],
        "linkStatus": "ok",
        "error": "",
        "via": page.get("via"),
    }


def _format_date(year, month, day):
    try:
        datetime(year, month, day)
    except ValueError:
        return None
    return f"{day} {MONTH_NAME[month]} {year}"


def _date_from_match(kind, match):
    if kind == "dmy_text":
        day, month_name, year = int(match.group(1)), match.group(2).lower()[:3], int(match.group(3))
        if month_name == "sep":
            month = 9
        else:
            month = MONTHS.get(month_name) or MONTHS.get(match.group(2).lower())
        if not month:
            return None
        return _format_date(year, month, day)
    if kind == "mdy_text":
        month_name, day, year = match.group(1).lower()[:3], int(match.group(2)), int(match.group(3))
        month = MONTHS.get(month_name) or MONTHS.get(match.group(1).lower())
        if not month:
            return None
        return _format_date(year, month, day)
    if kind == "iso":
        year, month, day = int(match.group(1)), int(match.group(2)), int(match.group(3))
        if not 1 <= month <= 12:
            return None
        return _format_date(year, month, day)
    day, month, year = int(match.group(1)), int(match.group(2)), int(match.group(3))
    if month > 12 and day <= 12:
        day, month = month, day
    if not 1 <= month <= 12:
        return None
    return _format_date(year, month, day)


def extract_deadline(text):
    """Return a deadline string only when a cue word is within 110 chars after or 45 chars before."""
    if not text:
        return None
    patterns = (
        ("dmy_text", DATE_TEXT),
        ("mdy_text", DATE_TEXT_REV),
        ("iso", DATE_ISO),
        ("numeric", DATE_NUMERIC),
    )
    for cue in DEADLINE_CUES.finditer(text):
        after = text[cue.end(): cue.end() + 110]
        before = text[max(0, cue.start() - 45): cue.start()]
        for window in (after, before):
            for kind, pattern in patterns:
                found = pattern.search(window)
                if found:
                    formatted = _date_from_match(kind, found)
                    if formatted:
                        return formatted
    return None


def is_expired_deadline(deadline_str: str | None, grace_days: int = 7) -> bool:
    """Return True if a parsed 'DD Month YYYY' deadline is more than grace_days in the past."""
    if not deadline_str:
        return False
    try:
        dt = datetime.strptime(deadline_str.strip(), "%d %B %Y").date()
        today = datetime.now(timezone.utc).date()
        return (today - dt).days > grace_days
    except Exception:
        return False


def _class_number(token):
    token = re.sub(r"(?:st|nd|rd|th)$", "", token.lower().strip("."))
    if token.isdigit():
        value = int(token)
        return value if 1 <= value <= 12 else None
    return ROMAN.get(token)


_CLASS_TOKEN = r"(?:12|11|10|[1-9])(?:st|nd|rd|th)?|XII|XI|VIII|VII|VI|IV|IX|III|II|X|V|I"


def extract_grades(text):
    if not text:
        return None, None
    range_match = re.search(
        r"(?:class(?:es)?|std\.?|grade(?:s)?|standard)\s*"
        rf"({_CLASS_TOKEN})"
        r"\s*(?:to|-|–|—|&|and)\s*"
        rf"({_CLASS_TOKEN})\b",
        text,
        re.IGNORECASE,
    )
    if range_match:
        low = _class_number(range_match.group(1))
        high = _class_number(range_match.group(2))
        if low and high and low <= high:
            return list(range(low, high + 1)), f"Class {low} - {high}"
    # Also support "6th to 12th standard/class"
    ord_range = re.search(
        r"\b(\d{1,2})(?:st|nd|rd|th)\s*(?:to|-|–|—|and)\s*(\d{1,2})(?:st|nd|rd|th)\s*(?:standard|std\.?|class|grade)\b",
        text,
        re.IGNORECASE,
    )
    if ord_range:
        low, high = int(ord_range.group(1)), int(ord_range.group(2))
        if 1 <= low <= high <= 12:
            return list(range(low, high + 1)), f"Class {low} - {high}"
    single = re.search(
        rf"(?:class|std\.?|grade|standard)\s*({_CLASS_TOKEN})\b",
        text,
        re.IGNORECASE,
    )
    if single:
        value = _class_number(single.group(1))
        if value:
            return [value], f"Class {value}"
    return None, None


def extract_fee(text):
    if not text:
        return None
    if re.search(r"\b(no\s+fee|free\s+of\s+(?:cost|charge)|zero\s+fee|no\s+(?:registration|entry|application)\s+fee|free\s+entry|fee\s*[:\-]?\s*nil)\b", text, re.I):
        return 0
    match = re.search(
        r"(?:registration|entry|application|examination)\s+fee[^.]{0,28}(?:₹|Rs\.?|INR)\s?(\d{2,5})",
        text,
        re.I,
    )
    if match:
        return int(match.group(1))
    return None


def classify_category(title, default_cat="creative_writing"):
    t = (title or "").lower()
    rules = (
        ("scholarships", ("scholarship", "fellowship", "stipend", "pre-matric", "post-matric", "yasasvi", "nmms", "freeship")),
        ("olympiads", ("olympiad", "ioqm", "nsejs", "nsep", "inmo", "inpho", "ntse")),
        ("tech_science", ("hackathon", "robotics", "atl", "inspire", "manak", "yuvika", "science fair", "coding")),
        ("debate_mun", ("debate", "model un", "mun", "youth parliament", "elocution")),
        ("dance_arts", ("dance", "kala utsav", "folk dance")),
        ("music_theatre", ("music", "theatre", "drama", "singing")),
        ("film_auditions", ("film", "cinema", "audition", "short film")),
        ("foreign_exchanges", ("exchange programme", "exchange program", "sakura", "jenesys")),
        ("creative_writing", ("essay", "writing", "painting", "drawing", "poster", "quiz")),
    )
    for category, words in rules:
        if any(word in t for word in words):
            return category
    return default_cat


def assess_candidate(cand, page_text=""):
    """Score one discovered page. Rejects non-student pages before scoring."""
    title = re.sub(r"\s+", " ", (cand.get("title") or "")).strip()
    blob = f"{title}. {page_text or ''}"
    lower = blob.lower()
    title_lower = title.lower()
    reasons = []

    # Reject from the title. A shared portal footer (pension, tender, recruitment)
    # must not throw away a scholarship page that merely links to those schemes.
    for phrase in HARD_REJECT:
        if phrase in title_lower:
            return _result(0, "reject", True, f"Not a school-student page ({phrase})", reasons, cand, page_text)

    title_is_opportunity = any(word in title_lower for word in OPPORTUNITY_WORDS)
    if not title_is_opportunity:
        for phrase in HARD_REJECT:
            if phrase in lower:
                return _result(0, "reject", True, f"Not a school-student page ({phrase})", reasons, cand, page_text)

    if "diploma" in title_lower and "school" not in title_lower:
        return _result(0, "reject", True, "Adult diploma or training course", reasons, cand, page_text)

    college_words = ("professional course", "university", "polytechnic", "mbbs", "engineering college")
    school_in_title = bool(re.search(r"\b(class|11th|12th|ix|xi|xii|school)\b", title_lower))
    if any(word in title_lower for word in college_words) and not school_in_title:
        return _result(0, "reject", True, "College or professional course, not K-12", reasons, cand, page_text)

    score = 0
    if any(word in lower for word in OPPORTUNITY_WORDS):
        score += 30
        reasons.append("Opportunity wording")
    if re.search(r"\b(school|student|class|k-?12)\b", lower):
        score += 10
        reasons.append("School or student context")
    if len(title) >= 24:
        score += 8
        reasons.append("Specific title")

    grades, grade_range = extract_grades(blob)
    if grades:
        score += 20
        reasons.append(grade_range)
    deadline = extract_deadline(page_text or "")
    if not deadline:
        stored = cand.get("deadline") or ""
        if stored and "check official" not in stored.lower() and "verify" not in stored.lower():
            deadline = extract_deadline(f"deadline {stored}")
    if deadline:
        if is_expired_deadline(deadline):
            return _result(0, "reject", True, f"Deadline already passed ({deadline})", reasons, cand, page_text, deadline, None, grades, grade_range)
        score += 22
        reasons.append(f"Deadline {deadline}")
    fee = extract_fee(page_text or "")
    if fee is not None:
        score += 8
        reasons.append("Free entry" if fee == 0 else f"Fee ₹{fee}")

    strong_title = any(
        word in title_lower
        for word in ("scholarship", "olympiad", "competition", "contest", "hackathon", "quiz", "debate", "essay", "inspire")
    )
    page_opened = len(page_text or "") > 200
    if strong_title and page_opened:
        score += 18
        reasons.append("Official page opened")

    if not any(word in lower for word in OPPORTUNITY_WORDS) and not grades:
        return _result(score, "reject", True, "No school opportunity signals", reasons, cand, page_text, deadline, fee, grades, grade_range)

    has_fact = deadline is not None or grades is not None or (strong_title and page_opened)
    tier = "high" if score >= 70 and (deadline or grades) else ("medium" if score >= 58 and has_fact else "low")
    publish = tier in ("high", "medium")
    return _result(score, tier, not publish, "" if publish else "Needs a class range or a deadline phrase", reasons, cand, page_text, deadline, fee, grades, grade_range)


def _result(score, tier, rejected, reject_reason, reasons, cand, page_text, deadline=None, fee=None, grades=None, grade_range=None):
    category = classify_category(cand.get("title") or "", cand.get("category") or "creative_writing")
    return {
        "score": min(score, 100),
        "tier": tier,
        "rejected": rejected,
        "rejectReason": reject_reason,
        "reasons": reasons,
        "deadline": deadline,
        "feeAmount": fee,
        "grades": grades,
        "gradeRange": grade_range,
        "category": category,
    }


def apply_assessment(cand, assessment):
    """Copy only facts the scanner actually read. Unknown fee stays unknown."""
    updated = dict(cand)
    updated["confidenceScore"] = assessment["score"]
    updated["confidenceTier"] = assessment["tier"]
    updated["scanReasons"] = assessment["reasons"]
    updated["category"] = assessment["category"]
    updated["isVerified"] = False
    updated["fromScan"] = True
    if assessment["deadline"]:
        updated["deadline"] = assessment["deadline"]
    if assessment["grades"] and assessment["gradeRange"]:
        updated["eligibleGrades"] = assessment["grades"]
        updated["gradeRange"] = assessment["gradeRange"]
    if assessment["feeAmount"] is None:
        if updated.get("fee") in (None, "", "Check Circular"):
            updated["fee"] = "See official page"
            updated["feeAmount"] = None
    else:
        updated["feeAmount"] = assessment["feeAmount"]
        updated["fee"] = "Free" if assessment["feeAmount"] == 0 else f"₹{assessment['feeAmount']}"
    updated["submittedAt"] = datetime.now(timezone.utc).isoformat()
    return updated


def watch_catalog(items, timeout=8, workers=6):
    """Re-check official URLs already in the curated catalog."""
    from concurrent.futures import ThreadPoolExecutor, as_completed

    findings = []
    catalog = []

    def check(item):
        url = item.get("officialUrl") or ""
        checked = datetime.now(timezone.utc).isoformat()
        if not url.startswith("http"):
            return {
                "id": item.get("id"),
                "title": item.get("title"),
                "linkStatus": "broken",
                "httpStatus": 0,
                "checkedAt": checked,
                "scannedDeadline": None,
                "note": "Missing official URL",
            }
        fetched = fetch_document(url, timeout=timeout)
        scanned_deadline = extract_deadline(fetched.get("text") or "")
        stored = item.get("deadline") or ""
        note = fetched.get("error") or ""
        if scanned_deadline and scanned_deadline.lower() not in stored.lower():
            note = f"Official page states deadline {scanned_deadline}. Catalog says {stored}."
        elif fetched["linkStatus"] == "ok":
            note = "Official page responded."
        return {
            "id": item.get("id"),
            "title": item.get("title"),
            "linkStatus": fetched["linkStatus"],
            "httpStatus": fetched["httpStatus"],
            "finalUrl": fetched.get("finalUrl") or url,
            "checkedAt": checked,
            "scannedDeadline": scanned_deadline,
            "note": note,
        }

    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = [pool.submit(check, item) for item in items]
        for future in as_completed(futures):
            row = future.result()
            catalog.append(row)
            if row["linkStatus"] != "ok":
                findings.append({
                    "type": "broken",
                    "source": "Catalog link check",
                    "title": row.get("title") or row["id"],
                    "detail": row["note"] or row["linkStatus"],
                })
            elif row.get("scannedDeadline"):
                findings.append({
                    "type": "updated",
                    "source": "Catalog link check",
                    "title": row.get("title") or row["id"],
                    "detail": row["note"],
                })

    catalog.sort(key=lambda row: row.get("id") or "")
    return catalog, findings


def self_check():
    diploma = assess_candidate({
        "title": "Admission to the Diploma Course in Guidance and Counselling (DCGC) - 2027",
        "category": "dance_arts",
    })
    assert diploma["rejected"], diploma

    school = assess_candidate(
        {"title": "PM YASASVI scholarship", "category": "scholarships"},
        "Last date of application: 31/08/2027. Open to Class IX to X school students. No registration fee.",
    )
    assert school["rejected"] is False, school
    assert school["deadline"] == "31 August 2027", school
    assert school["grades"] == [9, 10], school
    assert school["feeAmount"] == 0, school
    assert school["score"] >= 70, school

    expired = assess_candidate(
        {"title": "Old Scholarship 2025", "category": "scholarships"},
        "Last date of application: 31/08/2025. Open to Class IX to X school students.",
    )
    assert expired["rejected"] is True, expired

    portal = assess_candidate(
        {"title": "Rajarshri Chhatrapati Shahu Maharaj Merit Scholarship", "category": "scholarships"},
        ("Skip to main content. Post Matric Scholarship for school students. " * 6)
        + "Old age pension scheme is a different link in the footer.",
    )
    assert portal["rejected"] is False, portal
    college = assess_candidate(
        {"title": "Jawaharlal Nehru University Scholarship", "category": "scholarships"},
        "Scholarship for university students. " * 12,
    )
    assert college["rejected"] is True, college

    roman = extract_grades("Classes VIII to X may apply")
    assert roman[0] == [8, 9, 10], roman

    assert extract_deadline("Welcome to the portal. Last date 15 December 2026 for registration.") == "15 December 2026"
    assert extract_deadline("15 December 2026 - Closing Date for entries") == "15 December 2026"
    assert extract_deadline("Submission extended till 2026-12-20.") == "20 December 2026"
    assert extract_deadline("The annual report was published on 15 December 2026.") is None
    assert extract_grades("Open to 6th to 12th standard students")[0] == [6, 7, 8, 9, 10, 11, 12]
    print("scan_engine self-check passed")


if __name__ == "__main__":
    self_check()

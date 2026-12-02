#!/usr/bin/env python3
"""
MyArk nationwide school-opportunity discovery scraper
===================================================
Crawls central + state + arts/film/dance/music + debate/tech hubs.
Uses urllib for static pages and Playwright Chromium for JS portals.
"""

import argparse
import hashlib
import json
import os
import re
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse

try:
    from bs4 import BeautifulSoup
    _HAS_BS4 = True
except Exception:
    _HAS_BS4 = False

from fetch_client import fetch_page, playwright_status, shutdown_playwright
from gemini_enricher import enrich_batch_with_gemini, gemini_available
from hubs_catalog import all_hubs, hub_stats
from scan_engine import (
    apply_assessment,
    assess_candidate,
    fetch_document,
    self_check,
    watch_catalog,
)

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CATALOG_FILE = os.path.join(ROOT_DIR, "src", "data", "opportunities.json")
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "output")
CANDIDATES_FILE = os.path.join(OUTPUT_DIR, "scraped_candidates.json")
RUN_LOG_FILE = os.path.join(OUTPUT_DIR, "latest_run.json")
DATA_DIR = os.path.join(ROOT_DIR, "src", "data")
SCAN_REPORT_FILE = os.path.join(DATA_DIR, "scan-report.json")
PENDING_SCANS_FILE = os.path.join(DATA_DIR, "pending-scans.json")

OPPORTUNITY_KEYWORDS = [
    "olympiad", "scholarship", "fellowship", "stipend", "quiz", "competition",
    "contest", "hackathon", "challenge", "science fair", "exhibition", "pradarshani",
    "inspire", "manak", "yuvika", "atl", "marathon", "debate", "mun", "youth parliament",
    "kala utsav", "essay", "painting", "drawing", "film", "theatre", "music", "dance",
    "award", "talent", "merit", "pre-matric", "post-matric", "yasasvi", "nmms",
    "ntse", "ioqm", "nsejs", "inmo", "inpho", "incho", "inbo", "viksit bharat",
    "pariksha", "exchange", "sakura", "bal shree", "ccrt", "scheme", "freeship",
    "audition", "singing", "vocal", "choir", "bharatanatyam", "kathak", "odissi",
    "kuchipudi", "folk dance", "classical music", "carnatic", "hindustani",
    "instrumental", "piano", "violin", "film festival", "short film", "cinema",
    "photography", "drama", "natak", "elocution", "oratory", "model united",
    "youth festival", "summer school", "winter school", "immersion", "jenesys",
]

NOISE_KEYWORDS = [
    "login", "sign in", "register user", "forgot password", "contact us",
    "about us", "privacy policy", "terms", "sitemap", "skip to", "screen reader",
    "tender", "quotation", "recruitment", "vacancy", "walk-in interview",
    "corrigendum", "geM", "rti ", "grievance", "feedback", "accessibility",
    "copyright", "disclaimer", "helpdesk", "faq", "home page",
    "admission to the diploma", "consultative workshop", "webinar on career",
    "school leaders, educators", "child sexual abuse", "guidance and counselling",
]

# Soft caps so scholarships cannot drown arts / robotics / debate finds.
CATEGORY_QUOTA = {
    "film_auditions": 12,
    "dance_arts": 14,
    "music_theatre": 12,
    "debate_mun": 14,
    "foreign_exchanges": 10,
    "tech_science": 16,
    "olympiads": 14,
    "creative_writing": 12,
    "scholarships": 12,
}
CATEGORY_PRIORITY = [
    "film_auditions",
    "dance_arts",
    "music_theatre",
    "debate_mun",
    "foreign_exchanges",
    "tech_science",
    "olympiads",
    "creative_writing",
    "scholarships",
]

SUBPAGE_HINTS = [
    "circular", "announcement", "notification", "notice", "scheme",
    "contest", "competition", "olympiad", "scholarship", "event", "student",
    "audition", "festival", "youth", "talent", "apply", "registration",
    "dance", "music", "film", "theatre", "kala", "culture",
]


_GENERIC_LINK_TEXT = {
    "click here", "view", "view more", "read more", "details", "more details",
    "apply", "apply now", "download", "link", "pdf", "circular", "notification",
    "notice", "open", "here", "know more", "see more", "visit", "register",
}

_BINARY_EXTS = (
    ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".ico",
    ".zip", ".rar", ".7z", ".tar", ".gz",
    ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
    ".mp4", ".mp3", ".avi", ".mov",
)


def extract_links_with_context(html: str):
    """Extract (title_or_context, href) pairs from HTML, enriching generic 'Click Here' links."""
    if not html:
        return []
    if not _HAS_BS4:
        parser = AnchorExtractor()
        parser.feed(html)
        return parser.links

    soup = BeautifulSoup(html, "html.parser")
    links = []
    seen = set()

    for tag in soup.find_all(["a", "button"]):
        href = (tag.get("href") or tag.get("data-href") or "").strip()
        if not href and tag.get("onclick"):
            m = re.search(r"""(?:window\.open|location\.href\s*=)\s*\(?\s*['"]([^'"]+)['"]""", tag.get("onclick") or "")
            if m:
                href = m.group(1).strip()
        if not href or href.startswith(("#", "javascript:", "mailto:", "tel:")):
            continue

        text = re.sub(r"\s+", " ", tag.get_text(" ", strip=True)).strip()
        lower_text = text.lower()

        if len(text) < 14 or lower_text in _GENERIC_LINK_TEXT:
            attr_label = re.sub(r"\s+", " ", (tag.get("aria-label") or tag.get("title") or "")).strip()
            if len(attr_label) >= 14 and attr_label.lower() not in _GENERIC_LINK_TEXT:
                text = attr_label
            else:
                container = tag.find_parent(["tr", "li", "article", "div"])
                if container is not None:
                    ctx_text = re.sub(r"\s+", " ", container.get_text(" ", strip=True)).strip()
                    # Strip generic tail words if short
                    if 14 <= len(ctx_text) <= 240:
                        text = ctx_text
                    elif len(ctx_text) > 240:
                        text = ctx_text[:180].rsplit(" ", 1)[0]

        key = (text.lower(), href)
        if text and key not in seen:
            seen.add(key)
            links.append((text, href))
    return links
    def __init__(self):
        super().__init__()
        self.links = []
        self._in_a = False
        self._href = ""
        self._text_parts = []

    def handle_starttag(self, tag, attrs):
        if tag.lower() == "a":
            self._in_a = True
            self._href = dict(attrs).get("href", "")
            self._text_parts = []

    def handle_data(self, data):
        if self._in_a:
            self._text_parts.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "a" and self._in_a:
            text = re.sub(r"\s+", " ", "".join(self._text_parts)).strip()
            if self._href and not self._href.startswith(("#", "javascript:", "mailto:", "tel:")):
                self.links.append((text, self._href))
            self._in_a = False


def fetch_html(url, timeout=10, prefer_playwright=False):
    page = fetch_page(url, prefer_playwright=prefer_playwright, timeout=timeout)
    if not page.get("ok"):
        raise RuntimeError(page.get("error") or f"Failed to fetch {url}")
    if page.get("isPdf"):
        return ""
    return page.get("html") or ""


def classify_category(title, default_cat):
    t = title.lower()
    if any(k in t for k in ["scholarship", "fellowship", "stipend", "pre-matric", "post-matric", "yasasvi", "nmms", "freeship"]):
        return "scholarships"
    if any(k in t for k in ["olympiad", "ioqm", "nsejs", "inmo", "inpho", "incho", "inbo", "ntse"]):
        return "olympiads"
    if any(k in t for k in ["hackathon", "robotics", "atl", "inspire", "manak", "yuvika", "isro", "science fair", "exhibition", "pradarshani"]):
        return "tech_science"
    if any(k in t for k in ["debate", "mun", "parliament", "elocution", "speech", "oratory"]):
        return "debate_mun"
    if any(k in t for k in ["dance", "kala utsav", "ccrt", "folk", "bharatanatyam", "kathak", "odissi", "kuchipudi"]):
        return "dance_arts"
    if any(k in t for k in ["music", "theatre", "drama", "singing", "vocal", "choir", "carnatic", "hindustani", "piano", "violin"]):
        return "music_theatre"
    if any(k in t for k in ["film", "video", "cinema", "photography", "audition", "short film"]):
        return "film_auditions"
    if any(k in t for k in ["exchange", "sakura", "jenesys", "abroad", "foreign", "immersion"]):
        return "foreign_exchanges"
    if any(k in t for k in ["essay", "writing", "painting", "drawing", "poster", "quiz", "doodle"]):
        return "creative_writing"
    return default_cat


def extract_grade_info(text):
    m = re.search(
        r"(?:class(?:es)?|std\.?|grade(?:s)?)\s*(\d{1,2})\s*(?:to|-|–|&)\s*(\d{1,2})",
        text,
        re.IGNORECASE,
    )
    if m:
        low, high = max(1, int(m.group(1))), min(12, int(m.group(2)))
        if low <= high:
            return list(range(low, high + 1)), f"Class {low} - {high}"
    return [6, 7, 8, 9, 10, 11, 12], "Class 6 - 12 (Verify Circular)"


class BodyTextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self._skip = False
        self._chunks = []

    def handle_starttag(self, tag, attrs):
        if tag.lower() in ("script", "style", "noscript"):
            self._skip = True

    def handle_endtag(self, tag):
        if tag.lower() in ("script", "style", "noscript"):
            self._skip = False

    def handle_data(self, data):
        if not self._skip:
            txt = data.strip()
            if txt:
                self._chunks.append(txt)

    def get_text(self):
        return re.sub(r"\s+", " ", " ".join(self._chunks))[:12000]


DEADLINE_PATTERNS = [
    r"(?:last date|deadline|closing date|apply by|submit before|due date)[:\s\-]*([0-3]?\d\s+(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s,]*202[5-8])",
    r"(?:last date|deadline|closing date|apply by|submit before|due date)[:\s\-]*((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+[0-3]?\d,?\s*202[5-8])",
    r"(?:last date|deadline|closing date|apply by)[:\s\-]*([0-3]?\d[\/\-][01]?\d[\/\-]202[5-8])",
]

PRIZE_PATTERNS = [
    r"(?:prize|scholarship|stipend|award|fellowship|grant)[^.]{0,50}(₹\s?[\d,]+(?:\s?(?:lakh|crore|per annum|/yr|/month))?|Rs\.?\s?[\d,]+(?:\s?(?:lakh|crore|per annum))?)",
]


def extract_page_signals(url, title, prefer_playwright=False):
    signals = {"deadline": None, "feeAmount": None, "prize": None, "grades": None, "gradeRange": None}
    if url.lower().endswith(".pdf"):
        return signals
    try:
        html = fetch_html(url, timeout=8, prefer_playwright=prefer_playwright)
        parser = BodyTextExtractor()
        parser.feed(html)
        text = parser.get_text()

        for pat in DEADLINE_PATTERNS:
            m = re.search(pat, text, re.IGNORECASE)
            if m:
                signals["deadline"] = m.group(1).strip()
                break

        if re.search(r"\b(no\s+fee|free\s+entry|zero\s+fee|no\s+registration\s+fee)\b", text, re.IGNORECASE):
            signals["feeAmount"] = 0
        else:
            fee_m = re.search(r"(?:registration\s+fee|entry\s+fee|application\s+fee)[:\s\-]*(?:₹|Rs\.?)\s?(\d{2,4})", text, re.IGNORECASE)
            if fee_m:
                signals["feeAmount"] = int(fee_m.group(1))

        for pat in PRIZE_PATTERNS:
            pm = re.search(pat, text, re.IGNORECASE)
            if pm:
                signals["prize"] = pm.group(0).strip()[:140]
                break

        grades, grade_range = extract_grade_info(text)
        if "Verify Circular" not in grade_range:
            signals["grades"] = grades
            signals["gradeRange"] = grade_range
    except Exception:
        pass
    return signals


def score_candidate(cand):
    score = 25  # base for matching opportunity keyword
    if len(cand["title"]) >= 25:
        score += 15
    if cand.get("deadline") and "Check Official" not in cand["deadline"]:
        score += 25
    if "Verify Circular" not in cand.get("gradeRange", ""):
        score += 15
    if cand.get("prize") and "Verify Circular" not in cand["prize"]:
        score += 10
    if cand.get("fee") != "Check Circular":
        score += 10
    tier = "high" if score >= 70 else ("medium" if score >= 45 else "low")
    return min(score, 100), tier


def is_valid_opportunity_link(text):
    if len(text) < 14 or len(text) > 220:
        return False
    lower = text.lower()
    if any(noise in lower for noise in NOISE_KEYWORDS):
        return False
    return any(kw in lower for kw in OPPORTUNITY_KEYWORDS)


def load_existing_catalog():
    if not os.path.exists(CATALOG_FILE):
        return []
    with open(CATALOG_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def _smart_short_title(title, limit=48):
    if len(title) <= limit:
        return title
    cut = title[:limit].rsplit(" ", 1)[0].rstrip(" ,:-–—")
    return cut if len(cut) >= 16 else title[:limit]


def build_candidate(hub, title, link):
    slug_hash = hashlib.md5(f"{hub['id']}:{link}".encode("utf-8")).hexdigest()[:8]
    clean_title = re.sub(r"\s+", " ", title).strip()[:160]
    grades, grade_range = extract_grade_info(clean_title)
    category = classify_category(clean_title, hub["category"])

    return {
        "id": f"scraped-{hub['id']}-{slug_hash}",
        "title": clean_title,
        "shortTitle": _smart_short_title(clean_title),
        "category": category,
        "subCategory": "Scraped Circular",
        "organizer": hub["organizer"],
        "organizerType": hub["organizerType"],
        "eligibleGrades": grades,
        "gradeRange": grade_range,
        "minAge": 10,
        "maxAge": 18,
        "eligibilitySummary": [
            f"Discovered from {hub['name']}",
            "Verify exact eligibility & dates in the official circular",
        ],
        "registrationMode": "Verify on Portal",
        "format": "Online / School",
        "location": "Pan-India / State",
        "fee": "See official page",
        "feeAmount": None,
        "prize": "Official Certificate / Award (Verify Circular)",
        "prizeSummary": f"Source: {hub['name']}",
        "deadline": "Check Official Circular",
        "eventDate": "See circular",
        "pipeline": ["Step 1: Open official circular", "Step 2: Register before cutoff"],
        "howToApply": f"Visit official link: {link}",
        "officialUrl": link,
        "syllabusUrl": link,
        "featured": False,
        "tags": ["Scraped", hub["name"]],
        "isVerified": False,
        "sourceHub": hub["id"],
    }


def _is_binary_url(url: str) -> bool:
    path = urlparse(url).path.lower()
    return path.endswith(_BINARY_EXTS)


def crawl_single_hub(hub, follow_subpages=True, deep=False, use_playwright=True):
    prefer_pw = bool(use_playwright and hub.get("js"))
    base_host = urlparse(hub["url"]).netloc.lower()
    found_pairs = []
    subpages_to_visit = []
    seen_subpages = {hub["url"].rstrip("/").lower()}
    subpage_limit = 14 if deep else 6

    html = fetch_html(hub["url"], prefer_playwright=prefer_pw)
    links = extract_links_with_context(html)

    for text, href in links:
        abs_url = urljoin(hub["url"], href)
        if is_valid_opportunity_link(text):
            found_pairs.append((text, abs_url))
        elif follow_subpages and urlparse(abs_url).netloc.lower() == base_host:
            lower = (text + " " + href).lower()
            norm_sub = abs_url.rstrip("/").lower()
            if any(h in lower for h in SUBPAGE_HINTS) and not abs_url.lower().endswith(".pdf") and not _is_binary_url(abs_url):
                if norm_sub not in seen_subpages:
                    seen_subpages.add(norm_sub)
                    subpages_to_visit.append(abs_url)

    visited_sub = 0
    for sub_url in subpages_to_visit[:subpage_limit]:
        try:
            sub_html = fetch_html(sub_url, timeout=10, prefer_playwright=prefer_pw)
            visited_sub += 1
            sub_links = extract_links_with_context(sub_html)
            nested = []
            for text, href in sub_links:
                abs_nested = urljoin(sub_url, href)
                if is_valid_opportunity_link(text):
                    found_pairs.append((text, abs_nested))
                elif deep and urlparse(abs_nested).netloc.lower() == base_host:
                    lower = (text + " " + href).lower()
                    norm_nested = abs_nested.rstrip("/").lower()
                    if any(h in lower for h in SUBPAGE_HINTS) and not abs_nested.lower().endswith(".pdf") and not _is_binary_url(abs_nested):
                        if norm_nested not in seen_subpages:
                            seen_subpages.add(norm_nested)
                            nested.append(abs_nested)
            # Optional second level (capped)
            if deep:
                for nested_url in nested[:3]:
                    try:
                        nested_html = fetch_html(nested_url, timeout=8, prefer_playwright=False)
                        visited_sub += 1
                        for text, href in extract_links_with_context(nested_html):
                            if is_valid_opportunity_link(text):
                                found_pairs.append((text, urljoin(nested_url, href)))
                    except Exception:
                        pass
        except Exception:
            pass

    return hub, len(links), visited_sub, found_pairs


def _is_noise_title(title):
    lower = (title or "").lower()
    return any(noise in lower for noise in NOISE_KEYWORDS)


PRIORITY_SOFT = {
    "film_auditions",
    "dance_arts",
    "music_theatre",
    "debate_mun",
    "foreign_exchanges",
    "tech_science",
}


def _eligible_for_queue(cand, cat):
    """Scholarships stay strict; arts/robotics/debate get a softer score floor."""
    if cand.get("rejectReason"):
        return False
    tier = cand.get("confidenceTier")
    score = cand.get("confidenceScore") or 0
    if tier in ("high", "medium"):
        return True
    if cat in PRIORITY_SOFT and score >= 35 and not _is_noise_title(cand.get("title") or ""):
        return True
    return False


def _catalog_spotlights():
    """Fill thin arts/debate/trip/robotics buckets from curated catalog rows."""
    catalog = load_existing_catalog()
    spotlights = []
    for item in catalog:
        cat = item.get("category")
        if cat not in PRIORITY_SOFT and cat != "olympiads":
            continue
        title = item.get("title") or ""
        if _is_noise_title(title):
            continue
        row = dict(item)
        row["fromScan"] = True
        row["sourceHub"] = row.get("sourceHub") or "catalog-spotlight"
        row["confidenceTier"] = "high"
        row["confidenceScore"] = max(row.get("confidenceScore") or 0, 80)
        row["scanReasons"] = ["Curated school opportunity", "Balanced discovery spotlight"]
        row["prizeSummary"] = row.get("prizeSummary") or row.get("prize")
        spotlights.append(row)
    return spotlights


def publishable_scans(candidates, limit=100, include_spotlights=True):
    """
    Keep school-student pages balanced across categories.
    Priority fill: film → dance → music → debate → exchanges → robotics/tech → olympiads → writing → scholarships.
    """
    buckets = {key: [] for key in CATEGORY_PRIORITY}
    buckets["_other"] = []
    seen = set()

    pool = list(candidates)
    if include_spotlights:
        pool.extend(_catalog_spotlights())

    ranked = sorted(
        pool,
        key=lambda c: (
            0 if c.get("sourceHub") == "catalog-spotlight" else 1,
            0 if c.get("confidenceTier") == "high" else 1,
            -(c.get("confidenceScore") or 0),
        ),
    )

    for cand in ranked:
        title = cand.get("title") or ""
        if _is_noise_title(title):
            continue
        key = re.sub(r"[^a-z0-9]+", " ", title.lower()).strip()
        if len(key) < 12 or key in seen:
            continue
        cat = classify_category(title, cand.get("category") or "creative_writing")
        if not _eligible_for_queue(cand, cat):
            continue
        seen.add(key)
        cand = dict(cand)
        cand["category"] = cat
        cand["fromScan"] = True
        if cat in buckets:
            buckets[cat].append(cand)
        else:
            buckets["_other"].append(cand)

    queued = []
    for cat in CATEGORY_PRIORITY:
        quota = CATEGORY_QUOTA.get(cat, 8)
        take = buckets.get(cat, [])[:quota]
        queued.extend(take)

    if len(queued) < limit:
        leftovers = []
        for cat in CATEGORY_PRIORITY:
            leftovers.extend(buckets.get(cat, [])[CATEGORY_QUOTA.get(cat, 8):])
        leftovers.extend(buckets.get("_other", []))
        for cand in leftovers:
            if len(queued) >= limit:
                break
            # Never let scholarships blow past their quota in leftover fill
            if cand.get("category") == "scholarships":
                continue
            queued.append(cand)

    order = {cat: i for i, cat in enumerate(CATEGORY_PRIORITY)}
    queued.sort(
        key=lambda c: (
            order.get(c.get("category"), 99),
            0 if c.get("confidenceTier") == "high" else 1,
            -(c.get("confidenceScore") or 0),
        )
    )
    return queued[:limit]


def balanced_shortlist(cached, per_category=8, total=64):
    """Pick deepen targets evenly across categories, not scholarship-first."""
    promise_words = (
        "scholarship", "olympiad", "competition", "contest", "quiz", "hackathon",
        "inspire", "debate", "essay", "nmms", "yasasvi", "dance", "music", "film",
        "audition", "theatre", "mun", "robotics", "exchange", "sakura", "singing",
        "kala", "science fair", "exhibition", "atl", "youth festival",
    )
    buckets = {key: [] for key in CATEGORY_PRIORITY}
    for cand in cached:
        preliminary = assess_candidate(cand, "")
        reason = preliminary.get("rejectReason") or ""
        if reason.startswith("Not a school") or reason.startswith("Adult"):
            continue
        title = (cand.get("title") or "")
        if _is_noise_title(title):
            continue
        lower = title.lower()
        if not any(word in lower for word in promise_words):
            continue
        cat = classify_category(title, cand.get("category") or "creative_writing")
        cand = dict(cand)
        cand["category"] = cat
        if cat in buckets and len(buckets[cat]) < per_category * 2:
            buckets[cat].append(cand)

    shortlist = []
    # Round-robin pull so film/dance/music get deepened before scholarships fill the slot
    while len(shortlist) < total:
        progressed = False
        for cat in CATEGORY_PRIORITY:
            if buckets[cat]:
                shortlist.append(buckets[cat].pop(0))
                progressed = True
                if len(shortlist) >= total:
                    break
        if not progressed:
            break
    return shortlist


def rebalance_pending_from_cache(limit=100):
    """Rebuild pending-scans.json from cached candidates with category balance."""
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    if not os.path.exists(CANDIDATES_FILE):
        print("No scraped_candidates.json yet. Run discovery first.")
        return []
    with open(CANDIDATES_FILE, encoding="utf-8") as handle:
        cached = json.load(handle)
    shortlist = balanced_shortlist(cached, per_category=10, total=80)
    print(f"Deepening {len(shortlist)} balanced candidates...")

    def deepen(cand):
        fetched = fetch_document(cand.get("officialUrl") or "", timeout=10)
        assessment = assess_candidate(cand, fetched.get("text") or "")
        updated = apply_assessment(cand, assessment)
        if assessment["rejected"]:
            updated["rejectReason"] = assessment["rejectReason"]
        updated["linkStatus"] = fetched.get("linkStatus")
        updated["category"] = classify_category(updated.get("title") or "", updated.get("category") or "creative_writing")
        return updated

    with ThreadPoolExecutor(max_workers=6) as pool:
        deepened = list(pool.map(deepen, shortlist))
    # Also include already-scored cache rows that already look good
    for cand in cached:
        if cand.get("confidenceTier") in ("high", "medium") and not cand.get("rejectReason"):
            deepened.append(cand)

    queued = publishable_scans(deepened, limit=limit)
    catalog = load_existing_catalog()
    rows, findings = watch_catalog(catalog, timeout=6, workers=4) if catalog else ([], [])
    started_at = datetime.now(timezone.utc)
    counts = {}
    for item in queued:
        counts[item.get("category")] = counts.get(item.get("category"), 0) + 1
    summary = {
        "id": f"run-balance-{int(started_at.timestamp())}",
        "startedAt": started_at.isoformat(),
        "completedAt": datetime.now(timezone.utc).isoformat(),
        "durationSec": 1,
        "status": "success",
        "trigger": "Balanced pending-queue rebuild",
        "sourcesChecked": len(cached),
        "foundCount": len(queued),
        "updatedCount": 0,
        "brokenLinksCount": 0,
        "logs": [
            f"[BALANCE] Rebuilt pending queue with category quotas from {len(cached)} cached pages.",
            f"[BALANCE] Category mix: {counts}",
        ],
        "categoryMix": counts,
    }
    write_app_scan(summary, rows, findings, queued)
    print(f"Queued {len(queued)} balanced listings -> {PENDING_SCANS_FILE}")
    print("Category mix:", counts)
    return queued


def write_app_scan(run_summary, catalog_rows, findings, queued):
    summary = dict(run_summary)
    summary["findings"] = findings[:40]
    summary["updatedCount"] = sum(1 for row in catalog_rows if row.get("scannedDeadline"))
    summary["brokenLinksCount"] = sum(1 for row in catalog_rows if row.get("linkStatus") != "ok")
    summary["queuedCount"] = len(queued)
    report = {"latest": summary, "catalog": catalog_rows}
    os.makedirs(DATA_DIR, exist_ok=True)
    with open(SCAN_REPORT_FILE, "w", encoding="utf-8") as handle:
        json.dump(report, handle, indent=2, ensure_ascii=False)
    with open(PENDING_SCANS_FILE, "w", encoding="utf-8") as handle:
        json.dump(queued, handle, indent=2, ensure_ascii=False)
    with open(RUN_LOG_FILE, "w", encoding="utf-8") as handle:
        json.dump(summary, handle, indent=2, ensure_ascii=False)
    return report


def run_catalog_scan(use_gemini=True, gemini_limit=40):
    """Re-check curated official links and re-score the last discovery cache. No paid APIs unless GEMINI_API_KEY set."""
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    started_at = datetime.now(timezone.utc)
    catalog = load_existing_catalog()
    logs = [f"[{started_at.strftime('%H:%M:%S UTC')}] Checking {len(catalog)} official catalog links..."]
    rows, findings = watch_catalog(catalog, timeout=8, workers=6)
    live = sum(1 for row in rows if row.get("linkStatus") == "ok")
    logs.append(f"[CATALOG] {live} live, {len(rows) - live} not reachable, {sum(1 for row in rows if row.get('scannedDeadline'))} deadlines read from the page.")

    queued = []
    if os.path.exists(CANDIDATES_FILE):
        with open(CANDIDATES_FILE, encoding="utf-8") as handle:
            cached = json.load(handle)
        shortlist = balanced_shortlist(cached, per_category=8, total=56)
        logs.append(
            f"[READ] Opening {len(shortlist)} balanced pages "
            f"(film/dance/music/debate/tech before scholarships)..."
        )

        def deepen(cand):
            fetched = fetch_document(cand.get("officialUrl") or "", timeout=8)
            text = fetched.get("text") or ""
            assessment = assess_candidate(cand, text)
            updated = apply_assessment(cand, assessment)
            if assessment["rejected"]:
                updated["rejectReason"] = assessment["rejectReason"]
            updated["linkStatus"] = fetched.get("linkStatus")
            updated["category"] = classify_category(
                updated.get("title") or "", updated.get("category") or "creative_writing"
            )
            return updated, text

        with ThreadPoolExecutor(max_workers=6) as pool:
            deepened_pairs = list(pool.map(deepen, shortlist))

        if use_gemini and gemini_available():
            deepened, gstats = enrich_batch_with_gemini(deepened_pairs, max_items=gemini_limit)
            logs.append(
                f"[GEMINI] Model={gstats.get('model')} checked={gstats['checked']} "
                f"verified={gstats['verified']} rejected={gstats['rejected']}"
            )
        else:
            deepened = [c for c, _ in deepened_pairs]

        queued = publishable_scans(deepened)
        mix = {}
        for item in queued:
            mix[item.get("category")] = mix.get(item.get("category"), 0) + 1
        logs.append(f"[READ] {len(shortlist)} pages -> {len(queued)} listings. Mix: {mix}")
        findings = [
            {
                "type": "new",
                "source": cand.get("organizer") or "Scan",
                "title": cand.get("title"),
                "detail": ", ".join(cand.get("scanReasons") or []) or "Passed the school-student gate",
            }
            for cand in queued[:16]
        ] + findings

    completed_at = datetime.now(timezone.utc)
    summary = {
        "id": f"run-{int(started_at.timestamp())}",
        "startedAt": started_at.isoformat(),
        "completedAt": completed_at.isoformat(),
        "durationSec": max(int((completed_at - started_at).total_seconds()), 1),
        "status": "warning" if live < len(rows) // 2 else "success",
        "trigger": "Free local catalog scan",
        "sourcesChecked": len(catalog),
        "foundCount": len(queued),
        "updatedCount": 0,
        "brokenLinksCount": 0,
        "logs": logs,
    }
    write_app_scan(summary, rows, findings, queued)
    print("\n".join(logs))
    print(f"Saved scan report -> {SCAN_REPORT_FILE}")
    print(f"Saved new scans   -> {PENDING_SCANS_FILE}")


def run_scrape(
    include_central=True,
    include_states=True,
    include_arts=True,
    include_debate_tech=True,
    follow_subpages=True,
    deep=False,
    use_playwright=True,
    use_gemini=True,
    gemini_limit=40,
    workers=6,
    post_url=None,
    post_token=None,
    merge_pending=False,
):
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    existing = load_existing_catalog()
    existing_titles = {x.get("title", "").lower() for x in existing}
    existing_urls = {x.get("officialUrl", "").rstrip("/").lower() for x in existing}

    hubs = all_hubs(
        include_central=include_central,
        include_states=include_states,
        include_arts=include_arts,
        include_debate_tech=include_debate_tech,
    )
    stats = hub_stats()
    logs = []
    candidates = []
    seen_links = set()
    warn_count = 0
    pw_note = "on" if (use_playwright and playwright_status()) else (
        "requested but not installed" if use_playwright else "off"
    )

    started_at = datetime.now(timezone.utc)
    logs.append(
        f"[{started_at.strftime('%H:%M:%S UTC')}] Full discovery across {len(hubs)} hubs "
        f"(central {stats['central']}, state {stats['states']}, arts {stats['arts']}, "
        f"debate/tech {stats['debate_tech']}); Playwright={pw_note}; deep={deep}"
    )

    # Playwright contexts are process-global; keep JS hubs more serial to avoid browser races.
    static_hubs = [h for h in hubs if not h.get("js")]
    js_hubs = [h for h in hubs if h.get("js")]

    def handle_result(hub, result):
        nonlocal warn_count
        try:
            _, total_links, sub_count, pairs = result
            added = 0
            for text, abs_url in pairs:
                norm_url = abs_url.rstrip("/").lower()
                norm_title = text.lower()
                if norm_url in seen_links or norm_url in existing_urls or norm_title in existing_titles:
                    continue
                seen_links.add(norm_url)
                candidates.append(build_candidate(hub, text, abs_url))
                added += 1
            logs.append(
                f"[OK] {hub['name']} -> {total_links} links (+{sub_count} sub), {added} new"
            )
        except Exception as exc:
            warn_count += 1
            logs.append(f"[WARN] {hub['name']} ({hub['url']}) -> {type(exc).__name__}: {exc}")

    with ThreadPoolExecutor(max_workers=max(2, workers)) as pool:
        futures = {
            pool.submit(crawl_single_hub, hub, follow_subpages, deep, use_playwright): hub
            for hub in static_hubs
        }
        for future in as_completed(futures):
            hub = futures[future]
            try:
                handle_result(hub, future.result())
            except Exception as exc:
                warn_count += 1
                logs.append(f"[WARN] {hub['name']} ({hub['url']}) -> {type(exc).__name__}: {exc}")

    with ThreadPoolExecutor(max_workers=2) as js_pool:
        js_futures = {
            js_pool.submit(crawl_single_hub, hub, follow_subpages, deep, use_playwright): hub
            for hub in js_hubs
        }
        for future in as_completed(js_futures):
            hub = js_futures[future]
            try:
                handle_result(hub, future.result())
            except Exception as exc:
                warn_count += 1
                logs.append(f"[WARN] {hub['name']} ({hub['url']}) -> {type(exc).__name__}: {exc}")

    js_hub_ids = {h["id"] for h in hubs if h.get("js")}

    def enrich(cand):
        prefer_pw = bool(use_playwright and cand.get("sourceHub") in js_hub_ids)
        fetched = fetch_document(cand["officialUrl"], timeout=10, prefer_playwright=prefer_pw)
        text = fetched.get("text") or ""
        assessment = assess_candidate(cand, text)
        cand = apply_assessment(cand, assessment)
        cand["linkStatus"] = fetched.get("linkStatus")
        if assessment["rejected"]:
            cand["rejectReason"] = assessment["rejectReason"]
        return cand, text

    with ThreadPoolExecutor(max_workers=max(2, workers)) as enrich_pool:
        enriched_pairs = list(enrich_pool.map(enrich, candidates))

    if use_gemini and gemini_available():
        candidates, gstats = enrich_batch_with_gemini(enriched_pairs, max_items=gemini_limit)
        logs.append(
            f"[GEMINI] Model={gstats.get('model')} checked={gstats['checked']} "
            f"verified={gstats['verified']} rejected={gstats['rejected']}"
        )
    else:
        candidates = [c for c, _ in enriched_pairs]

    for cand in candidates:
        cand["category"] = classify_category(cand.get("title") or "", cand.get("category") or "creative_writing")

    # Merge with previous cache so arts runs do not wipe scholarship history
    prior = []
    if merge_pending and os.path.exists(CANDIDATES_FILE):
        try:
            with open(CANDIDATES_FILE, encoding="utf-8") as handle:
                prior = json.load(handle)
        except Exception:
            prior = []
    merged = prior + candidates
    # de-dupe by url
    by_url = {}
    for cand in merged:
        url = (cand.get("officialUrl") or "").rstrip("/").lower()
        if url:
            by_url[url] = cand
    merged = list(by_url.values())
    merged.sort(key=lambda c: c.get("confidenceScore", 0), reverse=True)
    queued = publishable_scans(merged)
    high_count = sum(1 for c in queued if c.get("confidenceTier") == "high")
    mix = {}
    for item in queued:
        mix[item.get("category")] = mix.get(item.get("category"), 0) + 1
    logs.append(
        f"[ENRICH] Read {len(candidates)} new + {len(prior)} cached -> "
        f"{len(queued)} balanced listings ({high_count} high). Mix: {mix}"
    )

    with open(CANDIDATES_FILE, "w", encoding="utf-8") as f:
        json.dump(merged, f, indent=2, ensure_ascii=False)

    logs.append(f"[CATALOG] Re-checking {len(existing)} curated official links...")
    catalog_rows, catalog_findings = watch_catalog(existing, timeout=8, workers=6)
    findings = [
        {
            "type": "new",
            "source": cand.get("organizer") or "Scan",
            "title": cand.get("title"),
            "detail": ", ".join(cand.get("scanReasons") or []),
        }
        for cand in queued[:20]
    ] + catalog_findings
    logs.append(
        f"[CATALOG] {sum(1 for row in catalog_rows if row.get('linkStatus') == 'ok')} live links."
    )
    completed_at = datetime.now(timezone.utc)
    duration = max(int((completed_at - started_at).total_seconds()), 1)

    run_summary = {
        "id": f"run-{int(started_at.timestamp())}",
        "startedAt": started_at.isoformat(),
        "completedAt": completed_at.isoformat(),
        "durationSec": duration,
        "status": "warning" if warn_count > len(hubs) // 2 else "success",
        "trigger": "Nationwide discovery scan",
        "sourcesChecked": len(hubs),
        "foundCount": len(queued),
        "updatedCount": 0,
        "brokenLinksCount": warn_count,
        "logs": logs,
        "hubStats": stats,
        "playwright": pw_note,
    }
    write_app_scan(run_summary, catalog_rows, findings, queued)

    if post_url and candidates:
        payload = json.dumps({"candidates": candidates, "run": run_summary}).encode("utf-8")
        headers = {"Content-Type": "application/json"}
        if post_token:
            headers["X-Scraper-Token"] = post_token
        req = urllib.request.Request(post_url, data=payload, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                print(f"Posted {len(candidates)} candidates to {post_url} -> HTTP {resp.status}")
        except urllib.error.URLError as err:
            print(f"Failed to POST candidates to {post_url}: {err}")

    print(
        f"Scraped {len(candidates)} page(s) from {len(hubs)} hubs, "
        f"queued {len(queued)} school listing(s) in {duration}s ({warn_count} warnings)."
    )
    print(f"Saved candidates -> {CANDIDATES_FILE}")
    print(f"Saved scan report -> {SCAN_REPORT_FILE}")
    shutdown_playwright()
    return run_summary


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="MyArk nationwide school-opportunity scanner")
    ap.add_argument("--self-check", action="store_true", help="Run extractor tests and exit")
    ap.add_argument("--list-hubs", action="store_true", help="Print hub counts and exit")
    ap.add_argument("--rebalance-queue", action="store_true", help="Rebuild pending-scans with category quotas")
    ap.add_argument("--arts-only", action="store_true", help="Crawl arts/film/dance/music hubs only")
    ap.add_argument("--catalog-only", action="store_true", help="Re-check catalog links only")
    ap.add_argument("--central-only", action="store_true", help="Central hubs only")
    ap.add_argument("--no-states", action="store_true", help="Skip state portals")
    ap.add_argument("--no-arts", action="store_true", help="Skip film/dance/music/culture hubs")
    ap.add_argument("--no-debate-tech", action="store_true", help="Skip debate/MUN/private olympiad hubs")
    ap.add_argument("--no-subpages", action="store_true", help="Skip sub-page discovery")
    ap.add_argument("--deep", action="store_true", help="Deeper crawl (more subpages + 2nd level)")
    ap.add_argument("--no-playwright", action="store_true", help="Disable Playwright even for JS hubs")
    ap.add_argument("--no-gemini", action="store_true", help="Disable Gemini AI verification even if GEMINI_API_KEY is set")
    ap.add_argument("--gemini-limit", type=int, default=40, help="Max shortlisted candidates to verify with Gemini")
    ap.add_argument("--workers", type=int, default=6, help="Parallel workers for static hubs")
    ap.add_argument("--post-url", default=os.environ.get("MYARK_INGEST_URL"), help="Optional ingest URL")
    ap.add_argument("--token", default=os.environ.get("MYARK_SCRAPER_TOKEN"), help="Optional X-Scraper-Token")
    args = ap.parse_args()
    if args.self_check:
        self_check()
    elif args.list_hubs:
        s = hub_stats()
        print(
            f"Hubs: {s['total']} | central {s['central']} | state {s['states']} | "
            f"arts {s['arts']} | debate/tech {s['debate_tech']} | js-flagged {s['playwright_flagged']}"
        )
        print(f"Playwright installed: {playwright_status()} | Gemini configured: {gemini_available()}")
    elif args.rebalance_queue:
        rebalance_pending_from_cache()
    elif args.catalog_only:
        run_catalog_scan(use_gemini=not args.no_gemini, gemini_limit=args.gemini_limit)
    else:
        arts_only = args.arts_only
        run_scrape(
            include_central=not arts_only,
            include_states=not args.central_only and not args.no_states and not arts_only,
            include_arts=not args.no_arts or arts_only,
            include_debate_tech=not args.no_debate_tech or arts_only,
            follow_subpages=not args.no_subpages,
            deep=args.deep,
            use_playwright=not args.no_playwright,
            use_gemini=not args.no_gemini,
            gemini_limit=args.gemini_limit,
            workers=args.workers,
            post_url=args.post_url,
            post_token=args.token,
            merge_pending=True,
        )


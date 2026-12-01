"""
Optional Gemini AI verification & structured extraction for MyArk.
Activated automatically when GEMINI_API_KEY (or GOOGLE_API_KEY) is set.
Falls back cleanly to the deterministic rule engine if no key is set or on API errors.
"""

from __future__ import annotations

import json
import os
import re
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone

try:
    import requests
    _HAS_REQUESTS = True
except Exception:
    _HAS_REQUESTS = False
    from urllib import request as urlrequest

DEFAULT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")

VALID_CATEGORIES = [
    "scholarships",
    "olympiads",
    "tech_science",
    "debate_mun",
    "dance_arts",
    "music_theatre",
    "film_auditions",
    "foreign_exchanges",
    "creative_writing",
]

_RESPONSE_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "isSchoolOpportunity": {"type": "BOOLEAN"},
        "isOpenOrUpcoming": {"type": "BOOLEAN"},
        "rejectReason": {"type": "STRING"},
        "cleanTitle": {"type": "STRING"},
        "category": {"type": "STRING", "enum": VALID_CATEGORIES},
        "deadline": {"type": "STRING"},
        "grades": {"type": "ARRAY", "items": {"type": "INTEGER"}},
        "gradeRange": {"type": "STRING"},
        "feeAmount": {"type": "INTEGER"},
        "prize": {"type": "STRING"},
        "eligibilitySummary": {"type": "ARRAY", "items": {"type": "STRING"}},
        "pipeline": {"type": "ARRAY", "items": {"type": "STRING"}},
        "confidence": {"type": "INTEGER"},
    },
    "required": [
        "isSchoolOpportunity",
        "isOpenOrUpcoming",
        "rejectReason",
        "cleanTitle",
        "category",
        "deadline",
        "grades",
        "gradeRange",
        "feeAmount",
        "prize",
        "eligibilitySummary",
        "pipeline",
        "confidence",
    ],
}


def _read_dotenv_value(keys: tuple[str, ...]) -> str:
    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    env_path = os.path.join(root_dir, ".env")
    if not os.path.exists(env_path):
        return ""
    try:
        with open(env_path, "r", encoding="utf-8") as handle:
            for raw_line in handle:
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                k = k.strip()
                if k in keys:
                    return v.strip().strip('"').strip("'")
    except Exception:
        return ""
    return ""


def get_api_key() -> str:
    env_val = (os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY") or "").strip()
    if env_val:
        return env_val
    return _read_dotenv_value(("GEMINI_API_KEY", "GOOGLE_API_KEY"))


def gemini_available() -> bool:
    return bool(get_api_key())


def _post_gemini(payload: dict, api_key: str, model: str, timeout: int = 25) -> dict | None:
    endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    body = json.dumps(payload).encode("utf-8")

    for attempt in range(2):
        try:
            if _HAS_REQUESTS:
                resp = requests.post(
                    endpoint,
                    data=body,
                    headers={"Content-Type": "application/json"},
                    timeout=timeout,
                )
                if resp.status_code == 429 and attempt == 0:
                    time.sleep(1.5)
                    continue
                if resp.status_code >= 400:
                    return None
                return resp.json()
            else:
                req = urlrequest.Request(
                    endpoint,
                    data=body,
                    headers={"Content-Type": "application/json"},
                    method="POST",
                )
                with urlrequest.urlopen(req, timeout=timeout) as resp:
                    return json.loads(resp.read().decode("utf-8"))
        except Exception:
            if attempt == 0:
                time.sleep(0.8)
                continue
            return None
    return None


def analyze_opportunity(title: str, url: str, page_text: str, organizer: str = "", model: str = DEFAULT_MODEL) -> dict | None:
    """Ask Gemini to verify K-12 relevance, open status, and extract structured fields."""
    api_key = get_api_key()
    if not api_key or not page_text or len(page_text.strip()) < 80:
        return None

    today = datetime.now(timezone.utc).strftime("%d %B %Y")
    snippet = re.sub(r"\s+", " ", page_text).strip()[:7500]

    prompt = (
        f"Today is {today}. You are verifying a discovered web page for MyArk, an Indian K-12 "
        f"(Class 1-12) student opportunities directory (olympiads, scholarships, hackathons, science fairs, "
        f"debates/MUNs, arts/dance/music/film contests, foreign exchange programs).\n\n"
        f"Source Organizer: {organizer or 'Unknown'}\n"
        f"Discovered Title: {title}\n"
        f"URL: {url}\n\n"
        f"Page Text:\n{snippet}\n\n"
        "Instructions:\n"
        "1. Set isSchoolOpportunity=true ONLY if this is an opportunity/contest/scholarship/program for "
        "school students (Classes 1-12). Reject teacher training, recruitment, tenders, college/PhD-only, "
        "general news, or past result lists.\n"
        "2. Set isOpenOrUpcoming=false if the registration deadline has clearly passed relative to today "
        "(or if it is an old/archived edition with no current registration).\n"
        "3. Extract ONLY facts stated in the text. Use empty string '' for unknown deadline/prize/gradeRange, "
        "empty array [] for unknown grades, and -1 for unknown feeAmount (0 if explicitly free).\n"
        "4. Format deadline as 'DD Month YYYY' (e.g. '15 December 2026') when known.\n"
        "5. Provide 2-3 concise eligibilitySummary bullets and 2-3 pipeline steps."
    )

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.1,
            "responseMimeType": "application/json",
            "responseSchema": _RESPONSE_SCHEMA,
        },
    }

    raw = _post_gemini(payload, api_key, model=model)
    if not raw:
        return None
    try:
        text = raw["candidates"][0]["content"]["parts"][0]["text"]
        data = json.loads(text)
        if isinstance(data, dict):
            return data
    except Exception:
        return None
    return None


def apply_gemini_result(cand: dict, ai: dict) -> dict:
    """Merge verified Gemini structured extraction into a candidate dict."""
    updated = dict(cand)
    reasons = list(updated.get("scanReasons") or [])

    if not ai.get("isSchoolOpportunity") or not ai.get("isOpenOrUpcoming"):
        updated["rejectReason"] = (ai.get("rejectReason") or "").strip() or (
            "Closed or past deadline (Gemini)" if ai.get("isSchoolOpportunity") else "Not a K-12 student opportunity (Gemini)"
        )
        updated["confidenceTier"] = "low"
        updated["confidenceScore"] = min(updated.get("confidenceScore") or 30, 30)
        return updated

    clean_title = (ai.get("cleanTitle") or "").strip()
    if len(clean_title) >= 12:
        updated["title"] = clean_title[:160]
        updated["shortTitle"] = clean_title[:28]

    cat = ai.get("category")
    if cat in VALID_CATEGORIES:
        updated["category"] = cat

    deadline = (ai.get("deadline") or "").strip()
    if deadline:
        updated["deadline"] = deadline

    grades = [g for g in (ai.get("grades") or []) if isinstance(g, int) and 1 <= g <= 12]
    grade_range = (ai.get("gradeRange") or "").strip()
    if grades:
        updated["eligibleGrades"] = sorted(set(grades))
        updated["gradeRange"] = grade_range or f"Class {min(grades)} - {max(grades)}"

    fee_amt = ai.get("feeAmount")
    if isinstance(fee_amt, int) and fee_amt >= 0:
        updated["feeAmount"] = fee_amt
        updated["fee"] = "Free" if fee_amt == 0 else f"₹{fee_amt}"

    prize = (ai.get("prize") or "").strip()
    if prize:
        updated["prize"] = prize[:140]
        updated["prizeSummary"] = prize[:140]

    elig = [str(x).strip() for x in (ai.get("eligibilitySummary") or []) if str(x).strip()]
    if elig:
        updated["eligibilitySummary"] = elig[:4]

    pipe = [str(x).strip() for x in (ai.get("pipeline") or []) if str(x).strip()]
    if pipe:
        updated["pipeline"] = pipe[:4]

    ai_conf = ai.get("confidence")
    if isinstance(ai_conf, int):
        blended = int(round(((updated.get("confidenceScore") or 60) + max(0, min(100, ai_conf))) / 2))
        updated["confidenceScore"] = max(updated.get("confidenceScore") or 0, blended)
        updated["confidenceTier"] = "high" if updated["confidenceScore"] >= 70 else "medium"

    if "AI verified (Gemini)" not in reasons:
        reasons.append("AI verified (Gemini)")
    updated["scanReasons"] = reasons
    updated["aiVerified"] = True
    return updated


def enrich_batch_with_gemini(
    items: list[tuple[dict, str]],
    max_items: int = 40,
    workers: int = 4,
    model: str = DEFAULT_MODEL,
) -> tuple[list[dict], dict]:
    """
    Run Gemini verification over (candidate, page_text) pairs.
    Only sends non-rejected candidates with page_text > 120 chars, up to max_items.
    Returns (updated_candidates, stats_dict).
    """
    if not gemini_available():
        return [c for c, _ in items], {"enabled": False, "checked": 0, "verified": 0, "rejected": 0}

    eligible_indices = [
        idx
        for idx, (cand, text) in enumerate(items)
        if not cand.get("rejectReason") and len(text or "") >= 120
    ]
    # Prioritize higher-scoring rule candidates first
    eligible_indices.sort(key=lambda i: items[i][0].get("confidenceScore") or 0, reverse=True)
    target_indices = eligible_indices[:max_items]

    results = [dict(c) for c, _ in items]
    verified = 0
    rejected = 0

    def _run(idx: int):
        cand, text = items[idx]
        ai = analyze_opportunity(
            title=cand.get("title") or "",
            url=cand.get("officialUrl") or "",
            page_text=text,
            organizer=cand.get("organizer") or "",
            model=model,
        )
        return idx, ai

    with ThreadPoolExecutor(max_workers=max(1, workers)) as pool:
        futures = [pool.submit(_run, idx) for idx in target_indices]
        for fut in as_completed(futures):
            try:
                idx, ai = fut.result()
                if not ai:
                    continue
                updated = apply_gemini_result(results[idx], ai)
                results[idx] = updated
                if updated.get("rejectReason"):
                    rejected += 1
                else:
                    verified += 1
            except Exception:
                pass

    return results, {
        "enabled": True,
        "model": model,
        "checked": len(target_indices),
        "verified": verified,
        "rejected": rejected,
    }

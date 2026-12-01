#!/usr/bin/env python3
"""Merge pending-scans.json into src/data/opportunities.json (main catalog)."""

from __future__ import annotations

import argparse
import json
import os
import re
from datetime import datetime, timezone

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CATALOG = os.path.join(ROOT, "src", "data", "opportunities.json")
PENDING = os.path.join(ROOT, "src", "data", "pending-scans.json")


def norm_url(url: str) -> str:
    return (url or "").strip().rstrip("/").lower()


def norm_title(title: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (title or "").lower()).strip()


def to_catalog_item(item: dict) -> dict:
    row = dict(item)
    row.pop("rejectReason", None)
    row["fromScan"] = False
    row["isVerified"] = bool(row.get("isVerified")) or row.get("confidenceTier") == "high"
    row["featured"] = bool(row.get("featured"))
    if not row.get("eligibleGrades"):
        row["eligibleGrades"] = [6, 7, 8, 9, 10, 11, 12]
    if not row.get("gradeRange"):
        row["gradeRange"] = "Class 6 - 12"
    if row.get("feeAmount") is None and (row.get("fee") or "").lower() in ("free", "free entry"):
        row["feeAmount"] = 0
    row["importedAt"] = datetime.now(timezone.utc).isoformat()
    row["tags"] = list({*(row.get("tags") or []), "Imported from scan"})
    return row


def import_pending(min_tier: str = "medium", clear_pending: bool = False):
    with open(CATALOG, encoding="utf-8") as handle:
        catalog = json.load(handle)
    with open(PENDING, encoding="utf-8") as handle:
        pending = json.load(handle)

    allowed = {"high"} if min_tier == "high" else {"high", "medium"}
    existing_ids = {x.get("id") for x in catalog}
    existing_urls = {norm_url(x.get("officialUrl")) for x in catalog if x.get("officialUrl")}
    existing_titles = {norm_title(x.get("title")) for x in catalog if x.get("title")}

    added = []
    skipped = 0
    for item in pending:
        tier = item.get("confidenceTier") or "medium"
        score = item.get("confidenceScore") or 0
        cat = item.get("category") or ""
        ok = tier in allowed or (
            tier == "low" and cat != "scholarships" and score >= 35
        )
        if not ok:
            skipped += 1
            continue

        url = norm_url(item.get("officialUrl"))
        title = norm_title(item.get("title"))
        oid = item.get("id")
        if oid in existing_ids or (url and url in existing_urls) or (title and title in existing_titles):
            skipped += 1
            continue

        row = to_catalog_item(item)
        catalog.append(row)
        added.append(row)
        existing_ids.add(row.get("id"))
        if url:
            existing_urls.add(url)
        if title:
            existing_titles.add(title)

    with open(CATALOG, "w", encoding="utf-8") as handle:
        json.dump(catalog, handle, indent=2, ensure_ascii=False)
        handle.write("\n")

    if clear_pending:
        with open(PENDING, "w", encoding="utf-8") as handle:
            json.dump([], handle, indent=2)
            handle.write("\n")

    mix = {}
    for row in added:
        mix[row.get("category")] = mix.get(row.get("category"), 0) + 1

    print(f"Imported {len(added)} newly found into catalog (now {len(catalog)} total). Skipped {skipped}.")
    print("Imported mix:", mix)
    return added


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Import pending scans into opportunities.json")
    ap.add_argument("--min-tier", choices=("high", "medium"), default="medium")
    ap.add_argument("--clear-pending", action="store_true", help="Empty pending-scans.json after import")
    args = ap.parse_args()
    import_pending(min_tier=args.min_tier, clear_pending=args.clear_pending)

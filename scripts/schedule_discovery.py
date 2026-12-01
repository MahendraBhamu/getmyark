#!/usr/bin/env python3
"""
Run MyArk nationwide discovery on a schedule.

Examples:
  python scripts/schedule_discovery.py --once --deep
  python scripts/schedule_discovery.py --every-hours 6 --deep
  python scripts/schedule_discovery.py --every-hours 12

Windows Task Scheduler (recommended for always-on machines):
  schtasks /Create /TN "MyArkDiscovery" /SC HOURLY /MO 6 /TR "python D:\\myark\\scripts\\schedule_discovery.py --once --deep"
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import time
from datetime import datetime, timezone

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PIPELINE = os.path.join(os.path.dirname(__file__), "scraper_pipeline.py")
SEO = os.path.join(os.path.dirname(__file__), "generate-seo.mjs")


def run_once(deep=False, no_playwright=False, workers=6):
    cmd = [sys.executable, PIPELINE]
    if deep:
        cmd.append("--deep")
    if no_playwright:
        cmd.append("--no-playwright")
    cmd.extend(["--workers", str(workers)])
    print(f"[{datetime.now(timezone.utc).isoformat()}] Starting discovery: {' '.join(cmd)}", flush=True)
    env = os.environ.copy()
    env["PYTHONUNBUFFERED"] = "1"
    result = subprocess.run(cmd, cwd=ROOT, env=env)
    if result.returncode != 0:
        print(f"Discovery exited with code {result.returncode}")
        return result.returncode

    # Refresh sitemap so new pending finds are discoverable after publish
    if os.path.exists(SEO):
        seo = subprocess.run(["node", SEO], cwd=ROOT)
        if seo.returncode != 0:
            print(f"SEO refresh exited with code {seo.returncode}")
    return 0


def main():
    ap = argparse.ArgumentParser(description="Schedule MyArk discovery crawls")
    ap.add_argument("--once", action="store_true", help="Run one discovery pass and exit")
    ap.add_argument("--every-hours", type=float, default=0, help="Loop forever, sleeping this many hours between runs")
    ap.add_argument("--deep", action="store_true", help="Deeper crawl each run")
    ap.add_argument("--no-playwright", action="store_true", help="Disable Playwright")
    ap.add_argument("--workers", type=int, default=6)
    args = ap.parse_args()

    if args.once or args.every_hours <= 0:
        raise SystemExit(run_once(deep=args.deep, no_playwright=args.no_playwright, workers=args.workers))

    print(f"Scheduler armed: every {args.every_hours} hour(s). Ctrl+C to stop.")
    while True:
        code = run_once(deep=args.deep, no_playwright=args.no_playwright, workers=args.workers)
        print(f"Sleeping {args.every_hours} hour(s)… (last exit={code})")
        time.sleep(max(args.every_hours, 0.1) * 3600)


if __name__ == "__main__":
    main()

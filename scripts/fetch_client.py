"""
Hybrid page fetch for MyArk.
1) Fast HTTP (requests with connection pooling, retries, SSL fallback; urllib fallback)
2) Dedicated-thread Playwright Chromium worker(s) when hub is JS-flagged,
   body looks like a JS shell, or --playwright forced.

Using dedicated Playwright worker thread(s) guarantees sync_playwright greenlets
never cross thread boundaries under ThreadPoolExecutor.
"""

from __future__ import annotations

import atexit
import concurrent.futures
import queue
import ssl
import threading
import time
from urllib import error as urlerror
from urllib import request as urlrequest

try:
    import requests
    from requests.adapters import HTTPAdapter
    from urllib3.util.retry import Retry
    import urllib3

    urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
    _HAS_REQUESTS = True
except Exception:
    _HAS_REQUESTS = False

_playwright_available = None
_thread_local = threading.local()

USER_AGENT = (
    "MyArkScanner/3.0 (school-opportunity discovery; +https://myark.in) "
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
)

BROWSER_USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)

_BLOCKED_RESOURCE_TYPES = {"image", "media", "font"}


def playwright_status():
    global _playwright_available
    if _playwright_available is not None:
        return _playwright_available
    try:
        from playwright.sync_api import sync_playwright  # noqa: F401

        _playwright_available = True
    except Exception:
        _playwright_available = False
    return _playwright_available


class _PlaywrightPool:
    """Runs sync_playwright inside dedicated worker threads so greenlets never cross threads."""

    def __init__(self, size: int = 2):
        self._size = max(1, size)
        self._queue: queue.Queue = queue.Queue()
        self._threads: list[threading.Thread] = []
        self._lock = threading.Lock()
        self._started = False

    def _ensure_started(self):
        with self._lock:
            if self._started:
                return
            for i in range(self._size):
                t = threading.Thread(target=self._worker_loop, name=f"myark-pw-{i}", daemon=True)
                t.start()
                self._threads.append(t)
            self._started = True

    def _worker_loop(self):
        from playwright.sync_api import sync_playwright

        pw = None
        browser = None

        def start_browser():
            nonlocal pw, browser
            close_browser()
            pw = sync_playwright().start()
            browser = pw.chromium.launch(
                headless=True,
                args=["--disable-dev-shm-usage", "--no-sandbox"],
            )

        def close_browser():
            nonlocal pw, browser
            try:
                if browser is not None:
                    browser.close()
            except Exception:
                pass
            try:
                if pw is not None:
                    pw.stop()
            except Exception:
                pass
            browser = None
            pw = None

        def fetch_once(url: str, timeout_ms: int, wait_ms: int):
            nonlocal browser
            if browser is None or not browser.is_connected():
                start_browser()
            context = browser.new_context(
                user_agent=BROWSER_USER_AGENT,
                ignore_https_errors=True,
                locale="en-IN",
                viewport={"width": 1280, "height": 800},
            )
            page = context.new_page()
            try:
                page.route(
                    "**/*",
                    lambda route: route.abort()
                    if route.request.resource_type in _BLOCKED_RESOURCE_TYPES
                    else route.continue_(),
                )
                page.set_default_timeout(timeout_ms)
                response = page.goto(url, wait_until="domcontentloaded")
                page.wait_for_timeout(wait_ms)
                try:
                    page.evaluate("window.scrollTo(0, document.body.scrollHeight / 2)")
                    page.wait_for_timeout(350)
                except Exception:
                    pass
                html = page.content()
                final_url = page.url
                code = response.status if response else 200
                return {
                    "ok": 200 <= code < 400 and bool(html),
                    "httpStatus": code,
                    "finalUrl": final_url,
                    "html": html,
                    "data": html.encode("utf-8", errors="replace"),
                    "contentType": "text/html",
                    "linkStatus": "ok" if 200 <= code < 400 else "broken",
                    "via": "playwright",
                    "error": "",
                    "isPdf": False,
                }
            finally:
                try:
                    context.close()
                except Exception:
                    pass

        try:
            while True:
                job = self._queue.get()
                if job is None:
                    self._queue.task_done()
                    break
                url, timeout_ms, wait_ms, fut = job
                try:
                    try:
                        res = fetch_once(url, timeout_ms, wait_ms)
                    except Exception as exc:
                        # Recover from crashed browser/connection once
                        msg = str(exc).lower()
                        if "closed" in msg or "crashed" in msg or "target" in msg:
                            start_browser()
                            res = fetch_once(url, timeout_ms, wait_ms)
                        else:
                            raise
                    if not fut.done():
                        fut.set_result(res)
                except Exception as exc:
                    if not fut.done():
                        fut.set_result({
                            "ok": False,
                            "httpStatus": 0,
                            "finalUrl": url,
                            "html": "",
                            "data": b"",
                            "contentType": "text/html",
                            "linkStatus": "unreachable",
                            "via": "playwright",
                            "error": f"{type(exc).__name__}: {exc}",
                        })
                finally:
                    self._queue.task_done()
        finally:
            close_browser()

    def submit(self, url: str, timeout_ms: int = 22000, wait_ms: int = 1500) -> dict:
        self._ensure_started()
        fut: concurrent.futures.Future = concurrent.futures.Future()
        self._queue.put((url, timeout_ms, wait_ms, fut))
        return fut.result(timeout=(timeout_ms / 1000.0) + 15.0)

    def shutdown(self):
        with self._lock:
            if not self._started:
                return
            for _ in self._threads:
                self._queue.put(None)
            for t in self._threads:
                t.join(timeout=8.0)
            self._threads.clear()
            self._started = False


_pw_pool = _PlaywrightPool(size=2)
atexit.register(_pw_pool.shutdown)


def shutdown_playwright():
    _pw_pool.shutdown()


def _get_session():
    sess = getattr(_thread_local, "session", None)
    if sess is None and _HAS_REQUESTS:
        sess = requests.Session()
        retry = Retry(
            total=2,
            backoff_factor=0.4,
            status_forcelist=(429, 500, 502, 503, 504),
            allowed_methods=frozenset(["GET", "HEAD"]),
            raise_on_status=False,
        )
        adapter = HTTPAdapter(max_retries=retry, pool_connections=16, pool_maxsize=16)
        sess.mount("http://", adapter)
        sess.mount("https://", adapter)
        sess.headers.update({
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/pdf,application/xhtml+xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-IN,en-GB;q=0.9,en;q=0.8",
        })
        _thread_local.session = sess
    return sess


def _fetch_requests(url: str, timeout: int = 12):
    sess = _get_session()
    try:
        try:
            resp = sess.get(url, timeout=timeout, allow_redirects=True, stream=True)
        except requests.exceptions.SSLError:
            # Many Indian .gov.in / .nic.in portals lack complete intermediate chains
            resp = sess.get(url, timeout=timeout, allow_redirects=True, verify=False, stream=True)

        code = resp.status_code
        final_url = resp.url or url
        ctype = (resp.headers.get("Content-Type") or "").lower()
        chunks = []
        total = 0
        max_bytes = 2_000_000
        for chunk in resp.iter_content(chunk_size=65536):
            if not chunk:
                continue
            chunks.append(chunk)
            total += len(chunk)
            if total >= max_bytes:
                break
        resp.close()
        data = b"".join(chunks)
    except Exception as exc:
        return {
            "ok": False,
            "httpStatus": 0,
            "finalUrl": url,
            "html": "",
            "data": b"",
            "contentType": "",
            "linkStatus": "unreachable",
            "via": "requests",
            "error": f"{type(exc).__name__}: {exc}",
        }

    head = data.lstrip()[:16].lower()
    looks_html = head.startswith(b"<!doctype") or head.startswith(b"<html") or head.startswith(b"<head")
    is_pdf = (data.lstrip()[:4] == b"%PDF") or (("pdf" in ctype or url.lower().split("?")[0].endswith(".pdf")) and not looks_html)
    if is_pdf:
        html = ""
    else:
        enc = resp.encoding or "utf-8"
        try:
            html = data.decode(enc, errors="replace")
        except LookupError:
            html = data.decode("utf-8", errors="replace")

    ok = 200 <= code < 400
    return {
        "ok": ok,
        "httpStatus": code,
        "finalUrl": final_url,
        "html": html,
        "data": data,
        "contentType": ctype,
        "linkStatus": "ok" if ok else "broken",
        "via": "requests",
        "error": "" if ok else f"HTTP {code}",
        "isPdf": is_pdf,
    }


def fetch_urllib(url, timeout=12):
    if _HAS_REQUESTS:
        return _fetch_requests(url, timeout=timeout)

    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    req = urlrequest.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/pdf,application/xhtml+xml;q=0.9,*/*;q=0.8",
        },
    )
    last_exc = None
    for attempt in range(2):
        try:
            with urlrequest.urlopen(req, timeout=timeout, context=ctx) as resp:
                code = getattr(resp, "status", 200) or 200
                final_url = resp.geturl()
                ctype = (resp.headers.get("Content-Type") or "").lower()
                data = resp.read(2_000_000)
            break
        except urlerror.HTTPError as exc:
            return {
                "ok": False,
                "httpStatus": exc.code,
                "finalUrl": url,
                "html": "",
                "data": b"",
                "contentType": "",
                "linkStatus": "broken",
                "via": "urllib",
                "error": f"HTTP {exc.code}",
            }
        except Exception as exc:
            last_exc = exc
            if attempt == 0:
                time.sleep(0.4)
    else:
        return {
            "ok": False,
            "httpStatus": 0,
            "finalUrl": url,
            "html": "",
            "data": b"",
            "contentType": "",
            "linkStatus": "unreachable",
            "via": "urllib",
            "error": f"{type(last_exc).__name__}: {last_exc}",
        }

    head = data.lstrip()[:16].lower()
    looks_html = head.startswith(b"<!doctype") or head.startswith(b"<html") or head.startswith(b"<head")
    is_pdf = (data.lstrip()[:4] == b"%PDF") or (("pdf" in ctype or url.lower().split("?")[0].endswith(".pdf")) and not looks_html)
    html = "" if is_pdf else data.decode("utf-8", errors="replace")
    return {
        "ok": 200 <= code < 400,
        "httpStatus": code,
        "finalUrl": final_url,
        "html": html,
        "data": data,
        "contentType": ctype,
        "linkStatus": "ok" if 200 <= code < 400 else "broken",
        "via": "urllib",
        "error": "",
        "isPdf": is_pdf,
    }


def fetch_playwright(url, timeout_ms=22000, wait_ms=1500):
    if not playwright_status():
        return {
            "ok": False,
            "httpStatus": 0,
            "finalUrl": url,
            "html": "",
            "data": b"",
            "contentType": "text/html",
            "linkStatus": "unreachable",
            "via": "playwright",
            "error": "Playwright not installed. Run: pip install playwright && playwright install chromium",
        }
    try:
        return _pw_pool.submit(url, timeout_ms=timeout_ms, wait_ms=wait_ms)
    except Exception as exc:
        return {
            "ok": False,
            "httpStatus": 0,
            "finalUrl": url,
            "html": "",
            "data": b"",
            "contentType": "text/html",
            "linkStatus": "unreachable",
            "via": "playwright",
            "error": f"{type(exc).__name__}: {exc}",
        }


def looks_js_shell(html: str) -> bool:
    if not html:
        return True
    text = html.lower()
    if len(html) < 1500:
        return True
    anchor_count = text.count("<a ")
    if anchor_count < 3 and any(k in text for k in ("react", "ng-app", "__next", "__nuxt", "webpack", "vite", "id=\"root\"", "id=\"app\"")):
        return True
    if "enable javascript" in text or "please enable javascript" in text or "just a moment..." in text:
        return True
    return False


def fetch_page(url, *, prefer_playwright=False, timeout=12, force_playwright=False):
    """
    Return html/data for crawling.
    force_playwright / prefer_playwright use Chromium when available.
    Falls back to HTTP; upgrades to Playwright if the first pass looks empty.
    """
    if force_playwright or prefer_playwright:
        pw = fetch_playwright(url)
        if pw.get("ok") and pw.get("html"):
            return pw
        # Fall through to static HTTP if Playwright fails or target is a PDF

    static = fetch_urllib(url, timeout=timeout)
    if static.get("isPdf"):
        return static
    if static.get("ok") and not looks_js_shell(static.get("html") or ""):
        return static

    if playwright_status():
        pw = fetch_playwright(url)
        if pw.get("ok") and pw.get("html"):
            return pw
        if not static.get("ok"):
            return pw
    return static

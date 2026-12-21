"""Check public MahaDBT scheme pages; store fingerprints, not page text or applicant data."""
import datetime as dt
import hashlib
import json
import re
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
from html.parser import HTMLParser
from pathlib import Path

HOST = "mahadbt.maharashtra.gov.in"
BASE = "https://" + HOST
AGENT = "ShivaarSourceCheck/1.0 (+https://www.myshivaar.com)"
PATH = "/Farmer/SchemeData/SchemeData"
SOURCES = {
    "pdmc": "E9DDFA703C38E51AC7B56240D6D84F28",
    "state-mechanisation": "E9DDFA703C38E51A147B39AD4D6A9082",
    "smam": "E9DDFA703C38E51A23C0254248DAFF28",
    "orchard": "E9DDFA703C38E51AD8FABF0B538FA508",
    "birsa": "E9DDFA703C38E51ACA98B76653871714",
}
OUT = Path("data/government-source-status.json")
MAX_BYTES = 2_000_000

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

OPENER = urllib.request.build_opener(NoRedirect())

def fetch(url):
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme != "https" or parsed.netloc != HOST:
        raise ValueError("unexpected host")
    req = urllib.request.Request(url, headers={"User-Agent": AGENT, "Accept": "text/html,text/plain"})
    with OPENER.open(req, timeout=25) as response:
        raw = response.read(MAX_BYTES + 1)
        if len(raw) > MAX_BYTES:
            raise ValueError("response too large")
        return raw.decode(response.headers.get_content_charset() or "utf-8", errors="strict")

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.parts = []
        self.links = set()

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.skip += 1
        if tag == "a" and not self.skip:
            href = dict(attrs).get("href") or ""
            u = urllib.parse.urlsplit(urllib.parse.urljoin(BASE + PATH, href))
            key = urllib.parse.parse_qs(u.query).get("str", [""])[0]
            if u.scheme == "https" and u.netloc == HOST and u.path.lower() == PATH.lower() and re.fullmatch(r"[A-Fa-f0-9]{32}", key):
                self.links.add(key.upper())

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self.skip:
            self.skip -= 1

    def handle_data(self, data):
        if not self.skip and data.strip():
            self.parts.append(" ".join(data.split()))

TITLES = {
    "pdmc": ("प्रती थेंब अधिक पिक", "प्रति थेंब अधिक पीक", "per drop more crop"),
    "state-mechanisation": ("राज्य कृषी यांत्रिकीकरण", "state agriculture mechanization", "state agriculture mechanisation"),
    "smam": ("कृषी यांत्रिकीकरण उप-अभियान", "sub-mission on farm mechanization", "sub mission on farm mechanization", "sub-mission on farm mechanisation"),
    "orchard": ("भाऊसाहेब फुंडकर", "bhausaheb fundkar", "bhausaheb phundkar", "bhausaheb phundkar"),
    "birsa": ("बिरसा मुंडा", "birsa munda"),
}

def normalize(text):
    return " ".join(unicodedata.normalize("NFKC", text).replace("\u200b", "").replace("\u200c", "").replace("\u200d", "").split()).casefold()

def fingerprint(html, name):
    page = Page()
    page.feed(html)
    text = normalize(" ".join(page.parts))
    # Accept either public language, but require ordered substantive sections.
    for about, benefits, eligibility, documents, related in [
        (("योजनेबद्दल", "योजने बद्दल"), ("अनुदान",), ("पात्रता",), ("आवश्यक कागदपत्रे", "आवश्यक कागदपत्र"), ("related documents", "संबंधित कागदपत्रे")),
        (("about scheme", "about the scheme"), ("benefits", "subsidy"), ("eligibility",), ("documents required", "required documents"), ("related documents",)),
    ]:
        def first(markers, offset=0):
            hits = [text.find(m, offset) for m in markers]
            return min((x for x in hits if x >= 0), default=-1)
        a = first(about)
        if a < 0 or not any(normalize(title) in text[max(0, a-250):a] for title in TITLES[name]):
            continue
        b = first(benefits, a+len(about[0]))
        e = first(eligibility, b+1) if b >= 0 else -1
        d = first(documents, e+1) if e >= 0 else -1
        z = first(related, d+1) if d >= 0 else -1
        if not (a < b < e < d < z and z-d >= 35 and z-a >= 150):
            continue
        # Include the notice and directory so changes to either are flagged.
        section = text[:z]
        return hashlib.sha256(section.encode("utf-8")).hexdigest(), page.links
    raise ValueError("expected scheme title and ordered content sections missing")


def main():
    previous = json.loads(OUT.read_text()) if OUT.exists() else {}
    old_rows = previous.get("sources", {})
    now = dt.datetime.now(dt.timezone.utc).isoformat()
    result = {"attemptedAt": now, "sources": {}, "discoveredSchemeIds": previous.get("discoveredSchemeIds", [])}
    robots = urllib.robotparser.RobotFileParser()
    robots.set_url(BASE + "/robots.txt")
    allowed = False
    try:
        robots.parse(fetch(BASE + "/robots.txt").splitlines())
        allowed = True
    except urllib.error.HTTPError as exc:
        print(f"robots HTTP status: {exc.code}")
        if exc.code in (404, 410):
            robots.parse([])
            allowed = True
    except Exception as exc:
        print(f"robots check failed: {type(exc).__name__}")
    links = set()
    successes = 0
    for name, key in SOURCES.items():
        old = old_rows.get(name, {})
        url = BASE + PATH + "?str=" + key
        row = {**old, "attemptedAt": now}
        try:
            if not allowed or not robots.can_fetch(AGENT, url):
                row["status"] = "blocked"
                print(f"{name}: robots unavailable or disallowed")
            else:
                digest, found = fingerprint(fetch(url), name)
                links.update(found)
                successes += 1
                changed = bool(old.get("fingerprint") and old["fingerprint"] != digest)
                row.update(status="ok", lastSuccessAt=now, fingerprint=digest,
                           reviewRequired=bool(old.get("reviewRequired") or changed or not old.get("fingerprint")))
        except urllib.error.HTTPError as exc:
            row["status"] = "unavailable"
            print(f"{name}: HTTP {exc.code}")
        except Exception as exc:
            row["status"] = "unavailable"
            print(f"{name}: {type(exc).__name__}" + (f" ({exc})" if isinstance(exc, ValueError) else ""))
        result["sources"][name] = row
        time.sleep(max(3, robots.crawl_delay(AGENT) or 0))
    if successes:
        result["discoveredSchemeIds"] = sorted(links)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")
    print(f"Successful checks: {successes}/{len(SOURCES)}; discovered scheme references: {len(links)}")
    return 0 if successes == len(SOURCES) else 1

if __name__ == "__main__":
    raise SystemExit(main())

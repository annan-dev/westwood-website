#!/usr/bin/env python3
"""Builds the static site in /site from the page fragments in tools/pages.

Run from the repo root:  python3 tools/build_site.py

Each fragment starts with a JSON header, a line with three dashes, then the
HTML that goes inside <main>. The builder adds the <head> (SEO tags, JSON-LD),
header, breadcrumbs and footer, so those stay identical on every page.
In fragments, {{r}} is the relative path back to the site root.
"""
import html, json, re, pathlib, datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "pages"
OUT = ROOT / "site"
BASE = "https://www.westwoodmedicalgroup.com"   # production host, used for canonicals
TODAY = datetime.date.today().isoformat()
YEAR = datetime.date.today().year

AVA = "https://www.avaconnect.ca/"
JANE = "https://westwoodmedicalclinic.janeapp.com/#staff_member/1"

# (path, menu label, shown in the wide-screen header bar)
NAV = [
    ("", "Home", False),
    ("family-medicine/", "Family medicine", True),
    ("specialists/", "Specialists", True),
    ("skin-treatments/", "Skin treatments", False),
    ("physiotherapy/", "Physiotherapy", False),
    ("new-patients/", "New patients", True),
    ("policies/", "Policies", False),
    ("pricing/", "Pricing", False),
    ("careers/", "Careers", False),
    ("resources/", "Resources", False),
    ("faq/", "FAQ", False),
    ("partnerships/", "Partnerships", False),
    ("contact/", "Contact", True),
]

CLINIC = {
    "@type": ["MedicalClinic", "LocalBusiness"],
    "@id": BASE + "/#clinic",
    "name": "Westwood Medical Clinic",
    "alternateName": ["Westwood Medical", "Westwood Medical Clinic (Richmond)", "Westwood Medical Group"],
    "url": BASE + "/",
    "logo": BASE + "/assets/logo/logo-original.png",
    "image": BASE + "/images/og-1200x630.jpg",
    "description": "Family medicine clinic in Richmond, BC offering longitudinal primary care, specialist "
                   "consultations by referral, skin treatments and physiotherapy.",
    "telephone": "+1-604-330-2095",
    "faxNumber": "+1-604-687-0769",
    "email": "info@westwoodmedicalgroup.com",
    "priceRange": "$$",
    "currenciesAccepted": "CAD",
    "isAcceptingNewPatients": False,
    "address": {"@type": "PostalAddress", "streetAddress": "Unit 135 - 8120 Cook Road",
                "addressLocality": "Richmond", "addressRegion": "BC", "postalCode": "V6Y 1T9",
                "addressCountry": "CA"},
    "geo": {"@type": "GeoCoordinates", "latitude": 49.1662262, "longitude": -123.1352266},
    "hasMap": "https://www.google.com/maps/search/?api=1&query=Westwood+Medical+Clinic+8120+Cook+Rd+%23135+Richmond+BC+V6Y+1T9",
    "areaServed": {"@type": "City", "name": "Richmond", "containedInPlace": {"@type": "AdministrativeArea", "name": "British Columbia"}},
    "openingHoursSpecification": [{"@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "opens": "09:00", "closes": "16:00"}],
    "specialOpeningHoursSpecification": [
        {"@type": "OpeningHoursSpecification", "validFrom": d, "validThrough": d, "opens": "00:00", "closes": "00:00"}
        for d in ("2026-11-11", "2026-12-24", "2026-12-25")],
    "medicalSpecialty": ["https://schema.org/PrimaryCare", "https://schema.org/Infectious",
                         "https://schema.org/Dermatology", "https://schema.org/Physiotherapy"],
    "availableService": [
        {"@type": "MedicalTherapy", "name": "Family medicine", "url": BASE + "/family-medicine/"},
        {"@type": "MedicalTherapy", "name": "Internal medicine consultations", "url": BASE + "/specialists/internal-medicine/"},
        {"@type": "MedicalTherapy", "name": "Infectious diseases consultations", "url": BASE + "/specialists/infectious-diseases/"},
        {"@type": "MedicalProcedure", "name": "Botox and anti-aging skin treatments", "url": BASE + "/skin-treatments/"},
        {"@type": "PhysicalTherapy", "name": "Physiotherapy", "url": BASE + "/physiotherapy/"},
    ],
    "contactPoint": [
        {"@type": "ContactPoint", "contactType": "reception", "telephone": "+1-604-330-2095",
         "email": "info@westwoodmedicalgroup.com", "availableLanguage": "English"},
        {"@type": "ContactPoint", "contactType": "physiotherapy", "telephone": "+1-604-499-7476",
         "email": "westwoodphysio@gmail.com"},
    ],
}
WEBSITE = {"@type": "WebSite", "@id": BASE + "/#website", "name": "Westwood Medical Clinic",
           "alternateName": "Westwood Medical", "url": BASE + "/", "inLanguage": "en-CA",
           "publisher": {"@id": BASE + "/#clinic"}}


def strip_tags(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def load(path):
    head, body = path.read_text(encoding="utf-8").split("\n---\n", 1)
    meta = json.loads(head)
    return meta, body


def render(meta, body, names):
    p = meta["path"]                      # "" or "pricing/" or "specialists/internal-medicine/"
    is404 = meta.get("is404", False)
    depth = p.count("/")
    r = "../" * depth if not is404 else "/"
    url = BASE + "/" + p
    title, desc = meta["title"], meta["desc"]
    esc = lambda s: html.escape(s, quote=True)

    # breadcrumbs
    crumbs_html, crumb_ld = "", None
    if p and not is404:
        parts = p.strip("/").split("/")
        trail = [("", "Home")] + [("/".join(parts[:i + 1]) + "/", names["/".join(parts[:i + 1]) + "/"]) for i in range(len(parts))]
        items = []
        for i, (tp, tn) in enumerate(trail):
            if i < len(trail) - 1:
                items.append(f'<li><a href="{r}{tp}">{tn}</a></li>')
            else:
                items.append(f'<li aria-current="page">{tn}</li>')
        crumbs_html = f'<nav class="crumbs" aria-label="Breadcrumb"><ol>{"".join(items)}</ol></nav>\n'
        crumb_ld = {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": tn, "item": BASE + "/" + tp} for i, (tp, tn) in enumerate(trail)]}

    # structured data
    page_ld = {"@type": meta.get("pagetype", "WebPage"), "@id": url + "#webpage", "url": url, "name": title,
               "description": desc, "inLanguage": "en-CA", "isPartOf": {"@id": BASE + "/#website"},
               "about": {"@id": BASE + "/#clinic"}, "dateModified": TODAY,
               "primaryImageOfPage": {"@type": "ImageObject", "url": BASE + "/images/og-1200x630.jpg", "width": 1200, "height": 630}}
    if crumb_ld:
        page_ld["breadcrumb"] = {"@id": url + "#breadcrumb"}
    graph = [CLINIC, WEBSITE, page_ld] + ([crumb_ld] if crumb_ld else [])
    for extra in meta.get("ld", []):
        graph.append(json.loads(json.dumps(extra).replace("{{url}}", url).replace("{{base}}", BASE)))
    if meta.get("faq"):
        qa = re.findall(r"<summary><h3>(.*?)</h3></summary>\s*<div class=\"a\">(.*?)</div>\s*</details>", body, re.S)
        graph.append({"@type": "FAQPage", "@id": url + "#faq", "mainEntity": [
            {"@type": "Question", "name": strip_tags(q), "acceptedAnswer": {"@type": "Answer", "text": strip_tags(a)}} for q, a in qa]})
    ld = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(",", ":"))

    def cur(np):
        if is404:
            return ""
        if np == p or (np and p.startswith(np)):
            return ' aria-current="page"' if np == p else ' aria-current="true"'
        return ""
    main_nav = "".join(f'<a href="{r}{np}"{cur(np)}>{nl}</a>' for np, nl, bar in NAV if bar)
    menu_nav = "".join(f'<a href="{r}{np}"{cur(np)}>{nl}</a>' for np, nl, bar in NAV)
    foot_nav = "".join(f'<li><a href="{r}{np}">{nl}</a></li>' for np, nl, bar in NAV)
    robots = "noindex, follow" if is404 else "index, follow, max-image-preview:large, max-snippet:-1"
    canonical = "" if is404 else f'<link rel="canonical" href="{url}">\n'
    og_url = "" if is404 else f'<meta property="og:url" content="{url}">\n'

    out = f"""<!doctype html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="{robots}">
{canonical}<meta name="theme-color" content="#f7f5ee">
<meta name="format-detection" content="telephone=no">
<meta name="geo.region" content="CA-BC">
<meta name="geo.placename" content="Richmond">
<meta name="geo.position" content="49.1662262;-123.1352266">
<meta name="ICBM" content="49.1662262, -123.1352266">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Westwood Medical Clinic">
<meta property="og:locale" content="en_CA">
<meta property="og:title" content="{esc(meta.get('og', title))}">
<meta property="og:description" content="{esc(desc)}">
{og_url}<meta property="og:image" content="{BASE}/images/og-1200x630.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Westwood Medical Clinic, Richmond, BC">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(meta.get('og', title))}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{BASE}/images/og-1200x630.jpg">
<link rel="icon" href="{r}assets/logo/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{r}assets/logo/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{r}assets/logo/apple-touch-icon.png">
<link rel="manifest" href="{r}site.webmanifest">
<link rel="preload" href="{r}fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{r}fonts/dmsans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}css/site.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="bar">
  <a class="logo" href="{r}" aria-label="Westwood Medical Clinic home"><img class="li" src="{r}assets/logo/icon.svg" alt="" width="372" height="157"><img class="lt" src="{r}assets/logo/text.svg" alt="" width="372" height="123"></a>
  <nav class="main" aria-label="Main">{main_nav}</nav>
  <a class="ww-btn sm book" href="{AVA}" target="_blank" rel="noopener"><span>Book<span class="hide-sm"> appointment</span></span></a>
  <details class="menu"><summary>Menu</summary><nav aria-label="All pages">{menu_nav}</nav></details>
</header>
{crumbs_html}<main id="main">
{body.strip()}
</main>
<footer class="foot">
  <span class="ww-label">Contact</span>
  <h2>Westwood Medical Clinic, Richmond</h2>
  <a class="phone" href="tel:+16043302095" aria-label="Call Westwood Medical Clinic at 604-330-2095">604-330-2095</a>
  <div class="cols">
    <address><span class="ww-label">Visit</span>Westwood Medical Clinic (Richmond)<br>Unit 135 - 8120 Cook Road<br>Richmond, BC V6Y 1T9<br><a href="https://www.google.com/maps/dir/?api=1&amp;destination=Westwood+Medical+Clinic+8120+Cook+Rd+%23135+Richmond+BC+V6Y+1T9" target="_blank" rel="noopener">Get directions</a></address>
    <p><span class="ww-label">Opening hours</span>Mon - Fri<br>9:00 am – 4:00 pm<br>by appointment only</p>
    <p><span class="ww-label">Write</span><a href="mailto:info@westwoodmedicalgroup.com">info@westwoodmedicalgroup.com</a><br>Phone: <a href="tel:+16043302095">604-330-2095</a><br>Fax: 604-687-0769</p>
    <p><span class="ww-label">Physiotherapy</span>Phone: <a href="tel:+16044997476">604-499-7476</a><br><a href="mailto:westwoodphysio@gmail.com">westwoodphysio@gmail.com</a></p>
  </div>
  <div class="btns"><a class="ww-btn light" href="{AVA}" target="_blank" rel="noopener">Book an appointment</a><a class="ww-btn ghost" href="{JANE}" target="_blank" rel="noopener">Book physiotherapy</a><a class="ww-btn ghost" href="{r}contact/">Contact the clinic</a></div>
  <nav class="fnav" aria-label="Footer"><ul>{foot_nav}</ul></nav>
  <div class="legal"><p>For all medical emergencies during and outside of clinic hours, please proceed to the nearest Emergency Department.</p><p>© {YEAR} Westwood Medical Group.</p></div>
</footer>
<script src="{r}js/site.js" defer></script>
</body>
</html>
"""
    return out.replace("{{r}}", r).replace("{{ava}}", AVA).replace("{{jane}}", JANE)


def main():
    pages = [load(f) for f in sorted(SRC.glob("*.html"))]
    names = {m["path"]: m["name"] for m, _ in pages}
    urls = []
    for meta, body in pages:
        if meta.get("is404"):
            dest = OUT / "404.html"
        else:
            dest = OUT / meta["path"] / "index.html"
            urls.append((meta["path"], meta.get("priority", "0.7")))
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(render(meta, body, names), encoding="utf-8")
    order = {np: i for i, (np, _, _) in enumerate(NAV)}
    urls.sort(key=lambda u: (order.get(u[0].split("/")[0] + "/" if u[0] else "", 99), u[0]))
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"<url><loc>{BASE}/{p}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority></url>" for p, pr in urls]
    sm.append("</urlset>")
    (OUT / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf-8")
    print(f"built {len(pages)} pages")


if __name__ == "__main__":
    main()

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

# ---------------------------------------------------------------------------
# Announcement band shown at the very top of every page.
# Edit the text to change it; set NOTICE = "" to remove the band everywhere.
NOTICE = "Holiday closure: the clinic is closed December 24 and December 25, 2026."
# Dates the clinic is closed (YYYY-MM-DD). Used for Google's opening-hours data.
CLOSURES = ["2026-12-24", "2026-12-25"]
# ---------------------------------------------------------------------------

SERVICES = [
    ("services/family-medicine/", "Family medicine"),
    ("services/specialists/", "Specialists"),
    ("services/skin-treatments/", "Skin treatments"),
    ("services/physiotherapy/", "Physiotherapy"),
]
ABOUT = [
    ("about/policies/", "Policies"),
    ("about/pricing/", "Pricing"),
    ("about/careers/", "Careers"),
    ("about/resources/", "Resources"),
    ("about/faq/", "FAQ"),
]
EXTRA = [("partnerships/", "Partnerships"), ("contact/", "Contact")]

WALKIN = "https://www.avaemr.ca/bookings/0805201d-8955-4e9c-b789-022bdd81a73e"
DIRECTIONS = "https://www.google.com/maps/dir/?api=1&amp;destination=Westwood+Medical+Clinic+8120+Cook+Rd+%23135+Richmond+BC+V6Y+1T9"
# Lucide icons (lucide.dev), inlined so no icon font has to load.
ICON = '<svg class="ic" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{}</svg>'
I_MENU = ICON.format('<path d="M4 12h16"/><path d="M4 18h16"/><path d="M4 6h16"/>')
I_CHEV = ICON.format('<path d="m6 9 6 6 6-6"/>')

# Footer link columns: (heading, [(href relative to site root or absolute, label)])
FOOTER = [
    ("Services", [("services/", "All services"), ("services/family-medicine/", "Family medicine"), ("services/family-medicine/#walk-in", "Walk-in patients"),
                  ("services/specialists/", "Specialists"), ("services/specialists/internal-medicine/", "Internal medicine"),
                  ("services/specialists/infectious-diseases/", "Infectious diseases"), ("services/skin-treatments/", "Skin treatments"),
                  ("services/skin-treatments/#botox", "Botox and anti-aging"), ("services/skin-treatments/#cosmetic-fees", "Cosmetic procedure fees"),
                  ("services/physiotherapy/", "Physiotherapy")]),
    ("About", [("about/", "About the clinic"), ("about/policies/", "Clinic policies"), ("about/pricing/", "Pricing"), ("about/pricing/#fees", "Uninsured services and fees"), ("about/pricing/#physiotherapy", "Physiotherapy fees"),
               ("about/careers/", "Careers"), ("about/resources/", "General resources"), ("about/faq/", "FAQ")]),
    ("Policies", [("about/policies/#appointment-scheduling", "Appointment scheduling"), ("about/policies/#virtual-phone-appointments", "Virtual and phone appointments"),
                  ("about/policies/#late-missed-appointments", "Late and missed appointments"), ("about/policies/#medical-records", "Access to medical records"),
                  ("about/policies/#uninsured-services", "Uninsured services"), ("about/policies/#language", "Language and interpreters"),
                  ("about/policies/#locum-physicians", "Locum physicians"), ("about/policies/#students-residents", "Medical students and residents")]),
    ("Resources", [("about/resources/#cervical-screening", "Cervical screening"), ("about/resources/#mammogram", "Mammogram"),
                   ("about/resources/#colon-cancer-screening", "Colon cancer screening"), ("about/resources/#pregnancy-parenting", "Pregnancy and parenting"),
                   ("about/resources/#palliative-care", "Palliative care"), ("about/resources/#vaccinations", "Vaccinations")]),
    ("Patients", [(AVA, "Book an appointment"), (WALKIN, "Book a walk-in visit"), (JANE, "Book physiotherapy"),
                  ("services/specialists/#referrals", "Specialist referrals"), ("about/faq/#booking", "Booking questions"),
                  ("about/faq/#cancellations", "Cancellations and fees"), ("new-patients/", "New patient registration")]),
    ("Work with us", [("partnerships/", "Partnerships"), ("partnerships/#sponsor", "Sponsor a clinic event"), ("about/careers/", "Careers"), ("about/careers/#family-physicians", "Family physician jobs"),
                      ("about/careers/#locums", "Locum opportunities"), ("about/careers/#specialists", "Specialists"), ("about/careers/#nurses", "Nurses"),
                      ("about/careers/#physiotherapists", "Physiotherapists"), ("about/careers/#allied-health", "Allied health"), ("contact/", "Contact and hours"), ("contact/#map", "Map and directions")]),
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
        for d in CLOSURES],
    "medicalSpecialty": ["https://schema.org/PrimaryCare", "https://schema.org/Infectious",
                         "https://schema.org/Dermatology", "https://schema.org/Physiotherapy"],
    "availableService": [
        {"@type": "MedicalTherapy", "name": "Family medicine", "url": BASE + "/services/family-medicine/"},
        {"@type": "MedicalTherapy", "name": "Internal medicine consultations", "url": BASE + "/services/specialists/internal-medicine/"},
        {"@type": "MedicalTherapy", "name": "Infectious diseases consultations", "url": BASE + "/services/specialists/infectious-diseases/"},
        {"@type": "MedicalProcedure", "name": "Botox and anti-aging skin treatments", "url": BASE + "/services/skin-treatments/"},
        {"@type": "PhysicalTherapy", "name": "Physiotherapy", "url": BASE + "/services/physiotherapy/"},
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
        if is404 or not np:
            return ""
        if np == p:
            return ' aria-current="page"'
        return ' aria-current="true"' if p.startswith(np) else ""

    def href(h):
        return h if h.startswith("http") else r + h

    def ext(h):
        return ' target="_blank" rel="noopener"' if h.startswith("http") else ""
    link = lambda np, nl: f'<a href="{r}{np}"{cur(np)}>{nl}</a>'
    main_nav = ("".join(link(*s) for s in SERVICES)
                + f'<div class="dd"><a href="{r}about/"{cur("about/")} aria-haspopup="true">About{I_CHEV}</a>'
                + f'<div class="sub">{"".join(link(*s) for s in ABOUT)}</div></div>'
                + "".join(link(*s) for s in EXTRA))
    menu_nav = (f'<div><a class="h" href="{r}services/">Services</a>{"".join(link(*s) for s in SERVICES)}</div>'
                f'<div><a class="h" href="{r}about/">About</a>{"".join(link(*s) for s in ABOUT)}</div>'
                f'<div><a class="h" href="{r}">Clinic</a>{"".join(link(*s) for s in EXTRA)}</div>')
    foot_cols = "".join(
        f'<div><h3 class="ww-label">{h}</h3><ul>' + "".join(f'<li><a href="{href(u)}"{ext(u)}>{l}</a></li>' for u, l in links) + "</ul></div>"
        for h, links in FOOTER)
    notice = f'<div class="notice" role="note"><p>{NOTICE}</p></div>\n' if NOTICE else ""
    preload_img = ""
    if meta.get("hero_img"):
        hi = meta["hero_img"]
        preload_img = (f'<link rel="preload" as="image" type="image/webp" href="{r}images/{hi}-960.webp" '
                       f'imagesrcset="{r}images/{hi}-480.webp 480w, {r}images/{hi}-960.webp 960w" imagesizes="(max-width:1100px) 92vw, 38vw" fetchpriority="high">\n')
    robots = "noindex, follow" if is404 or meta.get("noindex") else "index, follow, max-image-preview:large, max-snippet:-1"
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
{preload_img}<link rel="stylesheet" href="{r}css/site.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
{notice}<header class="bar">
  <a class="logo" href="{r}" aria-label="Westwood Medical Clinic home"><img class="li" src="{r}assets/logo/icon.svg" alt="" width="372" height="157"><img class="lt" src="{r}assets/logo/text.svg" alt="" width="372" height="123"></a>
  <nav class="main" aria-label="Main">{main_nav}</nav>
  <a class="ww-btn sm book" href="{AVA}" target="_blank" rel="noopener"><span>Book<span class="hide-sm"> appointment</span></span></a>
  <details class="menu"><summary>{I_MENU}<span>Menu</span></summary><nav aria-label="All pages">{menu_nav}</nav></details>
</header>
{crumbs_html}<main id="main">
{body.strip()}
</main>
<footer class="foot">
  <div class="top">
    <div>
      <span class="ww-label">Westwood Medical Clinic · Richmond, BC</span>
      <p class="big-f">Comprehensive care, under one roof.</p>
    </div>
    <div class="btns"><a class="ww-btn light" href="{AVA}" target="_blank" rel="noopener">Book an appointment</a><a class="ww-btn ghost" href="{JANE}" target="_blank" rel="noopener">Book physiotherapy</a></div>
  </div>
  <div class="cols">
    <address><span class="ww-label">Visit</span>Westwood Medical Clinic (Richmond)<br>Unit 135 - 8120 Cook Road<br>Richmond, BC V6Y 1T9<br><a href="{DIRECTIONS}" target="_blank" rel="noopener">Get directions</a></address>
    <p><span class="ww-label">Opening hours</span>Mon - Fri<br>9:00 am – 4:00 pm<br>by appointment only</p>
    <p><span class="ww-label">Contact</span>Phone: <a href="tel:+16043302095">604-330-2095</a><br>Fax: 604-687-0769<br><a href="mailto:info@westwoodmedicalgroup.com">info@westwoodmedicalgroup.com</a></p>
    <p><span class="ww-label">Physiotherapy</span>Phone: <a href="tel:+16044997476">604-499-7476</a><br><a href="mailto:westwoodphysio@gmail.com">westwoodphysio@gmail.com</a></p>
  </div>
  <nav class="fnav" aria-label="Footer">{foot_cols}</nav>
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
            if not meta.get("noindex"):      # test pages stay out of the sitemap
                urls.append((meta["path"], meta.get("priority", "0.7")))
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(render(meta, body, names), encoding="utf-8")
    top = ["", "services/", "about/", "new-patients/", "partnerships/", "contact/"]
    urls.sort(key=lambda u: (next((i for i, s in enumerate(top) if s and u[0].startswith(s)), 0 if not u[0] else 9), u[0]))
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"<url><loc>{BASE}/{p}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority></url>" for p, pr in urls]
    sm.append("</urlset>")
    (OUT / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf-8")
    print(f"built {len(pages)} pages")


if __name__ == "__main__":
    main()

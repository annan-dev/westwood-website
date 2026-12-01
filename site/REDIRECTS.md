# Launch notes: moving from Wix to this site

The `site/` folder is self-contained. To launch, publish its contents at the root of
`https://www.westwoodmedicalgroup.com/`. Canonical tags, Open Graph URLs, `sitemap.xml`
and `robots.txt` already point at that host.

## 301 redirects from the old Wix URLs

Static hosting cannot issue redirects itself; set these at the host or DNS provider
(Cloudflare, Netlify `_redirects`, etc.).

| Old URL (Wix) | New URL |
| --- | --- |
| `http://westwoodmedicalgroup.com/*` (no www, or http) | `https://www.westwoodmedicalgroup.com/*` |
| `/book-a-session` | `/services/` |
| `/service-page/family-practice-appointment` | `/services/family-medicine/` |
| `/service-page/urgent-care-visit` | `/services/family-medicine/#walk-in` |
| `/service-page/new-patient-registration` | `/new-patients/` |
| `/_files/ugd/29760f_ff1f1efb41ec49fbb1983ffa45c6933b.pdf` | `/files/westwood-medical-new-patient-application.pdf` |
| `/account/*` (Wix member pages) | `/` |

Old in-page anchors on the home page (`#important-notices`, `#pre-registration`) still
exist on the new home page.

## After launch

- Submit `https://www.westwoodmedicalgroup.com/sitemap.xml` in Google Search Console.
- Check a few pages in Google's Rich Results Test.
- Keep the Google Business Profile name, address, phone, hours and closure dates
  identical to the site.
- The announcement band and closure dates are the `NOTICE` and `CLOSURES` settings at
  the top of `tools/build_site.py`. Set `NOTICE = ""` to remove the band.

## Editing pages

Page content lives in `tools/pages/*.html`. After a change run
`python3 tools/build_site.py` from the repository root to regenerate `site/`.

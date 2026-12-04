# Westwood Website

Website for Westwood. Static HTML/CSS/JS to start; swap in a framework later if needed.

## Structure
- `index.html` – home page
- `css/` – stylesheets
- `js/` – scripts
- `images/` – images and assets

## Local preview
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.

## The website (`site/`)

The real site lives in `site/` (home page plus one page per service and topic). It is
self-contained static HTML built on the Westwood Medical design system.

- Page content: `tools/pages/*.html`
- Rebuild after editing: `python3 tools/build_site.py`
- Preview: `cd site && python3 -m http.server 8000`
- Launch notes and the Wix redirect map: `site/REDIRECTS.md`

### Saved versions

- `site-v1` = commit `b48bed5` (the version before the December 4 content and styling revision).
  To go back to it: `git checkout b48bed5 -- site tools && git commit -m "Restore site-v1"`.

# DJECTORY 2.0 — Futuristic Technology

Extract the ZIP, open a terminal in the extracted djectory-website-main directory, and run `python -m http.server 8000` (Windows: `py -m http.server 8000`). Open http://localhost:8000/ in your browser. Use a local server, not file://, because articles use root-relative URLs.

Changes: cyber-tech homepage, responsive navigation, project cards linked to existing articles, restored article stylesheet, shared theme, favicon, social metadata, sitemap and robots.txt. Existing calculator JavaScript and article content retained. The project form still uses the original live Formspree endpoint; do not submit test enquiries unless intended. Google Fonts and external verification links require internet access.

Validation: local resource paths and JavaScript syntax checked. Browser execution was blocked by the test environment; verify rendering, calculator results, mobile menu, form validation and external links before deploying. No live deployment performed.

Use a separate Git branch for review before merging or deploying to Cloudflare.

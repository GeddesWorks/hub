# hub.geddesworks.com

Plain static site in `site/`. Every push to `main` that touches `site/` publishes it to the `gh-pages` branch (GitHub Pages, custom domain in `site/CNAME`).

- `site/designs.json` and `site/designs/*.jpg` are written by Maker Studio when a design goes live. Don't edit them by hand.
- `site/extra-designs.json` is for designs added by hand.
- Deep link to one design: `https://hub.geddesworks.com/#d/<slug>`. Open the list: `#files`. Personal version (headshot + LinkedIn): `#/c`.

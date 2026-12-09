# screenseen.github.io

The website of ScreenSeen: https://screenseen.github.io/ (English) and https://screenseen.github.io/ru/ (Russian).

It gives the App Store the three addresses it asks for, and the paywall its two links:

| What | English | Russian |
|---|---|---|
| Marketing URL | `/` | `/ru/` |
| Support URL | `/support/` | `/ru/support/` |
| Privacy Policy URL | `/privacy/` | `/ru/privacy/` |
| Terms («Условия») | `/terms/` | `/ru/terms/` |

English is the default. A short script at the top of every page picks the language from the system: if the browser's first language starts with `ru`, the English page replaces itself with the same page under `/ru/`; on any other system a Russian page switches to the English one. There is no language switch on the pages (the app has none either). `hreflang` links stay for search engines. Search crawlers that run scripts with an English locale are sent from `/ru/` to the English pages, so the Russian pages may show up less in search.

Plain static pages, no build step. To look at them locally: `python3 -m http.server` in this folder, then open http://localhost:8000/.

## Before it goes live

- **Support email is a placeholder.** `screenseensupport@icloud.com` appears in every Support, Privacy and Terms page and in `llms.txt`. Replace it with the real address everywhere (one search and replace).
- **Domain.** Canonical links, `hreflang`, Open Graph, `sitemap.xml`, `robots.txt` and `llms.txt` use `https://screenseen.github.io/`. If the repository or organisation gets another name, replace that string everywhere.
- **App Store link.** The home page shows "Coming Soon to the App Store" («Скоро в App Store») without a link, because the app has no App Store address yet. When it does, turn that label into a link (and consider Apple's official badge).
- **Price** is not on the site on purpose: it isn't approved yet. The pages say "a one-time purchase" only.

## Files

- `index.html`, `privacy/`, `support/`, `terms/`: English.
- `ru/…`: the same pages in Russian, written separately.
- `assets/site.css`, `assets/site.js`: styles, the phone menu, the contents column on the document pages, and the theme button (light or dark follows the system; the button switches for the visit and stores nothing).
- `assets/shots/`: the Today screen on iPhone, iPad and Mac, in English and Russian, WebP with PNG fallback, drawn at 2×.
- `assets/og-cover.png`, `assets/og-cover-ru.png`: share cards, 1200 × 630.
- Icons come from the app icon.

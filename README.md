# WINDTHINK

Responsive WINDTHINK website built with React, JavaScript and Vite. Includes an animated Home page, Corporate overview, About Us, Services overview and 11 service pages, Partners, References and Contact.

## Run Locally

```sh
npm install
npm run dev -- --host 127.0.0.1
```

- http://localhost:5173/
- http://localhost:5173/about
- http://localhost:5173/corporate
- http://localhost:5173/services
- http://localhost:5173/partners
- http://localhost:5173/references
- http://localhost:5173/contact

## Build and Check

```sh
npm run build
npx playwright test
```

The browser checks cover five viewport widths, image loading, navigation, service filters, project, partner and service dialogs, service-menu anchors, and consultation links. References also has checks for project URLs, browser history, keyboard focus, enquiry context, production HTML and automated axe accessibility scans at desktop/mobile widths. Screenshots are saved to `artifacts/`. Set `PLAYWRIGHT_BASE_URL` when using a different local port. The configured Chromium executable path is machine-specific; update `playwright.config.js` for another machine.

The Home page adds interactive Energy, Engineering and Consultancy artwork, a 19-second turbine rotation, Pause/Play, reduced-motion support and subtle mouse parallax. Implementation details and verification notes are in [docs/home-page.md](docs/home-page.md).

Reference cards have permanent URLs, such as `/references/ivan-sedlo`. Filters use `?service=due-diligence` and survive refresh/back navigation. Project enquiries lead to the contact form with the selected project and service prefilled.

Before a production build, set `VITE_SITE_URL` to the final public origin (see `.env.example`). The build writes crawlable HTML for the reference listing and all six project URLs, including titles, descriptions, social metadata, structured data and `dist/sitemap.xml`. Configure hosting to serve these generated files/directories first, then fall back to `/index.html` for remaining app routes. Do not redirect all requests to the root HTML before checking for generated pages.

## Assets and Content

Photography is illustrative renewable energy photography, stored locally in `public/assets`. Reference photography is from Pexels and is explicitly labelled as illustrative, not verified photography of the named projects. Each reference image has responsive WebP sizes; grid images load lazily. The supplied project facts and detailed scopes live together in `src/data/projects.js`. Reference logos come from the official source sites; credits are in `public/assets/reference-logo-sources.txt` and `public/assets/reference-photo-credits.txt`.

See `CONTENT-SOURCES.md` for factual-content constraints and the remaining source-alignment review outside References. The site also contains illustrative SVG assets; publishing requires approval of the photography, branding and service copy.

The Inter variable font is from Google Fonts (SIL Open Font License). Geographic data is from the D3 Graph Gallery world GeoJSON dataset. Both are stored locally. The Contact page automatically loads a Google Maps embed, making third-party requests and sharing the visitor's IP address with Google independently of the enquiry form consent.

Reference enquiry actions open the website contact form. Submitting that form still opens the visitor's email composer; no message submission backend is configured and delivery is not guaranteed. Full name, valid email, project description and privacy consent are required. English is the supplied language. The privacy link opens a policy enquiry email and must be replaced with an approved privacy policy before production.

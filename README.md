# DONATEWISE

**A smarter way to give.** · ND CAS PROJECT

DONATEWISE helps people discover trustworthy international charitable organizations and make informed donation decisions.
*Give thoughtfully. Know where your money goes.*

## Features
- **Guided discovery:** cause → optional focus areas → budget slider ($1–$1,000) → about three explained recommendations.
- **Charity directory:** 10 international organizations across Animal Welfare, People & Health, Environment & Nature and Humanitarian Aid, with search and filters.
- **Detailed profiles:** swipeable photo carousel, mission, activities, coverage, beneficiaries, use of funds and financial transparency.
- **Verification system:** independent assessments (GiveWell, Animal Charity Evaluators, Charity Navigator, CharityWatch, BBB Wise Giving Alliance, Candid) are kept separate from self-published reports. Each one shows who, what, result, when and a link to check it.
- **Donation impact calculator:** scales published cost estimates to any amount and always shows the source and caveats. Where no reliable per-dollar figure exists, it describes the activities supported and doesn't invent numbers.
- **Gamification that rewards learning:** discovery progress ring, 9 badges (Animal Advocate, Global Health Supporter, Nature Protector, Transparency Champion and more), and a personal giving plan. Badges never depend on donation size, and the app never fabricates donations or confirmations.
- **Direct giving:** every donate button goes to the organization's official donation page.
- **Telegram Mini App ready:** see [TELEGRAM.md](TELEGRAM.md).

## Technology
Plain HTML, CSS and JavaScript. No build step, no framework, no server, no database, no accounts and no payment processing.
Progress and plans are stored only in the visitor's browser (`localStorage`).

```
index.html            App shell
css/styles.css        Design system (forest / sage / ivory, Manrope)
js/data.js            Charity database, categories, evaluators, impact models
js/app.js             Router, recommendation engine, calculator, carousel, badges, Telegram integration
assets/               Favicon
manifest.webmanifest  Install metadata
.nojekyll             Serve files as-is on GitHub Pages
```

## Run locally
Open `index.html` in a browser, or serve the folder:
```
python -m http.server 8080
```

## Live site
https://zuzubaladislav-sudo.github.io/donatewise/

## Hosting
Deployed with GitHub Pages from the `main` branch (root). Any static host works.

## Updating charity information
All organization data lives in `js/data.js`. Each verification entry records its source, scope, result, date and URL.
When updating, change `meta.reviewed` and confirm every rating at its source. Never add a rating that can't be linked.

## Disclaimer
DONATEWISE is an independent discovery guide. It isn't a charity, doesn't process donations and isn't a certification authority.
Ratings belong to the evaluators who publish them. Photography is illustrative (Unsplash license) and doesn't depict specific programmes.

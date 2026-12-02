# Olivier B. Janssen, a Dutch story

A one-page, scroll-driven story of Olivier's work told through Dutch paintings: a dive into the flagship's flag, a tricolour ribbon wipe, a portrait that zooms out, a blur dissolve, a panning portrait and a constellation of the countries he has visited.

Static HTML, CSS and vanilla JavaScript, no build step.

- `index.html` – the page
- `css/history.css` – styles
- `js/history.js` – the scroll engine (smoothed scroll position drives every scene)
- `assets/` – paintings, fonts (Geist and Newsreader, SIL Open Font License) and icons

Run it locally with any static server, for example:

```bash
npx serve .
```

Pushing to `main` deploys to GitHub Pages with `.github/workflows/deploy.yml`. In the repository settings, set **Pages → Source** to **GitHub Actions**.

Portfolio: https://peppybug.github.io/personal-website2/

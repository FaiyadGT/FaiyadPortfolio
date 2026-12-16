# Faiyad Chowdhury — Portfolio

Personal site: **https://faiyadgt.github.io/FaiyadPortfolio/**

A single-page portfolio built with plain HTML, CSS, and JavaScript. There is no framework and no build step.

## Features

- **Light and dark themes** that follow the system setting, with a manual toggle that is remembered.
- **Command menu**: press <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> to jump to sections, open links, copy the email address, or switch themes.
- **Live page tests**: "Run tests on this page" in the footer checks links, images, alt text, contrast, the theme toggle, and the résumé link in the browser.
- **Three mini-games** in the Play section:
  - *Commit Snake*: steer a growing commit history around the board, collect commits, and grab release tags before they expire. Arrow keys, WASD, or swipe.
  - *Deploy Runner*: an endless runner drawn on a canvas. Jump bugs and failing builds; flaky tests fly overhead.
  - *Squash the flaky tests*: click failing tests before their timers run out.
- Accessible by default: skip link, keyboard support, visible focus, WCAG AA contrast, and reduced-motion support.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | All page content |
| `style.css` | Theme tokens, layout, and components |
| `mediaqueries.css` | Tablet and phone layouts |
| `script.js` | Theme, navigation, command menu, page tests, and games |
| `404.html` | Not-found page |
| `assets/` | Profile photo, project screenshots, résumé PDF, and share image |

## Running locally

Open `index.html` in a browser, or serve the folder to test everything, including the résumé link check:

```sh
python -m http.server 8000
# then open http://localhost:8000
```

## Deploying

Every push to `main` deploys to GitHub Pages through `.github/workflows/static.yml`.

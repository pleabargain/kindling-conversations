# Kindling, in Blood

## ▶ [Open the live app](https://pleabargain.github.io/kindling-conversations/)

**https://pleabargain.github.io/kindling-conversations/**

Written in the **[Blood programming language](https://github.com/anomalyco/blood)** and compiled to WebAssembly. [MIT licence](LICENSE).

**Skip the small talk.** Kindling is a pocket deck of 360 original questions for dinners, road trips, dates and slow Sundays. It was created as a small way to combat loneliness.

This is a port of [pleabargain/kindling](https://github.com/pleabargain/kindling) (React and TypeScript) to [Blood](https://github.com/anomalyco/blood), compiled to WebAssembly. It looks and works like the original, and shows the same Daily Spark on the same day. The original's git history is kept here; the last React version is commit `442da79`.

## What is inside

- **360 prompts** across 12 themes and six moods, each with a follow-up question.
- **Daily Spark:** one fixed pick for each day.
- **Draw a card:** shuffle, next, previous, swipe, arrow keys, save and share.
- **Share any page or card** by WhatsApp, Telegram, email, SMS, Facebook, X, LinkedIn, a copied link, or the device's share menu. Links open the same card, Explore filters or saved pile (up to 40 cards). They are plain links: no third-party scripts.
- **Text control:** five sizes and four fonts, including Atkinson Hyperlegible for easier reading.
- **Explore:** search all prompts, then filter by theme and mood.
- **Saved:** bookmarks stay in the browser's local storage. There is no backend and no analytics.
- **Installable:** a manifest and an offline copy.

## How it works

`kindling.wasm` exports one function, `kd_step`. The page sends it a JSON request (the current state, a message such as `save:arts-02`, today's date and a random seed). Blood returns the next state, the whole page as HTML, and anything the browser must do, such as copying a link. The module imports nothing and stores nothing between calls.

JavaScript does only what WebAssembly cannot: it forwards events, patches the DOM, and handles storage, sharing, focus and timers.

| File | What it does |
|---|---|
| `deck.blood` | The 360 prompts; edit them here |
| `taxonomy.blood` | Themes, moods and card ids |
| `shuffle.blood` | Daily pick, random numbers and draw order |
| `model.blood` | The state, search, and every change a message can make |
| `links.blood` | Links to pages and cards, and the share targets |
| `fonts.blood` | Text sizes and fonts |
| `view.blood`, `icons.blood` | The HTML and the icons |
| `exports.blood` | `kd_step`, the WebAssembly interface |
| `kindling_tests.blood` | Tests, including the deck's content checks |
| `docs/` | The site that GitHub Pages serves: `app.js` and `engine.js` (browser side), styles, fonts and the built `kindling.wasm` |
| `tools/smoke.mjs` | Plays a session through the built module in Node |

## Run it

```sh
cd docs
python -m http.server 8000
# open http://localhost:8000
```

## Build it

You need **Blood 0.0.30** and LLVM (Clang 16+ and `wasm-ld`).

```sh
blood test
blood lint
blood build kindling --target wasm32-unknown-unknown --emit cdylib -o docs/kindling.wasm
node tools/smoke.mjs
```

On Windows, if linking the tests fails on `msvcrt.lib`, see [these notes](https://github.com/pleabargain/world-clock-globe#building-on-windows).

Pages serves `docs/` from `main`, so pushing a rebuilt `kindling.wasm` deploys it.

## Licence

The code and the prompts are [MIT](LICENSE). The bundled fonts and icons keep their own licences:

- Fonts: Fraunces, Manrope and Atkinson Hyperlegible (SIL Open Font License)
- Icons: Lucide (ISC)

Their licence texts are in `docs/licenses/`.

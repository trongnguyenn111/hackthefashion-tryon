# Contributing to Velvet & Thread

Thanks for helping. Issues and pull requests in English or Vietnamese are welcome.
Please use the issue templates — they ask for exactly what is needed to act.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

No API key is needed to develop: without `CLOTHSY_API_KEY` the app runs in
demo/mock mode with clearly labelled simulated results. See
[Getting started](README.md#getting-started) and
[Environment variables](README.md#environment-variables) in the README.
Never commit a key or a `.env.local` file; the key is server-side only.

## Before you open a pull request

```bash
npm run lint
npm run build
```

Both must pass. Keep changes small and scoped to one thing, and say in the PR
what you tested (page/route, demo or live mode, browser/device if relevant).

## Rules that keep this project honest

- **Catalogue data must be real.** Every product name, price, rating and
  original-listing link comes from a real listing, with the source URL kept.
  If a value cannot be verified, leave it out or label it unavailable —
  never invent or guess it. Spotted wrong data? Use the
  "Catalogue correction" issue template and include the source link.
- **Label results truthfully.** Live results are AI-generated; demo/mock and
  outfit-board results are simulated. Never present a simulated preview as
  AI, and keep the "not a fit or size recommendation" disclaimer intact.
- **Privacy first.** Try-ons are for adults who gave consent. Never attach
  personal photos, API keys or other secrets to an issue or PR — use the
  bundled sample photo or a screenshot with personal data removed. See
  [Privacy & responsible use](README.md#privacy--responsible-use).

## Licence

By contributing, you agree your contribution is licensed under the
[MIT License](LICENSE).

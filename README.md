# P2D Market Decision Tool

A standalone, browser-based decision journal for separating four layers of market thinking:

1. **Company** — business quality, balance sheet, moat, execution.
2. **Valuation** — fair value, margin of safety, expected return.
3. **Market structure** — VWAP, volume, gamma environment, event risk.
4. **Emotion** — FOMO, fear, position pressure, impulsive action.

The app does **not** predict the next candle. It converts a subjective trade or investment thesis into an explainable and reviewable decision record.

## Run locally

Open `index.html` in a browser. No build step or backend is required.

## Deploy with GitHub Pages

In the repository settings, open **Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.

## Data

Entries are stored only in the browser using `localStorage`. The app can export the journal as CSV or JSON. No market data or personal data is transmitted.

## P2D family boundary

This repository is independent from `p2d-asset-truth-engine`. They share the P2D principle of transparent, auditable decisions, but do not share code, data, deployment, or runtime dependencies.

## Disclaimer

For personal decision support and education only. It is not investment advice and does not guarantee performance.

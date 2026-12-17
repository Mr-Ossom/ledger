# HyperFrames Composition Brief: CoreLedger

## Objective
Create a 22-second cinematic promotional video for CoreLedger, a Ghanaian small-shop bookkeeping app.

## Output
- Composition directory: `brag-output-2026-12-02-063645/composition/`
- Rendered video: `brag-output-2026-12-02-063645/brag.mp4`
- Format: landscape — 1920x1080, 30fps
- Duration: 22 seconds

## Source Material
- Project root: `C:/Users/David/ledger`
- Primary files: `README.md`, `src/screens/Home.js`, `Inventory.js`, `Reports.js`, `AddSale.js`, `AddExpense.js`, `src/constants/index.js`
- Product name: CoreLedger
- Tagline: “Clear records. Stronger business. Brighter future.”
- Key moments: daily dashboard and target progress; inventory summary and low stock; sale and expense capture; reports and AI Insight
- Copy that must appear verbatim:
  - “Track Every Cedi”
  - “AI Insight”
  - “Stronger business. Brighter future.”
- Data shown: fictional demo shop, fictional transaction descriptions, and illustrative figures only. Add a discreet “DEMO DATA” label on every product UI scene. Do not access or depict repository/backend records.

## Creative Direction
- Tone preset: cinematic
- Creative direction: quiet premium product film for Ghanaian small shops
- Interpretation: polished typography, device-scale UI, deliberate camera-like motion, restrained impacts, steady warm music
- Angle: take the viewer from daily overview to stock and transactions, then close with the app's AI-assisted report insight.
- Hook: gold line and wordmark over a real dashboard recreation, with “Clear records.”
- Outro: exact tagline “Stronger business. Brighter future.”
- Avoid generic SaaS copy, invented performance claims, abstract filler, real customer data, and clutter.

## Visual Identity
- Background: `#F6F1E4` cream, framed in `#1B2E4A` navy
- Text: `#1B2E4A` navy, cream on navy
- Accent: `#D9A527` gold, `#1F6F5C` teal, `#B5423A` rust
- Font: system sans-serif; no custom typeface in source app
- Project UI references: dashboard cards, target progress, stock summary/low-stock list, sales and expense actions, weekly reports and navy AI insight card

## Storyboard
1. The promise — 3s — cinematic navy opening, wordmark, “Clear records.”, dashboard reveal.
2. Dashboard — 4s — faithful dashboard mockup with demo totals, recent transactions, target progress.
3. Inventory — 3.5s — summary cards, low-stock list and fictional items.
4. Daily operations — 4s — sale and expense capture, ledger total resolves.
5. AI report — 4.5s — weekly chart and fictional, clearly labeled AI Insight.
6. Brand close — 3s — CoreLedger logo and exact tagline.

See `brag-plan.md` for the full creative and audio contract.

## Audio
- Audio role: cinematic support
- Music: `assets/music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3`
- Music treatment: moderate bed, soft fade-in, graceful fade-out
- Music cue guidance: bundled cue file copied to `assets/music/cues/`; optional strong cues at 8.74s, 13.11s, and 17.47s; timing remains subordinate to legibility.
- Audio-reactive treatment: subtle gold edge light / device shadow only, no visualizer
- Audio-coupled moments: gold hook sweep, card reveals, AI Insight and logo landing
- SFX guidance: sparse, professional, low high-frequency risk; soft UI arrival plus one warm, restrained reveal accent
- Audio files: bundled music and the selected impact/interface cues are copied into composition assets.

## HyperFrames Instructions
Use seek-safe GSAP timelines registered under `window.__timelines.main`. Every timed visual uses `data-start`, `data-duration`, and class `clip`; the root element has composition id, duration, and dimensions. Keep all text legible in sampled frames. Run `hyperframes check`, fix errors, capture snapshots, render locally, extract a settled hero poster, and replace only frame 0 with the poster. Never publish the render.

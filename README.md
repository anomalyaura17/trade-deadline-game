# Trade Deadline

A fast, browser-based football general manager game. Build a seven-a-side squad, negotiate player-and-pick swaps with five rival GMs, manage an €85M salary cap, and reach the playoffs before the transfer window closes.

The full game runs in the browser with no dependencies or build step. Rival clubs have different needs and timelines, late-window scarcity raises prices, and a limited bluff action creates risk during negotiations.

## Run locally

```bash
npm run dev
```

Open `http://localhost:5173`.

The game has no build step or JavaScript dependencies. Saves are stored in the browser with `localStorage`, so the site can be deployed to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, or an ordinary web server).

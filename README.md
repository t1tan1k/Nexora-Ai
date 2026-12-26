# Nexora AI

AI workspace UI built with React 19, Vite and SCSS.

## Pages

| Route | Page |
| --- | --- |
| `/` | Landing page (particle network hero, features, steps) |
| `/login`, `/signup` | Auth pages (demo mode — no backend yet) |
| `/dashboard` | Stats, weekly activity chart, quick actions, recent chats |
| `/chat` | Chat with saved history, typing animation, suggestions |
| `/tools` | 12 AI tools with categories, search and favourites |
| `/history` | All chats with search and delete |
| `/pricing` | Plans with monthly/yearly toggle and FAQ |
| `/settings` | Dark/light theme, accent color, chat options, data export |
| `/profile` | Profile card, stats and edit form |
| `*` | 404 page |

Chats, profile and settings are saved in `localStorage`. AI answers come from
`src/utils/fakeAI.js` until a real AI backend is connected.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run lint
```

`vercel.json` rewrites every path to `index.html`, so routes like `/chat` work on refresh.

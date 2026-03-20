# BlueCone Mapper

A **static web application** for interacting with an ellipse using keyboard controls. Users can adjust the ellipse’s **size, ellipticity, and rotation** in real time, save configurations per eye, and view saved data on a dashboard.

- **Tech:** HTML, CSS, TypeScript (compiled to JavaScript)
- **Deploy:** Static site, e.g. GitHub Pages (no backend)

## Features

- **Welcome** — Intro and link to “How it works”
- **How it works** — Keyboard control instructions and CTA to ellipse
- **Ellipse** — Interactive ellipse (+/− size, ↑↓ ellipticity, ←→ rotation), eye toggle (Left/Right), Save, Change layout, View saved
- **Questionnaire** — Optional feedback form (stored locally)
- **Dashboard** — Saved count, superimposed ellipses per eye, parameter distribution charts

## Project layout

```
09_app/
├── index.html
├── how-it-works.html
├── ellipse.html
├── questionnaire.html
├── dashboard.html
├── css/
│   └── style.css
├── ts/
│   ├── index.ts
│   ├── navigation.ts
│   ├── ellipse.ts
│   ├── storage.ts
│   ├── questionnaire.ts
│   └── dashboard.ts
├── js/          # Compiled from ts/
├── tsconfig.json
└── README.md
```

## Setup

1. **Prerequisites:** Node.js and npm (optional; the `js/` folder contains pre-compiled JavaScript).
2. **Compile TypeScript (when Node is available):**  
   `npm install` then `npm run build` (or `npx tsc`).  
   This overwrites JavaScript in `js/` from `ts/`.
3. **Run locally:**  
   Open `index.html` in a browser, or use a static server (required for ES modules):  
   `npm run serve` or `npx serve`

## Deployment (GitHub Pages)

1. Push the repo (including `js/` if you don’t build on CI).
2. **Settings → Pages** → Source: “Deploy from a branch” → Branch: `main` → Folder: `/ (root)` (or the folder that contains `index.html`).
3. Site will be at `https://<username>.github.io/<repo>/`.

## Keyboard controls (ellipse page)

| Key   | Action                    |
| ----- | ------------------------- |
| `+`   | Increase ellipse size     |
| `-`   | Decrease ellipse size     |
| `↑`   | Increase ellipticity      |
| `↓`   | Decrease ellipticity      |
| `←`   | Rotate counterclockwise   |
| `→`   | Rotate clockwise          |

Constraints: size 20–400 px, ellipticity 0.3–3, rotation 0–360°.

## Data

All data is stored in the browser’s **localStorage** (no server). Stored: selected eye, list of saved ellipse configurations (size, ellipticity, rotation, eye). See `ts/storage.ts` and `dev_documentation.md` for the exact shape.

## License

MIT.

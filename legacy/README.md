# BAZAR Frontend Prototype

This is a frontend-only prototype for BAZAR (drag & drop ingredient stacking).

Pages:

- `index.html` — Home / marketing and entry links
- `login.html` — Simulated login (stores user in `sessionStorage`)
- `builder.html` — The interactive builder (drag & drop)

Place your images in `assets/` (SVG placeholders are included). If you add your own images, keep the filenames or update `builder.html` accordingly.

Files of interest:

- [index.html](index.html)
- [login.html](login.html)
- [builder.html](builder.html)
- [style.css](style.css)
- [script.js](script.js)

How to run:

1. Open `index.html` in a modern browser (Chrome/Edge/Firefox/Safari).
2. Click "Get Started" to login (simulated) or "Try Demo" to skip.
3. On the builder page, drag ingredients from the tray onto the plate. Use Reset/Undo/Create Dish buttons.

Notes:

- The project includes SVG placeholder assets in `assets/` so the UI shows immediately.
- Sounds: place `drop.mp3` in `sounds/` if you prefer a real audio file; otherwise the app synthesizes a short pop sound.

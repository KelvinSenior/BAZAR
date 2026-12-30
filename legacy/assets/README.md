Assets for BAZAR frontend prototype

Place your image files in this folder using the filenames below. The prototype looks for these exact names (unless you update `index.html`):

Preferred image filenames
- `bun-bottom.svg` — bottom half of a burger bun (SVG with transparent background)
- `bun-top.svg` — top half of a burger bun (SVG with transparent background)
- `patty.svg` — burger patty (SVG)
- `cheese.svg` — cheese slice (SVG)
- `lettuce.svg` — lettuce leaf (SVG)
- `tomato.svg` — tomato slice (SVG)
- `plate.svg` (optional) — plate background used for the drop zone (SVG/PNG/JPG)

Optional sound files (place in `../sounds/`):
- `drop.mp3` — playful pop when an item is placed (optional — if not present the prototype will synthesize a short pop using Web Audio)
- `place.mp3` — optional placement sound

Design & export recommendations
- Format: Prefer PNG with transparency for ingredient artwork. SVG is also fine but you would need to update `index.html` references (it will still work if you change the `data-src`/`src`). WebP is supported by most browsers but keep a PNG fallback if you need wide compatibility.
- Size: Export images roughly between 72–140px square for an ingredient. Keep all ingredients similar width so stacks look consistent. `plate.png` can be ~300×300px.
- DPI / Retina: Provide high-resolution variants if you want crispness on high-DPI displays (e.g., `patty@2x.png` at 2× size) and update `index.html` or use CSS to scale.
- Style: Use a consistent art direction. Suggestions that look good:
  - Flat, slightly rounded vector shapes with soft shadows.
  - Bright, saturated colors with thin outlines for contrast.
  - Subtle inner highlights or simple gradients to convey volume.
  - Keep perspective consistent (top-down / slight 3D tilt) across all ingredients.
- Padding & alignment: Make sure the edible part is centered and doesn’t touch the image edges — leave ~8–12px transparent padding so stacking overlap looks natural.
- Background: Save with transparent background so the plate shows through.
- Naming: Use the filenames above (lowercase, hyphen-separated). If you add more items, follow the same naming pattern and add the element to `index.html` (or let me add them).

Tips for a beautiful experience
- Use similar stroke thickness and color palette across assets.
- Keep ingredient shapes readable at small sizes — simplify details.
- Add a subtle drop shadow (separate shadow layer or CSS) for depth.
- For the plate, a gentle radial gradient and soft rim is visually pleasing.

If you want, I can create simple SVG placeholders here in `assets/` so the UI shows images immediately — would you like me to add SVG placeholders for the required filenames now?
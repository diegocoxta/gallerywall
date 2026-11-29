# Gallery Wall

Plan and test a gallery wall to scale, before drilling any holes.

Live at [gallerywall.diegocoxta.com](https://gallerywall.diegocoxta.com).

- Set up the wall (width, height, color and an optional minimum gap between frames).
- Add rectangular or circular/oval frames with a width, height and color.
- Drag the frames around: they never overlap or leave the wall. Alignment snapping, a 1 cm grid and
  distances to the neighbors help with positioning.
- Everything is saved in the browser. **Export** downloads a JSON to restore later with **Import**;
  **Download** saves a PNG of the layout.
- Interface in Portuguese, English and Spanish: the browser language is detected and can be changed in
  the switcher.

Shortcuts: arrow keys move 1 cm (Shift: 10 cm), ⌘/Ctrl+Z undoes, ⇧⌘Z / Ctrl+Y redoes, ⌘/Ctrl+D
duplicates, Delete removes, Esc clears the selection.

## Development

```bash
nvm use
yarn install
yarn dev
```

Before pushing: `yarn lint` and `yarn build`.

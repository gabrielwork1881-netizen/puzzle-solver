# Cube Solver

Paint the colors of a 3×3×3 Rubik's Cube onto a flat layout, press **Solve**, and step through the solution one move at a time.

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

It also works on GitHub Pages as-is.

## Files

- `index.html`, `style.css`, `app.js`: the app
- `vendor/`: [cubejs](https://github.com/ldez/cubejs) 1.3.2 (MIT), a Kociemba two-phase solver, bundled so the app works offline

## Two ways to enter colors

- **Flat layout:** all six faces unfolded on one screen.
- **One face at a time:** a large 3×3 grid per face with Next/Previous, easier on phones.

## Notes

- The solver takes a few seconds to initialize on page load.
- Solutions are short machine-found sequences (about 20 moves or fewer), not the beginner layer-by-layer method.
- Center stickers define which color belongs to which face.

# Ben10 ASCII

<p align="center">
  <strong>A portrait, rebuilt from living characters.</strong><br>
  A tiny, dependency-free canvas experiment with a little green magic.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-canvas-E34F26?logo=html5&logoColor=white" alt="HTML5 Canvas">
  <img src="https://img.shields.io/badge/CSS3-styling-1572B6?logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/dependencies-none-38A169" alt="No dependencies">
</p>

Turn a still portrait into an animated field of colored ASCII. A luminous wave
shimmers across the characters while fireflies drift through the scene. Move
your pointer to stir the glow, or tap and click to cast a burst of sparks.

<p align="center">
  <img src="portrait.png" alt="Portrait artwork used to create the animated ASCII effect" width="420">
</p>

## Features

- **Living ASCII rendering** — image brightness maps to a configurable ramp of
  characters.
- **A little atmosphere** — animated light waves, a soft green aura, drifting
  fireflies, and occasional shooting stars.
- **Interactive glow** — pointer movement gently ripples and brightens nearby
  characters.
- **Spark-casting clicks** — click or tap to launch a ring and a small burst of
  particles.
- **Responsive canvas** — adapts to the viewport and supports touch input.
- **No build step or dependencies** — just HTML, CSS, JavaScript, and the
  bundled portrait.

## Run it

Keep all five project files together; the portrait is loaded from a relative
path.

### Option 1: VS Code Live Server

1. Open this folder in VS Code.
2. Install the **Live Server** extension if needed.
3. Right-click `index.html` and choose **Open with Live Server**.

### Option 2: Python

From this folder, run:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Controls

| Action | Effect |
| --- | --- |
| Move the pointer | Awaken a moving green glow around the ASCII portrait |
| Click or tap | Cast a ring of light and a burst of sparks |
| Resize the window | Reflow the portrait to fit the new viewport |

## Customize

Edit `portrait-data.js` to change the source image or tune the rendering:

| Setting | What it changes |
| --- | --- |
| `image` | Image filename, relative to this folder |
| `characters` | Character ramp, from darker/sparser to brighter/denser marks |
| `cellWidth` | Horizontal spacing of the ASCII grid |
| `cellHeight` | Vertical spacing of the ASCII grid |
| `contrast` | Contrast applied before selecting a character |
| `brightness` | Brightness multiplier for the source colors |
| `colorize` | Set to `false` for a monochrome rendering |

For example, to try a different image, place it in this folder and update
`image`:

```js
image: "my-portrait.png",
```

Smaller cell dimensions create a denser character grid; larger dimensions make
the characters more readable from a distance.

## Project files

```text
Ben10-ASCII/
├── index.html         # Page structure and canvas
├── styles.css         # Full-screen layout and prompt
├── portrait-data.js   # Image and rendering settings
├── wallpaper.js       # ASCII renderer and animation
└── portrait.png       # Source portrait
```

## Built with

- HTML Canvas API
- Vanilla JavaScript
- CSS

No package installation, bundler, or framework required.

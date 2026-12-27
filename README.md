# SHIZUKU (雫) — A Pour-Over Set in One Form

An editorial 3D product experience for **SHIZUKU**, a 5-piece nested Tokoname stoneware pour-over coffee set (`Shiro 白`, `Koge 焦`, `Kuro 黒`), built with **React**, **Vite**, **Three.js (WebGL + custom GLSL shaders)**, **GSAP ScrollTrigger**, and **Lenis**.

## Highlights

- **Continuous Sunlit Architectural Studio:** Curved infinity-cove cyclorama with a 2-pane window-mullion daylight gobo and real-time `PCFSoftShadowMap` shadows running across every dark (`#2F342C`) and light clay (`#B4B8A9`) chapter.
- **Procedural 5-Piece Stoneware 3D Engine:** Fluted Tokoname carafe, 16-rib ceramic dripper, photo-etched stainless-steel micro-filter, catch-tray lid (`Ukezara`), and walnut/brass dosing scoop (`Saji`).
- **Sequential `#orbit` Breakdown & 3D Text Ring:** Vertical 5-piece exploded stack encircled by a 360° cylindrical WebGL typography ribbon using front/back `gl_FrontFacing` opacity attenuation and scroll-driven sequential unroll.
- **Interactive Shaders & Motion:** GLSL thermal heatmap study (`20° → 92°`), etched pore wireframe (`0 → 2,400`), 3D X-ray section cutaway, 4-step `Chūshutsu` brewing ritual, live finish configurator (`Shiro` / `Koge` / `Kuro`), and accessible native `<dialog>` reservation drawer.

## Project Structure

```text
shizuku-set/
├── .vscode/                   # VS Code workspace settings & recommended extensions
├── public/
│   ├── favicon.svg
│   └── images/                # Editorial owner photography (owner-1.jpg .. owner-4.jpg)
├── src/
│   ├── components/            # Modular React UI & scene components
│   ├── data/                  # Glaze tokens, specifications, and 17-scene timeline poses
│   ├── motion/                # GSAP ScrollTrigger + Lenis choreography & wordmark fitter
│   ├── styles/                # Modular design system stylesheets (tokens, base, chrome, stage, order, dialogs)
│   ├── three/                 # Procedural Three.js geometry, textures, cyclorama, orbit ring & shaders
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Getting Started

```bash
npm install
npm run dev
```

Open **`http://localhost:4173`** in your browser.

### Production Build

```bash
npm run build
npm run preview
```

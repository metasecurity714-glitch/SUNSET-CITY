# SUNSET CITY

A mobile-first open-world city sandbox built with **Three.js**. It runs directly in a modern browser and can be hosted on **GitHub Pages**. No build step or backend is required.

## Play

1. Upload the complete `sunset-city` folder to a GitHub repository.
2. Open **Settings → Pages** in the repository.
3. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Open the published Pages URL in Chrome. The game loads from `index.html`.

> Three.js is loaded from jsDelivr, so the first launch needs an internet connection.

## Controls

### Desktop
- `W A S D` or arrow keys — move / drive
- `E` — enter or exit a nearby vehicle; interact with a shop
- `F` — buy a snack at a nearby shop
- `Space` — jump on foot / handbrake in a car
- `Shift` — sprint
- `R` — return to the city centre

### Mobile
- Left virtual joystick — move / steer
- **GO / BRAKE** — accelerate / brake while driving
- **DRIFT** — handbrake
- **ENTER** — enter / exit or interact
- **JUMP / RUN** — jump / sprint on foot

Landscape orientation gives the best driving view. Controls adapt to smaller screens and touch input suppresses page scrolling/zoom gestures while playing.

## Included gameplay systems

- Procedural 7×7 street grid, buildings, parks, trees, street lamps and minimap
- Third-person player movement and camera
- Enterable vehicles, vehicle steering, acceleration, braking and handbrake
- Original generic car silhouettes with metallic paint, glazing, alloy-style wheels and police light bars
- AI traffic, pedestrians, flee/idle/walk behaviours and pedestrian avoidance around the player
- Police pursuit and a five-level wanted indicator
- Cash and first-aid pickups, health and money HUD
- Shops with snack purchases that spend money and restore health
- Mobile touch controls and desktop keyboard controls
- ACES tone mapping, PBR materials, fog, shadows and sunset lighting

## Performance notes

The game uses procedural geometry and a capped device pixel ratio to keep the scene practical on phones. For lower-end devices, reduce traffic/pedestrian counts in `src/main.js` or set the renderer pixel ratio to `1`.

## Project structure

```text
sunset-city/
├── index.html
├── style.css
├── README.md
└── src/
    └── main.js
```

## Current scope

This is a playable prototype foundation, not a finished commercial-scale open-world game. The city, traffic, pedestrians, shop interactions and police are procedural simulations. Real-world vehicle brands/models, complex interiors, mission progression, saved accounts, multiplayer, advanced pedestrian schedules, and full physically based real-time reflection probes are not included yet. Car designs are original and broadly inspired by road-car proportions rather than exact branded replicas.

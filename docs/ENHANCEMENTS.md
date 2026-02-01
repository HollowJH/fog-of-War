# Fog of War - Enhancement Tracking

## In Progress

_No enhancements in progress_

---

## Backlog

### Algorithm Enhancements
- [ ] DDA Ray Casting (smoother than Bresenham)
- [ ] Vision shapes (cone/directional)
- [ ] Team/shared vision

### UI/UX Improvements
- [ ] Mobile/touch controls
- [ ] Full documentation split-view

### Visual Polish
- [ ] Fog wisps/particles at visibility edges
- [ ] Sound effects (reveal, torch placement)

### Technical
- [ ] CSS Grid alternative renderer
- [ ] Performance profiling/FPS counter
- [ ] WebGL renderer for large maps

### Maze Game Integration
- [ ] Vision items (temporary radius boost)
- [ ] Darkness mechanic (shrinking vision)
- [ ] Noise/sound propagation system

---

## Completed

- [x] Core fog of war system
- [x] Bresenham ray casting
- [x] Two fog modes (exploration/dynamic)
- [x] Light sources with glow
- [x] 3 predefined maps
- [x] Random maze generation
- [x] Full UI controls
- [x] Keyboard/mouse interaction
- [x] Flickering torch animation
- [x] "How It Works" ray visualization toggle
- [x] Map size selector (Small/Medium/Large)
- [x] Variable vision radius per entity (light type presets: Torch/Lantern/Campfire)
- [x] Enemy vision system (Guard/Scout/Sentry with detection)
- [x] Gradual awareness/detection system (HIDDEN → SUSPICIOUS → ALERT → DETECTED)

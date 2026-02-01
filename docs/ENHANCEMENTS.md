# Fog of War - Enhancement Tracking

## In Progress

### Flickering Torch Animation
**Status:** In Progress
**Priority:** High (visual polish)
**Description:** Light sources subtly pulse/flicker to add atmosphere
**Implementation:**
- Add time-based intensity variation to light sources
- Use sine wave for smooth pulsing
- Randomize phase per light for natural feel

### "How It Works" Visualization
**Status:** In Progress
**Priority:** High (portfolio differentiator)
**Description:** Toggle that shows rays being cast in real-time
**Implementation:**
- Add checkbox to UI to enable debug visualization
- Draw rays from player to visible tiles
- Color-code: green for visible, red for blocked
- Show on hover or always when enabled

---

## Backlog

### Algorithm Enhancements
- [ ] DDA Ray Casting (smoother than Bresenham)
- [ ] Variable vision radius per entity
- [ ] Vision shapes (cone/directional)
- [ ] Team/shared vision

### UI/UX Improvements
- [ ] Mobile/touch controls
- [ ] Map size selector
- [ ] Full documentation split-view

### Visual Polish
- [ ] Fog wisps/particles at visibility edges
- [ ] Sound effects (reveal, torch placement)

### Technical
- [ ] CSS Grid alternative renderer
- [ ] Performance profiling/FPS counter
- [ ] WebGL renderer for large maps

### Maze Game Integration
- [ ] Enemy vision (NPCs with sight)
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

# Fog of War - Stretch Goals & Deferred Features

**Document Purpose:** Track features considered but deferred due to timeline constraints. These are candidates for future implementation or for the maze game integration.

---

## Algorithm Enhancements

### DDA Ray Casting
**What:** Digital Differential Analyzer - smoother ray casting than Bresenham
**Why deferred:** Bresenham is sufficient and simpler to implement correctly
**When to consider:** If visual artifacts appear at certain angles, or for maze game polish

### Variable Vision Radius
**What:** Different entities have different sight ranges (e.g., player sees 6, torch illuminates 4)
**Why deferred:** Core system already supports radius parameter - this is mainly a content/design decision
**When to consider:** When adding enemy AI or multiple player characters

### Vision Shapes
**What:** Cone-shaped (directional) or square vision instead of circular
**Why deferred:** Adds complexity to ray casting; circular is standard and sufficient
**When to consider:** Stealth game mechanics, flashlight effects, facing-based vision

### Team/Shared Vision
**What:** Multiple entities share a combined vision map
**Why deferred:** Requires refactoring to support multiple vision sources as "team"
**When to consider:** Multiplayer, party-based games, RTS-style unit control

---

## UI/UX Improvements

### "How It Works" Visualization
**What:** Toggle that shows rays being cast in real-time, highlights algorithm behavior
**Why deferred:** Polish feature, not core functionality
**When to consider:** If time remains on Day 5, or for portfolio presentation

### Full Documentation View
**What:** Split-screen with demo on one side, live explanation on other
**Why deferred:** Significant layout work, README serves same purpose
**When to consider:** If building a more educational/tutorial version

### Mobile/Touch Controls
**What:** Tap to move, touch to place lights, responsive layout
**Why deferred:** Keyboard demo is fine for portfolio review (desktop)
**When to consider:** If hosting publicly and wanting broad accessibility

### Map Size Selector
**What:** Slider or dropdown to choose grid size (20x20, 40x40, etc.)
**Why deferred:** Fixed sizes are fine for demo; random generation handles variety
**When to consider:** If performance testing or wanting to show scalability

---

## Visual Polish

### Flickering Torch Animation
**What:** Light sources subtly pulse/flicker
**Why deferred:** Pure visual polish
**When to consider:** Day 5 if core is solid, or for maze game atmosphere

### Fog Wisps/Particles
**What:** Subtle animated fog at visibility edges
**Why deferred:** Canvas animation complexity, not core to fog system
**When to consider:** Visual showcase version, horror/atmosphere games

### Sound Effects
**What:** Audio cues on tile reveal, torch placement, mode switch
**Why deferred:** Requires audio assets, adds scope
**When to consider:** Full game integration, not standalone demo

---

## Technical Enhancements

### CSS Grid Renderer
**What:** Alternative renderer using CSS Grid instead of Canvas
**Why deferred:** Canvas chosen for control; CSS version would prove swappability
**When to consider:** To demonstrate architecture flexibility in portfolio writeup

### Performance Profiling
**What:** FPS counter, render time display, optimization passes
**Why deferred:** Current scale (40x40) doesn't need optimization
**When to consider:** If scaling to larger maps or continuous animation

### Build/Bundle Step
**What:** Webpack/Vite bundling, minification, production build
**Why deferred:** ES modules work fine for demo, no build complexity needed
**When to consider:** If deploying to production hosting, code splitting needed

### WebGL/PixiJS Renderer
**What:** GPU-accelerated rendering for larger scale
**Why deferred:** Overkill for text aesthetic and current scope
**When to consider:** If fog system used in graphically intensive game

---

## For Maze Game Integration

These features are specifically relevant when integrating into the procedural maze survival game:

1. **Simplified renderer** - ASCII/text only, no Canvas polish needed
2. **Enemy vision** - NPCs with their own vision that player must avoid
3. **Vision items** - Pickups that extend vision radius temporarily
4. **Darkness mechanic** - Vision shrinks over time, torches as resource
5. **Noise/sound propagation** - Conceptually similar to vision, could reuse ray casting

---

## Priority If Time Allows

If Days 1-4 go smoothly and Day 5 has room:

1. **Flickering torch animation** (high visual impact, low effort)
2. **"How It Works" toggle** (differentiator for portfolio)
3. **Map size selector** (easy to add, shows polish)

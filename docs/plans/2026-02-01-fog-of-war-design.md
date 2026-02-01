# Fog of War System - Design Document

**Date:** 2026-02-01
**Project:** Portfolio Showcase - Fog of War Demo
**Context:** Game dev portfolio for Bow Valley College Advanced Game Development program admission
**Timeline:** 5 days (pre-submission review in 5 days)

---

## Overview

A complete, renderer-agnostic fog of war system showcased via a polished browser demo. Demonstrates algorithmic thinking, systems architecture, and technical polish through:

- Two fog modes (exploration + dynamic visibility)
- Ray casting for vision blocking
- Partial visibility falloff
- Interactive light sources

The core system is designed for reuse in a procedural maze survival game while this demo serves as the full-featured showcase.

---

## Architecture

### Two-Layer Design

**Core Engine (`FogOfWarSystem`)** - Pure logic, zero rendering dependencies:

```
FogOfWarSystem
├── state
│   ├── map: TileState[][] (wall/floor/light source)
│   ├── visibility: VisibilityState[][] (hidden/partial/visible)
│   └── memory: boolean[][] (has player ever seen this tile?)
├── config
│   ├── mode: 'exploration' | 'dynamic'
│   ├── visionRadius: number
│   └── partialVisibilityFalloff: number
└── methods
    ├── updateVisibility(playerPos, lightSources[])
    ├── getTileState(x, y) → { visibility, remembered, content }
    ├── castRay(from, to) → boolean (blocked or not)
    └── reset()
```

**Renderer (`CanvasRenderer`)** - Consumes core state, draws to canvas:
- Reads from `FogOfWarSystem` via `getTileState()` API
- Never mutates core state directly
- Swappable - maze game can use different renderer with same core

### Why This Matters

Portfolio value: demonstrates understanding of separation of concerns, reusable architecture, and thinking beyond "make it work" toward "make it maintainable."

---

## Core Algorithms

### Vision Blocking (Ray Casting)

For each tile within vision radius, cast a ray from player to that tile using **Bresenham's line algorithm**. If any wall intersects the ray, target tile is blocked.

```
for each tile in radius:
    ray = getLineTiles(playerPos, tilePos)
    blocked = ray.some(t => map[t].isWall)
    if (!blocked) → tile is visible
```

### Partial Visibility (Falloff)

Tiles at vision edge fade rather than hard cutoff:

```
visibility = 1 - (distance / visionRadius)
visibility = clamp(visibility, 0, 1)
```

Renderer translates to opacity/fog density. Creates smooth gradient from 100% at player to 0% at edge.

### Light Sources

Work exactly like player vision but from fixed points. During `updateVisibility()`:

```
for each lightSource:
    litTiles = castVisionFrom(lightSource.pos, lightSource.radius)
    merge litTiles into visibility map (take maximum visibility)
```

---

## Fog Modes

### Exploration Mode

Classic roguelike behavior - once seen, always revealed.

```
updateVisibility(playerPos):
    visibleNow = calculateVisibleTiles(playerPos, lights)
    for each tile in visibleNow:
        memory[tile] = true
        visibility[tile] = VISIBLE
    for each tile NOT in visibleNow:
        if memory[tile]:
            visibility[tile] = REVEALED  // seen before, show fully
        else:
            visibility[tile] = HIDDEN    // never seen, fog
```

**Renderer shows:**
- HIDDEN → black/fog
- REVEALED → normal (permanently revealed)
- VISIBLE → normal

### Dynamic Mode

Current line-of-sight matters. Previously seen areas show as "remembered" (greyed).

```
updateVisibility(playerPos):
    visibleNow = calculateVisibleTiles(playerPos, lights)
    for each tile in visibleNow:
        memory[tile] = true
        visibility[tile] = VISIBLE
    for each tile NOT in visibleNow:
        if memory[tile]:
            visibility[tile] = REMEMBERED  // seen before, but not now
        else:
            visibility[tile] = HIDDEN
```

**Renderer shows:**
- HIDDEN → black/fog
- REMEMBERED → greyed/desaturated
- VISIBLE → full brightness

### Mode Toggle

UI clearly labels and explains each mode. Memory persists across mode switches - can demo both without losing exploration progress.

---

## Demo Structure

### Predefined Showcase Maps (3 maps)

1. **"Corridors"** - Long narrow hallways with corners. Demonstrates vision blocking around bends, partial visibility down passages.

2. **"Open Room"** - Large open space with scattered pillars. Shows unobstructed vision radius, how obstacles create shadows.

3. **"Dungeon"** - Multiple rooms with doors, pre-placed light sources (torches). Shows room-to-room exploration, light sources illuminating areas before player arrives.

### Random Generation

Maze generation via recursive backtracking or Prim's algorithm. After generating, randomly place 2-4 light sources in dead ends or intersections.

"Generate New" button creates fresh layout while preserving current settings.

### Map Size

25x25 to 40x40 tiles. Large enough to explore, small enough to fit comfortably in browser.

---

## Visual Rendering - Hybrid Approach

### Canvas for Game Grid

HTML `<canvas>` element for full control:
- Smooth partial visibility gradients (radial, not stepped)
- Glow effects around light sources
- Clean monospace text rendering
- Potential for subtle animations

**Rendering approach:**
```
render():
    clear canvas
    for each tile:
        state = fogSystem.getTileState(x, y)
        drawTileBackground(x, y, state.visibility)
        if state.visibility > 0 or state.remembered:
            drawTileContent(x, y, state.content)
        drawFogOverlay(x, y, state.visibility)
```

Only re-render when state changes (player moves, light placed, mode toggled).

### CSS for UI

Control panel, buttons, sliders remain standard HTML/CSS. Fast to build, accessible, no need to reinvent form controls.

### Tile Content

```
Wall:   █ (dark grey)
Floor:  · (dim)
Player: @ (green)
Light:  ☀ (orange/yellow)
```

---

## UI & Control Panel

### Layout

Game grid ~70% viewport (left/center), control panel ~30% (right sidebar). Dark theme matching fog aesthetic.

### Control Panel Elements

```
┌─────────────────────────────┐
│  FOG OF WAR DEMO            │
│  "A renderer-agnostic fog   │
│   of war engine..."         │
├─────────────────────────────┤
│  MODE                       │
│  ○ Exploration (permanent)  │
│  ● Dynamic (line-of-sight)  │
│                             │
│  VISION RADIUS     [====] 6 │
│  FALLOFF           [==] 0.3 │
│                             │
│  MAP                        │
│  [Corridors] [Open] [Dungeon]│
│  [Generate Random]          │
│                             │
│  TOOLS                      │
│  [Place Light] [Toggle Wall]│
│  [Clear Lights] [Reset Map] │
│                             │
├─────────────────────────────┤
│  CONTROLS                   │
│  WASD/Arrows - Move         │
│  Click - Use selected tool  │
└─────────────────────────────┘
```

### Controls

- Keyboard: WASD/Arrow keys to move player
- Mouse: Click to use selected tool (place light, toggle wall)
- UI: Radio buttons, sliders update system in real-time

---

## Project Structure

```
fog-of-war/
├── index.html              # Entry point
├── styles/
│   └── main.css            # UI styling, control panel, layout
├── src/
│   ├── core/
│   │   ├── FogOfWarSystem.js   # Core engine (renderer-agnostic)
│   │   ├── RayCaster.js        # Bresenham line + visibility calc
│   │   └── MapGenerator.js     # Predefined maps + random generation
│   ├── renderer/
│   │   └── CanvasRenderer.js   # Canvas rendering implementation
│   ├── ui/
│   │   └── ControlPanel.js     # Binds UI controls to system
│   ├── demo/
│   │   └── maps.js             # Predefined showcase map definitions
│   └── main.js                 # Initialization, ties everything together
└── README.md                   # Project explanation for reviewers
```

**No build step** - vanilla JS with ES modules. Runs by opening `index.html`.

---

## Implementation Priority (5 Days)

| Day | Focus |
|-----|-------|
| 1 | Core engine: `FogOfWarSystem`, `RayCaster`, basic tile states |
| 2 | Canvas renderer: grid drawing, fog overlay, partial visibility |
| 3 | Maps: predefined layouts, random generation, light sources |
| 4 | UI: control panel, mode toggle, sliders, tool buttons |
| 5 | Polish: README, code comments, testing edge cases, pre-review prep |

---

## Core Requirements Checklist

- [ ] `FogOfWarSystem` class with exploration + dynamic modes
- [ ] Bresenham ray casting for vision blocking
- [ ] Partial visibility falloff calculation
- [ ] Light sources (placeable, contribute to visibility)
- [ ] Canvas renderer with fog overlay
- [ ] 3 predefined showcase maps
- [ ] Random maze generation
- [ ] Control panel with mode toggle, sliders, tool buttons
- [ ] WASD/Arrow movement + mouse tool interaction
- [ ] README explaining the project and architecture
- [ ] Clean, commented code

---

## Success Criteria

1. **Functional:** Both fog modes work correctly with visible differences
2. **Interactive:** Reviewer can toggle modes, adjust settings, place lights
3. **Architectural:** Core system has no rendering dependencies
4. **Documented:** README explains what it is and why it's impressive
5. **Polished:** No obvious bugs, smooth visual transitions

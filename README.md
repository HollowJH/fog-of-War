# Fog of War Demo

A renderer-agnostic fog of war engine demonstrating ray casting, line-of-sight calculation, and modular architecture.

[Live Demo](#) | [Source Code](#)

## Overview

This project implements a complete fog of war system from scratch, showcasing:

- **Bresenham's Line Algorithm** for efficient ray casting
- **Two fog modes**: Exploration (permanent reveal) and Dynamic (line-of-sight)
- **Partial visibility** with distance-based falloff
- **Interactive light sources** that contribute to visibility
- **Clean architecture** separating core logic from rendering

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     FogOfWarSystem                       │
│  (Pure logic - no DOM dependencies)                      │
│                                                          │
│  • State: map, visibility, memory arrays                │
│  • Methods: updateVisibility(), getTileState()          │
│  • Uses: RayCaster for line-of-sight calculations       │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    CanvasRenderer                        │
│  (Rendering layer - reads from FogOfWarSystem)          │
│                                                          │
│  • Draws tiles based on visibility state                │
│  • Handles fog overlay and light glow effects           │
│  • Swappable - different renderers can use same core    │
└─────────────────────────────────────────────────────────┘
```

The core `FogOfWarSystem` has **zero rendering dependencies**. It manages state and visibility calculations only. This means:

1. The same fog logic can power different visual styles
2. Easy to test the algorithm without rendering
3. Portable to other projects (e.g., a procedural maze game)

## Technical Highlights

### Ray Casting (Bresenham's Algorithm)

For each tile in the vision radius, a ray is cast from the player. If any wall tile intersects the ray, the target tile is blocked:

```javascript
for each tile in radius:
    ray = getLinePoints(playerPos, tilePos)
    blocked = ray.some(point => isWall(point))
    if (!blocked) tile.visibility = calculateFalloff(distance)
```

### Fog Modes

**Exploration Mode**: Once a tile is seen, it stays fully revealed. Classic roguelike behavior.

**Dynamic Mode**: Only tiles in current line-of-sight are fully visible. Previously seen tiles appear as "remembered" (dimmed).

### Light Sources

Light sources work like secondary vision points. Their visibility is merged with player vision, taking the maximum value at each tile.

## Controls

| Input | Action |
|-------|--------|
| WASD / Arrow Keys | Move player |
| Click | Place/remove light or toggle wall |
| Mode Toggle | Switch between Exploration and Dynamic |
| Vision Radius | Adjust how far player can see |
| Falloff | Adjust visibility gradient at edges |

## Project Structure

```
fog-of-war/
├── index.html
├── README.md
├── styles/
│   └── main.css
├── src/
│   ├── core/
│   │   ├── FogOfWarSystem.js   # Core engine
│   │   ├── RayCaster.js        # Bresenham algorithm
│   │   └── MapGenerator.js     # Map loading & generation
│   ├── renderer/
│   │   └── CanvasRenderer.js   # Canvas rendering
│   ├── demo/
│   │   └── maps.js             # Predefined maps
│   └── main.js                 # Entry point
└── docs/
    └── plans/                  # Design documentation
```

## Running Locally

No build step required. Simply open `index.html` in a modern browser.

```bash
# Or use a local server (recommended for ES modules)
npx serve .
# Then open http://localhost:3000
```

## Future Enhancements

- Variable vision shapes (cone, directional)
- Multiple entity vision (team/shared)
- Animated fog effects
- Mobile/touch controls

## Author

Built for the Bow Valley College Advanced Game Development portfolio.

## License

MIT

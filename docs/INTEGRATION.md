# Fog of War - Integration Guide

## Files to Copy

```
src/core/FogOfWarSystem.js  - Core engine (required)
src/core/RayCaster.js       - Ray casting utilities (required)
```

The renderer (`CanvasRenderer.js`) is demo-specific. Your game will use its own rendering.

## Quick Start

```javascript
import { FogOfWarSystem, FogMode, TileType, EntityType, AwarenessState } from './FogOfWarSystem.js';

// 1. Create system
const fog = new FogOfWarSystem(mapWidth, mapHeight);

// 2. Load your map (walls)
for (let y = 0; y < mapHeight; y++) {
    for (let x = 0; x < mapWidth; x++) {
        if (yourMap[y][x] === 'wall') {
            fog.setTile(x, y, TileType.WALL);
        }
    }
}

// 3. Set player position
fog.movePlayer(playerX, playerY);

// 4. Calculate visibility
fog.updateVisibility();

// 5. Query tile states for rendering
const state = fog.getTileState(x, y);
// state.visibility: 0-1 (how visible)
// state.visibilityState: 'hidden' | 'remembered' | 'visible'
// state.content: 'floor' | 'wall' | 'light'
```

## Public API

### Configuration

```javascript
fog.setMode(FogMode.DYNAMIC);      // Line-of-sight (default)
fog.setMode(FogMode.EXPLORATION);  // Permanent reveal

fog.setVisionRadius(6);            // Player vision range
fog.setFalloff(0.3);               // Edge dimming (0-1)
```

### Player

```javascript
fog.movePlayer(x, y);              // Absolute position
fog.movePlayerBy(dx, dy);          // Relative movement
fog.playerPos                      // { x, y } current position
```

### Enemies

```javascript
// Add enemies
const enemy = fog.addEnemy(x, y, EntityType.GUARD);  // Returns enemy object
// Types: GUARD (r=5), SCOUT (r=7), SENTRY (r=9)

// Query
fog.getEnemyAt(x, y);              // Returns enemy or null
fog.enemies                        // Array of all enemies

// Move
fog.moveEnemy(enemy.id, newX, newY);
fog.moveEnemyBy(enemy.id, dx, dy);

// Remove
fog.removeEnemy(x, y);
fog.removeEnemyById(id);
fog.clearEnemies();
```

### Detection System

```javascript
// After player moves, visibility update also updates detection
fog.updateVisibility();

// Query detection state
fog.isPlayerDetected();            // true if any enemy has 100% awareness
fog.getMaxAwareness();             // 0-100, highest among all enemies
fog.getOverallAwarenessState();    // 'unaware' | 'suspicious' | 'alert' | 'detected'
fog.getDetectingEnemies();         // Array of enemies with full awareness

// Per-enemy awareness
enemy.awareness                    // 0-100
enemy.awarenessState               // AwarenessState enum value
```

### Awareness Thresholds

| State | Range | Meaning |
|-------|-------|---------|
| UNAWARE | 0-29 | No detection |
| SUSPICIOUS | 30-69 | Investigating |
| ALERT | 70-99 | Actively searching |
| DETECTED | 100 | Full detection |

### Detection Configuration

```javascript
fog.detectionConfig = {
    baseGainRate: 15,          // Awareness gain per update when visible
    closeRangeMultiplier: 3,   // Multiplier when within 2 tiles
    decayRate: 8,              // Awareness decay when not visible
    instantDetectRange: 1      // Distance for instant detection
};
```

### Light Sources

```javascript
fog.addLight(x, y, radius);        // Add torch/lantern
fog.removeLight(x, y);
fog.clearLights();
fog.lightSources                   // Array of { x, y, radius }
```

### Tile Queries

```javascript
const state = fog.getTileState(x, y);
// Returns:
// {
//   content: TileType,
//   visibility: 0-1,
//   visibilityState: VisibilityState,
//   remembered: boolean,
//   isPlayer: boolean,
//   enemy: enemy object or null
// }

fog.isInBounds(x, y);              // Bounds check
fog.isBlocking(x, y);              // Wall check
fog.getTile(x, y);                 // TileType at position
```

## Integration Pattern for Game Loop

```javascript
function gameLoop() {
    // 1. Handle input, update player position
    if (playerMoved) {
        fog.movePlayer(player.x, player.y);
    }

    // 2. Update enemy positions (your AI logic)
    for (const enemy of fog.enemies) {
        // Your pathfinding/patrol logic
        fog.moveEnemy(enemy.id, newX, newY);
    }

    // 3. Recalculate visibility and detection
    fog.updateVisibility();

    // 4. Check detection state
    if (fog.isPlayerDetected()) {
        // Handle game over or alert state
    }

    // 5. Render using fog state
    for (let y = 0; y < mapHeight; y++) {
        for (let x = 0; x < mapWidth; x++) {
            const state = fog.getTileState(x, y);
            renderTile(x, y, state);
        }
    }
}
```

## Rendering Tips

The fog system gives you visibility data. How you render it is up to you:

```javascript
function renderTile(x, y, state) {
    if (state.visibilityState === 'hidden') {
        // Black/invisible
        return;
    }

    if (state.visibilityState === 'remembered') {
        // Dim/grayscale version
        drawTile(x, y, { alpha: 0.4 });
    } else {
        // Full visibility with falloff
        drawTile(x, y, { alpha: state.visibility });
    }

    // Draw enemy if visible
    if (state.enemy && state.visibility > 0) {
        drawEnemy(state.enemy);
    }
}
```

## Notes

- Call `updateVisibility()` after any change that affects sight (player move, wall change, enemy move)
- The system uses Bresenham ray casting for line-of-sight
- Visibility calculations are O(n) where n = tiles in vision radius
- Enemy detection is calculated during `updateVisibility()`

# Fog of War Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a complete, renderer-agnostic fog of war system with a polished browser demo for portfolio submission.

**Architecture:** Two-layer design separating core logic (FogOfWarSystem, RayCaster) from rendering (CanvasRenderer). Core has zero DOM dependencies, enabling reuse in other projects.

**Tech Stack:** Vanilla JavaScript (ES modules), HTML5 Canvas, CSS3. No build step.

---

## Task 1: Project Setup & HTML Shell

**Files:**
- Create: `index.html`
- Create: `styles/main.css`
- Create: `src/main.js`

**Step 1: Create index.html**

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Fog of War Demo</title>
    <link rel="stylesheet" href="styles/main.css">
</head>
<body>
    <div class="app">
        <main class="game-area">
            <canvas id="game-canvas"></canvas>
        </main>
        <aside class="control-panel">
            <header class="panel-header">
                <h1>Fog of War Demo</h1>
                <p class="tagline">A renderer-agnostic fog of war engine demonstrating ray casting, line-of-sight calculation, and modular architecture.</p>
            </header>
            <section class="panel-section">
                <h2>Mode</h2>
                <label class="radio-label">
                    <input type="radio" name="fog-mode" value="exploration">
                    <span>Exploration (permanent reveal)</span>
                </label>
                <label class="radio-label">
                    <input type="radio" name="fog-mode" value="dynamic" checked>
                    <span>Dynamic (line-of-sight)</span>
                </label>
            </section>
            <section class="panel-section">
                <h2>Vision</h2>
                <label class="slider-label">
                    <span>Radius: <output id="radius-value">6</output></span>
                    <input type="range" id="vision-radius" min="2" max="12" value="6">
                </label>
                <label class="slider-label">
                    <span>Falloff: <output id="falloff-value">0.3</output></span>
                    <input type="range" id="vision-falloff" min="0" max="1" step="0.1" value="0.3">
                </label>
            </section>
            <section class="panel-section">
                <h2>Map</h2>
                <div class="button-group">
                    <button data-map="corridors">Corridors</button>
                    <button data-map="open">Open Room</button>
                    <button data-map="dungeon">Dungeon</button>
                </div>
                <button id="generate-random" class="full-width">Generate Random</button>
            </section>
            <section class="panel-section">
                <h2>Tools</h2>
                <div class="button-group">
                    <button data-tool="light" class="tool-btn active">Place Light</button>
                    <button data-tool="wall" class="tool-btn">Toggle Wall</button>
                </div>
                <div class="button-group">
                    <button id="clear-lights">Clear Lights</button>
                    <button id="reset-map">Reset Map</button>
                </div>
            </section>
            <section class="panel-section controls-help">
                <h2>Controls</h2>
                <p><kbd>WASD</kbd> / <kbd>Arrow keys</kbd> — Move</p>
                <p><kbd>Click</kbd> — Use selected tool</p>
            </section>
        </aside>
    </div>
    <script type="module" src="src/main.js"></script>
</body>
</html>
```

**Step 2: Create styles/main.css**

```css
*, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

:root {
    --bg-dark: #0a0a0f;
    --bg-panel: #12121a;
    --bg-section: #1a1a24;
    --text-primary: #e0e0e0;
    --text-secondary: #888;
    --accent: #4a9eff;
    --accent-hover: #6ab0ff;
    --border: #2a2a3a;
}

html, body {
    height: 100%;
    background: var(--bg-dark);
    color: var(--text-primary);
    font-family: 'Segoe UI', system-ui, sans-serif;
    font-size: 14px;
}

.app {
    display: flex;
    height: 100%;
    gap: 1px;
    background: var(--border);
}

.game-area {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-dark);
    padding: 1rem;
}

#game-canvas {
    background: #000;
    border: 1px solid var(--border);
}

.control-panel {
    width: 280px;
    background: var(--bg-panel);
    padding: 1rem;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.panel-header h1 {
    font-size: 1.25rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
}

.panel-header .tagline {
    font-size: 0.75rem;
    color: var(--text-secondary);
    line-height: 1.4;
}

.panel-section {
    background: var(--bg-section);
    padding: 0.75rem;
    border-radius: 6px;
}

.panel-section h2 {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-secondary);
    margin-bottom: 0.5rem;
}

.radio-label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.25rem 0;
    cursor: pointer;
}

.radio-label input {
    accent-color: var(--accent);
}

.slider-label {
    display: block;
    margin-bottom: 0.5rem;
}

.slider-label span {
    display: flex;
    justify-content: space-between;
    font-size: 0.85rem;
    margin-bottom: 0.25rem;
}

.slider-label input[type="range"] {
    width: 100%;
    accent-color: var(--accent);
}

.button-group {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
}

button {
    flex: 1;
    padding: 0.5rem;
    background: var(--bg-dark);
    border: 1px solid var(--border);
    border-radius: 4px;
    color: var(--text-primary);
    font-size: 0.8rem;
    cursor: pointer;
    transition: all 0.15s;
}

button:hover {
    background: var(--border);
    border-color: var(--accent);
}

button.active, .tool-btn.active {
    background: var(--accent);
    border-color: var(--accent);
    color: #000;
}

button.full-width {
    width: 100%;
}

.controls-help {
    margin-top: auto;
}

.controls-help p {
    font-size: 0.8rem;
    margin-bottom: 0.25rem;
    color: var(--text-secondary);
}

kbd {
    background: var(--bg-dark);
    padding: 0.15rem 0.4rem;
    border-radius: 3px;
    font-family: monospace;
    font-size: 0.75rem;
}
```

**Step 3: Create src/main.js placeholder**

```javascript
// Fog of War Demo - Main Entry Point
// This file initializes and connects all systems

console.log('Fog of War Demo loading...');

// TODO: Import and initialize systems
```

**Step 4: Verify setup works**

Open `index.html` in browser. Expected: Dark themed UI with control panel on right, empty black canvas area on left. Console shows "Fog of War Demo loading..."

**Step 5: Commit**

```bash
git add index.html styles/main.css src/main.js
git commit -m "feat: add project shell with HTML structure and CSS styling"
```

---

## Task 2: RayCaster Module (Bresenham Algorithm)

**Files:**
- Create: `src/core/RayCaster.js`

**Step 1: Create RayCaster with Bresenham line algorithm**

```javascript
// RayCaster.js - Bresenham line algorithm and visibility calculations
// This module is renderer-agnostic - pure math, no DOM dependencies

/**
 * Get all tile coordinates along a line from (x0,y0) to (x1,y1)
 * Uses Bresenham's line algorithm
 * @param {number} x0 - Start X
 * @param {number} y0 - Start Y
 * @param {number} x1 - End X
 * @param {number} y1 - End Y
 * @returns {Array<{x: number, y: number}>} Array of tile coordinates
 */
export function getLinePoints(x0, y0, x1, y1) {
    const points = [];

    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;

    let x = x0;
    let y = y0;

    while (true) {
        points.push({ x, y });

        if (x === x1 && y === y1) break;

        const e2 = 2 * err;
        if (e2 > -dy) {
            err -= dy;
            x += sx;
        }
        if (e2 < dx) {
            err += dx;
            y += sy;
        }
    }

    return points;
}

/**
 * Calculate Euclidean distance between two points
 * @param {number} x0
 * @param {number} y0
 * @param {number} x1
 * @param {number} y1
 * @returns {number}
 */
export function getDistance(x0, y0, x1, y1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Get all tiles within a circular radius
 * @param {number} centerX
 * @param {number} centerY
 * @param {number} radius
 * @returns {Array<{x: number, y: number, distance: number}>}
 */
export function getTilesInRadius(centerX, centerY, radius) {
    const tiles = [];
    const radiusSq = radius * radius;

    for (let dy = -Math.ceil(radius); dy <= Math.ceil(radius); dy++) {
        for (let dx = -Math.ceil(radius); dx <= Math.ceil(radius); dx++) {
            const distSq = dx * dx + dy * dy;
            if (distSq <= radiusSq) {
                tiles.push({
                    x: centerX + dx,
                    y: centerY + dy,
                    distance: Math.sqrt(distSq)
                });
            }
        }
    }

    return tiles;
}

/**
 * Check if a ray from origin to target is blocked by walls
 * @param {number} originX
 * @param {number} originY
 * @param {number} targetX
 * @param {number} targetY
 * @param {function} isBlocking - Function that returns true if tile blocks vision
 * @returns {boolean} True if ray is blocked before reaching target
 */
export function isRayBlocked(originX, originY, targetX, targetY, isBlocking) {
    const points = getLinePoints(originX, originY, targetX, targetY);

    // Skip the origin point, check all points up to (but not including) the target
    for (let i = 1; i < points.length - 1; i++) {
        if (isBlocking(points[i].x, points[i].y)) {
            return true;
        }
    }

    return false;
}
```

**Step 2: Verify module syntax**

Open browser console, no errors. Module exports are valid ES6.

**Step 3: Commit**

```bash
git add src/core/RayCaster.js
git commit -m "feat: add RayCaster module with Bresenham line algorithm"
```

---

## Task 3: FogOfWarSystem Core (State & Visibility Logic)

**Files:**
- Create: `src/core/FogOfWarSystem.js`

**Step 1: Create FogOfWarSystem class**

```javascript
// FogOfWarSystem.js - Core fog of war engine
// Renderer-agnostic: manages state and visibility calculations only

import { getDistance, getTilesInRadius, isRayBlocked } from './RayCaster.js';

// Tile content types
export const TileType = {
    FLOOR: 'floor',
    WALL: 'wall',
    LIGHT: 'light'
};

// Visibility states
export const VisibilityState = {
    HIDDEN: 'hidden',
    REMEMBERED: 'remembered',
    VISIBLE: 'visible'
};

// Fog modes
export const FogMode = {
    EXPLORATION: 'exploration',
    DYNAMIC: 'dynamic'
};

export class FogOfWarSystem {
    constructor(width, height) {
        this.width = width;
        this.height = height;

        // Configuration
        this.mode = FogMode.DYNAMIC;
        this.visionRadius = 6;
        this.falloff = 0.3;

        // State arrays
        this.map = [];           // TileType for each cell
        this.visibility = [];    // 0-1 visibility value
        this.memory = [];        // boolean - has tile ever been seen?
        this.visibilityState = []; // VisibilityState enum

        this.playerPos = { x: 1, y: 1 };
        this.lightSources = [];  // Array of {x, y, radius}

        this.initializeArrays();
    }

    initializeArrays() {
        for (let y = 0; y < this.height; y++) {
            this.map[y] = [];
            this.visibility[y] = [];
            this.memory[y] = [];
            this.visibilityState[y] = [];

            for (let x = 0; x < this.width; x++) {
                this.map[y][x] = TileType.FLOOR;
                this.visibility[y][x] = 0;
                this.memory[y][x] = false;
                this.visibilityState[y][x] = VisibilityState.HIDDEN;
            }
        }
    }

    /**
     * Check if coordinates are within map bounds
     */
    isInBounds(x, y) {
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }

    /**
     * Check if a tile blocks vision
     */
    isBlocking(x, y) {
        if (!this.isInBounds(x, y)) return true;
        return this.map[y][x] === TileType.WALL;
    }

    /**
     * Set tile content
     */
    setTile(x, y, type) {
        if (this.isInBounds(x, y)) {
            this.map[y][x] = type;
        }
    }

    /**
     * Get tile content
     */
    getTile(x, y) {
        if (!this.isInBounds(x, y)) return TileType.WALL;
        return this.map[y][x];
    }

    /**
     * Load a map from a 2D array
     * @param {Array<Array<TileType>>} mapData
     */
    loadMap(mapData) {
        for (let y = 0; y < this.height && y < mapData.length; y++) {
            for (let x = 0; x < this.width && x < mapData[y].length; x++) {
                this.map[y][x] = mapData[y][x];
            }
        }
        this.lightSources = [];
        this.resetVisibility();
    }

    /**
     * Reset visibility and memory
     */
    resetVisibility() {
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                this.visibility[y][x] = 0;
                this.memory[y][x] = false;
                this.visibilityState[y][x] = VisibilityState.HIDDEN;
            }
        }
    }

    /**
     * Add a light source
     */
    addLight(x, y, radius = 4) {
        if (this.isInBounds(x, y) && this.map[y][x] !== TileType.WALL) {
            this.lightSources.push({ x, y, radius });
            this.map[y][x] = TileType.LIGHT;
        }
    }

    /**
     * Remove light at position
     */
    removeLight(x, y) {
        const idx = this.lightSources.findIndex(l => l.x === x && l.y === y);
        if (idx !== -1) {
            this.lightSources.splice(idx, 1);
            this.map[y][x] = TileType.FLOOR;
        }
    }

    /**
     * Clear all lights
     */
    clearLights() {
        for (const light of this.lightSources) {
            this.map[light.y][light.x] = TileType.FLOOR;
        }
        this.lightSources = [];
    }

    /**
     * Move player to position if valid
     */
    movePlayer(x, y) {
        if (this.isInBounds(x, y) && this.map[y][x] !== TileType.WALL) {
            this.playerPos = { x, y };
            return true;
        }
        return false;
    }

    /**
     * Try to move player by delta
     */
    movePlayerBy(dx, dy) {
        return this.movePlayer(this.playerPos.x + dx, this.playerPos.y + dy);
    }

    /**
     * Calculate visibility from a single point (player or light)
     * Returns array of {x, y, visibility} for visible tiles
     */
    calculateVisibilityFrom(originX, originY, radius) {
        const visibleTiles = [];
        const tiles = getTilesInRadius(originX, originY, radius);

        for (const tile of tiles) {
            if (!this.isInBounds(tile.x, tile.y)) continue;

            // Check if ray is blocked
            const blocked = isRayBlocked(
                originX, originY,
                tile.x, tile.y,
                (x, y) => this.isBlocking(x, y)
            );

            if (!blocked) {
                // Calculate visibility with falloff
                const normalizedDist = tile.distance / radius;
                const visValue = Math.max(0, 1 - (normalizedDist * (1 + this.falloff)));

                visibleTiles.push({
                    x: tile.x,
                    y: tile.y,
                    visibility: Math.min(1, visValue)
                });
            }
        }

        return visibleTiles;
    }

    /**
     * Main visibility update - call after player moves
     */
    updateVisibility() {
        // Reset current visibility values (not memory)
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                this.visibility[y][x] = 0;
            }
        }

        // Calculate player visibility
        const playerVisible = this.calculateVisibilityFrom(
            this.playerPos.x,
            this.playerPos.y,
            this.visionRadius
        );

        // Apply player visibility
        for (const tile of playerVisible) {
            this.visibility[tile.y][tile.x] = Math.max(
                this.visibility[tile.y][tile.x],
                tile.visibility
            );
        }

        // Calculate light source visibility
        for (const light of this.lightSources) {
            const lightVisible = this.calculateVisibilityFrom(
                light.x,
                light.y,
                light.radius
            );

            for (const tile of lightVisible) {
                this.visibility[tile.y][tile.x] = Math.max(
                    this.visibility[tile.y][tile.x],
                    tile.visibility * 0.7  // Lights are slightly dimmer than player vision
                );
            }
        }

        // Update memory and visibility states
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const vis = this.visibility[y][x];

                if (vis > 0) {
                    this.memory[y][x] = true;
                    this.visibilityState[y][x] = VisibilityState.VISIBLE;
                } else if (this.memory[y][x]) {
                    // Handle based on mode
                    if (this.mode === FogMode.EXPLORATION) {
                        this.visibilityState[y][x] = VisibilityState.VISIBLE;
                        this.visibility[y][x] = 1; // Full visibility for explored
                    } else {
                        this.visibilityState[y][x] = VisibilityState.REMEMBERED;
                    }
                } else {
                    this.visibilityState[y][x] = VisibilityState.HIDDEN;
                }
            }
        }
    }

    /**
     * Get complete state for a tile (used by renderer)
     */
    getTileState(x, y) {
        if (!this.isInBounds(x, y)) {
            return {
                content: TileType.WALL,
                visibility: 0,
                visibilityState: VisibilityState.HIDDEN,
                remembered: false,
                isPlayer: false
            };
        }

        return {
            content: this.map[y][x],
            visibility: this.visibility[y][x],
            visibilityState: this.visibilityState[y][x],
            remembered: this.memory[y][x],
            isPlayer: this.playerPos.x === x && this.playerPos.y === y
        };
    }

    /**
     * Set fog mode
     */
    setMode(mode) {
        this.mode = mode;
        this.updateVisibility();
    }

    /**
     * Set vision radius
     */
    setVisionRadius(radius) {
        this.visionRadius = radius;
        this.updateVisibility();
    }

    /**
     * Set falloff
     */
    setFalloff(falloff) {
        this.falloff = falloff;
        this.updateVisibility();
    }
}
```

**Step 2: Verify module syntax**

Add temporary import to main.js and check console:

```javascript
import { FogOfWarSystem, FogMode, TileType } from './core/FogOfWarSystem.js';

const fog = new FogOfWarSystem(25, 25);
console.log('FogOfWarSystem created:', fog.width, 'x', fog.height);
```

Open browser, check console. Expected: "FogOfWarSystem created: 25 x 25"

**Step 3: Commit**

```bash
git add src/core/FogOfWarSystem.js src/main.js
git commit -m "feat: add FogOfWarSystem core with visibility calculation"
```

---

## Task 4: Canvas Renderer

**Files:**
- Create: `src/renderer/CanvasRenderer.js`

**Step 1: Create CanvasRenderer class**

```javascript
// CanvasRenderer.js - Canvas-based renderer for FogOfWarSystem
// Reads from FogOfWarSystem via getTileState(), never mutates it

import { TileType, VisibilityState } from '../core/FogOfWarSystem.js';

export class CanvasRenderer {
    constructor(canvas, fogSystem) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.fogSystem = fogSystem;

        // Rendering configuration
        this.tileSize = 20;
        this.padding = 1;

        // Colors
        this.colors = {
            background: '#000000',
            floor: '#1a1a2e',
            wall: '#4a4a5a',
            player: '#00ff88',
            light: '#ffaa00',
            fogFull: 'rgba(0, 0, 0, 1)',
            fogRemembered: 'rgba(0, 0, 0, 0.7)',
            fogPartial: 'rgba(0, 0, 0, 0.5)'
        };

        // Tile characters (monospace aesthetic)
        this.chars = {
            floor: '·',
            wall: '█',
            player: '@',
            light: '☀'
        };

        this.resize();
    }

    /**
     * Resize canvas to fit the fog system dimensions
     */
    resize() {
        this.canvas.width = this.fogSystem.width * this.tileSize;
        this.canvas.height = this.fogSystem.height * this.tileSize;
    }

    /**
     * Set tile size and resize
     */
    setTileSize(size) {
        this.tileSize = size;
        this.resize();
    }

    /**
     * Convert canvas coordinates to tile coordinates
     */
    canvasToTile(canvasX, canvasY) {
        return {
            x: Math.floor(canvasX / this.tileSize),
            y: Math.floor(canvasY / this.tileSize)
        };
    }

    /**
     * Get tile pixel position (top-left corner)
     */
    getTilePos(tileX, tileY) {
        return {
            x: tileX * this.tileSize,
            y: tileY * this.tileSize
        };
    }

    /**
     * Draw a single tile
     */
    drawTile(x, y, state) {
        const pos = this.getTilePos(x, y);
        const size = this.tileSize;
        const ctx = this.ctx;

        // Draw background
        ctx.fillStyle = state.content === TileType.WALL
            ? this.colors.wall
            : this.colors.floor;
        ctx.fillRect(pos.x, pos.y, size, size);

        // Draw content character
        if (state.visibility > 0 || state.remembered) {
            ctx.font = `${size * 0.7}px monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            let char = this.chars.floor;
            let color = '#333';

            if (state.isPlayer) {
                char = this.chars.player;
                color = this.colors.player;
            } else if (state.content === TileType.WALL) {
                char = this.chars.wall;
                color = this.colors.wall;
            } else if (state.content === TileType.LIGHT) {
                char = this.chars.light;
                color = this.colors.light;
            }

            // Dim color based on visibility
            const alpha = state.visibilityState === VisibilityState.REMEMBERED
                ? 0.4
                : state.visibility;

            ctx.globalAlpha = alpha;
            ctx.fillStyle = color;
            ctx.fillText(char, pos.x + size / 2, pos.y + size / 2);
            ctx.globalAlpha = 1;
        }

        // Draw fog overlay
        if (state.visibilityState === VisibilityState.HIDDEN) {
            ctx.fillStyle = this.colors.fogFull;
            ctx.fillRect(pos.x, pos.y, size, size);
        } else if (state.visibilityState === VisibilityState.REMEMBERED) {
            ctx.fillStyle = this.colors.fogRemembered;
            ctx.fillRect(pos.x, pos.y, size, size);
        } else if (state.visibility < 1) {
            // Partial visibility - gradient fog
            const fogAlpha = 1 - state.visibility;
            ctx.fillStyle = `rgba(0, 0, 0, ${fogAlpha * 0.6})`;
            ctx.fillRect(pos.x, pos.y, size, size);
        }
    }

    /**
     * Draw light source glow effect
     */
    drawLightGlow(x, y, radius) {
        const pos = this.getTilePos(x, y);
        const centerX = pos.x + this.tileSize / 2;
        const centerY = pos.y + this.tileSize / 2;
        const glowRadius = radius * this.tileSize * 0.3;

        const gradient = this.ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, glowRadius
        );
        gradient.addColorStop(0, 'rgba(255, 170, 0, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 170, 0, 0)');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(
            centerX - glowRadius,
            centerY - glowRadius,
            glowRadius * 2,
            glowRadius * 2
        );
    }

    /**
     * Full render pass
     */
    render() {
        const ctx = this.ctx;
        const fog = this.fogSystem;

        // Clear canvas
        ctx.fillStyle = this.colors.background;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw all tiles
        for (let y = 0; y < fog.height; y++) {
            for (let x = 0; x < fog.width; x++) {
                const state = fog.getTileState(x, y);
                this.drawTile(x, y, state);
            }
        }

        // Draw light glows on top
        for (const light of fog.lightSources) {
            const state = fog.getTileState(light.x, light.y);
            if (state.visibility > 0) {
                this.drawLightGlow(light.x, light.y, light.radius);
            }
        }
    }
}
```

**Step 2: Test renderer in main.js**

Update main.js:

```javascript
import { FogOfWarSystem, FogMode, TileType } from './core/FogOfWarSystem.js';
import { CanvasRenderer } from './renderer/CanvasRenderer.js';

// Initialize fog system
const fog = new FogOfWarSystem(25, 25);

// Create a simple test map - border walls
for (let x = 0; x < 25; x++) {
    fog.setTile(x, 0, TileType.WALL);
    fog.setTile(x, 24, TileType.WALL);
}
for (let y = 0; y < 25; y++) {
    fog.setTile(0, y, TileType.WALL);
    fog.setTile(24, y, TileType.WALL);
}

// Add some internal walls
for (let y = 5; y < 15; y++) {
    fog.setTile(10, y, TileType.WALL);
}

// Position player
fog.movePlayer(5, 12);
fog.updateVisibility();

// Initialize renderer
const canvas = document.getElementById('game-canvas');
const renderer = new CanvasRenderer(canvas, fog);
renderer.render();

console.log('Fog of War Demo initialized');
```

**Step 3: Verify rendering works**

Open browser. Expected: 25x25 grid with fog, player visible as green @, walls visible within vision radius, fog covering unexplored areas.

**Step 4: Commit**

```bash
git add src/renderer/CanvasRenderer.js src/main.js
git commit -m "feat: add CanvasRenderer with fog overlay and light glow effects"
```

---

## Task 5: Predefined Maps

**Files:**
- Create: `src/demo/maps.js`
- Modify: `src/core/MapGenerator.js` (create)

**Step 1: Create predefined maps**

```javascript
// maps.js - Predefined showcase maps
// Each map is a 2D array where:
// '.' = floor, '#' = wall, 'L' = light source, 'P' = player start

export const MAPS = {
    corridors: {
        name: 'Corridors',
        description: 'Long narrow hallways with corners. Shows vision blocking around bends.',
        width: 31,
        height: 21,
        playerStart: { x: 2, y: 10 },
        lights: [],
        data: `
###############################
#.....#.......................#
#.....#.......................#
#.....#.....#######.....#######
#.....#.....#.....#.....#.....#
#.....#.....#.....#.....#.....#
#.....#.....#.....#.....#.....#
#######.....#.....#.....#.....#
#.....#.....#.....#.....#.....#
#.....#.....#.....###...#.....#
#.....#.....#.....#.....#.....#
#.....#.....#.....#.....###...#
#.....#.....#.....#...........#
#.....#...###.....#.....#######
#.....#.....#.....#.....#.....#
#.....#.....#.....#.....#.....#
#.....#.....#.....#.....#.....#
#.....###...#######.....#.....#
#.......................#.....#
#.......................#.....#
###############################
`
    },

    open: {
        name: 'Open Room',
        description: 'Large open space with scattered pillars. Shows unobstructed vision and shadows.',
        width: 31,
        height: 21,
        playerStart: { x: 15, y: 10 },
        lights: [],
        data: `
###############################
#.............................#
#.............................#
#.............................#
#.......##.........##.........#
#.......##.........##.........#
#.............................#
#.............................#
#..........##.....##..........#
#..........##.....##..........#
#.............................#
#..........##.....##..........#
#..........##.....##..........#
#.............................#
#.............................#
#.......##.........##.........#
#.......##.........##.........#
#.............................#
#.............................#
#.............................#
###############################
`
    },

    dungeon: {
        name: 'Dungeon',
        description: 'Multiple rooms with doors and pre-placed torches. Shows room exploration and light sources.',
        width: 31,
        height: 21,
        playerStart: { x: 3, y: 3 },
        lights: [
            { x: 15, y: 3, radius: 5 },
            { x: 27, y: 10, radius: 4 },
            { x: 15, y: 17, radius: 5 }
        ],
        data: `
###############################
#.....#########.....#########.#
#.....#.......#.....#.......#.#
#.....#.......#.....#.......#.#
#.....#.......#.....#.......#.#
#.....#.......#.....#.......#.#
#######...#####.....#####...###
#.....#.....#.........#.......#
#.....#.....#.........#.......#
#.....#.....#.........#.......#
#.....#.....#.........#.......#
#.....#.....#.........#.......#
###...#######.........#########
#.......#.....#####.....#.....#
#.......#.....#...#.....#.....#
#.......#.....#...#.....#.....#
#.......#.....#...#.....#.....#
#.......#.....#...#...........#
#############.#...#############
#.............#...............#
###############################
`
    }
};

/**
 * Parse a map string into a 2D array of TileTypes
 */
export function parseMapString(mapString, TileType) {
    const lines = mapString.trim().split('\n');
    const map = [];

    for (const line of lines) {
        const row = [];
        for (const char of line) {
            switch (char) {
                case '#':
                    row.push(TileType.WALL);
                    break;
                case '.':
                case 'P':
                case 'L':
                default:
                    row.push(TileType.FLOOR);
                    break;
            }
        }
        map.push(row);
    }

    return map;
}
```

**Step 2: Create MapGenerator with random maze generation**

```javascript
// MapGenerator.js - Map generation utilities
// Includes predefined map loading and random maze generation

import { TileType } from './FogOfWarSystem.js';
import { MAPS, parseMapString } from '../demo/maps.js';

/**
 * Load a predefined map into the fog system
 */
export function loadPredefinedMap(fogSystem, mapKey) {
    const mapDef = MAPS[mapKey];
    if (!mapDef) {
        console.error(`Unknown map: ${mapKey}`);
        return false;
    }

    // Resize if needed
    if (fogSystem.width !== mapDef.width || fogSystem.height !== mapDef.height) {
        fogSystem.width = mapDef.width;
        fogSystem.height = mapDef.height;
        fogSystem.initializeArrays();
    }

    // Parse and load map data
    const mapData = parseMapString(mapDef.data, TileType);
    fogSystem.loadMap(mapData);

    // Set player position
    fogSystem.movePlayer(mapDef.playerStart.x, mapDef.playerStart.y);

    // Add lights
    for (const light of mapDef.lights) {
        fogSystem.addLight(light.x, light.y, light.radius);
    }

    fogSystem.updateVisibility();
    return true;
}

/**
 * Generate a random maze using recursive backtracking
 */
export function generateRandomMaze(fogSystem, width = 31, height = 21) {
    // Ensure odd dimensions for proper maze
    width = width % 2 === 0 ? width + 1 : width;
    height = height % 2 === 0 ? height + 1 : height;

    // Resize fog system
    fogSystem.width = width;
    fogSystem.height = height;
    fogSystem.initializeArrays();

    // Fill with walls
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            fogSystem.setTile(x, y, TileType.WALL);
        }
    }

    // Recursive backtracking maze generation
    const visited = new Set();
    const stack = [];

    // Start from (1,1)
    const startX = 1;
    const startY = 1;

    function carve(x, y) {
        visited.add(`${x},${y}`);
        fogSystem.setTile(x, y, TileType.FLOOR);

        // Get neighbors in random order
        const directions = [
            { dx: 0, dy: -2 }, // up
            { dx: 2, dy: 0 },  // right
            { dx: 0, dy: 2 },  // down
            { dx: -2, dy: 0 }  // left
        ];
        shuffleArray(directions);

        for (const dir of directions) {
            const nx = x + dir.dx;
            const ny = y + dir.dy;

            if (nx > 0 && nx < width - 1 && ny > 0 && ny < height - 1) {
                if (!visited.has(`${nx},${ny}`)) {
                    // Carve wall between current and next
                    fogSystem.setTile(x + dir.dx / 2, y + dir.dy / 2, TileType.FLOOR);
                    carve(nx, ny);
                }
            }
        }
    }

    carve(startX, startY);

    // Place player at start
    fogSystem.movePlayer(startX, startY);

    // Add 2-4 random lights in dead ends or open areas
    const floorTiles = [];
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            if (fogSystem.getTile(x, y) === TileType.FLOOR) {
                // Check if it's a dead end (3 walls around)
                let walls = 0;
                if (fogSystem.getTile(x - 1, y) === TileType.WALL) walls++;
                if (fogSystem.getTile(x + 1, y) === TileType.WALL) walls++;
                if (fogSystem.getTile(x, y - 1) === TileType.WALL) walls++;
                if (fogSystem.getTile(x, y + 1) === TileType.WALL) walls++;

                if (walls >= 2) {
                    floorTiles.push({ x, y, score: walls });
                }
            }
        }
    }

    // Sort by score (prefer dead ends)
    floorTiles.sort((a, b) => b.score - a.score);

    // Add lights, avoiding player position
    const numLights = 2 + Math.floor(Math.random() * 3);
    let lightsAdded = 0;

    for (const tile of floorTiles) {
        if (lightsAdded >= numLights) break;
        if (tile.x === startX && tile.y === startY) continue;

        // Check distance from other lights
        let tooClose = false;
        for (const light of fogSystem.lightSources) {
            const dist = Math.abs(tile.x - light.x) + Math.abs(tile.y - light.y);
            if (dist < 8) {
                tooClose = true;
                break;
            }
        }

        if (!tooClose) {
            fogSystem.addLight(tile.x, tile.y, 3 + Math.floor(Math.random() * 3));
            lightsAdded++;
        }
    }

    fogSystem.updateVisibility();
}

/**
 * Fisher-Yates shuffle
 */
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}
```

**Step 3: Test maps in main.js**

Update main.js:

```javascript
import { FogOfWarSystem, FogMode, TileType } from './core/FogOfWarSystem.js';
import { CanvasRenderer } from './renderer/CanvasRenderer.js';
import { loadPredefinedMap, generateRandomMaze } from './core/MapGenerator.js';

// Initialize fog system with default size
const fog = new FogOfWarSystem(31, 21);

// Load the dungeon map (has lights)
loadPredefinedMap(fog, 'dungeon');

// Initialize renderer
const canvas = document.getElementById('game-canvas');
const renderer = new CanvasRenderer(canvas, fog);
renderer.render();

// Expose for testing in console
window.fog = fog;
window.renderer = renderer;
window.loadPredefinedMap = loadPredefinedMap;
window.generateRandomMaze = generateRandomMaze;

console.log('Fog of War Demo initialized');
console.log('Try in console: loadPredefinedMap(fog, "corridors"); renderer.resize(); renderer.render();');
```

**Step 4: Verify maps work**

Open browser. Expected: Dungeon map with rooms, lights visible. Console commands should switch maps.

**Step 5: Commit**

```bash
git add src/demo/maps.js src/core/MapGenerator.js src/main.js
git commit -m "feat: add predefined showcase maps and random maze generator"
```

---

## Task 6: Keyboard Controls & Game Loop

**Files:**
- Modify: `src/main.js`

**Step 1: Add keyboard controls and game loop**

Update main.js to full implementation:

```javascript
// main.js - Fog of War Demo Entry Point
// Initializes and connects all systems

import { FogOfWarSystem, FogMode, TileType } from './core/FogOfWarSystem.js';
import { CanvasRenderer } from './renderer/CanvasRenderer.js';
import { loadPredefinedMap, generateRandomMaze } from './core/MapGenerator.js';

// ============ Initialization ============

const fog = new FogOfWarSystem(31, 21);
const canvas = document.getElementById('game-canvas');
const renderer = new CanvasRenderer(canvas, fog);

// State
let currentTool = 'light';
let needsRender = true;

// Load initial map
loadPredefinedMap(fog, 'corridors');
renderer.resize();

// ============ Keyboard Controls ============

const keyMap = {
    'ArrowUp': { dx: 0, dy: -1 },
    'ArrowDown': { dx: 0, dy: 1 },
    'ArrowLeft': { dx: -1, dy: 0 },
    'ArrowRight': { dx: 1, dy: 0 },
    'w': { dx: 0, dy: -1 },
    'W': { dx: 0, dy: -1 },
    's': { dx: 0, dy: 1 },
    'S': { dx: 0, dy: 1 },
    'a': { dx: -1, dy: 0 },
    'A': { dx: -1, dy: 0 },
    'd': { dx: 1, dy: 0 },
    'D': { dx: 1, dy: 0 }
};

document.addEventListener('keydown', (e) => {
    const move = keyMap[e.key];
    if (move) {
        e.preventDefault();
        if (fog.movePlayerBy(move.dx, move.dy)) {
            fog.updateVisibility();
            needsRender = true;
        }
    }
});

// ============ Mouse Controls ============

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const canvasX = e.clientX - rect.left;
    const canvasY = e.clientY - rect.top;
    const tile = renderer.canvasToTile(canvasX, canvasY);

    if (!fog.isInBounds(tile.x, tile.y)) return;

    if (currentTool === 'light') {
        // Toggle light at position
        const existing = fog.lightSources.find(l => l.x === tile.x && l.y === tile.y);
        if (existing) {
            fog.removeLight(tile.x, tile.y);
        } else if (fog.getTile(tile.x, tile.y) !== TileType.WALL) {
            fog.addLight(tile.x, tile.y, 4);
        }
        fog.updateVisibility();
        needsRender = true;
    } else if (currentTool === 'wall') {
        // Toggle wall at position (not on player)
        if (!(fog.playerPos.x === tile.x && fog.playerPos.y === tile.y)) {
            const current = fog.getTile(tile.x, tile.y);
            if (current === TileType.WALL) {
                fog.setTile(tile.x, tile.y, TileType.FLOOR);
            } else {
                // Remove light if present
                fog.removeLight(tile.x, tile.y);
                fog.setTile(tile.x, tile.y, TileType.WALL);
            }
            fog.updateVisibility();
            needsRender = true;
        }
    }
});

// ============ UI Controls ============

// Mode radio buttons
document.querySelectorAll('input[name="fog-mode"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        fog.setMode(e.target.value === 'exploration' ? FogMode.EXPLORATION : FogMode.DYNAMIC);
        needsRender = true;
    });
});

// Vision radius slider
const radiusSlider = document.getElementById('vision-radius');
const radiusOutput = document.getElementById('radius-value');
radiusSlider.addEventListener('input', (e) => {
    const value = parseInt(e.target.value);
    radiusOutput.textContent = value;
    fog.setVisionRadius(value);
    needsRender = true;
});

// Falloff slider
const falloffSlider = document.getElementById('vision-falloff');
const falloffOutput = document.getElementById('falloff-value');
falloffSlider.addEventListener('input', (e) => {
    const value = parseFloat(e.target.value);
    falloffOutput.textContent = value.toFixed(1);
    fog.setFalloff(value);
    needsRender = true;
});

// Map buttons
document.querySelectorAll('[data-map]').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const mapKey = e.target.dataset.map;
        loadPredefinedMap(fog, mapKey);
        renderer.resize();
        needsRender = true;
    });
});

// Random map button
document.getElementById('generate-random').addEventListener('click', () => {
    generateRandomMaze(fog, 31, 21);
    renderer.resize();
    needsRender = true;
});

// Tool buttons
document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentTool = e.target.dataset.tool;
    });
});

// Clear lights button
document.getElementById('clear-lights').addEventListener('click', () => {
    fog.clearLights();
    fog.updateVisibility();
    needsRender = true;
});

// Reset map button
document.getElementById('reset-map').addEventListener('click', () => {
    fog.resetVisibility();
    fog.updateVisibility();
    needsRender = true;
});

// ============ Render Loop ============

function gameLoop() {
    if (needsRender) {
        renderer.render();
        needsRender = false;
    }
    requestAnimationFrame(gameLoop);
}

// Start the loop
gameLoop();

console.log('Fog of War Demo ready!');
```

**Step 2: Verify everything works**

Open browser. Test:
- Arrow keys / WASD move player
- Mode toggle changes fog behavior
- Sliders adjust vision
- Map buttons switch maps
- Click to place/remove lights
- Generate Random creates maze

**Step 3: Commit**

```bash
git add src/main.js
git commit -m "feat: add keyboard/mouse controls and connect UI to fog system"
```

---

## Task 7: Polish & README

**Files:**
- Create: `README.md`
- Modify: `styles/main.css` (minor adjustments)

**Step 1: Create comprehensive README**

```markdown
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
```

**Step 2: Minor CSS polish**

Add to end of main.css:

```css
/* Canvas cursor feedback */
#game-canvas {
    cursor: crosshair;
}

/* Button feedback */
button:active {
    transform: scale(0.98);
}

/* Selected map button */
[data-map].active {
    background: var(--accent);
    color: #000;
}
```

**Step 3: Verify README renders well**

Open README.md in a markdown previewer or GitHub.

**Step 4: Commit**

```bash
git add README.md styles/main.css
git commit -m "docs: add comprehensive README and polish CSS"
```

---

## Task 8: Final Testing & Cleanup

**Files:**
- Review all files for issues

**Step 1: Test all functionality**

Checklist:
- [ ] Exploration mode: tiles stay revealed after moving away
- [ ] Dynamic mode: tiles dim when out of sight
- [ ] Vision radius slider works (2-12 range)
- [ ] Falloff slider affects edge visibility
- [ ] All 3 maps load correctly
- [ ] Random maze generates valid maze with lights
- [ ] Click places/removes lights
- [ ] Wall tool toggles walls
- [ ] Clear lights removes all lights
- [ ] Reset map clears visibility memory
- [ ] No console errors

**Step 2: Add any missing comments**

Review code files and ensure key functions have brief comments explaining purpose.

**Step 3: Final commit**

```bash
git add -A
git commit -m "chore: final testing and cleanup for portfolio submission"
```

---

## Summary

**Total commits:** 8
**Core features:**
- FogOfWarSystem with two modes
- Bresenham ray casting
- Partial visibility falloff
- Light sources
- Canvas renderer
- 3 showcase maps + random generation
- Full UI controls

**Ready for:** Pre-submission review

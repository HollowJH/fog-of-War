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

// Map size options: [width, height]
const mapSizes = [
    { label: '21×15', width: 21, height: 15 },
    { label: '31×21', width: 31, height: 21 },
    { label: '41×31', width: 41, height: 31 }
];
let selectedMapSize = 1; // Default to medium

// Light type presets
const lightTypes = {
    torch: { radius: 3, color: '#ff6600' },
    lantern: { radius: 5, color: '#ffaa00' },
    campfire: { radius: 7, color: '#ff4400' }
};
let selectedLightType = 'torch';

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
            const lightConfig = lightTypes[selectedLightType];
            fog.addLight(tile.x, tile.y, lightConfig.radius);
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

// Map size slider
const sizeSlider = document.getElementById('map-size');
const sizeOutput = document.getElementById('size-value');
sizeSlider.addEventListener('input', (e) => {
    selectedMapSize = parseInt(e.target.value);
    sizeOutput.textContent = mapSizes[selectedMapSize].label;
});

// Random map button
document.getElementById('generate-random').addEventListener('click', () => {
    const size = mapSizes[selectedMapSize];
    generateRandomMaze(fog, size.width, size.height);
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

// Light type radio buttons
document.querySelectorAll('input[name="light-type"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        selectedLightType = e.target.value;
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

// Debug: Show rays checkbox
document.getElementById('show-rays').addEventListener('change', (e) => {
    renderer.setShowRays(e.target.checked);
    needsRender = true;
});

// ============ Render Loop ============

// Animation state - always render when lights exist for flicker effect, or rays shown
function shouldAnimate() {
    return fog.lightSources.length > 0 || renderer.showRays;
}

function gameLoop(timestamp) {
    // Always render if animating (flicker/rays) or if state changed
    if (needsRender || shouldAnimate()) {
        renderer.render(timestamp);
        needsRender = false;
    }
    requestAnimationFrame(gameLoop);
}

// Start the loop
requestAnimationFrame(gameLoop);

console.log('Fog of War Demo ready!');

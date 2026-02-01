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

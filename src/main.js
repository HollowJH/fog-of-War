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

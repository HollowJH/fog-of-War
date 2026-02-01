// MapGenerator.js - Map generation utilities
// Includes predefined map loading and random maze generation

import { TileType } from './FogOfWarSystem.js';
import { MAPS, parseMapString } from '../demo/maps.js';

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

export function generateRandomMaze(fogSystem, width = 31, height = 21) {
    // Ensure odd dimensions for proper maze
    width = width % 2 === 0 ? width + 1 : width;
    height = height % 2 === 0 ? height + 1 : height;

    // Resize fog system and clear existing state
    fogSystem.width = width;
    fogSystem.height = height;
    fogSystem.initializeArrays();
    fogSystem.lightSources = [];

    // Fill with walls
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            fogSystem.setTile(x, y, TileType.WALL);
        }
    }

    // Recursive backtracking maze generation
    const visited = new Set();

    const startX = 1;
    const startY = 1;

    function carve(x, y) {
        visited.add(`${x},${y}`);
        fogSystem.setTile(x, y, TileType.FLOOR);

        const directions = [
            { dx: 0, dy: -2 },
            { dx: 2, dy: 0 },
            { dx: 0, dy: 2 },
            { dx: -2, dy: 0 }
        ];
        shuffleArray(directions);

        for (const dir of directions) {
            const nx = x + dir.dx;
            const ny = y + dir.dy;

            if (nx > 0 && nx < width - 1 && ny > 0 && ny < height - 1) {
                if (!visited.has(`${nx},${ny}`)) {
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

    floorTiles.sort((a, b) => b.score - a.score);

    const numLights = 2 + Math.floor(Math.random() * 3);
    let lightsAdded = 0;

    for (const tile of floorTiles) {
        if (lightsAdded >= numLights) break;
        if (tile.x === startX && tile.y === startY) continue;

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

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

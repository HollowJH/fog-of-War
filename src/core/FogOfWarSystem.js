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

// Entity types for enemies
export const EntityType = {
    GUARD: 'guard',      // Standard enemy with medium vision
    SCOUT: 'scout',      // Fast patrol, wide vision
    SENTRY: 'sentry'     // Stationary, long range vision
};

// Default vision radii per entity type
export const EntityVision = {
    [EntityType.GUARD]: 5,
    [EntityType.SCOUT]: 7,
    [EntityType.SENTRY]: 9
};

// Awareness states for gradual detection
export const AwarenessState = {
    UNAWARE: 'unaware',       // 0-30: No idea player is there
    SUSPICIOUS: 'suspicious', // 30-70: Something's off, investigating
    ALERT: 'alert',           // 70-99: Almost certain, actively searching
    DETECTED: 'detected'      // 100: Full detection
};

// Awareness thresholds
export const AwarenessThreshold = {
    SUSPICIOUS: 30,
    ALERT: 70,
    DETECTED: 100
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
        this.enemies = [];       // Array of {x, y, type, visionRadius, id, awareness}
        this.enemyIdCounter = 0;
        this.playerDetected = false;  // True if any enemy has full awareness
        this.detectingEnemies = [];   // List of enemy IDs with full awareness
        this.maxAwareness = 0;        // Highest awareness level among all enemies

        // Detection configuration
        this.detectionConfig = {
            baseGainRate: 15,     // Base awareness gain per update when visible
            closeRangeMultiplier: 3,  // Multiplier when very close (within 2 tiles)
            decayRate: 8,         // Awareness decay per update when not visible
            instantDetectRange: 1 // Tiles away for instant detection (adjacent)
        };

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

    isInBounds(x, y) {
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }

    isBlocking(x, y) {
        if (!this.isInBounds(x, y)) return true;
        return this.map[y][x] === TileType.WALL;
    }

    setTile(x, y, type) {
        if (this.isInBounds(x, y)) {
            this.map[y][x] = type;
        }
    }

    getTile(x, y) {
        if (!this.isInBounds(x, y)) return TileType.WALL;
        return this.map[y][x];
    }

    loadMap(mapData) {
        for (let y = 0; y < this.height && y < mapData.length; y++) {
            for (let x = 0; x < this.width && x < mapData[y].length; x++) {
                this.map[y][x] = mapData[y][x];
            }
        }
        this.lightSources = [];
        this.resetVisibility();
    }

    resetVisibility() {
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                this.visibility[y][x] = 0;
                this.memory[y][x] = false;
                this.visibilityState[y][x] = VisibilityState.HIDDEN;
            }
        }
    }

    addLight(x, y, radius = 4) {
        if (this.isInBounds(x, y) && this.map[y][x] !== TileType.WALL) {
            this.lightSources.push({ x, y, radius });
            this.map[y][x] = TileType.LIGHT;
        }
    }

    removeLight(x, y) {
        const idx = this.lightSources.findIndex(l => l.x === x && l.y === y);
        if (idx !== -1) {
            this.lightSources.splice(idx, 1);
            this.map[y][x] = TileType.FLOOR;
        }
    }

    clearLights() {
        for (const light of this.lightSources) {
            this.map[light.y][light.x] = TileType.FLOOR;
        }
        this.lightSources = [];
    }

    // ============ Enemy Management ============

    addEnemy(x, y, type = EntityType.GUARD) {
        if (this.isInBounds(x, y) && this.map[y][x] !== TileType.WALL) {
            const enemy = {
                id: this.enemyIdCounter++,
                x,
                y,
                type,
                visionRadius: EntityVision[type] || 5,
                awareness: 0,  // 0-100 awareness of player
                awarenessState: AwarenessState.UNAWARE
            };
            this.enemies.push(enemy);
            return enemy;
        }
        return null;
    }

    removeEnemy(x, y) {
        const idx = this.enemies.findIndex(e => e.x === x && e.y === y);
        if (idx !== -1) {
            this.enemies.splice(idx, 1);
            return true;
        }
        return false;
    }

    removeEnemyById(id) {
        const idx = this.enemies.findIndex(e => e.id === id);
        if (idx !== -1) {
            this.enemies.splice(idx, 1);
            return true;
        }
        return false;
    }

    clearEnemies() {
        this.enemies = [];
        this.playerDetected = false;
        this.detectingEnemies = [];
        this.maxAwareness = 0;
    }

    getEnemyAt(x, y) {
        return this.enemies.find(e => e.x === x && e.y === y) || null;
    }

    moveEnemy(id, x, y) {
        const enemy = this.enemies.find(e => e.id === id);
        if (enemy && this.isInBounds(x, y) && this.map[y][x] !== TileType.WALL) {
            enemy.x = x;
            enemy.y = y;
            return true;
        }
        return false;
    }

    moveEnemyBy(id, dx, dy) {
        const enemy = this.enemies.find(e => e.id === id);
        if (enemy) {
            return this.moveEnemy(id, enemy.x + dx, enemy.y + dy);
        }
        return false;
    }

    /**
     * Check if a specific enemy can see the player
     */
    canEnemySeePlayer(enemy) {
        const dx = this.playerPos.x - enemy.x;
        const dy = this.playerPos.y - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Out of range
        if (dist > enemy.visionRadius) return false;

        // Check line of sight
        const blocked = isRayBlocked(
            enemy.x, enemy.y,
            this.playerPos.x, this.playerPos.y,
            (x, y) => this.isBlocking(x, y)
        );

        return !blocked;
    }

    /**
     * Get all tiles visible to a specific enemy
     */
    getEnemyVisibleTiles(enemy) {
        return this.calculateVisibilityFrom(enemy.x, enemy.y, enemy.visionRadius);
    }

    /**
     * Calculate distance from enemy to player
     */
    getDistanceToPlayer(enemy) {
        const dx = this.playerPos.x - enemy.x;
        const dy = this.playerPos.y - enemy.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Update awareness for a single enemy based on visibility
     */
    updateEnemyAwareness(enemy) {
        const canSee = this.canEnemySeePlayer(enemy);
        const distance = this.getDistanceToPlayer(enemy);
        const config = this.detectionConfig;

        if (canSee) {
            // Instant detection if adjacent
            if (distance <= config.instantDetectRange) {
                enemy.awareness = 100;
            } else {
                // Calculate awareness gain based on distance
                let gainRate = config.baseGainRate;

                // Close range increases detection speed
                if (distance <= 2) {
                    gainRate *= config.closeRangeMultiplier;
                } else {
                    // Farther = slower detection (inverse relationship)
                    const distanceFactor = 1 - (distance / enemy.visionRadius) * 0.5;
                    gainRate *= Math.max(0.3, distanceFactor);
                }

                enemy.awareness = Math.min(100, enemy.awareness + gainRate);
            }
        } else {
            // Decay awareness when player not visible
            enemy.awareness = Math.max(0, enemy.awareness - config.decayRate);
        }

        // Update awareness state based on thresholds
        if (enemy.awareness >= AwarenessThreshold.DETECTED) {
            enemy.awarenessState = AwarenessState.DETECTED;
        } else if (enemy.awareness >= AwarenessThreshold.ALERT) {
            enemy.awarenessState = AwarenessState.ALERT;
        } else if (enemy.awareness >= AwarenessThreshold.SUSPICIOUS) {
            enemy.awarenessState = AwarenessState.SUSPICIOUS;
        } else {
            enemy.awarenessState = AwarenessState.UNAWARE;
        }

        return enemy.awarenessState;
    }

    /**
     * Update detection state for all enemies - call after player moves
     */
    updateDetection() {
        this.detectingEnemies = [];
        this.maxAwareness = 0;

        for (const enemy of this.enemies) {
            this.updateEnemyAwareness(enemy);

            // Track max awareness across all enemies
            if (enemy.awareness > this.maxAwareness) {
                this.maxAwareness = enemy.awareness;
            }

            // Track fully detected enemies
            if (enemy.awarenessState === AwarenessState.DETECTED) {
                this.detectingEnemies.push(enemy.id);
            }
        }

        this.playerDetected = this.detectingEnemies.length > 0;
        return this.playerDetected;
    }

    /**
     * Get the overall awareness state (highest among all enemies)
     */
    getOverallAwarenessState() {
        if (this.maxAwareness >= AwarenessThreshold.DETECTED) {
            return AwarenessState.DETECTED;
        } else if (this.maxAwareness >= AwarenessThreshold.ALERT) {
            return AwarenessState.ALERT;
        } else if (this.maxAwareness >= AwarenessThreshold.SUSPICIOUS) {
            return AwarenessState.SUSPICIOUS;
        }
        return AwarenessState.UNAWARE;
    }

    /**
     * Get the max awareness percentage (0-100)
     */
    getMaxAwareness() {
        return this.maxAwareness;
    }

    /**
     * Check if player is detected by any enemy
     */
    isPlayerDetected() {
        return this.playerDetected;
    }

    /**
     * Get list of enemies currently detecting the player
     */
    getDetectingEnemies() {
        return this.enemies.filter(e => this.detectingEnemies.includes(e.id));
    }

    movePlayer(x, y) {
        if (this.isInBounds(x, y) && this.map[y][x] !== TileType.WALL) {
            this.playerPos = { x, y };
            return true;
        }
        return false;
    }

    movePlayerBy(dx, dy) {
        return this.movePlayer(this.playerPos.x + dx, this.playerPos.y + dy);
    }

    calculateVisibilityFrom(originX, originY, radius) {
        const visibleTiles = [];
        const tiles = getTilesInRadius(originX, originY, radius);

        for (const tile of tiles) {
            if (!this.isInBounds(tile.x, tile.y)) continue;

            const blocked = isRayBlocked(
                originX, originY,
                tile.x, tile.y,
                (x, y) => this.isBlocking(x, y)
            );

            if (!blocked) {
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
                    tile.visibility * 0.7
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
                    if (this.mode === FogMode.EXPLORATION) {
                        this.visibilityState[y][x] = VisibilityState.VISIBLE;
                        this.visibility[y][x] = 1;
                    } else {
                        this.visibilityState[y][x] = VisibilityState.REMEMBERED;
                    }
                } else {
                    this.visibilityState[y][x] = VisibilityState.HIDDEN;
                }
            }
        }

        // Update enemy detection state
        this.updateDetection();
    }

    getTileState(x, y) {
        if (!this.isInBounds(x, y)) {
            return {
                content: TileType.WALL,
                visibility: 0,
                visibilityState: VisibilityState.HIDDEN,
                remembered: false,
                isPlayer: false,
                enemy: null
            };
        }

        return {
            content: this.map[y][x],
            visibility: this.visibility[y][x],
            visibilityState: this.visibilityState[y][x],
            remembered: this.memory[y][x],
            isPlayer: this.playerPos.x === x && this.playerPos.y === y,
            enemy: this.getEnemyAt(x, y)
        };
    }

    setMode(mode) {
        this.mode = mode;
        this.updateVisibility();
    }

    setVisionRadius(radius) {
        this.visionRadius = radius;
        this.updateVisibility();
    }

    setFalloff(falloff) {
        this.falloff = falloff;
        this.updateVisibility();
    }
}

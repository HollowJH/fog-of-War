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
            enemy: '#ff4444',
            enemyVision: 'rgba(255, 80, 80, 0.15)',
            fogFull: 'rgba(0, 0, 0, 1)',
            fogRemembered: 'rgba(0, 0, 0, 0.7)',
            fogPartial: 'rgba(0, 0, 0, 0.5)'
        };

        // Tile characters (monospace aesthetic)
        this.chars = {
            floor: '·',
            wall: '█',
            player: '@',
            light: '☀',
            enemy: 'E'
        };

        // Animation state
        this.animationTime = 0;
        this.flickerEnabled = true;
        this.lightPhases = new Map(); // Random phase offset per light

        // Debug visualization
        this.showRays = false;
        this.showEnemyVision = true;  // Show enemy vision cones

        this.resize();
    }

    resize() {
        this.canvas.width = this.fogSystem.width * this.tileSize;
        this.canvas.height = this.fogSystem.height * this.tileSize;
    }

    setTileSize(size) {
        this.tileSize = size;
        this.resize();
    }

    canvasToTile(canvasX, canvasY) {
        return {
            x: Math.floor(canvasX / this.tileSize),
            y: Math.floor(canvasY / this.tileSize)
        };
    }

    getTilePos(tileX, tileY) {
        return {
            x: tileX * this.tileSize,
            y: tileY * this.tileSize
        };
    }

    /**
     * Get combined light influence and flicker for a tile
     * Returns { intensity: 0-1, flicker: 0.7-1.0 } or null if no light influence
     */
    getLightInfluence(tileX, tileY) {
        const fog = this.fogSystem;
        let maxInfluence = 0;
        let dominantLight = null;

        for (const light of fog.lightSources) {
            const dx = tileX - light.x;
            const dy = tileY - light.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist <= light.radius) {
                const influence = 1 - (dist / light.radius);
                if (influence > maxInfluence) {
                    maxInfluence = influence;
                    dominantLight = light;
                }
            }
        }

        if (dominantLight && maxInfluence > 0) {
            return {
                intensity: maxInfluence,
                flicker: this.getFlickerIntensity(dominantLight.x, dominantLight.y)
            };
        }
        return null;
    }

    drawTile(x, y, state) {
        const pos = this.getTilePos(x, y);
        const size = this.tileSize;
        const ctx = this.ctx;

        // Draw background
        ctx.fillStyle = state.content === TileType.WALL
            ? this.colors.wall
            : this.colors.floor;
        ctx.fillRect(pos.x, pos.y, size, size);

        // Apply pulsing warm glow for tiles near light sources
        if (state.visibility > 0 && state.content !== TileType.WALL) {
            const lightInfluence = this.getLightInfluence(x, y);
            if (lightInfluence) {
                // Warm orange glow that pulses with the light
                const glowAlpha = lightInfluence.intensity * 0.15 * lightInfluence.flicker;
                ctx.fillStyle = `rgba(255, 150, 50, ${glowAlpha})`;
                ctx.fillRect(pos.x, pos.y, size, size);
            }
        }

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
            } else if (state.enemy) {
                char = this.chars.enemy;
                color = this.colors.enemy;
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
            const fogAlpha = 1 - state.visibility;
            ctx.fillStyle = `rgba(0, 0, 0, ${fogAlpha * 0.6})`;
            ctx.fillRect(pos.x, pos.y, size, size);
        }
    }

    /**
     * Get flicker intensity for a light source (0.7 to 1.0 range)
     */
    getFlickerIntensity(lightX, lightY) {
        if (!this.flickerEnabled) return 1.0;

        const key = `${lightX},${lightY}`;
        if (!this.lightPhases.has(key)) {
            // Random phase and speed per light for natural feel
            this.lightPhases.set(key, {
                phase: Math.random() * Math.PI * 2,
                speed: 2 + Math.random() * 2,
                secondary: Math.random() * Math.PI * 2
            });
        }

        const params = this.lightPhases.get(key);
        // Combine two sine waves for more organic flicker
        const primary = Math.sin(this.animationTime * params.speed + params.phase);
        const secondary = Math.sin(this.animationTime * params.speed * 1.7 + params.secondary) * 0.3;
        const combined = (primary + secondary) / 1.3;

        // Map from -1..1 to 0.7..1.0
        return 0.85 + combined * 0.15;
    }

    drawLightGlow(x, y, radius) {
        const pos = this.getTilePos(x, y);
        const centerX = pos.x + this.tileSize / 2;
        const centerY = pos.y + this.tileSize / 2;

        // Apply flicker to glow radius and intensity
        const flicker = this.getFlickerIntensity(x, y);
        const glowRadius = radius * this.tileSize * 0.3 * flicker;
        const glowAlpha = 0.3 * flicker;

        // Color based on radius: small=orange, medium=golden, large=warm red
        let r = 255, g = 170, b = 0;
        if (radius <= 3) {
            // Torch: bright orange
            r = 255; g = 120; b = 30;
        } else if (radius <= 5) {
            // Lantern: golden yellow
            r = 255; g = 200; b = 50;
        } else {
            // Campfire: warm red-orange
            r = 255; g = 100; b = 20;
        }

        const gradient = this.ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, glowRadius
        );
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${glowAlpha})`);
        gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(
            centerX - glowRadius,
            centerY - glowRadius,
            glowRadius * 2,
            glowRadius * 2
        );
    }

    /**
     * Draw enemy vision overlay for visible tiles
     */
    drawEnemyVision() {
        if (!this.showEnemyVision) return;

        const ctx = this.ctx;
        const fog = this.fogSystem;

        for (const enemy of fog.enemies) {
            const visibleTiles = fog.getEnemyVisibleTiles(enemy);
            const isDetecting = fog.detectingEnemies.includes(enemy.id);

            for (const tile of visibleTiles) {
                // Only show enemy vision if player can see that area
                const state = fog.getTileState(tile.x, tile.y);
                if (state.visibility > 0 || state.remembered) {
                    const pos = this.getTilePos(tile.x, tile.y);

                    // Brighter red if this enemy is detecting the player
                    const alpha = isDetecting ? 0.25 : 0.12;
                    ctx.fillStyle = `rgba(255, 60, 60, ${alpha * tile.visibility})`;
                    ctx.fillRect(pos.x, pos.y, this.tileSize, this.tileSize);
                }
            }
        }
    }

    setShowEnemyVision(show) {
        this.showEnemyVision = show;
    }

    render(timestamp = 0) {
        // Update animation time (convert ms to seconds)
        this.animationTime = timestamp / 1000;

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

        // Draw enemy vision overlays
        this.drawEnemyVision();

        // Draw debug ray visualization if enabled
        if (this.showRays) {
            this.drawRayVisualization();
        }
    }

    /**
     * Draw debug visualization showing rays from player
     */
    drawRayVisualization() {
        const ctx = this.ctx;
        const fog = this.fogSystem;
        const playerX = fog.playerPos.x;
        const playerY = fog.playerPos.y;
        const radius = fog.visionRadius;

        const playerPos = this.getTilePos(playerX, playerY);
        const playerCenterX = playerPos.x + this.tileSize / 2;
        const playerCenterY = playerPos.y + this.tileSize / 2;

        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.4;

        // Draw rays to tiles in radius
        for (let dy = -radius; dy <= radius; dy++) {
            for (let dx = -radius; dx <= radius; dx++) {
                if (dx * dx + dy * dy > radius * radius) continue;

                const tx = playerX + dx;
                const ty = playerY + dy;

                if (!fog.isInBounds(tx, ty)) continue;
                if (dx === 0 && dy === 0) continue;

                const tilePos = this.getTilePos(tx, ty);
                const tileCenterX = tilePos.x + this.tileSize / 2;
                const tileCenterY = tilePos.y + this.tileSize / 2;

                const state = fog.getTileState(tx, ty);

                // Green for visible, red for blocked
                if (state.visibilityState === 'visible' && state.visibility > 0) {
                    ctx.strokeStyle = '#00ff00';
                } else {
                    ctx.strokeStyle = '#ff0000';
                }

                ctx.beginPath();
                ctx.moveTo(playerCenterX, playerCenterY);
                ctx.lineTo(tileCenterX, tileCenterY);
                ctx.stroke();
            }
        }

        ctx.globalAlpha = 1;
        ctx.lineWidth = 1;
    }

    /**
     * Toggle ray visualization
     */
    setShowRays(show) {
        this.showRays = show;
    }
}

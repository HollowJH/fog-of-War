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
            const fogAlpha = 1 - state.visibility;
            ctx.fillStyle = `rgba(0, 0, 0, ${fogAlpha * 0.6})`;
            ctx.fillRect(pos.x, pos.y, size, size);
        }
    }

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

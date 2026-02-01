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

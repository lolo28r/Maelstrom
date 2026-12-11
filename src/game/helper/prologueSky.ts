export interface SkyPoint { x: number; y: number }
export interface SkyInterest extends SkyPoint {
    id: 'moon' | 'bright' | 'group' | 'dense' | 'dark';
    tolerance: number;
    minZoom: number;
    dwellMs: number;
}

// Positions measured against public/assets/ciel.jpg, not screen coordinates.
export const SKY_INTERESTS: SkyInterest[] = [
    { id: 'moon', x: 0.777, y: 0.319, tolerance: 0.055, minZoom: 1, dwellMs: 2400 },
    { id: 'bright', x: 0.548, y: 0.680, tolerance: 0.055, minZoom: 1, dwellMs: 2400 },
    { id: 'group', x: 0.635, y: 0.130, tolerance: 0.070, minZoom: 1, dwellMs: 2400 },
    { id: 'dense', x: 0.400, y: 0.440, tolerance: 0.085, minZoom: 1, dwellMs: 2600 },
    { id: 'dark', x: 0.890, y: 0.490, tolerance: 0.065, minZoom: 1, dwellMs: 2600 },
];

export function clampSkyCenter(center: SkyPoint, width: number, height: number, scale: number, radius: number): SkyPoint {
    const marginX = Math.min(0.5, radius / (width * scale));
    const marginY = Math.min(0.5, radius / (height * scale));
    return {
        x: Math.max(marginX, Math.min(1 - marginX, center.x)),
        y: Math.max(marginY, Math.min(1 - marginY, center.y)),
    };
}

export function interestAt(center: SkyPoint, zoom: number, seen: string[]): SkyInterest | undefined {
    return SKY_INTERESTS.find((zone) => !seen.includes(zone.id) && zoom >= zone.minZoom
        && Math.hypot(center.x - zone.x, center.y - zone.y) <= zone.tolerance);
}

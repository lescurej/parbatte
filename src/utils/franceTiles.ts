import type { Map } from "maplibre-gl";

export type FranceTile = {
  id: string;
  south: number;
  west: number;
  north: number;
  east: number;
};

const FRANCE_BOUNDS = {
  south: 41.3,
  west: -5.2,
  north: 51.1,
  east: 9.6,
};

const ROWS = 4;
const COLS = 3;

export function getFranceTiles(): FranceTile[] {
  const latStep = (FRANCE_BOUNDS.north - FRANCE_BOUNDS.south) / ROWS;
  const lonStep = (FRANCE_BOUNDS.east - FRANCE_BOUNDS.west) / COLS;
  const tiles: FranceTile[] = [];

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const south = FRANCE_BOUNDS.south + row * latStep;
      const north = row === ROWS - 1 ? FRANCE_BOUNDS.north : south + latStep;
      const west = FRANCE_BOUNDS.west + col * lonStep;
      const east = col === COLS - 1 ? FRANCE_BOUNDS.east : west + lonStep;

      tiles.push({
        id: `tile-${row}-${col}`,
        south,
        west,
        north,
        east,
      });
    }
  }

  return tiles;
}

type Bounds = {
  south: number;
  west: number;
  north: number;
  east: number;
};

function tileIntersectsBounds(tile: FranceTile, bounds: Bounds): boolean {
  return (
    tile.west < bounds.east &&
    tile.east > bounds.west &&
    tile.south < bounds.north &&
    tile.north > bounds.south
  );
}

export function getTilesForBounds(bounds: Bounds, tiles: FranceTile[] = getFranceTiles()): FranceTile[] {
  return tiles.filter((tile) => tileIntersectsBounds(tile, bounds));
}

export function getVisibleTileIds(map: Map, padding: number): string[] {
  const bounds = map.getBounds();

  return getTilesForBounds({
    south: bounds.getSouth() - padding,
    west: bounds.getWest() - padding,
    north: bounds.getNorth() + padding,
    east: bounds.getEast() + padding,
  }).map((tile) => tile.id);
}

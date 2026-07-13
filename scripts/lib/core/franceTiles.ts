import { getFranceTiles, type FranceTile } from "../../../src/utils/franceTiles";

export { getFranceTiles };
export type { FranceTile };

export function subdivideTile(tile: FranceTile, rows: number, cols: number): FranceTile[] {
  const latStep = (tile.north - tile.south) / rows;
  const lonStep = (tile.east - tile.west) / cols;
  const subTiles: FranceTile[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const south = tile.south + row * latStep;
      const north = row === rows - 1 ? tile.north : south + latStep;
      const west = tile.west + col * lonStep;
      const east = col === cols - 1 ? tile.east : west + lonStep;

      subTiles.push({
        id: `${tile.id}-${row}-${col}`,
        south,
        west,
        north,
        east,
      });
    }
  }

  return subTiles;
}

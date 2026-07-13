import { getFranceTiles, subdivideTile, type FranceTile } from "./franceTiles";

export function getOverpassFetchTiles(subdivision = 2): FranceTile[] {
  const tiles: FranceTile[] = [];

  for (const tile of getFranceTiles()) {
    tiles.push(...subdivideTile(tile, subdivision, subdivision));
  }

  return tiles;
}

type Coordinate = [number, number];

function perpendicularDistance(point: Coordinate, start: Coordinate, end: Coordinate): number {
  const [px, py] = point;
  const [ax, ay] = start;
  const [bx, by] = end;
  const dx = bx - ax;
  const dy = by - ay;

  if (dx === 0 && dy === 0) {
    return Math.hypot(px - ax, py - ay);
  }

  const projection = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
  const closestX = ax + projection * dx;
  const closestY = ay + projection * dy;

  return Math.hypot(px - closestX, py - closestY);
}

export function simplifyLineString(coordinates: Coordinate[], tolerance: number): Coordinate[] {
  if (coordinates.length <= 2 || tolerance <= 0) {
    return coordinates;
  }

  let maxDistance = 0;
  let splitIndex = 0;
  const start = coordinates[0];
  const end = coordinates[coordinates.length - 1];

  for (let index = 1; index < coordinates.length - 1; index += 1) {
    const distance = perpendicularDistance(coordinates[index], start, end);

    if (distance > maxDistance) {
      maxDistance = distance;
      splitIndex = index;
    }
  }

  if (maxDistance <= tolerance) {
    return [start, end];
  }

  const left = simplifyLineString(coordinates.slice(0, splitIndex + 1), tolerance);
  const right = simplifyLineString(coordinates.slice(splitIndex), tolerance);

  return [...left.slice(0, -1), ...right];
}

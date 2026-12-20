import {
  ActiveWeather,
  BusStopDef,
  BusStopPhase,
  DifficultyId,
  LevelConfig,
  LightPhase,
  ParkedVehicleDef,
  RectZone,
  RoadZone,
  RouteWaypoint,
  SignCheckpointDef,
} from './types';

export const DEFAULT_EASY_WAYPOINTS: RouteWaypoint[] = [
  { x: 0, z: 36 },
  { x: 0, z: 4 },
  { x: 29, z: 4 },
  { x: 29, z: -37 },
];

export interface VehicleBox {
  x: number;
  z: number;
  halfWidth: number;
  halfDepth: number;
}

export function getTrafficLightPhase(
  elapsedSec: number,
  cycleSec: number,
  greenRatio: number,
  offsetSec: number
): LightPhase {
  const safeCycle = Math.max(2, cycleSec);
  const t = (((elapsedSec + offsetSec) % safeCycle) + safeCycle) % safeCycle;
  const greenDuration = safeCycle * greenRatio;
  const blinkDuration = Math.min(2.0, greenDuration * 0.28);
  const solidGreenEnd = Math.max(0.5, greenDuration - blinkDuration);

  if (t < solidGreenEnd) {
    return 'green';
  }
  if (t < greenDuration) {
    return 'blinking';
  }
  return 'red';
}

export function getVehicleStopMargin(weather: ActiveWeather): number {
  if (weather === 'rain') return 4.4; // Longer wet-road stopping margin
  if (weather === 'sunset') return 3.0;
  return 2.2;
}

export function getWeatherVisibilityScoreBonus(weather: ActiveWeather, hasVest: boolean): number {
  if (!hasVest) return 0;
  return weather === 'rain' || weather === 'sunset' ? 15 : 5;
}

export function isPointInRect(x: number, z: number, rect: RectZone, margin = 0): boolean {
  return (
    x >= rect.xMin - margin &&
    x <= rect.xMax + margin &&
    z >= rect.zMin - margin &&
    z <= rect.zMax + margin
  );
}

export function getRoadAtPosition(x: number, z: number, roads: RoadZone[]): RoadZone | null {
  let bestRoad: RoadZone | null = null;
  let bestDist = Infinity;
  for (let i = 0; i < roads.length; i++) {
    const r = roads[i];
    const inBand =
      r.orientation === 'horizontal'
        ? z >= r.crossMin && z <= r.crossMax
        : x >= r.crossMin && x <= r.crossMax;
    if (!inBand) continue;
    const cwCenter = (r.cwMin + r.cwMax) / 2;
    const coord = r.orientation === 'horizontal' ? x : z;
    const dist = Math.abs(coord - cwCenter);
    if (dist < bestDist) {
      bestDist = dist;
      bestRoad = r;
    }
  }
  return bestRoad;
}

export function isInsideCrosswalk(x: number, z: number, road: RoadZone, margin = 0.25): boolean {
  if (road.orientation === 'horizontal') {
    return x >= road.cwMin - margin && x <= road.cwMax + margin;
  }
  return z >= road.cwMin - margin && z <= road.cwMax + margin;
}

export function findNearbyCrosswalk(
  x: number,
  z: number,
  roads: RoadZone[],
  approachDist = 4.2
): RoadZone | null {
  for (let i = 0; i < roads.length; i++) {
    const r = roads[i];
    if (r.orientation === 'horizontal') {
      const nearCross = z >= r.crossMin - approachDist && z <= r.crossMax + approachDist;
      const nearSpan = x >= r.cwMin - 2.4 && x <= r.cwMax + 2.4;
      if (nearCross && nearSpan) return r;
    } else {
      const nearCross = x >= r.crossMin - approachDist && x <= r.crossMax + approachDist;
      const nearSpan = z >= r.cwMin - 2.4 && z <= r.cwMax + 2.4;
      if (nearCross && nearSpan) return r;
    }
  }
  return null;
}

export function findNearbyParkedVehicle(
  x: number,
  z: number,
  parkedVehicles: ParkedVehicleDef[]
): ParkedVehicleDef | null {
  for (let i = 0; i < parkedVehicles.length; i++) {
    const pv = parkedVehicles[i];
    const dx = x - pv.peekX;
    const dz = z - pv.peekZ;
    if (dx * dx + dz * dz <= pv.peekRadius * pv.peekRadius) {
      return pv;
    }
  }
  return null;
}

export type ZoneSafetyStatus =
  | 'sidewalk'
  | 'safe_crosswalk'
  | 'blinking_crosswalk'
  | 'red_light_crosswalk'
  | 'jaywalking';

export function evaluatePositionSafety(
  x: number,
  z: number,
  roads: RoadZone[],
  elapsedSec: number
): { status: ZoneSafetyStatus; road: RoadZone | null; light: LightPhase | null } {
  const road = getRoadAtPosition(x, z, roads);
  if (!road) {
    return { status: 'sidewalk', road: null, light: null };
  }

  const light = road.hasTrafficLight
    ? getTrafficLightPhase(
        elapsedSec,
        road.lightCycleSec,
        road.lightGreenRatio,
        road.lightOffsetSec
      )
    : 'green';

  if (!isInsideCrosswalk(x, z, road, 0.25)) {
    return { status: 'jaywalking', road, light };
  }

  if (light === 'red') {
    return { status: 'red_light_crosswalk', road, light };
  }
  if (light === 'blinking') {
    return { status: 'blinking_crosswalk', road, light };
  }
  return { status: 'safe_crosswalk', road, light };
}

const SAMPLE_DIRS: Array<[number, number]> = [
  [0, 0],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [0.707, 0.707],
  [-0.707, 0.707],
  [0.707, -0.707],
  [-0.707, -0.707],
];

function isPointInAnyWalkable(px: number, pz: number, walkableBounds: RectZone[]): boolean {
  for (let i = 0; i < walkableBounds.length; i++) {
    const b = walkableBounds[i];
    if (px >= b.xMin && px <= b.xMax && pz >= b.zMin && pz <= b.zMax) {
      return true;
    }
  }
  return false;
}

function isCircleInWalkableUnion(
  cx: number,
  cz: number,
  radius: number,
  walkableBounds: RectZone[]
): boolean {
  const sampleR = Math.max(0, radius * 0.88);
  for (let i = 0; i < SAMPLE_DIRS.length; i++) {
    const sx = cx + SAMPLE_DIRS[i][0] * sampleR;
    const sz = cz + SAMPLE_DIRS[i][1] * sampleR;
    if (!isPointInAnyWalkable(sx, sz, walkableBounds)) {
      return false;
    }
  }
  return true;
}

function clampToNearestWalkable(
  px: number,
  pz: number,
  radius: number,
  walkableBounds: RectZone[]
): { x: number; z: number } {
  let bestX = px;
  let bestZ = pz;
  let bestDistSq = Infinity;
  const pad = Math.min(radius * 0.88, 0.45);
  for (let i = 0; i < walkableBounds.length; i++) {
    const b = walkableBounds[i];
    const minX = Math.min(b.xMin + pad, (b.xMin + b.xMax) * 0.5);
    const maxX = Math.max(b.xMax - pad, (b.xMin + b.xMax) * 0.5);
    const minZ = Math.min(b.zMin + pad, (b.zMin + b.zMax) * 0.5);
    const maxZ = Math.max(b.zMax - pad, (b.zMin + b.zMax) * 0.5);
    const cx = Math.max(minX, Math.min(maxX, px));
    const cz = Math.max(minZ, Math.min(maxZ, pz));
    const dSq = (cx - px) * (cx - px) + (cz - pz) * (cz - pz);
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestX = cx;
      bestZ = cz;
    }
  }
  return { x: bestX, z: bestZ };
}

export function resolveWalkablePosition(
  prevX: number,
  prevZ: number,
  nextX: number,
  nextZ: number,
  radius: number,
  walkableBounds: RectZone[],
  obstacles: RectZone[]
): { x: number; z: number } {
  let x = nextX;
  let z = nextZ;

  // True union check across touching/overlapping walkable zones so seams never block movement
  if (!isCircleInWalkableUnion(x, z, radius, walkableBounds)) {
    const canSlideX = isCircleInWalkableUnion(x, prevZ, radius, walkableBounds);
    const canSlideZ = isCircleInWalkableUnion(prevX, z, radius, walkableBounds);
    if (canSlideX && !canSlideZ) {
      z = prevZ;
    } else if (canSlideZ && !canSlideX) {
      x = prevX;
    } else if (canSlideX && canSlideZ) {
      if (Math.abs(nextX - prevX) >= Math.abs(nextZ - prevZ)) {
        z = prevZ;
      } else {
        x = prevX;
      }
    } else {
      // Corner nudge fallback: test slight perpendicular slide or recover safely inside bounds
      const dx = nextX - prevX;
      const dz = nextZ - prevZ;
      const halfX = prevX + dx * 0.5;
      const halfZ = prevZ + dz * 0.5;
      if (isCircleInWalkableUnion(halfX, prevZ, radius, walkableBounds)) {
        x = halfX;
        z = prevZ;
      } else if (isCircleInWalkableUnion(prevX, halfZ, radius, walkableBounds)) {
        x = prevX;
        z = halfZ;
      } else if (isCircleInWalkableUnion(prevX, prevZ, radius, walkableBounds)) {
        x = prevX;
        z = prevZ;
      } else {
        const recovered = clampToNearestWalkable(x, z, radius, walkableBounds);
        x = recovered.x;
        z = recovered.z;
      }
    }
  }

  // Smooth push out of solid obstacles (planters, gazebo, fountain, parked vehicles, stalls)
  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];
    const minX = o.xMin - radius;
    const maxX = o.xMax + radius;
    const minZ = o.zMin - radius;
    const maxZ = o.zMax + radius;
    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      const dxLeft = Math.abs(x - minX);
      const dxRight = Math.abs(maxX - x);
      const dzTop = Math.abs(z - minZ);
      const dzBottom = Math.abs(maxZ - z);
      const minD = Math.min(dxLeft, dxRight, dzTop, dzBottom);
      if (minD === dxLeft) x = minX;
      else if (minD === dxRight) x = maxX;
      else if (minD === dzTop) z = minZ;
      else z = maxZ;
    }
  }

  // Ensure obstacle push didn't nudge outside walkable union
  if (!isCircleInWalkableUnion(x, z, radius, walkableBounds)) {
    const safe = clampToNearestWalkable(x, z, radius, walkableBounds);
    x = safe.x;
    z = safe.z;
  }

  return { x, z };
}

export function computeRouteLengthMeters(waypoints: RouteWaypoint[]): number {
  if (waypoints.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < waypoints.length; i++) {
    total += Math.hypot(waypoints[i].x - waypoints[i - 1].x, waypoints[i].z - waypoints[i - 1].z);
  }
  return Math.round(total);
}

function projectOntoPolyline(
  x: number,
  z: number,
  waypoints: RouteWaypoint[]
): {
  segIdx: number;
  segT: number;
  alongDist: number;
  totalDist: number;
  distSq: number;
} {
  let totalDist = 0;
  const segLengths: number[] = [];
  for (let i = 1; i < waypoints.length; i++) {
    const segLen = Math.hypot(
      waypoints[i].x - waypoints[i - 1].x,
      waypoints[i].z - waypoints[i - 1].z
    );
    segLengths.push(segLen);
    totalDist += segLen;
  }

  let bestSegIdx = 0;
  let bestSegT = 0;
  let bestDistSq = Infinity;
  let bestAlong = 0;
  let accum = 0;

  for (let i = 0; i < segLengths.length; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lenSq = dx * dx + dz * dz;
    const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / lenSq)) : 0;
    const projX = a.x + dx * t;
    const projZ = a.z + dz * t;
    const dSq = (x - projX) * (x - projX) + (z - projZ) * (z - projZ);
    // Slight tie-breaker toward later segments when near corners
    if (dSq <= bestDistSq + 0.05) {
      bestDistSq = dSq;
      bestSegIdx = i;
      bestSegT = t;
      bestAlong = accum + segLengths[i] * t;
    }
    accum += segLengths[i];
  }

  return {
    segIdx: bestSegIdx,
    segT: bestSegT,
    alongDist: bestAlong,
    totalDist,
    distSq: bestDistSq,
  };
}

export function getRouteCameraYaw(
  x: number,
  z: number,
  waypoints: RouteWaypoint[] = DEFAULT_EASY_WAYPOINTS
): number {
  const pts = waypoints.length >= 2 ? waypoints : DEFAULT_EASY_WAYPOINTS;
  const proj = projectOntoPolyline(x, z, pts);
  let activeSeg = proj.segIdx;

  // Anticipate the next turn smoothly once near the end of a segment
  if (activeSeg < pts.length - 2) {
    const endPt = pts[activeSeg + 1];
    const distToCorner = Math.hypot(x - endPt.x, z - endPt.z);
    if (distToCorner <= 3.2 && proj.segT >= 0.72) {
      activeSeg += 1;
    }
  }

  const a = pts[activeSeg];
  const b = pts[activeSeg + 1];
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  if (Math.hypot(dx, dz) < 1e-5) return 0;
  const raw = Math.atan2(-dx, -dz);
  return Math.abs(raw) < 1e-6 ? 0 : raw;
}

export function getBusStopState(
  elapsedSec: number,
  stop: BusStopDef
): { phase: BusStopPhase; busX: number; busZ: number; visible: boolean } {
  const safeCycle = Math.max(8, stop.cycleSec);
  const t = (((elapsedSec + stop.offsetSec) % safeCycle) + safeCycle) % safeCycle;
  const norm = t / safeCycle;
  const bayCenterX = (stop.bayXMin + stop.bayXMax) / 2;
  const bayCenterZ = (stop.bayZMin + stop.bayZMax) / 2;

  let phase: BusStopPhase = 'away';
  let offset = 0;
  let visible = false;

  if (norm < 0.28) {
    phase = 'away';
    visible = false;
  } else if (norm < 0.46) {
    phase = 'approaching';
    visible = true;
    const p = (norm - 0.28) / 0.18;
    const easeOut = 1 - (1 - p) * (1 - p);
    offset = -(1 - easeOut) * 26 * stop.busDirection;
  } else if (norm < 0.80) {
    phase = 'boarding';
    visible = true;
    offset = 0;
  } else {
    phase = 'departing';
    visible = true;
    const p = (norm - 0.80) / 0.20;
    const easeIn = p * p;
    offset = easeIn * 28 * stop.busDirection;
  }

  const busX = stop.roadOrientation === 'horizontal' ? bayCenterX + offset : bayCenterX;
  const busZ = stop.roadOrientation === 'vertical' ? bayCenterZ + offset : bayCenterZ;

  return { phase, busX, busZ, visible };
}

export function checkVehicleCollision(
  playerX: number,
  playerZ: number,
  playerRadius: number,
  vehicles: VehicleBox[]
): boolean {
  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];
    const closestX = Math.max(v.x - v.halfWidth, Math.min(playerX, v.x + v.halfWidth));
    const closestZ = Math.max(v.z - v.halfDepth, Math.min(playerZ, v.z + v.halfDepth));
    const dx = playerX - closestX;
    const dz = playerZ - closestZ;
    if (dx * dx + dz * dz < playerRadius * playerRadius) {
      return true;
    }
  }
  return false;
}

export function resolveDecisionChoice(
  checkpoint: SignCheckpointDef,
  choiceIndex: number
): {
  isCorrect: boolean;
  pointsDelta: number;
  livesDelta: number;
  feedbackHe: string;
} {
  const choice = checkpoint.choices[choiceIndex];
  if (!choice) {
    return {
      isCorrect: false,
      pointsDelta: 0,
      livesDelta: 0,
      feedbackHe: '',
    };
  }
  return {
    isCorrect: choice.isCorrect,
    pointsDelta: choice.pointsDelta,
    livesDelta: choice.isCorrect ? 0 : -1,
    feedbackHe: choice.feedbackHe,
  };
}

export function computeRouteProgress(x: number, z: number, level: LevelConfig): number {
  if (level.routeWaypoints && level.routeWaypoints.length >= 2) {
    const proj = projectOntoPolyline(x, z, level.routeWaypoints);
    if (proj.totalDist <= 0.01) return 100;
    const pct = (proj.alongDist / proj.totalDist) * 100;
    return Math.max(0, Math.min(100, Math.round(pct)));
  }

  // Fallback Manhattan calculation
  const totalDist =
    Math.abs(level.spawnZ - 4) + Math.abs(level.goalX - level.spawnX) + Math.abs(4 - level.goalZ);
  let remaining: number;
  if (x >= 23) {
    remaining = Math.max(0, z - level.goalZ) + Math.abs(x - level.goalX) * 0.25;
  } else if (z <= 10) {
    remaining = Math.max(0, level.goalX - x) + Math.abs(4 - level.goalZ);
  } else {
    remaining = Math.max(0, z - 4) + Math.abs(level.goalX - level.spawnX) + Math.abs(4 - level.goalZ);
  }
  const pct = ((totalDist - remaining) / totalDist) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

export function checkVictoryReached(x: number, z: number, level: LevelConfig): boolean {
  const dx = x - level.goalX;
  const dz = z - level.goalZ;
  return dx * dx + dz * dz <= level.goalRadius * level.goalRadius;
}

export function clampScore(score: number): number {
  return Math.max(0, Math.round(score));
}

const BEST_SCORE_PREFIX = 'road_safety_3d_best_';

export function getBestScore(difficulty: DifficultyId): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 0;
    const raw = window.localStorage.getItem(`${BEST_SCORE_PREFIX}${difficulty}`);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0;
  } catch {
    return 0;
  }
}

export type OpenWorldZoneId = 'park' | 'plaza' | 'east_ave' | 'sports' | 'south_terminal';

export function getCrossingComboMultiplier(combo: number): number {
  if (combo >= 4) return 3;
  if (combo >= 3) return 2;
  if (combo >= 2) return 1.5;
  return 1;
}

export function detectOpenWorldZone(x: number, z: number): OpenWorldZoneId | null {
  if (z >= 51) {
    return 'south_terminal';
  }
  if (x >= 62 && z >= -60 && z <= 43) {
    return 'sports';
  }
  if (x <= -16 && z >= -22 && z <= 43) {
    return 'park';
  }
  if (x >= -64 && x <= 14 && z >= -62 && z <= -30) {
    return 'plaza';
  }
  if (x >= 49.5 && x < 62 && z >= -60 && z <= 43) {
    return 'east_ave';
  }
  return null;
}

export function saveBestScore(difficulty: DifficultyId, score: number): number {
  const clean = clampScore(score);
  const prev = getBestScore(difficulty);
  const next = Math.max(prev, clean);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(`${BEST_SCORE_PREFIX}${difficulty}`, String(next));
    }
  } catch {
    // ignore storage errors
  }
  return next;
}

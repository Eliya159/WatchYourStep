import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENTS,
  createDefaultAchievements,
  isAchievementUnlocked,
  loadAchievements,
  recordCoinCollectedForAchievements,
  recordCrossingComboForAchievements,
  recordCrosswalkDismountForAchievements,
  recordDeliveryCompletedForAchievements,
  recordLookCheckForAchievements,
  recordNeighborHelpedForAchievements,
  recordOpenCrossingForAchievements,
  recordPatrolShiftForAchievements,
  recordRouteVictoryForAchievements,
  recordSafeBikeRideForAchievements,
  recordSportsGoalForAchievements,
  recordZoneVisitedForAchievements,
  resetCoinStreakForAchievements,
  syncOwnedItemsForAchievements,
  syncSafetyXpForAchievements,
  syncSecretStarsForAchievements,
} from './achievements';
import { AVATARS, getAvatarDef, normalizeAvatarId } from './avatars';
import {
  BUS_STOP_EAST,
  BUS_STOP_PARK,
  BUS_STOP_TERMINAL,
  getLevelConfig,
  getOpenWorldLevelConfig,
  OPEN_WORLD_BIKE_LANES,
  OPEN_WORLD_BIKE_STATIONS,
  OPEN_WORLD_SECRET_STARS,
  ROUNDABOUT_EAST,
  SECRET_STAR_ZONES,
} from './levels';
import {
  addSafetyXp,
  addSecretStarToProgression,
  createDefaultProgression,
  getNeighborhoodLeaderboard,
  getSafetyRankForXp,
  loadProgression,
  SAFETY_RANKS,
} from './progression';
import {
  checkVehicleCollision,
  checkVictoryReached,
  clampScore,
  computeRouteLengthMeters,
  computeRouteProgress,
  detectOpenWorldZone,
  evaluatePositionSafety,
  findNearbyParkedVehicle,
  getBusStopState,
  getCrossingComboMultiplier,
  getRouteCameraYaw,
  getTrafficLightPhase,
  getVehicleStopMargin,
  getWeatherVisibilityScoreBonus,
  isPointInRect,
  resolveDecisionChoice,
  resolveWalkablePosition,
} from './rules';
import {
  advanceDailyMission,
  areAllDailyMissionsComplete,
  createDailyMissionsForDate,
  createDefaultInventory,
  getShopItemsForCategory,
  purchaseShopItem,
  resolveShopItemForAvatar,
  resolveWheelPrize,
  SHOP_CATALOG,
  SHOP_CATEGORIES,
  toggleEquipShopItem,
} from './shop';

test('traffic light cycles cleanly through green, blinking, and red', () => {
  assert.equal(getTrafficLightPhase(0, 10, 0.5, 0), 'green');
  assert.equal(getTrafficLightPhase(4.2, 10, 0.5, 0), 'blinking');
  assert.equal(getTrafficLightPhase(6.0, 10, 0.5, 0), 'red');
  assert.equal(getTrafficLightPhase(10.5, 10, 0.5, 0), 'green');
});

test('evaluatePositionSafety detects horizontal & vertical roads, crosswalks, and jaywalking', () => {
  const easy = getLevelConfig('easy');
  assert.equal(evaluatePositionSafety(easy.spawnX, easy.spawnZ, easy.roads, 0).status, 'sidewalk');

  // Horizontal Road 1: z=[10,18], cwX=[-3.5, 3.5], offset=2 -> at t=0 green
  assert.equal(evaluatePositionSafety(0, 14, easy.roads, 0).status, 'safe_crosswalk');
  assert.equal(evaluatePositionSafety(6, 14, easy.roads, 0).status, 'jaywalking');
  assert.equal(evaluatePositionSafety(0, 14, easy.roads, 8).status, 'red_light_crosswalk');

  // Vertical Road 2: x=[14,23], cwZ=[0.5, 7.5], cycle=14, greenRatio=0.54, offset=6
  assert.equal(evaluatePositionSafety(18.5, 4, easy.roads, 0).status, 'blinking_crosswalk');
  assert.equal(evaluatePositionSafety(18.5, 4, easy.roads, 10).status, 'safe_crosswalk');
  assert.equal(evaluatePositionSafety(18.5, -1, easy.roads, 10).status, 'jaywalking');
});

test('rain extends vehicle braking margin and vest awards low-visibility bonus', () => {
  assert.ok(getVehicleStopMargin('rain') > getVehicleStopMargin('sunny'));
  assert.ok(getWeatherVisibilityScoreBonus('rain', true) > getWeatherVisibilityScoreBonus('sunny', true));
  assert.equal(getWeatherVisibilityScoreBonus('rain', false), 0);
});

test('multi-turn walkable bounds and route camera yaw handle right and left turns', () => {
  const easy = getLevelConfig('easy');
  const medium = getLevelConfig('medium');
  assert.equal(getRouteCameraYaw(0, 30), 0);
  assert.equal(getRouteCameraYaw(8, 4), -Math.PI / 2);
  assert.equal(getRouteCameraYaw(29, -10), 0);

  const clamped = resolveWalkablePosition(0, 36, -50, 36, 0.55, easy.walkableBounds, easy.obstacles);
  assert.equal(clamped.x, 0);

  assert.equal(isPointInRect(25.6, -10, easy.bikeLane), true);
  assert.equal(isPointInRect(30, -10, easy.bikeLane), false);
  assert.equal(isPointInRect(-22.0, -5, medium.bikeLane), true);
  assert.equal(isPointInRect(-16, -5, medium.bikeLane), false);
});

test('checkVehicleCollision and decision resolution work accurately', () => {
  const vehicles = [{ x: 0, z: 14, halfWidth: 1.8, halfDepth: 0.9 }];
  assert.equal(checkVehicleCollision(0, 14.5, 0.55, vehicles), true);
  assert.equal(checkVehicleCollision(5, 14.5, 0.55, vehicles), false);

  const hard = getLevelConfig('hard');
  const cp = hard.checkpoints[0];
  const rightIdx = cp.choices.findIndex((c) => c.isCorrect);
  const wrongIdx = cp.choices.findIndex((c) => !c.isCorrect);
  assert.equal(resolveDecisionChoice(cp, rightIdx).isCorrect, true);
  assert.equal(resolveDecisionChoice(cp, wrongIdx).livesDelta, -1);
});

test('route progress, victory, and 3 avatars (Nova Red Panda + Ilai & Shoham) resolve cleanly', () => {
  const easy = getLevelConfig('easy');
  assert.equal(computeRouteProgress(easy.spawnX, easy.spawnZ, easy), 0);
  assert.equal(computeRouteProgress(easy.goalX, easy.goalZ, easy), 100);
  assert.equal(checkVictoryReached(easy.goalX, easy.goalZ, easy), true);
  assert.equal(clampScore(-10), 0);

  assert.equal(AVATARS.length, 3);
  assert.equal(AVATARS[0].id, 'nova');
  assert.equal(getAvatarDef('nova').species, 'red_panda');
  assert.equal(getAvatarDef('ilai').hairStyle, 'short');
  assert.equal(getAvatarDef('shoham').hairStyle, 'ponytail');
  assert.equal(normalizeAvatarId(undefined), 'nova');
  assert.equal(normalizeAvatarId('noa'), 'shoham');
  assert.equal(normalizeAvatarId('ori'), 'ilai');
  assert.ok(typeof getAvatarDef('shoham').eyeHex === 'number');

  const pv = findNearbyParkedVehicle(-2.0, 19.0, easy.parkedVehicles);
  assert.equal(pv?.id, 'parked-1');
  assert.equal(findNearbyParkedVehicle(0, 36, easy.parkedVehicles), null);
});

test('expanded open world (no questions), glasses slot, magnets, daily wheel, and achievements work cleanly', () => {
  const ow = getOpenWorldLevelConfig('easy');
  assert.equal(ow.mode, 'open_world');
  assert.equal(ow.checkpoints.length, 0);
  assert.ok(ow.roads.length >= 10);
  assert.ok(ow.coins.length >= 20);
  assert.equal(ow.magnets?.length, 3);
  assert.ok(ow.plaza);
  assert.ok(ow.parkZones && ow.parkZones.length >= 2);

  // West park crosswalk (-20.5, 14) & Eastern Avenue crosswalk (46, 4) resolve cleanly
  assert.equal(evaluatePositionSafety(-20.5, 14, ow.roads, 0).road?.id, 'road-4');
  assert.ok(evaluatePositionSafety(46, 4, ow.roads, 0).road?.id.startsWith('road-5'));

  // Zone detection for Explorer trophy
  assert.equal(detectOpenWorldZone(-30, 0), 'park');
  assert.equal(detectOpenWorldZone(-2, -38), 'plaza');
  assert.equal(detectOpenWorldZone(55, -10), 'east_ave');
  assert.equal(detectOpenWorldZone(0, 25), null);

  // Shop purchase & independent glasses + hat equip
  let inv = createDefaultInventory();
  assert.equal(inv.coins, 75);
  const expensive = SHOP_CATALOG.find((i) => i.id === 'pet-parrot')!;
  const failBuy = purchaseShopItem(inv, expensive.id);
  assert.equal(failBuy.ok, false);

  const sunBuy = purchaseShopItem(inv, 'glasses-sun');
  assert.equal(sunBuy.ok, true);
  assert.equal(sunBuy.state.equipped.glasses, 'glasses-sun');

  // Give extra coins and buy Star Crown alongside Sunglasses
  inv = { ...sunBuy.state, coins: 120 };
  const crownBuy = purchaseShopItem(inv, 'hat-star-crown');
  assert.equal(crownBuy.ok, true);
  assert.equal(crownBuy.state.equipped.glasses, 'glasses-sun');
  assert.equal(crownBuy.state.equipped.hat, 'hat-star-crown');

  inv = toggleEquipShopItem(crownBuy.state, 'glasses-sun');
  assert.equal(inv.equipped.glasses, null);
  assert.equal(inv.equipped.hat, 'hat-star-crown');

  // Daily missions 3/3 + wheel reward
  let daily = createDailyMissionsForDate('2026-12-16');
  assert.equal(areAllDailyMissionsComplete(daily), false);
  daily = advanceDailyMission(daily, 'crossings', 3).state;
  daily = advanceDailyMission(daily, 'look', 3).state;
  const lastStep = advanceDailyMission(daily, 'coins', 5);
  assert.equal(lastStep.allCompletedNow, true);
  assert.equal(areAllDailyMissionsComplete(lastStep.state), true);

  const spinRes = resolveWheelPrize(1, inv, lastStep.state);
  assert.equal(spinRes.daily.wheelSpunToday, true);
  assert.equal(spinRes.inventory.coins, inv.coins + 100);

  // Achievements progression & unlocks
  let ach = createDefaultAchievements();
  ach = recordCoinCollectedForAchievements(ach).state;
  ach = recordCoinCollectedForAchievements(ach).state;
  assert.equal(ach.stats.currentCoinStreak, 2);
  ach = resetCoinStreakForAchievements(ach);
  assert.equal(ach.stats.currentCoinStreak, 0);

  for (let i = 0; i < 6; i++) {
    ach = recordCoinCollectedForAchievements(ach).state;
  }
  assert.equal(isAchievementUnlocked(ach, 'ach-coin-streak-6'), true);

  // Mistake route does NOT unlock perfect route; flawless route DOES
  ach = recordRouteVictoryForAchievements(ach, true).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-perfect-route'), false);
  ach = recordRouteVictoryForAchievements(ach, false).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-perfect-route'), true);

  for (let i = 0; i < 5; i++) ach = recordOpenCrossingForAchievements(ach).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-open-champion'), true);

  for (let i = 0; i < 10; i++) ach = recordLookCheckForAchievements(ach).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-look-master'), true);

  ach = recordZoneVisitedForAchievements(ach, 'park').state;
  ach = recordZoneVisitedForAchievements(ach, 'plaza').state;
  ach = recordZoneVisitedForAchievements(ach, 'east_ave').state;
  assert.equal(isAchievementUnlocked(ach, 'ach-explorer'), true);

  ach = syncOwnedItemsForAchievements(ach, 3).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-collector'), true);

  for (let i = 0; i < 3; i++) ach = recordDeliveryCompletedForAchievements(ach).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-delivery-hero'), true);

  ach = recordCrossingComboForAchievements(ach, 4).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-combo-master'), true);
});

test('seamless sidewalk/road transitions, 6 Open World districts, and crossing combo multipliers work cleanly', () => {
  const ow = getOpenWorldLevelConfig('easy');
  assert.ok(ow.curbSegments && ow.curbSegments.length > 0);
  assert.ok(ow.deliveryQuests && ow.deliveryQuests.length >= 4);

  // Walking across touching sidewalk seams & across the new southern road / eastern sports road
  const acrossSouthPromenade = resolveWalkablePosition(
    -5.8,
    40,
    -6.3,
    40,
    0.55,
    ow.walkableBounds,
    ow.obstacles
  );
  assert.ok(acrossSouthPromenade.x < -6.1, 'player should cross seamlessly from sw-1 into sw-south-promenade');

  const acrossRoad6 = resolveWalkablePosition(
    0,
    43.2,
    0,
    45.2,
    0.55,
    ow.walkableBounds,
    ow.obstacles
  );
  assert.ok(acrossRoad6.z > 44.5, 'player should walk smoothly onto road-6-main toward Southern Market');

  const acrossEastSports = resolveWalkablePosition(
    49.8,
    -4,
    51.5,
    -4,
    0.55,
    ow.walkableBounds,
    ow.obstacles
  );
  assert.ok(acrossEastSports.x > 51.0, 'player should cross smoothly into Eastern Sports Complex');

  // Corner sliding along an obstacle does not stick
  const cornerSlide = resolveWalkablePosition(
    -3.2,
    30.2,
    -3.8,
    29.6,
    0.55,
    ow.walkableBounds,
    ow.obstacles
  );
  assert.ok(
    Math.hypot(cornerSlide.x - -3.2, cornerSlide.z - 30.2) > 0.05,
    'player should slide smoothly past obstacle/curb corners'
  );

  // New zone detection & crossing combo multipliers
  assert.equal(detectOpenWorldZone(68, -6), 'sports');
  assert.equal(detectOpenWorldZone(-10, 58), 'south_terminal');
  assert.equal(getCrossingComboMultiplier(0), 1);
  assert.equal(getCrossingComboMultiplier(1), 1);
  assert.equal(getCrossingComboMultiplier(2), 1.5);
  assert.equal(getCrossingComboMultiplier(3), 2);
  assert.equal(getCrossingComboMultiplier(4), 3);
});

test('expanded clothing categories, Shoham/Ilai character tailoring, and Open World boost pads work cleanly', () => {
  assert.equal(SHOP_CATEGORIES.length, 8);
  const categoryIds = SHOP_CATEGORIES.map((c) => c.id);
  assert.ok(categoryIds.includes('bottoms'));
  assert.ok(categoryIds.includes('coat'));
  assert.ok(categoryIds.includes('backpack'));

  // Shared item resolves differently for Shoham vs Ilai
  const varsity = SHOP_CATALOG.find((item) => item.id === 'shirt-varsity')!;
  const varsityShoham = resolveShopItemForAvatar(varsity, 'shoham');
  const varsityIlai = resolveShopItemForAvatar(varsity, 'ilai');
  assert.notEqual(varsityShoham.nameHe, varsityIlai.nameHe);
  assert.notEqual(varsityShoham.primaryHex, varsityIlai.primaryHex);
  assert.equal(varsityShoham.isTailored, true);

  // Exclusive character items appear only for their character
  const shohamBottoms = getShopItemsForCategory('bottoms', 'shoham').map((i) => i.id);
  const ilaiBottoms = getShopItemsForCategory('bottoms', 'ilai').map((i) => i.id);
  assert.ok(shohamBottoms.includes('bottoms-skirt'));
  assert.ok(!shohamBottoms.includes('bottoms-cargo'));
  assert.ok(ilaiBottoms.includes('bottoms-cargo'));
  assert.ok(!ilaiBottoms.includes('bottoms-skirt'));

  const shohamPacks = getShopItemsForCategory('backpack', 'shoham').map((i) => i.id);
  const ilaiPacks = getShopItemsForCategory('backpack', 'ilai').map((i) => i.id);
  assert.ok(shohamPacks.includes('pack-wings') && !shohamPacks.includes('pack-rocket'));
  assert.ok(ilaiPacks.includes('pack-rocket') && !ilaiPacks.includes('pack-wings'));

  const shohamHats = getShopItemsForCategory('hat', 'shoham').map((i) => i.id);
  const ilaiHats = getShopItemsForCategory('hat', 'ilai').map((i) => i.id);
  assert.ok(shohamHats.includes('hat-bow-beret') && !shohamHats.includes('hat-sport-visor'));
  assert.ok(ilaiHats.includes('hat-sport-visor') && !ilaiHats.includes('hat-bow-beret'));

  // Buying and equipping bottoms, coat, and backpack slots
  let inv = { ...createDefaultInventory(), coins: 250 };
  const buySkirt = purchaseShopItem(inv, 'bottoms-skirt', 'shoham');
  assert.equal(buySkirt.ok, true);
  assert.equal(buySkirt.state.equipped.bottoms, 'bottoms-skirt');

  // Cannot buy exclusive Shoham item as Ilai
  const blockedBuy = purchaseShopItem(inv, 'bottoms-skirt', 'ilai');
  assert.equal(blockedBuy.ok, false);

  const buyCoat = purchaseShopItem(buySkirt.state, 'coat-rain', 'shoham');
  assert.equal(buyCoat.ok, true);
  assert.equal(buyCoat.state.equipped.coat, 'coat-rain');

  const buyPack = purchaseShopItem(buyCoat.state, 'pack-wings', 'shoham');
  assert.equal(buyPack.ok, true);
  assert.equal(buyPack.state.equipped.backpack, 'pack-wings');

  inv = toggleEquipShopItem(buyPack.state, 'coat-rain');
  assert.equal(inv.equipped.coat, null);
  assert.equal(inv.equipped.backpack, 'pack-wings');

  // Open world mobility boost pads include both skateboard and springs
  const ow = getOpenWorldLevelConfig('easy');
  assert.ok(ow.boostPads && ow.boostPads.length >= 4);
  const boostKinds = new Set(ow.boostPads!.map((b) => b.kind));
  assert.equal(boostKinds.has('skateboard'), true);
  assert.equal(boostKinds.has('springs'), true);
});

test('safety ranks, leaderboard, 12 badges, and patrol/sports/neighbor stations work cleanly', () => {
  // Safety ranks
  assert.equal(SAFETY_RANKS.length, 5);
  for (let i = 1; i < SAFETY_RANKS.length; i++) {
    assert.ok(SAFETY_RANKS[i].minXp > SAFETY_RANKS[i - 1].minXp);
  }

  let prog = createDefaultProgression();
  assert.equal(getSafetyRankForXp(prog.xp).current.id, 'rank-trainee');
  assert.equal(getSafetyRankForXp(prog.xp).next?.id, 'rank-scout');

  const xpRes1 = addSafetyXp(prog, 250);
  assert.equal(xpRes1.rankedUpTo?.id, 'rank-scout');
  prog = xpRes1.state;

  const xpRes2 = addSafetyXp(prog, 400);
  assert.equal(xpRes2.rankedUpTo?.id, 'rank-commander');
  prog = xpRes2.state;
  assert.equal(getSafetyRankForXp(2500).next, null);
  assert.equal(getSafetyRankForXp(2500).progressPct, 100);

  // Leaderboard ordering & player highlight
  const board = getNeighborhoodLeaderboard({ ...prog, bestOpenWorldScore: 3000 }, 'shoham');
  assert.ok(board.length >= 6);
  for (let i = 1; i < board.length; i++) {
    assert.ok(board[i - 1].totalPoints >= board[i].totalPoints);
  }
  const playerEntries = board.filter((entry) => entry.isPlayer);
  assert.equal(playerEntries.length, 1);
  assert.equal(playerEntries[0].rankTitleHe, getSafetyRankForXp(prog.xp).current.titleHe);

  // 15 achievements + recorders + safe migration of legacy localStorage
  assert.equal(ACHIEVEMENTS.length, 15);
  let ach = createDefaultAchievements();
  for (let i = 0; i < 2; i++) ach = recordPatrolShiftForAchievements(ach).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-patrol-leader'), true);

  for (let i = 0; i < 4; i++) ach = recordSportsGoalForAchievements(ach).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-sports-star'), true);

  for (let i = 0; i < 3; i++) ach = recordNeighborHelpedForAchievements(ach).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-good-neighbor'), true);

  ach = syncSafetyXpForAchievements(ach, 650).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-rank-officer'), true);

  const prevWindow = (globalThis as { window?: unknown }).window;
  try {
    const legacyPayload = JSON.stringify({
      unlockedAt: { 'ach-perfect-route': '2026-01-01T00:00:00.000Z' },
      stats: { perfectRoutes: 1, totalLooks: 4 },
    });
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: () => legacyPayload,
      },
    };
    const migrated = loadAchievements();
    assert.equal(migrated.stats.perfectRoutes, 1);
    assert.equal(migrated.stats.totalLooks, 4);
    assert.equal(migrated.stats.patrolShiftsCompleted, 0);
    assert.equal(migrated.stats.sportsGoalsScored, 0);
    assert.equal(migrated.stats.neighborsHelped, 0);
    assert.equal(migrated.stats.safetyXp, 0);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }

  // Patrol stations on route levels + patrol/sports/neighbors on Open World within walkable bounds & outside obstacles
  for (const diff of ['easy', 'medium', 'hard'] as const) {
    const cfg = getLevelConfig(diff);
    assert.ok(cfg.patrolStations && cfg.patrolStations.length >= 1, `${diff} should have patrolStations`);
    for (const ps of cfg.patrolStations!) {
      const inWalkable = cfg.walkableBounds.some((b) => isPointInRect(ps.x, ps.z, b));
      const inObstacle = cfg.obstacles.some((o) => isPointInRect(ps.x, ps.z, o));
      assert.equal(inWalkable, true, `patrol station ${ps.id} on ${diff} should be in walkableBounds`);
      assert.equal(inObstacle, false, `patrol station ${ps.id} on ${diff} should not be inside obstacles`);
    }
  }

  const ow = getOpenWorldLevelConfig('easy');
  assert.ok(ow.patrolStations && ow.patrolStations.length >= 3);
  assert.ok(ow.sportsStations && ow.sportsStations.length >= 2);
  assert.ok(ow.neighbors && ow.neighbors.length >= 4);

  for (const ps of ow.patrolStations!) {
    assert.equal(
      ow.walkableBounds.some((b) => isPointInRect(ps.x, ps.z, b)),
      true,
      `open world patrol ${ps.id} should be walkable`
    );
    assert.equal(
      ow.obstacles.some((o) => isPointInRect(ps.x, ps.z, o)),
      false,
      `open world patrol ${ps.id} should avoid obstacles`
    );
  }
  for (const ss of ow.sportsStations!) {
    assert.equal(
      ow.walkableBounds.some((b) => isPointInRect(ss.x, ss.z, b)),
      true,
      `open world sport ${ss.id} should be walkable`
    );
    assert.equal(
      ow.obstacles.some((o) => isPointInRect(ss.x, ss.z, o)),
      false,
      `open world sport ${ss.id} should avoid obstacles`
    );
  }
  for (const nb of ow.neighbors!) {
    assert.equal(
      ow.walkableBounds.some((b) => isPointInRect(nb.waitX, nb.waitZ, b)),
      true,
      `neighbor ${nb.id} wait point should be walkable`
    );
    assert.equal(
      ow.walkableBounds.some((b) => isPointInRect(nb.destX, nb.destZ, b)),
      true,
      `neighbor ${nb.id} dest point should be walkable`
    );
    assert.equal(
      ow.obstacles.some((o) => isPointInRect(nb.waitX, nb.waitZ, o) || isPointInRect(nb.destX, nb.destZ, o)),
      false,
      `neighbor ${nb.id} wait/dest should avoid obstacles`
    );
  }
});

test('free-ride bike stations, bike lanes, 12 secret stars, and new achievements work cleanly', () => {
  const ow = getOpenWorldLevelConfig('easy');

  assert.equal(OPEN_WORLD_BIKE_STATIONS.length, 4);
  assert.equal(ow.bikeStations?.length, 4);
  assert.equal(OPEN_WORLD_BIKE_LANES.length, 3);
  assert.equal(ow.openBikeLanes?.length, 3);
  assert.equal(OPEN_WORLD_SECRET_STARS.length, 12);
  assert.equal(ow.secretStars?.length, 12);
  assert.equal(SECRET_STAR_ZONES.length, 6);

  // Every bike station and lane entry/exit is walkable and clear of obstacles
  for (const bs of ow.bikeStations!) {
    assert.equal(
      ow.walkableBounds.some((b) => isPointInRect(bs.x, bs.z, b)),
      true,
      `bike station ${bs.id} should be inside walkableBounds`
    );
    assert.equal(
      ow.obstacles.some((o) => isPointInRect(bs.x, bs.z, o)),
      false,
      `bike station ${bs.id} should not overlap obstacles`
    );
  }
  for (const lane of ow.openBikeLanes!) {
    assert.equal(
      ow.walkableBounds.some((b) => isPointInRect(lane.entryX, lane.entryZ, b)),
      true,
      `bike lane ${lane.id} entry should be walkable`
    );
    assert.equal(
      ow.walkableBounds.some((b) => isPointInRect(lane.exitX, lane.exitZ, b)),
      true,
      `bike lane ${lane.id} exit should be walkable`
    );
  }

  // Every secret star is reachable (walkable, outside obstacles), unique ID, 2 per zone
  const starIds = new Set<string>();
  const zoneCounts = new Map<string, number>();
  for (const star of ow.secretStars!) {
    assert.equal(starIds.has(star.id), false, `duplicate star id ${star.id}`);
    starIds.add(star.id);
    zoneCounts.set(star.zoneId, (zoneCounts.get(star.zoneId) ?? 0) + 1);
    assert.equal(
      ow.walkableBounds.some((b) => isPointInRect(star.x, star.z, b)),
      true,
      `secret star ${star.id} should be inside walkableBounds`
    );
    assert.equal(
      ow.obstacles.some((o) => isPointInRect(star.x, star.z, o)),
      false,
      `secret star ${star.id} should avoid obstacles`
    );
  }
  for (const zone of SECRET_STAR_ZONES) {
    assert.equal(zoneCounts.get(zone.id), 2, `zone ${zone.id} should have 2 secret stars`);
  }

  // Progression secret star deduplication & legacy migration
  let prog = createDefaultProgression();
  const addStar1 = addSecretStarToProgression(prog, 'secret-park-1');
  assert.equal(addStar1.isNew, true);
  prog = addStar1.state;
  assert.equal(prog.secretStarsFound.length, 1);
  const dupProg = addSecretStarToProgression(prog, 'secret-park-1');
  assert.equal(dupProg.isNew, false);
  assert.equal(dupProg.state, prog);

  const prevWindow = (globalThis as { window?: unknown }).window;
  try {
    const legacyProg = JSON.stringify({
      xp: 300,
      patrolShiftsCompleted: 2,
      sportsGoalsScored: 1,
      neighborsHelped: 1,
      bestOpenWorldScore: 500,
    });
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: () => legacyProg,
      },
    };
    const loadedProg = loadProgression();
    assert.equal(loadedProg.xp, 300);
    assert.deepEqual(loadedProg.secretStarsFound, []);
    assert.equal(loadedProg.safeBikeRides, 0);
    assert.equal(loadedProg.safeDismounts, 0);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }

  // New achievements: ach-safe-cyclist (3 dismounts), ach-star-seeker (5 stars), ach-star-master (12 stars)
  let ach = createDefaultAchievements();
  ach = recordSafeBikeRideForAchievements(ach).state;
  assert.equal(ach.stats.safeBikeRides, 1);

  for (let i = 0; i < 2; i++) ach = recordCrosswalkDismountForAchievements(ach).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-safe-cyclist'), false);
  ach = recordCrosswalkDismountForAchievements(ach).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-safe-cyclist'), true);

  ach = syncSecretStarsForAchievements(ach, 4).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-star-seeker'), false);
  ach = syncSecretStarsForAchievements(ach, 5).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-star-seeker'), true);
  assert.equal(isAchievementUnlocked(ach, 'ach-star-master'), false);
  ach = syncSecretStarsForAchievements(ach, 12).state;
  assert.equal(isAchievementUnlocked(ach, 'ach-star-master'), true);
});

test('distinct progressive routes (easy < medium < hard), roundabout, bus stops, and unified open world validate cleanly', () => {
  const easy = getLevelConfig('easy');
  const medium = getLevelConfig('medium');
  const hard = getLevelConfig('hard');

  const easyLen = computeRouteLengthMeters(easy.routeWaypoints!);
  const medLen = computeRouteLengthMeters(medium.routeWaypoints!);
  const hardLen = computeRouteLengthMeters(hard.routeWaypoints!);

  assert.ok(easyLen >= 95 && easyLen <= 115, `easy length ${easyLen}m should be around 102m`);
  assert.ok(medLen >= 140 && medLen <= 165, `medium length ${medLen}m should be around 150m`);
  assert.ok(hardLen >= 200 && hardLen <= 230, `hard length ${hardLen}m should be around 213m`);
  assert.ok(easyLen < medLen && medLen < hardLen, 'hard route must be longest and easy shortest');

  assert.notEqual(easy.routeNameHe, medium.routeNameHe);
  assert.notEqual(medium.routeNameHe, hard.routeNameHe);

  // Route progress & camera yaw along Medium (starts west, turns north, turns east, finishes north)
  assert.equal(computeRouteProgress(medium.spawnX, medium.spawnZ, medium), 0);
  assert.equal(computeRouteProgress(medium.goalX, medium.goalZ, medium), 100);
  assert.equal(checkVictoryReached(medium.goalX, medium.goalZ, medium), true);
  assert.ok(Math.abs(getRouteCameraYaw(-6, 39, medium.routeWaypoints) - Math.PI / 2) < 0.01);
  assert.ok(Math.abs(getRouteCameraYaw(-20.5, 5, medium.routeWaypoints) - 0) < 0.01);
  assert.ok(Math.abs(getRouteCameraYaw(2, -34.2, medium.routeWaypoints) - -Math.PI / 2) < 0.01);

  // Route progress & camera yaw along Hard (starts east, turns north, turns west to goal)
  assert.equal(computeRouteProgress(hard.spawnX, hard.spawnZ, hard), 0);
  assert.equal(computeRouteProgress(hard.goalX, hard.goalZ, hard), 100);
  assert.equal(checkVictoryReached(hard.goalX, hard.goalZ, hard), true);
  assert.ok(Math.abs(getRouteCameraYaw(-10, 57, hard.routeWaypoints) - -Math.PI / 2) < 0.01);
  assert.ok(Math.abs(getRouteCameraYaw(57, 20, hard.routeWaypoints) - 0) < 0.01);
  assert.ok(Math.abs(getRouteCameraYaw(45, -37, hard.routeWaypoints) - Math.PI / 2) < 0.01);

  // All route pickups, spawn, goal, checkpoints, parked peek spots, and bus stop waiting zones must be walkable & obstacle-free
  for (const cfg of [easy, medium, hard]) {
    const label = cfg.difficulty;
    const assertWalkable = (x: number, z: number, name: string) => {
      assert.equal(
        cfg.walkableBounds.some((b) => isPointInRect(x, z, b)),
        true,
        `${label} ${name} (${x}, ${z}) should be inside walkableBounds`
      );
      assert.equal(
        cfg.obstacles.some((o) => isPointInRect(x, z, o)),
        false,
        `${label} ${name} (${x}, ${z}) should not be inside obstacles`
      );
    };

    assertWalkable(cfg.spawnX, cfg.spawnZ, 'spawn');
    assertWalkable(cfg.goalX, cfg.goalZ, 'goal');
    if (cfg.vestPickup) assertWalkable(cfg.vestPickup.x, cfg.vestPickup.z, 'vestPickup');
    for (const st of cfg.stars) assertWalkable(st.x, st.z, `star ${st.id}`);
    for (const cn of cfg.coins) assertWalkable(cn.x, cn.z, `coin ${cn.id}`);
    for (const cp of cfg.checkpoints) assertWalkable(cp.x, cp.z, `checkpoint ${cp.id}`);
    for (const pv of cfg.parkedVehicles) assertWalkable(pv.peekX, pv.peekZ, `parked peek ${pv.id}`);
    for (const bs of cfg.busStops ?? []) assertWalkable(bs.waitX, bs.waitZ, `bus stop wait ${bs.id}`);
  }

  // Bus stop phases & movement axis
  const parkCycle = BUS_STOP_PARK.cycleSec;
  const parkOff = BUS_STOP_PARK.offsetSec;
  assert.equal(getBusStopState(parkCycle * 0.1 - parkOff, BUS_STOP_PARK).phase, 'away');
  assert.equal(getBusStopState(parkCycle * 0.1 - parkOff, BUS_STOP_PARK).visible, false);
  assert.equal(getBusStopState(parkCycle * 0.35 - parkOff, BUS_STOP_PARK).phase, 'approaching');
  const boardingPark = getBusStopState(parkCycle * 0.60 - parkOff, BUS_STOP_PARK);
  assert.equal(boardingPark.phase, 'boarding');
  assert.equal(boardingPark.visible, true);
  assert.equal(boardingPark.busX, (BUS_STOP_PARK.bayXMin + BUS_STOP_PARK.bayXMax) / 2);
  assert.equal(getBusStopState(parkCycle * 0.90 - parkOff, BUS_STOP_PARK).phase, 'departing');

  const eastCycle = BUS_STOP_EAST.cycleSec;
  const eastOff = BUS_STOP_EAST.offsetSec;
  const eastApproach = getBusStopState(eastCycle * 0.35 - eastOff, BUS_STOP_EAST);
  assert.equal(eastApproach.phase, 'approaching');
  assert.equal(eastApproach.busX, (BUS_STOP_EAST.bayXMin + BUS_STOP_EAST.bayXMax) / 2);
  assert.notEqual(eastApproach.busZ, (BUS_STOP_EAST.bayZMin + BUS_STOP_EAST.bayZMax) / 2);

  // Hard includes roundabout + 2 active bus stops; Open World unifies central corridor + roundabout + all 3 active bus stops
  assert.equal(hard.roundabouts?.[0]?.id, ROUNDABOUT_EAST.id);
  assert.equal(hard.busStops?.length, 2);

  const ow = getOpenWorldLevelConfig('hard');
  const owRoadIds = new Set(ow.roads.map((r) => r.id));
  assert.ok(owRoadIds.has('road-1') && owRoadIds.has('road-2') && owRoadIds.has('road-3'));
  assert.equal(ow.roundabouts?.length, 1);
  assert.equal(ow.roundabouts?.[0]?.centerX, 46);
  assert.equal(ow.roundabouts?.[0]?.centerZ, -26);
  const owBusIds = new Set((ow.busStops ?? []).map((b) => b.id));
  assert.ok(owBusIds.has(BUS_STOP_PARK.id));
  assert.ok(owBusIds.has(BUS_STOP_TERMINAL.id));
  assert.ok(owBusIds.has(BUS_STOP_EAST.id));
  assert.equal(ow.includeLibraryLandmarks, true);
  assert.equal(ow.includeSportsLandmarks, true);
  assert.equal(ow.includeMarketLandmarks, true);
  for (const bs of ow.busStops ?? []) {
    assert.equal(
      ow.walkableBounds.some((b) => isPointInRect(bs.waitX, bs.waitZ, b)),
      true,
      `open world bus stop ${bs.id} wait zone should be walkable`
    );
    assert.equal(
      ow.obstacles.some((o) => isPointInRect(bs.waitX, bs.waitZ, o)),
      false,
      `open world bus stop ${bs.id} wait zone should avoid obstacles`
    );
  }
});

test('expanded route exploration zones, hidden route stars, side missions, props, and stall clearance validate cleanly', () => {
  for (const diff of ['easy', 'medium', 'hard'] as const) {
    const cfg = getLevelConfig(diff);
    const assertWalkableAndClear = (x: number, z: number, label: string) => {
      assert.equal(
        cfg.walkableBounds.some((b) => isPointInRect(x, z, b)),
        true,
        `${diff} ${label} (${x}, ${z}) must sit inside walkableBounds`
      );
      assert.equal(
        cfg.obstacles.some((o) => isPointInRect(x, z, o)),
        false,
        `${diff} ${label} (${x}, ${z}) must not overlap obstacles`
      );
    };

    assert.ok((cfg.secretStars?.length ?? 0) >= 3, `${diff} should include route secretStars`);
    assert.ok((cfg.neighbors?.length ?? 0) >= 2, `${diff} should include route neighbors`);
    assert.ok((cfg.deliveryQuests?.length ?? 0) >= 1, `${diff} should include side delivery quests`);
    assert.ok((cfg.safetyPosters?.length ?? 0) >= 2, `${diff} should include safety notice posters`);
    assert.ok((cfg.benches?.length ?? 0) >= 5, `${diff} should include sidewalk benches`);
    assert.ok((cfg.ambientWalkers?.length ?? 0) >= 2, `${diff} should include animated walkers`);
    assert.ok((cfg.ambientPets?.length ?? 0) >= 1, `${diff} should include ambient pets`);
    assert.ok((cfg.ambientCyclists?.length ?? 0) >= 1, `${diff} should include helmeted ambient cyclists`);

    for (const st of cfg.secretStars!) {
      assertWalkableAndClear(st.x, st.z, `secret star ${st.id}`);
    }
    for (const q of cfg.deliveryQuests!) {
      assertWalkableAndClear(q.pickupX, q.pickupZ, `quest ${q.id} pickup`);
      assertWalkableAndClear(q.dropoffX, q.dropoffZ, `quest ${q.id} dropoff`);
    }
    for (const nb of cfg.neighbors!) {
      assertWalkableAndClear(nb.waitX, nb.waitZ, `neighbor ${nb.id} wait`);
      assertWalkableAndClear(nb.destX, nb.destZ, `neighbor ${nb.id} dest`);
    }
    for (const sp of cfg.safetyPosters!) {
      assertWalkableAndClear(sp.x, sp.z, `safety poster ${sp.id}`);
    }
    for (const b of cfg.benches!) {
      assertWalkableAndClear(b.x, b.z, `bench`);
    }
  }

  // Easy & Medium include extra side-park playgrounds; Hard includes sports stations & clear Start Arch vs market stall
  const easy = getLevelConfig('easy');
  const medium = getLevelConfig('medium');
  const hard = getLevelConfig('hard');
  assert.ok((easy.extraPlaygrounds?.length ?? 0) >= 1);
  assert.ok((medium.extraPlaygrounds?.length ?? 0) >= 1);
  assert.ok((hard.sportsStations?.length ?? 0) >= 2);

  // Hard spawn (-34, 57) places Start Arch around (-36.8, 57); market-stall-1 must sit west & north away from startArch
  const hardStall1 = hard.obstacles.find((o) => o.id === 'market-stall-1')!;
  assert.ok(hardStall1.xMax <= -38.5, `hard market-stall-1 xMax=${hardStall1.xMax} should stay clear of startArch`);

  const ow = getOpenWorldLevelConfig('hard');
  assert.ok((ow.benches?.length ?? 0) >= 8);
  assert.ok((ow.safetyPosters?.length ?? 0) >= 4);
  assert.ok((ow.ambientWalkers?.length ?? 0) >= 4);
  assert.ok((ow.ambientPets?.length ?? 0) >= 3);
  assert.ok((ow.ambientCyclists?.length ?? 0) >= 2);
});








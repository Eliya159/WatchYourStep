import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { GameHUD } from './components/GameHUD';
import { InstructionsModal } from './components/InstructionsModal';
import { PauseAndEndModals } from './components/PauseAndEndModals';
import { ShopModal } from './components/ShopModal';
import { TitleScreen } from './components/TitleScreen';
import { TrophiesModal } from './components/TrophiesModal';
import { WheelModal } from './components/WheelModal';
import {
  ACHIEVEMENTS,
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
  saveAchievements,
  syncOwnedItemsForAchievements,
  syncSafetyXpForAchievements,
  syncSecretStarsForAchievements,
} from './game/achievements';
import { normalizeAvatarId } from './game/avatars';
import { getLevelConfig, getOpenWorldLevelConfig } from './game/levels';
import {
  addSafetyXp,
  addSecretStarToProgression,
  loadProgression,
  saveProgression,
} from './game/progression';
import { getBestScore, OpenWorldZoneId } from './game/rules';
import {
  addCoinsToInventory,
  advanceDailyMission,
  areAllDailyMissionsComplete,
  loadDailyMissions,
  loadInventory,
  purchaseShopItem,
  resolveWheelPrize,
  saveDailyMissions,
  saveInventory,
  toggleEquipShopItem,
} from './game/shop';
import {
  AchievementProgressState,
  AchievementToast,
  AvatarId,
  DailyMissionKind,
  DailyMissionsState,
  DifficultyId,
  GameMode,
  GameState,
  HudSnapshot,
  NeighborhoodProgressionState,
  PlayerInventoryState,
  WeatherMode,
} from './game/types';
import { RoadSafetyWorld } from './three/RoadSafetyWorld';

function createInitialHud(
  difficulty: DifficultyId,
  weatherMode: WeatherMode,
  mode: GameMode,
  inventory: PlayerInventoryState,
  daily: DailyMissionsState,
  achievements: AchievementProgressState,
  progression: NeighborhoodProgressionState
): HudSnapshot {
  const level =
    mode === 'open_world' ? getOpenWorldLevelConfig(difficulty) : getLevelConfig(difficulty);
  return {
    mode,
    routeNameHe: level.routeNameHe,
    score: 0,
    bestScore: getBestScore(difficulty),
    coins: inventory.coins,
    coinStreak: achievements.stats.currentCoinStreak,
    crossingCombo: 0,
    comboMultiplier: 1,
    magnetTimeLeft: 0,
    boostKind: null,
    boostTimeLeft: 0,
    lives: level.meta.maxLives,
    maxLives: level.meta.maxLives,
    starsCollected: 0,
    totalStars: level.stars.length,
    crossingsCompleted: 0,
    totalCrossings: level.roads.length,
    checkpointsCompleted: 0,
    totalCheckpoints: level.checkpoints.length,
    lookChecksCompleted: 0,
    progressPct: 0,
    nearCrosswalkId: null,
    nearCrosswalkLight: null,
    nearCrosswalkLooked: false,
    canLookNow: false,
    nearParkedVehicleId: null,
    canPeekParked: false,
    contextAction: 'look',
    patrolHud: null,
    sportsHud: null,
    neighborHud: null,
    patrolShiftsDone: 0,
    sportsGoalsDone: 0,
    neighborsHelpedDone: 0,
    safetyXp: progression.xp,
    weatherMode,
    activeWeather: weatherMode === 'dynamic' ? 'sunny' : weatherMode,
    hasVest: false,
    isRidingBike: false,
    bikeCompleted: false,
    rideMode: 'none',
    hasHelmet: false,
    inBikeLane: false,
    nearBikeStation: null,
    secretStarsFoundCount: mode === 'open_world' ? progression.secretStarsFound.length : 0,
    secretStarsTotal: level.secretStars?.length ?? 0,
    nearSecretStarDist: null,
    activeCheckpoint: null,
    banner: null,
    missions: [],
    dailyMissions: daily.missions,
    wheelReady: areAllDailyMissionsComplete(daily),
    wheelSpunToday: daily.wheelSpunToday,
    activeQuest: null,
    deliveriesCompleted: 0,
    playerX: level.spawnX,
    playerZ: level.spawnZ,
    playerYaw: 0,
    activeCoins: [],
    activeMagnets: [],
    activeSecretStars: (level.secretStars ?? [])
      .filter((s) => mode !== 'open_world' || !progression.secretStarsFound.includes(s.id))
      .map((s) => ({ x: s.x, z: s.z })),
    activeNeighbors: (level.neighbors ?? []).map((n) => ({ x: n.waitX, z: n.waitZ })),
    routePath: level.routeWaypoints ?? [],
    routeCheckpoints: level.checkpoints.map((cp) => ({ x: cp.x, z: cp.z })),
    activeBusStops: [],
    goalPos: { x: level.goalX, z: level.goalZ },
    elapsedSec: 0,
    outcome: null,
    defeatReasonHe: null,
  };
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<RoadSafetyWorld | null>(null);
  const pausedByModalRef = useRef(false);

  const [gameMode, setGameMode] = useState<GameMode>('route');
  const [difficulty, setDifficulty] = useState<DifficultyId>('easy');
  const [avatarId, setAvatarId] = useState<AvatarId>('nova');
  const [weatherMode, setWeatherMode] = useState<WeatherMode>('dynamic');
  const [gameState, setGameState] = useState<GameState>('title');
  const [muted, setMuted] = useState(false);

  const [inventory, setInventory] = useState<PlayerInventoryState>(() => loadInventory());
  const [daily, setDaily] = useState<DailyMissionsState>(() => loadDailyMissions());
  const [achievements, setAchievements] = useState<AchievementProgressState>(() =>
    loadAchievements()
  );
  const [progression, setProgression] = useState<NeighborhoodProgressionState>(() =>
    loadProgression()
  );
  const [toastQueue, setToastQueue] = useState<AchievementToast[]>([]);
  const [shopOpen, setShopOpen] = useState(false);
  const [trophiesOpen, setTrophiesOpen] = useState(false);
  const [wheelOpen, setWheelOpen] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);

  const [hud, setHud] = useState<HudSnapshot>(() =>
    createInitialHud(
      'easy',
      'dynamic',
      'route',
      loadInventory(),
      loadDailyMissions(),
      loadAchievements(),
      loadProgression()
    )
  );

  const enqueueToasts = useCallback((items: AchievementToast[]) => {
    if (items.length === 0) return;
    soundEngine.playAchievement();
    setToastQueue((prev) => [...prev, ...items]);
  }, []);

  useEffect(() => {
    if (toastQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      setToastQueue((prev) => prev.slice(1));
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [toastQueue]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleCoinsDelta = useCallback((delta: number) => {
    setInventory((prev) => {
      const next = addCoinsToInventory(prev, delta);
      saveInventory(next);
      return next;
    });
  }, []);

  const handleDailyProgress = useCallback((kind: DailyMissionKind, amount = 1) => {
    setDaily((prev) => {
      const res = advanceDailyMission(prev, kind, amount);
      saveDailyMissions(res.state);
      return res.state;
    });
  }, []);

  const handleCoinCollected = useCallback(() => {
    setAchievements((prev) => {
      const res = recordCoinCollectedForAchievements(prev);
      saveAchievements(res.state);
      if (res.newlyUnlocked.length > 0) {
        queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
      }
      return res.state;
    });
  }, [enqueueToasts]);

  const handleSafetyInfraction = useCallback(() => {
    setAchievements((prev) => {
      const next = resetCoinStreakForAchievements(prev);
      if (next !== prev) {
        saveAchievements(next);
      }
      return next;
    });
  }, []);

  const handleRouteVictory = useCallback(
    (hasMistakes: boolean) => {
      setAchievements((prev) => {
        const res = recordRouteVictoryForAchievements(prev, hasMistakes);
        saveAchievements(res.state);
        if (res.newlyUnlocked.length > 0) {
          queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
        }
        return res.state;
      });
    },
    [enqueueToasts]
  );

  const handleOpenCrossing = useCallback(() => {
    setAchievements((prev) => {
      const res = recordOpenCrossingForAchievements(prev);
      saveAchievements(res.state);
      if (res.newlyUnlocked.length > 0) {
        queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
      }
      return res.state;
    });
  }, [enqueueToasts]);

  const handleLookCheck = useCallback(() => {
    setAchievements((prev) => {
      const res = recordLookCheckForAchievements(prev);
      saveAchievements(res.state);
      if (res.newlyUnlocked.length > 0) {
        queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
      }
      return res.state;
    });
  }, [enqueueToasts]);

  const handleZoneVisited = useCallback(
    (zoneId: OpenWorldZoneId) => {
      setAchievements((prev) => {
        const res = recordZoneVisitedForAchievements(prev, zoneId);
        if (res.state !== prev) {
          saveAchievements(res.state);
        }
        if (res.newlyUnlocked.length > 0) {
          queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
        }
        return res.state;
      });
    },
    [enqueueToasts]
  );

  const handleDeliveryCompleted = useCallback(() => {
    setAchievements((prev) => {
      const res = recordDeliveryCompletedForAchievements(prev);
      saveAchievements(res.state);
      if (res.newlyUnlocked.length > 0) {
        queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
      }
      return res.state;
    });
  }, [enqueueToasts]);

  const handleCrossingCombo = useCallback(
    (combo: number) => {
      setAchievements((prev) => {
        const res = recordCrossingComboForAchievements(prev, combo);
        if (res.state !== prev) {
          saveAchievements(res.state);
        }
        if (res.newlyUnlocked.length > 0) {
          queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
        }
        return res.state;
      });
    },
    [enqueueToasts]
  );

  const handlePatrolShiftComplete = useCallback(() => {
    setProgression((prev) => {
      const next = { ...prev, patrolShiftsCompleted: prev.patrolShiftsCompleted + 1 };
      saveProgression(next);
      return next;
    });
    setAchievements((prev) => {
      const res = recordPatrolShiftForAchievements(prev);
      saveAchievements(res.state);
      if (res.newlyUnlocked.length > 0) {
        queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
      }
      return res.state;
    });
  }, [enqueueToasts]);

  const handleSportsGoalScored = useCallback(() => {
    setProgression((prev) => {
      const next = { ...prev, sportsGoalsScored: prev.sportsGoalsScored + 1 };
      saveProgression(next);
      return next;
    });
    setAchievements((prev) => {
      const res = recordSportsGoalForAchievements(prev);
      saveAchievements(res.state);
      if (res.newlyUnlocked.length > 0) {
        queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
      }
      return res.state;
    });
  }, [enqueueToasts]);

  const handleNeighborHelped = useCallback(() => {
    setProgression((prev) => {
      const next = { ...prev, neighborsHelped: prev.neighborsHelped + 1 };
      saveProgression(next);
      return next;
    });
    setAchievements((prev) => {
      const res = recordNeighborHelpedForAchievements(prev);
      saveAchievements(res.state);
      if (res.newlyUnlocked.length > 0) {
        queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
      }
      return res.state;
    });
  }, [enqueueToasts]);

  const handleSafetyXpDelta = useCallback(
    (delta: number) => {
      if (delta <= 0) return;
      setProgression((prev) => {
        const res = addSafetyXp(prev, delta);
        saveProgression(res.state);
        if (res.rankedUpTo) {
          const rank = res.rankedUpTo;
          queueMicrotask(() => {
            soundEngine.playRankUp();
            setToastQueue((q) => [
              ...q,
              {
                id: 'ach-rank-officer',
                titleHe: `עָלִיתָ לְדַרְגַּת ${rank.titleHe}!`,
                descHe: rank.subtitleHe,
              },
            ]);
          });
        }
        setAchievements((prevAch) => {
          const achRes = syncSafetyXpForAchievements(prevAch, res.state.xp);
          if (achRes.state !== prevAch) {
            saveAchievements(achRes.state);
          }
          if (achRes.newlyUnlocked.length > 0) {
            queueMicrotask(() => enqueueToasts(achRes.newlyUnlocked));
          }
          return achRes.state;
        });
        return res.state;
      });
    },
    [enqueueToasts]
  );

  const handleOpenWorldScoreUpdate = useCallback((score: number) => {
    setProgression((prev) => {
      if (score <= prev.bestOpenWorldScore) return prev;
      const next = { ...prev, bestOpenWorldScore: score };
      saveProgression(next);
      return next;
    });
  }, []);

  const handleSecretStarFound = useCallback(
    (starId: string) => {
      setProgression((prev) => {
        const res = addSecretStarToProgression(prev, starId);
        if (!res.isNew) return prev;
        saveProgression(res.state);
        const totalFound = res.state.secretStarsFound.length;
        queueMicrotask(() => {
          setAchievements((prevAch) => {
            const achRes = syncSecretStarsForAchievements(prevAch, totalFound);
            if (achRes.state !== prevAch) {
              saveAchievements(achRes.state);
            }
            if (achRes.newlyUnlocked.length > 0) {
              queueMicrotask(() => enqueueToasts(achRes.newlyUnlocked));
            }
            return achRes.state;
          });
        });
        return res.state;
      });
    },
    [enqueueToasts]
  );

  const handleSafeBikeRide = useCallback(() => {
    setProgression((prev) => {
      const next = { ...prev, safeBikeRides: prev.safeBikeRides + 1 };
      saveProgression(next);
      return next;
    });
    setAchievements((prev) => {
      const res = recordSafeBikeRideForAchievements(prev);
      saveAchievements(res.state);
      if (res.newlyUnlocked.length > 0) {
        queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
      }
      return res.state;
    });
  }, [enqueueToasts]);

  const handleSafeDismount = useCallback(() => {
    setProgression((prev) => {
      const next = { ...prev, safeDismounts: prev.safeDismounts + 1 };
      saveProgression(next);
      return next;
    });
    setAchievements((prev) => {
      const res = recordCrosswalkDismountForAchievements(prev);
      saveAchievements(res.state);
      if (res.newlyUnlocked.length > 0) {
        queueMicrotask(() => enqueueToasts(res.newlyUnlocked));
      }
      return res.state;
    });
  }, [enqueueToasts]);

  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;
    world.setEquipment(inventory.equipped);
    world.syncEconomySnapshot(
      inventory.coins,
      daily.missions,
      areAllDailyMissionsComplete(daily),
      daily.wheelSpunToday,
      achievements.stats.currentCoinStreak
    );
    world.syncProgressionSnapshot(progression.xp);
    world.syncSecretStarsSnapshot(progression.secretStarsFound);
  }, [
    inventory,
    daily,
    achievements.stats.currentCoinStreak,
    progression.xp,
    progression.secretStarsFound,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const autostart = params.get('autostart') === '1';
    const diffParam = params.get('difficulty') as DifficultyId | null;
    const weatherParam = params.get('weather') as WeatherMode | null;
    const modeParam = params.get('mode') as GameMode | null;
    const avatarParam = normalizeAvatarId(params.get('avatar'));

    const startDiff: DifficultyId =
      diffParam === 'easy' || diffParam === 'medium' || diffParam === 'hard'
        ? diffParam
        : 'easy';
    const startWeather: WeatherMode =
      weatherParam === 'dynamic' ||
      weatherParam === 'sunny' ||
      weatherParam === 'rain' ||
      weatherParam === 'sunset'
        ? weatherParam
        : 'dynamic';
    const startMode: GameMode = modeParam === 'open_world' ? 'open_world' : 'route';

    if (startDiff !== 'easy') setDifficulty(startDiff);
    if (startWeather !== 'dynamic') setWeatherMode(startWeather);
    if (startMode !== 'route') setGameMode(startMode);
    if (avatarParam !== 'nova') setAvatarId(avatarParam);

    document.body.dataset.state = 'title';
    const initialInv = loadInventory();
    const initialDaily = loadDailyMissions();
    const initialProg = loadProgression();
    const initialAchSync = syncOwnedItemsForAchievements(
      loadAchievements(),
      initialInv.ownedIds.length
    );
    const initialAchXpSync = syncSafetyXpForAchievements(
      initialAchSync.state,
      initialProg.xp
    );
    const initialAchStarSync = syncSecretStarsForAchievements(
      initialAchXpSync.state,
      initialProg.secretStarsFound.length
    );
    saveAchievements(initialAchStarSync.state);
    setAchievements(initialAchStarSync.state);
    setProgression(initialProg);

    const world = new RoadSafetyWorld(
      container,
      {
        onHudUpdate: (snapshot) => setHud(snapshot),
        onGameStateChange: (nextState) => setGameState(nextState),
        onCoinsDelta: handleCoinsDelta,
        onDailyProgress: handleDailyProgress,
        onCoinCollected: handleCoinCollected,
        onSafetyInfraction: handleSafetyInfraction,
        onRouteVictory: handleRouteVictory,
        onOpenCrossing: handleOpenCrossing,
        onLookCheck: handleLookCheck,
        onZoneVisited: handleZoneVisited,
        onDeliveryCompleted: handleDeliveryCompleted,
        onCrossingCombo: handleCrossingCombo,
        onPatrolShiftComplete: handlePatrolShiftComplete,
        onSportsGoalScored: handleSportsGoalScored,
        onNeighborHelped: handleNeighborHelped,
        onSafetyXpDelta: handleSafetyXpDelta,
        onOpenWorldScoreUpdate: handleOpenWorldScoreUpdate,
        onSecretStarFound: handleSecretStarFound,
        onSafeBikeRide: handleSafeBikeRide,
        onSafeDismount: handleSafeDismount,
      },
      startDiff,
      avatarParam,
      startWeather,
      startMode,
      initialInv.equipped
    );
    world.syncEconomySnapshot(
      initialInv.coins,
      initialDaily.missions,
      areAllDailyMissionsComplete(initialDaily),
      initialDaily.wheelSpunToday,
      initialAchStarSync.state.stats.currentCoinStreak
    );
    world.syncProgressionSnapshot(initialProg.xp);
    world.syncSecretStarsSnapshot(initialProg.secretStarsFound);
    worldRef.current = world;

    if (autostart) {
      world.startGame(startDiff, startMode);
    }

    return () => {
      world.dispose();
      worldRef.current = null;
    };
  }, [
    handleCoinsDelta,
    handleDailyProgress,
    handleCoinCollected,
    handleSafetyInfraction,
    handleRouteVictory,
    handleOpenCrossing,
    handleLookCheck,
    handleZoneVisited,
    handleDeliveryCompleted,
    handleCrossingCombo,
    handlePatrolShiftComplete,
    handleSportsGoalScored,
    handleNeighborHelped,
    handleSafetyXpDelta,
    handleOpenWorldScoreUpdate,
    handleSecretStarFound,
    handleSafeBikeRide,
    handleSafeDismount,
  ]);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (shopOpen || trophiesOpen || wheelOpen || instructionsOpen) return;
      if (e.code === 'KeyM') {
        handleToggleMute();
      } else if (e.code === 'KeyR' && gameState === 'playing' && !hud.activeCheckpoint) {
        worldRef.current?.restartGame();
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [
    gameState,
    hud.activeCheckpoint,
    handleToggleMute,
    shopOpen,
    trophiesOpen,
    wheelOpen,
    instructionsOpen,
  ]);

  const handleSelectMode = (next: GameMode) => {
    setGameMode(next);
    worldRef.current?.setGameMode(next);
  };

  const handleSelectDifficulty = (next: DifficultyId) => {
    setDifficulty(next);
    worldRef.current?.setDifficulty(next);
  };

  const handleSelectAvatar = (next: AvatarId) => {
    const resolved = normalizeAvatarId(next);
    setAvatarId(resolved);
    worldRef.current?.setAvatar(resolved);
  };

  const handleSelectWeather = (next: WeatherMode) => {
    setWeatherMode(next);
    worldRef.current?.setWeatherMode(next);
  };

  const handleCycleWeatherInGame = () => {
    worldRef.current?.cycleWeatherInGame();
  };

  const handleOpenShop = () => {
    if (gameState !== 'title') return;
    setShopOpen(true);
  };

  const handleCloseShop = () => {
    setShopOpen(false);
  };

  const handleOpenTrophies = () => {
    if (gameState === 'playing') return;
    setTrophiesOpen(true);
  };

  const handleCloseTrophies = () => {
    setTrophiesOpen(false);
  };

  const handleOpenWheel = () => {
    if (gameState === 'playing') {
      pausedByModalRef.current = true;
      worldRef.current?.pauseGame();
    }
    setWheelOpen(true);
  };

  const handleCloseWheel = () => {
    setWheelOpen(false);
    if (pausedByModalRef.current) {
      pausedByModalRef.current = false;
      worldRef.current?.resumeGame();
    }
  };

  const handleOpenInstructions = () => {
    if (gameState === 'playing') {
      pausedByModalRef.current = true;
      worldRef.current?.pauseGame();
    }
    setInstructionsOpen(true);
  };

  const handleCloseInstructions = () => {
    setInstructionsOpen(false);
    if (pausedByModalRef.current) {
      pausedByModalRef.current = false;
      worldRef.current?.resumeGame();
    }
  };

  const handleBuyItem = (itemId: string) => {
    const res = purchaseShopItem(inventory, itemId, avatarId);
    if (res.ok) {
      setInventory(res.state);
      saveInventory(res.state);
      soundEngine.playPickup();
      setAchievements((prev) => {
        const achRes = syncOwnedItemsForAchievements(prev, res.state.ownedIds.length);
        saveAchievements(achRes.state);
        if (achRes.newlyUnlocked.length > 0) {
          queueMicrotask(() => enqueueToasts(achRes.newlyUnlocked));
        }
        return achRes.state;
      });
    } else {
      soundEngine.playWarningAlert();
    }
    return { ok: res.ok, reasonHe: res.reasonHe };
  };

  const handleToggleEquip = (itemId: string) => {
    const next = toggleEquipShopItem(inventory, itemId);
    setInventory(next);
    saveInventory(next);
    soundEngine.playBikeBell();
  };

  const handleClaimWheelPrize = (prizeIndex: number): string => {
    const res = resolveWheelPrize(prizeIndex, inventory, daily, avatarId);
    setInventory(res.inventory);
    saveInventory(res.inventory);
    setDaily(res.daily);
    saveDailyMissions(res.daily);
    setAchievements((prev) => {
      const achRes = syncOwnedItemsForAchievements(prev, res.inventory.ownedIds.length);
      saveAchievements(achRes.state);
      if (achRes.newlyUnlocked.length > 0) {
        queueMicrotask(() => enqueueToasts(achRes.newlyUnlocked));
      }
      return achRes.state;
    });
    return res.summaryHe;
  };

  const handleStart = () => {
    setShopOpen(false);
    setTrophiesOpen(false);
    setInstructionsOpen(false);
    worldRef.current?.startGame(difficulty, gameMode);
  };

  const handlePause = () => {
    pausedByModalRef.current = false;
    worldRef.current?.pauseGame();
  };

  const handleResume = () => {
    worldRef.current?.resumeGame();
  };

  const handleRestart = () => {
    worldRef.current?.restartGame();
  };

  const handleReturnTitle = () => {
    pausedByModalRef.current = false;
    setShopOpen(false);
    setTrophiesOpen(false);
    setWheelOpen(false);
    setInstructionsOpen(false);
    worldRef.current?.returnToTitle();
  };

  const handleNextDifficulty = (next: DifficultyId) => {
    setDifficulty(next);
    worldRef.current?.startGame(next, gameMode);
  };

  const unlockedTrophiesCount = ACHIEVEMENTS.filter((a) =>
    isAchievementUnlocked(achievements, a.id)
  ).length;
  const showPauseOverlay =
    gameState === 'paused' && !shopOpen && !trophiesOpen && !wheelOpen && !instructionsOpen;

  return (
    <main className="relative w-full h-full overflow-hidden bg-sky-300">
      <div
        ref={mountRef}
        data-testid="game-canvas-container"
        className="absolute inset-0 w-full h-full"
      />

      {gameState === 'title' && (
        <TitleScreen
          selectedMode={gameMode}
          selectedDifficulty={difficulty}
          selectedAvatar={avatarId}
          selectedWeather={weatherMode}
          coins={inventory.coins}
          progression={progression}
          unlockedTrophiesCount={unlockedTrophiesCount}
          totalTrophiesCount={ACHIEVEMENTS.length}
          onSelectMode={handleSelectMode}
          onSelectDifficulty={handleSelectDifficulty}
          onSelectAvatar={handleSelectAvatar}
          onSelectWeather={handleSelectWeather}
          onOpenShop={handleOpenShop}
          onOpenTrophies={handleOpenTrophies}
          onOpenInstructions={handleOpenInstructions}
          onStart={handleStart}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      {(gameState === 'playing' || gameState === 'paused') && (
        <GameHUD
          hud={hud}
          difficulty={difficulty}
          muted={muted}
          achievementToast={toastQueue[0] ?? null}
          onToggleMute={handleToggleMute}
          onCycleWeather={handleCycleWeatherInGame}
          onOpenWheel={handleOpenWheel}
          onOpenInstructions={handleOpenInstructions}
          onPause={handlePause}
          onRestart={handleRestart}
          onAction={() => worldRef.current?.triggerAction()}
          onToggleFreeRide={() => worldRef.current?.toggleFreeRide()}
          onToggleHelmet={() => worldRef.current?.toggleHelmet()}
          onDecisionChoice={(idx) => worldRef.current?.submitDecisionChoice(idx)}
          onVirtualMove={(x, z) => worldRef.current?.setVirtualMove(x, z)}
        />
      )}

      <PauseAndEndModals
        gameState={showPauseOverlay ? 'paused' : gameState === 'paused' ? 'playing' : gameState}
        difficulty={difficulty}
        hud={hud}
        onResume={handleResume}
        onRestart={handleRestart}
        onTitle={handleReturnTitle}
        onNextDifficulty={handleNextDifficulty}
        onOpenTrophies={handleOpenTrophies}
        onOpenInstructions={handleOpenInstructions}
      />

      <ShopModal
        open={shopOpen}
        selectedAvatar={avatarId}
        inventory={inventory}
        onSelectAvatar={handleSelectAvatar}
        onBuy={handleBuyItem}
        onToggleEquip={handleToggleEquip}
        onClose={handleCloseShop}
      />

      <TrophiesModal
        open={trophiesOpen}
        achievements={achievements}
        progression={progression}
        selectedAvatar={avatarId}
        ownedItemsCount={inventory.ownedIds.length}
        onClose={handleCloseTrophies}
      />

      <WheelModal
        open={wheelOpen}
        alreadySpunToday={daily.wheelSpunToday}
        lastPrizeLabelHe={daily.lastPrizeLabelHe}
        onClaimPrize={handleClaimWheelPrize}
        onClose={handleCloseWheel}
      />

      <InstructionsModal
        open={instructionsOpen}
        initialMode={gameMode}
        initialDifficulty={difficulty}
        onClose={handleCloseInstructions}
      />
    </main>
  );
}

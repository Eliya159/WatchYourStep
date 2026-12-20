import {
  AchievementDef,
  AchievementId,
  AchievementProgressState,
  AchievementToast,
} from './types';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach-perfect-route',
    titleHe: 'צַעַד מֻשְׁלָם',
    descHe: 'סִיּוּם מַסְלוּל מְשִׂימוֹת מֵא׳ לְב׳ לְלֹא אַף שְׁגִיאָה',
    target: 1,
    trophyColorHex: '#facc15',
    iconKind: 'shield',
  },
  {
    id: 'ach-coin-streak-6',
    titleHe: 'שַׁרְשֶׁרֶת מַטְבְּעוֹת',
    descHe: 'אִסּוּף 6 מַטְבְּעוֹת בְּרֶצֶף לְלֹא עֲבֵרַת בְּטִיחוּת',
    target: 6,
    trophyColorHex: '#f59e0b',
    iconKind: 'coins',
  },
  {
    id: 'ach-open-champion',
    titleHe: 'אֲלוּף הָעִיר הַפְּתוּחָה',
    descHe: 'בִּצּוּעַ 5 חֲצִיּוֹת בְּטוּחוֹת בְּאוֹר יָרֹק בָּעוֹלָם הַפָּתוּחַ',
    target: 5,
    trophyColorHex: '#10b981',
    iconKind: 'crown',
  },
  {
    id: 'ach-look-master',
    titleHe: 'עֵינַיִם בַּכְּבִישׁ',
    descHe: '10 בְּדִיקוֹת מַבָּט לַצְּדָדִים בְּרוֹוַח לְיַד מַעֲבָרִים',
    target: 10,
    trophyColorHex: '#38bdf8',
    iconKind: 'eyes',
  },
  {
    id: 'ach-explorer',
    titleHe: 'חוֹקֵר הַפַּארְק וְהַכִּכָּר',
    descHe: 'בִּקּוּר בַּפַּארְק הַגָּדוֹל, בַּכִּכָּר הָעִירוֹנִית וּבַשְּׂדֵרָה הַמִּזְרָחִית',
    target: 3,
    trophyColorHex: '#a855f7',
    iconKind: 'compass',
  },
  {
    id: 'ach-collector',
    titleHe: 'אָסְפָן אֲבִיזָרִים',
    descHe: 'רְכִישַׁת 3 אֲבִיזָרִים אוֹ חַיּוֹת מַחְמָד בַּחֲנוּת',
    target: 3,
    trophyColorHex: '#ec4899',
    iconKind: 'bag',
  },
  {
    id: 'ach-delivery-hero',
    titleHe: 'שָׁלִיחַ הַשְּׁכוּנָה',
    descHe: 'הַשְׁלָמַת 3 מְשִׂימוֹת שְׁלִיחוּת וְלִוּוּי בָּעוֹלָם הַפָּתוּחַ',
    target: 3,
    trophyColorHex: '#0ea5e9',
    iconKind: 'package',
  },
  {
    id: 'ach-combo-master',
    titleHe: 'אַלּוּף הָרֶצֶף',
    descHe: 'הַגָּעָה לְרֶצֶף שֶׁל 4 חֲצִיּוֹת מֻשְׁלָמוֹת בְּרֶצֶף (x3)',
    target: 4,
    trophyColorHex: '#f97316',
    iconKind: 'flame',
  },
  {
    id: 'ach-patrol-leader',
    titleHe: 'מְפַקֵּד מִשְׁמֶרֶת זֶהָ"ב',
    descHe: 'הַשְׁלָמַת 2 מִשְׁמְרוֹת זֶהָ"ב אַקְטִיבִיּוֹת לְהַכְוָנַת תְּנוּעָה',
    target: 2,
    trophyColorHex: '#eab308',
    iconKind: 'patrol',
  },
  {
    id: 'ach-sports-star',
    titleHe: 'כּוֹכַב מִגְרַשׁ הַסְּפּוֹרְט',
    descHe: 'קְלִיעַת סַלִּים וְהַבְקָעַת שְׁעָרִים: סַךְ 4 פְּגִיעוֹת בַּמִּגְרָשׁ',
    target: 4,
    trophyColorHex: '#0284c7',
    iconKind: 'trophy_ball',
  },
  {
    id: 'ach-good-neighbor',
    titleHe: 'שָׁכֵן לְמוֹפֵת',
    descHe: 'עֶזְרָה וְלִוּוּי בָּטוּחַ לְ-3 שְׁכֵנִים בַּשְּׁכוּנָה',
    target: 3,
    trophyColorHex: '#ec4899',
    iconKind: 'heart',
  },
  {
    id: 'ach-rank-officer',
    titleHe: 'מוֹפֵת הַבְּטִיחוּת',
    descHe: 'צְבִירַת 650 נְקֻדּוֹת נִסָּיוֹן זֶהָ"ב (דַּרְגַּת מְפַקֵּד מִשְׁמֶרֶת)',
    target: 650,
    trophyColorHex: '#a855f7',
    iconKind: 'medal',
  },
  {
    id: 'ach-safe-cyclist',
    titleHe: 'רוֹכֵב בָּטוּחַ עַל גַּלְגַּלִּים',
    descHe: 'יְרִידָה בְּטוּחָה מֵאוֹפַנַּיִם אוֹ קוֹרְקִינֶט לִפְנֵי מַעֲבַר חֲצִיָּה 3 פְּעָמִים עִם קַסְדָּה',
    target: 3,
    trophyColorHex: '#06b6d4',
    iconKind: 'bike',
  },
  {
    id: 'ach-star-seeker',
    titleHe: 'צַיַּד כּוֹכָבִים נִסְתָּרִים',
    descHe: 'גִּלּוּי 5 כּוֹכְבֵי זָהָב נִסְתָּרִים בְּרַחֲבֵי הַשְּׁכוּנָה',
    target: 5,
    trophyColorHex: '#fbbf24',
    iconKind: 'star',
  },
  {
    id: 'ach-star-master',
    titleHe: 'מוּמְחֵה כּוֹכְבֵי הַשְּׁכוּנָה',
    descHe: 'אִסּוּף כָּל 12 כּוֹכְבֵי הַזָּהָב הַנִּסְתָּרִים בְּכָל הָאֲזוֹרִים',
    target: 12,
    trophyColorHex: '#f59e0b',
    iconKind: 'star',
  },
];

const ACHIEVEMENTS_STORAGE_KEY = 'road_safety_3d_achievements_v1';

export function createDefaultAchievements(): AchievementProgressState {
  return {
    unlockedAt: {},
    stats: {
      perfectRoutes: 0,
      currentCoinStreak: 0,
      bestCoinStreak: 0,
      openSafeCrossings: 0,
      totalLooks: 0,
      visitedZones: [],
      ownedItemsCount: 0,
      deliveriesCompleted: 0,
      bestCrossingCombo: 0,
      patrolShiftsCompleted: 0,
      sportsGoalsScored: 0,
      neighborsHelped: 0,
      safetyXp: 0,
      safeBikeRides: 0,
      crosswalkDismounts: 0,
      secretStarsCount: 0,
    },
  };
}

export function loadAchievements(): AchievementProgressState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultAchievements();
    }
    const raw = window.localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return createDefaultAchievements();
    const parsed = JSON.parse(raw) as Partial<AchievementProgressState>;
    const def = createDefaultAchievements();
    const s = parsed.stats;
    return {
      unlockedAt:
        parsed.unlockedAt && typeof parsed.unlockedAt === 'object' ? { ...parsed.unlockedAt } : {},
      stats: {
        perfectRoutes: typeof s?.perfectRoutes === 'number' ? Math.max(0, s.perfectRoutes) : def.stats.perfectRoutes,
        currentCoinStreak:
          typeof s?.currentCoinStreak === 'number'
            ? Math.max(0, s.currentCoinStreak)
            : def.stats.currentCoinStreak,
        bestCoinStreak:
          typeof s?.bestCoinStreak === 'number' ? Math.max(0, s.bestCoinStreak) : def.stats.bestCoinStreak,
        openSafeCrossings:
          typeof s?.openSafeCrossings === 'number'
            ? Math.max(0, s.openSafeCrossings)
            : def.stats.openSafeCrossings,
        totalLooks: typeof s?.totalLooks === 'number' ? Math.max(0, s.totalLooks) : def.stats.totalLooks,
        visitedZones: Array.isArray(s?.visitedZones)
          ? s.visitedZones.filter((z) => typeof z === 'string')
          : [],
        ownedItemsCount:
          typeof s?.ownedItemsCount === 'number'
            ? Math.max(0, s.ownedItemsCount)
            : def.stats.ownedItemsCount,
        deliveriesCompleted:
          typeof s?.deliveriesCompleted === 'number'
            ? Math.max(0, s.deliveriesCompleted)
            : def.stats.deliveriesCompleted,
        bestCrossingCombo:
          typeof s?.bestCrossingCombo === 'number'
            ? Math.max(0, s.bestCrossingCombo)
            : def.stats.bestCrossingCombo,
        patrolShiftsCompleted:
          typeof s?.patrolShiftsCompleted === 'number'
            ? Math.max(0, s.patrolShiftsCompleted)
            : def.stats.patrolShiftsCompleted,
        sportsGoalsScored:
          typeof s?.sportsGoalsScored === 'number'
            ? Math.max(0, s.sportsGoalsScored)
            : def.stats.sportsGoalsScored,
        neighborsHelped:
          typeof s?.neighborsHelped === 'number'
            ? Math.max(0, s.neighborsHelped)
            : def.stats.neighborsHelped,
        safetyXp:
          typeof s?.safetyXp === 'number'
            ? Math.max(0, s.safetyXp)
            : def.stats.safetyXp,
        safeBikeRides:
          typeof s?.safeBikeRides === 'number'
            ? Math.max(0, s.safeBikeRides)
            : def.stats.safeBikeRides,
        crosswalkDismounts:
          typeof s?.crosswalkDismounts === 'number'
            ? Math.max(0, s.crosswalkDismounts)
            : def.stats.crosswalkDismounts,
        secretStarsCount:
          typeof s?.secretStarsCount === 'number'
            ? Math.max(0, s.secretStarsCount)
            : def.stats.secretStarsCount,
      },
    };
  } catch {
    return createDefaultAchievements();
  }
}

export function saveAchievements(state: AchievementProgressState): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore storage errors
  }
}

export function getAchievementProgress(
  def: AchievementDef,
  state: AchievementProgressState,
  ownedCountOverride?: number
): number {
  const s = state.stats;
  switch (def.id) {
    case 'ach-perfect-route':
      return Math.min(def.target, s.perfectRoutes);
    case 'ach-coin-streak-6':
      return Math.min(def.target, s.bestCoinStreak);
    case 'ach-open-champion':
      return Math.min(def.target, s.openSafeCrossings);
    case 'ach-look-master':
      return Math.min(def.target, s.totalLooks);
    case 'ach-explorer':
      return Math.min(def.target, s.visitedZones.length);
    case 'ach-collector':
      return Math.min(def.target, ownedCountOverride ?? s.ownedItemsCount);
    case 'ach-delivery-hero':
      return Math.min(def.target, s.deliveriesCompleted);
    case 'ach-combo-master':
      return Math.min(def.target, s.bestCrossingCombo);
    case 'ach-patrol-leader':
      return Math.min(def.target, s.patrolShiftsCompleted);
    case 'ach-sports-star':
      return Math.min(def.target, s.sportsGoalsScored);
    case 'ach-good-neighbor':
      return Math.min(def.target, s.neighborsHelped);
    case 'ach-rank-officer':
      return Math.min(def.target, s.safetyXp);
    case 'ach-safe-cyclist':
      return Math.min(def.target, s.crosswalkDismounts);
    case 'ach-star-seeker':
    case 'ach-star-master':
      return Math.min(def.target, s.secretStarsCount);
  }
}

function evaluateUnlocks(
  state: AchievementProgressState,
  nowIso = new Date().toISOString()
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  const unlockedAt = { ...state.unlockedAt };
  const newlyUnlocked: AchievementToast[] = [];

  for (const def of ACHIEVEMENTS) {
    if (unlockedAt[def.id]) continue;
    const progress = getAchievementProgress(def, state);
    if (progress >= def.target) {
      unlockedAt[def.id] = nowIso;
      newlyUnlocked.push({
        id: def.id,
        titleHe: def.titleHe,
        descHe: def.descHe,
      });
    }
  }

  return {
    state: newlyUnlocked.length > 0 ? { ...state, unlockedAt } : state,
    newlyUnlocked,
  };
}

export function recordCoinCollectedForAchievements(
  state: AchievementProgressState
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  const nextStreak = state.stats.currentCoinStreak + 1;
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      currentCoinStreak: nextStreak,
      bestCoinStreak: Math.max(state.stats.bestCoinStreak, nextStreak),
    },
  };
  return evaluateUnlocks(nextState);
}

export function resetCoinStreakForAchievements(
  state: AchievementProgressState
): AchievementProgressState {
  if (state.stats.currentCoinStreak === 0) return state;
  return {
    ...state,
    stats: {
      ...state.stats,
      currentCoinStreak: 0,
    },
  };
}

export function recordRouteVictoryForAchievements(
  state: AchievementProgressState,
  hadMistake: boolean
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  if (hadMistake) {
    return { state, newlyUnlocked: [] };
  }
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      perfectRoutes: state.stats.perfectRoutes + 1,
    },
  };
  return evaluateUnlocks(nextState);
}

export function recordOpenCrossingForAchievements(
  state: AchievementProgressState
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      openSafeCrossings: state.stats.openSafeCrossings + 1,
    },
  };
  return evaluateUnlocks(nextState);
}

export function recordLookCheckForAchievements(
  state: AchievementProgressState
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      totalLooks: state.stats.totalLooks + 1,
    },
  };
  return evaluateUnlocks(nextState);
}

export function recordZoneVisitedForAchievements(
  state: AchievementProgressState,
  zoneId: string
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  if (state.stats.visitedZones.includes(zoneId)) {
    return { state, newlyUnlocked: [] };
  }
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      visitedZones: [...state.stats.visitedZones, zoneId],
    },
  };
  return evaluateUnlocks(nextState);
}

export function syncOwnedItemsForAchievements(
  state: AchievementProgressState,
  ownedCount: number
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  if (ownedCount === state.stats.ownedItemsCount) {
    return evaluateUnlocks(state);
  }
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      ownedItemsCount: ownedCount,
    },
  };
  return evaluateUnlocks(nextState);
}

export function recordDeliveryCompletedForAchievements(
  state: AchievementProgressState
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      deliveriesCompleted: state.stats.deliveriesCompleted + 1,
    },
  };
  return evaluateUnlocks(nextState);
}

export function recordCrossingComboForAchievements(
  state: AchievementProgressState,
  combo: number
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  if (combo <= state.stats.bestCrossingCombo) {
    return { state, newlyUnlocked: [] };
  }
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      bestCrossingCombo: combo,
    },
  };
  return evaluateUnlocks(nextState);
}

export function recordPatrolShiftForAchievements(
  state: AchievementProgressState
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      patrolShiftsCompleted: state.stats.patrolShiftsCompleted + 1,
    },
  };
  return evaluateUnlocks(nextState);
}

export function recordSportsGoalForAchievements(
  state: AchievementProgressState
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      sportsGoalsScored: state.stats.sportsGoalsScored + 1,
    },
  };
  return evaluateUnlocks(nextState);
}

export function recordNeighborHelpedForAchievements(
  state: AchievementProgressState
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      neighborsHelped: state.stats.neighborsHelped + 1,
    },
  };
  return evaluateUnlocks(nextState);
}

export function syncSafetyXpForAchievements(
  state: AchievementProgressState,
  xp: number
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  if (xp <= state.stats.safetyXp) {
    return { state, newlyUnlocked: [] };
  }
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      safetyXp: xp,
    },
  };
  return evaluateUnlocks(nextState);
}

export function recordSafeBikeRideForAchievements(
  state: AchievementProgressState
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      safeBikeRides: state.stats.safeBikeRides + 1,
    },
  };
  return evaluateUnlocks(nextState);
}

export function recordCrosswalkDismountForAchievements(
  state: AchievementProgressState
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      crosswalkDismounts: state.stats.crosswalkDismounts + 1,
    },
  };
  return evaluateUnlocks(nextState);
}

export function syncSecretStarsForAchievements(
  state: AchievementProgressState,
  count: number
): { state: AchievementProgressState; newlyUnlocked: AchievementToast[] } {
  if (count <= state.stats.secretStarsCount) {
    return evaluateUnlocks(state);
  }
  const nextState: AchievementProgressState = {
    ...state,
    stats: {
      ...state.stats,
      secretStarsCount: count,
    },
  };
  return evaluateUnlocks(nextState);
}

export function isAchievementUnlocked(state: AchievementProgressState, id: AchievementId): boolean {
  return Boolean(state.unlockedAt[id]);
}

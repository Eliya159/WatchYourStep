import { getBestScore } from './rules';
import {
  AvatarId,
  LeaderboardEntry,
  NeighborhoodProgressionState,
  SafetyRankDef,
} from './types';

export const SAFETY_RANKS: SafetyRankDef[] = [
  {
    id: 'rank-trainee',
    titleHe: 'חֲנִיךְ בְּטִיחוּת',
    subtitleHe: 'צַעַד רִאשׁוֹן בִּדְרָכִים בְּטוּחוֹת',
    minXp: 0,
    accentHex: '#38bdf8',
    badgeIcon: '🛡️',
  },
  {
    id: 'rank-scout',
    titleHe: 'סַיָּר שְׁכוּנָה',
    subtitleHe: 'עֵרָנִי בְּכָל מַעֲבַר חֲצִיָּה',
    minXp: 250,
    accentHex: '#22c55e',
    badgeIcon: '🧭',
  },
  {
    id: 'rank-commander',
    titleHe: 'מְפַקֵּד מִשְׁמֶרֶת',
    subtitleHe: 'מַכְוִין תְּנוּעָה וְעוֹזֵר לַתַּלְמִידִים',
    minXp: 650,
    accentHex: '#f59e0b',
    badgeIcon: '🦺',
  },
  {
    id: 'rank-officer',
    titleHe: 'קְצִין זֶהָ"ב',
    subtitleHe: 'מוֹפֵת לִזְהִירוּת וּלְעֶזְרָה לַשְּׁכֵנִים',
    minXp: 1200,
    accentHex: '#a855f7',
    badgeIcon: '🎖️',
  },
  {
    id: 'rank-champion',
    titleHe: 'אַלּוּף הַשְּׁכוּנָה',
    subtitleHe: 'מַנְהִיג הַבְּטִיחוּת הַבָּכִיר שֶׁל כָּל הָעִיר',
    minXp: 2000,
    accentHex: '#facc15',
    badgeIcon: '👑',
  },
];

const PROGRESSION_STORAGE_KEY = 'road_safety_3d_progression_v1';

export function createDefaultProgression(): NeighborhoodProgressionState {
  return {
    xp: 0,
    patrolShiftsCompleted: 0,
    sportsGoalsScored: 0,
    neighborsHelped: 0,
    bestOpenWorldScore: 0,
    secretStarsFound: [],
    safeBikeRides: 0,
    safeDismounts: 0,
  };
}

export function loadProgression(): NeighborhoodProgressionState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultProgression();
    }
    const raw = window.localStorage.getItem(PROGRESSION_STORAGE_KEY);
    if (!raw) return createDefaultProgression();
    const parsed = JSON.parse(raw) as Partial<NeighborhoodProgressionState>;
    return {
      xp: typeof parsed.xp === 'number' ? Math.max(0, Math.round(parsed.xp)) : 0,
      patrolShiftsCompleted:
        typeof parsed.patrolShiftsCompleted === 'number'
          ? Math.max(0, Math.round(parsed.patrolShiftsCompleted))
          : 0,
      sportsGoalsScored:
        typeof parsed.sportsGoalsScored === 'number'
          ? Math.max(0, Math.round(parsed.sportsGoalsScored))
          : 0,
      neighborsHelped:
        typeof parsed.neighborsHelped === 'number'
          ? Math.max(0, Math.round(parsed.neighborsHelped))
          : 0,
      bestOpenWorldScore:
        typeof parsed.bestOpenWorldScore === 'number'
          ? Math.max(0, Math.round(parsed.bestOpenWorldScore))
          : 0,
      secretStarsFound: Array.isArray(parsed.secretStarsFound)
        ? Array.from(new Set(parsed.secretStarsFound.filter((x) => typeof x === 'string')))
        : [],
      safeBikeRides:
        typeof parsed.safeBikeRides === 'number'
          ? Math.max(0, Math.round(parsed.safeBikeRides))
          : 0,
      safeDismounts:
        typeof parsed.safeDismounts === 'number'
          ? Math.max(0, Math.round(parsed.safeDismounts))
          : 0,
    };
  } catch {
    return createDefaultProgression();
  }
}

export function saveProgression(state: NeighborhoodProgressionState): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore storage errors
  }
}

export function addSecretStarToProgression(
  state: NeighborhoodProgressionState,
  starId: string
): { state: NeighborhoodProgressionState; isNew: boolean } {
  if (state.secretStarsFound.includes(starId)) {
    return { state, isNew: false };
  }
  return {
    state: {
      ...state,
      secretStarsFound: [...state.secretStarsFound, starId],
    },
    isNew: true,
  };
}

export function getSafetyRankForXp(xp: number): {
  current: SafetyRankDef;
  next: SafetyRankDef | null;
  progressPct: number;
  xpToNext: number;
} {
  const cleanXp = Math.max(0, Math.round(xp));
  let idx = 0;
  for (let i = 0; i < SAFETY_RANKS.length; i++) {
    if (cleanXp >= SAFETY_RANKS[i].minXp) {
      idx = i;
    }
  }
  const current = SAFETY_RANKS[idx];
  const next = idx + 1 < SAFETY_RANKS.length ? SAFETY_RANKS[idx + 1] : null;
  if (!next) {
    return {
      current,
      next: null,
      progressPct: 100,
      xpToNext: 0,
    };
  }
  const span = Math.max(1, next.minXp - current.minXp);
  const progressPct = Math.min(100, Math.max(0, Math.round(((cleanXp - current.minXp) / span) * 100)));
  return {
    current,
    next,
    progressPct,
    xpToNext: Math.max(0, next.minXp - cleanXp),
  };
}

export function addSafetyXp(
  state: NeighborhoodProgressionState,
  xpDelta: number
): { state: NeighborhoodProgressionState; rankedUpTo: SafetyRankDef | null } {
  const prevRank = getSafetyRankForXp(state.xp).current;
  const nextXp = Math.max(0, state.xp + Math.max(0, Math.round(xpDelta)));
  const nextRank = getSafetyRankForXp(nextXp).current;
  const nextState: NeighborhoodProgressionState = {
    ...state,
    xp: nextXp,
  };
  return {
    state: nextState,
    rankedUpTo: nextRank.id !== prevRank.id ? nextRank : null,
  };
}

interface NeighborRivalSeed {
  id: string;
  nameHe: string;
  totalPoints: number;
  patrolShifts: number;
  sportsGoals: number;
  neighborsHelped: number;
  xpApprox: number;
}

const NEIGHBORHOOD_RIVALS: NeighborRivalSeed[] = [
  {
    id: 'rival-maya',
    nameHe: 'מָאיָה · מִשְׁמֶרֶת הַבֹּקֶר',
    totalPoints: 2350,
    patrolShifts: 14,
    sportsGoals: 9,
    neighborsHelped: 10,
    xpApprox: 1950,
  },
  {
    id: 'rival-tomer',
    nameHe: 'תּוֹמֶר · כּוֹכַב הַמִּגְרָשׁ',
    totalPoints: 1680,
    patrolShifts: 6,
    sportsGoals: 16,
    neighborsHelped: 5,
    xpApprox: 1250,
  },
  {
    id: 'rival-noa',
    nameHe: 'נֹעָה · סַיֶּרֶת הַפַּארְק',
    totalPoints: 1120,
    patrolShifts: 7,
    sportsGoals: 5,
    neighborsHelped: 7,
    xpApprox: 720,
  },
  {
    id: 'rival-daniel',
    nameHe: 'דָּנִיאֵל · מֵהַסִּפְרִיָּה',
    totalPoints: 690,
    patrolShifts: 4,
    sportsGoals: 3,
    neighborsHelped: 4,
    xpApprox: 380,
  },
  {
    id: 'rival-yael',
    nameHe: 'יָעֵל · כִּתָּה ג׳2',
    totalPoints: 340,
    patrolShifts: 2,
    sportsGoals: 2,
    neighborsHelped: 2,
    xpApprox: 180,
  },
];

export function getNeighborhoodLeaderboard(
  progression: NeighborhoodProgressionState,
  avatarId: AvatarId
): LeaderboardEntry[] {
  const playerName =
    avatarId === 'shoham'
      ? 'שֹׁהַם (אַתְּ)'
      : avatarId === 'nova'
        ? 'נוֹבָה (אַתָּה)'
        : 'עִילַּאי (אַתָּה)';
  const playerBestRun = Math.max(
    progression.bestOpenWorldScore,
    getBestScore('easy'),
    getBestScore('medium'),
    getBestScore('hard')
  );
  const playerRank = getSafetyRankForXp(progression.xp).current;
  const playerRow: LeaderboardEntry = {
    id: 'player',
    nameHe: playerName,
    rankTitleHe: playerRank.titleHe,
    rankAccentHex: playerRank.accentHex,
    totalPoints: Math.round(playerBestRun + progression.xp),
    patrolShifts: progression.patrolShiftsCompleted,
    sportsGoals: progression.sportsGoalsScored,
    neighborsHelped: progression.neighborsHelped,
    isPlayer: true,
  };

  const rivalRows: LeaderboardEntry[] = NEIGHBORHOOD_RIVALS.map((r) => {
    const rank = getSafetyRankForXp(r.xpApprox).current;
    return {
      id: r.id,
      nameHe: r.nameHe,
      rankTitleHe: rank.titleHe,
      rankAccentHex: rank.accentHex,
      totalPoints: r.totalPoints,
      patrolShifts: r.patrolShifts,
      sportsGoals: r.sportsGoals,
      neighborsHelped: r.neighborsHelped,
      isPlayer: false,
    };
  });

  return [playerRow, ...rivalRows].sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    return a.isPlayer ? -1 : 1;
  });
}

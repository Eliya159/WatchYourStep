import React from 'react';
import { DIFFICULTY_META } from '../game/levels';
import { getSafetyRankForXp } from '../game/progression';
import {
  AchievementToast,
  ActiveWeather,
  ContextActionKind,
  DifficultyId,
  HudSnapshot,
  SignKind,
} from '../game/types';
import { OpenWorldMinimap } from './OpenWorldMinimap';

interface GameHUDProps {
  hud: HudSnapshot;
  difficulty: DifficultyId;
  muted: boolean;
  achievementToast: AchievementToast | null;
  onToggleMute: () => void;
  onCycleWeather: () => void;
  onOpenWheel: () => void;
  onOpenInstructions: () => void;
  onPause: () => void;
  onRestart: () => void;
  onAction: () => void;
  onToggleFreeRide: () => void;
  onToggleHelmet: () => void;
  onDecisionChoice: (idx: number) => void;
  onVirtualMove: (x: number, z: number) => void;
}

const ShieldIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
  <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true">
    <path
      d="M12 2L4 5.5V11.5C4 16.8 7.4 21.4 12 22.8C16.6 21.4 20 16.8 20 11.5V5.5L12 2Z"
      fill={filled ? '#22c55e' : '#1e293b'}
      stroke={filled ? '#fef08a' : '#64748b'}
      strokeWidth="2"
    />
    {filled && (
      <path
        d="M9 12.2L11.2 14.4L15.5 9.8"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </svg>
);

const SignPreviewSvg: React.FC<{ kind: SignKind }> = ({ kind }) => {
  if (kind === 'stop') {
    return (
      <svg viewBox="0 0 48 48" className="w-12 h-12 shrink-0" aria-hidden="true">
        <polygon
          points="15,4 33,4 44,15 44,33 33,44 15,44 4,33 4,15"
          fill="#dc2626"
          stroke="#ffffff"
          strokeWidth="3"
        />
        <text x="24" y="28" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">
          עצור
        </text>
      </svg>
    );
  }
  if (kind === 'crosswalk') {
    return (
      <svg viewBox="0 0 48 48" className="w-12 h-12 shrink-0" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="6" fill="#1d4ed8" stroke="#ffffff" strokeWidth="3" />
        <polygon points="24,10 38,38 10,38" fill="#ffffff" />
        <circle cx="24" cy="21" r="2.8" fill="#1e293b" />
        <line x1="24" y1="24" x2="24" y2="33" stroke="#1e293b" strokeWidth="2.8" />
      </svg>
    );
  }
  if (kind === 'bike_lane') {
    return (
      <svg viewBox="0 0 48 48" className="w-12 h-12 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="20" fill="#2563eb" stroke="#ffffff" strokeWidth="3" />
        <circle cx="16" cy="29" r="5" fill="none" stroke="#ffffff" strokeWidth="2.4" />
        <circle cx="32" cy="29" r="5" fill="none" stroke="#ffffff" strokeWidth="2.4" />
        <polyline points="16,29 23,20 32,29" fill="none" stroke="#ffffff" strokeWidth="2.4" />
      </svg>
    );
  }
  if (kind === 'roundabout') {
    return (
      <svg viewBox="0 0 48 48" className="w-12 h-12 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="20" fill="#1d4ed8" stroke="#ffffff" strokeWidth="3" />
        <circle
          cx="24"
          cy="24"
          r="10"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeDasharray="14 6"
        />
        <polygon points="24,10 29,14 24,18" fill="#ffffff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="w-12 h-12 shrink-0" aria-hidden="true">
      <polygon points="24,5 44,41 4,41" fill="#ffffff" stroke="#dc2626" strokeWidth="4" />
      <circle cx="24" cy="25" r="3" fill="#0f172a" />
      <rect x="21" y="29" width="6" height="9" rx="1" fill="#0f172a" />
    </svg>
  );
};

function getWeatherDisplay(w: ActiveWeather): { labelHe: string; icon: string; styleClass: string } {
  if (w === 'rain') {
    return {
      labelHe: 'גֶּשֶׁם · בְּלִימָה אֲרֻכָּה',
      icon: '🌧️',
      styleClass: 'bg-slate-800/95 border-sky-400 text-sky-100',
    };
  }
  if (w === 'sunset') {
    return {
      labelHe: 'שְׁקִיעָה · רְאוּת נְמוּכָה',
      icon: '🌅',
      styleClass: 'bg-orange-950/90 border-amber-400 text-amber-100',
    };
  }
  return {
    labelHe: 'שֶׁמֶשׁ בְּהִירָה',
    icon: '☀️',
    styleClass: 'bg-slate-900/88 border-amber-300 text-white',
  };
}

function getMobileActionLabel(action: ContextActionKind, isBasket: boolean): string {
  switch (action) {
    case 'patrol_release':
      return 'שַׁחְרֵר';
    case 'patrol_start':
      return 'מִשְׁמֶרֶת';
    case 'sports_shoot':
      return isBasket ? 'זְרֹק!' : 'בְּעַט!';
    case 'sports_charge':
      return 'כַּוֵּן';
    case 'neighbor_help':
      return 'עֲזֹר';
    case 'bike_mount':
      return 'רְכַב';
    case 'bike_dismount':
      return 'רֵד';
    case 'helmet_fasten':
      return 'קַסְדָּה';
    default:
      return 'הִסְתַּכֵּל';
  }
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  difficulty,
  muted,
  achievementToast,
  onToggleMute,
  onCycleWeather,
  onOpenWheel,
  onOpenInstructions,
  onPause,
  onRestart,
  onAction,
  onToggleFreeRide,
  onToggleHelmet,
  onDecisionChoice,
  onVirtualMove,
}) => {
  const diffMeta = DIFFICULTY_META[difficulty];
  const weatherInfo = getWeatherDisplay(hud.activeWeather);
  const rankInfo = getSafetyRankForXp(hud.safetyXp);

  const bannerClasses =
    hud.banner?.tone === 'good'
      ? 'bg-emerald-600/95 border-emerald-200 text-white'
      : hud.banner?.tone === 'warn'
        ? 'bg-amber-500/95 border-amber-100 text-slate-950'
        : hud.banner?.tone === 'danger'
          ? 'bg-red-600/95 border-red-200 text-white'
          : 'bg-sky-700/95 border-sky-200 text-white';

  return (
    <div dir="rtl" className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* Top Perimeter Clusters */}
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        {/* Top-Right (RTL Start): Score, Coins, Safety Shields & Active Equipment */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 sm:gap-3.5 rounded-2xl bg-slate-900/90 border-2 border-amber-300/85 px-2.5 sm:px-3.5 py-1.5 sm:py-2 shadow-lg shrink-0">
            <div className="flex flex-col">
              <span className="text-[10px] sm:text-[11px] font-bold text-amber-200">נְקֻדּוֹת</span>
              <span
                data-testid="hud-score"
                className="font-display text-lg sm:text-3xl font-bold text-white tabular-nums leading-none"
              >
                {hud.score}
              </span>
            </div>

            <div className="h-7 sm:h-8 w-px bg-slate-600" />

            <div className="flex flex-col">
              <span className="text-[10px] sm:text-[11px] font-bold text-yellow-200">מַטְבְּעוֹת</span>
              <span
                data-testid="hud-coins"
                className="font-display text-lg sm:text-3xl font-bold text-amber-300 tabular-nums leading-none whitespace-nowrap"
              >
                {hud.coins} 🪙
              </span>
            </div>

            {hud.mode === 'route' && (
              <>
                <div className="h-8 w-px bg-slate-600" />
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-emerald-200">מָגִנֵּי בְּטִיחוּת</span>
                  <div className="flex items-center gap-1 mt-0.5" aria-label={`מגיני בטיחות: ${hud.lives} מתוך ${hud.maxLives}`}>
                    {Array.from({ length: hud.maxLives }).map((_, i) => (
                      <ShieldIcon key={i} filled={i < hud.lives} />
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="hidden sm:flex flex-wrap items-center gap-2">
            {hud.mode === 'route' ? (
              <div className="flex items-center gap-2 rounded-xl bg-slate-900/82 border border-slate-600 px-3 py-1 text-xs font-bold text-white">
                <span>★ {hud.starsCollected}/{hud.totalStars}</span>
                <span className="text-slate-400">·</span>
                <span>מַעֲבָרִים {hud.crossingsCompleted}/{hud.totalCrossings}</span>
                <span className="text-slate-400">·</span>
                <span>תַּמְרוּרִים {hud.checkpointsCompleted}/{hud.totalCheckpoints}</span>
              </div>
            ) : (
              <div className="rounded-xl bg-amber-950/90 border border-amber-400 px-3 py-1 text-xs font-bold text-amber-100">
                🏙️ עוֹלָם פָּתוּחַ · פַּארְק, כִּכָּר, סְפּוֹרְט וְשׁוּק
              </div>
            )}

            <div
              data-testid="hud-safety-rank"
              className="flex items-center gap-1.5 rounded-xl bg-slate-900/88 border border-amber-300/60 px-2.5 py-1 text-xs font-bold text-white tabular-nums"
            >
              <span
                className="inline-block w-2.5 h-2.5 rounded-full border border-white"
                style={{ backgroundColor: rankInfo.current.accentHex }}
              />
              <span>{rankInfo.current.titleHe}</span>
              <span className="text-slate-400">·</span>
              <span className="text-amber-300">{hud.safetyXp} XP</span>
            </div>

            {hud.crossingCombo > 0 && (
              <div
                data-testid="hud-crossing-combo"
                className={`rounded-xl border px-2.5 py-1 text-xs font-bold shadow tabular-nums ${
                  hud.comboMultiplier > 1
                    ? 'bg-orange-500 text-slate-950 border-white'
                    : 'bg-slate-800/95 text-amber-200 border-amber-400/70'
                }`}
              >
                🔥 רֶצֶף חֲצִיּוֹת {hud.crossingCombo}
                {hud.comboMultiplier > 1 ? ` (×${hud.comboMultiplier})` : ''}
              </div>
            )}

            {hud.coinStreak > 0 && (
              <div
                data-testid="hud-coin-streak"
                className="rounded-xl bg-amber-500/95 text-slate-950 border border-white px-2.5 py-1 text-xs font-bold shadow tabular-nums"
              >
                🪙 רֶצֶף {Math.min(6, hud.coinStreak)}/6
              </div>
            )}

            {hud.magnetTimeLeft > 0 && (
              <div
                data-testid="hud-magnet-timer"
                className="rounded-xl bg-rose-500 text-white border border-amber-200 px-2.5 py-1 text-xs font-bold shadow tabular-nums"
              >
                🧲 מַגְנֵט {Math.ceil(hud.magnetTimeLeft)} שנ׳
              </div>
            )}

            {hud.boostKind && hud.boostTimeLeft > 0 && (
              <div
                data-testid="hud-boost-timer"
                className={`rounded-xl border border-white px-2.5 py-1 text-xs font-bold shadow tabular-nums ${
                  hud.boostKind === 'skateboard'
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-lime-400 text-slate-950'
                }`}
              >
                {hud.boostKind === 'skateboard'
                  ? `🛹 סְקֵייטְבּוֹרְד ${Math.ceil(hud.boostTimeLeft)} שנ׳`
                  : `🦘 נַעֲלֵי קְפִיץ ${Math.ceil(hud.boostTimeLeft)} שנ׳`}
              </div>
            )}

            {hud.hasVest && (
              <div className="rounded-xl bg-lime-400 text-slate-950 border border-white px-2.5 py-1 text-xs font-bold shadow">
                🦺 אֵפוֹד זוֹהֵר וּפָנָס
              </div>
            )}

            {hud.isRidingBike && (
              <div className="rounded-xl bg-sky-400 text-slate-950 border border-white px-2.5 py-1 text-xs font-bold shadow">
                🛴 קַסְדָּה · שְׁבִיל אוֹפַנַּיִם
              </div>
            )}

            {hud.secretStarsTotal > 0 && (
              <div
                data-testid="hud-secret-stars"
                className="rounded-xl bg-amber-950/92 text-amber-200 border border-amber-400/80 px-2.5 py-1 text-xs font-bold shadow tabular-nums"
              >
                ⭐ {hud.secretStarsFoundCount}/{hud.secretStarsTotal}
              </div>
            )}

            {hud.secretStarsTotal > 0 && hud.nearSecretStarDist !== null && (
              <div
                data-testid="hud-secret-star-warmth"
                className="rounded-xl bg-yellow-400 text-slate-950 border border-white px-2.5 py-1 text-xs font-bold shadow tabular-nums"
              >
                ✨ כּוֹכָב נִסְתָּר בְּקָרְבַת {hud.nearSecretStarDist} מ׳!
              </div>
            )}

            {hud.mode === 'open_world' && hud.rideMode !== 'none' && (
              <>
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="hud-helmet-toggle"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleHelmet();
                  }}
                  className={`pointer-events-auto rounded-xl border px-2.5 py-1 text-xs font-bold shadow cursor-pointer active:scale-95 transition-transform ${
                    hud.hasHelmet
                      ? 'bg-cyan-400 text-slate-950 border-white'
                      : 'bg-red-600 text-white border-amber-200'
                  }`}
                >
                  {hud.hasHelmet ? '🪖 קַסְדָּה רְכוּסָה [H]' : '⚠️ חֲבֹשׁ קַסְדָּה [H]'}
                </button>

                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="hud-ride-toggle"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleFreeRide();
                  }}
                  className="pointer-events-auto rounded-xl bg-slate-900/90 hover:bg-slate-800 text-sky-200 border border-sky-400 px-2.5 py-1 text-xs font-bold shadow cursor-pointer active:scale-95 transition-transform"
                >
                  {hud.rideMode === 'bike' ? '🚲 אוֹפַנַּיִם · רֵד [B]' : '🛴 קוֹרְקִינֶט · רֵד [B]'}
                </button>

                {hud.inBikeLane && (
                  <div
                    data-testid="hud-bike-lane"
                    className="rounded-xl bg-blue-600 text-white border border-sky-200 px-2.5 py-1 text-xs font-bold shadow"
                  >
                    🛤️ שְׁבִיל אוֹפַנַּיִם
                  </div>
                )}
              </>
            )}
          </div>

          {/* Live Delivery & Escort Side Quest Card */}
          {hud.activeQuest && (
            <div
              data-testid="hud-active-quest"
              className={`max-w-[235px] sm:max-w-[290px] rounded-2xl border-2 px-2.5 sm:px-3 py-1.5 shadow-lg ${
                hud.activeQuest.phase === 'carrying'
                  ? 'bg-emerald-950/92 border-emerald-400 text-white'
                  : 'bg-sky-950/92 border-sky-400 text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold">
                <span className="truncate">
                  {hud.activeQuest.kind === 'puppy'
                    ? '🐶 '
                    : hud.activeQuest.kind === 'book'
                      ? '📚 '
                      : hud.activeQuest.kind === 'friend'
                        ? '🧒 '
                        : '⚽ '}
                  {hud.activeQuest.titleHe}
                </span>
                <span className="shrink-0 rounded-lg bg-slate-900/90 px-1.5 py-0.5 text-[10px] text-amber-300 tabular-nums">
                  {hud.activeQuest.distanceMeters} מ׳
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-medium text-slate-200">
                <span className="truncate">{hud.activeQuest.targetLabelHe}</span>
                {hud.activeQuest.phase === 'carrying' && hud.activeQuest.bonusTimeLeft > 0 ? (
                  <span className="shrink-0 font-bold text-amber-300 tabular-nums">
                    ⚡ {hud.activeQuest.bonusTimeLeft} שנ׳
                  </span>
                ) : (
                  <span className="shrink-0 font-bold text-emerald-300 tabular-nums">
                    ✓ {hud.deliveriesCompleted}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Active Crosswalk Patrol Duty Card */}
          {hud.patrolHud && (
            <div
              data-testid="hud-patrol-card"
              className={`max-w-[260px] sm:max-w-[315px] rounded-2xl border-2 px-3 py-2 shadow-lg ${
                hud.patrolHud.phase === 'ready_release'
                  ? 'bg-emerald-950/95 border-emerald-300 text-white'
                  : 'bg-amber-950/95 border-amber-300 text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span>🚧 {hud.patrolHud.labelHe}</span>
                <span className="rounded-md bg-slate-900/90 px-1.5 py-0.5 text-[10px] text-amber-300 tabular-nums">
                  {hud.patrolHud.waitingCount > 0
                    ? `מַמְתִּינִים ${hud.patrolHud.waitingCount}`
                    : 'חָצוּ ✓'}
                </span>
              </div>
              <p className="mt-1 text-[11px] font-medium text-amber-100 leading-snug">
                {hud.patrolHud.phase === 'halting'
                  ? 'עוֹצְרִים אֶת הַתְּנוּעָה בְּתַמְרוּר הָעֲצֹר...'
                  : hud.patrolHud.phase === 'crossing'
                    ? 'מְלַוִּים תַּלְמִידִים בְּמַעֲבַר הַחֲצִיָּה...'
                    : 'כֻּלָּם חָצוּ! לַחְצוּ [רווח] לְשִׁחְרוּר הַתְּנוּעָה'}
              </p>
            </div>
          )}

          {/* Interactive Sports Court Aiming & Power Gauge Card */}
          {hud.sportsHud && (
            <div
              data-testid="hud-sports-card"
              className="max-w-[260px] sm:max-w-[315px] rounded-2xl border-2 border-orange-300 bg-slate-950/92 px-3 py-2 shadow-lg text-white"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span>
                  {hud.sportsHud.kind === 'basketball' ? '🏀 ' : '⚽ '}
                  {hud.sportsHud.labelHe}
                </span>
                {hud.sportsHud.comboCount > 0 && (
                  <span className="rounded-md bg-orange-500 px-1.5 py-0.5 text-[10px] text-slate-950 font-bold tabular-nums">
                    רֶצֶף {hud.sportsHud.comboCount}
                  </span>
                )}
              </div>

              {hud.sportsHud.phase === 'charging' ? (
                <div className="mt-1.5 flex flex-col gap-1">
                  <div className="relative w-full h-4 rounded-full bg-slate-800 border border-slate-500 overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 bg-emerald-500/80 border-x border-emerald-200"
                      style={{
                        left: `${hud.sportsHud.sweetMin}%`,
                        width: `${hud.sportsHud.sweetMax - hud.sportsHud.sweetMin}%`,
                      }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 bg-white shadow"
                      style={{ left: `${hud.sportsHud.meterValue}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300">
                    <span>עָצְמָה: {hud.sportsHud.meterValue}%</span>
                    <span>לְחַץ [רווח] בַּיָּרֹק!</span>
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-[11px] font-medium text-amber-200">
                  לַחַץ [רווח] כְּדֵי לְהַתְחִיל כִּוּוּן!
                </p>
              )}
            </div>
          )}

          {/* Interactive Neighbor Prompt / Escort Card */}
          {hud.neighborHud && (
            <div
              data-testid="hud-neighbor-card"
              className="max-w-[260px] sm:max-w-[315px] rounded-2xl border-2 border-sky-300 bg-sky-950/95 px-3 py-2 shadow-lg text-white"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span>👋 {hud.neighborHud.nameHe}</span>
                <span className="rounded-md bg-slate-900/90 px-1.5 py-0.5 text-[10px] text-amber-300 tabular-nums">
                  {hud.neighborHud.phase === 'escorting'
                    ? `${hud.neighborHud.distanceMeters} מ׳`
                    : `חֲצִיָּה · ${hud.neighborHud.distanceMeters} מ׳`}
                </span>
              </div>
              <p className="mt-1 text-[11px] font-medium text-sky-100 leading-snug">
                {hud.neighborHud.textHe}
              </p>
            </div>
          )}

          {/* Mobile compact status badges */}
          <div className="sm:hidden flex flex-wrap items-center gap-1.5">
            {hud.secretStarsTotal > 0 && (
              <div className="inline-flex items-center gap-1 rounded-xl bg-amber-950/92 text-amber-200 border border-amber-400/80 px-2 py-0.5 text-[11px] font-bold shadow tabular-nums">
                ⭐ {hud.secretStarsFoundCount}/{hud.secretStarsTotal}
              </div>
            )}
            {hud.secretStarsTotal > 0 && hud.nearSecretStarDist !== null && (
              <div className="inline-flex items-center gap-1 rounded-xl bg-yellow-400 text-slate-950 border border-white px-2 py-0.5 text-[11px] font-bold shadow tabular-nums">
                ✨ {hud.nearSecretStarDist} מ׳
              </div>
            )}
            {hud.mode === 'open_world' && hud.rideMode !== 'none' && (
              <>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleHelmet();
                  }}
                  className={`pointer-events-auto inline-flex items-center gap-1 rounded-xl border px-2 py-0.5 text-[11px] font-bold shadow ${
                    hud.hasHelmet
                      ? 'bg-cyan-400 text-slate-950 border-white'
                      : 'bg-red-600 text-white border-amber-200'
                  }`}
                >
                  {hud.hasHelmet ? '🪖 קַסְדָּה ✓' : '⚠️ קַסְדָּה'}
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleFreeRide();
                  }}
                  className="pointer-events-auto inline-flex items-center gap-1 rounded-xl bg-slate-900/90 text-sky-200 border border-sky-400 px-2 py-0.5 text-[11px] font-bold shadow"
                >
                  {hud.rideMode === 'bike' ? '🚲 רֵד' : '🛴 רֵד'}
                </button>
              </>
            )}
            {hud.crossingCombo > 0 && (
              <div className="inline-flex items-center gap-1 rounded-xl bg-orange-500 text-slate-950 border border-white px-2 py-0.5 text-[11px] font-bold shadow tabular-nums">
                🔥 {hud.crossingCombo}
                {hud.comboMultiplier > 1 ? ` ×${hud.comboMultiplier}` : ''}
              </div>
            )}
            {hud.magnetTimeLeft > 0 && (
              <div className="inline-flex items-center gap-1 rounded-xl bg-rose-500 text-white border border-amber-200 px-2 py-0.5 text-[11px] font-bold shadow tabular-nums">
                🧲 {Math.ceil(hud.magnetTimeLeft)} שנ׳
              </div>
            )}
            {hud.boostKind && hud.boostTimeLeft > 0 && (
              <div
                className={`inline-flex items-center gap-1 rounded-xl border border-white px-2 py-0.5 text-[11px] font-bold shadow tabular-nums ${
                  hud.boostKind === 'skateboard'
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-lime-400 text-slate-950'
                }`}
              >
                {hud.boostKind === 'skateboard' ? '🛹' : '🦘'} {Math.ceil(hud.boostTimeLeft)} שנ׳
              </div>
            )}
          </div>
        </div>

        {/* Top-Center: Route Progress Bar OR Open-World Daily Missions + Wheel */}
        {hud.mode === 'open_world' ? (
          <div
            data-testid="daily-missions-panel"
            className="hidden md:flex flex-col gap-1.5 rounded-2xl bg-slate-900/90 border-2 border-amber-300/80 px-3.5 py-2 shadow-lg min-w-[270px]"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-amber-200 border-b border-slate-700 pb-1">
              <span>מְשִׂימוֹת יוֹמִיּוֹת</span>
              <span className="tabular-nums text-white">
                {hud.dailyMissions.filter((m) => m.completed).length}/{hud.dailyMissions.length}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              {hud.dailyMissions.map((m) => (
                <div
                  key={m.id}
                  data-daily-mission={m.id}
                  className="flex items-center justify-between gap-2 text-[11px] font-bold"
                >
                  <span className={m.completed ? 'text-emerald-300 line-through' : 'text-slate-100'}>
                    {m.completed ? '✓ ' : '• '}
                    {m.labelHe}
                  </span>
                  <span
                    className={`tabular-nums px-1.5 py-0.5 rounded ${
                      m.completed ? 'bg-emerald-500/25 text-emerald-200' : 'bg-slate-800 text-amber-300'
                    }`}
                  >
                    {m.current}/{m.target}
                  </span>
                </div>
              ))}
            </div>

            {hud.wheelReady && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="open-wheel-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenWheel();
                }}
                className={`pointer-events-auto mt-0.5 rounded-xl py-1.5 px-3 text-xs font-bold border-2 cursor-pointer transition-transform active:scale-95 ${
                  hud.wheelSpunToday
                    ? 'bg-emerald-700 text-emerald-100 border-emerald-400'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-white shadow-md'
                }`}
              >
                {hud.wheelSpunToday ? '🎡 גַּלְגַּל הַמַּזָּל (נִפְתַּח הַיּוֹם)' : '🎡 סוֹבֵב גַּלְגַּל הַמַּזָּל!'}
              </button>
            )}
          </div>
        ) : (
          <div className="hidden md:flex flex-col items-center gap-1 rounded-2xl bg-slate-900/88 border-2 border-white/40 px-4 py-2 shadow-lg min-w-[230px]">
            <div className="flex items-center justify-between w-full text-xs font-bold text-slate-200">
              <span>א׳ הַבַּיִת</span>
              <span className="text-amber-300 tabular-nums">{hud.progressPct}%</span>
              <span>ב׳ בֵּית הַסֵּפֶר</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-150"
                style={{ width: `${hud.progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Top-Left (RTL End): Weather Switch + Difficulty + Utility Buttons (Shop is Home-only) */}
        <div className="flex flex-wrap justify-end items-center gap-1 sm:gap-2">

          {hud.mode === 'open_world' && hud.wheelReady && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="mobile-wheel-btn"
              aria-label="גַּלְגַּל הַמַּזָּל"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenWheel();
              }}
              className="md:hidden pointer-events-auto flex items-center gap-1 rounded-xl bg-amber-400 border-2 border-white px-2 py-1.5 text-xs font-bold text-slate-950 shadow cursor-pointer"
            >
              🎡
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-weather-toggle"
            aria-label="הַחְלֵף מֶזֶג אֲוִיר"
            onClick={(e) => {
              e.currentTarget.blur();
              onCycleWeather();
            }}
            className={`pointer-events-auto flex items-center gap-1.5 rounded-xl border-2 px-2 sm:px-2.5 py-1.5 sm:py-2 text-xs font-bold shadow cursor-pointer active:scale-95 transition-transform ${weatherInfo.styleClass}`}
          >
            <span aria-hidden="true">{weatherInfo.icon}</span>
            <span className="hidden sm:inline">{weatherInfo.labelHe}</span>
          </button>

          <div className="hidden lg:flex items-center gap-1.5 rounded-xl bg-slate-900/85 border border-slate-500 px-3 py-2 text-xs font-bold text-white">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: diffMeta.accentHex }}
            />
            <span>{diffMeta.labelHe}</span>
          </div>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-instructions-btn"
            aria-label="אֵיךְ מְשַׂחֲקִים? הוֹרָאוֹת מִשְׂחָק"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenInstructions();
            }}
            className="pointer-events-auto flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-900/88 border-2 border-sky-400 text-sky-200 hover:bg-slate-800 active:scale-95 transition-transform cursor-pointer font-display text-base sm:text-lg font-bold"
          >
            ?
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'הַפְעֵל צְלִילִים' : 'הַשְׁתֵּק צְלִילִים'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="pointer-events-auto flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-900/88 border-2 border-slate-500 text-white hover:bg-slate-800 active:scale-95 transition-transform cursor-pointer"
          >
            {muted ? (
              <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="הַתְחֵל מֵחָדָשׁ"
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="pointer-events-auto flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-900/88 border-2 border-slate-500 text-white hover:bg-slate-800 active:scale-95 transition-transform cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="הַשְׁהֵה מִשְׂחָק"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="pointer-events-auto flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-900/88 border-2 border-amber-300 text-white hover:bg-slate-800 active:scale-95 transition-transform cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {hud.banner && !hud.activeCheckpoint && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-10 px-3 w-full max-w-xl flex justify-center ${
            hud.mode === 'open_world' ? 'top-20 md:top-40' : 'top-20'
          }`}
        >
          <div
            className={`rounded-2xl border-2 px-5 py-2 text-sm sm:text-base font-bold shadow-xl text-center ${bannerClasses}`}
          >
            {hud.banner.textHe}
          </div>
        </div>
      )}

      {/* Achievement Unlock Celebration Toast */}
      {achievementToast && !hud.activeCheckpoint && (
        <div
          data-testid="achievement-toast"
          className="fixed left-1/2 -translate-x-1/2 bottom-24 sm:bottom-20 z-20 px-3 w-full max-w-md flex justify-center pointer-events-none"
        >
          <div className="flex items-center gap-3 rounded-2xl bg-slate-950/95 border-2 border-amber-400 px-4 py-2.5 shadow-2xl text-white">
            <span aria-hidden="true" className="text-2xl shrink-0">
              🏆
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-amber-300">
                הֶשֵּׂג חָדָשׁ נִפְתַּח!
              </div>
              <div className="font-display text-sm sm:text-base font-bold text-white leading-tight">
                {achievementToast.titleHe}
              </div>
              <div className="text-[11px] text-slate-200 leading-snug">
                {achievementToast.descHe}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Navigation Minimap (All Modes & Difficulties) */}
      <div className="fixed bottom-24 left-3 md:bottom-5 md:left-5 z-10 pointer-events-none">
        <OpenWorldMinimap
          mode={hud.mode}
          difficulty={difficulty}
          routeNameHe={hud.routeNameHe}
          playerX={hud.playerX}
          playerZ={hud.playerZ}
          playerYaw={hud.playerYaw}
          coins={hud.activeCoins}
          magnets={hud.activeMagnets}
          activeSecretStars={hud.activeSecretStars}
          activeNeighbors={hud.activeNeighbors}
          activeQuest={hud.activeQuest}
          routePath={hud.routePath}
          routeCheckpoints={hud.routeCheckpoints}
          activeBusStops={hud.activeBusStops}
          goalPos={hud.goalPos}
        />
      </div>

      {/* Real-Time Road Sign Decision Modal */}
      {hud.activeCheckpoint && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-slate-950/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkpoint-title"
            className="w-full max-w-lg rounded-3xl bg-white border-4 border-amber-400 p-5 sm:p-6 shadow-2xl text-slate-900"
          >
            <div className="flex items-center gap-3.5 mb-3">
              <SignPreviewSvg kind={hud.activeCheckpoint.signKind} />
              <div>
                <span className="text-xs font-bold text-amber-700">הַחְלָטַת זְהִירוּת בִּזְמַן אֱמֶת</span>
                <h2 id="checkpoint-title" className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {hud.activeCheckpoint.titleHe}
                </h2>
              </div>
            </div>

            <p className="text-base sm:text-lg font-bold text-slate-800 mb-4 leading-relaxed">
              {hud.activeCheckpoint.questionHe}
            </p>

            <div className="flex flex-col gap-2.5">
              {hud.activeCheckpoint.choices.map((choice, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onDecisionChoice(idx)}
                  className="flex items-center gap-3 text-right rounded-2xl border-2 border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-500 px-4 py-3 text-sm sm:text-base font-bold text-slate-900 transition-colors cursor-pointer"
                >
                  <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-sky-600 text-white text-sm font-bold shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{choice.textHe}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Area: Crosswalk Traffic Light Prompt + Mobile Touch Controls */}
      <div className="flex items-end justify-between gap-3">
        <div className="pointer-events-auto grid grid-cols-3 gap-1.5 md:hidden">
          <div />
          <button
            type="button"
            aria-label="לֵךְ קָדִימָה"
            onPointerDown={() => onVirtualMove(0, -1)}
            onPointerUp={() => onVirtualMove(0, 0)}
            onPointerLeave={() => onVirtualMove(0, 0)}
            className="w-12 h-12 rounded-xl bg-slate-900/85 border-2 border-white/60 text-white font-bold text-lg active:bg-sky-600"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            aria-label="לֵךְ יָמִינָה"
            onPointerDown={() => onVirtualMove(1, 0)}
            onPointerUp={() => onVirtualMove(0, 0)}
            onPointerLeave={() => onVirtualMove(0, 0)}
            className="w-12 h-12 rounded-xl bg-slate-900/85 border-2 border-white/60 text-white font-bold text-lg active:bg-sky-600"
          >
            ▶
          </button>
          <button
            type="button"
            aria-label="לֵךְ אָחוֹרָה"
            onPointerDown={() => onVirtualMove(0, 1)}
            onPointerUp={() => onVirtualMove(0, 0)}
            onPointerLeave={() => onVirtualMove(0, 0)}
            className="w-12 h-12 rounded-xl bg-slate-900/85 border-2 border-white/60 text-white font-bold text-lg active:bg-sky-600"
          >
            ▼
          </button>
          <button
            type="button"
            aria-label="לֵךְ שְׂמֹאלָה"
            onPointerDown={() => onVirtualMove(-1, 0)}
            onPointerUp={() => onVirtualMove(0, 0)}
            onPointerLeave={() => onVirtualMove(0, 0)}
            className="w-12 h-12 rounded-xl bg-slate-900/85 border-2 border-white/60 text-white font-bold text-lg active:bg-sky-600"
          >
            ◀
          </button>
        </div>

        <div className="mx-auto flex flex-wrap items-center justify-center gap-2.5">
          {hud.nearCrosswalkId && hud.nearCrosswalkLight && (
            <div
              data-testid="hud-light-indicator"
              className={`flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-sm font-bold shadow-lg ${
                hud.nearCrosswalkLight === 'green'
                  ? 'bg-emerald-600/95 border-emerald-200 text-white'
                  : hud.nearCrosswalkLight === 'blinking'
                    ? 'bg-amber-400/95 border-amber-100 text-slate-950'
                    : 'bg-red-600/95 border-red-200 text-white'
              }`}
            >
              <span
                className={`inline-block w-3.5 h-3.5 rounded-full border border-white ${
                  hud.nearCrosswalkLight === 'red' ? 'bg-red-300' : 'bg-emerald-200'
                }`}
              />
              <span>
                {hud.nearCrosswalkLight === 'green'
                  ? 'רַמְזוֹר יָרֹק — אֶפְשָׁר לַחֲצוֹת בַּפַּסִּים הָרָחְבִּיִּים'
                  : hud.nearCrosswalkLight === 'blinking'
                    ? 'יָרֹק מְהַבְהֵב — הַמְתֵּן עַל הַמִּדְרָכָה!'
                    : 'רַמְזוֹר אָדֹם — עֲצֹר וְהַמְתֵּן!'}
              </span>
            </div>
          )}

          {(() => {
            const nearStop = hud.activeBusStops.find((b) => b.isNearStop);
            if (!nearStop) return null;
            const style =
              nearStop.phase === 'approaching' || nearStop.phase === 'departing'
                ? 'bg-amber-400/95 border-amber-100 text-slate-950'
                : nearStop.phase === 'boarding'
                  ? 'bg-emerald-600/95 border-emerald-200 text-white'
                  : 'bg-sky-700/95 border-sky-200 text-white';
            const text =
              nearStop.phase === 'approaching'
                ? `🚌 אוֹטוֹבּוּס נִכְנָס לְ${nearStop.labelHe} — עֲמֹד מֵאֲחוֹרֵי הַפַּס הַצָּהֹב!`
                : nearStop.phase === 'boarding'
                  ? `🚌 אוֹטוֹבּוּס עוֹצֵר בְּ${nearStop.labelHe} — שְׁמֹר מֶרְחָק בָּטוּחַ`
                  : nearStop.phase === 'departing'
                    ? `🚌 אוֹטוֹבּוּס יוֹצֵא מֵהַתַּחֲנָה — לֹא חוֹצִים מִלְּפָנָיו אוֹ מֵאֲחוֹרָיו!`
                    : `🚏 ${nearStop.labelHe} — מַמְתִּינִים מֵאֲחוֹרֵי הַפַּס הַצָּהֹב`;
            return (
              <div
                data-testid="hud-bus-stop-indicator"
                className={`flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-xs sm:text-sm font-bold shadow-lg ${style}`}
              >
                <span>{text}</span>
              </div>
            );
          })()}

          {hud.contextAction === 'patrol_release' && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-context-action"
              onClick={(e) => {
                e.currentTarget.blur();
                onAction();
              }}
              className="pointer-events-auto rounded-2xl bg-emerald-500 hover:bg-emerald-400 border-2 border-white px-5 py-2 text-sm sm:text-base font-bold text-slate-950 shadow-xl active:scale-95 transition-transform cursor-pointer"
            >
              🚦 שַׁחְרֵר אֶת הַתְּנוּעָה [רווח]
            </button>
          )}

          {hud.contextAction === 'patrol_start' && !hud.patrolHud && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-context-action"
              onClick={(e) => {
                e.currentTarget.blur();
                onAction();
              }}
              className="pointer-events-auto rounded-2xl bg-amber-400 hover:bg-amber-300 border-2 border-white px-5 py-2 text-sm sm:text-base font-bold text-slate-950 shadow-xl active:scale-95 transition-transform cursor-pointer"
            >
              🚧 הַתְחֵל מִשְׁמֶרֶת זֶהָ"ב [רווח]
            </button>
          )}

          {hud.contextAction === 'sports_shoot' && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-context-action"
              onClick={(e) => {
                e.currentTarget.blur();
                onAction();
              }}
              className="pointer-events-auto rounded-2xl bg-emerald-400 hover:bg-emerald-300 border-2 border-white px-5 py-2 text-sm sm:text-base font-bold text-slate-950 shadow-xl active:scale-95 transition-transform cursor-pointer"
            >
              ⚡ שַׁחְרֵר בָּאֵזוֹר הַיָּרֹק! [רווח]
            </button>
          )}

          {hud.contextAction === 'sports_charge' && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-context-action"
              onClick={(e) => {
                e.currentTarget.blur();
                onAction();
              }}
              className="pointer-events-auto rounded-2xl bg-orange-400 hover:bg-orange-300 border-2 border-white px-5 py-2 text-sm sm:text-base font-bold text-slate-950 shadow-xl active:scale-95 transition-transform cursor-pointer"
            >
              {hud.sportsHud?.kind === 'basketball'
                ? '🏀 כַּוֵּן זְרִיקָה לַסַּל [רווח]'
                : '⚽ כַּוֵּן בְּעִיטָה לַשַּׁעַר [רווח]'}
            </button>
          )}

          {hud.contextAction === 'neighbor_help' && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-context-action"
              onClick={(e) => {
                e.currentTarget.blur();
                onAction();
              }}
              className="pointer-events-auto rounded-2xl bg-sky-400 hover:bg-sky-300 border-2 border-white px-5 py-2 text-sm sm:text-base font-bold text-slate-950 shadow-xl active:scale-95 transition-transform cursor-pointer"
            >
              🤝 עֲזֹר לַשָּׁכֵן לַחֲצוֹת [רווח]
            </button>
          )}

          {hud.contextAction === 'helmet_fasten' && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-context-action"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleHelmet();
              }}
              className="pointer-events-auto rounded-2xl bg-amber-400 hover:bg-amber-300 border-2 border-white px-5 py-2 text-sm sm:text-base font-bold text-slate-950 shadow-xl active:scale-95 transition-transform cursor-pointer"
            >
              🪖 חֲבֹשׁ וּרְכֹס קַסְדָּה [H] / [רווח]
            </button>
          )}

          {hud.contextAction === 'bike_dismount' && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-context-action"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleFreeRide();
              }}
              className="pointer-events-auto rounded-2xl bg-orange-400 hover:bg-orange-300 border-2 border-white px-5 py-2 text-sm sm:text-base font-bold text-slate-950 shadow-xl active:scale-95 transition-transform cursor-pointer"
            >
              🚶 רֵד מֵהַכְּלִי לִפְנֵי מַעֲבַר חֲצִיָּה [B] / [רווח]
            </button>
          )}

          {hud.contextAction === 'bike_mount' && hud.nearBikeStation && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-context-action"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleFreeRide();
              }}
              className="pointer-events-auto rounded-2xl bg-cyan-400 hover:bg-cyan-300 border-2 border-white px-5 py-2 text-sm sm:text-base font-bold text-slate-950 shadow-xl active:scale-95 transition-transform cursor-pointer"
            >
              {hud.nearBikeStation.vehicleKind === 'bike'
                ? '🚲 רְכַב עַל אוֹפַנַּיִם [B] / [רווח]'
                : '🛴 רְכַב עַל קוֹרְקִינֶט [B] / [רווח]'}
            </button>
          )}

          {hud.contextAction === 'look' && hud.canPeekParked && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-peek-parked"
              onClick={(e) => {
                e.currentTarget.blur();
                onAction();
              }}
              className="pointer-events-auto rounded-2xl bg-amber-400 hover:bg-amber-300 border-2 border-white px-5 py-2 text-sm sm:text-base font-bold text-slate-950 shadow-xl active:scale-95 transition-transform cursor-pointer"
            >
              רֶכֶב חוֹסֵם רְאִיָּה — הָצֵץ לַצְּדָדִים [רווח]
            </button>
          )}

          {hud.contextAction === 'look' && !hud.canPeekParked && hud.canLookNow && (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onAction();
              }}
              className="pointer-events-auto rounded-2xl bg-sky-500 hover:bg-sky-400 border-2 border-white px-5 py-2 text-sm sm:text-base font-bold text-slate-950 shadow-xl active:scale-95 transition-transform cursor-pointer"
            >
              הִסְתַּכֵּל יָמִינָה וּשְׂמֹאלָה [רווח]
            </button>
          )}
        </div>

        <div className="pointer-events-auto md:hidden">
          <button
            type="button"
            aria-label="פְּעֻלָּה"
            onClick={onAction}
            className="w-16 h-16 rounded-2xl bg-amber-400 border-2 border-white text-slate-950 font-bold text-xs shadow-lg active:scale-95"
          >
            {getMobileActionLabel(hud.contextAction, hud.sportsHud?.kind === 'basketball')}
          </button>
        </div>
      </div>
    </div>
  );
};

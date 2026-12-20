import React, { useState } from 'react';
import {
  ACHIEVEMENTS,
  getAchievementProgress,
  isAchievementUnlocked,
} from '../game/achievements';
import { OPEN_WORLD_SECRET_STARS, SECRET_STAR_ZONES } from '../game/levels';
import {
  getNeighborhoodLeaderboard,
  getSafetyRankForXp,
  SAFETY_RANKS,
} from '../game/progression';
import {
  AchievementIconKind,
  AchievementProgressState,
  AvatarId,
  NeighborhoodProgressionState,
} from '../game/types';

type CenterTab = 'badges' | 'ranks' | 'leaderboard' | 'secret_stars';

interface TrophiesModalProps {
  open: boolean;
  achievements: AchievementProgressState;
  progression: NeighborhoodProgressionState;
  selectedAvatar: AvatarId;
  ownedItemsCount: number;
  onClose: () => void;
}

const TrophyArtwork: React.FC<{
  kind: AchievementIconKind;
  colorHex: string;
  unlocked: boolean;
}> = ({ kind, colorHex, unlocked }) => {
  const fill = unlocked ? colorHex : '#475569';
  const stroke = unlocked ? '#ffffff' : '#64748b';

  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" aria-hidden="true">
      <circle
        cx="24"
        cy="24"
        r="21"
        fill={unlocked ? '#0f172a' : '#1e293b'}
        stroke={fill}
        strokeWidth="2.5"
      />
      {kind === 'shield' && (
        <path
          d="M24 10L13 14.5V22.5C13 29.8 17.6 35.8 24 38C30.4 35.8 35 29.8 35 22.5V14.5L24 10Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
        />
      )}
      {kind === 'coins' && (
        <>
          <circle cx="20" cy="26" r="8" fill={fill} stroke={stroke} strokeWidth="2" />
          <circle cx="28" cy="21" r="8" fill={fill} stroke={stroke} strokeWidth="2" />
        </>
      )}
      {kind === 'crown' && (
        <path
          d="M11 33L14 17L20 24L24 14L28 24L34 17L37 33H11Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {kind === 'eyes' && (
        <>
          <ellipse cx="18" cy="24" rx="5.5" ry="7" fill="#ffffff" stroke={fill} strokeWidth="2" />
          <ellipse cx="30" cy="24" rx="5.5" ry="7" fill="#ffffff" stroke={fill} strokeWidth="2" />
          <circle cx="18.5" cy="24" r="2.8" fill={unlocked ? '#0284c7' : '#334155'} />
          <circle cx="30.5" cy="24" r="2.8" fill={unlocked ? '#0284c7' : '#334155'} />
        </>
      )}
      {kind === 'compass' && (
        <>
          <circle cx="24" cy="24" r="11" fill="none" stroke={fill} strokeWidth="2.5" />
          <polygon points="24,13 28,24 24,35 20,24" fill={fill} stroke={stroke} strokeWidth="1.5" />
        </>
      )}
      {kind === 'bag' && (
        <>
          <path d="M18 18V15A6 6 0 0 1 30 15V18" fill="none" stroke={stroke} strokeWidth="2.5" />
          <rect x="13" y="18" width="22" height="17" rx="4" fill={fill} stroke={stroke} strokeWidth="2" />
        </>
      )}
      {kind === 'package' && (
        <>
          <rect x="13" y="16" width="22" height="19" rx="3" fill={fill} stroke={stroke} strokeWidth="2" />
          <line x1="13" y1="23" x2="35" y2="23" stroke={stroke} strokeWidth="2" />
          <line x1="24" y1="16" x2="24" y2="35" stroke={stroke} strokeWidth="2" />
        </>
      )}
      {kind === 'flame' && (
        <path
          d="M24 11C28 16 33 20 33 27C33 32.5 29 36.5 24 36.5C19 36.5 15 32.5 15 27C15 22.5 17.8 18.8 20.5 16.5C20.5 19.2 22 21 23.5 21.5C22.5 18.2 23.2 14 24 11Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {kind === 'patrol' && (
        <>
          <polygon
            points="19,12 29,12 36,19 36,29 29,36 19,36 12,29 12,19"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
          <rect x="17" y="22.5" width="14" height="3.2" rx="1.5" fill="#ffffff" />
        </>
      )}
      {kind === 'trophy_ball' && (
        <>
          <circle cx="24" cy="24" r="11.5" fill={fill} stroke={stroke} strokeWidth="2" />
          <path d="M13 24H35" stroke="#0f172a" strokeWidth="1.8" />
          <path d="M24 12.5V35.5" stroke="#0f172a" strokeWidth="1.8" />
        </>
      )}
      {kind === 'heart' && (
        <path
          d="M24 36C24 36 12 28.5 12 20.5C12 16.4 15.2 13.5 19 13.5C21.3 13.5 23.2 14.7 24 16.5C24.8 14.7 26.7 13.5 29 13.5C32.8 13.5 36 16.4 36 20.5C36 28.5 24 36 24 36Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {kind === 'medal' && (
        <>
          <polygon points="18,11 24,20 30,11 33,15 26,23 22,23 15,15" fill={stroke} />
          <circle cx="24" cy="28" r="9" fill={fill} stroke={stroke} strokeWidth="2" />
          <polygon
            points="24,22 25.8,25.8 30,26.4 27,29.3 27.7,33.5 24,31.5 20.3,33.5 21,29.3 18,26.4 22.2,25.8"
            fill="#ffffff"
          />
        </>
      )}
      {kind === 'bike' && (
        <>
          <circle cx="16" cy="29" r="5" fill="none" stroke={fill} strokeWidth="2.4" />
          <circle cx="32" cy="29" r="5" fill="none" stroke={fill} strokeWidth="2.4" />
          <polyline
            points="16,29 22,20 29,20 32,29"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="22" y1="20" x2="24" y2="29" stroke={stroke} strokeWidth="2" />
        </>
      )}
      {kind === 'star' && (
        <polygon
          points="24,11 27.9,19.1 36.8,20.3 30.3,26.5 31.9,35.4 24,31.1 16.1,35.4 17.7,26.5 11.2,20.3 20.1,19.1"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const TrophiesModal: React.FC<TrophiesModalProps> = ({
  open,
  achievements,
  progression,
  selectedAvatar,
  ownedItemsCount,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<CenterTab>('badges');

  if (!open) return null;

  const unlockedCount = ACHIEVEMENTS.filter((a) =>
    isAchievementUnlocked(achievements, a.id)
  ).length;
  const rankInfo = getSafetyRankForXp(progression.xp);
  const leaderboard = getNeighborhoodLeaderboard(progression, selectedAvatar);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-3 sm:p-5"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="trophies-modal-title"
        data-testid="trophies-modal"
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border-4 border-amber-400 p-4 sm:p-6 shadow-2xl text-slate-900 flex flex-col gap-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2
              id="trophies-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900"
            >
              מֶרְכַּז הַמִּצְטַיְּנִים וְהַשִּׂיאִים
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              דַּרְגָּה נוֹכְחִית: {rankInfo.current.titleHe} · {progression.xp} XP
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 rounded-2xl bg-amber-100 border-2 border-amber-400 px-3 py-1.5">
              <span aria-hidden="true" className="text-lg">
                🏆
              </span>
              <span
                data-testid="trophies-summary-count"
                className="font-display text-lg font-bold text-amber-950 tabular-nums"
              >
                {unlockedCount}/{ACHIEVEMENTS.length}
              </span>
            </div>

            <button
              type="button"
              data-testid="close-trophies-btn"
              onClick={onClose}
              className="rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold text-sm px-3.5 py-2 cursor-pointer"
            >
              סְגֹר
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            data-tab="badges"
            onClick={() => setActiveTab('badges')}
            className={`rounded-2xl py-2 px-2.5 text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
              activeTab === 'badges'
                ? 'bg-amber-400 text-slate-950 border-amber-500 shadow'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
          >
            🏅 תָּגִים ({unlockedCount}/{ACHIEVEMENTS.length})
          </button>
          <button
            type="button"
            data-tab="ranks"
            onClick={() => setActiveTab('ranks')}
            className={`rounded-2xl py-2 px-2.5 text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
              activeTab === 'ranks'
                ? 'bg-sky-500 text-white border-sky-600 shadow'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
          >
            🛡️ דְּרָגוֹת זֶהָ"ב
          </button>
          <button
            type="button"
            data-tab="leaderboard"
            onClick={() => setActiveTab('leaderboard')}
            className={`rounded-2xl py-2 px-2.5 text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'bg-emerald-500 text-slate-950 border-emerald-600 shadow'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
          >
            🏆 לוּחַ שִׂיאִים
          </button>
          <button
            type="button"
            data-tab="secret_stars"
            onClick={() => setActiveTab('secret_stars')}
            className={`rounded-2xl py-2 px-2.5 text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
              activeTab === 'secret_stars'
                ? 'bg-yellow-400 text-slate-950 border-amber-500 shadow'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
          >
            ⭐ כּוֹכָבִים ({progression.secretStarsFound.length}/{OPEN_WORLD_SECRET_STARS.length})
          </button>
        </div>

        {/* TAB 1: Excellence Badges */}
        {activeTab === 'badges' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ACHIEVEMENTS.map((def) => {
              const unlocked = isAchievementUnlocked(achievements, def.id);
              const progress = getAchievementProgress(def, achievements, ownedItemsCount);
              const pct = Math.min(100, Math.round((progress / def.target) * 100));

              return (
                <div
                  key={def.id}
                  data-achievement-id={def.id}
                  data-unlocked={unlocked ? 'true' : 'false'}
                  className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2.5 ${
                    unlocked
                      ? 'bg-amber-50 border-amber-400 shadow-md'
                      : 'bg-slate-50 border-slate-200 opacity-90'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <TrophyArtwork
                      kind={def.iconKind}
                      colorHex={def.trophyColorHex}
                      unlocked={unlocked}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight">
                          {def.titleHe}
                        </h3>
                        {unlocked && (
                          <span className="shrink-0 rounded-lg bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5">
                            נִפְתַּח ✓
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-slate-600 mt-1 leading-snug">
                        {def.descHe}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1">
                      <span>הִתְקַדְּמוּת</span>
                      <span className="tabular-nums">
                        {progress}/{def.target}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          unlocked ? 'bg-emerald-500' : 'bg-sky-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: Safety Ranks Ladder */}
        {activeTab === 'ranks' && (
          <div className="flex flex-col gap-3">
            {/* Active Rank Banner */}
            <div className="rounded-2xl bg-slate-900 text-white p-4 border-2 border-amber-400 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-4 h-4 rounded-full border-2 border-white shrink-0"
                    style={{ backgroundColor: rankInfo.current.accentHex }}
                  />
                  <div>
                    <div className="text-[11px] font-bold text-amber-300">הַדַּרְגָּה שֶׁלְּךָ</div>
                    <div className="font-display text-xl font-bold">{rankInfo.current.titleHe}</div>
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-[11px] font-bold text-sky-300">סַךְ נְקֻדּוֹת בְּטִיחוּת</div>
                  <div className="font-display text-xl font-bold tabular-nums">
                    {progression.xp} XP
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-200 mb-1">
                  <span>
                    {rankInfo.next
                      ? `הַדַּרְגָּה הַבָּאָה: ${rankInfo.next.titleHe}`
                      : 'הִגַּעְתָּ לְדַרְגַּת הַשִּׂיא בַּשְּׁכוּנָה!'}
                  </span>
                  <span className="tabular-nums">
                    {rankInfo.next ? `${progression.xp}/${rankInfo.next.minXp} XP` : '100%'}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-200"
                    style={{ width: `${rankInfo.progressPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="rounded-xl bg-slate-800 px-2 py-1.5">
                  <div className="text-[10px] font-bold text-amber-200">מִשְׁמְרוֹת זֶהָ"ב</div>
                  <div className="font-display text-lg font-bold tabular-nums">
                    {progression.patrolShiftsCompleted}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-800 px-2 py-1.5">
                  <div className="text-[10px] font-bold text-emerald-200">סַלִּים וּגוֹלִים</div>
                  <div className="font-display text-lg font-bold tabular-nums">
                    {progression.sportsGoalsScored}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-800 px-2 py-1.5">
                  <div className="text-[10px] font-bold text-sky-200">שְׁכֵנִים שֶׁנֶּעֶזְרוּ</div>
                  <div className="font-display text-lg font-bold tabular-nums">
                    {progression.neighborsHelped}
                  </div>
                </div>
              </div>
            </div>

            {/* 5-Tier Rank Ladder */}
            <div className="flex flex-col gap-2">
              {SAFETY_RANKS.map((rank, index) => {
                const reached = progression.xp >= rank.minXp;
                const isCurrent = rank.id === rankInfo.current.id;
                return (
                  <div
                    key={rank.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-3.5 py-2.5 ${
                      isCurrent
                        ? 'bg-amber-50 border-amber-400 shadow-sm'
                        : reached
                          ? 'bg-emerald-50/70 border-emerald-300'
                          : 'bg-slate-50 border-slate-200 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center font-display text-sm font-bold text-white shrink-0"
                        style={{ backgroundColor: reached ? rank.accentHex : '#94a3b8' }}
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display text-base font-bold text-slate-900">
                          {rank.titleHe}
                        </div>
                        <div className="text-xs font-medium text-slate-600">{rank.subtitleHe}</div>
                      </div>
                    </div>
                    <div className="shrink-0 text-left">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums ${
                          isCurrent
                            ? 'bg-amber-400 text-slate-950'
                            : reached
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {rank.minXp} XP {reached ? '✓' : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: Neighborhood Leaderboard */}
        {activeTab === 'leaderboard' && (
          <div className="flex flex-col gap-2.5" data-testid="neighborhood-leaderboard">
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              דֵּרוּג פְּעִילֵי הַבְּטִיחוּת בַּשְּׁכוּנָה לְפִי סַךְ הַ־XP וּבִצּוּעֵי הָעוֹלָם הַפָּתוּחַ:
            </p>
            {leaderboard.map((entry, idx) => (
              <div
                key={entry.id}
                data-player={entry.isPlayer ? 'true' : 'false'}
                className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-3.5 py-2.5 ${
                  entry.isPlayer
                    ? 'bg-amber-100 border-amber-500 shadow-md'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-display text-base font-bold shrink-0 tabular-nums ${
                      idx === 0
                        ? 'bg-amber-400 text-slate-950'
                        : idx === 1
                          ? 'bg-slate-300 text-slate-900'
                          : idx === 2
                            ? 'bg-orange-300 text-slate-950'
                            : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-base font-bold text-slate-900 flex items-center gap-1.5">
                      <span>{entry.nameHe}</span>
                      {entry.isPlayer && (
                        <span className="rounded-md bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5">
                          אַתָּה
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-medium text-slate-600">
                      {entry.rankTitleHe} · מִשְׁמְרוֹת {entry.patrolShifts} · סְפּוֹרְט {entry.sportsGoals}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 font-display text-base font-bold text-slate-900 tabular-nums">
                  {entry.totalPoints} נק׳
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: Secret Stars Progress & Clues */}
        {activeTab === 'secret_stars' && (
          <div className="flex flex-col gap-3" data-testid="secret-stars-panel">
            <div className="rounded-2xl bg-slate-900 text-white p-4 border-2 border-amber-400 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg font-bold">
                  ⭐ כּוֹכְבֵי הַזָּהָב הַנִּסְתָּרִים בַּשְּׁכוּנָה
                </span>
                <span className="font-display text-xl font-bold text-amber-300 tabular-nums">
                  {progression.secretStarsFound.length}/{OPEN_WORLD_SECRET_STARS.length}
                </span>
              </div>
              <p className="text-xs text-slate-200">
                חַפְּשׂוּ 12 כּוֹכְבֵי זָהָב מֻחְבָּאִים בְּכָל אֲזוֹרֵי הָעוֹלָם הַפָּתוּחַ. כְּשֶׁתִּתְקָרְבוּ, תִּשְׁמְעוּ צְלִיל נִיצוֹצוֹת וּמֶרְחָק!
              </p>
              <div className="w-full h-2.5 rounded-full bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-200"
                  style={{
                    width: `${Math.round(
                      (progression.secretStarsFound.length / OPEN_WORLD_SECRET_STARS.length) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {SECRET_STAR_ZONES.map((zone) => {
                const zoneStars = OPEN_WORLD_SECRET_STARS.filter((s) => s.zoneId === zone.id);
                const foundInZone = zoneStars.filter((s) =>
                  progression.secretStarsFound.includes(s.id)
                ).length;
                return (
                  <div
                    key={zone.id}
                    className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-display text-sm sm:text-base font-bold text-slate-900">
                        <span
                          className="inline-block w-3 h-3 rounded-full"
                          style={{ backgroundColor: zone.accentHex }}
                        />
                        {zone.labelHe}
                      </span>
                      <span className="rounded-lg bg-slate-200 text-slate-800 px-2 py-0.5 text-xs font-bold tabular-nums">
                        {foundInZone}/{zoneStars.length}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {zoneStars.map((star) => {
                        const found = progression.secretStarsFound.includes(star.id);
                        return (
                          <div
                            key={star.id}
                            data-secret-star-id={star.id}
                            data-found={found ? 'true' : 'false'}
                            className={`rounded-xl border-2 p-2.5 flex flex-col gap-1 ${
                              found
                                ? 'bg-amber-50 border-amber-400'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-sm font-bold text-slate-900">
                                {found ? `⭐ ${star.titleHe}` : '❔ כּוֹכָב נִסְתָּר'}
                              </span>
                              {found && (
                                <span className="shrink-0 rounded-md bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5">
                                  נִמְצָא ✓
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-medium text-slate-600 leading-snug">
                              {found ? star.clueHe : `רֶמֶז: ${star.clueHe}`}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

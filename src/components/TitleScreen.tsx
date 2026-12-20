import React from 'react';
import { AVATARS } from '../game/avatars';
import { DIFFICULTY_META } from '../game/levels';
import { getSafetyRankForXp } from '../game/progression';
import { getBestScore } from '../game/rules';
import {
  AvatarId,
  DifficultyId,
  GameMode,
  NeighborhoodProgressionState,
  WeatherMode,
} from '../game/types';

interface TitleScreenProps {
  selectedMode: GameMode;
  selectedDifficulty: DifficultyId;
  selectedAvatar: AvatarId;
  selectedWeather: WeatherMode;
  coins: number;
  progression: NeighborhoodProgressionState;
  unlockedTrophiesCount: number;
  totalTrophiesCount: number;
  onSelectMode: (m: GameMode) => void;
  onSelectDifficulty: (d: DifficultyId) => void;
  onSelectAvatar: (a: AvatarId) => void;
  onSelectWeather: (w: WeatherMode) => void;
  onOpenShop: () => void;
  onOpenTrophies: () => void;
  onOpenInstructions: () => void;
  onStart: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

const DIFFICULTIES: DifficultyId[] = ['easy', 'medium', 'hard'];

const WEATHER_OPTIONS: Array<{ id: WeatherMode; labelHe: string; badge: string }> = [
  { id: 'dynamic', labelHe: 'דִּינָמִי', badge: '🌦' },
  { id: 'sunny', labelHe: 'שֶׁמֶשׁ', badge: '☀️' },
  { id: 'rain', labelHe: 'גֶּשֶׁם', badge: '🌧️' },
  { id: 'sunset', labelHe: 'שְׁקִיעָה', badge: '🌅' },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedMode,
  selectedDifficulty,
  selectedAvatar,
  selectedWeather,
  coins,
  progression,
  unlockedTrophiesCount,
  totalTrophiesCount,
  onSelectMode,
  onSelectDifficulty,
  onSelectAvatar,
  onSelectWeather,
  onOpenShop,
  onOpenTrophies,
  onOpenInstructions,
  onStart,
  muted,
  onToggleMute,
}) => {
  const rankInfo = getSafetyRankForXp(progression.xp);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-20 p-3 sm:p-5 pointer-events-none flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
    >
      {/* Right Side Compact Menu Panel (First child in RTL = physical RIGHT edge) */}
      <aside
        data-testid="title-side-menu"
        className="pointer-events-auto w-full lg:w-[395px] max-h-[58vh] lg:max-h-[94vh] overflow-y-auto rounded-3xl bg-slate-900/90 border-2 border-amber-300/85 p-3.5 sm:p-4 shadow-2xl flex flex-col gap-2.5 mt-auto lg:mt-0"
      >
        {/* Brand Emblem & Title + Home Actions (Shop & Trophies) */}
        <div className="flex flex-col gap-2 pb-2 border-b border-slate-700/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <svg viewBox="0 0 64 64" className="w-9 h-9 shrink-0" aria-hidden="true">
              <rect
                x="14"
                y="4"
                width="36"
                height="56"
                rx="10"
                fill="#1e293b"
                stroke="#facc15"
                strokeWidth="3.5"
              />
              <circle cx="32" cy="18" r="7" fill="#ef4444" />
              <circle cx="32" cy="33" r="7" fill="#facc15" />
              <circle cx="32" cy="48" r="7" fill="#22c55e" />
            </svg>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
                זְהִירוּת בַּדְּרָכִים 3D
              </h1>
              <p className="text-[11px] font-medium text-amber-200 mt-0.5">
                הַמַּסָּע הַבָּטוּחַ אֶל בֵּית הַסֵּפֶר
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              data-testid="open-shop-btn"
              onClick={onOpenShop}
              className="flex items-center justify-between gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 border-2 border-white px-2.5 py-1.5 text-xs font-bold shadow cursor-pointer active:scale-95 transition-transform"
            >
              <span className="flex items-center gap-1">
                <span aria-hidden="true">🛍️</span>
                <span>חֲנוּת</span>
              </span>
              <span className="rounded-md bg-amber-950/15 px-1.5 py-0.5 tabular-nums">
                {coins} 🪙
              </span>
            </button>

            <button
              type="button"
              data-testid="open-trophies-btn"
              onClick={onOpenTrophies}
              className="flex items-center justify-between gap-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 border-2 border-white px-2.5 py-1.5 text-xs font-bold shadow cursor-pointer active:scale-95 transition-transform"
            >
              <span className="flex items-center gap-1">
                <span aria-hidden="true">🏆</span>
                <span>שִׂיאִים וְתָגִים</span>
              </span>
              <span className="rounded-md bg-sky-950/15 px-1.5 py-0.5 tabular-nums">
                {unlockedTrophiesCount}/{totalTrophiesCount}
              </span>
            </button>
          </div>

          <button
            type="button"
            data-testid="open-instructions-btn"
            onClick={onOpenInstructions}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-200 border border-sky-400/70 px-3 py-1.5 text-xs font-bold shadow cursor-pointer active:scale-95 transition-transform"
          >
            <span aria-hidden="true">📖</span>
            <span>אֵיךְ מְשַׂחֲקִים? הוֹרָאוֹת וּמַטְּרַת הַמִּשְׂחָק</span>
          </button>

          <div
            data-testid="title-rank-summary"
            className="rounded-xl bg-slate-800/90 border border-slate-600/80 px-2.5 py-1.5 flex flex-col gap-1"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
              <span className="flex items-center gap-1.5 text-white">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full border border-white"
                  style={{ backgroundColor: rankInfo.current.accentHex }}
                />
                <span>{rankInfo.current.titleHe}</span>
              </span>
              <span className="text-amber-300 tabular-nums">
                {rankInfo.next
                  ? `${progression.xp}/${rankInfo.next.minXp} XP`
                  : `${progression.xp} XP ★`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-200"
                style={{ width: `${rankInfo.progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Game Mode Toggle: Route vs Open World */}
        <div>
          <div className="text-xs font-bold text-lime-200 mb-1">סוּג מִשְׂחָק:</div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              data-mode="route"
              aria-pressed={selectedMode === 'route'}
              onClick={() => onSelectMode('route')}
              className={`rounded-xl py-1.5 px-2.5 text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
                selectedMode === 'route'
                  ? 'bg-emerald-400 text-slate-950 border-white shadow'
                  : 'bg-slate-800/90 text-white border-slate-600 hover:border-slate-400'
              }`}
            >
              🗺️ מַסְלוּל מְשִׂימוֹת
            </button>
            <button
              type="button"
              data-mode="open_world"
              aria-pressed={selectedMode === 'open_world'}
              onClick={() => onSelectMode('open_world')}
              className={`rounded-xl py-1.5 px-2.5 text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
                selectedMode === 'open_world'
                  ? 'bg-amber-400 text-slate-950 border-white shadow'
                  : 'bg-slate-800/90 text-white border-slate-600 hover:border-slate-400'
              }`}
            >
              🏙️ עוֹלָם פָּתוּחַ חָפְשִׁי
            </button>
          </div>
        </div>

        {/* Hero Avatars (Nova Red Panda + Ilai & Shoham) */}
        <div>
          <div className="text-xs font-bold text-amber-200 mb-1">בְּחַר דְּמוּת:</div>
          <div className="grid grid-cols-3 gap-1.5">
            {AVATARS.map((av) => {
              const active = selectedAvatar === av.id;
              const isRedPanda = av.species === 'red_panda';
              const capColor = `#${av.capHex.toString(16).padStart(6, '0')}`;
              const shirtColor = `#${av.shirtHex.toString(16).padStart(6, '0')}`;
              const skinColor = `#${av.skinHex.toString(16).padStart(6, '0')}`;
              const hairColor = `#${av.hairHex.toString(16).padStart(6, '0')}`;
              const packColor = `#${av.backpackHex.toString(16).padStart(6, '0')}`;
              const eyeColor = `#${av.eyeHex.toString(16).padStart(6, '0')}`;
              return (
                <button
                  key={av.id}
                  type="button"
                  data-avatar={av.id}
                  aria-pressed={active}
                  onClick={() => onSelectAvatar(av.id)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1.5 border-2 transition-transform cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 border-amber-400 scale-[1.02] shadow-md'
                      : 'bg-slate-800/90 text-white border-slate-600 hover:border-slate-400'
                  }`}
                >
                  {isRedPanda ? (
                    <svg viewBox="0 0 48 44" className="w-10 h-10 shrink-0" aria-hidden="true">
                      {/* Navy backpack peeking behind shoulders */}
                      <rect x="8" y="28" width="7" height="10" rx="2.5" fill={packColor} />
                      <rect x="33" y="28" width="7" height="10" rx="2.5" fill={packColor} />
                      {/* Striped Red Panda Tail hint */}
                      <ellipse cx="40" cy="36" rx="5" ry="3" fill="#d9581b" />
                      {/* Sky-blue hoodie + lanyard */}
                      <rect x="14.5" y="29" width="19" height="11" rx="4" fill={shirtColor} />
                      <path d="M18 29 L24 35 L30 29" fill="none" stroke="#4b8ab8" strokeWidth="1.4" />
                      <rect x="23" y="34.5" width="2" height="3" rx="0.7" fill="#cbd5e1" />
                      {/* Pointed Red Panda Ears */}
                      <polygon points="10,16 14,5 20,12" fill="#f8eedc" />
                      <polygon points="12,14.5 14.5,7.5 18.5,12" fill="#4d2213" />
                      <polygon points="38,16 34,5 28,12" fill="#f8eedc" />
                      <polygon points="36,14.5 33.5,7.5 29.5,12" fill="#4d2213" />
                      {/* Copper-orange Red Panda Head */}
                      <ellipse cx="24" cy="19.5" rx="11.5" ry="9.5" fill="#d9581b" />
                      {/* Cream cheeks & eyebrow spots */}
                      <ellipse cx="15.5" cy="22.5" rx="4.2" ry="3" fill="#f8eedc" />
                      <ellipse cx="32.5" cy="22.5" rx="4.2" ry="3" fill="#f8eedc" />
                      <ellipse cx="19.5" cy="15" rx="1.9" ry="1.2" fill="#f8eedc" />
                      <ellipse cx="28.5" cy="15" rx="1.9" ry="1.2" fill="#f8eedc" />
                      {/* Dark tear stripes */}
                      <path d="M18.2 21.5 L16.2 26" stroke="#4d2213" strokeWidth="2.2" strokeLinecap="round" />
                      <path d="M29.8 21.5 L31.8 26" stroke="#4d2213" strokeWidth="2.2" strokeLinecap="round" />
                      {/* Cream muzzle & dark nose */}
                      <ellipse cx="24" cy="23.5" rx="5.2" ry="3.6" fill="#f8eedc" />
                      <ellipse cx="24" cy="21.8" rx="1.7" ry="1.2" fill="#1c100b" />
                      <path
                        d="M21.8 24.4 Q24 26 26.2 24.4"
                        fill="none"
                        stroke="#4d2213"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                      {/* Expressive eyes */}
                      <circle cx="19.8" cy="18.8" r="2.2" fill="#ffffff" />
                      <circle cx="28.2" cy="18.8" r="2.2" fill="#ffffff" />
                      <circle cx="19.8" cy="18.9" r="1.4" fill={eyeColor} />
                      <circle cx="28.2" cy="18.9" r="1.4" fill={eyeColor} />
                      <circle cx="19.3" cy="18.3" r="0.5" fill="#ffffff" />
                      <circle cx="27.7" cy="18.3" r="0.5" fill="#ffffff" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 48 44" className="w-10 h-10 shrink-0" aria-hidden="true">
                      {/* Ponytail silhouette behind head for Shoham */}
                      {av.hairStyle === 'ponytail' && (
                        <>
                          <path
                            d="M32 14 C40 13, 43 22, 39 30 C36 32, 33 27, 32 20 Z"
                            fill={hairColor}
                          />
                          <circle cx="33.5" cy="15.5" r="2.2" fill="#f43f5e" />
                          <path d="M13 15 C11 21, 11 26, 14 29 L16 24 Z" fill={hairColor} />
                          <path d="M35 15 C37 21, 36 26, 33 29 L31 24 Z" fill={hairColor} />
                        </>
                      )}
                      {/* Short hair side tufts for Ilai */}
                      {av.hairStyle === 'short' && (
                        <>
                          <path d="M13 16 C12 13, 15 11, 17 13 L16 18 Z" fill={hairColor} />
                          <path d="M35 16 C36 13, 33 11, 31 13 L32 18 Z" fill={hairColor} />
                        </>
                      )}
                      <rect x="8" y="28" width="7" height="10" rx="2.5" fill={packColor} />
                      <rect x="33" y="28" width="7" height="10" rx="2.5" fill={packColor} />
                      <rect x="15" y="29" width="18" height="11" rx="4" fill={shirtColor} />
                      <circle cx="24" cy="19" r="9.5" fill={skinColor} />
                      {/* Realistic eyes */}
                      <ellipse cx="20.6" cy="19" rx="2.1" ry="2.3" fill="#ffffff" />
                      <ellipse cx="27.4" cy="19" rx="2.1" ry="2.3" fill="#ffffff" />
                      <circle cx="20.6" cy="19.1" r="1.25" fill={eyeColor} />
                      <circle cx="27.4" cy="19.1" r="1.25" fill={eyeColor} />
                      <circle cx="20.2" cy="18.6" r="0.45" fill="#ffffff" />
                      <circle cx="27.0" cy="18.6" r="0.45" fill="#ffffff" />
                      <path
                        d="M21.2 23.2 Q24 25.2 26.8 23.2"
                        fill="none"
                        stroke="#9a3412"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                      {/* Cap */}
                      <path d="M14.5 16.5 A9.5 9.5 0 0 1 33.5 16.5 Z" fill={capColor} />
                      <rect x="17" y="14.2" width="14" height="2.6" rx="1.2" fill={capColor} />
                    </svg>
                  )}
                  <span className="font-display text-xs sm:text-sm font-bold leading-none">
                    {av.nameHe}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Weather Selection */}
        <div>
          <div className="text-xs font-bold text-sky-200 mb-1">מֶזֶג אֲוִיר:</div>
          <div className="grid grid-cols-2 gap-1.5">
            {WEATHER_OPTIONS.map((w) => {
              const active = selectedWeather === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  data-weather={w.id}
                  aria-pressed={active}
                  onClick={() => onSelectWeather(w.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 border-2 text-xs font-bold transition-transform cursor-pointer ${
                    active
                      ? 'bg-sky-400 text-slate-950 border-white shadow-md'
                      : 'bg-slate-800/90 text-white border-slate-600 hover:border-slate-400'
                  }`}
                >
                  <span aria-hidden="true">{w.badge}</span>
                  <span>{w.labelHe}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty Levels */}
        <div>
          <div className="text-xs font-bold text-emerald-200 mb-1">רָמַת קֹשִׁי:</div>
          <div className="flex flex-col gap-1.5">
            {DIFFICULTIES.map((diffId) => {
              const meta = DIFFICULTY_META[diffId];
              const isSelected = selectedDifficulty === diffId;
              const best = getBestScore(diffId);
              return (
                <button
                  key={diffId}
                  type="button"
                  onClick={() => onSelectDifficulty(diffId)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-start text-right rounded-xl px-3 py-1.5 border-2 transition-transform cursor-pointer ${
                    isSelected
                      ? 'bg-white text-slate-900 border-amber-400 shadow-md'
                      : 'bg-slate-800/90 text-white border-slate-600 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between w-full gap-2">
                    <span className="font-display text-sm font-bold flex items-center gap-1.5">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: meta.accentHex }}
                      />
                      {meta.labelHe}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {best > 0 && (
                        <span
                          className={`text-[11px] font-bold tabular-nums ${
                            isSelected ? 'text-emerald-700' : 'text-amber-300'
                          }`}
                        >
                          שִׂיא {best}
                        </span>
                      )}
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                          isSelected
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-slate-700 text-slate-200'
                        }`}
                      >
                        {meta.gradesHe}
                      </span>
                    </div>
                  </div>
                  <p
                    className={`text-[11px] mt-0.5 leading-snug ${
                      isSelected ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    {meta.subtitleHe}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Start Button + Controls Hint */}
        <button
          type="button"
          data-start="true"
          onClick={onStart}
          className="w-full font-display text-xl font-bold py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-2 border-emerald-200 shadow-xl active:scale-95 transition-transform cursor-pointer"
        >
          {selectedMode === 'open_world' ? 'צֵא לָעוֹלָם הַפָּתוּחַ' : 'הַתְחֵל מִשְׂחָק'}
        </button>

        <p className="text-[11px] font-bold text-slate-200 text-center leading-snug">
          {selectedMode === 'open_world'
            ? 'חִצִּים / WASD: הֲלִיכָה · B: אוֹפַנַּיִם/קוֹרְקִינֶט · H: קַסְדָּה · רווח: מַבָּט וּפְעֻלָּה'
            : 'חִצִּים / WASD: הֲלִיכָה · רווח: מַבָּט וְהַצָּצָה לַצְּדָדִים · J: קְפִיצָה'}
        </p>
      </aside>

      {/* Top-Left Corner: Sound Mute Button (Last child in RTL = LEFT edge) */}
      <div className="lg:self-start flex justify-end lg:justify-start order-first lg:order-last">
        <button
          type="button"
          tabIndex={-1}
          aria-label={muted ? 'הַפְעֵל צְלִילִים' : 'הַשְׁתֵּק צְלִילִים'}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          className="pointer-events-auto flex items-center justify-center w-11 h-11 rounded-2xl bg-slate-900/85 border-2 border-white/60 text-white hover:bg-slate-800 active:scale-95 transition-transform shadow-lg cursor-pointer"
        >
          {muted ? (
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};

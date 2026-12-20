import React from 'react';
import { DIFFICULTY_META } from '../game/levels';
import { getSafetyRankForXp } from '../game/progression';
import { DifficultyId, GameState, HudSnapshot } from '../game/types';

interface PauseAndEndModalsProps {
  gameState: GameState;
  difficulty: DifficultyId;
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
  onNextDifficulty: (next: DifficultyId) => void;
  onOpenTrophies?: () => void;
  onOpenInstructions?: () => void;
}

export const PauseAndEndModals: React.FC<PauseAndEndModalsProps> = ({
  gameState,
  difficulty,
  hud,
  onResume,
  onRestart,
  onTitle,
  onNextDifficulty,
  onOpenTrophies,
  onOpenInstructions,
}) => {
  const rankInfo = getSafetyRankForXp(hud.safetyXp);
  if (gameState === 'paused') {
    return (
      <div
        dir="rtl"
        className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/65 p-4"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-title"
          className="w-full max-w-sm rounded-3xl bg-white border-4 border-amber-400 p-6 shadow-2xl text-center text-slate-900"
        >
          <h2 id="pause-title" className="font-display text-3xl font-bold mb-2">
            הַמִּשְׂחָק מֻשְׁהֶה
          </h2>
          <p className="text-sm font-medium text-slate-600 mb-5">
            רָמָה: {DIFFICULTY_META[difficulty].labelHe} ({DIFFICULTY_META[difficulty].gradesHe}) ·{' '}
            {rankInfo.current.titleHe}
          </p>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={onResume}
              className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display text-xl font-bold border-2 border-emerald-200 cursor-pointer"
            >
              הַמְשֵׁךְ לְשַׂחֵק
            </button>
            {onOpenInstructions && (
              <button
                type="button"
                onClick={onOpenInstructions}
                className="w-full py-2.5 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-950 font-bold text-base border-2 border-sky-300 cursor-pointer"
              >
                📖 אֵיךְ מְשַׂחֲקִים? הוֹרָאוֹת
              </button>
            )}
            {onOpenTrophies && (
              <button
                type="button"
                onClick={onOpenTrophies}
                className="w-full py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-base border-2 border-amber-300 cursor-pointer"
              >
                🏆 דְּרָגוֹת, תָּגִים וְלוּחַ שִׂיאִים
              </button>
            )}
            <button
              type="button"
              onClick={onRestart}
              className="w-full py-2.5 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-950 font-bold text-base border-2 border-sky-300 cursor-pointer"
            >
              הַתְחֵל מֵחָדָשׁ
            </button>
            <button
              type="button"
              onClick={onTitle}
              className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base border-2 border-slate-300 cursor-pointer"
            >
              תַּפְרִיט רָאשִׁי
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'gameover') {
    const isVictory = hud.outcome === 'victory';
    const nextDiff: DifficultyId | null =
      difficulty === 'easy' ? 'medium' : difficulty === 'medium' ? 'hard' : null;

    return (
      <div
        dir="rtl"
        className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/70 p-4"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="end-title"
          className={`w-full max-w-md rounded-3xl bg-white border-4 p-6 shadow-2xl text-center text-slate-900 ${
            isVictory ? 'border-emerald-400' : 'border-rose-400'
          }`}
        >
          <div className="flex justify-center mb-3">
            {isVictory ? (
              <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
                <circle cx="32" cy="32" r="28" fill="#22c55e" stroke="#fef08a" strokeWidth="4" />
                <path
                  d="M20 33L28 41L45 23"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
                <circle cx="32" cy="32" r="28" fill="#ef4444" stroke="#fecaca" strokeWidth="4" />
                <path
                  d="M32 18V36"
                  stroke="#ffffff"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <circle cx="32" cy="45" r="3" fill="#ffffff" />
              </svg>
            )}
          </div>

          <h2 id="end-title" className="font-display text-3xl font-bold mb-1.5">
            {isVictory ? 'הִגַּעְתָּ לְבֵית הַסֵּפֶר בְּשָׁלוֹם!' : 'בּוֹא נְנַסֶּה שׁוּב!'}
          </h2>
          <p className="text-sm sm:text-base font-medium text-slate-600 mb-5">
            {isVictory
              ? 'כָּל הַכָּבוֹד! הוֹכַחְתָּ זְהִירוּת, סַבְלָנוּת וְצַיְתָנוּת לַחֻקֵּי הַתְּנוּעָה.'
              : hud.defeatReasonHe || 'נַסֵּה לָלֶכֶת עַל הַמִּדְרָכָה וְלַחֲצוֹת רַק בְּאוֹר יָרֹק.'}
          </p>

          <div className="grid grid-cols-3 gap-2.5 mb-5">
            <div className="rounded-2xl bg-slate-100 border border-slate-200 p-2.5">
              <div className="text-xs font-bold text-slate-500">נִקּוּד</div>
              <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {hud.score}
              </div>
            </div>
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-2.5">
              <div className="text-xs font-bold text-amber-700">שִׂיא</div>
              <div className="font-display text-2xl font-bold text-amber-900 tabular-nums">
                {hud.bestScore}
              </div>
            </div>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-2.5">
              <div className="text-xs font-bold text-emerald-700">
                {isVictory ? 'כּוֹכָבִים' : 'הִתְקַדְּמוּת'}
              </div>
              <div className="font-display text-2xl font-bold text-emerald-900 tabular-nums">
                {isVictory ? `${hud.starsCollected}/${hud.totalStars}` : `${hud.progressPct}%`}
              </div>
            </div>
          </div>

          <div className="mb-4 rounded-2xl bg-slate-900 text-white px-3.5 py-2 flex items-center justify-between text-xs font-bold">
            <span>דַּרְגָּה: {rankInfo.current.titleHe}</span>
            <span className="text-amber-300 tabular-nums">{hud.safetyXp} XP</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {isVictory && nextDiff && (
              <button
                type="button"
                onClick={() => onNextDifficulty(nextDiff)}
                className="w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-xl font-bold border-2 border-amber-200 cursor-pointer"
              >
                הַמְשֵׁךְ לְרָמָה הַבָּאָה ({DIFFICULTY_META[nextDiff].labelHe})
              </button>
            )}
            <button
              type="button"
              data-start="true"
              onClick={onRestart}
              className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display text-xl font-bold border-2 border-emerald-200 cursor-pointer"
            >
              {isVictory ? 'שַׂחֵק שׁוּב' : 'נַסֵּה שׁוּב'}
            </button>
            {onOpenTrophies && (
              <button
                type="button"
                onClick={onOpenTrophies}
                className="w-full py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-base border-2 border-amber-300 cursor-pointer"
              >
                🏆 דְּרָגוֹת, תָּגִים וְלוּחַ שִׂיאִים
              </button>
            )}
            <button
              type="button"
              onClick={onTitle}
              className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base border-2 border-slate-300 cursor-pointer"
            >
              תַּפְרִיט רָאשִׁי
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

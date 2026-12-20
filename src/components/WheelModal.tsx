import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { WHEEL_PRIZES } from '../game/shop';

interface WheelModalProps {
  open: boolean;
  alreadySpunToday: boolean;
  lastPrizeLabelHe: string | null;
  onClaimPrize: (prizeIndex: number) => string;
  onClose: () => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeWedge(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export const WheelModal: React.FC<WheelModalProps> = ({
  open,
  alreadySpunToday,
  lastPrizeLabelHe,
  onClaimPrize,
  onClose,
}) => {
  const [spinning, setSpinning] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [wonSummary, setWonSummary] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const tickIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (tickIntervalRef.current !== null) window.clearInterval(tickIntervalRef.current);
      setSpinning(false);
      setWonSummary(null);
    }
  }, [open]);

  if (!open) return null;

  const wedgeAngle = 360 / WHEEL_PRIZES.length;

  const handleSpin = () => {
    if (spinning || alreadySpunToday) return;
    soundEngine.unlock();
    const targetIdx = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const centerAngle = targetIdx * wedgeAngle + wedgeAngle / 2;
    const targetRotation = 5 * 360 + (360 - centerAngle);

    setSpinning(true);
    setWonSummary(null);
    setRotationDeg((prev) => prev + targetRotation);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const durationMs = reducedMotion ? 200 : 3600;

    if (!reducedMotion) {
      tickIntervalRef.current = window.setInterval(() => {
        soundEngine.playWheelTick();
      }, 170);
    }

    timerRef.current = window.setTimeout(() => {
      if (tickIntervalRef.current !== null) {
        window.clearInterval(tickIntervalRef.current);
        tickIntervalRef.current = null;
      }
      const summary = onClaimPrize(targetIdx);
      setSpinning(false);
      setWonSummary(summary);
      soundEngine.playVictoryFanfare();
    }, durationMs);
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wheel-modal-title"
        data-testid="wheel-modal"
        className="w-full max-w-md rounded-3xl bg-white border-4 border-amber-400 p-5 sm:p-6 shadow-2xl text-slate-900 text-center flex flex-col items-center gap-4"
      >
        <div>
          <span className="inline-block rounded-lg bg-amber-100 text-amber-900 text-xs font-bold px-2.5 py-0.5 mb-1">
            הִשְׁלַמְתָּ 3 מְשִׂימוֹת יוֹמִיּוֹת!
          </span>
          <h2 id="wheel-modal-title" className="font-display text-3xl font-bold text-slate-900">
            גַּלְגַּל הַמַּזָּל
          </h2>
        </div>

        {/* Spinning SVG Wheel with Top Pointer */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
          {/* Pointer Triangle */}
          <div
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-rose-600 drop-shadow"
            aria-hidden="true"
          />

          <svg
            viewBox="0 0 260 260"
            className="w-full h-full drop-shadow-xl"
            style={{
              transform: `rotate(${rotationDeg}deg)`,
              transition: 'transform 3.6s cubic-bezier(0.16, 1, 0.28, 1)',
            }}
          >
            <circle cx="130" cy="130" r="126" fill="#0f172a" stroke="#facc15" strokeWidth="6" />
            {WHEEL_PRIZES.map((prize, idx) => {
              const start = idx * wedgeAngle;
              const end = start + wedgeAngle;
              const mid = start + wedgeAngle / 2;
              const labelPos = polarToCartesian(130, 130, 82, mid);
              return (
                <g key={prize.id}>
                  <path
                    d={describeWedge(130, 130, 120, start, end)}
                    fill={prize.colorHex}
                    stroke="#ffffff"
                    strokeWidth="2.5"
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    fill={prize.textHex}
                    fontSize="11.5"
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${mid}, ${labelPos.x}, ${labelPos.y})`}
                  >
                    {prize.labelHe}
                  </text>
                </g>
              );
            })}
            <circle cx="130" cy="130" r="22" fill="#facc15" stroke="#ffffff" strokeWidth="4" />
            <text x="130" y="131" textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="bold" fill="#0f172a">
              ★
            </text>
          </svg>
        </div>

        {(wonSummary || (alreadySpunToday && lastPrizeLabelHe)) && (
          <div
            data-testid="wheel-result"
            className="w-full rounded-2xl bg-emerald-50 border-2 border-emerald-400 px-4 py-3 font-display text-lg font-bold text-emerald-900"
          >
            {wonSummary ?? lastPrizeLabelHe}
          </div>
        )}

        <div className="flex flex-col gap-2 w-full">
          {!alreadySpunToday && !wonSummary && (
            <button
              type="button"
              data-testid="spin-wheel-btn"
              disabled={spinning}
              onClick={handleSpin}
              className={`w-full py-3 rounded-2xl font-display text-xl font-bold border-2 shadow-lg transition-transform ${
                spinning
                  ? 'bg-slate-300 text-slate-600 border-slate-400 cursor-wait'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200 cursor-pointer active:scale-95'
              }`}
            >
              {spinning ? 'הַגַּלְגַּל מִסְתּוֹבֵב...' : 'סוֹבֵב אֶת הַגַּלְגַּל!'}
            </button>
          )}

          <button
            type="button"
            data-testid="close-wheel-btn"
            disabled={spinning}
            onClick={onClose}
            className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base border-2 border-slate-300 cursor-pointer"
          >
            {wonSummary || alreadySpunToday ? 'חֲזֹר לַמִּשְׂחָק' : 'סְגֹר'}
          </button>
        </div>
      </div>
    </div>
  );
};

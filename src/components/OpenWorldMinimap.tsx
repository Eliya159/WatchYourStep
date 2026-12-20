import React from 'react';
import {
  ActiveBusStopHud,
  ActiveQuestHud,
  DifficultyId,
  GameMode,
  MinimapEntity,
  RouteWaypoint,
} from '../game/types';

interface OpenWorldMinimapProps {
  mode?: GameMode;
  difficulty?: DifficultyId;
  routeNameHe?: string;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  coins: MinimapEntity[];
  magnets: MinimapEntity[];
  activeSecretStars?: MinimapEntity[];
  activeNeighbors?: MinimapEntity[];
  activeQuest?: ActiveQuestHud | null;
  routePath?: RouteWaypoint[];
  routeCheckpoints?: MinimapEntity[];
  activeBusStops?: ActiveBusStopHud[];
  goalPos?: MinimapEntity | null;
}

// World bounding box mapped onto SVG coordinates:
// X: -66 .. 82 (span 148), Z: -62 .. 66 (span 128)
const MIN_X = -66;
const MIN_Z = -62;
const SPAN_X = 148;
const SPAN_Z = 128;

const toMapX = (x: number) => Math.max(2, Math.min(SPAN_X - 2, x - MIN_X));
const toMapY = (z: number) => Math.max(2, Math.min(SPAN_Z - 2, z - MIN_Z));

export const OpenWorldMinimap: React.FC<OpenWorldMinimapProps> = ({
  mode = 'open_world',
  difficulty = 'easy',
  routeNameHe,
  playerX,
  playerZ,
  playerYaw,
  coins,
  magnets,
  activeSecretStars = [],
  activeNeighbors = [],
  activeQuest,
  routePath = [],
  routeCheckpoints = [],
  activeBusStops = [],
  goalPos,
}) => {
  const px = toMapX(playerX);
  const py = toMapY(playerZ);
  // playerYaw = 0 faces -Z (upward on minimap). +Yaw rotates CCW -> negative SVG rotation
  const deg = (-playerYaw * 180) / Math.PI;

  const qx = activeQuest ? toMapX(activeQuest.targetX) : 0;
  const qy = activeQuest ? toMapY(activeQuest.targetZ) : 0;

  const routePointsAttr = routePath
    .map((pt) => `${toMapX(pt.x)},${toMapY(pt.z)}`)
    .join(' ');

  const isRoute = mode === 'route';

  let viewBoxStr = `0 0 ${SPAN_X} ${SPAN_Z}`;
  if (isRoute && difficulty === 'easy') {
    viewBoxStr = '31 10 92 106';
  } else if (isRoute && difficulty === 'medium') {
    viewBoxStr = '3 0 112 110';
  }

  return (
    <div
      data-testid={isRoute ? 'route-minimap' : 'open-world-minimap'}
      aria-label={isRoute ? 'מַפַּת נִוּוּט לַמַּסְלוּל' : 'מַפַּת הָעוֹלָם הַפָּתוּחַ'}
      className="rounded-2xl bg-slate-900/92 border-2 border-amber-300/85 p-1.5 shadow-xl w-[112px] sm:w-[164px] select-none"
    >
      <div className="flex items-center justify-between gap-1 px-1 pb-1 text-[10px] font-bold text-amber-200">
        <span>{isRoute ? 'נִוּוּט' : 'מַפָּה'}</span>
        <span className="hidden sm:inline truncate text-[9px] text-sky-300">
          {isRoute ? (routeNameHe ?? 'מַסְלוּל א׳ → ב׳') : '6 אֲזוֹרֵי שְׁכוּנָה'}
        </span>
      </div>
      <svg
        viewBox={viewBoxStr}
        className="w-full h-auto rounded-xl bg-emerald-900/90 border border-slate-700"
      >
        {/* Expanded Western Park lawns */}
        <rect x={toMapX(-64)} y={toMapY(18)} width={48} height={25} rx={2} fill="#15803d" />
        <rect x={toMapX(-64)} y={toMapY(-22)} width={48} height={32} rx={2} fill="#15803d" />

        {/* Easy route side exploration wings */}
        {isRoute && difficulty === 'easy' && (
          <>
            <rect x={toMapX(-32)} y={toMapY(19)} width={16} height={22} rx={2} fill="#16a34a" opacity={0.85} />
            <rect x={toMapX(-32)} y={toMapY(39)} width={50} height={11} rx={2} fill="#cbd5e1" opacity={0.72} />
            <rect x={toMapX(35)} y={toMapY(-44)} width={19} height={14} rx={2} fill="#86efac" opacity={0.65} />
          </>
        )}

        {/* Expanded Northern City Plaza + Library */}
        <rect x={toMapX(-64)} y={toMapY(-60)} width={78} height={30} rx={2} fill="#94a3b8" opacity={0.55} />
        <rect x={toMapX(-54)} y={toMapY(-58)} width={18} height={12} rx={1.5} fill="#38bdf8" opacity={0.5} />
        <circle cx={toMapX(-2)} cy={toMapY(-38)} r={8.5} fill="#cbd5e1" stroke="#facc15" strokeWidth={0.8} />
        <circle cx={toMapX(-2)} cy={toMapY(-38)} r={2.4} fill="#38bdf8" />

        {/* Main City Sidewalks & SE Community Garden */}
        <rect x={toMapX(-16)} y={toMapY(18)} width={30} height={25} fill="#cbd5e1" opacity={0.5} />
        <rect x={toMapX(-6)} y={toMapY(-22)} width={20} height={32} fill="#cbd5e1" opacity={0.55} />
        <rect x={toMapX(23)} y={toMapY(-22)} width={19} height={32} fill="#cbd5e1" opacity={0.55} />
        <rect x={toMapX(23)} y={toMapY(-46)} width={19} height={16} fill="#cbd5e1" opacity={0.55} />
        <rect x={toMapX(23)} y={toMapY(18)} width={19} height={25} rx={2} fill="#16a34a" opacity={0.8} />

        {/* Eastern Avenue + Sports & Playground Complex */}
        <rect x={toMapX(50)} y={toMapY(-22)} width={30} height={32} rx={2} fill="#cbd5e1" opacity={0.62} />
        <rect x={toMapX(62)} y={toMapY(-16)} width={14} height={20} rx={1.5} fill="#0ea5e9" opacity={0.55} />
        <rect x={toMapX(50)} y={toMapY(-56)} width={30} height={26} rx={2} fill="#cbd5e1" opacity={0.62} />
        <rect x={toMapX(58)} y={toMapY(-50)} width={16} height={14} rx={1.5} fill="#f59e0b" opacity={0.55} />
        <rect x={toMapX(50)} y={toMapY(18)} width={30} height={25} rx={2} fill="#cbd5e1" opacity={0.5} />

        {/* Southern Neighborhood Market & Bus Terminal */}
        <rect x={toMapX(-60)} y={toMapY(51)} width={138} height={13} rx={2} fill="#cbd5e1" opacity={0.65} />
        <rect x={toMapX(-30)} y={toMapY(53)} width={18} height={8} rx={1.5} fill="#0284c7" opacity={0.75} />
        <rect x={toMapX(6)} y={toMapY(54)} width={18} height={7} rx={1.5} fill="#ea580c" opacity={0.75} />

        {/* Asphalt Roads */}
        <rect x={0} y={toMapY(10)} width={SPAN_X} height={8} fill="#334155" />
        <rect x={0} y={toMapY(-30)} width={SPAN_X} height={8} fill="#334155" />
        {(!isRoute || difficulty === 'hard') && (
          <rect x={0} y={toMapY(43)} width={SPAN_X} height={8} fill="#334155" />
        )}
        <rect x={toMapX(14)} y={0} width={9} height={SPAN_Z} fill="#334155" />
        {(!isRoute || difficulty === 'hard') && (
          <rect x={toMapX(42)} y={0} width={8} height={SPAN_Z} fill="#334155" />
        )}

        {/* Circulating East Roundabout (46, -26) */}
        {(!isRoute || difficulty === 'hard') && (
          <>
            <circle cx={toMapX(46)} cy={toMapY(-26)} r={6.8} fill="#334155" stroke="#94a3b8" strokeWidth={0.8} />
            <circle cx={toMapX(46)} cy={toMapY(-26)} r={2.4} fill="#22c55e" stroke="#facc15" strokeWidth={0.7} />
          </>
        )}

        {/* Bike lanes */}
        <rect x={toMapX(23.8)} y={toMapY(-20)} width={3.6} height={17} fill="#0284c7" opacity={0.85} />
        <rect x={toMapX(-23.5)} y={toMapY(-18)} width={3.0} height={26} fill="#0284c7" opacity={0.85} />
        <rect x={toMapX(50.6)} y={toMapY(-20)} width={2.8} height={28} fill="#0284c7" opacity={0.85} />

        {/* Crosswalk highlights */}
        <rect x={toMapX(-3.5)} y={toMapY(10)} width={7} height={8} fill="#f8fafc" opacity={0.45} />
        <rect x={toMapX(-23.5)} y={toMapY(10)} width={6} height={8} fill="#f8fafc" opacity={0.45} />
        <rect x={toMapX(14)} y={toMapY(0.5)} width={9} height={7} fill="#f8fafc" opacity={0.45} />
        <rect x={toMapX(14)} y={toMapY(-39.5)} width={9} height={7} fill="#f8fafc" opacity={0.45} />
        <rect x={toMapX(25.5)} y={toMapY(-30)} width={7} height={8} fill="#f8fafc" opacity={0.45} />
        <rect x={toMapX(-23.5)} y={toMapY(-30)} width={6} height={8} fill="#f8fafc" opacity={0.45} />
        {(!isRoute || difficulty === 'hard') && (
          <>
            <rect x={toMapX(42)} y={toMapY(0.5)} width={8} height={7} fill="#f8fafc" opacity={0.45} />
            <rect x={toMapX(42)} y={toMapY(-40.5)} width={8} height={6.5} fill="#f8fafc" opacity={0.45} />
            <rect x={toMapX(53.5)} y={toMapY(-30)} width={7} height={8} fill="#f8fafc" opacity={0.45} />
            <rect x={toMapX(14)} y={toMapY(54.0)} width={9} height={7} fill="#f8fafc" opacity={0.45} />
            <rect x={toMapX(42)} y={toMapY(54.0)} width={8} height={7} fill="#f8fafc" opacity={0.45} />
            <rect x={toMapX(53.0)} y={toMapY(43)} width={8} height={8} fill="#f8fafc" opacity={0.45} />
          </>
        )}

        {/* Route Path Polyline (for Route Navigation) */}
        {isRoute && routePath.length >= 2 && (
          <polyline
            points={routePointsAttr}
            fill="none"
            stroke="#facc15"
            strokeWidth={2.2}
            strokeDasharray="4 2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.92}
          />
        )}

        {/* Active Bus Stops */}
        {activeBusStops.map((bs) => {
          const bx = toMapX(bs.stopX);
          const by = toMapY(bs.stopZ);
          const fillHex =
            bs.phase === 'approaching' || bs.phase === 'departing'
              ? '#f59e0b'
              : bs.phase === 'boarding'
                ? '#22c55e'
                : '#0284c7';
          return (
            <g key={bs.id}>
              <circle cx={bx} cy={by} r={3.1} fill={fillHex} stroke="#ffffff" strokeWidth={0.8} />
              <text
                x={bx}
                y={by + 1.15}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="3.3"
                fontWeight="bold"
              >
                B
              </text>
            </g>
          );
        })}

        {/* School / Goal marker */}
        <circle
          cx={toMapX(goalPos ? goalPos.x : 29)}
          cy={toMapY(goalPos ? goalPos.z : -37)}
          r={3.2}
          fill="#22c55e"
          stroke="#ffffff"
          strokeWidth={0.9}
        />

        {/* Unresolved Sign Checkpoints on Route */}
        {routeCheckpoints.map((cp, idx) => {
          const cx = toMapX(cp.x);
          const cy = toMapY(cp.z);
          return (
            <polygon
              key={idx}
              points={`${cx},${cy - 3.1} ${cx + 2.8},${cy} ${cx},${cy + 3.1} ${cx - 2.8},${cy}`}
              fill="#f97316"
              stroke="#ffffff"
              strokeWidth={0.8}
            />
          );
        })}

        {/* Uncollected Hidden Secret Stars */}
        {activeSecretStars.map((st, idx) => {
          const sx = toMapX(st.x);
          const sy = toMapY(st.z);
          return (
            <polygon
              key={idx}
              points={`${sx},${sy - 3.4} ${sx + 1.1},${sy - 1.1} ${sx + 3.4},${sy} ${sx + 1.1},${sy + 1.1} ${sx},${sy + 3.4} ${sx - 1.1},${sy + 1.1} ${sx - 3.4},${sy} ${sx - 1.1},${sy - 1.1}`}
              fill="#fde047"
              stroke="#b45309"
              strokeWidth={0.7}
            />
          );
        })}

        {/* Waiting Neighbors Needing Crossing Help */}
        {activeNeighbors.map((nb, idx) => (
          <circle
            key={idx}
            cx={toMapX(nb.x)}
            cy={toMapY(nb.z)}
            r={2.5}
            fill="#38bdf8"
            stroke="#ffffff"
            strokeWidth={0.8}
          />
        ))}

        {/* Active Coins */}
        {coins.map((c, idx) => (
          <circle
            key={idx}
            cx={toMapX(c.x)}
            cy={toMapY(c.z)}
            r={1.45}
            fill="#facc15"
          />
        ))}

        {/* Active Coin Magnets */}
        {magnets.map((m, idx) => (
          <circle
            key={idx}
            cx={toMapX(m.x)}
            cy={toMapY(m.z)}
            r={2.3}
            fill="#ef4444"
            stroke="#38bdf8"
            strokeWidth={0.9}
          />
        ))}

        {/* Active Delivery / Escort Quest Guide Line & Beacon Pin */}
        {activeQuest && (
          <>
            <line
              x1={px}
              y1={py}
              x2={qx}
              y2={qy}
              stroke={activeQuest.phase === 'carrying' ? '#4ade80' : '#38bdf8'}
              strokeWidth={1.3}
              strokeDasharray="3 2"
              opacity={0.85}
            />
            <polygon
              points={`${qx},${qy - 4.4} ${qx + 3.8},${qy} ${qx},${qy + 4.4} ${qx - 3.8},${qy}`}
              fill={activeQuest.phase === 'carrying' ? '#22c55e' : '#38bdf8'}
              stroke="#ffffff"
              strokeWidth={1}
            />
          </>
        )}

        {/* Player Position + Heading Arrow */}
        <g transform={`translate(${px}, ${py}) rotate(${deg})`}>
          <circle r={4.5} fill="#38bdf8" opacity={0.35} />
          <polygon points="0,-4.8 3.4,3.5 0,1.8 -3.4,3.5" fill="#ffffff" stroke="#0284c7" strokeWidth={0.9} />
        </g>
      </svg>
    </div>
  );
};

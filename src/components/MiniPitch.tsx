import { POSITION_META } from '../data/positions';
import {
  AlternatePosition,
  Position,
  RANK_TIERS,
  RankLevel,
} from '../types/player';
import './MiniPitch.css';

interface MiniPitchProps {
  primaryPosition: Position;
  alternatePositions: AlternatePosition[];
  selectedRank: RankLevel;
  highlightedPositions?: Position[];
}

const PITCH_W = 240;
const PITCH_H = 312;
const INSET_X = 16;
const INSET_Y = 16;
const FIELD_W = PITCH_W - INSET_X * 2;
const FIELD_H = PITCH_H - INSET_Y * 2;

function toPitchCoords(position: Position): { cx: number; cy: number } {
  const meta = POSITION_META[position];
  return {
    cx: INSET_X + (meta.x / 100) * FIELD_W,
    cy: INSET_Y + (meta.y / 100) * FIELD_H,
  };
}

export function MiniPitch({
  primaryPosition,
  alternatePositions,
  selectedRank,
  highlightedPositions = [],
}: MiniPitchProps) {
  const primaryCoords = toPitchCoords(primaryPosition);
  const primaryHighlighted = highlightedPositions.includes(primaryPosition);

  const uniqueAlts = alternatePositions.filter(
    (alt) => alt.position !== primaryPosition,
  );

  const unlockedCount = uniqueAlts.filter(
    (alt) => alt.unlockRank <= selectedRank,
  ).length;
  const lockedCount = uniqueAlts.length - unlockedCount;

  const midY = INSET_Y + FIELD_H / 2;
  const centerX = INSET_X + FIELD_W / 2;
  const stripeCount = 8;
  const stripeHeight = FIELD_H / stripeCount;

  return (
    <div className="mini-pitch">
      <div className="mini-pitch__frame">
        <svg
          className="mini-pitch__svg"
          viewBox={`0 0 ${PITCH_W} ${PITCH_H}`}
          role="img"
          aria-label={`Position map showing primary position ${primaryPosition}${
            uniqueAlts.length > 0
              ? ` and alternate positions ${uniqueAlts
                  .map((a) => `${a.position} (R${a.unlockRank})`)
                  .join(', ')}`
              : ''
          }`}
        >
          <defs>
            <linearGradient id="mp-turf" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0a291f" />
              <stop offset="50%" stopColor="#0d3528" />
              <stop offset="100%" stopColor="#09241b" />
            </linearGradient>

            <radialGradient id="mp-vignette" cx="50%" cy="50%" r="68%">
              <stop offset="55%" stopColor="rgba(16, 185, 129, 0.04)" />
              <stop offset="100%" stopColor="rgba(2, 10, 8, 0.55)" />
            </radialGradient>

            <radialGradient id="mp-primary-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.5" />
              <stop offset="65%" stopColor="#10b981" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>

            <filter id="mp-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <clipPath id="mp-field-clip">
              <rect
                x={INSET_X}
                y={INSET_Y}
                width={FIELD_W}
                height={FIELD_H}
                rx="4"
              />
            </clipPath>
          </defs>

          {/* Outer apron */}
          <rect
            x="0"
            y="0"
            width={PITCH_W}
            height={PITCH_H}
            rx="12"
            fill="#061913"
          />

          {/* Turf base */}
          <rect
            x={INSET_X}
            y={INSET_Y}
            width={FIELD_W}
            height={FIELD_H}
            rx="4"
            fill="url(#mp-turf)"
          />

          {/* Subtle mowing stripes */}
          <g clipPath="url(#mp-field-clip)">
            {Array.from({ length: stripeCount }).map((_, idx) =>
              idx % 2 === 0 ? (
                <rect
                  key={idx}
                  x={INSET_X}
                  y={INSET_Y + idx * stripeHeight}
                  width={FIELD_W}
                  height={stripeHeight}
                  fill="rgba(52, 211, 153, 0.04)"
                />
              ) : null,
            )}
            <rect
              x={INSET_X}
              y={INSET_Y}
              width={FIELD_W}
              height={FIELD_H}
              fill="url(#mp-vignette)"
            />
          </g>

          {/* Pitch markings */}
          <g
            fill="none"
            stroke="rgba(167, 243, 208, 0.28)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Outer touchline */}
            <rect
              x={INSET_X}
              y={INSET_Y}
              width={FIELD_W}
              height={FIELD_H}
              rx="4"
            />

            {/* Halfway line */}
            <line
              x1={INSET_X}
              y1={midY}
              x2={INSET_X + FIELD_W}
              y2={midY}
            />

            {/* Center circle & spot */}
            <circle cx={centerX} cy={midY} r="28" />
            <circle
              cx={centerX}
              cy={midY}
              r="2.2"
              fill="rgba(167, 243, 208, 0.42)"
              stroke="none"
            />

            {/* Top penalty box (attacking end) */}
            <rect x={centerX - 54} y={INSET_Y} width="108" height="44" />
            <rect x={centerX - 24} y={INSET_Y} width="48" height="16" />
            <path d={`M ${centerX - 18} ${INSET_Y + 44} A 22 22 0 0 0 ${centerX + 18} ${INSET_Y + 44}`} />
            <circle
              cx={centerX}
              cy={INSET_Y + 31}
              r="1.8"
              fill="rgba(167, 243, 208, 0.42)"
              stroke="none"
            />
            {/* Top goal */}
            <rect
              x={centerX - 16}
              y={INSET_Y - 7}
              width="32"
              height="7"
              rx="1.5"
              stroke="rgba(167, 243, 208, 0.4)"
              fill="rgba(16, 185, 129, 0.08)"
            />

            {/* Bottom penalty box (defending end) */}
            <rect
              x={centerX - 54}
              y={INSET_Y + FIELD_H - 44}
              width="108"
              height="44"
            />
            <rect
              x={centerX - 24}
              y={INSET_Y + FIELD_H - 16}
              width="48"
              height="16"
            />
            <path d={`M ${centerX - 18} ${INSET_Y + FIELD_H - 44} A 22 22 0 0 1 ${centerX + 18} ${INSET_Y + FIELD_H - 44}`} />
            <circle
              cx={centerX}
              cy={INSET_Y + FIELD_H - 31}
              r="1.8"
              fill="rgba(167, 243, 208, 0.42)"
              stroke="none"
            />
            {/* Bottom goal */}
            <rect
              x={centerX - 16}
              y={INSET_Y + FIELD_H}
              width="32"
              height="7"
              rx="1.5"
              stroke="rgba(167, 243, 208, 0.4)"
              fill="rgba(16, 185, 129, 0.08)"
            />

            {/* Corner arcs */}
            <path d={`M ${INSET_X} ${INSET_Y + 7} A 7 7 0 0 0 ${INSET_X + 7} ${INSET_Y}`} />
            <path d={`M ${INSET_X + FIELD_W - 7} ${INSET_Y} A 7 7 0 0 0 ${INSET_X + FIELD_W} ${INSET_Y + 7}`} />
            <path d={`M ${INSET_X} ${INSET_Y + FIELD_H - 7} A 7 7 0 0 1 ${INSET_X + 7} ${INSET_Y + FIELD_H}`} />
            <path d={`M ${INSET_X + FIELD_W - 7} ${INSET_Y + FIELD_H} A 7 7 0 0 1 ${INSET_X + FIELD_W} ${INSET_Y + FIELD_H - 7}`} />
          </g>

          {/* Subtle connection lines from primary to alternate positions */}
          <g className="mini-pitch__links">
            {uniqueAlts.map((alt) => {
              const coords = toPitchCoords(alt.position);
              const tier = RANK_TIERS[alt.unlockRank];
              const isUnlocked = alt.unlockRank <= selectedRank;
              return (
                <line
                  key={`link-${alt.position}`}
                  x1={primaryCoords.cx}
                  y1={primaryCoords.cy}
                  x2={coords.cx}
                  y2={coords.cy}
                  stroke={tier.color}
                  strokeOpacity={isUnlocked ? 0.5 : 0.24}
                  strokeWidth={isUnlocked ? 1.5 : 1.1}
                  strokeDasharray={isUnlocked ? undefined : '3 3'}
                />
              );
            })}
          </g>

          {/* Alternate position markers */}
          {uniqueAlts.map((alt) => {
            const coords = toPitchCoords(alt.position);
            const tier = RANK_TIERS[alt.unlockRank];
            const isUnlocked = alt.unlockRank <= selectedRank;
            const isHighlighted = highlightedPositions.includes(alt.position);

            return (
              <g
                key={alt.position}
                className={`mini-pitch__marker ${
                  isUnlocked
                    ? 'mini-pitch__marker--unlocked'
                    : 'mini-pitch__marker--locked'
                } ${isHighlighted ? 'mini-pitch__marker--highlighted' : ''}`}
                transform={`translate(${coords.cx}, ${coords.cy})`}
              >
                <title>
                  {`${POSITION_META[alt.position].label} (${alt.position}) — ${
                    isUnlocked ? 'Unlocked' : 'Locked'
                  } • Requires ${tier.shortLabel}`}
                </title>

                {isHighlighted && (
                  <circle
                    r="21"
                    fill="none"
                    stroke="#f8fafc"
                    strokeOpacity="0.9"
                    strokeWidth="1.5"
                    strokeDasharray={isUnlocked ? undefined : '3 2'}
                  />
                )}

                {isUnlocked ? (
                  <circle
                    r="16"
                    fill={tier.color}
                    fillOpacity="0.26"
                    filter="url(#mp-glow)"
                  />
                ) : null}

                <circle
                  r="13.5"
                  fill={isUnlocked ? tier.color : 'rgba(11, 20, 18, 0.88)'}
                  fillOpacity={isUnlocked ? 0.92 : 0.9}
                  stroke={tier.color}
                  strokeWidth={isUnlocked ? 2 : 1.6}
                  strokeDasharray={isUnlocked ? undefined : '3.5 2.5'}
                />

                <text
                  y="3.5"
                  textAnchor="middle"
                  fontSize="8.6"
                  fontWeight="800"
                  letterSpacing="0.02em"
                  fill={isUnlocked ? '#05130f' : '#e2e8f0'}
                  fontFamily="var(--font-display, system-ui, sans-serif)"
                >
                  {alt.position}
                </text>

                {/* Tiny rank badge pill beneath the marker */}
                <g transform="translate(0, 18)">
                  <rect
                    x="-10"
                    y="-5"
                    width="20"
                    height="10"
                    rx="5"
                    fill="#071612"
                    stroke={tier.color}
                    strokeWidth="1"
                    strokeOpacity={isUnlocked ? 0.95 : 0.65}
                  />
                  <text
                    y="2.5"
                    textAnchor="middle"
                    fontSize="6.6"
                    fontWeight="700"
                    fill={tier.color}
                    fontFamily="var(--font-body, system-ui, sans-serif)"
                  >
                    R{alt.unlockRank}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Primary position marker */}
          <g
            className={`mini-pitch__marker mini-pitch__marker--primary ${
              primaryHighlighted ? 'mini-pitch__marker--highlighted' : ''
            }`}
            transform={`translate(${primaryCoords.cx}, ${primaryCoords.cy})`}
          >
            <title>
              {`${POSITION_META[primaryPosition].label} (${primaryPosition}) — Primary Position`}
            </title>

            <circle r="24" fill="url(#mp-primary-glow)" />

            {primaryHighlighted && (
              <circle
                r="22"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.92"
                strokeWidth="1.6"
              />
            )}

            <circle
              r="16.5"
              fill="#062219"
              stroke="var(--gold, #f59e0b)"
              strokeWidth="2.6"
              filter="url(#mp-glow)"
            />
            <circle r="12.5" fill="var(--gold, #f59e0b)" />
            <text
              y="3.8"
              textAnchor="middle"
              fontSize="9.8"
              fontWeight="900"
              letterSpacing="0.02em"
              fill="#091512"
              fontFamily="var(--font-display, system-ui, sans-serif)"
            >
              {primaryPosition}
            </text>
          </g>
        </svg>

        <span className="mini-pitch__direction" aria-hidden="true">
          ATT ▲
        </span>
      </div>

      <div className="mini-pitch__legend">
        <span className="mini-pitch__legend-item">
          <span className="mini-pitch__dot mini-pitch__dot--primary" />
          Primary
        </span>
        {unlockedCount > 0 && (
          <span className="mini-pitch__legend-item">
            <span className="mini-pitch__dot mini-pitch__dot--unlocked" />
            Unlocked ({unlockedCount})
          </span>
        )}
        {lockedCount > 0 && (
          <span className="mini-pitch__legend-item">
            <span className="mini-pitch__dot mini-pitch__dot--locked" />
            Locked ({lockedCount})
          </span>
        )}
        {uniqueAlts.length === 0 && (
          <span className="mini-pitch__legend-item mini-pitch__legend-item--muted">
            No alt positions
          </span>
        )}
      </div>
    </div>
  );
}

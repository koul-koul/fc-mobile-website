import { type CSSProperties, type MouseEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ChevronRight, Lock } from 'lucide-react';
import { CardArtwork } from './CardArtwork';
import { getEventMeta } from '../data/events';
import {
  CardMatchInfo,
  PlayerCard as PlayerCardData,
  Position,
  RANK_TIERS,
  RankLevel,
} from '../types/player';
import './PlayerCard.css';

interface PlayerCardProps {
  matchInfo: CardMatchInfo;
  activePositions: Position[];
  selectedRank: RankLevel;
  onSelect: (card: PlayerCardData) => void;
}

const OUTFIELD_STAT_LABELS = ['PAC', 'SHO', 'PAS', 'DRI', 'DEF', 'PHY'] as const;
const GK_STAT_LABELS = ['DIV', 'HAN', 'KIC', 'REF', 'SPE', 'POS'] as const;

function getStatTone(value: number): string {
  if (value >= 105) return 'player-card__stat-value--elite';
  if (value >= 95) return 'player-card__stat-value--high';
  if (value >= 85) return 'player-card__stat-value--good';
  return 'player-card__stat-value--mid';
}

export function PlayerCard({
  matchInfo,
  activePositions,
  selectedRank,
  onSelect,
}: PlayerCardProps) {
  const { card, matchedViaRankUpOnly, matchedAltPositions, matchedPrimaryPosition } =
    matchInfo;

  const eventMeta = getEventMeta(card.event);
  const rankTier = RANK_TIERS[selectedRank];
  const statLabels =
    card.primaryPosition === 'GK' ? GK_STAT_LABELS : OUTFIELD_STAT_LABELS;

  const statValues = [
    card.stats.pac,
    card.stats.sho,
    card.stats.pas,
    card.stats.dri,
    card.stats.def,
    card.stats.phy,
  ];

  const primaryIsFiltered =
    matchedPrimaryPosition && activePositions.includes(card.primaryPosition);

  const bannerRankTier =
    matchedAltPositions.length > 0
      ? RANK_TIERS[matchedAltPositions[0].unlockRank]
      : null;

  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 25, active: false });

  const handleMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 25, active: false });
  };

  const cardStyle = {
    '--card-gradient': eventMeta.gradient,
    '--card-border': eventMeta.borderColor,
    '--card-accent': eventMeta.accent,
    '--badge-bg': eventMeta.badgeBg,
    '--badge-text': eventMeta.textColor,
    '--rank-color': rankTier.color,
    '--match-rank-color': bannerRankTier?.color ?? eventMeta.accent,
    '--glare-x': `${tilt.gx}%`,
    '--glare-y': `${tilt.gy}%`,
  } as CSSProperties;

  return (
    <motion.button
      type="button"
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotateX: tilt.rx,
        rotateY: tilt.ry,
      }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{
        layout: { type: 'spring', stiffness: 320, damping: 28 },
        opacity: { duration: 0.22 },
        y: { type: 'spring', stiffness: 340, damping: 26 },
        scale: { type: 'spring', stiffness: 360, damping: 24 },
        rotateX: { type: 'spring', stiffness: 380, damping: 26 },
        rotateY: { type: 'spring', stiffness: 380, damping: 26 },
      }}
      whileTap={{ scale: 0.975 }}
      className={`player-card ${
        matchedViaRankUpOnly ? 'player-card--rank-match' : ''
      } ${tilt.active ? 'player-card--tilting' : ''}`}
      style={{ ...cardStyle, transformPerspective: 900 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(card)}
      aria-label={`Inspect ${card.name}, ${card.baseOvr} OVR ${card.primaryPosition}, ${card.event} ${card.year}${
        matchedViaRankUpOnly
          ? `, matched via rank-up position ${matchedAltPositions
              .map((a) => `${a.position} at R${a.unlockRank}`)
              .join(', ')}`
          : ''
      }`}
    >
      <div className="player-card__sheen" aria-hidden="true" />
      <div className="player-card__holo" aria-hidden="true" />
      <div className="player-card__inner">
        {/* Top Row: OVR + Position + Year | Event + Tier */}
        <div className="player-card__top">
          <div className="player-card__ovr-group">
            <div className="player-card__ovr-row">
              <span className="player-card__ovr">{card.baseOvr}</span>
              {selectedRank > 0 && (
                <span
                  className="player-card__rank-chip"
                  title={`At ${rankTier.shortLabel}: ${
                    card.baseOvr + rankTier.ovrBoost
                  } OVR`}
                >
                  +R{selectedRank}
                </span>
              )}
            </div>
            <div className="player-card__pos-year">
              <span
                className={`player-card__primary-pos ${
                  primaryIsFiltered ? 'player-card__primary-pos--active' : ''
                }`}
              >
                {card.primaryPosition}
              </span>
              <span className="player-card__year">{card.year}</span>
            </div>
          </div>

          <div className="player-card__badges">
            <span className="player-card__event-badge" title={eventMeta.name}>
              {eventMeta.shortLabel}
            </span>
            {card.cardTier && (
              <span className="player-card__tier-pill">{card.cardTier}</span>
            )}
          </div>
        </div>

        {/* Identity & Sculpted Event Card Art */}
        <CardArtwork card={card} selectedRank={selectedRank} size="card" />

        <div className="player-card__identity">
          <h3 className="player-card__name" title={card.name}>
            {card.shortName}
          </h3>
          <p className="player-card__subtitle">
            <span>{card.club}</span>
            <span className="player-card__sep" aria-hidden="true">
              •
            </span>
            <span>{card.nation}</span>
          </p>
        </div>

        {/* Rank-Up Match Highlight Banner */}
        {matchedViaRankUpOnly && matchedAltPositions.length > 0 && (
          <div className="player-card__match-banner">
            <Sparkles size={13} className="player-card__match-icon" aria-hidden="true" />
            <span className="player-card__match-text">
              <strong>Rank-Up Match:</strong>{' '}
              {matchedAltPositions
                .map(
                  (alt) =>
                    `${alt.position} (R${alt.unlockRank} ${RANK_TIERS[alt.unlockRank].name})`,
                )
                .join(', ')}
            </span>
          </div>
        )}

        {/* 6-Stat Grid */}
        <div className="player-card__stats" aria-label="Base attributes">
          {statLabels.map((label, idx) => (
            <div key={label} className="player-card__stat">
              <span className="player-card__stat-label">{label}</span>
              <span
                className={`player-card__stat-value ${getStatTone(statValues[idx])}`}
              >
                {statValues[idx]}
              </span>
            </div>
          ))}
        </div>

        {/* Footer: Alternate Positions */}
        <div className="player-card__footer">
          <div className="player-card__alts">
            {card.alternatePositions.length > 0 ? (
              card.alternatePositions.map((alt) => {
                const altTier = RANK_TIERS[alt.unlockRank];
                const isActiveMatch =
                  activePositions.includes(alt.position) ||
                  matchedAltPositions.some((m) => m.position === alt.position);
                const isLockedAtSelected =
                  selectedRank > 0 && alt.unlockRank > selectedRank;

                return (
                  <span
                    key={alt.position}
                    className={`player-card__alt-pill ${
                      isActiveMatch ? 'player-card__alt-pill--match' : ''
                    } ${
                      isLockedAtSelected ? 'player-card__alt-pill--locked' : ''
                    }`}
                    style={{ '--alt-color': altTier.color } as CSSProperties}
                    title={`${alt.position} — Unlocks at ${altTier.shortLabel}${
                      alt.ovrPenaltyAtUnlock !== undefined
                        ? ` (-${alt.ovrPenaltyAtUnlock} OVR at unlock)`
                        : ''
                    }`}
                  >
                    <span className="player-card__alt-dot" aria-hidden="true" />
                    <span className="player-card__alt-pos">{alt.position}</span>
                    <span className="player-card__alt-rank">
                      {isLockedAtSelected && (
                        <Lock size={9} aria-hidden="true" />
                      )}
                      R{alt.unlockRank}
                    </span>
                  </span>
                );
              })
            ) : (
              <span className="player-card__no-alts">No alternate positions</span>
            )}
          </div>
          <span className="player-card__cta" aria-hidden="true">
            <ChevronRight size={15} />
          </span>
        </div>
      </div>
    </motion.button>
  );
}

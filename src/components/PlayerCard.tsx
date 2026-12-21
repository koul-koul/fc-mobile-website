import { type CSSProperties, type MouseEvent, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Lock,
  Crown,
  Flame,
  Zap,
  Target,
  Shield,
  Feather,
  Compass,
  Hand,
  ArrowUpRight,
  Award,
  Wand2,
  Share2,
} from 'lucide-react';
import { CardArtwork } from './CardArtwork';
import { getEventMeta } from '../data/events';
import {
  CardMatchInfo,
  PlayerCard as PlayerCardData,
  PlayerTrait,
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

const NATION_FLAGS: Record<string, string> = {
  Argentina: '🇦🇷',
  France: '🇫🇷',
  Portugal: '🇵🇹',
  Brazil: '🇧🇷',
  England: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  Spain: '🇪🇸',
  Norway: '🇳🇴',
  Netherlands: '🇳🇱',
  Italy: '🇮🇹',
  Germany: '🇩🇪',
  Belgium: '🇧🇪',
  Egypt: '🇪🇬',
  Uruguay: '🇺🇾',
  Croatia: '🇭🇷',
  Cameroon: 'CM',
  Serbia: '🇷🇸',
  Turkey: '🇹🇷',
  Denmark: '🇩🇰',
  Sweden: '🇸🇪',
  'South Korea': '🇰🇷',
  'Ivory Coast': '🇨🇮',
  Morocco: '🇲🇦',
  'Northern Ireland': '🇬🇧',
  Poland: '🇵🇱',
  Georgia: '🇬🇪',
  Slovenia: '🇸🇮',
  Hungary: '🇭🇺',
  Bulgaria: '🇧🇬',
  'Czech Republic': '🇨🇿',
};

function getNationFlag(nation: string): string {
  const flag = NATION_FLAGS[nation];
  if (flag === 'CM') return '🇨🇲';
  return flag ?? '🌍';
}

function getTraitIcon(icon: PlayerTrait['icon']) {
  switch (icon) {
    case 'finesse':
      return <Target size={12} aria-hidden="true" />;
    case 'trickster':
      return <Wand2 size={12} aria-hidden="true" />;
    case 'tikitaka':
      return <Share2 size={12} aria-hidden="true" />;
    case 'power':
      return <Flame size={12} aria-hidden="true" />;
    case 'flair':
      return <Feather size={12} aria-hidden="true" />;
    case 'speed':
      return <Zap size={12} aria-hidden="true" />;
    case 'pass':
      return <Compass size={12} aria-hidden="true" />;
    case 'aerial':
      return <ArrowUpRight size={12} aria-hidden="true" />;
    case 'shield':
      return <Shield size={12} aria-hidden="true" />;
    case 'playmaker':
      return <Award size={12} aria-hidden="true" />;
    case 'glove':
      return <Hand size={12} aria-hidden="true" />;
  }
}

function deriveFallbackTraits(card: PlayerCardData): PlayerTrait[] {
  if (card.primaryPosition === 'GK') {
    return [
      { name: 'Long Thrower', tier: 'gold', icon: 'glove' },
      { name: '1v1 Reflexes', tier: 'silver', icon: 'shield' },
    ];
  }
  if (['CB', 'LB', 'RB', 'LWB', 'RWB'].includes(card.primaryPosition)) {
    return [
      { name: 'Anticipate', tier: 'gold', icon: 'shield' },
      { name: 'Aerial', tier: 'silver', icon: 'aerial' },
    ];
  }
  if (['CDM', 'CM', 'CAM'].includes(card.primaryPosition)) {
    return [
      { name: 'Tiki Taka', tier: 'gold', icon: 'tikitaka' },
      { name: 'Playmaker', tier: 'silver', icon: 'playmaker' },
    ];
  }
  return [
    { name: 'Finesse Shot', tier: 'gold', icon: 'finesse' },
    { name: 'Trickster', tier: 'silver', icon: 'trickster' },
  ];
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
  const isIconCard = Boolean(
    card.isIcon ||
      card.cardTier?.toLowerCase().includes('icon') ||
      card.event === 'Icons' ||
      card.event === 'Hall of Legends' ||
      card.event === 'Glorious Eras' ||
      card.event === 'Capped Legends',
  );

  // Order traits strictly: Golden FIRST, Silver NEXT
  const rawTraits =
    card.traits && card.traits.length > 0 ? card.traits : deriveFallbackTraits(card);
  const orderedTraits = [
    ...rawTraits.filter((t) => t.tier === 'gold'),
    ...rawTraits.filter((t) => t.tier === 'silver'),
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

  const styleVars = {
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
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{
        layout: { type: 'spring', stiffness: 320, damping: 28 },
        opacity: { duration: 0.22 },
        y: { type: 'spring', stiffness: 340, damping: 26 },
        scale: { type: 'spring', stiffness: 360, damping: 24 },
      }}
      className={`fc-card-slot ${matchedViaRankUpOnly ? 'fc-card-slot--rank-match' : ''}`}
      style={styleVars}
    >
      {/* OUTSIDE top-left Trait rail: Golden traits FIRST, Silver traits NEXT */}
      {orderedTraits.length > 0 && (
        <div className="fc-trait-rail" aria-label="Player traits">
          {orderedTraits.map((trait) => (
            <span
              key={`${trait.tier}-${trait.name}`}
              className={`fc-trait-badge fc-trait-badge--${trait.tier}`}
              title={`${trait.tier === 'gold' ? 'Golden' : 'Silver'} Trait: ${trait.name}`}
            >
              {getTraitIcon(trait.icon)}
            </span>
          ))}
        </div>
      )}

      {/* Main sculpted player card */}
      <motion.button
        type="button"
        animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{
          rotateX: { type: 'spring', stiffness: 380, damping: 26 },
          rotateY: { type: 'spring', stiffness: 380, damping: 26 },
        }}
        whileTap={{ scale: 0.975 }}
        className={`player-card ${matchedViaRankUpOnly ? 'player-card--rank-match' : ''} ${
          tilt.active ? 'player-card--tilting' : ''
        }`}
        style={{ transformPerspective: 900 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => onSelect(card)}
        aria-label={`Inspect ${card.name}, ${card.baseOvr} OVR ${card.primaryPosition}, ${card.event} ${card.year}${
          isIconCard ? ', Icon card' : ''
        }${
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
          {/* Top row inside card: OVR strictly in top-left corner, Event badge top-right */}
          <div className="player-card__top">
            <div className="player-card__ovr-group">
              <div className="player-card__ovr-row">
                <span className="player-card__ovr">{card.baseOvr}</span>
                {selectedRank > 0 && (
                  <span
                    className="player-card__rank-chip"
                    title={`At ${rankTier.shortLabel}: ${card.baseOvr + rankTier.ovrBoost} OVR`}
                  >
                    +R{selectedRank}
                  </span>
                )}
              </div>
              <span className="player-card__year">{card.year}</span>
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

          {/* Card Artwork Stage */}
          <CardArtwork card={card} selectedRank={selectedRank} size="card" />

          {/* Bottom of card: Name -> Country Flag + Icon Crown beside it */}
          <div className="player-card__bottom-meta">
            <h3 className="player-card__name" title={card.name}>
              {card.shortName}
            </h3>

            <div className="player-card__flag-icon-row">
              <span className="player-card__flag-chip" title={card.nation}>
                <span role="img" aria-label={card.nation}>
                  {getNationFlag(card.nation)}
                </span>
                <span className="player-card__nation-name">{card.nation}</span>
              </span>

              {isIconCard ? (
                <span
                  className="player-card__icon-crown"
                  title="Icon Card"
                  aria-label="Icon card"
                >
                  <Crown size={12} aria-hidden="true" />
                  <span>ICON</span>
                </span>
              ) : (
                <span className="player-card__regular-tag" title="Standard / Event card">
                  {card.cardTier || 'Card'}
                </span>
              )}
            </div>
          </div>

          {/* Rank-Up Match Highlight Banner when matched via secondary position */}
          {matchedViaRankUpOnly && matchedAltPositions.length > 0 && (
            <div className="player-card__match-banner">
              <Sparkles size={12} className="player-card__match-icon" aria-hidden="true" />
              <span className="player-card__match-text">
                <strong>Rank-Up:</strong>{' '}
                {matchedAltPositions
                  .map((alt) => `${alt.position} (R${alt.unlockRank})`)
                  .join(', ')}
              </span>
            </div>
          )}
        </div>
      </motion.button>

      {/* BELOW the card: Every position the player plays (primary + rank-up alts) */}
      <div className="fc-card-positions" aria-label="Playable positions">
        <span
          className={`fc-pos-pill fc-pos-pill--primary ${
            primaryIsFiltered ? 'fc-pos-pill--active' : ''
          }`}
          title={`Primary position: ${card.primaryPosition}`}
        >
          {card.primaryPosition}
        </span>

        {card.alternatePositions.map((alt) => {
          const altTier = RANK_TIERS[alt.unlockRank];
          const isActiveMatch =
            activePositions.includes(alt.position) ||
            matchedAltPositions.some((m) => m.position === alt.position);
          const isLockedAtSelected =
            selectedRank > 0 && alt.unlockRank > selectedRank;

          return (
            <span
              key={alt.position}
              className={`fc-pos-pill fc-pos-pill--alt ${
                isActiveMatch ? 'fc-pos-pill--match' : ''
              } ${isLockedAtSelected ? 'fc-pos-pill--locked' : ''}`}
              style={{ '--alt-color': altTier.color } as CSSProperties}
              title={`${alt.position} — Unlocks at ${altTier.shortLabel}${
                alt.ovrPenaltyAtUnlock !== undefined
                  ? ` (-${alt.ovrPenaltyAtUnlock} OVR)`
                  : ''
              }`}
            >
              <span className="fc-pos-pill__dot" aria-hidden="true" />
              <span>{alt.position}</span>
              <span className="fc-pos-pill__rank">
                {isLockedAtSelected && <Lock size={8} aria-hidden="true" />}R
                {alt.unlockRank}
              </span>
            </span>
          );
        })}
      </div>
    </motion.div>
  );
}

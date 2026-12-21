import { type CSSProperties, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Info,
  Lock,
  ShieldCheck,
  Star,
  Unlock,
  X,
} from 'lucide-react';
import { getEventMeta } from '../data/events';
import { POSITION_META } from '../data/positions';
import {
  PlayerCard,
  Position,
  RANK_TIERS,
  RankLevel,
} from '../types/player';
import { CardArtwork } from './CardArtwork';
import { MiniPitch } from './MiniPitch';
import './CardDetailModal.css';

interface CardDetailModalProps {
  card: PlayerCard | null;
  initialRank: RankLevel;
  activePositions: Position[];
  onClose: () => void;
}

const RANK_LEVELS: RankLevel[] = [0, 1, 2, 3, 4, 5];

const OUTFIELD_STATS = [
  { key: 'pac', label: 'Pace', short: 'PAC' },
  { key: 'sho', label: 'Shooting', short: 'SHO' },
  { key: 'pas', label: 'Passing', short: 'PAS' },
  { key: 'dri', label: 'Dribbling', short: 'DRI' },
  { key: 'def', label: 'Defending', short: 'DEF' },
  { key: 'phy', label: 'Physical', short: 'PHY' },
] as const;

const GK_STATS = [
  { key: 'pac', label: 'Diving', short: 'DIV' },
  { key: 'sho', label: 'Handling', short: 'HAN' },
  { key: 'pas', label: 'Kicking', short: 'KIC' },
  { key: 'dri', label: 'Reflexes', short: 'REF' },
  { key: 'def', label: 'Speed', short: 'SPE' },
  { key: 'phy', label: 'Positioning', short: 'POS' },
] as const;

function StarRating({ value, label }: { value: number; label: string }) {
  return (
    <div className="detail-modal__rating" aria-label={`${label}: ${value} out of 5 stars`}>
      <span className="detail-modal__rating-label">{label}</span>
      <div className="detail-modal__stars">
        {[1, 2, 3, 4, 5].map((idx) => (
          <Star
            key={idx}
            size={14}
            className={
              idx <= value
                ? 'detail-modal__star detail-modal__star--filled'
                : 'detail-modal__star'
            }
            fill={idx <= value ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        ))}
        <span className="detail-modal__rating-num">{value}/5</span>
      </div>
    </div>
  );
}

export function CardDetailModal({
  card,
  initialRank,
  activePositions,
  onClose,
}: CardDetailModalProps) {
  const [selectedRank, setSelectedRank] = useState<RankLevel>(initialRank);

  useEffect(() => {
    setSelectedRank(initialRank);
  }, [card?.id, initialRank]);

  useEffect(() => {
    if (!card) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [card, onClose]);

  const eventMeta = card ? getEventMeta(card.event) : null;
  const rankTier = RANK_TIERS[selectedRank];
  const liveOvr = card ? card.baseOvr + rankTier.ovrBoost : 0;
  const statDefs = card?.primaryPosition === 'GK' ? GK_STATS : OUTFIELD_STATS;
  const maxStatBar = card ? Math.max(120, ...Object.values(card.stats)) : 120;
  const penaltyAtSelected =
    selectedRank === 5 ? 0 : Math.max(0, rankTier.altPositionPenalty);

  const headerStyle = eventMeta
    ? ({
        '--modal-gradient': eventMeta.gradient,
        '--modal-border': eventMeta.borderColor,
        '--modal-accent': eventMeta.accent,
        '--badge-bg': eventMeta.badgeBg,
        '--badge-text': eventMeta.textColor,
        '--active-rank-color': rankTier.color,
      } as CSSProperties)
    : undefined;

  return (
    <AnimatePresence>
      {card && eventMeta && (
        <motion.div
          key="card-detail-backdrop"
          className="detail-modal__backdrop"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            key={card.id}
            className="detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="card-detail-title"
            style={headerStyle}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          >
        {/* Header */}
        <header className="detail-modal__header">
          <div className="detail-modal__header-overlay" aria-hidden="true" />
          <div className="detail-modal__header-content">
            <div className="detail-modal__hero-left">
              <CardArtwork card={card} selectedRank={selectedRank} size="modal" />
              <div className="detail-modal__ovr-badge">
                <motion.span
                  key={liveOvr}
                  className="detail-modal__ovr-value"
                  initial={{ scale: 0.78, opacity: 0.4 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                >
                  {liveOvr}
                </motion.span>
                <span className="detail-modal__ovr-pos">
                  {card.primaryPosition}
                </span>
              </div>

              <div className="detail-modal__title-block">
                <div className="detail-modal__pills">
                  <span className="detail-modal__event-badge">
                    {eventMeta.name}
                  </span>
                  {card.cardTier && (
                    <span className="detail-modal__tier-pill">
                      {card.cardTier}
                    </span>
                  )}
                  <span
                    className={`detail-modal__data-pill ${
                      card.isVerifiedData
                        ? 'detail-modal__data-pill--verified'
                        : 'detail-modal__data-pill--sample'
                    }`}
                  >
                    {card.isVerifiedData ? (
                      <>
                        <ShieldCheck size={12} aria-hidden="true" />
                        Verified data
                      </>
                    ) : (
                      <>
                        <Info size={12} aria-hidden="true" />
                        Representative starter data
                      </>
                    )}
                  </span>
                </div>

                <h2 id="card-detail-title" className="detail-modal__name">
                  {card.name}
                </h2>
                <p className="detail-modal__meta-line">
                  {card.club} • {card.league} • {card.nation} •{' '}
                  {selectedRank === 0
                    ? `Base OVR ${card.baseOvr}`
                    : `Base ${card.baseOvr} (+${rankTier.ovrBoost} at ${rankTier.shortLabel})`}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="detail-modal__close"
              onClick={onClose}
              aria-label="Close card details"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="detail-modal__scroll">
          {/* Interactive Rank-Up Simulator Strip */}
          <section
            className="detail-modal__simulator"
            aria-label="Rank-Up Simulator"
          >
            <div className="detail-modal__simulator-head">
              <span className="detail-modal__section-title">
                Rank-Up Simulator
              </span>
              <span className="detail-modal__simulator-summary">
                Live OVR: <strong>{liveOvr}</strong> ({rankTier.shortLabel}) •
                Alt-Pos Penalty:{' '}
                <strong>
                  {penaltyAtSelected === 0 ? 'None (0)' : `-${penaltyAtSelected}`}
                </strong>
              </span>
            </div>

            <div className="detail-modal__rank-strip" role="radiogroup" aria-label="Select rank level">
              {RANK_LEVELS.map((level) => {
                const tier = RANK_TIERS[level];
                const isSelected = selectedRank === level;
                return (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`detail-modal__rank-btn ${
                      isSelected ? 'detail-modal__rank-btn--active' : ''
                    }`}
                    style={{ '--tier-color': tier.color } as CSSProperties}
                    onClick={() => setSelectedRank(level)}
                  >
                    <span className="detail-modal__rank-dot" aria-hidden="true" />
                    <span className="detail-modal__rank-label">
                      {tier.shortLabel}
                    </span>
                    <span className="detail-modal__rank-boost">
                      {card.baseOvr + tier.ovrBoost} OVR
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Two-column body */}
          <div className="detail-modal__body">
            {/* Left column: Pitch + Alt Positions */}
            <div className="detail-modal__col">
              <section className="detail-modal__panel">
                <div className="detail-modal__panel-head">
                  <h3 className="detail-modal__section-title">Position Map</h3>
                  <span className="detail-modal__panel-sub">
                    Synced to {rankTier.shortLabel}
                  </span>
                </div>
                <MiniPitch
                  primaryPosition={card.primaryPosition}
                  alternatePositions={card.alternatePositions}
                  selectedRank={selectedRank}
                  highlightedPositions={activePositions}
                />
              </section>

              <section className="detail-modal__panel">
                <div className="detail-modal__panel-head">
                  <h3 className="detail-modal__section-title">
                    Alternate Positions ({card.alternatePositions.length})
                  </h3>
                  <span className="detail-modal__panel-sub">
                    Estimated OVR at {rankTier.shortLabel}
                  </span>
                </div>

                {card.alternatePositions.length > 0 ? (
                  <div className="detail-modal__alt-list">
                    {card.alternatePositions.map((alt) => {
                      const reqTier = RANK_TIERS[alt.unlockRank];
                      const isUnlocked = selectedRank >= alt.unlockRank;
                      const isFiltered = activePositions.includes(alt.position);
                      const adjustedOvr = liveOvr - penaltyAtSelected;

                      return (
                        <div
                          key={alt.position}
                          className={`detail-modal__alt-row ${
                            isUnlocked
                              ? 'detail-modal__alt-row--unlocked'
                              : 'detail-modal__alt-row--locked'
                          } ${
                            isFiltered ? 'detail-modal__alt-row--filtered' : ''
                          }`}
                          style={{ '--tier-color': reqTier.color } as CSSProperties}
                        >
                          <div className="detail-modal__alt-left">
                            <span className="detail-modal__alt-pos-badge">
                              {alt.position}
                            </span>
                            <div className="detail-modal__alt-info">
                              <span className="detail-modal__alt-name">
                                {POSITION_META[alt.position].label}
                                {isFiltered && (
                                  <span className="detail-modal__filter-tag">
                                    Filtered
                                  </span>
                                )}
                              </span>
                              <span className="detail-modal__alt-req">
                                Needs <strong>{reqTier.shortLabel}</strong>
                                {alt.ovrPenaltyAtUnlock !== undefined
                                  ? ` • Unlock penalty -${alt.ovrPenaltyAtUnlock}`
                                  : ''}
                              </span>
                            </div>
                          </div>

                          <div className="detail-modal__alt-right">
                            <span
                              className={`detail-modal__status-chip ${
                                isUnlocked
                                  ? 'detail-modal__status-chip--unlocked'
                                  : 'detail-modal__status-chip--locked'
                              }`}
                            >
                              {isUnlocked ? (
                                <>
                                  <Unlock size={11} aria-hidden="true" />
                                  Unlocked
                                </>
                              ) : (
                                <>
                                  <Lock size={11} aria-hidden="true" />
                                  Locked
                                </>
                              )}
                            </span>
                            <span className="detail-modal__alt-ovr">
                              {adjustedOvr} OVR{' '}
                              <small>
                                {penaltyAtSelected === 0
                                  ? '(No pen.)'
                                  : `(-${penaltyAtSelected})`}
                              </small>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="detail-modal__empty">
                    This card has no rank-up alternate positions recorded.
                  </p>
                )}
              </section>
            </div>

            {/* Right column: Stats + Ratings + Meta */}
            <div className="detail-modal__col">
              <section className="detail-modal__panel">
                <div className="detail-modal__panel-head">
                  <h3 className="detail-modal__section-title">
                    Base Attributes
                  </h3>
                  <span className="detail-modal__panel-sub">
                    {card.primaryPosition === 'GK' ? 'Goalkeeper stats' : 'Outfield stats'}
                  </span>
                </div>

                <div className="detail-modal__stat-bars">
                  {statDefs.map(({ key, label, short }) => {
                    const value = card.stats[key];
                    const widthPct = Math.min(100, Math.round((value / maxStatBar) * 100));
                    const tone =
                      value >= 105
                        ? 'gold'
                        : value >= 95
                        ? 'emerald'
                        : value >= 85
                        ? 'blue'
                        : 'muted';

                    return (
                      <div key={key} className="detail-modal__stat-row">
                        <span className="detail-modal__stat-short">{short}</span>
                        <span className="detail-modal__stat-label">{label}</span>
                        <div className="detail-modal__bar-track">
                          <motion.div
                            className={`detail-modal__bar-fill detail-modal__bar-fill--${tone}`}
                            initial={{ width: '0%' }}
                            animate={{ width: `${widthPct}%` }}
                            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                        <span className="detail-modal__stat-num">{value}</span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="detail-modal__panel">
                <h3 className="detail-modal__section-title">
                  Skill &amp; Weak Foot
                </h3>
                <div className="detail-modal__ratings">
                  <StarRating value={card.weakFoot} label="Weak Foot" />
                  <StarRating value={card.skillMoves} label="Skill Moves" />
                </div>
              </section>

              <section className="detail-modal__panel">
                <h3 className="detail-modal__section-title">Card Details</h3>
                <dl className="detail-modal__meta-grid">
                  <div>
                    <dt>Club</dt>
                    <dd>{card.club}</dd>
                  </div>
                  <div>
                    <dt>League</dt>
                    <dd>{card.league}</dd>
                  </div>
                  <div>
                    <dt>Nation</dt>
                    <dd>{card.nation}</dd>
                  </div>
                  <div>
                    <dt>Season</dt>
                    <dd>{card.season}</dd>
                  </div>
                  <div>
                    <dt>Release Year</dt>
                    <dd>{card.year}</dd>
                  </div>
                  <div>
                    <dt>Event</dt>
                    <dd>{card.event}</dd>
                  </div>
                  <div>
                    <dt>Primary Position</dt>
                    <dd>
                      {card.primaryPosition} — {POSITION_META[card.primaryPosition].label}
                    </dd>
                  </div>
                  <div>
                    <dt>Data Status</dt>
                    <dd className="detail-modal__meta-status">
                      <CheckCircle2 size={13} aria-hidden="true" />
                      {card.isVerifiedData
                        ? 'Verified'
                        : 'Representative starter'}
                    </dd>
                  </div>
                </dl>

                {card.notes && (
                  <p className="detail-modal__note">
                    <strong>Note:</strong> {card.notes}
                  </p>
                )}

                {card.aliases && card.aliases.length > 0 && (
                  <div className="detail-modal__aliases">
                    <span className="detail-modal__aliases-label">
                      Search aliases:
                    </span>
                    <div className="detail-modal__alias-list">
                      {card.aliases.map((alias) => (
                        <span key={alias} className="detail-modal__alias-chip">
                          {alias}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

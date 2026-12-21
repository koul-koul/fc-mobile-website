import { useState, type CSSProperties } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Filter,
  Shield,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { POSITION_GROUPS, POSITION_META } from '../data/positions';
import { RANK_TIERS } from '../types/player';
import type { FilterState, Position, RankLevel } from '../types/player';
import type { getFilterOptions } from '../utils/filterCards';
import './FilterBar.css';

export interface FilterBarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  options: ReturnType<typeof getFilterOptions>;
  onClearAll: () => void;
}

const GROUP_ORDER: Array<'ATT' | 'MID' | 'DEF' | 'GK'> = [
  'ATT',
  'MID',
  'DEF',
  'GK',
];

const RANK_LEVELS: Array<Exclude<RankLevel, 0>> = [1, 2, 3, 4, 5];

const COLLAPSED_EVENT_LIMIT = 10;

export function FilterBar({
  filters,
  onChange,
  options,
  onClearAll,
}: FilterBarProps) {
  const [eventsExpanded, setEventsExpanded] = useState(false);

  const posCountMap = new Map(
    options.positions.map((item) => [item.position, item])
  );

  const activeFilterCount =
    filters.positions.length + filters.events.length + filters.years.length;

  const hasCollapsibleEvents = options.events.length > COLLAPSED_EVENT_LIMIT;
  const visibleEvents =
    eventsExpanded || !hasCollapsibleEvents
      ? options.events
      : options.events.slice(0, COLLAPSED_EVENT_LIMIT);

  const togglePosition = (position: Position) => {
    const exists = filters.positions.includes(position);
    const nextPositions = exists
      ? filters.positions.filter((p) => p !== position)
      : [...filters.positions, position];
    onChange({ ...filters, positions: nextPositions });
  };

  const toggleEvent = (eventName: string) => {
    const exists = filters.events.includes(eventName);
    const nextEvents = exists
      ? filters.events.filter((e) => e !== eventName)
      : [...filters.events, eventName];
    onChange({ ...filters, events: nextEvents });
  };

  const toggleYear = (year: number) => {
    const exists = filters.years.includes(year);
    const nextYears = exists
      ? filters.years.filter((y) => y !== year)
      : [...filters.years, year];
    onChange({ ...filters, years: nextYears });
  };

  const toggleRankUp = () => {
    onChange({
      ...filters,
      includeRankUpPositions: !filters.includeRankUpPositions,
    });
  };

  const selectMaxRank = (rank: Exclude<RankLevel, 0>) => {
    onChange({
      ...filters,
      includeRankUpPositions: true,
      maxRankLevel: rank,
    });
  };

  const activeRankInfo = RANK_TIERS[filters.maxRankLevel];

  return (
    <div className="fb-panel" role="region" aria-label="Card filters">
      <div className="fb-header">
        <div className="fb-title-group">
          <Filter size={16} className="fb-title-icon" aria-hidden="true" />
          <h2 className="fb-title">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="fb-active-badge">{activeFilterCount}</span>
          )}
        </div>

        {(activeFilterCount > 0 ||
          !filters.includeRankUpPositions ||
          filters.maxRankLevel !== 5) && (
          <button type="button" className="fb-clear-btn" onClick={onClearAll}>
            <X size={13} aria-hidden="true" />
            <span>Clear all</span>
          </button>
        )}
      </div>

      {/* Rank-Up Positions control card */}
      <div
        className={`fb-rankup-card ${filters.includeRankUpPositions ? 'is-enabled' : ''}`}
      >
        <div className="fb-rankup-top">
          <div className="fb-rankup-copy">
            <div className="fb-rankup-title-row">
              <Sparkles size={15} className="fb-rankup-icon" aria-hidden="true" />
              <span className="fb-rankup-title">
                Include Rank-Up Alternate Positions
              </span>
            </div>
            <p className="fb-rankup-desc">
              {filters.includeRankUpPositions
                ? `Matching secondary positions unlocked up to ${activeRankInfo.shortLabel} (OVR penalty: -${activeRankInfo.altPositionPenalty}).`
                : 'Showing primary position matches only.'}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={filters.includeRankUpPositions}
            aria-label="Include Rank-Up Alternate Positions"
            className={`fb-switch ${filters.includeRankUpPositions ? 'is-on' : ''}`}
            onClick={toggleRankUp}
          >
            <span className="fb-switch-thumb" />
          </button>
        </div>

        <div className="fb-rank-selector" role="group" aria-label="Maximum rank tier for alternate positions">
          {RANK_LEVELS.map((level) => {
            const tier = RANK_TIERS[level];
            const isSelected =
              filters.includeRankUpPositions && filters.maxRankLevel === level;
            const isWithinRange =
              filters.includeRankUpPositions && level <= filters.maxRankLevel;

            return (
              <button
                key={level}
                type="button"
                className={`fb-rank-btn ${isSelected ? 'is-selected' : ''} ${isWithinRange ? 'is-in-range' : ''}`}
                style={{ '--tier-color': tier.color } as CSSProperties}
                onClick={() => selectMaxRank(level)}
                aria-pressed={isSelected}
                title={`Include alt positions unlocked at or before ${tier.shortLabel} (+${tier.ovrBoost} OVR boost)`}
              >
                <span className="fb-rank-dot" aria-hidden="true" />
                <span className="fb-rank-label">{tier.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Positions */}
      <div className="fb-section">
        <div className="fb-section-header">
          <span className="fb-section-label">
            <Shield size={14} aria-hidden="true" />
            <span>Positions</span>
          </span>
          {filters.positions.length > 0 && (
            <button
              type="button"
              className="fb-section-clear"
              onClick={() => onChange({ ...filters, positions: [] })}
            >
              Clear ({filters.positions.length})
            </button>
          )}
        </div>

        <div className="fb-pos-groups">
          {GROUP_ORDER.map((group) => (
            <div key={group} className="fb-pos-group">
              <span className={`fb-group-tag is-${group.toLowerCase()}`}>
                {group}
              </span>
              <div className="fb-pill-row">
                {POSITION_GROUPS[group].map((pos) => {
                  const counts = posCountMap.get(pos);
                  const primaryCount = counts?.primaryCount ?? 0;
                  const altCount = counts?.altCount ?? 0;
                  const isActive = filters.positions.includes(pos);
                  const meta = POSITION_META[pos];

                  return (
                    <button
                      key={pos}
                      type="button"
                      className={`fb-pos-pill ${isActive ? 'is-active' : ''}`}
                      onClick={() => togglePosition(pos)}
                      aria-pressed={isActive}
                      title={`${meta.label}: ${primaryCount} primary, ${altCount} rank-up alternate`}
                    >
                      <span className="fb-pos-code">{pos}</span>
                      <span className="fb-pos-counts">
                        <span className="fb-count-primary">{primaryCount}</span>
                        {altCount > 0 && (
                          <span className="fb-count-alt">+{altCount}</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Events / Programs */}
      <div className="fb-section">
        <div className="fb-section-header">
          <span className="fb-section-label">
            <Trophy size={14} aria-hidden="true" />
            <span>Event / Program</span>
          </span>
          {filters.events.length > 0 && (
            <button
              type="button"
              className="fb-section-clear"
              onClick={() => onChange({ ...filters, events: [] })}
            >
              Clear ({filters.events.length})
            </button>
          )}
        </div>

        <div className="fb-chip-wrap">
          {visibleEvents.map((ev) => {
            const isActive = filters.events.includes(ev.name);
            return (
              <button
                key={ev.name}
                type="button"
                className={`fb-chip ${isActive ? 'is-active' : ''}`}
                onClick={() => toggleEvent(ev.name)}
                aria-pressed={isActive}
              >
                <span>{ev.name}</span>
                <span className="fb-chip-count">{ev.count}</span>
              </button>
            );
          })}
        </div>

        {hasCollapsibleEvents && (
          <button
            type="button"
            className="fb-expand-btn"
            onClick={() => setEventsExpanded((prev) => !prev)}
          >
            {eventsExpanded ? (
              <>
                <ChevronUp size={14} aria-hidden="true" />
                <span>Show fewer events</span>
              </>
            ) : (
              <>
                <ChevronDown size={14} aria-hidden="true" />
                <span>
                  Show all {options.events.length} events (
                  {options.events.length - COLLAPSED_EVENT_LIMIT} more)
                </span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Release Years */}
      <div className="fb-section">
        <div className="fb-section-header">
          <span className="fb-section-label">
            <Calendar size={14} aria-hidden="true" />
            <span>Release Year</span>
          </span>
          {filters.years.length > 0 && (
            <button
              type="button"
              className="fb-section-clear"
              onClick={() => onChange({ ...filters, years: [] })}
            >
              Clear ({filters.years.length})
            </button>
          )}
        </div>

        <div className="fb-chip-wrap">
          {options.years.map((item) => {
            const isActive = filters.years.includes(item.year);
            return (
              <button
                key={item.year}
                type="button"
                className={`fb-chip fb-year-pill ${isActive ? 'is-active' : ''}`}
                onClick={() => toggleYear(item.year)}
                aria-pressed={isActive}
              >
                <span>{item.year}</span>
                <span className="fb-chip-count">{item.count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

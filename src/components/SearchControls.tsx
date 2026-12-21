import {
  ArrowUpDown,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { SortOption } from '../types/player';
import './SearchControls.css';

export interface SearchControlsProps {
  query: string;
  onQueryChange: (query: string) => void;
  popularPlayers: string[];
  totalShown: number;
  rankUpMatchCount: number;
  activePositionCount: number;
  sortBy: SortOption;
  onSortChange: (sortBy: SortOption) => void;
  groupByPlayer: boolean;
  onGroupToggle: () => void;
  onOpenImport: () => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const SORT_LABELS: Record<SortOption, string> = {
  'ovr-desc': 'OVR: High → Low',
  'ovr-asc': 'OVR: Low → High',
  'year-desc': 'Year: Newest First',
  'year-asc': 'Year: Oldest First',
  'name-asc': 'Name: A → Z',
};

export function SearchControls({
  query,
  onQueryChange,
  popularPlayers,
  totalShown,
  rankUpMatchCount,
  activePositionCount,
  sortBy,
  onSortChange,
  groupByPlayer,
  onGroupToggle,
  onOpenImport,
  onResetFilters,
  hasActiveFilters,
}: SearchControlsProps) {
  const normalizedQuery = query.trim().toLowerCase();

  return (
    <section className="sc-panel" aria-label="Search and view controls">
      <div className="sc-search-row">
        <div className="sc-input-wrap">
          <Search className="sc-search-icon" size={19} aria-hidden="true" />
          <input
            type="text"
            className="sc-input"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search player, club, nation, event, tier (e.g. Mbappé, UTOTY, Real Madrid)..."
            aria-label="Search FC Mobile player cards"
          />
          {query && (
            <button
              type="button"
              className="sc-clear-btn"
              onClick={() => onQueryChange('')}
              aria-label="Clear search query"
              title="Clear search"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          className="sc-import-btn"
          onClick={onOpenImport}
        >
          <Upload size={15} aria-hidden="true" />
          <span>Import Data</span>
        </button>
      </div>

      {popularPlayers.length > 0 && (
        <div className="sc-quick-picks" aria-label="Popular players">
          <span className="sc-quick-label">Quick pick:</span>
          <div className="sc-chip-list">
            {popularPlayers.map((player) => {
              const isActive =
                normalizedQuery.length > 0 &&
                normalizedQuery === player.trim().toLowerCase();
              return (
                <button
                  key={player}
                  type="button"
                  className={`sc-quick-chip ${isActive ? 'is-active' : ''}`}
                  onClick={() => onQueryChange(isActive ? '' : player)}
                >
                  {player}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="sc-toolbar">
        <div className="sc-stats" aria-live="polite">
          <span className="sc-stat-total">
            <strong>{totalShown}</strong>{' '}
            {totalShown === 1 ? 'card' : 'cards'} shown
          </span>

          {activePositionCount > 0 && (
            <span
              className={`sc-stat-rankup ${rankUpMatchCount > 0 ? 'has-matches' : ''}`}
              title="Cards matching your position filter only through a rank-up alternate position"
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>
                <strong>{rankUpMatchCount}</strong> via Rank-Up
              </span>
            </span>
          )}
        </div>

        <div className="sc-actions">
          <label className="sc-sort-wrap">
            <ArrowUpDown size={14} className="sc-sort-icon" aria-hidden="true" />
            <span className="sc-sr-only">Sort cards</span>
            <select
              className="sc-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Sort cards"
            >
              {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                <option key={option} value={option}>
                  {SORT_LABELS[option]}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className={`sc-toggle-btn ${groupByPlayer ? 'is-active' : ''}`}
            onClick={onGroupToggle}
            aria-pressed={groupByPlayer}
          >
            <Layers size={15} aria-hidden="true" />
            <span>Group by Player</span>
          </button>

          <button
            type="button"
            className="sc-reset-btn"
            onClick={onResetFilters}
            disabled={!hasActiveFilters}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </section>
  );
}

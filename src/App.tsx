import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { Shield, Sparkles, Info, Layers, Users, ArrowUpCircle } from 'lucide-react';
import type { FilterState, PlayerCard as PlayerCardType } from './types/player';
import { INITIAL_PLAYERS, POPULAR_PLAYERS } from './data/players';
import {
  DEFAULT_FILTERS,
  filterAndSortCards,
  getFilterOptions,
  groupMatchesByPlayer,
} from './utils/filterCards';
import { SearchControls } from './components/SearchControls';
import { FilterBar } from './components/FilterBar';
import { PlayerCard } from './components/PlayerCard';
import { CardDetailModal } from './components/CardDetailModal';
import { DataImportModal } from './components/DataImportModal';
import './App.css';

const STORAGE_KEY = 'fc-mobile-hub-custom-cards-v1';

function loadInitialCards(): PlayerCardType[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PLAYERS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as PlayerCardType[];
    }
  } catch {
    // Ignore storage read issues and fall back to starter dataset
  }
  return INITIAL_PLAYERS;
}

export default function App() {
  const [cards, setCards] = useState<PlayerCardType[]>(loadInitialCards);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedCard, setSelectedCard] = useState<PlayerCardType | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const filterOptions = useMemo(() => getFilterOptions(cards), [cards]);

  const matches = useMemo(() => filterAndSortCards(cards, filters), [cards, filters]);

  const rankUpMatchCount = useMemo(
    () => matches.filter((m) => m.matchedViaRankUpOnly).length,
    [matches],
  );

  const grouped = useMemo(
    () => (filters.groupByPlayer ? groupMatchesByPlayer(matches) : []),
    [matches, filters.groupByPlayer],
  );

  const distinctPlayerCount = useMemo(
    () => new Set(cards.map((c) => c.name.toLowerCase())).size,
    [cards],
  );

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.positions.length > 0 ||
    filters.events.length > 0 ||
    filters.years.length > 0 ||
    !filters.includeRankUpPositions ||
    filters.maxRankLevel !== 5;

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleImport = (importedCards: PlayerCardType[], mode: 'merge' | 'replace') => {
    setCards((prev) => {
      let next: PlayerCardType[];
      if (mode === 'replace') {
        next = importedCards;
      } else {
        const byId = new Map<string, PlayerCardType>();
        for (const c of prev) byId.set(c.id, c);
        for (const c of importedCards) byId.set(c.id, c);
        next = Array.from(byId.values());
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
    setIsImportOpen(false);
  };

  const handleResetStarter = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setCards(INITIAL_PLAYERS);
    setFilters(DEFAULT_FILTERS);
    setIsImportOpen(false);
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <Shield size={22} />
            </div>
            <div>
              <h1 className="brand-title">FC Mobile Hub</h1>
              <p className="brand-subtitle">Player Cards &amp; Rank-Up Position Finder</p>
            </div>
          </div>

          <div className="header-stats">
            <span className="header-pill">
              <Layers size={14} />
              <strong>{cards.length}</strong> cards
            </span>
            <span className="header-pill">
              <Users size={14} />
              <strong>{distinctPlayerCount}</strong> players
            </span>
            <span className="header-pill header-pill--accent">
              <ArrowUpCircle size={14} />
              Rank-Up Positions Active
            </span>
          </div>
        </div>
      </header>

      <main className="app-main">
        <motion.section
          className="hero-banner"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="hero-copy">
            <h2>Find Every Card — Including Rank-Up Unlocked Positions</h2>
            <p>
              Search any player to inspect their cards across events and release years. Filter by
              position and we&apos;ll automatically surface players who unlock that slot after ranking
              up — from Green (R1) through Gold (R5).
            </p>
          </div>
          <motion.div
            key={`${filters.maxRankLevel}-${filters.includeRankUpPositions}`}
            className="hero-rank-badge"
            initial={{ scale: 0.94, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
          >
            <Sparkles size={16} />
            <span>
              Matching up to <strong>R{filters.maxRankLevel}</strong>{' '}
              {filters.includeRankUpPositions ? '(incl. alternate positions)' : '(base position only)'}
            </span>
          </motion.div>
        </motion.section>

        <SearchControls
          query={filters.query}
          onQueryChange={(query) => setFilters((prev) => ({ ...prev, query }))}
          popularPlayers={POPULAR_PLAYERS}
          totalShown={matches.length}
          rankUpMatchCount={rankUpMatchCount}
          activePositionCount={filters.positions.length}
          sortBy={filters.sortBy}
          onSortChange={(sortBy) => setFilters((prev) => ({ ...prev, sortBy }))}
          groupByPlayer={filters.groupByPlayer}
          onGroupToggle={() =>
            setFilters((prev) => ({ ...prev, groupByPlayer: !prev.groupByPlayer }))
          }
          onOpenImport={() => setIsImportOpen(true)}
          onResetFilters={handleResetFilters}
          hasActiveFilters={hasActiveFilters}
        />

        <div className="workspace-grid">
          <aside className="filter-sidebar">
            <FilterBar
              filters={filters}
              onChange={setFilters}
              options={filterOptions}
              onClearAll={handleResetFilters}
            />
          </aside>

          <section className="results-area" aria-label="Search results">
            {matches.length === 0 ? (
              <div className="empty-state">
                <h3>No matching player cards found</h3>
                <p>
                  Try clearing one of the event or year filters, increasing the rank-up tier slider,
                  or turning on &ldquo;Include Rank-Up Alternate Positions&rdquo;.
                </p>
                <button
                  type="button"
                  className="empty-reset-btn"
                  onClick={handleResetFilters}
                >
                  Reset all filters
                </button>
              </div>
            ) : filters.groupByPlayer ? (
              grouped.map((group) => (
                <div key={group.playerKey} className="player-group-section">
                  <div className="player-group-header">
                    <h3 className="player-group-title">{group.playerName}</h3>
                    <div className="player-group-meta">
                      <span className="group-chip group-chip--gold">
                        Max {group.highestOvr} OVR
                      </span>
                      <span className="group-chip">
                        {group.matches.length} {group.matches.length === 1 ? 'card' : 'cards'}
                      </span>
                      <span>{group.nation}</span>
                    </div>
                  </div>
                  <motion.div layout className="cards-grid">
                    <AnimatePresence mode="popLayout">
                      {group.matches.map((match) => (
                        <PlayerCard
                          key={match.card.id}
                          matchInfo={match}
                          activePositions={filters.positions}
                          selectedRank={filters.maxRankLevel}
                          onSelect={setSelectedCard}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </div>
              ))
            ) : (
              <motion.div layout className="cards-grid">
                <AnimatePresence mode="popLayout">
                  {matches.map((match) => (
                    <PlayerCard
                      key={match.card.id}
                      matchInfo={match}
                      activePositions={filters.positions}
                      selectedRank={filters.maxRankLevel}
                      onSelect={setSelectedCard}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </section>
        </div>
      </main>

      <footer className="app-footer">
        <div className="app-footer-inner">
          <span className="footer-note">
            <Info size={14} />
            Curated starter database spanning FC Mobile 24–26. Use &ldquo;Import Data&rdquo; to load
            custom JSON or CSV card exports anytime.
          </span>
          <a
            className="footer-link"
            href="https://github.com/koul-koul/fc-mobile-website"
            target="_blank"
            rel="noreferrer"
          >
            koul-koul/fc-mobile-website
          </a>
        </div>
      </footer>

      <CardDetailModal
        card={selectedCard}
        initialRank={filters.maxRankLevel}
        activePositions={filters.positions}
        onClose={() => setSelectedCard(null)}
      />

      <DataImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImport}
        onResetStarter={handleResetStarter}
        currentCardCount={cards.length}
      />
    </div>
    </MotionConfig>
  );
}

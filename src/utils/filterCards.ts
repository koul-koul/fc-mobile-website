import { POSITION_LIST } from '../data/positions';
import type {
  CardMatchInfo,
  FilterState,
  PlayerCard,
  Position,
} from '../types/player';

export const DEFAULT_FILTERS: FilterState = {
  query: '',
  positions: [],
  events: [],
  years: [],
  includeRankUpPositions: true,
  maxRankLevel: 5,
  sortBy: 'ovr-desc',
  groupByPlayer: false,
};

export interface FilterOptions {
  events: { name: string; count: number }[];
  years: { year: number; count: number }[];
  positions: { position: Position; primaryCount: number; altCount: number }[];
}

export interface PlayerMatchGroup {
  playerKey: string;
  playerName: string;
  highestOvr: number;
  nation: string;
  matches: CardMatchInfo[];
}

/**
 * Lowercases text and strips diacritics (via NFD decomposition) plus common
 * Latin ligatures/strokes so searches like "mbappe" match "Mbappé" and
 * "vinicius" matches "Vinícius Jr.".
 */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ø/gi, 'o')
    .replace(/ł/gi, 'l')
    .replace(/đ/gi, 'd')
    .replace(/ß/g, 'ss')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function getFilterOptions(cards: PlayerCard[]): FilterOptions {
  const eventCounts = new Map<string, number>();
  const yearCounts = new Map<number, number>();
  const primaryCounts = new Map<Position, number>();
  const altCounts = new Map<Position, number>();

  for (const pos of POSITION_LIST) {
    primaryCounts.set(pos, 0);
    altCounts.set(pos, 0);
  }

  for (const card of cards) {
    eventCounts.set(card.event, (eventCounts.get(card.event) ?? 0) + 1);
    yearCounts.set(card.year, (yearCounts.get(card.year) ?? 0) + 1);
    primaryCounts.set(
      card.primaryPosition,
      (primaryCounts.get(card.primaryPosition) ?? 0) + 1
    );

    const seenAlt = new Set<Position>();
    for (const alt of card.alternatePositions) {
      if (alt.position !== card.primaryPosition && !seenAlt.has(alt.position)) {
        seenAlt.add(alt.position);
        altCounts.set(alt.position, (altCounts.get(alt.position) ?? 0) + 1);
      }
    }
  }

  const events = Array.from(eventCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const years = Array.from(yearCounts.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => b.year - a.year);

  const positions = POSITION_LIST.map((position) => ({
    position,
    primaryCount: primaryCounts.get(position) ?? 0,
    altCount: altCounts.get(position) ?? 0,
  }));

  return { events, years, positions };
}

function buildSearchableText(card: PlayerCard): string {
  const parts = [
    card.name,
    card.shortName,
    ...(card.aliases ?? []),
    card.club,
    card.nation,
    card.event,
    card.cardTier ?? '',
    card.season,
  ];
  return normalizeText(parts.join(' '));
}

export function filterAndSortCards(
  cards: PlayerCard[],
  filters: FilterState
): CardMatchInfo[] {
  const normalizedQuery = normalizeText(filters.query);
  const queryTokens = normalizedQuery ? normalizedQuery.split(' ') : [];
  const positionSet = new Set<Position>(filters.positions);
  const eventSet = new Set<string>(filters.events);
  const yearSet = new Set<number>(filters.years);
  const hasPositionFilter = positionSet.size > 0;

  const matches: CardMatchInfo[] = [];

  for (const card of cards) {
    if (queryTokens.length > 0) {
      const haystack = buildSearchableText(card);
      const matchesAllTokens = queryTokens.every((token) =>
        haystack.includes(token)
      );
      if (!matchesAllTokens) {
        continue;
      }
    }

    if (eventSet.size > 0 && !eventSet.has(card.event)) {
      continue;
    }

    if (yearSet.size > 0 && !yearSet.has(card.year)) {
      continue;
    }

    if (!hasPositionFilter) {
      matches.push({
        card,
        matchedViaRankUpOnly: false,
        matchedAltPositions: [],
        matchedPrimaryPosition: false,
      });
      continue;
    }

    const matchedPrimaryPosition = positionSet.has(card.primaryPosition);
    const matchedAltPositions = filters.includeRankUpPositions
      ? card.alternatePositions.filter(
          (alt) =>
            positionSet.has(alt.position) &&
            alt.unlockRank <= filters.maxRankLevel
        )
      : [];

    if (!matchedPrimaryPosition && matchedAltPositions.length === 0) {
      continue;
    }

    matches.push({
      card,
      matchedViaRankUpOnly:
        !matchedPrimaryPosition && matchedAltPositions.length > 0,
      matchedAltPositions,
      matchedPrimaryPosition,
    });
  }

  matches.sort((a, b) => {
    switch (filters.sortBy) {
      case 'ovr-desc': {
        if (b.card.baseOvr !== a.card.baseOvr) {
          return b.card.baseOvr - a.card.baseOvr;
        }
        if (
          hasPositionFilter &&
          a.matchedPrimaryPosition !== b.matchedPrimaryPosition
        ) {
          return a.matchedPrimaryPosition ? -1 : 1;
        }
        if (b.card.year !== a.card.year) {
          return b.card.year - a.card.year;
        }
        return a.card.name.localeCompare(b.card.name);
      }
      case 'ovr-asc': {
        if (a.card.baseOvr !== b.card.baseOvr) {
          return a.card.baseOvr - b.card.baseOvr;
        }
        if (
          hasPositionFilter &&
          a.matchedPrimaryPosition !== b.matchedPrimaryPosition
        ) {
          return a.matchedPrimaryPosition ? -1 : 1;
        }
        if (b.card.year !== a.card.year) {
          return b.card.year - a.card.year;
        }
        return a.card.name.localeCompare(b.card.name);
      }
      case 'year-desc': {
        if (b.card.year !== a.card.year) {
          return b.card.year - a.card.year;
        }
        if (b.card.baseOvr !== a.card.baseOvr) {
          return b.card.baseOvr - a.card.baseOvr;
        }
        return a.card.name.localeCompare(b.card.name);
      }
      case 'year-asc': {
        if (a.card.year !== b.card.year) {
          return a.card.year - b.card.year;
        }
        if (b.card.baseOvr !== a.card.baseOvr) {
          return b.card.baseOvr - a.card.baseOvr;
        }
        return a.card.name.localeCompare(b.card.name);
      }
      case 'name-asc': {
        const nameCmp = a.card.name.localeCompare(b.card.name);
        if (nameCmp !== 0) {
          return nameCmp;
        }
        if (b.card.baseOvr !== a.card.baseOvr) {
          return b.card.baseOvr - a.card.baseOvr;
        }
        return b.card.year - a.card.year;
      }
      default:
        return 0;
    }
  });

  return matches;
}

export function groupMatchesByPlayer(
  matches: CardMatchInfo[]
): PlayerMatchGroup[] {
  const groupMap = new Map<string, PlayerMatchGroup>();

  for (const match of matches) {
    const playerKey = normalizeText(match.card.name);
    const existing = groupMap.get(playerKey);

    if (existing) {
      existing.matches.push(match);
      if (match.card.baseOvr > existing.highestOvr) {
        existing.highestOvr = match.card.baseOvr;
        existing.playerName = match.card.name;
        existing.nation = match.card.nation;
      }
    } else {
      groupMap.set(playerKey, {
        playerKey,
        playerName: match.card.name,
        highestOvr: match.card.baseOvr,
        nation: match.card.nation,
        matches: [match],
      });
    }
  }

  return Array.from(groupMap.values());
}

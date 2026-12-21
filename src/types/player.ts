export type Position =
  | 'GK'
  | 'CB'
  | 'LB'
  | 'RB'
  | 'LWB'
  | 'RWB'
  | 'CDM'
  | 'CM'
  | 'CAM'
  | 'LM'
  | 'RM'
  | 'LW'
  | 'RW'
  | 'CF'
  | 'ST';

/**
 * FC Mobile rank tiers:
 * 0 = Base (unranked)
 * 1 = Green
 * 2 = Blue
 * 3 = Purple
 * 4 = Red
 * 5 = Gold (Orange)
 */
export type RankLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface RankTierInfo {
  level: RankLevel;
  name: string;
  shortLabel: string;
  color: string;
  ovrBoost: number;
  /** Typical OVR penalty when playing in an alternate position at this rank */
  altPositionPenalty: number;
}

export const RANK_TIERS: Record<RankLevel, RankTierInfo> = {
  0: {
    level: 0,
    name: 'Base',
    shortLabel: 'Base',
    color: '#94a3b8',
    ovrBoost: 0,
    altPositionPenalty: 2,
  },
  1: {
    level: 1,
    name: 'Green',
    shortLabel: 'R1 Green',
    color: '#22c55e',
    ovrBoost: 1,
    altPositionPenalty: 2,
  },
  2: {
    level: 2,
    name: 'Blue',
    shortLabel: 'R2 Blue',
    color: '#3b82f6',
    ovrBoost: 2,
    altPositionPenalty: 2,
  },
  3: {
    level: 3,
    name: 'Purple',
    shortLabel: 'R3 Purple',
    color: '#a855f7',
    ovrBoost: 3,
    altPositionPenalty: 1,
  },
  4: {
    level: 4,
    name: 'Red',
    shortLabel: 'R4 Red',
    color: '#ef4444',
    ovrBoost: 4,
    altPositionPenalty: 1,
  },
  5: {
    level: 5,
    name: 'Gold',
    shortLabel: 'R5 Gold',
    color: '#f59e0b',
    ovrBoost: 5,
    altPositionPenalty: 0,
  },
};

export interface AlternatePosition {
  position: Position;
  /** Minimum rank level needed to unlock this secondary position effectively */
  unlockRank: Exclude<RankLevel, 0>;
  /** OVR penalty at unlock rank (typically 1 or 2) */
  ovrPenaltyAtUnlock?: number;
}

export interface PlayerCardStats {
  pac: number;
  sho: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
}

export interface PlayerTrait {
  name: string;
  tier: 'gold' | 'silver';
  /** Short icon key mapped in PlayerCard UI */
  icon:
    | 'finesse'
    | 'trickster'
    | 'tikitaka'
    | 'power'
    | 'flair'
    | 'speed'
    | 'pass'
    | 'aerial'
    | 'shield'
    | 'playmaker'
    | 'glove';
}

export interface PlayerCard {
  id: string;
  /** Full display name, e.g. "Kylian Mbappé" */
  name: string;
  /** Short card name, e.g. "Mbappé" */
  shortName: string;
  /** Search aliases without accents or nicknames, e.g. ["mbappe", "ninja turtle"] */
  aliases?: string[];
  baseOvr: number;
  primaryPosition: Position;
  /** Alternate positions unlocked through ranking up */
  alternatePositions: AlternatePosition[];
  /** Event / program name, e.g. "TOTY", "TOTS", "Ballon d'Or", "Winter Wonders" */
  event: string;
  /** Optional sub-tier/label such as "Icon", "Hero", "UTOTY", "UTOTS", "Honourable Mention" */
  cardTier?: string;
  /** Whether this card is an Icon card */
  isIcon?: boolean;
  /** Gold & silver PlayStyle / trait badges (golden rendered first, silver next) */
  traits?: PlayerTrait[];
  /** Calendar year of release (2024, 2025, 2026, etc.) */
  year: number;
  /** Game cycle label, e.g. "FC Mobile 24", "FC Mobile 25", "FC Mobile 26" */
  season: string;
  club: string;
  nation: string;
  league: string;
  weakFoot: number;
  skillMoves: number;
  stats: PlayerCardStats;
  /** Optional note about this card (e.g. "Icon card", "Dynamic image") */
  notes?: string;
  /** Optional URL to a custom/external player render image */
  imageUrl?: string;
  /** Whether stats are exact/verified or representative */
  isVerifiedData?: boolean;
}

export type SortOption = 'ovr-desc' | 'ovr-asc' | 'year-desc' | 'year-asc' | 'name-asc';

export interface FilterState {
  query: string;
  positions: Position[];
  events: string[];
  years: number[];
  /** When true, cards match if ANY selected position is a rank-up alternate position */
  includeRankUpPositions: boolean;
  /** Optional maximum rank level filter (0..5) when matching alternate positions */
  maxRankLevel: RankLevel;
  sortBy: SortOption;
  groupByPlayer: boolean;
}

export interface CardMatchInfo {
  card: PlayerCard;
  /** True when the card matched the position filter ONLY via a rank-up alternate position */
  matchedViaRankUpOnly: boolean;
  /** The specific alternate position entries that matched the active position filter */
  matchedAltPositions: AlternatePosition[];
  /** True when matched via primary position */
  matchedPrimaryPosition: boolean;
}

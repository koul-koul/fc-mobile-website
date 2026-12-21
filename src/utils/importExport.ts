import { POSITION_LIST } from '../data/positions';
import type {
  AlternatePosition,
  PlayerCard,
  PlayerCardStats,
  Position,
  RankLevel,
} from '../types/player';

export interface ImportResult {
  cards: PlayerCard[];
  warnings: string[];
  error?: string;
}

const VALID_POSITIONS = new Set<string>(POSITION_LIST);
const REQUIRED_FIELDS = [
  'name',
  'baseOvr',
  'primaryPosition',
  'event',
  'year',
] as const;

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function clampRank(value: number): Exclude<RankLevel, 0> {
  if (value <= 1) return 1;
  if (value >= 5) return 5;
  return Math.round(value) as Exclude<RankLevel, 0>;
}

function parsePosition(raw: unknown): Position | null {
  if (typeof raw !== 'string') return null;
  const upper = raw.trim().toUpperCase();
  if (VALID_POSITIONS.has(upper)) {
    return upper as Position;
  }
  return null;
}

function parseAlternatePositions(
  raw: unknown,
  rowLabel: string,
  warnings: string[]
): AlternatePosition[] {
  if (!raw) return [];

  if (Array.isArray(raw)) {
    const result: AlternatePosition[] = [];
    for (const item of raw) {
      if (typeof item === 'string') {
        const parsed = parseAltToken(item);
        if (parsed) {
          result.push(parsed);
        } else if (item.trim()) {
          warnings.push(`${rowLabel}: Ignored invalid alternate position "${item}".`);
        }
      } else if (item && typeof item === 'object') {
        const record = item as Record<string, unknown>;
        const position = parsePosition(record.position);
        if (!position) {
          warnings.push(
            `${rowLabel}: Ignored alternate position with invalid position value.`
          );
          continue;
        }
        const rankNum = Number(record.unlockRank ?? 2);
        const unlockRank = Number.isFinite(rankNum) ? clampRank(rankNum) : 2;
        const entry: AlternatePosition = { position, unlockRank };
        if (record.ovrPenaltyAtUnlock !== undefined) {
          const penalty = Number(record.ovrPenaltyAtUnlock);
          if (Number.isFinite(penalty) && penalty >= 0) {
            entry.ovrPenaltyAtUnlock = penalty;
          }
        }
        result.push(entry);
      }
    }
    return result;
  }

  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    const tokens = trimmed
      .split(/[;|,]/)
      .map((t) => t.trim())
      .filter(Boolean);
    const result: AlternatePosition[] = [];
    for (const token of tokens) {
      const parsed = parseAltToken(token);
      if (parsed) {
        result.push(parsed);
      } else {
        warnings.push(`${rowLabel}: Ignored invalid alternate position "${token}".`);
      }
    }
    return result;
  }

  return [];
}

function parseAltToken(token: string): AlternatePosition | null {
  const cleaned = token.trim();
  if (!cleaned) return null;

  const [posPart, rankPart] = cleaned.split('@');
  const position = parsePosition(posPart);
  if (!position) return null;

  let unlockRank: Exclude<RankLevel, 0> = 2;
  if (rankPart !== undefined && rankPart.trim() !== '') {
    const numeric = Number(rankPart.replace(/^r/i, '').trim());
    if (Number.isFinite(numeric)) {
      unlockRank = clampRank(numeric);
    }
  }

  return { position, unlockRank };
}

function parseNumber(raw: unknown, fallback: number): number {
  const num = Number(raw);
  return Number.isFinite(num) ? num : fallback;
}

function parseStats(raw: Record<string, unknown>, baseOvr: number): PlayerCardStats {
  const nested =
    raw.stats && typeof raw.stats === 'object'
      ? (raw.stats as Record<string, unknown>)
      : undefined;
  const fallback = Math.max(40, Math.min(130, baseOvr - 4));

  return {
    pac: parseNumber(nested?.pac ?? raw.pac, fallback),
    sho: parseNumber(nested?.sho ?? raw.sho, fallback),
    pas: parseNumber(nested?.pas ?? raw.pas, fallback),
    dri: parseNumber(nested?.dri ?? raw.dri, fallback),
    def: parseNumber(nested?.def ?? raw.def, Math.max(30, fallback - 15)),
    phy: parseNumber(nested?.phy ?? raw.phy, fallback),
  };
}

function parseAliases(raw: unknown): string[] | undefined {
  if (!raw) return undefined;
  if (Array.isArray(raw)) {
    const list = raw
      .map((item) => String(item).trim())
      .filter(Boolean);
    return list.length > 0 ? list : undefined;
  }
  if (typeof raw === 'string') {
    const list = raw
      .split(/[;|,]/)
      .map((item) => item.trim())
      .filter(Boolean);
    return list.length > 0 ? list : undefined;
  }
  return undefined;
}

function buildCardFromRecord(
  record: Record<string, unknown>,
  index: number,
  warnings: string[]
): PlayerCard | null {
  const rowLabel = `Row ${index + 1}`;
  const name = typeof record.name === 'string' ? record.name.trim() : '';
  if (!name) {
    warnings.push(`${rowLabel}: Skipped because required field "name" is missing.`);
    return null;
  }

  const baseOvrRaw = Number(record.baseOvr);
  if (!Number.isFinite(baseOvrRaw) || baseOvrRaw <= 0) {
    warnings.push(
      `${rowLabel} (${name}): Skipped because required field "baseOvr" is invalid.`
    );
    return null;
  }
  const baseOvr = Math.round(baseOvrRaw);

  const primaryPosition = parsePosition(record.primaryPosition);
  if (!primaryPosition) {
    warnings.push(
      `${rowLabel} (${name}): Skipped because required field "primaryPosition" (${String(record.primaryPosition ?? '')}) is invalid.`
    );
    return null;
  }

  const event = typeof record.event === 'string' ? record.event.trim() : '';
  if (!event) {
    warnings.push(
      `${rowLabel} (${name}): Skipped because required field "event" is missing.`
    );
    return null;
  }

  const yearRaw = Number(record.year);
  if (!Number.isFinite(yearRaw) || yearRaw < 2010 || yearRaw > 2100) {
    warnings.push(
      `${rowLabel} (${name}): Skipped because required field "year" is invalid.`
    );
    return null;
  }
  const year = Math.round(yearRaw);

  const shortNameRaw =
    typeof record.shortName === 'string' ? record.shortName.trim() : '';
  const nameParts = name.split(/\s+/);
  const shortName =
    shortNameRaw || (nameParts.length > 1 ? nameParts[nameParts.length - 1] : name);

  const seasonRaw = typeof record.season === 'string' ? record.season.trim() : '';
  const season = seasonRaw || `FC Mobile ${String(year).slice(-2)}`;

  const rawId = typeof record.id === 'string' ? record.id.trim() : '';
  const id =
    rawId ||
    `import-${slugify(name)}-${slugify(event)}-${year}-${baseOvr}-${index}`;

  const alternatePositions = parseAlternatePositions(
    record.alternatePositions,
    `${rowLabel} (${name})`,
    warnings
  ).filter((alt) => alt.position !== primaryPosition);

  const cardTier =
    typeof record.cardTier === 'string' && record.cardTier.trim()
      ? record.cardTier.trim()
      : undefined;
  const notes =
    typeof record.notes === 'string' && record.notes.trim()
      ? record.notes.trim()
      : undefined;
  const imageUrl =
    typeof record.imageUrl === 'string' && /^https?:\/\//i.test(record.imageUrl.trim())
      ? record.imageUrl.trim()
      : undefined;

  const isVerifiedData =
    typeof record.isVerifiedData === 'boolean'
      ? record.isVerifiedData
      : typeof record.isVerifiedData === 'string'
        ? record.isVerifiedData.trim().toLowerCase() === 'true'
        : undefined;

  return {
    id,
    name,
    shortName,
    aliases: parseAliases(record.aliases),
    baseOvr,
    primaryPosition,
    alternatePositions,
    event,
    cardTier,
    year,
    season,
    club: typeof record.club === 'string' && record.club.trim() ? record.club.trim() : 'Unknown Club',
    nation: typeof record.nation === 'string' && record.nation.trim() ? record.nation.trim() : 'Unknown',
    league: typeof record.league === 'string' && record.league.trim() ? record.league.trim() : 'Unknown League',
    weakFoot: Math.max(1, Math.min(5, Math.round(parseNumber(record.weakFoot, 4)))),
    skillMoves: Math.max(1, Math.min(5, Math.round(parseNumber(record.skillMoves, 4)))),
    stats: parseStats(record, baseOvr),
    notes,
    imageUrl,
    isVerifiedData,
  };
}

function parseCsvRows(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < content.length; i += 1) {
    const char = content[i];
    const next = content[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (char === '\n' || char === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim().length > 0));
}

export function parseImportedCards(
  content: string,
  format: 'json' | 'csv'
): ImportResult {
  const trimmed = content.trim();
  const warnings: string[] = [];

  if (!trimmed) {
    return {
      cards: [],
      warnings,
      error: 'Input is empty. Paste or upload valid card data first.',
    };
  }

  if (format === 'json') {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
      return {
        cards: [],
        warnings,
        error: `Failed to parse JSON: ${message}`,
      };
    }

    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).cards)
        ? ((parsed as Record<string, unknown>).cards as unknown[])
        : null;

    if (!list) {
      return {
        cards: [],
        warnings,
        error: 'JSON must be an array of player card objects (or { "cards": [...] }).',
      };
    }

    const cards: PlayerCard[] = [];
    list.forEach((item, index) => {
      if (!item || typeof item !== 'object') {
        warnings.push(`Row ${index + 1}: Skipped because entry is not an object.`);
        return;
      }
      const card = buildCardFromRecord(
        item as Record<string, unknown>,
        index,
        warnings
      );
      if (card) cards.push(card);
    });

    if (cards.length === 0) {
      return {
        cards: [],
        warnings,
        error:
          'No valid cards found. Ensure each object includes name, baseOvr, primaryPosition, event, and year.',
      };
    }

    return { cards, warnings };
  }

  const rows = parseCsvRows(trimmed);
  if (rows.length < 2) {
    return {
      cards: [],
      warnings,
      error: 'CSV must include a header row and at least one data row.',
    };
  }

  const headerRow = rows[0].map((col) => col.trim());
  const headerLower = headerRow.map((col) => col.toLowerCase());
  const missingFields = REQUIRED_FIELDS.filter(
    (field) => !headerLower.includes(field.toLowerCase())
  );

  if (missingFields.length > 0) {
    return {
      cards: [],
      warnings,
      error: `CSV is missing required column(s): ${missingFields.join(', ')}.`,
    };
  }

  const headerMap: Record<string, string> = {
    id: 'id',
    name: 'name',
    shortname: 'shortName',
    aliases: 'aliases',
    baseovr: 'baseOvr',
    primaryposition: 'primaryPosition',
    alternatepositions: 'alternatePositions',
    event: 'event',
    cardtier: 'cardTier',
    year: 'year',
    season: 'season',
    club: 'club',
    nation: 'nation',
    league: 'league',
    weakfoot: 'weakFoot',
    skillmoves: 'skillMoves',
    pac: 'pac',
    sho: 'sho',
    pas: 'pas',
    dri: 'dri',
    def: 'def',
    phy: 'phy',
    notes: 'notes',
    imageurl: 'imageUrl',
    image_url: 'imageUrl',
    isverifieddata: 'isVerifiedData',
  };

  const cards: PlayerCard[] = [];
  for (let i = 1; i < rows.length; i += 1) {
    const cells = rows[i];
    const record: Record<string, unknown> = {};
    headerRow.forEach((col, colIndex) => {
      const canonical = headerMap[col.toLowerCase()] ?? col;
      record[canonical] = cells[colIndex] ?? '';
    });
    const card = buildCardFromRecord(record, i - 1, warnings);
    if (card) cards.push(card);
  }

  if (cards.length === 0) {
    return {
      cards: [],
      warnings,
      error: 'No valid card rows could be parsed from the CSV file.',
    };
  }

  return { cards, warnings };
}

export function buildSampleJson(): string {
  const sample: PlayerCard[] = [
    {
      id: 'sample-mbappe-utoty-2025',
      name: 'Kylian Mbappé',
      shortName: 'Mbappé',
      aliases: ['mbappe', 'kylian'],
      baseOvr: 107,
      primaryPosition: 'LW',
      alternatePositions: [
        { position: 'ST', unlockRank: 3, ovrPenaltyAtUnlock: 1 },
        { position: 'CF', unlockRank: 2, ovrPenaltyAtUnlock: 2 },
      ],
      event: 'TOTY',
      cardTier: 'UTOTY',
      year: 2025,
      season: 'FC Mobile 25',
      club: 'Real Madrid',
      nation: 'France',
      league: 'LALIGA EA SPORTS',
      weakFoot: 4,
      skillMoves: 5,
      stats: { pac: 120, sho: 112, pas: 99, dri: 116, def: 46, phy: 92 },
      notes: 'Sample imported card',
      isVerifiedData: false,
    },
    {
      id: 'sample-bellingham-tots-2025',
      name: 'Jude Bellingham',
      shortName: 'Bellingham',
      aliases: ['jude', 'belli'],
      baseOvr: 108,
      primaryPosition: 'CM',
      alternatePositions: [
        { position: 'CAM', unlockRank: 2, ovrPenaltyAtUnlock: 1 },
        { position: 'CDM', unlockRank: 4, ovrPenaltyAtUnlock: 1 },
      ],
      event: 'TOTS',
      cardTier: 'UTOTS',
      year: 2025,
      season: 'FC Mobile 25',
      club: 'Real Madrid',
      nation: 'England',
      league: 'LALIGA EA SPORTS',
      weakFoot: 4,
      skillMoves: 4,
      stats: { pac: 104, sho: 105, pas: 110, dri: 112, def: 96, phy: 106 },
      notes: 'Sample imported card',
      isVerifiedData: false,
    },
  ];
  return JSON.stringify(sample, null, 2);
}

export function buildSampleCsv(): string {
  const headers = [
    'name',
    'shortName',
    'baseOvr',
    'primaryPosition',
    'alternatePositions',
    'event',
    'cardTier',
    'year',
    'season',
    'club',
    'nation',
    'league',
    'weakFoot',
    'skillMoves',
    'pac',
    'sho',
    'pas',
    'dri',
    'def',
    'phy',
    'aliases',
    'notes',
  ];

  const rows = [
    [
      'Kylian Mbappé',
      'Mbappé',
      '107',
      'LW',
      'ST@3;CF@2',
      'TOTY',
      'UTOTY',
      '2025',
      'FC Mobile 25',
      'Real Madrid',
      'France',
      'LALIGA EA SPORTS',
      '4',
      '5',
      '120',
      '112',
      '99',
      '116',
      '46',
      '92',
      'mbappe;kylian',
      'Sample imported card',
    ],
    [
      'Jude Bellingham',
      'Bellingham',
      '108',
      'CM',
      'CAM@2;CDM@4',
      'TOTS',
      'UTOTS',
      '2025',
      'FC Mobile 25',
      'Real Madrid',
      'England',
      'LALIGA EA SPORTS',
      '4',
      '4',
      '104',
      '105',
      '110',
      '112',
      '96',
      '106',
      'jude;belli',
      'Sample imported card',
    ],
  ];

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function triggerDownload(
  filename: string,
  content: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

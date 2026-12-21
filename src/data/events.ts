export interface EventMeta {
  name: string;
  shortLabel: string;
  gradient: string;
  borderColor: string;
  textColor: string;
  badgeBg: string;
  accent: string;
}

export const EVENT_META: Record<string, EventMeta> = {
  TOTY: {
    name: 'TOTY',
    shortLabel: 'TOTY',
    gradient: 'linear-gradient(155deg, #0b1c48 0%, #173a8a 45%, #07112b 100%)',
    borderColor: '#f5c542',
    textColor: '#fef3c7',
    badgeBg: 'rgba(245, 197, 66, 0.2)',
    accent: '#f5c542',
  },
  TOTS: {
    name: 'TOTS',
    shortLabel: 'TOTS',
    gradient: 'linear-gradient(155deg, #09203f 0%, #144d7e 45%, #051120 100%)',
    borderColor: '#38bdf8',
    textColor: '#e0f2fe',
    badgeBg: 'rgba(56, 189, 248, 0.2)',
    accent: '#38bdf8',
  },
  "Ballon d'Or": {
    name: "Ballon d'Or",
    shortLabel: 'BDO',
    gradient: 'linear-gradient(155deg, #271b05 0%, #5c3f09 48%, #140d02 100%)',
    borderColor: '#fbbf24',
    textColor: '#fef3c7',
    badgeBg: 'rgba(251, 191, 36, 0.22)',
    accent: '#fbbf24',
  },
  'Winter Wonders': {
    name: 'Winter Wonders',
    shortLabel: 'WW',
    gradient: 'linear-gradient(155deg, #0b2c40 0%, #1b5c78 48%, #071824 100%)',
    borderColor: '#7dd3fc',
    textColor: '#e0f2fe',
    badgeBg: 'rgba(125, 211, 252, 0.2)',
    accent: '#7dd3fc',
  },
  'Winter Wildcards': {
    name: 'Winter Wildcards',
    shortLabel: 'WWC',
    gradient: 'linear-gradient(155deg, #102a43 0%, #243b53 50%, #0b1929 100%)',
    borderColor: '#93c5fd',
    textColor: '#dbeafe',
    badgeBg: 'rgba(147, 197, 253, 0.2)',
    accent: '#60a5fa',
  },
  'EURO 2024': {
    name: 'EURO 2024',
    shortLabel: 'EURO',
    gradient: 'linear-gradient(155deg, #0d2163 0%, #1d4ed8 46%, #7f1d1d 100%)',
    borderColor: '#fde047',
    textColor: '#fef9c3',
    badgeBg: 'rgba(253, 224, 71, 0.2)',
    accent: '#fde047',
  },
  'Copa América': {
    name: 'Copa América',
    shortLabel: 'COPA',
    gradient: 'linear-gradient(155deg, #0f2942 0%, #1e3a8a 48%, #b45309 100%)',
    borderColor: '#facc15',
    textColor: '#fef9c3',
    badgeBg: 'rgba(250, 204, 21, 0.2)',
    accent: '#facc15',
  },
  'Hall of Legends': {
    name: 'Hall of Legends',
    shortLabel: 'HOL',
    gradient: 'linear-gradient(155deg, #2b1d12 0%, #6b472a 48%, #1a110a 100%)',
    borderColor: '#f5d08a',
    textColor: '#ffedd5',
    badgeBg: 'rgba(245, 208, 138, 0.2)',
    accent: '#f5d08a',
  },
  'Retro Stars': {
    name: 'Retro Stars',
    shortLabel: 'RETRO',
    gradient: 'linear-gradient(155deg, #1b1140 0%, #6b21a8 48%, #be185d 100%)',
    borderColor: '#22d3ee',
    textColor: '#cffafe',
    badgeBg: 'rgba(34, 211, 238, 0.2)',
    accent: '#22d3ee',
  },
  Anniversary: {
    name: 'Anniversary',
    shortLabel: 'ANNIV',
    gradient: 'linear-gradient(155deg, #1e1b4b 0%, #4338ca 48%, #0f172a 100%)',
    borderColor: '#c4b5fd',
    textColor: '#ede9fe',
    badgeBg: 'rgba(196, 181, 253, 0.22)',
    accent: '#a78bfa',
  },
  Founders: {
    name: 'Founders',
    shortLabel: 'FND',
    gradient: 'linear-gradient(155deg, #052e16 0%, #15803d 46%, #022c22 100%)',
    borderColor: '#4ade80',
    textColor: '#dcfce7',
    badgeBg: 'rgba(74, 222, 128, 0.2)',
    accent: '#4ade80',
  },
  UCL: {
    name: 'UCL',
    shortLabel: 'UCL',
    gradient: 'linear-gradient(155deg, #06133a 0%, #1d4ed8 50%, #091331 100%)',
    borderColor: '#93c5fd',
    textColor: '#eff6ff',
    badgeBg: 'rgba(147, 197, 253, 0.22)',
    accent: '#60a5fa',
  },
  'Future Stars': {
    name: 'Future Stars',
    shortLabel: 'FS',
    gradient: 'linear-gradient(155deg, #0e103d 0%, #7c3aed 48%, #ec4899 100%)',
    borderColor: '#f472b6',
    textColor: '#fce7f3',
    badgeBg: 'rgba(244, 114, 182, 0.2)',
    accent: '#f472b6',
  },
  'Record Breakers': {
    name: 'Record Breakers',
    shortLabel: 'RB',
    gradient: 'linear-gradient(155deg, #3b0a0a 0%, #991b1b 48%, #1c0505 100%)',
    borderColor: '#fb7185',
    textColor: '#ffe4e6',
    badgeBg: 'rgba(251, 113, 133, 0.22)',
    accent: '#fb7185',
  },
  Icons: {
    name: 'Icons',
    shortLabel: 'ICON',
    gradient: 'linear-gradient(155deg, #27272a 0%, #52525b 46%, #18181b 100%)',
    borderColor: '#e7e5e4',
    textColor: '#fafaf9',
    badgeBg: 'rgba(231, 229, 228, 0.18)',
    accent: '#fde68a',
  },
  Heroes: {
    name: 'Heroes',
    shortLabel: 'HERO',
    gradient: 'linear-gradient(155deg, #0f2a2e 0%, #0d9488 48%, #134e4a 100%)',
    borderColor: '#5eead4',
    textColor: '#ccfbf1',
    badgeBg: 'rgba(94, 234, 212, 0.2)',
    accent: '#2dd4bf',
  },
  Rivalries: {
    name: 'Rivalries',
    shortLabel: 'RIV',
    gradient: 'linear-gradient(155deg, #2e1065 0%, #7f1d1d 50%, #1e1b4b 100%)',
    borderColor: '#fb923c',
    textColor: '#ffedd5',
    badgeBg: 'rgba(251, 146, 60, 0.22)',
    accent: '#fb923c',
  },
  Centurions: {
    name: 'Centurions',
    shortLabel: 'CENT',
    gradient: 'linear-gradient(155deg, #1f1609 0%, #78350f 48%, #0f172a 100%)',
    borderColor: '#fcd34d',
    textColor: '#fef3c7',
    badgeBg: 'rgba(252, 211, 77, 0.2)',
    accent: '#f59e0b',
  },
  'Glorious Eras': {
    name: 'Glorious Eras',
    shortLabel: 'ERAS',
    gradient: 'linear-gradient(155deg, #1f0a1d 0%, #881337 46%, #78350f 100%)',
    borderColor: '#f5d08a',
    textColor: '#fef3c7',
    badgeBg: 'rgba(245, 208, 138, 0.2)',
    accent: '#fbbf24',
  },
  Flashback: {
    name: 'Flashback',
    shortLabel: 'FB',
    gradient: 'linear-gradient(155deg, #111827 0%, #334155 48%, #0f172a 100%)',
    borderColor: '#34d399',
    textColor: '#d1fae5',
    badgeBg: 'rgba(52, 211, 153, 0.2)',
    accent: '#34d399',
  },
};

const DEFAULT_EVENT_META: EventMeta = {
  name: 'Special',
  shortLabel: 'SPC',
  gradient: 'linear-gradient(155deg, #111827 0%, #273244 48%, #0b0f17 100%)',
  borderColor: '#94a3b8',
  textColor: '#e2e8f0',
  badgeBg: 'rgba(148, 163, 184, 0.2)',
  accent: '#cbd5e1',
};

export function getEventMeta(eventName: string): EventMeta {
  const exact = EVENT_META[eventName];
  if (exact) return exact;

  const normalized = eventName.trim().toLowerCase();
  const matchedKey = Object.keys(EVENT_META).find(
    (key) => key.toLowerCase() === normalized,
  );
  if (matchedKey) return EVENT_META[matchedKey];

  const compact = eventName
    .trim()
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 4);

  return {
    ...DEFAULT_EVENT_META,
    name: eventName || 'Special',
    shortLabel: compact || 'SPC',
  };
}

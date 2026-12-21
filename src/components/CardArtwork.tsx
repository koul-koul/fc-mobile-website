import { type CSSProperties, useState } from 'react';
import { getEventMeta } from '../data/events';
import { PlayerCard, RANK_TIERS, RankLevel } from '../types/player';
import './CardArtwork.css';

interface CardArtworkProps {
  card: PlayerCard;
  selectedRank: RankLevel;
  size?: 'card' | 'modal';
}

interface KitPalette {
  primary: string;
  secondary: string;
  trim: string;
  flag: string;
}

const NATION_KITS: Record<string, KitPalette> = {
  Argentina: { primary: '#56a8e8', secondary: '#e8f4fd', trim: '#f5c542', flag: '🇦🇷' },
  France: { primary: '#1d3a8a', secondary: '#0f1f4d', trim: '#ef4444', flag: '🇫🇷' },
  Portugal: { primary: '#991b1b', secondary: '#065f46', trim: '#f5c542', flag: '🇵🇹' },
  Brazil: { primary: '#facc15', secondary: '#15803d', trim: '#1d4ed8', flag: '🇧🇷' },
  England: { primary: '#e2e8f0', secondary: '#1e3a8a', trim: '#dc2626', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  Spain: { primary: '#b91c1c', secondary: '#7f1d1d', trim: '#facc15', flag: '🇪🇸' },
  Norway: { primary: '#dc2626', secondary: '#1e3a8a', trim: '#f8fafc', flag: '🇳🇴' },
  Netherlands: { primary: '#ea580c', secondary: '#9a3412', trim: '#0f172a', flag: '🇳🇱' },
  Italy: { primary: '#1d4ed8', secondary: '#1e40af', trim: '#f8fafc', flag: '🇮🇹' },
  Germany: { primary: '#e5e7eb', secondary: '#111827', trim: '#f59e0b', flag: '🇩🇪' },
  Belgium: { primary: '#b91c1c', secondary: '#18181b', trim: '#facc15', flag: '🇧🇪' },
  Egypt: { primary: '#b91c1c', secondary: '#f8fafc', trim: '#111827', flag: '🇪🇬' },
  Uruguay: { primary: '#38bdf8', secondary: '#0c4a6e', trim: '#111827', flag: '🇺🇾' },
  Croatia: { primary: '#dc2626', secondary: '#f8fafc', trim: '#1d4ed8', flag: '🇭🇷' },
};

function getKitPalette(nation: string, fallbackAccent: string): KitPalette {
  const exact = NATION_KITS[nation];
  if (exact) return exact;
  return {
    primary: fallbackAccent,
    secondary: '#1e293b',
    trim: '#f8fafc',
    flag: '🌍',
  };
}

function getClubInitials(club: string): string {
  const cleaned = club.replace(/\b(FC|CF|AC|SC|SS|AS|UD|CD|SL|RC|RB)\b/gi, '').trim();
  const parts = (cleaned || club).split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
  return parts
    .slice(0, 2)
    .map((p) => p[0] ?? '')
    .join('')
    .toUpperCase();
}

function EventPatternSvg({ event, accent }: { event: string; accent: string }) {
  const key = event.toLowerCase();

  if (key === 'toty') {
    return (
      <svg className="card-art__pattern" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="toty-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        {/* Faceted diamond crystal shards */}
        <polygon points="120,4 192,48 120,152 48,48" fill="none" stroke="url(#toty-g)" strokeWidth="2.2" />
        <polygon points="120,16 172,54 120,136 68,54" fill={accent} fillOpacity="0.08" stroke={accent} strokeOpacity="0.38" strokeWidth="1" />
        <polygon points="120,0 148,26 120,42 92,26" fill={accent} fillOpacity="0.22" />
        <path d="M0 118 L66 74 L120 112 L174 74 L240 118" fill="none" stroke={accent} strokeOpacity="0.25" strokeWidth="1.2" />
        <line x1="120" y1="0" x2="120" y2="160" stroke={accent} strokeOpacity="0.16" strokeWidth="1" />
        <polygon points="18,18 38,34 26,64 6,40" fill="#60a5fa" fillOpacity="0.12" />
        <polygon points="222,18 202,34 214,64 234,40" fill="#60a5fa" fillOpacity="0.12" />
        <circle cx="120" cy="48" r="3" fill="#fef3c7" fillOpacity="0.9" />
        <circle cx="68" cy="54" r="1.8" fill={accent} fillOpacity="0.7" />
        <circle cx="172" cy="54" r="1.8" fill={accent} fillOpacity="0.7" />
      </svg>
    );
  }

  if (key === 'tots') {
    return (
      <svg className="card-art__pattern" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* Stadium light beams + starburst */}
        <path d="M0 160 L82 0 L102 0 L28 160 Z" fill={accent} fillOpacity="0.12" />
        <path d="M240 160 L158 0 L138 0 L212 160 Z" fill={accent} fillOpacity="0.12" />
        <path d="M20 140 Q120 42 220 140" fill="none" stroke={accent} strokeOpacity="0.34" strokeWidth="1.6" />
        <path d="M40 152 Q120 68 200 152" fill="none" stroke="#facc15" strokeOpacity="0.28" strokeWidth="1.2" />
        <polygon points="120,10 129,34 154,34 134,48 142,72 120,57 98,72 106,48 86,34 111,34" fill={accent} fillOpacity="0.14" stroke={accent} strokeOpacity="0.35" strokeWidth="0.9" />
        <line x1="0" y1="90" x2="240" y2="90" stroke="#7dd3fc" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="6 6" />
      </svg>
    );
  }

  if (key === "ballon d'or") {
    return (
      <svg className="card-art__pattern" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* Luxury gold sunburst rays & laurel arcs */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x2 = 120 + Math.cos(angle) * 140;
          const y2 = 76 + Math.sin(angle) * 140;
          return (
            <line
              key={i}
              x1="120"
              y1="76"
              x2={x2}
              y2={y2}
              stroke={accent}
              strokeOpacity="0.18"
              strokeWidth={i % 2 === 0 ? '3.5' : '1.4'}
            />
          );
        })}
        <circle cx="120" cy="76" r="52" fill={accent} fillOpacity="0.12" stroke={accent} strokeOpacity="0.45" strokeWidth="1.4" />
        <circle cx="120" cy="76" r="42" fill="none" stroke="#fef3c7" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="4 3" />
        <path d="M58 122 C44 82, 54 38, 86 20" fill="none" stroke={accent} strokeOpacity="0.42" strokeWidth="2.2" />
        <path d="M182 122 C196 82, 186 38, 154 20" fill="none" stroke={accent} strokeOpacity="0.42" strokeWidth="2.2" />
      </svg>
    );
  }

  if (key === 'winter wonders' || key === 'winter wildcards') {
    return (
      <svg className="card-art__pattern" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* Frost crystal snowflakes */}
        <g transform="translate(120, 72)" stroke={accent} strokeOpacity="0.35" strokeWidth="1.3">
          <line x1="0" y1="-56" x2="0" y2="56" />
          <line x1="-56" y1="0" x2="56" y2="0" />
          <line x1="-40" y1="-40" x2="40" y2="40" />
          <line x1="-40" y1="40" x2="40" y2="-40" />
          <polygon points="0,-32 28,0 0,32 -28,0" fill={accent} fillOpacity="0.1" />
        </g>
        <polygon points="0,0 74,0 24,80 0,60" fill="#bae6fd" fillOpacity="0.1" />
        <polygon points="240,0 166,0 216,80 240,60" fill="#bae6fd" fillOpacity="0.1" />
        <circle cx="38" cy="36" r="2.2" fill="#e0f2fe" fillOpacity="0.7" />
        <circle cx="204" cy="48" r="2" fill="#e0f2fe" fillOpacity="0.65" />
        <circle cx="176" cy="24" r="1.6" fill="#bae6fd" fillOpacity="0.7" />
        <circle cx="66" cy="118" r="2" fill="#e0f2fe" fillOpacity="0.5" />
      </svg>
    );
  }

  if (key === 'retro stars' || key === 'future stars') {
    return (
      <svg className="card-art__pattern" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* Synthwave perspective grid + neon slashes */}
        <line x1="0" y1="96" x2="240" y2="96" stroke={accent} strokeOpacity="0.5" strokeWidth="1.4" />
        <line x1="0" y1="112" x2="240" y2="112" stroke={accent} strokeOpacity="0.34" strokeWidth="1" />
        <line x1="0" y1="132" x2="240" y2="132" stroke={accent} strokeOpacity="0.24" strokeWidth="1" />
        <line x1="120" y1="96" x2="10" y2="160" stroke={accent} strokeOpacity="0.24" strokeWidth="1" />
        <line x1="120" y1="96" x2="70" y2="160" stroke={accent} strokeOpacity="0.24" strokeWidth="1" />
        <line x1="120" y1="96" x2="170" y2="160" stroke={accent} strokeOpacity="0.24" strokeWidth="1" />
        <line x1="120" y1="96" x2="230" y2="160" stroke={accent} strokeOpacity="0.24" strokeWidth="1" />
        <circle cx="120" cy="64" r="34" fill="#f472b6" fillOpacity="0.16" stroke={accent} strokeOpacity="0.45" strokeWidth="1.4" />
        <path d="M18 18 L52 6 L40 42 Z" fill={accent} fillOpacity="0.18" />
        <path d="M222 18 L188 6 L200 42 Z" fill="#f472b6" fillOpacity="0.2" />
      </svg>
    );
  }

  if (key === 'ucl') {
    return (
      <svg className="card-art__pattern" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* UCL starball geometric arcs */}
        <circle cx="120" cy="70" r="56" fill="none" stroke={accent} strokeOpacity="0.28" strokeWidth="1.4" />
        <polygon points="120,22 162,52 146,102 94,102 78,52" fill={accent} fillOpacity="0.08" stroke="#e0f2fe" strokeOpacity="0.3" strokeWidth="1.2" />
        <polygon points="120,38 148,58 137,92 103,92 92,58" fill="none" stroke={accent} strokeOpacity="0.26" strokeWidth="1" />
        <path d="M0 30 L240 130" stroke={accent} strokeOpacity="0.16" strokeWidth="18" />
      </svg>
    );
  }

  if (key === 'hall of legends' || key === 'icons' || key === 'glorious eras' || key === 'centurions') {
    return (
      <svg className="card-art__pattern" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* Classical heritage arch + gold filigree */}
        <path d="M46 160 L46 66 Q120 -6 194 66 L194 160" fill={accent} fillOpacity="0.07" stroke={accent} strokeOpacity="0.42" strokeWidth="1.8" />
        <path d="M62 160 L62 72 Q120 12 178 72 L178 160" fill="none" stroke={accent} strokeOpacity="0.26" strokeWidth="1.1" />
        <polygon points="120,16 128,28 120,40 112,28" fill={accent} fillOpacity="0.4" />
        <line x1="16" y1="20" x2="16" y2="148" stroke={accent} strokeOpacity="0.22" strokeWidth="3" />
        <line x1="224" y1="20" x2="224" y2="148" stroke={accent} strokeOpacity="0.22" strokeWidth="3" />
      </svg>
    );
  }

  if (
    key === 'rivals' ||
    key === 'record breakers' ||
    key === 'euro 2024' ||
    key === 'copa américa' ||
    key === 'copa libertadores' ||
    key === 'rivalries' ||
    key === 'unbreakable'
  ) {
    return (
      <svg className="card-art__pattern" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* High-energy rivalry clash split chevrons & speed lines */}
        <polygon points="0,0 132,0 86,160 0,160" fill={accent} fillOpacity="0.11" />
        <path d="M-10 130 L120 26 L250 130" fill="none" stroke={accent} strokeOpacity="0.38" strokeWidth="2.4" />
        <path d="M-10 106 L120 2 L250 106" fill="none" stroke={accent} strokeOpacity="0.22" strokeWidth="1.4" />
        <path d="M-10 154 L120 50 L250 154" fill={accent} fillOpacity="0.09" stroke={accent} strokeOpacity="0.26" strokeWidth="1.4" />
        <line x1="128" y1="0" x2="88" y2="160" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="2" />
        <line x1="10" y1="0" x2="88" y2="160" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="6" />
        <line x1="230" y1="0" x2="152" y2="160" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="6" />
      </svg>
    );
  }

  if (key === 'scream team') {
    return (
      <svg className="card-art__pattern" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* Jagged eerie lightning/web silhouette */}
        <path d="M120 8 L96 62 L134 62 L106 132" fill="none" stroke={accent} strokeOpacity="0.46" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="120" cy="68" r="54" fill="none" stroke={accent} strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="10 6" />
        <polygon points="0,160 62,102 118,160" fill={accent} fillOpacity="0.1" />
        <polygon points="122,160 178,102 240,160" fill={accent} fillOpacity="0.1" />
      </svg>
    );
  }

  if (key === 'street stars') {
    return (
      <svg className="card-art__pattern" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* Urban diagonal spray & court geometry */}
        <line x1="0" y1="140" x2="240" y2="20" stroke={accent} strokeOpacity="0.26" strokeWidth="12" />
        <line x1="0" y1="160" x2="240" y2="40" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="4" />
        <circle cx="120" cy="76" r="44" fill="none" stroke={accent} strokeOpacity="0.35" strokeWidth="1.8" />
        <polygon points="120,26 130,52 158,52 135,68 144,96 120,78 96,96 105,68 82,52 110,52" fill={accent} fillOpacity="0.16" />
      </svg>
    );
  }

  // Default / Anniversary / Founders / Heroes / Flashback
  return (
    <svg className="card-art__pattern" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <polygon points="120,8 214,62 214,152 26,152 26,62" fill={accent} fillOpacity="0.07" stroke={accent} strokeOpacity="0.3" strokeWidth="1.4" />
      <circle cx="120" cy="74" r="46" fill="none" stroke={accent} strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="8 4" />
      <path d="M0 120 L120 40 L240 120" fill="none" stroke={accent} strokeOpacity="0.24" strokeWidth="1.6" />
      <circle cx="48" cy="36" r="2.2" fill={accent} fillOpacity="0.6" />
      <circle cx="192" cy="36" r="2.2" fill={accent} fillOpacity="0.6" />
    </svg>
  );
}

export function CardArtwork({ card, selectedRank, size = 'card' }: CardArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const eventMeta = getEventMeta(card.event);
  const kit = getKitPalette(card.nation, eventMeta.accent);
  const clubCode = getClubInitials(card.club);
  const rankTier = RANK_TIERS[selectedRank];

  const showCustomImage = Boolean(card.imageUrl) && !imgFailed;

  const style = {
    '--art-accent': eventMeta.accent,
    '--art-border': eventMeta.borderColor,
    '--kit-primary': kit.primary,
    '--kit-secondary': kit.secondary,
    '--kit-trim': kit.trim,
    '--art-rank-color': rankTier.color,
  } as CSSProperties;

  return (
    <div className={`card-art card-art--${size}`} style={style}>
      <EventPatternSvg event={card.event} accent={eventMeta.accent} />

      {/* Center glowing halo behind player */}
      <div className="card-art__halo" aria-hidden="true" />

      {showCustomImage ? (
        <img
          src={card.imageUrl}
          alt={card.name}
          className="card-art__photo"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="card-art__silhouette-wrap" aria-hidden="true">
          <svg className="card-art__silhouette" viewBox="0 0 180 156" fill="none">
            <defs>
              <linearGradient id={`kit-${card.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={kit.primary} />
                <stop offset="100%" stopColor={kit.secondary} />
              </linearGradient>
              <linearGradient id={`head-${card.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(241, 245, 249, 0.9)" />
                <stop offset="100%" stopColor="rgba(148, 163, 184, 0.58)" />
              </linearGradient>
            </defs>

            {/* Shoulders & sculpted football jersey */}
            <path
              d="M20 156 C24 114, 42 94, 70 86 L90 98 L110 86 C138 94, 156 114, 160 156 Z"
              fill={`url(#kit-${card.id})`}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.4"
            />
            {/* Collar trim */}
            <path
              d="M68 86 Q90 112 112 86"
              fill="none"
              stroke={kit.trim}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Diagonal jersey design stripe */}
            <path
              d="M46 102 L120 156 L142 156 L62 94 Z"
              fill="rgba(255,255,255,0.12)"
            />
            {/* Neck */}
            <path d="M77 70 L103 70 L106 89 Q90 98 74 89 Z" fill={`url(#head-${card.id})`} opacity="0.82" />
            {/* Stylized head contour */}
            <ellipse cx="90" cy="49" rx="22" ry="26" fill={`url(#head-${card.id})`} />
            {/* Hair crest highlight */}
            <path
              d="M68 44 C68 24, 112 24, 112 44 C106 34, 74 34, 68 44 Z"
              fill="rgba(15, 23, 42, 0.52)"
            />
            {/* Rim light along shoulders */}
            <path
              d="M26 146 C31 114, 48 97, 72 89"
              fill="none"
              stroke={eventMeta.accent}
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M154 146 C149 114, 132 97, 108 89"
              fill="none"
              stroke={eventMeta.accent}
              strokeOpacity="0.45"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Subtle OVR/number emblem on chest */}
            <text
              x="90"
              y="134"
              textAnchor="middle"
              fill="rgba(255,255,255,0.22)"
              fontSize="26"
              fontWeight="800"
              fontFamily="var(--font-display, system-ui, sans-serif)"
            >
              {card.primaryPosition}
            </text>
          </svg>
        </div>
      )}

      {/* Subtle bottom vignette so player name reads cleanly */}
      <div className="card-art__vignette" aria-hidden="true" />

      {/* Nation flag + Club crest chips */}
      <div className="card-art__crests">
        <span className="card-art__crest-chip" title={card.nation}>
          <span role="img" aria-label={card.nation}>{kit.flag}</span>
        </span>
        <span className="card-art__club-chip" title={card.club}>
          {clubCode}
        </span>
      </div>

      {/* Iconic FC Mobile Rank Diamond Gem at bottom seam */}
      {selectedRank > 0 && (
        <div
          className="card-art__rank-gem"
          title={`${rankTier.shortLabel} (+${rankTier.ovrBoost} OVR)`}
          aria-hidden="true"
        >
          <span>{selectedRank}</span>
        </div>
      )}
    </div>
  );
}

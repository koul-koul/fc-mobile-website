import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowUp, ChevronDown, ExternalLink, LayoutGrid, List, Search, SlidersHorizontal,
  Sparkles, Trophy, Upload, X,
} from 'lucide-react';
import seed from './data/cards.json';

export type AltPosition = { position: string; minRank: number | null };
export type Card = {
  id: string; name: string; ovr: number; pos: string; altPositions: AltPosition[];
  event: string | null; club: string | null; nation: string | null; league: string | null;
  season: string | null;
  pac?: number | null; sho?: number | null; pas?: number | null; dri?: number | null;
  def?: number | null; phy?: number | null;
  gkDiv?: number | null; gkHan?: number | null; gkKic?: number | null;
  gkPos?: number | null; gkRef?: number | null; gkSpd?: number | null;
  skill: number | null; weakFoot: number | null; workAtt: string | null; workDef: string | null;
  detailed?: Record<string, number> | null;
  origin: string; sourceName: string; sourceUrl: string; verifiedAt: string;
};

const SEED = seed.cards as unknown as Card[];
const EXTRA_EVENTS = ['Arrivals'];
const POSITIONS = ['GK','LB','CB','RB','LWB','RWB','CDM','LM','CM','RM','CAM','LW','CF','ST','RW'];
const PITCH: Record<string, [number, number]> = {
  GK:[50,92], LB:[14,76], CB:[50,79], RB:[86,76], LWB:[8,62], RWB:[92,62],
  CDM:[50,63], LM:[14,48], CM:[50,50], RM:[86,48], CAM:[50,36],
  LW:[14,20], CF:[50,24], ST:[50,12], RW:[86,20],
};
const ATTRS = [
  ['pac','Pace'],['sho','Shooting'],['pas','Passing'],
  ['dri','Dribbling'],['def','Defending'],['phy','Physical'],
] as const;
type AttrKey = typeof ATTRS[number][0];

const EVENT_STYLE: Record<string, { hue: number; glyph: string }> = {
  Shapeshifters:{hue:275,glyph:'◆'}, Arrivals:{hue:160,glyph:'✦'},
  Heroes:{hue:38,glyph:'★'}, 'Team of the Year':{hue:210,glyph:'♛'},
  Barclaysmen:{hue:350,glyph:'⬢'}, 'POTM 27':{hue:190,glyph:'●'},
  'Outstanding Player':{hue:45,glyph:'▲'}, "The World's Game 26":{hue:130,glyph:'◎'},
};
function eventStyle(event: string | null) {
  if (!event) return { hue: 220, glyph: '○' };
  if (EVENT_STYLE[event]) return EVENT_STYLE[event];
  if (event.includes('Winter Wonders')) return { hue: 200, glyph: '❄' };
  if (event.includes('Rivals')) return { hue: 8, glyph: '⚔' };
  let h = 0; for (const c of event) h = (h * 31 + c.charCodeAt(0)) % 360;
  return { hue: h, glyph: '◆' };
}

/** Original event emblem (not EA artwork): a simple geometric badge per event. */
function Emblem({ event, size = 34 }: { event: string | null; size?: number }) {
  const { hue, glyph } = eventStyle(event);
  return (
    <span className="emblem" style={{ width: size, height: size, fontSize: size * 0.44,
      background: `linear-gradient(145deg,hsl(${hue} 70% 42%),hsl(${(hue + 50) % 360} 75% 26%))` }}
      aria-hidden="true">{glyph}</span>
  );
}

function initials(name: string) {
  return name.replace(/[^A-Za-zÀ-ÿ .'-]/g, '').split(/\s+/).filter(Boolean)
    .slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const uniq = (xs: (string | null)[]) => [...new Set(xs.filter(Boolean) as string[])].sort();

export default function App() {
  const [imported, setImported] = useState<Card[]>(() => {
    try { return JSON.parse(localStorage.getItem('fcm-imported-cards') || '[]'); } catch { return []; }
  });
  const cards = useMemo(() => {
    const byId = new Map(SEED.map((c) => [c.id, c]));
    for (const c of imported) byId.set(c.id, c);
    return [...byId.values()];
  }, [imported]);

  const [query, setQuery] = useState('');
  const [showSuggest, setShowSuggest] = useState(false);
  const [position, setPosition] = useState<string | null>(null);
  const [inclRankUp, setInclRankUp] = useState(true);
  const [rank, setRank] = useState(0);
  const [event, setEvent] = useState<string | null>(null);
  const [nation, setNation] = useState('');
  const [club, setClub] = useState('');
  const [ovrMin, setOvrMin] = useState(70);
  const [ovrMax, setOvrMax] = useState(130);
  const [skillMin, setSkillMin] = useState(0);
  const [weakMin, setWeakMin] = useState(0);
  const [attrMin, setAttrMin] = useState<Record<AttrKey, number>>(
    { pac:0, sho:0, pas:0, dri:0, def:0, phy:0 });
  const [sort, setSort] = useState('ovr-desc');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [selected, setSelected] = useState<Card | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [loading, setLoading] = useState(true);
  const searchRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => { const t = setTimeout(() => setLoading(false), 350); return () => clearTimeout(t); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault(); searchRef.current?.focus();
      }
      if (e.key === 'Escape') { setSelected(null); setShowImport(false); setShowSuggest(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const events = useMemo(() => [...new Set([...uniq(cards.map((c) => c.event)), ...EXTRA_EVENTS])].sort(), [cards]);
  const nations = useMemo(() => uniq(cards.map((c) => c.nation)), [cards]);
  const clubs = useMemo(() => uniq(cards.map((c) => c.club)), [cards]);
  const topOvr = Math.max(...cards.map((c) => c.ovr));

  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    const q = norm(query);
    return cards.filter((c) => norm(c.name).includes(q)).slice(0, 8);
  }, [query, cards]);

  const results = useMemo(() => {
    const q = norm(query.trim());
    const out = cards.filter((c) => {
      if (q && !norm(`${c.name} ${c.club ?? ''} ${c.nation ?? ''} ${c.event ?? ''}`).includes(q)) return false;
      if (position) {
        const base = c.pos === position;
        const alt = inclRankUp && c.altPositions.some((a) => a.position === position);
        if (!base && !alt) return false;
      }
      if (event && c.event !== event) return false;
      if (nation && c.nation !== nation) return false;
      if (club && c.club !== club) return false;
      if (c.ovr < ovrMin || c.ovr > ovrMax) return false;
      if (skillMin && (c.skill ?? 0) < skillMin) return false;
      if (weakMin && (c.weakFoot ?? 0) < weakMin) return false;
      for (const [k] of ATTRS) if (attrMin[k] && (c[k] ?? 0) < attrMin[k]) return false;
      return true;
    });
    const by: Record<string, (a: Card, b: Card) => number> = {
      'ovr-desc': (a, b) => b.ovr - a.ovr, 'ovr-asc': (a, b) => a.ovr - b.ovr,
      name: (a, b) => a.name.localeCompare(b.name),
      pac: (a, b) => (b.pac ?? 0) - (a.pac ?? 0), sho: (a, b) => (b.sho ?? 0) - (a.sho ?? 0),
      dri: (a, b) => (b.dri ?? 0) - (a.dri ?? 0),
    };
    return out.sort(by[sort] ?? by['ovr-desc']);
  }, [cards, query, position, inclRankUp, event, nation, club, ovrMin, ovrMax, skillMin, weakMin, attrMin, sort]);

  // GSAP: transform-only stagger (never opacity, so cards can't get stuck invisible).
  useEffect(() => {
    if (!gridRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(gridRef.current.children, { y: 14 }, { y: 0, duration: 0.45, stagger: 0.03, ease: 'power2.out', clearProps: 'transform' });
  }, [results, view, loading]);

  const eventCards = event ? cards.filter((c) => c.event === event) : [];
  const eventTop = eventCards.length ? eventCards.reduce((a, b) => (b.ovr > a.ovr ? b : a)) : null;
  const clearAll = () => {
    setQuery(''); setPosition(null); setEvent(null); setNation(''); setClub('');
    setOvrMin(70); setOvrMax(130); setSkillMin(0); setWeakMin(0);
    setAttrMin({ pac:0, sho:0, pas:0, dri:0, def:0, phy:0 });
  };

  return (
    <div className="app">
      <header className="header">
        <div className="brand"><Trophy size={20} /><span>FC Mobile Player Search</span></div>
        <div className="search-wrap">
          <Search size={16} />
          <input ref={searchRef} value={query} placeholder="Search a player…  ( / )" aria-label="Search players"
            onChange={(e) => { setQuery(e.target.value); setShowSuggest(true); }}
            onFocus={() => setShowSuggest(true)} onBlur={() => setTimeout(() => setShowSuggest(false), 150)} />
          {query && <button className="icon-btn" aria-label="Clear search" onClick={() => setQuery('')}><X size={15} /></button>}
          {showSuggest && suggestions.length > 0 && (
            <ul className="suggestions">
              {suggestions.map((c) => (
                <li key={c.id}><button onMouseDown={() => { setSelected(c); setShowSuggest(false); }}>
                  <strong>{c.name}</strong><span>{c.ovr} {c.pos}{c.event ? ` · ${c.event}` : ''}</span>
                </button></li>
              ))}
            </ul>
          )}
        </div>
        <button className="btn ghost" onClick={() => setShowImport(true)}><Upload size={15} /> Import</button>
      </header>

      <main>
        <section className="hero">
          <h1>Find your next signing</h1>
          <p>{cards.length} verified cards · {events.length} events · top OVR {topOvr}.
            Search by the position a player only unlocks after rank-up — not just their base position.</p>
        </section>

        <section className="events" aria-label="Events">
          <button className={`event-chip ${!event ? 'active' : ''}`} onClick={() => setEvent(null)}>
            <Sparkles size={16} /> All events</button>
          {events.map((ev) => (
            <button key={ev} className={`event-chip ${event === ev ? 'active' : ''}`}
              onClick={() => setEvent(event === ev ? null : ev)}>
              <Emblem event={ev} size={22} /> {ev}
              <span className="count">{cards.filter((c) => c.event === ev).length}</span>
            </button>
          ))}
        </section>

        {event && (
          <section className="event-banner" style={{ ['--hue' as string]: eventStyle(event).hue }}>
            <Emblem event={event} size={72} />
            <div>
              <h2>{event}</h2>
              <p>{eventCards.length} verified card{eventCards.length === 1 ? '' : 's'} in this database
                {eventTop ? <> · top card: <button className="link" onClick={() => setSelected(eventTop)}>
                  {eventTop.name} ({eventTop.ovr} {eventTop.pos})</button></> : ' yet — import or check back as coverage grows.'}</p>
            </div>
            <button className="icon-btn" aria-label="Clear event" onClick={() => setEvent(null)}><X size={16} /></button>
          </section>
        )}

        <section className="toolbar">
          <div className="toggle" role="group" aria-label="Rank-up position search">
            <button className={!inclRankUp ? 'active' : ''} onClick={() => setInclRankUp(false)}>Base only</button>
            <button className={inclRankUp ? 'active' : ''} onClick={() => setInclRankUp(true)}>
              <ArrowUp size={13} /> Incl. rank-up</button>
          </div>
          <label className="rank">Rank
            <span className="rank-btns">{[0,1,2,3,4,5,6].map((r) => (
              <button key={r} className={rank === r ? 'active' : ''} onClick={() => setRank(r)}
                aria-pressed={rank === r}>{r}</button>))}</span>
          </label>
          <button className="btn ghost" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}>
            <SlidersHorizontal size={15} /> Filters <ChevronDown size={14} /></button>
          <label className="sort">Sort
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="ovr-desc">OVR ↓</option><option value="ovr-asc">OVR ↑</option>
              <option value="name">Name</option><option value="pac">Pace</option>
              <option value="sho">Shooting</option><option value="dri">Dribbling</option>
            </select></label>
          <div className="toggle" role="group" aria-label="View">
            <button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')} aria-label="Card view"><LayoutGrid size={15} /></button>
            <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')} aria-label="List view"><List size={15} /></button>
          </div>
        </section>

        {showFilters && (
          <section className="filters">
            <div className="pitch" aria-label="Filter by position">
              {POSITIONS.map((p) => (
                <button key={p} className={position === p ? 'active' : ''}
                  style={{ left: `${PITCH[p][0]}%`, top: `${PITCH[p][1]}%` }}
                  aria-pressed={position === p} aria-label={`Position ${p}`}
                  onClick={() => setPosition(position === p ? null : p)}>{p}</button>
              ))}
            </div>
            <div className="filter-fields">
              <label>Event<select value={event ?? ''} onChange={(e) => setEvent(e.target.value || null)}>
                <option value="">Any event</option>{events.map((e) => <option key={e}>{e}</option>)}</select></label>
              <label>Nation<select value={nation} onChange={(e) => setNation(e.target.value)}>
                <option value="">Any nation</option>{nations.map((n) => <option key={n}>{n}</option>)}</select></label>
              <label>Club<select value={club} onChange={(e) => setClub(e.target.value)}>
                <option value="">Any club</option>{clubs.map((n) => <option key={n}>{n}</option>)}</select></label>
              <label>Min OVR {ovrMin}<input type="range" min={60} max={130} value={ovrMin}
                onChange={(e) => setOvrMin(+e.target.value)} /></label>
              <label>Max OVR {ovrMax}<input type="range" min={60} max={130} value={ovrMax}
                onChange={(e) => setOvrMax(+e.target.value)} /></label>
              <label>Skill moves ≥<select value={skillMin} onChange={(e) => setSkillMin(+e.target.value)}>
                {[0,2,3,4,5].map((n) => <option key={n} value={n}>{n || 'Any'}</option>)}</select></label>
              <label>Weak foot ≥<select value={weakMin} onChange={(e) => setWeakMin(+e.target.value)}>
                {[0,2,3,4,5].map((n) => <option key={n} value={n}>{n || 'Any'}</option>)}</select></label>
              {ATTRS.map(([k, label]) => (
                <label key={k}>{label} ≥ {attrMin[k] || '—'}
                  <input type="range" min={0} max={170} step={5} value={attrMin[k]}
                    onChange={(e) => setAttrMin({ ...attrMin, [k]: +e.target.value })} /></label>
              ))}
              <button className="btn" onClick={clearAll}>Clear all filters</button>
            </div>
          </section>
        )}

        <p className="result-count">{results.length} card{results.length === 1 ? '' : 's'}
          {position && <> at <strong>{position}</strong>{inclRankUp ? ' (incl. rank-up unlocks)' : ' (base only)'}</>}
          {rank > 0 && <> · showing Rank {rank} OVR</>}</p>

        {loading ? (
          <div className="grid">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" />)}</div>
        ) : results.length === 0 ? (
          <div className="empty"><p>No verified cards match those filters yet.</p>
            <button className="btn" onClick={clearAll}>Clear filters</button></div>
        ) : view === 'grid' ? (
          <div className="grid" ref={gridRef}>
            {results.map((c) => <PlayerCard key={c.id} card={c} rank={rank} position={position}
              onOpen={() => setSelected(c)} />)}
          </div>
        ) : (
          <div className="list" ref={gridRef}>
            {results.map((c) => (
              <button key={c.id} className="row" onClick={() => setSelected(c)}>
                <Emblem event={c.event} size={30} />
                <strong>{c.name}</strong>
                <span>{c.ovr + rank} {c.pos}</span>
                <span className="muted">{c.event ?? 'Base'}{c.club ? ` · ${c.club}` : ''}</span>
                {position && c.pos !== position && <span className="badge"><ArrowUp size={11} /> {position} after rank-up</span>}
                <span className="muted attrs">{ATTRS.map(([k, l]) => c[k] ? `${l.slice(0,3).toUpperCase()} ${c[k]}` : '').filter(Boolean).join('  ')}</span>
              </button>
            ))}
          </div>
        )}
      </main>

      <footer>
        <p><strong>Coverage, honestly:</strong> {seed.coverage.note} Cards link to their verification
          source. This is a fan-made tool — not affiliated with EA. No official EA art or logos are used;
          card frames and event emblems are original. Community databases are linked, never scraped.</p>
        <p>Design picks from the arsenal: <a href="https://github.com/pbakaus/impeccable" target="_blank" rel="noreferrer">Impeccable</a> /{' '}
          <a href="https://github.com/heydamir/unslop" target="_blank" rel="noreferrer">unslop</a> (taste),{' '}
          <a href="https://github.com/shadcn-ui/ui" target="_blank" rel="noreferrer">shadcn/ui</a> (components),{' '}
          <a href="https://github.com/greensock/GSAP" target="_blank" rel="noreferrer">GSAP</a> (motion).</p>
      </footer>

      {selected && <Detail card={selected} rank={rank} all={cards}
        onClose={() => setSelected(null)} onOpen={setSelected} />}
      {showImport && <ImportModal importedCount={imported.length}
        onClose={() => setShowImport(false)}
        onImport={(cs) => {
          const next = [...imported.filter((i) => !cs.some((c) => c.id === i.id)), ...cs];
          setImported(next); localStorage.setItem('fcm-imported-cards', JSON.stringify(next));
        }}
        onClear={() => { setImported([]); localStorage.removeItem('fcm-imported-cards'); }} />}
    </div>
  );
}

function PlayerCard({ card, rank, position, onOpen }: {
  card: Card; rank: number; position: string | null; onOpen: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const { hue } = eventStyle(card.event);
  const tilt = (e: React.PointerEvent) => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -8}deg`);
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
    el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
  };
  return (
    <button ref={ref} className="card" onClick={onOpen} onPointerMove={tilt}
      onPointerLeave={() => { ref.current?.style.setProperty('--rx', '0deg'); ref.current?.style.setProperty('--ry', '0deg'); }}
      style={{ ['--hue' as string]: hue }} aria-label={`${card.name}, ${card.ovr} ${card.pos}`}>
      <span className="card-top">
        <span className="ovr">{card.ovr + rank}<small>{card.pos}</small></span>
        <Emblem event={card.event} size={30} />
      </span>
      <span className="avatar" aria-hidden="true">{initials(card.name)}</span>
      <span className="card-name">{card.name}</span>
      <span className="card-sub">{card.event ?? 'Base card'}{card.nation ? ` · ${card.nation}` : ''}</span>
      {card.altPositions.length > 0 && (
        <span className="alt-pos">{card.altPositions.map((a) => (
          <span key={a.position} className={`badge ${position === a.position ? 'hot' : ''}`}>
            <ArrowUp size={11} /> {a.position} after rank-up</span>))}</span>
      )}
      <span className="card-attrs">
        {(card.pos === 'GK'
          ? [['DIV',card.gkDiv],['HAN',card.gkHan],['KIC',card.gkKic],['REF',card.gkRef],['POS',card.gkPos],['SPD',card.gkSpd]]
          : ATTRS.map(([k, l]) => [l.slice(0, 3).toUpperCase(), card[k]] as [string, number | null | undefined])
        ).map(([l, v]) => <span key={l as string}><b>{v ?? '—'}</b>{l}</span>)}
      </span>
    </button>
  );
}

function AttrBars({ rows }: { rows: [string, number | null | undefined][] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(ref.current.querySelectorAll('.bar i'), { scaleX: 0 },
      { scaleX: 1, transformOrigin: 'left', duration: 0.6, stagger: 0.04, ease: 'power2.out' });
  }, []);
  return (
    <div className="bars" ref={ref}>
      {rows.map(([label, v]) => (
        <div key={label} className="bar-row"><span>{label}</span>
          <span className="bar"><i style={{ width: `${Math.min(100, ((v ?? 0) / 170) * 100)}%` }} /></span>
          <b>{v ?? '—'}</b></div>
      ))}
    </div>
  );
}

function Detail({ card, rank, all, onClose, onOpen }: {
  card: Card; rank: number; all: Card[]; onClose: () => void; onOpen: (c: Card) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      gsap.fromTo(ref.current, { y: 24 }, { y: 0, duration: 0.4, ease: 'power2.out', clearProps: 'transform' });
  }, [card.id]);
  const versions = all.filter((c) => c.name === card.name && c.id !== card.id);
  const main: [string, number | null | undefined][] = card.pos === 'GK'
    ? [['Diving',card.gkDiv],['Handling',card.gkHan],['Kicking',card.gkKic],['Positioning',card.gkPos],['Reflexes',card.gkRef],['Speed',card.gkSpd]]
    : ATTRS.map(([k, l]) => [l, card[k]] as [string, number | null | undefined]);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="detail" ref={ref} role="dialog" aria-modal="true" aria-label={card.name}
        onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <div className="detail-head">
          <Emblem event={card.event} size={56} />
          <div><h2>{card.name}</h2>
            <p>{card.ovr + rank} OVR · {card.pos}{rank ? ` (Rank ${rank})` : ''}
              {card.event ? ` · ${card.event}` : ' · Base card'}
              {card.club ? ` · ${card.club}` : ''}{card.nation ? ` · ${card.nation}` : ''}
              {card.league ? ` · ${card.league}` : ''}{card.season ? ` · ${card.season}` : ''}</p>
            {(card.skill || card.weakFoot || card.workAtt) && (
              <p className="muted">{card.skill ? `${card.skill}★ skill moves ` : ''}
                {card.weakFoot ? `· ${card.weakFoot}★ weak foot ` : ''}
                {card.workAtt ? `· Work rates ${card.workAtt}/${card.workDef ?? '—'}` : ''}</p>)}
          </div>
        </div>
        <h3>Positions by rank</h3>
        <table className="rank-table"><tbody>
          {[0,1,2,3,4,5,6].map((r) => (
            <tr key={r} className={r === rank ? 'current' : ''}><td>Rank {r}</td>
              <td>{card.pos}{r > 0 && card.altPositions.length
                ? `, ${card.altPositions.map((a) => a.position).join(', ')} (unlocked on rank-up)` : ''}</td>
              <td>{card.ovr + r} OVR</td></tr>
          ))}
        </tbody></table>
        <h3>Attributes</h3>
        <AttrBars rows={main} />
        {card.detailed && (<><h3>Detailed attributes</h3>
          <AttrBars rows={Object.entries(card.detailed)} /></>)}
        {versions.length > 0 && (<><h3>Other versions</h3>
          <div className="versions">{versions.map((v) => (
            <button key={v.id} className="btn ghost" onClick={() => onOpen(v)}>
              <Emblem event={v.event} size={20} /> {v.ovr} {v.pos} · {v.event ?? 'Base'}</button>))}</div></>)}
        <p className="source">Verified {new Date(card.verifiedAt).toLocaleDateString()} via{' '}
          <a href={card.sourceUrl} target="_blank" rel="noreferrer">{card.sourceName} <ExternalLink size={12} /></a>
          {' '}· origin: {card.origin}. Unknown fields are left blank, never guessed.</p>
      </div>
    </div>
  );
}

function ImportModal({ onClose, onImport, onClear, importedCount }: {
  onClose: () => void; onImport: (c: Card[]) => void; onClear: () => void; importedCount: number;
}) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const run = () => {
    try {
      const parsed = JSON.parse(text);
      const arr = Array.isArray(parsed) ? parsed : parsed.cards;
      if (!Array.isArray(arr)) throw new Error('Expected a JSON array of cards, or {"cards": [...]}.');
      const valid: Card[] = arr.map((raw: Record<string, unknown>, i: number) => {
        if (!raw.name || !raw.pos || typeof raw.ovr !== 'number')
          throw new Error(`Card ${i + 1} needs at least name, pos and numeric ovr.`);
        return {
          id: String(raw.id ?? `${String(raw.name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${raw.ovr}-${String(raw.pos).toLowerCase()}-imported`),
          name: String(raw.name), ovr: raw.ovr as number, pos: String(raw.pos),
          altPositions: Array.isArray(raw.altPositions) ? raw.altPositions as AltPosition[] : [],
          event: (raw.event as string) ?? null, club: (raw.club as string) ?? null,
          nation: (raw.nation as string) ?? null, league: (raw.league as string) ?? null,
          season: (raw.season as string) ?? null,
          pac: raw.pac as number, sho: raw.sho as number, pas: raw.pas as number,
          dri: raw.dri as number, def: raw.def as number, phy: raw.phy as number,
          skill: (raw.skill as number) ?? null, weakFoot: (raw.weakFoot as number) ?? null,
          workAtt: (raw.workAtt as string) ?? null, workDef: (raw.workDef as string) ?? null,
          origin: 'import', sourceName: String(raw.sourceName ?? 'Local import'),
          sourceUrl: String(raw.sourceUrl ?? '#'), verifiedAt: new Date().toISOString(),
        };
      });
      onImport(valid); onClose();
    } catch (e) { setError(e instanceof Error ? e.message : 'Invalid JSON.'); }
  };
  return (
    <div className="overlay" onClick={onClose}>
      <div className="detail" role="dialog" aria-modal="true" aria-label="Import cards"
        onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <h2>Add / import cards</h2>
        <p className="muted">This standalone build has no backend, so imports are validated in your
          browser and stored in localStorage on this device only. Paste a JSON array of cards
          (name, pos, ovr required; altPositions, event, attributes, sourceName/sourceUrl optional).</p>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10}
          placeholder='[{"name":"Example Player","ovr":120,"pos":"ST","altPositions":[{"position":"LW","minRank":null}],"event":"Arrivals","pac":150,"sho":148}]' />
        {error && <p className="error">{error}</p>}
        <div className="row-actions">
          <button className="btn primary" onClick={run}>Import cards</button>
          {importedCount > 0 && <button className="btn ghost" onClick={onClear}>
            Remove {importedCount} imported</button>}
        </div>
      </div>
    </div>
  );
}

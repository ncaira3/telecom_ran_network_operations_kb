import { useState, useMemo } from 'react';

export interface RFConcept {
  id: string; name: string; shortName?: string; emoji: string;
  category: string; plainEnglish: string; analogy: string;
  formula?: string; typicalValues: string; unit?: string;
  whyItMatters?: string; gotchas?: string[]; relatedConcepts?: string[];
}

interface Props { concepts?: RFConcept[] }

const CAT_META: { id: string; label: string; color: string }[] = [
  { id:'all',            label:'All',           color:'#60a5fa' },
  { id:'signal-quality', label:'Signal Quality', color:'#34d399' },
  { id:'coverage',       label:'Coverage',       color:'#3b82f6' },
  { id:'interference',   label:'Interference',   color:'#f59e0b' },
  { id:'antenna',        label:'Antenna & RF',   color:'#a78bfa' },
  { id:'capacity',       label:'Capacity',       color:'#fb923c' },
  { id:'planning',       label:'Planning',       color:'#2dd4bf' },
  { id:'advanced',       label:'Advanced/SON',   color:'#818cf8' },
];

const CAT_COLOR: Record<string, string> = Object.fromEntries(CAT_META.map(c => [c.id, c.color]));

export function RfFundamentals({ concepts = [] }: Props) {
  const [cat, setCat] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<RFConcept | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return concepts.filter(c =>
      (cat === 'all' || c.category === cat) &&
      (!q || c.name.toLowerCase().includes(q) || c.shortName?.toLowerCase().includes(q) || c.plainEnglish.toLowerCase().includes(q))
    );
  }, [concepts, cat, search]);

  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden', background: '#07101e' }}>
      {/* Left: grid */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#07101e' }}>
        {/* Filters */}
        <div style={{ padding: '16px 20px 12px', borderBottom: '1px solid #162032', flexShrink: 0, background: '#080f1c' }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search RF concepts…"
              style={{ flex: 1, height: 34, background: '#0d1829', border: '1px solid #1e3048', borderRadius: 7, color: '#c8daf0', fontSize: 12.5, padding: '0 12px', outline: 'none' }}
            />
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {CAT_META.map(c => (
              <button key={c.id} onClick={() => setCat(c.id)} style={{
                padding: '4px 10px', fontSize: 11, fontWeight: 600, borderRadius: 12,
                background: cat === c.id ? c.color + '20' : 'transparent',
                border: `1px solid ${cat === c.id ? c.color + '60' : '#1e3048'}`,
                color: cat === c.id ? c.color : '#4a6a88', cursor: 'pointer',
              }}>
                <span style={{ display:'inline-block', width:7, height:7, borderRadius:'50%', background: cat === c.id ? c.color : '#3a5575', marginRight:5, verticalAlign:'middle' }} />
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Card grid */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
          {filtered.length === 0 ? (
            <div style={{ color: '#3a5575', textAlign: 'center', paddingTop: 40, fontSize: 13 }}>No concepts match</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
              {filtered.map(c => (
                <RfCard key={c.id} concept={c} isSelected={selected?.id === c.id} onSelect={() => setSelected(s => s?.id === c.id ? null : c)} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: detail */}
      {selected && (
        <div style={{ width: 420, flexShrink: 0, borderLeft: '1px solid #162032', overflowY: 'auto', background: '#080f1c' }}>
          <RfDetail concept={selected} onClose={() => setSelected(null)} />
        </div>
      )}
    </div>
  );
}

function RfCard({ concept, isSelected, onSelect }: { concept: RFConcept; isSelected: boolean; onSelect: () => void }) {
  const [hov, setHov] = useState(false);
  const color = CAT_COLOR[concept.category] ?? '#60a5fa';
  return (
    <button
      onClick={onSelect}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', flexDirection: 'column', gap: 8, padding: '14px 14px',
        background: isSelected ? color + '18' : hov ? '#0d1829' : '#08131f',
        border: `1px solid ${isSelected ? color + '60' : '#1a2d44'}`,
        borderRadius: 10, cursor: 'pointer', textAlign: 'left', transition: 'all 0.12s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 3, height: 32, borderRadius: 2, background: color, flexShrink: 0 }} />
        <div>
          {concept.shortName && (
            <div style={{ fontSize: 11, fontWeight: 700, color, fontFamily: 'monospace' }}>{concept.shortName}</div>
          )}
          <div style={{ fontSize: 12.5, fontWeight: 600, color: '#c8daf0', lineHeight: 1.2 }}>{concept.name}</div>
        </div>
      </div>
      <div style={{ fontSize: 11.5, color: '#4a6080', lineHeight: 1.6 }}>
        {concept.plainEnglish.slice(0, 90)}{concept.plainEnglish.length > 90 ? '…' : ''}
      </div>
      {concept.typicalValues && (
        <div style={{ fontSize: 10.5, color: color, fontFamily: 'monospace', background: color + '10', borderRadius: 4, padding: '3px 7px', marginTop: 2 }}>
          {concept.typicalValues.slice(0, 50)}
        </div>
      )}
    </button>
  );
}

function RfDetail({ concept, onClose }: { concept: RFConcept; onClose: () => void }) {
  const color = CAT_COLOR[concept.category] ?? '#60a5fa';
  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 4, height: 40, borderRadius: 2, background: color, flexShrink: 0 }} />
          <div>
            {concept.shortName && <div style={{ fontSize: 12, fontWeight: 700, color, fontFamily: 'monospace' }}>{concept.shortName}</div>}
            <div style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f0', lineHeight: 1.2 }}>{concept.name}</div>
          </div>
        </div>
        <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#4a6a88', cursor: 'pointer', padding: 8, display: 'flex', alignItems: 'center', minWidth: 36, minHeight: 36, borderRadius: 6 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
        </button>
      </div>

      <S title="Plain English"><p style={{ fontSize: 13, color: '#9bbdd8', lineHeight: 1.75, margin: 0 }}>{concept.plainEnglish}</p></S>

      <S title="Think of it like…">
        <div style={{ background: color + '0d', border: `1px solid ${color}25`, borderRadius: 8, padding: '10px 13px', fontSize: 12.5, color: '#c8daf0', lineHeight: 1.7, fontStyle: 'italic' }}>
          {concept.analogy}
        </div>
      </S>

      {concept.formula && (
        <S title="Formula">
          <div style={{ fontFamily: 'monospace', fontSize: 12.5, color: color, background: '#0d1829', border: `1px solid ${color}30`, borderRadius: 8, padding: '10px 13px', lineHeight: 1.6 }}>
            {concept.formula}
          </div>
        </S>
      )}

      <S title="Typical Values">
        <div style={{ fontSize: 12.5, color: '#7899bb', background: '#0d1829', border: '1px solid #1e3048', borderRadius: 8, padding: '10px 13px', lineHeight: 1.6 }}>
          {concept.typicalValues}
        </div>
      </S>

      {concept.whyItMatters && (
        <S title="Why it matters">
          <div style={{ display: 'flex', gap: 8 }}>
            <span style={{ color: color, fontSize: 16, flexShrink: 0 }}>⚡</span>
            <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.7, margin: 0 }}>{concept.whyItMatters}</p>
          </div>
        </S>
      )}

      {concept.gotchas && concept.gotchas.length > 0 && (
        <S title="Watch out for">
          {concept.gotchas.map((g, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, fontSize: 12.5, color: '#7899bb', lineHeight: 1.5, marginBottom: 6 }}>
              <span style={{ color: '#f59e0b', flexShrink: 0 }}>⚠</span> {g}
            </div>
          ))}
        </S>
      )}
    </div>
  );
}

function S({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#5a7a95', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8 }}>{title}</div>
      {children}
    </div>
  );
}

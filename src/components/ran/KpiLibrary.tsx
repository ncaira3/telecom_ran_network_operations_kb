import { useState, useMemo } from 'react';

export interface KPI {
  id: string; name: string; shortName: string;
  category: string; rat: string; unit: string;
  formula: string; goodThreshold: string; badThreshold: string;
  description: string; whatItMeans?: string;
  commonCauses?: string[]; quickChecks?: string[];
  relatedKpis?: string[]; counterExample?: string;
}

interface Props { kpis?: KPI[] }

const CATEGORIES = [
  { id: 'all',             label: 'All',            color: '#60a5fa' },
  { id: 'accessibility',   label: 'Accessibility',  color: '#34d399' },
  { id: 'retainability',   label: 'Retainability',  color: '#f59e0b' },
  { id: 'integrity',       label: 'Integrity',      color: '#a78bfa' },
  { id: 'mobility',        label: 'Mobility',       color: '#2dd4bf' },
  { id: 'availability',    label: 'Availability',   color: '#818cf8' },
  { id: 'voice',           label: 'Voice/VoLTE',    color: '#ec4899' },
  { id: 'capacity',        label: 'Capacity',       color: '#fb923c' },
];

const CAT_COLOR: Record<string, string> = Object.fromEntries(CATEGORIES.map(c => [c.id, c.color]));

export function KpiLibrary({ kpis = [] }: Props) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('all');
  const [rat, setRat] = useState<'All' | 'LTE' | '5G NR'>('All');
  const [selected, setSelected] = useState<KPI | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return kpis.filter(k =>
      (cat === 'all' || k.category === cat) &&
      (rat === 'All' || k.rat === rat || k.rat === 'Both') &&
      (!q || k.name.toLowerCase().includes(q) || k.shortName.toLowerCase().includes(q) || k.description?.toLowerCase().includes(q))
    );
  }, [kpis, cat, rat, search]);

  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden', background: '#07101e' }}>
      {/* Left: list */}
      <div style={{ width: selected ? 460 : '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', transition: 'width 0.2s' }}>
        {/* Filters */}
        <div style={{ padding: '16px 20px 12px', borderBottom: '1px solid #162032', flexShrink: 0, background: '#080f1c' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search KPIs…"
              style={{ flex: 1, height: 34, background: '#0d1829', border: '1px solid #1e3048', borderRadius: 7, color: '#c8daf0', fontSize: 12.5, padding: '0 12px', outline: 'none' }}
            />
            <div style={{ display: 'flex', gap: 4 }}>
              {(['All', 'LTE', '5G NR'] as const).map(r => (
                <button key={r} onClick={() => setRat(r)} style={{
                  padding: '5px 10px', fontSize: 11, fontWeight: 600, borderRadius: 6,
                  background: rat === r ? '#1e3a5e' : '#0d1829',
                  border: `1px solid ${rat === r ? '#3b82f6' : '#1e3048'}`,
                  color: rat === r ? '#60a5fa' : '#4a6a88', cursor: 'pointer',
                }}>{r}</button>
              ))}
            </div>
          </div>
          {/* Category tabs */}
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {CATEGORIES.map(c => (
              <button key={c.id} onClick={() => setCat(c.id)} style={{
                padding: '4px 10px', fontSize: 11, fontWeight: 600, borderRadius: 12,
                background: cat === c.id ? c.color + '20' : 'transparent',
                border: `1px solid ${cat === c.id ? c.color + '60' : '#1e3048'}`,
                color: cat === c.id ? c.color : '#4a6a88', cursor: 'pointer',
              }}>{c.label}</button>
            ))}
          </div>
          <div style={{ fontSize: 10, color: '#2a3d54', marginTop: 8 }}>{filtered.length} KPIs shown</div>
        </div>

        {/* KPI rows */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#3a5575', fontSize: 13 }}>
              No KPIs match your search
            </div>
          ) : (
            filtered.map(kpi => (
              <KpiRow key={kpi.id} kpi={kpi} isSelected={selected?.id === kpi.id} onSelect={() => setSelected(s => s?.id === kpi.id ? null : kpi)} />
            ))
          )}
        </div>
      </div>

      {/* Right: detail panel */}
      {selected && (
        <div style={{ width: 420, flexShrink: 0, borderLeft: '1px solid #162032', overflowY: 'auto', background: '#080f1c' }}>
          <KpiDetail kpi={selected} onClose={() => setSelected(null)} />
        </div>
      )}
    </div>
  );
}

function KpiRow({ kpi, isSelected, onSelect }: { kpi: KPI; isSelected: boolean; onSelect: () => void }) {
  const [hov, setHov] = useState(false);
  const color = CAT_COLOR[kpi.category] ?? '#60a5fa';
  return (
    <div
      onClick={onSelect}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 14, padding: '11px 20px',
        cursor: 'pointer', background: isSelected ? color + '10' : hov ? 'rgba(255,255,255,0.03)' : 'transparent',
        borderLeft: isSelected ? `3px solid ${color}` : '3px solid transparent',
        borderBottom: '1px solid #10192a', transition: 'background 0.1s',
      }}
    >
      {/* Category dot + short name */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 52, flexShrink: 0 }}>
        <span style={{
          fontSize: 10, fontWeight: 700, color, background: color + '18',
          border: `1px solid ${color}30`, borderRadius: 4, padding: '2px 5px',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 52,
        }}>{kpi.shortName}</span>
        <span style={{
          fontSize: 9, color: '#2e4a68', background: '#0d1829', border: '1px solid #1e3048',
          borderRadius: 3, padding: '1px 5px',
        }}>{kpi.rat}</span>
      </div>
      {/* Name + description */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: isSelected ? '#edf4ff' : '#c8daf0', lineHeight: 1.3 }}>{kpi.name}</div>
        <div style={{ fontSize: 11, color: '#4a6080', marginTop: 2, lineHeight: 1.4, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
          {kpi.description}
        </div>
      </div>
      {/* Thresholds */}
      <div style={{ flexShrink: 0, textAlign: 'right' }}>
        <div style={{ fontSize: 10.5, color: '#10b981', fontWeight: 600 }}>{kpi.goodThreshold}</div>
        <div style={{ fontSize: 10.5, color: '#f87171', fontWeight: 600 }}>{kpi.badThreshold}</div>
      </div>
    </div>
  );
}

function KpiDetail({ kpi, onClose }: { kpi: KPI; onClose: () => void }) {
  const color = CAT_COLOR[kpi.category] ?? '#60a5fa';
  return (
    <div style={{ padding: '20px 20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
        <div>
          <span style={{ fontSize: 10, fontWeight: 700, color, background: color + '18', border: `1px solid ${color}30`, borderRadius: 4, padding: '2px 8px' }}>
            {kpi.shortName}
          </span>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f0', marginTop: 8, lineHeight: 1.3 }}>{kpi.name}</div>
          <div style={{ fontSize: 11, color: '#4a6080', marginTop: 4 }}>{kpi.category} · {kpi.rat} · {kpi.unit}</div>
        </div>
        <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#3a5575', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>×</button>
      </div>

      <Sec title="Description"><p style={{ fontSize: 13, color: '#9bbdd8', lineHeight: 1.7, margin: 0 }}>{kpi.description}</p></Sec>
      {kpi.whatItMeans && <Sec title="Why it matters"><p style={{ fontSize: 13, color: '#9bbdd8', lineHeight: 1.7, margin: 0 }}>{kpi.whatItMeans}</p></Sec>}

      <Sec title="Formula">
        <div style={{ fontFamily: 'monospace', fontSize: 12.5, color: color, background: '#0d1829', border: `1px solid ${color}30`, borderRadius: 8, padding: '10px 14px', lineHeight: 1.6 }}>
          {kpi.formula}
        </div>
      </Sec>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <div style={{ flex: 1, background: '#052e16', border: '1px solid #10b981', borderRadius: 8, padding: '10px 12px' }}>
          <div style={{ fontSize: 9.5, color: '#6ee7b7', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Good</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#10b981' }}>{kpi.goodThreshold}</div>
        </div>
        <div style={{ flex: 1, background: '#1c0000', border: '1px solid #f87171', borderRadius: 8, padding: '10px 12px' }}>
          <div style={{ fontSize: 9.5, color: '#fca5a5', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Investigate</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#f87171' }}>{kpi.badThreshold}</div>
        </div>
      </div>

      {kpi.commonCauses && kpi.commonCauses.length > 0 && (
        <Sec title="Common causes">
          {kpi.commonCauses.map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, color: '#7899bb', lineHeight: 1.5, marginBottom: 5 }}>
              <span style={{ color: '#f59e0b', flexShrink: 0 }}>•</span> {c}
            </div>
          ))}
        </Sec>
      )}

      {kpi.quickChecks && kpi.quickChecks.length > 0 && (
        <Sec title="First things to check">
          {kpi.quickChecks.map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, color: '#7899bb', lineHeight: 1.5, marginBottom: 5 }}>
              <span style={{ color: '#34d399', flexShrink: 0, fontWeight: 700 }}>{i + 1}.</span> {c}
            </div>
          ))}
        </Sec>
      )}
    </div>
  );
}

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: '#3a5575', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8 }}>{title}</div>
      {children}
    </div>
  );
}

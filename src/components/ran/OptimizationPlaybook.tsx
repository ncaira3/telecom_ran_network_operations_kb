import { useState } from 'react';

export interface InvestigationStep {
  step: number; action: string; tool: string; whatToLook: string; ifFoundNext: string;
}
export interface PlaybookEntry {
  id: string; title: string; emoji: string; priority: 'critical' | 'high' | 'medium';
  category: string; affectedKpis: string[];
  symptom: string; impactOnUsers: string;
  investigationSteps: InvestigationStep[];
  commonCauses: { cause: string; frequency: 'very common' | 'common' | 'occasional' }[];
  quickFixes: string[]; permanentFixes: string[];
  escalationNote?: string;
}

interface Props { playbook?: PlaybookEntry[] }

const PRIORITY_COLOR = { critical: '#ef4444', high: '#f97316', medium: '#eab308' };
const PRIORITY_BG    = { critical: 'rgba(239,68,68,0.08)', high: 'rgba(249,115,22,0.08)', medium: 'rgba(234,179,8,0.08)' };

export function OptimizationPlaybook({ playbook = [] }: Props) {
  const [selected, setSelected] = useState<PlaybookEntry | null>(null);
  
  const [priFilter, setPriFilter] = useState<'all' | 'critical' | 'high' | 'medium'>('all');

  
  const filtered = playbook.filter(p =>
    (priFilter === 'all' || p.priority === priFilter)
  );

  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden', background: '#07101e' }}>
      {/* Left: problem list */}
      <div style={{ width: selected ? 360 : '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', transition: 'width 0.2s' }}>
        {/* Filters */}
        <div style={{ padding: '16px 20px 12px', borderBottom: '1px solid #162032', flexShrink: 0, background: '#080f1c' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 10 }}>
            Optimization Playbook
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
            {(['all', 'critical', 'high', 'medium'] as const).map(p => (
              <button key={p} onClick={() => setPriFilter(p)} style={{
                padding: '4px 10px', fontSize: 11, fontWeight: 600, borderRadius: 12,
                background: priFilter === p ? (p === 'all' ? '#1e3a5e' : PRIORITY_BG[p] ?? '#1e3a5e') : 'transparent',
                border: `1px solid ${priFilter === p ? (p === 'all' ? '#3b82f6' : (PRIORITY_COLOR[p] ?? '#3b82f6') + '60') : '#1e3048'}`,
                color: priFilter === p ? (p === 'all' ? '#60a5fa' : (PRIORITY_COLOR[p] ?? '#60a5fa')) : '#4a6a88',
                cursor: 'pointer', textTransform: 'capitalize',
              }}>{p === 'all' ? 'All' : `● ${p}`}</button>
            ))}
          </div>
          <div style={{ fontSize: 11, color: '#4a6a88' }}>{filtered.length} problems</div>
        </div>

        {/* Problem cards */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {filtered.map(p => (
            <ProblemCard key={p.id} entry={p} isSelected={selected?.id === p.id} onSelect={() => setSelected(s => s?.id === p.id ? null : p)} />
          ))}
        </div>
      </div>

      {/* Right: investigation guide */}
      {selected && (
        <div style={{ flex: 1, borderLeft: '1px solid #162032', overflowY: 'auto', background: '#080f1c' }}>
          <InvestigationGuide entry={selected} onClose={() => setSelected(null)} />
        </div>
      )}
    </div>
  );
}

function ProblemCard({ entry, isSelected, onSelect }: { entry: PlaybookEntry; isSelected: boolean; onSelect: () => void }) {
  const [hov, setHov] = useState(false);
  const pc = PRIORITY_COLOR[entry.priority];
  const pb = PRIORITY_BG[entry.priority];
  return (
    <button
      onClick={onSelect}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 12, width: '100%',
        padding: '12px 20px', textAlign: 'left', cursor: 'pointer',
        background: isSelected ? pb : hov ? 'rgba(255,255,255,0.03)' : 'transparent',
        border: 'none', borderLeft: `3px solid ${isSelected ? pc : 'transparent'}`,
        borderBottom: '1px solid #10192a', transition: 'background 0.1s',
      }}
    >
      <div style={{
        width: 14, height: 14, borderRadius: 3, flexShrink: 0, marginTop: 4,
        background: pc, opacity: 0.85,
      }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: '#c8daf0' }}>{entry.title}</span>
          <span style={{
            fontSize: 9.5, fontWeight: 700, color: pc,
            background: pb, border: `1px solid ${pc}40`,
            borderRadius: 4, padding: '1px 6px', textTransform: 'uppercase', letterSpacing: '0.07em',
          }}>{entry.priority}</span>
        </div>
        <div style={{ fontSize: 11.5, color: '#4a6080', lineHeight: 1.5, marginBottom: 6 }}>
          {entry.symptom.slice(0, 100)}{entry.symptom.length > 100 ? '…' : ''}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {entry.affectedKpis.slice(0, 4).map((k, i) => (
            <span key={i} style={{ fontSize: 9.5, color: '#3a5575', background: '#0d1829', border: '1px solid #1e3048', borderRadius: 4, padding: '1px 6px' }}>{k}</span>
          ))}
        </div>
      </div>
      <span style={{ color: '#4a6a88', fontSize: 14, marginTop: 2, flexShrink: 0 }}>›</span>
    </button>
  );
}

function InvestigationGuide({ entry, onClose }: { entry: PlaybookEntry; onClose: () => void }) {
  const [tab, setTab] = useState<'steps' | 'causes' | 'fixes'>('steps');
  const pc = PRIORITY_COLOR[entry.priority];
  const pb = PRIORITY_BG[entry.priority];
  return (
    <div style={{ padding: '20px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 20, height: 20, borderRadius: 4, flexShrink: 0,
            background: pc, opacity: 0.9,
          }} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 9.5, fontWeight: 700, color: pc, background: pb, border: `1px solid ${pc}40`, borderRadius: 4, padding: '1px 7px', textTransform: 'uppercase' }}>
                {entry.priority}
              </span>
              <span style={{ fontSize: 10, color: '#4a7090' }}>{entry.category}</span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f0' }}>{entry.title}</div>
          </div>
        </div>
        <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#3a5575', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>×</button>
      </div>

      {/* Impact */}
      <div style={{ background: PRIORITY_BG[entry.priority], border: `1px solid ${pc}30`, borderRadius: 8, padding: '10px 14px', fontSize: 12.5, color: '#c8daf0', lineHeight: 1.6, marginBottom: 14 }}>
        <strong style={{ color: pc }}>User impact: </strong>{entry.impactOnUsers}
      </div>

      {/* KPIs affected */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
        {entry.affectedKpis.map((k, i) => (
          <span key={i} style={{ fontSize: 11, fontWeight: 600, color: '#f59e0b', background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 4, padding: '2px 8px' }}>{k}</span>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
        {([['steps','Investigation'],['causes','Causes'],['fixes','Fixes']] as const).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{
            flex: 1, padding: '6px 0', fontSize: 11.5, fontWeight: 600, borderRadius: 6,
            background: tab === id ? '#0d1829' : 'transparent',
            border: `1px solid ${tab === id ? '#1e3048' : 'transparent'}`,
            color: tab === id ? '#c8daf0' : '#4a6a88', cursor: 'pointer',
          }}>{label}</button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'steps' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {entry.investigationSteps.map((s) => (
            <div key={s.step} style={{ background: '#0d1829', border: '1px solid #1e3048', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#1e3a5e', border: '1.5px solid #3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#60a5fa', flexShrink: 0 }}>{s.step}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#c8daf0' }}>{s.action}</div>
              </div>
              <div style={{ fontSize: 11.5, color: '#4a6a88', marginBottom: 4 }}>Tool: <span style={{ color: '#7899bb', fontFamily: 'monospace' }}>{s.tool}</span></div>
              <div style={{ fontSize: 11.5, color: '#4a6a88', marginBottom: 4 }}>Look for: <span style={{ color: '#7899bb' }}>{s.whatToLook}</span></div>
              <div style={{ fontSize: 11.5, color: '#34d399' }}>→ If found: {s.ifFoundNext}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'causes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {entry.commonCauses.map((c, i) => {
            const fc = c.frequency === 'very common' ? '#ef4444' : c.frequency === 'common' ? '#f97316' : '#eab308';
            return (
              <div key={i} style={{ background: '#0d1829', border: '1px solid #1e3048', borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 9, fontWeight: 700, color: fc, background: fc + '18', border: `1px solid ${fc}40`, borderRadius: 4, padding: '2px 6px', whiteSpace: 'nowrap', textTransform: 'uppercase', flexShrink: 0 }}>
                  {c.frequency}
                </span>
                <span style={{ fontSize: 13, color: '#9bbdd8' }}>{c.cause}</span>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'fixes' && (
        <>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Quick Fixes (do first)</div>
          {entry.quickFixes.map((f, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: '#9bbdd8', lineHeight: 1.6, marginBottom: 7 }}>
              <span style={{ color: '#f59e0b', fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span> {f}
            </div>
          ))}
          <div style={{ fontSize: 10, fontWeight: 700, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '16px 0 8px' }}>Permanent Fixes</div>
          {entry.permanentFixes.map((f, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: '#9bbdd8', lineHeight: 1.6, marginBottom: 7 }}>
              <span style={{ color: '#34d399', fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span> {f}
            </div>
          ))}
          {entry.escalationNote && (
            <div style={{ marginTop: 16, background: '#1c0e00', border: '1px solid #7c3d00', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#fb923c', lineHeight: 1.6 }}>
              <strong>Escalate:</strong> {entry.escalationNote}
            </div>
          )}
        </>
      )}
    </div>
  );
}

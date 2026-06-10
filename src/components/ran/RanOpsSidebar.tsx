import { IconElements, IconKpi, IconRf, IconPlaybook, IconOran, IconCalculator } from '../Icons';

interface Props {
  activeSection: RanSection;
  onSelectSection: (s: RanSection) => void;
}

export type RanSection = 'elements' | 'kpis' | 'rf' | 'playbook' | 'oran' | 'calculators';

type SectionMeta = { id: RanSection; icon: React.ReactNode; label: string; sub: string };

const SECTIONS: SectionMeta[] = [
  { id: 'elements',    icon: <IconElements size={22} color="currentColor" />,   label: 'Network Elements',      sub: 'Site, sector, cell, carrier' },
  { id: 'kpis',        icon: <IconKpi size={22} color="currentColor" />,        label: 'KPI Library',           sub: '65+ LTE & 5G NR KPIs' },
  { id: 'rf',          icon: <IconRf size={22} color="currentColor" />,         label: 'RF Fundamentals',       sub: 'RSRP, SINR, path loss, MIMO' },
  { id: 'playbook',    icon: <IconPlaybook size={22} color="currentColor" />,   label: 'Optimization Playbook', sub: '12 common problems & fixes' },
  { id: 'oran',        icon: <IconOran size={22} color="currentColor" />,       label: 'O-RAN Architecture',    sub: 'xApp · RIC · Fronthaul · A1/E2' },
  { id: 'calculators', icon: <IconCalculator size={22} color="currentColor" />, label: 'RF Calculators',        sub: 'Link budget · Path loss · Shannon' },
];

export function RanOpsSidebar({ activeSection, onSelectSection }: Props) {
  return (
    <div style={{
      width: 288, flexShrink: 0, height: '100%',
      display: 'flex', flexDirection: 'column',
      background: '#07101e', borderRight: '1px solid #162032', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px', borderBottom: '1px solid #162032', background: '#080f1c', flexShrink: 0,
      }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.14em' }}>
          RAN Operations
        </span>
        <span style={{ fontSize: 9.5, color: '#4a6a88', fontStyle: 'italic' }}>Reference & Training</span>
      </div>

      {/* Section nav */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
        <div style={{ padding: '8px 16px 10px', fontSize: 11, color: '#5a7a95', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Sections
        </div>
        {SECTIONS.map(s => (
          <button
            key={s.id}
            onClick={() => onSelectSection(s.id)}
            style={{
              display: 'flex', alignItems: 'flex-start', gap: 12,
              width: '100%', padding: '12px 16px',
              background: activeSection === s.id ? 'rgba(52,211,153,0.08)' : 'transparent',
              border: 'none',
              borderLeft: activeSection === s.id ? '3px solid #34d399' : '3px solid transparent',
              cursor: 'pointer', textAlign: 'left', transition: 'background 0.12s',
              color: activeSection === s.id ? '#c8daf0' : '#6a9cc0',
            }}
          >
            <span style={{ fontSize: 22, flexShrink: 0, marginTop: 1, lineHeight: 1 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: activeSection === s.id ? 700 : 500, color: activeSection === s.id ? '#c8daf0' : '#9bbdd8' }}>
                {s.label}
              </div>
              <div style={{ fontSize: 11, color: '#4a7090', marginTop: 2 }}>{s.sub}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Footer */}
      <div style={{ borderTop: '1px solid #162032', padding: '8px 16px', flexShrink: 0, background: '#080f1c' }}>
        <div style={{ fontSize: 11, color: '#4a6a88' }}>
          3GPP TS 32.xxx · TS 38.104 · TS 36.xxx
        </div>
        <div style={{ fontSize: 10, color: '#3d5e7a', marginTop: 2 }}>
          LTE · 5G NR · IMS · SON
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import {
  DiagramRegion, DiagramCluster, DiagramSite,
  DiagramSector, DiagramCell, DiagramCarrier,
} from './NetworkDiagrams';
import { OPS_BY_ELEMENT } from '../../data/ran/networkOperations';

// ── Types (match oranElements / ranElements data) ────────────────────────
interface NetworkElement {
  id: string; name: string; pluralName?: string; emoji: string; level: number;
  parentId: string | null; color: string; bgColor: string;
  plainEnglish: string; analogy: string;
  keyAttributes: { name: string; description: string; example: string }[];
  vendorTerms?: string; ranEngineerNote: string;
}
interface ElementType { id: string; name: string; description: string; examples: string[] }

interface Props {
  elements?: NetworkElement[];
  siteTypes?: ElementType[];
}

type DetailTab = 'overview' | 'diagram' | 'operations' | 'kpis';

// ── Fallback data ────────────────────────────────────────────────────────
const FB: NetworkElement[] = [
  { id:'region',  name:'Region / Market',  emoji:'🌍', level:0, parentId:null,     color:'#8b5cf6', bgColor:'#2e1065', plainEnglish:'The largest geographic unit — a country or territory with its own spectrum licences.', analogy:'Like an AWS Region — self-contained with its own resource pool.', keyAttributes:[{name:'Market Code',description:'e.g. UK, DE',example:'UK'},{name:'Licensed Spectrum',description:'Frequency bands licensed',example:'Band 3, Band 78'},{name:'Regulatory Body',description:'Government spectrum authority',example:'Ofcom (UK), FCC (US)'}], ranEngineerNote:'Used for high-level KPI aggregation, spectrum management and regulatory reporting.' },
  { id:'cluster', name:'Cluster / Area',   emoji:'🗺️', level:1, parentId:'region',  color:'#6366f1', bgColor:'#1e1b4b', plainEnglish:'A group of 5-20 adjacent sites managed together for optimisation campaigns.', analogy:'Like a Kubernetes cluster — a logical grouping managed together.', keyAttributes:[{name:'Cluster Size',description:'Number of sites',example:'8-15 sites'},{name:'Cluster Type',description:'Urban/suburban/rural',example:'Dense Urban CBD'},{name:'Traffic Profile',description:'Load characteristics',example:'High DL, commuter peaks'}], ranEngineerNote:'Engineers own a cluster and are responsible for its KPIs — weekly reviews, drive tests, parameter changes.' },
  { id:'site',    name:'Site',             emoji:'🗼', level:2, parentId:'cluster', color:'#3b82f6', bgColor:'#172554', plainEnglish:'A physical location with radio equipment — tower, rooftop, or street cabinet. Has BBU (processing), RRU/AAU (radios), and antennas.', analogy:'Like a data centre rack. BBU = server, RRU/AAU = NIC, antenna = cable going over the air.', keyAttributes:[{name:'Site ID',description:'NMS unique identifier',example:'LDN-CITY-0042'},{name:'Coordinates',description:'GPS lat/lon',example:'51.5074° N, 0.1278° W'},{name:'Backhaul',description:'Core network connection',example:'Fibre 1Gbps'},{name:'Mounting Height',description:'Antenna above ground',example:'30m AGL'}], vendorTerms:'RBS (Ericsson) · BTS/AirScale (Nokia) · BTS3900 (Huawei)', ranEngineerNote:'Site availability (target >99.9%) is the primary SLA. Each site outage requires dispatch within 4h.' },
  { id:'sector',  name:'Sector',           emoji:'📡', level:3, parentId:'site',    color:'#10b981', bgColor:'#052e16', plainEnglish:'A directional coverage area served by one antenna pointing at a specific azimuth. Most macro sites have 3 sectors — 0°, 120°, 240° — giving 360° coverage.', analogy:'Three directional Wi-Fi antennas on a router, each covering a 120° wedge.', keyAttributes:[{name:'Azimuth',description:'Compass bearing the antenna faces',example:'0°, 120°, 240°'},{name:'Electrical Tilt (RET)',description:'Software-adjustable via Remote Electrical Tilt',example:'4° down'},{name:'Mechanical Tilt',description:'Physical bracket angle',example:'2° down'},{name:'Horizontal Beamwidth',description:'Main beam angular width',example:'65° (standard 3-sector)'}], vendorTerms:'AIR6419 (Ericsson Massive MIMO) · AAHB (Nokia AirScale) · AAU5613 (Huawei)', ranEngineerNote:'Antenna tilt is the #1 RF optimisation lever. 1° tilt change can shift coverage radius by 100s of metres.' },
  { id:'cell',    name:'Cell',             emoji:'📶', level:4, parentId:'sector',  color:'#f59e0b', bgColor:'#451a03', plainEnglish:'The logical radio unit a phone connects to. Identified by a unique Cell ID. One sector can host multiple cells — one per RAT (LTE, NR) and one per frequency band.', analogy:'Like a network interface — one server (site) can have multiple NICs (cells), each on a different frequency.', keyAttributes:[{name:'CGI',description:'Global unique ID: MCC+MNC+TAC+CI',example:'234-20-12345-0001'},{name:'PCI',description:'Physical Cell ID (0-1007 NR, 0-503 LTE)',example:'PCI 231'},{name:'EARFCN / NR-ARFCN',description:'Frequency channel number',example:'1300 (Band 3 LTE)'},{name:'Channel Bandwidth',description:'Carrier width',example:'20 MHz LTE / 100 MHz NR'},{name:'TAC',description:'Tracking Area Code — paging area',example:'TAC 12345'}], vendorTerms:'EUtranCellFDD/NRCellDU (Ericsson) · LNCEL/NRCEL (Nokia) · eNodeBCellId (Huawei)', ranEngineerNote:'The cell is the atomic PM unit. Every KPI counter is at cell level. A cell outage triggers immediate investigation.' },
  { id:'carrier', name:'Carrier / Layer',  emoji:'📻', level:5, parentId:'cell',    color:'#ec4899', bgColor:'#500724', plainEnglish:'A specific radio frequency channel. With Carrier Aggregation (CA), a phone uses 2-5 carriers simultaneously for more throughput. Low-band = coverage, mid/high-band = capacity.', analogy:'Like NIC bonding (LACP) — multiple radio channels aggregated for higher bandwidth.', keyAttributes:[{name:'Frequency',description:'Centre frequency',example:'1842.5 MHz (Band 3)'},{name:'Bandwidth',description:'Channel width',example:'20 MHz = 100 PRBs (LTE)'},{name:'Layer Role',description:'Coverage / Capacity / Super-Capacity',example:'Coverage: 700 MHz'},{name:'Numerology (μ)',description:'NR subcarrier spacing',example:'μ=1 (30 kHz) for sub-6GHz NR'}], ranEngineerNote:'PRB utilisation per carrier determines capacity headroom. >80% sustained = add carrier or small cell.' },
];

const DIAGRAM_MAP: Record<string, React.ReactNode> = {
  region:  <DiagramRegion />,
  cluster: <DiagramCluster />,
  site:    <DiagramSite />,
  sector:  <DiagramSector />,
  cell:    <DiagramCell />,
  carrier: <DiagramCarrier />,
};

// ── SVG tower icon (replaces emoji) ───────────────────────────────────────
function LevelIcon({ id, color, size = 32 }: { id: string; color: string; size?: number }) {
  const s = size;
  const icons: Record<string, React.ReactNode> = {
    region:  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M2 12h20M12 2c-3 4-3 14 0 20M12 2c3 4 3 14 0 20"/></svg>,
    cluster: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><line x1="8.5" y1="7" x2="15.5" y2="7"/><line x1="6" y1="9.5" x2="6" y2="14.5"/><line x1="18" y1="9.5" x2="18" y2="14.5"/><line x1="8.5" y1="17" x2="15.5" y2="17"/></svg>,
    site:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><line x1="12" y1="2" x2="12" y2="20"/><line x1="8" y1="5" x2="16" y2="5"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="10" y1="11" x2="14" y2="11"/><rect x="9" y="20" width="6" height="3" rx="1"/></svg>,
    sector:  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><path d="M12 12 L5 5"/><path d="M12 12 L19 5"/><path d="M5 5 Q12 2 19 5"/><circle cx="12" cy="12" r="2" fill={color}/></svg>,
    cell:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><rect x="3" y="16" width="3" height="5" rx="0.5"/><rect x="8" y="12" width="3" height="9" rx="0.5"/><rect x="13" y="8" width="3" height="13" rx="0.5"/><rect x="18" y="4" width="3" height="17" rx="0.5"/></svg>,
    carrier: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round"><path d="M4 12 Q8 6 12 12 Q16 18 20 12"/><circle cx="12" cy="12" r="1.5" fill={color}/></svg>,
  };
  return <div style={{ width:s, height:s, display:'flex', alignItems:'center', justifyContent:'center' }}>{icons[id] ?? null}</div>;
}

// ── Sub-components ─────────────────────────────────────────────────────────
function Bullet({ text, color }: { text: string; color: string }) {
  return (
    <div style={{ display:'flex', gap:8, fontSize:12.5, color:'#9bbdd8', lineHeight:1.5, marginBottom:6 }}>
      <span style={{ color, flexShrink:0, marginTop:2 }}>›</span>{text}
    </div>
  );
}
function SH({ children }: { children: React.ReactNode }) {
  return <div style={{ fontSize:10, fontWeight:700, color:'#3a5575', textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:8, marginTop:14 }}>{children}</div>;
}

// ── Main component ────────────────────────────────────────────────────────
export function NetworkHierarchy({ elements = FB, siteTypes = [] }: Props) {
  const [selectedId, setSelectedId] = useState<string>('site');
  const [tab, setTab] = useState<DetailTab>('overview');

  const sorted = [...elements].sort((a, b) => a.level - b.level);
  const selected = sorted.find(e => e.id === selectedId);
  const ops = selected ? OPS_BY_ELEMENT[selected.id] : null;

  const TABS: { id: DetailTab; label: string }[] = [
    { id: 'overview',   label: 'Overview' },
    { id: 'diagram',    label: 'Diagram' },
    { id: 'operations', label: 'Operations' },
    { id: 'kpis',       label: 'KPIs' },
  ];

  return (
    <div style={{ display:'flex', flex:1, overflow:'hidden', background:'#07101e' }}>

      {/* ── Left: hierarchy tree ─────────────────────────── */}
      <div style={{ width:260, flexShrink:0, borderRight:'1px solid #162032', overflowY:'auto', padding:'16px 0' }}>
        <div style={{ padding:'0 16px 12px', fontSize:10.5, fontWeight:700, color:'#34d399', textTransform:'uppercase', letterSpacing:'0.12em' }}>
          Network Hierarchy
        </div>
        {sorted.map((el, idx) => (
          <div key={el.id}>
            {idx > 0 && (
              <div style={{ paddingLeft: 24 + el.level * 6 }}>
                <div style={{ width:2, height:18, background:'#1e3048', marginLeft:18 }} />
              </div>
            )}
            <button
              onClick={() => { setSelectedId(el.id); setTab('overview'); }}
              style={{
                display:'flex', alignItems:'center', gap:12,
                width:'100%', padding:'10px 16px',
                paddingLeft: 16 + (el.level > 2 ? (el.level - 2) * 8 : 0),
                background: selectedId === el.id ? el.color + '15' : 'transparent',
                border:'none',
                borderLeft: selectedId === el.id ? `3px solid ${el.color}` : '3px solid transparent',
                cursor:'pointer', textAlign:'left', transition:'all 0.12s',
              }}
            >
              <div style={{
                width:38, height:38, borderRadius:10, flexShrink:0,
                background: el.color + '18',
                border: `1.5px solid ${el.color + (selectedId === el.id ? '60' : '30')}`,
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                <LevelIcon id={el.id} color={el.color} size={22} />
              </div>
              <div>
                <div style={{ fontSize:13, fontWeight:600, color: selectedId === el.id ? '#edf4ff' : '#9bbdd8' }}>
                  {el.name}
                </div>
                <div style={{ fontSize:9.5, color:'#3a5575', marginTop:1 }}>Level {el.level}</div>
              </div>
            </button>
          </div>
        ))}
      </div>

      {/* ── Right: detail panel ──────────────────────────── */}
      {selected && (
        <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
          {/* Element header */}
          <div style={{
            padding:'14px 24px', background:'#080f1c',
            borderBottom:'1px solid #162032', flexShrink:0,
            display:'flex', alignItems:'center', gap:14,
          }}>
            <div style={{
              width:48, height:48, borderRadius:12, flexShrink:0,
              background: selected.color + '20',
              border: `1.5px solid ${selected.color}40`,
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <LevelIcon id={selected.id} color={selected.color} size={28} />
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:18, fontWeight:800, color:selected.color }}>{selected.name}</div>
              {selected.vendorTerms && (
                <div style={{ fontSize:10.5, color:'#3d5e7a', fontFamily:'monospace', marginTop:2 }}>{selected.vendorTerms}</div>
              )}
            </div>
            {/* Tabs */}
            <div style={{ display:'flex', gap:3 }}>
              {TABS.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)} style={{
                  padding:'5px 12px', fontSize:11.5, fontWeight:600, borderRadius:6, cursor:'pointer',
                  background: tab === t.id ? selected.color + '20' : 'transparent',
                  border: `1px solid ${tab === t.id ? selected.color + '50' : 'transparent'}`,
                  color: tab === t.id ? selected.color : '#4a6a88', transition:'all 0.12s',
                }}>{t.label}</button>
              ))}
            </div>
          </div>

          {/* Tab content */}
          <div style={{ flex:1, overflowY:'auto' }}>

            {/* ── OVERVIEW ── */}
            {tab === 'overview' && (
              <div style={{ padding:'20px 24px', maxWidth:680 }}>
                <SH>In plain English</SH>
                <p style={{ fontSize:13, color:'#9bbdd8', lineHeight:1.75, margin:0, marginBottom:14 }}>{selected.plainEnglish}</p>

                <SH>Think of it like…</SH>
                <div style={{ background:selected.color+'0d', border:`1px solid ${selected.color}25`, borderRadius:8, padding:'12px 14px', fontSize:13, color:'#c8daf0', lineHeight:1.7, fontStyle:'italic', marginBottom:14 }}>
                  {selected.analogy}
                </div>

                <SH>Key Attributes</SH>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {selected.keyAttributes.map((a, i) => (
                    <div key={i} style={{ background:'#0d1829', border:'1px solid #1e3048', borderRadius:8, padding:'10px 14px', display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:12 }}>
                      <div>
                        <div style={{ fontSize:12, fontWeight:600, color:selected.color }}>{a.name}</div>
                        <div style={{ fontSize:12, color:'#7899bb', marginTop:2, lineHeight:1.5 }}>{a.description}</div>
                      </div>
                      <span style={{ fontSize:11, color:'#4a6a88', fontFamily:'monospace', background:'#162032', padding:'2px 8px', borderRadius:4, flexShrink:0 }}>
                        {a.example}
                      </span>
                    </div>
                  ))}
                </div>

                <SH>RAN Engineer Perspective</SH>
                <div style={{ display:'flex', gap:10 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" style={{ flexShrink:0, marginTop:2 }}>
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                  </svg>
                  <p style={{ fontSize:13, color:'#94a3b8', lineHeight:1.7, margin:0 }}>{selected.ranEngineerNote}</p>
                </div>

                {/* Site types bonus section */}
                {selected.id === 'site' && siteTypes.length > 0 && (
                  <>
                    <SH>Site Types</SH>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px,1fr))', gap:10 }}>
                      {siteTypes.map(st => (
                        <div key={st.id} style={{ background:'#0d1829', border:'1px solid #1e3048', borderRadius:8, padding:'12px 14px' }}>
                          <div style={{ fontSize:12.5, fontWeight:600, color:'#c8daf0', marginBottom:4 }}>{st.name}</div>
                          <div style={{ fontSize:11.5, color:'#7899bb', lineHeight:1.5 }}>{st.description}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ── DIAGRAM ── */}
            {tab === 'diagram' && (
              <div style={{ padding:'24px', display:'flex', flexDirection:'column', alignItems:'center' }}>
                <div style={{ width:'100%', maxWidth:520, background:'#0d1829', border:`1px solid ${selected.color}25`, borderRadius:14, padding:'20px 16px' }}>
                  {DIAGRAM_MAP[selected.id] ?? (
                    <div style={{ color:'#3a5575', textAlign:'center', padding:'60px 0', fontSize:13 }}>
                      Diagram coming soon for {selected.name}
                    </div>
                  )}
                </div>
                {/* Diagram notes */}
                {selected.id === 'site' && (
                  <div style={{ marginTop:16, maxWidth:520, width:'100%' }}>
                    <div style={{ fontSize:10.5, fontWeight:700, color:'#3a5575', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:8 }}>Key hardware components</div>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                      {[
                        { label:'BBU / gNB', detail:'Baseband processing, RRC/PDCP/MAC, manages all sectors' },
                        { label:'RRU / AAU', detail:'Radio frequency conversion, PA amplification, connects to antenna' },
                        { label:'Antenna / AISG', detail:'Radiates/receives RF. AISG controls RET motor for tilt' },
                        { label:'Backhaul', detail:'Fibre (preferred) or microwave to core network. Target <5ms latency' },
                        { label:'UPS / Power', detail:'Uninterruptible power supply. Typically 4-8h battery backup' },
                        { label:'VSWR check', detail:'Antenna port impedance match. Target VSWR < 1.5:1' },
                      ].map((c,i) => (
                        <div key={i} style={{ background:'#080f1c', border:'1px solid #162032', borderRadius:7, padding:'8px 12px' }}>
                          <div style={{ fontSize:11.5, fontWeight:600, color:selected.color }}>{c.label}</div>
                          <div style={{ fontSize:11, color:'#4a6a88', marginTop:2, lineHeight:1.5 }}>{c.detail}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {selected.id === 'sector' && (
                  <div style={{ marginTop:16, maxWidth:520, width:'100%', display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                    {[
                      { l:'Mechanical tilt', d:'Physical bracket angle — requires site visit to change. Typical: 2-4° down.' },
                      { l:'Electrical tilt (RET)', d:'Software-controlled via AISG. Fast to change remotely. Typical: 2-8° down.' },
                      { l:'Total effective tilt', d:'Mech + Elec = total downtilt. Each 1° increase reduces range by ~8% in urban.' },
                      { l:'H-plane beamwidth', d:'65° is standard for 3-sector sites. 90° for 4-sector. Narrower = less interference.' },
                    ].map((c,i) => (
                      <div key={i} style={{ background:'#080f1c', border:'1px solid #162032', borderRadius:7, padding:'8px 12px' }}>
                        <div style={{ fontSize:11.5, fontWeight:600, color:selected.color }}>{c.l}</div>
                        <div style={{ fontSize:11, color:'#4a6a88', marginTop:2, lineHeight:1.5 }}>{c.d}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── OPERATIONS ── */}
            {tab === 'operations' && ops && (
              <div style={{ padding:'20px 24px' }}>
                <SH>Responsibilities</SH>
                <div style={{ marginBottom:16 }}>
                  {ops.responsibilities.map((r, i) => <Bullet key={i} text={r} color={selected.color} />)}
                </div>

                <SH>Tools Used</SH>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:16 }}>
                  {ops.toolsUsed.map((t, i) => (
                    <span key={i} style={{ fontSize:11, fontWeight:600, color:selected.color, background:selected.color+'18', border:`1px solid ${selected.color}30`, borderRadius:4, padding:'3px 9px', fontFamily:'monospace' }}>{t}</span>
                  ))}
                </div>

                {ops.workflows.map(wf => (
                  <div key={wf.id} style={{ marginBottom:20 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
                      <div style={{ fontSize:13, fontWeight:700, color:'#c8daf0' }}>{wf.title}</div>
                      <span style={{
                        fontSize:9.5, fontWeight:700, color:'#60a5fa',
                        background:'#1e3a5e', border:'1px solid #3b82f640',
                        borderRadius:4, padding:'1px 7px', textTransform:'capitalize',
                      }}>{wf.frequency}</span>
                    </div>
                    <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                      {wf.steps.map(step => (
                        <div key={step.step} style={{ display:'flex', gap:10, background:'#0d1829', border:'1px solid #1e3048', borderRadius:8, padding:'10px 14px' }}>
                          <div style={{
                            width:24, height:24, borderRadius:'50%', flexShrink:0,
                            background:'#1e3a5e', border:`1.5px solid ${selected.color}60`,
                            display:'flex', alignItems:'center', justifyContent:'center',
                            fontSize:10.5, fontWeight:700, color:selected.color, marginTop:1,
                          }}>{step.step}</div>
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:12.5, fontWeight:600, color:'#c8daf0', marginBottom:2 }}>{step.title}</div>
                            <div style={{ fontSize:12, color:'#7899bb', lineHeight:1.5 }}>{step.detail}</div>
                            {step.tool && (
                              <div style={{ fontSize:11, color:selected.color, marginTop:4, fontFamily:'monospace', background:selected.color+'10', display:'inline-block', padding:'1px 7px', borderRadius:3 }}>
                                {step.tool}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <SH>Common Issues & Resolution</SH>
                {ops.commonIssues.map((ci, i) => (
                  <div key={i} style={{ background:'#0d1829', border:'1px solid #1e3048', borderRadius:8, padding:'12px 14px', marginBottom:10 }}>
                    <div style={{ fontSize:12.5, fontWeight:600, color:'#f87171', marginBottom:4 }}>{ci.issue}</div>
                    <div style={{ fontSize:12, color:'#7899bb', marginBottom:6 }}><strong style={{ color:'#94a3b8' }}>Cause:</strong> {ci.cause}</div>
                    <div style={{ fontSize:12, color:'#34d399' }}><strong style={{ color:'#6ee7b7' }}>Resolution:</strong> {ci.resolution}</div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'operations' && !ops && (
              <div style={{ padding:'40px 24px', textAlign:'center', color:'#3a5575', fontSize:13 }}>
                Operational details loading…
              </div>
            )}

            {/* ── KPIs ── */}
            {tab === 'kpis' && ops && (
              <div style={{ padding:'20px 24px' }}>
                <div style={{ fontSize:12.5, color:'#7899bb', lineHeight:1.6, marginBottom:16 }}>
                  Key performance indicators monitored at the <strong style={{ color:'#c8daf0' }}>{selected.name}</strong> level.
                  These are the metrics a RAN engineer checks first when investigating this element.
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  {ops.kpis.map((kpi, i) => (
                    <div key={i} style={{
                      background:'#0d1829', border:`1px solid ${kpi.color}25`,
                      borderRadius:10, padding:'14px 16px',
                      borderLeft:`3px solid ${kpi.color}`,
                    }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6 }}>
                        <div>
                          <div style={{ fontSize:13, fontWeight:700, color:'#e2e8f0' }}>{kpi.name}</div>
                          <div style={{ fontSize:11, color:'#4a6a88', fontFamily:'monospace', marginTop:2 }}>{kpi.shortName} · {kpi.unit}</div>
                        </div>
                        <div style={{
                          fontSize:14, fontWeight:800, color:kpi.color,
                          background:kpi.color+'18', border:`1px solid ${kpi.color}30`,
                          borderRadius:6, padding:'4px 12px', flexShrink:0,
                        }}>{kpi.target}</div>
                      </div>
                      <div style={{ fontSize:12.5, color:'#7899bb', lineHeight:1.6 }}>{kpi.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'kpis' && !ops && (
              <div style={{ padding:'40px 24px', textAlign:'center', color:'#3a5575', fontSize:13 }}>
                KPI data loading…
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';

// ── Inline minimal types (work before data files land) ─────────────────────
interface OranElement { id:string; shortName:string; fullName:string; color:string; bgColor:string; layer:string; plainEnglish:string; analogy:string; keyFunctions:string[]; interfaces:string[]; spec:string }
interface OranIface { id:string; name:string; between:string; color:string; protocol:string; direction:string; plainEnglish:string; keyMessages:string[]; spec:string }
interface OranWG { id:string; number:number; name:string; color:string; focus:string; scope:string; keyInterfaces:string[]; keySpecs:{id:string;fullName:string;description:string}[]; useCases:string[]; deliverables:string[] }
interface E2Service { id:string; name:string; description:string; direction:string; triggeredBy:string; example:string }
interface E2SmStyle { style:number; name:string; description:string; example:string }
interface E2ServiceModel { id:string; shortName:string; fullName:string; spec:string; color:string; purpose:string; plainEnglish:string; supportedServices:string[]; reportStyles?:E2SmStyle[]; controlStyles?:E2SmStyle[]; keyMetrics?:{name:string;description:string;unit:string}[]; controlActions?:{action:string;description:string;ie:string}[]; example:string }
interface OranUseCase { id:string; name:string; type:string; color:string; category:string; timescale:string; ric:string; problem:string; approach:string; e2Interfaces:string[]; a1Policy?:string; inputs:string[]; outputs:string[]; expectedGain:string; realWorldExample:string; workingGroup:string }

interface Props {
  elements?: OranElement[];
  interfaces?: OranIface[];
  workingGroups?: OranWG[];
  e2Services?: E2Service[];
  e2Models?: E2ServiceModel[];
  useCases?: OranUseCase[];
}

type Tab = 'architecture' | 'wgs' | 'e2' | 'usecases' | 'interfaces';

const TABS: { id: Tab; label: string }[] = [
  { id: 'architecture', label: 'Architecture' },
  { id: 'wgs',          label: 'Working Groups' },
  { id: 'e2',           label: 'E2 Interface' },
  { id: 'usecases',     label: 'Use Cases' },
  { id: 'interfaces',   label: 'Interfaces' },
];

// ── Shared sub-components ──────────────────────────────────────────────────
function SecTitle({ children }: { children: React.ReactNode }) {
  return <div style={{ fontSize: 10, fontWeight: 700, color: '#3a5575', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8 }}>{children}</div>;
}
function Tag({ label, color }: { label: string; color: string }) {
  return <span style={{ fontSize: 10.5, fontWeight: 600, color, background: color + '18', border: `1px solid ${color}30`, borderRadius: 4, padding: '2px 8px', fontFamily: 'monospace' }}>{label}</span>;
}
function BulletList({ items, color }: { items: string[]; color: string }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>{items.map((it, i) => (
    <div key={i} style={{ display: 'flex', gap: 8, fontSize: 12.5, color: '#9bbdd8', lineHeight: 1.5 }}>
      <span style={{ color, flexShrink: 0, marginTop: 1 }}>›</span>{it}
    </div>
  ))}</div>;
}

// ── Fallback data ──────────────────────────────────────────────────────────
const FB_ELEMENTS: OranElement[] = [
  { id:'smo',       shortName:'SMO',        fullName:'Service Management & Orchestration',       color:'#8b5cf6', bgColor:'#2e1065', layer:'smo', plainEnglish:'Top-level cloud management for the entire O-RAN deployment.',    analogy:'Like AWS Management Console + Kubernetes for the RAN.',              keyFunctions:['Non-RT RIC hosting','O1 OAM management','O2 O-Cloud orchestration'], interfaces:['O1','O2','R1'], spec:'O-RAN.WG1.OAD' },
  { id:'non-rt-ric',shortName:'Non-RT RIC', fullName:'Non-Real-Time RAN Intelligent Controller', color:'#7c3aed', bgColor:'#2e1065', layer:'smo', plainEnglish:'Runs rApps for long-term AI/ML-driven optimisation (>1 second).',  analogy:'Like an ML pipeline pushing config down to real-time layer.',          keyFunctions:['Hosts rApps','A1 policy creation','ML training','Enrichment info'], interfaces:['A1','R1'], spec:'O-RAN.WG2' },
  { id:'near-rt-ric',shortName:'Near-RT RIC',fullName:'Near-Real-Time RAN Intelligent Controller',color:'#a78bfa', bgColor:'#2e1065', layer:'ric', plainEnglish:'Runs xApps at 10ms-1s, collecting E2 measurements and sending control actions.', analogy:'Like a real-time stream processor (Flink) for the RAN.', keyFunctions:['Hosts xApps','E2 termination','A1 enforcement','RAN control'], interfaces:['E2','A1'], spec:'O-RAN.WG3' },
  { id:'ocu-cp',    shortName:'O-CU-CP',    fullName:'O-RAN Central Unit — Control Plane',        color:'#60a5fa', bgColor:'#172554', layer:'ran', plainEnglish:'Disaggregated gNB control plane: RRC termination, NGAP to AMF.',  analogy:'Like an SDN controller — all decisions, no user data.',               keyFunctions:['RRC','NGAP to AMF','F1-C to O-DU','E1 to O-CU-UP'],            interfaces:['F1-C','N2','E1','E2'], spec:'3GPP TS 38.401' },
  { id:'ocu-up',    shortName:'O-CU-UP',    fullName:'O-RAN Central Unit — User Plane',           color:'#34d399', bgColor:'#052e16', layer:'ran', plainEnglish:'Disaggregated gNB user plane: PDCP processing, GTP-U to UPF.',   analogy:'Like a high-speed packet forwarder (DPDK) for the RAN.',             keyFunctions:['PDCP processing','GTP-U to UPF','F1-U to O-DU'],               interfaces:['F1-U','N3','E1'], spec:'3GPP TS 38.401' },
  { id:'odu',       shortName:'O-DU',       fullName:'O-RAN Distributed Unit',                   color:'#fb923c', bgColor:'#431407', layer:'ran', plainEnglish:'Real-time lower layers: MAC scheduling, RLC, high-PHY.',         analogy:'Like the real-time DSP of the base station.',                        keyFunctions:['MAC scheduling','RLC/high-PHY','F1 to O-CU','Open Fronthaul'], interfaces:['F1-C/U','Open Fronthaul 7.2x','E2'], spec:'O-RAN.WG4' },
  { id:'oru',       shortName:'O-RU',       fullName:'O-RAN Radio Unit',                         color:'#f59e0b', bgColor:'#451a03', layer:'ran', plainEnglish:'Physical radio: low-PHY (FFT/beamforming) and RF transmission.', analogy:'Like a specialised FPGA NIC for radio signals.',                     keyFunctions:['Low-PHY','Beamforming','RF TX/RX','eCPRI'],                    interfaces:['Open Fronthaul 7.2x','Uu'], spec:'O-RAN.WG4.CUS' },
  { id:'ocloud',    shortName:'O-Cloud',    fullName:'O-RAN Cloud Infrastructure',               color:'#22d3ee', bgColor:'#083344', layer:'cloud', plainEnglish:'Cloud-native infrastructure running virtualised O-RAN NFs.',  analogy:'Like telecom-grade Kubernetes with FPGA/GPU acceleration.',          keyFunctions:['CNF/VNF hosting','Hardware acceleration','O2 to SMO'],         interfaces:['O2'], spec:'O-RAN.WG6' },
];
const FB_IFACES: OranIface[] = [
  { id:'e2', name:'E2', between:'Near-RT RIC ↔ E2 Node', color:'#a78bfa', protocol:'E2AP / SCTP (port 36421)', direction:'bidirectional', plainEnglish:'xApps subscribe to RAN measurements and send control actions at 10ms-1s.', keyMessages:['E2 Setup','RIC Subscription','RIC Indication (data)','RIC Control'], spec:'O-RAN.WG3.E2AP' },
  { id:'a1', name:'A1', between:'Non-RT RIC → Near-RT RIC', color:'#8b5cf6', protocol:'REST/JSON / HTTPS', direction:'south', plainEnglish:'Policy interface: rApps push A1 policies for Near-RT RIC to enforce.', keyMessages:['A1 Policy Create (PUT)','A1 Policy Status','A1 Enrichment Info'], spec:'O-RAN.WG2.A1AP' },
  { id:'o1', name:'O1', between:'SMO ↔ All O-RAN NFs', color:'#34d399', protocol:'NETCONF/YANG / SSH', direction:'bidirectional', plainEnglish:'OAM: configuration, fault, performance collection across all NFs.', keyMessages:['NETCONF edit-config','Fault notifications','PM file upload','SW management'], spec:'O-RAN.WG10' },
  { id:'o2', name:'O2', between:'SMO ↔ O-Cloud', color:'#22d3ee', protocol:'REST/JSON / HTTPS', direction:'bidirectional', plainEnglish:'Cloud infrastructure management: instantiate/manage NFs and resources.', keyMessages:['O2dms: NF lifecycle','O2ims: resource query','Scale/heal','Deploy templates'], spec:'O-RAN.WG6.O2' },
  { id:'fronthaul', name:'Open Fronthaul 7.2x', between:'O-DU ↔ O-RU', color:'#f59e0b', protocol:'eCPRI / IEEE 802.1CM', direction:'bidirectional', plainEnglish:'C/U/S/M-plane between O-DU and O-RU. IQ samples, scheduling, timing.', keyMessages:['C-plane: scheduling (Section Types)','U-plane: IQ data (eCPRI type 0)','S-plane: PTP/SyncE timing','M-plane: NETCONF config'], spec:'O-RAN.WG4.CUS' },
  { id:'f1', name:'F1', between:'O-CU ↔ O-DU', color:'#818cf8', protocol:'F1AP/SCTP + GTP-U/UDP', direction:'bidirectional', plainEnglish:'3GPP interface: F1-C for control plane, F1-U for user plane.', keyMessages:['F1 Setup','UE Context Setup','RRC Message Transfer','F1-U GTP-U data'], spec:'3GPP TS 38.470' },
];

// ── TAB: Architecture ──────────────────────────────────────────────────────
function ArchTab({ elements }: { elements: OranElement[]; interfaces: OranIface[] }) {
  const [sel, setSel] = useState<OranElement | null>(elements[2] ?? null);
  const layers = [
    { id:'smo',   label:'SMO / Non-RT RIC', color:'#8b5cf6' },
    { id:'ric',   label:'Near-RT RIC',      color:'#a78bfa' },
    { id:'ran',   label:'O-CU / O-DU / O-RU', color:'#60a5fa' },
    { id:'cloud', label:'O-Cloud',           color:'#22d3ee' },
  ];
  const Arrow = ({ label, color }: { label: string; color: string }) => (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'4px 0', margin:'2px 0' }}>
      <svg width="10" height="14" viewBox="0 0 10 14"><line x1="5" y1="0" x2="5" y2="10" stroke={color} strokeWidth="1.5"/><polygon points="1,10 9,10 5,14" fill={color}/></svg>
      <span style={{ fontSize:10, fontWeight:700, color, fontFamily:'monospace' }}>{label}</span>
      <svg width="10" height="14" viewBox="0 0 10 14" style={{ transform:'scaleY(-1)' }}><line x1="5" y1="0" x2="5" y2="10" stroke={color} strokeWidth="1.5"/><polygon points="1,10 9,10 5,14" fill={color}/></svg>
    </div>
  );
  return (
    <div style={{ display:'flex', flex:1, overflow:'hidden' }}>
      {/* Stack visual */}
      <div style={{ width:340, flexShrink:0, overflowY:'auto', padding:'16px 14px', borderRight:'1px solid #162032' }}>
        {layers.map((layer, li) => {
          const els = elements.filter(e => e.layer === layer.id);
          const isSelf = layer.id === 'ran';
          return (
            <div key={layer.id}>
              <div style={{ background:layer.color+'08', border:`1px solid ${layer.color}20`, borderRadius:10, padding:'10px 12px', marginBottom:4 }}>
                <div style={{ fontSize:9.5, fontWeight:700, color:layer.color, textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:8 }}>{layer.label}</div>
                <div style={{ display:isSelf ? 'grid' : 'flex', gridTemplateColumns:isSelf ? 'repeat(2,1fr)' : undefined, gap:4, flexDirection:isSelf ? undefined : 'column' }}>
                  {els.map(el => (
                    <button key={el.id} onClick={() => setSel(el)} style={{
                      display:'flex', alignItems:'center', gap:6, padding:'8px 10px',
                      background: sel?.id===el.id ? el.color+'25' : el.color+'08',
                      border:`1px solid ${sel?.id===el.id ? el.color+'60' : el.color+'20'}`,
                      borderRadius:7, cursor:'pointer', textAlign:'left', transition:'all 0.12s',
                    }}>
                      <div style={{ width:7, height:7, borderRadius:'50%', background:el.color, flexShrink:0 }} />
                      <div>
                        <div style={{ fontSize:11.5, fontWeight:600, color:el.color }}>{el.shortName}</div>
                        <div style={{ fontSize:9.5, color:'#3a5575' }}>{el.layer.toUpperCase()}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              {li < layers.length - 1 && (
                <Arrow label={li===0?'A1':li===1?'E2':'O1/O2'} color={li===0?'#8b5cf6':li===1?'#a78bfa':'#34d399'} />
              )}
            </div>
          );
        })}
      </div>
      {/* Detail */}
      <div style={{ flex:1, overflowY:'auto', padding:'20px 24px' }}>
        {sel ? (
          <div style={{ maxWidth:640 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
              <div style={{ width:48, height:48, borderRadius:12, background:sel.color+'20', border:`1.5px solid ${sel.color}40`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <div style={{ width:16, height:16, borderRadius:'50%', background:sel.color }} />
              </div>
              <div>
                <div style={{ fontSize:20, fontWeight:800, color:sel.color }}>{sel.shortName}</div>
                <div style={{ fontSize:12, color:'#7eb8e8' }}>{sel.fullName}</div>
                <div style={{ fontSize:10, color:'#3d5e7a', fontFamily:'monospace', marginTop:2 }}>{sel.spec}</div>
              </div>
            </div>
            {[
              { t:'In plain English', c:<p style={{fontSize:13,color:'#9bbdd8',lineHeight:1.75,margin:0}}>{sel.plainEnglish}</p> },
              { t:'Think of it like…', c:<div style={{background:sel.color+'0d',border:`1px solid ${sel.color}25`,borderRadius:8,padding:'10px 14px',fontSize:12.5,color:'#c8daf0',lineHeight:1.7,fontStyle:'italic'}}>{sel.analogy}</div> },
              { t:'Key functions', c:<BulletList items={sel.keyFunctions} color={sel.color} /> },
              { t:'Interfaces', c:<div style={{display:'flex',flexWrap:'wrap',gap:6}}>{sel.interfaces.map((i,k) => <Tag key={k} label={i} color={sel.color}/>)}</div> },
            ].map(s => (
              <div key={s.t} style={{ marginBottom:16 }}>
                <SecTitle>{s.t}</SecTitle>
                {s.c}
              </div>
            ))}
          </div>
        ) : <div style={{ color:'#3a5575', textAlign:'center', paddingTop:40 }}>Select an element</div>}
      </div>
    </div>
  );
}

// ── TAB: Working Groups ────────────────────────────────────────────────────
function WgsTab({ wgs }: { wgs: OranWG[] }) {
  const [sel, setSel] = useState<OranWG | null>(wgs[0] ?? null);
  return (
    <div style={{ display:'flex', flex:1, overflow:'hidden' }}>
      {/* WG list */}
      <div style={{ width:260, flexShrink:0, overflowY:'auto', borderRight:'1px solid #162032' }}>
        <div style={{ padding:'10px 14px 6px', fontSize:10.5, color:'#5a7a95', textTransform:'uppercase', letterSpacing:'0.1em' }}>11 Working Groups</div>
        {wgs.map(wg => (
          <button key={wg.id} onClick={() => setSel(wg)} style={{
            display:'flex', alignItems:'center', gap:10, width:'100%', padding:'10px 14px',
            background: sel?.id===wg.id ? wg.color+'15' : 'transparent', border:'none',
            borderLeft: sel?.id===wg.id ? `3px solid ${wg.color}` : '3px solid transparent',
            cursor:'pointer', textAlign:'left', transition:'background 0.12s',
          }}>
            <div style={{ width:28, height:28, borderRadius:6, background:wg.color+'20', border:`1.5px solid ${wg.color}40`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, fontSize:11, fontWeight:700, color:wg.color }}>
              {wg.number}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:12, fontWeight:500, color: sel?.id===wg.id ? '#edf4ff' : '#9bbdd8', lineHeight:1.3 }}>WG{wg.number} — {wg.name.split(' ').slice(0,3).join(' ')}</div>
              <div style={{ fontSize:10, color:'#3a5575', marginTop:1 }}>{wg.focus.slice(0,40)}</div>
            </div>
          </button>
        ))}
      </div>
      {/* WG detail */}
      <div style={{ flex:1, overflowY:'auto', padding:'20px 24px' }}>
        {sel ? (
          <div style={{ maxWidth:700 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
              <div style={{ width:52, height:52, borderRadius:12, background:sel.color+'20', border:`1.5px solid ${sel.color}40`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:800, color:sel.color, flexShrink:0 }}>
                {sel.number}
              </div>
              <div>
                <div style={{ fontSize:9.5, fontWeight:700, color:sel.color, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:2 }}>Working Group {sel.number}</div>
                <div style={{ fontSize:17, fontWeight:700, color:'#e2e8f0', lineHeight:1.2 }}>{sel.name}</div>
                <div style={{ fontSize:11.5, color:'#4a6080', marginTop:3 }}>{sel.focus}</div>
              </div>
            </div>

            <div style={{ marginBottom:16 }}>
              <SecTitle>Scope & Mission</SecTitle>
              <p style={{ fontSize:13, color:'#9bbdd8', lineHeight:1.75, margin:0 }}>{sel.scope}</p>
            </div>

            {/* Key specs */}
            <div style={{ marginBottom:16 }}>
              <SecTitle>Key Specifications</SecTitle>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {sel.keySpecs.map((sp, i) => (
                  <div key={i} style={{ background:'#0d1829', border:'1px solid #1e3048', borderRadius:8, padding:'10px 14px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                      <span style={{ fontSize:10.5, fontWeight:700, color:sel.color, fontFamily:'monospace', background:sel.color+'18', border:`1px solid ${sel.color}30`, borderRadius:4, padding:'1px 7px' }}>O-RAN.WG{sel.number}.{sp.id}</span>
                      <span style={{ fontSize:12, color:'#c8daf0', fontWeight:500 }}>{sp.fullName}</span>
                    </div>
                    <div style={{ fontSize:12, color:'#7899bb', lineHeight:1.5 }}>{sp.description}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <div>
                <SecTitle>Use Cases Covered</SecTitle>
                <BulletList items={sel.useCases} color={sel.color} />
              </div>
              <div>
                <SecTitle>Key Deliverables</SecTitle>
                <BulletList items={sel.deliverables} color={sel.color} />
              </div>
            </div>

            {sel.keyInterfaces.length > 0 && (
              <div style={{ marginTop:14 }}>
                <SecTitle>Interfaces Standardised</SecTitle>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {sel.keyInterfaces.map((i,k) => <Tag key={k} label={i} color={sel.color}/>)}
                </div>
              </div>
            )}
          </div>
        ) : <div style={{ color:'#3a5575', textAlign:'center', paddingTop:40 }}>Select a Working Group</div>}
      </div>
    </div>
  );
}

// ── TAB: E2 Interface Deep Dive ─────────────────────────────────────────────
function E2Tab({ services, models }: { services: E2Service[]; models: E2ServiceModel[] }) {
  const [view, setView] = useState<'services' | 'models'>('services');
  const [selModel, setSelModel] = useState<E2ServiceModel | null>(models[0] ?? null);
  return (
    <div style={{ display:'flex', flexDirection:'column', flex:1, overflow:'hidden' }}>
      {/* Sub-tabs */}
      <div style={{ display:'flex', gap:4, padding:'10px 20px', borderBottom:'1px solid #162032', flexShrink:0, background:'#080f1c', alignItems:'center' }}>
        <span style={{ fontSize:12, color:'#5a7a95', marginRight:8 }}>E2 Interface</span>
        <span style={{ fontSize:10.5, fontFamily:'monospace', color:'#3a5575', marginRight:16 }}>O-RAN.WG3.E2AP · SCTP port 36421 · 10ms–1s timescale</span>
        {(['services','models'] as const).map(v => (
          <button key={v} onClick={() => setView(v)} style={{
            padding:'5px 14px', fontSize:11.5, fontWeight:600, borderRadius:6, cursor:'pointer',
            background: view===v ? '#0d1829' : 'transparent', border:`1px solid ${view===v ? '#1e3048' : 'transparent'}`,
            color: view===v ? '#c8daf0' : '#4a6a88', textTransform:'capitalize',
          }}>{v==='services' ? 'E2AP Services' : 'E2 Service Models'}</button>
        ))}
      </div>

      {/* E2AP Services */}
      {view === 'services' && (
        <div style={{ flex:1, overflowY:'auto', padding:'20px 24px' }}>
          <div style={{ marginBottom:16 }}>
            <SecTitle>What is E2AP?</SecTitle>
            <p style={{ fontSize:13, color:'#9bbdd8', lineHeight:1.75, margin:0 }}>
              E2AP (E2 Application Protocol) is the SCTP-based signalling protocol between the Near-RT RIC and E2 Nodes (O-CU-CP, O-CU-UP, O-DU). It provides four combinable services that xApps use to collect data and send control actions. The E2 interface runs on SCTP port 36421. E2 Service Models (E2SMs) define the payload content for each service — E2SM-KPM for measurements, E2SM-RC for RAN control, etc.
            </p>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:14 }}>
            {services.map(svc => {
              const colors: Record<string,string> = { report:'#34d399', insert:'#f59e0b', control:'#a78bfa', policy:'#60a5fa' };
              const c = colors[svc.id] ?? '#60a5fa';
              return (
                <div key={svc.id} style={{ background:'#0d1829', border:`1px solid ${c}30`, borderRadius:10, padding:'14px 16px', borderTop:`3px solid ${c}` }}>
                  <div style={{ fontSize:13, fontWeight:700, color:c, marginBottom:8 }}>{svc.name}</div>
                  <div style={{ fontSize:11, color:'#4a6a88', marginBottom:8, fontFamily:'monospace' }}>{svc.direction}</div>
                  <p style={{ fontSize:12.5, color:'#9bbdd8', lineHeight:1.65, margin:'0 0 10px' }}>{svc.description}</p>
                  <div style={{ fontSize:10.5, fontWeight:700, color:'#3a5575', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:4 }}>Triggered by</div>
                  <div style={{ fontSize:12, color:'#7899bb', marginBottom:10 }}>{svc.triggeredBy}</div>
                  <div style={{ fontSize:10.5, fontWeight:700, color:'#3a5575', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:4 }}>Example</div>
                  <div style={{ fontSize:11.5, color:'#4a6a88', fontStyle:'italic', lineHeight:1.6 }}>{svc.example}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* E2 Service Models */}
      {view === 'models' && (
        <div style={{ display:'flex', flex:1, overflow:'hidden' }}>
          {/* Model selector */}
          <div style={{ width:220, flexShrink:0, overflowY:'auto', borderRight:'1px solid #162032', padding:'8px 0' }}>
            {models.map(m => (
              <button key={m.id} onClick={() => setSelModel(m)} style={{
                display:'flex', alignItems:'center', gap:8, width:'100%', padding:'10px 14px',
                background: selModel?.id===m.id ? m.color+'15' : 'transparent', border:'none',
                borderLeft: selModel?.id===m.id ? `3px solid ${m.color}` : '3px solid transparent',
                cursor:'pointer', textAlign:'left',
              }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:m.color, flexShrink:0 }} />
                <div>
                  <div style={{ fontSize:12.5, fontWeight:600, color: selModel?.id===m.id ? '#edf4ff' : '#9bbdd8' }}>{m.shortName}</div>
                  <div style={{ fontSize:10, color:'#3a5575', marginTop:1 }}>{m.purpose.slice(0,35)}...</div>
                </div>
              </button>
            ))}
          </div>
          {/* Model detail */}
          <div style={{ flex:1, overflowY:'auto', padding:'20px 24px' }}>
            {selModel && (
              <div style={{ maxWidth:700 }}>
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
                  <div style={{ width:48, height:48, borderRadius:12, background:selModel.color+'20', border:`1.5px solid ${selModel.color}40`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <div style={{ width:16, height:16, borderRadius:4, background:selModel.color }} />
                  </div>
                  <div>
                    <div style={{ fontSize:18, fontWeight:800, color:selModel.color }}>{selModel.shortName}</div>
                    <div style={{ fontSize:12, color:'#7eb8e8' }}>{selModel.fullName}</div>
                    <div style={{ fontSize:10, color:'#3d5e7a', fontFamily:'monospace', marginTop:2 }}>{selModel.spec}</div>
                  </div>
                </div>
                <div style={{ marginBottom:14 }}>
                  <SecTitle>What it does</SecTitle>
                  <p style={{ fontSize:13, color:'#9bbdd8', lineHeight:1.75, margin:0 }}>{selModel.plainEnglish}</p>
                </div>
                <div style={{ marginBottom:14 }}>
                  <SecTitle>Supported E2AP Services</SecTitle>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>{selModel.supportedServices.map((s,i) => <Tag key={i} label={s} color={selModel.color}/>)}</div>
                </div>
                {selModel.reportStyles && selModel.reportStyles.length > 0 && (
                  <div style={{ marginBottom:14 }}>
                    <SecTitle>Report Service Styles</SecTitle>
                    <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                      {selModel.reportStyles.map(st => (
                        <div key={st.style} style={{ background:'#0d1829', border:'1px solid #1e3048', borderRadius:8, padding:'10px 14px' }}>
                          <div style={{ display:'flex', gap:8, marginBottom:4 }}>
                            <span style={{ fontSize:10.5, fontWeight:700, color:selModel.color, fontFamily:'monospace', background:selModel.color+'18', border:`1px solid ${selModel.color}30`, borderRadius:4, padding:'1px 7px' }}>Style {st.style}</span>
                            <span style={{ fontSize:12.5, fontWeight:600, color:'#c8daf0' }}>{st.name}</span>
                          </div>
                          <p style={{ fontSize:12, color:'#7899bb', margin:'0 0 6px', lineHeight:1.5 }}>{st.description}</p>
                          <div style={{ fontSize:11, color:'#4a6a88', fontStyle:'italic' }}>Example: {st.example}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {selModel.controlStyles && selModel.controlStyles.length > 0 && (
                  <div style={{ marginBottom:14 }}>
                    <SecTitle>Control Service Styles</SecTitle>
                    <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                      {selModel.controlStyles.map(st => (
                        <div key={st.style} style={{ background:'#0d1829', border:'1px solid #1e3048', borderRadius:8, padding:'10px 14px' }}>
                          <div style={{ display:'flex', gap:8, marginBottom:4 }}>
                            <span style={{ fontSize:10.5, fontWeight:700, color:selModel.color, fontFamily:'monospace', background:selModel.color+'18', border:`1px solid ${selModel.color}30`, borderRadius:4, padding:'1px 7px' }}>Style {st.style}</span>
                            <span style={{ fontSize:12.5, fontWeight:600, color:'#c8daf0' }}>{st.name}</span>
                          </div>
                          <p style={{ fontSize:12, color:'#7899bb', margin:'0 0 6px', lineHeight:1.5 }}>{st.description}</p>
                          <div style={{ fontSize:11, color:'#4a6a88', fontStyle:'italic' }}>Example: {st.example}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {selModel.keyMetrics && selModel.keyMetrics.length > 0 && (
                  <div style={{ marginBottom:14 }}>
                    <SecTitle>Key Metrics / KPIs</SecTitle>
                    <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
                      {selModel.keyMetrics.map((m,i) => (
                        <div key={i} style={{ display:'flex', alignItems:'center', gap:12, background:'#0d1829', border:'1px solid #1e3048', borderRadius:7, padding:'8px 12px' }}>
                          <span style={{ fontFamily:'monospace', fontSize:11.5, color:selModel.color, flexShrink:0, minWidth:180 }}>{m.name}</span>
                          <span style={{ fontSize:12, color:'#7899bb', flex:1 }}>{m.description}</span>
                          <span style={{ fontSize:10.5, color:'#4a6a88', fontFamily:'monospace', flexShrink:0 }}>{m.unit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div style={{ marginBottom:14 }}>
                  <SecTitle>Real-world example</SecTitle>
                  <div style={{ background:selModel.color+'0d', border:`1px solid ${selModel.color}25`, borderRadius:8, padding:'12px 14px', fontSize:12.5, color:'#c8daf0', lineHeight:1.7, fontStyle:'italic' }}>
                    {selModel.example}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── TAB: Use Cases ─────────────────────────────────────────────────────────
function UseCasesTab({ useCases }: { useCases: OranUseCase[] }) {
  const [sel, setSel] = useState<OranUseCase | null>(useCases[0] ?? null);
  const cats = ['all','optimisation','energy','mobility','qoe','slicing','security'];
  const [cat, setCat] = useState('all');
  const filtered = useCases.filter(uc => cat==='all' || uc.category===cat);
  const CAT_COLORS: Record<string,string> = { optimisation:'#60a5fa', energy:'#34d399', mobility:'#fb923c', qoe:'#f472b6', slicing:'#22d3ee', security:'#f87171' };

  return (
    <div style={{ display:'flex', flex:1, overflow:'hidden' }}>
      {/* Use case list */}
      <div style={{ width:280, flexShrink:0, display:'flex', flexDirection:'column', borderRight:'1px solid #162032', overflow:'hidden' }}>
        <div style={{ padding:'10px 12px', borderBottom:'1px solid #162032', flexShrink:0 }}>
          <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
            {cats.map(c => (
              <button key={c} onClick={() => setCat(c)} style={{
                padding:'3px 8px', fontSize:10.5, fontWeight:600, borderRadius:10, cursor:'pointer',
                background: cat===c ? (CAT_COLORS[c]||'#60a5fa')+'20' : 'transparent',
                border:`1px solid ${cat===c ? (CAT_COLORS[c]||'#60a5fa')+'60' : '#1e3048'}`,
                color: cat===c ? (CAT_COLORS[c]||'#60a5fa') : '#4a6a88', textTransform:'capitalize',
              }}>{c}</button>
            ))}
          </div>
        </div>
        <div style={{ flex:1, overflowY:'auto' }}>
          {filtered.map(uc => (
            <button key={uc.id} onClick={() => setSel(uc)} style={{
              display:'flex', flexDirection:'column', alignItems:'flex-start', gap:4, width:'100%', padding:'10px 14px',
              background: sel?.id===uc.id ? uc.color+'15' : 'transparent', border:'none',
              borderLeft: sel?.id===uc.id ? `3px solid ${uc.color}` : '3px solid transparent',
              cursor:'pointer', textAlign:'left', borderBottom:'1px solid #0f1929',
            }}>
              <div style={{ display:'flex', alignItems:'center', gap:6, width:'100%' }}>
                <span style={{ fontSize:12.5, fontWeight:500, color: sel?.id===uc.id ? '#edf4ff' : '#9bbdd8', flex:1 }}>{uc.name}</span>
                <span style={{ fontSize:9.5, fontWeight:700, color:uc.color, background:uc.color+'18', border:`1px solid ${uc.color}30`, borderRadius:3, padding:'1px 5px' }}>{uc.type}</span>
              </div>
              <div style={{ fontSize:10, color:'#3a5575' }}>{uc.ric} · {uc.timescale}</div>
            </button>
          ))}
        </div>
      </div>
      {/* Use case detail */}
      <div style={{ flex:1, overflowY:'auto', padding:'20px 24px' }}>
        {sel ? (
          <div style={{ maxWidth:680 }}>
            <div style={{ display:'flex', alignItems:'flex-start', gap:12, marginBottom:20 }}>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                  <span style={{ fontSize:9.5, fontWeight:700, color:sel.color, background:sel.color+'18', border:`1px solid ${sel.color}30`, borderRadius:4, padding:'2px 8px' }}>{sel.type}</span>
                  <span style={{ fontSize:9.5, color:'#3a5575', background:'#0d1829', border:'1px solid #1e3048', borderRadius:4, padding:'2px 8px', textTransform:'capitalize' }}>{sel.category}</span>
                </div>
                <div style={{ fontSize:18, fontWeight:700, color:sel.color }}>{sel.name}</div>
                <div style={{ fontSize:11.5, color:'#4a6080', marginTop:4 }}>{sel.ric} · Timescale: {sel.timescale}</div>
              </div>
            </div>

            {[
              { t:'The Problem', c:<p style={{fontSize:13,color:'#9bbdd8',lineHeight:1.75,margin:0}}>{sel.problem}</p> },
              { t:'How it works', c:<p style={{fontSize:13,color:'#9bbdd8',lineHeight:1.75,margin:0}}>{sel.approach}</p> },
            ].map(s => (
              <div key={s.t} style={{ marginBottom:14 }}>
                <SecTitle>{s.t}</SecTitle>
                {s.c}
              </div>
            ))}

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:14 }}>
              <div>
                <SecTitle>Inputs (E2SM-KPM)</SecTitle>
                <BulletList items={sel.inputs} color={sel.color} />
              </div>
              <div>
                <SecTitle>Outputs (E2 Actions)</SecTitle>
                <BulletList items={sel.outputs} color={sel.color} />
              </div>
            </div>

            <div style={{ marginBottom:14 }}>
              <SecTitle>E2 Interfaces Used</SecTitle>
              <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                {sel.e2Interfaces.map((i,k) => <Tag key={k} label={i} color={sel.color}/>)}
              </div>
            </div>

            {sel.a1Policy && (
              <div style={{ marginBottom:14 }}>
                <SecTitle>A1 Policy from Non-RT RIC</SecTitle>
                <div style={{ background:'#2e1065', border:'1px solid #7c3aed40', borderRadius:8, padding:'10px 14px', fontSize:12.5, color:'#c4b5fd', lineHeight:1.6 }}>
                  {sel.a1Policy}
                </div>
              </div>
            )}

            <div style={{ marginBottom:14 }}>
              <SecTitle>Expected Gain</SecTitle>
              <div style={{ background:sel.color+'0d', border:`1px solid ${sel.color}25`, borderRadius:8, padding:'10px 14px', fontSize:13, color:sel.color, fontWeight:600 }}>
                {sel.expectedGain}
              </div>
            </div>

            <div style={{ marginBottom:14 }}>
              <SecTitle>Real-world example</SecTitle>
              <p style={{ fontSize:12.5, color:'#7899bb', lineHeight:1.7, margin:0, fontStyle:'italic' }}>{sel.realWorldExample}</p>
            </div>

            <div>
              <SecTitle>O-RAN Working Groups</SecTitle>
              <div style={{ fontSize:12, color:'#4a6a88', fontFamily:'monospace' }}>{sel.workingGroup}</div>
            </div>
          </div>
        ) : <div style={{ color:'#3a5575', textAlign:'center', paddingTop:40 }}>Select a use case</div>}
      </div>
    </div>
  );
}

// ── TAB: Interfaces ─────────────────────────────────────────────────────────
function IfacesTab({ interfaces }: { interfaces: OranIface[] }) {
  const [sel, setSel] = useState<OranIface | null>(interfaces[0] ?? null);
  return (
    <div style={{ display:'flex', flex:1, overflow:'hidden' }}>
      <div style={{ width:260, flexShrink:0, overflowY:'auto', borderRight:'1px solid #162032' }}>
        {interfaces.map(iface => (
          <button key={iface.id} onClick={() => setSel(iface)} style={{
            display:'flex', alignItems:'flex-start', gap:10, width:'100%', padding:'11px 14px',
            background: sel?.id===iface.id ? iface.color+'15' : 'transparent', border:'none',
            borderLeft: sel?.id===iface.id ? `3px solid ${iface.color}` : '3px solid transparent',
            cursor:'pointer', textAlign:'left', borderBottom:'1px solid #0f1929',
          }}>
            <div style={{ width:32, height:32, borderRadius:8, background:iface.color+'20', border:`1.5px solid ${iface.color}40`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <div style={{ width:10, height:10, borderRadius:'50%', background:iface.color }} />
            </div>
            <div>
              <div style={{ fontSize:13, fontWeight:600, color: sel?.id===iface.id ? '#edf4ff' : '#c8daf0' }}>{iface.name}</div>
              <div style={{ fontSize:10.5, color:'#4a6a88', marginTop:1 }}>{iface.between}</div>
            </div>
          </button>
        ))}
      </div>
      <div style={{ flex:1, overflowY:'auto', padding:'20px 24px' }}>
        {sel ? (
          <div style={{ maxWidth:600 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
              <div style={{ width:52, height:52, borderRadius:12, background:sel.color+'20', border:`1.5px solid ${sel.color}40`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <div style={{ width:16, height:16, borderRadius:'50%', background:sel.color }} />
              </div>
              <div>
                <div style={{ fontSize:20, fontWeight:800, color:sel.color }}>{sel.name}</div>
                <div style={{ fontSize:12, color:'#7eb8e8' }}>{sel.between}</div>
                <div style={{ fontSize:10.5, color:'#4a6080', fontFamily:'monospace', marginTop:2 }}>{sel.protocol}</div>
              </div>
            </div>
            {[
              { t:'What it does', c:<p style={{fontSize:13,color:'#9bbdd8',lineHeight:1.75,margin:0}}>{sel.plainEnglish}</p> },
              { t:'Key messages', c:<BulletList items={sel.keyMessages} color={sel.color} /> },
              { t:'Specification', c:<div style={{fontSize:12,color:sel.color,fontFamily:'monospace',background:sel.color+'10',border:`1px solid ${sel.color}25`,borderRadius:6,padding:'7px 12px'}}>{sel.spec}</div> },
            ].map(s => (
              <div key={s.t} style={{ marginBottom:16 }}>
                <SecTitle>{s.t}</SecTitle>
                {s.c}
              </div>
            ))}
          </div>
        ) : <div style={{ color:'#3a5575', textAlign:'center', paddingTop:40 }}>Select an interface</div>}
      </div>
    </div>
  );
}

// ── Main export ────────────────────────────────────────────────────────────
export function OranSection({ elements=FB_ELEMENTS, interfaces=FB_IFACES, workingGroups=[], e2Services=[], e2Models=[], useCases=[] }: Props) {
  const [tab, setTab] = useState<Tab>('architecture');
  return (
    <div style={{ display:'flex', flex:1, overflow:'hidden', flexDirection:'column', background:'#07101e' }}>
      {/* Tab bar */}
      <div style={{ display:'flex', alignItems:'center', padding:'0 20px', borderBottom:'1px solid #162032', flexShrink:0, background:'#080f1c', height:48 }}>
        <span style={{ fontSize:13, fontWeight:700, color:'#c8daf0', marginRight:20 }}>O-RAN Open RAN</span>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding:'0 14px', height:'100%', fontSize:11.5, fontWeight:600, border:'none', borderBottom:`2px solid ${tab===t.id ? '#34d399' : 'transparent'}`,
            background:'transparent', color: tab===t.id ? '#34d399' : '#4a6a88', cursor:'pointer', transition:'all 0.15s',
          }}>{t.label}</button>
        ))}
      </div>
      {/* Content */}
      <div style={{ display:'flex', flex:1, overflow:'hidden' }}>
        {tab==='architecture' && <ArchTab elements={elements} interfaces={interfaces} />}
        {tab==='wgs'          && <WgsTab wgs={workingGroups.length>0 ? workingGroups : []} />}
        {tab==='e2'           && <E2Tab services={e2Services} models={e2Models} />}
        {tab==='usecases'     && <UseCasesTab useCases={useCases} />}
        {tab==='interfaces'   && <IfacesTab interfaces={interfaces} />}
      </div>
    </div>
  );
}

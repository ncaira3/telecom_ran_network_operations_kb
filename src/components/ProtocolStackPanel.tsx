import { useEffect } from 'react';

export interface ProtocolLayer {
  name: string;
  sublabel?: string;
  color?: string;
}

export interface ProtocolStack {
  id: string;
  interfaces: string[];
  leftLabel: string;
  rightLabel: string;
  leftLayers: ProtocolLayer[];
  rightLayers: ProtocolLayer[];
  description: string;
  notes?: string[];
}

// Inline fallback stacks so the panel works before protocolStacks.ts lands
const FALLBACK_STACKS: Record<string, ProtocolStack> = {
  'Uu': {
    id:'uu', interfaces:['Uu','RRC'], leftLabel:'UE', rightLabel:'gNB',
    leftLayers:[{name:'NAS',sublabel:'Non-Access Stratum',color:'#34d399'},{name:'RRC',sublabel:'Radio Resource Control',color:'#60a5fa'},{name:'PDCP',color:'#a78bfa'},{name:'RLC',color:'#fb923c'},{name:'MAC',color:'#f59e0b'},{name:'PHY',sublabel:'OFDM',color:'#ec4899'}],
    rightLayers:[{name:'RRC',sublabel:'→ NAS forwarded to AMF',color:'#60a5fa'},{name:'PDCP',color:'#a78bfa'},{name:'RLC',color:'#fb923c'},{name:'MAC',color:'#f59e0b'},{name:'PHY',color:'#ec4899'}],
    description:'NR air interface — UE to gNB over radio',
    notes:['RRC terminates at gNB; NAS forwarded transparently to AMF','PDCP provides ciphering and integrity protection (SRBs/DRBs)'],
  },
  'N2': {
    id:'n2', interfaces:['N2','NGAP'], leftLabel:'gNB', rightLabel:'AMF',
    leftLayers:[{name:'NGAP',sublabel:'Next Gen Application Protocol',color:'#60a5fa'},{name:'SCTP',sublabel:'Reliable transport',color:'#a78bfa'},{name:'IP',color:'#818cf8'},{name:'L2/L1',color:'#94a3b8'}],
    rightLayers:[{name:'NGAP',color:'#60a5fa'},{name:'SCTP',color:'#a78bfa'},{name:'IP',color:'#818cf8'},{name:'L2/L1',color:'#94a3b8'}],
    description:'NGAP: RAN-Core control plane — carries UE context, NAS, path switch',
    notes:['SCTP (port 38412) provides multi-homed reliable transport','One SCTP association per gNB-AMF pair'],
  },
  'N1': {
    id:'n1', interfaces:['N1','NAS'], leftLabel:'UE', rightLabel:'AMF',
    leftLayers:[{name:'NAS-5GS',sublabel:'5G Session/Mobility Mgmt',color:'#34d399'},{name:'(over N2)',sublabel:'forwarded via gNB',color:'#60a5fa'}],
    rightLayers:[{name:'NAS-5GS',color:'#34d399'},{name:'NGAP container',sublabel:'unwrapped by AMF',color:'#60a5fa'}],
    description:'5G Non-Access Stratum — between UE and AMF (transported over N2)',
    notes:['NAS messages are encapsulated in NGAP NAS-PDU at gNB','gNB is transparent to NAS content'],
  },
  'N4': {
    id:'n4', interfaces:['N4','PFCP'], leftLabel:'SMF', rightLabel:'UPF',
    leftLayers:[{name:'PFCP',sublabel:'Packet Forwarding Control Protocol',color:'#2dd4bf'},{name:'UDP',sublabel:'Port 8805',color:'#60a5fa'},{name:'IP',color:'#818cf8'},{name:'L2/L1',color:'#94a3b8'}],
    rightLayers:[{name:'PFCP',color:'#2dd4bf'},{name:'UDP',color:'#60a5fa'},{name:'IP',color:'#818cf8'},{name:'L2/L1',color:'#94a3b8'}],
    description:'PFCP: SMF installs PDR/FAR/QER/URR rules on UPF for user plane forwarding',
    notes:['SMF is the "controller", UPF is the "data plane"','PFCP session = one PDU session'],
  },
  'HTTP/2': {
    id:'sbi', interfaces:['HTTP/2','N7','N8','N10','N11','N12','N13','N15'], leftLabel:'NF Consumer', rightLabel:'NF Producer',
    leftLayers:[{name:'HTTP/2',sublabel:'3GPP SBI REST/JSON',color:'#fb923c'},{name:'TLS 1.3',sublabel:'Mutual TLS + OAuth2',color:'#f59e0b'},{name:'TCP',color:'#60a5fa'},{name:'IP',color:'#818cf8'},{name:'L2/L1',color:'#94a3b8'}],
    rightLayers:[{name:'HTTP/2',color:'#fb923c'},{name:'TLS 1.3',color:'#f59e0b'},{name:'TCP',color:'#60a5fa'},{name:'IP',color:'#818cf8'},{name:'L2/L1',color:'#94a3b8'}],
    description:'5G Service-Based Interface — all SBI interfaces use HTTP/2 over TLS',
    notes:['OAuth2 client credentials for NF authorisation (TS 33.501 §13)','NRF provides service discovery; NFs call each other directly'],
  },
  'SIP': {
    id:'sip', interfaces:['SIP','Gm','Mw','Mm'], leftLabel:'IMS Client', rightLabel:'P-CSCF',
    leftLayers:[{name:'SIP',sublabel:'Session Initiation Protocol',color:'#f472b6'},{name:'TLS 1.2/1.3',color:'#f59e0b'},{name:'TCP/UDP',color:'#60a5fa'},{name:'IP',color:'#818cf8'},{name:'L2/L1',color:'#94a3b8'}],
    rightLayers:[{name:'SIP',color:'#f472b6'},{name:'TLS',color:'#f59e0b'},{name:'TCP/UDP',color:'#60a5fa'},{name:'IP',color:'#818cf8'},{name:'L2/L1',color:'#94a3b8'}],
    description:'SIP over TLS for IMS signalling (REGISTER, INVITE, BYE)',
    notes:['P-CSCF establishes IPsec security association post-registration','SigComp (RFC 3320) reduces SIP message size over radio bearers'],
  },
};

function lookupStack(interfaceName: string, allStacks?: ProtocolStack[]): ProtocolStack | null {
  if (allStacks) {
    for (const s of allStacks) {
      if (s.interfaces.some(i => i.toLowerCase() === interfaceName.toLowerCase())) return s;
    }
  }
  const key = Object.keys(FALLBACK_STACKS).find(k =>
    k.toLowerCase() === interfaceName.toLowerCase() ||
    FALLBACK_STACKS[k].interfaces.some(i => i.toLowerCase() === interfaceName.toLowerCase())
  );
  return key ? FALLBACK_STACKS[key] : null;
}

interface Props {
  interfaceName: string;
  protocol?: string;
  onClose: () => void;
  allStacks?: ProtocolStack[];
}

export function ProtocolStackPanel({ interfaceName, protocol, onClose, allStacks }: Props) {
  const stack = lookupStack(interfaceName, allStacks) ?? lookupStack(protocol ?? '', allStacks);

  // Close on Escape
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 2000,
      background: 'rgba(4,8,16,0.85)',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      padding: '0 24px 24px',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: '100%', maxWidth: 860,
        background: '#0a1525', border: '1px solid #1d2d44',
        borderRadius: 14, overflow: 'hidden',
        boxShadow: '0 -8px 40px rgba(0,0,0,0.5)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 20px', borderBottom: '1px solid #162032', background: '#0d1829',
        }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>
              Protocol Stack — <span style={{ color: '#60a5fa', fontFamily: 'monospace' }}>{interfaceName}</span>
              {protocol && protocol !== interfaceName && <span style={{ color: '#4a6a88', fontFamily: 'monospace' }}> / {protocol}</span>}
            </div>
            {stack && <div style={{ fontSize: 11, color: '#4a6080', marginTop: 2 }}>{stack.description}</div>}
          </div>
          <button onClick={onClose} style={{
            background: 'transparent', border: 'none', color: '#4a6080',
            cursor: 'pointer', fontSize: 20, lineHeight: 1, padding: '4px 8px',
            minWidth: 36, minHeight: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {stack ? (
          <div style={{ padding: '20px 24px' }}>
            {/* Stack columns */}
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 20 }}>
              <StackColumn label={stack.leftLabel} layers={stack.leftLayers} />
              {/* Middle arrow */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 32, flex: '0 0 80px' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#60a5fa', textAlign: 'center', marginBottom: 8 }}>{interfaceName}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ width: 30, height: 1.5, background: '#60a5fa' }} />
                  <svg width="8" height="8" viewBox="0 0 8 8"><polygon points="0 0,8 4,0 8" fill="#60a5fa" /></svg>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6 }}>
                  <svg width="8" height="8" viewBox="0 0 8 8"><polygon points="8 0,0 4,8 8" fill="#60a5fa" /></svg>
                  <div style={{ width: 30, height: 1.5, background: '#60a5fa' }} />
                </div>
                {protocol && <div style={{ fontSize: 9.5, color: '#3a5575', fontFamily: 'monospace', marginTop: 6, textAlign: 'center' }}>{protocol}</div>}
              </div>
              <StackColumn label={stack.rightLabel} layers={stack.rightLayers} />
            </div>
            {/* Notes */}
            {stack.notes && stack.notes.length > 0 && (
              <div style={{ borderTop: '1px solid #162032', paddingTop: 14 }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: '#3a5575', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Notes</div>
                {stack.notes.map((n, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: '#7899bb', lineHeight: 1.6, marginBottom: 5 }}>
                    <span style={{ color: '#60a5fa', flexShrink: 0 }}>›</span> {n}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={{ padding: '32px 24px', textAlign: 'center', color: '#4a6080', fontSize: 13 }}>
            No protocol stack defined for <code style={{ color: '#60a5fa' }}>{interfaceName}</code> yet.
            <div style={{ fontSize: 11, marginTop: 8 }}>Common stacks: Uu · N1 · N2 · N4 · HTTP/2 · SIP</div>
          </div>
        )}
      </div>
    </div>
  );
}

function StackColumn({ label, layers }: { label: string; layers: ProtocolLayer[] }) {
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#7eb8e8', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10, textAlign: 'center' }}>{label}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {layers.map((layer, i) => (
          <div key={i} style={{
            background: (layer.color ?? '#60a5fa') + '18',
            border: `1px solid ${(layer.color ?? '#60a5fa')}35`,
            borderRadius: 7, padding: '8px 12px',
            borderLeft: `3px solid ${layer.color ?? '#60a5fa'}`,
          }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: layer.color ?? '#c8daf0' }}>{layer.name}</div>
            {layer.sublabel && <div style={{ fontSize: 10.5, color: '#4a6a88', marginTop: 1 }}>{layer.sublabel}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

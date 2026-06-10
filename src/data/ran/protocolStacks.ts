export interface ProtocolLayer {
  name: string;
  sublabel?: string;
  color?: string;
  isShared?: boolean;
}

export interface ProtocolStack {
  id: string;
  interfaces: string[];     // which interface IDs this stack describes
  leftLabel: string;        // e.g. 'UE'
  rightLabel: string;       // e.g. 'gNB'
  leftLayers: ProtocolLayer[];
  rightLayers: ProtocolLayer[];
  sharedLayers?: ProtocolLayer[];  // e.g. 'Uu Air Interface'
  description: string;
  notes?: string[];
}

export const PROTOCOL_STACKS: ProtocolStack[] = [
  {
    id: 'uu-control',
    interfaces: ['Uu', 'N1', 'RRC'],
    leftLabel: 'UE',
    rightLabel: 'gNB / AMF',
    description: 'NR air interface — control plane (RRC + NAS over Uu)',
    leftLayers: [
      { name: 'NAS', sublabel: 'Non-Access Stratum', color: '#34d399' },
      { name: 'RRC', sublabel: 'Radio Resource Control', color: '#60a5fa' },
      { name: 'PDCP', sublabel: 'Packet Data Conv. Protocol', color: '#a78bfa' },
      { name: 'RLC', sublabel: 'Radio Link Control', color: '#fb923c' },
      { name: 'MAC', sublabel: 'Medium Access Control', color: '#f59e0b' },
      { name: 'PHY', sublabel: 'Physical (OFDM / NR)', color: '#ec4899' },
    ],
    rightLayers: [
      { name: 'NAS', sublabel: '→ forwarded to AMF', color: '#34d399' },
      { name: 'RRC', sublabel: 'Terminates at gNB', color: '#60a5fa' },
      { name: 'PDCP', color: '#a78bfa' },
      { name: 'RLC', color: '#fb923c' },
      { name: 'MAC', color: '#f59e0b' },
      { name: 'PHY', sublabel: 'Physical (OFDM)', color: '#ec4899' },
    ],
    notes: ['NAS is transparent to gNB — forwarded to AMF via N2/NGAP', 'RRC terminates at gNB', 'PDCP provides ciphering and integrity for SRBs'],
  },
  {
    id: 'uu-user',
    interfaces: ['N3', 'GTP-U'],
    leftLabel: 'UE',
    rightLabel: 'gNB → UPF',
    description: 'NR air interface — user plane (data path)',
    leftLayers: [
      { name: 'IP / Non-IP', sublabel: 'App data', color: '#22d3ee' },
      { name: 'SDAP', sublabel: 'Service Data Adaptation Protocol', color: '#34d399' },
      { name: 'PDCP', sublabel: 'Ciphering + header compression', color: '#a78bfa' },
      { name: 'RLC', color: '#fb923c' },
      { name: 'MAC', color: '#f59e0b' },
      { name: 'PHY', color: '#ec4899' },
    ],
    rightLayers: [
      { name: 'GTP-U', sublabel: 'N3: gNB → UPF tunnel', color: '#2dd4bf' },
      { name: 'UDP', color: '#60a5fa' },
      { name: 'IP (outer)', sublabel: 'gNB ↔ UPF', color: '#818cf8' },
      { name: 'L2 / L1', sublabel: 'Backhaul transport', color: '#94a3b8' },
    ],
    notes: ['SDAP maps QoS flows to DRBs', 'PDCP provides user-plane ciphering and integrity (optional)', 'GTP-U tunnel on N3 carries SDAP PDUs between gNB and UPF'],
  },
  {
    id: 'n2-ngap',
    interfaces: ['N2', 'NGAP'],
    leftLabel: 'gNB',
    rightLabel: 'AMF',
    description: 'NGAP — RAN-core control plane interface',
    leftLayers: [
      { name: 'NGAP', sublabel: 'Next Gen Application Protocol', color: '#60a5fa' },
      { name: 'SCTP', sublabel: 'Reliable stream transport', color: '#a78bfa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', sublabel: 'Transport', color: '#94a3b8' },
    ],
    rightLayers: [
      { name: 'NGAP', color: '#60a5fa' },
      { name: 'SCTP', color: '#a78bfa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    notes: ['SCTP provides multi-homed, reliable transport for signalling', 'NGAP carries NAS PDUs (forwarded to/from UE), NGAP IEs, path switch', 'One SCTP association per gNB-AMF pair'],
  },
  {
    id: 'n4-pfcp',
    interfaces: ['N4', 'PFCP'],
    leftLabel: 'SMF',
    rightLabel: 'UPF',
    description: 'PFCP — Session management between SMF and UPF',
    leftLayers: [
      { name: 'PFCP', sublabel: 'Packet Forwarding Control Protocol', color: '#2dd4bf' },
      { name: 'UDP', color: '#60a5fa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    rightLayers: [
      { name: 'PFCP', color: '#2dd4bf' },
      { name: 'UDP', color: '#60a5fa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    notes: ['PFCP: 3GPP TS 29.244, based on 3GPP-modified PFCP (originally ETSI ISG)', 'SMF installs PDRs (Packet Detection Rules) and FARs (Forwarding Action Rules)', 'PFCP heartbeat keeps session alive; session deletion on PDU session release'],
  },
  {
    id: '5g-sbi',
    interfaces: ['N7', 'N8', 'N10', 'N11', 'N12', 'N13', 'N15', 'HTTP/2'],
    leftLabel: 'NF Consumer',
    rightLabel: 'NF Producer',
    description: '5G Service-Based Interface — all HTTP/2 SBI interfaces (N7/N8/N10/N11/N12/N13/N15)',
    leftLayers: [
      { name: 'HTTP/2', sublabel: '3GPP SBI (REST/JSON)', color: '#fb923c' },
      { name: 'TLS 1.3', sublabel: 'Mutual auth (NF certificates)', color: '#f59e0b' },
      { name: 'TCP', color: '#60a5fa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    rightLayers: [
      { name: 'HTTP/2', color: '#fb923c' },
      { name: 'TLS 1.3', color: '#f59e0b' },
      { name: 'TCP', color: '#60a5fa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    notes: ['All 5G SBI interfaces use HTTP/2 over TLS 1.3', 'OAuth 2.0 client credentials for NF authorisation (TS 33.501)', 'NRF provides service discovery (replaces DNS for NF-to-NF)', 'Applies to: N7 N8 N10 N11 N12 N13 N15 N27 etc.'],
  },
  {
    id: 'gm-sip',
    interfaces: ['Gm', 'SIP'],
    leftLabel: 'UE (IMS Client)',
    rightLabel: 'P-CSCF',
    description: 'SIP signalling between UE and P-CSCF (IMS registration and call setup)',
    leftLayers: [
      { name: 'SIP', sublabel: 'Session Initiation Protocol', color: '#f472b6' },
      { name: 'TLS 1.2/1.3', sublabel: 'Integrity + confidentiality', color: '#f59e0b' },
      { name: 'TCP / UDP', sublabel: 'TCP for reliable, UDP with DTLS', color: '#60a5fa' },
      { name: 'IPsec (optional)', sublabel: 'Gm security association', color: '#a78bfa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    rightLayers: [
      { name: 'SIP', color: '#f472b6' },
      { name: 'TLS', color: '#f59e0b' },
      { name: 'TCP / UDP', color: '#60a5fa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    notes: ['P-CSCF provides IPsec security association for Gm after IMS registration', 'SIP compression (SigComp) reduces signalling overhead over mobile bearers', 'P-CSCF discovered via DHCP (TS 24.229) or PCO in PDU session accept'],
  },
  {
    id: 's1-mme-s1ap',
    interfaces: ['S1-MME', 'S1AP'],
    leftLabel: 'eNB',
    rightLabel: 'MME',
    description: 'S1AP — LTE RAN-core control plane interface',
    leftLayers: [
      { name: 'S1AP', sublabel: 'S1 Application Protocol', color: '#60a5fa' },
      { name: 'SCTP', color: '#a78bfa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', sublabel: 'Transport', color: '#94a3b8' },
    ],
    rightLayers: [
      { name: 'S1AP', color: '#60a5fa' },
      { name: 'SCTP', color: '#a78bfa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    notes: ['LTE equivalent of 5G NGAP', 'SCTP port 36412', 'S1AP IEs: UE context, E-RABs, S-TMSI, TAI, UE-radio-capability'],
  },
  {
    id: 's11-gtpv2',
    interfaces: ['S11', 'GTPv2-C'],
    leftLabel: 'MME',
    rightLabel: 'SGW / PGW',
    description: 'GTPv2-C — LTE core control plane (session management)',
    leftLayers: [
      { name: 'GTPv2-C', sublabel: 'GPRS Tunnelling Protocol v2 Control', color: '#fb923c' },
      { name: 'UDP', sublabel: 'Port 2123', color: '#60a5fa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    rightLayers: [
      { name: 'GTPv2-C', color: '#fb923c' },
      { name: 'UDP', color: '#60a5fa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    notes: ['GTPv2-C: 3GPP TS 29.274', 'S11: MME ↔ SGW, S5/S8: SGW ↔ PGW, S10: MME ↔ MME', 'UDP port 2123 for control plane', 'Recovery IE used for restart detection after node failure'],
  },
  {
    id: 's6a-diameter',
    interfaces: ['S6a', 'Cx', 'Diameter'],
    leftLabel: 'MME / CSCF',
    rightLabel: 'HSS',
    description: 'Diameter — subscriber data and authentication (S6a and Cx interfaces)',
    leftLayers: [
      { name: 'Diameter', sublabel: 'RFC 6733 + 3GPP extensions', color: '#f472b6' },
      { name: 'SCTP / TCP', sublabel: 'SCTP preferred for reliability', color: '#a78bfa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    rightLayers: [
      { name: 'Diameter', color: '#f472b6' },
      { name: 'SCTP / TCP', color: '#a78bfa' },
      { name: 'IP', color: '#818cf8' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    notes: ['Diameter: successor to RADIUS; used across LTE for AAA', 'S6a: MME ↔ HSS (Authentication, subscription retrieval)', 'Cx: I-CSCF/S-CSCF ↔ HSS (IMS registration, assignment)', 'Diameter AVPs carry 3GPP-specific information elements'],
  },
  {
    id: 'e2-oran',
    interfaces: ['E2'],
    leftLabel: 'E2 Node (O-DU/O-CU)',
    rightLabel: 'Near-RT RIC',
    description: 'O-RAN E2 interface — RAN measurements and control',
    leftLayers: [
      { name: 'E2AP', sublabel: 'E2 Application Protocol', color: '#a78bfa' },
      { name: 'SCTP', sublabel: 'Port 36421', color: '#818cf8' },
      { name: 'IP', color: '#60a5fa' },
      { name: 'L2 / L1', sublabel: 'Fronthaul / backhaul transport', color: '#94a3b8' },
    ],
    rightLayers: [
      { name: 'E2AP', color: '#a78bfa' },
      { name: 'SCTP', color: '#818cf8' },
      { name: 'IP', color: '#60a5fa' },
      { name: 'L2 / L1', color: '#94a3b8' },
    ],
    notes: ['E2AP: O-RAN.WG3.E2AP', 'E2 Service Models (E2SM) define what data is exposed: E2SM-KPM (measurements), E2SM-RC (RAN control), E2SM-CCC (cell configuration)', 'SCTP provides reliable delivery for subscription messages'],
  },
  {
    id: 'open-fronthaul-cp',
    interfaces: ['Open Fronthaul', 'eCPRI'],
    leftLabel: 'O-DU',
    rightLabel: 'O-RU',
    description: 'O-RAN Open Fronthaul 7.2x — C-plane / U-plane / S-plane',
    leftLayers: [
      { name: 'C-Plane', sublabel: 'Scheduling / beamforming commands', color: '#f59e0b' },
      { name: 'U-Plane', sublabel: 'IQ sample transport', color: '#34d399' },
      { name: 'S-Plane', sublabel: 'PTP / SyncE timing', color: '#2dd4bf' },
      { name: 'eCPRI', sublabel: 'Enhanced CPRI encapsulation', color: '#fb923c' },
      { name: 'IEEE 802.1CM', sublabel: 'Time-sensitive networking Ethernet', color: '#60a5fa' },
    ],
    rightLayers: [
      { name: 'C-Plane', sublabel: 'Receives scheduling info', color: '#f59e0b' },
      { name: 'U-Plane', sublabel: 'Sends/receives IQ samples', color: '#34d399' },
      { name: 'S-Plane', sublabel: 'PTP slave / SyncE', color: '#2dd4bf' },
      { name: 'eCPRI', color: '#fb923c' },
      { name: 'IEEE 802.1CM', color: '#60a5fa' },
    ],
    notes: ['7.2x split: O-DU owns high-PHY (coding/HARQ), O-RU owns low-PHY (FFT/IFFT/beamforming)', 'U-plane latency budget: ≤ 160μs one-way (indoor) to 580μs (macro)', 'S-plane: Class B timing (±65ns) required for NR operation', 'eCPRI message type 0: IQ data. C-plane uses Section Types 0-8'],
  },
]

export const STACK_BY_INTERFACE: Record<string, ProtocolStack> = {}
for (const stack of PROTOCOL_STACKS) {
  for (const iface of stack.interfaces) {
    STACK_BY_INTERFACE[iface] = stack
    STACK_BY_INTERFACE[iface.toUpperCase()] = stack
    STACK_BY_INTERFACE[iface.toLowerCase()] = stack
  }
}

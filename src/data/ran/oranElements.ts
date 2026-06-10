export interface OranElement {
  id: string;
  shortName: string;
  fullName: string;
  color: string;
  bgColor: string;
  layer: 'smo' | 'ric' | 'ran' | 'cloud';
  plainEnglish: string;
  analogy: string;
  keyFunctions: string[];
  interfaces: string[];
  spec: string;
}

export interface OranInterface {
  id: string;
  name: string;
  between: string;
  color: string;
  protocol: string;
  direction: 'bidirectional' | 'south' | 'north';
  plainEnglish: string;
  keyMessages: string[];
  spec: string;
}

export const ORAN_ELEMENTS: OranElement[] = [
  {
    id: 'smo',
    shortName: 'SMO',
    fullName: 'Service Management and Orchestration',
    color: '#8b5cf6',
    bgColor: '#2e1065',
    layer: 'smo',
    plainEnglish: 'The top-level management system — think of it as the cloud control plane for the entire O-RAN deployment. It configures every network function, manages the O-Cloud infrastructure, and hosts the Non-RT RIC.',
    analogy: 'Like Kubernetes cluster management + AWS management console for the RAN. It provisions, monitors, and orchestrates all the disaggregated RAN components.',
    keyFunctions: ['Non-RT RIC hosting', 'O1 NETCONF/YANG OAM management', 'O2 O-Cloud resource orchestration', 'FCAPS (Fault, Config, Accounting, Performance, Security)', 'Service lifecycle management'],
    interfaces: ['O1 (to all O-RAN NFs)', 'O2 (to O-Cloud)', 'R1 (to rApps)'],
    spec: 'O-RAN.WG1.OAD, O-RAN.WG10',
  },
  {
    id: 'non-rt-ric',
    shortName: 'Non-RT RIC',
    fullName: 'Non-Real-Time RAN Intelligent Controller',
    color: '#7c3aed',
    bgColor: '#2e1065',
    layer: 'smo',
    plainEnglish: 'The non-real-time AI/ML brain of O-RAN. It runs rApps (intelligent applications) that analyse long-term RAN data (seconds to minutes timescale) and push policy down to the Near-RT RIC via the A1 interface.',
    analogy: 'Like a machine learning pipeline that runs every few minutes, analyses historical data, trains models, and pushes updated configuration policies down to the real-time layer.',
    keyFunctions: ['Hosts rApps (non-real-time applications)', 'A1 policy creation and management', 'ML model training (energy saving, coverage, capacity)', 'Long-term RAN analytics (>1 second timescale)', 'O1 southbound configuration'],
    interfaces: ['A1 (to Near-RT RIC)', 'R1 (to rApps)', 'O1 (via SMO)'],
    spec: 'O-RAN.WG2.Non-RT-RIC-ARCH',
  },
  {
    id: 'near-rt-ric',
    shortName: 'Near-RT RIC',
    fullName: 'Near-Real-Time RAN Intelligent Controller',
    color: '#a78bfa',
    bgColor: '#2e1065',
    layer: 'ric',
    plainEnglish: 'The real-time AI/ML controller operating at 10ms–1s timescale. It hosts xApps that collect live RAN measurements via E2 and take real-time control actions — like redirecting a UE to a less loaded cell.',
    analogy: 'Like a real-time stream processing engine (Apache Flink / Kafka Streams) for the RAN. It ingests live measurement events from base stations and makes microsecond-to-second control decisions.',
    keyFunctions: ['Hosts xApps (near-real-time applications)', 'E2 interface termination (measurements + control)', 'A1 policy enforcement', 'Real-time RAN optimisation (10ms-1s)', 'Conflict management between xApps'],
    interfaces: ['E2 (to O-CU/O-DU)', 'A1 (from Non-RT RIC)', 'O1 (from SMO)'],
    spec: 'O-RAN.WG3.RICARCH',
  },
  {
    id: 'ocu-cp',
    shortName: 'O-CU-CP',
    fullName: 'O-RAN Central Unit — Control Plane',
    color: '#60a5fa',
    bgColor: '#172554',
    layer: 'ran',
    plainEnglish: 'The control-plane part of the disaggregated gNB. It terminates the RRC protocol with UEs and the NGAP interface with AMF. Equivalent to the gNB-CU-CP in 3GPP but with open interfaces.',
    analogy: 'Like the control plane of a software-defined networking (SDN) controller — it handles all the session setup, mobility, and configuration decisions without touching user data.',
    keyFunctions: ['RRC termination', 'NGAP signalling to AMF', 'F1-C control to O-DU', 'UE context management', 'E2 interface to Near-RT RIC (control plane measurements)'],
    interfaces: ['F1-C (to O-DU)', 'N2/NGAP (to AMF)', 'E1 (to O-CU-UP)', 'E2 (to Near-RT RIC)', 'Xn-C (to peer O-CU-CP)'],
    spec: '3GPP TS 38.401, O-RAN.WG5',
  },
  {
    id: 'ocu-up',
    shortName: 'O-CU-UP',
    fullName: 'O-RAN Central Unit — User Plane',
    color: '#34d399',
    bgColor: '#052e16',
    layer: 'ran',
    plainEnglish: 'The user-plane part of the disaggregated gNB. It handles PDCP processing and GTP-U tunnelling of user data between the UPF and the O-DU. Can be scaled independently of the control plane.',
    analogy: 'Like a high-performance data-plane forwarder (DPDK/VPP) — it processes user packets at line rate without involvement in control decisions.',
    keyFunctions: ['PDCP user-plane processing', 'GTP-U tunnel management (N3 to UPF)', 'F1-U data to O-DU', 'E1 interface to O-CU-CP', 'Independent horizontal scaling'],
    interfaces: ['F1-U (to O-DU)', 'N3/GTP-U (to UPF)', 'E1 (to O-CU-CP)', 'Xn-U (to peer O-CU-UP)'],
    spec: '3GPP TS 38.401, O-RAN.WG5',
  },
  {
    id: 'odu',
    shortName: 'O-DU',
    fullName: 'O-RAN Distributed Unit',
    color: '#fb923c',
    bgColor: '#431407',
    layer: 'ran',
    plainEnglish: 'The distributed unit handles the real-time lower layers of the RAN protocol stack: high-PHY, MAC scheduling, and RLC. It sits between the O-CU and the O-RU, deployed close to the antenna.',
    analogy: 'Like the real-time signal processing DSP of the base station. It makes millisecond scheduling decisions for every UE and sends/receives the processed radio samples to/from the O-RU.',
    keyFunctions: ['MAC scheduling (downlink + uplink)', 'RLC processing', 'High-PHY (PDSCH/PUSCH coding/decoding)', 'F1 interface to O-CU', 'Open Fronthaul 7.2x to O-RU', 'E2 measurements reporting'],
    interfaces: ['F1-C/U (to O-CU-CP/UP)', 'Open Fronthaul 7.2x (to O-RU)', 'E2 (to Near-RT RIC)'],
    spec: '3GPP TS 38.401, O-RAN.WG4',
  },
  {
    id: 'oru',
    shortName: 'O-RU',
    fullName: 'O-RAN Radio Unit',
    color: '#f59e0b',
    bgColor: '#451a03',
    layer: 'ran',
    plainEnglish: 'The physical radio hardware — the antenna unit that transmits and receives radio signals. In the O-RAN split (7.2x), it handles low-PHY processing (FFT/IFFT, beamforming weights) and connects to the O-DU via eCPRI over Ethernet.',
    analogy: 'Like a specialised network card (NIC/FPGA) for radio — it handles the raw signal processing at the physical layer, while the O-DU does the higher-level processing.',
    keyFunctions: ['Low-PHY (FFT/IFFT, precoding)', 'Beamforming weight application', 'RF transmission/reception', 'eCPRI/Open Fronthaul 7.2x interface', 'Timing synchronisation (PTP/SyncE)'],
    interfaces: ['Open Fronthaul 7.2x C/U/S-plane (to O-DU)', 'Air interface (Uu to UE)'],
    spec: 'O-RAN.WG4.CUS, O-RAN.WG4.MP',
  },
  {
    id: 'ocloud',
    shortName: 'O-Cloud',
    fullName: 'O-RAN Cloud Infrastructure',
    color: '#22d3ee',
    bgColor: '#083344',
    layer: 'cloud',
    plainEnglish: 'The cloud-native infrastructure that runs the virtualised/containerised O-RAN network functions (O-CU, Near-RT RIC, etc.). Based on Kubernetes/OpenShift or equivalent, with O-RAN-specific acceleration (FPGA, GPU for PHY).',
    analogy: 'Like a telecoms-grade Kubernetes cluster — provides compute, storage, networking, and hardware acceleration for running RAN software as cloud-native functions (CNFs).',
    keyFunctions: ['Cloud-native NF hosting (CNFs)', 'Hardware acceleration (FPGA/GPU for PHY)', 'O2 interface to SMO', 'IaaS/CaaS resource management', 'Network slicing support'],
    interfaces: ['O2 (to SMO)', 'Internal: container orchestration'],
    spec: 'O-RAN.WG6.O2, O-RAN.WG6.CLOUD',
  },
]

export const ORAN_INTERFACES: OranInterface[] = [
  {
    id: 'e2',
    name: 'E2',
    between: 'Near-RT RIC ↔ E2 Node (O-DU/O-CU)',
    color: '#a78bfa',
    protocol: 'E2AP / SCTP / IP',
    direction: 'bidirectional',
    plainEnglish: 'The key O-RAN control interface. xApps subscribe to RAN measurements (called E2 Service Models) from the E2 Node. The Near-RT RIC can send control actions back. Timescale: 10ms–1s.',
    keyMessages: ['E2 Setup Request/Response (establish connection)', 'RIC Subscription Request/Response (subscribe to measurements)', 'RIC Indication (measurement data from E2 Node)', 'RIC Control Request/Acknowledge (send control action)'],
    spec: 'O-RAN.WG3.E2AP',
  },
  {
    id: 'a1',
    name: 'A1',
    between: 'Non-RT RIC → Near-RT RIC',
    color: '#8b5cf6',
    protocol: 'A1-P REST/JSON / HTTPS',
    direction: 'south',
    plainEnglish: 'Policy interface from the Non-RT RIC down to the Near-RT RIC. The rApp creates A1 policies (e.g., "prefer handover to mmWave when SINR > 20dB") and the Near-RT RIC enforces them in real time.',
    keyMessages: ['A1 Policy Create (PUT /a1-p/policytypes/{id}/policies/{pid})', 'A1 Policy Query (GET policy status)', 'A1 Policy Delete', 'A1 Enrichment Information (push external context data)'],
    spec: 'O-RAN.WG2.A1AP',
  },
  {
    id: 'o1',
    name: 'O1',
    between: 'SMO ↔ All O-RAN NFs',
    color: '#34d399',
    protocol: 'NETCONF/YANG / SSH',
    direction: 'bidirectional',
    plainEnglish: 'The OAM (Operations, Administration, Maintenance) interface. SMO uses O1 to configure all O-RAN network functions (O-DU, O-CU, Near-RT RIC) and receive fault and performance management data.',
    keyMessages: ['NETCONF get-config/edit-config (configuration management)', 'NETCONF notifications (alarms/faults)', 'PM file upload (performance counters)', 'Software management (upgrade/activate)'],
    spec: 'O-RAN.WG10.OAM-ARCH',
  },
  {
    id: 'o2',
    name: 'O2',
    between: 'SMO ↔ O-Cloud',
    color: '#22d3ee',
    protocol: 'REST/JSON / HTTPS',
    direction: 'bidirectional',
    plainEnglish: 'The cloud infrastructure management interface. SMO uses O2 to onboard and instantiate VNFs/CNFs on the O-Cloud, manage compute/storage/network resources, and monitor the infrastructure.',
    keyMessages: ['O2dms: DMS (Deployment Management Service) for NF lifecycle', 'O2ims: IMS (Infrastructure Management Service) for resource management', 'NF instantiate/terminate/scale', 'Infrastructure resource query'],
    spec: 'O-RAN.WG6.O2-GA&P',
  },
  {
    id: 'open-fronthaul',
    name: 'Open Fronthaul (7.2x)',
    between: 'O-DU ↔ O-RU',
    color: '#f59e0b',
    protocol: 'eCPRI / Ethernet (IEEE 802.1CM)',
    direction: 'bidirectional',
    plainEnglish: 'The open radio interface between O-DU and O-RU using the 7.2x functional split. Carries three planes: C-plane (scheduling commands), U-plane (IQ samples), S-plane (synchronisation timing).',
    keyMessages: ['C-plane: Section Type 0/1 (DL/UL scheduling)', 'U-plane: IQ sample transport (eCPRI message type 0)', 'S-plane: PTP/SyncE timing synchronisation', 'M-plane: NETCONF management of O-RU'],
    spec: 'O-RAN.WG4.CUS.0-v13',
  },
  {
    id: 'f1',
    name: 'F1',
    between: 'O-CU ↔ O-DU',
    color: '#818cf8',
    protocol: 'F1AP / SCTP / IP (F1-C) + GTP-U / UDP / IP (F1-U)',
    direction: 'bidirectional',
    plainEnglish: '3GPP-defined interface between the centralised unit and distributed unit. F1-C carries control plane signalling (RRC, UE context management). F1-U carries user plane data (PDCP PDUs).',
    keyMessages: ['F1 Setup Request/Response', 'UE Context Setup/Release', 'DL/UL RRC Message Transfer', 'F1-U: GTP-U data tunnel'],
    spec: '3GPP TS 38.470-38.473',
  },
]

export const ORAN_LAYERS = [
  { id: 'smo',   label: 'SMO / Non-RT RIC', color: '#8b5cf6', y: 0 },
  { id: 'ric',   label: 'Near-RT RIC',      color: '#a78bfa', y: 1 },
  { id: 'ran',   label: 'O-CU / O-DU',      color: '#60a5fa', y: 2 },
  { id: 'cloud', label: 'O-Cloud',           color: '#22d3ee', y: 3 },
]

export interface OranSpec {
  id: string;          // e.g. 'E2AP'
  fullName: string;
  description: string;
}

export interface OranWorkingGroup {
  id: string;          // 'wg1' through 'wg11'
  number: number;
  name: string;
  color: string;       // hex
  focus: string;       // one-line focus area
  scope: string;       // 2-3 sentence detailed scope
  keyInterfaces: string[];
  keySpecs: OranSpec[];
  useCases: string[];
  deliverables: string[];
}

export const ORAN_WORKING_GROUPS: OranWorkingGroup[] = [

  {
    id: 'wg1', number: 1, name: 'Use Cases and Overall Architecture', color: '#8b5cf6',
    focus: 'O-RAN architecture, use case definitions, and cross-WG coordination',
    scope: 'WG1 has overall responsibility for the O-RAN Architecture and Use Cases. It maintains the master architecture document (O-RAN.WG1.OAD), identifies requirements for all other WGs, and ensures consistency across specifications. It also owns the O-RAN OAM Architecture which defines how NETCONF sessions are used across the full O-RAN stack.',
    keyInterfaces: ['Architecture reference points', 'OAM integration', 'Cross-WG coordination'],
    keySpecs: [
      { id: 'OAD', fullName: 'O-RAN Architecture Description', description: 'Defines the overall O-RAN system architecture, functional elements, and reference points' },
      { id: 'Use-Cases', fullName: 'O-RAN Use Cases and Deployment Scenarios', description: 'Catalogue of operator use cases driving O-RAN requirements' },
      { id: 'Slicing', fullName: 'O-RAN Slicing Architecture', description: 'How network slicing is supported across the O-RAN architecture' },
    ],
    useCases: ['Network slicing', 'Traffic steering', 'Energy saving', 'Massive MIMO', 'QoE optimisation', 'Indoor deployment', 'UAV/drone support'],
    deliverables: ['Master architecture description (OAD)', 'Use case catalogue', 'Deployment scenario guides', 'Cross-WG architectural alignment'],
  },

  {
    id: 'wg2', number: 2, name: 'Non-RT RIC and A1 Interface', color: '#7c3aed',
    focus: 'Non-real-time RAN intelligence: rApps, A1 policy interface, AI/ML model management',
    scope: 'WG2 defines the Non-Real-Time RAN Intelligent Controller (Non-RT RIC) and the A1 interface between the Non-RT RIC and the Near-RT RIC. It standardises policy types (A1-P), enrichment information (A1-EI), and the ML model management workflow (A1-ML). The Non-RT RIC operates on timescales greater than 1 second, enabling AI/ML-driven long-term optimisation without real-time constraints.',
    keyInterfaces: ['A1 (Non-RT RIC → Near-RT RIC)', 'R1 (rApps → Non-RT RIC)'],
    keySpecs: [
      { id: 'A1AP', fullName: 'A1 Application Protocol', description: 'REST/JSON API for A1 policy creation, query, delete, and enrichment information delivery' },
      { id: 'A1-TD', fullName: 'A1 Interface: Transport and Protocol', description: 'HTTPS transport, authentication, and data format for A1 messages' },
      { id: 'Non-RT-RIC-ARCH', fullName: 'Non-RT RIC Architecture', description: 'Internal architecture of the Non-RT RIC including rApp framework and R1 interface' },
      { id: 'A1-EI', fullName: 'Enrichment Information', description: 'Non-network data (weather, event schedules, maps) delivered to Near-RT RIC via A1' },
    ],
    useCases: [
      'Traffic steering policy (load balance directive to Near-RT RIC)',
      'QoE optimisation (video streaming quality policy)',
      '3D-MIMO configuration (beamforming policy)',
      'Energy saving policy (cell sleep schedules)',
      'ML model training on historical PM data',
      'Enrichment information delivery (location, context)',
    ],
    deliverables: ['A1 interface spec (A1AP)', 'Non-RT RIC internal architecture', 'rApp framework (R1 interface)', 'A1 policy type definitions', 'ML model management workflow'],
  },

  {
    id: 'wg3', number: 3, name: 'Near-RT RIC and E2 Interface', color: '#a78bfa',
    focus: 'Near-real-time RAN intelligence: xApps, E2 interface, E2 Service Models',
    scope: 'WG3 defines the Near-RT RIC and all aspects of the E2 interface that connects it to E2 Nodes (O-CU-CP, O-CU-UP, O-DU, and O-eNB). The Near-RT RIC operates at 10ms-1s timescale. WG3 specifies E2AP (the E2 application protocol), E2 General Aspects & Principles (E2GAP), and multiple E2 Service Models (E2SM) that define what data can be collected and what can be controlled. The E2AP provides four combinable services: Report, Insert, Control, and Policy.',
    keyInterfaces: ['E2 (Near-RT RIC ↔ E2 Node)', 'Internal xApp APIs'],
    keySpecs: [
      { id: 'E2AP', fullName: 'E2 Application Protocol', description: 'SCTP-based protocol between Near-RT RIC and E2 nodes. Defines Setup, Subscription, Indication, Control, and Service Update procedures' },
      { id: 'E2GAP', fullName: 'E2 General Aspects and Principles', description: 'Stage 2 description of the E2 interface — functional requirements and architecture' },
      { id: 'E2SM-KPM', fullName: 'E2 Service Model: Key Performance Metrics', description: 'Standardised RAN performance metric reporting: PRB utilisation, throughput, CQI, RSRP, SINR, handover counters' },
      { id: 'E2SM-RC', fullName: 'E2 Service Model: RAN Control', description: 'Real-time RAN control: handover trigger, resource allocation, beam management, carrier aggregation, DRX control' },
      { id: 'E2SM-NI', fullName: 'E2 Service Model: Network Interfaces', description: 'Forwarding of X2/Xn/F1 interface messages to Near-RT RIC for monitoring' },
      { id: 'E2SM-CCC', fullName: 'E2 Service Model: Cell Configuration & Control', description: 'Cell-level configuration changes: cell sleep/wake, carrier on/off, power control' },
      { id: 'RICARCH', fullName: 'Near-RT RIC Architecture', description: 'Internal RIC architecture: xApp framework, R-NIB, UE-NIB, conflict management, A1 termination' },
    ],
    useCases: ['Traffic steering (UE handover)', 'Load balancing (PRB management)', 'Anomaly detection', 'QoS enforcement', 'Energy saving (cell sleep via E2SM-CCC)', 'Mobility robustness optimisation'],
    deliverables: ['E2AP specification', 'E2 Service Models (KPM RC NI CCC)', 'Near-RT RIC architecture', 'xApp lifecycle management', 'R-NIB and UE-NIB data models'],
  },

  {
    id: 'wg4', number: 4, name: 'Open Fronthaul Interfaces', color: '#f59e0b',
    focus: 'Open fronthaul: eCPRI 7.2x split, C/U/S/M-plane between O-DU and O-RU',
    scope: 'WG4 delivers open fronthaul interface specifications enabling multi-vendor O-DU and O-RU interoperability using the 7.2x functional split. The 7.2x split places high-PHY (HARQ, coding, precoding) in the O-DU and low-PHY (FFT/IFFT, beamforming, PRACH extraction) in the O-RU. WG4 defines four interface planes: C-plane (scheduling commands), U-plane (IQ sample transport via eCPRI), S-plane (timing synchronisation: PTP/SyncE), and M-plane (O-RU management via NETCONF/YANG).',
    keyInterfaces: ['Open Fronthaul C-plane', 'Open Fronthaul U-plane (eCPRI)', 'Open Fronthaul S-plane (PTP/SyncE)', 'Open Fronthaul M-plane (NETCONF)'],
    keySpecs: [
      { id: 'CUS', fullName: 'Control, User, and Synchronization Plane Specification', description: 'C-plane Section Types 0-8, U-plane eCPRI message type 0, S-plane timing classes (Class A/B)' },
      { id: 'MP', fullName: 'Management Plane Specification', description: 'NETCONF/YANG based O-RU configuration and management via M-plane' },
      { id: 'IOT', fullName: 'Interoperability Testing', description: 'Multi-vendor interoperability test cases for O-DU/O-RU pairs' },
    ],
    useCases: ['Multi-vendor O-DU/O-RU deployment', 'Massive MIMO beamforming control', 'Split RAN deployment', 'Timing-sensitive NR operations'],
    deliverables: ['CUS plane spec (eCPRI over Ethernet)', 'M-plane YANG models', 'IOT specification', 'Timing requirement profiles (Class A: ±100ns, Class B: ±65ns)'],
  },

  {
    id: 'wg5', number: 5, name: 'Open F1/W1/E1/X2/Xn Interfaces', color: '#60a5fa',
    focus: 'Multi-vendor profile specs for 3GPP higher-layer interfaces',
    scope: 'WG5 takes 3GPP-defined interfaces (F1-AP, E1-AP, W1-AP, X2-AP, Xn-AP) and creates O-RAN-specific interoperability profiles that enable multi-vendor deployments. These profiles add O-RAN-specific information elements, clarify ambiguities in 3GPP specs, and define conformance test requirements. WG5 is critical for ensuring that O-CU from vendor A can work with O-DU from vendor B.',
    keyInterfaces: ['F1-C/F1-U (O-CU ↔ O-DU)', 'E1 (O-CU-CP ↔ O-CU-UP)', 'W1 (O-CU ↔ O-RU, integrated access)', 'X2/Xn (inter-node)'],
    keySpecs: [
      { id: 'F1GAP', fullName: 'F1 Interface General Aspects', description: 'O-RAN extensions to 3GPP TS 38.470 F1 interface for multi-vendor O-CU/O-DU' },
      { id: 'E1GAP', fullName: 'E1 Interface General Aspects', description: 'O-RAN profile for E1 between O-CU-CP and O-CU-UP' },
    ],
    useCases: ['Multi-vendor O-CU/O-DU pairing', 'Disaggregated RAN deployment', 'X2/Xn handover between vendors'],
    deliverables: ['F1-AP O-RAN profile', 'E1-AP O-RAN profile', 'X2/Xn O-RAN profiles', 'Multi-vendor IOT specs'],
  },

  {
    id: 'wg6', number: 6, name: 'Cloudification and Orchestration', color: '#34d399',
    focus: 'O-Cloud infrastructure, O2 interface, VNF/CNF lifecycle management',
    scope: 'WG6 defines the O-Cloud — cloud-native infrastructure for hosting O-RAN network functions — and the O2 interface connecting the SMO to the O-Cloud. O2 has two sub-services: O2dms (Deployment Management Service) for NF lifecycle operations (instantiate, terminate, scale, heal) and O2ims (Infrastructure Management Service) for physical/virtual resource management. WG6 also specifies how hardware accelerators (FPGA, GPU, ASIC) are integrated for high-PHY processing.',
    keyInterfaces: ['O2 (SMO ↔ O-Cloud)', 'O2dms', 'O2ims'],
    keySpecs: [
      { id: 'O2-GA&P', fullName: 'O2 General Aspects and Principles', description: 'O2 interface architecture, O2dms and O2ims sub-services' },
      { id: 'CLOUD', fullName: 'O-Cloud Architecture', description: 'Cloud-native deployment architecture for O-RAN NFs using containers/VMs' },
      { id: 'Accel', fullName: 'Hardware Acceleration', description: 'Integration of FPGAs, GPUs, and ASICs for compute-intensive RAN functions' },
    ],
    useCases: ['Cloud-native RAN deployment', 'Auto-scaling based on traffic load', 'NF lifecycle management', 'Hardware-accelerated PHY processing'],
    deliverables: ['O2 interface specification', 'O-Cloud architecture document', 'Hardware acceleration profiles', 'CNF onboarding specifications'],
  },

  {
    id: 'wg7', number: 7, name: 'White-Box Hardware', color: '#fb923c',
    focus: 'Open reference hardware designs for O-RU and O-DU',
    scope: 'WG7 specifies complete reference hardware designs for white-box (open hardware) base stations, aiming to decouple hardware from software and reduce 5G deployment costs. This includes hardware reference designs for O-RU (radio units) and O-DU (distributed units) that any vendor can implement, creating a commodity hardware ecosystem similar to white-box servers in data centres.',
    keyInterfaces: ['Hardware reference architecture', 'Component specifications'],
    keySpecs: [
      { id: 'HRD', fullName: 'Hardware Reference Design', description: 'Complete hardware specifications for open white-box O-DU and O-RU implementations' },
    ],
    useCases: ['Low-cost rural deployments', 'Open hardware ecosystem', 'Vendor-neutral RAN hardware'],
    deliverables: ['O-DU hardware reference design', 'O-RU hardware reference design', 'Component verification test cases'],
  },

  {
    id: 'wg8', number: 8, name: 'Stack Reference Design', color: '#2dd4bf',
    focus: 'Software architecture reference for O-CU and O-DU NR protocol stacks',
    scope: 'WG8 develops software reference architecture for O-CU (O-CU-CP and O-CU-UP) and O-DU NR protocol stack implementations. This includes defining software functional blocks, APIs between protocol layers, deployment scenarios, and performance requirements. WG8 bridges the gap between 3GPP protocol specs and actual software implementation, providing guidance for vendors building O-RAN-compliant RAN software.',
    keyInterfaces: ['O-CU-CP internal APIs', 'O-CU-UP internal APIs', 'O-DU protocol layer APIs'],
    keySpecs: [
      { id: 'SRD', fullName: 'Stack Reference Design', description: 'Software architecture for O-CU-CP, O-CU-UP, and O-DU NR protocol stack implementations' },
    ],
    useCases: ['Open-source RAN software (OpenAirInterface, srsRAN)', 'Multi-vendor software stacks', 'Protocol layer decoupling'],
    deliverables: ['O-CU reference software architecture', 'O-DU reference software architecture', 'NR protocol stack requirements'],
  },

  {
    id: 'wg9', number: 9, name: 'Open X-Haul Transport', color: '#818cf8',
    focus: 'Transport infrastructure for fronthaul, midhaul, and backhaul',
    scope: 'WG9 addresses the transport domain between O-RAN nodes — covering fronthaul (O-DU↔O-RU), midhaul (O-CU↔O-DU), and backhaul (O-CU↔Core). It specifies transport equipment, physical media options (fibre, microwave, PON, WDM, DOCSIS), and control/management protocols. WG9 defines the time synchronisation requirements for fronthaul transport and how IEEE 1588v2/PTP profiles are applied.',
    keyInterfaces: ['Fronthaul transport (eCPRI/Ethernet)', 'Midhaul (IP/MPLS/SRv6)', 'Backhaul (IP/MPLS)'],
    keySpecs: [
      { id: 'Xhaul', fullName: 'X-Haul Transport', description: 'Transport requirements, architecture, and protocols for fronthaul/midhaul/backhaul' },
      { id: 'Sync', fullName: 'Synchronisation Architecture', description: 'Timing requirements and PTP profiles for O-RAN fronthaul transport (Class A/B/C)' },
    ],
    useCases: ['Fibre fronthaul deployment', 'Microwave backhaul', 'PON-based fronthaul', 'Time-sensitive networking for NR'],
    deliverables: ['X-haul requirements', 'Physical medium specifications', 'Timing/synchronisation profiles', 'Transport control protocols'],
  },

  {
    id: 'wg10', number: 10, name: 'OAM and O1 Interface', color: '#22d3ee',
    focus: 'Operations, Administration & Maintenance — O1 NETCONF/YANG interface',
    scope: 'WG10 defines the O1 interface used by the SMO to manage all O-RAN network functions (O-DU, O-CU, Near-RT RIC, O-RU) via NETCONF/YANG. O1 covers FCAPS: Fault management (alarm notifications), Configuration management (edit-config, get-config), Accounting (PM file upload), Performance management (PM data collection, bulk data reporting), and Security (certificate management). WG10 also defines the PM data model for all O-RAN PM counters.',
    keyInterfaces: ['O1 (SMO ↔ All O-RAN NFs)'],
    keySpecs: [
      { id: 'OAM-ARCH', fullName: 'OAM Architecture', description: 'Overall OAM architecture for O-RAN including FCAPS functions and O1 transport' },
      { id: 'O1', fullName: 'O1 Interface', description: 'NETCONF/YANG specification for SMO-to-NF management including config, fault, performance' },
      { id: 'PM-NF', fullName: 'Performance Management for O-RAN NFs', description: 'Standardised PM counter definitions, measurement types, and reporting formats' },
    ],
    useCases: ['Multi-vendor NF management', 'Automated configuration', 'Fault isolation and alarm management', 'Performance data collection for analytics'],
    deliverables: ['O1 interface spec', 'YANG models for all O-RAN NFs', 'PM counter definitions', 'Alarm/fault notification framework', 'Software management (upgrade/activate)'],
  },

  {
    id: 'wg11', number: 11, name: 'Security', color: '#ec4899',
    focus: 'Security architecture, threat analysis, and security requirements for O-RAN',
    scope: 'WG11 addresses security across the entire O-RAN ecosystem. This includes security threat modelling for each interface (E2, A1, O1, O2, Open Fronthaul), mutual authentication between NFs, certificate management, transport security (TLS/IPsec), and security guidelines for xApp/rApp onboarding. WG11 published security threat analyses noting that the open interfaces of O-RAN introduce new attack surfaces compared to traditional vendor-locked RAN.',
    keyInterfaces: ['Security across all O-RAN interfaces', 'xApp/rApp authentication', 'Certificate management'],
    keySpecs: [
      { id: 'Security-Threat', fullName: 'Security Threat Modelling', description: 'Analysis of security threats introduced by open O-RAN interfaces and recommended mitigations' },
      { id: 'Security-Req', fullName: 'Security Requirements', description: 'Security requirements for all O-RAN NFs and interfaces' },
      { id: 'Security-Protocols', fullName: 'Security Protocols', description: 'TLS 1.3 for SBI, IPsec for some interfaces, certificate lifecycle management' },
    ],
    useCases: ['Secure xApp onboarding and sandboxing', 'NF mutual authentication', 'Interface encryption', 'Anomaly detection for security'],
    deliverables: ['Security threat analysis reports', 'Security requirements per WG', 'Certificate management framework', 'xApp security guidelines'],
  },

]

export const WG_BY_ID: Record<string, OranWorkingGroup> = Object.fromEntries(
  ORAN_WORKING_GROUPS.map(wg => [wg.id, wg])
)

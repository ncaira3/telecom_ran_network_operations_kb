export interface E2Service {
  id: string;
  name: string;
  description: string;
  direction: string;
  triggeredBy: string;
  example: string;
}

export interface E2SmStyle {
  style: number;
  name: string;
  description: string;
  example: string;
}

export interface E2ServiceModel {
  id: string;
  shortName: string;
  fullName: string;
  spec: string;
  color: string;
  purpose: string;
  plainEnglish: string;
  supportedServices: string[];
  reportStyles?: E2SmStyle[];
  controlStyles?: E2SmStyle[];
  keyMetrics?: { name: string; description: string; unit: string }[];
  controlActions?: { action: string; description: string; ie: string }[];
  example: string;
}

export const E2_SERVICES: E2Service[] = [
  {
    id: 'report',
    name: 'E2 Report',
    description: 'Periodic or event-triggered measurement reporting from E2 Node to Near-RT RIC. xApp subscribes specifying what metrics to collect, at what granularity, and what trigger condition (periodic or event-based). E2 Node uses RIC Indication messages to stream the data.',
    direction: 'E2 Node → Near-RT RIC',
    triggeredBy: 'RIC Subscription Request (from xApp)',
    example: 'xApp subscribes to DL PRB utilisation per cell every 1000ms. O-DU streams measurements in RIC Indication messages. xApp detects PRB > 80% and decides to steer traffic.',
  },
  {
    id: 'insert',
    name: 'E2 Insert',
    description: 'E2 Node notifies Near-RT RIC about specific RAN events (e.g., a UE measurement report that could trigger a handover). The E2 Node pauses the RAN procedure, waiting for xApp instructions, for a configurable wait timer period.',
    direction: 'E2 Node → Near-RT RIC (pause point)',
    triggeredBy: 'Pre-configured event in E2 Node (A3 measurement threshold)',
    example: 'O-CU detects UE A3 handover event. Instead of executing HO immediately, it sends RIC Indication (Insert) to Near-RT RIC and waits up to 100ms for xApp to respond with modified HO parameters or to deny the HO.',
  },
  {
    id: 'control',
    name: 'E2 Control',
    description: 'Near-RT RIC initiates a direct control action on the E2 Node — either proactively (xApp decides) or in response to an Insert indication. Uses RIC Control Request → RIC Control Acknowledge. The most powerful E2AP service: can trigger handover, modify bearers, change scheduler parameters.',
    direction: 'Near-RT RIC → E2 Node',
    triggeredBy: 'xApp decision (proactive) or Insert message (reactive)',
    example: 'Traffic steering xApp determines UE should handover to less loaded cell. Sends RIC Control Request to O-CU specifying UE-ID and target cell. O-CU executes HO and acknowledges.',
  },
  {
    id: 'policy',
    name: 'E2 Policy',
    description: 'Near-RT RIC installs an autonomous policy in the E2 Node. The E2 Node follows this policy independently without per-event interaction with the RIC, reducing latency for high-frequency decisions. Policy includes event trigger and action definition.',
    direction: 'Near-RT RIC → E2 Node (persistent)',
    triggeredBy: 'RIC Subscription with policy action',
    example: 'Near-RT RIC installs policy: if UE SINR drops below -3 dB, trigger measurement report AND reduce MCS by one step autonomously. E2 Node executes this without roundtrip to RIC, achieving <10ms response.',
  },
]

export const E2_SERVICE_MODELS: E2ServiceModel[] = [
  {
    id: 'e2sm-kpm',
    shortName: 'E2SM-KPM',
    fullName: 'E2 Service Model: Key Performance Metrics',
    spec: 'O-RAN.WG3.E2SM-KPM-R003-v03.00',
    color: '#34d399',
    purpose: 'Collect RAN performance measurements (KPIs) from E2 Nodes for monitoring and analytics',
    plainEnglish: 'The KPM service model is the eyes of the Near-RT RIC — it lets xApps subscribe to any RAN measurement metric (PRB utilisation, CQI, throughput, handover counters) from any cell or UE, at a configurable granularity. Think of it as a real-time metrics stream (like Prometheus) but for the RAN.',
    supportedServices: ['Report (periodic or event-triggered)'],
    reportStyles: [
      { style: 1, name: 'E2 Node Measurement', description: 'Cell-level aggregate measurements. Most common style. Returns per-cell KPM containers with PM counters aggregated over the measurement period.', example: 'DL PRB utilisation 72%, Active UE count 34, DL throughput 450 Mbps per cell, CQI mean 9.3' },
      { style: 2, name: 'E2 Node Measurement for a Single UE', description: 'UE-specific measurements for a targeted UE. Near-RT RIC specifies a UE-ID and gets per-UE KPMs.', example: 'UE 0x1234: DL throughput 8.3 Mbps, CQI 11, RSRP -83 dBm, RSRQ -9 dB' },
      { style: 3, name: 'Condition-Based, UE-level E2 Node Measurement', description: 'Measurements for UEs meeting specified conditions (e.g., RSRP below threshold). Only matching UEs are reported.', example: 'All UEs with RSRP < -100 dBm: list of UE-IDs + measurements' },
      { style: 4, name: 'Common Condition-Based, UE-level Measurement', description: 'Like Style 3 but with common trigger conditions applied to a group.', example: 'UEs in cell A with CQI < 5: report SINR and RSRP' },
      { style: 5, name: 'E2 Node Measurement for Multiple UEs', description: 'Measurements for a specified list of UEs simultaneously.', example: 'Metrics for UE list [0x1234, 0x5678, 0xABCD] in one report' },
    ],
    keyMetrics: [
      { name: 'DRB.UEThpDl', description: 'DL throughput per UE (PDCP SDU bits / time)', unit: 'kbps' },
      { name: 'DRB.UEThpUl', description: 'UL throughput per UE', unit: 'kbps' },
      { name: 'RRU.PrbTotDl', description: 'Total DL PRBs used — primary capacity KPI', unit: 'count / percentage' },
      { name: 'RRU.PrbTotUl', description: 'Total UL PRBs used', unit: 'count / percentage' },
      { name: 'L1M.RS-SINR.Avg', description: 'Average DL SINR — signal quality indicator', unit: 'dB (×10 integer)' },
      { name: 'PDCP.ULDelay', description: 'UL PDCP delay — QoS/latency indicator', unit: 'milliseconds' },
      { name: 'HO.ExeSucc', description: 'Handover execution success count', unit: 'count' },
      { name: 'RRC.ConnMean', description: 'Mean number of RRC connected UEs', unit: 'count' },
      { name: 'CARR.AggrNofMrcc', description: 'Carrier aggregation activation count', unit: 'count' },
    ],
    example: 'Traffic steering xApp subscribes to Style 1 report for all cells, period 1000ms, requesting RRU.PrbTotDl and L1M.RS-SINR.Avg. When it sees Cell-A PRB > 80% and Cell-B PRB < 30%, it sends E2SM-RC control to handover 5 UEs from Cell-A to Cell-B.',
  },

  {
    id: 'e2sm-rc',
    shortName: 'E2SM-RC',
    fullName: 'E2 Service Model: RAN Control',
    spec: 'O-RAN.WG3.E2SM-RC-R003-v04.00',
    color: '#a78bfa',
    purpose: 'Real-time control of RAN functions — handover, resource allocation, beam management, bearer configuration',
    plainEnglish: 'E2SM-RC is the hands of the Near-RT RIC. While E2SM-KPM watches the RAN, E2SM-RC acts on it. An xApp can trigger individual handovers, change MCS, reconfigure bearers, control carrier aggregation, and manage beams — all in near-real-time (10ms-1s) from the Near-RT RIC.',
    supportedServices: ['Report (events)', 'Insert (pause RAN for xApp input)', 'Control (direct action)', 'Policy (autonomous rule)'],
    controlStyles: [
      { style: 1, name: 'Radio Bearer Control', description: 'Modify QoS parameters for data radio bearers of specific UEs. Change PDCP duplication, split bearer, admission control.', example: 'Increase GBR for UE 0x1234 voice bearer from 12.2kbps to 23.85kbps. Enable PDCP duplication for URLLC bearer.' },
      { style: 2, name: 'Radio Resource Allocation Control', description: 'Control resource allocation parameters: DRX configuration, semi-persistent scheduling, PRB allocation per slice/cell.', example: 'Configure DRX: short cycle 20ms, long cycle 160ms for power-saving UEs. Allocate max 40% PRBs to slice ID 2.' },
      { style: 3, name: 'Connected Mode Mobility Control', description: 'Trigger handovers for RRC-CONNECTED UEs. Specify source cell, target cell, and optionally target frequency. Most commonly used control.', example: 'Trigger HO for UE 0x5678: source Cell-A (PCI 12) → target Cell-B (PCI 45). Conditional HO: move to Cell-C if RSRP > -85dBm.' },
      { style: 4, name: 'Radio Access Control', description: 'Control random access backoff, cell barring flags, and connection establishment limits.', example: 'Set Access Class Barring: voice calls barred for 50% of UEs for 30 seconds during congestion.' },
      { style: 5, name: 'Dual Connectivity (DC) Control', description: 'Manage EN-DC/NR-DC: add/modify/release secondary node, SCG bearer configuration.', example: 'Add SgNB (NR secondary node) for UE 0xABCD: configure SCG bearer on band n78.' },
      { style: 6, name: 'Carrier Aggregation Control', description: 'Add/modify/release component carriers for UEs. Activate/deactivate SCells.', example: 'Add SCell Band 3 20MHz for UE 0x1234 (PCC: Band 78). Deactivate SCC for power saving.' },
    ],
    controlActions: [
      { action: 'Handover Trigger', description: 'Force handover of a specific UE to a target cell immediately', ie: 'TargetCellID, UE-ID, HOType' },
      { action: 'Conditional Handover', description: 'Configure conditional HO: execute when target cell RSRP exceeds threshold', ie: 'CandidateCellList, ConditionCriteria' },
      { action: 'DRX Configuration', description: 'Modify DRX parameters for power saving or latency', ie: 'DRX-Config, CycleLength, OnDuration' },
      { action: 'PRB Limit per Slice', description: 'Set maximum PRB share for a network slice', ie: 'SNSSAI, MaxPRB-percentage' },
      { action: 'MCS Offset', description: 'Apply MCS offset for a UE (increase/decrease data rate)', ie: 'UE-ID, MCS-offset-value' },
      { action: 'SCell Add/Remove', description: 'Carrier aggregation secondary cell management', ie: 'SCell-List, DedicatedConfig' },
    ],
    example: 'Handover optimisation xApp: subscribes to E2SM-KPM Style 2 for UE-level RSRP. When UE RSRP on serving cell drops below -100 dBm while neighbour RSRP > -90 dBm, sends E2SM-RC Control Style 3 to trigger handover. Reduces drop rate by preventing too-late HOs.',
  },

  {
    id: 'e2sm-ni',
    shortName: 'E2SM-NI',
    fullName: 'E2 Service Model: Network Interfaces',
    spec: 'O-RAN.WG3.E2SM-NI-R002-v02.00',
    color: '#60a5fa',
    purpose: 'Forward 3GPP interface messages (X2, Xn, F1) to the Near-RT RIC for monitoring and analysis',
    plainEnglish: 'E2SM-NI is like a packet tap on the 3GPP interfaces inside the RAN. The E2 Node captures messages flowing on X2, Xn, or F1 and forwards copies to the Near-RT RIC via E2. This enables xApps to monitor inter-node signalling without being in the protocol path.',
    supportedServices: ['Report'],
    example: 'Monitoring xApp receives all X2 HO Request messages from O-CU via E2SM-NI. Analyses HO patterns over time, detects ping-pong pairs, and informs traffic steering xApp to adjust A3 parameters.',
    controlActions: [],
  },

  {
    id: 'e2sm-ccc',
    shortName: 'E2SM-CCC',
    fullName: 'E2 Service Model: Cell Configuration and Control',
    spec: 'O-RAN.WG3.E2SM-CCC-R003-v01.00',
    color: '#f59e0b',
    purpose: 'Cell-level configuration changes — carrier on/off, cell sleep/wake, power control',
    plainEnglish: 'E2SM-CCC is the energy management interface. It lets the Near-RT RIC switch entire carriers on or off, put cells to sleep during low traffic, and adjust cell-level transmit power. Critical for energy saving use cases where cells are dynamically shut down during off-peak hours.',
    supportedServices: ['Control'],
    controlStyles: [
      { style: 1, name: 'Cell Configuration', description: 'Modify cell-level parameters: carrier on/off, sleep mode activation, cell power', example: 'Switch off Band 3 carrier on Cell-A: CARRIER_OFF. O-DU stops SSB, UEs HO to neighbour.' },
    ],
    controlActions: [
      { action: 'CARRIER_ON', description: 'Activate a carrier — resume SSB transmission and accept UE connections', ie: 'CellID, CarrierFrequency' },
      { action: 'CARRIER_OFF', description: 'Deactivate a carrier — stop SSB, existing UEs must HO or get released', ie: 'CellID, CarrierFrequency, GracefulTimeout' },
      { action: 'TX_POWER_CONTROL', description: 'Adjust cell downlink transmit power', ie: 'CellID, TxPowerOffset_dB' },
    ],
    example: 'Energy saving rApp via Near-RT RIC: during 02:00-05:00 with PRB utilisation < 5%, sends E2SM-CCC control CARRIER_OFF to Band 3 high-capacity carrier. O-DU migrates 2 connected UEs to coverage carrier. Reduces site power consumption by 40%. At 06:00 or if coverage carrier PRB > 60%, re-activates via CARRIER_ON.',
  },
]

export const E2_SCTP_PORT = 36421
export const E2_TIMESCALE = '10 ms – 1 second'
export const E2_SPEC = 'O-RAN.WG3.E2AP-R003-v03.00'

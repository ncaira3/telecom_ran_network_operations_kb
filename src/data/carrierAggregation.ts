import { CallFlow } from '../types';

export const carrierAggregationFlow: CallFlow = {
  id: 'carrier-aggregation',
  name: 'NR Carrier Aggregation (SCell Addition)',
  description: 'gNB adds a Secondary Cell (SCell) to an RRC_CONNECTED UE to increase downlink/uplink throughput via carrier aggregation. UE gets additional spectrum on a different component carrier while the PCell remains the anchor.',
  ref: 'TS 38.331 §5.3.5.5, TS 38.321 §5.15',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'CA-capable UE',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE supporting carrier aggregation with multiple component carriers.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: 'Scheduler + RRC',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'gNB deciding to add SCell based on load, UE capability, and channel conditions.'
    }
  ],
  phases: [
    {
      id: 'decision',
      label: 'CA Decision',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'config',
      label: 'SCell Config',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 3,
      endStep: 5
    },
    {
      id: 'activation',
      label: 'SCell Activation',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 6,
      endStep: 7
    },
    {
      id: 'data',
      label: 'Aggregated Data',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 8,
      endStep: 8
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'gnb',
      to: 'gnb',
      label: 'Scheduler: CA trigger decision',
      interface: 'PDCCH',
      protocol: 'Internal',
      phase: 'decision',
      color: '#60a5fa',
      description: 'gNB scheduler monitors UE buffer status, throughput demand, and PCell loading to decide when to add an SCell for carrier aggregation. The decision is based on a combination of UE capability, channel quality, and per-carrier load conditions.',
      details: [
        'Trigger conditions: high DL buffer occupancy',
        'UE CA capability confirmed from RRC',
        'SCell selected based on load + RSRP measurements',
        'Intra-band or inter-band CA depending on UE capability'
      ],
      ref: 'TS 38.321'
    },
    {
      id: 'm2',
      step: 2,
      from: 'ue',
      to: 'gnb',
      label: 'Measurement Report (SCell candidate RSRP)',
      interface: 'PUSCH',
      protocol: 'RRC',
      phase: 'decision',
      color: '#f59e0b',
      description: 'UE reports channel quality on candidate SCell frequencies, confirming suitability for carrier aggregation. The measurement report provides RSRP and RSRQ values that allow the gNB to select the optimal SCell component carrier.',
      details: [
        'CSI-RS or SSB measurements on SCell candidate',
        'RSRP sufficient for SCell operation',
        'gNB confirms SCell selection'
      ],
      ref: 'TS 38.331'
    },
    {
      id: 'm3',
      step: 3,
      from: 'gnb',
      to: 'ue',
      label: 'RRC Reconfiguration (SCell add: cellIndex + config)',
      interface: 'PDSCH',
      protocol: 'RRC',
      phase: 'config',
      color: '#60a5fa',
      description: 'gNB configures the SCell by adding it to the UE SCellToAddModList with full radio configuration. The SCell is initially deactivated. The message carries all parameters needed for the UE to camp on the SCell once activated.',
      details: [
        'RRCReconfiguration: SCellToAddModList',
        'SCell parameters: ARFCN, PCI, SSB-ARFCN',
        'Serving cell config: DL BWP, UL BWP',
        'SCell initially deactivated (state: Dormant)',
        'PDCCH config for SCell scheduling'
      ],
      ref: 'TS 38.331 §5.3.5.5'
    },
    {
      id: 'm4',
      step: 4,
      from: 'ue',
      to: 'gnb',
      label: 'RRC Reconfiguration Complete',
      interface: 'PUSCH',
      protocol: 'RRC',
      phase: 'config',
      color: '#f59e0b',
      description: 'UE confirms SCell configuration has been stored. SCell is configured but not yet active for data. The UE is now ready to activate the SCell upon receipt of the MAC CE activation command.',
      details: [
        'RRCReconfigurationComplete',
        'SCell configured and ready for activation',
        'Awaiting MAC CE activation command'
      ],
      ref: 'TS 38.331'
    },
    {
      id: 'm5',
      step: 5,
      from: 'ue',
      to: 'gnb',
      label: 'SCell configured — awaiting activation',
      interface: 'PDCCH',
      protocol: 'Internal',
      phase: 'config',
      color: '#60a5fa',
      description: 'After RRC Reconfiguration Complete, UE monitors PDCCH for the Activation/Deactivation MAC CE command. SCell remains deactivated until the MAC CE arrives. During this waiting period the UE may perform CSI measurements if configured.',
      details: [
        'UE state: SCell configured but deactivated',
        'UE performs CSI measurements on SCell if configured',
        'Activation latency: typically <20ms after MAC CE'
      ],
      ref: 'TS 38.321 §5.15'
    },
    {
      id: 'm6',
      step: 6,
      from: 'gnb',
      to: 'ue',
      label: 'Activation/Deactivation MAC CE (activate SCell)',
      interface: 'PDSCH',
      protocol: 'MAC-CE',
      phase: 'activation',
      color: '#c084fc',
      description: 'gNB activates the SCell using a Downlink Activation/Deactivation MAC Control Element, identifying the SCell by its Serving Cell Index. The UE must complete activation within 24ms of receiving this MAC CE.',
      details: [
        'Activation/Deactivation MAC CE',
        'Serving Cell Index: SCell bitmap bit set to 1 (activate)',
        'UE: activates SCell in <24ms',
        'UE begins CSI measurement and UL timing on SCell'
      ],
      ref: 'TS 38.321 §5.15'
    },
    {
      id: 'm7',
      step: 7,
      from: 'ue',
      to: 'gnb',
      label: 'SCell Activation Confirmed (HARQ ACK + CSI)',
      interface: 'PUCCH/PUSCH',
      protocol: 'PHY',
      phase: 'activation',
      color: '#34d399',
      description: 'UE sends HARQ ACK for the MAC CE and begins reporting CSI (CQI/PMI/RI) for the SCell to enable DL scheduling. With CSI available the gNB can now schedule both downlink and uplink transmissions on the SCell component carrier.',
      details: [
        'HARQ ACK for activation MAC CE',
        'CSI-RS measurement active on SCell',
        'CQI/RI reported to gNB',
        'gNB can now schedule DL/UL on SCell'
      ],
      ref: 'TS 38.321'
    },
    {
      id: 'm8',
      step: 8,
      from: 'ue',
      to: 'gnb',
      label: 'Aggregated DL/UL on PCell + SCell',
      interface: 'Uu',
      protocol: 'NR-PDSCH',
      phase: 'data',
      color: '#f59e0b',
      description: 'UE receives and transmits data simultaneously on both PCell and SCell component carriers, achieving carrier aggregation throughput gains. The gNB scheduler distributes traffic across component carriers based on buffer status, channel quality, and QoS requirements.',
      details: [
        'DL aggregated throughput: PCell BW + SCell BW',
        'UL: independent PUSCH on each CC (if UL CA configured)',
        'PDCCH: scheduled independently per CC or cross-carrier scheduling',
        'Peak throughput: sum of both component carriers'
      ],
      ref: 'TS 38.321'
    }
  ]
};

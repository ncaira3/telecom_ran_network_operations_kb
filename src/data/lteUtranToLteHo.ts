import { CallFlow } from '../types';

export const lteUtranToLteHoFlow: CallFlow = {
  id: 'lte-utran-to-lte-ho',
  name: 'IRAT Handover: UTRAN to E-UTRAN (3G to LTE)',
  description: 'UE hands over from a 3G UMTS (UTRAN) cell to an LTE (E-UTRAN) cell. The SGSN transfers context to the MME, EPS bearers are established, and the UE attaches to LTE for higher throughput.',
  ref: 'TS 23.401 §5.5.2.1',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'Dual-mode 3G+4G',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Dual-mode UE moving from 3G UMTS coverage to LTE coverage.'
    },
    {
      id: 'rnc',
      label: 'RNC',
      sublabel: 'UTRAN Radio NC',
      color: '#94a3b8',
      bgColor: '#1e293b',
      description: '3G Radio Network Controller initiating the inter-RAT HO to LTE.'
    },
    {
      id: 'sgsn',
      label: 'SGSN',
      sublabel: '3G Core (GPRS)',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: '3G Serving GPRS Support Node transferring UE context to the target MME via S3.'
    },
    {
      id: 'mme',
      label: 'MME',
      sublabel: 'LTE Core',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Target LTE MME receiving 3G context and establishing EPS bearers.'
    },
    {
      id: 'enb',
      label: 'Target eNB',
      sublabel: 'E-UTRAN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Target LTE eNB receiving the UE after inter-RAT handover.'
    },
    {
      id: 'sgw',
      label: 'SGW',
      sublabel: 'LTE SGW',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'SGW establishing LTE GTP-U bearers and connecting to PGW/GGSN.'
    }
  ],
  phases: [
    {
      id: 'trigger',
      label: 'HO Trigger',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'prep',
      label: 'LTE Preparation',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 3,
      endStep: 7
    },
    {
      id: 'execution',
      label: 'HO Execution',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 8,
      endStep: 10
    },
    {
      id: 'completion',
      label: 'Path Switch',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 11,
      endStep: 14
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'ue',
      to: 'rnc',
      label: 'Measurement Report (E-UTRAN B1 event)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'trigger',
      color: '#f59e0b',
      description: 'UE reports strong LTE signal in a 3G-to-4G measurement report triggering inter-RAT handover. The B1 event fires when the E-UTRAN RSRP crosses the configured threshold.',
      details: [
        'Measurement Report: inter-RAT',
        'Event B1: E-UTRAN RSRP above threshold',
        'Target LTE EARFCN + PCI reported'
      ],
      ref: 'TS 25.331'
    },
    {
      id: 'm2',
      step: 2,
      from: 'rnc',
      to: 'sgsn',
      label: 'SRNS Relocation Required (to E-UTRAN)',
      interface: 'Iu',
      protocol: 'RANAP',
      phase: 'trigger',
      color: '#94a3b8',
      description: 'RNC triggers Serving RNS Relocation toward LTE, providing the target eNB ID for the handover. The transparent container carries RRC context for the target eNB.',
      details: [
        'Relocation Required (inter-RAT)',
        'Target ID: E-UTRAN (EARFCN + PCI)',
        'Source RNC transparent container'
      ],
      ref: 'TS 25.413 (RANAP)'
    },
    {
      id: 'm3',
      step: 3,
      from: 'sgsn',
      to: 'mme',
      label: 'Forward Relocation Request (S3 interface)',
      interface: 'S3',
      protocol: 'GTPv2-C',
      phase: 'prep',
      color: '#818cf8',
      description: 'SGSN sends UE context (MM + PDP context) to the target MME via the S3 interface for inter-RAT handover. QoS parameters are mapped from 3G PDP contexts to EPS bearer contexts.',
      details: [
        'IMSI',
        'UE MM Context (3G security -> mapped to EPS)',
        'PDP Context -> EPS bearer context mapping (QCI ARP GBR)',
        'SGSN TEID'
      ],
      ref: 'TS 29.274 (S3)'
    },
    {
      id: 'm4',
      step: 4,
      from: 'mme',
      to: 'sgw',
      label: 'Create Session Request (LTE bearer)',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'prep',
      color: '#fb923c',
      description: 'MME establishes LTE EPS bearers by requesting a session from SGW using the context transferred from SGSN. Bearer QoS values are derived from the mapped 3G PDP context.',
      details: [
        'Create Session Request',
        'IMSI',
        'APN (from PDP context)',
        'Bearer QoS (mapped from 3G QoS)',
        'MME TEID'
      ],
      ref: 'TS 29.274'
    },
    {
      id: 'm5',
      step: 5,
      from: 'sgw',
      to: 'mme',
      label: 'Create Session Response (SGW TEID)',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'prep',
      color: '#2dd4bf',
      description: 'SGW allocates GTP-U tunnels and returns endpoints to the MME. The SGW is now connected to the PGW/GGSN and ready to forward user plane traffic.',
      details: [
        'SGW DL TEID for eNB',
        'LTE bearer ready',
        'PGW/GGSN connected'
      ],
      ref: 'TS 29.274'
    },
    {
      id: 'm6',
      step: 6,
      from: 'mme',
      to: 'enb',
      label: 'Handover Request (LTE)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'prep',
      color: '#60a5fa',
      description: 'MME prepares the target eNB with UE security and bearer context for the incoming 3G UE. The source RNC transparent container is forwarded for radio configuration continuity.',
      details: [
        'HO Request: UE security capabilities',
        'E-RAB list (mapped from PDP)',
        'SGW TEID for UL data',
        'Source RNC transparent container'
      ],
      ref: 'TS 36.413'
    },
    {
      id: 'm7',
      step: 7,
      from: 'enb',
      to: 'mme',
      label: 'Handover Request Acknowledge',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'prep',
      color: '#60a5fa',
      description: 'eNB confirms radio resource preparation and returns the Target-to-Source container containing the LTE RRC Reconfiguration message for the UE. Resources are now reserved on the target cell.',
      details: [
        'E-RAB admitted list',
        'Target-to-Source container (LTE RRC HO Cmd)',
        'eNB TEID for DL'
      ],
      ref: 'TS 36.413'
    },
    {
      id: 'm8',
      step: 8,
      from: 'sgsn',
      to: 'rnc',
      label: 'Relocation Command',
      interface: 'Iu',
      protocol: 'RANAP',
      phase: 'execution',
      color: '#94a3b8',
      description: 'SGSN delivers the LTE handover command embedded in RANAP Relocation Command. The RNC will relay the LTE RRC configuration to the UE and may initiate PDCP data forwarding.',
      details: [
        'Relocation Command',
        'LTE RRC Reconfiguration (Target-to-Source container)',
        '3G PDCP data forwarding'
      ],
      ref: 'TS 25.413'
    },
    {
      id: 'm9',
      step: 9,
      from: 'rnc',
      to: 'ue',
      label: 'LTE Handover Command (UTRAN RRC)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'execution',
      color: '#f59e0b',
      description: 'RNC delivers the LTE handover command to UE instructing it to connect to the target LTE cell. The embedded LTE RRC Reconfiguration message contains the full target cell configuration.',
      details: [
        'PhysicalChannelReconfiguration with LTE HO cmd',
        'LTE EARFCN+PCI',
        'LTE RRC Reconfiguration embedded'
      ],
      ref: 'TS 25.331'
    },
    {
      id: 'm10',
      step: 10,
      from: 'ue',
      to: 'enb',
      label: 'LTE RACH + RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'LTE-RRC',
      phase: 'execution',
      color: '#f59e0b',
      description: 'UE performs RACH on the LTE cell and sends RRC Reconfiguration Complete. UE is now on LTE. The 3G connection is released and the UE operates exclusively on E-UTRAN.',
      details: [
        'LTE 4-step RACH',
        'RRC Reconfiguration Complete',
        'UE now on E-UTRAN'
      ],
      ref: 'TS 36.331'
    },
    {
      id: 'm11',
      step: 11,
      from: 'enb',
      to: 'mme',
      label: 'HO Notify (UE arrived on LTE)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'completion',
      color: '#60a5fa',
      description: 'eNB notifies MME the UE has successfully arrived on the LTE cell. The user location is reported as ECGI and TAI, triggering core path switch procedures.',
      details: [
        'HO Notify',
        'User Location Info: ECGI+TAI (LTE)',
        'Handover complete'
      ],
      ref: 'TS 36.413'
    },
    {
      id: 'm12',
      step: 12,
      from: 'mme',
      to: 'sgw',
      label: 'Modify Bearer Request (eNB TEID)',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'completion',
      color: '#fb923c',
      description: 'MME updates SGW with eNB DL TEID to switch downlink user plane. Traffic now flows directly from SGW to the target LTE eNB, bypassing the 3G SGSN path.',
      details: [
        'Modify Bearer: eNB TEID + IP',
        'DL path now LTE eNB'
      ],
      ref: 'TS 29.274'
    },
    {
      id: 'm13',
      step: 13,
      from: 'mme',
      to: 'sgsn',
      label: 'Forward Relocation Complete Notify',
      interface: 'S3',
      protocol: 'GTPv2-C',
      phase: 'completion',
      color: '#818cf8',
      description: 'MME notifies SGSN handover is complete. The SGSN can now release all 3G radio and core resources associated with the UE, freeing capacity in the UTRAN.',
      details: [
        'Forward Relocation Complete',
        'SGSN releases 3G resources'
      ],
      ref: 'TS 29.274'
    },
    {
      id: 'm14',
      step: 14,
      from: 'mme',
      to: 'hss',
      label: 'Update-Location-Request (LTE)',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'completion',
      color: '#f472b6',
      description: 'MME registers itself in HSS now that UE is on LTE. HSS updates subscriber location, replacing the old SGSN registration with the new MME serving identity.',
      details: [
        'ULR: IMSI',
        'MME Identity',
        'LTE serving network',
        'HSS: old SGSN registration replaced'
      ],
      ref: 'TS 29.272'
    }
  ]
};

import { CallFlow } from '../types';

export const rrcConnectionEstablishmentFlow: CallFlow = {
  id: 'rrc-connection-establishment',
  name: 'NR RRC Connection Establishment',
  description: 'UE establishes an RRC connection with the gNB, setting up SRB1 for NAS signaling. Follows successful RACH and results in UE transitioning from RRC_IDLE to RRC_CONNECTED, with NAS Registration Request piggybacked in RRC Setup Complete.',
  ref: 'TS 38.331 §5.3.3',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'RRC Layer',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE performing RRC connection establishment after RACH to transition from IDLE to CONNECTED.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: 'RRC + MAC',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'gNB processing RRC Setup Request, configuring SRB1, and forwarding NAS to AMF.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: '5GC Core',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'AMF receiving the initial UE message with NAS Registration Request from gNB.'
    }
  ],
  phases: [
    {
      id: 'rach',
      label: 'RACH (prerequisite)',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'srb1',
      label: 'SRB1 + RRC Setup',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 3,
      endStep: 5
    },
    {
      id: 'nas',
      label: 'NAS Delivery',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 6,
      endStep: 8
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'ue',
      to: 'gnb',
      label: 'Msg1-Msg4: RACH Procedure (prerequisite)',
      interface: 'PRACH',
      protocol: 'PHY',
      phase: 'rach',
      color: '#f59e0b',
      description: 'UE completes 4-step RACH to obtain UL timing alignment and Temporary C-RNTI before RRC signaling can begin. The RACH procedure synchronises the UE to the network and grants initial uplink resources for the RRC Setup Request.',
      details: [
        '4-step RACH: Msg1 preamble -> Msg2 RAR (TA+UL grant+T-C-RNTI) -> Msg3 RRC Setup Request -> Msg4 Contention Resolution',
        'UE now has: UL sync + C-RNTI + CCCH access'
      ],
      ref: 'TS 38.321 §5.1.2'
    },
    {
      id: 'm2',
      step: 2,
      from: 'ue',
      to: 'gnb',
      label: 'Msg3: RRC Setup Request (piggybacked on RACH)',
      interface: 'PUSCH',
      protocol: 'RRC',
      phase: 'rach',
      color: '#f59e0b',
      description: 'UE transmits RRC Setup Request in Msg3 of the RACH procedure. Contains establishment cause and UE identity (random value or C-RNTI if previous RRC context exists).',
      details: [
        'RRCSetupRequest: ue-Identity (39-bit random or C-RNTI)',
        'Establishment Cause: mo-Signalling / mt-Access / emergency / highPriorityAccess',
        'Transmitted on CCCH (SRB0)'
      ],
      ref: 'TS 38.331 §5.3.3.2'
    },
    {
      id: 'm3',
      step: 3,
      from: 'gnb',
      to: 'ue',
      label: 'RRC Setup (SRB1 configuration)',
      interface: 'PDSCH',
      protocol: 'RRC',
      phase: 'srb1',
      color: '#60a5fa',
      description: 'gNB accepts the request and configures SRB1 (Signaling Radio Bearer 1) for NAS message transport. Provides full radio configuration including MAC, RLC, PDCP parameters and measurement configuration.',
      details: [
        'RRCSetup: radioBearerConfig (SRB1: PDCP/RLC/LCID config)',
        'masterCellGroup: MAC config (DRX BSR SR)',
        'measConfig (measurement configuration)',
        'spCellConfig (serving cell config)'
      ],
      ref: 'TS 38.331 §5.3.3.3'
    },
    {
      id: 'm4',
      step: 4,
      from: 'ue',
      to: 'gnb',
      label: 'RRC Setup Complete (+ NAS Registration Request)',
      interface: 'PUSCH',
      protocol: 'RRC',
      phase: 'srb1',
      color: '#f59e0b',
      description: 'UE confirms SRB1 setup and piggybacks the NAS Registration Request inside dedicatedNAS-Message. UE transitions to RRC_CONNECTED state and the NAS layer is now active for core network signaling.',
      details: [
        'RRCSetupComplete',
        'selectedPLMN-Identity',
        'dedicatedNAS-Message: NAS Registration Request (SUCI/GUTI + capabilities)',
        'UE state: RRC_CONNECTED CM-CONNECTED'
      ],
      ref: 'TS 38.331 §5.3.3.4'
    },
    {
      id: 'm5',
      step: 5,
      from: 'gnb',
      to: 'ue',
      label: 'UL Information Transfer (SRB1 confirmed)',
      interface: 'PDCCH',
      protocol: 'RRC',
      phase: 'srb1',
      color: '#60a5fa',
      description: 'gNB acknowledges SRB1 via PDCCH scheduling, confirming the RRC connection is fully established. UE now has complete PDCCH/PUSCH/PDSCH access and is ready for NAS and data plane signaling.',
      details: [
        'SRB1 established',
        'UE can use all radio resources',
        'C-RNTI assigned and active'
      ],
      ref: 'TS 38.331'
    },
    {
      id: 'm6',
      step: 6,
      from: 'gnb',
      to: 'amf',
      label: 'N2: Initial UE Message (Registration Request)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'nas',
      color: '#60a5fa',
      description: 'gNB forwards the NAS Registration Request to the selected AMF via NGAP Initial UE Message. This is the first N2 message for the UE and establishes the NGAP UE association between gNB and AMF.',
      details: [
        'NAS-PDU: Registration Request',
        'RAN UE NGAP ID',
        'User Location Information: NR-CGI + TAI',
        'Establishment Cause',
        'Allowed NSSAI (if configured)'
      ],
      ref: 'TS 38.413 §8.5.1'
    },
    {
      id: 'm7',
      step: 7,
      from: 'amf',
      to: 'gnb',
      label: 'N2: Downlink NAS Transport (Registration response)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'nas',
      color: '#34d399',
      description: 'AMF responds with NAS messages (Authentication Request or Registration Accept) sent back to gNB for delivery to UE via SRB1. The AMF assigns its own AMF UE NGAP ID at this point to identify the UE context.',
      details: [
        'DL NAS Transport',
        'NAS-PDU: Authentication Request or Registration Accept',
        'AMF UE NGAP ID assigned'
      ],
      ref: 'TS 38.413'
    },
    {
      id: 'm8',
      step: 8,
      from: 'gnb',
      to: 'ue',
      label: 'RRC DL Information Transfer (NAS delivery)',
      interface: 'PDSCH',
      protocol: 'RRC',
      phase: 'nas',
      color: '#60a5fa',
      description: 'gNB delivers the NAS message to the UE via RRC DL Information Transfer on SRB1. The UE NAS layer processes the registration response and the registration procedure continues toward completion.',
      details: [
        'DLInformationTransfer: dedicatedNAS-Message',
        'NAS delivered to UE NAS layer',
        'UE processes registration response'
      ],
      ref: 'TS 38.331'
    }
  ]
};

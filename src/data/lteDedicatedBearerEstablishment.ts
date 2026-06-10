import { CallFlow } from '../types';

export const lteDedicatedBearerEstablishmentFlow: CallFlow = {
  id: 'lte-dedicated-bearer-establishment',
  name: 'LTE Dedicated Bearer Establishment (PCRF-triggered)',
  description: 'PCRF detects a new application flow (e.g., VoLTE) and triggers PGW to create a dedicated EPS bearer with GBR QoS. The bearer is established via SGW, MME, and eNB with a corresponding DRB on the radio.',
  ref: 'TS 23.401 §5.4.1',
  nodes: [
    {
      id: 'pcrf',
      label: 'PCRF',
      sublabel: 'Policy & Charging Rules',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'PCRF triggering dedicated bearer establishment when a new QoS-requiring service is detected via the Rx interface.'
    },
    {
      id: 'pgw',
      label: 'PGW',
      sublabel: 'PDN Gateway',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'PGW creating the dedicated EPS bearer and signaling toward SGW.'
    },
    {
      id: 'sgw',
      label: 'SGW',
      sublabel: 'Serving Gateway',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'SGW relaying Create Bearer Request from PGW to MME.'
    },
    {
      id: 'mme',
      label: 'MME',
      sublabel: 'Mobility Mgmt Entity',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'MME coordinating E-RAB establishment at the eNB and NAS bearer activation with the UE.'
    },
    {
      id: 'enb',
      label: 'eNB',
      sublabel: 'E-UTRAN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'eNB establishing E-RAB and DRB for the dedicated bearer.'
    },
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE activating the dedicated EPS bearer for the high-QoS service.'
    }
  ],
  phases: [
    {
      id: 'pcrf_trigger',
      label: 'PCRF Trigger',
      color: '#d8b4fe',
      bgColor: 'rgba(192,132,252,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'core_create',
      label: 'Core Bearer Create',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 3,
      endStep: 5
    },
    {
      id: 'radio_create',
      label: 'Radio Bearer Create',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 6,
      endStep: 9
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 10,
      endStep: 12
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'pcrf',
      to: 'pgw',
      label: 'RAR (install new PCC rule: GBR voice)',
      interface: 'Gx',
      protocol: 'Diameter',
      phase: 'pcrf_trigger',
      description: 'PCRF receives an Rx AA-Request from P-CSCF for an IMS voice call and installs a new GBR PCC rule. It sends a Re-Authorization-Request to PGW to establish a dedicated bearer.',
      details: [
        'RAR: Event-Trigger=RESOURCE_MODIFICATION',
        'Charging-Rule-Install: GBR-Voice-Rule',
        'QoS: QCI=1',
        'GBR-UL/DL=12.2kbps',
        'ARP=1'
      ],
      ref: 'TS 29.212 (Gx)',
      color: '#c084fc'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'pgw',
      to: 'pcrf',
      label: 'RAA (acknowledged)',
      interface: 'Gx',
      protocol: 'Diameter',
      phase: 'pcrf_trigger',
      description: 'PGW acknowledges the PCC rule installation and begins bearer creation procedure. The successful result code confirms PGW has accepted the new GBR rule.',
      details: [
        'RAA: DIAMETER_SUCCESS',
        'PCC rule accepted',
        'Dedicated bearer procedure initiated'
      ],
      ref: 'TS 29.212',
      color: '#c084fc'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'pgw',
      to: 'sgw',
      label: 'Create Bearer Request',
      interface: 'S5S8',
      protocol: 'GTPv2-C',
      phase: 'core_create',
      description: 'PGW sends Create Bearer Request to SGW specifying the new dedicated bearer\'s QoS and linking it to the default bearer. The TFT identifies the voice RTP flow to be bound to this bearer.',
      details: [
        'Linked EPS Bearer ID (default bearer)',
        'EPS Bearer QoS: QCI=1',
        'ARP=1',
        'GBR-UL/DL=12.2kbps',
        'TFT (Traffic Flow Template for voice RTP)'
      ],
      ref: 'TS 29.274',
      color: '#2dd4bf'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'sgw',
      to: 'mme',
      label: 'Create Bearer Request',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'core_create',
      description: 'SGW forwards the Create Bearer Request to MME, which will coordinate E-RAB establishment with the eNB. The SGW TEID for the dedicated bearer is included for tunnel setup.',
      details: [
        'EPS Bearer QoS',
        'Linked EPS Bearer ID',
        'SGW TEID for dedicated bearer',
        'TFT'
      ],
      ref: 'TS 29.274',
      color: '#fb923c'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'mme',
      to: 'enb',
      label: 'E-RAB Setup Request',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'core_create',
      description: 'MME sends E-RAB Setup Request to eNB including QoS parameters and NAS bearer activation request. The eNB will use these parameters to configure the radio resource and DRB.',
      details: [
        'E-RAB ID',
        'E-RAB QoS: QCI=1',
        'GBR',
        'ARP=1',
        'SGW address+TEID (UL)',
        'NAS-PDU: Activate Dedicated EPS Bearer Context Request'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'enb',
      to: 'ue',
      label: 'RRC Connection Reconfiguration (add DRB)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'radio_create',
      description: 'eNB sends RRC Reconfiguration to establish the DRB for the GBR dedicated bearer, including the NAS bearer activation message. The DRB is mapped to the E-RAB with QCI=1 for voice traffic.',
      details: [
        'DRB add: LCID mapped to E-RAB',
        'PDCP/RLC config',
        'NAS-PDU: Activate Dedicated EPS Bearer Context Request',
        'QoS: QCI=1'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'ue',
      to: 'enb',
      label: 'RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'radio_create',
      description: 'UE confirms DRB establishment and responds with NAS Activate Dedicated EPS Bearer Context Accept. The UE bearer context is updated and the dedicated GBR radio bearer is now active.',
      details: [
        'RRC Reconfiguration Complete',
        'NAS: Activate Dedicated EPS Bearer Context Accept',
        'DRB active'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'enb',
      to: 'mme',
      label: 'E-RAB Setup Response',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'radio_create',
      description: 'eNB reports successful E-RAB setup to MME with the eNB DL TEID for downlink data. The NAS Accept message from the UE is piggybacked for forwarding toward the core.',
      details: [
        'E-RAB Setup Response',
        'eNB TEID+IP (DL)',
        'NAS-PDU: Activate Dedicated EPS Bearer Context Accept'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'mme',
      to: 'sgw',
      label: 'Modify Bearer Request (eNB TEID for ded)',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'radio_create',
      description: 'MME updates SGW with the eNB DL tunnel endpoint for the dedicated bearer, enabling downlink GBR traffic. This completes the end-to-end GTP-U path for the dedicated bearer.',
      details: [
        'EPS Bearer ID (dedicated)',
        'eNB TEID+IP (DL)',
        'Bearer modification for GBR path'
      ],
      ref: 'TS 29.274',
      color: '#fb923c'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'sgw',
      to: 'pgw',
      label: 'Create Bearer Response',
      interface: 'S5S8',
      protocol: 'GTPv2-C',
      phase: 'completion',
      description: 'SGW confirms dedicated bearer creation to PGW. GTP-U tunnel for GBR bearer is established end-to-end across the radio and core network.',
      details: [
        'Cause: Request Accepted',
        'EPS Bearer ID confirmed',
        'SGW TEID for DL path'
      ],
      ref: 'TS 29.274',
      color: '#2dd4bf'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'pgw',
      to: 'pcrf',
      label: 'CCR-U (bearer established, QoS granted)',
      interface: 'Gx',
      protocol: 'Diameter',
      phase: 'completion',
      description: 'PGW notifies PCRF via Credit-Control-Request-Update that the dedicated GBR bearer has been successfully established. The charging rule is confirmed active with the granted QoS parameters.',
      details: [
        'CCR-U: CC-Request-Type=UPDATE_REQUEST',
        'Charging-Rule-Report: ACTIVE',
        'QoS confirmed'
      ],
      ref: 'TS 29.212',
      color: '#c084fc'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'pcrf',
      to: 'pgw',
      label: 'CCA-U (acknowledged)',
      interface: 'Gx',
      protocol: 'Diameter',
      phase: 'completion',
      description: 'PCRF acknowledges the bearer activation status. IMS voice call is now connected with a guaranteed bitrate bearer ensuring end-to-end QoS.',
      details: [
        'CCA-U: DIAMETER_SUCCESS',
        'GBR bearer active',
        'IMS voice QoS guaranteed'
      ],
      ref: 'TS 29.212',
      color: '#c084fc'
    }
  ]
};

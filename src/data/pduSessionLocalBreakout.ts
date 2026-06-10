import { CallFlow } from '../types';

export const pduSessionLocalBreakoutFlow: CallFlow = {
  id: 'pdu-session-local-breakout',
  name: 'PDU Session Establishment — Local Breakout Roaming',
  description: 'A roaming UE establishes a PDU session with local breakout: user traffic exits directly in the visited network via V-UPF, without routing back to the home network. V-PCF provides QoS policy.',
  ref: 'TS 23.502 §4.3.2.3',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'Roaming UE',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Roaming UE requesting data connectivity via local breakout in the visited network.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: 'V-(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Visited network radio node.'
    },
    {
      id: 'vamf',
      label: 'V-AMF',
      sublabel: 'Visited AMF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Visited AMF; selects a V-SMF for local breakout session.'
    },
    {
      id: 'vsmf',
      label: 'V-SMF',
      sublabel: 'Visited SMF',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Visited SMF that owns the full session; contacts V-PCF and V-UPF directly for local breakout.'
    },
    {
      id: 'vpcf',
      label: 'V-PCF',
      sublabel: 'Visited PCF',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'Visited network PCF providing local QoS and charging policy for the LBO session.'
    },
    {
      id: 'vudm',
      label: 'H-UDM',
      sublabel: 'Home UDM (via V)',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'Home UDM providing SM subscription data to the V-SMF.'
    },
    {
      id: 'vupf',
      label: 'V-UPF',
      sublabel: 'Visited UPF',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'Visited UPF allocating local IP and providing direct Internet breakout without routing to home.'
    }
  ],
  phases: [
    {
      id: 'request',
      label: 'UE Request',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'subscription',
      label: 'Subscription',
      color: '#fbcfe8',
      bgColor: 'rgba(244,114,182,0.07)',
      startStep: 4,
      endStep: 5
    },
    {
      id: 'policy',
      label: 'V-PCF Policy',
      color: '#d8b4fe',
      bgColor: 'rgba(192,132,252,0.07)',
      startStep: 6,
      endStep: 7
    },
    {
      id: 'upf_setup',
      label: 'V-UPF Setup',
      color: '#5eead4',
      bgColor: 'rgba(45,212,191,0.07)',
      startStep: 8,
      endStep: 9
    },
    {
      id: 'accept',
      label: 'Session Accept',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 10,
      endStep: 14
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'gnb',
      label: 'PDU Session Establishment Request (LBO)',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'request',
      description: 'Roaming UE requests a PDU session for local breakout, specifying an LBO-capable DNN/S-NSSAI. The request indicates local access to the visited network rather than home routing.',
      details: [
        'PDU Session ID',
        'DNN (visited/LBO)',
        'S-NSSAI (visited)',
        'PDU Type: IPv4',
        'SSC Mode: 1 or 3'
      ],
      ref: 'TS 24.501',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'gnb',
      to: 'vamf',
      label: 'Uplink NAS Transport',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'request',
      description: 'V-gNB forwards the NAS request to V-AMF. The encapsulated NAS PDU carries the LBO session establishment request from the roaming UE.',
      details: [
        'NAS-PDU: Establishment Request',
        'Roaming indication',
        'Visited network'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'vamf',
      to: 'vsmf',
      label: 'Nsmf_PDUSession_CreateSMContext Req',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'request',
      description: 'V-AMF selects V-SMF (the V-SMF handles the full LBO session locally without contacting H-SMF). Roaming model: LBO.',
      details: [
        'SUPI',
        'DNN',
        'S-NSSAI',
        'V-AMF ID',
        'LBO indication: Roaming=LBO',
        'No H-SMF contact needed'
      ],
      ref: 'TS 23.502 §4.3.2.3',
      color: '#fb923c'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'vsmf',
      to: 'vudm',
      label: 'Nudm_SDM_Get (SM Subscription Data)',
      interface: 'N10',
      protocol: 'HTTP/2 (SBI)',
      phase: 'subscription',
      description: 'V-SMF retrieves SM subscription from H-UDM to validate the DNN and get default QoS parameters. This cross-PLMN query ensures the subscriber is authorized for the requested LBO DNN.',
      details: [
        'SUPI',
        'DNN',
        'S-NSSAI',
        'Subscribed QoS',
        'Session AMBR',
        'PDU type allowed'
      ],
      ref: 'TS 29.503',
      color: '#22d3ee'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'vudm',
      to: 'vsmf',
      label: 'SM Subscription Data',
      interface: 'N10',
      protocol: 'HTTP/2 (SBI)',
      phase: 'subscription',
      description: 'H-UDM returns subscription data to V-SMF. V-SMF now has all the info to proceed with the LBO session.',
      details: [
        'Subscribed AMBR',
        'Default 5QI',
        'SSC mode',
        'Static IP (if any)',
        'Visited PLMN authorized for LBO'
      ],
      ref: 'TS 29.503',
      color: '#22d3ee'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'vsmf',
      to: 'vpcf',
      label: 'Npcf_SMPolicyControl_Create Req',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy',
      description: 'V-SMF creates an SM policy association with V-PCF (visited PCF) to obtain LBO-specific PCC rules and charging. This differs from home-routed roaming where H-PCF would be contacted.',
      details: [
        'SUPI',
        'DNN',
        'S-NSSAI',
        'Visited PLMN ID',
        'Roaming-Charging-Profile',
        'Local QoS policy request'
      ],
      ref: 'TS 29.512',
      color: '#c084fc'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'vpcf',
      to: 'vsmf',
      label: 'SM Policy Decision (V-PCF rules)',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy',
      description: 'V-PCF returns PCC rules applicable in the visited network. Charging may use visited-network roaming tariffs.',
      details: [
        'PCC Rules',
        '5QI',
        'Session AMBR (visited)',
        'Roaming charging variant',
        'Offline/online charging key'
      ],
      ref: 'TS 29.512',
      color: '#c084fc'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'vsmf',
      to: 'vupf',
      label: 'N4 Session Establishment Request',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_setup',
      description: 'V-SMF establishes PFCP session on V-UPF. V-UPF allocates a local IP from the visited network pool — traffic exits locally to the Internet without going to the home network.',
      details: [
        'Create PDR',
        'FAR: forward to local Internet',
        'UE IP from visited network pool',
        'N3 tunnel endpoint for gNB'
      ],
      ref: 'TS 29.244',
      color: '#2dd4bf'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'vupf',
      to: 'vsmf',
      label: 'N4 Session Establishment Response',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_setup',
      description: 'V-UPF confirms PFCP session and returns the local UE IP address and N3 TEID for the gNB. The local breakout user plane anchor is now ready.',
      details: [
        'Local UE IP (visited network)',
        'V-UPF N3 TEID + IP',
        'LBO Internet breakout established'
      ],
      ref: 'TS 29.244',
      color: '#2dd4bf'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'vsmf',
      to: 'vamf',
      label: 'Nsmf_PDUSession_CreateSMContext Resp',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'accept',
      description: 'V-SMF responds to V-AMF with the LBO session context and CN tunnel info for gNB resource setup. The UE IP is from the visited network pool rather than the home network.',
      details: [
        'Local UE IP (visited)',
        'V-UPF N3 CN Tunnel Info',
        'QoS profiles',
        'NAS: Establishment Accept'
      ],
      ref: 'TS 23.502',
      color: '#fb923c'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'vamf',
      to: 'gnb',
      label: 'N2 PDU Session Resource Setup Request',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'accept',
      description: 'V-AMF sets up AN resources for the LBO PDU session. The CN tunnel info points to V-UPF rather than a home network UPF.',
      details: [
        'QoS Flow List',
        'V-UPF CN Tunnel Info',
        'NAS-PDU: Establishment Accept',
        'LBO indication'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'gnb',
      to: 'ue',
      label: 'RRC Reconfiguration + Session Accept',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'accept',
      description: 'gNB establishes DRBs and delivers LBO PDU Session Accept with the visited-network local IP. The UE receives a visited-PLMN IP address rather than a home-network address.',
      details: [
        'DRB config',
        'Local UE IP (visited network)',
        'Session active: traffic exits locally in VPLMN'
      ],
      ref: 'TS 38.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'ue',
      to: 'gnb',
      label: 'RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'accept',
      description: 'UE confirms DRB setup. User traffic will now flow via visited UPF directly to local Internet.',
      details: [
        'LBO session active',
        'UE IP from visited network',
        'No hairpin to home network'
      ],
      ref: 'TS 38.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'gnb',
      to: 'vamf',
      label: 'N2 PDU Session Resource Setup Response',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'accept',
      description: 'gNB confirms AN resource setup, completing the LBO PDU session establishment. The full user-plane path UE → gNB → V-UPF → local Internet is now active.',
      details: [
        'RAN TEID + IP',
        'PDU session active',
        'LBO Internet path established'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    }
  ]
};

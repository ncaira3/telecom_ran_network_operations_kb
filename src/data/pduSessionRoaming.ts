import { CallFlow } from '../types';

export const pduSessionRoamingFlow: CallFlow = {
  id: 'pdu-session-roaming',
  name: 'PDU Session Establishment — Home-Routed Roaming',
  description: 'A roaming UE in a visited network establishes a PDU session where all user plane traffic is routed back to the home network UPF (home-routed model), with policy from the home PCF.',
  ref: 'TS 23.502 §4.3.2.2',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'Roaming UE',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE registered in a visited network requesting a PDU session via home-routed path.'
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
      description: 'Visited network AMF relaying SM messages to the V-SMF.'
    },
    {
      id: 'vsmf',
      label: 'V-SMF',
      sublabel: 'Visited SMF',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Visited SMF selected by V-AMF; acts as session anchor in the visited network and contacts H-SMF.'
    },
    {
      id: 'hsmf',
      label: 'H-SMF',
      sublabel: 'Home SMF',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Home network SMF that controls the session, contacts H-PCF and H-UDM, and manages H-UPF.'
    },
    {
      id: 'hpcf',
      label: 'H-PCF',
      sublabel: 'Home PCF',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'Home PCF providing PCC rules and QoS policy for the roaming session.'
    },
    {
      id: 'hudm',
      label: 'H-UDM',
      sublabel: 'Home UDM',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'Home UDM providing SM subscription data to H-SMF.'
    },
    {
      id: 'vupf',
      label: 'V-UPF',
      sublabel: 'Visited UPF',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'Visited UPF providing local GTP-U anchoring between gNB and H-UPF.'
    },
    {
      id: 'hupf',
      label: 'H-UPF',
      sublabel: 'Home UPF',
      color: '#22d3ee',
      bgColor: '#083344',
      description: 'Home UPF allocating the UE IP address and providing connectivity to the home PDN/Internet.'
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
      id: 'hsmf_setup',
      label: 'H-SMF Setup',
      color: '#c7d2fe',
      bgColor: 'rgba(129,140,248,0.07)',
      startStep: 4,
      endStep: 8
    },
    {
      id: 'upf_chain',
      label: 'UPF Chain',
      color: '#5eead4',
      bgColor: 'rgba(45,212,191,0.07)',
      startStep: 9,
      endStep: 13
    },
    {
      id: 'accept',
      label: 'Session Accept',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 14,
      endStep: 18
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'gnb',
      label: 'PDU Session Establishment Request',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'request',
      description: 'Roaming UE sends PDU Session Establishment Request including home DNN and S-NSSAI. The request is marked with the home PLMN identity.',
      details: [
        'PDU Session ID',
        'DNN (home network)',
        'S-NSSAI (home)',
        'PDU Type: IPv4/IPv6',
        'SSC Mode: 1',
        'Protocol Config Options'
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
      description: 'V-gNB forwards the NAS message to V-AMF with roaming context.',
      details: [
        'NAS-PDU: PDU Session Establishment Request',
        'User Location Info',
        'Roaming indication'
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
      description: 'V-AMF selects V-SMF (based on DNN and S-NSSAI mapping) and sends SM Context Create. V-SMF recognizes this as a home-routed session and contacts H-SMF.',
      details: [
        'SUPI',
        'DNN',
        'S-NSSAI (home)',
        'PDU Session ID',
        'V-AMF ID',
        'Roaming indication: Home-Routed, H-SMF selection by NRF or pre-configuration'
      ],
      ref: 'TS 23.502 §4.3.2.2',
      color: '#fb923c'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'vsmf',
      to: 'hsmf',
      label: 'Nsmf_PDUSession_Create Req (via N16)',
      interface: 'N16',
      protocol: 'HTTP/2 (SBI)',
      phase: 'hsmf_setup',
      description: 'V-SMF contacts H-SMF to establish the home-side session context. H-SMF will own the UE IP and home-side policies.',
      details: [
        'SUPI',
        'DNN',
        'S-NSSAI',
        'PDU Session ID',
        'V-SMF ID',
        'Serving Network Name, Roaming model: Home-Routed'
      ],
      ref: 'TS 29.532 (N16)',
      color: '#fb923c'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'hsmf',
      to: 'hudm',
      label: 'Nudm_SDM_Get (SM Subscription Data)',
      interface: 'N10',
      protocol: 'HTTP/2 (SBI)',
      phase: 'hsmf_setup',
      description: 'H-SMF retrieves the subscriber SM data from H-UDM including allowed DNNs, session AMBR, and default QoS.',
      details: [
        'SUPI',
        'DNN',
        'S-NSSAI',
        'SM subscription data: session-AMBR',
        'Default 5QI',
        'SSC mode, PDU type'
      ],
      ref: 'TS 29.503',
      color: '#22d3ee'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'hudm',
      to: 'hsmf',
      label: 'SM Subscription Data',
      interface: 'N10',
      protocol: 'HTTP/2 (SBI)',
      phase: 'hsmf_setup',
      description: 'H-UDM returns the subscriber SM subscription profile to H-SMF.',
      details: [
        'Session-AMBR',
        'Default QoS (5QI, ARP)',
        'Allowed PDU types',
        'Static IP (if configured)',
        'SSC mode'
      ],
      ref: 'TS 29.503',
      color: '#22d3ee'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'hsmf',
      to: 'hpcf',
      label: 'Npcf_SMPolicyControl_Create Req',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'hsmf_setup',
      description: 'H-SMF creates an SM policy association with H-PCF to obtain authorized PCC rules and QoS for the roaming session.',
      details: [
        'SUPI',
        'DNN',
        'S-NSSAI',
        'Roaming charging variant',
        'Serving PLMN ID',
        'Subscribed session-AMBR'
      ],
      ref: 'TS 29.512',
      color: '#c084fc'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'hpcf',
      to: 'hsmf',
      label: 'SM Policy Decision (PCC Rules)',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'hsmf_setup',
      description: 'H-PCF returns authorized PCC rules including QoS flows, session AMBR, and roaming charging rules.',
      details: [
        'PCC Rules',
        'Authorized QoS Flows (5QI, GBR/MBR)',
        'Session-AMBR (home authorized)',
        'Charging key',
        'Roaming charging applicable'
      ],
      ref: 'TS 29.512',
      color: '#c084fc'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'hsmf',
      to: 'hupf',
      label: 'N4 Session Establishment Request',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_chain',
      description: 'H-SMF establishes a PFCP session on H-UPF to allocate the UE IP address and create forwarding rules for the home user plane anchor.',
      details: [
        'Create PDR (UL from V-UPF, DL from Internet)',
        'Create FAR (forward to V-UPF / to Internet)',
        'UE IP address allocation',
        'H-UPF N9 tunnel endpoint'
      ],
      ref: 'TS 29.244',
      color: '#2dd4bf'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'hupf',
      to: 'hsmf',
      label: 'N4 Session Establishment Response',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_chain',
      description: 'H-UPF confirms session setup and returns its N9 tunnel endpoint information and the allocated UE IP address.',
      details: [
        'Allocated UE IP address',
        'H-UPF N9 TEID (for V-UPF to send UL traffic)',
        'Created PDRs and FARs confirmed'
      ],
      ref: 'TS 29.244',
      color: '#2dd4bf'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'hsmf',
      to: 'vsmf',
      label: 'Nsmf_PDUSession_Create Resp',
      interface: 'N16',
      protocol: 'HTTP/2 (SBI)',
      phase: 'upf_chain',
      description: 'H-SMF responds to V-SMF with the session context including H-UPF tunnel info and UE IP address.',
      details: [
        'H-UPF N9 endpoint (TEID + IP)',
        'UE IP address',
        'QoS profile',
        'CN Tunnel Info for V-UPF'
      ],
      ref: 'TS 29.532',
      color: '#fb923c'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'vsmf',
      to: 'vupf',
      label: 'N4 Session Establishment Request',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_chain',
      description: 'V-SMF establishes a PFCP session on V-UPF creating the local user-plane segment from gNB (N3) to H-UPF (N9).',
      details: [
        'Create PDR (UL from gNB N3)',
        'Create FAR (forward to H-UPF via N9 GTP-U)',
        'V-UPF N3 endpoint for gNB'
      ],
      ref: 'TS 29.244',
      color: '#2dd4bf'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'vupf',
      to: 'vsmf',
      label: 'N4 Session Establishment Response',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_chain',
      description: 'V-UPF confirms N4 session and returns its N3 tunnel endpoint for the gNB to send uplink data.',
      details: [
        'V-UPF N3 TEID + IP (gNB sends UL traffic here)',
        'Session established'
      ],
      ref: 'TS 29.244',
      color: '#2dd4bf'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'vsmf',
      to: 'vamf',
      label: 'Nsmf_PDUSession_CreateSMContext Resp',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'accept',
      description: 'V-SMF responds to V-AMF with all session parameters needed for radio bearer setup, including the UE IP and CN tunnel info.',
      details: [
        'UE IP address (from H-UPF)',
        'V-UPF N3 CN Tunnel Info',
        'QoS profiles',
        'NAS PDU Session Establishment Accept'
      ],
      ref: 'TS 23.502',
      color: '#fb923c'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'vamf',
      to: 'gnb',
      label: 'N2 PDU Session Resource Setup Request',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'accept',
      description: 'V-AMF sends NGAP PDU Session Resource Setup to the gNB with QoS flow list and CN tunnel endpoint.',
      details: [
        'QoS Flow List',
        'CN Tunnel Info: V-UPF N3 address+TEID',
        'NAS-PDU: Establishment Accept',
        'S-NSSAI'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-16',
      step: 16,
      from: 'gnb',
      to: 'ue',
      label: 'RRC Reconfiguration + Session Accept',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'accept',
      description: 'gNB establishes DRBs and delivers the PDU Session Establishment Accept containing the allocated UE IP address.',
      details: [
        'DRB configuration',
        'NAS-PDU: Establishment Accept',
        'Allocated UE IP (home address)',
        'Home-routed indication'
      ],
      ref: 'TS 38.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-17',
      step: 17,
      from: 'ue',
      to: 'gnb',
      label: 'RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'accept',
      description: 'UE confirms successful DRB establishment. The user plane path is now: UE ↔ gNB ↔ V-UPF ↔ H-UPF ↔ Internet (home network).',
      details: [
        'User plane active: UE→gNB(N3)→V-UPF(N9)→H-UPF→Internet'
      ],
      ref: 'TS 38.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-18',
      step: 18,
      from: 'gnb',
      to: 'vamf',
      label: 'N2 PDU Session Resource Setup Response',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'accept',
      description: 'gNB reports successful resource setup to V-AMF with the RAN tunnel endpoint for downlink data path completion.',
      details: [
        'RAN Tunnel Info: gNB TEID + IP',
        'PDU Session Resource Setup Response',
        'DL path complete'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    }
  ]
};

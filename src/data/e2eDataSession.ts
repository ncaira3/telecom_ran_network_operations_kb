import { CallFlow } from '../types';

export const e2eDataSessionFlow: CallFlow = {
  id: 'e2e-data-session',
  name: 'E2E: 5G Data Session (Power-on to Browsing)',
  description: 'Complete end-to-end journey of a 5G data session from UE power-on through NR registration, PDU session establishment with charging, URSP-guided DNN selection, active data transfer, and clean session teardown.',
  ref: 'TS 23.502, TS 23.501',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: '5G Smartphone',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: '5G UE powering on and establishing data connectivity for Internet browsing.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '5G NR',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'NR radio providing the UE with 5G connectivity.'
    },
    {
      id: 'amf_udm',
      label: 'AMF/UDM',
      sublabel: '5GC Control',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'AMF handling registration; UDM providing subscription and URSP policy.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'SMF creating PDU session, applying PCF policy, and managing UPF.'
    },
    {
      id: 'pcf_chf',
      label: 'PCF/CHF',
      sublabel: 'Policy + Charging',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'PCF providing QoS policy; CHF managing online charging quota.'
    },
    {
      id: 'upf',
      label: 'UPF',
      sublabel: 'User Plane',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'UPF forwarding UE Internet traffic and enforcing charging rules.'
    }
  ],
  phases: [
    {
      id: 'registration',
      label: 'NR Registration',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 4
    },
    {
      id: 'ursp',
      label: 'URSP + App Trigger',
      color: '#d8b4fe',
      bgColor: 'rgba(192,132,252,0.07)',
      startStep: 5,
      endStep: 6
    },
    {
      id: 'pdu',
      label: 'PDU Session',
      color: '#5eead4',
      bgColor: 'rgba(45,212,191,0.07)',
      startStep: 7,
      endStep: 11
    },
    {
      id: 'charging',
      label: 'Charging',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 12,
      endStep: 13
    },
    {
      id: 'data',
      label: 'Data Transfer',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 14,
      endStep: 15
    },
    {
      id: 'teardown',
      label: 'Session Release',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 16,
      endStep: 18
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'ue',
      to: 'gnb',
      label: 'RRC + Registration Request',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'registration',
      color: '#f59e0b',
      description: 'UE powers on, performs RACH, and sends NR Registration Request with SUCI. The RRC connection is established over the Uu interface before the NAS message is transported to the network.',
      details: [
        'SUCI: Subscription Concealed Identifier',
        'Registration Type: Initial',
        'UE capabilities',
        'Requested NSSAI: eMBB'
      ],
      ref: 'TS 24.501'
    },
    {
      id: 'm2',
      step: 2,
      from: 'amf_udm',
      to: 'ue',
      label: '5G-AKA + Security + Registration Accept',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'registration',
      color: '#34d399',
      description: 'AMF performs 5G-AKA, activates NAS security, retrieves subscription from UDM, and returns Registration Accept. Mutual authentication is completed and NAS security context is established with negotiated ciphering and integrity algorithms.',
      details: [
        '5G-AKA mutual auth',
        'Security Mode: NIA2+NEA2',
        'UDM: subscribed NSSAI + URSP rules',
        '5G-GUTI + Allowed NSSAI in Registration Accept'
      ],
      ref: 'TS 23.502'
    },
    {
      id: 'm3',
      step: 3,
      from: 'amf_udm',
      to: 'ue',
      label: 'Configuration Update (URSP delivery)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'registration',
      color: '#34d399',
      description: 'AMF delivers URSP rules via PCF/AM Policy Association so UE knows which DNN to use for different apps. The UE stores the URSP rules in non-volatile memory for use when establishing future PDU sessions.',
      details: [
        'URSP: App=Browser -> DNN=internet S-NSSAI=eMBB SSC=1',
        'App=Video -> DNN=streaming',
        'App=IMS -> DNN=ims'
      ],
      ref: 'TS 24.526'
    },
    {
      id: 'm4',
      step: 4,
      from: 'ue',
      to: 'amf_udm',
      label: 'Registration Complete',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'registration',
      color: '#f59e0b',
      description: 'UE stores URSP and acknowledges the registration procedure. The UE is now registered in the 5G network and ready to initiate PDU session establishment.',
      details: [
        'Registration Complete',
        'URSP applied',
        'UE ready for PDU sessions'
      ],
      ref: 'TS 24.501'
    },
    {
      id: 'm5',
      step: 5,
      from: 'ue',
      to: 'ue',
      label: 'Browser app launched -> URSP match',
      interface: 'Uu',
      protocol: 'Internal',
      phase: 'ursp',
      color: '#f59e0b',
      description: 'User opens browser. UE ATSSS/URSP client matches browser traffic to URSP rule: DNN=internet, S-NSSAI=eMBB, SSC Mode=1. This internal evaluation triggers the UE to initiate a PDU session establishment request.',
      details: [
        'URSP match: App=HTTP traffic',
        'Selected: DNN=internet S-NSSAI=eMBB SSC=1',
        'PDU session establishment triggered'
      ],
      ref: 'TS 24.526'
    },
    {
      id: 'm6',
      step: 6,
      from: 'ue',
      to: 'amf_udm',
      label: 'PDU Session Establishment Request (DNN=internet)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'ursp',
      color: '#f59e0b',
      description: 'UE requests PDU session for internet DNN as selected by URSP. The NAS SM message is transported over the N1 interface via the gNB to the AMF which routes it to the appropriate SMF.',
      details: [
        'PDU Session ID',
        'DNN: internet',
        'S-NSSAI: eMBB',
        'PDU Type: IPv4v6',
        'SSC Mode: 1'
      ],
      ref: 'TS 24.501'
    },
    {
      id: 'm7',
      step: 7,
      from: 'amf_udm',
      to: 'smf',
      label: 'Nsmf_PDUSession_CreateSMContext',
      interface: 'N11',
      protocol: 'HTTP/2',
      phase: 'pdu',
      color: '#fb923c',
      description: 'AMF selects SMF via NRF discovery and initiates PDU session creation by invoking Nsmf_PDUSession_CreateSMContext. The SM NAS container and subscriber identity are forwarded to the SMF to begin session context establishment.',
      details: [
        'SUPI',
        'DNN: internet',
        'S-NSSAI',
        'AMF ID',
        'SM NAS container'
      ],
      ref: 'TS 29.502'
    },
    {
      id: 'm8',
      step: 8,
      from: 'smf',
      to: 'pcf_chf',
      label: 'Npcf_SMPolicyControl_Create (Gx equivalent)',
      interface: 'N7',
      protocol: 'HTTP/2',
      phase: 'pdu',
      color: '#c084fc',
      description: 'SMF establishes a policy association with PCF to obtain QoS and PCC rules for the internet DNN. The PCF evaluates subscriber profile and applicable policies to return the authorised session parameters.',
      details: [
        'PCF: PCC rules for internet access',
        'Default 5QI-9 (best effort)',
        'Session AMBR: 1Gbps',
        'Charging rules'
      ],
      ref: 'TS 29.512'
    },
    {
      id: 'm9',
      step: 9,
      from: 'smf',
      to: 'pcf_chf',
      label: 'Nchf_ConvergedCharging_Create (online charging)',
      interface: 'Nchf',
      protocol: 'HTTP/2',
      phase: 'pdu',
      color: '#c084fc',
      description: 'SMF creates an online charging session with CHF to obtain an initial quota for the PDU session. The CHF grants a volume quota and the SMF provisions corresponding URRs in the UPF for quota tracking.',
      details: [
        'CHF: grants initial quota (e.g., 1GB)',
        'Quota validity: 1 hour',
        'SMF: provisions UPF URR for quota tracking'
      ],
      ref: 'TS 32.291'
    },
    {
      id: 'm10',
      step: 10,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Establishment (PDR+FAR+URR)',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'pdu',
      color: '#2dd4bf',
      description: 'SMF creates a PFCP session on the UPF with packet detection, forwarding, and usage reporting rules for the PDU session. The UPF allocates a UE IP address from its pool and returns the N3 GTP-U tunnel endpoint to the SMF.',
      details: [
        'PDR: match all UE traffic',
        'FAR: forward to internet',
        'URR: volume threshold 900MB (quota reporting)',
        'UE IP allocated from pool'
      ],
      ref: 'TS 29.244'
    },
    {
      id: 'm11',
      step: 11,
      from: 'amf_udm',
      to: 'ue',
      label: 'PDU Session Accept (UE IP allocated)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'pdu',
      color: '#34d399',
      description: 'UE receives the PDU Session Establishment Accept carrying its assigned IP address and QoS rules. The gNB simultaneously performs RRC reconfiguration to establish the data radio bearer, completing the end-to-end PDU session.',
      details: [
        'UE IP: 10.x.x.x/32',
        'Default QoS: 5QI-9 best-effort',
        'DRB mapped to default QoS flow',
        'Internet access ready'
      ],
      ref: 'TS 24.501'
    },
    {
      id: 'm12',
      step: 12,
      from: 'upf',
      to: 'smf',
      label: 'PFCP Session Report (quota 90% used)',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'charging',
      color: '#2dd4bf',
      description: 'After 900 MB of data has been transferred, the UPF triggers a PFCP Session Report to notify the SMF that the URR volume threshold has been reached. The SMF must now request additional quota from CHF before the current grant is exhausted.',
      details: [
        'PFCP Session Report',
        'Volume used: 900MB',
        'Threshold triggered',
        'SMF: request more quota from CHF'
      ],
      ref: 'TS 29.244'
    },
    {
      id: 'm13',
      step: 13,
      from: 'smf',
      to: 'pcf_chf',
      label: 'Nchf_ConvergedCharging_Update (quota replenish)',
      interface: 'Nchf',
      protocol: 'HTTP/2',
      phase: 'charging',
      color: '#c084fc',
      description: 'SMF reports consumed volume to CHF and requests replenishment of the online charging quota. CHF grants an additional quota and the SMF updates the UPF URR threshold accordingly to continue uninterrupted data service.',
      details: [
        'Used: 900MB',
        'Request: new quota',
        'CHF: grants 500MB more',
        'SMF: updates UPF URR'
      ],
      ref: 'TS 32.291'
    },
    {
      id: 'm14',
      step: 14,
      from: 'ue',
      to: 'upf',
      label: 'HTTP/HTTPS Internet traffic (browsing)',
      interface: 'N3',
      protocol: 'GTP-U',
      phase: 'data',
      color: '#f59e0b',
      description: 'UE browses the Internet with traffic flowing uplink through gNB N3 interface to UPF and onward to the Internet. The UPF enforces QoS and charging rules while providing packet forwarding at line rate.',
      details: [
        'UL: UE -> gNB -> UPF(N3) -> Internet',
        'DL: Internet -> UPF -> gNB -> UE',
        'Throughput: up to 10Gbps peak (FR1/FR2)',
        '5QI-9: best-effort scheduling'
      ],
      ref: 'TS 23.501'
    },
    {
      id: 'm15',
      step: 15,
      from: 'upf',
      to: 'ue',
      label: 'Internet content (DL via gNB)',
      interface: 'N3',
      protocol: 'GTP-U',
      phase: 'data',
      color: '#2dd4bf',
      description: 'Internet server responses flow back through the UPF and gNB to the UE via the established GTP-U N3 tunnel. The NR downlink scheduler allocates PDSCH resources using up to 256-QAM modulation for high throughput delivery.',
      details: [
        'DL data: web pages / video / app content',
        'GTP-U: UPF -> gNB N3 -> UE',
        'NR DL scheduling: PDSCH with up to 256QAM'
      ],
      ref: 'TS 23.501'
    },
    {
      id: 'm16',
      step: 16,
      from: 'ue',
      to: 'amf_udm',
      label: 'PDU Session Release Request',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'teardown',
      color: '#f59e0b',
      description: 'User closes the browser or the UE enters idle state, triggering a PDU Session Release Request. The AMF forwards the SM message to the SMF to begin the session teardown procedure.',
      details: [
        'PDU Session Release Request',
        'SMF triggered'
      ],
      ref: 'TS 24.501'
    },
    {
      id: 'm17',
      step: 17,
      from: 'smf',
      to: 'pcf_chf',
      label: 'Nchf_ConvergedCharging_Release (final CDR)',
      interface: 'Nchf',
      protocol: 'HTTP/2',
      phase: 'teardown',
      color: '#c084fc',
      description: 'SMF reports final cumulative usage to CHF and terminates the online charging session. CHF generates a Charging Data Record for billing and closes all accounting associated with this PDU session.',
      details: [
        'Final usage: total bytes UL+DL',
        'CDR generated',
        'Charging session closed',
        'PCRF: session terminated'
      ],
      ref: 'TS 32.291'
    },
    {
      id: 'm18',
      step: 18,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Deletion',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'teardown',
      color: '#2dd4bf',
      description: 'SMF sends a PFCP Session Deletion Request to the UPF to remove all forwarding rules and release the UE IP address back to the pool. All GTP-U tunnels are released and the PDU session is fully terminated.',
      details: [
        'N4 Session Deletion',
        'UE IP returned to pool',
        'GTP-U tunnels released',
        'Session complete'
      ],
      ref: 'TS 29.244'
    }
  ]
};

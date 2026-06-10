import { CallFlow } from '../types';

export const e2eVolteSessionFlow: CallFlow = {
  id: 'e2e-volte-session',
  name: 'E2E: VoLTE Call with SRVCC Handover to CS',
  description: 'Complete VoLTE session: LTE attach, IMS registration, active voice call, and mid-call SRVCC handover to 2G/3G CS domain when LTE signal degrades — demonstrating voice continuity across radio access technologies.',
  ref: 'TS 23.401, TS 23.228, TS 23.216',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'VoLTE UE',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'VoLTE UE on LTE placing a call that survives a handover to CS domain.'
    },
    {
      id: 'enb_mme',
      label: 'eNB/MME',
      sublabel: 'LTE RAN + Core',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'LTE radio and EPC core handling attach, bearer setup, and SRVCC trigger.'
    },
    {
      id: 'pgw',
      label: 'PGW',
      sublabel: 'PDN Gateway',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'PGW providing IMS APN connectivity and GBR bearer for VoLTE.'
    },
    {
      id: 'ims',
      label: 'IMS Core',
      sublabel: 'CSCF + SCC-AS',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'IMS handling SIP registration, call setup, and session transfer for SRVCC.'
    },
    {
      id: 'called',
      label: 'Called UE',
      sublabel: 'Remote Party',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Remote party in the voice call — unaware of the SRVCC handover.'
    },
    {
      id: 'msc',
      label: 'MSC',
      sublabel: 'CS Voice Domain',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'MSC establishing the CS voice channel after SRVCC handover.'
    }
  ],
  phases: [
    {
      id: 'attach',
      label: 'LTE Attach',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'ims_reg',
      label: 'IMS Registration',
      color: '#c4b5fd',
      bgColor: 'rgba(167,139,250,0.07)',
      startStep: 4,
      endStep: 5
    },
    {
      id: 'call',
      label: 'VoLTE Call',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 6,
      endStep: 9
    },
    {
      id: 'media',
      label: 'Active VoLTE',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 10,
      endStep: 10
    },
    {
      id: 'srvcc',
      label: 'SRVCC to CS',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 11,
      endStep: 16
    },
    {
      id: 'cs_call',
      label: 'CS Voice Continues',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 17,
      endStep: 17
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'ue',
      to: 'enb_mme',
      label: 'LTE Attach + IMS PDN',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'attach',
      color: '#f59e0b',
      description: 'UE attaches to LTE and requests IMS APN PDN connection simultaneously. The combined Attach Request includes a PDN Connectivity Request targeting the IMS APN to set up the IMS bearer from the start.',
      details: [
        'Attach Request + PDN Connectivity Request (APN=ims)',
        'EPS-AKA authentication',
        'NAS security activation',
        'Default bearer established'
      ],
      ref: 'TS 23.401'
    },
    {
      id: 'm2',
      step: 2,
      from: 'pgw',
      to: 'enb_mme',
      label: 'IMS IP address allocated (IMS APN)',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'attach',
      color: '#fb923c',
      description: 'PGW allocates an IMS IP address for the UE and signals this back through SGW/MME to complete the IMS APN bearer. Attach is complete and the UE has both LTE data and an active IMS APN.',
      details: [
        'IMS APN bearer active',
        'IMS IP address assigned to UE',
        'Attach Accept: default bearer active'
      ],
      ref: 'TS 23.401'
    },
    {
      id: 'm3',
      step: 3,
      from: 'ue',
      to: 'enb_mme',
      label: 'Attach Complete + IMS bearer active',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'attach',
      color: '#f59e0b',
      description: 'UE acknowledges the Attach Accept, confirming receipt of the default and IMS bearers. LTE attach is fully complete and the UE is ready for IMS registration.',
      details: [
        'Attach Complete sent by UE',
        'LTE connected and registered',
        'IMS bearer ready for SIP signalling'
      ],
      ref: 'TS 23.401'
    },
    {
      id: 'm4',
      step: 4,
      from: 'ue',
      to: 'ims',
      label: 'SIP REGISTER (via LTE IMS APN)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'ims_reg',
      color: '#f472b6',
      description: 'UE initiates IMS registration using its assigned IMS IP over the LTE IMS APN. The P-CSCF is discovered via DHCP/DNS and the registration is secured with IMS-AKA authentication.',
      details: [
        'SIP REGISTER to P-CSCF',
        'P-Access-Network-Info: 3GPP-E-UTRAN',
        'IMS-AKA authentication challenge/response',
        '200 OK: registered'
      ],
      ref: 'TS 24.229'
    },
    {
      id: 'm5',
      step: 5,
      from: 'ims',
      to: 'ue',
      label: '200 OK (IMS Registered)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'ims_reg',
      color: '#a78bfa',
      description: 'IMS confirms successful registration by returning a 200 OK with service route and associated URIs. The UE is now fully IMS-registered and ready to place or receive VoLTE calls.',
      details: [
        '200 OK from S-CSCF',
        'P-Associated-URI included',
        'Service-Route header for future requests',
        'VoLTE capability ready'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm6',
      step: 6,
      from: 'ue',
      to: 'ims',
      label: 'SIP INVITE (VoLTE call)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'call',
      color: '#f472b6',
      description: 'UE places a VoLTE call by sending a SIP INVITE containing an AMR-WB SDP offer and SRTP crypto attributes. The P-CSCF forwards the INVITE into the IMS core for routing to the called party.',
      details: [
        'SIP INVITE with SDP offer',
        'SDP: m=audio AMR-WB',
        'P-Preferred-Identity header',
        'SRTP crypto attributes included'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm7',
      step: 7,
      from: 'ims',
      to: 'called',
      label: 'SIP INVITE (routed to called party)',
      interface: 'Mm',
      protocol: 'SIP',
      phase: 'call',
      color: '#a78bfa',
      description: 'IMS S-CSCF routes the INVITE toward the called party through the terminating IMS or PSTN gateway. The call is set up end-to-end via standard SIP session establishment.',
      details: [
        'Routing via S-CSCF and I-CSCF',
        'Terminating IMS or PSTN gateway selected',
        'SDP offer forwarded to called party'
      ],
      ref: 'TS 24.229'
    },
    {
      id: 'm8',
      step: 8,
      from: 'called',
      to: 'ims',
      label: '180 Ringing + 200 OK',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'call',
      color: '#34d399',
      description: 'Called party alerts (180 Ringing) and then answers the call (200 OK) with an SDP answer confirming codec and media parameters. The SIP dialog is now fully established.',
      details: [
        '180 Ringing provisional response',
        '200 OK with SDP answer',
        'SDP answer: AMR-WB codec confirmed',
        'SIP dialog established end-to-end'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm9',
      step: 9,
      from: 'enb_mme',
      to: 'pgw',
      label: 'Dedicated GBR bearer (5QI-1 VoLTE)',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'call',
      color: '#60a5fa',
      description: 'PCRF triggers establishment of a dedicated GBR bearer for VoLTE audio with QCI-1 and 12.2 kbps guaranteed bit rate. The bearer is signalled through PGW, SGW, MME, and eNB to ensure QoS for the voice call.',
      details: [
        'Dedicated EPS bearer: QCI=1 GBR=12.2kbps',
        'Rx interface: P-CSCF authorises bearer via PCRF',
        'E-RAB: dedicated DRB for voice established',
        'Bearer active on both UE and network side'
      ],
      ref: 'TS 23.401'
    },
    {
      id: 'm10',
      step: 10,
      from: 'ue',
      to: 'called',
      label: 'RTP/SRTP AMR-WB (VoLTE active)',
      interface: 'N3',
      protocol: 'RTP/SRTP',
      phase: 'media',
      color: '#2dd4bf',
      description: 'Active VoLTE call is in progress with both parties exchanging encrypted AMR-WB voice packets over the dedicated GBR bearer. Full HD voice quality is available on the 5QI-1 bearer.',
      details: [
        'AMR-WB 12.65 kbps SRTP media flow',
        '5QI-1 GBR bearer ensuring voice QoS',
        'Bidirectional RTP streams active',
        'High voice quality — HD Voice'
      ],
      ref: 'TS 26.114'
    },
    {
      id: 'm11',
      step: 11,
      from: 'ue',
      to: 'enb_mme',
      label: 'Measurement Report (B2: LTE weak CS strong)',
      interface: 'S1-MME',
      protocol: 'RRC',
      phase: 'srvcc',
      color: '#f59e0b',
      description: 'UE detects that LTE signal has degraded below the SRVCC threshold while 3G signal is above the handover threshold. The B2 event report triggers the eNB/MME to initiate SRVCC toward the 3G CS domain.',
      details: [
        'Event B2: RSRP-LTE < threshold1 AND RSCP-UTRAN > threshold2',
        'Target UTRAN cell identified: UARFCN + scrambling code',
        'Active VoLTE GBR bearer triggers SRVCC procedure',
        'SRVCC handover decision made at eNB/MME'
      ],
      ref: 'TS 36.331'
    },
    {
      id: 'm12',
      step: 12,
      from: 'enb_mme',
      to: 'msc',
      label: 'SRVCC HO Required + PS-CS Request (Sv)',
      interface: 'Sv',
      protocol: 'MAP',
      phase: 'srvcc',
      color: '#60a5fa',
      description: 'eNB/MME initiates the SRVCC procedure by contacting the MSC via the Sv interface with a PS-to-CS handover request. The MSC uses the STN-SR to prepare the IMS session transfer and allocates a 3G CS channel.',
      details: [
        'SRVCC Indication included in HO Required',
        'PS-CS Request sent via Sv interface to MSC',
        'STN-SR provided for IMS session transfer',
        'MSC allocates 3G CS voice channel for the UE'
      ],
      ref: 'TS 23.216'
    },
    {
      id: 'm13',
      step: 13,
      from: 'enb_mme',
      to: 'ue',
      label: 'RRC HO Command (to 3G UTRAN)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'srvcc',
      color: '#f59e0b',
      description: 'UE receives the inter-RAT handover command instructing it to release the LTE radio and camp on the prepared 3G UTRAN cell. The command carries the target cell identity and CS channel configuration.',
      details: [
        'RRC Connection Reconfiguration with HO command',
        'mobilityControlInfo: UTRAN target cell specified',
        'CS channel parameters embedded for 3G access',
        'UE suspends LTE and begins 3G RACH procedure'
      ],
      ref: 'TS 36.331'
    },
    {
      id: 'm14',
      step: 14,
      from: 'ue',
      to: 'msc',
      label: '3G RACH + Assignment Complete',
      interface: 'Uu',
      protocol: 'UMTS-RRC',
      phase: 'srvcc',
      color: '#f59e0b',
      description: 'UE accesses the 3G UTRAN cell via RACH, establishes the CS voice channel, and sends Assignment Complete to confirm successful radio-layer handover. CS voice path is now active between UE and MSC.',
      details: [
        'UTRAN RACH access on target cell',
        'CS channel assignment: TCH/AMR allocated',
        'Assignment Complete sent by UE',
        'CS voice path: UE to MSC established'
      ],
      ref: 'TS 25.331'
    },
    {
      id: 'm15',
      step: 15,
      from: 'msc',
      to: 'ims',
      label: 'SIP INVITE (SRVCC: STN-SR session transfer)',
      interface: 'Sv',
      protocol: 'SIP',
      phase: 'srvcc',
      color: '#818cf8',
      description: 'MSC contacts the IMS SCC-AS using the STN-SR to transfer the IMS session anchor from the PS (LTE) leg to the newly established CS leg. This is the core IMS Centralized Services access transfer operation.',
      details: [
        'SIP INVITE addressed to STN-SR at SCC-AS',
        'Access Transfer Information: CS access via UTRAN',
        'Replaces header identifies the original IMS PS dialog',
        'CS media endpoint at MSC included in SDP'
      ],
      ref: 'TS 24.237'
    },
    {
      id: 'm16',
      step: 16,
      from: 'ims',
      to: 'ims',
      label: 'SCC-AS: PS leg terminated CS leg active',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'srvcc',
      color: '#a78bfa',
      description: 'SCC-AS performs the access transfer by removing the PS IMS leg and anchoring the session to the CS leg at the MSC. The remote party continues the call without any interruption or awareness of the handover.',
      details: [
        'PS IMS leg removed from active session',
        'CS leg anchored at MSC media endpoint',
        'Remote party call continues uninterrupted',
        'SRVCC transparent to far end — no re-INVITE sent to called party'
      ],
      ref: 'TS 23.216'
    },
    {
      id: 'm17',
      step: 17,
      from: 'ue',
      to: 'called',
      label: 'CS AMR voice call (3G/2G radio)',
      interface: 'Uu',
      protocol: 'CS-Voice',
      phase: 'cs_call',
      color: '#f59e0b',
      description: 'Voice call continues seamlessly on the CS domain over 3G or 2G radio. The far-end party experienced no perceptible interruption. The call can be released via CS signalling when the conversation ends.',
      details: [
        'CS voice active on UTRAN/GERAN radio channel',
        'AMR codec negotiated for CS bearer',
        'Call continues with same remote party',
        'SRVCC complete: < 300 ms handover interruption target met'
      ],
      ref: 'TS 23.216'
    }
  ]
};

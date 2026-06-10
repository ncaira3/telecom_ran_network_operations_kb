import { CallFlow } from '../types';

export const imsMtVoiceCallFlow: CallFlow = {
  id: 'ims-mt-voice-call',
  name: 'IMS MT Voice Call (Terminating Side)',
  description: 'Mobile-terminated SIP INVITE arriving at the terminating IMS domain. Shows S-CSCF terminating service logic, P-CSCF QoS authorization via Rx, UE alerting, and call answer with media establishment.',
  ref: 'TS 23.228 §5.4.2, TS 24.229 §5.7',
  nodes: [
    {
      id: 'scscf_a',
      label: 'S-CSCF-A',
      sublabel: 'Orig. Serving CSCF',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Originating S-CSCF routing the INVITE toward the terminating domain.'
    },
    {
      id: 'scscf_b',
      label: 'S-CSCF-B',
      sublabel: 'Term. Serving CSCF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Terminating S-CSCF applying iFC terminating service logic and routing to terminating P-CSCF.'
    },
    {
      id: 'pcscf_b',
      label: 'P-CSCF-B',
      sublabel: 'Term. Proxy CSCF',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'Terminating P-CSCF authorizing QoS resources for the call via the Rx interface.'
    },
    {
      id: 'pcrf_b',
      label: 'P-CSCF/PCRF',
      sublabel: 'Policy Ctrl (Rx)',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'PCRF authorizing dedicated bearer for the incoming IMS voice call on the terminating side.'
    },
    {
      id: 'ue_b',
      label: 'UE-B',
      sublabel: 'Called UE',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Terminating UE receiving the incoming SIP INVITE, alerting the user, and answering.'
    }
  ],
  phases: [
    {
      id: 'invite_routing',
      label: 'INVITE Routing',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 4
    },
    {
      id: 'qos_auth',
      label: 'QoS Authorization',
      color: '#d8b4fe',
      bgColor: 'rgba(192,132,252,0.07)',
      startStep: 5,
      endStep: 6
    },
    {
      id: 'alerting',
      label: 'Alerting',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 7,
      endStep: 10
    },
    {
      id: 'answer',
      label: 'Call Answer',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 11,
      endStep: 15
    },
    {
      id: 'media',
      label: 'Media Active',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 16,
      endStep: 16
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'scscf_a',
      to: 'scscf_b',
      label: 'SIP INVITE (inter-domain routed)',
      interface: 'Mm',
      protocol: 'SIP',
      phase: 'invite_routing',
      description: 'The originating S-CSCF routes the SIP INVITE to the terminating S-CSCF. The Request-URI contains the called public identity (tel URI or SIP URI).',
      details: [
        'INVITE sip:called@example.com',
        'SDP offer (voice codecs: AMR-WB, AMR, EVS)',
        'Route header pointing to S-CSCF-B',
        'P-Asserted-Identity: caller'
      ],
      ref: 'RFC 3261, TS 24.229',
      color: '#f472b6'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'scscf_b',
      to: 'scscf_b',
      label: 'iFC evaluation (terminating trigger)',
      interface: 'ISC',
      protocol: 'Internal',
      phase: 'invite_routing',
      description: 'S-CSCF-B checks Initial Filter Criteria for terminating service logic. May invoke an Application Server (e.g., voicemail, call forwarding) before routing to the UE.',
      details: [
        'Trigger: Method=INVITE, Direction=terminating',
        'iFC matching',
        'Call forwarding check (if configured)',
        'Voicemail unconditional (if set)'
      ],
      ref: 'TS 29.228',
      color: '#34d399'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'scscf_b',
      to: 'pcscf_b',
      label: 'SIP INVITE (to terminating P-CSCF)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'invite_routing',
      description: 'S-CSCF-B forwards the INVITE to the P-CSCF serving the called UE. The P-CSCF inspects the SDP and prepares for QoS authorization.',
      details: [
        'INVITE forwarded',
        'SDP offer preserved',
        'P-Visited-Network-ID',
        'Route: P-CSCF-B address'
      ],
      ref: 'TS 24.229',
      color: '#f472b6'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'pcscf_b',
      to: 'ue_b',
      label: 'SIP INVITE (incoming call)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'invite_routing',
      description: 'P-CSCF-B delivers the SIP INVITE to the called UE. The UE extracts the SDP offer to determine codec and media parameters.',
      details: [
        'INVITE delivered to UE',
        'SDP offer: m=audio, codecs: AMR-WB/AMR',
        'a=rtpmap',
        'Caller ID in From/P-Asserted-Identity'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'pcscf_b',
      to: 'pcrf_b',
      label: 'AAR (Rx: authorize bearer for MT call)',
      interface: 'Rx',
      protocol: 'Diameter',
      phase: 'qos_auth',
      description: 'P-CSCF-B sends an AA-Request to the PCRF via the Rx interface requesting a dedicated EPS/5G bearer for the incoming voice call QoS.',
      details: [
        'AA-Request',
        'Media-Component-Description: audio',
        'Max-Requested-Bandwidth-UL/DL: 12.2 kbps',
        'Flow-Status: enabled',
        'Called-Asserted-Identity'
      ],
      ref: 'TS 29.214 (Rx)',
      color: '#818cf8'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'pcrf_b',
      to: 'pcscf_b',
      label: 'AAA (QoS authorized, bearer triggered)',
      interface: 'Rx',
      protocol: 'Diameter',
      phase: 'qos_auth',
      description: 'PCRF authorizes the QoS for the IMS voice bearer and pushes a PCC rule update to PGW/UPF to establish a dedicated bearer or QoS flow for the call.',
      details: [
        'AA-Answer: Result-Code=SUCCESS',
        'Authorized QoS: 5QI-1 (GBR voice)',
        'GBR: 12.2 kbps UL/DL',
        'Dedicated bearer trigger sent to PGW'
      ],
      ref: 'TS 29.214',
      color: '#c084fc'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'ue_b',
      to: 'pcscf_b',
      label: '180 Ringing',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'alerting',
      description: 'The called UE alerts the user (plays ringtone) and sends SIP 180 Ringing to indicate alerting has started. Early media may be established.',
      details: [
        '180 Ringing',
        'SDP (early media, if supported)',
        'Call-ID',
        'CSeq',
        'Contact: UE-B address'
      ],
      ref: 'RFC 3261',
      color: '#fb923c'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'pcscf_b',
      to: 'scscf_b',
      label: '180 Ringing',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'alerting',
      description: 'P-CSCF-B forwards the 180 Ringing toward S-CSCF-B and upstream. The caller side will receive early alerting indication.',
      details: [
        '180 Ringing forwarded',
        'Record-Route preserved',
        'To: tag added'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'scscf_b',
      to: 'scscf_a',
      label: '180 Ringing',
      interface: 'Mm',
      protocol: 'SIP',
      phase: 'alerting',
      description: 'Terminating S-CSCF forwards the 180 Ringing to the originating domain. Caller hears ringback tone.',
      details: [
        '180 Ringing',
        'Propagated back to originating network'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'scscf_b',
      to: 'pcscf_b',
      label: 'SIP PRACK (reliability)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'alerting',
      description: 'If 100rel is used (reliable provisional responses), the PRACK acknowledgement flows to confirm the 180 Ringing was received reliably.',
      details: [
        'PRACK for 180 Ringing',
        'RAck header',
        'Ensures no 180 re-transmission needed'
      ],
      ref: 'RFC 3262',
      color: '#f472b6'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'ue_b',
      to: 'pcscf_b',
      label: '200 OK (SDP answer — call accepted)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'answer',
      description: 'Called UE answers the call, returning a 200 OK with an SDP answer selecting the codec and confirming media parameters.',
      details: [
        '200 OK',
        'SDP answer: selected codec=AMR-WB',
        'a=rtpmap:97 AMR-WB',
        'Media port',
        'Crypto keys (SDES or DTLS-SRTP)'
      ],
      ref: 'RFC 3261',
      color: '#34d399'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'pcscf_b',
      to: 'scscf_b',
      label: '200 OK',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'answer',
      description: 'P-CSCF-B forwards 200 OK with SDP answer to S-CSCF-B and updates Rx session with final media parameters.',
      details: [
        '200 OK',
        'SDP answer',
        'P-CSCF updates Rx: finalizes GBR bearer parameters'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'scscf_b',
      to: 'scscf_a',
      label: '200 OK',
      interface: 'Mm',
      protocol: 'SIP',
      phase: 'answer',
      description: 'Terminating S-CSCF forwards 200 OK toward the originating domain completing the SDP offer/answer exchange.',
      details: [
        '200 OK with SDP answer propagated',
        'Call now accepted'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'scscf_a',
      to: 'ue_b',
      label: 'SIP ACK',
      interface: 'Mm',
      protocol: 'SIP',
      phase: 'answer',
      description: 'The ACK from the originating side flows through the IMS to confirm the 200 OK was received, completing the three-way handshake.',
      details: [
        'ACK',
        'Confirms dialog established',
        'No SDP in ACK (SDP already negotiated)'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'pcscf_b',
      to: 'ue_b',
      label: 'SIP ACK',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'answer',
      description: 'P-CSCF-B delivers the ACK to the called UE, completing the SIP dialog establishment. RTP media can now begin.',
      details: [
        'ACK delivered',
        'Dialog confirmed',
        'Media path established'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-16',
      step: 16,
      from: 'ue_b',
      to: 'scscf_a',
      label: 'RTP/SRTP Media (AMR-WB voice)',
      interface: 'N3',
      protocol: 'RTP/SRTP',
      phase: 'media',
      description: 'Bidirectional RTP voice media flows between the two UEs through the IMS media plane (via dedicated bearers). AMR-WB codec provides wideband HD voice quality.',
      details: [
        'Codec: AMR-WB 12.65 kbps',
        'RTP, SRTP (SDES or DTLS)',
        'Dedicated GBR bearer active (QCI/5QI-1)',
        'RTCP for quality monitoring'
      ],
      ref: 'RFC 3550, TS 26.114',
      color: '#2dd4bf'
    }
  ]
};

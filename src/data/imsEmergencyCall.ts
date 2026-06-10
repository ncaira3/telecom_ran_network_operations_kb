import { CallFlow } from '../types';

export const imsEmergencyCallFlow: CallFlow = {
  id: 'ims-emergency-call',
  name: 'IMS Emergency Call (urn:service:sos)',
  description: 'UE initiates a SIP INVITE to the emergency service URN. P-CSCF routes to the E-CSCF which retrieves the UE location and routes to the appropriate PSAP (Public Safety Answering Point).',
  ref: 'TS 23.228 §5.4.7, TS 23.167',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'Emergency Caller',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE dialing an emergency number (e.g., 911, 112); IMS maps it to urn:service:sos.'
    },
    {
      id: 'pcscf',
      label: 'P-CSCF',
      sublabel: 'Proxy CSCF',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'P-CSCF that detects the emergency INVITE and routes to the E-CSCF.'
    },
    {
      id: 'ecscf',
      label: 'E-CSCF',
      sublabel: 'Emergency CSCF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Emergency CSCF that handles emergency routing, contacts LRF for UE location, and routes to PSAP.'
    },
    {
      id: 'lrf',
      label: 'LRF',
      sublabel: 'Location Retrieval Function',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'Retrieves or estimates UE geographic location to assist emergency routing and PSAP context.'
    },
    {
      id: 'psap',
      label: 'PSAP',
      sublabel: 'Emergency Answering Point',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Public Safety Answering Point — the emergency dispatch center receiving the call.'
    }
  ],
  phases: [
    {
      id: 'emergency_invite',
      label: 'Emergency INVITE',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 1,
      endStep: 4
    },
    {
      id: 'location',
      label: 'Location Retrieval',
      color: '#c4b5fd',
      bgColor: 'rgba(167,139,250,0.07)',
      startStep: 5,
      endStep: 6
    },
    {
      id: 'routing',
      label: 'PSAP Routing',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 7,
      endStep: 8
    },
    {
      id: 'answer',
      label: 'Call Answer',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 9,
      endStep: 13
    },
    {
      id: 'media',
      label: 'Emergency Media',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 14,
      endStep: 14
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'pcscf',
      label: 'SIP INVITE (urn:service:sos)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'emergency_invite',
      description: 'UE sends SIP INVITE to the emergency service URN. The P-Access-Network-Info header carries the UE location and access type. Emergency calls must be allowed even for unregistered UEs.',
      details: [
        'Request-URI: urn:service:sos',
        'P-Access-Network-Info: cell-id + location',
        'Priority: emergency',
        'Resource-Priority: esnet.1',
        'Emergency indication'
      ],
      ref: 'RFC 5031, TS 24.229 §5.1.6A',
      color: '#f472b6'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'pcscf',
      to: 'ecscf',
      label: 'SIP INVITE (emergency routing)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'emergency_invite',
      description: 'P-CSCF detects the emergency URN, bypasses normal S-CSCF routing, and forwards directly to the E-CSCF. P-CSCF also triggers emergency bearer QoS setup.',
      details: [
        'Routed to E-CSCF (configured emergency route)',
        'Emergency bearer pre-emption priority',
        'P-Emergency-Info header',
        'Bypasses normal iFC'
      ],
      ref: 'TS 24.229 §5.1.6A',
      color: '#f472b6'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'ecscf',
      to: 'ecscf',
      label: 'Emergency routing decision',
      interface: 'ISC',
      protocol: 'Internal',
      phase: 'emergency_invite',
      description: 'E-CSCF determines the appropriate PSAP based on the UE location. It contacts the LRF to obtain or verify precise UE location before routing.',
      details: [
        'Emergency routing table lookup',
        'Location-based PSAP selection',
        'PSAP URI determination',
        'LRF contact for location accuracy'
      ],
      ref: 'TS 23.167 §7.6',
      color: '#34d399'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'ecscf',
      to: 'lrf',
      label: 'Location Request (emergency)',
      interface: 'ISC',
      protocol: 'SIP/HTTP',
      phase: 'emergency_invite',
      description: 'E-CSCF requests the UE geographic location from the LRF using the location information available from the P-CSCF or by triggering positioning.',
      details: [
        'INVITE or HTTP location request',
        'UE identity (IMPU/IMPI)',
        'Location requested: emergency routing',
        'Method: Cell-ID or GPS'
      ],
      ref: 'TS 23.167, TS 36.305',
      color: '#34d399'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'lrf',
      to: 'ecscf',
      label: 'UE Location Response (lat/lon)',
      interface: 'ISC',
      protocol: 'SIP/HTTP',
      phase: 'location',
      description: 'LRF returns the UE geographic location to E-CSCF. The location is used for PSAP selection and will be forwarded to the PSAP as emergency context.',
      details: [
        'UE Location: latitude/longitude',
        'Accuracy estimate',
        'Location method: GPS/Cell-ID',
        'Altitude (if available)',
        'Location included in INVITE to PSAP'
      ],
      ref: 'TS 23.167',
      color: '#a78bfa'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'ecscf',
      to: 'ecscf',
      label: 'PSAP selection based on location',
      interface: 'ISC',
      protocol: 'Internal',
      phase: 'location',
      description: 'E-CSCF selects the appropriate PSAP SIP URI based on the UE geographic coordinates, using a routing database (ESRP in NENA i3 / ECRF in 3GPP).',
      details: [
        'PSAP URI resolved from location',
        'Emergency Service Routing Proxy (ESRP)',
        'ECRF/LoST protocol',
        'PSAP: sip:emergency@psap.example.org'
      ],
      ref: 'TS 23.167, NENA i3',
      color: '#34d399'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'ecscf',
      to: 'psap',
      label: 'SIP INVITE (emergency call with location)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'routing',
      description: 'E-CSCF forwards the emergency INVITE to the selected PSAP, including the UE location in the Geolocation header and caller identity.',
      details: [
        'INVITE to PSAP URI',
        'Geolocation: <cid:location@ecscf.example.net>',
        'P-Asserted-Identity: caller',
        'Priority: emergency',
        'Location by reference + value'
      ],
      ref: 'RFC 6442, TS 23.167',
      color: '#f472b6'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'psap',
      to: 'ecscf',
      label: '100 Trying',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'routing',
      description: 'PSAP returns 100 Trying to acknowledge receipt of the emergency call and indicate it is processing the routing.',
      details: [
        '100 Trying',
        'Call received at emergency dispatch',
        'Dispatcher being alerted'
      ],
      ref: 'RFC 3261',
      color: '#fb923c'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'psap',
      to: 'ecscf',
      label: '180 Ringing',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'answer',
      description: 'PSAP dispatcher alerts and sends 180 Ringing back through the IMS chain to the calling UE.',
      details: [
        '180 Ringing',
        'Emergency dispatcher alerted',
        'Ringback tone to UE'
      ],
      ref: 'RFC 3261',
      color: '#fb923c'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'ecscf',
      to: 'pcscf',
      label: '180 Ringing',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'answer',
      description: 'E-CSCF forwards the 180 Ringing to P-CSCF.',
      details: [
        '180 Ringing propagated',
        'Early dialog'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'pcscf',
      to: 'ue',
      label: '180 Ringing',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'answer',
      description: 'UE receives the 180 Ringing and hears ringback tone indicating the emergency dispatcher is being connected.',
      details: [
        '180 Ringing',
        'UE: ringback tone',
        'Emergency call connected to PSAP'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'psap',
      to: 'ecscf',
      label: '200 OK (emergency call answered)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'answer',
      description: 'PSAP dispatcher answers the emergency call, returning 200 OK with SDP answer. The two-way audio path is now established.',
      details: [
        '200 OK',
        'SDP answer: emergency audio codec',
        'Dispatcher ready',
        'Location information visible to dispatcher'
      ],
      ref: 'RFC 3261',
      color: '#34d399'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'pcscf',
      to: 'ue',
      label: '200 OK (connected to PSAP)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'answer',
      description: 'UE receives 200 OK confirming the emergency call is connected. The UE sends ACK to finalize the dialog.',
      details: [
        '200 OK',
        'UE sends SIP ACK',
        'Two-way audio established with PSAP'
      ],
      ref: 'RFC 3261',
      color: '#34d399'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'ue',
      to: 'psap',
      label: 'RTP Emergency Voice',
      interface: 'N3',
      protocol: 'RTP/SRTP',
      phase: 'media',
      description: 'Bidirectional RTP emergency voice media flows between the UE and the PSAP dispatcher. The call is treated with highest priority QoS throughout the network.',
      details: [
        'RTP/SRTP voice',
        'Emergency QoS: highest pre-emption priority (ARP 1)',
        'Codec: AMR or G.711',
        'PSAP can callback on same connection'
      ],
      ref: 'RFC 3550, TS 23.167',
      color: '#2dd4bf'
    }
  ]
};

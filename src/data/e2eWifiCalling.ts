import { CallFlow } from '../types';

export const e2eWifiCallingFlow: CallFlow = {
  id: 'e2e-wifi-calling',
  name: 'E2E: Wi-Fi Calling (ePDG → IMS → Voice Call)',
  description: 'Complete Wi-Fi calling journey from UE connecting to public Wi-Fi through ePDG IKEv2/IPsec tunnel, IMS PDN connectivity, IMS registration, and a complete MO voice call — all over Wi-Fi without any LTE/NR coverage.',
  ref: 'TS 23.402, TS 23.228, TS 26.114',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'Wi-Fi Caller',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE using Wi-Fi calling with no LTE/NR coverage.'
    },
    {
      id: 'wifi',
      label: 'Wi-Fi AP',
      sublabel: 'Untrusted Wi-Fi',
      color: '#94a3b8',
      bgColor: '#1e293b',
      description: 'Public Wi-Fi access point providing IP connectivity to the UE.'
    },
    {
      id: 'epdg',
      label: 'ePDG',
      sublabel: 'Wi-Fi Gateway',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'ePDG terminating IKEv2/IPsec and connecting to PGW via S2b.'
    },
    {
      id: 'pgw',
      label: 'PGW',
      sublabel: 'PDN Gateway',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'PGW providing IMS APN connectivity via S2b from ePDG.'
    },
    {
      id: 'ims',
      label: 'IMS Core',
      sublabel: 'P-CSCF + S-CSCF',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'IMS handling SIP registration and voice call routing.'
    },
    {
      id: 'called',
      label: 'Called UE',
      sublabel: 'Any network',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Remote party receiving the Wi-Fi call (on any network).'
    }
  ],
  phases: [
    {
      id: 'wifi_conn',
      label: 'Wi-Fi Connect',
      color: '#c7d2fe',
      bgColor: 'rgba(129,140,248,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'ipsec',
      label: 'ePDG IPsec',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 3,
      endStep: 6
    },
    {
      id: 'ims_reg',
      label: 'IMS Registration',
      color: '#c4b5fd',
      bgColor: 'rgba(167,139,250,0.07)',
      startStep: 7,
      endStep: 9
    },
    {
      id: 'call',
      label: 'MO Voice Call',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 10,
      endStep: 15
    },
    {
      id: 'media',
      label: 'Active Call',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 16,
      endStep: 16
    },
    {
      id: 'teardown',
      label: 'Call End',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 17,
      endStep: 18
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'ue',
      to: 'wifi',
      label: 'Wi-Fi Association (802.11)',
      interface: 'SWu',
      protocol: '802.11',
      phase: 'wifi_conn',
      color: '#94a3b8',
      description: 'UE associates with Wi-Fi AP and obtains a local IP address via DHCP. No 3GPP radio coverage is required at this stage, making Wi-Fi the sole access medium for all subsequent signalling and media.',
      details: [
        '802.11 association request/response',
        'WPA3 or open network authentication',
        'DHCP: local IP address assigned to UE',
        'No 3GPP coverage needed'
      ],
      ref: 'IEEE 802.11'
    },
    {
      id: 'm2',
      step: 2,
      from: 'ue',
      to: 'ue',
      label: 'ePDG discovery via DNS',
      interface: 'SWu',
      protocol: 'Internal',
      phase: 'wifi_conn',
      color: '#f59e0b',
      description: 'UE resolves the home ePDG address using a DNS NAPTR query for the well-known FQDN epdg.epc.mncXXX.mccXXX.pub.3gppnetwork.org. The resolved IP is used as the IKEv2 responder address for tunnel establishment.',
      details: [
        'DNS NAPTR query for ePDG FQDN',
        'Home PLMN ePDG selected based on IMSI',
        'ePDG IP address resolved',
        'IKEv2 initiation ready'
      ],
      ref: 'TS 24.302'
    },
    {
      id: 'm3',
      step: 3,
      from: 'ue',
      to: 'epdg',
      label: 'IKEv2 IKE_SA_INIT + EAP-AKA auth',
      interface: 'SWu',
      protocol: 'IKEv2/EAP-AKA',
      phase: 'ipsec',
      color: '#818cf8',
      description: 'UE initiates IKEv2 toward ePDG with EAP-AKA authentication using USIM credentials. The ePDG relays EAP challenges to the 3GPP-AAA server and HSS for verification, completing mutual authentication before any tunnel is established.',
      details: [
        'IKE_SA_INIT: DH key exchange and cipher negotiation',
        'IKE_AUTH: EAP-AKA challenge (RAND/AUTN) from HSS',
        'USIM verifies AUTN and computes RES',
        'EAP-Success: MSK derived for IPsec keying'
      ],
      ref: 'RFC 7296, TS 24.302'
    },
    {
      id: 'm4',
      step: 4,
      from: 'epdg',
      to: 'pgw',
      label: 'Create Session Request (S2b IMS APN)',
      interface: 'S2b',
      protocol: 'GTPv2-C',
      phase: 'ipsec',
      color: '#818cf8',
      description: 'After EAP-AKA success, ePDG sends a GTPv2-C Create Session Request to the PGW for the IMS APN using the IMSI obtained from the AAA server. This establishes the PDN connection that will carry all IMS signalling and media traffic.',
      details: [
        'Create Session Request: APN=ims',
        'IMSI from AAA authentication context',
        'UE IMS IP address requested from PGW'
      ],
      ref: 'TS 29.274'
    },
    {
      id: 'm5',
      step: 5,
      from: 'pgw',
      to: 'epdg',
      label: 'Create Session Response (IMS IP + TEID)',
      interface: 'S2b',
      protocol: 'GTPv2-C',
      phase: 'ipsec',
      color: '#fb923c',
      description: 'PGW allocates an IMS IP address from the IMS APN pool and returns it along with the GTP-U TEID in the Create Session Response. The ePDG will relay this IP to the UE as the inner address of the IPsec tunnel.',
      details: [
        'IMS IP address allocated and assigned',
        'PGW GTP-U TEID for S2b data plane',
        'IMS APN PDN connection successfully established'
      ],
      ref: 'TS 29.274'
    },
    {
      id: 'm6',
      step: 6,
      from: 'epdg',
      to: 'ue',
      label: 'IKEv2 Child SA (IPsec tunnel active)',
      interface: 'SWu',
      protocol: 'IKEv2',
      phase: 'ipsec',
      color: '#818cf8',
      description: 'ePDG completes IKEv2 negotiation by establishing the IPsec Child SA and delivering the IMS IP to the UE as the inner tunnel address. All subsequent IMS traffic — SIP and RTP — travels encrypted through this tunnel over the public Wi-Fi path.',
      details: [
        'IPsec Child SA: AES-256-GCM encryption',
        'Inner IP: IMS address delivered from PGW',
        'All SIP and RTP traffic encrypted through tunnel',
        'Traffic path: Wi-Fi -> ePDG (IPsec) -> PGW -> IMS'
      ],
      ref: 'RFC 7296'
    },
    {
      id: 'm7',
      step: 7,
      from: 'ue',
      to: 'ims',
      label: 'SIP REGISTER (via ePDG path)',
      interface: 'SWu',
      protocol: 'SIP/TLS/IPsec',
      phase: 'ims_reg',
      color: '#f472b6',
      description: 'UE registers with IMS using the IMS IP obtained through the ePDG tunnel. The SIP REGISTER includes a P-Access-Network-Info header advertising Wi-Fi access type, allowing the IMS to apply the appropriate Wi-Fi calling policies.',
      details: [
        'SIP REGISTER with Expires: 600',
        'P-Access-Network-Info: IEEE-802.11',
        'IMS registration procedure identical to cellular path',
        'P-CSCF address: same as configured for LTE registration'
      ],
      ref: 'TS 24.229'
    },
    {
      id: 'm8',
      step: 8,
      from: 'ims',
      to: 'ims',
      label: 'P-CSCF → S-CSCF → HSS auth + 401 challenge',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'ims_reg',
      color: '#a78bfa',
      description: 'P-CSCF forwards the REGISTER to S-CSCF, which queries the HSS via Cx for authentication vectors and challenges the UE with a 401 Unauthorized. The UE re-registers with the computed credentials to complete IMS-AKA or SIP Digest authentication.',
      details: [
        'Cx UAR/UAA: S-CSCF assignment confirmed',
        'Cx MAR/MAA: authentication vectors fetched from HSS',
        '401 Unauthorized challenge sent to UE',
        'UE re-REGISTERs with computed credentials'
      ],
      ref: 'TS 29.228'
    },
    {
      id: 'm9',
      step: 9,
      from: 'ims',
      to: 'ue',
      label: '200 OK (IMS Registered via Wi-Fi)',
      interface: 'SWu',
      protocol: 'SIP/TLS/IPsec',
      phase: 'ims_reg',
      color: '#a78bfa',
      description: 'IMS registration completes successfully and S-CSCF returns 200 OK with Service-Route and P-Associated-URI headers. The UE is now fully reachable for incoming and outgoing Wi-Fi calls without any LTE/NR radio coverage.',
      details: [
        '200 OK confirming IMS registration',
        'P-Associated-URI: registered public identities',
        'Service-Route: outbound routing for in-dialog requests',
        'Wi-Fi calling fully active',
        'No LTE/NR coverage required'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm10',
      step: 10,
      from: 'ue',
      to: 'ims',
      label: 'SIP INVITE (MO call via Wi-Fi)',
      interface: 'SWu',
      protocol: 'SIP/TLS/IPsec',
      phase: 'call',
      color: '#f472b6',
      description: 'UE initiates a mobile-originated voice call over the Wi-Fi path by sending a SIP INVITE with an SDP offer advertising AMR-WB codec. The INVITE travels through the IPsec tunnel to the ePDG and onward to the IMS P-CSCF.',
      details: [
        'INVITE to called party URI',
        'SDP offer: m=audio with AMR-WB codec',
        'SRTP crypto attributes included in SDP',
        'Via the Wi-Fi/ePDG/PGW path to IMS',
        'Wi-Fi APs may apply WMM AC_VO for voice priority'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm11',
      step: 11,
      from: 'ims',
      to: 'ims',
      label: 'IMS routing (S-CSCF-A → S-CSCF-B)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'call',
      color: '#a78bfa',
      description: 'Originating S-CSCF applies the caller\'s initial Filter Criteria, routes the INVITE via I-CSCF to the terminating S-CSCF serving the called party. Each hop adds a Record-Route header to remain on the signalling path for subsequent requests.',
      details: [
        'Originating iFC evaluated and applied',
        'Routing via I-CSCF to terminating domain',
        'Terminating S-CSCF selected for called party'
      ],
      ref: 'TS 24.229'
    },
    {
      id: 'm12',
      step: 12,
      from: 'ims',
      to: 'called',
      label: 'SIP INVITE (incoming call)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'call',
      color: '#f472b6',
      description: 'Terminating S-CSCF delivers the INVITE to the called UE via its P-CSCF on whatever access network the called party is attached to, be it cellular or Wi-Fi. The SDP offer from the calling UE is propagated intact for the called UE to evaluate.',
      details: [
        'INVITE delivered to called party',
        'SDP offer propagated to called UE',
        'Called UE alerts the user (ring)'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm13',
      step: 13,
      from: 'called',
      to: 'ims',
      label: '180 Ringing',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'call',
      color: '#34d399',
      description: 'Called UE is alerting the user and returns 180 Ringing, which propagates back through the IMS signalling chain to the calling UE. The calling UE can play a local ringback tone to the user while waiting for the call to be answered.',
      details: [
        '180 Ringing provisional response',
        'Ringback tone played at calling UE'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm14',
      step: 14,
      from: 'called',
      to: 'ims',
      label: '200 OK (answered)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'call',
      color: '#34d399',
      description: 'Called party answers the call and returns 200 OK containing the SDP answer that confirms the agreed codec and media addresses. This final response completes the SDP offer/answer negotiation and enables the RTP media path to be established.',
      details: [
        '200 OK final response',
        'SDP answer: AMR-WB codec confirmed'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm15',
      step: 15,
      from: 'ue',
      to: 'ims',
      label: 'SIP ACK',
      interface: 'SWu',
      protocol: 'SIP/TLS/IPsec',
      phase: 'call',
      color: '#f472b6',
      description: 'UE sends SIP ACK end-to-end to complete the INVITE three-way handshake. The ACK confirms receipt of the 200 OK and signals to all proxies and the called UE that the dialog is fully established and RTP can flow.',
      details: [
        'ACK completing the SIP three-way handshake',
        'Dialog fully established',
        'Wi-Fi QoS: WMM AC_VO applied for voice traffic'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm16',
      step: 16,
      from: 'ue',
      to: 'called',
      label: 'RTP/SRTP AMR-WB (via Wi-Fi → ePDG → IMS)',
      interface: 'SWu',
      protocol: 'RTP/SRTP',
      phase: 'media',
      color: '#2dd4bf',
      description: 'Bidirectional AMR-WB voice media flows from the UE through the IPsec tunnel to the ePDG, onward through the PGW and IMS P-CSCF media path to the called party. SRTP ensures end-to-end security for all voice packets over the public Wi-Fi access.',
      details: [
        'AMR-WB 12.65 kbps SRTP encrypted voice',
        'Path: Wi-Fi -> ePDG (IPsec) -> PGW -> P-CSCF -> RTP',
        'Wi-Fi QoS: WMM AC_VO priority for voice traffic',
        'One-way latency target: < 150 ms end-to-end'
      ],
      ref: 'TS 26.114'
    },
    {
      id: 'm17',
      step: 17,
      from: 'ue',
      to: 'ims',
      label: 'SIP BYE',
      interface: 'SWu',
      protocol: 'SIP/TLS/IPsec',
      phase: 'teardown',
      color: '#f472b6',
      description: 'UE terminates the call by sending a SIP BYE via the Wi-Fi/ePDG path, which tears down the SIP dialog and causes all nodes to stop RTP and release associated resources. The BYE follows the dialog route set established during call setup.',
      details: [
        'SIP BYE terminating the dialog',
        'Dialog terminated at all IMS nodes',
        'RTP media streams stopped'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm18',
      step: 18,
      from: 'epdg',
      to: 'ue',
      label: 'IPsec SA released (if call was only session)',
      interface: 'SWu',
      protocol: 'IKEv2',
      phase: 'teardown',
      color: '#818cf8',
      description: 'If the completed call was the only active IMS session, the ePDG and UE exchange an IKEv2 INFORMATIONAL DELETE to tear down the IPsec Child SA and release the S2b PDN connection at the PGW. If other IMS sessions exist, the tunnel is kept alive for reuse.',
      details: [
        'IKEv2 INFORMATIONAL DELETE or keep-alive decision',
        'IPsec tunnel maintained if further IMS sessions expected',
        'S2b GTP session released at PGW when no remaining IMS traffic'
      ],
      ref: 'RFC 7296'
    }
  ]
};

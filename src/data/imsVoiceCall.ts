import { CallFlow } from '../types';

export const imsVoiceCallFlow: CallFlow = {
  id: 'ims-voice-call',
  name: 'IMS MO Voice Call (VoLTE/VoNR)',
  description: 'Mobile-originated SIP INVITE call setup through the IMS core, including media negotiation (SDP offer/answer), ringing, and call answer — terminating at a called UE in the same IMS domain.',
  ref: 'TS 23.228 §5.4.1',
  nodes: [
    {
      id: 'ue_a',
      label: 'UE-A',
      sublabel: 'Calling UE',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Originating UE placing the call.'
    },
    {
      id: 'pcscf_a',
      label: 'P-CSCF-A',
      sublabel: 'Orig. Proxy CSCF',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'P-CSCF serving the calling UE; forwards INVITE toward S-CSCF.'
    },
    {
      id: 'scscf_a',
      label: 'S-CSCF-A',
      sublabel: 'Orig. Serving CSCF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Originating S-CSCF; applies originating service logic and routes the INVITE.'
    },
    {
      id: 'scscf_b',
      label: 'S-CSCF-B',
      sublabel: 'Term. Serving CSCF',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'Terminating S-CSCF; applies terminating service logic and routes to terminating P-CSCF.'
    },
    {
      id: 'pcscf_b',
      label: 'P-CSCF-B',
      sublabel: 'Term. Proxy CSCF',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'P-CSCF serving the called UE; delivers INVITE and collects responses.'
    },
    {
      id: 'ue_b',
      label: 'UE-B',
      sublabel: 'Called UE',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Terminating UE receiving the incoming call.'
    }
  ],
  phases: [
    {
      id: 'invite',
      label: 'INVITE',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 5
    },
    {
      id: 'provisional',
      label: 'Provisional',
      color: '#c4b5fd',
      bgColor: 'rgba(167,139,250,0.07)',
      startStep: 6,
      endStep: 10
    },
    {
      id: 'answer',
      label: 'Answer',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 11,
      endStep: 15
    },
    {
      id: 'media',
      label: 'Media',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 16,
      endStep: 17
    },
    {
      id: 'release',
      label: 'Release',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 18,
      endStep: 20
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue_a',
      to: 'pcscf_a',
      label: 'SIP INVITE (SDP offer, called URI)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'invite',
      description: 'UE-A initiates the call by sending a SIP INVITE containing an SDP offer with the media capabilities and the URI of the called party. This is the first hop of the originating call leg, secured over TLS on the Gm interface between the UE and its assigned P-CSCF.',
      details: [
        'Method: INVITE',
        'SDP: Offer with AMR-WB codec and RTP port',
        'Request-URI: sip:called-party@ims-domain',
        'Via: SIP/2.0/TLS ue-a-contact',
        'Contact: sip:ue-a@pcscf-a',
        'Route: P-CSCF-A, S-CSCF-A (pre-loaded route set)'
      ],
      ref: 'TS 24.229 §5.1.1.1',
      color: '#f472b6'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'pcscf_a',
      to: 'scscf_a',
      label: 'SIP INVITE (forwarded)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'invite',
      description: 'P-CSCF-A proxies the INVITE onward to the originating S-CSCF after performing integrity checks and adding its own Via header. The P-CSCF may also insert P-Access-Network-Info and P-Charging-Vector headers for policy and charging purposes.',
      details: [
        'Method: INVITE (forwarded)',
        'Via: P-CSCF-A added to Via chain',
        'P-Access-Network-Info: 3GPP-NR; utran-cell-id-3gpp',
        'P-Charging-Vector: icid inserted',
        'Record-Route: P-CSCF-A inserts itself',
        'Route: S-CSCF-A (from registration)'
      ],
      ref: 'TS 24.229 §5.2.6.1',
      color: '#f472b6'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'scscf_a',
      to: 'scscf_b',
      label: 'SIP INVITE (routed to term. domain)',
      interface: 'Mm',
      protocol: 'SIP',
      phase: 'invite',
      description: 'Originating S-CSCF-A executes originating Initial Filter Criteria (iFC) triggering any originating Application Servers, then resolves the terminating domain via DNS ENUM lookup and forwards the INVITE over the Mm interface toward the terminating S-CSCF. The S-CSCF adds its own Record-Route to remain on the signalling path.',
      details: [
        'Method: INVITE (inter-domain)',
        'Route: resolved via DNS/ENUM to S-CSCF-B',
        'iFC: originating service logic applied',
        'Record-Route: S-CSCF-A inserted',
        'P-Asserted-Identity: verified caller identity',
        'Max-Forwards: decremented'
      ],
      ref: 'TS 24.229 §5.4.1.2',
      color: '#f472b6'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'scscf_b',
      to: 'pcscf_b',
      label: 'SIP INVITE (to term. P-CSCF)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'invite',
      description: 'Terminating S-CSCF-B applies terminating iFC, potentially invoking a terminating Application Server, then routes the INVITE to the P-CSCF serving UE-B using the registered contact information retrieved from the HSS. S-CSCF-B inserts itself in Record-Route to stay on the path for subsequent requests.',
      details: [
        'Method: INVITE (to terminating P-CSCF)',
        'Route: P-CSCF-B from UE-B registration binding',
        'iFC: terminating service logic applied',
        'Record-Route: S-CSCF-B inserted',
        'Request-URI: gruu or contact of UE-B',
        'P-Called-Party-ID: called party asserted'
      ],
      ref: 'TS 24.229 §5.4.1.3',
      color: '#f472b6'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'pcscf_b',
      to: 'ue_b',
      label: 'SIP INVITE (incoming call)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'invite',
      description: 'P-CSCF-B delivers the INVITE to UE-B over the TLS-secured Gm interface, completing the signalling path from caller to callee. The UE-B now has the full SDP offer and can alert the user of an incoming call.',
      details: [
        'Method: INVITE (delivered to UE-B)',
        'SDP: Offer from UE-A (codecs, ports)',
        'Alert-Info: ring tone hint if present',
        'P-Asserted-Identity: caller identity for display',
        'Privacy: applied per caller preference',
        'Contact: P-CSCF-B as next hop'
      ],
      ref: 'TS 24.229 §5.4.1.3',
      color: '#f472b6'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'ue_b',
      to: 'pcscf_b',
      label: '100 Trying',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'provisional',
      description: 'UE-B immediately responds with a 100 Trying provisional response to stop retransmission of the INVITE by the previous hop. This is a hop-by-hop response and is not forwarded beyond P-CSCF-B.',
      details: [
        'Status: 100 Trying',
        'Via: echoes top Via from INVITE',
        'Scope: hop-by-hop only (not forwarded end-to-end)',
        'Purpose: suppress INVITE retransmissions',
        'CSeq: matches INVITE CSeq',
        'Call-ID: matches originating Call-ID'
      ],
      ref: 'TS 24.229 §5.4.1.4',
      color: '#fb923c'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'pcscf_b',
      to: 'scscf_b',
      label: '100 Trying',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'provisional',
      description: 'P-CSCF-B generates its own 100 Trying back toward S-CSCF-B to suppress retransmissions on the Mw leg. This is a locally generated provisional response, not a relay of the UE response.',
      details: [
        'Status: 100 Trying',
        'Generated by: P-CSCF-B autonomously',
        'Scope: Mw leg suppression only',
        'Via: top Via popped to target S-CSCF-B',
        'CSeq: matches INVITE',
        'Purpose: stop Mw-leg retransmissions'
      ],
      ref: 'TS 24.229 §5.4.1.4',
      color: '#fb923c'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'ue_b',
      to: 'pcscf_b',
      label: '180 Ringing',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'provisional',
      description: 'Once UE-B alerts the user (rings), it sends a 180 Ringing provisional response to indicate the call is being presented to the called party. This triggers early media or ringback tone generation at the originating side.',
      details: [
        'Status: 180 Ringing',
        'Contact: UE-B direct contact URI',
        'To-tag: assigned for early dialog',
        'RSeq: present if 100rel supported (PRACK required)',
        'Allow: supported SIP methods',
        'Record-Route: copied from INVITE for dialog'
      ],
      ref: 'TS 24.229 §5.4.1.4',
      color: '#fb923c'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'pcscf_b',
      to: 'scscf_b',
      label: '180 Ringing',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'provisional',
      description: 'P-CSCF-B proxies the 180 Ringing toward S-CSCF-B following the Via chain established by the original INVITE. The response travels back along the Record-Route path so each proxy can perform charging or policy actions.',
      details: [
        'Status: 180 Ringing (proxied)',
        'Via: P-CSCF-B pops its own Via',
        'P-Charging-Vector: updated with terminating info',
        'To-tag: early dialog tag forwarded',
        'Record-Route: preserved from INVITE',
        'Route back: follows Via headers toward S-CSCF-A'
      ],
      ref: 'TS 24.229 §5.4.1.4',
      color: '#fb923c'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'scscf_b',
      to: 'ue_a',
      label: '180 Ringing (via S-CSCF-A, P-CSCF-A)',
      interface: 'Mm',
      protocol: 'SIP/TLS',
      phase: 'provisional',
      description: 'The 180 Ringing traverses S-CSCF-B, the Mm inter-domain link, S-CSCF-A, and P-CSCF-A before finally reaching UE-A, which can now play a ringback tone to the calling user. This completes the early dialog establishment end-to-end.',
      details: [
        'Status: 180 Ringing (end-to-end)',
        'Path: S-CSCF-B → S-CSCF-A → P-CSCF-A → UE-A',
        'Early dialog: established with To-tag',
        'Ringback: UE-A may play local ringback',
        'PRACK: may follow if 100rel negotiated',
        'Charging: CDR generation begins at S-CSCFs'
      ],
      ref: 'TS 24.229 §5.4.1.4',
      color: '#fb923c'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'ue_b',
      to: 'pcscf_b',
      label: '200 OK (SDP answer — answered)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'answer',
      description: 'When UE-B user answers the call, UE-B sends a 200 OK containing the SDP answer that completes the offer/answer media negotiation. The SDP answer selects the agreed codec and media address, enabling the RTP media path to be established.',
      details: [
        'Status: 200 OK',
        'SDP: Answer — selected codec AMR-WB, RTP port',
        'Contact: UE-B dialog contact',
        'To-tag: confirmed dialog tag',
        'Supported: 100rel, timer, replaces',
        'Session-Expires: session refresh interval'
      ],
      ref: 'TS 24.229 §5.4.1.5',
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
      description: 'P-CSCF-B proxies the 200 OK with SDP answer toward S-CSCF-B, potentially triggering PCC resource authorization via Rx interface to the PCRF/PCF to reserve bearer resources for the confirmed media stream.',
      details: [
        'Status: 200 OK (proxied)',
        'SDP: Answer forwarded intact',
        'Rx: P-CSCF triggers bearer resource reservation',
        'P-Charging-Vector: updated for final leg',
        'Via: P-CSCF-B pops its Via',
        'Route: follows Record-Route back to originator'
      ],
      ref: 'TS 24.229 §5.4.1.5',
      color: '#34d399'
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
      description: 'S-CSCF-B forwards the 200 OK across the Mm inter-domain interface to S-CSCF-A, completing the terminating half of the dialog confirmation. Both S-CSCFs update their dialog state to confirmed and initiate billing record updates.',
      details: [
        'Status: 200 OK (inter-domain)',
        'SDP: Answer traverses domain boundary',
        'Dialog state: early → confirmed at S-CSCF-B',
        'CDR: S-CSCF-B updates charging data',
        'Via: S-CSCF-B pops its Via',
        'Record-Route: preserved for in-dialog routing'
      ],
      ref: 'TS 24.229 §5.4.1.5',
      color: '#34d399'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'scscf_a',
      to: 'pcscf_a',
      label: '200 OK',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'answer',
      description: 'S-CSCF-A forwards the 200 OK to P-CSCF-A after confirming the dialog and updating originating CDRs. The originating AS may also be invoked here if terminating answer triggers an originating iFC.',
      details: [
        'Status: 200 OK (to P-CSCF-A)',
        'Dialog state: early → confirmed at S-CSCF-A',
        'CDR: S-CSCF-A updates originating CDR',
        'iFC: originating answer trigger evaluated',
        'Via: S-CSCF-A pops its Via',
        'SDP: Answer passed to originating P-CSCF'
      ],
      ref: 'TS 24.229 §5.4.1.5',
      color: '#34d399'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'pcscf_a',
      to: 'ue_a',
      label: '200 OK (call connected)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'answer',
      description: 'P-CSCF-A delivers the final 200 OK with SDP answer to UE-A, completing the SIP dialog establishment. UE-A now has all the information needed to open the RTP media session and the call is considered connected.',
      details: [
        'Status: 200 OK (delivered to UE-A)',
        'SDP: Answer — UE-A now has remote media address',
        'Call state: connected; both UEs start RTP',
        'Requires: UE-A to send SIP ACK within timer',
        'P-Charging-Vector: final values for billing',
        'Record-Route: final dialog route set confirmed'
      ],
      ref: 'TS 24.229 §5.4.1.5',
      color: '#34d399'
    },
    {
      id: 'msg-16',
      step: 16,
      from: 'ue_a',
      to: 'ue_b',
      label: 'SIP ACK',
      interface: 'Gm',
      protocol: 'SIP',
      phase: 'media',
      description: 'UE-A sends the SIP ACK to complete the three-way handshake and confirm receipt of the 200 OK. The ACK is sent end-to-end following the route set established in the dialog, finalizing the INVITE transaction.',
      details: [
        'Method: ACK',
        'Route: follows Record-Route set from 200 OK',
        'CSeq: matches INVITE sequence number',
        'No body: SDP already negotiated in INVITE/200',
        'End-to-end: ACK routed through all proxies',
        'Transaction: INVITE transaction completed'
      ],
      ref: 'TS 24.229 §5.4.1.6',
      color: '#f472b6'
    },
    {
      id: 'msg-17',
      step: 17,
      from: 'ue_a',
      to: 'ue_b',
      label: 'RTP/RTCP Media (AMR-WB voice)',
      interface: 'N3',
      protocol: 'RTP/SRTP',
      phase: 'media',
      description: 'Bidirectional RTP voice media flows directly between UE-A and UE-B using the AMR-WB codec negotiated in the SDP offer/answer exchange. SRTP provides media encryption end-to-end while RTCP carries quality statistics used for monitoring and adaptive rate control.',
      details: [
        'Protocol: RTP/SRTP (encrypted voice)',
        'Codec: AMR-WB (G.722.2) at 12.65 kbps',
        'Direction: bidirectional (UE-A ↔ UE-B)',
        'RTCP: quality metrics, jitter, packet loss',
        'Bearer: dedicated EPS/NR bearer (QCI=1)',
        'SRTCP: encrypted RTCP for privacy'
      ],
      ref: 'TS 26.114 §7',
      color: '#2dd4bf'
    },
    {
      id: 'msg-18',
      step: 18,
      from: 'ue_a',
      to: 'pcscf_a',
      label: 'SIP BYE',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'release',
      description: 'UE-A terminates the call by sending a SIP BYE request, which tears down the dialog and signals both endpoints to stop the RTP media streams. The BYE is routed via the Record-Route set established during call setup.',
      details: [
        'Method: BYE',
        'Route: dialog route set (P-CSCF-A, S-CSCF-A, S-CSCF-B, P-CSCF-B)',
        'Reason: caller hangup',
        'CSeq: new sequence number in dialog',
        'Call-ID: same as established dialog',
        'RTP: UE-A stops sending/receiving media'
      ],
      ref: 'TS 24.229 §5.4.4',
      color: '#f472b6'
    },
    {
      id: 'msg-19',
      step: 19,
      from: 'scscf_b',
      to: 'ue_b',
      label: 'SIP BYE (forwarded)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'release',
      description: 'The BYE is proxied through S-CSCF-A, S-CSCF-B, and P-CSCF-B before reaching UE-B, instructing it to tear down the call session. Each proxy closes its dialog state and generates final CDR records for billing.',
      details: [
        'Method: BYE (proxied to UE-B)',
        'Path: S-CSCF-A → S-CSCF-B → P-CSCF-B → UE-B',
        'CDR: final records generated at each S-CSCF',
        'Policy: PCC session terminated at PCF/PCRF',
        'Bearer: network initiates bearer release',
        'RTP: UE-B instructed to stop media'
      ],
      ref: 'TS 24.229 §5.4.4',
      color: '#f472b6'
    },
    {
      id: 'msg-20',
      step: 20,
      from: 'ue_b',
      to: 'ue_a',
      label: '200 OK (BYE acknowledged)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'release',
      description: 'UE-B sends a 200 OK to the BYE, confirming that it has torn down the call and freed all associated resources. The response travels back through the proxy chain to UE-A, completing the call release procedure.',
      details: [
        'Status: 200 OK (to BYE)',
        'Dialog state: terminated at all nodes',
        'Path: P-CSCF-B → S-CSCF-B → S-CSCF-A → P-CSCF-A → UE-A',
        'CDR: final accounting records closed',
        'Bearer: all dedicated bearers released',
        'Session: IMS session fully torn down'
      ],
      ref: 'TS 24.229 §5.4.4',
      color: '#34d399'
    }
  ]
};

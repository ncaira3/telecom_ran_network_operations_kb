import { CallFlow } from '../types';

export const imsVideoCallFlow: CallFlow = {
  id: 'ims-video-call',
  name: 'IMS Video Call (H.264 + AMR-WB)',
  description: 'IMS mobile-originated video call carrying combined audio (AMR-WB) and video (H.264) streams. Shows SDP offer/answer for dual-media negotiation, dual GBR bearer authorization via Rx, and SRTP/RTCP media establishment.',
  ref: 'TS 26.114, TS 23.228 §5.4.1',
  nodes: [
    {
      id: 'ue_a',
      label: 'UE-A',
      sublabel: 'Calling UE',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Initiating UE with camera and mic sending audio+video SDP offer.'
    },
    {
      id: 'pcscf_a',
      label: 'P-CSCF-A',
      sublabel: 'Proxy CSCF',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'P-CSCF authorizing video GBR via Rx and forwarding INVITE.'
    },
    {
      id: 'scscf_a',
      label: 'S-CSCF-A',
      sublabel: 'Serving CSCF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'S-CSCF routing INVITE to terminating domain.'
    },
    {
      id: 'scscf_b',
      label: 'S-CSCF-B',
      sublabel: 'Term. S-CSCF',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'Terminating S-CSCF routing to called UE.'
    },
    {
      id: 'pcscf_b',
      label: 'P-CSCF-B',
      sublabel: 'Term. P-CSCF',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Terminating P-CSCF authorizing video bearer for called UE.'
    },
    {
      id: 'ue_b',
      label: 'UE-B',
      sublabel: 'Called UE',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Called UE accepting video call with SDP answer.'
    }
  ],
  phases: [
    {
      id: 'invite',
      label: 'INVITE + SDP',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 5
    },
    {
      id: 'qos',
      label: 'Video QoS Auth',
      color: '#d8b4fe',
      bgColor: 'rgba(192,132,252,0.07)',
      startStep: 6,
      endStep: 7
    },
    {
      id: 'ringing',
      label: 'Ringing',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 8,
      endStep: 9
    },
    {
      id: 'answer',
      label: 'Answer',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 10,
      endStep: 13
    },
    {
      id: 'media',
      label: 'AV Media',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 14,
      endStep: 15
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue_a',
      to: 'pcscf_a',
      label: 'SIP INVITE (SDP: audio+video)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'invite',
      description: 'UE-A sends INVITE with SDP offering both audio AMR-WB and video H.264 streams requiring dual GBR bearers. The offer specifies separate RTP ports for each media type along with SRTP crypto parameters for secure media delivery.',
      details: [
        'm=audio 49170 RTP/SAVP 97 AMR-WB/16000',
        'm=video 51372 RTP/SAVP 99 H264/90000',
        'a=fmtp:99 profile-level-id=42801F',
        'b=AS:1024 (1Mbps video)',
        'a=crypto SRTP'
      ],
      ref: 'TS 26.114',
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
      description: 'P-CSCF-A forwards INVITE preparing for Rx QoS authorization after SDP negotiation. The P-CSCF inspects the dual-media SDP to prepare separate AAR requests for audio and video GBR bearers.',
      details: [
        'INVITE forwarded',
        'P-CSCF inspects SDP bandwidth',
        'Rx AAR pending',
        'Record-Route: P-CSCF-A inserted'
      ],
      ref: 'TS 24.229',
      color: '#f472b6'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'scscf_a',
      to: 'scscf_b',
      label: 'SIP INVITE (inter-domain)',
      interface: 'Mm',
      protocol: 'SIP',
      phase: 'invite',
      description: 'S-CSCF-A routes INVITE to terminating S-CSCF after applying originating iFC service logic. The dual-media nature of the session is preserved and visible to intermediate nodes for policy enforcement.',
      details: [
        'Routed via I-CSCF or direct',
        'Video indication preserved',
        'iFC: originating service logic applied',
        'Record-Route: S-CSCF-A inserted'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'scscf_b',
      to: 'pcscf_b',
      label: 'SIP INVITE',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'invite',
      description: 'S-CSCF-B routes to terminating P-CSCF which will authorize video QoS on behalf of UE-B. Terminating iFC logic is applied before forwarding to the registered contact of UE-B.',
      details: [
        'INVITE with dual-media SDP',
        'P-CSCF-B will send Rx AAR',
        'iFC: terminating service logic applied',
        'Record-Route: S-CSCF-B inserted'
      ],
      ref: 'TS 24.229',
      color: '#f472b6'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'pcscf_b',
      to: 'ue_b',
      label: 'SIP INVITE (incoming video call)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'invite',
      description: 'UE-B receives INVITE with audio+video SDP offer and the user sees an incoming video call alert. The UE-B evaluates the offered codecs and media parameters in preparation for generating an SDP answer.',
      details: [
        'INVITE delivered',
        'SDP: m=audio + m=video',
        'UE-B alerts user with video ringtone',
        'Camera preview may activate'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'pcscf_a',
      to: 'pcscf_a',
      label: 'AAR Rx (audio 5QI-1 + video 5QI-2 GBR)',
      interface: 'Rx',
      protocol: 'Diameter',
      phase: 'qos',
      description: 'P-CSCF-A requests dedicated GBR bearers for both audio and video via Rx interface to the PCRF. Separate media components are specified with appropriate bandwidth and QoS class identifiers for voice and video traffic.',
      details: [
        'AAR to PCRF',
        'Media-Component-1: audio GBR 12.2kbps 5QI-1',
        'Media-Component-2: video GBR 1Mbps 5QI-2',
        'ARP=2 for video',
        'Flow-Description: audio and video IP 5-tuples'
      ],
      ref: 'TS 29.214',
      color: '#818cf8'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'pcscf_a',
      to: 'pcscf_a',
      label: 'AAA (dual GBR authorized)',
      interface: 'Rx',
      protocol: 'Diameter',
      phase: 'qos',
      description: 'PCRF authorizes both audio and video GBR bearers triggering dedicated bearer establishment toward UE-A. The PGW/SMF is notified to provision the two GBR bearers with their respective QoS profiles.',
      details: [
        'AAA: SUCCESS',
        'Voice bearer: 5QI-1 active',
        'Video bearer: 5QI-2 1Mbps authorized',
        'PGW/SMF notified',
        'Dedicated bearers provisioned'
      ],
      ref: 'TS 29.214',
      color: '#818cf8'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'ue_b',
      to: 'pcscf_b',
      label: '180 Ringing',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'ringing',
      description: 'UE-B alerts user and sends 180 Ringing with an early dialog To-tag established for session tracking. Camera preview may start for early media video if supported by both endpoints.',
      details: [
        '180 Ringing',
        'Early media possible',
        'SDP precondition check optional',
        'To-tag: early dialog established'
      ],
      ref: 'RFC 3261',
      color: '#fb923c'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'scscf_b',
      to: 'ue_a',
      label: '180 Ringing propagated',
      interface: 'Mm',
      protocol: 'SIP',
      phase: 'ringing',
      description: '180 propagates back to caller through the Via chain via P-CSCF-B, S-CSCF-B, S-CSCF-A, and P-CSCF-A. UE-A shows a video ringing indicator and may display an early video preview frame if early media is active.',
      details: [
        '180 Ringing',
        'Video ring indication',
        'Possible early video preview',
        'Path: S-CSCF-B → S-CSCF-A → P-CSCF-A → UE-A'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'ue_b',
      to: 'pcscf_b',
      label: '200 OK (SDP answer: audio+video)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'answer',
      description: 'UE-B answers selecting codecs for both audio and video streams and completing the SDP offer/answer exchange. The SRTP crypto suite is confirmed and sendrecv direction is set for both media lines.',
      details: [
        '200 OK',
        'm=audio AMR-WB selected',
        'm=video H.264 confirmed profile-level-id=42801F',
        'SRTP crypto confirmed',
        'sendrecv'
      ],
      ref: 'RFC 3261',
      color: '#34d399'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'pcscf_b',
      to: 'scscf_b',
      label: '200 OK',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'answer',
      description: 'P-CSCF-B propagates 200 OK and finalizes Rx authorization with confirmed video bandwidth for UE-B side bearers. The GBR bearer for video is activated toward UE-B following the AAA confirmation.',
      details: [
        '200 OK',
        'P-CSCF-B Rx update with final bandwidth',
        'Video GBR bearer activated for UE-B',
        'Via: P-CSCF-B pops its Via'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'scscf_a',
      to: 'pcscf_a',
      label: '200 OK',
      interface: 'Mm',
      protocol: 'SIP',
      phase: 'answer',
      description: '200 OK reaches originating domain carrying the confirmed SDP answer for both media streams. S-CSCF-A updates its dialog state to confirmed and forwards to P-CSCF-A.',
      details: [
        '200 OK',
        'SDP answer delivered',
        'Dialog state: early → confirmed',
        'CDR updated at S-CSCF-A'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'pcscf_a',
      to: 'ue_a',
      label: '200 OK (call connected)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'answer',
      description: 'UE-A receives 200 OK with the complete SDP answer and sends ACK to complete the three-way handshake. Both camera and microphone become active as the full-duplex audio and video session is established.',
      details: [
        '200 OK',
        'UE-A sends ACK',
        'Audio + video media established',
        'Camera and mic active on UE-A'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'ue_a',
      to: 'ue_b',
      label: 'RTP/SRTP Audio (AMR-WB)',
      interface: 'N3',
      protocol: 'RTP/SRTP',
      phase: 'media',
      description: 'AMR-WB audio flows bidirectionally on the dedicated GBR voice bearer 5QI-1 with RTCP quality monitoring for jitter and packet loss. SRTP provides end-to-end encryption of the voice stream between the two UEs.',
      details: [
        'AMR-WB 12.65kbps',
        'SRTP',
        '5QI-1 GBR bearer',
        'RTCP: jitter/loss/MOS monitoring'
      ],
      ref: 'TS 26.114',
      color: '#2dd4bf'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'ue_a',
      to: 'ue_b',
      label: 'RTP/SRTP Video (H.264)',
      interface: 'N3',
      protocol: 'RTP/SRTP',
      phase: 'media',
      description: 'H.264 video flows on the dedicated GBR video bearer 5QI-2 with RTCP feedback enabling adaptive bitrate adjustment for varying network conditions. PLI (Picture Loss Indication) messages allow fast error recovery when video frames are lost.',
      details: [
        'H.264 Baseline Profile ~1Mbps',
        'SRTP video',
        '5QI-2 GBR bearer',
        'RTCP: PLI for error recovery',
        'Adaptive bitrate via RTCP REMB'
      ],
      ref: 'TS 26.114',
      color: '#2dd4bf'
    }
  ]
};

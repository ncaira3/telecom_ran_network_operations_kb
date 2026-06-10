export interface LearningTrack {
  id: string;
  name: string;
  icon: string;                 // single emoji
  color: string;                // hex color for track badge
  tagline: string;              // one-line description
  targetAudience: string;       // who this track is for
  estimatedHours: number;       // total time
  flowIds: string[];            // ordered list of flow IDs
  milestones: {                 // checkpoints within the track
    afterFlowId: string;        // show milestone message after this flow
    message: string;            // what the learner now understands
  }[];
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'zero-to-5g',
    name: 'Zero to 5G',
    icon: '🚀',
    color: '#3b82f6',
    tagline: 'Never touched telecom? Start here.',
    targetAudience: 'Software engineers, app developers, IT professionals with zero telecom background',
    estimatedHours: 2,
    flowIds: [
      'rach-procedure',
      'rrc-connection-establishment',
      'nr-registration',
      'pdu-session-establishment',
      'ims-registration',
      'ims-voice-call',
      'e2e-5g-voice-call',
      'e2e-data-session',
    ],
    milestones: [
      {
        afterFlowId: 'rach-procedure',
        message: 'You now understand how a phone makes its first radio contact — the equivalent of a TCP SYN',
      },
      {
        afterFlowId: 'nr-registration',
        message: 'You understand how a phone checks in with the 5G network — like OAuth2 but for radio',
      },
      {
        afterFlowId: 'pdu-session-establishment',
        message: 'You understand how a phone gets an IP address and data path — the mobile equivalent of DHCP + routing',
      },
      {
        afterFlowId: 'e2e-5g-voice-call',
        message: 'Congratulations! You can trace a complete voice call from power-on to BYE',
      },
    ],
  },
  {
    id: 'lte-to-5g',
    name: 'LTE Engineer → 5G',
    icon: '⬆️',
    color: '#10b981',
    tagline: 'Already know LTE? See what changed.',
    targetAudience: 'Engineers with LTE background migrating to 5G NR and 5GC',
    estimatedHours: 3,
    flowIds: [
      'lte-attach',
      'lte-tau',
      'lte-x2-handover',
      'nr-registration',
      'pdu-session-establishment',
      'xn-handover',
      'n2-handover',
      'eps-to-5g-handover',
      '5g-to-eps-handover',
      '5g-aka-auth',
      'nrf-discovery',
      'nssf-slice-selection',
    ],
    milestones: [
      {
        afterFlowId: 'nr-registration',
        message: 'LTE MME → AMF, PGW-C → SMF, PGW-U → UPF: the 5G SBA makes each function independently scalable',
      },
      {
        afterFlowId: 'xn-handover',
        message: 'Xn handover mirrors X2 but path switch now uses N2+N11 instead of S1+S11',
      },
      {
        afterFlowId: '5g-aka-auth',
        message: 'EPS-AKA → 5G-AKA: SUCI concealment protects against IMSI catchers',
      },
    ],
  },
  {
    id: '5g-core-deep-dive',
    name: '5G Core Deep Dive',
    icon: '🧠',
    color: '#8b5cf6',
    tagline: 'Master the 5G service-based architecture',
    targetAudience: 'Backend/cloud engineers building on or integrating with 5G core networks',
    estimatedHours: 4,
    flowIds: [
      'nr-registration',
      '5g-aka-auth',
      'eap-aka-prime',
      'pdu-session-establishment',
      'pdu-session-modification-ue',
      'pdu-session-modification',
      'pdu-session-release',
      'service-request',
      'network-triggered-service-request',
      'nssf-slice-selection',
      'nrf-discovery',
      'am-policy-association',
      'ursp-delivery',
      'charging-session',
      'nwdaf-data-collection',
      'nef-event-exposure',
      'mobility-registration',
      'amf-n14-context-transfer',
      'eps-to-5g-handover',
      'atsss-ma-pdu',
      'n3iwf-access',
    ],
    milestones: [
      {
        afterFlowId: 'pdu-session-establishment',
        message: 'You understand the full SMF→PCF→UPF orchestration chain — like a service mesh with per-UE policy',
      },
      {
        afterFlowId: 'nrf-discovery',
        message: 'The 5G SBA uses HTTP/2 + OAuth2 + service discovery — familiar patterns from microservices',
      },
      {
        afterFlowId: 'charging-session',
        message: 'Online charging is a quota-grant loop — like metered API billing with per-byte granularity',
      },
      {
        afterFlowId: 'nef-event-exposure',
        message: 'NEF is the 5G API gateway — you can subscribe to UE events the same way you subscribe to webhook notifications',
      },
    ],
  },
  {
    id: 'ims-volte-specialist',
    name: 'IMS & VoLTE Specialist',
    icon: '📞',
    color: '#f59e0b',
    tagline: 'Deep dive into IP multimedia subsystem',
    targetAudience: 'Engineers working on VoLTE, VoNR, RCS, or IMS platform integration',
    estimatedHours: 3,
    flowIds: [
      'ims-registration',
      'ims-reregistration',
      'ims-deregistration',
      'ims-voice-call',
      'ims-mt-voice-call',
      'ims-video-call',
      'ims-call-hold-resume',
      'ims-call-waiting',
      'ims-conference-call',
      'ims-call-transfer',
      'ims-emergency-call',
      'sms-over-ims',
      'sms-mt-over-ims',
      'epdg-wifi-calling',
      'e2e-wifi-calling',
      'lte-csfb',
      'srvcc-handover',
      'e2e-volte-session',
    ],
    milestones: [
      {
        afterFlowId: 'ims-registration',
        message: 'IMS registration uses SIP REGISTER with Cx/Diameter authentication — think SIP + OAuth2 hybrid',
      },
      {
        afterFlowId: 'ims-voice-call',
        message: 'VoLTE = SIP call over an LTE GBR bearer. The codec (AMR-WB) guarantees HD voice quality',
      },
      {
        afterFlowId: 'ims-conference-call',
        message: 'IMS conferencing uses SIP REFER to a conference focus URI — the phone delegates mixing to a server',
      },
      {
        afterFlowId: 'srvcc-handover',
        message: 'SRVCC keeps your VoLTE call alive when LTE signal fails — transparent handover to 2G/3G CS voice',
      },
    ],
  },
  {
    id: 'ran-deep-dive',
    name: 'RAN & Radio Procedures',
    icon: '📡',
    color: '#ec4899',
    tagline: 'Understand what happens at the radio layer',
    targetAudience: 'Engineers working on RAN software, O-RAN, network optimization, or RF engineering',
    estimatedHours: 2.5,
    flowIds: [
      'rach-procedure',
      'rrc-connection-establishment',
      'rrc-reestablishment',
      'carrier-aggregation',
      'en-dc-setup',
      'nr-dual-connectivity',
      'nr-beam-management',
      'xn-handover',
      'n2-handover',
      'lte-x2-handover',
      'lte-s1-handover',
      'eps-to-5g-handover',
      '5g-to-eps-handover',
    ],
    milestones: [
      {
        afterFlowId: 'rrc-connection-establishment',
        message: 'RACH → RRC Setup → RRC Complete: the phone established a full radio session in under 20ms',
      },
      {
        afterFlowId: 'en-dc-setup',
        message: 'EN-DC: LTE handles control plane (SRBs), NR handles data (DRBs) — like splitting read/write paths in a database',
      },
      {
        afterFlowId: 'nr-beam-management',
        message: 'NR beamforming requires constant beam tracking — RACH is reused for beam failure recovery too',
      },
      {
        afterFlowId: 'lte-s1-handover',
        message: 'Handover taxonomy: Xn/X2 = peer-to-peer (fast), N2/S1 = via core (slower but cross-MME/AMF)',
      },
    ],
  },
];

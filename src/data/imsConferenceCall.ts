import { CallFlow } from '../types';

export const imsConferenceCallFlow: CallFlow = {
  id: 'ims-conference-call',
  name: 'IMS Ad-hoc Conference Call',
  description: 'Party A has an active call with Party B, then uses SIP REFER to bring Party C into an ad-hoc 3-way conference. The conferencing AS (CONF-AS) acts as the media mixer.',
  ref: 'TS 23.228 §5.7, TS 24.147',
  nodes: [
    {
      id: 'ue_a',
      label: 'UE-A',
      sublabel: 'Conference Host',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE initiating the conference by referring Party B to the conference bridge.'
    },
    {
      id: 'pcscf_a',
      label: 'P-CSCF-A',
      sublabel: 'Proxy CSCF',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'P-CSCF serving UE-A.'
    },
    {
      id: 'scscf_a',
      label: 'S-CSCF-A',
      sublabel: 'Serving CSCF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'S-CSCF routing conference signaling.'
    },
    {
      id: 'confas',
      label: 'CONF-AS',
      sublabel: 'Conference App Server',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'IMS conferencing application server acting as media mixer and SIP B2BUA for the conference.'
    },
    {
      id: 'ue_b',
      label: 'UE-B',
      sublabel: 'Party B',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Second party being merged into the conference.'
    },
    {
      id: 'ue_c',
      label: 'UE-C',
      sublabel: 'Party C',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Third party being invited into the conference.'
    }
  ],
  phases: [
    {
      id: 'create_conf',
      label: 'Create Conference',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 4
    },
    {
      id: 'add_b',
      label: 'Add Party B',
      color: '#c4b5fd',
      bgColor: 'rgba(167,139,250,0.07)',
      startStep: 5,
      endStep: 8
    },
    {
      id: 'add_c',
      label: 'Add Party C',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 9,
      endStep: 12
    },
    {
      id: 'conference',
      label: '3-Way Active',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 13,
      endStep: 13
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue_a',
      to: 'pcscf_a',
      label: 'SIP INVITE (to CONF-AS URI)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'create_conf',
      description: 'UE-A sends a SIP INVITE to the conference focus URI to create a new ad-hoc conference. The CONF-AS allocates a conference room.',
      details: [
        'INVITE sip:conf-factory@confas.example.com',
        'Require: 100rel',
        'SDP offer (UE-A media)',
        'Content-Type: application/sdp'
      ],
      ref: 'TS 24.147, RFC 4579',
      color: '#f472b6'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'scscf_a',
      to: 'confas',
      label: 'SIP INVITE (conference creation)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'create_conf',
      description: 'S-CSCF-A routes the INVITE to the CONF-AS via iFC trigger.',
      details: [
        'INVITE to CONF-AS',
        'Conference factory URI',
        'iFC trigger: conference service'
      ],
      ref: 'TS 24.229',
      color: '#34d399'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'confas',
      to: 'ue_a',
      label: '200 OK (conference URI assigned)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'create_conf',
      description: 'CONF-AS creates a conference room and returns 200 OK with the conference focus URI and SDP answer. UE-A\'s media is now connected to the mixer.',
      details: [
        '200 OK',
        'Contact: sip:conf-id-abc@confas.example.com (focus URI)',
        'SDP answer (mixer endpoint)',
        'Conference created with 1 participant'
      ],
      ref: 'RFC 4579',
      color: '#a78bfa'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'ue_a',
      to: 'confas',
      label: 'SIP ACK',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'create_conf',
      description: 'UE-A sends ACK, completing the dialog. UE-A is now connected to the conference bridge.',
      details: [
        'ACK',
        'RTP media from UE-A flows to CONF-AS mixer'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'ue_a',
      to: 'pcscf_a',
      label: 'SIP REFER (Refer-To: UE-B)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'add_b',
      description: 'UE-A uses SIP REFER in the existing UE-A↔UE-B dialog to transfer UE-B to the conference focus URI. CONF-AS will be instructed to call UE-B.',
      details: [
        'REFER in UE-A↔UE-B dialog',
        'Refer-To: sip:conf-id-abc@confas.example.com',
        'Referred-By: UE-A',
        'UE-B will be invited to conference'
      ],
      ref: 'RFC 3515, RFC 4579',
      color: '#f472b6'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'confas',
      to: 'ue_b',
      label: 'SIP INVITE (join conference)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'add_b',
      description: 'CONF-AS sends a SIP INVITE to UE-B (triggered by REFER) to join the conference room.',
      details: [
        'INVITE to UE-B',
        'Referred-By: UE-A',
        'Join conference: sip:conf-id-abc@confas',
        'SDP offer'
      ],
      ref: 'RFC 4579',
      color: '#a78bfa'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'ue_b',
      to: 'confas',
      label: '200 OK (accepted conference)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'add_b',
      description: 'UE-B accepts the conference invitation. UE-B is now connected to the mixer.',
      details: [
        '200 OK',
        'SDP answer',
        'Party B joined',
        'Conference now has 2 participants'
      ],
      ref: 'RFC 3261',
      color: '#fb923c'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'confas',
      to: 'ue_a',
      label: 'SIP NOTIFY (conference state update)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'add_b',
      description: 'CONF-AS notifies UE-A of the conference state change — Party B has joined. UE-A\'s UI shows both participants.',
      details: [
        'NOTIFY: conference-info+xml',
        'Participants: UE-A + UE-B',
        'Entity: conf-id-abc',
        'Version: 2'
      ],
      ref: 'RFC 4575',
      color: '#a78bfa'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'ue_a',
      to: 'pcscf_a',
      label: 'SIP INVITE (to CONF-AS: add UE-C)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'add_c',
      description: 'UE-A invites Party C to the conference by sending a new INVITE to the conference focus URI with UE-C\'s identity.',
      details: [
        'INVITE to conf-id-abc@confas',
        'Refer-To or direct invite: UE-C URI',
        'Adding third participant'
      ],
      ref: 'RFC 4579',
      color: '#f472b6'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'confas',
      to: 'ue_c',
      label: 'SIP INVITE (join conference)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'add_c',
      description: 'CONF-AS invites UE-C to the conference.',
      details: [
        'INVITE to UE-C',
        'Conference URI',
        'SDP offer from mixer'
      ],
      ref: 'RFC 4579',
      color: '#a78bfa'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'ue_c',
      to: 'confas',
      label: '200 OK (joined)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'add_c',
      description: 'UE-C joins the conference. Three-way conference is now active.',
      details: [
        '200 OK',
        'Party C joined',
        '3 participants in conference'
      ],
      ref: 'RFC 3261',
      color: '#818cf8'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'confas',
      to: 'ue_a',
      label: 'SIP NOTIFY (3 participants)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'add_c',
      description: 'CONF-AS sends updated conference state with all three participants to UE-A.',
      details: [
        'NOTIFY: conference-info+xml',
        'Participants: UE-A, UE-B, UE-C',
        'Version: 3'
      ],
      ref: 'RFC 4575',
      color: '#a78bfa'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'ue_a',
      to: 'ue_c',
      label: 'RTP mixed media via CONF-AS',
      interface: 'N3',
      protocol: 'RTP/SRTP',
      phase: 'conference',
      description: 'All three parties exchange RTP media through the CONF-AS mixer. Each UE receives a mix of the other two parties audio.',
      details: [
        '3-way mixed audio via CONF-AS',
        'Each UE: receives mix of other 2',
        'SRTP per leg',
        'CONF-AS: full-mesh mix'
      ],
      ref: 'RFC 3550, TS 26.114',
      color: '#2dd4bf'
    }
  ]
};

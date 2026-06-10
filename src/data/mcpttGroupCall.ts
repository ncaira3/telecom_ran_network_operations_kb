import { CallFlow } from '../types';

export const mcpttGroupCallFlow: CallFlow = {
  id: 'mcptt-group-call',
  name: 'MCPTT Group Call (Push-to-Talk)',
  description: 'Mission Critical Push-to-Talk group call where a first responder transmits to all group members. MCPTT server manages floor control (who can speak), group membership, and media distribution via multicast or unicast.',
  ref: 'TS 23.379 §10.6, TS 24.379',
  nodes: [
    {
      id: 'ue_a',
      label: 'UE-A',
      sublabel: 'Talking Party',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'First responder pressing PTT and transmitting voice to the group.'
    },
    {
      id: 'mcptt',
      label: 'MCPTT Server',
      sublabel: 'Group Call Control',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'MCPTT application server managing group membership, floor control, and media routing.'
    },
    {
      id: 'ue_b',
      label: 'UE-B',
      sublabel: 'Listening Member',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Group member receiving the MCPTT group transmission.'
    },
    {
      id: 'ue_c',
      label: 'UE-C',
      sublabel: 'Listening Member',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Second group member receiving the transmission.'
    }
  ],
  phases: [
    {
      id: 'setup',
      label: 'Group Call Setup',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 5
    },
    {
      id: 'floor',
      label: 'Floor Control',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 6,
      endStep: 8
    },
    {
      id: 'media',
      label: 'PTT Media',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 9,
      endStep: 11
    },
    {
      id: 'release',
      label: 'Floor Release',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 12,
      endStep: 14
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'ue_a',
      to: 'mcptt',
      label: 'SIP INVITE (MCPTT group call)',
      interface: 'N1',
      protocol: 'SIP/MCPTT',
      phase: 'setup',
      color: '#f472b6',
      description: 'UE-A presses PTT and sends SIP INVITE to the MCPTT server identifying the group and requesting floor control. The INVITE carries MCPTT-specific headers and an SDP with RTCP-based floor control channel.',
      details: [
        'INVITE sip:group@mcptt.example.com',
        'MCPTT-Group-ID',
        'MCPTT-Request-URI',
        'SDP: RTCP-based floor control (MCCP)',
        'Priority: urgent'
      ],
      ref: 'TS 24.379'
    },
    {
      id: 'm2',
      step: 2,
      from: 'mcptt',
      to: 'ue_b',
      label: 'SIP INVITE (group call notify)',
      interface: 'N1',
      protocol: 'SIP/MCPTT',
      phase: 'setup',
      color: '#818cf8',
      description: 'MCPTT server notifies group member UE-B of the incoming group call. The server fans out the INVITE to all registered group members simultaneously with UE-A\'s identity and floor control parameters.',
      details: [
        'INVITE to UE-B',
        'MCPTT-Group-ID',
        'Caller: UE-A identity',
        'Floor control media description'
      ],
      ref: 'TS 24.379'
    },
    {
      id: 'm3',
      step: 3,
      from: 'mcptt',
      to: 'ue_c',
      label: 'SIP INVITE (group call notify)',
      interface: 'N1',
      protocol: 'SIP/MCPTT',
      phase: 'setup',
      color: '#818cf8',
      description: 'MCPTT server notifies group member UE-C simultaneously. Parallel delivery ensures all members are alerted at the same time regardless of network conditions.',
      details: [
        'INVITE to UE-C',
        'Same group call',
        'Parallel delivery to all members'
      ],
      ref: 'TS 24.379'
    },
    {
      id: 'm4',
      step: 4,
      from: 'ue_b',
      to: 'mcptt',
      label: '200 OK (joined group call)',
      interface: 'N1',
      protocol: 'SIP/MCPTT',
      phase: 'setup',
      color: '#60a5fa',
      description: 'UE-B acknowledges and joins the group call. The 200 OK completes the SIP dialog setup between UE-B and the MCPTT server, enabling media and floor control channels.',
      details: [
        '200 OK',
        'Group call joined',
        'Media ready'
      ],
      ref: 'TS 24.379'
    },
    {
      id: 'm5',
      step: 5,
      from: 'ue_c',
      to: 'mcptt',
      label: '200 OK (joined group call)',
      interface: 'N1',
      protocol: 'SIP/MCPTT',
      phase: 'setup',
      color: '#34d399',
      description: 'UE-C acknowledges and joins. All members now in group call and ready to receive floor control notifications and media from the MCPTT server.',
      details: [
        '200 OK',
        'All group members connected'
      ],
      ref: 'TS 24.379'
    },
    {
      id: 'm6',
      step: 6,
      from: 'ue_a',
      to: 'mcptt',
      label: 'Floor Request (PTT pressed)',
      interface: 'N1',
      protocol: 'MCCP/RTCP',
      phase: 'floor',
      color: '#f59e0b',
      description: 'UE-A requests the floor (permission to transmit voice) by sending a Floor Request message via the MCPTT Call Control Protocol. The request includes the MCPTT-ID and priority of the requester.',
      details: [
        'Floor Request',
        'MCPTT-ID of requester',
        'Priority',
        'Floor Control: MCCP over RTCP'
      ],
      ref: 'TS 24.380'
    },
    {
      id: 'm7',
      step: 7,
      from: 'mcptt',
      to: 'ue_a',
      label: 'Floor Granted (permission to speak)',
      interface: 'N1',
      protocol: 'MCCP/RTCP',
      phase: 'floor',
      color: '#818cf8',
      description: 'MCPTT server grants the floor to UE-A. UE-A may now transmit voice. The grant includes the SSRC identifier and starts a talk-spurt timer on the server.',
      details: [
        'Floor Granted',
        'SSRC of granted UE',
        'Duration: talk-spurt timer started',
        'Granted to: UE-A'
      ],
      ref: 'TS 24.380'
    },
    {
      id: 'm8',
      step: 8,
      from: 'mcptt',
      to: 'ue_b',
      label: 'Floor Taken (UE-A is speaking)',
      interface: 'N1',
      protocol: 'MCCP/RTCP',
      phase: 'floor',
      color: '#818cf8',
      description: 'MCPTT server notifies group members that UE-A has the floor. Members\' speakers are unmuted and the devices are prepared to receive incoming RTP media from the server.',
      details: [
        'Floor Taken notification',
        'SSRC of talker (UE-A)',
        'Group members: listen mode',
        'Talk spurt timer running'
      ],
      ref: 'TS 24.380'
    },
    {
      id: 'm9',
      step: 9,
      from: 'ue_a',
      to: 'mcptt',
      label: 'RTP voice (PTT transmission)',
      interface: 'N3',
      protocol: 'RTP/SRTP',
      phase: 'media',
      color: '#f59e0b',
      description: 'UE-A transmits voice while holding PTT. Audio encoded with AMR-WB and sent to MCPTT server. A dedicated high-priority QoS bearer ensures low latency delivery required for mission critical communications.',
      details: [
        'RTP/SRTP AMR-WB voice',
        'MCPTT server: distribute to all members',
        'High priority QoS bearer',
        'MCX QoS: 5QI-65 (mission critical)'
      ],
      ref: 'TS 26.114'
    },
    {
      id: 'm10',
      step: 10,
      from: 'mcptt',
      to: 'ue_b',
      label: 'RTP voice (distributed to group)',
      interface: 'N3',
      protocol: 'RTP/SRTP',
      phase: 'media',
      color: '#818cf8',
      description: 'MCPTT server distributes UE-A voice to UE-B. The server acts as a media relay forwarding the received RTP stream to each group member individually or via multicast if the network supports it.',
      details: [
        'Unicast RTP to each member',
        'Or multicast if network supports',
        'Low latency: MCX service requirement <300ms'
      ],
      ref: 'TS 23.379'
    },
    {
      id: 'm11',
      step: 11,
      from: 'mcptt',
      to: 'ue_c',
      label: 'RTP voice (distributed to group)',
      interface: 'N3',
      protocol: 'RTP/SRTP',
      phase: 'media',
      color: '#818cf8',
      description: 'Simultaneous distribution to UE-C. All group members receive the same audio stream concurrently ensuring coherent group communications with SRTP protecting the media in transit.',
      details: [
        'Unicast RTP to UE-C',
        'All members receive simultaneously',
        'SRTP for security'
      ],
      ref: 'TS 23.379'
    },
    {
      id: 'm12',
      step: 12,
      from: 'ue_a',
      to: 'mcptt',
      label: 'Floor Release (PTT released)',
      interface: 'N1',
      protocol: 'MCCP/RTCP',
      phase: 'release',
      color: '#f59e0b',
      description: 'UE-A releases PTT. Floor Release message sent to MCPTT server to free the floor. The server stops the talk-spurt timer and halts media forwarding to group members.',
      details: [
        'Floor Release',
        'PTT button released',
        'Talk spurt ended'
      ],
      ref: 'TS 24.380'
    },
    {
      id: 'm13',
      step: 13,
      from: 'mcptt',
      to: 'ue_b',
      label: 'Floor Idle (floor available)',
      interface: 'N1',
      protocol: 'MCCP/RTCP',
      phase: 'release',
      color: '#818cf8',
      description: 'MCPTT server notifies members that the floor is idle and available for others. Any group member may now press PTT to request the floor and become the next talker.',
      details: [
        'Floor Idle notification',
        'Any member can now request floor',
        'Floor available'
      ],
      ref: 'TS 24.380'
    },
    {
      id: 'm14',
      step: 14,
      from: 'mcptt',
      to: 'ue_c',
      label: 'Floor Idle',
      interface: 'N1',
      protocol: 'MCCP/RTCP',
      phase: 'release',
      color: '#818cf8',
      description: 'Simultaneous Floor Idle to all members. Any member may now press PTT to take the floor and begin a new talk spurt within the ongoing group call.',
      details: [
        'Floor Idle',
        'Group call continues',
        'Next PTT will grant new floor'
      ],
      ref: 'TS 24.380'
    }
  ]
};

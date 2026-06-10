import { CallFlow } from '../types';

export const xnHandoverFlow: CallFlow = {
  id: 'xn-handover',
  name: '5G Xn-based Handover',
  description: 'UE handover between two gNBs using the Xn interface, with seamless path switch via AMF and SMF without service interruption.',
  ref: 'TS 23.502 §4.9.1.2',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE performing seamless handover between two gNBs.'
    },
    {
      id: 'sgnb',
      label: 'Source gNB',
      sublabel: '(R)AN Source',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Current serving gNB initiating the handover after UE measurement reports.'
    },
    {
      id: 'tgnb',
      label: 'Target gNB',
      sublabel: '(R)AN Target',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Target gNB accepting the UE and providing handover command.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Processes path switch request and updates serving cell info.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Updates user plane path to route downlink traffic to the target gNB.'
    },
    {
      id: 'upf',
      label: 'UPF',
      sublabel: 'User Plane Function',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'Switches downlink forwarding from source to target gNB tunnel endpoint.'
    }
  ],
  phases: [
    {
      id: 'preparation',
      label: 'Preparation',
      color: '#c7d2fe',
      bgColor: 'rgba(129,140,248,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'execution',
      label: 'Execution',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 4,
      endStep: 5
    },
    {
      id: 'path_switch',
      label: 'Path Switch',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 6,
      endStep: 11
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 12,
      endStep: 14
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'sgnb',
      label: 'Measurement Report',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'preparation',
      description: 'The UE sends signal quality measurements for neighboring cells to the source gNB over the RRC layer. This triggers the source gNB\'s handover decision algorithm when the target cell exceeds the A3 event threshold, indicating better coverage.',
      details: [
        'Event: A3 (neighbour becomes offset better than serving)',
        'Measured RSRP and RSRQ for target cell',
        'Trigger: signal quality threshold crossed',
        'MeasConfig: configured by source gNB in prior RRCReconfiguration',
        'Target PCI and EARFCN included in report'
      ],
      ref: 'TS 38.331 §5.5.5',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'sgnb',
      to: 'tgnb',
      label: 'Handover Request',
      interface: 'Xn',
      protocol: 'XnAP',
      phase: 'preparation',
      description: 'The source gNB sends a Handover Request to the target gNB over the Xn interface, carrying the UE context and all necessary radio configuration data. This allows the target gNB to admit the UE and prepare radio resources before the actual handover execution.',
      details: [
        'Procedure: XnAP Handover Preparation',
        'Carries: UE-AMBR, PDU session list, security context',
        'Includes: source-to-target transparent container (RRC config)',
        'PDU Session Resource Setup List: QoS parameters per session',
        'Cause: radio quality degradation'
      ],
      ref: 'TS 38.423 §8.3.1',
      color: '#94a3b8'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'tgnb',
      to: 'sgnb',
      label: 'Handover Request Acknowledge',
      interface: 'Xn',
      protocol: 'XnAP',
      phase: 'preparation',
      description: 'The target gNB confirms resource admission and returns the handover command embedded in a target-to-source transparent container. This acknowledge also provides the data forwarding tunnel endpoint info so the source gNB can buffer and forward downlink packets during the transition.',
      details: [
        'Procedure: XnAP Handover Preparation (success)',
        'Contains: target-to-source transparent container (RRCReconfiguration)',
        'PDU Session Resource Admitted List: accepted sessions with DL TEID',
        'Data Forwarding: UP TNL address for buffered DL data',
        'Admitted sessions indicate resources successfully reserved'
      ],
      ref: 'TS 38.423 §8.3.1',
      color: '#94a3b8'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'sgnb',
      to: 'ue',
      label: 'RRC Reconfiguration (Handover Command)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'execution',
      description: 'The source gNB forwards the RRCReconfiguration message to the UE, instructing it to detach from the source cell and connect to the target gNB. This is the pivotal execution step — after this point the UE begins synchronising to the target cell using the provided configuration.',
      details: [
        'Message: RRCReconfiguration with mobilityControlInfo',
        'Target Cell ID and frequency (ARFCN) included',
        'New C-RNTI assigned by target gNB',
        'reconfigurationWithSync triggers re-establishment on target',
        'Security algorithms and keys derived for target cell'
      ],
      ref: 'TS 38.331 §5.4.2.3',
      color: '#f59e0b'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'ue',
      to: 'tgnb',
      label: 'RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'execution',
      description: 'After synchronising to the target cell, the UE sends RRCReconfigurationComplete confirming successful attachment to the target gNB. This marks the radio handover as complete and triggers the target gNB to initiate the core network path switch procedure.',
      details: [
        'Message: RRCReconfigurationComplete',
        'UE now connected to target gNB on new C-RNTI',
        'Random Access procedure completed on target cell prior to this',
        'UL data can now be sent to target gNB',
        'Triggers: target gNB initiates N2 Path Switch Request to AMF'
      ],
      ref: 'TS 38.331 §5.4.2.3',
      color: '#f59e0b'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'tgnb',
      to: 'amf',
      label: 'Path Switch Request',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'path_switch',
      description: 'The target gNB notifies the AMF that the UE has successfully handed over and provides new UL TEID information for each PDU session. The AMF must update its mobility state and coordinate with the SMF to redirect downlink traffic from the source to the target gNB.',
      details: [
        'Procedure: NGAP Path Switch Request',
        'UE NGAP IDs: both AMF and RAN sides included',
        'PDU Session Resource To Be Switched DL List: new DL N3 TNL addresses',
        'User Location Information: new target cell ID and TAI',
        'Security context updated with fresh NH and NCC values'
      ],
      ref: 'TS 38.413 §8.4.2',
      color: '#60a5fa'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext Req',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'path_switch',
      description: 'The AMF invokes the SMF service operation to update the PDU session context with the new AN tunnel endpoint provided by the target gNB. This instructs the SMF to modify the UPF forwarding rules so downlink data is delivered to the correct gNB.',
      details: [
        'Service: Nsmf_PDUSession_UpdateSMContext',
        'Operation: POST /sm-contexts/{smContextRef}/modify',
        'N2 SM Info Type: PATH_SWITCH_REQ',
        'AN Tunnel Info: new target gNB DL TEID and IP address',
        'Triggers N4 Session Modification towards UPF'
      ],
      ref: 'TS 23.502 §4.9.1.2 step 7',
      color: '#fb923c'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification Request',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'path_switch',
      description: 'The SMF sends a PFCP Session Modification Request to the UPF to update the Packet Detection Rule and Forwarding Action Rule for the downlink tunnel. This redirects all downlink user plane traffic from the old source gNB tunnel endpoint to the new target gNB tunnel endpoint.',
      details: [
        'PFCP: Session Modification Request (SEID included)',
        'Update FAR: new outer header creation with target gNB TEID',
        'Target gNB N3 IP and TEID replace source gNB values',
        'Apply Action: FORW to new DL tunnel endpoint',
        'End Marker flag set to send end marker to source gNB path'
      ],
      ref: 'TS 29.244 §7.5.4',
      color: '#2dd4bf'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'upf',
      to: 'smf',
      label: 'N4 Session Modification Response',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'path_switch',
      description: 'The UPF confirms successful modification of the session rules, indicating that the downlink forwarding path has been switched to the target gNB. From this point forward, new downlink data packets are forwarded to the target gNB tunnel endpoint.',
      details: [
        'PFCP: Session Modification Response (Cause: Request Accepted)',
        'SEID echoed back for session correlation',
        'Confirms FAR updated with new DL TEID for target gNB',
        'DL packets now tunnelled to target gNB N3 endpoint',
        'End Marker packet dispatched to source gNB N3 tunnel'
      ],
      ref: 'TS 29.244 §7.5.4',
      color: '#2dd4bf'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'smf',
      to: 'amf',
      label: 'Nsmf_PDUSession_UpdateSMContext Resp',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'path_switch',
      description: 'The SMF returns a successful UpdateSMContext response to the AMF, confirming that the user plane path has been updated for all PDU sessions. The AMF can now respond to the target gNB with path switch acknowledgement to complete the core network update.',
      details: [
        'Service: Nsmf_PDUSession_UpdateSMContext (200 OK)',
        'N2 SM Info Type: PATH_SWITCH_REQ_ACK',
        'PDU Session Resource Switched List: confirmed sessions',
        'UL CN Tunnel Info: UPF N3 UL TEID returned to gNB',
        'Confirms UPF path switch complete before N2 Ack sent'
      ],
      ref: 'TS 23.502 §4.9.1.2 step 10',
      color: '#fb923c'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'amf',
      to: 'tgnb',
      label: 'Path Switch Request Acknowledge',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'path_switch',
      description: 'The AMF acknowledges the path switch to the target gNB, confirming that the core network has updated all session bindings and forwarding rules. The acknowledgement also carries updated security context and UL core network tunnel information for each PDU session.',
      details: [
        'Procedure: NGAP Path Switch Request Acknowledge',
        'PDU Session Resource Switched List: all successfully updated sessions',
        'UL N3 Tunnel Info: UPF TEID and IP address per PDU session',
        'Security Context: updated NH (Next Hop) and NCC (Next Hop Chaining Counter)',
        'Signals target gNB to trigger source gNB context release'
      ],
      ref: 'TS 38.413 §8.4.2',
      color: '#60a5fa'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'tgnb',
      to: 'sgnb',
      label: 'UE Context Release',
      interface: 'Xn',
      protocol: 'XnAP',
      phase: 'completion',
      description: 'The target gNB sends UE Context Release to the source gNB over the Xn interface, signalling that the handover is complete and the source gNB may release all resources held for the UE. This concludes the source gNB\'s involvement in the handover procedure.',
      details: [
        'Procedure: XnAP UE Context Release',
        'Cause: successful handover to target',
        'Instructs source gNB to release radio and PDCP resources',
        'Source gNB stops data forwarding to target gNB after this',
        'Source cell resources (C-RNTI, bearers) freed for other UEs'
      ],
      ref: 'TS 38.423 §8.3.2',
      color: '#94a3b8'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'sgnb',
      to: 'ue',
      label: '(Data Forwarding ends)',
      interface: 'Xn',
      protocol: 'GTP-U',
      phase: 'completion',
      description: 'The source gNB ceases forwarding buffered downlink data packets to the target gNB via the Xn data forwarding tunnel established during preparation. Any remaining buffered packets are flushed and the forwarding tunnel is torn down, completing the source side cleanup.',
      details: [
        'Action: source gNB stops Xn DL data forwarding to target gNB',
        'Buffered PDCP PDUs already forwarded during execution phase',
        'GTP-U tunnel between source and target gNB torn down',
        'Remaining PDCP SN state preserved for in-order delivery',
        'Source gNB S1/N2 context also released towards core network'
      ],
      ref: 'TS 38.300 §15.1',
      color: '#94a3b8'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'upf',
      to: 'tgnb',
      label: 'End Marker + DL Data via new path',
      interface: 'N3',
      protocol: 'GTP-U',
      phase: 'completion',
      description: 'The UPF sends an End Marker packet to the target gNB over the new N3 GTP-U tunnel to signal the end of packets that may have been in-flight on the old path, enabling the target gNB to reorder and deliver data in sequence. Following the End Marker, all subsequent downlink data flows exclusively through the new N3 tunnel to the target gNB.',
      details: [
        'GTP-U End Marker: message type 0xFE sent to target gNB N3 TEID',
        'Ensures in-order delivery after path switch at PDCP layer',
        'New DL path: UPF N3 → target gNB → UE (via new radio bearer)',
        'Old N3 tunnel to source gNB deactivated after End Marker',
        'DL packets arriving after End Marker use target gNB tunnel only'
      ],
      ref: 'TS 29.281 §5.1',
      color: '#2dd4bf'
    }
  ]
};

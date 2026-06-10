import { CallFlow } from '../types';

export const n2HandoverFlow: CallFlow = {
  id: 'n2-handover',
  name: '5G N2-based Handover',
  description: 'Handover where the source and target gNBs have no Xn interface; the AMF acts as the signaling relay for handover preparation and execution.',
  ref: 'TS 23.502 §4.9.1.3',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE performing handover via AMF-controlled N2 path.'
    },
    {
      id: 'sgnb',
      label: 'Source gNB',
      sublabel: 'Source (R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Source gNB initiating handover after measurement reports; no Xn to target.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Central relay for handover signaling between source and target gNBs.'
    },
    {
      id: 'tgnb',
      label: 'Target gNB',
      sublabel: 'Target (R)AN',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Target gNB being prepared by AMF and accepting the handover.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Updates UPF tunnel to target gNB after handover completion.'
    },
    {
      id: 'upf',
      label: 'UPF',
      sublabel: 'User Plane Function',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'Performs indirect data forwarding and switches to target gNB path.'
    }
  ],
  phases: [
    {
      id: 'preparation',
      label: 'Preparation',
      color: '#c7d2fe',
      bgColor: 'rgba(129,140,248,0.07)',
      startStep: 1,
      endStep: 6
    },
    {
      id: 'execution',
      label: 'Execution',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 7,
      endStep: 9
    },
    {
      id: 'path_switch',
      label: 'Path Switch',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 10,
      endStep: 14
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 15,
      endStep: 17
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
      description: 'The UE sends signal-quality measurements for neighboring cells to the source gNB over the radio interface. This report triggers the gNB to evaluate whether a handover is needed based on configured thresholds.',
      details: [
        'Direction: UE → Source gNB',
        'Trigger: A3/A5 event threshold crossed',
        'Content: RSRP/RSRQ per measured cell',
        'Standard: 3GPP TS 38.331 RRC MeasurementReport',
        'Purpose: Initiates handover decision at source gNB',
        'Typical trigger: Target cell RSRP > source by offset'
      ],
      ref: 'TS 38.331 §5.5.5',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'sgnb',
      to: 'amf',
      label: 'Handover Required',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'preparation',
      description: 'The source gNB requests the AMF to initiate handover preparation toward the target gNB, including the transparent container with target-cell configuration. Because no Xn exists between the two gNBs, the AMF must relay all preparation messages.',
      details: [
        'Message: NGAP HandoverRequired',
        'Cause: Radio Network / handover desirable',
        'Includes: Source-to-Target Transparent Container',
        'Target ID: target gNB ID + cell ID',
        'PDU Session IDs: affected sessions listed',
        'Ref: TS 38.413 §9.2.5.1'
      ],
      ref: 'TS 38.413 §9.2.5.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext (HO prep)',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'preparation',
      description: 'The AMF instructs the SMF to prepare the PDU session for handover, requesting allocation of indirect forwarding tunnels at the UPF so downlink data is not lost during transition. The SMF coordinates with the UPF via N4 to set up these temporary tunnels.',
      details: [
        'Service: Nsmf_PDUSession_UpdateSMContext',
        'HO-State: Preparing',
        'Request type: indirect data forwarding setup',
        'Carries: target RAN node ID and cell ID',
        'PDU Session ID: affected session',
        'Ref: TS 29.502 §5.2.2.3'
      ],
      ref: 'TS 29.502 §5.2.2.3',
      color: '#fb923c'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification (indirect fwd)',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'preparation',
      description: 'The SMF modifies the UPF session to create an indirect forwarding path so downlink packets arriving at the source gNB tunnel can be forwarded to the target gNB during execution. This prevents packet loss in the window between RRC handover command and path switch.',
      details: [
        'Message: PFCP Session Modification Request',
        'Action: create forwarding FAR for indirect path',
        'Forwarding Tunnel: source UPF TEID → target UPF',
        'Buffering: may enable downlink buffering at UPF',
        'PDR: updated for redirect rule',
        'Ref: TS 29.244 §7.5.4'
      ],
      ref: 'TS 29.244 §7.5.4',
      color: '#2dd4bf'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'amf',
      to: 'tgnb',
      label: 'Handover Request',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'preparation',
      description: 'The AMF forwards the handover preparation request to the target gNB, carrying the source-to-target transparent container and the list of PDU sessions to be admitted. The target gNB uses this information to reserve radio resources for the incoming UE.',
      details: [
        'Message: NGAP HandoverRequest',
        'Includes: Source-to-Target Transparent Container',
        'PDU Session Resource Setup List: QoS flows per session',
        'UE Security Capabilities forwarded from source',
        'UE Aggregate Maximum Bit Rate included',
        'Ref: TS 38.413 §9.2.5.2'
      ],
      ref: 'TS 38.413 §9.2.5.2',
      color: '#60a5fa'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'tgnb',
      to: 'amf',
      label: 'Handover Request Acknowledge',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'preparation',
      description: 'The target gNB confirms that radio resources have been reserved and provides the target-to-source transparent container containing the RRC reconfiguration message for the UE. This acknowledgment signals successful preparation and enables the AMF to proceed with execution.',
      details: [
        'Message: NGAP HandoverRequestAcknowledge',
        'Includes: Target-to-Source Transparent Container',
        'PDU Session Resource Admitted List: accepted sessions',
        'DL Forwarding UP TNL Information: indirect tunnel TEID',
        'Target Cell ID confirmed',
        'Ref: TS 38.413 §9.2.5.3'
      ],
      ref: 'TS 38.413 §9.2.5.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'amf',
      to: 'sgnb',
      label: 'Handover Command (via N2)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'execution',
      description: 'The AMF relays the handover command to the source gNB, including the target-to-source transparent container. This triggers the source gNB to forward the command to the UE over the air and to begin forwarding buffered downlink packets to the indirect tunnel.',
      details: [
        'Message: NGAP HandoverCommand',
        'Carries: Target-to-Source Transparent Container',
        'PDU Session Resource Handover List: admitted sessions',
        'Source gNB begins data forwarding on receipt',
        'Timer T304 started at UE side upon RRC delivery',
        'Ref: TS 38.413 §9.2.5.4'
      ],
      ref: 'TS 38.413 §9.2.5.4',
      color: '#60a5fa'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'sgnb',
      to: 'ue',
      label: 'RRC Reconfiguration (Handover Command)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'execution',
      description: 'The source gNB delivers the RRC Reconfiguration message to the UE, instructing it to synchronize with the target cell using the provided configuration. Upon receipt the UE detaches from the source cell and attempts random access on the target cell.',
      details: [
        'Message: RRC RRCReconfiguration',
        'mobilityControlInfo: target PCI, ARFCN, RACH config',
        'reconfigurationWithSync: triggers cell change',
        'Security: new keys derived from KeNB*/KgNB*',
        'Timer T304: started; expiry triggers RLF',
        'Ref: TS 38.331 §5.4.2.3'
      ],
      ref: 'TS 38.331 §5.4.2.3',
      color: '#f59e0b'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'ue',
      to: 'tgnb',
      label: 'RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'execution',
      description: 'After successfully accessing the target cell via RACH, the UE sends RRC Reconfiguration Complete to confirm it has synchronized and applied the new configuration. This completes the radio handover and starts the path switch procedure.',
      details: [
        'Message: RRC RRCReconfigurationComplete',
        'Sent after successful RA procedure on target cell',
        'Timer T304 stopped on successful delivery',
        'UE now connected to target gNB radio',
        'Uplink data can flow directly to target gNB',
        'Ref: TS 38.331 §5.4.2.4'
      ],
      ref: 'TS 38.331 §5.4.2.4',
      color: '#f59e0b'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'tgnb',
      to: 'amf',
      label: 'Handover Notify',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'path_switch',
      description: 'The target gNB notifies the AMF that the UE has successfully arrived and RRC connection is established. This triggers the core network path switch so that downlink traffic is redirected from the source to the target gNB.',
      details: [
        'Message: NGAP HandoverNotify',
        'Confirms UE has completed radio handover',
        'Triggers AMF to initiate N11 path switch',
        'User Plane resources now active on target gNB',
        'AMF updates UE context with new AN parameters',
        'Ref: TS 38.413 §9.2.5.7'
      ],
      ref: 'TS 38.413 §9.2.5.7',
      color: '#60a5fa'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext (switch)',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'path_switch',
      description: 'The AMF requests the SMF to switch the PDU session path so that the UPF forwards downlink traffic directly to the target gNB instead of using the indirect forwarding tunnel. The SMF updates the UPF via N4 with the new AN tunnel endpoint.',
      details: [
        'Service: Nsmf_PDUSession_UpdateSMContext',
        'HO-State: Completed',
        'AN Tunnel Info: target gNB UL TEID and IP',
        'Requests teardown of indirect forwarding rules',
        'PDU Session ID: affected session',
        'Ref: TS 29.502 §5.2.2.3'
      ],
      ref: 'TS 29.502 §5.2.2.3',
      color: '#fb923c'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification (direct path)',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'path_switch',
      description: 'The SMF updates the UPF session to replace the indirect forwarding FAR with a direct forwarding rule pointing to the target gNB tunnel endpoint. This redirects all downlink PDU session traffic to flow via the target gNB path.',
      details: [
        'Message: PFCP Session Modification Request',
        'Update FAR: outer header creation → target gNB TEID',
        'Remove indirect forwarding PDR and FAR',
        'DL traffic now sent directly to target gNB',
        'End Marker generation requested',
        'Ref: TS 29.244 §7.5.4'
      ],
      ref: 'TS 29.244 §7.5.4',
      color: '#2dd4bf'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'upf',
      to: 'smf',
      label: 'N4 Session Modification Response',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'path_switch',
      description: 'The UPF acknowledges the session modification, confirming that the direct downlink path to the target gNB is active and the indirect forwarding rules have been removed. The UPF also sends end markers on the old forwarding tunnels.',
      details: [
        'Message: PFCP Session Modification Response',
        'Cause: Request Accepted',
        'Confirms new DL FAR active toward target gNB',
        'Indirect forwarding tunnel torn down',
        'End Markers queued for transmission',
        'Ref: TS 29.244 §7.5.5'
      ],
      ref: 'TS 29.244 §7.5.5',
      color: '#2dd4bf'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'smf',
      to: 'amf',
      label: 'Nsmf_PDUSession_UpdateSMContext Resp',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'path_switch',
      description: 'The SMF responds to the AMF confirming that the PDU session path has been successfully switched to the target gNB and the UPF is now routing traffic directly. This completes the user-plane path switch and allows the AMF to release source resources.',
      details: [
        'Service: Nsmf_PDUSession_UpdateSMContext response',
        'HTTP status: 200 OK',
        'PDU Session updated to target gNB path',
        'UPF DL TEID for target gNB confirmed',
        'Signals AMF to proceed with source release',
        'Ref: TS 29.502 §5.2.2.3'
      ],
      ref: 'TS 29.502 §5.2.2.3',
      color: '#fb923c'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'amf',
      to: 'sgnb',
      label: 'UE Context Release Command',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'completion',
      description: 'The AMF instructs the source gNB to release all resources held for the UE now that the handover is complete and the path has been switched. This frees radio and transport resources at the source side.',
      details: [
        'Message: NGAP UEContextReleaseCommand',
        'Cause: Successful Handover',
        'Triggers release of source gNB radio resources',
        'Source gNB stops data forwarding on receipt',
        'All source-side bearers and contexts released',
        'Ref: TS 38.413 §9.2.3.3'
      ],
      ref: 'TS 38.413 §9.2.3.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-16',
      step: 16,
      from: 'sgnb',
      to: 'amf',
      label: 'UE Context Release Complete',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'completion',
      description: 'The source gNB confirms that all UE context resources have been released and the handover procedure is fully complete from the source side. The AMF can now clean up any remaining source-side state.',
      details: [
        'Message: NGAP UEContextReleaseComplete',
        'All source gNB radio resources freed',
        'Logical channel and PDCP context released',
        'Any remaining forwarding tunnels torn down',
        'Source gNB has no further UE context',
        'Ref: TS 38.413 §9.2.3.4'
      ],
      ref: 'TS 38.413 §9.2.3.4',
      color: '#60a5fa'
    },
    {
      id: 'msg-17',
      step: 17,
      from: 'upf',
      to: 'tgnb',
      label: 'End Marker (data forwarding stops)',
      interface: 'N3',
      protocol: 'GTP-U',
      phase: 'completion',
      description: 'The UPF sends an End Marker packet on the indirect forwarding tunnel to the target gNB, signaling that no further forwarded packets will arrive on that tunnel. This allows the target gNB to flush its reordering buffer and deliver all in-order packets to the UE.',
      details: [
        'GTP-U message type: End Marker (0xFE)',
        'Sent on indirect forwarding DL tunnel',
        'Signals last forwarded packet boundary to target gNB',
        'Target gNB flushes PDCP reorder buffer on receipt',
        'Ensures lossless in-order delivery to UE',
        'Ref: TS 29.281 §5.1'
      ],
      ref: 'TS 29.281 §5.1',
      color: '#2dd4bf'
    }
  ]
};

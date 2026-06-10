import { CallFlow } from '../types';

export const pduSessionReleaseFlow: CallFlow = {
  id: 'pdu-session-release',
  name: '5G PDU Session Release (UE-initiated)',
  description: 'UE initiates release of a PDU session, triggering policy termination, UPF tunnel teardown, and AN resource release.',
  ref: 'TS 23.502 §4.3.4',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE requesting release of an active PDU session.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Relays NAS message and releases corresponding DRBs.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Forwards SM release request to SMF and coordinates AN release.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Terminates the PDU session, clears PCF policy, and deletes UPF state.'
    },
    {
      id: 'pcf',
      label: 'PCF',
      sublabel: 'Policy Control Function',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'Terminates the SM Policy Association for the released session.'
    },
    {
      id: 'upf',
      label: 'UPF',
      sublabel: 'User Plane Function',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'Deletes the PFCP session and releases the UE IP address.'
    }
  ],
  phases: [
    {
      id: 'release_req',
      label: 'Release Request',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'policy_term',
      label: 'Policy Termination',
      color: '#d8b4fe',
      bgColor: 'rgba(192,132,252,0.07)',
      startStep: 4,
      endStep: 5
    },
    {
      id: 'upf_teardown',
      label: 'UPF Teardown',
      color: '#5eead4',
      bgColor: 'rgba(45,212,191,0.07)',
      startStep: 6,
      endStep: 7
    },
    {
      id: 'an_release',
      label: 'AN Release',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 8,
      endStep: 10
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 11,
      endStep: 12
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'gnb',
      label: 'PDU Session Release Request (NAS)',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'release_req',
      description: 'The UE sends a PDU Session Release Request NAS message over the radio interface to signal it wants to tear down the active PDU session. This message carries the PDU Session ID identifying which session to release. The gNB encapsulates the NAS PDU for forwarding toward the core network.',
      details: [
        'Message Type: PDU Session Release Request',
        'PDU Session ID: identifies the session to be released',
        'Cause: UE-initiated release',
        'Extended Protocol Discriminator: 5GS session management',
        'Interface: Uu (UE to gNB radio)'
      ],
      ref: 'TS 24.501 §8.3.3',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'gnb',
      to: 'amf',
      label: 'Uplink NAS Transport (Release Request)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'release_req',
      description: 'The gNB wraps the UE NAS message in an NGAP Uplink NAS Transport procedure and forwards it to the AMF. This message carries the NAS-PDU containing the PDU Session Release Request along with identifiers needed for routing. The AMF uses these identifiers to locate the correct UE context and associated SMF.',
      details: [
        'NGAP Procedure: Uplink NAS Transport',
        'NAS-PDU: PDU Session Release Request from UE',
        'AMF UE NGAP ID: AMF-assigned UE identifier',
        'RAN UE NGAP ID: gNB-assigned UE identifier',
        'Interface: N2 (gNB to AMF)'
      ],
      ref: 'TS 38.413 §8.6.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext Req',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'release_req',
      description: 'The AMF invokes the Nsmf_PDUSession_UpdateSMContext service operation on the SMF to relay the UE release request and instruct the SMF to initiate PDU session teardown. The request includes the NAS message from the UE and signals that the release should proceed. The SMF will coordinate policy cleanup and UPF deallocation in response.',
      details: [
        'Service Operation: Nsmf_PDUSession_UpdateSMContext',
        'HTTP Method: POST',
        'SM Context ID: identifies the PDU session context at SMF',
        'UE NAS PDU: forwarded PDU Session Release Request',
        'Release Flag: indicates session is to be released',
        'Interface: N11 (AMF to SMF)'
      ],
      ref: 'TS 29.502 §5.2.2',
      color: '#fb923c'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'smf',
      to: 'pcf',
      label: 'Npcf_SMPolicyControl_Delete',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy_term',
      description: 'The SMF deletes the SM Policy Association at the PCF, terminating all policy and charging rules associated with the PDU session. This HTTP DELETE request signals to the PCF that the session is being torn down and that installed PCC rules and event triggers are no longer needed. The PCF will release all policy state for this session upon receiving this request.',
      details: [
        'Service Operation: Npcf_SMPolicyControl_Delete',
        'HTTP Method: DELETE',
        'SM Policy ID: identifier for the SM Policy Association',
        'Termination Cause: UE-initiated release',
        'Interface: N7 (SMF to PCF)'
      ],
      ref: 'TS 29.512 §4.2.4',
      color: '#c084fc'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'pcf',
      to: 'smf',
      label: '204 No Content',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy_term',
      description: 'The PCF acknowledges the policy association deletion with an HTTP 204 No Content response, confirming that the SM Policy Association has been successfully terminated. All PCC rules, session-level policies, and event subscriptions for this PDU session are now removed at the PCF. The SMF can proceed to tear down the user plane resources.',
      details: [
        'HTTP Status: 204 No Content',
        'Indication: SM Policy Association successfully deleted',
        'PCC Rules: all rules for this session removed',
        'Event Triggers: all session event subscriptions cleared',
        'Interface: N7 (PCF to SMF)'
      ],
      ref: 'TS 29.512 §4.2.4',
      color: '#c084fc'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Deletion Request',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_teardown',
      description: 'The SMF sends a PFCP Session Deletion Request to the UPF instructing it to delete all PFCP session context associated with the PDU session, including all PDRs, FARs, QERs, and URRs. This triggers the UPF to release buffered packets, remove tunnel endpoints, and free the allocated UE IP address. The UPF will no longer process any user plane traffic for this session after deletion.',
      details: [
        'PFCP Message: Session Deletion Request',
        'SEID: SMF-assigned Session Endpoint Identifier',
        'Effect: removes all PDRs, FARs, QERs, URRs',
        'UE IP Address: returned to address pool on deletion',
        'GTP-U Tunnels: F-TEID entries released',
        'Interface: N4 (SMF to UPF)'
      ],
      ref: 'TS 29.244 §7.2.6',
      color: '#2dd4bf'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'upf',
      to: 'smf',
      label: 'N4 Session Deletion Response',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_teardown',
      description: 'The UPF confirms successful deletion of the PFCP session context with a Session Deletion Response carrying a success cause value. All user plane resources for the PDU session including tunnel endpoints, packet detection rules, and usage reporting contexts have been removed. The SMF can now proceed to release the access network resources via the AMF.',
      details: [
        'PFCP Message: Session Deletion Response',
        'Cause: Request accepted (success)',
        'SEID: SMF-assigned SEID echoed back',
        'Usage Report: final usage report if URR was configured',
        'Interface: N4 (UPF to SMF)'
      ],
      ref: 'TS 29.244 §7.2.6',
      color: '#2dd4bf'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'smf',
      to: 'amf',
      label: 'Nsmf_PDUSession_UpdateSMContext Resp',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'an_release',
      description: 'The SMF responds to the AMF with the UpdateSMContext response indicating that the core network resources have been released and the AMF should now proceed to release the access network resources. The response includes the N2 SM information needed by the AMF to build the NGAP PDU Session Resource Release Command for the gNB. This triggers the AN release phase.',
      details: [
        'Service Operation: Nsmf_PDUSession_UpdateSMContext response',
        'HTTP Status: 200 OK',
        'N2 SM Information: included for AN resource release',
        'PDU Session ID: identifies the session being released',
        'Cause: PDU session released successfully',
        'Interface: N11 (SMF to AMF)'
      ],
      ref: 'TS 29.502 §5.2.2',
      color: '#fb923c'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'amf',
      to: 'gnb',
      label: 'N2 PDU Session Resource Release Cmd',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'an_release',
      description: 'The AMF sends the NGAP PDU Session Resource Release Command to the gNB, instructing it to release all radio access network resources associated with the PDU session including DRBs and NG-U tunnels. This message carries the N2 SM information received from the SMF and identifies the specific PDU session resources to be released. The gNB must release the resources and respond with confirmation.',
      details: [
        'NGAP Procedure: PDU Session Resource Release',
        'PDU Session Resource to Release List: session ID and N2 SM info',
        'N2 SM Info: forwarded from SMF response',
        'AMF UE NGAP ID: AMF-assigned UE identifier',
        'RAN UE NGAP ID: gNB-assigned UE identifier',
        'Interface: N2 (AMF to gNB)'
      ],
      ref: 'TS 38.413 §8.5.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'gnb',
      to: 'amf',
      label: 'N2 PDU Session Resource Release Resp',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'an_release',
      description: 'The gNB confirms release of the AN resources with a PDU Session Resource Release Response, indicating the DRBs and GTP-U tunnels for the session have been torn down. The gNB also releases any radio resources allocated for the UE in the context of this PDU session. Upon receiving this response the AMF knows the access network side of the teardown is complete.',
      details: [
        'NGAP Procedure: PDU Session Resource Release Response',
        'PDU Session Resource Released List: confirms released sessions',
        'AMF UE NGAP ID: AMF-assigned UE identifier',
        'RAN UE NGAP ID: gNB-assigned UE identifier',
        'Interface: N2 (gNB to AMF)'
      ],
      ref: 'TS 38.413 §8.5.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'amf',
      to: 'ue',
      label: 'PDU Session Release Command (NAS)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'completion',
      description: 'The AMF sends a PDU Session Release Command NAS message to the UE to formally notify it that the network has completed release of the PDU session. This message confirms to the UE that the session is fully torn down on the network side and the UE should remove all local state associated with the session. The UE must respond with a PDU Session Release Complete.',
      details: [
        'Message Type: PDU Session Release Command',
        'PDU Session ID: session confirmed as released',
        '5GSM Cause: indicates reason for release',
        'Extended Protocol Discriminator: 5GS session management',
        'Interface: N1 (AMF to UE via gNB)'
      ],
      ref: 'TS 24.501 §8.3.4',
      color: '#34d399'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'ue',
      to: 'amf',
      label: 'PDU Session Release Complete (NAS)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'completion',
      description: 'The UE sends a PDU Session Release Complete NAS message to acknowledge the release command and confirm that all local PDU session state has been cleared, including IP address configuration and associated protocol layers. This final message closes the PDU session release signaling exchange and the PDU session is fully terminated on both UE and network sides. All resources associated with the session are now freed.',
      details: [
        'Message Type: PDU Session Release Complete',
        'PDU Session ID: identifies the completed release',
        'Extended Protocol Discriminator: 5GS session management',
        'UE Action: local IP and session context removed',
        'Interface: N1 (UE to AMF via gNB)'
      ],
      ref: 'TS 24.501 §8.3.4',
      color: '#34d399'
    }
  ]
};

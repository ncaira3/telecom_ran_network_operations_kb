import { CallFlow } from '../types';

export const ueDeregistrationFlow: CallFlow = {
  id: 'ue-deregistration',
  name: '5G UE-initiated Deregistration',
  description: 'UE gracefully disconnects from the 5G network, triggering PDU session releases, UDM deregistration, and RRC connection teardown.',
  ref: 'TS 23.502 §4.2.6',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE initiating graceful deregistration (e.g., power-off or SIM removal).'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Radio node releasing the UE RRC context after deregistration.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Processes deregistration, triggers session and subscription cleanup.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Releases PDU sessions and cleans up UPF state.'
    },
    {
      id: 'udm',
      label: 'UDM',
      sublabel: 'Unified Data Mgmt',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'Deregisters the AMF and removes UE context.'
    },
    {
      id: 'pcf',
      label: 'PCF',
      sublabel: 'Policy Control Function',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'Terminates SM policy associations for released PDU sessions.'
    }
  ],
  phases: [
    {
      id: 'dereg_request',
      label: 'Deregistration',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'session_release',
      label: 'Session Release',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 4,
      endStep: 8
    },
    {
      id: 'udm_cleanup',
      label: 'UDM Cleanup',
      color: '#fbcfe8',
      bgColor: 'rgba(244,114,182,0.07)',
      startStep: 9,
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
      label: 'Deregistration Request (NAS)',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'dereg_request',
      description: 'The UE sends a NAS Deregistration Request over the Uu radio interface to initiate disconnection. This message signals the network that the UE intends to detach, carrying the deregistration type (normal, switch-off, etc.) and 5GS mobile identity.',
      details: [
        'Message Type: Deregistration Request',
        'Deregistration Type: switch-off or normal',
        '5GS Mobile Identity: 5G-GUTI or SUCI',
        'Access Type: 3GPP access',
        'NAS Security: integrity-protected and ciphered'
      ],
      ref: 'TS 24.501 §8.2.11',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'gnb',
      to: 'amf',
      label: 'Uplink NAS Transport (Deregistration)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'dereg_request',
      description: 'The gNB encapsulates the UE NAS Deregistration Request in an NGAP Uplink NAS Transport message and forwards it to the serving AMF. This transparently tunnels the NAS PDU over the N2 interface without the gNB inspecting NAS content.',
      details: [
        'NGAP Procedure: UL NAS Transport',
        'NAS-PDU: encapsulated Deregistration Request',
        'RAN-UE-NGAP-ID: local gNB UE context identifier',
        'AMF-UE-NGAP-ID: AMF-assigned UE context identifier',
        'User Location Information: NR-CGI and TAI'
      ],
      ref: 'TS 38.413 §8.6.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'amf',
      to: 'ue',
      label: 'Deregistration Accept',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'dereg_request',
      description: 'The AMF confirms the deregistration to the UE via a NAS Deregistration Accept message, completing the NAS-layer signalling exchange. This message is omitted for switch-off deregistration when the UE does not wait for a response.',
      details: [
        'Message Type: Deregistration Accept',
        'Direction: network to UE',
        'Condition: sent only for non-switch-off deregistration',
        'NAS Security: integrity-protected and ciphered',
        'Triggers: AMF starts session and context cleanup'
      ],
      ref: 'TS 24.501 §8.2.12',
      color: '#34d399'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_ReleaseSMContext Req',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'session_release',
      description: 'The AMF invokes the SMF service operation to release the SM context for each active PDU session associated with the deregistering UE. This triggers the SMF to tear down user-plane resources and associated policy and UPF state.',
      details: [
        'Service Operation: Nsmf_PDUSession_ReleaseSMContext',
        'PDU Session ID: identifier of the session to release',
        'UE SUPI: subscription permanent identifier',
        'Cause: UE deregistration',
        'HTTP Method: POST',
        'Release Reason: UE-initiated detach'
      ],
      ref: 'TS 23.502 §4.2.6.2',
      color: '#fb923c'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'smf',
      to: 'pcf',
      label: 'Npcf_SMPolicyControl_Delete',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'session_release',
      description: 'The SMF deletes the SM policy association with the PCF to release all policy rules and charging instructions for the PDU session. This ensures no stale PCC rules remain after the session is torn down.',
      details: [
        'Service Operation: Npcf_SMPolicyControl_Delete',
        'SM Policy ID: identifier of the policy association',
        'HTTP Method: DELETE',
        'Cause: PDU session release due to UE deregistration',
        'Triggers: PCF removes all PCC rules for the session'
      ],
      ref: 'TS 23.502 §4.2.6.2',
      color: '#c084fc'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'pcf',
      to: 'smf',
      label: '204 No Content (Policy Deleted)',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'session_release',
      description: 'The PCF acknowledges the SM policy deletion with an HTTP 204 No Content response, confirming that all PCC rules and policy context for the session have been removed. The SMF proceeds with UPF resource release upon receiving this confirmation.',
      details: [
        'HTTP Status: 204 No Content',
        'Indicates: SM policy association successfully deleted',
        'PCF action: removes all stored PCC rules and session data',
        'No response body returned',
        'SMF proceeds to N4 session deletion'
      ],
      ref: 'TS 29.512 §4.2.4',
      color: '#c084fc'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Deletion Request',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'session_release',
      description: 'The SMF sends a PFCP Session Deletion Request to the UPF to remove the forwarding state and packet detection rules for the PDU session. This stops all user-plane traffic handling for the UE and releases tunnel endpoints.',
      details: [
        'PFCP Message: Session Deletion Request',
        'SEID: session endpoint identifier on the UPF',
        'Sequence Number: used for request/response correlation',
        'Effect: UPF removes all PDRs, FARs, and QERs for session',
        'GTP-U tunnel endpoints released'
      ],
      ref: 'TS 29.244 §7.2.7',
      color: '#2dd4bf'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'upf',
      to: 'smf',
      label: 'N4 Session Deletion Response',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'session_release',
      description: 'The UPF acknowledges the PFCP Session Deletion Request, confirming that all user-plane resources and forwarding context for the PDU session have been successfully removed. Usage reports may be included to enable final charging record generation.',
      details: [
        'PFCP Message: Session Deletion Response',
        'Cause: Request Accepted',
        'SEID: session endpoint identifier',
        'Usage Report: final volume/time usage for charging',
        'All PDRs, FARs, URRs for the session removed'
      ],
      ref: 'TS 29.244 §7.2.7',
      color: '#2dd4bf'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'amf',
      to: 'udm',
      label: 'Nudm_UECM_Deregistration',
      interface: 'N8',
      protocol: 'HTTP/2 (SBI)',
      phase: 'udm_cleanup',
      description: 'The AMF notifies the UDM to deregister itself as the serving AMF for the UE, removing the AMF registration from the UE context in the UDM. This ensures the UDM no longer routes network-initiated requests for this UE to the departing AMF.',
      details: [
        'Service Operation: Nudm_UECM_Deregistration',
        'SUPI: UE subscription permanent identifier',
        'AMF Instance ID: deregistering AMF identity',
        'Access Type: 3GPP access',
        'HTTP Method: DELETE',
        'Cause: UE deregistration'
      ],
      ref: 'TS 23.502 §4.2.6.2',
      color: '#22d3ee'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'udm',
      to: 'amf',
      label: '204 No Content (UE Deregistered)',
      interface: 'N8',
      protocol: 'HTTP/2 (SBI)',
      phase: 'udm_cleanup',
      description: 'The UDM confirms successful deregistration of the AMF for the UE with an HTTP 204 No Content response. The UE subscription context and AMF binding in the UDM are now cleared, completing subscription-layer cleanup.',
      details: [
        'HTTP Status: 204 No Content',
        'Indicates: AMF deregistration from UDM successful',
        'UDM action: clears AMF registration for SUPI',
        'No response body returned',
        'AMF proceeds to release the N2 UE context'
      ],
      ref: 'TS 29.503 §5.3.2',
      color: '#22d3ee'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'amf',
      to: 'gnb',
      label: 'UE Context Release Command',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'completion',
      description: 'The AMF commands the gNB to release the UE NGAP context and associated RRC connection, signalling that all core-network cleanup is complete. The gNB will tear down the RRC connection and release radio resources upon receipt.',
      details: [
        'NGAP Procedure: UE Context Release Command',
        'AMF-UE-NGAP-ID: AMF-assigned UE identifier',
        'RAN-UE-NGAP-ID: gNB-assigned UE identifier',
        'Cause: NAS deregistration',
        'Effect: gNB initiates RRC connection release'
      ],
      ref: 'TS 38.413 §8.3.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'gnb',
      to: 'amf',
      label: 'UE Context Release Complete',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'completion',
      description: 'The gNB acknowledges to the AMF that the UE NGAP context and RRC resources have been fully released. This final message completes the deregistration procedure and all network resources for the UE are now freed.',
      details: [
        'NGAP Procedure: UE Context Release Complete',
        'AMF-UE-NGAP-ID: AMF-assigned UE identifier',
        'RAN-UE-NGAP-ID: gNB-assigned UE identifier',
        'RRC connection released and radio resources freed',
        'AMF deletes remaining UE MM context'
      ],
      ref: 'TS 38.413 §8.3.3',
      color: '#60a5fa'
    }
  ]
};

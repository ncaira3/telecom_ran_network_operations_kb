import { CallFlow } from '../types';

export const pduSessionEstablishmentFlow: CallFlow = {
  id: 'pdu-session-establishment',
  name: '5G PDU Session Establishment',
  description: 'UE-requested PDU session establishment including SMF selection, PCF policy enforcement, UPF tunnel setup, and AN radio bearer configuration.',
  ref: 'TS 23.502 §4.3.2',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Mobile device requesting a new PDU session for data connectivity.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Radio access node; relays NAS and sets up DRBs for the PDU session.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Relays SM messages between the UE and the selected SMF.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Creates and manages the PDU session; selects UPF and PCF.'
    },
    {
      id: 'pcf',
      label: 'PCF',
      sublabel: 'Policy Control Function',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'Provides QoS and PCC rules for the PDU session.'
    },
    {
      id: 'udm',
      label: 'UDM',
      sublabel: 'Unified Data Mgmt',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'Provides SM subscription data (session-AMBR, QoS, allowed DNNs).'
    },
    {
      id: 'upf',
      label: 'UPF',
      sublabel: 'User Plane Function',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'User-plane anchor; allocates UE IP and handles packet forwarding.'
    }
  ],
  phases: [
    {
      id: 'request',
      label: 'UE Request',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'smf_select',
      label: 'SMF Selection',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 3,
      endStep: 5
    },
    {
      id: 'policy',
      label: 'Policy',
      color: '#d8b4fe',
      bgColor: 'rgba(192,132,252,0.07)',
      startStep: 6,
      endStep: 7
    },
    {
      id: 'upf_setup',
      label: 'UPF Setup',
      color: '#5eead4',
      bgColor: 'rgba(45,212,191,0.07)',
      startStep: 8,
      endStep: 9
    },
    {
      id: 'accept',
      label: 'Session Accept',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 10,
      endStep: 14
    },
    {
      id: 'up_activation',
      label: 'UP Activation',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 15,
      endStep: 18
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'gnb',
      label: 'PDU Session Establishment Request',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'request',
      description: 'The UE sends a NAS PDU Session Establishment Request over the Uu radio interface to initiate a new PDU session. This message carries the requested DNN, S-NSSAI, and PDU session type so the network can locate the correct SMF and UPF.',
      details: [
        'Message Type: PDU Session Establishment Request',
        'PDU Session ID: assigned by UE (1–15)',
        'DNN: requested Data Network Name (e.g. internet)',
        'S-NSSAI: requested network slice identifier',
        'PDU Session Type: IPv4 / IPv6 / IPv4v6 / Ethernet',
        'SSC Mode: Session and Service Continuity mode requested'
      ],
      ref: 'TS 24.501 §8.3.1',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'gnb',
      to: 'amf',
      label: 'Uplink NAS Transport',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'request',
      description: 'The gNB encapsulates the NAS PDU Session Establishment Request in an NGAP Uplink NAS Transport message and forwards it to the AMF over the N2 interface. This NGAP message also carries the RAN UE NGAP ID and the UE location so the AMF can route the SM message to the correct SMF.',
      details: [
        'NGAP Procedure: Uplink NAS Transport',
        'RAN UE NGAP ID: gNB-local UE context identifier',
        'AMF UE NGAP ID: AMF-local UE context identifier',
        'NAS-PDU: encapsulated PDU Session Establishment Request',
        'User Location Information: NR CGI + TAI',
        'RRC Establishment Cause: from initial context'
      ],
      ref: 'TS 38.413 §8.6.2',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_CreateSMContext Req',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'smf_select',
      description: 'The AMF selects an SMF via NRF lookup and invokes the Nsmf_PDUSession_CreateSMContext service operation to create an SM Context for the new PDU session. The request carries the SM NAS message, subscriber identity, DNN, and S-NSSAI needed for session establishment.',
      details: [
        'Service Operation: Nsmf_PDUSession_CreateSMContext',
        'SUPI: subscriber permanent identifier',
        'DNN: Data Network Name for this session',
        'S-NSSAI: network slice selection assistance information',
        'SM NAS PDU: forwarded PDU Session Establishment Request',
        'PCF ID / AMF ID: for subsequent N15/N11 interactions'
      ],
      ref: 'TS 29.502 §5.2.2.2',
      color: '#fb923c'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'smf',
      to: 'udm',
      label: 'Nudm_SDM_Get (SM Subscription Data)',
      interface: 'N10',
      protocol: 'HTTP/2 (SBI)',
      phase: 'smf_select',
      description: 'The SMF queries the UDM for the subscriber\'s session management subscription data to validate the requested DNN/S-NSSAI and retrieve authorised QoS parameters. This ensures the session is permitted and that the correct session-AMBR and default QoS are applied.',
      details: [
        'Service Operation: Nudm_SDM_Get',
        'Data Set: SessionManagementSubscriptionData',
        'SUPI: subscriber identifier',
        'DNN: Data Network Name to retrieve subscription for',
        'S-NSSAI: slice for which data is requested',
        'Requested fields: session-AMBR, allowed PDU session types, SSC modes'
      ],
      ref: 'TS 29.503 §5.2.2.2',
      color: '#22d3ee'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'udm',
      to: 'smf',
      label: 'SM Subscription Data Response',
      interface: 'N10',
      protocol: 'HTTP/2 (SBI)',
      phase: 'smf_select',
      description: 'The UDM returns the session management subscription data to the SMF, confirming the subscriber is authorised for the requested DNN/S-NSSAI. The response includes the session-AMBR, default QoS profile, and any static IP address or PDN address information.',
      details: [
        'HTTP Status: 200 OK',
        'Session-AMBR: authorised aggregate max bit rate',
        'Default QoS: 5QI, ARP, priority level',
        'Allowed PDU Session Types: IPv4, IPv6, IPv4v6',
        'Allowed SSC Modes: SSC Mode 1/2/3 bitmap',
        'Static IP: optional pre-assigned UE IP address'
      ],
      ref: 'TS 29.503 §5.2.2.2',
      color: '#22d3ee'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'smf',
      to: 'pcf',
      label: 'Npcf_SMPolicyControl_Create Req',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy',
      description: 'The SMF invokes Npcf_SMPolicyControl_Create to establish a policy association with the PCF for this PDU session. The PCF uses the provided context (SUPI, DNN, S-NSSAI, UE IP) to evaluate applicable PCC rules and return the authorised QoS and charging policies.',
      details: [
        'Service Operation: Npcf_SMPolicyControl_Create',
        'SUPI / GPSI: subscriber identifiers',
        'DNN: Data Network Name for policy lookup',
        'S-NSSAI: slice identifier for policy context',
        'PDU Session ID: session being established',
        'UE IPv4/IPv6 Address: allocated or requested address'
      ],
      ref: 'TS 29.512 §4.2.2',
      color: '#c084fc'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'pcf',
      to: 'smf',
      label: 'SM Policy Decision (PCC Rules, QoS)',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy',
      description: 'The PCF responds with a policy decision containing the PCC rules, QoS flow descriptions, and session-level policy parameters for the PDU session. The SMF will translate these PCC rules into QoS flow rules for the UPF and QoS rules sent to the UE.',
      details: [
        'HTTP Status: 201 Created',
        'PCC Rules: packet filters, precedence, QoS reference',
        'QoS Characteristics: 5QI, GBR/non-GBR parameters',
        'Session-AMBR: PCF-authorised session bit rate',
        'Default QoS Flow: linked 5QI and ARP',
        'Charging Data: online/offline charging rules'
      ],
      ref: 'TS 29.512 §4.2.2',
      color: '#c084fc'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Establishment Request',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_setup',
      description: 'The SMF sends a PFCP Session Establishment Request to the selected UPF to create the user-plane forwarding context for the PDU session. This message programs the PDRs, FARs, and QERs that define how the UPF should handle uplink and downlink packets for the UE.',
      details: [
        'PFCP Message: Session Establishment Request',
        'F-SEID: SMF fully qualified SEID for this session',
        'PDRs: Packet Detection Rules for UL and DL',
        'FARs: Forwarding Action Rules (N3 tunnel endpoint)',
        'QERs: QoS Enforcement Rules (session-AMBR, 5QI)',
        'UE IP Address Allocation: request for UE IP from UPF pool'
      ],
      ref: 'TS 29.244 §7.2.2',
      color: '#2dd4bf'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'upf',
      to: 'smf',
      label: 'N4 Session Establishment Response',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_setup',
      description: 'The UPF acknowledges the session creation and returns its N3 TEID and allocated UE IP address to the SMF. The SMF uses the UPF\'s F-TEID to build the CN tunnel information included in the subsequent N2 resource setup request to the gNB.',
      details: [
        'PFCP Message: Session Establishment Response',
        'Cause: Request Accepted',
        'UP F-SEID: UPF fully qualified SEID',
        'Created PDR: confirmed PDR ID and UPF F-TEID',
        'UE IP Address: allocated IPv4/IPv6 address for the UE',
        'N3 TEID: GTP-U tunnel endpoint ID on N3 interface'
      ],
      ref: 'TS 29.244 §7.2.2',
      color: '#2dd4bf'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'smf',
      to: 'amf',
      label: 'Nsmf_PDUSession_CreateSMContext Resp',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'accept',
      description: 'The SMF responds to the AMF with the SM Context ID and the N2 SM information (including the UPF N3 tunnel endpoint) needed to set up the radio bearer. The AMF will include this N2 SM information in the subsequent NGAP PDU Session Resource Setup Request to the gNB.',
      details: [
        'HTTP Status: 201 Created',
        'SM Context ID: URI reference for subsequent SM operations',
        'N2 SM Information: PDU Session Resource Setup Request Transfer',
        'UPF GTP-U TEID: CN tunnel endpoint for N3 interface',
        'UPF Transport Layer Address: IP address of UPF N3 interface',
        'PDU Session Type: confirmed IPv4/IPv6/IPv4v6'
      ],
      ref: 'TS 29.502 §5.2.2.2',
      color: '#fb923c'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'amf',
      to: 'gnb',
      label: 'N2 PDU Session Resource Setup Request',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'accept',
      description: 'The AMF sends an NGAP PDU Session Resource Setup Request to the gNB carrying the N2 SM information and the NAS PDU Session Establishment Accept. The gNB uses the CN tunnel info to configure the N3 GTP-U tunnel and allocates radio resources for the new PDU session.',
      details: [
        'NGAP Procedure: PDU Session Resource Setup Request',
        'PDU Session ID: identifies the session to set up',
        'NAS-PDU: PDU Session Establishment Accept for the UE',
        'PDU Session Resource Setup Request Transfer: CN tunnel info',
        'UPF N3 GTP-U TEID: for downlink N3 tunnel setup',
        'QoS Flow Setup Request List: 5QI, GBR/non-GBR parameters'
      ],
      ref: 'TS 38.413 §8.2.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'gnb',
      to: 'ue',
      label: 'RRC Reconfiguration + Session Accept',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'accept',
      description: 'The gNB sends an RRC Reconfiguration message to the UE to add the data radio bearer (DRB) for the new PDU session; it includes the NAS PDU Session Establishment Accept as a piggybacked NAS container. The UE now knows its IP address, QoS rules, and the DRB mapping for the PDU session.',
      details: [
        'RRC Message: RRCReconfiguration',
        'DRB-ToAddModList: new DRB ID and configuration',
        'DedicatedNAS-Message: PDU Session Establishment Accept',
        'UE IP Address: assigned address in NAS accept',
        'QoS Rules: mapped from PCC rules for UE enforcement',
        'S-NSSAI / DNN: confirmed slice and data network'
      ],
      ref: 'TS 38.331 §5.3.5 / TS 24.501 §8.3.2',
      color: '#f59e0b'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'ue',
      to: 'gnb',
      label: 'RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'accept',
      description: 'The UE confirms successful completion of the RRC reconfiguration procedure, indicating that the DRB has been established and the UE is ready to send and receive user-plane data. This triggers the gNB to respond to the AMF and finalise the N3 tunnel setup.',
      details: [
        'RRC Message: RRCReconfigurationComplete',
        'Transaction ID: matches the reconfiguration request',
        'UE confirms DRB establishment complete',
        'UL GTP-U TEID available for gNB N3 interface',
        'UE state: RRC Connected, PDU session active',
        'Timing: sent on new DRB logical channel'
      ],
      ref: 'TS 38.331 §5.3.5',
      color: '#f59e0b'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'gnb',
      to: 'amf',
      label: 'N2 PDU Session Resource Setup Resp',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'accept',
      description: 'The gNB responds to the AMF confirming that the radio resources have been successfully allocated and provides the AN tunnel information (gNB N3 GTP-U TEID) for the PDU session. The AMF forwards this AN tunnel info to the SMF so it can update the UPF forwarding rules.',
      details: [
        'NGAP Procedure: PDU Session Resource Setup Response',
        'PDU Session Resource Setup Response Transfer: AN tunnel info',
        'gNB N3 GTP-U TEID: uplink tunnel endpoint at gNB',
        'gNB Transport Layer Address: gNB N3 IP address',
        'QoS Flow Per TNL Information: accepted QoS flows',
        'PDU Session ID: confirms which session was set up'
      ],
      ref: 'TS 38.413 §8.2.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext Req',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'up_activation',
      description: 'The AMF invokes Nsmf_PDUSession_UpdateSMContext to deliver the AN tunnel information from the gNB to the SMF so that the N3 GTP-U uplink path can be programmed into the UPF. This triggers the SMF to issue an N4 Session Modification to the UPF to activate the uplink forwarding rule.',
      details: [
        'Service Operation: Nsmf_PDUSession_UpdateSMContext',
        'N2 SM Information: PDU Session Resource Setup Response Transfer',
        'gNB GTP-U TEID: uplink N3 tunnel endpoint',
        'gNB Transport Layer Address: gNB N3 IP address',
        'Request Type: AN resource established notification',
        'PDU Session ID: identifies the session being updated'
      ],
      ref: 'TS 29.502 §5.2.2.3',
      color: '#fb923c'
    },
    {
      id: 'msg-16',
      step: 16,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification Request',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'up_activation',
      description: 'The SMF sends a PFCP Session Modification Request to the UPF to update the uplink FAR with the gNB\'s N3 GTP-U endpoint, thereby activating the end-to-end user-plane path. Until this step the uplink FAR had no valid destination, so user-plane data could not be forwarded.',
      details: [
        'PFCP Message: Session Modification Request',
        'F-SEID: SMF session endpoint identifier',
        'Update FAR: uplink FAR with gNB TEID and address',
        'Apply Action: FORW (forward packets to gNB)',
        'Outer Header Creation: GTP-U with gNB N3 TEID',
        'QER Update: apply session-AMBR enforcement'
      ],
      ref: 'TS 29.244 §7.2.4',
      color: '#2dd4bf'
    },
    {
      id: 'msg-17',
      step: 17,
      from: 'upf',
      to: 'smf',
      label: 'N4 Session Modification Response',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'up_activation',
      description: 'The UPF acknowledges the session modification confirming that the uplink forwarding rule has been programmed with the gNB\'s N3 GTP-U endpoint. The end-to-end user-plane path is now fully active and the UE can exchange data packets via the established PDU session.',
      details: [
        'PFCP Message: Session Modification Response',
        'Cause: Request Accepted',
        'Updated FAR confirmed: uplink path to gNB active',
        'Uplink N3 tunnel: gNB TEID programmed in UPF',
        'Downlink N3 tunnel: UPF TEID already known to gNB',
        'User plane status: bidirectional data flow enabled'
      ],
      ref: 'TS 29.244 §7.2.4',
      color: '#2dd4bf'
    },
    {
      id: 'msg-18',
      step: 18,
      from: 'smf',
      to: 'amf',
      label: 'Nsmf_PDUSession_UpdateSMContext Resp',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'up_activation',
      description: 'The SMF notifies the AMF that the SM Context update is complete and the PDU session user plane is fully established. This concludes the PDU Session Establishment procedure and the UE is now connected with an active data path to the requested DNN.',
      details: [
        'HTTP Status: 200 OK',
        'SM Context State: Active',
        'PDU Session established end-to-end',
        'N3 tunnel: bidirectional GTP-U path active',
        'QoS flows: default QoS flow operational',
        'UE IP Address: in use on established session'
      ],
      ref: 'TS 29.502 §5.2.2.3',
      color: '#fb923c'
    }
  ]
};

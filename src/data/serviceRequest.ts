import { CallFlow } from '../types';

export const serviceRequestFlow: CallFlow = {
  id: 'service-request',
  name: '5G Service Request (UE-triggered)',
  description: 'UE transitions from CM-IDLE to CM-CONNECTED to resume an existing PDU session, re-establishing NAS security and activating the user-plane path.',
  ref: 'TS 23.502 §4.2.3',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Idle UE initiating a service request to resume data or receive a mobile terminating call.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Radio access node establishing RRC connection and coordinating context setup.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Verifies UE identity, restores security context, and triggers user-plane activation.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Reactivates the PDU session user plane in the UPF.'
    },
    {
      id: 'upf',
      label: 'UPF',
      sublabel: 'User Plane Function',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'Re-establishes the data forwarding path toward the RAN.'
    }
  ],
  phases: [
    {
      id: 'rrc_nas',
      label: 'RRC + NAS',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'security',
      label: 'Security',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 3,
      endStep: 4
    },
    {
      id: 'up_activation',
      label: 'UP Activation',
      color: '#5eead4',
      bgColor: 'rgba(45,212,191,0.07)',
      startStep: 5,
      endStep: 8
    },
    {
      id: 'an_setup',
      label: 'AN Resource Setup',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 9,
      endStep: 12
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'gnb',
      label: 'RRC Connection Resume + Service Request',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'rrc_nas',
      description: 'The UE initiates RRC connection resumption to exit CM-IDLE, piggybacking a NAS Service Request message to signal its intent to resume a PDU session. This combined message reduces latency by avoiding a separate RRC establishment phase.',
      details: [
        'Message type: RRCResumeRequest / NAS Service Request',
        'Trigger: UE has uplink data or receives paging',
        'Resume ID: I-RNTI identifying the stored RRC context',
        'Service type: Data (0x00) or MO-signalling',
        'NAS MAC: Short integrity protection token',
        'UE security capability included for re-negotiation'
      ],
      ref: 'TS 38.331 §5.3.13 / TS 24.501 §8.2.6',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'gnb',
      to: 'amf',
      label: 'Initial UE Message (Service Request)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'rrc_nas',
      description: 'The gNB wraps the NAS Service Request in an NGAP Initial UE Message and forwards it to the AMF, providing RAN-side context for mobility and resource management. This message allows the AMF to correlate the UE context using the 5G-S-TMSI included by the UE.',
      details: [
        'NGAP message: InitialUEMessage',
        'NAS-PDU: forwarded NAS Service Request',
        '5G-S-TMSI: temporary UE identity for AMF lookup',
        'User Location Information: NR CGI + TAI',
        'RRC Establishment Cause: mo-Data or mt-Access',
        'AMF UE NGAP ID: assigned by AMF on response'
      ],
      ref: 'TS 38.413 §8.6.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'amf',
      to: 'ue',
      label: 'Security Mode Command',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'security',
      description: 'The AMF locates the stored 5G NAS security context for the UE and issues a Security Mode Command to re-activate NAS integrity and ciphering. This step ensures all subsequent NAS signalling is protected before user-plane resources are allocated.',
      details: [
        'NAS message: SecurityModeCommand (type 0x5D)',
        'Selected NAS security algorithms: integrity + ciphering',
        'ngKSI: key set identifier referencing stored KAMF',
        'Replayed UE security capabilities for verification',
        'IMEISV request bit may be set for device identification',
        'Message integrity-protected with NAS-MAC (downlink)'
      ],
      ref: 'TS 24.501 §4.4.4.3',
      color: '#34d399'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'ue',
      to: 'amf',
      label: 'Security Mode Complete',
      interface: 'N1',
      protocol: 'NAS (secured)',
      phase: 'security',
      description: 'The UE activates the negotiated NAS security algorithms and responds with a Security Mode Complete, confirming the security context is in sync with the AMF. From this point NAS messages are both integrity-protected and ciphered.',
      details: [
        'NAS message: SecurityModeComplete (type 0x5E)',
        'IMEISV: included if requested by network',
        'Ciphered NAS message container: optional replayed Service Request',
        'NAS uplink COUNT updated and integrity-verified by AMF',
        'Both NAS-int and NAS-enc keys now active',
        'Triggers AMF to proceed with PDU session reactivation'
      ],
      ref: 'TS 24.501 §4.4.4.3',
      color: '#34d399'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext Req',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'up_activation',
      description: 'The AMF instructs the SMF to reactivate the user-plane for the existing PDU session by sending an UpdateSMContext request over the N11 SBI interface. This triggers the SMF to re-program the UPF with the new AN tunnel endpoint information.',
      details: [
        'SBI operation: POST .../sm-contexts/{smContextRef}/modify',
        'requestType: UE_REQ_PDU_SES_ACT',
        'N2 SM information: AN tunnel info from gNB (if pre-allocated)',
        'UE location and time zone forwarded from AMF',
        'RAT type: NR',
        'SM Context Ref: identifies the existing PDU session context'
      ],
      ref: 'TS 29.502 §5.2.2.3',
      color: '#fb923c'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification Request',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'up_activation',
      description: 'The SMF sends a PFCP Session Modification Request to the UPF to update the Packet Detection and Forwarding Action Rules with the new RAN-side GTP-U tunnel endpoint. This re-establishes the uplink and downlink data paths through the UPF.',
      details: [
        'PFCP message: Session Modification Request (type 52)',
        'F-SEID: identifies the existing PFCP session',
        'Update FAR: new AN GTP-U TEID and IP address (uplink destination)',
        'Apply Action: FORW (forward to RAN)',
        'BAR: buffered downlink packets released after FAR update',
        'Cause IE in response confirms successful rule installation'
      ],
      ref: 'TS 29.244 §7.5.4',
      color: '#2dd4bf'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'upf',
      to: 'smf',
      label: 'N4 Session Modification Response',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'up_activation',
      description: 'The UPF confirms successful installation of the updated forwarding rules and provides the SMF with any updated UPF-side tunnel parameters. A successful response means the UPF is ready to forward user-plane traffic once the RAN side is configured.',
      details: [
        'PFCP message: Session Modification Response (type 53)',
        'Cause: Request accepted (0x01)',
        'Created/Updated URR reports if usage reporting is active',
        'UPF F-TEID confirmed for downlink GTP-U tunnel',
        'Failed Rule ID absent on success',
        'Triggers SMF to respond to AMF with N2 SM information'
      ],
      ref: 'TS 29.244 §7.5.5',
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
      phase: 'up_activation',
      description: 'The SMF responds to the AMF with the N2 SM information containing the UPF downlink GTP-U tunnel endpoint, which the AMF will include in the NGAP message to the gNB. This closes the SMF-side processing loop and arms the AMF with the data needed for AN resource setup.',
      details: [
        'HTTP response: 200 OK',
        'N2 SM information: PDU Session Resource Setup Transfer IE',
        'UPF downlink GTP-U TEID and IP address for gNB',
        'QoS Flow list with QFIs and 5QIs',
        'PDU session type: IPv4/IPv6/Ethernet confirmed',
        'Cause: success; AMF may now trigger NGAP context setup'
      ],
      ref: 'TS 29.502 §5.2.2.3',
      color: '#fb923c'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'amf',
      to: 'gnb',
      label: 'Initial Context Setup Request',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'an_setup',
      description: 'The AMF sends an NGAP Initial Context Setup Request to the gNB carrying the UE security context and PDU session resource information, instructing the gNB to allocate radio resources and establish the GTP-U tunnel to the UPF. This message drives the gNB to configure the UE via RRC Reconfiguration.',
      details: [
        'NGAP message: InitialContextSetupRequest',
        'UE Security Capabilities: supported NR/E-UTRA algorithms',
        'Security Key: KgNB derived from KAMF and NAS uplink COUNT',
        'PDU Session Resource Setup List: QoS flows + UPF tunnel endpoint',
        'UE Aggregate Maximum Bit Rate (UE-AMBR)',
        'Allowed NSSAI for the current registration area'
      ],
      ref: 'TS 38.413 §8.7.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'gnb',
      to: 'ue',
      label: 'RRC Reconfiguration',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'an_setup',
      description: 'The gNB sends an RRC Reconfiguration message to the UE to establish Data Radio Bearers mapped to the active QoS flows of the resumed PDU session. This message also updates radio configuration parameters such as PDCP, RLC, and MAC settings as necessary.',
      details: [
        'RRC message: RRCReconfiguration',
        'DRB-ToAddModList: new Data Radio Bearers per QoS flow',
        'QoS Flow to DRB mapping per PDU session',
        'PDCP configuration: SN size, header compression (ROHC)',
        'Security config: cipheringAlgorithm and integrityProtAlgorithm for AS',
        'MeasConfig: measurement rules for mobility (if updated)'
      ],
      ref: 'TS 38.331 §5.3.5',
      color: '#f59e0b'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'ue',
      to: 'gnb',
      label: 'RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'an_setup',
      description: 'The UE confirms successful application of the RRC Reconfiguration, signalling that the radio bearers are established and the UE is ready to send and receive user-plane data. Upon receiving this message the gNB can begin forwarding uplink data from the UE to the UPF.',
      details: [
        'RRC message: RRCReconfigurationComplete',
        'DRBs activated: UE confirms each configured bearer is ready',
        'Uplink data may immediately follow on established DRBs',
        'AS security context active: AS-int and AS-enc keys in use',
        'Late non-critical extensions may carry UE capability updates',
        'Triggers gNB to send InitialContextSetupResponse to AMF'
      ],
      ref: 'TS 38.331 §5.3.5',
      color: '#f59e0b'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'gnb',
      to: 'amf',
      label: 'Initial Context Setup Response',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'an_setup',
      description: 'The gNB notifies the AMF that the UE context and all PDU session resources have been successfully established, providing the UPF with the RAN-side GTP-U tunnel endpoint. This completes the service request procedure and the UE is now in CM-CONNECTED with an active user plane.',
      details: [
        'NGAP message: InitialContextSetupResponse',
        'PDU Session Resource Setup Response List: per-session result',
        'AN GTP-U TEID and transport layer address (gNB uplink tunnel)',
        'QoS Flow per QFI: admitted QoS parameters',
        'AMF updates UE state to CM-CONNECTED',
        'AMF may forward AN tunnel info to SMF via UpdateSMContext if needed'
      ],
      ref: 'TS 38.413 §8.7.1',
      color: '#60a5fa'
    }
  ]
};

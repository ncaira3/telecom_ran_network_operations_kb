import { CallFlow } from '../types';

export const networkDeregistrationFlow: CallFlow = {
  id: 'network-deregistration',
  name: '5G Network-initiated Deregistration',
  description: 'The network (AMF) initiates deregistration of a UE, for example due to operator policy, subscription change, or UE being unreachable.',
  ref: 'TS 23.502 §4.2.7',
  nodes: [
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Initiates deregistration upon operator request, subscription change, or mobility failure.'
    },
    {
      id: 'udm',
      label: 'UDM',
      sublabel: 'Unified Data Mgmt',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'May trigger deregistration via Nudm_SDM_Notification when subscription changes.'
    },
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Receives the deregistration command and responds.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Forwards NAS messages and releases UE RRC context.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Releases active PDU sessions on network-initiated deregistration.'
    }
  ],
  phases: [
    {
      id: 'trigger',
      label: 'Trigger',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'ue_notify',
      label: 'UE Notification',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 3,
      endStep: 4
    },
    {
      id: 'session_cleanup',
      label: 'Session Cleanup',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 5,
      endStep: 7
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 8,
      endStep: 10
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'udm',
      to: 'amf',
      label: 'Nudm_SDM_Notification (Subscription Change)',
      interface: 'N8/HTTP2 (AMF↔UDM)',
      protocol: 'HTTP/2 (SBI)',
      phase: 'trigger',
      description: 'The UDM notifies the AMF of a subscription data change that necessitates deregistration of the UE. This could be triggered by a subscriber profile update, operator action, or service restriction. The notification carries the SUPI of the affected UE and relevant change details.',
      details: [
        'Direction: UDM → AMF',
        'Service Operation: Nudm_SDM_Notification',
        'Trigger: Subscription data modification or removal',
        'Key Parameter: SUPI (subscriber identifier)',
        'Notification Type: Deregistration required',
        'Standard: TS 29.503 §5.3.12'
      ],
      ref: 'TS 23.502 §4.2.7.1',
      color: '#22d3ee'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'amf',
      to: 'udm',
      label: 'Nudm_UECM_Deregistration',
      interface: 'N8/HTTP2 (AMF↔UDM)',
      protocol: 'HTTP/2 (SBI)',
      phase: 'trigger',
      description: 'The AMF informs the UDM that it is proceeding with deregistration of the UE, clearing the UE context registration in the UDM. This call updates the UDM so it no longer associates the UE with this AMF serving instance. The UDM acknowledges and clears the serving AMF record.',
      details: [
        'Direction: AMF → UDM',
        'Service Operation: Nudm_UECM_Deregistration',
        'Purpose: Remove AMF registration for SUPI in UDM',
        'Key Parameter: SUPI, AMF ID',
        'Effect: UDM clears serving AMF association',
        'Standard: TS 29.503 §5.4.2'
      ],
      ref: 'TS 23.502 §4.2.7.1',
      color: '#22d3ee'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'amf',
      to: 'gnb',
      label: 'Downlink NAS Transport (Deregistration Req)',
      interface: 'N2/NGAP (gNB↔AMF)',
      protocol: 'NGAP',
      phase: 'ue_notify',
      description: 'The AMF sends a Downlink NAS Transport NGAP message to the gNB, encapsulating the NAS Deregistration Request targeting the UE. This instructs the gNB to deliver the NAS payload to the UE over the air interface. The NGAP message includes the AMF UE NGAP ID and RAN UE NGAP ID to identify the UE context at the gNB.',
      details: [
        'Direction: AMF → gNB',
        'NGAP Message: Downlink NAS Transport',
        'Encapsulated NAS: Deregistration Request',
        'Key IEs: AMF UE NGAP ID, RAN UE NGAP ID, NAS-PDU',
        'De-registration Type: Network-initiated, switch-off or normal',
        'Standard: TS 38.413 §8.6.2'
      ],
      ref: 'TS 23.502 §4.2.7.2',
      color: '#60a5fa'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'gnb',
      to: 'ue',
      label: 'Deregistration Request',
      interface: 'Uu/RRC (UE↔gNB radio)',
      protocol: 'NAS/RRC',
      phase: 'ue_notify',
      description: 'The gNB delivers the NAS Deregistration Request to the UE over the Uu radio interface, instructing it to detach from the 5G network. The message specifies the de-registration type (re-registration required or not) and access type. The UE must release its 5G NAS context and respond with a Deregistration Accept.',
      details: [
        'Direction: gNB → UE',
        'NAS Message Type: Deregistration Request (network-initiated)',
        'De-registration Type: Re-registration required / not required',
        'Access Type: 3GPP access',
        '5GMM Cause: Included if applicable (e.g., #22 congestion)',
        'Standard: TS 24.501 §8.2.12'
      ],
      ref: 'TS 23.502 §4.2.7.2',
      color: '#f59e0b'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'ue',
      to: 'gnb',
      label: 'Deregistration Accept',
      interface: 'Uu/RRC (UE↔gNB radio)',
      protocol: 'NAS/RRC',
      phase: 'session_cleanup',
      description: 'The UE acknowledges the network-initiated deregistration by sending a NAS Deregistration Accept over the Uu interface. This confirms the UE has accepted the deregistration and will release its NAS context and 5G credentials. The UE subsequently stops 5G NAS activity on this access.',
      details: [
        'Direction: UE → gNB',
        'NAS Message Type: Deregistration Accept',
        'Purpose: UE acknowledges successful deregistration',
        'UE Action: Releases 5G NAS context, stops NAS timers',
        'Access: 3GPP access',
        'Standard: TS 24.501 §8.2.12.4'
      ],
      ref: 'TS 23.502 §4.2.7.3',
      color: '#f59e0b'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'gnb',
      to: 'amf',
      label: 'Uplink NAS Transport (Dereg Accept)',
      interface: 'N2/NGAP (gNB↔AMF)',
      protocol: 'NGAP',
      phase: 'session_cleanup',
      description: 'The gNB forwards the UE\'s NAS Deregistration Accept to the AMF via an Uplink NAS Transport NGAP message. This informs the AMF that the UE has acknowledged deregistration, allowing the AMF to proceed with releasing resources. The NGAP message carries the NAS-PDU and identifies the UE context.',
      details: [
        'Direction: gNB → AMF',
        'NGAP Message: Uplink NAS Transport',
        'Encapsulated NAS: Deregistration Accept',
        'Key IEs: AMF UE NGAP ID, RAN UE NGAP ID, NAS-PDU',
        'Purpose: Relay UE acceptance of deregistration to AMF',
        'Standard: TS 38.413 §8.6.3'
      ],
      ref: 'TS 23.502 §4.2.7.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_ReleaseSMContext Req',
      interface: 'N11/HTTP2 (AMF↔SMF)',
      protocol: 'HTTP/2 (SBI)',
      phase: 'session_cleanup',
      description: 'The AMF requests the SMF to release the SM context for each active PDU session belonging to the deregistering UE. This triggers the SMF to initiate PDU session release procedures including UPF resource teardown and PCF policy deletion. One request is sent per active PDU session.',
      details: [
        'Direction: AMF → SMF',
        'Service Operation: Nsmf_PDUSession_ReleaseSMContext',
        'Scope: All active PDU sessions for the UE',
        'Key Parameters: SM Context ID, SUPI, PDU Session ID',
        'Effect: Triggers UPF N4 session release and PCF policy removal',
        'Standard: TS 29.502 §5.2.2.3'
      ],
      ref: 'TS 23.502 §4.2.7.3',
      color: '#fb923c'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'smf',
      to: 'amf',
      label: 'Nsmf_PDUSession_ReleaseSMContext Resp',
      interface: 'N11/HTTP2 (AMF↔SMF)',
      protocol: 'HTTP/2 (SBI)',
      phase: 'completion',
      description: 'The SMF responds to the AMF confirming that the SM context and associated PDU session resources have been released. This includes confirmation that UPF bearers and PCF policy associations have been torn down. The AMF uses this response to confirm that all session state for the UE has been cleared.',
      details: [
        'Direction: SMF → AMF',
        'Service Operation: Nsmf_PDUSession_ReleaseSMContext (Response)',
        'HTTP Status: 200 OK or 204 No Content',
        'Confirmation: SM context deleted, UPF N4 sessions released',
        'PCF: Policy associations removed via N7',
        'Standard: TS 29.502 §5.2.2.3'
      ],
      ref: 'TS 23.502 §4.2.7.3',
      color: '#fb923c'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'amf',
      to: 'gnb',
      label: 'UE Context Release Command',
      interface: 'N2/NGAP (gNB↔AMF)',
      protocol: 'NGAP',
      phase: 'completion',
      description: 'The AMF instructs the gNB to release the UE\'s NGAP context and all associated radio resources, including the RRC connection. This message includes the cause of release so the gNB can log the event and free the resources. The gNB will tear down the UE RRC context upon receipt.',
      details: [
        'Direction: AMF → gNB',
        'NGAP Message: UE Context Release Command',
        'Key IEs: AMF UE NGAP ID, RAN UE NGAP ID, Cause',
        'Cause Value: NAS (e.g., deregistration)',
        'Effect: gNB releases RRC connection and radio bearers',
        'Standard: TS 38.413 §8.3.3'
      ],
      ref: 'TS 23.502 §4.2.7.4',
      color: '#60a5fa'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'gnb',
      to: 'amf',
      label: 'UE Context Release Complete',
      interface: 'N2/NGAP (gNB↔AMF)',
      protocol: 'NGAP',
      phase: 'completion',
      description: 'The gNB confirms to the AMF that the UE NGAP context and all radio resources have been successfully released. This message completes the deregistration signaling sequence; the AMF can now fully remove the UE\'s 5G context. No further signaling for this UE is expected until a new registration.',
      details: [
        'Direction: gNB → AMF',
        'NGAP Message: UE Context Release Complete',
        'Key IEs: AMF UE NGAP ID, RAN UE NGAP ID',
        'Effect: gNB UE context fully deleted',
        'AMF Action: Removes remaining UE 5G MM context',
        'Standard: TS 38.413 §8.3.3'
      ],
      ref: 'TS 23.502 §4.2.7.4',
      color: '#60a5fa'
    }
  ]
};

import { CallFlow } from '../types';

export const pduSessionModificationFlow: CallFlow = {
  id: 'pdu-session-modification',
  name: '5G PDU Session Modification (Network-initiated)',
  description: 'Network-initiated modification of an active PDU session to update QoS flows, for example when PCRF changes policy or network slicing requirements change.',
  ref: 'TS 23.502 §4.3.3.2',
  nodes: [
    {
      id: 'pcf',
      label: 'PCF',
      sublabel: 'Policy Control Function',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'Triggers session modification by pushing updated PCC rules to SMF.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Orchestrates QoS flow update across UPF, gNB, and UE.'
    },
    {
      id: 'upf',
      label: 'UPF',
      sublabel: 'User Plane Function',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'Updates PFCP rules to enforce new QoS policies.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Forwards N2 and NAS SM information between SMF and gNB/UE.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Reconfigures DRBs to match the new QoS flow requirements.'
    },
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Acknowledges updated QoS rules and reconfigures its local QoS flow handling.'
    }
  ],
  phases: [
    {
      id: 'policy_trigger',
      label: 'Policy Trigger',
      color: '#d8b4fe',
      bgColor: 'rgba(192,132,252,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'upf_update',
      label: 'UPF Update',
      color: '#5eead4',
      bgColor: 'rgba(45,212,191,0.07)',
      startStep: 3,
      endStep: 4
    },
    {
      id: 'an_notify',
      label: 'AN Notification',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 5,
      endStep: 8
    },
    {
      id: 'ue_update',
      label: 'UE Update',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 9,
      endStep: 12
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 13,
      endStep: 14
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'pcf',
      to: 'smf',
      label: 'Npcf_SMPolicyControl_UpdateNotify',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy_trigger',
      description: 'PCF notifies the SMF that PCC rules have changed, triggering a session modification. This message carries the updated policy charging and control rules that the SMF must enforce.',
      details: [
        'Operation: Npcf_SMPolicyControl_UpdateNotify',
        'Trigger: Policy change or network slice requirement update',
        'Content: Updated PCC rules including QoS parameters and charging data',
        'PDU Session ID: Identifies the target session to be modified',
        'QoS Flow descriptors: New 5QI values and GBR/MBR limits'
      ],
      ref: 'TS 29.512 §4.2.4',
      color: '#c084fc'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'smf',
      to: 'pcf',
      label: '200 OK (Policy Acknowledged)',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy_trigger',
      description: 'SMF acknowledges receipt of the updated PCC rules from the PCF. This confirms the SMF has accepted the policy update and will proceed to enforce the new rules.',
      details: [
        'HTTP Status: 200 OK',
        'Meaning: Policy update accepted by SMF',
        'Next action: SMF initiates downstream modification toward UPF and UE',
        'Response body: May include partial policy acceptance details',
        'Timing: SMF must respond before initiating UPF update'
      ],
      ref: 'TS 29.512 §4.2.4',
      color: '#c084fc'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification Request',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_update',
      description: 'SMF sends a PFCP Session Modification Request to update the user-plane forwarding rules on the UPF. This installs the new QoS enforcement rules derived from the updated PCC policy.',
      details: [
        'Message: PFCP Session Modification Request',
        'SEID: Session Endpoint Identifier for the existing PDU session',
        'Update FAR: Modified forwarding action rules with new QoS marking',
        'Update PDR: Updated packet detection rules reflecting new traffic filters',
        'QER: New QoS enforcement rules with updated MBR/GBR values'
      ],
      ref: 'TS 29.244 §7.5.4',
      color: '#2dd4bf'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'upf',
      to: 'smf',
      label: 'N4 Session Modification Response',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_update',
      description: 'UPF confirms that the PFCP session rules have been successfully updated. The response signals the SMF can proceed to notify the access network of the QoS changes.',
      details: [
        'Message: PFCP Session Modification Response',
        'Cause: Request accepted',
        'SEID: Echoed back to confirm session context',
        'Updated URR: Usage reporting rules acknowledgement if applicable',
        'Offending IE: Present only if partial failure occurs'
      ],
      ref: 'TS 29.244 §7.5.4',
      color: '#2dd4bf'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'smf',
      to: 'amf',
      label: 'Nsmf_PDUSession_UpdateSMContext Req',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'an_notify',
      description: 'SMF requests the AMF to relay the session modification toward the gNB via N2. This message contains N2 SM information with the updated QoS flow parameters for the radio interface.',
      details: [
        'Operation: Nsmf_PDUSession_UpdateSMContext',
        'N2 SM Info: QoS flow level QoS parameters and flow-to-DRB mapping',
        'PDU Session ID: Identifies the session being modified',
        'QFI list: QoS Flow Identifiers being added, modified, or released',
        'UE address: Preserved IP/IPv6 address of the UE session'
      ],
      ref: 'TS 29.502 §5.2.2.3',
      color: '#fb923c'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'amf',
      to: 'gnb',
      label: 'PDU Session Resource Modify Request',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'an_notify',
      description: 'AMF forwards the QoS modification to the gNB via NGAP to reconfigure the radio access network resources. The gNB uses this to update or establish new Data Radio Bearers matching the new QoS profile.',
      details: [
        'NGAP Message: PDU Session Resource Modify Request',
        'PDU Session ID: Session being modified at the RAN',
        'PDU Session Resource Modify Request Transfer: Contains QoS flow level info',
        'QoS Flow Add/Modify List: New or updated QFI with 5QI and GBR/MBR',
        'QoS Flow Release List: QFIs to be released if applicable'
      ],
      ref: 'TS 38.413 §8.2.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'gnb',
      to: 'amf',
      label: 'PDU Session Resource Modify Response',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'an_notify',
      description: 'gNB responds to AMF confirming the radio resource reconfiguration outcome. This response includes tunnel endpoint information for the modified QoS flows.',
      details: [
        'NGAP Message: PDU Session Resource Modify Response',
        'PDU Session Resource Modify Response Transfer: Per-flow outcome',
        'QoS Flow Add/Modify List: Successfully modified flows with new TEID',
        'QoS Flow Failed to Modify List: Any flows that could not be updated',
        'GTP-U tunnel endpoint: Updated F-TEID for user plane traffic'
      ],
      ref: 'TS 38.413 §8.2.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext Resp',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'an_notify',
      description: 'AMF returns the N2 response from the gNB to the SMF, completing the access network portion of the modification. The SMF uses this to confirm the RAN has accepted the QoS changes before updating the UE.',
      details: [
        'HTTP Status: 200 OK',
        'N2 SM Info: Contains gNB-provided tunnel and QoS flow status',
        'Modified QFI list: Successfully reconfigured QoS flows',
        'Failed QFI list: Any flows rejected by the gNB',
        'Cause: Accept or error reason if modification partially failed'
      ],
      ref: 'TS 29.502 §5.2.2.3',
      color: '#fb923c'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'smf',
      to: 'amf',
      label: 'Nsmf_PDUSession_UpdateSMContext Req (NAS)',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'ue_update',
      description: 'SMF sends a second UpdateSMContext request to AMF, this time carrying a NAS PDU Session Modification Command destined for the UE. This instructs the UE to update its local QoS flow configuration.',
      details: [
        'Operation: Nsmf_PDUSession_UpdateSMContext',
        'NAS SM Message: PDU Session Modification Command',
        'Authorized QoS rules: Updated QoS rules the UE must apply',
        'Authorized QoS flow descriptions: Per-flow GBR/MBR and 5QI values',
        'Session AMBR: Updated aggregate maximum bit rate for the session'
      ],
      ref: 'TS 29.502 §5.2.2.3',
      color: '#fb923c'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'amf',
      to: 'gnb',
      label: 'Downlink NAS Transport (Modify Cmd)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'ue_update',
      description: 'AMF encapsulates the NAS PDU Session Modification Command in an NGAP Downlink NAS Transport message and sends it to the gNB for delivery to the UE. The gNB will include this in the RRC Reconfiguration.',
      details: [
        'NGAP Message: Downlink NAS Transport',
        'NAS PDU: PDU Session Modification Command (5GSM)',
        'RAN UE NGAP ID: Identifies the UE at the gNB',
        'AMF UE NGAP ID: AMF-assigned identifier for this UE',
        'Message type: 5GSM PDU Session Modification Command'
      ],
      ref: 'TS 38.413 §8.6.2',
      color: '#60a5fa'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'gnb',
      to: 'ue',
      label: 'RRC Reconfiguration (QoS update)',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'ue_update',
      description: 'gNB sends an RRC Reconfiguration message to the UE, embedding the NAS PDU Session Modification Command. This triggers both radio bearer reconfiguration and UE-side QoS rule update.',
      details: [
        'RRC Message: RRCReconfiguration',
        'Radio Bearer Config: Modified DRB-to-QFI mapping reflecting new QoS',
        'NAS dedicated information: Piggybacked PDU Session Modification Command',
        'measConfig: May include updated measurement configuration',
        'Secondary cell group config: Updated if carrier aggregation changes'
      ],
      ref: 'TS 38.331 §5.3.5',
      color: '#f59e0b'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'ue',
      to: 'gnb',
      label: 'RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'ue_update',
      description: 'UE confirms successful radio reconfiguration to the gNB, indicating the new DRB configuration and QoS flow mappings have been applied. The UE is now enforcing the updated QoS policy.',
      details: [
        'RRC Message: RRCReconfigurationComplete',
        'Confirms: DRB reconfiguration applied successfully',
        'UE QoS state: Updated QoS rules and flow descriptions now active',
        'NAS response pending: UE will generate PDU Session Modification Complete',
        'Timing: Sent on the reconfigured radio bearers'
      ],
      ref: 'TS 38.331 §5.3.5',
      color: '#f59e0b'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'gnb',
      to: 'amf',
      label: 'Uplink NAS Transport (Modify Complete)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'completion',
      description: 'gNB forwards the UE-generated NAS PDU Session Modification Complete message to the AMF via NGAP Uplink NAS Transport. This signals that the UE has successfully accepted and applied the session changes.',
      details: [
        'NGAP Message: Uplink NAS Transport',
        'NAS PDU: PDU Session Modification Complete (5GSM)',
        'RAN UE NGAP ID: gNB identifier for this UE context',
        'AMF UE NGAP ID: AMF identifier echoed back',
        'User location information: Current cell and tracking area of the UE'
      ],
      ref: 'TS 38.413 §8.6.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext (Final)',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'completion',
      description: 'AMF delivers the final UE acknowledgement to the SMF, completing the network-initiated PDU session modification procedure. The SMF can now treat the new QoS configuration as fully committed.',
      details: [
        'Operation: Nsmf_PDUSession_UpdateSMContext',
        'NAS SM Message: PDU Session Modification Complete forwarded from UE',
        'Modification status: All QoS flows successfully updated end-to-end',
        'PDU Session ID: Session now operating with new QoS policy',
        'Procedure outcome: Modification complete, SMF updates session context'
      ],
      ref: 'TS 29.502 §5.2.2.3',
      color: '#fb923c'
    }
  ]
};

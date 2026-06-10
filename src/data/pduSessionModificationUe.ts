import { CallFlow } from '../types';

export const pduSessionModificationUeFlow: CallFlow = {
  id: 'pdu-session-modification-ue',
  name: '5G PDU Session Modification (UE-initiated)',
  description: 'UE requests modification of an active PDU session — for example to add a new QoS flow, change the SSC mode, or request additional QoS resources for a video stream.',
  ref: 'TS 23.502 §4.3.3.1',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE requesting QoS rule modification for an existing PDU session.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Radio node relaying NAS modification request messages.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Relays SM modification request between UE and SMF.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Evaluates the UE modification request against subscription and PCF policy.'
    },
    {
      id: 'pcf',
      label: 'PCF',
      sublabel: 'Policy Control Function',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'Authorizes or denies the requested QoS based on subscription policy.'
    },
    {
      id: 'upf',
      label: 'UPF',
      sublabel: 'User Plane Function',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'Updates PFCP rules to enforce the modified QoS flow.'
    }
  ],
  phases: [
    {
      id: 'ue_request',
      label: 'UE Request',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'policy',
      label: 'Policy Check',
      color: '#d8b4fe',
      bgColor: 'rgba(192,132,252,0.07)',
      startStep: 4,
      endStep: 5
    },
    {
      id: 'upf_update',
      label: 'UPF Update',
      color: '#5eead4',
      bgColor: 'rgba(45,212,191,0.07)',
      startStep: 6,
      endStep: 7
    },
    {
      id: 'radio_update',
      label: 'Radio Update',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 8,
      endStep: 12
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'gnb',
      label: 'PDU Session Modification Request (NAS)',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'ue_request',
      description: 'UE sends a NAS PDU Session Modification Request specifying the new QoS rules it needs — for example a GBR flow for a video call or a new traffic filter. The message carries the complete set of requested QoS rule additions and modifications the UE wants applied to the active session.',
      details: [
        'PDU Session ID: Identifies the active session to modify',
        'Requested QoS rules (5QI,GBR/MBR): New or modified flow descriptors',
        'Packet filter add/modify: Updated traffic matching criteria',
        'Protocol config options: Optional extended configuration parameters',
        'Requested operation: add QoS flow'
      ],
      ref: 'TS 24.501',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'gnb',
      to: 'amf',
      label: 'Uplink NAS Transport (Modification Req)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'ue_request',
      description: 'gNB forwards the NAS modification request to AMF encapsulated in an NGAP Uplink NAS Transport message. The gNB adds its own location context so the AMF can track the UE\'s current serving cell.',
      details: [
        'NAS-PDU: PDU Session Modification Request forwarded transparently',
        'UE location info: Current cell ID and tracking area identity',
        'RAN UE NGAP ID: gNB-assigned identifier for this UE',
        'AMF UE NGAP ID: AMF-assigned identifier echoed back'
      ],
      ref: 'TS 38.413',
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
      phase: 'ue_request',
      description: 'AMF forwards the UE modification request to SMF with the requested QoS parameters over the N11 service-based interface. The NAS SM container is included verbatim so the SMF can decode the full UE intent.',
      details: [
        'NAS SM container: UE PDU Session Modification Request payload',
        'PDU Session ID: Session context being updated',
        'UE requested QoS rules: 5QI and GBR/MBR values from UE',
        'Access type: 3GPP access'
      ],
      ref: 'TS 29.502',
      color: '#fb923c'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'smf',
      to: 'pcf',
      label: 'Npcf_SMPolicyControl_Update Req',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy',
      description: 'SMF requests PCF to authorize the additional QoS flow requested by the UE before committing any resource changes. The SMF provides the complete requested flow descriptor so the PCF can make a granular authorization decision.',
      details: [
        'Requested QoS (5QI,GBR): Flow parameters from UE modification request',
        'Service data flow template: Traffic filters for the new flow',
        'UE subscription check: Trigger for PCF to validate subscriber entitlement',
        'Policy update trigger: UE request',
        'PDU Session ID: Session context for policy lookup'
      ],
      ref: 'TS 29.512',
      color: '#c084fc'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'pcf',
      to: 'smf',
      label: 'Updated SM Policy Decision (authorized)',
      interface: 'N7',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy',
      description: 'PCF grants or partially grants the requested QoS based on the subscriber profile and returns updated PCC rules to the SMF. A partial grant is possible when the requested GBR exceeds subscription limits.',
      details: [
        'Authorized QoS flows: PCC rules for approved flows',
        '5QI: Authorized QoS class identifier per flow',
        'GBR/MBR (if granted): Approved guaranteed and maximum bit rates',
        'Charging rules: Associated charging keys and reporting triggers',
        'Partial grant possible: PCF may authorize reduced QoS'
      ],
      ref: 'TS 29.512',
      color: '#c084fc'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification Request',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'upf_update',
      description: 'SMF updates PFCP rules on the UPF to create or modify QoS enforcement for the new flow using the parameters authorized by the PCF. The PFCP message may add a new QER and PDR pair to handle the additional QoS flow.',
      details: [
        'Create/Update QER (QoS Enforcement Rule): Enforces GBR/MBR on new flow',
        'New QFI (QoS Flow ID): Identifier assigned to the additional flow',
        'GBR enforcement: Guaranteed bit rate scheduling instruction to UPF',
        'PDR update: Packet detection rule updated with new traffic filter',
        'SEID: Session Endpoint Identifier for existing PDU session context'
      ],
      ref: 'TS 29.244',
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
      phase: 'upf_update',
      description: 'UPF confirms the updated QoS rules are in place and the new flow can be enforced in the user plane. The SMF now proceeds to push the approved QoS changes down to the gNB and UE.',
      details: [
        'Cause: Request Accepted',
        'New QoS flow active: QFI is enforced in user plane',
        'SEID: Echoed back to confirm session context',
        'Offending IE: Absent on success'
      ],
      ref: 'TS 29.244',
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
      phase: 'radio_update',
      description: 'SMF responds to AMF with the approved QoS flow changes and N2/NAS messages for the gNB and UE. This response bundles the NGAP resource-modify payload and the NAS Modification Command into a single delivery.',
      details: [
        'N2 SM Info: Updated QoS flow list for gNB radio resource update',
        'NAS: PDU Session Modification Command destined for UE',
        'QFI list: QoS Flow Identifiers being added or modified',
        'HTTP Status: 200 OK',
        'Session AMBR: Updated aggregate MBR if changed'
      ],
      ref: 'TS 29.502',
      color: '#fb923c'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'amf',
      to: 'gnb',
      label: 'PDU Session Resource Modify Request',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'radio_update',
      description: 'AMF instructs the gNB to update DRB configuration for the new QoS flow, including the NAS modification command piggybacked for delivery to the UE. The gNB uses this to reconfigure or add Data Radio Bearers matching the new QoS profile.',
      details: [
        'PDU Session Resource Modify Item: Per-session modify container',
        'QoS Flow Add/Modify List: New or updated QFI with 5QI and GBR/MBR',
        'NAS-PDU: Modification Command to be forwarded to UE',
        'RAN UE NGAP ID: gNB identifier for the UE context',
        'AMF UE NGAP ID: AMF identifier for correlation'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'gnb',
      to: 'ue',
      label: 'RRC Reconfiguration (new DRB/QoS)',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'radio_update',
      description: 'gNB reconfigures the radio bearer to accommodate the new QoS flow and delivers the NAS Modification Command embedded in the RRC Reconfiguration. This single over-the-air message handles both the radio plane and session-management plane updates simultaneously.',
      details: [
        'DRB add/modify: New or updated Data Radio Bearer for the QoS flow',
        'QoS flow to DRB mapping: QFI-to-DRB binding for the additional flow',
        'NAS-PDU: PDU Session Modification Command piggybacked for UE',
        'measConfig: Updated measurement config if applicable',
        'RRC Message: RRCReconfiguration'
      ],
      ref: 'TS 38.331',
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
      phase: 'radio_update',
      description: 'UE confirms DRB reconfiguration and sends the NAS PDU Session Modification Complete as part of the procedure. At this point the UE is actively enforcing the new QoS rules and the new flow is operational end-to-end.',
      details: [
        'RRC Reconfiguration Complete: Radio bearer update acknowledged',
        'NAS: PDU Session Modification Complete generated by UE',
        'New QoS flow active: UE applying updated QoS rules locally',
        'Sent on reconfigured radio bearers',
        'Timing: Immediate after successful DRB setup'
      ],
      ref: 'TS 38.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'gnb',
      to: 'amf',
      label: 'PDU Session Resource Modify Response',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'radio_update',
      description: 'gNB reports successful QoS update to AMF, completing the radio access portion of the UE-initiated modification. AMF will forward the UE\'s NAS Modification Complete to the SMF to finalize the session modification procedure.',
      details: [
        'Resource Modify Response: Per-session outcome from gNB',
        'Updated QoS confirmed: All requested QFIs successfully configured',
        'Modification complete: gNB radio resources aligned with new policy',
        'NAS-PDU forwarded: PDU Session Modification Complete relayed to AMF',
        'GTP-U tunnel: Updated F-TEID for modified flows if changed'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    }
  ]
};

import { CallFlow } from '../types';

export const amfN14ContextTransferFlow: CallFlow = {
  id: 'amf-n14-context-transfer',
  name: 'AMF-to-AMF Context Transfer (N14)',
  description: 'When a UE moves to a new AMF during RRC_CONNECTED mode (e.g., due to load balancing or during N2 handover across AMF regions), the old AMF transfers UE MM context to the new AMF via the N14 interface.',
  ref: 'TS 23.502 §4.2.2.2.4, TS 29.518',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE whose MM context is being transferred between AMFs.'
    },
    {
      id: 'oamf',
      label: 'Old AMF',
      sublabel: 'Source AMF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Current serving AMF transferring UE context to the new AMF.'
    },
    {
      id: 'namf',
      label: 'New AMF',
      sublabel: 'Target AMF',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Target AMF receiving UE context and taking over as serving AMF.'
    },
    {
      id: 'udm',
      label: 'UDM',
      sublabel: 'Unified Data Mgmt',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'UDM updating the serving AMF registration to the new AMF.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'SMF notified of AMF change to update the N11 control path.'
    }
  ],
  phases: [
    {
      id: 'trigger',
      label: 'Context Transfer Trigger',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'transfer',
      label: 'N14 Context Transfer',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 3,
      endStep: 5
    },
    {
      id: 'update',
      label: 'Subscription Update',
      color: '#fbcfe8',
      bgColor: 'rgba(244,114,182,0.07)',
      startStep: 6,
      endStep: 8
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 9,
      endStep: 11
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'ue',
      to: 'namf',
      label: 'Registration Request (new AMF area)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'trigger',
      color: '#f59e0b',
      description: 'UE sends Registration Request to the new AMF via the new gNB. New AMF determines context must be fetched from the old AMF.',
      details: [
        'Registration Request',
        '5G-GUTI (old AMF identity embedded)',
        'New AMF resolves old AMF from GUTI',
        'Trigger: mobility or load balancing'
      ],
      ref: 'TS 24.501'
    },
    {
      id: 'm2',
      step: 2,
      from: 'namf',
      to: 'oamf',
      label: 'Namf_Communication_UEContextTransfer Request',
      interface: 'N14',
      protocol: 'HTTP/2',
      phase: 'trigger',
      color: '#818cf8',
      description: 'New AMF requests the UE MM context from the old AMF using the N14 interface. The request includes the SUPI or 5G-GUTI and the reason for transfer.',
      details: [
        'SUPI or 5G-GUTI',
        'Access Type',
        'Reason: MOBI_REG or MOBI_REG_UE_VALIDATED',
        'Context requested: MM + PDU session info'
      ],
      ref: 'TS 29.518 §5.2.2'
    },
    {
      id: 'm3',
      step: 3,
      from: 'oamf',
      to: 'oamf',
      label: 'Validate transfer request + prepare context',
      interface: 'N14',
      protocol: 'Internal',
      phase: 'transfer',
      color: '#34d399',
      description: 'Old AMF validates the transfer request and prepares the UE MM context package for delivery. The local UE context is marked for removal after the transfer is confirmed.',
      details: [
        'Validate requester AMF identity',
        'Context package: MM context (security keys, ngKSI) + PDU session info',
        'Remove local UE context after transfer'
      ],
      ref: 'TS 29.518'
    },
    {
      id: 'm4',
      step: 4,
      from: 'oamf',
      to: 'namf',
      label: 'Namf_Communication_UEContextTransfer Response',
      interface: 'N14',
      protocol: 'HTTP/2',
      phase: 'transfer',
      color: '#34d399',
      description: 'Old AMF delivers the UE MM context to new AMF. The response carries the full security context, PDU session information, and UE capability data needed to serve the UE.',
      details: [
        'UE MM Context: security context (KAMF, ngKSI)',
        'Access Type',
        'PDU Session context: SMF IDs, DNN, S-NSSAI',
        'UE capabilities and mobility restrictions'
      ],
      ref: 'TS 29.518'
    },
    {
      id: 'm5',
      step: 5,
      from: 'namf',
      to: 'oamf',
      label: 'Namf_Communication_RegistrationCompleteNotify',
      interface: 'N14',
      protocol: 'HTTP/2',
      phase: 'transfer',
      color: '#818cf8',
      description: 'New AMF notifies old AMF that registration is complete and old context can be released. The old AMF tears down its UE MM context and the previous N11 path to SMF will be updated by the new AMF.',
      details: [
        'Registration complete',
        'Old AMF releases UE MM context',
        'Old N11 path to SMF will be updated'
      ],
      ref: 'TS 29.518'
    },
    {
      id: 'm6',
      step: 6,
      from: 'namf',
      to: 'udm',
      label: 'Nudm_UECM_Registration (new AMF)',
      interface: 'N8',
      protocol: 'HTTP/2',
      phase: 'update',
      color: '#22d3ee',
      description: 'New AMF registers itself as the serving AMF for this SUPI in UDM, replacing the old AMF. The UDM updates its serving AMF record and routes subsequent notifications to the new AMF.',
      details: [
        'Nudm_UECM_Registration',
        'SUPI',
        'New AMF ID (GUAMI)',
        'Serving Network Name'
      ],
      ref: 'TS 29.503'
    },
    {
      id: 'm7',
      step: 7,
      from: 'udm',
      to: 'namf',
      label: '200 OK (new AMF registered)',
      interface: 'N8',
      protocol: 'HTTP/2',
      phase: 'update',
      color: '#f472b6',
      description: 'UDM confirms and may send subscription data update if anything changed. The new AMF is now the authoritative serving AMF recorded in the UDM for this subscriber.',
      details: [
        '200 OK',
        'New AMF registered in UDM',
        'Subscription notifications now routed to new AMF'
      ],
      ref: 'TS 29.503'
    },
    {
      id: 'm8',
      step: 8,
      from: 'namf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext (AMF change)',
      interface: 'N11',
      protocol: 'HTTP/2',
      phase: 'update',
      color: '#fb923c',
      description: 'New AMF notifies SMF of the AMF change so SMF updates its N11 endpoint to reach the new AMF. The SMF replaces its stored AMF callback URI with the new AMF\'s address for all active PDU sessions.',
      details: [
        'Nsmf_PDUSession_UpdateSMContext',
        'Access Type',
        'New AMF ID',
        'SMF: updates its stored AMF callback URI'
      ],
      ref: 'TS 29.502'
    },
    {
      id: 'm9',
      step: 9,
      from: 'smf',
      to: 'namf',
      label: '200 OK (N11 path updated)',
      interface: 'N11',
      protocol: 'HTTP/2',
      phase: 'completion',
      color: '#fb923c',
      description: 'SMF confirms the N11 path has been updated to the new AMF. PDU session continuity is maintained throughout the AMF change with no impact to the user plane.',
      details: [
        '200 OK',
        'N11 now points to new AMF',
        'PDU session continuity maintained'
      ],
      ref: 'TS 29.502'
    },
    {
      id: 'm10',
      step: 10,
      from: 'namf',
      to: 'ue',
      label: 'Registration Accept (new GUTI from new AMF)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'completion',
      color: '#34d399',
      description: 'New AMF completes registration and assigns a new 5G-GUTI identifying the new AMF. The UE stores the new GUTI and uses it for all subsequent NAS signalling with the new AMF.',
      details: [
        'Registration Accept',
        'New 5G-GUTI (encodes new AMF identity)',
        'Allowed NSSAI',
        'New Registration Area'
      ],
      ref: 'TS 24.501'
    },
    {
      id: 'm11',
      step: 11,
      from: 'ue',
      to: 'namf',
      label: 'Registration Complete',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'completion',
      color: '#f59e0b',
      description: 'UE acknowledges new GUTI. AMF context transfer complete. Seamless connectivity is maintained throughout the entire procedure with no service interruption to the user.',
      details: [
        'Registration Complete',
        'New 5G-GUTI stored',
        'Seamless connectivity maintained throughout'
      ],
      ref: 'TS 24.501'
    }
  ]
};

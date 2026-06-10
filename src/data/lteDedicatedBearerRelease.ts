import { CallFlow } from '../types';

export const lteDedicatedBearerReleaseFlow: CallFlow = {
  id: 'lte-dedicated-bearer-release',
  name: 'LTE Dedicated Bearer Release (Network-initiated)',
  description: 'PCRF triggers a PCC rule removal causing PGW to delete a dedicated EPS bearer. The delete command flows through SGW and MME to the eNB which releases the corresponding E-RAB and DRB.',
  ref: 'TS 23.401 §5.4.4.2',
  nodes: [
    {
      id: 'pcrf',
      label: 'PCRF',
      sublabel: 'Policy & Charging Rules',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'PCRF initiating bearer release due to QoS change, session timeout, or operator policy.'
    },
    {
      id: 'pgw',
      label: 'PGW',
      sublabel: 'PDN Gateway',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'PGW executing the PCC rule removal by deleting the dedicated bearer.'
    },
    {
      id: 'sgw',
      label: 'SGW',
      sublabel: 'Serving Gateway',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'SGW relaying Delete Bearer Request from PGW to MME.'
    },
    {
      id: 'mme',
      label: 'MME',
      sublabel: 'Mobility Mgmt Entity',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'MME coordinating E-RAB release at the eNB and confirming to SGW/PGW.'
    },
    {
      id: 'enb',
      label: 'eNB',
      sublabel: 'E-UTRAN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'eNB releasing the E-RAB and corresponding DRB on the radio interface.'
    },
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE removing the dedicated bearer and updating its bearer context.'
    }
  ],
  phases: [
    {
      id: 'pcrf_trigger',
      label: 'PCRF Trigger',
      color: '#d8b4fe',
      bgColor: 'rgba(192,132,252,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'core_delete',
      label: 'Core Bearer Delete',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 3,
      endStep: 5
    },
    {
      id: 'radio_release',
      label: 'Radio Release',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 6,
      endStep: 8
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 9,
      endStep: 10
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'pcrf',
      to: 'pgw',
      label: 'RAR (Re-Auth-Request: remove QoS rule)',
      interface: 'Gx',
      protocol: 'Diameter',
      phase: 'pcrf_trigger',
      description: 'PCRF sends a Diameter Re-Authorization-Request to PGW instructing it to remove a specific PCC rule (e.g., because a video stream ended or time limit expired). This triggers the network-initiated dedicated bearer deletion procedure originating from the policy plane.',
      details: [
        'Message Type: Re-Authorization-Request (RAR)',
        'Event-Trigger: RESOURCE_MODIFICATION_REQUEST',
        'PCC-Rule-Name: rule to remove',
        'QoS-Info: updated QoS parameters',
        'Charging-Rule-Remove: identifies rule being deleted',
        'Session-Id: active Gx session identifier'
      ],
      ref: 'TS 29.212 (Gx)',
      color: '#c084fc'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'pgw',
      to: 'pcrf',
      label: 'RAA (Re-Auth-Answer)',
      interface: 'Gx',
      protocol: 'Diameter',
      phase: 'pcrf_trigger',
      description: 'PGW acknowledges the RAR and begins the dedicated bearer deletion procedure. The successful result code confirms PGW has accepted the PCC rule removal and will propagate the delete toward the radio side.',
      details: [
        'Message Type: Re-Authorization-Answer (RAA)',
        'Result-Code: DIAMETER_SUCCESS (2001)',
        'Session-Id: matches originating RAR session',
        'PCC rule removal acknowledged',
        'Bearer deletion procedure initiated at PGW'
      ],
      ref: 'TS 29.212',
      color: '#c084fc'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'pgw',
      to: 'sgw',
      label: 'Delete Bearer Request (EPS Bearer ID)',
      interface: 'S5S8',
      protocol: 'GTPv2-C',
      phase: 'core_delete',
      description: 'PGW sends Delete Bearer Request to SGW identifying the dedicated bearer by its EPS Bearer ID for deletion. The Linked Bearer ID ties the dedicated bearer to its parent default bearer so SGW and MME can locate the correct context.',
      details: [
        'GTPv2-C Message: Delete Bearer Request',
        'EPS Bearer ID: dedicated bearer to be deleted',
        'LBI: Linked Bearer ID (default bearer EBI)',
        'Cause: Operator Determined Barring',
        'PGW S5/S8 TEID: control plane endpoint at PGW'
      ],
      ref: 'TS 29.274',
      color: '#2dd4bf'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'sgw',
      to: 'mme',
      label: 'Delete Bearer Request',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'core_delete',
      description: 'SGW forwards the Delete Bearer Request to MME over the S11 interface. MME will use the EPS Bearer ID to identify the associated E-RAB and coordinate its release with the serving eNB.',
      details: [
        'GTPv2-C Message: Delete Bearer Request',
        'EPS Bearer ID: forwarded from PGW',
        'LBI: Linked Bearer ID forwarded',
        'SGW S11 TEID: control plane tunnel endpoint',
        'Indication flags: as applicable'
      ],
      ref: 'TS 29.274',
      color: '#fb923c'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'mme',
      to: 'enb',
      label: 'E-RAB Release Command',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'core_delete',
      description: 'MME sends an S1AP E-RAB Release Command to the eNB identifying the E-RAB to be released, including a NAS Bearer Deactivate message encapsulated as a NAS-PDU. The eNB will use this to reconfigure the radio connection and inform the UE.',
      details: [
        'S1AP Message: E-RABReleaseCommand',
        'E-RAB ID: identifies the dedicated radio bearer',
        'NAS-PDU: Deactivate EPS Bearer Context Request',
        'Cause: Operator Determined Barring',
        'UE Context: MME UE S1AP ID and eNB UE S1AP ID'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'enb',
      to: 'ue',
      label: 'RRC Connection Reconfiguration (DRB release)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'radio_release',
      description: 'eNB reconfigures the RRC connection to remove the DRB (Data Radio Bearer) associated with the dedicated bearer. The NAS Deactivate EPS Bearer Context Request is piggybacked so the UE can update its EPS bearer context simultaneously.',
      details: [
        'RRC Message: RRCConnectionReconfiguration',
        'drb-ToReleaseList: DRB-ID to be released',
        'NAS-PDU: Deactivate EPS Bearer Context Request',
        'EPS Bearer Identity: dedicated bearer being deactivated',
        'Radio Resources: DRB released from radio scheduler'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'ue',
      to: 'enb',
      label: 'RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'radio_release',
      description: 'UE confirms DRB release and sends NAS Deactivate EPS Bearer Context Accept back to the eNB. UE removes the dedicated bearer from its EPS bearer context and the radio resource associated with the DRB is now freed.',
      details: [
        'RRC Message: RRCConnectionReconfigurationComplete',
        'NAS-PDU: Deactivate EPS Bearer Context Accept',
        'UE bearer context updated: dedicated bearer removed',
        'DRB released: radio resources returned to eNB pool'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'enb',
      to: 'mme',
      label: 'E-RAB Release Response',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'radio_release',
      description: 'eNB confirms E-RAB release to MME via an S1AP E-RAB Release Response, including the UE NAS Deactivate EPS Bearer Context Accept message. MME can now proceed to confirm the bearer deletion back toward the SGW and PGW.',
      details: [
        'S1AP Message: E-RABReleaseResponse',
        'E-RAB Released List: successfully released E-RAB IDs',
        'NAS-PDU: Deactivate EPS Bearer Context Accept',
        'UE Context: MME UE S1AP ID and eNB UE S1AP ID',
        'E-RAB Failed-to-Release List: empty on success'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'mme',
      to: 'sgw',
      label: 'Delete Bearer Response',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'completion',
      description: 'MME sends Delete Bearer Response to SGW confirming the E-RAB has been successfully released on the radio side. SGW can now propagate the confirmation upstream to PGW to complete the bearer teardown.',
      details: [
        'GTPv2-C Message: Delete Bearer Response',
        'Cause: Request Accepted (16)',
        'EPS Bearer ID: confirmed released bearer',
        'MME S11 TEID: control plane endpoint',
        'Bearer Context: deleted from MME and eNB'
      ],
      ref: 'TS 29.274',
      color: '#fb923c'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'sgw',
      to: 'pgw',
      label: 'Delete Bearer Response',
      interface: 'S5S8',
      protocol: 'GTPv2-C',
      phase: 'completion',
      description: 'SGW forwards Delete Bearer Response to PGW completing the dedicated bearer teardown end-to-end. The bearer resources including the GTP-U tunnel are fully released across all nodes and the dedicated bearer no longer exists in the EPC.',
      details: [
        'GTPv2-C Message: Delete Bearer Response',
        'Cause: Request Accepted (16)',
        'EPS Bearer ID: dedicated bearer fully deleted',
        'GTP-U tunnel released: S5/S8 user-plane removed',
        'SGW S5/S8 TEID: control plane endpoint at SGW'
      ],
      ref: 'TS 29.274',
      color: '#2dd4bf'
    }
  ]
};

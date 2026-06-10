import { CallFlow } from '../types';

export const ueConfigUpdateFlow: CallFlow = {
  id: 'ue-config-update',
  name: '5G UE Configuration Update',
  description: 'AMF pushes updated configuration to a registered UE — such as a new 5G-GUTI, updated allowed NSSAI, or LADN information — without requiring a full re-registration.',
  ref: 'TS 23.502 §4.2.4.2',
  nodes: [
    {
      id: 'udm',
      label: 'UDM',
      sublabel: 'Unified Data Mgmt',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'Notifies AMF of subscription data changes that require UE configuration update.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Initiates Configuration Update Command to push new parameters to the UE.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Relays NAS Configuration Update messages between AMF and UE.'
    },
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Receives updated configuration and acknowledges if requested by AMF.'
    }
  ],
  phases: [
    {
      id: 'trigger',
      label: 'Trigger',
      color: '#fbcfe8',
      bgColor: 'rgba(244,114,182,0.07)',
      startStep: 1,
      endStep: 1
    },
    {
      id: 'command',
      label: 'Config Update',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 2,
      endStep: 4
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 5,
      endStep: 6
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'udm',
      to: 'amf',
      label: 'Nudm_SDM_Notification (subscription change)',
      interface: 'N8',
      protocol: 'HTTP/2 (SBI)',
      phase: 'trigger',
      description: 'UDM notifies AMF that the subscriber data has changed — for example, a new allowed NSSAI has been provisioned or LADN information updated. AMF must push the update to the registered UE.',
      details: [
        'SUPI: subscriber permanent identifier',
        'Data set changed: AM Policy Data / NSSAI / LADN Info',
        'Change notification reason: operator provisioning',
        'Subscription ID: reference to active SDM subscription',
        'Notification URI: callback endpoint on AMF'
      ],
      ref: 'TS 29.503 §5.2.3',
      color: '#22d3ee'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'amf',
      to: 'gnb',
      label: 'Downlink NAS Transport (Config Update Cmd)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'command',
      description: 'AMF encapsulates the NAS Configuration Update Command in an NGAP Downlink NAS Transport message and sends it to the gNB serving the UE. The NGAP message carries both the NAS payload and the identifiers needed to route it to the correct radio context.',
      details: [
        'NGAP Procedure: Downlink NAS Transport',
        'NAS-PDU: Configuration Update Command',
        'AMF UE NGAP ID: AMF-side context reference',
        'RAN UE NGAP ID: gNB-side context reference'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'gnb',
      to: 'ue',
      label: 'Configuration Update Command (NAS)',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'command',
      description: 'The gNB delivers the NAS Configuration Update Command to the UE via RRC DL Information Transfer. The UE must process the new parameters and, if the acknowledgement flag is set, respond with a Configuration Update Complete.',
      details: [
        'New 5G-GUTI: updated temporary identity (if included)',
        'Updated Allowed NSSAI: new permitted slice identifiers',
        'LADN information: local area data network updates',
        'Network Feature Support changes: updated capability flags',
        'Acknowledgement requested flag: indicates if response required'
      ],
      ref: 'TS 24.501 §5.4.4a',
      color: '#f59e0b'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'ue',
      to: 'gnb',
      label: 'Configuration Update Complete (NAS)',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'command',
      description: 'If AMF set the acknowledgement request flag, the UE sends a Configuration Update Complete NAS message to confirm receipt and application of the new parameters. This message is only generated when an acknowledgement was explicitly requested.',
      details: [
        'Confirms: new 5G-GUTI stored in UE',
        'NSSAI updated: allowed NSSAI applied',
        'LADN list refreshed: new LADN entries cached',
        'Sent only when ack was requested by AMF'
      ],
      ref: 'TS 24.501 §5.4.4a',
      color: '#f59e0b'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'gnb',
      to: 'amf',
      label: 'Uplink NAS Transport (Config Update Complete)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'completion',
      description: 'gNB forwards the UE Configuration Update Complete to AMF via an NGAP Uplink NAS Transport message, completing the push notification cycle. AMF can now confirm that the UE has applied the new configuration.',
      details: [
        'NGAP Procedure: Uplink NAS Transport',
        'NAS-PDU: Configuration Update Complete',
        'AMF UE NGAP ID: AMF-side context reference',
        'RAN UE NGAP ID: gNB-side context reference'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'amf',
      to: 'udm',
      label: 'Nudm_SDM_Subscribe Notify Ack',
      interface: 'N8',
      protocol: 'HTTP/2 (SBI)',
      phase: 'completion',
      description: 'AMF confirms to UDM that the configuration update has been successfully delivered to the UE and the UE context has been updated. This acknowledgement closes the notification cycle and refreshes the subscription for future change events.',
      details: [
        'SUPI: subscriber permanent identifier',
        'Subscription ID: active SDM subscription reference',
        'Update applied: confirmed',
        'Next notification URI refreshed: updated callback endpoint',
        'HTTP Status: 204 No Content'
      ],
      ref: 'TS 29.503',
      color: '#22d3ee'
    }
  ]
};

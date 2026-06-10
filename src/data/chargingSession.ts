import { CallFlow } from '../types';

export const chargingSessionFlow: CallFlow = {
  id: 'charging-session',
  name: '5G Online Charging Session (Nchf_ConvergedCharging)',
  description: 'SMF establishes an online charging session with the CHF (Charging Function) when creating a PDU session. CHF grants quota for data usage and SMF enforces it, with updates on quota exhaustion.',
  ref: 'TS 23.502 §4.15, TS 32.291',
  nodes: [
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'SMF acting as the charging trigger point; contacts CHF to authorize data usage.'
    },
    {
      id: 'chf',
      label: 'CHF',
      sublabel: 'Charging Function',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Converged CHF handling both online and offline charging via Nchf SBI interface.'
    },
    {
      id: 'upf',
      label: 'UPF',
      sublabel: 'User Plane Function',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'UPF enforcing usage quota granted by CHF via SMF.'
    },
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE consuming data under CHF-granted quota.'
    }
  ],
  phases: [
    {
      id: 'session_create',
      label: 'Session Create',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'quota_grant',
      label: 'Quota Grant',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 4,
      endStep: 5
    },
    {
      id: 'usage_reporting',
      label: 'Usage Reporting',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 6,
      endStep: 8
    },
    {
      id: 'session_close',
      label: 'Session Close',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 9,
      endStep: 11
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'smf',
      to: 'chf',
      label: 'Nchf_ConvergedCharging_Create Request',
      interface: 'Nchf',
      protocol: 'HTTP/2 (SBI)',
      phase: 'session_create',
      color: '#fb923c',
      description: 'SMF creates a charging data session with CHF when establishing a PDU session. This is the initial credit authorization request.',
      details: [
        'Charging Data Request: INITIAL_REQUEST',
        'SUPI, PDU Session ID, DNN, S-NSSAI',
        'Service Context ID',
        'Rating Group',
        'Requested Service Unit (initial quota request)'
      ],
      ref: 'TS 32.291 §6.1.6.1'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'chf',
      to: 'smf',
      label: 'Nchf_ConvergedCharging_Create Response',
      interface: 'Nchf',
      protocol: 'HTTP/2 (SBI)',
      phase: 'session_create',
      color: '#818cf8',
      description: 'CHF authorizes the session and returns an initial granted service unit (quota) for the UE.',
      details: [
        'Charging Data Response',
        'Result-Code: SUCCESS',
        'Granted-Service-Unit: 100MB',
        'Validity-Time: 3600s',
        'Rating Group quotas',
        'Charging Session ID'
      ],
      ref: 'TS 32.291'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification (set quota URR)',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'session_create',
      color: '#2dd4bf',
      description: 'SMF provisions the UPF with a Usage Reporting Rule (URR) that triggers a usage report when the granted quota is about to be exhausted.',
      details: [
        'Create/Update URR',
        'Volume Threshold: 90MB',
        'Time Threshold',
        'Quota exhaustion trigger',
        'Periodic reporting interval'
      ],
      ref: 'TS 29.244'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'ue',
      to: 'upf',
      label: 'User data (consuming quota)',
      interface: 'N3',
      protocol: 'GTP-U',
      phase: 'quota_grant',
      color: '#f59e0b',
      description: 'UE sends and receives data through the UPF. The UPF tracks usage against the URR thresholds.',
      details: [
        'UL/DL data flowing',
        'UPF counting bytes per Rating Group',
        'URR threshold monitoring'
      ],
      ref: 'TS 29.244'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'upf',
      to: 'smf',
      label: 'PFCP Session Report (quota near exhaustion)',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'quota_grant',
      color: '#2dd4bf',
      description: 'UPF sends a PFCP Session Report to SMF when the usage reaches the reporting threshold (e.g., 90MB used of 100MB quota).',
      details: [
        'PFCP Session Report Request',
        'URR: Volume used=90MB',
        'Quota near exhaustion',
        'SMF must request more quota'
      ],
      ref: 'TS 29.244'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'smf',
      to: 'chf',
      label: 'Nchf_ConvergedCharging_Update Request',
      interface: 'Nchf',
      protocol: 'HTTP/2 (SBI)',
      phase: 'usage_reporting',
      color: '#fb923c',
      description: 'SMF sends a usage report to CHF and requests additional quota. Provides accumulated usage statistics for rating.',
      details: [
        'Charging Data Request: UPDATE_REQUEST',
        'Used-Service-Unit: 90MB',
        'Requested-Service-Unit: 100MB (more quota)',
        'Multi-Unit-Information per Rating Group'
      ],
      ref: 'TS 32.291'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'chf',
      to: 'smf',
      label: 'Nchf_ConvergedCharging_Update Response',
      interface: 'Nchf',
      protocol: 'HTTP/2 (SBI)',
      phase: 'usage_reporting',
      color: '#818cf8',
      description: 'CHF processes the usage report, deducts from the subscriber balance, and returns a new quota grant. May also return Final-Unit-Indication if balance is low.',
      details: [
        'Charging Data Response',
        'New Granted-Service-Unit: 50MB (reduced if low balance)',
        'Validity-Time refreshed',
        'or Final-Unit-Indication if balance critical'
      ],
      ref: 'TS 32.291'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification (update URR quota)',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'usage_reporting',
      color: '#2dd4bf',
      description: 'SMF updates the UPF URR with the new granted quota from CHF.',
      details: [
        'Update URR: new volume threshold=50MB',
        'Reset usage counters',
        'Enforce new quota'
      ],
      ref: 'TS 29.244'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'smf',
      to: 'chf',
      label: 'Nchf_ConvergedCharging_Release Request',
      interface: 'Nchf',
      protocol: 'HTTP/2 (SBI)',
      phase: 'session_close',
      color: '#fb923c',
      description: 'When the PDU session is released, SMF sends a final usage report to CHF to close the charging session and report total usage.',
      details: [
        'Charging Data Request: TERMINATION_REQUEST',
        'Final Used-Service-Unit: total bytes',
        'PDU Session released',
        'Rating Group final counts'
      ],
      ref: 'TS 32.291'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'chf',
      to: 'smf',
      label: 'Nchf_ConvergedCharging_Release Response',
      interface: 'Nchf',
      protocol: 'HTTP/2 (SBI)',
      phase: 'session_close',
      color: '#818cf8',
      description: 'CHF acknowledges the session termination and generates the charging data record (CDR) for the billing system.',
      details: [
        'Charging Data Response: DIAMETER_SUCCESS',
        'CDR generated',
        'Charging session closed',
        'Final balance updated'
      ],
      ref: 'TS 32.291'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Deletion (remove URRs)',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'session_close',
      color: '#2dd4bf',
      description: 'SMF deletes the PFCP session including all URRs. Charging enforcement stops.',
      details: [
        'N4 Session Deletion',
        'URRs removed',
        'Charging complete',
        'Session fully closed'
      ],
      ref: 'TS 29.244'
    }
  ]
};

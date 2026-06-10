import { CallFlow } from '../types';

export const urspDeliveryFlow: CallFlow = {
  id: 'ursp-delivery',
  name: 'URSP Policy Delivery to UE (PCF→AMF→UE)',
  description: 'PCF pushes UE Route Selection Policy (URSP) to a registered UE. URSP rules tell the UE which PDU sessions (DNN, S-NSSAI, SSC mode) to use for different application traffic types.',
  ref: 'TS 23.502 §4.2.4.2, TS 24.526',
  nodes: [
    {
      id: 'pcf',
      label: 'PCF',
      sublabel: 'Policy Control Function',
      color: '#c084fc',
      bgColor: '#2d1b69',
      description: 'PCF generating URSP rules for the UE based on operator policy and subscriber profile.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'AMF acting as relay between PCF and UE for UE policy delivery.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Radio node transparent relay for NAS UE policy messages.'
    },
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE receiving URSP rules and applying them to route application traffic to the correct PDU sessions.'
    }
  ],
  phases: [
    {
      id: 'trigger',
      label: 'Policy Trigger',
      color: '#d8b4fe',
      bgColor: 'rgba(192,132,252,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'policy_push',
      label: 'Policy Push',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 3,
      endStep: 6
    },
    {
      id: 'ue_apply',
      label: 'UE Application',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 7,
      endStep: 8
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'pcf',
      to: 'pcf',
      label: 'URSP rule generation (operator provisioning)',
      interface: 'N15',
      protocol: 'Internal',
      phase: 'trigger',
      description: 'Operator provisions URSP rules in PCF — mapping application descriptors (IP addresses, OSAppIds, FQDNs) to PDU session selection criteria (DNN, S-NSSAI, SSC mode). Rules are prioritised and include a match-all fallback. PCF stores the rules ready for delivery to the UE on next opportunity.',
      details: [
        'URSP rules: Traffic Descriptor (app IP, FQDN, OS App ID) → Route Selection Descriptor (DNN, S-NSSAI, SSC mode, PDU type)',
        'Priority ordering: higher-priority rules evaluated first',
        'Match-all fallback rule: default DNN for unmatched traffic',
        'Operator source: OAM provisioning or subscription change event',
        'Encoding: per TS 24.526 URSP container format'
      ],
      ref: 'TS 23.503, TS 24.526',
      color: '#c084fc'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'pcf',
      to: 'amf',
      label: 'Npcf_UEPolicyControl_UpdateNotify',
      interface: 'N15',
      protocol: 'HTTP/2 (SBI)',
      phase: 'trigger',
      description: 'PCF notifies AMF that updated UE policy (URSP) is available for delivery to the UE. AMF must initiate the policy provisioning procedure to push the rules to the UE over NAS. The notification carries the policy container already encoded for the UE.',
      details: [
        'Notification: UE Policy content for target UE',
        'SUPI: subscriber permanent identifier',
        'UE Policy Container: URSP rules encoded per TS 24.526',
        'Trigger: operator provisioning or subscription change',
        'Callback URI: AMF endpoint for PCF notifications'
      ],
      ref: 'TS 29.525 §5.2.4',
      color: '#c084fc'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'amf',
      to: 'ue',
      label: 'UE Configuration Update Command (UE Policy)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'policy_push',
      description: 'AMF initiates a NAS UE Configuration Update Command carrying the URSP rules from PCF. The message is integrity protected and ciphered. Inside the NAS payload is a MANAGE UE POLICY Command message encoding the full URSP container for the UE.',
      details: [
        'Configuration Update Command: NAS message type',
        'UE Policy Container: MANAGE UE POLICY Command',
        'URSP rules encoded per TS 24.526',
        'Instruction: deliver to UE policy storage (USIM or ME)',
        'Security: NAS integrity protection and ciphering applied'
      ],
      ref: 'TS 24.501 §5.4.4a, TS 24.526',
      color: '#34d399'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'ue',
      to: 'amf',
      label: 'UE Policy Delivery Complete',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'policy_push',
      description: 'UE confirms receipt and storage of the URSP rules with a UE Policy Complete message. The UE stores the rules in USIM or ME non-volatile memory and confirms the policy version to AMF so PCF can track delivery state.',
      details: [
        'MANAGE UE POLICY Complete: NAS response message',
        'UE stored URSP in USIM or ME non-volatile memory',
        'Policy version confirmed: matches version sent by PCF',
        'No error indication: rules accepted and parsed successfully'
      ],
      ref: 'TS 24.501, TS 24.526',
      color: '#f59e0b'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'amf',
      to: 'pcf',
      label: 'Npcf_UEPolicyControl_Update (delivery ack)',
      interface: 'N15',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy_push',
      description: 'AMF acknowledges to PCF that the URSP has been delivered to the UE. The update carries the UE policy delivery outcome so PCF can record the current policy version in its context for the UE.',
      details: [
        'Policy delivery confirmed: UE acknowledged receipt',
        'UE policy version updated: stored in PCF UE context',
        'SUPI: subscriber permanent identifier',
        'Policy association reference: links back to PCF context'
      ],
      ref: 'TS 29.525',
      color: '#34d399'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'pcf',
      to: 'amf',
      label: '204 No Content',
      interface: 'N15',
      protocol: 'HTTP/2 (SBI)',
      phase: 'policy_push',
      description: 'PCF acknowledges the delivery report from AMF with a 204 No Content HTTP response. PCF updates the policy association state to reflect that the UE is now operating with the latest URSP rules.',
      details: [
        '204 No Content: successful HTTP response, no body',
        'Policy association state updated: delivery confirmed',
        'PCF context: URSP version marked as delivered to UE'
      ],
      ref: 'TS 29.525',
      color: '#c084fc'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'ue',
      to: 'ue',
      label: 'URSP rule application (app traffic routing)',
      interface: 'N1',
      protocol: 'Internal',
      phase: 'ue_apply',
      description: 'UE applies the URSP rules when a new application wants network access. The UE selects the PDU session based on matching traffic descriptor (app, IP, FQDN). If no session exists for the matched DNN and S-NSSAI, the UE triggers PDU Session Establishment.',
      details: [
        'App: YouTube → matches URSP rule 1 (Video Streaming) → DNN: streaming',
        'S-NSSAI: eMBB slice selected from matched rule',
        'PDU Session established on matching slice if none exists',
        'SSC mode from URSP rule applied to session request',
        'Unmatched apps → default DNN fallback rule applies'
      ],
      ref: 'TS 24.526',
      color: '#f59e0b'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'ue',
      to: 'amf',
      label: 'PDU Session Establishment (URSP-selected DNN)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'ue_apply',
      description: 'UE uses the URSP-selected DNN and S-NSSAI to establish a new PDU session appropriate for the application\'s traffic type. The session is established on the correct network slice and the application traffic now flows through the URSP-prescribed path.',
      details: [
        'PDU Session Establishment Request: NAS message',
        'DNN from URSP match: e.g. streaming.mnc001.mcc001.gprs',
        'S-NSSAI from URSP: slice differentiator for traffic type',
        'SSC mode from URSP: session and service continuity mode',
        'Application traffic now flows on correct slice and DNN'
      ],
      ref: 'TS 24.501',
      color: '#f59e0b'
    }
  ]
};

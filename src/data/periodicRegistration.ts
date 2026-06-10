import { CallFlow } from '../types';

export const periodicRegistrationFlow: CallFlow = {
  id: 'periodic-registration',
  name: '5G Periodic Registration Update',
  description: 'UE performs a periodic registration update to notify the network it is still reachable, refresh the 5G-GUTI, and extend the registration area lifetime.',
  ref: 'TS 23.502 §4.2.4',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE sending periodic registration at T3512 timer expiry to signal continued reachability.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Radio node relaying NAS periodic registration messages.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Refreshes UE registration, optionally issues a new 5G-GUTI.'
    },
    {
      id: 'udm',
      label: 'UDM',
      sublabel: 'Unified Data Mgmt',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'Updates last-known serving AMF timestamp for the subscriber.'
    }
  ],
  phases: [
    {
      id: 'registration',
      label: 'Registration',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 4
    },
    {
      id: 'subscription',
      label: 'Subscription Refresh',
      color: '#fbcfe8',
      bgColor: 'rgba(244,114,182,0.07)',
      startStep: 5,
      endStep: 6
    },
    {
      id: 'completion',
      label: 'Completion',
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
      from: 'ue',
      to: 'gnb',
      label: 'Registration Request (Periodic, 5G-GUTI)',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'registration',
      description: 'The UE initiates periodic registration by sending a Registration Request over the radio interface upon T3512 timer expiry. This message carries the current 5G-GUTI and indicates registration type as Periodic to inform the network the UE is still reachable.',
      details: [
        'Registration Type: Periodic Registration Updating',
        '5G-GUTI: previously assigned temporary identity',
        'UE Security Capability: supported algorithms',
        'Last Visited TAI: tracking area of last registration',
        'UE Status: N1 mode capability indicator'
      ],
      ref: 'TS 24.501 §8.2.6',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'gnb',
      to: 'amf',
      label: 'Uplink NAS Transport (Registration Req)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'registration',
      description: 'The gNB encapsulates the NAS Registration Request in an NGAP Uplink NAS Transport message and forwards it to the AMF. This transport message includes the UE identity context so the AMF can route it to the correct UE context.',
      details: [
        'NGAP Procedure: Uplink NAS Transport',
        'AMF UE NGAP ID: existing context reference',
        'RAN UE NGAP ID: local radio-side context ID',
        'NAS-PDU: encapsulated Registration Request',
        'User Location Information: current cell and TAI'
      ],
      ref: 'TS 38.413 §8.6.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'amf',
      to: 'ue',
      label: 'Security Mode Command (optional)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'registration',
      description: 'If the AMF determines that NAS security needs to be re-established or re-confirmed, it optionally sends a Security Mode Command to activate or verify the integrity and ciphering algorithms. This step may be skipped if the existing NAS security context is still valid.',
      details: [
        'Selected NAS Security Algorithms: integrity + ciphering',
        'NAS Key Set Identifier: references active NAS keys',
        'Replayed UE Security Capabilities: echo for verification',
        'IMEISV Request: optional device identity request'
      ],
      ref: 'TS 24.501 §8.2.25',
      color: '#34d399'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'ue',
      to: 'amf',
      label: 'Security Mode Complete (optional)',
      interface: 'N1',
      protocol: 'NAS (secured)',
      phase: 'registration',
      description: 'The UE confirms activation of the selected security algorithms by responding with a Security Mode Complete, now integrity-protected and ciphered. This message may also carry the IMEISV if requested by the AMF.',
      details: [
        'Message Type: Security Mode Complete',
        'IMEISV: device software version identifier (if requested)',
        'NAS Message Container: original Registration Request (ciphered)',
        'Integrity Protection: MAC appended to message'
      ],
      ref: 'TS 24.501 §8.2.26',
      color: '#34d399'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'amf',
      to: 'udm',
      label: 'Nudm_UECM_Registration (refresh)',
      interface: 'N8',
      protocol: 'HTTP/2 (SBI)',
      phase: 'subscription',
      description: 'The AMF invokes the Nudm_UECM_Registration service operation to refresh the UE context management record at the UDM, confirming the serving AMF identity and updating the registration timestamp. This ensures the UDM holds an accurate record of which AMF is currently serving the subscriber.',
      details: [
        'Service Operation: Nudm_UECM_Registration',
        'SUPI: subscriber permanent identifier',
        'AMF Instance ID: NF instance of serving AMF',
        'GUAMI: globally unique AMF identifier',
        'Registration Reason: Periodic',
        'Access Type: 3GPP Access'
      ],
      ref: 'TS 29.503 §5.3.2',
      color: '#22d3ee'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'udm',
      to: 'amf',
      label: '200 OK',
      interface: 'N8',
      protocol: 'HTTP/2 (SBI)',
      phase: 'subscription',
      description: 'The UDM acknowledges the registration refresh with an HTTP 200 OK, confirming the serving AMF record has been updated. The response body may include any relevant subscription data changes since the last registration.',
      details: [
        'HTTP Status: 200 OK',
        'Content-Type: application/json',
        'Registration Result: success',
        'Updated Subscription Data: any delta since last registration'
      ],
      ref: 'TS 29.503 §5.3.2',
      color: '#22d3ee'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'amf',
      to: 'ue',
      label: 'Registration Accept (new 5G-GUTI, T3512)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'completion',
      description: 'The AMF sends a Registration Accept to confirm the periodic registration and typically allocates a new 5G-GUTI to prevent long-term tracking of the subscriber. The message also carries the refreshed T3512 periodic registration timer value and the allowed NSSAI.',
      details: [
        '5G-GUTI: newly allocated temporary identity',
        'Registration Area: list of allowed TAIs',
        'T3512 Value: updated periodic registration timer',
        'Allowed NSSAI: permitted network slice identifiers',
        'Network Feature Support: 5G capabilities confirmed'
      ],
      ref: 'TS 24.501 §8.2.7',
      color: '#34d399'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'ue',
      to: 'amf',
      label: 'Registration Complete',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'completion',
      description: 'The UE sends Registration Complete to acknowledge receipt of the new 5G-GUTI, signalling to the AMF that the old GUTI can be safely discarded. This final handshake closes the periodic registration procedure.',
      details: [
        'Message Type: Registration Complete',
        'Acknowledgement of new 5G-GUTI assignment',
        'Old 5G-GUTI: now safe to deallocate at AMF',
        'NAS Sequence Number: incremented for message ordering'
      ],
      ref: 'TS 24.501 §8.2.8',
      color: '#34d399'
    }
  ]
};

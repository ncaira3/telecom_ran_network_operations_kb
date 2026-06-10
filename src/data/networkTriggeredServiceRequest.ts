import { CallFlow } from '../types';

export const networkTriggeredServiceRequestFlow: CallFlow = {
  id: 'network-triggered-service-request',
  name: '5G Network-triggered Service Request (MT Paging)',
  description: 'Network pages a CM-IDLE UE to deliver downlink data or a mobile-terminated call. AMF pages the UE through the gNB; UE wakes, sends a Service Request, and the user-plane path is re-established.',
  ref: 'TS 23.502 §4.2.3.3',
  nodes: [
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Receives downlink data from UPF and triggers paging via AMF when UE is CM-IDLE.'
    },
    {
      id: 'upf',
      label: 'UPF',
      sublabel: 'User Plane Function',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'Buffers downlink data and notifies SMF when the UE has no active AN tunnel.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: 'Access & Mobility Mgmt',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Pages the UE over all gNBs in the registration area; processes the UE Service Request.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: '(R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Broadcasts paging message on the radio interface; forwards Service Request NAS.'
    },
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Wakes from idle on paging, sends Service Request to transition to CM-CONNECTED.'
    }
  ],
  phases: [
    {
      id: 'dl_data_notify',
      label: 'DL Data Trigger',
      color: '#5eead4',
      bgColor: 'rgba(45,212,191,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'paging',
      label: 'Paging',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 3,
      endStep: 4
    },
    {
      id: 'service_req',
      label: 'Service Request',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 5,
      endStep: 8
    },
    {
      id: 'up_restore',
      label: 'UP Restore',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 9,
      endStep: 13
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'upf',
      to: 'smf',
      label: 'Nupf_PDUSession_DL_DataNotification',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'dl_data_notify',
      description: 'UPF receives a downlink data packet for a UE with no active N3 tunnel (UE is CM-IDLE). UPF buffers the packet and notifies SMF via PFCP downlink data notification.',
      details: [
        'Message type: Downlink Data Notification',
        'PDU Session ID',
        'Paging Policy Indication (QoS priority)',
        'UPF starts buffering DL packets'
      ],
      ref: 'TS 29.244',
      color: '#2dd4bf'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'smf',
      to: 'amf',
      label: 'Namf_Communication_N1N2MessageTransfer',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'dl_data_notify',
      description: 'SMF notifies AMF that downlink data has arrived for an idle UE, requesting paging to re-establish the user plane. Provides paging priority from the QoS profile.',
      details: [
        'Message type: N2 Paging Request',
        'Paging Policy Indicator',
        'PDU Session ID',
        'ARP/5QI of the buffered data'
      ],
      ref: 'TS 23.502 §4.2.3.3',
      color: '#fb923c'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'amf',
      to: 'gnb',
      label: 'N2 Paging Request',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'paging',
      description: 'AMF sends NGAP Paging to all gNBs in the UE registration area. The paging message includes the UE identity and paging priority for radio scheduling.',
      details: [
        '5G-S-TMSI (paging identity)',
        'TAI List (registration area)',
        'Paging DRX',
        'Paging Priority: from QoS',
        'Paging Origin: 3GPP'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'gnb',
      to: 'ue',
      label: 'NR Paging (radio)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'paging',
      description: 'gNB broadcasts the paging message on PCCH. The UE wakes from DRX, recognises its paging identity, and initiates an RRC connection resume.',
      details: [
        'Message type: RRCPaging',
        '5G-S-TMSI',
        'Paging DRX wake-up',
        'UE transitions from RRC_IDLE to RRC_CONNECTED'
      ],
      ref: 'TS 38.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'ue',
      to: 'gnb',
      label: 'RRC Resume + Service Request (NAS)',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'service_req',
      description: 'UE sends RRC Resume Request followed by a NAS Service Request triggered by paging. Service type is set to Data (MT data) or MO signalling.',
      details: [
        'Message type: Service Request NAS',
        'Service Type: Data / MO Data',
        'ngKSI (security context reference)',
        'S-NSSAI'
      ],
      ref: 'TS 24.501',
      color: '#f59e0b'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'gnb',
      to: 'amf',
      label: 'Uplink NAS Transport (Service Request)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'service_req',
      description: 'gNB encapsulates the NAS Service Request in NGAP and forwards it to the AMF that initiated the paging.',
      details: [
        'Message type: NAS-PDU: Service Request',
        'User Location Info',
        '5G-S-TMSI'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'amf',
      to: 'ue',
      label: 'Security Mode Command',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'service_req',
      description: 'AMF re-establishes NAS security for the CM-CONNECTED state using the existing security context.',
      details: [
        'Message type: NAS Security Mode Command',
        'ngKSI',
        'Selected algorithms',
        'ABBA (if fresh key needed)'
      ],
      ref: 'TS 24.501',
      color: '#34d399'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'ue',
      to: 'amf',
      label: 'Security Mode Complete',
      interface: 'N1',
      protocol: 'NAS (secured)',
      phase: 'service_req',
      description: 'UE confirms NAS security. AMF can now send the buffered downlink data trigger back to SMF.',
      details: [
        'Message type: Security Mode Complete',
        'NAS now integrity protected and ciphered'
      ],
      ref: 'TS 24.501',
      color: '#34d399'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'amf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext Req',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'up_restore',
      description: 'AMF notifies SMF the UE is now CM-CONNECTED, triggering SMF to re-activate the user-plane path.',
      details: [
        'Access Type: 3GPP',
        'UE CM state: CM-CONNECTED',
        'AN-Type: 3GPP Access'
      ],
      ref: 'TS 23.502',
      color: '#fb923c'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification (reactivate UL)',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'up_restore',
      description: 'SMF updates UPF to re-enable the downlink forwarding rule toward the gNB once the N3 tunnel is known.',
      details: [
        'Update FAR: buffered → forward',
        'N3 tunnel endpoint will be provided after AN resource setup'
      ],
      ref: 'TS 29.244',
      color: '#2dd4bf'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'amf',
      to: 'gnb',
      label: 'Initial Context Setup / PDU Session Resource Setup',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'up_restore',
      description: 'AMF instructs gNB to set up the UE context and PDU session resources to restore the data path.',
      details: [
        'PDU Session Resource Setup List',
        'CN Tunnel Info (UPF TEID)',
        'QoS flows',
        'Security Key NH/NCC'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'gnb',
      to: 'ue',
      label: 'RRC Reconfiguration',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'up_restore',
      description: 'gNB establishes DRBs and delivers any pending NAS messages including buffered downlink data notification to the UE.',
      details: [
        'DRB setup',
        'QoS flow mapping',
        'User plane active'
      ],
      ref: 'TS 38.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'gnb',
      to: 'amf',
      label: 'Initial Context / PDU Session Resource Setup Resp',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'up_restore',
      description: 'gNB reports successful resource setup with the AN tunnel info, enabling SMF to complete the UPF update and flush the buffered DL data.',
      details: [
        'RAN TEID + IP (N3)',
        'DL data can now flow UPF→gNB→UE',
        'Paging complete'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    }
  ]
};

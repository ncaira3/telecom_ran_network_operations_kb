import { CallFlow } from '../types';

export const lteCsfbFlow: CallFlow = {
  id: 'lte-csfb',
  name: 'LTE Circuit Switched Fallback (CSFB)',
  description: 'LTE UE receives a CS voice call page and falls back to 2G/3G (UTRAN/GERAN) for the call. MME notifies MSC via SGs, and UE is redirected from LTE to CS domain through RRC Connection Release.',
  ref: 'TS 23.401 §5.6.1, TS 23.272',
  nodes: [
    {
      id: 'msc',
      label: 'MSC/VLR',
      sublabel: 'CS Domain',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'MSC/VLR routing the incoming CS voice call and coordinating CSFB via SGs interface.'
    },
    {
      id: 'mme',
      label: 'MME',
      sublabel: 'Mobility Mgmt Entity',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'MME relaying CS paging to UE and coordinating LTE→CS redirection.'
    },
    {
      id: 'enb',
      label: 'eNB',
      sublabel: 'E-UTRAN (LTE)',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'LTE eNB paging the UE and executing the RRC redirect to 2G/3G.'
    },
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'CSFB-capable UE',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE supporting CSFB; operates on LTE data but falls back to CS for voice calls.'
    },
    {
      id: 'utran',
      label: 'UTRAN/GERAN',
      sublabel: '2G/3G CS Target',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: '2G/3G radio access where the voice call will be established after fallback.'
    }
  ],
  phases: [
    {
      id: 'cs_page',
      label: 'CS Paging',
      color: '#c7d2fe',
      bgColor: 'rgba(129,140,248,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'csfb_trigger',
      label: 'CSFB Trigger',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 4,
      endStep: 6
    },
    {
      id: 'lte_release',
      label: 'LTE Release',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 7,
      endStep: 9
    },
    {
      id: 'cs_setup',
      label: 'CS Voice Setup',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 10,
      endStep: 12
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'msc',
      to: 'mme',
      label: 'SGs-Paging-Request (CS call incoming)',
      interface: 'SGs',
      protocol: 'LTE-Nas',
      phase: 'cs_page',
      description: 'MSC/VLR receives an incoming CS voice call for a CSFB-registered UE and sends an SGs Paging Request to the MME over the SGs interface. The SGs interface links the MSC/VLR to the MME enabling CS paging and mobility coordination. This triggers the MME to initiate LTE paging toward the UE.',
      details: [
        'Message: SGs-Paging-Request',
        'Identity: IMSI of target UE',
        'VLR name: originating MSC/VLR identifier',
        'Service Indicator: CS Call',
        'LAI: Location Area Identity for CS domain'
      ],
      ref: 'TS 29.118 (SGs)',
      color: '#818cf8'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'mme',
      to: 'enb',
      label: 'Paging (LTE)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'cs_page',
      description: 'MME pages the UE over S1AP, setting the CN Domain as CS to indicate this is a circuit-switched call page. The MME distributes the paging across all eNBs in the UE\'s registered tracking area list. The CS domain indicator allows CSFB-capable UEs to distinguish this page from PS paging.',
      details: [
        'S1AP Message: Paging',
        'UE Identity: S-TMSI or IMSI',
        'UE Identity Index Value: for paging occasion derivation',
        'TAI list: tracking areas to page',
        'CN Domain: CS',
        'Paging DRX: UE-specific DRX cycle'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'enb',
      to: 'ue',
      label: 'LTE Paging',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'cs_page',
      description: 'eNB broadcasts the paging message on the LTE air interface in the appropriate paging occasion. The CSFB-capable UE detects the CS domain paging and initiates CSFB by sending a service request toward the MME. The UE wakes from DRX to receive paging and then establishes an RRC connection.',
      details: [
        'RRC Message: RRCPaging',
        'Paged UE identity: S-TMSI',
        'CN Domain: CS',
        'UE action: wakes from DRX, initiates Service Request for CSFB',
        'Paging occasion: derived from IMSI and DRX cycle'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'ue',
      to: 'enb',
      label: 'Extended Service Request (CSFB)',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'csfb_trigger',
      description: 'UE sends a NAS Extended Service Request with CSFB and SMS service type to inform the MME it is responding to a CS paging. This message is carried over the RRC connection established by the UE after receiving the CS domain page. NAS security is applied using the existing NAS security context.',
      details: [
        'NAS Message: Extended Service Request',
        'Service Type: Mobile Terminating CS fallback',
        'KSI: key set identifier for existing security context',
        'CS paging response indicator: present',
        'NAS security: ciphered and integrity-protected'
      ],
      ref: 'TS 24.301 §5.6.1',
      color: '#f59e0b'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'enb',
      to: 'mme',
      label: 'Initial UE Message (Extended Service Request)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'csfb_trigger',
      description: 'eNB forwards the Extended Service Request to the MME identifying this as a CSFB event via S1AP Initial UE Message. The eNB includes user location information and the NAS PDU for the MME to process. The MME recognises the CSFB service type and prepares to redirect the UE to 2G/3G.',
      details: [
        'S1AP Message: InitialUEMessage',
        'NAS-PDU: Extended Service Request',
        'User Location Info: ECGI and TAI',
        'RRC Establishment Cause: mt-Access',
        'CSFB response pending at MME'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'mme',
      to: 'msc',
      label: 'SGs-Service-Request (CS call)',
      interface: 'SGs',
      protocol: 'LTE-Nas',
      phase: 'csfb_trigger',
      description: 'MME notifies the MSC/VLR that the UE has responded to the CS paging and is about to fall back to 2G/3G for the call. This message confirms the UE is accessible and allows the MSC to prepare the CS connection. The MME will then release the LTE connection to redirect the UE.',
      details: [
        'Message: SGs-Service-Request',
        'IMSI: target UE identity',
        'UE EMM State: responding to CS paging',
        'IMEISV: optional equipment identity',
        'CS domain: ready to receive call setup'
      ],
      ref: 'TS 29.118',
      color: '#818cf8'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'mme',
      to: 'enb',
      label: 'UE Context Release Command (CSFB)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'lte_release',
      description: 'MME releases the S1 UE context and instructs the eNB to redirect the UE to 2G/3G, including the target RAT and frequency information. The cause is set to CS Fallback Triggered, signalling the eNB to include redirected carrier info in the RRC Connection Release. This initiates the LTE-to-CS handover.',
      details: [
        'S1AP Message: UEContextReleaseCommand',
        'Cause: CS Fallback Triggered',
        'CSFB Indicator: CSFB required',
        'Redirect to UTRAN/GERAN: ARFCN and band indicator',
        'LAI: Location Area Identity for target CS cell',
        'UE data bearers: suspended for CS call duration'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'enb',
      to: 'ue',
      label: 'RRC Connection Release (redirect to 2G/3G)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'lte_release',
      description: 'eNB releases the LTE RRC connection and provides the 2G/3G target frequency in the redirectedCarrierInfo, steering the UE to camp on the CS cell. The UE stores the LTE context for return after the call and immediately tunes to the indicated GERAN or UTRAN frequency. LTE data bearers are suspended during the CS call.',
      details: [
        'RRC Message: RRCConnectionRelease',
        'Release cause: CS Fallback triggered',
        'redirectedCarrierInfo: GERAN ARFCN or UTRAN UARFCN',
        'UE action: tunes to 2G/3G target frequency',
        'LTE context: stored for return after CS call',
        'Data bearers: suspended during CS call'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'ue',
      to: 'utran',
      label: 'RACH + CS Service Request on 2G/3G',
      interface: 'Um/Uu',
      protocol: 'RRC/NAS',
      phase: 'lte_release',
      description: 'UE camps on the 2G/3G cell, performs random access, and sends a CS Service Request (CM Service Request or Paging Response) toward the MSC. The UE completes cell selection, synchronises to the 2G/3G cell, and initiates the CS access procedure to answer the incoming voice call.',
      details: [
        'Procedure: RACH followed by CS Service Request',
        'Identity: TMSI or IMSI',
        'Message: Paging Response or CM Service Request',
        'Call type: mobile terminated',
        'MM Layer 3: GSM/UMTS NAS procedures',
        'Authentication: may be triggered by MSC'
      ],
      ref: 'TS 24.008',
      color: '#f59e0b'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'utran',
      to: 'msc',
      label: 'Paging Response / CM Service Request',
      interface: 'Um',
      protocol: 'GSM/UMTS',
      phase: 'cs_setup',
      description: 'The 2G/3G RAN forwards the UE service request to the MSC completing the initial CS access. MSC can now establish the voice call and may trigger authentication and security procedures. The radio access completes and the MSC acknowledges the UE response to the original CS page.',
      details: [
        'Message: Paging Response or CM Service Request',
        'TMSI: UE temporary identity in CS domain',
        'Establishment cause: answer to paging',
        'RAN: GERAN/UTRAN radio access established',
        'Authentication: triggered by MSC if required',
        'Security: ciphering activated on CS radio channel'
      ],
      ref: 'TS 24.008',
      color: '#2dd4bf'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'msc',
      to: 'ue',
      label: 'CS Call Alerting / Setup',
      interface: 'Um/Uu',
      protocol: 'GSM/UMTS',
      phase: 'cs_setup',
      description: 'MSC establishes the CS voice call connection, sends alerting (Q.931 Alerting) to the UE, and the UE rings. The call setup traverses the 2G/3G radio channel now established between the UE and UTRAN/GERAN. The UE audibly alerts the user that a voice call is incoming.',
      details: [
        'Message: Call Setup and Alerting',
        'Bearer capability: speech (AMR codec)',
        'Call reference: identifies this CS call',
        'Q.931 Alerting: UE rings for incoming call',
        'Codec negotiation: AMR mode selection',
        'CS channel: TCH/F or DCH assigned for voice'
      ],
      ref: 'TS 24.008, Q.931',
      color: '#818cf8'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'ue',
      to: 'msc',
      label: 'CS Voice Call (AMR)',
      interface: 'Um/Uu',
      protocol: 'CS Voice',
      phase: 'cs_setup',
      description: 'Voice call is established between UE and caller via the CS domain. The UE operates in 2G/3G for the duration of the call, then returns to LTE on completion. AMR codec provides adaptive bitrate voice quality over the CS radio channel.',
      details: [
        'Voice codec: AMR (Adaptive Multi-Rate)',
        'Channel: Full-rate or half-rate TCH/DPCH',
        'Direction: bidirectional voice call established',
        'CS domain: call anchored at MSC/VLR',
        'Post-call: UE returns to LTE after call ends',
        'Reference: TS 26.103 for AMR codec specification'
      ],
      ref: 'TS 26.103, TS 24.008',
      color: '#2dd4bf'
    }
  ]
};

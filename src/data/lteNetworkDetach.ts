import { CallFlow } from '../types';

export const lteNetworkDetachFlow: CallFlow = {
  id: 'lte-network-detach',
  name: 'LTE Network-initiated Detach',
  description: 'The HSS initiates UE detach by canceling the MME location, causing the MME to detach the UE and release all EPS bearers. Triggered by subscription withdrawal or operator action.',
  ref: 'TS 23.401 §5.3.8.3',
  nodes: [
    {
      id: 'hss',
      label: 'HSS',
      sublabel: 'Home Subscriber Server',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'HSS initiating detach due to subscription cancellation, operator action, or service withdrawal.'
    },
    {
      id: 'mme',
      label: 'MME',
      sublabel: 'Mobility Mgmt Entity',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'MME receiving Cancel Location from HSS and executing UE detach.'
    },
    {
      id: 'enb',
      label: 'eNB',
      sublabel: 'E-UTRAN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'eNB forwarding detach command to UE and releasing resources.'
    },
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE receiving the network-initiated detach and disconnecting from LTE.'
    },
    {
      id: 'sgw',
      label: 'SGW',
      sublabel: 'Serving Gateway',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'SGW releasing GTP-U bearer contexts upon MME request.'
    },
    {
      id: 'pgw',
      label: 'PGW',
      sublabel: 'PDN Gateway',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'PGW releasing UE IP address and PDN connection.'
    }
  ],
  phases: [
    {
      id: 'hss_trigger',
      label: 'HSS Trigger',
      color: '#fbcfe8',
      bgColor: 'rgba(244,114,182,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'ue_notify',
      label: 'UE Notification',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 3,
      endStep: 5
    },
    {
      id: 'bearer_release',
      label: 'Bearer Release',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 6,
      endStep: 9
    },
    {
      id: 'completion',
      label: 'Context Release',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 10,
      endStep: 11
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'hss',
      to: 'mme',
      label: 'Cancel-Location-Request (CLR)',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'hss_trigger',
      description: 'HSS sends a Diameter Cancel-Location-Request to the serving MME, instructing it to detach the UE. The reason may be subscription withdrawal or operator-initiated removal.',
      details: [
        'Command: Cancel-Location-Request (CLR)',
        'IMSI: subscriber identity of the UE to detach',
        'Cancellation-Type: SUBSCRIPTION_WITHDRAWAL or MME_UPDATE_PROCEDURE',
        'HSS removes MME registration upon sending CLR',
        'Origin-Host: HSS Diameter identity',
        'Destination-Realm: MME serving realm'
      ],
      ref: 'TS 29.272 §7.2.7',
      color: '#f472b6'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'mme',
      to: 'hss',
      label: 'Cancel-Location-Answer (CLA)',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'hss_trigger',
      description: 'MME acknowledges the Cancel Location Request and proceeds to detach the UE from the network. The MME confirms receipt before executing the detach procedure.',
      details: [
        'Command: Cancel-Location-Answer (CLA)',
        'Result-Code: DIAMETER_SUCCESS (2001)',
        'MME confirms CLR received and accepted',
        'Detach procedure initiated by MME',
        'Origin-Host: MME Diameter identity',
        'Session-Id: matches the CLR session'
      ],
      ref: 'TS 29.272 §7.2.7',
      color: '#f472b6'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'mme',
      to: 'enb',
      label: 'Downlink NAS Transport (Detach Request)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'ue_notify',
      description: 'MME sends the NAS Detach Request to the UE via the eNB, specifying a network-initiated re-attach type. The S1AP Downlink NAS Transport wraps the NAS PDU for delivery over the radio interface.',
      details: [
        'S1AP Message: DownlinkNASTransport',
        'NAS-PDU: Detach Request (network-initiated)',
        'Detach Type: re-attach required or not required',
        'Re-attach timer (T3346) if congestion-based detach',
        'Cause: operator determined or subscription withdrawal',
        'MME UE S1AP ID: identifies the UE S1 context'
      ],
      ref: 'TS 24.301 §8.2.9',
      color: '#60a5fa'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'enb',
      to: 'ue',
      label: 'Detach Request (NAS)',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'ue_notify',
      description: 'eNB delivers the NAS Detach Request to the UE over the Uu radio interface. The UE must detach and may attempt re-registration depending on the detach type indicated.',
      details: [
        'NAS Message: Detach Request (network-initiated)',
        'Detach Type: re-attach required or switch off',
        'UE releases all EPS bearer contexts on receipt',
        'UE may immediately attempt new Attach Request if re-attach required',
        'Delivered via RRC DL Information Transfer',
        'Integrity and ciphered per active NAS security context'
      ],
      ref: 'TS 24.301 §8.2.9',
      color: '#f59e0b'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'ue',
      to: 'enb',
      label: 'Detach Accept (NAS)',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'ue_notify',
      description: 'UE sends a Detach Accept acknowledging the network-initiated detach. If re-attach is required, the UE will initiate a new Attach Request after releasing all contexts.',
      details: [
        'NAS Message: Detach Accept',
        'UE clears all active EPS bearer contexts',
        'EMM state transitions to EMM-DEREGISTERED',
        'Re-attach triggered if detach type = re-attach required',
        'Integrity and ciphered per active NAS security context',
        'Delivered via RRC UL Information Transfer'
      ],
      ref: 'TS 24.301 §8.2.10',
      color: '#f59e0b'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'enb',
      to: 'mme',
      label: 'Uplink NAS Transport (Detach Accept)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'bearer_release',
      description: 'eNB forwards the Detach Accept to the MME, signaling that the UE has acknowledged the detach. The MME now proceeds to release bearers and clean up the UE context.',
      details: [
        'S1AP Message: UplinkNASTransport',
        'NAS-PDU: Detach Accept from UE',
        'MME UE S1AP ID: identifies the UE S1 context',
        'eNB UE S1AP ID: eNB-side S1 context identifier',
        'ECGI: cell where Detach Accept was received',
        'TAI: tracking area of the serving cell'
      ],
      ref: 'TS 36.413 §8.6.2',
      color: '#60a5fa'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'mme',
      to: 'sgw',
      label: 'Delete Session Request',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'bearer_release',
      description: 'MME initiates bearer teardown by requesting the SGW to delete all EPS sessions for this UE. This message triggers the SGW to propagate deletion toward the PGW.',
      details: [
        'GTPv2-C Message: Delete Session Request',
        'IMSI: subscriber identity for context lookup',
        'All EPS Bearer IDs: covering all active PDN connections',
        'Indication: network-initiated detach flag set',
        'SGW S11 TEID: identifies the GTPv2-C session',
        'Cause: ISR Deactivation or UE Not Responding'
      ],
      ref: 'TS 29.274 §7.2.9',
      color: '#fb923c'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'sgw',
      to: 'pgw',
      label: 'Delete Session Request',
      interface: 'S5S8',
      protocol: 'GTPv2-C',
      phase: 'bearer_release',
      description: 'SGW forwards the Delete Session Request to the PGW to release the PDN connection and return the UE IP address to the pool. The PGW also notifies the PCRF to terminate the IP-CAN session.',
      details: [
        'GTPv2-C Message: Delete Session Request',
        'PGW S5/S8 TEID: identifies the GTPv2-C session at PGW',
        'PGW releases UE IP address back to the pool',
        'PCRF notified via Gx to terminate IP-CAN session',
        'EPS Bearer Identity: all active bearers for the PDN',
        'Cause: ISR Deactivation or network-initiated detach'
      ],
      ref: 'TS 29.274 §7.2.9',
      color: '#2dd4bf'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'pgw',
      to: 'sgw',
      label: 'Delete Session Response',
      interface: 'S5S8',
      protocol: 'GTPv2-C',
      phase: 'bearer_release',
      description: 'PGW confirms bearer deletion and IP address release to the SGW. All PDN connection resources at the PGW are now freed.',
      details: [
        'GTPv2-C Message: Delete Session Response',
        'Cause: Request Accepted (16)',
        'UE IP address returned to the allocation pool',
        'All PGW bearer contexts deleted',
        'PCRF IP-CAN session terminated',
        'SGW S5/S8 TEID: session now fully released'
      ],
      ref: 'TS 29.274 §7.2.10',
      color: '#2dd4bf'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'mme',
      to: 'enb',
      label: 'UE Context Release Command',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'completion',
      description: 'MME releases the S1 UE context at the eNB after bearer cleanup is complete. The eNB is instructed to release all radio and S1 resources associated with this UE.',
      details: [
        'S1AP Message: UEContextReleaseCommand',
        'Cause: NAS detach',
        'MME UE S1AP ID and eNB UE S1AP ID: identify the S1 context',
        'Release S1AP IDs: both MME and eNB side identifiers freed',
        'All E-RABs released prior to this command',
        'RRC connection will be released by eNB'
      ],
      ref: 'TS 36.413 §8.7.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'enb',
      to: 'mme',
      label: 'UE Context Release Complete',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'completion',
      description: 'eNB confirms that the S1 UE context has been released. All LTE resources are freed and the UE may initiate a new attach if re-attach was required.',
      details: [
        'S1AP Message: UEContextReleaseComplete',
        'MME UE S1AP ID: confirms which context was released',
        'S1 connection fully closed at eNB',
        'Radio resources and DRBs freed',
        'RRC connection released to UE',
        'UE may initiate new Attach Request if re-attach required'
      ],
      ref: 'TS 36.413 §8.7.2',
      color: '#60a5fa'
    }
  ]
};

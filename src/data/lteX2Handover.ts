import { CallFlow } from '../types';

export const lteX2HandoverFlow: CallFlow = {
  id: 'lte-x2-handover',
  name: 'LTE X2-based Handover',
  description: 'UE handover between two eNBs using the X2 interface, with path switch signaled via MME to update the SGW downlink GTP-U path.',
  ref: 'TS 23.401 §5.5.1.1.2',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE performing seamless intra-frequency handover between LTE cells.'
    },
    {
      id: 'senb',
      label: 'Source eNB',
      sublabel: 'Source E-UTRAN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Serving eNB initiating handover after UE measurement reports exceed threshold.'
    },
    {
      id: 'tenb',
      label: 'Target eNB',
      sublabel: 'Target E-UTRAN',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Target eNB receiving handover preparation and executing the handover.'
    },
    {
      id: 'mme',
      label: 'MME',
      sublabel: 'Mobility Mgmt Entity',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Processes Path Switch Request and coordinates SGW path update.'
    },
    {
      id: 'sgw',
      label: 'SGW',
      sublabel: 'Serving Gateway',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'Updates downlink GTP-U tunnel endpoint from source to target eNB.'
    }
  ],
  phases: [
    {
      id: 'measurement',
      label: 'Measurement',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 1,
      endStep: 1
    },
    {
      id: 'preparation',
      label: 'Preparation',
      color: '#c7d2fe',
      bgColor: 'rgba(129,140,248,0.07)',
      startStep: 2,
      endStep: 4
    },
    {
      id: 'execution',
      label: 'Execution',
      color: '#f59e0b',
      bgColor: 'rgba(245,158,11,0.07)',
      startStep: 5,
      endStep: 6
    },
    {
      id: 'path_switch',
      label: 'Path Switch',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 7,
      endStep: 11
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 12,
      endStep: 14
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'senb',
      label: 'Measurement Report (A3 event)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'measurement',
      description: 'The UE sends a Measurement Report triggered by an A3 event, indicating the target cell signal strength exceeds the serving cell by the configured offset. This report provides the source eNB with the signal measurements needed to make a handover decision.',
      details: [
        'Trigger: A3 event (neighbor offset exceeded)',
        'Measured RSRP/RSRQ of target cell',
        'Serving cell measurements included for comparison',
        'measId: identifies the measurement configuration',
        'triggerQuantity: RSRP or RSRQ',
        'reportAmount: number of reports to send'
      ],
      ref: 'TS 36.331 §5.5.4',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'senb',
      to: 'tenb',
      label: 'Handover Request (X2)',
      interface: 'X2',
      protocol: 'X2AP',
      phase: 'preparation',
      description: 'The source eNB initiates the X2 handover preparation by sending a Handover Request to the target eNB, carrying UE context and bearer information. This allows the target eNB to admit the UE and allocate necessary resources before the UE detaches from the source.',
      details: [
        'UE-X2AP-ID: source eNB UE identifier',
        'Cause: radio network, handover desirable',
        'Target Cell ID: ECGI of target cell',
        'UE Context (AS/NAS security context, capabilities)',
        'E-RAB list: EPS bearer IDs, QoS profiles, SGW S1-U TEID',
        'RRC context: current UE configuration and state'
      ],
      ref: 'TS 36.423 §8.2.1',
      color: '#94a3b8'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'tenb',
      to: 'senb',
      label: 'Handover Request Acknowledge',
      interface: 'X2',
      protocol: 'X2AP',
      phase: 'preparation',
      description: 'The target eNB confirms resource admission and returns the prepared handover command container to the source eNB. The message includes the target eNB UE context reference and a transparent RRC container with the RRCConnectionReconfiguration to be forwarded to the UE.',
      details: [
        'UE-X2AP-ID (source) echoed back',
        'UE-X2AP-ID (target): new target eNB identifier',
        'Admitted E-RABs list with target eNB GTP-U TEID',
        'RRC-Container: encoded RRCConnectionReconfiguration',
        'Target eNB S1-U TEID for uplink data forwarding',
        'Data forwarding address for in-order delivery'
      ],
      ref: 'TS 36.423 §8.2.2',
      color: '#94a3b8'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'senb',
      to: 'ue',
      label: 'RRC Connection Reconfiguration (HO Cmd)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'preparation',
      description: 'The source eNB forwards the RRC Connection Reconfiguration message containing the handover command to the UE, instructing it to synchronize to the target cell. This is the trigger for the UE to detach from the source cell and perform the random access procedure on the target.',
      details: [
        'mobilityControlInfo: target cell PCI, ARFCN, TA',
        'New C-RNTI assigned by target eNB',
        'Target cell radio resource configuration',
        'securityConfigHO: derived security keys (KeNB*)',
        'rach-ConfigDedicated: contention-free RACH preamble',
        'measConfig: updated measurement configuration'
      ],
      ref: 'TS 36.331 §5.4.2.2',
      color: '#f59e0b'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'ue',
      to: 'tenb',
      label: 'RACH + RRC Connection Recfg Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'execution',
      description: 'The UE performs the random access procedure on the target cell to achieve uplink synchronization, then sends RRC Connection Reconfiguration Complete to confirm successful handover execution. Upon receiving this, the target eNB begins serving the UE and uplink data can flow.',
      details: [
        'RACH preamble: contention-free preamble from HO cmd',
        'Timing Advance applied from RACH response',
        'C-RNTI: assigned new identifier used from this point',
        'RRCConnectionReconfigurationComplete confirms HO',
        'Uplink data resumes to target eNB immediately',
        'Security context activated using derived KeNB*'
      ],
      ref: 'TS 36.331 §5.4.2.2',
      color: '#f59e0b'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'senb',
      to: 'tenb',
      label: 'SN Status Transfer (PDCP SN, HFN)',
      interface: 'X2',
      protocol: 'X2AP',
      phase: 'execution',
      description: 'The source eNB transfers the PDCP sequence number status to the target eNB so that in-flight packets are not lost and in-order delivery is maintained. This message is sent after the UE context release command is received and allows the target to resume PDCP with correct state.',
      details: [
        'UL PDCP SN: next expected uplink PDCP sequence number',
        'DL PDCP SN: next DL PDCP sequence number to assign',
        'UL HFN: hyper frame number for uplink',
        'DL HFN: hyper frame number for downlink',
        'Per DRB status for each admitted E-RAB',
        'Enables lossless handover for AM mode bearers'
      ],
      ref: 'TS 36.423 §8.2.3',
      color: '#94a3b8'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'tenb',
      to: 'mme',
      label: 'Path Switch Request',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'path_switch',
      description: 'After the UE successfully attaches to the target cell, the target eNB sends a Path Switch Request to the MME to notify it of the UE relocation and provide the new downlink GTP-U endpoint. The MME uses this to trigger an SGW bearer modification to redirect downlink traffic.',
      details: [
        'eNB-UE-S1AP-ID (target): new eNB UE identifier',
        'MME-UE-S1AP-ID: unchanged from source context',
        'E-RAB to be switched: new target eNB TEID and IP',
        'ECGI: target cell global identifier',
        'TAI: tracking area identity of target cell',
        'UE security capabilities forwarded to MME'
      ],
      ref: 'TS 36.413 §8.4.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'mme',
      to: 'sgw',
      label: 'Modify Bearer Request (target eNB TEID)',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'path_switch',
      description: 'The MME sends a Modify Bearer Request to the SGW carrying the new target eNB downlink TEID and IP address for each bearer, redirecting the downlink data path. The SGW updates its tunnel forwarding table so subsequent downlink packets reach the target eNB.',
      details: [
        'IMSI / EBI: identify the subscriber and bearer',
        'eNB S1-U TEID (target): new downlink endpoint',
        'eNB S1-U IP address (target)',
        'RAT type: E-UTRAN',
        'Serving Network: MCC/MNC of serving PLMN',
        'Delay Downlink Packet Notification Request flag'
      ],
      ref: 'TS 29.274 §7.2.7',
      color: '#fb923c'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'sgw',
      to: 'mme',
      label: 'Modify Bearer Response',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'path_switch',
      description: 'The SGW confirms the bearer path update and returns its updated S5/S8 side information to the MME. After sending this response the SGW has already switched the downlink path to the target eNB and sends End Markers on the old path.',
      details: [
        'Cause: Request Accepted',
        'SGW S1-U TEID (uplink): unchanged for UL path',
        'SGW S1-U IP address for uplink traffic',
        'PGW S5/S8 TEID echoed if S5 path also modified',
        'Charging ID may be updated',
        'PDN connection list with per-bearer status'
      ],
      ref: 'TS 29.274 §7.2.8',
      color: '#2dd4bf'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'mme',
      to: 'tenb',
      label: 'Path Switch Request Acknowledge',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'path_switch',
      description: 'The MME confirms the path switch to the target eNB, indicating that the SGW has been updated and the S1-U downlink path now points to the target eNB. This acknowledgement also carries updated security parameters if applicable.',
      details: [
        'MME-UE-S1AP-ID: confirmed UE S1AP identifier',
        'eNB-UE-S1AP-ID (target): echoed back',
        'E-RAB switched list: confirmed bearers',
        'Security context: next-hop chaining counter (NCC)',
        'NH (Next Hop) key for subsequent intra-LTE HOs',
        'Handover restriction list if applicable'
      ],
      ref: 'TS 36.413 §8.4.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'sgw',
      to: 'tenb',
      label: 'End Marker (on old path) + DL data',
      interface: 'S1-U',
      protocol: 'GTP-U',
      phase: 'path_switch',
      description: 'The SGW sends one End Marker GTP-U packet per bearer on the old S1-U path toward the source eNB to signal no more downlink data will follow on that tunnel. Simultaneously, new downlink data begins flowing directly to the target eNB over the switched path.',
      details: [
        'End Marker: GTP-U message type 0xFE per TS 29.281',
        'Sent per bearer on the source eNB tunnel',
        'Signals source eNB to forward buffered DL packets to target',
        'New DL GTP-U data now flows to target eNB TEID',
        'Source eNB forwards buffered packets after receiving End Marker',
        'Ensures in-order delivery of DL packets at UE'
      ],
      ref: 'TS 29.281 §5.1',
      color: '#2dd4bf'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'tenb',
      to: 'senb',
      label: 'UE Context Release',
      interface: 'X2',
      protocol: 'X2AP',
      phase: 'completion',
      description: 'After the path switch is confirmed, the target eNB sends a UE Context Release to the source eNB to trigger release of the UE context and radio resources at the source. This is the final step to free up source eNB resources held during the handover.',
      details: [
        'Old eNB UE X2AP ID: source eNB UE identifier',
        'New eNB UE X2AP ID: target eNB UE identifier',
        'Cause: normal release after successful HO',
        'Source eNB releases UE radio context on receipt',
        'Source eNB may initiate S1 release with MME',
        'Data forwarding tunnels can be torn down'
      ],
      ref: 'TS 36.423 §8.2.4',
      color: '#94a3b8'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'senb',
      to: 'mme',
      label: 'UE Context Release Request (old S1)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'completion',
      description: 'The source eNB notifies the MME that the old S1 connection to the UE should be released, as the UE has moved to the target eNB. This frees the MME from maintaining the old S1 context and allows cleanup of source eNB signaling resources.',
      details: [
        'MME-UE-S1AP-ID: existing UE S1AP identifier',
        'eNB-UE-S1AP-ID: source eNB UE identifier',
        'Cause: successful handover completed',
        'Triggers MME to send UE Context Release Command',
        'Source eNB radio resources freed after this exchange',
        'Old S1-U GTP tunnel to SGW released'
      ],
      ref: 'TS 36.413 §8.3.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'mme',
      to: 'senb',
      label: 'UE Context Release Command',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'completion',
      description: 'The MME issues the UE Context Release Command to the source eNB, officially terminating the old S1 logical connection and completing the handover procedure. The source eNB acknowledges with a UE Context Release Complete to finalize the release.',
      details: [
        'MME-UE-S1AP-ID: confirmed UE identifier',
        'eNB-UE-S1AP-ID (source): source eNB UE ref',
        'Cause: successful handover',
        'Source eNB releases all UE-associated resources',
        'Source eNB replies with UE Context Release Complete',
        'Handover procedure fully complete after this exchange'
      ],
      ref: 'TS 36.413 §8.3.3',
      color: '#60a5fa'
    }
  ]
};

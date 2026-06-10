import { CallFlow } from '../types';

export const lteS1HandoverFlow: CallFlow = {
  id: 'lte-s1-handover',
  name: 'LTE S1 Handover (Inter-MME)',
  description: 'LTE handover between two eNBs served by different MMEs. The source MME relays preparation signaling to the target MME via S10, and SGW is updated for the new MME after handover.',
  ref: 'TS 23.401 §5.5.1.2',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE performing handover to a target cell in a different MME area.'
    },
    {
      id: 'senb',
      label: 'Source eNB',
      sublabel: 'Source E-UTRAN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Source eNB triggering HO Required after UE measurement report.'
    },
    {
      id: 'smme',
      label: 'Source MME',
      sublabel: 'Source MME',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Source MME initiating forward relocation toward the target MME via S10.'
    },
    {
      id: 'tmme',
      label: 'Target MME',
      sublabel: 'Target MME',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Target MME preparing the target eNB and updating SGW after handover.'
    },
    {
      id: 'tenb',
      label: 'Target eNB',
      sublabel: 'Target E-UTRAN',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'Target eNB accepting the UE and providing handover command.'
    },
    {
      id: 'sgw',
      label: 'SGW',
      sublabel: 'Serving Gateway',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'SGW updated with new MME and target eNB tunnel endpoint after handover.'
    },
    {
      id: 'hss',
      label: 'HSS',
      sublabel: 'Home Subscriber Server',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'HSS registers the target MME as the new serving MME during location update.'
    }
  ],
  phases: [
    {
      id: 'trigger',
      label: 'HO Trigger',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'preparation',
      label: 'Preparation',
      color: '#c7d2fe',
      bgColor: 'rgba(129,140,248,0.07)',
      startStep: 3,
      endStep: 8
    },
    {
      id: 'execution',
      label: 'Execution',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 9,
      endStep: 11
    },
    {
      id: 'path_switch',
      label: 'Path Switch',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 12,
      endStep: 16
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 17,
      endStep: 19
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'senb',
      label: 'Measurement Report',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'trigger',
      description: 'UE reports neighbor cell measurements exceeding the A3/A5 event threshold, prompting the source eNB to initiate handover. The report carries signal quality metrics for both the serving and target cells to support the handover decision.',
      details: [
        'Message: MeasurementReport',
        'Event: A3 — target RSRP better than serving by offset',
        'Target PCI: physical cell identity of candidate cell',
        'Target ARFCN: frequency of target cell',
        'RSRP/RSRQ: signal quality values for serving and target',
        'measId: identifies the active measurement configuration'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'senb',
      to: 'smme',
      label: 'HO Required',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'trigger',
      description: 'Source eNB triggers handover toward the source MME, providing target cell information and the source-to-target transparent container. This message initiates the S1-based inter-MME handover preparation procedure.',
      details: [
        'Handover Type: intra-LTE',
        'Target ID: TAI + ECGI of target cell',
        'Source-to-Target Transparent Container: RRC context',
        'E-RAB list: bearers to be handed over',
        'Cause: radio network',
        'CSG ID: if target cell is a CSG cell'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'smme',
      to: 'tmme',
      label: 'Forward Relocation Request',
      interface: 'S10',
      protocol: 'GTPv2-C',
      phase: 'preparation',
      description: 'Source MME sends the UE context to the target MME over S10, enabling the target MME to prepare resources without requiring HSS involvement. The message carries the complete MM and bearer context needed to serve the UE.',
      details: [
        'IMSI: subscriber identifier',
        'MM Context: EPS security context and UE capabilities',
        'E-RAB contexts: QoS profiles and SGW TEIDs per bearer',
        'PDN Connections: APN, PGW address, EPS bearer IDs',
        'Source-to-Target Container: opaque RRC context',
        'F-TEID: source MME S10 control plane endpoint'
      ],
      ref: 'TS 29.274',
      color: '#34d399'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'tmme',
      to: 'tenb',
      label: 'HO Request',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'preparation',
      description: 'Target MME sends HO Request to the target eNB to prepare radio resources for the incoming UE. The message includes all context needed for the target eNB to admit and configure the UE.',
      details: [
        'UE security capabilities: encryption and integrity algorithms',
        'E-RAB setup list: QoS profiles with SGW address and TEID',
        'Source-to-Target Container: RRC context for UE',
        'Security context: KeNB and NCC/NH for key derivation',
        'Handover restriction list: barred RATs and PLMNs',
        'MME-UE-S1AP-ID: UE identifier at the MME'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'tenb',
      to: 'tmme',
      label: 'HO Request Acknowledge',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'preparation',
      description: 'Target eNB confirms radio resource preparation and provides the Target-to-Source Container with the NR/LTE handover command. The message signals that the target eNB is ready to receive the UE.',
      details: [
        'E-RAB setup list: admitted bearers with target eNB TEID',
        'Target-to-Source Transparent Container: RRC Reconfiguration',
        'eNB TEID: endpoint for indirect data forwarding',
        'Admitted bearers: subset of requested E-RABs accepted',
        'eNB-UE-S1AP-ID: new target eNB UE identifier',
        'Data forwarding addresses for lossless handover'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'tmme',
      to: 'smme',
      label: 'Forward Relocation Response',
      interface: 'S10',
      protocol: 'GTPv2-C',
      phase: 'preparation',
      description: 'Target MME returns the Forward Relocation Response with the target eNB handover command to the source MME. The response indicates the target side is ready and provides indirect forwarding tunnel details.',
      details: [
        'Target-to-Source Container: encoded HO command for UE',
        'SGW address + TEID: indirect data forwarding endpoint',
        'Handover command ready: preparation complete',
        'Cause: Request Accepted',
        'Target MME S10 F-TEID for subsequent messages',
        'List of admitted E-RABs with forwarding TEIDs'
      ],
      ref: 'TS 29.274',
      color: '#34d399'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'smme',
      to: 'sgw',
      label: 'Create Indirect Data Forwarding Tunnel Req',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'preparation',
      description: 'Source MME requests SGW to set up indirect data forwarding tunnels to buffer downlink data during the handover transition. These temporary tunnels ensure seamless data delivery while the UE is switching cells.',
      details: [
        'eNB/MME addresses: source forwarding endpoints',
        'Indirect forwarding TEIDs: per-bearer tunnel identifiers',
        'Temporary tunnels for seamless data delivery during HO',
        'Bearer context list: EBI and DL TEID at source eNB',
        'SGW creates temporary DL forwarding path',
        'Tunnels released after handover completion'
      ],
      ref: 'TS 29.274',
      color: '#fb923c'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'smme',
      to: 'senb',
      label: 'HO Command',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'preparation',
      description: 'Source MME forwards the HO Command with the target eNB radio configuration to the source eNB. The source eNB will encode this into an RRC Connection Reconfiguration and deliver it to the UE.',
      details: [
        'Target-to-Source Container: LTE RRC Reconfiguration',
        'E-RABs to switch: list of bearers being handed over',
        'Indirect forwarding tunnel info: SGW TEID for DL buffering',
        'MME-UE-S1AP-ID: UE context reference',
        'eNB-UE-S1AP-ID: source eNB UE identifier',
        'Handover command to be forwarded transparently to UE'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'senb',
      to: 'ue',
      label: 'RRC Connection Reconfiguration (HO Command)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'execution',
      description: 'Source eNB delivers the handover command to the UE containing the target cell configuration and new security keys. This triggers the UE to detach from the source cell and initiate random access on the target cell.',
      details: [
        'mobilityControlInfo: target cell ARFCN and PCI',
        'NR target config: radio resource configuration for target',
        'RACH preamble: contention-free preamble for target access',
        'New security keys: NH/NCC for KeNB* derivation',
        'DRB mapping: data radio bearer configuration',
        'measConfig: updated measurement configuration'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'ue',
      to: 'tenb',
      label: 'Random Access + RRC Connection Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'execution',
      description: 'UE performs random access on the target cell and sends RRC Reconfiguration Complete to the target eNB signaling successful handover. The target eNB now begins serving the UE and uplink data can flow immediately.',
      details: [
        'RACH preamble: provided in HO command (contention-free)',
        'RRC Reconfiguration Complete: confirms HO acceptance',
        'Uplink sync established via RACH procedure',
        'C-RNTI: assigned by target eNB from HO command',
        'Security context: activated with derived KeNB*',
        'UL data path: UE → target eNB active from this point'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'tenb',
      to: 'tmme',
      label: 'HO Notify',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'execution',
      description: 'Target eNB notifies the target MME that the UE has arrived and is connected to the target cell. This triggers the target MME to initiate the path switch and location update procedures.',
      details: [
        'Message: HO Notify',
        'User Location Info: ECGI of target cell',
        'TAI: tracking area identity of target cell',
        'UE connected to target: handover execution complete',
        'eNB-UE-S1AP-ID: target eNB UE identifier',
        'MME-UE-S1AP-ID: UE reference at MME'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'tmme',
      to: 'sgw',
      label: 'Modify Bearer Request',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'path_switch',
      description: 'Target MME updates the SGW with the target eNB downlink tunnel endpoint, switching the data path from source to target. The SGW updates its forwarding table so subsequent downlink packets are routed to the target eNB.',
      details: [
        'Target eNB TEID + IP: new downlink GTP-U endpoint',
        'New MME TEID: target MME S11 control plane reference',
        'Bearer context updates: per-EBI tunnel endpoint changes',
        'Handover indication: flag signaling HO path switch',
        'RAT type: E-UTRAN',
        'User Location Info: ECGI + TAI of target cell'
      ],
      ref: 'TS 29.274',
      color: '#fb923c'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'sgw',
      to: 'tmme',
      label: 'Modify Bearer Response',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'path_switch',
      description: 'SGW confirms the DL path switch to the target MME. Data now flows from SGW directly to the target eNB, and the SGW sends End Markers on the old source path.',
      details: [
        'Cause: Request Accepted',
        'DL path: SGW → target eNB active',
        'Old source eNB path: removed from SGW forwarding table',
        'SGW S1-U TEID: uplink endpoint unchanged',
        'End Markers sent on old source eNB tunnel',
        'Charging context updated for new serving node'
      ],
      ref: 'TS 29.274',
      color: '#2dd4bf'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'tmme',
      to: 'smme',
      label: 'Forward Relocation Complete Notification',
      interface: 'S10',
      protocol: 'GTPv2-C',
      phase: 'path_switch',
      description: 'Target MME notifies source MME that the forward relocation (handover) has been completed successfully. The source MME can now begin releasing the UE context and indirect forwarding tunnels.',
      details: [
        'Message: Forward Relocation Complete Notification',
        'Handover complete: UE registered at target MME',
        'Source context: may now be released',
        'Indirect forwarding tunnels: to be torn down',
        'Target MME S10 TEID: control plane reference',
        'Sequence number: matches the Forward Relocation Request'
      ],
      ref: 'TS 29.274',
      color: '#34d399'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'smme',
      to: 'tmme',
      label: 'Forward Relocation Complete Acknowledge',
      interface: 'S10',
      protocol: 'GTPv2-C',
      phase: 'path_switch',
      description: 'Source MME acknowledges the completion notification, allowing both sides to finalize resource cleanup. After this exchange the source MME releases the indirect forwarding tunnels at the SGW.',
      details: [
        'Message: Forward Relocation Complete Acknowledge',
        'Cause: Request Accepted',
        'Indirect forwarding tunnel: to be released at SGW',
        'Source MME UE context: marked for deletion',
        'S10 tunnel: can be released after this message',
        'Source side cleanup: initiated upon receipt of ack'
      ],
      ref: 'TS 29.274',
      color: '#34d399'
    },
    {
      id: 'msg-16',
      step: 16,
      from: 'tmme',
      to: 'hss',
      label: 'Update-Location-Request',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'path_switch',
      description: 'Target MME updates the subscriber location in HSS, registering itself as the new serving MME. This ensures future MT calls and paging are routed to the correct MME.',
      details: [
        'Command: ULR (Update-Location-Request)',
        'IMSI: subscriber identifier',
        'Target MME identity: new serving MME address',
        'Serving-Network: MCC/MNC of target PLMN',
        'ULR-Flags: indicate E-UTRAN access and single registration',
        'HSS updates: MME registration for subscriber'
      ],
      ref: 'TS 29.272',
      color: '#f472b6'
    },
    {
      id: 'msg-17',
      step: 17,
      from: 'hss',
      to: 'tmme',
      label: 'Update-Location-Answer',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'completion',
      description: 'HSS confirms the location update and may provide updated subscription data to the target MME. The target MME is now fully registered as the serving MME for the subscriber.',
      details: [
        'Command: ULA (Update-Location-Answer)',
        'Result-Code: DIAMETER_SUCCESS (2001)',
        'Subscription-Data: provided if changed since last registration',
        'HSS: new MME registered for IMSI',
        'APN configurations: returned if subscription updated',
        'Previous MME: deregistered at HSS'
      ],
      ref: 'TS 29.272',
      color: '#f472b6'
    },
    {
      id: 'msg-18',
      step: 18,
      from: 'smme',
      to: 'senb',
      label: 'UE Context Release Command',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'completion',
      description: 'Source MME releases the UE S1 context at the source eNB after handover completion. This frees radio and signaling resources held at the source eNB for the handed-over UE.',
      details: [
        'Cause: S1 intra-system handover triggered',
        'Release source S1 context: radio resources freed',
        'MME-UE-S1AP-ID: UE identifier at source MME',
        'eNB-UE-S1AP-ID: source eNB UE identifier',
        'Source eNB: releases UE-associated logical S1-connection',
        'Indirect forwarding tunnels: deleted after this step'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-19',
      step: 19,
      from: 'senb',
      to: 'smme',
      label: 'UE Context Release Complete',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'completion',
      description: 'Source eNB confirms the UE context has been released. Source MME may now delete the indirect data forwarding tunnels and the handover procedure is fully complete.',
      details: [
        'Message: UE Context Release Complete',
        'Delete indirect forwarding tunnels: SGW cleanup triggered',
        'Source side fully cleaned up: all UE resources freed',
        'MME-UE-S1AP-ID: echoed from Release Command',
        'eNB-UE-S1AP-ID: source eNB UE identifier confirmed',
        'Handover procedure: complete end-to-end'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    }
  ]
};

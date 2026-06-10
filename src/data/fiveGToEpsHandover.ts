import { CallFlow } from '../types';

export const fiveGToEpsHandoverFlow: CallFlow = {
  id: '5g-to-eps-handover',
  name: '5GS to EPS Handover (N26 Interface)',
  description: 'Inter-system handover from 5G NR to LTE/EPS for a UE with an active 5G PDU session, using the N26 interface for context transfer from AMF to MME to maintain session continuity.',
  ref: 'TS 23.502 §4.11.1.2',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Dual-mode UE moving from 5G NR coverage to LTE coverage with an active PDU session.'
    },
    {
      id: 'sgnb',
      label: 'Source gNB',
      sublabel: '5G NR Source',
      color: '#60a5fa',
      bgColor: '#172554',
      description: '5G gNB detecting coverage gap and initiating handover required toward AMF.'
    },
    {
      id: 'amf',
      label: 'Source AMF',
      sublabel: '5G AMF',
      color: '#34d399',
      bgColor: '#052e16',
      description: '5G AMF transferring UE context to LTE MME via N26 for seamless session continuity.'
    },
    {
      id: 'mme',
      label: 'Target MME',
      sublabel: 'LTE MME',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'LTE MME receiving UE context via N26 and preparing LTE target cell.'
    },
    {
      id: 'tenb',
      label: 'Target eNB',
      sublabel: 'LTE Target',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'Target LTE eNB being prepared for the incoming 5G UE.'
    },
    {
      id: 'smf',
      label: 'SMF/PGW-C',
      sublabel: 'Session Mgmt',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'SMF co-located with PGW-C converting PDU session to EPS bearer after HO.'
    },
    {
      id: 'upf',
      label: 'UPF/PGW-U',
      sublabel: 'User Plane',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'UPF co-located with PGW-U switching path from 5G gNB to LTE eNB.'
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
      label: 'LTE Preparation',
      color: '#c7d2fe',
      bgColor: 'rgba(129,140,248,0.07)',
      startStep: 3,
      endStep: 8
    },
    {
      id: 'execution',
      label: 'HO Execution',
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
      endStep: 15
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'sgnb',
      label: 'Measurement Report (LTE B2 event)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'trigger',
      color: '#f59e0b',
      description: 'UE reports strong LTE signal falling into 5G coverage gap. B2 event: NR RSRP below threshold AND LTE RSRP above threshold.',
      details: [
        'Event B2: NR RSRP < threshold1 AND E-UTRA RSRP > threshold2',
        'Target LTE cell: EARFCN + PCI',
        'Measurements: RSRP/RSRQ per measured cell',
        'Trigger: inter-RAT handover decision at source gNB'
      ],
      ref: 'TS 38.331'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'sgnb',
      to: 'amf',
      label: 'HO Required (5GS→EPS)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'trigger',
      color: '#60a5fa',
      description: 'Source gNB signals HO Required with target LTE cell ID. AMF identifies this as an inter-RAT handover to EPS.',
      details: [
        'Handover Type: NRtoE-UTRA',
        'Target ID: TAI + ECGI (LTE)',
        'Source Container: gNB-to-eNB transparent info',
        'PDU Session list: sessions to be handed over'
      ],
      ref: 'TS 38.413'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'amf',
      to: 'mme',
      label: 'N26 Forward Relocation Request',
      interface: 'N26',
      protocol: 'GTPv2-C',
      phase: 'preparation',
      color: '#34d399',
      description: 'AMF sends the 5G UE context (MM context, PDU session info) to the target MME via N26 to avoid re-registration on the LTE side.',
      details: [
        'Identity: IMSI/SUPI',
        '5G MM Context: mapped to EPS security context',
        'PDU Session → EPS Bearer context mapping',
        'STN-SR: for SRVCC if applicable',
        'Purpose: avoid full re-registration in LTE'
      ],
      ref: 'TS 29.274 (N26)'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'mme',
      to: 'smf',
      label: 'Context Request (SGW TEID from PGW-C)',
      interface: 'N26',
      protocol: 'HTTP/2',
      phase: 'preparation',
      color: '#818cf8',
      description: 'MME contacts SMF/PGW-C to obtain the existing PDN connection context and SGW parameters for the LTE bearer setup.',
      details: [
        'Identity: IMSI',
        'APN: PDN connection identifier',
        'EPS Bearer ID: mapped from PDU Session ID',
        'PGW-C TEID for S5/S8',
        'Request type: existing context retrieval'
      ],
      ref: 'TS 23.502 §4.11.1.2'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'smf',
      to: 'mme',
      label: 'Context Response (EPS Bearer Context)',
      interface: 'N11',
      protocol: 'HTTP/2',
      phase: 'preparation',
      color: '#fb923c',
      description: 'SMF/PGW-C provides the EPS bearer context including GTP-U endpoints for MME to use in bearer setup with the SGW.',
      details: [
        'EPS Bearer ID: confirmed mapping',
        'PGW-U TEID: S5/S8 GTP-U endpoint',
        'QoS mapping: 5QI→QCI',
        'APN-AMBR: aggregate max bit rate',
        'PDN address: UE IP allocation'
      ],
      ref: 'TS 23.502'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'mme',
      to: 'tenb',
      label: 'HO Request (LTE)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'preparation',
      color: '#60a5fa',
      description: 'MME prepares the target LTE eNB with the UE security context and E-RAB parameters mapped from the 5G PDU session.',
      details: [
        'E-RAB setup list: QCI and QoS parameters',
        'Security context: mapped from 5G NR keys',
        'UE capabilities: LTE radio capabilities',
        'SGW TEID: for S1-U bearer setup'
      ],
      ref: 'TS 36.413'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'tenb',
      to: 'mme',
      label: 'HO Request Acknowledge',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'preparation',
      color: '#60a5fa',
      description: 'Target eNB confirms radio resource preparation and returns the LTE handover command for the UE.',
      details: [
        'Target-to-Source Container: LTE RRC Reconfiguration',
        'E-RAB admitted list: accepted bearers',
        'eNB TEID: S1-U endpoint for uplink',
        'Radio resources reserved for incoming UE'
      ],
      ref: 'TS 36.413'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'mme',
      to: 'amf',
      label: 'N26 Forward Relocation Response',
      interface: 'N26',
      protocol: 'GTPv2-C',
      phase: 'preparation',
      color: '#818cf8',
      description: 'Target MME returns the LTE handover command to the AMF for relay to the source gNB.',
      details: [
        'Target-to-Source Container: LTE radio config',
        'Handover preparation: complete',
        'MME TEID: for indirect forwarding',
        'Cause: Request Accepted'
      ],
      ref: 'TS 29.274'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'amf',
      to: 'sgnb',
      label: 'HO Command (5G→LTE)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'execution',
      color: '#60a5fa',
      description: 'AMF sends the HO Command to the source gNB embedding the LTE target radio configuration.',
      details: [
        'Target-to-Source Container: LTE RRC config',
        'Indirect forwarding tunnels: for data during HO',
        'E-RABs to release: 5G PDU sessions',
        'Handover Type: NRtoE-UTRA'
      ],
      ref: 'TS 38.413'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'sgnb',
      to: 'ue',
      label: 'RRC Reconfiguration (HO Command to LTE)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'execution',
      color: '#f59e0b',
      description: 'Source gNB delivers the inter-RAT handover command instructing the UE to connect to the target LTE cell.',
      details: [
        'mobilityControlInfo: LTE EARFCN + PCI',
        'Security key: NH/NCC mapped to LTE KeNB',
        'New C-RNTI: assigned on target LTE cell',
        'Timer T304 started on UE receipt'
      ],
      ref: 'TS 38.331'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'ue',
      to: 'tenb',
      label: 'LTE RACH + RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'LTE-RRC',
      phase: 'execution',
      color: '#f59e0b',
      description: 'UE camps on the target LTE cell, performs random access, and sends RRC Reconfiguration Complete to the LTE eNB.',
      details: [
        'RACH procedure completed on LTE cell',
        'RRC Connection Reconfiguration Complete sent',
        'UE now operating on LTE',
        'Timer T304 stopped on successful delivery'
      ],
      ref: 'TS 36.331'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'tenb',
      to: 'mme',
      label: 'HO Notify',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'path_switch',
      color: '#60a5fa',
      description: 'Target eNB notifies MME the UE has arrived on LTE.',
      details: [
        'Message: S1AP Handover Notify',
        'User Location Info: ECGI + TAI (LTE)',
        'UE now fully attached to LTE cell',
        'Triggers core path switch procedure'
      ],
      ref: 'TS 36.413'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'mme',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext (switch)',
      interface: 'N11',
      protocol: 'HTTP/2',
      phase: 'path_switch',
      color: '#818cf8',
      description: 'MME notifies SMF to switch the user plane path from the 5G gNB N3 tunnel to the LTE eNB S1-U GTP tunnel.',
      details: [
        'AN type change: 3GPP-5GNR → 3GPP-LTE',
        'New S1-U TEID: eNB GTP-U endpoint',
        'Release old N3 path: 5G gNB tunnel deactivated',
        'PDU Session ID: affected session identifier'
      ],
      ref: 'TS 23.502'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification (switch to LTE)',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'path_switch',
      color: '#2dd4bf',
      description: 'SMF/PGW-C instructs UPF/PGW-U to update the downlink forwarding to the LTE eNB GTP tunnel.',
      details: [
        'Message: PFCP Session Modification Request',
        'Update FAR: destination = eNB S1-U TEID',
        'Old 5G N3 path: deactivated',
        'End Marker: sent on old gNB path',
        'Ref: TS 29.244 PFCP'
      ],
      ref: 'TS 29.244'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'amf',
      to: 'sgnb',
      label: 'UE Context Release Command',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'path_switch',
      color: '#60a5fa',
      description: 'AMF releases the 5G UE context and N2 connection after the path has been switched to LTE.',
      details: [
        'Cause: Successful Handover',
        '5G resources released: N2 and N3 connections',
        'UE now fully on LTE',
        'Source gNB releases UE radio context'
      ],
      ref: 'TS 38.413'
    }
  ]
};

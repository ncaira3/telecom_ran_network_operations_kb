import { CallFlow } from '../types';

export const epsTo5gHandoverFlow: CallFlow = {
  id: 'eps-to-5g-handover',
  name: 'EPS to 5GS Handover (N26 Interface)',
  description: 'Inter-system handover from LTE/EPS to 5GS for a UE with an active EPS bearer, using the N26 interface for context transfer between MME and AMF to ensure session continuity.',
  ref: 'TS 23.502 §4.11.1.3',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'Dual-mode UE moving from LTE coverage to 5G NR coverage with an active EPS session.'
    },
    {
      id: 'senb',
      label: 'Source eNB',
      sublabel: 'LTE Source (E-UTRAN)',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'LTE eNB currently serving the UE; initiates HO Required after UE measurement reports.'
    },
    {
      id: 'mme',
      label: 'MME',
      sublabel: 'LTE Core (EPC)',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'LTE MME that initiates the forward relocation procedure toward the target 5G AMF.'
    },
    {
      id: 'tamf',
      label: 'Target AMF',
      sublabel: '5G Core AMF',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: '5G AMF receiving the UE context via N26 and preparing the 5G target cell for handover.'
    },
    {
      id: 'tgnb',
      label: 'Target gNB',
      sublabel: '5G NR Target',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: '5G gNB preparing radio resources for the incoming UE from LTE.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: '5G SMF (PGW-C)',
      color: '#fb923c',
      bgColor: '#431407',
      description: '5G SMF co-located with PGW-C; creates the 5G PDU session context from the EPS bearer context.'
    },
    {
      id: 'upf',
      label: 'UPF',
      sublabel: '5G UPF (PGW-U)',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: '5G UPF co-located with PGW-U; switches user plane path from LTE eNB to 5G gNB.'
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
      label: '5G Preparation',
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
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 16,
      endStep: 17
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'senb',
      label: 'Measurement Report (5G NR threshold)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'trigger',
      description: 'UE reports strong 5G NR signal in the measurement report. The eNB detects that inter-RAT handover to 5GS is appropriate.',
      details: [
        'Event: B2 — LTE signal below threshold AND 5G NR above threshold',
        'Target cell: NR ARFCN + PCI',
        'Measurements: RSRP/RSRQ per measured cell',
        'Trigger: inter-RAT handover decision at source eNB',
        'Standard: 3GPP TS 36.331 MeasurementReport'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'senb',
      to: 'mme',
      label: 'HO Required (inter-RAT to 5GS)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'trigger',
      description: 'Source eNB signals to MME that inter-RAT handover to 5GS is required, providing the target 5G cell ID and source bearer context.',
      details: [
        'Target ID: NR Cell Global ID',
        'Source-to-Target Transparent Container',
        'EPS Bearer context included',
        'Handover Type: LTEtoNR',
        'Cause: Radio Network / handover desirable'
      ],
      ref: 'TS 36.413 (S1AP)',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'mme',
      to: 'tamf',
      label: 'N26 Forward Relocation Request',
      interface: 'N26',
      protocol: 'GTPv2-C',
      phase: 'preparation',
      description: 'MME sends the UE MM and bearer context to the target 5G AMF via the N26 interface. This allows AMF to create the 5G UE context without full re-registration.',
      details: [
        'Identity: IMSI/SUPI',
        'UE MM Context: EPS security context',
        'EPS Bearer contexts: EBI, QoS, SGW TEID',
        'UE network capabilities',
        'PDN Connection info',
        'Purpose: context transfer to avoid full re-registration'
      ],
      ref: 'TS 29.274 (N26)',
      color: '#818cf8'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'tamf',
      to: 'smf',
      label: 'Nsmf_PDUSession_CreateSMContext Req (from EPS)',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'preparation',
      description: 'Target AMF contacts the SMF (which is co-located with PGW-C) to create a 5G PDU Session context mapped from the EPS bearer context transferred via N26.',
      details: [
        'Identity: SUPI',
        'PDU Session ID: mapped from EBI',
        'S-NSSAI + DNN: mapped from APN',
        'EPS bearer QoS mapped to 5G QoS',
        'PGW-C TEID included',
        'Request type: EPS to 5GS handover context creation'
      ],
      ref: 'TS 23.502 §4.11.1.3',
      color: '#fb923c'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'smf',
      to: 'tamf',
      label: 'Nsmf_PDUSession_CreateSMContext Resp',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'preparation',
      description: 'SMF/PGW-C confirms the PDU Session context creation and provides N2 SM info for the target gNB resource setup.',
      details: [
        'PDU Session ID confirmed',
        'N2 SM Info: QoS flow list and 5QI mappings',
        'CN Tunnel Info: UPF/PGW-U TEID',
        'Session context created successfully',
        'HTTP status: 201 Created'
      ],
      ref: 'TS 23.502',
      color: '#fb923c'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'tamf',
      to: 'tgnb',
      label: 'Handover Request',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'preparation',
      description: 'Target AMF sends NGAP Handover Request to the target gNB with all resources needed to prepare 5G radio access for the incoming UE.',
      details: [
        'UE Security Capabilities',
        'Source-to-Target Transparent Container',
        'PDU Session Resource Setup List',
        'Security context: mapped from EPS',
        'QoS flows included',
        'Ref: TS 38.413 §8.4.1'
      ],
      ref: 'TS 38.413 §8.4.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'tgnb',
      to: 'tamf',
      label: 'Handover Request Acknowledge',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'preparation',
      description: 'Target gNB confirms resource preparation and provides the Target-to-Source Transparent Container with 5G radio configuration for the UE.',
      details: [
        'Target-to-Source Transparent Container: NR RRC Reconfiguration',
        'Admitted PDU Session Resource list',
        'RAN TEID for DL data',
        'Radio resources reserved for incoming UE',
        'Ref: TS 38.413 §8.4.1'
      ],
      ref: 'TS 38.413 §8.4.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'tamf',
      to: 'mme',
      label: 'N26 Forward Relocation Response',
      interface: 'N26',
      protocol: 'GTPv2-C',
      phase: 'preparation',
      description: 'Target AMF confirms 5G target preparation and returns the handover command to be relayed to the source eNB via MME.',
      details: [
        'Target-to-Source Transparent Container: NR RRC config',
        'Tunnel Endpoint for indirect forwarding',
        '5GS handover preparation complete',
        'Cause: Request Accepted',
        'Ref: TS 29.274 (N26)'
      ],
      ref: 'TS 29.274 (N26)',
      color: '#818cf8'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'mme',
      to: 'senb',
      label: 'HO Command (LTE → 5G)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'execution',
      description: 'MME sends the Handover Command to the source eNB with the 5G radio configuration embedded in the Target-to-Source container.',
      details: [
        'Target-to-Source Transparent Container: NR configuration',
        'Indirect Forwarding Tunnel Info',
        'E-RABs to be switched',
        'Triggers eNB to deliver RRC HO command to UE',
        'Ref: TS 36.413'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'senb',
      to: 'ue',
      label: 'RRC Connection Reconfiguration (HO Command to NR)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'execution',
      description: 'Source eNB delivers the inter-RAT handover command to the UE, instructing it to connect to the target 5G NR cell.',
      details: [
        'mobilityControlInfoNR included',
        'Target NR cell parameters: ARFCN + PCI',
        'New security keys: NH/NCC',
        'NR RRC Reconfiguration embedded',
        'Timer T304 started on UE receipt',
        'Ref: TS 36.331 (inter-RAT HO)'
      ],
      ref: 'TS 36.331 (inter-RAT HO)',
      color: '#f59e0b'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'ue',
      to: 'tgnb',
      label: 'RRC Reconfiguration Complete (on 5G NR)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'execution',
      description: 'UE successfully connects to the target 5G NR cell and sends RRC Reconfiguration Complete. The UE is now operating in 5G NR.',
      details: [
        'UE now on NR — LTE connection dropped',
        'NR security context active',
        'User plane temporarily via indirect forwarding',
        'Timer T304 stopped on successful delivery',
        'Ref: TS 38.331'
      ],
      ref: 'TS 38.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'tgnb',
      to: 'tamf',
      label: 'Handover Notify',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'path_switch',
      description: 'Target gNB notifies the target AMF that the UE has arrived and is now connected to the 5G cell.',
      details: [
        'UE NGAP IDs',
        'User Location Info: 5G NR cell',
        'Handover Type: LTEtoNR',
        'Notification triggers core path switch',
        'Ref: TS 38.413'
      ],
      ref: 'TS 38.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'tamf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext Req (path switch)',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'path_switch',
      description: 'Target AMF instructs SMF/PGW-C to switch the user plane path from the LTE SGW to the 5G gNB via UPF/PGW-U.',
      details: [
        'AN Type change: 3GPP-LTE → 3GPP-5GNR',
        'New RAN tunnel info: gNB TEID',
        'Release old EPS bearer path',
        'PDU Session ID: affected session',
        'Ref: TS 23.502'
      ],
      ref: 'TS 23.502',
      color: '#fb923c'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'smf',
      to: 'upf',
      label: 'N4 Session Modification (switch to NR path)',
      interface: 'N4',
      protocol: 'PFCP',
      phase: 'path_switch',
      description: 'SMF instructs UPF/PGW-U to update the downlink forwarding path from the old SGW GTP tunnel to the new gNB GTP tunnel.',
      details: [
        'Message: PFCP Session Modification Request',
        'Update FAR: new destination = target gNB N3 TEID',
        'Delete old SGW path',
        'End Marker sent on old path',
        'Ref: TS 29.244'
      ],
      ref: 'TS 29.244',
      color: '#2dd4bf'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'smf',
      to: 'tamf',
      label: 'Nsmf_PDUSession_UpdateSMContext Resp',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'path_switch',
      description: 'SMF confirms the user plane path has been successfully switched to 5G NR. Data is now flowing directly gNB to UPF.',
      details: [
        'Path switch confirmed',
        'Old EPS bearer path deactivated',
        '5G QoS active',
        'HTTP status: 200 OK',
        'Ref: TS 23.502'
      ],
      ref: 'TS 23.502',
      color: '#fb923c'
    },
    {
      id: 'msg-16',
      step: 16,
      from: 'tamf',
      to: 'mme',
      label: 'N26 UE Context Release Request',
      interface: 'N26',
      protocol: 'GTPv2-C',
      phase: 'completion',
      description: 'Target AMF requests the MME to release the LTE UE context since the UE has successfully moved to 5GS.',
      details: [
        'Identity: IMSI/SUPI',
        'Release LTE MM context',
        'Release EPS bearers',
        'Handover complete',
        'Ref: TS 29.274 (N26)'
      ],
      ref: 'TS 29.274 (N26)',
      color: '#818cf8'
    },
    {
      id: 'msg-17',
      step: 17,
      from: 'tamf',
      to: 'ue',
      label: 'Registration Accept (5GS)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'completion',
      description: 'Target AMF sends a 5G Registration Accept to finalize the UE registration in the 5G system. The UE is now fully registered in 5GS.',
      details: [
        '5G-GUTI assigned',
        'Allowed NSSAI',
        'Registration Area: 5GS TAI list',
        'PDU Session established in 5GS',
        'UE state: RM-REGISTERED 5GS',
        'Ref: TS 24.501'
      ],
      ref: 'TS 24.501',
      color: '#34d399'
    }
  ]
};

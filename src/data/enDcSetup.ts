import { CallFlow } from '../types';

export const enDcSetupFlow: CallFlow = {
  id: 'en-dc-setup',
  name: 'EN-DC Setup (LTE+NR Non-Standalone)',
  description: 'Dual connectivity where LTE eNB (Master Node) adds an NR gNB (Secondary Node) to provide NR throughput while LTE maintains control plane. UE gets simultaneous LTE+NR connectivity (NSA Option 3x).',
  ref: 'TS 37.340 §10.2.1, TS 36.331 §5.7.4',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'EN-DC capable',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE supporting EN-DC (E-UTRA-NR Dual Connectivity) with both LTE and NR radio capabilities.'
    },
    {
      id: 'menb',
      label: 'MeNB',
      sublabel: 'Master eNB (LTE)',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'LTE Master eNB maintaining control plane and initiating SgNB addition.'
    },
    {
      id: 'sgnb',
      label: 'SgNB',
      sublabel: 'Secondary gNB (NR)',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'NR Secondary gNB providing additional throughput via NR radio interface.'
    },
    {
      id: 'mme',
      label: 'MME',
      sublabel: 'EPC Core',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'MME notified of E-RAB modification when DRBs split between MeNB and SgNB.'
    }
  ],
  phases: [
    {
      id: 'measurement',
      label: 'NR Measurement',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'sgnb_add',
      label: 'SgNB Addition',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 3,
      endStep: 6
    },
    {
      id: 'config',
      label: 'RRC Reconfiguration',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 7,
      endStep: 9
    },
    {
      id: 'active',
      label: 'NR Active',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 10,
      endStep: 11
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'ue',
      to: 'menb',
      label: 'Measurement Report (NR B1/A2 event)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'measurement',
      color: '#f59e0b',
      description: 'UE reports a strong NR cell measurement using event B1 (NR above threshold) while on LTE. MeNB decides to add an NR SgNB. The report includes NR ARFCN, PCI, and RSRP/RSRQ values that crossed the configured B1 threshold.',
      details: [
        'MeasurementReport: measId B1',
        'NR target cell: NR-ARFCN + PCI',
        'RSRP/RSRQ measurements',
        'Threshold exceeded: B1-ThresholdNR'
      ],
      ref: 'TS 36.331'
    },
    {
      id: 'm2',
      step: 2,
      from: 'menb',
      to: 'menb',
      label: 'SgNB selection decision',
      interface: 'Xn',
      protocol: 'Internal',
      phase: 'measurement',
      color: '#60a5fa',
      description: 'MeNB selects the NR SgNB based on the measurement report, load, and X2/Xn connectivity. The MeNB decides which E-RABs to offload to NR and which bearers remain anchored on LTE. Bearer split strategy is determined at this step.',
      details: [
        'SgNB selection based on RSRP',
        'Load balancing consideration',
        'E-RABs to split: data bearers (DRB1, DRB2) offloaded to NR',
        'Control plane (SRB) remains on LTE'
      ],
      ref: 'TS 37.340'
    },
    {
      id: 'm3',
      step: 3,
      from: 'menb',
      to: 'sgnb',
      label: 'SgNB Addition Request',
      interface: 'Xn',
      protocol: 'X2AP/XnAP',
      phase: 'sgnb_add',
      color: '#94a3b8',
      description: 'MeNB sends SgNB Addition Request with E-RAB context and requested SCG (Secondary Cell Group) configuration. The message carries UE NR capabilities, the E-RABs to offload, and the S-KgNB security root derived from the current KeNB.',
      details: [
        'SgNB Addition Request',
        'E-RAB parameters for NR offload',
        'UE capabilities (NR bands)',
        'Requested SCG configuration: NR cells + bearers',
        'Security info: S-KgNB derived from KeNB'
      ],
      ref: 'TS 36.423 (X2AP)'
    },
    {
      id: 'm4',
      step: 4,
      from: 'sgnb',
      to: 'sgnb',
      label: 'NR resource allocation + S-KgNB derive',
      interface: 'Xn',
      protocol: 'Internal',
      phase: 'sgnb_add',
      color: '#34d399',
      description: 'SgNB allocates NR radio resources, derives security keys from S-KgNB, and prepares the SCG bearer configuration. NR DRB parameters including PDCP, RLC, and MAC are configured for the split bearer setup.',
      details: [
        'S-KgNB derived from KeNB + counter',
        'NR DRB configuration prepared',
        'SCG bearer: UE->NR gNB->S1-U/S-GW',
        'SgNB TEID allocated'
      ],
      ref: 'TS 33.401'
    },
    {
      id: 'm5',
      step: 5,
      from: 'sgnb',
      to: 'menb',
      label: 'SgNB Addition Request Acknowledge',
      interface: 'Xn',
      protocol: 'X2AP/XnAP',
      phase: 'sgnb_add',
      color: '#94a3b8',
      description: 'SgNB acknowledges and returns the SCG RRC configuration for the UE and SgNB DL transport address. The encoded NR configuration is passed transparently to the UE inside the subsequent RRC Reconfiguration message.',
      details: [
        'SgNB Addition Ack',
        'SCG-Config: NR cell configuration (SSB, ARFCN, BWP, PDCP, RLC)',
        'SgNB TEID for split bearer',
        'NR secondary cell list'
      ],
      ref: 'TS 36.423'
    },
    {
      id: 'm6',
      step: 6,
      from: 'menb',
      to: 'mme',
      label: 'E-RAB Modification Indication',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'sgnb_add',
      color: '#60a5fa',
      description: 'MeNB notifies MME of the bearer split, updating the E-RAB to use the SgNB data path for NR offloaded bearers. The MME coordinates with the SGW to update the downlink GTP-U path to the SgNB transport address.',
      details: [
        'E-RAB Modification Indication',
        'Bearer to be offloaded to SgNB',
        'New DL GTP-TEID (SgNB S1-U address)',
        'MME updates SGW accordingly'
      ],
      ref: 'TS 36.413'
    },
    {
      id: 'm7',
      step: 7,
      from: 'menb',
      to: 'ue',
      label: 'RRC Connection Reconfiguration (add NR SCG)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'config',
      color: '#f59e0b',
      description: 'MeNB sends RRC Reconfiguration containing the full NR SCG configuration from the SgNB for the UE to activate NR. The message includes all NR cell, bearer, and security parameters required for the UE to camp on the secondary NR cell group.',
      details: [
        'RRCConnectionReconfiguration',
        'NR-Config: SCG cell config (NR-ARFCN, PCI, SSB, BWP)',
        'drb-ToAddModList: NR DRBs',
        'SecurityConfig: S-KgNB counter',
        'measurementConfig for NR'
      ],
      ref: 'TS 36.331'
    },
    {
      id: 'm8',
      step: 8,
      from: 'ue',
      to: 'menb',
      label: 'RRC Connection Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'config',
      color: '#f59e0b',
      description: 'UE confirms successful NR SCG configuration. UE now has simultaneous LTE+NR connectivity. Both LTE and NR radio stacks are active and the UE is ready to exchange data on NR bearers.',
      details: [
        'RRCConnectionReconfigurationComplete',
        'NR config applied',
        'UE radio: LTE anchor + NR secondary',
        'User data can now flow on NR'
      ],
      ref: 'TS 36.331'
    },
    {
      id: 'm9',
      step: 9,
      from: 'menb',
      to: 'sgnb',
      label: 'SgNB Reconfiguration Complete',
      interface: 'Xn',
      protocol: 'X2AP/XnAP',
      phase: 'config',
      color: '#94a3b8',
      description: 'MeNB informs SgNB that the UE has successfully configured the NR interface. Upon receiving this message, the SgNB activates NR scheduling and begins allocating NR radio resources for the UE.',
      details: [
        'SgNB Reconfiguration Complete',
        'UE successfully applied SCG config',
        'SgNB activates NR scheduling'
      ],
      ref: 'TS 36.423'
    },
    {
      id: 'm10',
      step: 10,
      from: 'ue',
      to: 'sgnb',
      label: 'NR RACH + uplink activation',
      interface: 'Uu',
      protocol: 'NR/PRACH',
      phase: 'active',
      color: '#f59e0b',
      description: 'UE performs RACH on the NR primary cell (PCell of SCG) to synchronize with the SgNB and activate uplink. The 4-step RACH establishes uplink timing and assigns the UE an NR Temporary C-RNTI on the secondary cell group.',
      details: [
        'NR 4-step RACH on SCG PCell',
        'UL sync established with SgNB',
        'NR Temporary C-RNTI assigned'
      ],
      ref: 'TS 38.321'
    },
    {
      id: 'm11',
      step: 11,
      from: 'ue',
      to: 'sgnb',
      label: 'NR data transfer (SCG bearer)',
      interface: 'Uu',
      protocol: 'NR-PDSCH',
      phase: 'active',
      color: '#f59e0b',
      description: 'UE and SgNB exchange high-throughput NR data on the SCG bearer while control plane (SRB/NAS) remains on LTE. The split bearer architecture allows PDCP to distribute packets across both LTE and NR links simultaneously.',
      details: [
        'NR DRB active: high throughput UL/DL',
        'LTE SRB: control plane maintained',
        'Split bearer: PDCP on MeNB split to LTE+NR',
        'Simultaneous LTE+NR connectivity active'
      ],
      ref: 'TS 37.340'
    }
  ]
};

import { CallFlow } from '../types';

export const nrBeamManagementFlow: CallFlow = {
  id: 'nr-beam-management',
  name: 'NR Beam Management and Beam Failure Recovery',
  description: 'NR gNB and UE perform beam management including beam sweeping, CSI-RS based beam refinement, and beam failure recovery when the serving beam quality drops below threshold.',
  ref: 'TS 38.321 §5.17, TS 38.331 §5.17',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'Beam Tracking',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE tracking beam quality, reporting beam measurements, and initiating beam failure recovery.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: 'Beamforming',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'gNB transmitting SSB/CSI-RS beams, updating beam config, and recovering from beam failure.'
    }
  ],
  phases: [
    {
      id: 'sweep',
      label: 'Initial Beam Sweep',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'refinement',
      label: 'Beam Refinement',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 4,
      endStep: 6
    },
    {
      id: 'failure',
      label: 'Beam Failure',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 7,
      endStep: 9
    },
    {
      id: 'recovery',
      label: 'Recovery',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 10,
      endStep: 11
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'gnb',
      to: 'ue',
      label: 'SSB Beam Sweep (Tx beam rotation)',
      interface: 'Uu',
      protocol: 'PDSCH',
      phase: 'sweep',
      color: '#60a5fa',
      description: 'gNB periodically transmits SSBs (Synchronization Signal Blocks) in multiple spatial directions using different Tx beams. UE measures RSRP for each SSB beam. Each SSB contains PSS, SSS, and PBCH with an embedded beam index for identification.',
      details: [
        'SSB period: 5/10/20/40/80/160ms',
        'Up to 64 SSB beams per sweep (mmWave)',
        'Each SSB: PSS+SSS+PBCH with beam index',
        'UE measures RSRP per SSB-index'
      ],
      ref: 'TS 38.331'
    },
    {
      id: 'm2',
      step: 2,
      from: 'ue',
      to: 'gnb',
      label: 'L1-RSRP Report (beam index + RSRP)',
      interface: 'Uu',
      protocol: 'PUCCH/PUSCH',
      phase: 'sweep',
      color: '#f59e0b',
      description: 'UE reports Layer 1 RSRP measurements per SSB beam index to gNB, enabling the gNB to select the best Tx beam for the UE. Multiple top-K beams may be reported to allow the gNB to make an informed beam selection decision.',
      details: [
        'L1-RSRP report: SSB-Index + RSRP value',
        'Multi-beam RSRP: top-K beams reported',
        'CRI (CSI-RS Resource Indicator) for CSI-RS based beams'
      ],
      ref: 'TS 38.214'
    },
    {
      id: 'm3',
      step: 3,
      from: 'gnb',
      to: 'ue',
      label: 'TCI State Activation (best Tx beam)',
      interface: 'Uu',
      protocol: 'PDSCH',
      phase: 'sweep',
      color: '#60a5fa',
      description: 'gNB activates the Transmission Configuration Indicator (TCI) state corresponding to the best beam, configuring PDCCH and PDSCH to use that beam direction. The UE configures its corresponding Rx beam to align with the activated TCI state.',
      details: [
        'MAC CE: TCI State Activation',
        'TCI state maps to: SSB or CSI-RS resource (beam index)',
        'PDCCH and PDSCH now use best Tx beam',
        'UE configures corresponding Rx beam'
      ],
      ref: 'TS 38.321 §5.2'
    },
    {
      id: 'm4',
      step: 4,
      from: 'gnb',
      to: 'ue',
      label: 'CSI-RS for beam refinement (dense beams)',
      interface: 'Uu',
      protocol: 'PDSCH',
      phase: 'refinement',
      color: '#60a5fa',
      description: 'gNB transmits CSI-RS (Channel State Information Reference Signals) in a finer set of beams around the SSB-selected direction for beam refinement. The higher beam density allows the UE to identify a more precise spatial filter than what the coarse SSB sweep provided.',
      details: [
        'CSI-RS resources: multiple beams around SSB candidate',
        'Higher density than SSB sweeping',
        'Periodic or aperiodic CSI-RS for beam tracking'
      ],
      ref: 'TS 38.211'
    },
    {
      id: 'm5',
      step: 5,
      from: 'ue',
      to: 'gnb',
      label: 'CSI-RS L1-RSRP feedback (CRI report)',
      interface: 'Uu',
      protocol: 'PUSCH',
      phase: 'refinement',
      color: '#f59e0b',
      description: 'UE reports CSI-RS Resource Indicator (CRI) with L1-RSRP, allowing finer beam selection than SSB-level. This feedback enables the gNB to narrow down the beam direction to a more precise spatial filter for improved link quality.',
      details: [
        'CRI-RSRP: per CSI-RS resource beam measurement',
        'Enables narrow beam tracking',
        'Periodic CSI report on PUCCH or aperiodic on PUSCH'
      ],
      ref: 'TS 38.214'
    },
    {
      id: 'm6',
      step: 6,
      from: 'gnb',
      to: 'ue',
      label: 'Updated TCI State (refined beam)',
      interface: 'Uu',
      protocol: 'PDSCH',
      phase: 'refinement',
      color: '#60a5fa',
      description: 'gNB updates the active TCI state to the refined beam identified from CSI-RS feedback. The new TCI state reflects a finer beam direction with higher RSRP, completing the beam refinement procedure and applying the optimal spatial filter.',
      details: [
        'RRC: TCI-StateConfig or MAC CE update',
        'Finer beam selected: higher RSRP',
        'Beam trained: optimal spatial filter applied'
      ],
      ref: 'TS 38.331'
    },
    {
      id: 'm7',
      step: 7,
      from: 'ue',
      to: 'ue',
      label: 'Beam Failure Detection (Q_out on serving beam)',
      interface: 'Uu',
      protocol: 'Internal',
      phase: 'failure',
      color: '#f59e0b',
      description: 'UE physical layer detects that the serving beam quality has dropped below the beam failure detection threshold (beam failure instance). The UE increments a beam failure counter and declares beam failure once the counter reaches the configured maximum.',
      details: [
        'BFD RS: SSB or CSI-RS for beam failure detection',
        'Threshold: beamFailureInstanceMaxCount consecutive Q_out indications',
        'UE: starts beam failure counter',
        'If counter reaches max: Beam Failure declared'
      ],
      ref: 'TS 38.321 §5.17.1'
    },
    {
      id: 'm8',
      step: 8,
      from: 'ue',
      to: 'ue',
      label: 'Select candidate beam for recovery',
      interface: 'Uu',
      protocol: 'Internal',
      phase: 'failure',
      color: '#f59e0b',
      description: 'UE evaluates candidate beams (from pre-configured PRACH occasions linked to beam directions) and identifies a beam with L1-RSRP above the recovery threshold. The selected candidate beam will be used to transmit the beam failure recovery request.',
      details: [
        'Candidate beams: SSBs or CSI-RS resources',
        'L1-RSRP threshold: beamFailureRecoveryConfig-r16',
        'Best candidate beam identified',
        'PRACH resource associated with that beam selected'
      ],
      ref: 'TS 38.321 §5.17.1'
    },
    {
      id: 'm9',
      step: 9,
      from: 'ue',
      to: 'gnb',
      label: 'Beam Failure Recovery Request (PRACH on candidate beam)',
      interface: 'Uu',
      protocol: 'PRACH',
      phase: 'failure',
      color: '#f59e0b',
      description: 'UE transmits PRACH preamble on the PRACH occasion linked to the identified candidate beam to request beam failure recovery from gNB. The gNB detects this PRACH on the candidate beam Rx direction and identifies that a beam change is needed.',
      details: [
        'PRACH occasion linked to candidate beam direction',
        'gNB: detects PRACH on candidate beam Rx direction',
        'gNB: identifies beam change needed',
        'Contention-based or contention-free RA depending on config'
      ],
      ref: 'TS 38.321 §5.17.1'
    },
    {
      id: 'm10',
      step: 10,
      from: 'gnb',
      to: 'ue',
      label: 'Recovery Response: new TCI + PRACH RAR',
      interface: 'Uu',
      protocol: 'PDCCH/PDSCH',
      phase: 'recovery',
      color: '#60a5fa',
      description: 'gNB responds on PDCCH monitored by the UE on the candidate beam (using G-RNTI for BFRQ), confirming beam recovery with a new active TCI state. The UE activates the new beam Rx/Tx configuration upon receiving this response.',
      details: [
        'gNB responds on monitored PDCCH set',
        'New TCI State: candidate beam activated',
        'Contention resolution (if contention-based)',
        'UE activates new beam Rx/Tx configuration'
      ],
      ref: 'TS 38.331 §5.17.1'
    },
    {
      id: 'm11',
      step: 11,
      from: 'ue',
      to: 'gnb',
      label: 'Beam Recovery Complete (RRC Reconfiguration Complete)',
      interface: 'Uu',
      protocol: 'PUSCH',
      phase: 'recovery',
      color: '#f59e0b',
      description: 'UE confirms the new beam configuration. Link is restored using the recovered beam. Data transmission resumes on the new beam direction.',
      details: [
        'Beam failure recovery complete',
        'New serving beam: candidate beam confirmed',
        'Link quality restored: L1-RSRP above threshold',
        'Data transmission resumes on new beam'
      ],
      ref: 'TS 38.331'
    }
  ]
};

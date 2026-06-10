export type RFCategory = 'signal-quality' | 'coverage' | 'interference' | 'antenna' | 'capacity' | 'planning' | 'advanced';

export interface RFConcept {
  id: string;
  name: string;
  shortName?: string;
  emoji: string;
  category: RFCategory;
  plainEnglish: string;
  analogy: string;
  formula?: string;
  typicalValues: string;
  unit?: string;
  whyItMatters: string;
  gotchas: string[];
  relatedConcepts: string[];
}

export const RF_CONCEPTS: RFConcept[] = [
  // ── SIGNAL QUALITY ──────────────────────────────────────────────────────────
  {
    id: 'rsrp',
    name: 'RSRP — Reference Signal Received Power',
    shortName: 'RSRP',
    emoji: '📶',
    category: 'signal-quality',
    plainEnglish:
      'RSRP is the received power level of the LTE/NR reference signal, measured in dBm. It tells you how strong the signal from the serving cell is at the UE\'s location. RSRP is the primary indicator of network coverage.',
    analogy:
      'Like Wi-Fi signal bars on your laptop — but measured precisely in dBm instead of bars. -70 dBm is excellent, -100 dBm is weak, -120 dBm is barely there.',
    formula: 'RSRP (dBm) = received power of one resource element carrying reference signal',
    typicalValues:
      'Excellent: > -80 dBm | Good: -80 to -90 dBm | Acceptable: -90 to -100 dBm | Poor: -100 to -110 dBm | Very Poor: < -110 dBm',
    unit: 'dBm',
    whyItMatters:
      'Below -110 dBm the UE risks dropped calls and failed connections. RSRP drives handover decisions and cell reselection.',
    gotchas: [
      'RSRP alone does not tell you call quality — a strong RSRP with heavy interference still gives poor user experience',
      'RSRP decreases by ~20 dB per decade of distance in free space',
      'Indoor RSRP is typically 10-25 dB lower than outdoor at the same location',
    ],
    relatedConcepts: ['rsrq', 'sinr', 'rssi', 'cqi', 'path-loss'],
  },
  {
    id: 'rsrq',
    name: 'RSRQ — Reference Signal Received Quality',
    shortName: 'RSRQ',
    emoji: '🎯',
    category: 'signal-quality',
    plainEnglish:
      'RSRQ combines RSRP with interference into a single quality metric. While RSRP tells you how strong your signal is, RSRQ tells you how good it is relative to all the interference around it.',
    analogy:
      'RSRP = how loud someone is talking to you. RSRQ = how clearly you can hear them above the background noise. A loud bar with lots of ambient noise has high RSRP but low RSRQ.',
    formula: 'RSRQ (dB) = N × RSRP / (LTE bandwidth RSSI), where N = number of resource blocks',
    typicalValues:
      'Excellent: > -10 dB | Good: -10 to -15 dB | Acceptable: -15 to -20 dB | Poor: < -20 dB',
    unit: 'dB',
    whyItMatters:
      'Used as secondary handover trigger — prevents handovers to a cell with high RSRP but heavy interference. A cell with -85 dBm RSRP and heavy load can be worse than a -95 dBm lightly loaded cell.',
    gotchas: [
      'RSRQ degrades on a loaded cell even if the physical RF is fine — scheduler load is part of the equation',
      'RSRQ thresholds for A5 events need careful tuning per network',
      'RSRQ in NR (SS-RSRQ) is computed differently from LTE RSRQ',
    ],
    relatedConcepts: ['rsrp', 'sinr', 'rssi', 'interference-types'],
  },
  {
    id: 'sinr',
    name: 'SINR — Signal to Interference + Noise Ratio',
    shortName: 'SINR',
    emoji: '📊',
    category: 'signal-quality',
    plainEnglish:
      'SINR measures the ratio of useful signal power to total interference plus noise. It is the single most important indicator of radio link quality — it directly determines which modulation scheme can be used and thus the achievable data rate.',
    analogy:
      'SINR is like the signal-to-noise ratio in audio recording. High SINR = clean recording, low noise floor. Low SINR = lots of static making speech hard to understand. In radio, low SINR forces you to use simpler, slower modulation (QPSK instead of 256QAM).',
    formula: 'SINR = S / (I + N) expressed in dB, where S = signal power, I = interference power, N = noise power',
    typicalValues:
      '> 30 dB: 256QAM (excellent) | 20-30 dB: 64QAM | 10-20 dB: 16QAM | 0-10 dB: QPSK | < 0 dB: marginal connection',
    unit: 'dB',
    whyItMatters:
      'SINR directly maps to throughput via CQI. Every 3 dB SINR improvement can double throughput. SINR is the primary target of RF optimisation — tilt, power, and frequency adjustments all aim to improve SINR.',
    gotchas: [
      'DL SINR is estimated by the UE from reference signals; UL SINR is measured at the gNB — they can be very different',
      'SINR is affected by interference from neighbour cells (pilot pollution)',
      'SINR varies rapidly with UE movement and multipath fading — point measurements are not representative',
      'NR uses SS-SINR (synchronisation signal) and CSI-SINR (channel state information) — they serve different purposes',
    ],
    relatedConcepts: ['rsrp', 'rsrq', 'cqi', 'mcs', 'interference-types', 'mimo'],
  },
  {
    id: 'rssi',
    name: 'RSSI — Received Signal Strength Indicator',
    shortName: 'RSSI',
    emoji: '📡',
    category: 'signal-quality',
    plainEnglish:
      'RSSI is the total received power on the channel — the signal from the serving cell PLUS all interference from other cells PLUS thermal noise. Unlike RSRP which isolates just the wanted signal, RSSI captures everything arriving on the channel.',
    analogy:
      'RSSI is the total volume in a room — all voices combined. RSRP is just the volume of the specific person talking to you. A crowded party has high RSSI but poor intelligibility (low RSRQ).',
    formula: 'RSSI = RSRP + interference power + noise (summed in linear domain, not dB)',
    typicalValues:
      'Typical LTE: -70 to -90 dBm depending on bandwidth and interference level. High RSSI with low RSRP = heavy interference environment.',
    unit: 'dBm',
    whyItMatters:
      'RSSI is used in RSRQ calculation and to infer interference loading. A cell with high RSSI and moderate RSRP is interference-limited — a candidate for ICIC or tilt adjustment.',
    gotchas: [
      'RSSI is measured over the full channel bandwidth — it scales with bandwidth unlike RSRP',
      'High RSSI is not necessarily good — it can indicate heavy interference from neighbour cells',
      'RSSI is a legacy 2G/3G metric repurposed for LTE; NR uses SS-RSSI',
    ],
    relatedConcepts: ['rsrp', 'rsrq', 'sinr', 'interference-types'],
  },
  {
    id: 'cqi',
    name: 'CQI — Channel Quality Indicator',
    shortName: 'CQI',
    emoji: '📈',
    category: 'signal-quality',
    plainEnglish:
      'CQI (0-15) is reported by the UE to tell the scheduler how good the downlink channel is, so the scheduler can pick the right modulation and coding scheme (MCS). CQI 15 = excellent (use 256QAM), CQI 1 = very poor (use QPSK). CQI 0 means the channel is too poor to receive anything.',
    analogy:
      'Like a student telling a teacher how fast they can absorb information. CQI 15 = "I understand everything, go fast." CQI 1 = "Please slow down and repeat, I am struggling." The teacher (scheduler) adjusts delivery speed (MCS) accordingly.',
    typicalValues:
      'CQI 12-15: 256QAM (excellent) | CQI 9-11: 64QAM (good) | CQI 5-8: 16QAM (acceptable) | CQI 1-4: QPSK (poor) | CQI 0: out of range',
    unit: 'index 0-15',
    whyItMatters:
      'Mean CQI is a top-level capacity KPI. Low mean CQI means users are getting poor throughput. Improving CQI via coverage optimisation, tilt, power adjustment, or beamforming directly improves user data rates.',
    gotchas: [
      'CQI is based on DL reference signal quality — it does not reflect UL channel quality',
      'CQI reporting periodicity matters: infrequent reports mean the scheduler reacts slowly to fast fading',
      'CQI can be sub-band (per frequency chunk) or wideband — sub-band CQI enables frequency-selective scheduling for higher throughput',
    ],
    relatedConcepts: ['sinr', 'mcs', 'rsrp', 'bler', 'scheduling'],
  },
  {
    id: 'bler',
    name: 'BLER — Block Error Rate',
    shortName: 'BLER',
    emoji: '🔁',
    category: 'signal-quality',
    plainEnglish:
      'BLER is the percentage of transmitted data blocks that are received with errors and require retransmission via HARQ. A target DL BLER of ~10% is intentional in LTE/NR — the scheduler deliberately pushes MCS to the edge of reliability for maximum throughput.',
    analogy:
      'Like a self-tuning TCP congestion control algorithm that keeps packet loss near a target threshold to maximise throughput. Intentional BLER is not a bug — it is the scheduler probing the limit of the radio channel, just like TCP probing network bandwidth.',
    formula: 'BLER = NACK count / (ACK + NACK) × 100%',
    typicalValues:
      'Normal DL initial BLER: ~10% by design. Problem threshold: consistently > 25% DL or > 15% UL. Residual BLER (after all HARQ retx): should be < 0.1%.',
    unit: '%',
    whyItMatters:
      'High BLER beyond the 10% target wastes radio resources on retransmissions. It indicates the MCS selection is too aggressive for the channel, often due to measurement lag or interference bursts.',
    gotchas: [
      'A BLER of 10% DL is the design target — do not alarm on it',
      'HARQ provides up to 3-4 retransmissions; residual BLER after all retx is what degrades user experience',
      'UL BLER target is typically lower (< 5%) because UL power control is less aggressive',
      'Sudden BLER spike on a cell often indicates interference, not coverage — check SINR alongside BLER',
    ],
    relatedConcepts: ['mcs', 'cqi', 'sinr', 'scheduling'],
  },

  // ── COVERAGE ────────────────────────────────────────────────────────────────
  {
    id: 'path-loss',
    name: 'Path Loss',
    emoji: '📉',
    category: 'coverage',
    plainEnglish:
      'Path loss is the reduction in signal power as a radio wave travels through space. It increases with distance and frequency — higher frequencies suffer more path loss. Path loss is the fundamental physical constraint that determines how far a cell can reach.',
    analogy:
      'Like network latency that grows with distance — except in radio, signal power loss with distance is deterministic and follows known physics. Higher frequency = more path loss per metre, just as higher bandwidth signals are harder to route over long cables.',
    formula:
      'Free Space Path Loss (dB) = 20·log10(4πd/λ) = 20·log10(d) + 20·log10(f) - 147.55, where d is metres, f is Hz',
    typicalValues:
      '3.5 GHz NR at 1 km: ~120 dB path loss | 700 MHz NR at 1 km: ~108 dB path loss | Lower frequency = lower path loss = wider coverage',
    unit: 'dB',
    whyItMatters:
      'Path loss determines cell range. Lower frequency bands (700-900 MHz) cover more area with less transmit power — ideal for rural 5G. Higher bands (3.5 GHz, mmWave) need many more sites but deliver more capacity.',
    gotchas: [
      'Free space path loss is the minimum — real environments add 10-40 dB of clutter/building loss on top',
      'Path loss exponent in urban environments is 3.5-4 (vs 2 in free space), meaning doubling distance quadruples loss',
      'Indoor penetration loss at 3.5 GHz can be 20-30 dB through a concrete building wall',
    ],
    relatedConcepts: ['link-budget', 'propagation-models', 'rsrp', 'eirp'],
  },

  // ── PLANNING ────────────────────────────────────────────────────────────────
  {
    id: 'link-budget',
    name: 'Link Budget',
    emoji: '⚖️',
    category: 'planning',
    plainEnglish:
      'A link budget is the calculation that determines the maximum path loss (and thus maximum cell range) a radio link can tolerate, balancing transmit power and antenna gain against receiver sensitivity and required margins. It is the foundational calculation for every new site design.',
    analogy:
      'Like a financial budget spreadsheet for RF. You start with available funds (TX power + antenna gain), subtract fixed costs (cable losses, required SNR, noise figure), subtract risk reserves (interference margin, shadow fading margin), and the remaining budget is your maximum allowable path loss, which gives your coverage radius.',
    formula:
      'Max Path Loss = TX Power + TX Gain - TX Losses - RX Sensitivity + RX Gain - Interference Margin - Shadow Fading Margin',
    typicalValues:
      'LTE Macro DL link budget: ~155 dB. Gives ~3-5 km radius in suburban at 1.8 GHz. Rural 700 MHz NR link budget can reach 10-15 km.',
    unit: 'dB (for path loss budget)',
    whyItMatters:
      'Every new site design starts with a link budget to confirm the proposed antenna height and transmit power can cover the target area with acceptable quality.',
    gotchas: [
      'DL and UL link budgets are separate — the UL is often the limiting link due to UE power constraints (max 23 dBm)',
      'Shadow fading margin (typically 8-10 dB for 95% coverage probability) consumes a large portion of the budget',
      'Body loss (3-5 dB) and building penetration loss must be included for indoor coverage targets',
    ],
    relatedConcepts: ['path-loss', 'eirp', 'antenna-gain', 'propagation-models'],
  },
  {
    id: 'propagation-models',
    name: 'Propagation Models',
    emoji: '🌊',
    category: 'planning',
    plainEnglish:
      'Propagation models are mathematical models that predict how signal strength decreases with distance based on environment (urban, suburban, rural, indoor). RF planning tools use these models to predict coverage before a site is built, enabling network engineers to optimise site placement, antenna height, and power.',
    analogy:
      'Like a physics simulation engine for radio waves. Instead of rendering graphics, it predicts the signal level at every point on a map given terrain height, clutter (buildings, trees), and antenna parameters.',
    formula:
      'Okumura-Hata (urban): Lp = 69.55 + 26.16·log(f) - 13.82·log(hb) - a(hm) + (44.9 - 6.55·log(hb))·log(d), where hb = base station height, hm = UE height, d = distance',
    typicalValues:
      'Common models: COST-231 Hata (900-2000 MHz), Walfisch-Ikegami (urban canyon), 3GPP TR 38.901 (5G NR), ITU-R P.1546 (point-to-area). Typical prediction accuracy: ±6-10 dB standard deviation.',
    unit: 'dB',
    whyItMatters:
      'Accurate propagation models reduce planning risk — fewer coverage holes, less interference, and fewer expensive post-launch drive test corrections.',
    gotchas: [
      'Empirical models (Hata) are fast but less accurate than ray-tracing models for dense urban environments',
      'Models must be calibrated with drive test data for each deployment environment',
      '3D building data (vector maps) dramatically improves prediction accuracy in urban canyons',
    ],
    relatedConcepts: ['path-loss', 'link-budget', 'coverage-capacity-optimisation'],
  },
  {
    id: 'pci-planning',
    name: 'PCI Planning',
    emoji: '🔢',
    category: 'planning',
    plainEnglish:
      'Physical Cell IDs (0-1007 in NR, 0-503 in LTE) must be assigned so that neighbouring cells never share a PCI. PCI collision (same PCI on adjacent cells) prevents handover. PCI confusion (same PCI mod-3 group on adjacent LTE cells) causes UL interference on the common reference signal subcarrier. PCI planning is performed during network design and must be revisited when new sites are added.',
    analogy:
      'Like assigning unique IP addresses on a network — duplicate IDs cause routing failures and packets get sent to the wrong destination. PCI is the radio equivalent of a MAC address: every transmitting cell must be uniquely identifiable to nearby UEs.',
    formula:
      'PCI = PSS index (0-2) + 3 × SSS index (0-335). LTE CRS interference grouping: cells with the same (PCI mod 3) value interfere on the same subcarrier positions.',
    typicalValues:
      'LTE: 504 PCIs (0-503). NR: 1008 PCIs (0-1007). Minimum recommended reuse distance: 3 sites in any direction. PCI mod-3 reuse distance: 2 sites.',
    unit: 'integer index',
    whyItMatters:
      'A PCI collision between two adjacent cells makes it impossible for a UE to distinguish them, preventing handover and causing dropped calls. This is a hard planning error that causes field complaints.',
    gotchas: [
      'PCI collision (same PCI on overlapping cells) is a critical fault — UE cannot decode neighbour correctly',
      'PCI confusion (same PCI on a cell and its neighbour\'s neighbour) causes phantom handover failures',
      'ANR can automatically add PCI neighbour relations but cannot fix PCI conflicts — those require re-planning',
    ],
    relatedConcepts: ['anr', 'interference-types', 'pci-planning'],
  },

  // ── INTERFERENCE ────────────────────────────────────────────────────────────
  {
    id: 'interference-types',
    name: 'Interference Types',
    emoji: '⚡',
    category: 'interference',
    plainEnglish:
      'Interference in mobile networks comes primarily from other cells using the same frequency (co-channel interference). It degrades SINR, forces lower MCS, and reduces throughput. Managing interference through power control, frequency planning, tilt, and beamforming is a core daily task for RAN engineers.',
    analogy:
      'Like two developers making simultaneous conflicting edits to the same file on a shared repo — both transmissions corrupt each other at the receiver. The solution is coordination: ICIC is like locking the file (frequency coordination), beamforming is like sending to separate branches.',
    typicalValues:
      'Healthy SINR (low interference): > 15 dB. Interference-limited edge: 3-10 dB SINR. Heavy interference (pilot pollution): < 0 dB SINR.',
    unit: 'dB SINR impact',
    whyItMatters:
      'Interference is the primary capacity limiter in mature dense networks. Unlike coverage problems that affect a few percent of users, interference degrades everyone near cell edges — typically 30-40% of users in a loaded network.',
    gotchas: [
      'Pilot pollution = 3+ cells with similar RSRP at one location — causes high DL interference even with good coverage',
      'PCI mod-3 confusion in LTE causes UL interference on specific CRS subcarriers',
      'Uplink interference from external sources (illegal boosters, ISM band leakage) is hard to identify and requires spectrum analysis',
      'Interference worsens with network load — a site may look fine at 20% load and show problems at 80% load',
    ],
    relatedConcepts: ['sinr', 'rsrq', 'icic', 'eicic', 'pci-planning', 'antenna-tilt'],
  },

  // ── ANTENNA ──────────────────────────────────────────────────────────────────
  {
    id: 'antenna-gain',
    name: 'Antenna Gain',
    emoji: '🔭',
    category: 'antenna',
    plainEnglish:
      'Antenna gain measures how much an antenna focuses radio energy in a specific direction compared to a theoretical isotropic radiator (which radiates equally in all directions). A 17 dBi antenna focuses 50× more power in the main beam direction. Gain is "free" — it does not consume additional transmit power, it just concentrates existing power in the desired direction.',
    analogy:
      'Like a flashlight versus a bare light bulb. Same battery power, but the flashlight concentrates the beam so it reaches much further (higher gain) in one direction — while being dimmer at the sides. Massive MIMO antennas are like a precisely steerable laser by comparison.',
    formula: 'Gain (dBi) = 10·log10(power density in main beam / power density from isotropic radiator)',
    typicalValues:
      'Omni antenna: 0-3 dBi | Sector macro antenna: 15-19 dBi | Massive MIMO AAU (64T64R): 24-26 dBi | Dish/parabolic backhaul: 30-40 dBi',
    unit: 'dBi',
    whyItMatters:
      'Every 3 dBi of antenna gain doubles the effective radiated power in that direction — equivalent to doubling transmit power but at zero cost. Antenna selection is the most cost-effective way to extend coverage range.',
    gotchas: [
      'Higher gain = narrower beam — high gain antennas need precise azimuth and tilt alignment or coverage holes appear',
      'Antenna gain is passive — it simply redistributes power, so gain in the main lobe means less energy in other directions',
      'Cross-polarisation (±45°) antennas achieve MIMO with a single physical aperture',
    ],
    relatedConcepts: ['eirp', 'antenna-tilt', 'mimo', 'massive-mimo', 'link-budget'],
  },
  {
    id: 'antenna-tilt',
    name: 'Antenna Tilt (Electrical + Mechanical)',
    emoji: '📐',
    category: 'antenna',
    plainEnglish:
      'Antenna tilt controls the vertical direction of the radio beam. Downtilt reduces coverage range but improves signal quality in the target sector and reduces interference to distant co-channel cells. Mechanical tilt physically rotates the antenna bracket. Electrical tilt (Remote Electrical Tilt / RET) shifts the beam electronically via phase shifters — controllable remotely without a site visit.',
    analogy:
      'Like adjusting the angle of a hose nozzle. Point it flatter = water reaches further but spreads thin at the destination. Tilt it down = water concentrates on a closer target with more force. Electrical tilt is like having a remote-controlled nozzle you can adjust from the office.',
    typicalValues:
      'Typical total downtilt in urban macro: 6-10°. Dense urban: 10-15°. Rural for maximum range: 0-2°. Each additional degree of downtilt reduces coverage radius by approximately 5-10% in typical urban terrain.',
    unit: 'degrees',
    whyItMatters:
      'Tilt is the single most impactful and lowest-cost RAN optimisation lever. A 2° tilt change can reduce inter-site interference by 3-5 dB in a dense network without any hardware change.',
    gotchas: [
      'Electrical tilt is applied equally to the full antenna aperture — mechanical tilt is independent per sector bracket',
      'Over-tilting causes coverage black spots between sites where no cell dominates',
      'Total tilt = mechanical tilt + electrical tilt: combining both gives maximum flexibility',
      'Beam tilt affects not just coverage range but also the vertical sidelobe pattern, which can increase or decrease specific interference paths',
    ],
    relatedConcepts: ['antenna-gain', 'interference-types', 'coverage-capacity-optimisation', 'son'],
  },
  {
    id: 'eirp',
    name: 'EIRP — Effective Isotropic Radiated Power',
    shortName: 'EIRP',
    emoji: '⚡',
    category: 'antenna',
    plainEnglish:
      'EIRP is the total effective radiated power in the main beam direction — TX power plus antenna gain minus cable and connector losses. EIRP determines how far the signal reaches in the main beam. National regulators set maximum EIRP limits per frequency band to prevent cross-border interference between operators.',
    analogy:
      'The effective punch of the radio signal at the transmitter\'s output toward the UE. More TX power OR more antenna gain both increase EIRP in the same way, giving the same coverage benefit.',
    formula: 'EIRP (dBm) = TX Power (dBm) + Antenna Gain (dBi) - Feeder/Cable Losses (dB)',
    typicalValues:
      'Typical macro cell: 46 dBm TX power + 17 dBi antenna - 2 dB cable = 61 dBm EIRP (~1.3 kW). Regulatory EIRP caps vary by band and country (typically 58-68 dBm EIRP for macro cells).',
    unit: 'dBm',
    whyItMatters:
      'EIRP is the single number that summarises the "output strength" of a cell in any direction. Link budget calculations start with EIRP.',
    gotchas: [
      'EIRP is direction-dependent — the 61 dBm figure applies only in the main beam direction; sidelobes can be 15-20 dB lower',
      'Active antennas (Massive MIMO) integrate the radio unit and antenna — EIRP is specified per beam and per carrier',
      'Exceeding regulatory EIRP limits is a serious compliance violation — always verify with spectrum authority documentation',
    ],
    relatedConcepts: ['antenna-gain', 'link-budget', 'path-loss', 'beamforming'],
  },

  // ── CAPACITY ─────────────────────────────────────────────────────────────────
  {
    id: 'mimo',
    name: 'MIMO — Multiple Input Multiple Output',
    shortName: 'MIMO',
    emoji: '🕸️',
    category: 'capacity',
    plainEnglish:
      'MIMO uses multiple antennas at both the base station and the UE to send multiple independent data streams (spatial multiplexing) simultaneously on the same frequency and time resource. 4×4 MIMO can theoretically quadruple throughput over a single antenna. Modern 5G Massive MIMO uses 64 or 192 antenna elements for simultaneous beamforming AND spatial multiplexing.',
    analogy:
      'Like a multi-lane highway versus a single road. Same road width (bandwidth), but multiple lanes (spatial streams) let multiple vehicles (data streams) travel simultaneously without blocking each other.',
    formula:
      'Max spatial multiplexing gain = min(number of TX antennas, number of RX antennas) = MIMO rank (number of simultaneous layers)',
    typicalValues:
      'LTE baseline: 2×2 MIMO = up to 2 layers. Advanced LTE / NR sub-6: 4×4 MIMO = up to 4 layers. Massive MIMO: up to 8 DL layers simultaneously per cell.',
    unit: 'layers (rank)',
    whyItMatters:
      'MIMO rank distribution is a key capacity KPI. A cell where most users operate at rank-1 despite having 4×4 antennas is wasting capacity — caused by poor SINR, single-antenna UEs, or too much antenna correlation.',
    gotchas: [
      'MIMO gain requires sufficient spatial separation or angle spread at both ends — works best when signal comes from multiple angles (rich scattering)',
      'Very low SINR collapses MIMO rank to 1 — beam is better than spatial mux in poor SINR',
      'UE antenna capability limits rank: a 2Rx UE cannot use rank-3 or rank-4 even if the gNB supports it',
    ],
    relatedConcepts: ['massive-mimo', 'beamforming', 'sinr', 'cqi', 'scheduling'],
  },
  {
    id: 'prb',
    name: 'PRB — Physical Resource Block',
    shortName: 'PRB',
    emoji: '📦',
    category: 'capacity',
    plainEnglish:
      'The PRB is the smallest unit of LTE/NR radio resource — 12 subcarriers × one slot in time. In LTE, 1 PRB = 12 × 15 kHz = 180 kHz in frequency, 1 slot = 0.5 ms. The scheduler allocates PRBs to UEs every millisecond (LTE TTI). More PRBs = more capacity. A 20 MHz LTE cell has 100 PRBs; a 100 MHz NR cell has 66 PRBs at 30 kHz SCS.',
    analogy:
      'Like CPU cores and time slices on a server. The gNB scheduler is the OS kernel allocating cores (PRBs) and time (TTIs) to processes (UEs) every millisecond, trying to maximise throughput while meeting QoS requirements.',
    formula:
      'NR PRB count = floor(channel bandwidth / (12 × subcarrier spacing)). LTE 20 MHz = 100 PRBs. NR 100 MHz @ 30 kHz SCS = 66 PRBs.',
    typicalValues:
      'LTE 20 MHz = 100 PRBs. NR 40 MHz @ 30 kHz = 106 PRBs. NR 100 MHz @ 30 kHz = 66 PRBs. NR 100 MHz @ 15 kHz = 132 PRBs. PRB utilisation > 85% = cell is heavily loaded.',
    unit: 'PRB (resource blocks)',
    whyItMatters:
      'PRB utilisation is the primary capacity KPI. When PRB utilisation exceeds 80-85%, scheduling queues grow, latency increases, and users experience slower speeds. This triggers capacity expansion or load balancing.',
    gotchas: [
      'Guard bands reduce usable PRBs — a 20 MHz LTE channel has 18 MHz usable (100 PRBs), not 111 PRBs for the full 20 MHz',
      'NR PRB count depends on subcarrier spacing (numerology) — same bandwidth can have more or fewer PRBs',
      'Control channel overhead (PDCCH, SSB) consumes PRBs that cannot be used for user data',
    ],
    relatedConcepts: ['scheduling', 'mcs', 'carrier-aggregation', 'capacity'],
  },
  {
    id: 'scheduling',
    name: 'Radio Scheduling',
    emoji: '⏱️',
    category: 'capacity',
    plainEnglish:
      'The scheduler in the gNB/eNB allocates radio resources (PRBs, MIMO layers, power) to UEs every transmission time interval (1 ms in LTE, 0.125-1 ms in NR). It decides which UEs transmit, on which PRBs, with which MCS, and with how many MIMO layers. The scheduler is the most complex real-time algorithm in RAN software.',
    analogy:
      'Like a real-time operating system kernel scheduler, but for radio channels with additional constraints. It must simultaneously optimise fairness (all UEs get some resource), spectral efficiency (use high MCS where possible), QoS (VoLTE gets guaranteed bitrate and low latency priority), and URLLC (sub-millisecond latency allocation).',
    typicalValues:
      'Scheduling granularity: LTE = 1 ms TTI. NR = 0.125 ms (slot length depends on numerology μ = 0-4). Typical scheduler delay (L1 processing): 3-4 ms round trip for HARQ feedback.',
    unit: 'ms (TTI)',
    whyItMatters:
      'The scheduling algorithm determines how fairly and efficiently radio resources are shared. A well-tuned Proportional Fair (PF) scheduler can improve mean user throughput by 2-3× compared to Round Robin scheduling.',
    gotchas: [
      'Proportional Fair (PF) scheduling is the industry standard trade-off between max throughput and fairness — Round Robin wastes resources on poor-channel UEs',
      'VoLTE scheduling uses Semi-Persistent Scheduling (SPS) to reduce control overhead for periodic voice packets',
      'Scheduling is done per carrier in carrier aggregation — cross-carrier scheduling adds coordination complexity',
    ],
    relatedConcepts: ['prb', 'mcs', 'cqi', 'bler', 'carrier-aggregation'],
  },
  {
    id: 'mcs',
    name: 'MCS — Modulation and Coding Scheme',
    shortName: 'MCS',
    emoji: '📊',
    category: 'capacity',
    plainEnglish:
      'MCS determines how many bits are packed into each radio symbol (modulation order: QPSK / 16QAM / 64QAM / 256QAM) and how much redundancy is added for error correction (coding rate). Higher MCS = more bits per symbol = higher throughput — but requires higher SINR. The scheduler selects MCS based on the UE\'s CQI report.',
    analogy:
      'Like choosing data compression level when sending a file over a variable-quality connection. High MCS (256QAM, coding rate 0.93) = maximum compression, fastest transfer when signal is clean. Low MCS (QPSK, coding rate 0.1) = heavy error correction overhead, slow but reliable even in very noisy conditions.',
    formula:
      'Throughput (bits/s) ≈ PRB count × symbols per TTI × bits per symbol × coding rate × (1 - BLER)',
    typicalValues:
      'QPSK r=1/3 (MCS 0): 0.67 bits/symbol | 16QAM r=1/2 (MCS 12): 2 bits/symbol | 64QAM r=2/3 (MCS 22): 4 bits/symbol | 256QAM r=0.93 (MCS 28): 7.4 bits/symbol',
    unit: 'index 0-28 (LTE), 0-31 (NR)',
    whyItMatters:
      'MCS index distribution across users tells you the RF health of a cell. A cell where most users are stuck at MCS < 10 has a coverage or interference problem that limits the entire site\'s throughput.',
    gotchas: [
      'MCS is selected per UE per TTI — it changes every millisecond based on latest CQI',
      'NR has two MCS tables: one with 256QAM maximum (table 1) and one with 64QAM maximum for URLLC (table 2)',
      'UE category matters — not all UEs support 256QAM even if the gNB does',
    ],
    relatedConcepts: ['cqi', 'bler', 'sinr', 'scheduling', 'prb'],
  },

  // ── ADVANCED / SON ───────────────────────────────────────────────────────────
  {
    id: 'beamforming',
    name: 'Beamforming',
    emoji: '🎯',
    category: 'advanced',
    plainEnglish:
      'Beamforming focuses radio energy in the direction of a specific UE by applying phase shifts across multiple antenna elements so signals add constructively in the target direction and cancel in other directions. It increases SINR for the target UE and reduces interference to others. Digital beamforming (per-UE beam) is used in Massive MIMO. Analogue beamforming (single beam direction) is used in mmWave.',
    analogy:
      'Like a phased array sonar on a submarine: by adjusting the phase of each emitter, you steer the acoustic beam without physically moving any hardware. Radio beamforming works identically — phase mathematics replaces mechanical steering.',
    formula:
      'Beamforming gain (N elements, coherent combining): G_beam = N (linear) = 10·log10(N) dB. 64-element AAU: up to 18 dB beamforming gain.',
    typicalValues:
      '4-element array: +6 dB gain. 8-element array: +9 dB gain. 64-element massive MIMO AAU: up to +18 dB beamforming gain toward target UE.',
    unit: 'dBi gain improvement',
    whyItMatters:
      'Beamforming is the key 5G NR technology for dense urban capacity. It simultaneously improves serving cell SINR for the target UE and reduces interference experienced by other UEs.',
    gotchas: [
      'Analogue beamforming can only point one beam at a time — digital beamforming can serve multiple UEs simultaneously',
      'Beam management (beam sweeping, beam failure recovery) is a new NR procedure with no LTE equivalent',
      'mmWave beamforming is blocked by the human hand holding the device — link drops when hand covers antenna array',
    ],
    relatedConcepts: ['massive-mimo', 'mimo', 'antenna-gain', 'sinr'],
  },
  {
    id: 'massive-mimo',
    name: 'Massive MIMO',
    emoji: '🏗️',
    category: 'advanced',
    plainEnglish:
      'Massive MIMO refers to base station antennas with a very large number of active antenna elements (typically 32T32R, 64T64R, or 192T192R). The extra elements enable simultaneous beamforming to many UEs at once (Multi-User MIMO / MU-MIMO), dramatically increasing spectral efficiency. Massive MIMO is the core capacity technology of 5G NR.',
    analogy:
      'Like having hundreds of individually addressable speakers in an auditorium that can focus a whisper at each audience member simultaneously without anyone else hearing it — private radio channels for every user at the same time.',
    formula:
      'MU-MIMO capacity gain (K simultaneous UEs, N antennas): scales as min(K, N) spatial streams on the same time-frequency resource.',
    typicalValues:
      '64T64R AAU: up to 8 simultaneous DL MU-MIMO layers. 192T192R TDD: up to 16 layers. Typical real-world MU-MIMO layer utilisation: 3-6 layers.',
    unit: 'spatial layers',
    whyItMatters:
      'Massive MIMO is the primary tool for 5G capacity improvement in dense urban areas — it can multiply sector throughput by 3-5× compared to legacy 4-antenna systems.',
    gotchas: [
      'MU-MIMO gain requires good channel estimation from UE SRS (Sounding Reference Signals) — missing SRS configuration kills performance',
      'TDD bands (2.5 GHz, 3.5 GHz) get the full benefit of Massive MIMO via channel reciprocity; FDD Massive MIMO requires explicit CSI feedback',
      'The gain diminishes in low-density deployments where fewer simultaneous UEs are available to fill the spatial layers',
    ],
    relatedConcepts: ['mimo', 'beamforming', 'sinr', 'scheduling'],
  },
  {
    id: 'drx',
    name: 'DRX — Discontinuous Reception',
    shortName: 'DRX',
    emoji: '😴',
    category: 'advanced',
    plainEnglish:
      'DRX is a power-saving mechanism where the UE wakes up on a schedule to check for data, rather than listening to the radio continuously. Connected-mode DRX (C-DRX) keeps the RRC connection active but allows short sleep cycles between data bursts. Idle-mode DRX uses paging cycles (1.28-10.24 s) for paging reception.',
    analogy:
      'Like a push notification system on your phone — instead of keeping the screen on and checking the server every millisecond, the phone wakes up briefly every few hundred milliseconds to check for messages, then goes back to sleep.',
    typicalValues:
      'C-DRX cycle: 20-320 ms. On duration: 2-10 ms. Inactivity timer: 10-100 ms. LTE paging cycle: 1.28 s. DRX can reduce UE power consumption by 40-60%.',
    unit: 'ms (cycle length)',
    whyItMatters:
      'DRX is critical for smartphone battery life. Misconfigured DRX (too short cycles) wastes battery; too long cycles increase scheduling latency, which degrades interactive application (gaming, VoIP) experience.',
    gotchas: [
      'VoLTE and real-time services require short DRX cycles or DRX disabled to meet latency targets',
      'DRX must be coordinated with eDRX (extended DRX) for IoT devices that sleep for seconds or minutes',
      'PDCCH monitoring during DRX on-duration consumes significant power — not "free" to wake up',
    ],
    relatedConcepts: ['psm', 'scheduling', 'prb'],
  },
  {
    id: 'psm',
    name: 'PSM — Power Saving Mode',
    shortName: 'PSM',
    emoji: '🔋',
    category: 'advanced',
    plainEnglish:
      'PSM is a 3GPP mechanism for IoT and NB-IoT devices to enter deep sleep for extended periods (minutes to hours to days) while maintaining registration state. The device is unreachable during PSM sleep — the network buffers MT data. PSM dramatically extends battery life for sensors that only transmit periodically.',
    analogy:
      'Like hibernate mode on a laptop — the device is completely off and unreachable, but it remembers its network registration when it wakes up. Unlike DRX which is a light nap, PSM is a deep hibernation with no paging monitoring.',
    typicalValues:
      'PSM active timer: 2 seconds to 310 hours. PSM periodic TAU: 2 minutes to over a year. Battery life with PSM for an NB-IoT sensor reporting hourly: 10+ years on AA batteries.',
    unit: 'timer values (T3324, T3412)',
    whyItMatters:
      'PSM enables the massive IoT use cases (smart meters, environmental sensors) where the devices must last years on a small battery without replacing it.',
    gotchas: [
      'Devices in PSM are unreachable — mobile-terminated data must be buffered by the SGSN/MME/AMF and delivered when the device wakes',
      'PSM is negotiated between the UE and the network — the network may reject or modify the requested timer values',
      'PSM and eDRX are complementary: eDRX for shorter sleep cycles (seconds), PSM for longer hibernation',
    ],
    relatedConcepts: ['drx'],
  },
  {
    id: 'son',
    name: 'SON — Self-Organising Networks',
    shortName: 'SON',
    emoji: '🤖',
    category: 'advanced',
    plainEnglish:
      'SON is the umbrella term for algorithms that automate RAN configuration, optimisation, and healing. Self-Configuration (plug-and-play site bring-up), Self-Optimisation (ongoing parameter tuning), and Self-Healing (automatic fault detection and correction). SON reduces OPEX by eliminating many manual RF optimisation tasks.',
    analogy:
      'Like a DevOps platform for the radio network — automated CI/CD for RF parameters. Instead of engineers manually tuning antenna tilt and HO thresholds, SON algorithms continuously measure KPIs and apply parameter changes, just as Kubernetes autoscaling adjusts pod replicas based on CPU metrics.',
    typicalValues:
      'SON algorithms: ANR, MRO, MLB, CCO, ICIC. Typical SON cycle: KPI collection (15-60 min) → analysis → parameter recommendation → automated or human-approved change.',
    unit: 'n/a (framework)',
    whyItMatters:
      'A 1000-site network has tens of thousands of RF parameters. Manual optimisation is impossible at scale. SON allows a small team to manage a large network.',
    gotchas: [
      'SON algorithms can conflict — MRO increasing HO thresholds while MLB decreasing them creates oscillation',
      'SON requires high-quality KPI data; bad measurement data leads to bad automated decisions',
      'Centralised SON (run on OSS) and distributed SON (run in gNB) have different latency and coordination trade-offs',
    ],
    relatedConcepts: ['anr', 'mro', 'mlb', 'coverage-capacity-optimisation', 'icic'],
  },
  {
    id: 'anr',
    name: 'ANR — Automatic Neighbour Relations',
    shortName: 'ANR',
    emoji: '🔗',
    category: 'advanced',
    plainEnglish:
      'ANR automatically discovers and adds neighbour cell relations without manual configuration. When a UE reports a new cell in measurement reports that is not in the neighbour list, ANR reads that cell\'s identity (via RRC measurement gap), adds it as a neighbour, and configures a handover relation. ANR is a mandatory SON feature in LTE and NR.',
    analogy:
      'Like DNS auto-discovery: instead of manually adding every server\'s IP to a config file, your service automatically discovers and registers new servers as they come online. ANR discovers new radio neighbours and updates the routing table (neighbour list) automatically.',
    typicalValues:
      'ANR discovery time: minutes to hours depending on UE mobility and measurement report trigger. Typical neighbour list size per cell: 16-32 neighbours. ANR can manage the full list automatically.',
    unit: 'n/a',
    whyItMatters:
      'Missing neighbour relations cause handover failures (ping-pong or hard drops). ANR ensures the neighbour list is always complete, especially after new site additions.',
    gotchas: [
      'ANR adds neighbours but does not automatically remove stale ones — periodic pruning scripts are needed',
      'ANR cannot detect PCI conflicts — a newly discovered cell with a conflicting PCI requires manual intervention',
      'X2/Xn interface must be established for ANR to complete the HO relation — IP routing between gNBs must be pre-configured',
    ],
    relatedConcepts: ['son', 'mro', 'pci-planning'],
  },
  {
    id: 'mro',
    name: 'MRO — Mobility Robustness Optimisation',
    shortName: 'MRO',
    emoji: '🏃',
    category: 'advanced',
    plainEnglish:
      'MRO automatically detects and corrects handover problems: too-early handovers (UE drops connection immediately after HO), too-late handovers (UE drops before HO completes), and handovers to wrong cells. MRO adjusts A3 offset and hysteresis parameters to reduce the handover failure rate.',
    analogy:
      'Like adaptive cruise control that self-calibrates its following distance based on how often it causes near-misses. MRO watches HO outcomes and tightens or loosens handover trigger thresholds to minimise drops.',
    typicalValues:
      'Target HO success rate: > 98%. Too-early HO signature: RLF shortly after HO + fast RRC re-establishment to source cell. Too-late HO signature: RLF in source cell + re-establishment in target cell.',
    unit: 'n/a (algorithm)',
    whyItMatters:
      'Handover failures directly cause call drops and session interruptions. MRO is the key SON algorithm for maintaining mobility quality as traffic patterns and neighbour cell loads change.',
    gotchas: [
      'MRO needs a sufficient sample of HO outcomes before adjusting parameters — noisy KPIs from low traffic cells can cause over-correction',
      'MRO can conflict with MLB if load balancing forces HOs to cells with suboptimal RF — coordinate the two algorithms',
      'MRO fixes HO timing; it cannot fix missing neighbour relations — ANR must run first',
    ],
    relatedConcepts: ['son', 'anr', 'mlb'],
  },
  {
    id: 'mlb',
    name: 'MLB — Mobility Load Balancing',
    shortName: 'MLB',
    emoji: '⚖️',
    category: 'advanced',
    plainEnglish:
      'MLB redistributes UEs from overloaded cells to lightly loaded neighbours by adjusting handover offset parameters or triggering load-based handovers. An overloaded cell with 90% PRB utilisation can shed load to an adjacent cell at 40% utilisation, improving the experience for users on both cells.',
    analogy:
      'Like a load balancer in a server cluster that redirects HTTP requests from an overloaded node to idle nodes. MLB is the radio network equivalent — instead of TCP connections, it redirects UE radio connections.',
    typicalValues:
      'MLB trigger threshold: typically > 80% PRB utilisation. Target load after balancing: < 70%. HO offset adjustment range: ±6 dB in typical implementations.',
    unit: 'n/a (algorithm)',
    whyItMatters:
      'Uneven load distribution is common in dense urban areas where hot spots emerge around stadiums or transit hubs. MLB is the automated response that prevents a single cell from becoming a bottleneck.',
    gotchas: [
      'Aggressive MLB can cause too-early HOs and increase RLF rate — MLB and MRO must be jointly tuned',
      'MLB works best when neighbour cells have comparable RF quality — forcing load to a very distant cell hurts throughput for moved UEs',
      'Inter-RAT MLB (LTE to NR offload) requires X2/Xn signalling and coordinated thresholds across both RATs',
    ],
    relatedConcepts: ['son', 'mro', 'coverage-capacity-optimisation'],
  },
  {
    id: 'coverage-capacity-optimisation',
    name: 'CCO — Coverage and Capacity Optimisation',
    shortName: 'CCO',
    emoji: '📡',
    category: 'advanced',
    plainEnglish:
      'CCO is the SON function that continuously optimises antenna tilt, azimuth, and transmit power to jointly maximise coverage and capacity. It identifies cells with coverage holes (weak RSRP areas with no dominant server) or overshooting cells (too much energy reaching distant cells) and applies corrective parameter changes.',
    analogy:
      'Like an automated A/B testing system for radio parameters. CCO tries tilt +1°, measures the KPI impact across the affected cluster, and keeps the change if coverage and capacity improve — rolling back if they do not.',
    typicalValues:
      'Tilt adjustment range: ±2° per CCO cycle. CCO cycle time: typically 24-72 hours. Expected improvement: 5-15% reduction in poor-RSRP samples per cycle.',
    unit: 'n/a (algorithm)',
    whyItMatters:
      'Manual tilt and power optimisation across a thousands-site network is a years-long project. CCO automates it as an ongoing process, adapting to seasonal changes (leaf growth on trees), new building construction, and gradual hardware aging.',
    gotchas: [
      'CCO and MLB can conflict: MLB wants to shrink cell size (increase tilt) for load shedding; CCO may simultaneously want to expand the same cell to fill a coverage hole',
      'CCO requires a digital elevation model (DEM) or 3D city model to work accurately',
      'Human oversight gates are essential — automated tilt changes should be verified by drive test before permanent commitment in dense networks',
    ],
    relatedConcepts: ['son', 'antenna-tilt', 'mlb', 'interference-types'],
  },
  {
    id: 'icic',
    name: 'ICIC — Inter-Cell Interference Coordination',
    shortName: 'ICIC',
    emoji: '🧩',
    category: 'advanced',
    plainEnglish:
      'ICIC reduces interference between adjacent cells by coordinating which PRBs each cell uses at high power. A cell edge UE suffering from neighbour interference can be scheduled on PRBs that the neighbour has agreed to use at reduced power, improving SINR. ICIC is implemented via X2 interface signalling (Load Indicator and HII messages in LTE).',
    analogy:
      'Like frequency reuse planning but done dynamically in software. Instead of hard reuse-3 frequency plans, ICIC creates soft frequency reuse — full power on inner cell PRBs, reduced power on edge PRBs, coordinated between neighbours in real time.',
    typicalValues:
      'ICIC gain at cell edge: 2-5 dB SINR improvement. Cell edge RSRQ improvement: 2-4 dB. Applicable to UEs with RSRP < -100 dBm (edge users).',
    unit: 'dB SINR improvement',
    whyItMatters:
      'Cell edge users experience the worst interference in a co-channel network. ICIC specifically protects edge users without affecting inner cell users, improving the 5th percentile user throughput (the worst-served users).',
    gotchas: [
      'ICIC sacrifices some spectral efficiency on the interfering cell to protect the victim cell — it is a trade-off',
      'ICIC requires X2 interface between all interfering cell pairs — not applicable across different operator networks',
      'In NR, the equivalent mechanism is FR1 TDD interference coordination (through IAB or gNB-level coordination)',
    ],
    relatedConcepts: ['eicic', 'interference-types', 'sinr', 'prb'],
  },
  {
    id: 'eicic',
    name: 'eICIC — Enhanced ICIC for HetNets',
    shortName: 'eICIC',
    emoji: '🏙️',
    category: 'advanced',
    plainEnglish:
      'eICIC extends ICIC for heterogeneous networks (HetNets) where macro cells and small cells (pico, femto) overlap. Macro cells create Almost Blank Subframes (ABS) — subframes with no user data transmissions — during which small cells can schedule their edge users free from macro interference. This is critical for small cell offloading.',
    analogy:
      'Like a highway giving way to cross-traffic at an intersection. The macro cell periodically "blanks" its transmissions to create interference-free windows for small cells underneath it, allowing pico cell users at the edge of the pico footprint to receive clean signals.',
    typicalValues:
      'ABS pattern: typically every 8th, 10th, or 40th subframe. Macro ABS ratio: 12.5%-25% of subframes. Small cell UE throughput improvement with eICIC: 50-200% for Cell Range Extension (CRE) users.',
    unit: 'n/a (subframe pattern)',
    whyItMatters:
      'Without eICIC, pico cells under a macro have limited coverage footprint because macro interference dominates the pico edge. eICIC allows pico cells to extend their range using Cell Range Extension bias (e.g., +6 dB), dramatically increasing the number of UEs offloaded from the macro.',
    gotchas: [
      'ABS reduces macro capacity for existing macro users — ABS ratio must be carefully balanced',
      'feICIC (further eICIC) allows partial reduction of macro power (not full blank) to recover some macro capacity',
      'In NR (5G), the equivalent is NR-NR coexistence coordination — eICIC is an LTE-specific term',
    ],
    relatedConcepts: ['icic', 'interference-types', 'son'],
  },
  {
    id: 'carrier-aggregation',
    name: 'Carrier Aggregation (CA)',
    shortName: 'CA',
    emoji: '🔀',
    category: 'advanced',
    plainEnglish:
      'Carrier Aggregation allows a UE to simultaneously use multiple LTE/NR carriers (Component Carriers, CCs) to aggregate bandwidth and achieve higher peak throughput. A UE with 5CA can use five 20 MHz carriers simultaneously for up to 100 MHz of effective bandwidth. The Primary Cell (PCell) handles signalling; Secondary Cells (SCells) add capacity.',
    analogy:
      'Like bonding multiple internet connections (ADSL + cable + LTE) into one virtual high-speed pipe using a bonding router. Each physical connection is a Component Carrier; the bonding router is the CA scheduler combining their capacity.',
    formula:
      'Peak throughput (CA) = sum of throughput across all active Component Carriers. 5CA × 20 MHz LTE = ~900 Mbps peak DL (with 4×4 MIMO and 256QAM).',
    typicalValues:
      '2CA: most common deployment. 5CA: flagship devices. NR SA: up to 16 DL CCs. Maximum bandwidth: 400 MHz per carrier in NR FR2 (mmWave).',
    unit: 'number of component carriers',
    whyItMatters:
      'Carrier Aggregation is the primary method for delivering gigabit LTE and 5G speeds to UEs. It allows operators to aggregate fragmented spectrum holdings (e.g., 700 MHz + 1.8 GHz + 2.1 GHz + 3.5 GHz) into one logical wide-band channel.',
    gotchas: [
      'All Component Carriers must be on the same physical cell / same gNB for intra-site CA — cross-site CA (DC) is handled differently',
      'SCell must be activated before use — activation takes 24-64 ms, adding latency the first time',
      'The UE must support the specific band combination — not all CA combinations are supported in all devices',
      'CA increases UE power consumption due to operating multiple RF chains simultaneously',
    ],
    relatedConcepts: ['prb', 'scheduling', 'mimo', 'mcs'],
  },
];

export const RF_BY_ID: Record<string, RFConcept> = Object.fromEntries(
  RF_CONCEPTS.map(c => [c.id, c])
);

export const RF_CATEGORIES: { id: RFCategory; label: string; emoji: string }[] = [
  { id: 'signal-quality', label: 'Signal Quality', emoji: '📶' },
  { id: 'coverage', label: 'Coverage', emoji: '🗺️' },
  { id: 'interference', label: 'Interference', emoji: '⚡' },
  { id: 'antenna', label: 'Antenna & RF', emoji: '📡' },
  { id: 'capacity', label: 'Capacity', emoji: '📦' },
  { id: 'planning', label: 'Planning', emoji: '📐' },
  { id: 'advanced', label: 'Advanced / SON', emoji: '🤖' },
];

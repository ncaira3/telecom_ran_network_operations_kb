export type OranUseCase = {
  id: string;
  name: string;
  type: 'xApp' | 'rApp' | 'xApp+rApp';
  color: string;
  category: 'optimisation' | 'energy' | 'mobility' | 'security' | 'slicing' | 'qoe';
  timescale: string;
  ric: 'Near-RT RIC' | 'Non-RT RIC' | 'Both';
  problem: string;
  approach: string;
  e2Interfaces: string[];
  a1Policy?: string;
  inputs: string[];
  outputs: string[];
  expectedGain: string;
  realWorldExample: string;
  workingGroup: string;
}

export const ORAN_USE_CASES: OranUseCase[] = [

  {
    id: 'traffic-steering',
    name: 'Traffic Steering (TS-xApp)',
    type: 'xApp+rApp',
    color: '#60a5fa',
    category: 'optimisation',
    timescale: '10ms – 1s (Near-RT), >1min (Non-RT policy)',
    ric: 'Both',
    problem: 'Some cells are heavily loaded while adjacent cells are underutilised, causing poor throughput for users in the congested cell and wasted capacity in the underloaded cell.',
    approach: 'TS-xApp continuously monitors per-cell PRB utilisation and per-UE signal quality via E2SM-KPM. When it detects load imbalance, it triggers UE handovers from the overloaded cell to a better-loaded neighbour via E2SM-RC Control Style 3. The Non-RT RIC rApp provides an A1 policy with long-term traffic patterns (e.g., business hours peak hours) to guide xApp decisions.',
    e2Interfaces: ['E2SM-KPM (Style 1 cell measurements, Style 2 UE measurements)', 'E2SM-RC (Style 3 handover trigger)'],
    a1Policy: 'A1 traffic steering policy: target PRB balance threshold (e.g., 70%), preferred neighbour priority list, time-of-day weights',
    inputs: ['RRU.PrbTotDl per cell', 'L1M.RS-SINR per UE', 'RRC.ConnMean per cell', 'Neighbour cell RSRP from UE measurement reports', 'A1 policy from Non-RT RIC'],
    outputs: ['RIC Control Request (E2SM-RC Style 3): trigger HO for selected UEs', 'Handover decisions with target cell specified'],
    expectedGain: '20-30% improvement in cell load variance. 15% increase in average user throughput in congested cells. Reduction in dropped connections during peak hours.',
    realWorldExample: 'Rimedo Labs TS-xApp: monitors 3-sector macro site. At 17:30 peak, downtown Cell-A hits 87% PRB while Cell-B (different azimuth) is at 45%. xApp steers 12 MBB users from Cell-A to Cell-B, restoring Cell-A to 68% PRB. Users maintain >50 Mbps throughput.',
    workingGroup: 'WG1 (use case), WG2 (A1 policy), WG3 (E2 interface)',
  },

  {
    id: 'energy-saving',
    name: 'Energy Saving (ES-rApp + xApp)',
    type: 'xApp+rApp',
    color: '#34d399',
    category: 'energy',
    timescale: '>1 minute (rApp policy), 10ms-1s (xApp execution)',
    ric: 'Both',
    problem: 'Mobile networks consume ~2% of global electricity. Base stations run at full power 24/7 regardless of traffic load, with idle cells consuming 50-60% of peak power. Night-time traffic can be <5% of peak, making full-power operation extremely wasteful.',
    approach: 'ES-rApp in Non-RT RIC analyses historical PM data (hours/days) to identify cells with consistently low load during specific time windows. It generates an A1 energy-saving policy specifying which cells to sleep, when, and the coverage fallback conditions. Near-RT RIC ES-xApp receives the policy and monitors live conditions. When PRB utilisation stays below threshold for the required duration AND neighbour coverage is adequate, it sends E2SM-CCC control to switch off the carrier. On traffic recovery, it wakes the cell.',
    e2Interfaces: ['E2SM-KPM (PRB utilisation, active UE count, RSRP)', 'E2SM-CCC (carrier on/off)', 'E2SM-RC (UE handover before sleep)'],
    a1Policy: 'Energy saving policy: sleep condition (PRB < 5% for 10 min + neighbour coverage), wake condition (neighbour PRB > 60%), excluded time windows, priority cells',
    inputs: ['RRU.PrbTotDl (PRB utilisation)', 'RRC.ConnMean (connected UEs)', 'Neighbour cell RSRP', '7-day PM history from Non-RT RIC', 'A1 energy saving policy'],
    outputs: ['E2SM-RC: HO remaining UEs to coverage cell before sleep', 'E2SM-CCC: CARRIER_OFF (cell sleep)', 'E2SM-CCC: CARRIER_ON (cell wake-up)'],
    expectedGain: '30-40% reduction in base station energy consumption during off-peak. Industry reports: 15-25% overall site energy saving with dynamic sleep. CO2 reduction proportional to energy saved.',
    realWorldExample: 'AirHop + Rimedo Labs multi-vendor demo (2024): ES-rApp (AirHop) + TS-xApp (Rimedo Labs). During 02:00-05:00: 3 cells sleep, 2 remain active for coverage. Energy consumption reduced 38%. When traffic spikes at 06:00 commuter peak, cells re-activate within 2 minutes. No user-visible service interruption.',
    workingGroup: 'WG1 (use case), WG2 (A1 policy), WG3 (E2SM-CCC)',
  },

  {
    id: 'qoe-optimisation',
    name: 'QoE Optimisation (QoE-xApp)',
    type: 'xApp+rApp',
    color: '#f472b6',
    category: 'qoe',
    timescale: '100ms – 1s',
    ric: 'Both',
    problem: 'Network operators have SLA commitments for service quality (MOS > 3.5 for voice, throughput > 10 Mbps for video). Standard RAN schedulers optimise for throughput but do not directly optimise for application-layer QoE. Premium users or services may not get their guaranteed QoE.',
    approach: 'QoE-xApp subscribes to per-UE measurements (RSRP, SINR, throughput, PDCP delay) via E2SM-KPM. It identifies UEs not meeting their QoE target. Based on application type (voice=QCI1, video=QCI6), it requests QoS adjustments: for voice, ensures GBR bearer is maintained; for video, triggers HO to a better cell or requests MCS offset.',
    e2Interfaces: ['E2SM-KPM (UE-level throughput, delay, SINR)', 'E2SM-RC (bearer control, handover trigger, MCS adjustment)'],
    a1Policy: 'QoE policy: per-SNSSAI QoE targets, SLA tiers (premium vs standard), time-sensitive service prioritisation',
    inputs: ['PDCP.ULDelay per UE (latency)', 'DRB.UEThpDl per UE (throughput)', 'L1M.RS-SINR per UE (signal quality)', 'RRC.ConnMean (load)', 'Application QoS requirements from A1'],
    outputs: ['E2SM-RC Style 1: GBR bearer modification (increase bitrate)', 'E2SM-RC Style 3: HO to higher-SINR cell', 'E2SM-RC Style 2: DRX disable for latency-sensitive UE'],
    expectedGain: 'Voice MOS improvement from 3.2 to 3.8 for edge UEs. Video stall rate reduction by 40%. SLA violation rate reduction by 60% for premium tier.',
    realWorldExample: 'Video streaming users during sports event at stadium. QoE-xApp identifies 200 UEs receiving < 4 Mbps (below streaming target). Triggers load balancing HOs to small cells, improves average throughput to 12 Mbps. Video stall rate drops from 15% to 3%.',
    workingGroup: 'WG1 (use case), WG2 (A1 QoE policy), WG3 (E2SM-KPM/RC)',
  },

  {
    id: 'mobility-robustness',
    name: 'Mobility Robustness Optimisation (MRO-xApp)',
    type: 'xApp',
    color: '#fb923c',
    category: 'mobility',
    timescale: '100ms – 1s',
    ric: 'Near-RT RIC',
    problem: 'Too-early handovers (ping-pong) waste radio resources and cause unnecessary signalling. Too-late handovers cause radio link failures and call drops. Static HO parameters (A3 offset, TTT) cannot adapt to dynamic user mobility patterns.',
    approach: 'MRO-xApp monitors HO outcomes via E2SM-KPM (HO success/failure counters, too-early/too-late HO indicators). Using ML or rule-based logic, it adapts A3 offset and Time-to-Trigger (TTT) per cell-pair. Too many too-late HOs → reduce TTT. Too many ping-pongs → increase A3 offset. Can also use E2SM-RC Insert service to intercept HO decisions and modify target cell.',
    e2Interfaces: ['E2SM-KPM (HO.ExeSucc, HO.ExeFail, ping-pong counters)', 'E2SM-RC (Style 3 HO trigger, Insert for HO intercept)'],
    inputs: ['HO.ExeSucc (HO success rate)', 'HO.ExeFail (HO failure rate)', 'RLF.Tot (radio link failure count)', 'HO too-early/too-late counters', 'RSRP at HO trigger point'],
    outputs: ['E2SM-RC: modified A3 offset per cell pair', 'E2SM-RC: modified TTT', 'E2SM-RC: HO to different target cell (Insert intercept)'],
    expectedGain: 'HO failure rate reduction by 30-50%. Ping-pong rate reduction by 40%. RLF rate reduction by 25%. Improvement in high-mobility user experience (trains, highways).',
    realWorldExample: 'Highway coverage: users at 120km/h experience frequent HO drops. MRO-xApp detects 15% too-late HO rate on Cell-A→Cell-B pair. Reduces TTT from 256ms to 64ms for this pair. Too-late HO rate drops to 3%. Users maintain calls throughout highway corridor.',
    workingGroup: 'WG3',
  },

  {
    id: 'massive-mimo',
    name: 'Massive MIMO Beam Optimisation',
    type: 'xApp+rApp',
    color: '#a78bfa',
    category: 'optimisation',
    timescale: '100ms – 1s (beam switching), >1min (beam config)',
    ric: 'Both',
    problem: 'Massive MIMO (64T64R) provides huge capacity gains but requires optimal beam configuration. Static beam grids do not adapt to user distributions that change with time and location (office buildings fill up at 09:00, stadiums fill at game time).',
    approach: 'Beam Management xApp subscribes to per-UE beam quality measurements (L1-RSRP per SSB index) via E2SM-KPM. It identifies sub-optimal beam assignments and either (a) triggers beam switch via E2SM-RC or (b) provides beam configuration recommendations. Non-RT RIC rApp analyses longer-term patterns and updates the beam grid configuration via A1 policy.',
    e2Interfaces: ['E2SM-KPM (L1-RSRP per SSB, CQI per beam)', 'E2SM-RC (beam TCI state update, handover to better beam)'],
    a1Policy: '3D-MIMO configuration policy: beam pattern, azimuth sweep range, time-of-day beam grid',
    inputs: ['L1-RSRP per SSB beam index per UE', 'DRB.UEThpDl (throughput per UE)', 'UE clustering data from Non-RT RIC', 'Time-of-day context'],
    outputs: ['E2SM-RC: TCI state activation (switch serving beam)', 'A1 policy update: new beam grid configuration', 'O1 config: beam azimuth/tilt update via SMO'],
    expectedGain: '15-25% capacity improvement in dense urban areas. 20% reduction in inter-beam interference. Throughput gains at cell edge up to 40% with optimal beam assignment.',
    realWorldExample: 'Stadium deployment: 50,000 users at event. Static beam grid ineffective — most users in upper tiers with specific azimuth. rApp analyses gate-open crowd influx pattern, pre-configures 3D-MIMO beam grid to focus on upper tiers. Capacity increases 30% vs static config.',
    workingGroup: 'WG1 (use case), WG2 (A1 3D-MIMO policy), WG3 (E2SM-RC beam control)',
  },

  {
    id: 'network-slicing',
    name: 'Network Slice Management (Slicing-xApp)',
    type: 'xApp+rApp',
    color: '#22d3ee',
    category: 'slicing',
    timescale: '100ms – 1s',
    ric: 'Both',
    problem: 'Network slices (eMBB, URLLC, mMTC) share the same physical RAN. Static PRB allocation per slice cannot adapt to dynamic traffic — an eMBB slice may be underutilised while URLLC needs more capacity, or vice versa.',
    approach: 'Slicing-xApp monitors per-slice PRB utilisation and throughput via E2SM-KPM. Using E2SM-RC, it adjusts PRB limits per SNSSAI dynamically. Non-RT RIC rApp sets long-term slice priority policies (URLLC always guaranteed minimum 20% PRB, eMBB gets remainder) via A1.',
    e2Interfaces: ['E2SM-KPM (PRB utilisation per SNSSAI, throughput per slice)', 'E2SM-RC (Style 2: PRB allocation per slice)'],
    a1Policy: 'Slice priority policy: guaranteed minimum PRBs per SNSSAI, max PRBs, priority during congestion',
    inputs: ['RRU.PrbTotDl per SNSSAI (slice PRB usage)', 'DRB.UEThpDl per SNSSAI (slice throughput)', 'SLA targets per slice from A1'],
    outputs: ['E2SM-RC: PRB limit adjustment per SNSSAI', 'Slice admission control decisions'],
    expectedGain: 'URLLC SLA violation rate reduced by 70%. eMBB average throughput improved 20% through better PRB utilisation. Slice isolation maintained during congestion.',
    realWorldExample: 'Hospital smart campus: URLLC slice for medical IoT (patient monitors, robotic surgery) + eMBB for staff video. Visitor event causes eMBB surge. Slicing-xApp ensures URLLC slice keeps minimum 25% PRB despite congestion. Medical IoT latency stays < 10ms.',
    workingGroup: 'WG1, WG2, WG3',
  },

  {
    id: 'anomaly-detection',
    name: 'RAN Anomaly Detection (AD-xApp)',
    type: 'xApp',
    color: '#f87171',
    category: 'security',
    timescale: '100ms – 1s',
    ric: 'Near-RT RIC',
    problem: 'RAN anomalies (rogue UEs, IMSI catchers, interference sources, equipment malfunction) degrade performance and security. Manual detection is slow. Statistical KPI thresholds miss subtle anomalies that only ML models can detect.',
    approach: 'AD-xApp runs an ML model (e.g., LSTM autoencoder) on streaming E2SM-KPM data. It learns the normal baseline of KPIs (PRB, SINR, HO rate) per cell and time-of-day. Deviations beyond a learned threshold trigger an anomaly alert. Specific anomaly types: sudden SINR drop (interference), massive RRC connection requests (DoS), unusual measurement reports (IMSI catcher), abnormal HO patterns (signalling attack).',
    e2Interfaces: ['E2SM-KPM (all metrics — broad subscription)', 'E2SM-NI (X2/Xn messages for protocol anomalies)'],
    inputs: ['All E2SM-KPM metrics (wide subscription)', 'X2/Xn messages via E2SM-NI', 'Historical baseline from Non-RT RIC', 'External threat intelligence from A1 enrichment'],
    outputs: ['Anomaly alert to Near-RT RIC management layer', 'Optionally: E2SM-RC control to isolate suspicious UE (barring)', 'Alert forwarded to SMO/NOC via O1 notification'],
    expectedGain: '90%+ anomaly detection rate for known attack patterns. False positive rate < 5% with ML models trained on 30+ days baseline. Detection latency < 1 second from anomaly onset.',
    realWorldExample: 'IMSI catcher detection: rogue base station sends fake paging to force UEs to use lower security. AD-xApp detects unusual measurement report patterns from 50 UEs (all reporting identical RSRP to unknown cell). Alerts NOC within 800ms. O-RAN WG11 threat analysis identifies this as a known attack vector.',
    workingGroup: 'WG3 (E2 interface), WG11 (security use case)',
  },
]

export const USE_CASE_BY_ID: Record<string, OranUseCase> = Object.fromEntries(
  ORAN_USE_CASES.map(uc => [uc.id, uc])
)

export const ORAN_CATEGORIES = [
  { id: 'optimisation', label: 'Optimisation', color: '#60a5fa' },
  { id: 'energy',       label: 'Energy',       color: '#34d399' },
  { id: 'mobility',     label: 'Mobility',     color: '#fb923c' },
  { id: 'qoe',          label: 'QoE',          color: '#f472b6' },
  { id: 'slicing',      label: 'Slicing',      color: '#22d3ee' },
  { id: 'security',     label: 'Security',     color: '#f87171' },
]

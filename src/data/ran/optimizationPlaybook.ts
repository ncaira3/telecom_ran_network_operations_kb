export type Priority = 'critical' | 'high' | 'medium';

export interface InvestigationStep {
  step: number;
  action: string;
  tool: string;
  whatToLook: string;
  ifFoundNext: string;
}

export interface PlaybookEntry {
  id: string;
  title: string;
  emoji: string;
  priority: Priority;
  category: string;
  affectedKpis: string[];
  symptom: string;
  impactOnUsers: string;
  investigationSteps: InvestigationStep[];
  commonCauses: { cause: string; frequency: 'very common' | 'common' | 'occasional' }[];
  quickFixes: string[];
  permanentFixes: string[];
  escalationNote?: string;
}

export const PLAYBOOK: PlaybookEntry[] = [
  {
    id: 'high-drop-rate',
    title: 'High RRC Drop Rate',
    emoji: '📉',
    priority: 'critical',
    category: 'retainability',
    affectedKpis: ['rrcDropRate', 'sessionDropRate', 'retainability'],
    symptom:
      'RRC drop rate exceeds 1.5% on one or more cells. Users are losing their connection to the network mid-session — calls drop, data sessions reset, apps show connectivity errors.',
    impactOnUsers:
      'Users lose calls and data sessions. They must manually reconnect. In bad cases users cannot maintain any connection.',
    investigationSteps: [
      {
        step: 1,
        action: 'Check hardware alarms on the affected cells',
        tool: 'ENM / NetAct Alarm Viewer',
        whatToLook: 'Active RRUS or BBU alarms — hardware faults are a primary cause of high drop rates',
        ifFoundNext:
          'Resolve the hardware alarm first: attempt remote reset, then dispatch field engineer if remote action fails',
      },
      {
        step: 2,
        action: 'Check RSRP and SINR distribution on the affected cell',
        tool: 'PM counter RSRP/SINR distribution histograms in NMS',
        whatToLook:
          'High proportion of samples below RSRP -110 dBm or SINR below 0 dB — indicates coverage problem at cell edge',
        ifFoundNext:
          'Proceed to coverage improvement: check antenna tilt/azimuth, identify if a neighbour gap is causing the edge issue',
      },
      {
        step: 3,
        action: 'Check uplink interference level on the cell',
        tool: 'UL SINR counters and interference floor measurement in NMS',
        whatToLook: 'UL SINR below 5 dB or rising interference floor — high UL BLER causes retransmissions leading to drops',
        ifFoundNext:
          'Investigate interference source: check TDD config, search for illegal boosters, inspect antenna passive system for PIM',
      },
      {
        step: 4,
        action: 'Check neighbour list completeness for the affected cell',
        tool: 'ANR audit report or neighbour relation table in NMS',
        whatToLook:
          'Missing neighbour relations — a UE with no valid neighbour to hand over to will drop instead of performing HO',
        ifFoundNext: 'Add the missing neighbour relation manually or trigger ANR optimisation to discover neighbours automatically',
      },
      {
        step: 5,
        action: 'Check X2/Xn interface status between the cell and its neighbours',
        tool: 'X2/Xn interface monitoring in NMS or transport layer dashboard',
        whatToLook: 'Interface down or high packet loss on X2/Xn — a broken interface prevents handover execution causing drop',
        ifFoundNext:
          'Escalate to transport team to restore the interface; as interim, remove the failing neighbour from active HO list',
      },
      {
        step: 6,
        action: 'Check HO too-late counters on the cell',
        tool: 'PM counter pmHoExeSuccInterFreq and HO too-late/too-early event counters',
        whatToLook:
          'High HO too-late ratio means UE is handing over at dangerously low RSRP — the HO trigger is set too conservatively',
        ifFoundNext: 'Reduce A3 offset (e.g. from 3 dB to 2 dB) or reduce TTT (e.g. from 256 ms to 128 ms) on the source cell',
      },
      {
        step: 7,
        action: 'Analyse drive test or MDT data to identify geographic drop hot spots',
        tool: 'Drive test tool (TEMS/Nemo) or MDT analysis in NMS',
        whatToLook:
          'Cluster of drops in a specific geographic location — pinpoints whether the problem is hardware, coverage or interference',
        ifFoundNext:
          'Map drop locations against cell coverage predictions; determine if gap filling (tilt change, new site) is required',
      },
    ],
    commonCauses: [
      { cause: 'Poor coverage at cell edge leaving UE with no signal', frequency: 'very common' },
      { cause: 'Missing neighbour relation causing handover-to-drop', frequency: 'very common' },
      { cause: 'Hardware fault on RRU or BBU', frequency: 'common' },
      { cause: 'Uplink interference from external source (booster, PIM)', frequency: 'occasional' },
      { cause: 'Timer misconfiguration — T310 or T311 too short', frequency: 'occasional' },
    ],
    quickFixes: [
      'Add missing neighbour relations via ANR to allow UE to hand over instead of dropping',
      'Reduce A3 TTT from 256 ms to 128 ms to trigger HO earlier before signal deteriorates',
      'Check and clear active hardware alarms — attempt remote BBU/RRU reset first',
    ],
    permanentFixes: [
      'Adjust antenna mechanical or electrical tilt to extend coverage and reduce cell-edge area',
      'Deploy a new site or small cell to fill the coverage gap causing edge drops',
      'Replace faulty hardware identified during alarm investigation',
      'Investigate and remove the interference source causing high UL BLER',
    ],
    escalationNote:
      'If drop rate exceeds 5% and hardware is healthy, escalate to vendor with PM counters and drive test data for software investigation',
  },
  {
    id: 'low-dl-throughput',
    title: 'Low DL User Throughput',
    emoji: '🐌',
    priority: 'high',
    category: 'integrity',
    affectedKpis: ['dlUserThroughput', 'dlPrbUtilisation', 'cqiMean', 'dlBler'],
    symptom:
      'DL average user throughput is more than 30% below benchmark for similar cells. Users report slow internet speeds on speed tests and streaming.',
    impactOnUsers:
      'Slow downloads, buffering video, slow web page loads. Users may complain about network quality or switch to competitor.',
    investigationSteps: [
      {
        step: 1,
        action: 'Check DL PRB utilisation on the affected cell',
        tool: 'DL PRB utilisation PM counter in NMS',
        whatToLook:
          'PRB utilisation consistently above 80% — the cell is congested and cannot serve more data regardless of signal quality',
        ifFoundNext:
          'If congested: consider activating carrier aggregation, offloading to adjacent cells, or deploying additional spectrum',
      },
      {
        step: 2,
        action: 'Check CQI distribution histogram',
        tool: 'CQI distribution PM counter histograms in NMS',
        whatToLook:
          'Mean CQI below 7 — low CQI forces the scheduler to use low-order MCS, directly limiting throughput per PRB',
        ifFoundNext:
          'Investigate radio environment: check antenna configuration, tilt, and azimuth; look for interference degrading received quality',
      },
      {
        step: 3,
        action: 'Check DL HARQ NACK ratio (BLER)',
        tool: 'DL HARQ NACK ratio counter in NMS',
        whatToLook:
          'DL BLER consistently above 25% on first transmission — too many retransmissions are wasting radio resources',
        ifFoundNext:
          'Identify cause of high BLER: interference, poor coverage, or mismatched scheduler settings; check SINR distribution',
      },
      {
        step: 4,
        action: 'Check MIMO rank distribution for the cell',
        tool: 'DL rank indication (RI) distribution PM counter',
        whatToLook:
          'Rank 1 dominant (>70% of samples) on a cell configured for rank-2 or higher — MIMO spatial multiplexing is not working',
        ifFoundNext:
          'Inspect antenna port connections and check antenna cross-polarisation and port calibration; check UE capability reporting',
      },
      {
        step: 5,
        action: 'Check 256QAM modulation usage ratio',
        tool: 'MCS distribution PM counter in NMS',
        whatToLook:
          'Very low 256QAM usage in cells that should have good SINR — suggests MCS limitation or scheduler misconfiguration',
        ifFoundNext:
          'Verify 256QAM is enabled in cell parameters and that UE 256QAM capability is being utilised; check feature licence',
      },
      {
        step: 6,
        action: 'Check for inter-cell interference affecting CQI',
        tool: 'SINR distribution PM counters and inter-cell interference matrix in SON tool',
        whatToLook: 'High SINR variance or persistently low SINR — neighbouring cells on same frequency may be causing interference',
        ifFoundNext:
          'Apply ICIC or eICIC features; adjust antenna patterns to reduce inter-cell interference; review frequency planning',
      },
      {
        step: 7,
        action: 'Check backhaul utilisation at the site',
        tool: 'Transport monitoring system or SNMP on backhaul router',
        whatToLook:
          'Backhaul link utilisation above 80% or packet loss on the backhaul — saturated backhaul limits all users at the site',
        ifFoundNext:
          'Engage transport team to increase backhaul capacity; as interim, apply QoS prioritisation for high-priority traffic',
      },
    ],
    commonCauses: [
      { cause: 'Cell congestion — high PRB utilisation leaving no resources for throughput', frequency: 'very common' },
      { cause: 'Poor SINR and low CQI due to coverage or interference', frequency: 'very common' },
      { cause: 'MIMO not working due to antenna port issue', frequency: 'common' },
      { cause: 'Backhaul saturation limiting site throughput', frequency: 'occasional' },
    ],
    quickFixes: [
      'If congested: activate carrier aggregation or enable additional component carrier',
      'If poor CQI: check antenna configuration — verify tilt and azimuth match planning tool target',
      'If MIMO broken: check antenna port connections and run calibration procedure',
    ],
    permanentFixes: [
      'Deploy additional spectrum or carrier to relieve congestion',
      'Adjust antenna configuration to improve SINR across cell coverage area',
      'Upgrade backhaul capacity to remove transport bottleneck',
      'Deploy new small cell to offload traffic from congested macro cell',
    ],
  },
  {
    id: 'coverage-hole',
    title: 'Coverage Hole / Poor RSRP Area',
    emoji: '🕳️',
    priority: 'high',
    category: 'coverage',
    affectedKpis: ['rsrpMean', 'coverageReliability', 'rrcSetupSuccessRate'],
    symptom:
      'Drive test or MDT data shows RSRP below -110 dBm in an area that should be covered by the network. Users in this area cannot connect or have very poor quality.',
    impactOnUsers:
      'Users in the affected area have no service or are unable to complete calls and data sessions. Dead spots damage customer perception and may trigger complaints.',
    investigationSteps: [
      {
        step: 1,
        action: 'Confirm the coverage hole by overlaying drive test on the planning tool prediction',
        tool: 'Atoll or Planet coverage planning tool vs drive test data overlay',
        whatToLook:
          'Discrepancy between predicted coverage and actual measured RSRP — confirms the hole is real and locates its exact extent',
        ifFoundNext:
          'Identify which cells are supposed to serve the gap area; check their configuration and operational status',
      },
      {
        step: 2,
        action: 'Check whether surrounding cells are transmitting at expected power',
        tool: 'TX power configuration in NMS element manager',
        whatToLook:
          'TX power set below nominal value — an accidental power reduction on a neighbour cell can create a shadow gap',
        ifFoundNext: 'Restore TX power to planned value; re-measure to confirm hole is resolved',
      },
      {
        step: 3,
        action: 'Check antenna tilt settings on cells that should cover the gap area',
        tool: 'RET (remote electrical tilt) configuration in NMS or AISG controller',
        whatToLook:
          'Over-tilted antennas — excessive downtilt concentrates energy close to the site and shortens coverage range',
        ifFoundNext:
          'Reduce electrical tilt by 2-3 degrees on the cell facing the gap; monitor RSRP improvement with a second drive test',
      },
      {
        step: 4,
        action: 'Check whether a nearby cell is down or degraded reducing its coverage footprint',
        tool: 'Cell availability dashboard in NMS',
        whatToLook:
          'Adjacent cell showing low availability or in alarm state — its reduced coverage is leaving a gap in the network',
        ifFoundNext: 'Restore the degraded cell; gap should close automatically once the cell is healthy',
      },
      {
        step: 5,
        action: 'Check for terrain or new building blockage causing signal shadow',
        tool: 'Site survey report and 3D building model in planning tool',
        whatToLook:
          'New building or elevated terrain feature blocking the line of sight from surrounding cells to the gap area',
        ifFoundNext:
          'Update planning tool with new clutter; assess whether antenna height increase or new site candidate resolves the shadow',
      },
      {
        step: 6,
        action: 'Run a link budget calculation for the gap area to determine feasibility of filling with existing sites',
        tool: 'Planning tool link budget calculator',
        whatToLook:
          'Whether any existing site has enough link budget margin to reach the gap — if not, a new site is required',
        ifFoundNext:
          'If existing sites can reach: tune tilt/power; if they cannot: raise a new site request with location and coverage requirement',
      },
    ],
    commonCauses: [
      { cause: 'Antenna over-tilted reducing coverage range below design intent', frequency: 'very common' },
      { cause: 'Neighbour cell down or degraded creating a gap in its coverage area', frequency: 'common' },
      { cause: 'New building or terrain feature blocking signal propagation', frequency: 'occasional' },
      { cause: 'Initial network planning error leaving area under-served', frequency: 'occasional' },
    ],
    quickFixes: [
      'Reduce electrical tilt by 2-3 degrees on surrounding cells facing the gap area',
      'Increase TX power on cells with available headroom to extend their range into the gap',
      'Add a new neighbour relation pointing into the gap area to help UEs find service',
    ],
    permanentFixes: [
      'Deploy a new macro or micro site at a location that provides line-of-sight into the gap',
      'Install an outdoor small cell or lamp-post antenna to fill localised urban coverage gaps',
      'Deploy an indoor DAS or repeater if the gap is inside a building or underground area',
    ],
  },
  {
    id: 'handover-failure',
    title: 'Handover Failures / HO Drop',
    emoji: '✈️',
    priority: 'high',
    category: 'mobility',
    affectedKpis: ['hoSuccessRate', 'hoDropRate', 'mobilityPerformance'],
    symptom:
      'Handover success rate is below 97% or HO-related drop rate is above 0.5%. Users are dropping during mobility — on trains, in cars, walking between buildings.',
    impactOnUsers:
      'Users experience call drops and data session resets specifically when they are moving. Perceived quality is poor for commuters and drivers.',
    investigationSteps: [
      {
        step: 1,
        action: 'Identify the specific source-to-target cell pairs that are failing',
        tool: 'HO pair analysis in NMS or SON MRO dashboard',
        whatToLook:
          'One or two specific cell pairs accounting for the majority of failures — points to a targeted problem rather than systemic issue',
        ifFoundNext:
          'Focus subsequent steps on the identified failing pairs; check interface, load, and parameter settings for those cells specifically',
      },
      {
        step: 2,
        action: 'Check X2/Xn interface status between the failing cell pair',
        tool: 'X2/Xn interface monitoring in NMS or transport dashboard',
        whatToLook:
          'Interface showing as down, flapping, or with high latency — a broken X2/Xn forces HO to go via core, increasing failure probability',
        ifFoundNext:
          'Engage transport team to restore X2/Xn interface; check IP routing between nodes; as interim, switch to S1/N2-based HO',
      },
      {
        step: 3,
        action: 'Check target cell load at the time of HO failures',
        tool: 'Target cell PRB utilisation PM counter — check time series aligned with HO failure timestamps',
        whatToLook:
          'Target cell PRB utilisation above 90% during failure periods — an overloaded cell rejects incoming HO requests',
        ifFoundNext:
          'Apply admission control threshold tuning on target cell; consider load balancing or activating additional carrier on target',
      },
      {
        step: 4,
        action: 'Check HO timing counters for too-late and too-early events',
        tool: 'pmHoExeSuccInterFreq counter and HO too-late / too-early event counters in NMS',
        whatToLook:
          'High too-late ratio means UE is handing over at very low RSRP on source cell — the trigger threshold is too conservative',
        ifFoundNext:
          'Reduce A3 offset from 3 dB to 2 dB or reduce TTT from 256 ms to 128 ms on the source cell; monitor HO success rate',
      },
      {
        step: 5,
        action: 'Check RSRP at the point where HO is being triggered using MDT data',
        tool: 'MDT analysis in NMS — check connected mode MDT HO trigger RSRP values',
        whatToLook:
          'HO being triggered at RSRP below -110 dBm — UE is staying on source cell too long and link quality is too poor to complete HO',
        ifFoundNext:
          'Confirm too-late finding and apply A3/TTT parameter change; also check for coverage continuity along the failing corridor',
      },
    ],
    commonCauses: [
      { cause: 'X2/Xn interface failure between source and target cell', frequency: 'very common' },
      { cause: 'HO too late — A3 offset or TTT set too conservatively', frequency: 'very common' },
      { cause: 'Target cell congested — admission control rejecting HO request', frequency: 'common' },
      { cause: 'Missing neighbour relation causing no valid HO target', frequency: 'common' },
    ],
    quickFixes: [
      'Restore X2/Xn interface between the failing cell pair — contact transport team immediately',
      'Reduce A3 offset from 3 dB to 2 dB to trigger HO earlier while signal quality is still adequate',
      'Reduce TTT (time-to-trigger) from 256 ms to 128 ms to speed up HO execution',
      'Add the missing neighbour relation for the cell pair that is failing',
    ],
    permanentFixes: [
      'Deploy direct X2/Xn peering between sites that currently route via core',
      'Redesign HO parameters along key mobility corridors using SON MRO optimisation',
      'Improve coverage continuity along roads and rail corridors to eliminate coverage gaps that force late HO',
    ],
  },
  {
    id: 'uplink-interference',
    title: 'Uplink Interference',
    emoji: '📻',
    priority: 'high',
    category: 'integrity',
    affectedKpis: ['ulSinr', 'ulBler', 'ulUserThroughput'],
    symptom:
      'UL SINR is consistently below 5 dB on specific cells. UL BLER exceeds 20%. UL throughput is significantly below DL throughput. The problem may follow a time-of-day pattern.',
    impactOnUsers:
      'Users experience poor upload speeds, voice quality issues on VoLTE, and difficulty completing file uploads. Affected users may see good DL speed but poor UL speed on speed tests.',
    investigationSteps: [
      {
        step: 1,
        action: 'Check the UL interference floor trend over the past 7 days',
        tool: 'UL SINR distribution PM counters and UL interference floor statistics in NMS',
        whatToLook:
          'Rising interference floor or consistently elevated noise — distinguishes between a new interferer and a long-standing issue',
        ifFoundNext:
          'If recently started: investigate what changed nearby (new building, new operator equipment); if long-standing: check for PIM',
      },
      {
        step: 2,
        action: 'Compare interference level between sectors on the same site',
        tool: 'Sector-by-sector SINR comparison in NMS PM data',
        whatToLook:
          'Interference on only one or two sectors — the azimuth direction of the affected sector points toward the interference source',
        ifFoundNext:
          'Drive in the direction the affected sector faces with a spectrum analyser; look for sources of spurious emissions',
      },
      {
        step: 3,
        action: 'Check for illegal or unregistered repeaters and boosters in the area',
        tool: 'Drive test with spectrum analyser and direction-finding equipment',
        whatToLook:
          'Spurious signals or broadband noise at the licensed frequency band — boosters often cause wideband UL interference',
        ifFoundNext:
          'Document the measurement evidence with GPS coordinates; report to spectrum regulator and network security team',
      },
      {
        step: 4,
        action: 'Check TDD frame configuration and guard period alignment with neighbouring operators',
        tool: 'TDD configuration audit in NMS and coordination with neighbouring operator NOC',
        whatToLook:
          'Misaligned TDD guard periods between operators — if one operator transmits DL while the other expects UL, it causes interference',
        ifFoundNext:
          'Coordinate TDD frame structure alignment with the neighbouring operator; this typically requires regulatory coordination',
      },
      {
        step: 5,
        action: 'Check whether interference level correlates with specific time windows',
        tool: 'PM counter time series analysis — plot UL SINR by hour of day and day of week',
        whatToLook:
          'Interference high during business hours only — strongly suggests a specific nearby source such as industrial equipment or an office booster',
        ifFoundNext:
          'Visit the site or use direction-finding drive test during peak interference hours to physically locate the source',
      },
    ],
    commonCauses: [
      { cause: 'Illegal repeater or signal booster operating on licensed frequency', frequency: 'very common' },
      { cause: 'Neighbouring operator TDD frame misconfiguration causing DL-to-UL interference', frequency: 'common' },
      { cause: 'Passive intermodulation (PIM) from corroded or damaged antenna passive components', frequency: 'occasional' },
    ],
    quickFixes: [
      'If PIM is suspected: clean all antenna feeder connectors and inspect passive components for damage or corrosion',
      'If an illegal booster is found: coordinate with spectrum regulator for enforcement action',
      'If TDD mismatch: contact neighbouring operator NOC to align TDD frame configuration',
    ],
    permanentFixes: [
      'Install interference rejection filters (band-specific) on affected antenna ports',
      'Replace aged or damaged passive antenna system components',
      'Work with the national spectrum regulator to enforce removal of illegal boosters in the area',
    ],
    escalationNote:
      'Persistent external interference that cannot be resolved internally should be reported to the national spectrum regulator (Ofcom, FCC, etc.) with measurement evidence including spectrum plots and GPS coordinates',
  },
  {
    id: 'site-down',
    title: 'Site Down / Multiple Cell Outage',
    emoji: '🔴',
    priority: 'critical',
    category: 'availability',
    affectedKpis: ['cellAvailability', 'siteAvailability', 'networkCoverage'],
    symptom:
      'All cells on a site show zero availability in the KPI dashboard. The alarm management system shows active major or critical alarms. Users in the coverage area have no service at all.',
    impactOnUsers:
      'Complete loss of service for all users in the coverage area of the site. Voice calls, data sessions, and emergency services cannot connect. Impact is high if site covers a dense urban area.',
    investigationSteps: [
      {
        step: 1,
        action: 'Check power alarms on the site immediately',
        tool: 'Alarm management system and SCADA power monitoring',
        whatToLook:
          'Grid power failure, UPS fault, or rectifier alarm — power failure is the single most common cause of complete site outage',
        ifFoundNext:
          'Contact utility provider if grid failure; dispatch engineer to check UPS and battery backup; check generator fuel if applicable',
      },
      {
        step: 2,
        action: 'Check backhaul link status for the site',
        tool: 'Transport management system — check fibre link or microwave hop status',
        whatToLook:
          'Fibre cut alarm or microwave link fade/failure — a backhaul outage disconnects the site from core even if radio is healthy',
        ifFoundNext:
          'Engage transport team immediately; check for planned maintenance that may have caused the outage; request restoration ETA',
      },
      {
        step: 3,
        action: 'Attempt a remote restart of the BBU',
        tool: 'NMS element manager — remote reset command on the node',
        whatToLook:
          'Whether the node responds to management plane commands — if it does, a software hang can often be cleared by a restart',
        ifFoundNext:
          'If restart succeeds and cells come back: monitor for recurrence; if restart fails: physical inspection is required',
      },
      {
        step: 4,
        action: 'Check environmental alarms on the site',
        tool: 'Environmental monitoring system (temperature, door open, smoke)',
        whatToLook:
          'Overtemperature alarm or door open alarm — overheating triggers automatic equipment shutdown to prevent hardware damage',
        ifFoundNext:
          'If overheating: check cooling system (air conditioning unit) and verify ventilation is not blocked; dispatch engineer',
      },
      {
        step: 5,
        action: 'Check the maintenance calendar for the site',
        tool: 'Planned maintenance calendar in change management system',
        whatToLook:
          'Active maintenance window that may legitimately have the site offline — avoids unnecessary escalation',
        ifFoundNext:
          'If in maintenance window: monitor for restoration at planned time; if overrunning: contact the maintenance crew directly',
      },
      {
        step: 6,
        action: 'If no remote resolution is possible, dispatch a field engineer',
        tool: 'Field dispatch and work order management system',
        whatToLook:
          'Physical evidence of power failure, hardware damage, vandalism, or cable disconnection that remote tools cannot detect',
        ifFoundNext:
          'Field engineer to report findings; prepare for hardware replacement if BBU or RRU is physically damaged',
      },
    ],
    commonCauses: [
      { cause: 'Power failure — grid outage or UPS / rectifier fault', frequency: 'very common' },
      { cause: 'Backhaul outage — fibre cut or microwave link failure', frequency: 'very common' },
      { cause: 'Hardware failure on BBU or RRU requiring replacement', frequency: 'common' },
      { cause: 'Software crash on BBU requiring node restart', frequency: 'occasional' },
    ],
    quickFixes: [
      'Attempt remote BBU restart via NMS — resolves software hangs without dispatching an engineer',
      'If power failure: contact grid utility provider and check UPS battery status remotely',
      'If backhaul down: engage transport team and request immediate restoration priority',
    ],
    permanentFixes: [
      'Install generator backup for sites in areas with unstable grid power',
      'Upgrade UPS battery capacity to extend autonomous operation time',
      'Deploy redundant backhaul path (fibre + microwave) for critical sites',
      'Replace end-of-life hardware proactively based on MTBF data',
    ],
    escalationNote:
      'If site is not restored within 2 hours, escalate to NOC duty manager and vendor field support for emergency hardware dispatch. Critical sites such as hospitals, airports, and emergency services sites may trigger SLA penalties and require immediate management notification',
  },
  {
    id: 'ping-pong-handover',
    title: 'HO Ping-Pong / Excessive Re-Handovers',
    emoji: '🏓',
    priority: 'medium',
    category: 'mobility',
    affectedKpis: ['hoRate', 'pingPongRate', 'rrcDropRate'],
    symptom:
      'A UE hands over from cell A to cell B and then immediately hands back to cell A within a few seconds. The ping-pong HO counter shows values significantly above baseline. This wastes radio resources and increases the risk of a drop on each unnecessary handover.',
    impactOnUsers:
      'Users experience brief interruptions as their connection bounces between cells. In severe cases the repeated handovers lead to a drop. Battery drain on user devices increases due to frequent reconfigurations.',
    investigationSteps: [
      {
        step: 1,
        action: 'Identify the specific cell pairs involved in ping-pong events',
        tool: 'Ping-pong HO counter analysis in SON MRO dashboard or NMS',
        whatToLook:
          'Cell pairs with ping-pong ratio above 5% — these are the pairs where A3 offset or TTT needs adjusting',
        ifFoundNext:
          'Focus parameter tuning on the identified cell pair; check if the cells are adjacent or overlapping heavily',
      },
      {
        step: 2,
        action: 'Check the coverage overlap between the ping-pong cell pair',
        tool: 'Coverage planning tool — plot serving cell footprint overlay for the two cells',
        whatToLook:
          'Large coverage overlap area where both cells serve at similar RSRP — a UE in this zone triggers rapid ping-pong',
        ifFoundNext:
          'If overlap is excessive: consider antenna re-tilt or power adjustment to reduce the overlap zone',
      },
      {
        step: 3,
        action: 'Check A3 offset and TTT settings on both cells in the ping-pong pair',
        tool: 'NMS RRM parameter configuration for the affected cells',
        whatToLook:
          'A3 offset below 2 dB or TTT below 64 ms — too aggressive trigger settings cause HO to fire on transient signal fluctuations',
        ifFoundNext:
          'Increase A3 offset to 3 dB and TTT to 128 ms on the cells involved; re-check ping-pong counter after one week',
      },
      {
        step: 4,
        action: 'Check whether SON MRO (Mobility Robustness Optimisation) is active on the cells',
        tool: 'SON MRO function status in SON management platform',
        whatToLook:
          'MRO not enabled or MRO acting in a conflicting direction to manual changes — MRO should be resolving ping-pong automatically',
        ifFoundNext:
          'Enable SON MRO on the affected cells; if already enabled, check MRO audit log for conflicting adjustments',
      },
    ],
    commonCauses: [
      { cause: 'A3 offset too low causing HO to trigger on signal fluctuations', frequency: 'very common' },
      { cause: 'Large coverage overlap zone between adjacent cells', frequency: 'very common' },
      { cause: 'TTT too short — HO triggered before signal trend is confirmed', frequency: 'common' },
      { cause: 'SON MRO not active or misconfigured', frequency: 'occasional' },
    ],
    quickFixes: [
      'Increase A3 offset to 3 dB on the cells involved in the ping-pong pair',
      'Increase TTT to 128 ms or 256 ms to require sustained signal difference before HO triggers',
      'Enable SON MRO to automate ongoing HO parameter optimisation for the cell pair',
    ],
    permanentFixes: [
      'Reduce coverage overlap by adjusting antenna tilt on the cells sharing the ping-pong zone',
      'Deploy SON MRO across the network to continuously tune HO parameters and prevent ping-pong',
      'Review frequency layer usage — offload UEs to a dedicated mobility layer to reduce same-layer ping-pong',
    ],
  },
  {
    id: 'prb-congestion',
    title: 'PRB Congestion / Cell Overload',
    emoji: '🚦',
    priority: 'high',
    category: 'capacity',
    affectedKpis: ['dlPrbUtilisation', 'ulPrbUtilisation', 'dlUserThroughput', 'scheduledUsers'],
    symptom:
      'DL or UL PRB utilisation is above 85% for more than 30% of busy-hour samples. Average user throughput in the cell is well below network benchmark. The problem is worst during peak hours and improves at night.',
    impactOnUsers:
      'Users in the congested cell experience slow data speeds during busy periods. Video streaming buffers, web pages load slowly, and VoIP quality degrades. The cell cannot accept additional traffic without impacting existing users.',
    investigationSteps: [
      {
        step: 1,
        action: 'Confirm congestion by plotting PRB utilisation over 24 hours for multiple days',
        tool: 'DL/UL PRB utilisation time series in NMS PM dashboard',
        whatToLook:
          'Consistent peak above 85% during busy hours (e.g. 08:00–10:00 and 17:00–20:00) — confirms traffic-driven congestion',
        ifFoundNext:
          'Quantify how many hours per day the cell exceeds 80% threshold; this determines urgency of capacity addition',
      },
      {
        step: 2,
        action: 'Check the number of connected users and active data sessions during the peak period',
        tool: 'Active UE counter and connected UE time series in NMS',
        whatToLook:
          'User count above cell design capacity — determines whether congestion is from too many users or inefficient resource use',
        ifFoundNext:
          'If high user count: check whether nearby cells are under-utilised and could absorb traffic via load balancing',
      },
      {
        step: 3,
        action: 'Check whether carrier aggregation (CA) is active and providing additional capacity',
        tool: 'CA activation ratio counter in NMS',
        whatToLook:
          'Low CA activation percentage in an area with CA-capable UEs and licensed secondary carriers — CA capacity is not being used',
        ifFoundNext:
          'Verify CA feature is enabled and CA band combination is configured; check if secondary carrier is blocked or degraded',
      },
      {
        step: 4,
        action: 'Check load balancing configuration with adjacent cells',
        tool: 'SON load balancing (LB) configuration in SON management platform and LB event counters',
        whatToLook:
          'Load balancing not triggering despite high utilisation, or LB offloading to cells that are also congested',
        ifFoundNext:
          'Tune LB parameters to offload at a lower PRB threshold (e.g. trigger at 75% instead of 90%); verify target cells have capacity',
      },
      {
        step: 5,
        action: 'Check spectrum usage — are all available carriers and bands being utilised',
        tool: 'Licensed spectrum inventory and cell carrier configuration in NMS',
        whatToLook:
          'Available spectrum or licensed carriers that are not deployed or not active on the congested cell',
        ifFoundNext:
          'Activate unused spectrum or additional carrier on the site; this may require a configuration change and brief outage',
      },
    ],
    commonCauses: [
      { cause: 'Organic traffic growth exceeding cell capacity without capacity additions', frequency: 'very common' },
      { cause: 'Carrier aggregation not active or secondary carrier not configured', frequency: 'common' },
      { cause: 'Load balancing not tuned to offload traffic to adjacent cells', frequency: 'common' },
      { cause: 'Single high-volume user or application monopolising PRBs', frequency: 'occasional' },
    ],
    quickFixes: [
      'Enable or tune SON load balancing to redirect some users to adjacent cells with available capacity',
      'Activate carrier aggregation if secondary carriers are available and licensed',
      'Apply traffic shaping or fair scheduler policy to prevent single users monopolising PRBs',
    ],
    permanentFixes: [
      'Deploy additional spectrum or new carrier frequency at the congested site',
      'Add a new co-located small cell to absorb indoor and short-range traffic',
      'Deploy new macro site to split the coverage area and reduce per-cell load',
      'Upgrade to Massive MIMO to increase spectral efficiency and serve more users per PRB',
    ],
  },
  {
    id: 'volte-quality',
    title: 'VoLTE Voice Quality / Low MOS',
    emoji: '🎙️',
    priority: 'high',
    category: 'voice-quality',
    affectedKpis: ['vosMos', 'volteDlPer', 'volteUlPer', 'volteDropRate'],
    symptom:
      'VoLTE Mean Opinion Score (MOS) is below 3.5 in affected cells or corridors. Users report robotic or choppy voice, one-way audio, echo, or frequent call drops during voice calls.',
    impactOnUsers:
      'Calls sound poor quality or unintelligible. Users may experience one-way audio where they can hear the other party but cannot be heard. In severe cases calls drop entirely. This is a high-visibility issue with direct customer complaints.',
    investigationSteps: [
      {
        step: 1,
        action: 'Check VoLTE DL and UL packet error rate (PER) on affected cells',
        tool: 'VoLTE DL/UL PER PM counters in NMS or IMS voice quality dashboard',
        whatToLook:
          'PER above 1% for VoLTE GBR bearer — packet loss in the radio layer is the most direct cause of poor voice MOS',
        ifFoundNext:
          'Investigate why radio PER is high: check DL/UL SINR, BLER, and whether QoS marking is correctly prioritising VoLTE bearer',
      },
      {
        step: 2,
        action: 'Check QoS bearer configuration — verify GBR bearer is correctly established for VoLTE',
        tool: 'NMS dedicated bearer configuration and QCI/ARP settings',
        whatToLook:
          'VoLTE using best-effort bearer (QCI 9) instead of GBR bearer (QCI 1) — if GBR bearer is not established voice gets no priority',
        ifFoundNext:
          'Check IMS and P-CSCF for correct bearer establishment; verify UE VoLTE capability flag is set; check GBR admission control',
      },
      {
        step: 3,
        action: 'Check VoLTE jitter and delay on the backhaul path',
        tool: 'Transport quality monitoring (OAM or NetAct) — check latency and jitter on S1/N3 path',
        whatToLook:
          'Backhaul latency above 30 ms one-way or jitter above 10 ms — transport delay causes voice codec buffer issues and choppy audio',
        ifFoundNext:
          'Engage transport team; verify QoS DSCP marking is set correctly on VoLTE traffic in the backhaul network',
      },
      {
        step: 4,
        action: 'Check radio resource scheduling priority for VoLTE GBR bearers',
        tool: 'Scheduler priority configuration in NMS — check QCI 1 scheduling weight',
        whatToLook:
          'QCI 1 GBR bearer not getting scheduling priority over data bearers — in a loaded cell, data dominates and voice starves',
        ifFoundNext:
          'Verify QCI scheduling weights and prioritisation rules; QCI 1 should always be scheduled before QCI 6-9 in the scheduler',
      },
      {
        step: 5,
        action: 'Check SRVCC success rate — failed SRVCC causes VoLTE call to drop at coverage boundary',
        tool: 'SRVCC success rate PM counter in NMS',
        whatToLook:
          'SRVCC success rate below 95% — poor SRVCC performance causes VoLTE calls to drop when moving into 2G/3G coverage area',
        ifFoundNext:
          'Investigate SRVCC failures separately using the SRVCC failure playbook entry; check IMS anchor and ATCF/ATGW configuration',
      },
    ],
    commonCauses: [
      { cause: 'Poor radio conditions causing high VoLTE GBR bearer packet error rate', frequency: 'very common' },
      { cause: 'GBR bearer not established — VoLTE falling back to best-effort QCI', frequency: 'common' },
      { cause: 'Backhaul jitter or latency impacting voice codec performance', frequency: 'common' },
      { cause: 'Scheduler not prioritising QCI 1 GBR bearer in congested cells', frequency: 'occasional' },
    ],
    quickFixes: [
      'Verify QCI 1 GBR dedicated bearer is being established for all VoLTE sessions via IMS log check',
      'Confirm QoS DSCP marking is applied correctly on VoLTE traffic end-to-end through the backhaul',
      'Check scheduler priority configuration and ensure QCI 1 has highest weight',
    ],
    permanentFixes: [
      'Improve radio coverage and SINR in areas with consistently poor MOS scores',
      'Deploy VoLTE-specific admission control to protect voice quality under high load',
      'Upgrade backhaul to reduce latency and jitter on voice traffic path',
      'Ensure robust LTE coverage before disabling 2G/3G to avoid poor SRVCC performance',
    ],
    escalationNote:
      'If MOS below 3.0 persists after radio and transport checks, escalate to IMS team with signalling traces to check P-CSCF and media gateway configuration',
  },
  {
    id: 'pci-collision-confusion',
    title: 'PCI Collision / PCI Confusion Interference',
    emoji: '🎯',
    priority: 'medium',
    category: 'interference',
    affectedKpis: ['dlSinr', 'rrcDropRate', 'hoSuccessRate'],
    symptom:
      'A cluster of cells or a new site shows abnormally poor SINR, high drop rate, and failed handovers despite good RF conditions. Investigating reveals two cells with the same PCI are visible from the same UE location.',
    impactOnUsers:
      'Users in areas where PCI collision or confusion occurs experience poor data speeds, dropped calls, and failed handovers. The problem is often not obvious and may be reported as general poor network quality in an area.',
    investigationSteps: [
      {
        step: 1,
        action: 'Run a PCI collision and confusion audit for the affected area',
        tool: 'SON PCI management tool or NMS PCI audit report',
        whatToLook:
          'PCI collision: two neighbouring cells share the same PCI. PCI confusion: a cell and its neighbour both have a neighbour with the same PCI',
        ifFoundNext:
          'List all collision and confusion pairs; prioritise by severity (collision is worse than confusion) and proximity to the symptom area',
      },
      {
        step: 2,
        action: 'Confirm the PCI collision by drive test in the affected area',
        tool: 'Drive test tool (TEMS/Nemo) with PCI measurement overlay',
        whatToLook:
          'Two cells with the same PCI both measurable from the same location — UE cannot distinguish them; SINR degrades severely',
        ifFoundNext:
          'Identify which cell PCI should be changed: choose the cell with fewer neighbours and less traffic impact',
      },
      {
        step: 3,
        action: 'Check whether a recent site addition caused a new PCI conflict',
        tool: 'NMS change management log and PCI assignment for new sites',
        whatToLook:
          'New cell added without checking PCI collision/confusion — newly deployed sites often introduce conflicts if PCI is assigned without planning',
        ifFoundNext:
          'Plan a new PCI for the new cell that avoids collision and confusion with all cells within 3-hop neighbour distance',
      },
      {
        step: 4,
        action: 'Check the mod-3 and mod-6 PCI grouping for the affected cells',
        tool: 'PCI planning tool or spreadsheet calculation',
        whatToLook:
          'Cells within the same site or adjacent sites sharing the same PCI mod-3 group — causes reference signal (PCFICH/PDCCH) interference',
        ifFoundNext:
          'Redesign PCI assignment so that cells within 2-hop neighbour distance use different mod-3 and mod-6 groups',
      },
    ],
    commonCauses: [
      { cause: 'New site added without checking PCI collision with existing network', frequency: 'very common' },
      { cause: 'Network expansion without updating PCI planning to cover new cells', frequency: 'common' },
      { cause: 'PCI reuse too aggressive in a dense urban deployment', frequency: 'occasional' },
    ],
    quickFixes: [
      'Change the PCI of the less-critical colliding cell to a free PCI in the local group',
      'Run SON PCI optimisation function to automatically resolve conflicts',
      'Verify PCI change takes effect and re-run the collision audit to confirm resolution',
    ],
    permanentFixes: [
      'Implement a PCI planning policy that requires a collision/confusion check before any new cell is activated',
      'Enable SON automatic PCI management to continuously detect and resolve conflicts as the network evolves',
      'Review full network PCI plan after any large-scale site addition programme',
    ],
  },
  {
    id: 'new-site-not-visible',
    title: 'New Site Not Visible to UEs',
    emoji: '👻',
    priority: 'medium',
    category: 'integration',
    affectedKpis: ['cellAvailability', 'rrcSetupAttempts', 'hoSuccessRate'],
    symptom:
      'A newly deployed cell is showing as active in the NMS but UEs in the coverage area are not connecting to it. Drive test shows the cell signal but UEs attach to a distant cell instead. Traffic on the new cell is near zero.',
    impactOnUsers:
      'Users near the new site do not benefit from the improved coverage or capacity it was deployed to provide. Surrounding cells remain congested. The new site investment is not delivering value.',
    investigationSteps: [
      {
        step: 1,
        action: 'Verify the new cell is broadcasting correctly — check that SSB and cell ID are transmitting',
        tool: 'Drive test with spectrum analyser and UE measurement mode',
        whatToLook:
          'Cell signal present on spectrum but UE not detecting the cell in measurement reports — check SSB configuration (beam, periodicity)',
        ifFoundNext:
          'If SSB not broadcasting: check SSB pattern configuration and carrier frequency in NMS cell parameters',
      },
      {
        step: 2,
        action: 'Check whether the new cell has been added as a neighbour to surrounding cells',
        tool: 'Neighbour relation table audit in NMS for surrounding cells',
        whatToLook:
          'New cell missing from the neighbour lists of surrounding cells — UEs on those cells cannot be handed over to the new cell',
        ifFoundNext:
          'Add the new cell as a neighbour to all adjacent cells; enable ANR to automatically discover relations over time',
      },
      {
        step: 3,
        action: 'Check frequency and band configuration — verify UEs in the area support the new cell frequency',
        tool: 'NMS carrier frequency configuration and UE capability database',
        whatToLook:
          'New cell deployed on a band not supported by most UEs in the area (e.g. new 5G band on older handsets)',
        ifFoundNext:
          'If band support is limited: ensure anchor LTE layer is correctly configured to steer capable UEs to the new cell',
      },
      {
        step: 4,
        action: 'Check idle mode reselection parameters — verify the new cell is attracting UEs in idle mode',
        tool: 'NMS SIB3/SIB5 broadcast parameters and cell reselection configuration',
        whatToLook:
          'Cell reselection priority or Q-offset set such that UEs prefer to remain on existing cells even when the new cell has better signal',
        ifFoundNext:
          'Adjust cell reselection offset and priority to make the new cell attractive to idle UEs in its coverage area',
      },
      {
        step: 5,
        action: 'Check X2/Xn peering between the new cell and its neighbours',
        tool: 'X2/Xn configuration in NMS and interface monitoring',
        whatToLook:
          'X2/Xn not established between the new cell and its neighbours — even if HO is triggered it will fail without X2/Xn',
        ifFoundNext:
          'Configure X2/Xn peering between the new cell and its primary neighbours; verify interface comes up before going live',
      },
    ],
    commonCauses: [
      { cause: 'New cell not added to neighbour lists of surrounding cells', frequency: 'very common' },
      { cause: 'X2/Xn interface not configured between new cell and neighbours', frequency: 'very common' },
      { cause: 'SSB configuration error preventing UE detection of cell', frequency: 'common' },
      { cause: 'Cell reselection parameters not set to attract idle UEs', frequency: 'common' },
    ],
    quickFixes: [
      'Add the new cell to the neighbour relation tables of all physically adjacent cells immediately',
      'Enable ANR on surrounding cells so they automatically discover and add the new neighbour',
      'Verify SSB periodicity and beam configuration match the deployment design',
    ],
    permanentFixes: [
      'Establish a new site commissioning checklist that includes neighbour relation audit and X2/Xn verification before acceptance',
      'Enable SON ANR and MRO on all cells to automate neighbour management for future site additions',
      'Verify idle-mode reselection parameters during site acceptance testing using drive test',
    ],
  },
  {
    id: 'srvcc-failure',
    title: 'SRVCC Failures / VoLTE Call Drops at Coverage Boundary',
    emoji: '📞',
    priority: 'high',
    category: 'voice-continuity',
    affectedKpis: ['srvccSuccessRate', 'volteDropRate', 'callSetupSuccessRate'],
    symptom:
      'SRVCC (Single Radio Voice Call Continuity) success rate falls below 95%. VoLTE calls drop when the user moves from LTE coverage into a 2G or 3G area. The drop occurs specifically at the LTE-to-legacy coverage boundary.',
    impactOnUsers:
      'Users lose active voice calls when they travel from an LTE coverage area into a 2G or 3G area. This is particularly visible in areas with patchy LTE coverage such as rural roads, basements, and elevator shafts.',
    investigationSteps: [
      {
        step: 1,
        action: 'Check SRVCC execution success rate broken down by source LTE cell',
        tool: 'SRVCC success rate PM counter per cell in NMS',
        whatToLook:
          'Specific cells with SRVCC success rate below 95% — identifies whether the problem is network-wide or localised to specific sites',
        ifFoundNext:
          'If localised: investigate those cells for LTE-to-2G/3G coverage overlap and SRVCC trigger configuration',
      },
      {
        step: 2,
        action: 'Check whether SRVCC is being triggered too late — UE RSRP is already very low at SRVCC trigger',
        tool: 'MDT data analysis and SRVCC trigger RSRP distribution in NMS',
        whatToLook:
          'SRVCC triggered at RSRP below -115 dBm — too-late trigger means radio link quality is already marginal when SRVCC starts',
        ifFoundNext:
          'Adjust B1/B2 measurement event thresholds to trigger SRVCC earlier while radio quality is still adequate for completion',
      },
      {
        step: 3,
        action: 'Check ATCF and ATGW (IMS Anchor) configuration and reachability',
        tool: 'IMS architecture diagram and ATCF/ATGW status in IMS management platform',
        whatToLook:
          'ATCF unavailable or misconfigured — SRVCC relies on the IMS anchor maintaining the call during PS-to-CS handover',
        ifFoundNext:
          'Engage IMS/core team to verify ATCF/ATGW function; check SIP signalling traces for the failing SRVCC attempts',
      },
      {
        step: 4,
        action: 'Check 2G/3G target cell availability and CS domain availability at SRVCC target',
        tool: '2G/3G cell availability dashboard and MSC status',
        whatToLook:
          'Target 2G/3G cells unavailable or MSC-S rejecting CS call setup — SRVCC fails if the CS target cannot accept the call',
        ifFoundNext:
          'Restore 2G/3G target cells; verify MSC-S has capacity and CS bearer resources available for SRVCC target area',
      },
      {
        step: 5,
        action: 'Check LTE coverage continuity in areas with high SRVCC failure rate',
        tool: 'Drive test and coverage planning tool for SRVCC failure area',
        whatToLook:
          'Abrupt LTE coverage boundary with no overlap zone — SRVCC needs a transition zone where both LTE and 2G/3G are measurable',
        ifFoundNext:
          'Improve LTE coverage in transition zone to give SRVCC more time to complete; adjust LTE antenna tilt to extend range slightly',
      },
    ],
    commonCauses: [
      { cause: 'SRVCC triggered too late — B2 threshold set too low causing late trigger', frequency: 'very common' },
      { cause: 'Poor LTE-to-2G/3G coverage overlap — no transition zone for SRVCC execution', frequency: 'very common' },
      { cause: 'ATCF/ATGW IMS anchor unavailable or misconfigured', frequency: 'common' },
      { cause: '2G/3G target cells unavailable or MSC capacity issue', frequency: 'occasional' },
    ],
    quickFixes: [
      'Raise B2 RSRP threshold for SRVCC trigger to fire earlier (e.g. from -115 dBm to -110 dBm)',
      'Verify ATCF and ATGW are operational and handling SRVCC requests in IMS platform',
      'Check 2G/3G target cell availability in the problem area and restore any degraded cells',
    ],
    permanentFixes: [
      'Improve LTE coverage in SRVCC problem areas to extend the LTE-to-legacy overlap transition zone',
      'Deploy eSRVCC enhancement to improve anchor session handling in IMS',
      'Expand LTE coverage to reduce the geographic footprint where SRVCC is required at all',
      'Work toward VoLTE-only network with high LTE coverage to eliminate the need for SRVCC',
    ],
    escalationNote:
      'If SRVCC success rate is below 90% network-wide and IMS and radio layers appear healthy, escalate to the IMS/core team and handset vendor for end-to-end trace analysis of failing SRVCC procedures',
  },
];

export const PLAYBOOK_BY_ID: Record<string, PlaybookEntry> = Object.fromEntries(
  PLAYBOOK.map(p => [p.id, p])
);

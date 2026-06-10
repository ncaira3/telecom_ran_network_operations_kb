// Rich operational content for each network hierarchy level
// Used by the NetworkHierarchy component's Operations + KPIs tabs

export interface OperationalStep {
  step: number;
  title: string;
  detail: string;
  tool?: string;
}

export interface OperationalWorkflow {
  id: string;
  title: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'as-needed';
  steps: OperationalStep[];
}

export interface LevelKPI {
  name: string;
  shortName: string;
  target: string;
  unit: string;
  description: string;
  color: string;
}

export interface LevelOperations {
  elementId: string;
  responsibilities: string[];
  workflows: OperationalWorkflow[];
  commonIssues: { issue: string; cause: string; resolution: string }[];
  kpis: LevelKPI[];
  toolsUsed: string[];
}

export const NETWORK_OPERATIONS: LevelOperations[] = [

  // ─ REGION ──────────────────────────────────────────────────────────────
  {
    elementId: 'region',
    responsibilities: [
      'Spectrum licence management and renewal',
      'National regulatory compliance (EMF, power limits)',
      'Technology generation roadmap (5G rollout planning)',
      'Roaming agreement management with MVNOs and international operators',
      'Network sharing agreements (MORAN, MOCN)',
      'High-level capacity and coverage SLAs with enterprise customers',
      'Annual spectrum auction participation',
    ],
    workflows: [
      {
        id: 'spectrum-audit',
        title: 'Annual Spectrum Licence Audit',
        frequency: 'monthly',
        steps: [
          { step: 1, title: 'Extract deployed frequency inventory', detail: 'Pull all active carrier frequencies from NMS against licenced bands', tool: 'OSS / NMS' },
          { step: 2, title: 'Verify transmit power compliance', detail: 'Check EIRP per cell does not exceed licence limits per band', tool: 'Drive test + NMS' },
          { step: 3, title: 'EMF compliance check', detail: 'Ensure all sites have up-to-date EMF exclusion zone calculations', tool: 'EMF calculation tool' },
          { step: 4, title: 'Submit regulatory report', detail: 'File compliance report with national regulator (Ofcom, FCC, BNetzA etc.)', tool: 'Regulator portal' },
        ],
      },
      {
        id: 'capacity-planning',
        title: '5G Rollout Capacity Planning',
        frequency: 'monthly',
        steps: [
          { step: 1, title: 'Traffic growth forecasting', detail: 'Analyse monthly PDCP volume growth per cluster, project 12-month demand', tool: 'BI / Data platform' },
          { step: 2, title: 'Spectrum refarming candidates', detail: 'Identify 2G/3G sites to refarm to 5G NR based on traffic migration', tool: 'Network analytics' },
          { step: 3, title: 'Site acquisition planning', detail: 'Identify coverage gaps requiring new site builds', tool: 'RF planning tool (Atoll)' },
          { step: 4, title: 'Budget and rollout schedule', detail: 'Align new site builds and upgrades with CAPEX budget cycle', tool: 'Project management tool' },
        ],
      },
    ],
    commonIssues: [
      { issue: 'Spectrum interference from adjacent operator', cause: 'Guard band not maintained, or illegal booster amplifying into adjacent band', resolution: 'File interference complaint with regulator. Request spectrum monitoring at affected sites.' },
      { issue: 'MVNO roaming disputes', cause: 'Billing discrepancy or quality SLA breach', resolution: 'Extract CDR data from NRTRDE/TAP records. Compare against agreed SLA KPIs.' },
    ],
    kpis: [
      { name: 'Population Coverage', shortName: 'Pop Cov %', target: '>98%', unit: '%', description: 'Percentage of population within 5G/LTE coverage footprint', color: '#34d399' },
      { name: 'Market Spectrum Efficiency', shortName: 'Spec Eff', target: '>3.5 bps/Hz', unit: 'bps/Hz', description: 'Network-wide spectral efficiency across all carriers', color: '#60a5fa' },
      { name: 'Network Availability (Region)', shortName: 'Avail', target: '>99.95%', unit: '%', description: 'Aggregate cell availability weighted by traffic volume', color: '#a78bfa' },
    ],
    toolsUsed: ['OSS/BSS', 'RF Planning (Atoll/Planet)', 'Network Analytics Platform', 'Regulatory Portal', 'BI / Data Warehouse'],
  },

  // ─ CLUSTER ─────────────────────────────────────────────────────────────
  {
    elementId: 'cluster',
    responsibilities: [
      'Cluster-level KPI ownership (accessibility, retainability, throughput)',
      'Drive test campaign coordination and result analysis',
      'Inter-site neighbour list consistency and ANR audits',
      'PCI (Physical Cell ID) conflict and confusion detection',
      'Coverage complaint investigation and resolution',
      'Interference hunting across the cluster',
      'Parameter change management and rollback',
      'Cluster weekly performance review presentation',
    ],
    workflows: [
      {
        id: 'weekly-review',
        title: 'Weekly Cluster Performance Review',
        frequency: 'weekly',
        steps: [
          { step: 1, title: 'Pull cluster KPI dashboard', detail: 'Extract weekly KPI trends: accessibility, drop rate, handover SR, throughput for all cells in cluster', tool: 'ENM ENIQ / NetAct' },
          { step: 2, title: 'Identify worst 10% cells', detail: 'Sort by composite score. Flag cells with >2 KPI degradations vs previous week', tool: 'PM tool / BO/Tableau' },
          { step: 3, title: 'Root cause analysis', detail: 'For each degraded cell: check alarms, verify hardware, check neighbour issues, check parameter changes', tool: 'ENM Alarm Viewer + PM counters' },
          { step: 4, title: 'Drive test on top outlier', detail: 'Schedule field drive test for cells with unresolved coverage/quality complaints', tool: 'TEMS / NEMO / MapInfo' },
          { step: 5, title: 'Prepare change request', detail: 'Document parameter changes or hardware repairs needed. Submit for change approval.', tool: 'ITSM / ServiceNow' },
        ],
      },
      {
        id: 'drive-test',
        title: 'Drive Test Campaign',
        frequency: 'as-needed',
        steps: [
          { step: 1, title: 'Define test routes', detail: 'Map routes covering all cells in cluster including cell edges and known complaint locations', tool: 'Google Maps / MapInfo' },
          { step: 2, title: 'Execute drive test', detail: 'Drive routes with TEMS/NEMO collecting RSRP, RSRQ, SINR, throughput, call logs', tool: 'TEMS Investigation / NEMO Outdoor' },
          { step: 3, title: 'Post-process data', detail: 'Import drive test data into MapInfo. Plot RSRP/SINR heatmaps. Identify coverage holes and interference spots.', tool: 'MapInfo + TEMS Discovery' },
          { step: 4, title: 'Compare vs predictions', detail: 'Overlay drive test RSRP against Atoll prediction model. Identify prediction errors > 5dB for model calibration.', tool: 'Atoll / Planet EV' },
          { step: 5, title: 'Generate optimisation actions', detail: 'List tilt/azimuth changes, power adjustments, or new site requirements based on gaps found', tool: 'Optimisation report template' },
        ],
      },
    ],
    commonIssues: [
      { issue: 'PCI collision', cause: 'Two adjacent cells assigned identical PCI (0-1007)', resolution: 'Run PCI audit tool. Reassign PCI to non-conflicting value. Replan with >3 cell separation.' },
      { issue: 'Coverage hole at cluster boundary', cause: 'Serving cells do not overlap — gap between coverage footprints', resolution: 'Reduce downtilt on adjacent cells by 1-2°. Or increase TX power if headroom allows. Long term: new site.' },
      { issue: 'High inter-cluster HO failure rate', cause: 'Missing neighbour between clusters, or X2/Xn not configured across cluster boundary', resolution: 'Add missing neighbour via ANR or manually. Verify X2/Xn interface between border eNBs/gNBs.' },
    ],
    kpis: [
      { name: 'RRC Setup Success Rate', shortName: 'RRC SR', target: '>99.5%', unit: '%', description: 'Phone-to-network connection success rate across all cluster cells', color: '#34d399' },
      { name: 'Cluster Drop Rate', shortName: 'Drop Rate', target: '<0.5%', unit: '%', description: 'Percentage of abnormally released connections in the cluster', color: '#f87171' },
      { name: 'DL User Throughput', shortName: 'DL UTP', target: '>50 Mbps avg', unit: 'Mbps', description: 'Average downlink user throughput across the cluster', color: '#60a5fa' },
      { name: 'HO Success Rate', shortName: 'HO SR', target: '>99%', unit: '%', description: 'Handover success rate (intra + inter frequency)', color: '#a78bfa' },
    ],
    toolsUsed: ['ENM / NetAct / iManager', 'TEMS Investigation / NEMO Outdoor', 'MapInfo / Atoll', 'ENIQ / BO / Tableau', 'ITSM / ServiceNow'],
  },

  // ─ SITE ────────────────────────────────────────────────────────────────
  {
    elementId: 'site',
    responsibilities: [
      'Site commissioning and acceptance testing',
      'Hardware alarm monitoring and fault clearance (MTTR < 4h critical)',
      'Preventive maintenance visits (annual or biannual)',
      'BBU/RRU/AAU swap and upgrade management',
      'Tower climbing safety compliance',
      'Backhaul link monitoring and fault escalation',
      'Power system health (UPS battery testing)',
      'Site availability SLA management (>99.9%)',
    ],
    workflows: [
      {
        id: 'commissioning',
        title: 'New Site Commissioning',
        frequency: 'as-needed',
        steps: [
          { step: 1, title: 'Pre-survey and design sign-off', detail: 'Confirm site coordinates, antenna heights, azimuths, and backhaul route. Civil works complete.', tool: 'Site design tool / AutoCAD' },
          { step: 2, title: 'Hardware installation', detail: 'Install BBU in cabinet, mount RRU/AAU on tower, connect AISG control cable, run feeder or fibre jumper.', tool: 'Field tools + torque wrench + AISG tester' },
          { step: 3, title: 'Backhaul provisioning', detail: 'Configure fibre/microwave link. Verify IP connectivity to eNB/gNB management IP. Check latency < 5ms.', tool: 'Transport team + ping/traceroute' },
          { step: 4, title: 'Software load and configuration', detail: 'Load approved SW version via OMT. Push site configuration from NMS template. Verify no configuration alarms.', tool: 'ENM / NetAct OMT' },
          { step: 5, title: 'RF acceptance test', detail: 'Measure VSWR on each antenna port (target < 1.5:1). Check TX power per port within ±2 dB of target.', tool: 'VSWR meter / Spectrum analyser / OMT' },
          { step: 6, title: 'Drive test acceptance', detail: 'Drive all sectors. Verify RSRP > -95 dBm within target coverage area. Check call setup and HO to/from all neighbours.', tool: 'TEMS/NEMO + MapInfo' },
          { step: 7, title: 'NMS integration and handover', detail: 'Confirm site is visible in NMS, all cells are green, no active alarms. Sign off to operations team.', tool: 'NMS + acceptance report' },
        ],
      },
      {
        id: 'fault-response',
        title: 'Site Down / Critical Alarm Response',
        frequency: 'as-needed',
        steps: [
          { step: 1, title: 'Alarm triage (0-15 min)', detail: 'Check alarm category: power fault, backhaul fault, hardware fault, software crash. Check last change on site.', tool: 'NMS Alarm Viewer + change log' },
          { step: 2, title: 'Remote restart attempt', detail: 'If software alarm: attempt remote BBU restart via NMS element manager.', tool: 'ENM / NetAct OMT' },
          { step: 3, title: 'Backhaul verification', detail: 'Ping site management IP. If unreachable: engage transport team for fibre/MW fault. ETA from transport NOC.', tool: 'Ping + transport team ticket' },
          { step: 4, title: 'Dispatch field engineer', detail: 'If remote recovery fails after 30 min: raise emergency dispatch. Include spare parts list (BBU/RRU model).', tool: 'ITSM dispatch + parts inventory' },
          { step: 5, title: 'Power check on-site', detail: 'Field engineer: check mains supply, UPS status, battery voltage, PDU breakers. Restore power if tripped.', tool: 'Multimeter + UPS display' },
          { step: 6, title: 'Hardware swap if needed', detail: 'Swap faulty BBU or RRU. Re-run commissioning checks. Confirm cells return to service.', tool: 'Spare hardware + OMT' },
        ],
      },
    ],
    commonIssues: [
      { issue: 'Site power failure', cause: 'Mains power cut + UPS battery depleted (>4h outage)', resolution: 'Dispatch generator within SLA. Replace UPS batteries. Check battery health quarterly.' },
      { issue: 'Backhaul outage (fibre cut)', cause: 'Physical damage to fibre cable from construction work', resolution: 'Engage transport team. ETA 4-24h repair. Consider MW backup activation if available.' },
      { issue: 'VSWR alarm on antenna port', cause: 'Loose connector, water ingress in feeder, or damaged antenna element', resolution: 'Check and re-torque connector (7/16 DIN: 25 Nm). If VSWR > 2.0: replace feeder/antenna.' },
      { issue: 'BBU software crash', cause: 'SW bug, memory exhaustion, or hardware fault', resolution: 'Remote restart first. If recurring: collect crash log from OMT, raise SW fault ticket with vendor. Consider BBU replacement if hardware suspected.' },
    ],
    kpis: [
      { name: 'Site Availability', shortName: 'Site Avail', target: '>99.9%', unit: '%', description: '% of time all cells at site are active (excluding planned maintenance)', color: '#34d399' },
      { name: 'Mean Time to Restore', shortName: 'MTTR', target: '<4h critical, <24h major', unit: 'hours', description: 'Average time from fault alarm to site restoration', color: '#f59e0b' },
      { name: 'Active Critical Alarms', shortName: 'Crit Alarms', target: '0', unit: 'count', description: 'Number of active critical hardware alarms on site', color: '#f87171' },
      { name: 'TX Power Deviation', shortName: 'TX Dev', target: '< ±2 dB', unit: 'dB', description: 'Deviation of measured vs configured transmit power per port', color: '#a78bfa' },
    ],
    toolsUsed: ['ENM / NetAct / iManager', 'OMT (Field Maintenance Terminal)', 'VSWR/PIM Analyser', 'TEMS/NEMO', 'ITSM / ServiceNow', 'UPS monitoring system'],
  },

  // ─ SECTOR ──────────────────────────────────────────────────────────────
  {
    elementId: 'sector',
    responsibilities: [
      'Antenna tilt optimisation (RET — Remote Electrical Tilt)',
      'Azimuth alignment verification and adjustment',
      'AISG control cable and RET motor management',
      'Mechanical tilt change coordination (requires site visit)',
      'Sector-level interference diagnosis',
      'Beam management for Massive MIMO / Active Antenna Units (AAU)',
      'Passive IM (PIM) testing for high-interference sectors',
      'Multi-band antenna configuration (shared aperture)',
    ],
    workflows: [
      {
        id: 'tilt-optimisation',
        title: 'Antenna Tilt Optimisation (RET)',
        frequency: 'as-needed',
        steps: [
          { step: 1, title: 'Identify candidate sectors', detail: 'Flag sectors with: high interference (SINR < 5 dB), coverage hole in neighbour, or excessive overshooting (UE connected at >5km)', tool: 'Drive test data + PM counters' },
          { step: 2, title: 'Calculate optimal tilt', detail: 'Use link budget and coverage model to determine target coverage radius. Apply: tilt = arctan(height / target_radius). Add 1-2° for interference margin.', tool: 'Atoll / Excel link budget' },
          { step: 3, title: 'Apply RET change via NMS', detail: 'Connect to AISG unit via OMT or NMS RET control. Increase electrical tilt by calculated delta (typically 1-3°).', tool: 'ENM RET control / OMT' },
          { step: 4, title: 'Monitor impact (48h soak)', detail: 'Watch DL PRB utilisation, HO success rate, SINR distribution, RLF rate for improvement vs previous week.', tool: 'PM dashboard / ENM' },
          { step: 5, title: 'Rollback or confirm', detail: 'If no improvement or degradation after 48h: rollback to original tilt. If improved: document change and update site record.', tool: 'ENM + ITSM change record' },
        ],
      },
      {
        id: 'pim-test',
        title: 'Passive Intermodulation (PIM) Test',
        frequency: 'as-needed',
        steps: [
          { step: 1, title: 'Identify PIM candidate', detail: 'Sector shows high uplink SINR degradation, UL BLER > 20%, no obvious external interference', tool: 'PM counters (UL SINR, UL BLER)' },
          { step: 2, title: 'Schedule tower climb', detail: 'Dispatch PIM technician with PIM analyser (JD745A or equivalent). Requires tower access permit.', tool: 'ITSM dispatch + health & safety permit' },
          { step: 3, title: 'PIM measurement at connector', detail: 'Apply 2×20W carriers at antenna port. Measure IM3 product. Pass threshold: < -107 dBc (IEC 62037)', tool: 'JD745A / PIM Master' },
          { step: 4, title: 'Identify and fix source', detail: 'Check each connector (7/16 DIN) for corrosion, deformation, or loose coupling. Replace suspect connectors. Re-test.', tool: 'PIM analyser + torque wrench + replacement connectors' },
        ],
      },
    ],
    commonIssues: [
      { issue: 'Overshooting sector', cause: 'Antenna under-tilted — signal reaches too far, interfering with co-channel cells', resolution: 'Increase electrical tilt 2-4°. Monitor SINR distribution improvement. Target: <5% UEs at >3km for urban macro.' },
      { issue: 'AISG RET communication failure', cause: 'AISG cable fault, RET motor fault, or AISG address conflict', resolution: 'Re-scan AISG bus. Check cable continuity. Replace RET motor if scan fails. Re-provision AISG address.' },
      { issue: 'Sector swap (sectors broadcasting wrong azimuth)', cause: 'During hardware install, cables connected to wrong antenna port', resolution: 'Run sector verification script — UE RSRP bearing analysis. If confirmed: swap AISG/feeder cables at BBU.' },
    ],
    kpis: [
      { name: 'DL SINR (Mean)', shortName: 'DL SINR', target: '>15 dB', unit: 'dB', description: 'Average DL Signal-to-Interference+Noise Ratio for UEs in the sector', color: '#34d399' },
      { name: 'UL Interference Floor', shortName: 'UL Noise', target: '< -100 dBm', unit: 'dBm', description: 'Uplink noise floor measured at RRU input — indicator of external interference', color: '#f87171' },
      { name: 'Connected UE Count', shortName: 'UE Count', target: 'Benchmark vs cluster', unit: 'count', description: 'Average RRC connected UEs — indicator of sector load balance', color: '#60a5fa' },
      { name: 'Antenna VSWR', shortName: 'VSWR', target: '< 1.5:1', unit: 'ratio', description: 'Voltage Standing Wave Ratio on antenna feeder — indicates RF path integrity', color: '#a78bfa' },
    ],
    toolsUsed: ['ENM RET Control / AISG Tool', 'Atoll / Planet (tilt modelling)', 'PIM Analyser (JD745A)', 'Drive test (post-change verification)', 'PM dashboard'],
  },

  // ─ CELL ────────────────────────────────────────────────────────────────
  {
    elementId: 'cell',
    responsibilities: [
      'Daily KPI monitoring per cell (accessibility, retainability, throughput)',
      'Cell alarm management and resolution',
      'PCI planning and conflict resolution',
      'Neighbour list management (ANR + manual audit)',
      'Parameter change management (A3 offset, TTT, power)',
      'Coverage and Capacity Optimisation (CCO) via SON',
      'Cell splitting / addition for capacity upgrades',
      'IRAT mobility parameter management (LTE↔5G thresholds)',
      'Cell-level interference investigation',
    ],
    workflows: [
      {
        id: 'daily-pm',
        title: 'Daily Cell PM Review',
        frequency: 'daily',
        steps: [
          { step: 1, title: 'Check critical alarms', detail: 'Review alarm dashboard for any CRITICAL or MAJOR alarms raised overnight. Assign to field team if hardware fault.', tool: 'NMS Alarm Viewer' },
          { step: 2, title: 'Review worst-performing cells', detail: 'Pull "Top 10 worst cells" KPI report for cluster. Check drop rate, RRC SR, throughput vs last 7-day baseline.', tool: 'ENM ENIQ / BO report' },
          { step: 3, title: 'Correlate with change log', detail: 'Check if any PM degradations correlate with software upgrades, configuration changes, or planned maintenance.', tool: 'Change management log' },
          { step: 4, title: 'Raise tickets for unresolved issues', detail: 'For cells with unexplained degradation: raise investigation ticket. Assign priority based on traffic impact.', tool: 'ITSM / ServiceNow' },
        ],
      },
      {
        id: 'pci-audit',
        title: 'PCI Audit and Conflict Resolution',
        frequency: 'monthly',
        steps: [
          { step: 1, title: 'Extract full PCI inventory', detail: 'Export all cell PCIs and neighbour lists from NMS. LTE: 0-503, NR: 0-1007.', tool: 'NMS export / SQL query' },
          { step: 2, title: 'Detect collisions', detail: 'A PCI collision = two cells with identical PCI in neighbour list. Flag all collision pairs.', tool: 'PCI audit script / Excel' },
          { step: 3, title: 'Detect confusion', detail: 'LTE PCI confusion: cells with same (PCI mod 3) in same neighbour group (interferes on CRS). Flag confusion pairs.', tool: 'PCI audit script' },
          { step: 4, title: 'Reassign conflicting PCIs', detail: 'Select new PCI maintaining min separation of 3 cells. Apply change via NMS. Verify no new conflicts created.', tool: 'ENM parameter change' },
          { step: 5, title: 'Verify via drive test', detail: 'Test handover at cell boundary for affected pairs. Confirm no HO failures due to PCI issue.', tool: 'Drive test / NEMO' },
        ],
      },
    ],
    commonIssues: [
      { issue: 'High RRC drop rate (single cell)', cause: 'Coverage gap at cell edge, missing neighbour (UE has no HO target), or hardware fault', resolution: '1. Check alarms. 2. Check neighbour completeness. 3. Drive test cell edge. 4. Adjust tilt if coverage gap.' },
      { issue: 'Zero traffic cell', cause: 'Cell blocked (max connection count reached), SW lock, or hardware fault', resolution: 'Check cell lock state in NMS. Check licence limit. Check hardware alarms. Remote restart if SW issue.' },
      { issue: 'PCI collision', cause: 'Cell and its neighbour have same PCI — UE cannot distinguish them', resolution: 'Run PCI audit. Reassign PCI to non-conflicting value. Minimum 3-cell geographic separation.' },
    ],
    kpis: [
      { name: 'Cell Availability', shortName: 'Cell Avail', target: '>99.9%', unit: '%', description: '% of time the cell is operational and accepting connections', color: '#34d399' },
      { name: 'RRC Drop Rate', shortName: 'RRC Drop', target: '<0.5%', unit: '%', description: 'Abnormal RRC releases as percentage of total', color: '#f87171' },
      { name: 'HO Success Rate', shortName: 'HO SR', target: '>99%', unit: '%', description: 'Successful handovers (all types) from/to this cell', color: '#60a5fa' },
      { name: 'DL PRB Utilisation', shortName: 'DL PRB %', target: '<70% sustained', unit: '%', description: 'Percentage of DL Physical Resource Blocks used — congestion indicator', color: '#f59e0b' },
      { name: 'Mean CQI', shortName: 'CQI', target: '>9', unit: 'index', description: 'Average Channel Quality Indicator reported by UEs', color: '#a78bfa' },
    ],
    toolsUsed: ['ENM / NetAct', 'ENIQ / Performance dashboard', 'Drive test tools', 'PCI audit scripts', 'SON/CCO system', 'ITSM'],
  },

  // ─ CARRIER ─────────────────────────────────────────────────────────────
  {
    elementId: 'carrier',
    responsibilities: [
      'PRB utilisation monitoring per carrier (target < 70%)',
      'Carrier addition decisions when PRB > 80% consistently',
      'Carrier Aggregation (CA) configuration and activation',
      'Spectrum refarming management (e.g., 900 MHz GSM → LTE900)',
      'Load balancing between carriers (MLB)',
      'Frequency-specific interference management',
      'Band-specific handover threshold tuning',
      'Duty cycle and DRX configuration per carrier',
    ],
    workflows: [
      {
        id: 'capacity-upgrade',
        title: 'Carrier Capacity Upgrade (Add New Layer)',
        frequency: 'as-needed',
        steps: [
          { step: 1, title: 'Identify capacity-limited cells', detail: 'Cells with DL PRB util > 80% for >4 hours during busy hour for 5+ consecutive days. List candidate sites.', tool: 'PM dashboard / BO report' },
          { step: 2, title: 'Identify available spectrum', detail: 'Check which additional bands are available at the site (licensed but not deployed). Verify hardware supports band.', tool: 'Spectrum licence + site records' },
          { step: 3, title: 'Hardware check', detail: 'Confirm BBU has licence and RRU/AAU supports target band. Check remaining capacity on backhaul link.', tool: 'NMS hardware inventory' },
          { step: 4, title: 'Configure new carrier', detail: 'Create new cell object in NMS with EARFCN/NR-ARFCN for new band. Apply template configuration. Add neighbour relations.', tool: 'ENM / NetAct configuration' },
          { step: 5, title: 'Activate and monitor', detail: 'Activate carrier. Verify UEs connect on new band. Check CA activation ratio. Confirm PRB reduces on existing carrier.', tool: 'PM dashboard + drive test' },
        ],
      },
      {
        id: 'refarming',
        title: 'Spectrum Refarming (e.g., GSM900 → LTE900)',
        frequency: 'as-needed',
        steps: [
          { step: 1, title: 'GSM traffic migration', detail: 'Ensure CSFB/SRVCC is working for voice. Verify 2G data users have LTE/NR alternative. Migrate voice to VoLTE.', tool: 'NMS + network analytics' },
          { step: 2, title: 'Reduce GSM carrier bandwidth', detail: 'Progressively release GSM carriers, moving remaining GSM to fewer TCH/BCCH channels.', tool: 'BSS configuration tool' },
          { step: 3, title: 'Deploy LTE on freed spectrum', detail: 'Configure LTE FDD carrier on 900 MHz EARFCN. Initial bandwidth: 5 MHz expanding to 10-20 MHz as GSM releases.', tool: 'ENM / NetAct' },
          { step: 4, title: 'Verify coverage improvement', detail: 'Drive test 900 MHz LTE — verify RSRP improvement vs 1800 MHz at cell edge due to better propagation.', tool: 'Drive test / prediction comparison' },
          { step: 5, title: 'Decommission GSM', detail: 'Once LTE900 stable and GSM traffic < threshold: decommission GSM BSC/BTS. Free site power.', tool: 'Change management + BSS decom' },
        ],
      },
    ],
    commonIssues: [
      { issue: 'High PRB utilisation on primary carrier', cause: 'Traffic demand exceeding single-carrier capacity during busy hour', resolution: 'Short term: MLB to balance load to less-loaded carrier. Long term: activate additional carrier or deploy small cell.' },
      { issue: 'Low CA activation ratio despite CA configured', cause: 'UE not in coverage of secondary carrier (SCC), or SCC RSRP below activation threshold', resolution: 'Drive test SCC coverage. Check SCC activation threshold (RSRP -110 dBm default). Reduce threshold if SCC has good coverage.' },
      { issue: 'CQI degradation on high-frequency carrier', cause: 'UEs at cell edge — 3.5 GHz has shorter range, edge UEs have poor SINR', resolution: 'Increase UE RSRP threshold for camping on 3.5 GHz carrier. Ensure 1.8/2.1 GHz anchor is maintained for edge UEs.' },
    ],
    kpis: [
      { name: 'DL PRB Utilisation', shortName: 'DL PRB', target: '<70% busy hour', unit: '%', description: 'Primary capacity indicator — consistently > 80% = add carrier', color: '#f59e0b' },
      { name: 'UL PRB Utilisation', shortName: 'UL PRB', target: '<60% busy hour', unit: '%', description: 'Uplink resource usage — high UL PRB can indicate UL interference or voice-heavy traffic', color: '#fb923c' },
      { name: 'CA Activation Ratio', shortName: 'CA %', target: '>25% for CA-capable cells', unit: '%', description: '% of UE time using carrier aggregation on this carrier as SCC', color: '#a78bfa' },
      { name: 'DL Spectral Efficiency', shortName: 'DL SE', target: '>3 bps/Hz (LTE), >5 (NR)', unit: 'bps/Hz', description: 'Throughput per Hz of bandwidth — measures scheduler efficiency', color: '#34d399' },
      { name: 'Active User Count', shortName: 'Active UE', target: 'Benchmark vs carrier capacity', unit: 'count', description: 'Average simultaneously active (scheduled) UEs on this carrier', color: '#60a5fa' },
    ],
    toolsUsed: ['PM dashboard (ENM ENIQ)', 'SON/MLB system', 'Drive test (CA verification)', 'Spectrum analyser', 'NMS configuration tool'],
  },
]

export const OPS_BY_ELEMENT: Record<string, LevelOperations> = Object.fromEntries(
  NETWORK_OPERATIONS.map(o => [o.elementId, o])
)

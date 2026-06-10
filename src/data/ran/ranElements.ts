// RAN Network Element Hierarchy
// Describes every level of a mobile network from Region down to Carrier.
// Intended for software engineers new to telecom.

export interface NetworkElement {
  id: string;
  name: string;
  pluralName: string;
  emoji: string;
  level: number; // 0=region, 1=cluster, 2=site, 3=sector, 4=cell, 5=carrier
  parentId: string | null;
  color: string; // hex for UI theming
  plainEnglish: string; // 2-3 sentences for a non-telco engineer
  analogy: string; // compelling real-world comparison
  keyAttributes: {
    name: string;
    description: string;
    example: string;
  }[];
  vendorTerms?: string; // how Ericsson/Nokia/Huawei name it
  ranEngineerNote: string; // what a RAN engineer actually cares about here
}

export interface ElementType {
  id: string;
  name: string;
  description: string;
  examples: string[];
}

export const NETWORK_ELEMENTS: NetworkElement[] = [
  {
    id: 'region',
    name: 'Region / Market',
    pluralName: 'Regions',
    emoji: '🌍',
    level: 0,
    parentId: null,
    color: '#8b5cf6',
    plainEnglish:
      'A Region or Market is the largest geographic unit of a mobile network — typically a country or major territory. Each region has its own frequency licences, regulatory requirements, and independent network infrastructure. A telecom operator might run 5-10 regions globally, each managed semi-autonomously.',
    analogy:
      'Like an AWS Region — self-contained, independently managed, with its own resource pool.',
    keyAttributes: [
      {
        name: 'Market Code',
        description: 'Unique identifier for the market/country',
        example: 'UK, DE, US-WEST',
      },
      {
        name: 'Licensed Spectrum',
        description: 'Frequency bands the operator is licensed to use in this region',
        example: 'Band 3 (1800 MHz), Band 78 (3.5 GHz)',
      },
      {
        name: 'Regulatory Body',
        description: 'Government body governing spectrum use',
        example: 'Ofcom (UK), FCC (US), BNetzA (Germany)',
      },
      {
        name: 'Technology Generations',
        description: 'Which RATs (Radio Access Technologies) are deployed',
        example: '4G LTE + 5G NR',
      },
    ],
    vendorTerms: 'Market (Ericsson), Region (Nokia), MML Domain (Huawei)',
    ranEngineerNote:
      'The RAN engineer rarely works at region level — it is used for high-level KPI aggregation and spectrum management.',
  },
  {
    id: 'cluster',
    name: 'Cluster / Area',
    pluralName: 'Clusters',
    emoji: '🗺️',
    level: 1,
    parentId: 'region',
    color: '#6366f1',
    plainEnglish:
      'A Cluster is a group of typically 5-20 geographically adjacent sites managed together for planning and optimisation. Clusters are defined by RF engineers for operational convenience — they might follow city districts, motorway corridors, or dense urban areas.',
    analogy:
      'Like a microservice cluster in Kubernetes — a logical grouping of nodes that are managed, scaled, and optimised together.',
    keyAttributes: [
      {
        name: 'Cluster Size',
        description: 'Number of sites in the cluster',
        example: '8-15 sites typically',
      },
      {
        name: 'Site Count',
        description: 'Total physical locations in this cluster',
        example: '12 macro sites, 3 micro sites',
      },
      {
        name: 'Cluster Type',
        description: 'Urban dense / suburban / rural / motorway / indoor',
        example: 'Dense Urban CBD',
      },
      {
        name: 'Traffic Profile',
        description: 'Typical traffic characteristics of this area',
        example: 'High DL throughput demand, commuter peaks',
      },
    ],
    ranEngineerNote:
      'Cluster boundaries are used for drive testing, optimisation campaigns, and performance benchmarking. An engineer owns a cluster and is responsible for its KPIs.',
  },
  {
    id: 'site',
    name: 'Site',
    pluralName: 'Sites',
    emoji: '🗼',
    level: 2,
    parentId: 'cluster',
    color: '#3b82f6',
    plainEnglish:
      'A site is a physical location with mobile radio equipment installed — a tower, rooftop, or street cabinet. The site hosts the hardware: antennas pointed in different directions, radio units (RRUs/AAUs) that transmit and receive radio signals, and a baseband unit (BBU) that processes the signals and connects to the core network via fibre.',
    analogy:
      'Like a data centre physical location. The BBU is the server (runs the RAN software), the RRU/AAU is the NIC (radio interface), and the antenna is the network cable going over the air.',
    keyAttributes: [
      {
        name: 'Site ID',
        description: 'Unique identifier in the NMS — often alphanumeric',
        example: 'LDN-CITY-0042, S123456',
      },
      {
        name: 'Coordinates',
        description: 'GPS latitude/longitude for map placement and planning',
        example: '51.5074° N, 0.1278° W',
      },
      {
        name: 'Site Type',
        description: 'Macro / Micro / Pico / Femto — determines range and capacity',
        example: 'Macro (60m tower)',
      },
      {
        name: 'Mounting Height',
        description: 'Height of antenna above ground — affects coverage range',
        example: '30m',
      },
      {
        name: 'BBU / BTS Equipment',
        description: 'The baseband processing unit make and model',
        example: 'Ericsson Radio System 6626',
      },
      {
        name: 'Backhaul',
        description: 'How the site connects to the core network',
        example: 'Fibre (1 Gbps), MW link (400 Mbps)',
      },
      {
        name: 'Power',
        description: 'Power supply and backup (UPS/generator)',
        example: 'Grid + 4h battery backup',
      },
    ],
    vendorTerms:
      'Node B / eNB / gNB (the equipment installed there). Ericsson: RBS. Nokia: BTS/AirScale. Huawei: BTS3900.',
    ranEngineerNote:
      'RAN engineers monitor site availability (target >99.9%), manage hardware alarms, and plan new sites. A site swap (replacing old hardware with new) or new site rollout is a major project milestone.',
  },
  {
    id: 'sector',
    name: 'Sector',
    pluralName: 'Sectors',
    emoji: '📡',
    level: 3,
    parentId: 'site',
    color: '#10b981',
    plainEnglish:
      'A sector is a defined directional coverage area served by one antenna panel pointing in a specific direction (azimuth). Most macro sites have 3 sectors — antenna A covers ~0-120°, antenna B covers ~120-240°, antenna C covers ~240-360° — giving 360° coverage around the site. Each sector has its own antenna with configurable tilt (physical or electrical) to shape the coverage footprint.',
    analogy:
      'Like three access points on a router, each facing a different direction with directional antennas. The "beamwidth" is the angle of coverage for each sector.',
    keyAttributes: [
      {
        name: 'Azimuth',
        description: 'The compass bearing the antenna faces — 0° = North',
        example: '0°, 120°, 240° for a 3-sector site',
      },
      {
        name: 'Mechanical Tilt',
        description: 'Physical downward tilt of the antenna bracket — widens coverage',
        example: '2° down',
      },
      {
        name: 'Electrical Tilt (RET)',
        description:
          'Software-adjustable electrical tilt via Remote Electrical Tilt — fast to change',
        example: '4° down',
      },
      {
        name: 'Total Tilt',
        description: 'Mechanical + Electrical tilt = actual coverage angle',
        example: '6° down total',
      },
      {
        name: 'Horizontal Beamwidth',
        description: 'Angular width of the main beam — 65° is standard for 3-sector',
        example: '65°',
      },
      {
        name: 'Antenna Height',
        description: 'Height of the antenna attachment point',
        example: '28m AGL',
      },
      {
        name: 'Antenna Model',
        description: 'Specific antenna type — determines gain and pattern',
        example: 'Ericsson AAIB (AAS/Massive MIMO)',
      },
    ],
    vendorTerms:
      'RRU/AAU per sector. Ericsson: AIR6419 (Massive MIMO). Nokia: AirScale AAHB. Huawei: AAU5613.',
    ranEngineerNote:
      'Sector configuration is the primary RF optimisation lever. Adjusting tilt moves coverage — tilt down reduces range but increases signal quality in the target area. Adding a new sector (e.g., indoor/outdoor split, 6-sector) is used for capacity densification.',
  },
  {
    id: 'cell',
    name: 'Cell',
    pluralName: 'Cells',
    emoji: '📶',
    level: 4,
    parentId: 'sector',
    color: '#f59e0b',
    plainEnglish:
      'A cell is the logical radio unit that a UE (phone) connects to. It is identified by a unique Cell ID and broadcasts on a specific frequency. One sector can host multiple cells — one per RAT (LTE, NR) and one per frequency layer (coverage layer at 800 MHz + capacity layer at 2100 MHz). The cell is what appears in network management systems, performance dashboards, and KPI reports.',
    analogy:
      'Like a network interface on a server — one server (site) can have multiple NICs (cells), each on a different network (frequency band). The OS (BBU) routes traffic through the right NIC based on load and conditions.',
    keyAttributes: [
      {
        name: 'Cell Global ID (CGI)',
        description: 'World-unique identifier: MCC+MNC+TAC+CI',
        example: '234-20-12345-0001 (UK EE, Cell 1)',
      },
      {
        name: 'Physical Cell ID (PCI)',
        description:
          'What the phone sees on the air — 0-1007. Must be unique among neighbours.',
        example: 'PCI 231',
      },
      {
        name: 'Frequency Band',
        description: 'Which spectrum band this cell uses',
        example: 'Band 3 (1800 MHz LTE)',
      },
      {
        name: 'EARFCN / NR-ARFCN',
        description: 'Specific channel number within the band',
        example: 'EARFCN 1300 (LTE Band 3)',
      },
      {
        name: 'Channel Bandwidth',
        description: 'Width of the frequency channel in MHz — determines capacity',
        example: '20 MHz LTE / 100 MHz NR',
      },
      {
        name: 'TAC/TAI',
        description: 'Tracking Area Code — defines paging area for idle UEs',
        example: 'TAC 12345',
      },
      {
        name: 'Tx Power',
        description: 'Maximum downlink transmission power per carrier',
        example: '40W (46 dBm) per antenna port',
      },
    ],
    vendorTerms:
      'Cell Object in NMS. Ericsson: EUtranCellFDD/NRCellDU. Nokia: LNCEL/NRCEL. Huawei: eNodeBCellId/gNBCellId.',
    ranEngineerNote:
      'The cell is the atomic unit of RAN performance management. Every KPI counter is collected at cell level. Engineers monitor cells individually via SON dashboards, alarm views, and PM counter exports. A cell outage (cell "down") requires immediate investigation.',
  },
  {
    id: 'carrier',
    name: 'Carrier / Layer',
    pluralName: 'Carriers',
    emoji: '📻',
    level: 5,
    parentId: 'cell',
    color: '#ec4899',
    plainEnglish:
      'A carrier is a specific radio frequency channel — the actual radio wave your phone uses to communicate. When operators deploy Carrier Aggregation (CA), a phone can use 2-5 carriers simultaneously to increase throughput. The "coverage layer" carrier (low frequency, wide range) provides baseline connectivity, while "capacity layer" carriers (high frequency, shorter range) provide extra speed when you\'re close to a site.',
    analogy:
      'Like bonding multiple network interfaces (LACP / NIC bonding) for higher throughput — except over the air, using multiple radio channels simultaneously.',
    keyAttributes: [
      {
        name: 'Frequency',
        description: 'Centre frequency of the carrier in MHz',
        example: '1842.5 MHz (Band 3 LTE)',
      },
      {
        name: 'Channel Bandwidth',
        description: 'Width of the carrier in MHz — determines max capacity',
        example: '20 MHz LTE = 100 PRBs',
      },
      {
        name: 'Layer Role',
        description:
          'Coverage (low-band, wide area) / Capacity (mid-band) / Super-Capacity (mmWave)',
        example: 'Coverage: 700 MHz, Capacity: 3.5 GHz',
      },
      {
        name: 'Component Carrier (CC)',
        description:
          'In CA, each carrier is a Component Carrier. PCC = Primary, SCC = Secondary',
        example: 'PCC: Band 78 100MHz + SCC: Band 3 20MHz',
      },
      {
        name: 'Numerology (μ)',
        description:
          'NR subcarrier spacing: μ=0(15kHz) μ=1(30kHz) μ=3(120kHz)',
        example: 'μ=1 (30 kHz SCS) for sub-6GHz NR',
      },
      {
        name: 'SS/PBCH Block',
        description:
          'NR synchronisation signal burst — phone uses this to find and sync to the cell',
        example: 'SSB at 3500.090 MHz',
      },
    ],
    ranEngineerNote:
      'Carrier layer strategy is the core of capacity planning. Adding a new carrier (spectrum layer) at a congested site is the fastest capacity boost. PRB utilisation per carrier determines when to add capacity.',
  },
];

export const SITE_TYPES: ElementType[] = [
  {
    id: 'macro',
    name: 'Macro',
    description:
      'Large tower or rooftop installation providing wide-area outdoor coverage. Operates at 15-50m height with a transmission power of 10-40W per carrier. Typical coverage range of 500m to 5km depending on frequency and environment. The backbone of any mobile network.',
    examples: [
      '60m lattice tower in rural area serving 5km radius',
      'Rooftop installation on a 15-storey building in city centre',
      'Greenfield mast on industrial estate at 30m',
    ],
  },
  {
    id: 'micro',
    name: 'Micro',
    description:
      'Street-level small cell installed at 3-10m height on lampposts, building facades, or street furniture. Coverage range of 100-500m. Used for urban infill, hotspot densification, and coverage in dense city streets where macro signals are blocked by buildings.',
    examples: [
      'Lamppost-mounted cell on Oxford Street serving 200m radius',
      'Wall-mounted unit on a bus shelter in a shopping district',
      'Street cabinet with integrated antenna in a pedestrian zone',
    ],
  },
  {
    id: 'pico',
    name: 'Pico',
    description:
      'Very small indoor or outdoor cell with coverage under 100m. Typically deployed in enterprise offices, shopping malls, airports, and stadiums to provide capacity where macro signals do not penetrate well. Low power (100mW-2W), often installed on ceilings or walls.',
    examples: [
      'Ceiling-mounted unit on each floor of a corporate office building',
      'Cluster of picos throughout a large shopping mall',
      'Stadium concourse coverage nodes',
    ],
  },
  {
    id: 'femto',
    name: 'Femto',
    description:
      'Tiny home or enterprise cell with WiFi-like form factor and 10-30m coverage range. Plugs into broadband and backhauls traffic over the internet. Self-installed by the customer. Used to improve indoor coverage in homes and small offices where macro signal is weak.',
    examples: [
      'BT Smart Hub-style home femtocell plugged into a domestic router',
      'Small enterprise femto in a basement office with no macro signal',
      'Hotel-room-scale indoor coverage node',
    ],
  },
  {
    id: 'das',
    name: 'Distributed Antenna System (DAS)',
    description:
      'A network of small antennas distributed throughout a large venue, all connected by coaxial cable or fibre to a central signal source (headend). The headend can be fed by a macro donor antenna or a dedicated BTS. Used in large buildings, tunnels, airports, stadiums, and underground systems where a single antenna cannot reach everywhere.',
    examples: [
      'London Underground DAS with antennas every 50m in tunnels',
      'Stadium DAS with 200 antennas covering every seat tier',
      'Airport terminal DAS fed by a dedicated rooftop BTS',
    ],
  },
  {
    id: 'aau',
    name: 'Massive MIMO / Active Antenna Unit (AAU)',
    description:
      'Advanced active antenna with 32-192 antenna elements and integrated radio hardware. Supports digital beamforming — forming narrow beams directed at individual users rather than broadcasting in a wide sector. Coverage range >200m in urban environments. Primarily used for 5G NR capacity in dense urban areas. The antenna and the radio unit are a single integrated product.',
    examples: [
      'Ericsson AIR6419 with 64TRX deployed on a city-centre macro site for 5G NR',
      'Nokia AirScale AAHB replacing a legacy 4-port antenna + RRU combination',
      'Huawei AAU5613 providing 5G NR 100MHz TDD in a dense urban cluster',
    ],
  },
];

export const CELL_TYPES: ElementType[] = [
  {
    id: 'lte-fdd',
    name: 'LTE FDD Cell',
    description:
      'LTE cell using Frequency Division Duplex — separate, paired frequency blocks for uplink and downlink transmissions. Full duplex: UE can transmit and receive simultaneously on different frequencies. The most common LTE deployment mode worldwide, used in paired spectrum allocations (e.g., Band 1, Band 3, Band 7, Band 20).',
    examples: [
      'Band 20 (800 MHz) LTE FDD coverage cell — 10 MHz DL / 10 MHz UL',
      'Band 3 (1800 MHz) LTE FDD capacity cell — 20 MHz DL / 20 MHz UL',
      'Band 7 (2600 MHz) LTE FDD high-capacity hotspot layer',
    ],
  },
  {
    id: 'lte-tdd',
    name: 'LTE TDD Cell',
    description:
      'LTE cell using Time Division Duplex — uplink and downlink share the same frequency but are separated in time using configurable time slots. Used in unpaired spectrum (TD-LTE). Asymmetric UL/DL ratio is configurable, useful for downlink-heavy traffic. Common in Bands 38, 39, 40, and 41.',
    examples: [
      'Band 40 (2300 MHz) LTE TDD cell with 7:3 DL:UL ratio',
      'Band 38 (2600 MHz) TDD deployment in markets without paired 2600 MHz spectrum',
      'Band 41 (2500 MHz) LTE TDD cell in a US Sprint/T-Mobile deployment',
    ],
  },
  {
    id: 'nr-sa',
    name: 'NR SA Cell',
    description:
      '5G New Radio Standalone cell — connects directly to the 5G Core (5GC) without any LTE anchor. True end-to-end 5G with all advanced features: network slicing, ultra-low latency, full 5G QoS, and NR-native procedures. Requires a 5G-capable device and a fully deployed 5GC.',
    examples: [
      '5G SA cell on Band 78 (3.5 GHz) in a city with a fully deployed 5GC',
      'Private 5G SA network in a factory using Band 77 CBRS spectrum',
      'NR SA FDD cell on Band 71 (600 MHz) for rural 5G coverage',
    ],
  },
  {
    id: 'nr-nsa',
    name: 'NR NSA Cell',
    description:
      '5G New Radio Non-Standalone cell — uses an LTE cell as the anchor for control plane signalling (RRC, NAS), while the NR cell adds user-plane capacity on top. Also called EN-DC (E-UTRA NR Dual Connectivity). The phone connects to both LTE and NR simultaneously. Most commercially deployed 5G globally is NSA, as it does not require a new 5G core.',
    examples: [
      'Band 78 NR NSA cell anchored to a Band 3 LTE FDD cell (EN-DC)',
      'mmWave NR NSA cell in an indoor venue anchored to sub-6GHz LTE',
      'Early 5G rollout using existing LTE infrastructure plus NR frequency layer',
    ],
  },
  {
    id: 'nr-tdd',
    name: 'NR TDD Cell',
    description:
      'A 5G NR cell using Time Division Duplex — the dominant mode for mid-band (sub-6 GHz) and high-band (mmWave) 5G deployments. Flexible slot configuration (via TDD config in SIB1) allows dynamic DL/UL ratio adjustment. Band 78 (3.5 GHz) and Band 77 (3.7 GHz) are the primary global 5G NR TDD bands. Supports numerology μ=1 (30 kHz SCS) for sub-6 GHz.',
    examples: [
      'Band 78 NR TDD cell with 100 MHz bandwidth and DDDSU slot configuration',
      'Band 258 (26 GHz) mmWave NR TDD cell with 400 MHz bandwidth',
      'Band 41 NR TDD cell with 80 MHz BW in a US or Japanese 5G deployment',
    ],
  },
];

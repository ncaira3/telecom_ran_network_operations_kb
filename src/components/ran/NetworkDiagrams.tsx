// SVG diagram components for each network hierarchy level

export function DiagramRegion() {
  const bands = [
    { label: '700 / 800 MHz', role: 'Coverage Layer', width: 220, color: '#34d399', range: '3–8 km' },
    { label: '1.8 / 2.1 GHz', role: 'Coverage + Capacity', width: 170, color: '#60a5fa', range: '1–3 km' },
    { label: '2.6 / 3.5 GHz', role: 'Capacity Layer', width: 120, color: '#a78bfa', range: '0.3–1 km' },
    { label: '26 GHz (mmWave)', role: 'Super-Capacity', width: 70, color: '#f59e0b', range: '<200 m' },
  ];
  return (
    <svg viewBox="0 0 480 280" style={{ width: '100%', maxWidth: 480 }}>
      <text x={240} y={22} textAnchor="middle" fill="#5a7a95" fontSize={11} fontWeight={700} letterSpacing="0.1em">SPECTRUM STRATEGY — FREQUENCY vs COVERAGE RANGE</text>
      {bands.map((b, i) => {
        const y = 44 + i * 56;
        const barX = 240 - b.width / 2;
        return (
          <g key={b.label}>
            <rect x={barX} y={y} width={b.width} height={34} rx={6} fill={b.color + '25'} stroke={b.color + '60'} strokeWidth={1.5} />
            <text x={240} y={y + 14} textAnchor="middle" fill={b.color} fontSize={12} fontWeight={700}>{b.label}</text>
            <text x={240} y={y + 27} textAnchor="middle" fill={b.color + 'aa'} fontSize={10}>{b.role}</text>
            <text x={barX - 8} y={y + 20} textAnchor="end" fill="#4a6a88" fontSize={10}>{b.range}</text>
            <line x1={barX} y1={y + 17} x2={barX - 6} y2={y + 17} stroke="#1e3048" strokeWidth={1} />
          </g>
        );
      })}
      <line x1={240} y1={38} x2={240} y2={268} stroke="#1e3048" strokeWidth={1} strokeDasharray="3 3" />
      <text x={240} y={280} textAnchor="middle" fill="#2a3d54" fontSize={10}>← wider coverage — same site ← higher capacity →</text>
      {/* Arrows on left indicating frequency direction */}
      <text x={10} y={140} fill="#2a3d54" fontSize={9} transform="rotate(-90,10,140)">FREQUENCY</text>
      <line x1={18} y1={45} x2={18} y2={255} stroke="#1e3048" strokeWidth={1} markerEnd="url(#arr2)" />
      <defs>
        <marker id="arr2" markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto">
          <polygon points="0 0, 6 2.5, 0 5" fill="#1e3048" />
        </marker>
      </defs>
    </svg>
  );
}

export function DiagramCluster() {
  // Site topology showing cluster of 5 sites with backhaul connections
  const sites = [
    { x: 210, y: 100, label: 'Site A', color: '#60a5fa' },
    { x: 320, y: 80,  label: 'Site B', color: '#60a5fa' },
    { x: 360, y: 180, label: 'Site C', color: '#60a5fa' },
    { x: 200, y: 200, label: 'Site D', color: '#60a5fa' },
    { x: 120, y: 140, label: 'Site E', color: '#60a5fa' },
  ];
  const links = [[0,1],[1,2],[2,3],[3,4],[4,0],[1,3]];
  const towerPts = (cx: number, cy: number) => `${cx},${cy-18} ${cx-6},${cy+2} ${cx+6},${cy+2}`;
  return (
    <svg viewBox="0 0 480 300" style={{ width: '100%', maxWidth: 480 }}>
      <text x={240} y={22} textAnchor="middle" fill="#5a7a95" fontSize={11} fontWeight={700} letterSpacing="0.1em">CLUSTER TOPOLOGY — SITES AND BACKHAUL MESH</text>
      {/* Coverage circles */}
      {sites.map((s, i) => (
        <circle key={`cov-${i}`} cx={s.x} cy={s.y} r={60} fill="#60a5fa08" stroke="#60a5fa20" strokeWidth={1} strokeDasharray="4 3" />
      ))}
      {/* Xn/X2 links */}
      {links.map(([a, b], i) => (
        <line key={i} x1={sites[a].x} y1={sites[a].y} x2={sites[b].x} y2={sites[b].y} stroke="#1e3a5e" strokeWidth={1.5} strokeDasharray="5 3" />
      ))}
      {/* Sites */}
      {sites.map((s, i) => (
        <g key={`site-${i}`}>
          <polygon points={towerPts(s.x, s.y)} fill={s.color} />
          <line x1={s.x} y1={s.y+2} x2={s.x} y2={s.y+16} stroke={s.color} strokeWidth={2} />
          <rect x={s.x-10} y={s.y+16} width={20} height={10} rx={2} fill="#1e3a5e" stroke={s.color} strokeWidth={1} />
          <text x={s.x} y={s.y+38} textAnchor="middle" fill={s.color} fontSize={10} fontWeight={600}>{s.label}</text>
        </g>
      ))}
      {/* Xn label */}
      <text x={265} y={145} fill="#2a3d54" fontSize={9} fontStyle="italic">Xn/X2</text>
      {/* Core connection */}
      <line x1={210} y1={100} x2={210} y2={255} stroke="#34d399" strokeWidth={1.5} strokeDasharray="4 2" />
      <rect x={165} y={255} width={90} height={22} rx={5} fill="#052e16" stroke="#34d399" strokeWidth={1} />
      <text x={210} y={269} textAnchor="middle" fill="#34d399" fontSize={10} fontWeight={600}>5G Core / EPC</text>
      <text x={215} y={245} fill="#34d399" fontSize={9}>Backhaul</text>
      {/* Legend */}
      <circle cx={30} cy={275} r={5} fill="#60a5fa08" stroke="#60a5fa40" strokeWidth={1} />
      <text x={40} y={279} fill="#4a6a88" fontSize={9}>Coverage</text>
      <line x1={80} y1={275} x2={100} y2={275} stroke="#1e3a5e" strokeWidth={1.5} strokeDasharray="4 2" />
      <text x={106} y={279} fill="#4a6a88" fontSize={9}>Xn/X2 link</text>
    </svg>
  );
}

export function DiagramSite() {
  return (
    <svg viewBox="0 0 480 380" style={{ width: '100%', maxWidth: 480 }}>
      <text x={240} y={22} textAnchor="middle" fill="#5a7a95" fontSize={11} fontWeight={700} letterSpacing="0.1em">MACRO SITE — HARDWARE CROSS-SECTION</text>

      {/* Tower mast */}
      <line x1={240} y1={50} x2={240} y2={290} stroke="#1e3a5e" strokeWidth={6} strokeLinecap="round" />
      {/* Cross-braces */}
      {[90,130,170,210].map(y => (
        <line key={y} x1={220} y1={y} x2={260} y2={y} stroke="#1e3a5e" strokeWidth={2} />
      ))}

      {/* Sector A (0°) - left */}
      <g transform="translate(155,60)">
        <rect x={-15} y={-28} width={30} height={56} rx={4} fill="#60a5fa25" stroke="#60a5fa" strokeWidth={1.5} />
        <text x={0} y={-12} textAnchor="middle" fill="#60a5fa" fontSize={9} fontWeight={700}>ANT A</text>
        <text x={0} y={2} textAnchor="middle" fill="#60a5fa" fontSize={8}>0°</text>
        <text x={0} y={14} textAnchor="middle" fill="#4a6a88" fontSize={7.5}>RRU/AAU</text>
        <text x={0} y={24} textAnchor="middle" fill="#4a6a88" fontSize={7}>4T4R/64T64R</text>
        {/* Feeder to tower */}
        <line x1={15} y1={0} x2={70} y2={20} stroke="#1e3048" strokeWidth={1.5} strokeDasharray="3 2" />
      </g>

      {/* Sector B (120°) - centre-right */}
      <g transform="translate(310,80)">
        <rect x={-15} y={-28} width={30} height={56} rx={4} fill="#34d39925" stroke="#34d399" strokeWidth={1.5} />
        <text x={0} y={-12} textAnchor="middle" fill="#34d399" fontSize={9} fontWeight={700}>ANT B</text>
        <text x={0} y={2} textAnchor="middle" fill="#34d399" fontSize={8}>120°</text>
        <text x={0} y={14} textAnchor="middle" fill="#4a6a88" fontSize={7.5}>RRU/AAU</text>
        <text x={0} y={24} textAnchor="middle" fill="#4a6a88" fontSize={7}>4T4R/64T64R</text>
        <line x1={-15} y1={0} x2={-55} y2={25} stroke="#1e3048" strokeWidth={1.5} strokeDasharray="3 2" />
      </g>

      {/* Sector C (240°) - centre-right lower */}
      <g transform="translate(310,160)">
        <rect x={-15} y={-28} width={30} height={56} rx={4} fill="#fb923c25" stroke="#fb923c" strokeWidth={1.5} />
        <text x={0} y={-12} textAnchor="middle" fill="#fb923c" fontSize={9} fontWeight={700}>ANT C</text>
        <text x={0} y={2} textAnchor="middle" fill="#fb923c" fontSize={8}>240°</text>
        <text x={0} y={14} textAnchor="middle" fill="#4a6a88" fontSize={7.5}>RRU/AAU</text>
        <text x={0} y={24} textAnchor="middle" fill="#4a6a88" fontSize={7}>4T4R/64T64R</text>
        <line x1={-15} y1={0} x2={-55} y2={-40} stroke="#1e3048" strokeWidth={1.5} strokeDasharray="3 2" />
      </g>

      {/* BBU Cabinet */}
      <g transform="translate(200,290)">
        <rect x={0} y={0} width={80} height={60} rx={4} fill="#0d1829" stroke="#1e3a5e" strokeWidth={1.5} />
        <rect x={5} y={5} width={70} height={12} rx={2} fill="#1e3a5e" />
        <text x={40} y={14} textAnchor="middle" fill="#60a5fa" fontSize={8} fontWeight={700}>BBU / gNB</text>
        <rect x={5} y={20} width={30} height={8} rx={2} fill="#0a1525" stroke="#1e3048" />
        <text x={20} y={27} textAnchor="middle" fill="#4a6a88" fontSize={7}>Baseband</text>
        <rect x={38} y={20} width={37} height={8} rx={2} fill="#0a1525" stroke="#1e3048" />
        <text x={56} y={27} textAnchor="middle" fill="#4a6a88" fontSize={7}>Power</text>
        <rect x={5} y={31} width={70} height={8} rx={2} fill="#052e16" stroke="#34d399" strokeWidth={0.8} />
        <text x={40} y={38} textAnchor="middle" fill="#34d399" fontSize={7}>Transport / Backhaul</text>
        <text x={40} y={55} textAnchor="middle" fill="#4a6a88" fontSize={8}>Cabinet</text>
      </g>

      {/* Ground + Foundation */}
      <line x1={150} y1={350} x2={330} y2={350} stroke="#1e3048" strokeWidth={2} />
      {[160,175,190,205,220,235,250,265,280,295,310,325].map((x,i) => (
        <line key={i} x1={x} y1={350} x2={x-8} y2={358} stroke="#1e3048" strokeWidth={1} />
      ))}

      {/* Fibre out */}
      <line x1={200} y1={335} x2={140} y2={360} stroke="#34d399" strokeWidth={2} strokeDasharray="4 2" />
      <text x={130} y={370} textAnchor="middle" fill="#34d399" fontSize={9}>Fibre → Core</text>

      {/* UPS/Power */}
      <rect x={330} y={295} width={50} height={40} rx={4} fill="#0d1829" stroke="#f59e0b" strokeWidth={1} />
      <text x={355} y={312} textAnchor="middle" fill="#f59e0b" fontSize={8} fontWeight={700}>UPS</text>
      <text x={355} y={325} textAnchor="middle" fill="#4a6a88" fontSize={7}>4h backup</text>

      {/* Power line to cabinet */}
      <line x1={330} y1={315} x2={280} y2={315} stroke="#f59e0b" strokeWidth={1} strokeDasharray="3 2" />

      {/* Labels */}
      <text x={100} y={65} fill="#4a6a88" fontSize={9} textAnchor="middle">Antenna</text>
      <text x={100} y={75} fill="#4a6a88" fontSize={9} textAnchor="middle">Panels</text>
      <line x1={140} y1={68} x2={155} y2={65} stroke="#1e3048" strokeWidth={0.8} />
      <text x={240} y={270} fill="#4a6a88" fontSize={9} textAnchor="middle">↑ Tower Mast</text>
    </svg>
  );
}

export function DiagramSector() {
  // Top-down 3-sector coverage diagram
  const cx = 240, cy = 170, r = 120;
  const azimuths = [0, 120, 240]; // degrees
  const colors = ['#60a5fa', '#34d399', '#fb923c'];
  const halfBeam = 32.5; // 65° beamwidth / 2

  function sectorPath(az: number, color: string, idx: number) {
    const a1 = ((az - halfBeam - 90) * Math.PI) / 180;
    const a2 = ((az + halfBeam - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    return (
      <g key={idx}>
        <path d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
          fill={color + '18'} stroke={color} strokeWidth={1.5} />
        {/* Centre axis line */}
        <line x1={cx} y1={cy}
          x2={cx + r * 0.85 * Math.cos(((az - 90) * Math.PI) / 180)}
          y2={cy + r * 0.85 * Math.sin(((az - 90) * Math.PI) / 180)}
          stroke={color} strokeWidth={1} strokeDasharray="4 3" />
        {/* Sector label */}
        <text
          x={cx + (r + 18) * Math.cos(((az - 90) * Math.PI) / 180)}
          y={cy + (r + 18) * Math.sin(((az - 90) * Math.PI) / 180)}
          textAnchor="middle" dominantBaseline="middle" fill={color} fontSize={11} fontWeight={700}>
          {String.fromCharCode(65 + idx)}
        </text>
        {/* Azimuth label */}
        <text
          x={cx + (r - 30) * Math.cos(((az - 90) * Math.PI) / 180)}
          y={cy + (r - 30) * Math.sin(((az - 90) * Math.PI) / 180)}
          textAnchor="middle" dominantBaseline="middle" fill={color + 'cc'} fontSize={9}>
          {az}°
        </text>
      </g>
    );
  }

  return (
    <svg viewBox="0 0 480 340" style={{ width: '100%', maxWidth: 480 }}>
      <text x={240} y={22} textAnchor="middle" fill="#5a7a95" fontSize={11} fontWeight={700} letterSpacing="0.1em">3-SECTOR COVERAGE — TOP-DOWN VIEW</text>
      {/* Compass */}
      <text x={240} y={46} textAnchor="middle" fill="#2a3d54" fontSize={10} fontWeight={700}>N</text>
      <line x1={240} y1={50} x2={240} y2={58} stroke="#2a3d54" strokeWidth={1} />
      <text x={365} y={174} fill="#2a3d54" fontSize={10}>E</text>
      <text x={115} y={174} fill="#2a3d54" fontSize={10}>W</text>
      <text x={240} y={302} textAnchor="middle" fill="#2a3d54" fontSize={10}>S</text>

      {/* Coverage range rings */}
      {[0.33, 0.66, 1].map((f, i) => (
        <circle key={i} cx={cx} cy={cy} r={r * f} fill="none" stroke="#162032" strokeWidth={1} strokeDasharray="3 3" />
      ))}

      {/* Sectors */}
      {azimuths.map((az, i) => sectorPath(az, colors[i], i))}

      {/* Site dot */}
      <circle cx={cx} cy={cy} r={6} fill="#fff" stroke="#60a5fa" strokeWidth={2} />
      <text x={cx} y={cy + 18} textAnchor="middle" fill="#7eb8e8" fontSize={10}>Site</text>

      {/* Beamwidth annotation */}
      <text x={50} y={290} fill="#4a6a88" fontSize={9}>H-plane beamwidth: 65°</text>
      <text x={50} y={302} fill="#4a6a88" fontSize={9}>Coverage per sector: ~120° nominal</text>
      {/* Range annotation */}
      <line x1={240} y1={cy} x2={240} y2={cy - r} stroke="#2a3d54" strokeWidth={1} markerEnd="url(#arr3)" />
      <text x={252} y={cy - r/2} fill="#4a6a88" fontSize={9}>~500m–3km</text>
      <defs>
        <marker id="arr3" markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto">
          <polygon points="0 0, 6 2.5, 0 5" fill="#2a3d54" />
        </marker>
      </defs>

      {/* Tilt effect illustration */}
      <text x={50} y={40} fill="#f59e0b" fontSize={9} fontWeight={600}>Tilt effect:</text>
      <text x={50} y={52} fill="#4a6a88" fontSize={8.5}>↑ Tilt → shorter range</text>
      <text x={50} y={63} fill="#4a6a88" fontSize={8.5}>↓ Tilt → longer range</text>
    </svg>
  );
}

export function DiagramCell() {
  // Frequency layer strategy — concentric circles
  const layers = [
    { band: '700 / 800 MHz', r: 160, color: '#34d399', label: 'Coverage Layer', detail: 'Max range' },
    { band: '1.8 / 2.1 GHz', r: 110, color: '#60a5fa', label: 'Capacity Layer', detail: 'Mid range' },
    { band: '3.5 GHz',        r: 65,  color: '#a78bfa', label: 'High Capacity',  detail: 'Near site' },
    { band: '26 GHz',          r: 28,  color: '#f59e0b', label: 'Super-Capacity', detail: 'Dense urban' },
  ];
  return (
    <svg viewBox="0 0 480 360" style={{ width: '100%', maxWidth: 480 }}>
      <text x={240} y={22} textAnchor="middle" fill="#5a7a95" fontSize={11} fontWeight={700} letterSpacing="0.1em">CELL LAYER STRATEGY — FREQUENCY vs RANGE</text>
      {layers.map((l, i) => (
        <g key={l.band}>
          <circle cx={240} cy={195} r={l.r} fill={l.color + '10'} stroke={l.color} strokeWidth={i === 0 ? 2 : 1.5} strokeDasharray={i > 0 ? undefined : '6 3'} />
          {/* Band label on right side */}
          <text x={240 + l.r + 8} y={195} dominantBaseline="middle" fill={l.color} fontSize={10} fontWeight={600}>{l.band}</text>
          <text x={240 + l.r + 8} y={208} dominantBaseline="middle" fill="#4a6a88" fontSize={9}>{l.label}</text>
        </g>
      ))}
      {/* Site at center */}
      <circle cx={240} cy={195} r={8} fill="#fff" stroke="#60a5fa" strokeWidth={2} />
      <line x1={236} y1={187} x2={244} y2={195} stroke="#60a5fa" strokeWidth={1.5} />
      <line x1={244} y1={187} x2={236} y2={195} stroke="#60a5fa" strokeWidth={1.5} />
      <text x={240} y={214} textAnchor="middle" fill="#60a5fa" fontSize={9}>Site</text>

      {/* Legend for layers */}
      <text x={30} y={50} fill="#5a7a95" fontSize={10} fontWeight={700}>Cell Types:</text>
      {[
        { c:'#34d399', t:'Macro — wide coverage' },
        { c:'#60a5fa', t:'Standard cell' },
        { c:'#a78bfa', t:'Small cell / hotspot' },
        { c:'#f59e0b', t:'mmWave cell' },
      ].map((item, i) => (
        <g key={i}>
          <rect x={30} y={58+i*16} width={10} height={10} rx={2} fill={item.c+'40'} stroke={item.c} strokeWidth={1} />
          <text x={45} y={67+i*16} fill="#7899bb" fontSize={9}>{item.t}</text>
        </g>
      ))}

      {/* CA annotation */}
      <rect x={30} y={340} width={200} height={14} rx={3} fill="#1e3a5e" />
      <text x={130} y={350} textAnchor="middle" fill="#60a5fa" fontSize={9}>CA: UE uses multiple layers simultaneously</text>
    </svg>
  );
}

export function DiagramCarrier() {
  // Carrier aggregation + frequency band visualization
  const bands = [
    { name: 'Band 28 (700 MHz)', x: 30, bw: 10, color: '#34d399', role: 'Coverage anchor' },
    { name: 'Band 3 (1800 MHz)', x: 100, bw: 20, color: '#60a5fa', role: 'Main capacity' },
    { name: 'Band 1 (2100 MHz)', x: 165, bw: 20, color: '#a78bfa', role: 'Capacity layer' },
    { name: 'Band 78 (3.5 GHz)', x: 240, bw: 100, color: '#fb923c', role: 'High capacity 5G' },
    { name: 'Band 258 (26 GHz)', x: 380, bw: 400, color: '#f59e0b', role: 'Ultra-capacity mmW' },
  ];
  const scale = 0.7; // pixels per MHz
  return (
    <svg viewBox="0 0 480 280" style={{ width: '100%', maxWidth: 480 }}>
      <text x={240} y={22} textAnchor="middle" fill="#5a7a95" fontSize={11} fontWeight={700} letterSpacing="0.1em">CARRIER / SPECTRUM — BANDWIDTH COMPARISON</text>

      {/* Frequency axis */}
      <line x1={20} y1={180} x2={460} y2={180} stroke="#1e3048" strokeWidth={1.5} />
      <text x={240} y={260} textAnchor="middle" fill="#4a6a88" fontSize={9}>Frequency (relative, not to scale)</text>

      {/* Carrier blocks */}
      {bands.map((b, i) => {
        const blockW = Math.max(b.bw * scale, 40);
        const bx = 20 + i * 88;
        return (
          <g key={b.name}>
            <rect x={bx} y={120} width={blockW} height={60} rx={4} fill={b.color + '25'} stroke={b.color} strokeWidth={1.5} />
            <text x={bx + blockW/2} y={142} textAnchor="middle" fill={b.color} fontSize={9} fontWeight={700}>{b.bw} MHz</text>
            <text x={bx + blockW/2} y={155} textAnchor="middle" fill={b.color + 'cc'} fontSize={8}>({b.role.split(' ')[0]})</text>
            {/* x-axis tick */}
            <line x1={bx + blockW/2} y1={180} x2={bx + blockW/2} y2={187} stroke={b.color} strokeWidth={1} />
            {/* Band name below axis */}
            <text x={bx + blockW/2} y={200} textAnchor="middle" fill={b.color} fontSize={8} fontWeight={600}>{b.bw}MHz</text>
            <text x={bx + blockW/2} y={212} textAnchor="middle" fill="#4a6a88" fontSize={7.5}>{b.name.split(' ')[1]}</text>
            <text x={bx + blockW/2} y={222} textAnchor="middle" fill="#3a5575" fontSize={7}>{b.name.split(' ')[0]}</text>
          </g>
        );
      })}

      {/* Carrier Aggregation illustration */}
      <text x={20} y={106} fill="#5a7a95" fontSize={10} fontWeight={700}>Carrier Aggregation (CA) — combining carriers:</text>
      <rect x={20} y={70} width={40} height={24} rx={3} fill="#60a5fa30" stroke="#60a5fa" strokeWidth={1.5} />
      <text x={40} y={85} textAnchor="middle" fill="#60a5fa" fontSize={9} fontWeight={700}>PCC</text>
      <text x={68} y={85} fill="#7899bb" fontSize={12} fontWeight={700}>+</text>
      <rect x={80} y={70} width={40} height={24} rx={3} fill="#a78bfa30" stroke="#a78bfa" strokeWidth={1.5} />
      <text x={100} y={85} textAnchor="middle" fill="#a78bfa" fontSize={9} fontWeight={700}>SCC</text>
      <text x={128} y={85} fill="#7899bb" fontSize={12} fontWeight={700}>=</text>
      <rect x={140} y={64} width={80} height={36} rx={3} fill="#34d39915" stroke="#34d399" strokeWidth={1.5} strokeDasharray="4 2" />
      <text x={180} y={82} textAnchor="middle" fill="#34d399" fontSize={10} fontWeight={700}>Higher throughput</text>
      <text x={180} y={94} textAnchor="middle" fill="#34d399" fontSize={8}>UE uses both simultaneously</text>
    </svg>
  );
}

import { useState } from 'react';

// ─── Shared styles ────────────────────────────────────────────────────────
const INPUT_STYLE: React.CSSProperties = {
  width: '100%', height: 36, background: '#0d1829',
  border: '1px solid #1e3048', borderRadius: 7,
  color: '#c8daf0', fontSize: 13, padding: '0 12px',
  outline: 'none', boxSizing: 'border-box',
};
const LABEL_STYLE: React.CSSProperties = {
  fontSize: 11.5, color: '#7899bb', fontWeight: 500, marginBottom: 4,
};
const UNIT_STYLE: React.CSSProperties = {
  fontSize: 10.5, color: '#4a6a88', marginLeft: 6, fontFamily: 'monospace',
};
const RESULT_STYLE: React.CSSProperties = {
  fontSize: 28, fontWeight: 800, color: '#34d399', lineHeight: 1,
};
const FORMULA_STYLE: React.CSSProperties = {
  fontFamily: 'monospace', fontSize: 11.5, color: '#4a7090',
  background: '#080f1c', border: '1px solid #162032',
  borderRadius: 6, padding: '8px 12px', lineHeight: 1.8,
};

function Field({ label, unit, value, onChange, min, max, step }:
  { label: string; unit: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={LABEL_STYLE}>{label} <span style={UNIT_STYLE}>{unit}</span></div>
      <input
        type="number" value={value} min={min} max={max} step={step ?? 0.1}
        onChange={e => onChange(parseFloat(e.target.value) || 0)}
        style={INPUT_STYLE}
      />
    </div>
  );
}

function ResultBox({ label, value, unit, note }: { label: string; value: string; unit: string; note?: string }) {
  return (
    <div style={{
      background: '#052e16', border: '1px solid #10b981',
      borderRadius: 10, padding: '16px 20px', marginBottom: 12,
    }}>
      <div style={{ fontSize: 10.5, color: '#6ee7b7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>{label}</div>
      <div style={RESULT_STYLE}>{value} <span style={{ fontSize: 16, fontWeight: 400, color: '#6ee7b7' }}>{unit}</span></div>
      {note && <div style={{ fontSize: 11, color: '#4a6a88', marginTop: 6 }}>{note}</div>}
    </div>
  );
}

function CalcLayout({ title, spec, children, formula, results }:
  { title: string; spec: string; children: React.ReactNode; formula: string; results: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
      {/* Left: inputs */}
      <div style={{ width: 320, flexShrink: 0, overflowY: 'auto', padding: '20px 20px', borderRight: '1px solid #162032', background: '#07101e' }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#c8daf0', marginBottom: 4 }}>{title}</div>
        <div style={{ fontSize: 10.5, color: '#3d5e7a', fontFamily: 'monospace', marginBottom: 16 }}>{spec}</div>
        {children}
      </div>
      {/* Right: outputs */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', background: '#07101e' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#5a7a95', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 14 }}>Results</div>
        {results}
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#3a5575', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Formula</div>
          <pre style={FORMULA_STYLE}>{formula}</pre>
        </div>
      </div>
    </div>
  );
}

// ─── Calculator 1: Link Budget ────────────────────────────────────────────
function LinkBudget() {
  const [freq, setFreq] = useState(1800);       // MHz
  const [txPow, setTxPow] = useState(46);       // dBm
  const [txGain, setTxGain] = useState(17);     // dBi
  const [txLoss, setTxLoss] = useState(2);      // dB cable+connector
  const [rxSens, setRxSens] = useState(-100);   // dBm UE sensitivity
  const [rxGain, setRxGain] = useState(0);      // dBi UE antenna
  const [snrReq, setSnrReq] = useState(8);      // dB required SNR
  const [shadowMargin, setShadowMargin] = useState(8);
  const [ifMargin, setIfMargin] = useState(3);
  const [bodyLoss, setBodyLoss] = useState(3);
  const [penetration, setPenetration] = useState(0); // indoor penetration

  const eirp = txPow + txGain - txLoss;
  const mapl = eirp - rxSens + rxGain - snrReq - shadowMargin - ifMargin - bodyLoss - penetration;
  const radiusKm = Math.pow(10, (mapl - 20 * Math.log10(freq) - 32.44) / 20);

  return (
    <CalcLayout
      title="Link Budget Calculator"
      spec="DL Link Budget — 3GPP methodology"
      formula={`EIRP       = P_tx + G_tx − L_cable
             = ${txPow} + ${txGain} − ${txLoss} = ${eirp.toFixed(1)} dBm

MAPL       = EIRP − Sens + G_rx − SNR − Margins
           = ${eirp.toFixed(1)} − (${rxSens}) + ${rxGain} − ${snrReq}
             − ${shadowMargin}(shadow) − ${ifMargin}(interf) − ${bodyLoss}(body) − ${penetration}(penet)
           = ${mapl.toFixed(1)} dB

Cell Radius (FSPL):
  FSPL = 32.44 + 20·log(d_km) + 20·log(f_MHz)
  d = 10^((MAPL − 20·log(${freq}) − 32.44) / 20)
  d = ${radiusKm.toFixed(2)} km`}
      results={<>
        <ResultBox label="EIRP" value={eirp.toFixed(1)} unit="dBm" note="Effective Isotropic Radiated Power" />
        <ResultBox label="Max Allowable Path Loss" value={mapl.toFixed(1)} unit="dB" note="Maximum path loss before link fails" />
        <ResultBox label="Cell Radius (FSPL)" value={radiusKm >= 1 ? radiusKm.toFixed(2) + ' km' : (radiusKm * 1000).toFixed(0) + ' m'} unit="" note={`At ${freq} MHz, ideal free-space conditions`} />
      </>}
    >
      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#3a5575', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Transmitter</div>
      <Field label="TX Power" unit="dBm" value={txPow} onChange={setTxPow} min={0} max={60} />
      <Field label="TX Antenna Gain" unit="dBi" value={txGain} onChange={setTxGain} min={0} max={30} />
      <Field label="TX Cable + Connector Loss" unit="dB" value={txLoss} onChange={setTxLoss} min={0} max={10} />
      <Field label="Carrier Frequency" unit="MHz" value={freq} onChange={setFreq} min={700} max={40000} step={100} />
      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#3a5575', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '12px 0 8px' }}>Receiver (UE)</div>
      <Field label="UE Sensitivity" unit="dBm" value={rxSens} onChange={setRxSens} min={-130} max={-50} />
      <Field label="UE Antenna Gain" unit="dBi" value={rxGain} onChange={setRxGain} min={-5} max={5} />
      <Field label="Required SNR / SINR" unit="dB" value={snrReq} onChange={setSnrReq} min={0} max={30} />
      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#3a5575', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '12px 0 8px' }}>Margins</div>
      <Field label="Shadow Fade Margin" unit="dB" value={shadowMargin} onChange={setShadowMargin} min={0} max={20} />
      <Field label="Interference Margin" unit="dB" value={ifMargin} onChange={setIfMargin} min={0} max={15} />
      <Field label="Body Loss" unit="dB" value={bodyLoss} onChange={setBodyLoss} min={0} max={10} />
      <Field label="In-Building Penetration" unit="dB" value={penetration} onChange={setPenetration} min={0} max={30} />
    </CalcLayout>
  );
}

// ─── Calculator 2: Path Loss Models ──────────────────────────────────────
function PathLossCalc() {
  const [model, setModel] = useState<'fspl' | 'hata' | 'cost231' | 'uma'>('hata');
  const [freq, setFreq] = useState(1800);    // MHz
  const [dist, setDist] = useState(1);       // km
  const [hb, setHb] = useState(30);          // base station height m
  const [hm, setHm] = useState(1.5);         // mobile height m
  const [env, setEnv] = useState<'urban' | 'suburban' | 'rural'>('urban');

  function fspl() { return 32.44 + 20 * Math.log10(dist) + 20 * Math.log10(freq); }
  function correctionFactor() {
    if (env === 'urban') return (1.1 * Math.log10(freq) - 0.7) * hm - (1.56 * Math.log10(freq) - 0.8);
    return 8.29 * Math.pow(Math.log10(1.54 * hm), 2) - 1.1;
  }
  function hataUrban() {
    const a = correctionFactor();
    return 69.55 + 26.16 * Math.log10(freq) - 13.82 * Math.log10(hb) - a + (44.9 - 6.55 * Math.log10(hb)) * Math.log10(dist);
  }
  function hataSuburban() { const Lu = hataUrban(); return Lu - 2 * Math.pow(Math.log10(freq / 28), 2) - 5.4; }
  function hataRural() { const Lu = hataUrban(); return Lu - 4.78 * Math.pow(Math.log10(freq), 2) + 18.33 * Math.log10(freq) - 40.94; }
  function cost231() {
    const a = correctionFactor();
    const Cm = env === 'urban' ? 3 : 0;
    return 46.3 + 33.9 * Math.log10(freq) - 13.82 * Math.log10(hb) - a + (44.9 - 6.55 * Math.log10(hb)) * Math.log10(dist) + Cm;
  }
  function uma3gpp() { return 28.0 + 22 * Math.log10(dist * 1000) + 20 * Math.log10(freq / 1000); }

  const pl = model === 'fspl' ? fspl() : model === 'hata' ? (env === 'suburban' ? hataSuburban() : env === 'rural' ? hataRural() : hataUrban()) : model === 'cost231' ? cost231() : uma3gpp();

  const MODELS = [
    { id: 'fspl', label: 'Free Space (FSPL)' },
    { id: 'hata', label: 'Okumura-Hata (150-1500 MHz)' },
    { id: 'cost231', label: 'COST-231 Hata (1500-2000 MHz)' },
    { id: 'uma', label: '3GPP UMa LOS (TR38.901)' },
  ] as const;

  return (
    <CalcLayout
      title="Path Loss Calculator"
      spec="RF propagation models — ITU / 3GPP"
      formula={model === 'fspl'
        ? `FSPL = 32.44 + 20·log₁₀(d_km) + 20·log₁₀(f_MHz)\n     = 32.44 + ${(20*Math.log10(dist)).toFixed(1)} + ${(20*Math.log10(freq)).toFixed(1)}\n     = ${pl.toFixed(1)} dB`
        : model === 'hata'
        ? `Okumura-Hata (${env}):\nLu = 69.55 + 26.16·log(f) − 13.82·log(h_b) − a(h_m)\n   + (44.9 − 6.55·log(h_b))·log(d)\n\na(h_m) = ${correctionFactor().toFixed(2)} dB (mobile correction)\nL = ${pl.toFixed(1)} dB`
        : model === 'cost231'
        ? `COST-231 Hata (${env}):\nL = 46.3 + 33.9·log(f) − 13.82·log(h_b) − a(h_m)\n  + (44.9 − 6.55·log(h_b))·log(d) + C_m\nL = ${pl.toFixed(1)} dB`
        : `3GPP UMa LOS (TR38.901):\nL = 28.0 + 22·log₁₀(d_3D_m) + 20·log₁₀(f_GHz)\n  = 28.0 + ${(22*Math.log10(dist*1000)).toFixed(1)} + ${(20*Math.log10(freq/1000)).toFixed(1)}\n  = ${pl.toFixed(1)} dB`}
      results={<>
        <ResultBox label="Path Loss" value={pl.toFixed(1)} unit="dB" note={`${model.toUpperCase()} · ${freq} MHz · ${dist} km · ${env}`} />
        <div style={{ background: '#0d1829', border: '1px solid #1e3048', borderRadius: 8, padding: '12px 16px', marginTop: 8 }}>
          <div style={{ fontSize: 11, color: '#5a7a95', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>All Models at {dist} km</div>
          {[{ l: 'FSPL', v: fspl() }, { l: 'Hata Urban', v: hataUrban() }, { l: 'COST-231', v: cost231() }, { l: '3GPP UMa LOS', v: uma3gpp() }].map(({ l, v }) => (
            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#7899bb', marginBottom: 6 }}>
              <span>{l}</span><span style={{ fontFamily: 'monospace', color: '#9bbdd8' }}>{v.toFixed(1)} dB</span>
            </div>
          ))}
        </div>
      </>}
    >
      <div style={{ marginBottom: 12 }}>
        <div style={LABEL_STYLE}>Propagation Model</div>
        {MODELS.map(m => (
          <button key={m.id} onClick={() => setModel(m.id)} style={{
            display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', marginBottom: 4,
            background: model === m.id ? '#1e3a5e' : '#0d1829',
            border: `1px solid ${model === m.id ? '#3b82f6' : '#1e3048'}`,
            borderRadius: 6, color: model === m.id ? '#60a5fa' : '#7899bb',
            fontSize: 12, cursor: 'pointer',
          }}>{m.label}</button>
        ))}
      </div>
      <Field label="Frequency" unit="MHz" value={freq} onChange={setFreq} min={150} max={40000} step={100} />
      <Field label="Distance" unit="km" value={dist} onChange={setDist} min={0.1} max={50} step={0.1} />
      {model !== 'fspl' && model !== 'uma' && <>
        <Field label="Base Station Height" unit="m" value={hb} onChange={setHb} min={10} max={200} />
        <Field label="Mobile Height" unit="m" value={hm} onChange={setHm} min={1} max={10} />
        <div style={{ marginBottom: 12 }}>
          <div style={LABEL_STYLE}>Environment</div>
          {(['urban', 'suburban', 'rural'] as const).map(e => (
            <button key={e} onClick={() => setEnv(e)} style={{
              marginRight: 6, padding: '5px 12px', fontSize: 11, fontWeight: 600, borderRadius: 12,
              background: env === e ? '#1e3a5e' : 'transparent', border: `1px solid ${env === e ? '#3b82f6' : '#1e3048'}`,
              color: env === e ? '#60a5fa' : '#4a6a88', cursor: 'pointer', textTransform: 'capitalize',
            }}>{e}</button>
          ))}
        </div>
      </>}
    </CalcLayout>
  );
}

// ─── Calculator 3: Shannon Capacity ──────────────────────────────────────
function ShannonCalc() {
  const [bw, setBw] = useState(20);       // MHz
  const [sinr, setSinr] = useState(15);   // dB
  const [efficiency, setEfficiency] = useState(75); // % overhead reduction

  const sinrLinear = Math.pow(10, sinr / 10);
  const shannonBps = bw * 1e6 * Math.log2(1 + sinrLinear);
  const shannonMbps = shannonBps / 1e6;
  const practicalMbps = shannonMbps * (efficiency / 100);

  const SINR_TABLE = [
    { sinr: -5, mcs: 'QPSK 1/4', mbps: (bw * 1e6 * Math.log2(1 + Math.pow(10, -5/10)) / 1e6 * efficiency/100).toFixed(1) },
    { sinr: 0,  mcs: 'QPSK 1/2', mbps: (bw * 1e6 * Math.log2(1 + 1) / 1e6 * efficiency/100).toFixed(1) },
    { sinr: 10, mcs: '16QAM 2/3', mbps: (bw * 1e6 * Math.log2(1 + 10) / 1e6 * efficiency/100).toFixed(1) },
    { sinr: 20, mcs: '64QAM 4/5', mbps: (bw * 1e6 * Math.log2(1 + 100) / 1e6 * efficiency/100).toFixed(1) },
    { sinr: 30, mcs: '256QAM 5/6', mbps: (bw * 1e6 * Math.log2(1 + 1000) / 1e6 * efficiency/100).toFixed(1) },
  ];

  return (
    <CalcLayout
      title="Shannon Capacity"
      spec="C = B · log₂(1 + S/N)"
      formula={`Theoretical:  C = B × log₂(1 + SNR_linear)
              = ${bw}×10⁶ × log₂(1 + 10^(${sinr}/10))
              = ${bw}×10⁶ × ${Math.log2(1+sinrLinear).toFixed(3)}
              = ${shannonMbps.toFixed(1)} Mbps

Practical (${efficiency}% efficiency):
              = ${shannonMbps.toFixed(1)} × ${efficiency/100}
              = ${practicalMbps.toFixed(1)} Mbps`}
      results={<>
        <ResultBox label="Shannon Limit" value={shannonMbps.toFixed(1)} unit="Mbps" note="Theoretical maximum — never achievable in practice" />
        <ResultBox label="Practical Throughput" value={practicalMbps.toFixed(1)} unit="Mbps" note={`After ${100-efficiency}% overhead (pilot symbols, guard, PDCCH etc.)`} />
        <div style={{ background: '#0d1829', border: '1px solid #1e3048', borderRadius: 8, padding: '12px 16px', marginTop: 8 }}>
          <div style={{ fontSize: 11, color: '#5a7a95', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>SINR → MCS mapping ({bw} MHz)</div>
          {SINR_TABLE.map(row => (
            <div key={row.sinr} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#7899bb', marginBottom: 5 }}>
              <span style={{ fontFamily: 'monospace', color: '#60a5fa' }}>{row.sinr >= 0 ? '+' : ''}{row.sinr} dB</span>
              <span>{row.mcs}</span>
              <span style={{ fontFamily: 'monospace', color: '#34d399' }}>{row.mbps} Mbps</span>
            </div>
          ))}
        </div>
      </>}
    >
      <Field label="Bandwidth" unit="MHz" value={bw} onChange={setBw} min={1} max={400} step={5} />
      <Field label="SINR" unit="dB" value={sinr} onChange={setSinr} min={-10} max={40} />
      <Field label="Efficiency Factor" unit="%" value={efficiency} onChange={setEfficiency} min={10} max={95} />
      <div style={{ fontSize: 11, color: '#3a5575', background: '#0d1829', border: '1px solid #1e3048', borderRadius: 8, padding: '10px 12px', marginTop: 8, lineHeight: 1.6 }}>
        Efficiency: 100% is theoretical max. In practice 60–80% is realistic after subtracting pilot symbols, PDCCH, guard periods, and HARQ retransmissions.
      </div>
    </CalcLayout>
  );
}

// ─── Calculator 4: 5G NR Throughput ──────────────────────────────────────
function NrThroughput() {
  const [bw, setBw] = useState(100);       // MHz
  const [scs, setScs] = useState(30);      // kHz subcarrier spacing
  const [layers, setLayers] = useState(4); // MIMO layers
  const [mcs, setMcs] = useState(27);      // MCS index (0-28)
  const [overhead, setOverhead] = useState(14); // % overhead

  // PRBs per bandwidth
  const PRB_TABLE: Record<string, Record<number, number>> = {
    '15':  { 5:25,  10:52,  15:79,  20:106, 25:133, 40:216, 50:270 },
    '30':  { 5:11,  10:24,  15:38,  20:51,  25:65,  40:106, 50:133, 60:162, 80:217, 100:273 },
    '60':  { 10:11, 15:18,  20:24,  25:31,  40:51,  50:65,  60:79,  80:107, 100:135 },
    '120': { 50:32, 100:66, 200:132, 400:264 },
  };
  const nrb = PRB_TABLE[scs.toString()]?.[bw] ?? Math.floor(bw * 1000 / (12 * scs) * 0.9);

  // Bits per RB per slot — approximate from MCS table (3GPP TS 38.214 Table 5.1.3.1-2)
  const MCS_BITS: number[] = [
    0.23, 0.31, 0.44, 0.60, 0.88, 1.18, 1.48, 1.91, 2.41, 2.73, 3.32, 3.90, 4.52, 5.12, 5.55,
    6.23, 6.91, 7.16, 7.91, 8.58, 9.26, 9.26, 10.57, 11.45, 12.30, 12.30, 13.16, 14.11, 14.93,
  ];
  const bitsPerRe = MCS_BITS[Math.min(mcs, 28)] ?? 14.93;
  const mu = scs === 15 ? 0 : scs === 30 ? 1 : scs === 60 ? 2 : 3;
  const slotsPerSec = 1000 * Math.pow(2, mu);
  const rePerSlot = nrb * 12 * 14; // 12 subcarriers × 14 symbols
  const bitsPerSlot = rePerSlot * bitsPerRe * layers * (1 - overhead / 100);
  const peakMbps = (bitsPerSlot * slotsPerSec) / 1e6;

  return (
    <CalcLayout
      title="5G NR Peak Throughput"
      spec="3GPP TS 38.306 — UE capability throughput"
      formula={`NRB = ${nrb} PRBs (${bw} MHz, SCS ${scs} kHz)
Slots/sec = 1000 × 2^μ = 1000 × ${Math.pow(2,mu)} = ${slotsPerSec}
REs/slot = ${nrb} × 12 × 14 = ${rePerSlot}
Bits/RE = ${bitsPerRe.toFixed(2)} (MCS ${mcs})
Overhead = ${overhead}%

Peak = ${nrb} × 12 × 14 × ${bitsPerRe.toFixed(2)} × ${layers} layers
      × ${slotsPerSec} slots/s × (1 − ${overhead/100})
     = ${peakMbps.toFixed(0)} Mbps`}
      results={<>
        <ResultBox label="Peak DL Throughput" value={peakMbps >= 1000 ? (peakMbps/1000).toFixed(2) + ' Gbps' : peakMbps.toFixed(0) + ' Mbps'} unit="" note={`${nrb} PRBs · ${layers}×${layers} MIMO · MCS${mcs} · ${slotsPerSec} slots/s`} />
        <div style={{ background: '#0d1829', border: '1px solid #1e3048', borderRadius: 8, padding: '12px 16px', marginTop: 8 }}>
          <div style={{ fontSize: 11, color: '#5a7a95', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>MIMO Layer Comparison (MCS {mcs})</div>
          {[1,2,4,8].map(l => {
            const tp = (rePerSlot * bitsPerRe * l * (1-overhead/100) * slotsPerSec / 1e6);
            return (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#7899bb', marginBottom: 5 }}>
                <span>{l}×{l} MIMO</span>
                <span style={{ fontFamily: 'monospace', color: l === layers ? '#34d399' : '#9bbdd8' }}>
                  {tp >= 1000 ? (tp/1000).toFixed(2)+' Gbps' : tp.toFixed(0)+' Mbps'}
                </span>
              </div>
            );
          })}
        </div>
      </>}
    >
      <Field label="Bandwidth" unit="MHz" value={bw} onChange={setBw} min={5} max={400} step={5} />
      <div style={{ marginBottom: 12 }}>
        <div style={LABEL_STYLE}>Subcarrier Spacing <span style={UNIT_STYLE}>kHz</span></div>
        {[15, 30, 60, 120].map(s => (
          <button key={s} onClick={() => setScs(s)} style={{
            marginRight: 6, marginBottom: 4, padding: '5px 12px', fontSize: 11, fontWeight: 600, borderRadius: 12,
            background: scs === s ? '#1e3a5e' : 'transparent', border: `1px solid ${scs === s ? '#3b82f6' : '#1e3048'}`,
            color: scs === s ? '#60a5fa' : '#4a6a88', cursor: 'pointer',
          }}>{s}</button>
        ))}
      </div>
      <Field label="MIMO Layers" unit="" value={layers} onChange={setLayers} min={1} max={16} step={1} />
      <Field label="MCS Index" unit="(0–28, 28=256QAM max)" value={mcs} onChange={setMcs} min={0} max={28} step={1} />
      <Field label="Overhead" unit="%" value={overhead} onChange={setOverhead} min={5} max={40} />
    </CalcLayout>
  );
}

// ─── Calculator 5: Noise Figure + Sensitivity ─────────────────────────────
function NoiseFigure() {
  const [bw, setBw] = useState(20);          // MHz
  const [nf, setNf] = useState(7);           // dB noise figure
  const [snrReq, setSnrReq] = useState(8);   // dB required SNR
  const [temp, setTemp] = useState(290);     // Kelvin

  const kTB = -174 + 10 * Math.log10(bw * 1e6); // thermal noise floor dBm
  const noiseFloor = kTB + nf;
  const sensitivity = noiseFloor + snrReq;

  return (
    <CalcLayout
      title="Noise Figure & Receiver Sensitivity"
      spec="Johnson–Nyquist thermal noise"
      formula={`Thermal Noise = kTB = −174 + 10·log₁₀(BW_Hz)
              = −174 + 10·log₁₀(${bw}×10⁶)
              = −174 + ${(10*Math.log10(bw*1e6)).toFixed(1)}
              = ${kTB.toFixed(1)} dBm

Noise Floor = kTB + NF = ${kTB.toFixed(1)} + ${nf} = ${noiseFloor.toFixed(1)} dBm

Sensitivity = Noise Floor + SNR_req
            = ${noiseFloor.toFixed(1)} + ${snrReq}
            = ${sensitivity.toFixed(1)} dBm

where k = Boltzmann constant (1.38×10⁻²³ J/K)
      T = ${temp} K, B = ${bw} MHz`}
      results={<>
        <ResultBox label="Thermal Noise Floor" value={kTB.toFixed(1)} unit="dBm" note={`At ${bw} MHz bandwidth, ${temp}K ambient temperature`} />
        <ResultBox label="Receiver Noise Floor" value={noiseFloor.toFixed(1)} unit="dBm" note={`After ${nf} dB noise figure`} />
        <ResultBox label="Receiver Sensitivity" value={sensitivity.toFixed(1)} unit="dBm" note={`Minimum signal to achieve ${snrReq} dB SNR`} />
        <div style={{ background: '#0d1829', border: '1px solid #1e3048', borderRadius: 8, padding: '12px 16px', marginTop: 8 }}>
          <div style={{ fontSize: 11, color: '#5a7a95', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Sensitivity vs NF (BW {bw} MHz, SNR {snrReq} dB)</div>
          {[3,5,7,9,11].map(nfv => {
            const s = (-174 + 10*Math.log10(bw*1e6)) + nfv + snrReq;
            return (
              <div key={nfv} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#7899bb', marginBottom: 5 }}>
                <span>NF = {nfv} dB</span>
                <span style={{ fontFamily: 'monospace', color: nfv === nf ? '#34d399' : '#9bbdd8' }}>{s.toFixed(1)} dBm</span>
              </div>
            );
          })}
        </div>
      </>}
    >
      <Field label="Bandwidth" unit="MHz" value={bw} onChange={setBw} min={0.2} max={400} step={1} />
      <Field label="Noise Figure" unit="dB" value={nf} onChange={setNf} min={0} max={20} />
      <Field label="Required SNR" unit="dB" value={snrReq} onChange={setSnrReq} min={0} max={40} />
      <Field label="Temperature" unit="K" value={temp} onChange={setTemp} min={200} max={400} />
    </CalcLayout>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────
const CALCS = [
  { id: 'link-budget',   label: 'Link Budget',       sub: 'EIRP · MAPL · Cell radius' },
  { id: 'path-loss',     label: 'Path Loss Models',  sub: 'FSPL · Hata · COST-231 · 3GPP' },
  { id: 'shannon',       label: 'Shannon Capacity',  sub: 'C = B·log₂(1+S/N)' },
  { id: 'nr-throughput', label: 'NR Throughput',     sub: 'PRB · MCS · MIMO layers' },
  { id: 'noise-figure',  label: 'Noise / Sensitivity', sub: 'kTB · NF · RX sensitivity' },
];

export function RfCalculators() {
  const [active, setActive] = useState('link-budget');
  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden', background: '#07101e' }}>
      {/* Calc nav */}
      <div style={{ width: 200, flexShrink: 0, borderRight: '1px solid #162032', overflowY: 'auto', padding: '16px 0', background: '#07101e' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 10.5, fontWeight: 700, color: '#5a7a95', textTransform: 'uppercase', letterSpacing: '0.12em' }}>RF Tools</div>
        {CALCS.map(c => (
          <button key={c.id} onClick={() => setActive(c.id)} style={{
            display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start',
            width: '100%', padding: '10px 16px', background: active === c.id ? 'rgba(52,211,153,0.08)' : 'transparent',
            border: 'none', borderLeft: active === c.id ? '3px solid #34d399' : '3px solid transparent',
            cursor: 'pointer', textAlign: 'left', transition: 'background 0.12s',
          }}>
            <span style={{ fontSize: 12.5, fontWeight: active === c.id ? 600 : 400, color: active === c.id ? '#c8daf0' : '#9bbdd8' }}>{c.label}</span>
            <span style={{ fontSize: 10, color: '#3d5e7a' }}>{c.sub}</span>
          </button>
        ))}
      </div>
      {/* Active calculator */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {active === 'link-budget'   && <LinkBudget />}
        {active === 'path-loss'     && <PathLossCalc />}
        {active === 'shannon'       && <ShannonCalc />}
        {active === 'nr-throughput' && <NrThroughput />}
        {active === 'noise-figure'  && <NoiseFigure />}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { RanOpsSidebar, RanSection } from './RanOpsSidebar';
import { NetworkHierarchy } from './NetworkHierarchy';
import { KpiLibrary } from './KpiLibrary';
import { RfFundamentals } from './RfFundamentals';
import { OptimizationPlaybook } from './OptimizationPlaybook';
import { OranSection } from './OranSection';
import { RfCalculators } from './RfCalculators';

// Data loaded lazily from generated files
let _elements: Parameters<typeof NetworkHierarchy>[0]['elements'] = undefined;
let _siteTypes: Parameters<typeof NetworkHierarchy>[0]['siteTypes'] = undefined;
let _kpis: Parameters<typeof KpiLibrary>[0]['kpis'] = undefined;
let _rfConcepts: Parameters<typeof RfFundamentals>[0]['concepts'] = undefined;
let _playbook: Parameters<typeof OptimizationPlaybook>[0]['playbook'] = undefined;
let _oranElements: Parameters<typeof OranSection>[0]['elements'] = undefined;
let _oranInterfaces: Parameters<typeof OranSection>[0]['interfaces'] = undefined;
let _oranWGs: Parameters<typeof OranSection>[0]['workingGroups'] = undefined;
let _e2Services: Parameters<typeof OranSection>[0]['e2Services'] = undefined;
let _e2Models: Parameters<typeof OranSection>[0]['e2Models'] = undefined;
let _oranUseCases: Parameters<typeof OranSection>[0]['useCases'] = undefined;

type Loose = Record<string, unknown>;
(async () => {
  try { const m = await import('../../data/ran/ranElements') as unknown as Loose; _elements = m['NETWORK_ELEMENTS'] as typeof _elements; _siteTypes = m['SITE_TYPES'] as typeof _siteTypes; } catch {}
  try { const m = await import('../../data/ran/kpiLibrary') as unknown as Loose; _kpis = m['KPI_LIBRARY'] as typeof _kpis; } catch {}
  try { const m = await import('../../data/ran/rfFundamentals') as unknown as Loose; _rfConcepts = m['RF_CONCEPTS'] as typeof _rfConcepts; } catch {}
  try { const m = await import('../../data/ran/optimizationPlaybook') as unknown as Loose; _playbook = m['PLAYBOOK'] as typeof _playbook; } catch {}
  try { const m = await import('../../data/ran/oranElements') as unknown as Loose; _oranElements = m['ORAN_ELEMENTS'] as typeof _oranElements; _oranInterfaces = m['ORAN_INTERFACES'] as typeof _oranInterfaces; } catch {}
  try { const m = await import('../../data/ran/oranWorkingGroups') as unknown as Loose; _oranWGs = m['ORAN_WORKING_GROUPS'] as typeof _oranWGs; } catch {}
  try { const m = await import('../../data/ran/oranE2Models') as unknown as Loose; _e2Services = m['E2_SERVICES'] as typeof _e2Services; _e2Models = m['E2_SERVICE_MODELS'] as typeof _e2Models; } catch {}
  try { const m = await import('../../data/ran/oranUseCases') as unknown as Loose; _oranUseCases = m['ORAN_USE_CASES'] as typeof _oranUseCases; } catch {}
})();

export function RanOpsView() {
  const [section, setSection] = useState<RanSection>('elements');
  const [, tick] = useState(0);

  // Re-render once data arrives
  useState(() => { setTimeout(() => tick(n => n + 1), 800); });

  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden', background: '#07101e' }}>
      <RanOpsSidebar activeSection={section} onSelectSection={setSection} />
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', background: '#07101e' }}>
        {section === 'elements'    && <NetworkHierarchy elements={_elements} siteTypes={_siteTypes} />}
        {section === 'kpis'        && <KpiLibrary kpis={_kpis} />}
        {section === 'rf'          && <RfFundamentals concepts={_rfConcepts} />}
        {section === 'playbook'    && <OptimizationPlaybook playbook={_playbook} />}
        {section === 'oran'        && <OranSection elements={_oranElements} interfaces={_oranInterfaces} workingGroups={_oranWGs} e2Services={_e2Services} e2Models={_e2Models} useCases={_oranUseCases} />}
        {section === 'calculators' && <RfCalculators />}
      </div>
    </div>
  );
}

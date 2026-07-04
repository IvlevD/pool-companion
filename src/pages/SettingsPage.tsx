import { PoolSettingsPanel } from '../components/settings/PoolSettingsPanel'
import { LocationSettingsPanel } from '../components/settings/LocationSettingsPanel'
import { EquipmentPanel } from '../components/settings/EquipmentPanel'
import { InventoryPanel } from '../components/settings/InventoryPanel'
import { VisibleTestsPanel } from '../components/settings/VisibleTestsPanel'
import { TargetRangesPanel } from '../components/settings/TargetRangesPanel'
import { DropFactorsPanel } from '../components/settings/DropFactorsPanel'
import { DemandFactorsPanel } from '../components/settings/DemandFactorsPanel'
import { SampleDataPanel } from '../components/settings/SampleDataPanel'

export function SettingsPage() {
  return (
    <div className="space-y-4">
      <PoolSettingsPanel />
      <LocationSettingsPanel />
      <EquipmentPanel />
      <InventoryPanel />
      <VisibleTestsPanel />
      <TargetRangesPanel />
      <DropFactorsPanel />
      <DemandFactorsPanel />
      <SampleDataPanel />
    </div>
  )
}

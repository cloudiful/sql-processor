import { Button, Input } from '@cloudiful/ui/controls'
import { FormField, SettingsSection } from '@cloudiful/ui/form'
import type { ValidationProfile } from '../lib/validation-profiles'
import { OracleValidationConfigPanel } from './OracleValidationConfigPanel'

type ControlPanelProps = {
  schema: string
  onSchemaChange: (schema: string) => void
  inputStats: string
  isLoading: boolean
  canProcess: boolean
  validationProfiles: ValidationProfile[]
  selectedValidationProfileId: string
  validationProfile: ValidationProfile
  isValidationConfigExpanded: boolean
  onSelectValidationProfile: (profileId: string) => void
  onValidationProfileChange: (profile: ValidationProfile) => void
  onNewValidationProfile: () => void
  onSaveValidationProfile: () => void
  onDeleteValidationProfile: () => void
  onToggleValidationConfigExpanded: () => void
  onProcess: () => void
  onFillExample: () => void
  onClearAll: () => void
}

export function ControlPanel({
  schema,
  onSchemaChange,
  inputStats,
  isLoading,
  canProcess,
  validationProfiles,
  selectedValidationProfileId,
  validationProfile,
  isValidationConfigExpanded,
  onSelectValidationProfile,
  onValidationProfileChange,
  onNewValidationProfile,
  onSaveValidationProfile,
  onDeleteValidationProfile,
  onToggleValidationConfigExpanded,
  onProcess,
  onFillExample,
  onClearAll,
}: ControlPanelProps) {
  return (
    <div className="panel">
      <SettingsSection
        heading="设置与操作"
        actions={<span className="text-xs text-[var(--meta)]">当前输入：{inputStats}</span>}
      >
        <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-start">
          <div className="grid gap-3">
            <FormField label="目标 Schema" htmlFor="schema">
              <Input
                id="schema"
                value={schema}
                placeholder="可选，例如：EBANK"
                onChange={(event) => onSchemaChange(event.target.value.trim())}
              />
            </FormField>

            <OracleValidationConfigPanel
              profiles={validationProfiles}
              selectedProfileId={selectedValidationProfileId}
              profile={validationProfile}
              isExpanded={isValidationConfigExpanded}
              onSelectProfile={onSelectValidationProfile}
              onProfileChange={onValidationProfileChange}
              onNewProfile={onNewValidationProfile}
              onSaveProfile={onSaveValidationProfile}
              onDeleteProfile={onDeleteValidationProfile}
              onToggleExpanded={onToggleValidationConfigExpanded}
            />
          </div>

          <div className="flex flex-wrap gap-2 xl:w-[160px] xl:flex-col xl:items-stretch">
            <Button variant="outline" onClick={onFillExample}>
              填充示例
            </Button>
            <Button variant="outline" onClick={onClearAll}>
              清空输入
            </Button>
            <Button
              className="min-w-[144px]"
              loading={isLoading}
              disabled={isLoading || !canProcess}
              onClick={onProcess}
            >
              {isLoading ? '处理中...' : '开始处理'}
            </Button>
          </div>
        </div>
      </SettingsSection>
    </div>
  )
}

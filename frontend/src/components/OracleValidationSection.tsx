import { EmptyState, LoadingState } from '@cloudiful/ui/feedback'
import { SettingsSection } from '@cloudiful/ui/form'
import type { components } from '../lib/api-types'
import { ValidationPanel } from './ValidationPanel'

type ValidationResult = components['schemas']['Result']

type OracleValidationSectionProps = {
  validation: ValidationResult | null
  profileName: string
  enabled: boolean
  isValidationConfigComplete: boolean
  missingValidationFields: string[]
  isLoading: boolean
}

export function OracleValidationSection({
  validation,
  profileName,
  enabled,
  isValidationConfigComplete,
  missingValidationFields,
  isLoading,
}: OracleValidationSectionProps) {
  let stateMessage = ''
  let stateLoading = false

  if (!enabled) {
    stateMessage = 'Oracle 校验未启用。启用并填写服务器配置后，处理 SQL 时会在这里显示校验结果。'
  } else if (!isValidationConfigComplete) {
    stateMessage = `当前配置缺少以下字段：${missingValidationFields.join(', ')}。`
  } else if (isLoading) {
    stateMessage = '正在执行 Oracle 校验，请稍候。'
    stateLoading = true
  } else if (!validation?.targets?.length) {
    stateMessage = '配置已就绪。执行一次处理后，这里会显示原始 SQL 和处理后 SQL 的校验结果。'
  }

  return (
    <div className="panel">
      <SettingsSection heading="Oracle 校验" description={`当前配置：${profileName}`}>
        {stateMessage ? (
          stateLoading ? (
            <LoadingState>{stateMessage}</LoadingState>
          ) : (
            <EmptyState>{stateMessage}</EmptyState>
          )
        ) : (
          <div className="grid gap-3 xl:grid-cols-2">
            {(validation?.targets || []).map((target) => (
              <ValidationPanel key={target.target} target={target} />
            ))}
          </div>
        )}
      </SettingsSection>
    </div>
  )
}

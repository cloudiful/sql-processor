import { useEffect } from 'react'
import { useForm } from '@tanstack/react-form'
import { Badge, Button, Checkbox, Input, Select } from '@cloudiful/ui/controls'
import { FormField, SettingsSection } from '@cloudiful/ui/form'
import type { ValidationProfile } from '../lib/validation-profiles'

type OracleValidationConfigPanelProps = {
  profiles: ValidationProfile[]
  selectedProfileId: string
  profile: ValidationProfile
  isExpanded: boolean
  onSelectProfile: (profileId: string) => void
  onProfileChange: (profile: ValidationProfile) => void
  onNewProfile: () => void
  onSaveProfile: () => void
  onDeleteProfile: () => void
  onToggleExpanded: () => void
}

function isSameProfile(a: ValidationProfile, b: ValidationProfile) {
  return (
    a.id === b.id &&
    a.profileName === b.profileName &&
    a.enabled === b.enabled &&
    a.host === b.host &&
    a.port === b.port &&
    a.service === b.service &&
    a.username === b.username &&
    a.password === b.password &&
    a.timeoutSeconds === b.timeoutSeconds
  )
}

export function OracleValidationConfigPanel({
  profiles,
  selectedProfileId,
  profile,
  isExpanded,
  onSelectProfile,
  onProfileChange,
  onNewProfile,
  onSaveProfile,
  onDeleteProfile,
  onToggleExpanded,
}: OracleValidationConfigPanelProps) {
  const form = useForm({ defaultValues: profile })

  useEffect(() => {
    if (!isSameProfile(form.state.values, profile)) {
      form.reset(profile)
    }
  }, [form, profile])

  function updateField<Field extends keyof ValidationProfile>(
    field: Field,
    value: ValidationProfile[Field],
  ) {
    onProfileChange({ ...profile, [field]: value })
  }

  const host = profile.host?.trim()
  const port = String(profile.port || '').trim()
  const service = profile.service?.trim()
  const serverSummary = !host || !port || !service ? '未配置服务器' : `${host}:${port}/${service}`
  const usernameSummary = profile.username?.trim() || '未配置用户'
  const passwordSummary = profile.password ? '已配置密码' : '未配置密码'
  const profileLabel = profile.profileName || '未命名配置'

  return (
    <form
      className="subcard"
      onSubmit={(event) => {
        event.preventDefault()
        onSaveProfile()
      }}
    >
      <SettingsSection
        heading="Oracle 校验服务器"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={onNewProfile}>
              新建
            </Button>
            <Button type="submit" variant="outline">
              保存
            </Button>
            <Button variant="outline" onClick={onDeleteProfile}>
              删除
            </Button>
            <Button variant="outline" onClick={onToggleExpanded}>
              {isExpanded ? '收起配置' : '展开配置'}
            </Button>
          </div>
        }
      >
        <div className="summary-card">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="m-0 text-sm font-semibold text-[var(--heading)]">{profileLabel}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--meta)]">
                <span>服务器：{serverSummary}</span>
                <span>用户：{usernameSummary}</span>
                <span>{passwordSummary}</span>
              </div>
            </div>
            <Badge className="self-start" tone={profile.enabled ? 'success' : 'neutral'}>
              {profile.enabled ? '已启用校验' : '未启用校验'}
            </Badge>
          </div>
        </div>

        {isExpanded ? (
          <div className="grid gap-3 pt-1">
            <FormField label="Profile" htmlFor="validation-profile-select">
              <Select
                id="validation-profile-select"
                value={selectedProfileId}
                onChange={(event) => onSelectProfile(event.target.value)}
              >
                {profiles.map((profileOption) => (
                  <option key={profileOption.id} value={profileOption.id}>
                    {profileOption.profileName || '未命名配置'}
                  </option>
                ))}
              </Select>
            </FormField>

            <form.Field name="enabled">
              {(field) => (
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="validation-enabled"
                    checked={field.state.value}
                    onChange={(event) => {
                      const checked = event.target.checked
                      field.handleChange(checked)
                      updateField('enabled', checked)
                    }}
                  />
                  <label className="text-sm text-[var(--heading)]" htmlFor="validation-enabled">
                    启用 Oracle 校验
                  </label>
                </div>
              )}
            </form.Field>

            <div className="grid gap-3 md:grid-cols-2">
              <form.Field name="profileName">
                {(field) => (
                  <FormField label="名称" htmlFor="validation-profile-name">
                    <Input
                      id="validation-profile-name"
                      type="text"
                      value={field.state.value}
                      onChange={(event) => {
                        field.handleChange(event.target.value)
                        updateField('profileName', event.target.value)
                      }}
                    />
                  </FormField>
                )}
              </form.Field>

              <form.Field name="host">
                {(field) => (
                  <FormField label="Host" htmlFor="validation-host">
                    <Input
                      id="validation-host"
                      type="text"
                      placeholder="例如：10.0.0.10"
                      value={field.state.value}
                      onChange={(event) => {
                        field.handleChange(event.target.value)
                        updateField('host', event.target.value)
                      }}
                    />
                  </FormField>
                )}
              </form.Field>

              <form.Field name="port">
                {(field) => (
                  <FormField label="Port" htmlFor="validation-port">
                    <Input
                      id="validation-port"
                      type="number"
                      min="1"
                      value={field.state.value}
                      onChange={(event) => {
                        field.handleChange(event.target.value)
                        updateField('port', event.target.value)
                      }}
                    />
                  </FormField>
                )}
              </form.Field>

              <form.Field name="service">
                {(field) => (
                  <FormField label="Service" htmlFor="validation-service">
                    <Input
                      id="validation-service"
                      type="text"
                      placeholder="例如：XE"
                      value={field.state.value}
                      onChange={(event) => {
                        field.handleChange(event.target.value)
                        updateField('service', event.target.value)
                      }}
                    />
                  </FormField>
                )}
              </form.Field>

              <form.Field name="username">
                {(field) => (
                  <FormField label="Username" htmlFor="validation-username">
                    <Input
                      id="validation-username"
                      type="text"
                      value={field.state.value}
                      onChange={(event) => {
                        field.handleChange(event.target.value)
                        updateField('username', event.target.value)
                      }}
                    />
                  </FormField>
                )}
              </form.Field>

              <form.Field name="password">
                {(field) => (
                  <FormField label="Password" htmlFor="validation-password">
                    <Input
                      id="validation-password"
                      type="password"
                      value={field.state.value}
                      onChange={(event) => {
                        field.handleChange(event.target.value)
                        updateField('password', event.target.value)
                      }}
                    />
                  </FormField>
                )}
              </form.Field>

              <form.Field name="timeoutSeconds">
                {(field) => (
                  <FormField label="超时（秒）" htmlFor="validation-timeout">
                    <Input
                      id="validation-timeout"
                      type="number"
                      min="1"
                      value={field.state.value}
                      onChange={(event) => {
                        field.handleChange(event.target.value)
                        updateField('timeoutSeconds', event.target.value)
                      }}
                    />
                  </FormField>
                )}
              </form.Field>
            </div>
          </div>
        ) : null}
      </SettingsSection>
    </form>
  )
}

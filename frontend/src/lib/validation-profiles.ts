const profilesStorageKey = 'sql-processor.validationProfiles'
const selectedProfileStorageKey = 'sql-processor.selectedValidationProfileId'

export type ValidationProfile = {
  id: string
  profileName: string
  enabled: boolean
  host: string
  port: string
  service: string
  username: string
  password: string
  timeoutSeconds: string
}

type StoredValidationProfile = Partial<ValidationProfile> | null | undefined

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function nextProfileName(index: number) {
  return `测试库 ${index}`
}

export function createValidationProfile(name = nextProfileName(1)): ValidationProfile {
  return {
    id: `validation-profile-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    profileName: name,
    enabled: false,
    host: '',
    port: '1521',
    service: '',
    username: '',
    password: '',
    timeoutSeconds: '5',
  }
}

export function cloneValidationProfile(profile: StoredValidationProfile): ValidationProfile {
  return {
    id: profile?.id || '',
    profileName: profile?.profileName || '',
    enabled: Boolean(profile?.enabled),
    host: profile?.host || '',
    port: profile?.port || '1521',
    service: profile?.service || '',
    username: profile?.username || '',
    password: profile?.password || '',
    timeoutSeconds: profile?.timeoutSeconds || '5',
  }
}

function normalizeProfiles(rawProfiles: unknown): ValidationProfile[] {
  if (!Array.isArray(rawProfiles) || rawProfiles.length === 0) {
    return [createValidationProfile()]
  }

  return rawProfiles.map((profile, index) => {
    const stored = profile as StoredValidationProfile
    return {
      ...createValidationProfile(nextProfileName(index + 1)),
      ...cloneValidationProfile(stored),
      id: stored?.id || createValidationProfile().id,
      profileName: stored?.profileName || nextProfileName(index + 1),
      password: '',
    }
  })
}

function profilesForStorage(profiles: ValidationProfile[]) {
  return normalizeProfiles(profiles).map((profile) => ({
    ...profile,
    password: '',
  }))
}

export function loadValidationProfiles(): ValidationProfile[] {
  if (!canUseStorage()) {
    return [createValidationProfile()]
  }

  try {
    const raw = window.localStorage.getItem(profilesStorageKey)
    if (!raw) {
      return [createValidationProfile()]
    }
    return normalizeProfiles(JSON.parse(raw))
  } catch {
    return [createValidationProfile()]
  }
}

export function saveValidationProfiles(profiles: ValidationProfile[]) {
  if (!canUseStorage()) {
    return
  }
  window.localStorage.setItem(profilesStorageKey, JSON.stringify(profilesForStorage(profiles)))
}

export function loadSelectedValidationProfileId(profiles: ValidationProfile[]) {
  if (!canUseStorage()) {
    return profiles[0]?.id || ''
  }

  const selectedId = window.localStorage.getItem(selectedProfileStorageKey)
  if (selectedId && profiles.some((profile) => profile.id === selectedId)) {
    return selectedId
  }
  return profiles[0]?.id || ''
}

export function saveSelectedValidationProfileId(profileId: string) {
  if (!canUseStorage()) {
    return
  }
  window.localStorage.setItem(selectedProfileStorageKey, profileId)
}

export function findValidationProfile(profiles: ValidationProfile[], profileId: string) {
  return profiles.find((profile) => profile.id === profileId) || null
}

export function getValidationProfileMissingFields(profile: ValidationProfile | null | undefined) {
  const missing: string[] = []
  if (!profile?.host?.trim()) {
    missing.push('host')
  }
  if (!String(profile?.port || '').trim() || Number(profile?.port) <= 0) {
    missing.push('port')
  }
  if (!profile?.service?.trim()) {
    missing.push('service')
  }
  if (!profile?.username?.trim()) {
    missing.push('username')
  }
  if (!profile?.password?.trim()) {
    missing.push('password')
  }
  return missing
}

export function isValidationProfileComplete(profile: ValidationProfile) {
  return getValidationProfileMissingFields(profile).length === 0
}

export function buildValidationConfig(profile: ValidationProfile | null | undefined) {
  if (!profile) {
    return null
  }

  return {
    enabled: Boolean(profile.enabled),
    profileName: profile.profileName || '',
    host: profile.host.trim(),
    port: Number(profile.port) || 0,
    service: profile.service.trim(),
    username: profile.username.trim(),
    password: profile.password,
    timeoutSeconds: Number(profile.timeoutSeconds) || 0,
  }
}

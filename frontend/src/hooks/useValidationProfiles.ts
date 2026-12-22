import { useState } from 'react'
import {
  cloneValidationProfile,
  createValidationProfile,
  findValidationProfile,
  getValidationProfileMissingFields,
  isValidationProfileComplete,
  loadSelectedValidationProfileId,
  loadValidationProfiles,
  saveSelectedValidationProfileId,
  saveValidationProfiles,
  type ValidationProfile,
} from '../lib/validation-profiles'

export function useValidationProfiles() {
  const [validationProfiles, setValidationProfiles] = useState<ValidationProfile[]>(() =>
    loadValidationProfiles(),
  )
  const [selectedValidationProfileId, setSelectedValidationProfileId] = useState(() =>
    loadSelectedValidationProfileId(validationProfiles),
  )
  const [validationProfile, setValidationProfile] = useState<ValidationProfile>(() => {
    const selected = findValidationProfile(validationProfiles, selectedValidationProfileId)
    return selected ? cloneValidationProfile(selected) : createValidationProfile()
  })
  const [isValidationConfigExpanded, setIsValidationConfigExpanded] = useState(false)

  const missingValidationFields = getValidationProfileMissingFields(validationProfile)
  const isValidationConfigComplete = isValidationProfileComplete(validationProfile)

  function selectProfile(nextId: string) {
    const profile = findValidationProfile(validationProfiles, nextId)
    if (!profile) {
      return
    }

    setIsValidationConfigExpanded(false)
    setSelectedValidationProfileId(nextId)
    setValidationProfile(cloneValidationProfile(profile))
    saveSelectedValidationProfileId(nextId)
  }

  function updateValidationProfile(profile: ValidationProfile) {
    setValidationProfile(profile)
  }

  function saveProfile() {
    const draft = cloneValidationProfile(validationProfile)
    const index = validationProfiles.findIndex((profile) => profile.id === draft.id)
    const nextProfiles =
      index === -1
        ? [...validationProfiles, draft]
        : validationProfiles.map((profile, currentIndex) =>
            currentIndex === index ? draft : profile,
          )

    setValidationProfiles(nextProfiles)
    saveValidationProfiles(nextProfiles)
    setSelectedValidationProfileId(draft.id)
    if (selectedValidationProfileId !== draft.id) {
      saveSelectedValidationProfileId(draft.id)
    }
    setIsValidationConfigExpanded(false)
    return draft
  }

  function createProfile() {
    const profile = createValidationProfile(`测试库 ${validationProfiles.length + 1}`)
    const nextProfiles = [...validationProfiles, profile]
    setValidationProfiles(nextProfiles)
    saveValidationProfiles(nextProfiles)
    setSelectedValidationProfileId(profile.id)
    saveSelectedValidationProfileId(profile.id)
    setValidationProfile(cloneValidationProfile(profile))
    setIsValidationConfigExpanded(true)
    return profile
  }

  function deleteProfile() {
    if (!selectedValidationProfileId) {
      return null
    }

    const remainingProfiles = validationProfiles.filter(
      (profile) => profile.id !== selectedValidationProfileId,
    )
    if (remainingProfiles.length === 0) {
      const replacement = createValidationProfile()
      const nextProfiles = [replacement]
      setValidationProfiles(nextProfiles)
      saveValidationProfiles(nextProfiles)
      setSelectedValidationProfileId(replacement.id)
      saveSelectedValidationProfileId(replacement.id)
      setValidationProfile(cloneValidationProfile(replacement))
      setIsValidationConfigExpanded(true)
      return replacement
    }

    setValidationProfiles(remainingProfiles)
    saveValidationProfiles(remainingProfiles)
    setSelectedValidationProfileId(remainingProfiles[0].id)
    saveSelectedValidationProfileId(remainingProfiles[0].id)
    setValidationProfile(cloneValidationProfile(remainingProfiles[0]))
    setIsValidationConfigExpanded(false)
    return remainingProfiles[0]
  }

  function toggleValidationConfigExpanded() {
    setIsValidationConfigExpanded((expanded) => !expanded)
  }

  return {
    validationProfiles,
    selectedValidationProfileId,
    validationProfile,
    isValidationConfigExpanded,
    missingValidationFields,
    isValidationConfigComplete,
    selectProfile,
    updateValidationProfile,
    saveProfile,
    createProfile,
    deleteProfile,
    toggleValidationConfigExpanded,
  }
}

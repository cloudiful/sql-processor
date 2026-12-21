import { useEffect, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import type { components } from './lib/api-types'
import { buildValidationConfig } from './lib/validation-profiles'
import { processSqlRequest } from './lib/process-api'
import { useValidationProfiles } from './hooks/useValidationProfiles'
import { ControlPanel } from './components/ControlPanel'
import { InputPanel, OutputPanel } from './components/InputPanel'
import { MatrixRainCanvas } from './components/MatrixRainCanvas'
import { OracleValidationSection } from './components/OracleValidationSection'
import { ProcessingFeedbackPanel } from './components/ProcessingFeedbackPanel'
import { ThemeFooterToggle } from './components/ThemeFooterToggle'

const exampleSQL = `CREATE TABLE ORDERS (
  ID NUMBER PRIMARY KEY,
  ORDER_NO VARCHAR2(50) NOT NULL
);

INSERT INTO ORDERS (ID, ORDER_NO) VALUES (1, 'SO-20260403');`

type ValidationResult = components['schemas']['Result']

export function App() {
  const [schema, setSchema] = useState('')
  const [sql, setSql] = useState(exampleSQL)
  const [processedSql, setProcessedSql] = useState('')
  const [messages, setMessages] = useState<string[]>([])
  const [validation, setValidation] = useState<ValidationResult | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [nightMode, setNightMode] = useState(true)
  const processingRef = useRef(false)
  const {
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
  } = useValidationProfiles()
  const processMutation = useMutation({ mutationFn: processSqlRequest })
  const isLoading = processMutation.isPending

  useEffect(() => {
    setValidation(null)
  }, [validationProfile])

  const inputStats = `${sql.length} chars`
  const outputStats = `${processedSql.length} chars`
  const canProcess = Boolean(sql.trim())

  async function processSQL() {
    if (processingRef.current) {
      return
    }
    processingRef.current = true
    setErrorMessage('')
    setValidation(null)

    try {
      const payload = await processMutation.mutateAsync({
        sql,
        schema,
        validationConfig: buildValidationConfig(validationProfile),
      })

      setProcessedSql(payload.processedSql || '')
      setMessages(payload.messages || [])
      setValidation(payload.validation || null)
    } catch (error) {
      setProcessedSql('')
      setMessages([])
      setErrorMessage(error instanceof Error ? error.message : '处理失败')
    } finally {
      processingRef.current = false
    }
  }

  function saveValidationProfile() {
    const draft = saveProfile()
    setMessages((currentMessages) => [
      `Oracle 校验配置“${draft.profileName || '未命名配置'}”已保存。`,
      ...currentMessages,
    ])
  }

  function newValidationProfile() {
    createProfile()
  }

  function deleteValidationProfile() {
    deleteProfile()
  }

  function fillExample() {
    setSql(exampleSQL)
    if (!processedSql) {
      setMessages(['已填充示例 SQL，可以直接点击处理。'])
    }
  }

  function clearAll() {
    setSql('')
    setProcessedSql('')
    setMessages([])
    setValidation(null)
    setErrorMessage('')
  }

  function downloadResult() {
    if (!processedSql) {
      return
    }

    const blob = new Blob([processedSql], { type: 'text/sql;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'processed.sql'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className={`app-shell ${nightMode ? 'theme-night' : 'theme-day'}`}>
      {nightMode ? <MatrixRainCanvas /> : null}
      <section className="app-content">
        <ControlPanel
          schema={schema}
          onSchemaChange={setSchema}
          inputStats={inputStats}
          isLoading={isLoading}
          canProcess={canProcess}
          validationProfiles={validationProfiles}
          selectedValidationProfileId={selectedValidationProfileId}
          validationProfile={validationProfile}
          isValidationConfigExpanded={isValidationConfigExpanded}
          onSelectValidationProfile={selectProfile}
          onValidationProfileChange={updateValidationProfile}
          onNewValidationProfile={newValidationProfile}
          onSaveValidationProfile={saveValidationProfile}
          onDeleteValidationProfile={deleteValidationProfile}
          onToggleValidationConfigExpanded={toggleValidationConfigExpanded}
          onProcess={() => void processSQL()}
          onFillExample={fillExample}
          onClearAll={clearAll}
        />

        <div className="grid gap-3 xl:grid-cols-2 xl:items-stretch">
          <InputPanel
            sql={sql}
            onSqlChange={setSql}
            inputStats={inputStats}
            nightMode={nightMode}
          />
          <OutputPanel
            processedSql={processedSql}
            outputStats={outputStats}
            nightMode={nightMode}
            onDownload={downloadResult}
          />
        </div>

        <div className="grid gap-3 xl:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] xl:items-start">
          <ProcessingFeedbackPanel messages={messages} errorMessage={errorMessage} />
          <OracleValidationSection
            validation={validation}
            profileName={validationProfile.profileName || '未命名配置'}
            enabled={validationProfile.enabled}
            isValidationConfigComplete={isValidationConfigComplete}
            missingValidationFields={missingValidationFields}
            isLoading={isLoading}
          />
        </div>
      </section>
      <ThemeFooterToggle nightMode={nightMode} onToggle={() => setNightMode((value) => !value)} />
    </main>
  )
}

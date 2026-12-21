import { Button } from '@cloudiful/ui/controls'
import { SettingsSection } from '@cloudiful/ui/form'
import { SqlEditor } from './SqlEditor'

type InputPanelProps = {
  sql: string
  onSqlChange: (sql: string) => void
  inputStats: string
  nightMode: boolean
}

export function InputPanel({ sql, onSqlChange, inputStats, nightMode }: InputPanelProps) {
  return (
    <div className="panel editor-panel">
      <SettingsSection
        heading="原始 SQL"
        actions={<span className="text-xs text-[var(--meta)]">{inputStats}</span>}
      >
        <div className="editor-body">
          <SqlEditor
            value={sql}
            onChange={onSqlChange}
            theme={nightMode ? 'sql-processor-night' : 'sql-processor-day'}
            ariaLabel="原始 SQL 编辑器"
          />
        </div>
      </SettingsSection>
    </div>
  )
}

type OutputPanelProps = {
  processedSql: string
  outputStats: string
  nightMode: boolean
  onDownload: () => void
}

export function OutputPanel({ processedSql, outputStats, nightMode, onDownload }: OutputPanelProps) {
  return (
    <div className="panel editor-panel">
      <SettingsSection
        heading="处理结果"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="whitespace-nowrap text-xs text-[var(--meta)]">{outputStats}</span>
            <Button variant="outline" disabled={!processedSql} onClick={onDownload}>
              下载 .sql
            </Button>
          </div>
        }
      >
        <div className="editor-body">
          <SqlEditor
            value={processedSql}
            theme={nightMode ? 'sql-processor-night' : 'sql-processor-day'}
            readOnly
            ariaLabel="处理结果编辑器"
          />
        </div>
      </SettingsSection>
    </div>
  )
}

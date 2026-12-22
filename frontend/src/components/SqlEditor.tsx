import { useEffect, useRef, useState } from 'react'

type SqlEditorProps = {
  value?: string
  onChange?: (value: string) => void
  theme?: string
  readOnly?: boolean
  ariaLabel?: string
}

export function SqlEditor({
  value = '',
  onChange,
  theme = 'sql-processor-night',
  readOnly = false,
  ariaLabel = 'SQL editor',
}: SqlEditorProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [isReady, setIsReady] = useState(false)
  const editorRef = useRef<import('monaco-editor/editor/editor.api').editor.IStandaloneCodeEditor | null>(null)
  const modelRef = useRef<import('monaco-editor/editor/editor.api').editor.ITextModel | null>(null)
  const monacoRef = useRef<typeof import('../monaco').monaco | null>(null)
  const suppressRef = useRef(false)
  const valueRef = useRef(value)
  const themeRef = useRef(theme)
  const readOnlyRef = useRef(readOnly)
  const onChangeRef = useRef(onChange)
  const ariaLabelRef = useRef(ariaLabel)
  valueRef.current = value
  themeRef.current = theme
  readOnlyRef.current = readOnly
  onChangeRef.current = onChange
  ariaLabelRef.current = ariaLabel

  useEffect(() => {
    let cancelled = false

    void import('../monaco').then(({ monaco }) => {
      if (cancelled || !rootRef.current) {
        return
      }

      monacoRef.current = monaco
      const model = monaco.editor.createModel(valueRef.current, 'sql')
      const editor = monaco.editor.create(rootRef.current, {
        model,
        theme: themeRef.current,
        automaticLayout: true,
        minimap: { enabled: false },
        readOnly: readOnlyRef.current,
        roundedSelection: true,
        scrollBeyondLastLine: false,
        fontSize: 14,
        lineHeight: 22,
        fontFamily: '"SF Mono", "JetBrains Mono", "Menlo", monospace',
        wordWrap: 'on',
        tabSize: 2,
        padding: { top: 12, bottom: 12 },
        ariaLabel: ariaLabelRef.current,
      })

      modelRef.current = model
      editorRef.current = editor
      editor.onDidChangeModelContent(() => {
        if (!suppressRef.current) {
          onChangeRef.current?.(model.getValue())
        }
      })
      setIsReady(true)
    })

    return () => {
      cancelled = true
      editorRef.current?.dispose()
      modelRef.current?.dispose()
      editorRef.current = null
      modelRef.current = null
      monacoRef.current = null
    }
  }, [])

  useEffect(() => {
    const model = modelRef.current
    if (!model || value === model.getValue()) {
      return
    }

    suppressRef.current = true
    const currentSelection = editorRef.current?.getSelection()
    model.setValue(value)
    if (currentSelection && !readOnlyRef.current) {
      editorRef.current?.setSelection(currentSelection)
    }
    suppressRef.current = false
  }, [isReady, value])

  useEffect(() => {
    if (editorRef.current && monacoRef.current) {
      monacoRef.current.editor.setTheme(theme)
    }
  }, [isReady, theme])

  useEffect(() => {
    editorRef.current?.updateOptions({ readOnly })
  }, [isReady, readOnly])

  return (
    <div className="relative h-full min-h-[220px]">
      {!isReady && <div className="editor-placeholder">编辑器加载中...</div>}
      <div ref={rootRef} className="h-full min-h-[220px] overflow-hidden rounded-md" />
    </div>
  )
}

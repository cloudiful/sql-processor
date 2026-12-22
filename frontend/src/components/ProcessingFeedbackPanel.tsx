import { Alert, EmptyState } from '@cloudiful/ui/feedback'
import { SettingsSection } from '@cloudiful/ui/form'

type ProcessingFeedbackPanelProps = {
  messages: string[]
  errorMessage: string
}

export function ProcessingFeedbackPanel({ messages, errorMessage }: ProcessingFeedbackPanelProps) {
  return (
    <div className="panel">
      <SettingsSection heading="处理日志">
        {errorMessage ? (
          <Alert density="compact" tone="danger">
            {errorMessage}
          </Alert>
        ) : null}

        {messages.length ? (
          <ul className="mt-3 list-disc pl-5 text-[var(--body-text)]">
            {messages.map((message) => (
              <li key={message} className="mt-2 first:mt-0">
                {message}
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3">
            <EmptyState>还没有日志。处理一次后这里会显示处理动作。</EmptyState>
          </div>
        )}
      </SettingsSection>
    </div>
  )
}

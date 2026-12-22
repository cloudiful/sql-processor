import { Badge } from '@cloudiful/ui/controls'
import type { components } from '../lib/api-types'

type ValidationTarget = components['schemas']['Target']

function targetLabel(targetName: string) {
  return targetName === 'original' ? '原始 SQL 校验' : '处理后 SQL 校验'
}

function statusTone(status: string): 'success' | 'danger' | 'warning' | 'info' {
  switch (status) {
    case 'passed':
      return 'success'
    case 'failed':
      return 'danger'
    case 'partial':
      return 'warning'
    default:
      return 'info'
  }
}

export function ValidationPanel({ target }: { target: ValidationTarget }) {
  return (
    <section className="subcard">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="m-0 text-base font-semibold text-[var(--heading)]">
          {targetLabel(target.target)}
        </h4>
        <Badge tone={statusTone(target.status)}>{target.status}</Badge>
      </div>

      <ul className="mt-3 space-y-1">
        {(target.summary || []).map((summary) => (
          <li key={summary} className="text-sm text-[var(--body-text)]">
            {summary}
          </li>
        ))}
      </ul>

      {target.issues?.length ? (
        <div className="mt-3 space-y-2">
          {target.issues.map((issue, index) => (
            <article
              key={`${target.target}-${issue.unitIndex}-${issue.status}-${issue.message}-${index}`}
              className="issue-card"
            >
              <p className="m-0 text-sm font-semibold text-[var(--heading)]">
                {issue.status} · {issue.statementType} · Unit {issue.unitIndex} · Line {issue.line}
              </p>
              {issue.code ? (
                <p className="mt-1 text-sm text-[var(--body-text)]">{issue.code}</p>
              ) : null}
              <p className="mt-1 text-sm text-[var(--body-text)]">{issue.message}</p>
              {issue.snippet ? (
                <p className="mt-1 break-all font-mono text-xs text-[var(--body-text)]">
                  {issue.snippet}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}
    </section>
  )
}

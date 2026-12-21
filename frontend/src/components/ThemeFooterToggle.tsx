import { SunMoon } from 'lucide-react'
import { Button } from '@cloudiful/ui/controls'

type ThemeFooterToggleProps = {
  nightMode: boolean
  onToggle: () => void
}

export function ThemeFooterToggle({ nightMode, onToggle }: ThemeFooterToggleProps) {
  const label = nightMode ? '切到日间模式' : '切到深夜模式'

  return (
    <footer className="pointer-events-none mt-3 flex justify-center pb-4 xl:pb-5">
      <Button
        variant="outline"
        className="pointer-events-auto size-10 p-0"
        title={label}
        aria-label={label}
        onClick={onToggle}
      >
        <SunMoon size={18} aria-hidden="true" />
      </Button>
    </footer>
  )
}

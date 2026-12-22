import { useEffect, useRef } from 'react'
import { createMatrixRainEngine } from '../lib/matrix-rain-engine.js'

type MatrixRainCanvasProps = {
  enabled?: boolean
  quality?: 'auto' | 'low' | 'normal'
}

export function MatrixRainCanvas({ enabled = true, quality = 'auto' }: MatrixRainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const enabledRef = useRef(enabled)
  const qualityRef = useRef(quality)
  enabledRef.current = enabled
  qualityRef.current = quality
  const engineRef = useRef<ReturnType<typeof createMatrixRainEngine> | null>(null)

  if (!engineRef.current) {
    engineRef.current = createMatrixRainEngine({
      getCanvas: () => canvasRef.current,
      getEnabled: () => enabledRef.current,
      getQuality: () => qualityRef.current,
    })
  }

  useEffect(() => {
    const engine = engineRef.current
    if (!engine) {
      return
    }
    engine.mount()
    return () => engine.unmount()
  }, [])

  useEffect(() => {
    engineRef.current?.syncOptions()
  }, [enabled, quality])

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  )
}

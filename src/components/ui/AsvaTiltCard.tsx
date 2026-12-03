import { useEffect, useRef, type FocusEventHandler, type MouseEventHandler, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'

export function AsvaTiltCard({
  children,
  className = '',
  onFocusCapture,
  onBlurCapture,
  onClickCapture,
}: {
  children: ReactNode
  className?: string
  onFocusCapture?: FocusEventHandler<HTMLDivElement>
  onBlurCapture?: FocusEventHandler<HTMLDivElement>
  onClickCapture?: MouseEventHandler<HTMLDivElement>
}) {
  const frame = useRef<number | null>(null)
  const pending = useRef<{
    element: HTMLDivElement
    rotateX: number
    rotateY: number
    lightOffsetX: number
    lightOffsetY: number
  } | null>(null)

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
  }, [])

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (
      event.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(min-width: 769px) and (hover: hover) and (pointer: fine)').matches
    ) return
    const bounds = event.currentTarget.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const x = (event.clientX - bounds.left) / bounds.width
    const y = (event.clientY - bounds.top) / bounds.height
    pending.current = {
      element: event.currentTarget,
      rotateX: (0.5 - y) * 9,
      rotateY: (x - 0.5) * 9,
      lightOffsetX: (x - 0.5) * 80,
      lightOffsetY: (y - 0.5) * 80,
    }
    if (frame.current !== null) return
    frame.current = requestAnimationFrame(() => {
      const current = pending.current
      frame.current = null
      if (!current) return
      current.element.style.setProperty('--asva-tilt-x', `${current.rotateX}deg`)
      current.element.style.setProperty('--asva-tilt-y', `${current.rotateY}deg`)
      current.element.style.setProperty('--asva-light-x', `${current.lightOffsetX}px`)
      current.element.style.setProperty('--asva-light-y', `${current.lightOffsetY}px`)
    })
  }
  const resetTilt = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current)
      frame.current = null
    }
    pending.current = null
    event.currentTarget.style.setProperty('--asva-tilt-x', '0deg')
    event.currentTarget.style.setProperty('--asva-tilt-y', '0deg')
    event.currentTarget.style.setProperty('--asva-light-x', '0px')
    event.currentTarget.style.setProperty('--asva-light-y', '0px')
  }
  return (
    <div
      className={`asva-tilt-card ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      onFocusCapture={onFocusCapture}
      onBlurCapture={onBlurCapture}
      onClickCapture={onClickCapture}
    >
      {children}
    </div>
  )
}

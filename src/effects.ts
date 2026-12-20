import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { animate, createScope, stagger } from 'animejs'

// Each illustration or chart owns its timelines. Revert when leaving the page.
export function useSeries(version: string | number = 0) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const root = ref.current
    if (!root || reduce || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const scope = createScope({ root })
    scope.add(() => {
      if (root.querySelector('[data-draw]'))
        animate('[data-draw]', {
          scaleX: { from: 0, to: 1 },
          duration: 460,
          delay: stagger(55),
          ease: 'outCubic',
        })
      if (root.querySelector('[data-rise]'))
        animate('[data-rise]', {
          y: { from: 8, to: 0 },
          duration: 260,
          delay: stagger(30),
          ease: 'outQuad',
        })
    })
    return () => {
      scope.revert()
    }
  }, [reduce, version])
  return ref
}

---
name: animejs
description: Use for Anime.js animations in this React project, including SVG drawing, staggered elements, object interpolation, and timelines with the installed animejs package.
---

# Anime.js in REPLANT-TA’AWUN

This is local project guidance based on the [Anime.js repository](https://github.com/juliangarnier/anime)
and [documentation](https://animejs.com/documentation/). Check the installed version with
`npm ls animejs` and consult `node_modules/animejs/dist/modules/index.d.ts` for exports.
The project initially uses Anime.js 5.1.0.

Use named imports from `animejs`. Create a scope in a React effect with a component ref, then
revert the scope on cleanup. Limit selectors to the scope. Keep content visible and usable with
reduced motion or when JavaScript is interrupted. Avoid having multiple libraries update the
same property on an element. Prefer opacity and transforms for small transitions.

```tsx
import { useEffect, useRef } from 'react'
import { animate, createScope, stagger } from 'animejs'

export function Example() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!root.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const scope = createScope({ root: root.current })
    scope.add(() => {
      animate('[data-item]', {
        y: { from: 6, to: 0 },
        duration: 200,
        delay: stagger(35),
        ease: 'outQuad',
      })
    })
    return () => { scope.revert() }
  }, [])
  return <div ref={root}><span data-item>Petak A01</span></div>
}
```

For coordinated sequences, use `createTimeline()` from the installed version. Check the type
definitions for options and timing. Test unmounting, repeated navigation, reduced motion,
keyboard focus, and mobile widths. Run `npm run build` before handing off a change.

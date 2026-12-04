'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type Slide = { src: string; alt: string }

/** "Visible nearby" carousel: the active image centred, its neighbours peeking in at the sides. */
export function Slider({
  slides,
  interval = 6000,
  labels = { prev: 'Anterior', next: 'Siguiente', carousel: 'carrusel' },
}: {
  slides: Slide[]
  interval?: number
  labels?: { prev: string; next: string; carousel: string }
}) {
  const [i, setI] = useState(0)
  const paused = useRef(false)
  const n = slides.length
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n])

  useEffect(() => {
    if (n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => !paused.current && go(1), interval)
    return () => clearInterval(t)
  }, [go, interval, n])

  if (!n) return null

  return (
    <div
      className="slider"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      aria-roledescription={labels.carousel}
    >
      <div className="slider__track" style={{ transform: `translateX(calc(${-i} * var(--slide-w)))` }}>
        {slides.map((s, k) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={k}
            src={s.src}
            alt={s.alt}
            className={k === i ? 'is-active' : undefined}
            aria-hidden={k !== i}
            // The first slide is the home page's LCP: have the browser fetch it before the rest.
            fetchPriority={k === 0 ? 'high' : 'low'}
          />
        ))}
      </div>
      {n > 1 && (
        <>
          <button type="button" className="slider__arrow slider__arrow--prev" onClick={() => go(-1)} aria-label={labels.prev}>
            ‹
          </button>
          <button type="button" className="slider__arrow slider__arrow--next" onClick={() => go(1)} aria-label={labels.next}>
            ›
          </button>
        </>
      )}
    </div>
  )
}

'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    gsap?: any
    ScrollTrigger?: any
    SplitText?: any
    Lenis?: any
    __lenis?: any
    __animReady?: boolean
    YT?: any
    onYouTubeIframeAPIReady?: () => void
  }
}

const VENDOR_SCRIPTS = [
  '/vendor/gsap.min.js',
  '/vendor/ScrollTrigger.min.js',
  '/vendor/SplitText.min.js',
  '/vendor/lenis.min.js',
]

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null
    if (existing) {
      if (existing.dataset.loaded === '1') {
        resolve()
        return
      }
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error(`Failed ${src}`)), { once: true })
      return
    }
    const s = document.createElement('script')
    s.src = src
    s.async = false
    s.addEventListener(
      'load',
      () => {
        s.dataset.loaded = '1'
        resolve()
      },
      { once: true },
    )
    s.addEventListener('error', () => reject(new Error(`Failed ${src}`)), { once: true })
    document.head.appendChild(s)
  })
}

export function MotionEngine() {
  const pathname = usePathname() || '/'
  const searchParams = useSearchParams()
  const searchKey = searchParams?.toString() || ''
  const [ready, setReady] = useState(false)
  const firstRouteRef = useRef(true)

  // 1. Load GSAP + ScrollTrigger + SplitText + Lenis sequentially once, then boot Lenis & Chroma Cursor
  useEffect(() => {
    if (typeof window === 'undefined') return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const root = document.documentElement

    // --- Chroma-aware negative square & color-sampling label cursor (script.js lines 34-118) ---
    let cursorRaf = 0
    const cleanups: (() => void)[] = []

    if (finePointer) {
      const cur = document.querySelector('[data-cursor]') as HTMLElement | null
      const text = cur?.querySelector('[data-cursor-text]') as HTMLElement | null
      const dot = document.querySelector('.cursor-dot') as HTMLElement | null

      if (cur && text && dot) {
        root.classList.add('has-cursor', 'cursor-away')

        const rgb = (c: string) => (c.match(/[\d.]+/g) || []).map(Number)
        const chroma = (c: number[]) => Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2])
        const bgOf = (el: Element, cs: CSSStyleDeclaration): string => {
          try {
            for (const a of el.getAnimations()) {
              const ca = a as any
              if (ca.transitionProperty === 'background-color' && ca.effect?.getKeyframes) {
                const k = ca.effect.getKeyframes()
                const lastBg = k[k.length - 1]?.backgroundColor
                if (typeof lastBg === 'string') return lastBg
              }
            }
          } catch {
            // ignore
          }
          return cs.backgroundColor
        }

        const surfaceOf = (startEl: Element | null): number[] | null => {
          for (let el: Element | null = startEl; el && el !== root; el = el.parentElement) {
            if (el.matches('img, picture, canvas, video, iframe, .video-frame')) return null
            const cs = getComputedStyle(el)
            const bg = rgb(bgOf(el, cs))
            const g = cs.backgroundImage.startsWith('linear-gradient(rgb')
              ? rgb(cs.backgroundImage.slice(16))
              : null
            const c =
              bg.length && (bg.length < 4 || bg[3] > 0.5)
                ? bg
                : g && chroma(g) > 30
                  ? g
                  : null
            if (!c) continue
            const r = el.getBoundingClientRect()
            if (r.width >= 14 && r.height >= 14) return c
          }
          return null
        }

        let x = -100
        let y = -100
        let cx = x
        let cy = y
        let idle = 0
        let under = ''
        const isColour = (s: number[] | null): s is number[] => !!s && chroma(s) > 30
        const isDark = (s: number[] | null) => !!s && Math.max(s[0], s[1], s[2]) < 60
        const flag = (el: HTMLElement, c: string, on: boolean) => {
          if (el.classList.contains(c) !== on) el.classList.toggle(c, on)
        }

        const tone = () => {
          flag(
            dot,
            'on-colour',
            [
              [0, 0],
              [-6, -6],
              [6, -6],
              [-6, 6],
              [6, 6],
            ].some(([dx, dy]) =>
              isColour(surfaceOf(document.elementFromPoint(cx + dx, cy + dy))),
            ),
          )
          const hit = document.elementFromPoint(x, y)
          const t = hit?.closest?.('[data-cursor-label]') as HTMLElement | null
          flag(dot, 'is-hidden', !!t)
          if (!t) {
            flag(cur, 'is-label', false)
            return
          }
          const s = surfaceOf(hit)
          const r = t.getBoundingClientRect()
          let around: number[] | null = null
          for (const [dx, dy] of [
            [0, -40],
            [0, 40],
            [-40, 0],
            [40, 0],
          ]) {
            if ((dx ? r.width : r.height) >= 88) continue
            const e = surfaceOf(document.elementFromPoint(x + dx, y + dy))
            if (isColour(e)) {
              around = e
              break
            }
          }
          const w = isColour(s) ? s : around && isDark(s) ? around : null
          const u = w ? `rgb(${w[0]}, ${w[1]}, ${w[2]})` : '#fff'
          if (u !== under) {
            under = u
            cur.style.setProperty('--under', u)
          }
          const opening = !cur.classList.contains('is-label')
          if (opening) cur.style.transition = 'none'
          flag(cur, 'on-colour', isColour(s) || !!around)
          const lbl = t.dataset.cursorLabel || ''
          if (text.textContent !== lbl) text.textContent = lbl
          if (opening) {
            void getComputedStyle(cur).backgroundColor
            cur.style.transition = ''
          }
          flag(cur, 'is-label', true)
        }

        const onPointerMove = (e: PointerEvent) => {
          if (e.pointerType && e.pointerType !== 'mouse') return
          x = e.clientX
          y = e.clientY
          idle = 0
          if (root.classList.contains('cursor-away')) {
            cx = x
            cy = y
            root.classList.remove('cursor-away')
          }
        }
        const onPointerLeave = () => root.classList.add('cursor-away')
        const onWake = () => {
          idle = 0
        }

        window.addEventListener('pointermove', onPointerMove, { passive: true })
        root.addEventListener('pointerleave', onPointerLeave)
        window.addEventListener('scroll', onWake, { passive: true })
        window.addEventListener('pointerdown', onWake)

        const loop = () => {
          if (!root.classList.contains('cursor-away') && (idle++ < 48 || idle % 8 === 0)) tone()
          cx += (x - cx) * 0.22
          cy += (y - cy) * 0.22
          const tr = `translate3d(${cx}px, ${cy}px, 0)`
          cur.style.transform = tr
          dot.style.transform = tr
          cursorRaf = window.requestAnimationFrame(loop)
        }
        cursorRaf = window.requestAnimationFrame(loop)

        cleanups.push(() => {
          window.cancelAnimationFrame(cursorRaf)
          window.removeEventListener('pointermove', onPointerMove)
          root.removeEventListener('pointerleave', onPointerLeave)
          window.removeEventListener('scroll', onWake)
          window.removeEventListener('pointerdown', onWake)
          root.classList.remove('has-cursor', 'cursor-away')
        })
      }
    }

    if (reduced) {
      root.classList.remove('js-anim')
      return () => cleanups.forEach((fn) => fn())
    }

    let cancelled = false
    ;(async () => {
      try {
        for (const src of VENDOR_SCRIPTS) {
          await loadScriptOnce(src)
        }
        if (cancelled) return
        const { gsap, ScrollTrigger, SplitText, Lenis } = window
        if (!gsap || !ScrollTrigger || !SplitText) {
          root.classList.remove('js-anim')
          return
        }
        gsap.registerPlugin(ScrollTrigger, SplitText)

        if (Lenis && !window.__lenis) {
          const lenis = new Lenis({
            duration: 1.15,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
          })
          window.__lenis = lenis
          lenis.on('scroll', ScrollTrigger.update)
          const lenisTick = (time: number) => lenis.raf(time * 1000)
          gsap.ticker.add(lenisTick)
          gsap.ticker.lagSmoothing(0)
          cleanups.push(() => {
            gsap.ticker.remove(lenisTick)
            lenis.destroy()
            window.__lenis = null
          })
        }

        window.__animReady = true
        setReady(true)
      } catch {
        root.classList.remove('js-anim')
      }
    })()

    return () => {
      cancelled = true
      cleanups.forEach((fn) => fn())
    }
  }, [])

  // 2. Per-route choreography: runs on initial page load AND every Next.js SPA route transition
  useEffect(() => {
    if (!ready || typeof window === 'undefined') return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const { gsap, ScrollTrigger, SplitText } = window
    const root = document.documentElement

    if (reduced || !gsap || !ScrollTrigger || !SplitText) {
      root.classList.remove('js-anim')
      return
    }

    root.classList.add('js-anim')
    root.classList.remove('video-left', 'hero-in')

    const isInitialLoad = firstRouteRef.current
    firstRouteRef.current = false

    // Reset scroll position on SPA navigation unless jumping to a #hash
    if (!isInitialLoad && !window.location.hash) {
      if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true })
      else window.scrollTo(0, 0)
    }

    const disposers: (() => void)[] = []
    const splits: any[] = []

    const ctx = gsap.context(() => {
      const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) =>
        c.querySelector<T>(s)
      const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) =>
        Array.from(c.querySelectorAll<T>(s))

      const header = $('[data-header]')
      const hero = $('[data-hero]')
      const dock = $('[data-news]')
      const video = $('[data-video]')

      /* --------------------------------------------------------------------
         Smooth #anchor clicks via Lenis (script.js lines 527-543)
         -------------------------------------------------------------------- */
      const onAnchorClick = (e: MouseEvent) => {
        const a = (e.target as HTMLElement | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
        if (!a) return
        const id = a.getAttribute('href') || ''
        if (id.length < 2) return
        const target = id === '#top' ? 0 : $(id)
        if (target === null) return
        e.preventDefault()
        const offset =
          target === 0
            ? 0
            : -parseFloat(getComputedStyle(target as Element).scrollMarginTop || '0') || -96
        if (window.__lenis) {
          window.__lenis.scrollTo(target, { duration: 1.4, offset })
        } else if (target === 0) {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        } else {
          ;(target as Element).scrollIntoView({ behavior: 'smooth' })
        }
        if (target !== 0 && target instanceof HTMLElement) {
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
          target.focus({ preventScroll: true })
        }
      }
      document.addEventListener('click', onAnchorClick)
      disposers.push(() => document.removeEventListener('click', onAnchorClick))

      /* --------------------------------------------------------------------
         12-FPS Stepped Photo Pixelation (script.js lines 773-822)
         -------------------------------------------------------------------- */
      const CUT_FPS = 12
      const PIXEL_SIZES = [0, 12, 24, 36, 48]
      const pixelBuffer = document.createElement('canvas')
      type PixelEntry = {
        fig: HTMLElement
        canvas: HTMLCanvasElement
        img: HTMLImageElement | null
        level: number
        drawn: number
        hover: boolean
      }
      let pixels: PixelEntry[] = []

      const addPixel = (fig: HTMLElement) => {
        if (pixels.some((p) => p.fig === fig)) return
        pixels = pixels.filter((p) => p.fig.isConnected)
        const canvas =
          (fig.querySelector('canvas') as HTMLCanvasElement | null) ||
          fig.appendChild(document.createElement('canvas'))
        canvas.setAttribute('aria-hidden', 'true')
        const p: PixelEntry = {
          fig,
          canvas,
          img: $('img', fig),
          level: 0,
          drawn: 0,
          hover: false,
        }
        pixels.push(p)
        if (!finePointer) return
        const target = (fig.closest('a, button') as HTMLElement | null) || fig
        const onEnter = () => {
          p.hover = true
        }
        const onLeave = () => {
          p.hover = false
        }
        target.addEventListener('pointerenter', onEnter)
        target.addEventListener('pointerleave', onLeave)
        disposers.push(() => {
          target.removeEventListener('pointerenter', onEnter)
          target.removeEventListener('pointerleave', onLeave)
        })
      }

      const drawPixels = (p: PixelEntry) => {
        if (!p.level) {
          p.canvas.style.display = 'none'
          p.drawn = 0
          return
        }
        if (!p.img || !p.img.complete || !p.img.naturalWidth) return
        const { width: W, height: H } = p.fig.getBoundingClientRect()
        if (W < 4 || H < 4) return
        const size = PIXEL_SIZES[p.level] * Math.min(1, W / 452)
        const w = Math.max(1, Math.ceil(W / size))
        const h = Math.max(1, Math.ceil(H / size))
        const scale = Math.max(W / p.img.naturalWidth, H / p.img.naturalHeight)
        const sw = W / scale
        const sh = H / scale
        pixelBuffer.width = w
        pixelBuffer.height = h
        const bctx = pixelBuffer.getContext('2d')
        if (!bctx) return
        try {
          bctx.drawImage(
            p.img,
            (p.img.naturalWidth - sw) / 2,
            (p.img.naturalHeight - sh) / 2,
            sw,
            sh,
            0,
            0,
            w,
            h,
          )
        } catch {
          return
        }
        p.canvas.width = Math.round(W)
        p.canvas.height = Math.round(H)
        const cctx = p.canvas.getContext('2d')
        if (!cctx) return
        cctx.imageSmoothingEnabled = false
        cctx.drawImage(pixelBuffer, 0, 0, w, h, 0, 0, p.canvas.width, p.canvas.height)
        p.canvas.style.display = 'block'
        p.drawn = p.level
      }

      $$('[data-pixel]').forEach(addPixel)

      let nextPixelFrame = 0
      const pixelTick = (time: number) => {
        if (!pixels.length || time < nextPixelFrame) return
        nextPixelFrame = time + 1 / CUT_FPS
        pixels.forEach((p) => {
          p.level += Math.sign((p.hover ? PIXEL_SIZES.length - 1 : 0) - p.level)
          if (p.level !== p.drawn) drawPixels(p)
        })
      }
      gsap.ticker.add(pixelTick)
      disposers.push(() => gsap.ticker.remove(pixelTick))

      /* --------------------------------------------------------------------
         Travelling Video Frame: from "desde ▢ 1907" in Hero to 16:9 Slot
         (script.js lines 551-594)
         -------------------------------------------------------------------- */
      if (video && hero) {
        const slot = $('[data-video-slot]', video)
        const frame = $('[data-video-frame]', video)
        const ctrl = $('.video-ctrl', video)
        const heroType = $('.hero-type', hero)
        if (slot && frame && ctrl && heroType) {
          const ease = gsap.parseEase('power1.inOut')
          let settled = true
          const centre = () => {
            slot.style.top = `${Math.round((window.innerHeight - slot.offsetHeight) / 2)}px`
          }
          centre()
          window.addEventListener('resize', centre)
          disposers.push(() => {
            window.removeEventListener('resize', centre)
            frame.classList.remove('is-travelling')
            frame.style.cssText = ''
            ctrl.style.cssText = ''
          })

          const videoTick = () => {
            const track = slot.parentElement
            if (!track) return
            const slotTop = parseFloat(slot.style.top || '0') || 0
            const end =
              track.getBoundingClientRect().top +
              window.scrollY +
              track.offsetHeight -
              slot.offsetHeight -
              slotTop
            const t = end > 0 ? gsap.utils.clamp(0, 1, window.scrollY / end) : 1
            root.classList.toggle('video-left', t > 0.002)
            const from = $('.ht-img', hero)
            if (t >= 1 || !from) {
              if (!settled) {
                settled = true
                frame.classList.remove('is-travelling')
                frame.style.cssText = ''
                ctrl.style.cssText = ''
              }
              return
            }
            settled = false
            const P = from.getBoundingClientRect()
            const F = slot.getBoundingClientRect()
            const W = F.width
            const H = F.height
            if (W < 10 || H < 10) return
            const e = ease(t)
            const driftPct = Number(gsap.getProperty(heroType, 'yPercent')) || 0
            const drift = (driftPct / 100) * heroType.offsetHeight
            const sx = P.left + P.width / 2
            const sy = P.top + window.scrollY - drift + P.height / 2
            const fx = F.left + W / 2
            const fy = window.innerHeight / 2
            const s0 = P.height / H
            const crop = Math.max(0, ((W - P.width / Math.max(0.05, s0)) / 2) * (1 - e))
            const cx = sx + (fx - sx) * e
            const cy = sy + (fy - sy) * e
            frame.classList.add('is-travelling')
            frame.style.width = `${W}px`
            frame.style.height = `${H}px`
            frame.style.transform = `translate(${cx - W / 2}px, ${cy - H / 2}px) scale(${s0 + (1 - s0) * e})`
            frame.style.clipPath = `inset(0px ${crop}px)`
            const k = Math.max(0, (t - 0.85) / 0.15)
            ctrl.style.opacity = String(k)
            ctrl.style.pointerEvents = k < 1 ? 'none' : ''
          }
          gsap.ticker.add(videoTick)
          disposers.push(() => gsap.ticker.remove(videoTick))
        }
      }

      /* --------------------------------------------------------------------
         Hero Entrance + Interactive Variable Weight (300..700) + Redaction
         7-Cut Pixel Wave (script.js lines 603-712)
         -------------------------------------------------------------------- */
      const title = $('[data-hero-title]')
      const LIGHT = 300
      const BOLD = 700
      const CUTS = [
        'Redaction',
        'Redaction 10',
        'Redaction 20',
        'Redaction 35',
        'Redaction 50',
        'Redaction 70',
        'Redaction 100',
      ]
      const WAVE_CUT = 4

      let chars: HTMLElement[] = []
      let centers: [number, number][] = []
      let weights: number[] = []
      const heroCraft: { chars: HTMLElement[]; levels: number[] } = { chars: [], levels: [] }
      let craftWords: { chars: HTMLElement[]; levels: number[] }[] = [heroCraft]
      let cutsReady = false
      let nextCutFrame = 0
      let typeReady = false

      const centerOf = (c: Element): [number, number] => {
        const r = c.getBoundingClientRect()
        return [r.left + r.width / 2, r.top + r.height / 2 + window.scrollY]
      }
      const measure = () => {
        centers = chars.map(centerOf)
      }
      const lockWidths = (letters: HTMLElement[]) => {
        letters.forEach((c) => {
          const fs = parseFloat(getComputedStyle(c).fontSize) || 16
          c.style.width = `${c.getBoundingClientRect().width / fs}em`
        })
      }

      const splitCraft = (el: HTMLElement) => {
        if (el.dataset.craftSplit === '1') return
        el.dataset.craftSplit = '1'
        const word = el.textContent || ''
        const labelled = el.closest('[aria-label]')
        const sp = SplitText.create(el, {
          type: 'chars',
          charsClass: 'char',
          aria: labelled ? 'auto' : 'hidden',
        })
        splits.push(sp)
        const letters: HTMLElement[] = sp.chars
        if (!labelled) el.insertAdjacentHTML('beforeend', `<span class="sr-only">${word}</span>`)
        lockWidths(letters)
        craftWords = craftWords.filter((w) => w === heroCraft || w.chars[0]?.isConnected)
        craftWords.push({ chars: letters, levels: letters.map(() => 0) })
      }

      document.fonts.ready.then(() => {
        if (title && title.isConnected) {
          title.style.visibility = 'visible'
          const sp = SplitText.create(title, {
            type: 'lines,words,chars',
            mask: 'lines',
            autoSplit: true,
            charsClass: 'char',
            linesClass: 'ht-l',
            onSplit: (self: any) => {
              lockWidths(self.chars)
              chars = self.chars.filter((c: HTMLElement) => !c.closest('.craft'))
              weights = chars.map(() => LIGHT)
              heroCraft.chars = self.chars.filter((c: HTMLElement) => c.closest('.craft'))
              heroCraft.levels = heroCraft.chars.map(() => 0)
              typeReady = false
              const heroImgs = $$('.ht-img', title).filter((el) => el.querySelector('img'))
              heroImgs.forEach(addPixel)
              const inOrder = [...self.chars, ...heroImgs].sort((a, b) =>
                a.compareDocumentPosition(b) & 4 ? -1 : 1,
              )
              return gsap.from(inOrder, {
                yPercent: 115,
                duration: 1.2,
                stagger: 0.018,
                ease: 'expo.out',
                onComplete: () => {
                  measure()
                  typeReady = true
                  root.classList.add('hero-in')
                },
              })
            },
          })
          splits.push(sp)
        } else {
          root.classList.add('hero-in')
        }

        $$('[data-craft]')
          .filter((el) => !el.closest('[data-hero-title], [data-split]'))
          .forEach(splitCraft)

        const heroFades = $$('[data-hero-fade]')
        if (heroFades.length) {
          gsap.fromTo(
            heroFades,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: 'expo.out', delay: 0.55 },
          )
        }
        if (dock) {
          gsap.from(dock, {
            y: 40,
            opacity: 0,
            duration: 1.1,
            ease: 'expo.out',
            delay: 0.85,
            clearProps: 'transform,opacity,translate,rotate,scale',
          })
        }
        if (isInitialLoad && header) {
          gsap.from(header, {
            yPercent: -100,
            duration: 1.1,
            ease: 'expo.out',
            delay: 0.35,
            clearProps: 'transform',
          })
        }

        Promise.all(
          CUTS.map((cut) => document.fonts.load(`italic 400 1em '${cut}'`, 'ARTE')),
        ).then(() => {
          cutsReady = true
        })
      })

      let px = -1e5
      let py = -1e5
      let lastMove = -1e5
      const onHeroMove = (e: PointerEvent) => {
        px = e.clientX
        py = e.clientY + window.scrollY
        lastMove = performance.now()
      }
      const onHeroLeave = () => {
        px = -1e5
      }
      const onHeroResize = () => {
        if (typeReady) requestAnimationFrame(measure)
      }
      window.addEventListener('pointermove', onHeroMove, { passive: true })
      root.addEventListener('pointerleave', onHeroLeave)
      window.addEventListener('resize', onHeroResize)
      disposers.push(() => {
        window.removeEventListener('pointermove', onHeroMove)
        root.removeEventListener('pointerleave', onHeroLeave)
        window.removeEventListener('resize', onHeroResize)
      })

      let heroVisible = true
      const heroTarget = hero || title
      if (heroTarget && typeof IntersectionObserver !== 'undefined') {
        const hio = new IntersectionObserver(([en]) => {
          heroVisible = Boolean(en?.isIntersecting)
        })
        hio.observe(heroTarget)
        disposers.push(() => hio.disconnect())
      }

      const weightWaveTick = (time: number) => {
        const W = window.innerWidth
        const radius = Math.max(200, W * 0.17)
        const pointerOn = finePointer && px > -1e4 && performance.now() - lastMove < 2500
        const wave = ((time * 0.32) % 1.7) - 0.35
        const closeness = ([x, y]: [number, number]) => {
          const k = pointerOn
            ? Math.max(0, 1 - Math.hypot(x - px, y - py) / radius)
            : Math.max(0, 1 - Math.abs(x / Math.max(1, W) - wave) / 0.16)
          return k * k * (3 - 2 * k)
        }
        if (typeReady && heroVisible && chars.length === centers.length) {
          for (let i = 0; i < chars.length; i++) {
            const target = LIGHT + (BOLD - LIGHT) * closeness(centers[i])
            const next = weights[i] + (target - weights[i]) * 0.12
            if (Math.abs(next - weights[i]) > 0.4) {
              weights[i] = next
              chars[i].style.fontWeight = String(Math.round(next))
            }
          }
        }
        if (cutsReady && time >= nextCutFrame) {
          nextCutFrame = time + 1 / CUT_FPS
          const peak = pointerOn ? CUTS.length - 1 : WAVE_CUT
          craftWords.forEach((word) =>
            word.chars.forEach((c, i) => {
              if (!c.isConnected) return
              const step = Math.sign(Math.round(closeness(centerOf(c)) * peak) - word.levels[i])
              if (!step) return
              word.levels[i] += step
              c.style.fontFamily = word.levels[i] ? `'${CUTS[word.levels[i]]}'` : ''
            }),
          )
        }
      }
      gsap.ticker.add(weightWaveTick)
      disposers.push(() => gsap.ticker.remove(weightWaveTick))

      if (hero && $('.hero-type', hero)) {
        gsap.to($('.hero-type', hero), {
          yPercent: -10,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
        })
      }

      /* --------------------------------------------------------------------
         Scroll Reveals: [data-split], [data-fade], [data-stagger], .rule,
         [data-statement] + mark wipes, [data-num], .fs image scale scrub
         (script.js lines 717-766)
         -------------------------------------------------------------------- */
      const splitReveal = (el: HTMLElement) => {
        el.style.visibility = 'visible'
        const sp = SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self: any) => {
            $$('[data-craft]', el)
              .filter((em) => em.textContent?.trim())
              .forEach(splitCraft)
            return gsap.from(self.lines, {
              yPercent: 115,
              duration: 1.2,
              stagger: 0.09,
              ease: 'expo.out',
            })
          },
        })
        splits.push(sp)
      }

      $$('[data-split]').forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 88%',
          once: true,
          onEnter: () => splitReveal(el),
        })
      })

      $$('[data-fade]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          },
        )
      })

      $$('[data-stagger]').forEach((group) => {
        const kids = Array.from(group.children)
        if (!kids.length) return
        gsap.fromTo(
          kids,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            stagger: 0.08,
            ease: 'expo.out',
            scrollTrigger: { trigger: group, start: 'top 88%', once: true },
          },
        )
      })

      $$('.rule').forEach((r) => {
        gsap.to(r, {
          '--rs': 1,
          duration: 1.4,
          ease: 'expo.out',
          scrollTrigger: { trigger: r, start: 'top 92%', once: true },
        })
      })

      $$('[data-statement]').forEach((st) => {
        gsap.fromTo(
          st,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: 'expo.out',
            scrollTrigger: { trigger: st, start: 'top 85%', once: true },
          },
        )
        $$('mark', st).forEach((m, i) => {
          gsap.to(m, {
            '--p': '100%',
            duration: 1.1,
            ease: 'expo.inOut',
            delay: i * 0.08,
            scrollTrigger: { trigger: st, start: 'top 65%', once: true },
          })
        })
      })

      $$('[data-num]').forEach((n) => {
        const target = parseInt(n.dataset.num || n.textContent || '0', 10)
        if (!Number.isFinite(target) || target <= 0) return
        const o = { v: 0 }
        n.textContent = '0'
        gsap.to(o, {
          v: target,
          duration: 1.8,
          ease: 'power3.out',
          onUpdate: () => {
            n.textContent = String(Math.round(o.v))
          },
          scrollTrigger: { trigger: n, start: 'top 92%', once: true },
        })
      })

      $$('.fs').forEach((sheet) => {
        const img = $('.fs-img img', sheet)
        if (!img) return
        gsap.fromTo(
          img,
          { scale: 1.16 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: sheet, start: 'top bottom', end: 'top top', scrub: true },
          },
        )
      })

      /* --------------------------------------------------------------------
         Cycle Staircase Mosaic ([data-stair]) & Project Step-Clip ([data-work])
         (ciclo.js lines 44-52) + MutationObserver for dynamically filtered cards
         -------------------------------------------------------------------- */
      if (typeof IntersectionObserver !== 'undefined') {
        const seen = new IntersectionObserver(
          (entries) => {
            entries.forEach((en) => {
              if (!en.isIntersecting) return
              en.target.classList.add('is-in')
              seen.unobserve(en.target)
            })
          },
          { rootMargin: '0px 0px -10% 0px' },
        )
        $$('[data-stair], [data-work] .by-item').forEach((el) => seen.observe(el))

        const mainEl = document.getElementById('main')
        let mo: MutationObserver | null = null
        if (mainEl && typeof MutationObserver !== 'undefined') {
          mo = new MutationObserver(() => {
            $$('[data-pixel]', mainEl).forEach(addPixel)
            $$('[data-work] .by-item:not(.is-in)', mainEl).forEach((el) => seen.observe(el))
          })
          mo.observe(mainEl, { childList: true, subtree: true })
        }

        disposers.push(() => {
          seen.disconnect()
          mo?.disconnect()
        })
      }

      /* --------------------------------------------------------------------
         Closing Block Title ([data-access-title]) (script.js lines 828-836)
         -------------------------------------------------------------------- */
      $$('[data-access-title]').forEach((accessTitle) => {
        const innerSpans = $$('span > span', accessTitle)
        ScrollTrigger.create({
          trigger: accessTitle,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            accessTitle.style.visibility = 'visible'
            if (innerSpans.length) {
              gsap.from(innerSpans, {
                yPercent: 115,
                duration: 1.5,
                stagger: 0.12,
                ease: 'expo.out',
              })
            }
          },
        })
      })

      /* --------------------------------------------------------------------
         Footer Curtain Parallax & Monochrome ARTEDIEZ Wordmark Letter Rise
         (script.js lines 843-853)
         -------------------------------------------------------------------- */
      const footerInner = $('[data-footer-inner]')
      const mainEl = $('#main')
      if (footerInner && mainEl) {
        gsap.fromTo(
          footerInner,
          { yPercent: -18, opacity: 0.4 },
          {
            yPercent: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: mainEl,
              start: 'bottom bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      }

      const letters = $$('[data-wordmark] .wm-l')
      if (letters.length && mainEl) {
        gsap.set(letters, { y: 130 })
        ScrollTrigger.create({
          trigger: mainEl,
          start: 'bottom 45%',
          once: true,
          onEnter: () => {
            gsap.to(letters, { y: 0, duration: 1.6, stagger: 0.07, ease: 'expo.out' })
          },
        })
      }

      window.setTimeout(() => ScrollTrigger.refresh(), 120)
    })

    return () => {
      disposers.forEach((fn) => fn())
      splits.forEach((sp) => {
        try {
          sp.revert?.()
        } catch {
          // ignore
        }
      })
      ctx.revert()
    }
  }, [ready, pathname, searchKey])

  return null
}

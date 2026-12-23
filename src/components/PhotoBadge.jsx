import { useLayoutEffect, useRef } from 'react'
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import portrait from '../assets/nandana-fawaz.jpg'
import webPortrait from '../assets/nandana-fawaz.webp'
import './PhotoBadge.css'

function Lanyard() {
  return (
    <span className="lanyard" aria-hidden="true">
      <span className="ribbon">
        {Array.from({ length: 12 }, (_, i) => (
          <span className="ribbon-print" key={i}>
            <span className="mark" /> nandana.dev
          </span>
        ))}
      </span>
      <span className="buckle" />
      <span className="clasp" />
    </span>
  )
}

function Portrait() {
  const { t } = useTranslation()
  return (
    <span className="id-card">
      <span className="punch" aria-hidden="true" />
      <span className="badge-photo">
        <picture>
          <source srcSet={webPortrait} type="image/webp" />
          <img src={portrait} alt={t('hero.portrait')} width="1200" height="1599"
            draggable="false" fetchpriority="high" />
        </picture>
        <span className="photo-mark mark" aria-hidden="true" />
      </span>
      <span className="badge-footer" aria-hidden="true">
        <span className="badge-label">
          <strong>Nandana Fawaz Al'Aziz</strong>{' '}
          <span>Software Engineer</span>
        </span>
        <span className="barcode" />
      </span>
    </span>
  )
}

const hookOffset = 0.049
const restingAngle = 2.5 * Math.PI / 180

export default function PhotoBadge() {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  const rig = useRef(null)
  const tether = useRef({ x: 0, y: 0 })
  const pointer = useRef(null)
  const dragged = useRef(false)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  // Translate the whole card. Only the strap rotates, around the clasp.
  function placeCard() {
    if (!rig.current) return
    const dx = tether.current.x - x.get()
    const dy = tether.current.y + y.get()
    const { style } = rig.current
    style.transform = `translate3d(${x.get()}px, ${y.get()}px, 0)`
    style.setProperty('--strap-length', Math.hypot(dx, dy) + 'px')
    style.setProperty('--strap-angle', Math.atan2(dx, dy) + 'rad')
  }

  useMotionValueEvent(x, 'change', placeCard)
  useMotionValueEvent(y, 'change', placeCard)

  useLayoutEffect(() => {
    const stage = rig.current.parentElement
    const hero = stage.closest('.hero-canvas')
    function measure() {
      const box = stage.getBoundingClientRect()
      const drop = box.top + box.height * hookOffset - hero.getBoundingClientRect().top
      tether.current = { x: drop * Math.tan(restingAngle), y: drop }
      placeCard()
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    observer.observe(hero)
    return () => {
      observer.disconnect()
      x.stop()
      y.stop()
    }
  }, [x, y])

  function grab(event) {
    if (event.button !== 0 || !event.isPrimary || pointer.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    x.stop()
    y.stop()
    pointer.current = {
      id: event.pointerId,
      left: event.pageX - x.get(),
      top: event.pageY - y.get(),
      startX: event.pageX,
      startY: event.pageY,
    }
    rig.current.dataset.moving = ''
    dragged.current = false
  }

  function move(event) {
    const start = pointer.current
    if (start?.id !== event.pointerId) return
    if (Math.hypot(event.pageX - start.startX, event.pageY - start.startY) > 4) {
      dragged.current = true
    }
    x.set(event.pageX - start.left)
    y.set(event.pageY - start.top)
  }

  function release(event) {
    if (pointer.current?.id !== event.pointerId) return
    pointer.current = null
    if (reduceMotion) {
      x.set(0)
      y.set(0)
      delete rig.current.dataset.moving
      return
    }
    const spring = { type: 'spring', velocity: 0, mass: 1.1 }
    Promise.all([
      animate(x, 0, { ...spring, stiffness: 112, damping: 12 }),
      animate(y, 0, { ...spring, stiffness: 166, damping: 18 }),
    ]).then(() => {
      if (rig.current && !pointer.current) delete rig.current.dataset.moving
    })
  }

  function swing(event) {
    if (reduceMotion || (dragged.current && event.detail > 0)) return
    delete rig.current.dataset.moving
    animate(x, 0, { type: 'spring', velocity: 480, stiffness: 105, damping: 10 })
  }

  return (
    <div className="badge-stage">
      <div className="badge-rig" ref={rig} style={{ '--hook-y': hookOffset * 100 + '%' }}>
        <Lanyard />
        <button type="button" className="badge-handle"
          aria-label={"Nandana Fawaz Al'Aziz Software Engineer, " + t('hero.badge')}
          onPointerDown={grab} onPointerMove={move} onPointerUp={release}
          onPointerCancel={release} onLostPointerCapture={release} onClick={swing}>
          <Portrait />
        </button>
      </div>
      <span className="drag-note" aria-hidden="true">
        <svg viewBox="0 0 80 50" fill="none">
          <path d="M77 40C52 49 22 43 10 10M7 25C7 20 8 12 9 7Q16 13 23 15" />
        </svg>
        {t('hero.drag')}
      </span>
    </div>
  )
}

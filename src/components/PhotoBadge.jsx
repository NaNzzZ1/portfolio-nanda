import { useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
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

const restingTilt = 6 * Math.PI / 180
const limit = (n, max) => Math.max(-max, Math.min(max, n))

export default function PhotoBadge() {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  const rig = useRef(null)
  const tether = useRef({})
  const pointer = useRef(null)
  const dragged = useRef(false)
  const frame = useRef(0)
  const pose = useRef({ x: 0, y: 0, tilt: restingTilt })

  function placeCard(x, y, tilt) {
    const { style } = rig.current
    const dx = tether.current.x - x
    const dy = tether.current.y + y
    pose.current = { x, y, tilt }
    style.transform = `translate3d(${x}px, ${y}px, 0)`
    style.setProperty('--card-angle', tilt + 'rad')
    style.setProperty('--strap-length', Math.hypot(dx, dy) + 'px')
    style.setProperty('--strap-angle', Math.atan2(dx, dy) + 'rad')
  }

  useLayoutEffect(() => {
    const stage = rig.current.parentElement
    const hero = stage.closest('.hero-canvas')
    function measure() {
      const box = stage.getBoundingClientRect()
      const drop = box.top + box.height * hookOffset - hero.getBoundingClientRect().top
      tether.current = { x: drop * Math.tan(restingAngle), y: drop, height: box.height }
      const { x, y, tilt } = pose.current
      placeCard(x, y, tilt)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    observer.observe(hero)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [])

  function grab(event) {
    if (event.button !== 0 || !event.isPrimary || pointer.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    cancelAnimationFrame(frame.current)
    const box = rig.current.getBoundingClientRect()
    pointer.current = {
      id: event.pointerId,
      start: pose.current,
      startX: event.pageX, startY: event.pageY,
      gripX: event.clientX - box.left - box.width / 2,
      gripY: event.clientY - box.top - box.height * hookOffset,
      time: event.timeStamp, speed: 0,
    }
    rig.current.dataset.moving = ''
    dragged.current = false
  }

  function move(event) {
    const p = pointer.current
    if (p?.id !== event.pointerId) return
    const dx = event.pageX - p.startX
    const dy = event.pageY - p.startY
    if (Math.hypot(dx, dy) > 4) dragged.current = true

    // Rotate around the grabbed point, then solve for the new clasp position.
    const reach = tether.current.height * .8
    const tilt = reduceMotion ? restingTilt : restingTilt -
      .62 * Math.tanh((p.start.x + dx) / reach) +
      (p.start.tilt - restingTilt + .62 * Math.tanh(p.start.x / reach)) *
      Math.exp(-Math.hypot(dx, dy) / (reach * .35))
    const angle = tilt - p.start.tilt
    const c = 1 - Math.cos(angle)
    const s = Math.sin(angle)
    const x = p.start.x + dx + c * p.gripX + s * p.gripY
    const y = p.start.y + dy + c * p.gripY - s * p.gripX
    const elapsed = Math.max(8, event.timeStamp - p.time)
    p.speed = .45 * p.speed + .55 * (x - pose.current.x) * 1000 / elapsed
    p.time = event.timeStamp
    placeCard(x, y, tilt)
  }

  function settle() {
    placeCard(0, 0, restingTilt)
    delete rig.current.dataset.moving
  }

  function swingBack(speed) {
    cancelAnimationFrame(frame.current)
    rig.current.dataset.moving = ''
    const anchor = tether.current
    const dx = anchor.x - pose.current.x
    const dy = anchor.y + pose.current.y
    const rest = Math.hypot(anchor.x, anchor.y)
    let length = Math.hypot(dx, dy)
    let angle = Math.atan2(dx, dy) - restingAngle
    let tilt = pose.current.tilt - restingTilt
    let omega = limit(-speed / Math.max(length, rest), 3.8)
    let stretchSpeed = 0
    let tiltSpeed = 0
    let last = performance.now()

    // Integrate a damped pendulum, elastic ribbon and a separate swivel.
    function tick(now) {
      let remaining = Math.max(0, Math.min(.064, (now - last) / 1000))
      last = now
      while (remaining > 0) {
        const dt = Math.min(remaining, 1 / 120)
        remaining -= dt
        stretchSpeed += ((rest - length) * 110 - 19 * stretchSpeed) * dt
        length += stretchSpeed * dt
        const gravity = 51 * rest / Math.max(rest, length)
        // Even when lifted above the anchor, return on the same side.
        omega -= (gravity * Math.sin(limit(angle, Math.PI / 2)) + 5 * omega) * dt
        angle += omega * dt
        tiltSpeed += ((.52 * Math.sin(angle) - tilt) * 125 - 12 * tiltSpeed) * dt
        tilt += tiltSpeed * dt
      }
      if (Math.abs(length - rest) < .1 && Math.abs(stretchSpeed) < 1 &&
          Math.abs(angle) < .001 && Math.abs(omega) < .008 &&
          Math.abs(tilt) < .001 && Math.abs(tiltSpeed) < .01) return settle()
      placeCard(anchor.x - length * Math.sin(restingAngle + angle),
        length * Math.cos(restingAngle + angle) - anchor.y, restingTilt + tilt)
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  function release(event) {
    const p = pointer.current
    if (p?.id !== event.pointerId) return
    pointer.current = null
    if (reduceMotion) return settle()
    swingBack(p.speed * Math.exp(-(event.timeStamp - p.time) / 65))
  }

  function swing(event) {
    if (reduceMotion || pointer.current || (dragged.current && event.detail > 0)) return
    swingBack(390)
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

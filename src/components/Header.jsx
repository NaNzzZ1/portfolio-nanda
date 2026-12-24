import { useEffect, useRef, useState } from 'react'
import { Globe2, Menu, Moon, Sun, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const sections = ['hero', 'about', 'skills', 'projects', 'experience', 'certificate', 'contact']

function useActiveSection() {
  const [active, setActive] = useState('hero')

  useEffect(() => {
    const elements = sections.map(id => document.getElementById(id))
    const footer = document.querySelector('footer')
    const initialSection = elements.find(section => '#' + section.id === window.location.hash)
    let disposed = false
    if (initialSection) {
      // React may mount the target after the browser tries to follow a shared link.
      document.fonts.ready.then(() => {
        if (!disposed && window.location.hash === '#' + initialSection.id) {
          initialSection.scrollIntoView({ behavior: 'instant' })
        }
      })
    }
    let observer
    let marker
    function updateCurrent() {
      const section = elements.find(el => el.getBoundingClientRect().bottom > marker)
      if (footer.getBoundingClientRect().bottom > window.innerHeight + 1) {
        setActive(section?.id ?? 'contact')
        return
      }
      // On tall displays two anchors may resolve to the same scroll position.
      const target = elements.find(el => '#' + el.id === window.location.hash)
      const headerHeight = document.querySelector('header').offsetHeight
      setActive(target && target.getBoundingClientRect().top >= headerHeight - 1
        ? target.id : 'contact')
    }
    function observe() {
      observer?.disconnect()
      marker = Math.min(145, Math.floor(window.innerHeight * 0.3))
      observer = new IntersectionObserver(updateCurrent, {
        rootMargin: `-${marker}px 0px 0px`, threshold: [0, 1],
      })
      elements.forEach(element => observer.observe(element))
      observer.observe(footer)
    }
    observe()
    window.addEventListener('resize', observe)
    window.addEventListener('hashchange', updateCurrent)
    return () => {
      disposed = true
      observer.disconnect()
      window.removeEventListener('resize', observe)
      window.removeEventListener('hashchange', updateCurrent)
    }
  }, [])

  return active
}

function ThemeToggle() {
  const { t } = useTranslation()
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const next = theme === 'dark' ? 'light' : 'dark'
  const Icon = theme === 'dark' ? Sun : Moon

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#101112' : '#f6f7f4'
    try {
      localStorage.setItem('nandana-theme', theme)
    } catch { /* The toggle still works when storage is blocked. */ }
  }, [theme])

  return (
    <button className="icon-button" type="button" aria-label={t('nav.' + next)}
      title={t('nav.' + next)} onClick={() => setTheme(next)}>
      <Icon size={20} aria-hidden="true" />
    </button>
  )
}

export default function Header() {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const active = useActiveSection()
  const menuButton = useRef(null)
  const header = useRef(null)
  const language = i18n.resolvedLanguage

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    if (!open) return
    function closeOutside(event) {
      if (!header.current.contains(event.target)) setOpen(false)
    }
    function closeMenu(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButton.current.focus()
      }
    }
    const desktop = window.matchMedia('(min-width: 960px)')
    function resize() { setOpen(false) }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    document.addEventListener('keydown', closeMenu)
    desktop.addEventListener('change', resize)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
      document.removeEventListener('keydown', closeMenu)
      desktop.removeEventListener('change', resize)
    }
  }, [open])

  return (
    <header ref={header} className="site-header">
      <div className="wrap header-inner">
        <a href="#hero" className="brand" onClick={() => setOpen(false)} aria-label={'nandana.dev · ' + t('nav.hero')}>
          <span className="mark" aria-hidden="true" />
          <span>nandana<span className="text-accent">.dev</span></span>
        </a>
        <div className="header-controls">
          <button className="language-button" type="button"
            aria-label={language.toUpperCase() + ' · ' + t('nav.language')} title={t('nav.language')}
            onClick={() => i18n.changeLanguage(language === 'en' ? 'id' : 'en')}>
            <Globe2 size={17} aria-hidden="true" />
            {language.toUpperCase()}
          </button>
          <span className="control-divider" aria-hidden="true" />
          <ThemeToggle />
          <button type="button" ref={menuButton} className="icon-button menu-button"
            aria-label={t(open ? 'nav.close' : 'nav.open')} aria-expanded={open}
            aria-controls="site-menu" onClick={() => setOpen(!open)}>
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
        <nav id="site-menu" data-open={open} aria-label={t('nav.title')}>
          {sections.map(id => (
            <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}
              onClick={() => setOpen(false)}>{t('nav.' + id)}</a>
          ))}
        </nav>
      </div>
    </header>
  )
}

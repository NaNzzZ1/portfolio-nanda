import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Maximize2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import './ProjectGallery.css'

export default function ProjectGallery({ project, screens }) {
  const { t } = useTranslation()
  const dialog = useRef(null)
  const [index, setIndex] = useState(0)
  const screen = project.screens[index]
  const step = offset => setIndex(current => (current + offset + screens.length) % screens.length)

  function onKeyDown(event) {
    if (event.key === 'ArrowLeft') step(-1)
    if (event.key === 'ArrowRight') step(1)
  }

  return (
    <>
      <button type="button" className="project-image gallery-cover" aria-haspopup="dialog"
        aria-label={t('projects.gallery.view') + ' ' + project.title}
        onClick={() => dialog.current.showModal()}>
        {screens.slice(0, 2).map(src => (
          <img key={src} src={src} loading="lazy" width="412" height="892" alt="" />
        ))}
        <span><Maximize2 size={15} aria-hidden="true" />{t('projects.gallery.view')}</span>
      </button>
      <dialog className="design-gallery" aria-label={project.title} ref={dialog}
        onKeyDown={onKeyDown} onClose={() => setIndex(0)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current.close() }}>
        <div className="gallery-content">
          <button type="button" className="icon-button gallery-close"
            aria-label={t('projects.gallery.close')} onClick={() => dialog.current.close()}>
            <X size={21} aria-hidden="true" />
          </button>
          <img className="gallery-screen" key={screens[index]} src={screens[index]}
            width="412" height="892" alt={screen.alt} loading="lazy" />
          <div className="gallery-caption">
            <p className="gallery-count">{project.title} · {index + 1} / {screens.length}</p>
            <div aria-live="polite" aria-atomic="true">
              <h4>{screen.title}</h4>
              <p className="prose">{screen.description}</p>
            </div>
            <div className="gallery-controls">
              <button type="button" className="icon-button" aria-label={t('projects.gallery.previous')}
                onClick={() => step(-1)}><ArrowLeft size={20} aria-hidden="true" /></button>
              <button type="button" className="icon-button" aria-label={t('projects.gallery.next')}
                onClick={() => step(1)}><ArrowRight size={20} aria-hidden="true" /></button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}

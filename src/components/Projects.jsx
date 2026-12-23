import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import tb from '../assets/projects/tb-detection.webp'
import planit from '../assets/projects/planit.webp'
import toxicity from '../assets/projects/toxicity.webp'

const projects = [
  { id: 'tb', year: 2025, image: tb, tools: ['CNN', 'ResNet50', 'EfficientNetB0', 'Grad-CAM'] },
  { id: 'planit', year: 2026, image: planit, tools: ['Figma', 'Mobile UI', 'Design System'] },
  { id: 'toxicity', year: 2026, image: toxicity, tools: ['NLP', 'LLM', 'Contextual Augmentation'] },
]

export default function Projects() {
  const { t } = useTranslation()
  const [selection, setSelection] = useState({ id: projects[0].id, expanded: true })

  return (
    <section className="wrap section" id="projects" aria-labelledby="projects-title">
      <h2 id="projects-title">{t('projects.title')}</h2>
      <div className="project-showcase">
        {projects.map(({ id, image, tools, year }) => {
          const selected = selection.id === id
          const open = selected && selection.expanded
          const project = t('projects.' + id, { returnObjects: true })
          return (
            <article className="project" key={id} data-open={open}>
              <h3>
                <button id={id + '-button'} type="button" aria-expanded={open}
                  aria-controls={id + '-details'}
                  onClick={() => setSelection({ id, expanded: !open })}>
                  <span>{project.title}</span>
                  <time dateTime={String(year)}>{year}</time>
                  {open ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}
                </button>
              </h3>
              <img className="project-image" alt={project.alt} hidden={!selected}
                width="1152" height="768" src={image} loading="lazy" decoding="async" />
              <div id={id + '-details'} aria-labelledby={id + '-button'} role="region" hidden={!open}>
                <p className="project-role">{project.role}</p>
                <p className="prose">{project.text}</p>
                <ul className="tools">{tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

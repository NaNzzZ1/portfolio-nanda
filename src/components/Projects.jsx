import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import ProjectGallery from './ProjectGallery'
import TbResults, { TbSummary } from './TbResults'
import pantry from '../assets/projects/masakada-pantry.jpg'
import preferences from '../assets/projects/masakada-preferences.jpg'
import staples from '../assets/projects/masakada-staples.jpg'
import tb from '../assets/projects/tb-detection.webp'
import planit from '../assets/projects/planit.webp'
import toxicity from '../assets/projects/toxicity.webp'

const projects = [
  { id: 'masakada', year: 2026, screens: [pantry, preferences, staples], tools: ['Figma', 'User Flow', 'Mobile UI'] },
  { id: 'tb', year: 2025, updated: 2026, image: tb, tools: ['Python', 'PyTorch', 'ResNet50', 'OpenCV'] },
  { id: 'planit', year: 2026, image: planit, tools: ['Figma', 'Mobile UI', 'Design System'] },
  { id: 'toxicity', year: 2026, image: toxicity, tools: ['NLP', 'LLM', 'Contextual Augmentation'] },
]

export default function Projects() {
  const { t } = useTranslation()
  const [selection, setSelection] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('project')
    const initial = projects.find(project => project.id === requested) ?? projects[0]
    return { id: initial.id, expanded: true }
  })

  return (
    <section className="wrap section" id="projects" aria-labelledby="projects-title">
      <h2 id="projects-title">{t('projects.title')}</h2>
      <div className="project-showcase">
        {projects.map(({ id, image, screens, tools, year, updated }) => {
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
                  <time dateTime={String(updated ?? year)}>{updated ? `${year}–${updated}` : year}</time>
                  {open ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}
                </button>
              </h3>
              {screens ? (
                selected && <ProjectGallery project={project} screens={screens} />
              ) : (
                <div className="project-image project-photo" hidden={!selected}>
                  <img alt={project.alt} width="1152" height="768" src={image}
                    loading="lazy" decoding="async" />
                </div>
              )}
              <div id={id + '-details'} aria-labelledby={id + '-button'} role="region" hidden={!open}>
                <p className="project-role">{project.role}</p>
                {id === 'tb' ? <TbSummary /> : <p className="prose">{project.text}</p>}
                <ul className="tools">{tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
                {id === 'tb' && <TbResults />}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

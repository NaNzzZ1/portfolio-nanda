import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ArrowUp, ArrowUpRight, BrainCircuit, ChartNoAxesColumn, Check, CodeXml,
  Copy, Database, Download, GraduationCap, Linkedin, MapPin, Maximize2, PenTool, X,
} from 'lucide-react'
import Github from '@icons-pack/react-simple-icons/icons/SiGithub'
import Whatsapp from '@icons-pack/react-simple-icons/icons/SiWhatsapp'
import Python from '@icons-pack/react-simple-icons/icons/SiPython'
import Java from '@icons-pack/react-simple-icons/icons/SiOpenjdk'
import Cplusplus from '@icons-pack/react-simple-icons/icons/SiCplusplus'
import Pytorch from '@icons-pack/react-simple-icons/icons/SiPytorch'
import Tensorflow from '@icons-pack/react-simple-icons/icons/SiTensorflow'
import Mysql from '@icons-pack/react-simple-icons/icons/SiMysql'
import Git from '@icons-pack/react-simple-icons/icons/SiGit'
import Figma from '@icons-pack/react-simple-icons/icons/SiFigma'
import Header from './components/Header'
import PhotoBadge from './components/PhotoBadge'
import Projects from './components/Projects'
import cv from './assets/Nandana_Fawaz_AlAziz_CV.pdf?url'
import certificate from './assets/testgrid-software-testing-level-1.jpg'

const github = 'https://github.com/NaNzzZ1'
const linkedin = 'https://www.linkedin.com/in/nandana-fawaz-al-aziz-23b1b3326/'
const email = 'nandafawaz07@gmail.com'
const technologies = [
  [Python, 'Python'], [Java, 'Java'], [Cplusplus, 'C++'], [Pytorch, 'PyTorch'],
  [Tensorflow, 'TensorFlow'], [Mysql, 'MySQL'], [Figma, 'Figma'], [Git, 'Git'],
]

function Hero() {
  const { t } = useTranslation()
  return (
    <section id="hero" aria-labelledby="name">
      <div className="hero-canvas">
        <div className="wrap hero-layout">
          <div className="intro">
            <p className="availability">{t('hero.availability')}</p>
            <h1 id="name">Nandana <br />Fawaz Al'Aziz<span className="text-accent">.</span></h1>
            <p className="role" lang="en">
              <CodeXml strokeWidth={2.15} aria-hidden="true" />
              Software Engineer
            </p>
            <p className="intro-copy">{t('hero.intro')}</p>
            <div className="actions">
              <a className="button primary" href={cv} download="Nandana_Fawaz_AlAziz_CV.pdf">
                <Download size={19} aria-hidden="true" /> {t('hero.download')}
              </a>
              <a className="button secondary" href={github} target="_blank" rel="noopener noreferrer">
                <Github size={20} aria-hidden="true" /> GitHub
                <ArrowUpRight size={17} className="external" aria-hidden="true" />
              </a>
            </div>
          </div>
          <PhotoBadge />
        </div>
      </div>
      <div className="technology-strip">
        <ul className="wrap technologies" aria-label={t('hero.tools')}>
          {technologies.map(([Icon, name]) => (
            <li key={name}>
              <Icon size={27} aria-hidden="true" />{name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function About() {
  const { t } = useTranslation()
  return (
    <section id="about" aria-labelledby="about-title" className="wrap section about-grid">
      <div>
        <h2 id="about-title">{t('about.title')}</h2>
        <p className="lead">{t('about.intro')}</p>
        <p className="prose">{t('about.body')}</p>
        <p className="location"><MapPin size={17} aria-hidden="true" /> {t('about.location')}</p>
      </div>
      <div className="education">
        <h3><GraduationCap aria-hidden="true" />{t('about.education')}</h3>
        <dl>
          <div>
            <dt>BINUS University</dt>
            <dd>Computer Science <span>·</span> {t('about.graduation')}</dd>
          </div>
          <div>
            <dt>SMAN 12 Tangerang Selatan</dt>
            <dd>{t('about.highSchool')}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

function Skills() {
  const { t } = useTranslation()
  const skills = [
    ['code', CodeXml, 'Python, Java, C, C++'],
    ['ai', BrainCircuit, [t('skills.classification'), 'CNN', 'PyTorch', 'TensorFlow', 'ResNet50'].join(', ')],
    ['data', ChartNoAxesColumn, [t('skills.cleaning'), 'EDA', 'confusion matrix', t('skills.stats')].join(', ')],
    ['database', Database, [t('skills.design'), 'ERD', 'SQL', 'MySQL', t('skills.normalization')].join(', ')],
    ['tools', PenTool, 'Figma, Git, Android Studio, VS Code, Eclipse'],
  ]
  return (
    <section id="skills" aria-labelledby="skills-title" className="wrap section split-section">
      <h2 id="skills-title">{t('skills.title')}</h2>
      <dl className="skill-list">
        {skills.map(([key, Icon, items]) => (
          <div key={key}>
            <dt><Icon size={20} aria-hidden="true" /> {t('skills.' + key)}</dt>
            <dd>{items}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Experience() {
  const { t } = useTranslation()
  return (
    <section id="experience" className="wrap section split-section" aria-labelledby="experience-title">
      <h2 id="experience-title">{t('experience.title')}</h2>
      <article className="experience-entry">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3>Program EESE</h3>
          <time dateTime="2024">2024</time>
        </div>
        <p className="volunteer-role">{t('experience.role')}</p>
        <p className="prose">{t('experience.text')}</p>
      </article>
    </section>
  )
}

function Certificate() {
  const { t } = useTranslation()
  const dialog = useRef(null)
  const course = 'Introduction to Software Testing - Level 1'
  return (
    <section id="certificate" className="wrap section split-section" aria-labelledby="certificate-title">
      <h2 id="certificate-title">{t('nav.certificate')}</h2>
      <article className="certificate-entry">
        <div>
          <p className="project-role">TestGrid University</p>
          <h3 lang="en">{course}</h3>
          <p className="prose"><time dateTime="2026-10-04">{t('certificate.date')}</time></p>
          <button type="button" className="button secondary" aria-haspopup="dialog"
            onClick={() => dialog.current.showModal()}>
            <Maximize2 size={16} aria-hidden="true" />{t('certificate.view')}
          </button>
        </div>
        <button type="button" className="certificate-preview" aria-label={t('certificate.view') + ' · ' + course}
          aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
          <img src={certificate} width="1200" height="1599" alt="" loading="lazy" />
        </button>
        <dialog className="certificate-dialog" ref={dialog} aria-label={course}
          onClick={event => { if (event.target === event.currentTarget) dialog.current.close() }}>
          <div>
            <img src={certificate} width="1200" height="1599" loading="lazy"
              alt={t('certificate.alt')} />
            <div className="certificate-controls">
              <a href={certificate} download="Nandana-TestGrid-Level-1.jpg">
                <Download size={17} aria-hidden="true" />{t('certificate.download')}
              </a>
              <button type="button" className="icon-button" aria-label={t('certificate.close')}
                onClick={() => dialog.current.close()}><X size={20} aria-hidden="true" /></button>
            </div>
          </div>
        </dialog>
      </article>
    </section>
  )
}

function EmailLink() {
  const { t } = useTranslation()
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), 3000)
    return () => clearTimeout(timer)
  }, [feedback])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setFeedback('copied')
    } catch {
      setFeedback('copyError')
    }
  }

  return (
    <div className="email-block">
      <div className="email-actions">
        <a href={'mailto:' + email}>{email}</a>
        <button type="button" aria-label={t('contact.copy')} title={t('contact.copy')}
          className="icon-button" onClick={copyEmail}>
          {feedback === 'copied' ? <Check aria-hidden="true" /> : <Copy size={19} aria-hidden="true" />}
        </button>
      </div>
      <span role="status">{feedback && t('contact.' + feedback)}</span>
    </div>
  )
}

function Contact() {
  const { t } = useTranslation()
  const links = [
    ['WhatsApp', Whatsapp, 'https://wa.me/6287789082198?text=' + encodeURIComponent(t('contact.whatsapp'))],
    ['LinkedIn', Linkedin, linkedin],
    ['GitHub', Github, github],
  ]
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap section">
        <h2 id="contact-title">{t('contact.title')}</h2>
        <p className="prose">{t('contact.body')}</p>
        <EmailLink />
        <div className="socials">
          {links.map(([name, Icon, href]) => (
            <a href={href} key={name} target="_blank" rel="noopener noreferrer">
              <Icon size={19} aria-hidden="true" />{name}
              <ArrowUpRight size={15} aria-hidden="true" className="external" />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const { t } = useTranslation()
  return (
    <>
      <a className="skip" href="#main">{t('nav.skip')}</a>
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Certificate />
        <Contact />
      </main>
      <footer>
        <div className="wrap footer-inner">
          <p>© {new Date().getFullYear()} Nandana Fawaz Al'Aziz</p>
          <a href="#hero">{t('nav.top')} <ArrowUp size={17} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  )
}

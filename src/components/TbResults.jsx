import { useState } from 'react'
import { ArrowUpRight, ChevronDown, Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import notebook from '../assets/projects/AiResnet50.ipynb?url'
import report from '../assets/projects/tb-results.json'

const original = report.results
const metrics = ['accuracy', 'f1', 'precision', 'recall', 'specificity', 'fn', 'fp']
const dataset = 'https://www.kaggle.com/datasets/tawsifurrahman/tuberculosis-tb-chest-xray-dataset'

function useStudy() {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'projects.tb' })
  const percent = new Intl.NumberFormat(i18n.resolvedLanguage, {
    style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2,
  })
  return { t, percent }
}

export function TbSummary() {
  const { t, percent } = useStudy()
  const before = original.Frozen.test
  const after = original['Fine-tuned'].test
  return (
    <p className="prose">
      {t('text', {
        images: report.sizes.test,
        errorsBefore: before.fn + before.fp,
        errorsAfter: after.fn + after.fp,
        f1Before: percent.format(before.f1),
        f1After: percent.format(after.f1),
      })}
    </p>
  )
}

export default function TbResults() {
  const { t, percent } = useStudy()
  const [expanded, setExpanded] = useState(false)
  const [compressed, setCompressed] = useState(false)
  const before = compressed ? report.jpeg_q85.Frozen : original.Frozen.test
  const after = compressed ? report.jpeg_q85['Fine-tuned'] : original['Fine-tuned'].test
  const value = (run, metric) => ['fn', 'fp'].includes(metric)
    ? run[metric] : percent.format(run[metric])

  return (
    <div className="tb-study">
      <div className="tb-actions">
        <button type="button" aria-expanded={expanded} aria-controls="tb-results"
          onClick={() => setExpanded(!expanded)}>
          {t(expanded ? 'close' : 'results')} <ChevronDown size={17} aria-hidden="true" />
        </button>
        <a href={notebook} download="AiResnet50.ipynb">
          <Download size={17} aria-hidden="true" /> {t('download')}
        </a>
      </div>
      <div className="tb-results" id="tb-results" hidden={!expanded}>
        <p className="prose">{t('validation')}</p>
        <div className="tb-toggle" role="group" aria-label={t('format')}>
          {[false, true].map(jpeg => (
            <button type="button" key={String(jpeg)} aria-pressed={compressed === jpeg}
              onClick={() => setCompressed(jpeg)}>
              {t(jpeg ? 'compressed' : 'original')}
            </button>
          ))}
        </div>
        <table>
          <caption aria-live="polite">
            {t('test', { images: report.sizes.test, format: t(compressed ? 'compressed' : 'original') })}
          </caption>
          <thead>
            <tr><th scope="col">{t('metric')}</th><th scope="col">{t('base')}</th><th scope="col">Fine-tuning</th></tr>
          </thead>
          <tbody>
            {metrics.map(key => (
              <tr key={key}>
                <th scope="row">{t(key)}</th>
                <td>{value(before, key)}</td>
                <td>{value(after, key)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="prose">{t('limitations', { accuracy: percent.format(report.control.accuracy) })}</p>
        <a href={dataset} target="_blank" rel="noopener noreferrer">
          TB Chest Radiography Database <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}


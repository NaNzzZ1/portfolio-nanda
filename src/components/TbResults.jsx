import { useState } from 'react'
import { ArrowUpRight, ChevronDown, Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import notebook from '../assets/projects/AiResnet50.ipynb?url'
import report from '../assets/projects/tb-results.json'

const original = report.results
const validation = report.cross_validation
const pooledBefore = validation.summary.Frozen.pooled
const pooledAfter = validation.summary['Fine-tuned'].pooled
const metrics = ['accuracy', 'f1', 'precision', 'recall', 'specificity', 'fn', 'fp']
const dataset = 'https://www.kaggle.com/datasets/tawsifurrahman/tuberculosis-tb-chest-xray-dataset'

function useStudy() {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'projects.tb' })
  const percent = new Intl.NumberFormat(i18n.resolvedLanguage, {
    style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2,
  })
  return { t, percent, language: i18n.resolvedLanguage }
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
        f1Before: percent.format(validation.summary.Frozen.mean_f1),
        f1After: percent.format(validation.summary['Fine-tuned'].mean_f1),
      })}
    </p>
  )
}

function TestRows({ compressed }) {
  const { t, percent } = useStudy()
  const before = compressed ? report.jpeg_q85.Frozen : original.Frozen.test
  const after = compressed ? report.jpeg_q85['Fine-tuned'] : original['Fine-tuned'].test
  const value = (run, metric) => ['fn', 'fp'].includes(metric)
    ? run[metric] : percent.format(run[metric])

  return metrics.map(key => (
    <tr key={key}>
      <th scope="row">{t(key)}</th>
      <td>{value(before, key)}</td>
      <td>{value(after, key)}</td>
    </tr>
  ))
}

function FoldRows() {
  const { t, percent } = useStudy()
  return (
    <>
      {validation.folds.map(row => (
        <tr key={row.fold}>
          <th scope="row">{t('fold', { number: row.fold })}</th>
          <td>{percent.format(row.Frozen.f1)}</td>
          <td>{percent.format(row['Fine-tuned'].f1)}</td>
        </tr>
      ))}
      <tr className="tb-mean">
        <th scope="row">{t('mean')}</th>
        <td>{percent.format(validation.summary.Frozen.mean_f1)}</td>
        <td>{percent.format(validation.summary['Fine-tuned'].mean_f1)}</td>
      </tr>
    </>
  )
}

export default function TbResults() {
  const { t, percent, language } = useStudy()
  const [expanded, setExpanded] = useState(false)
  const [mode, setMode] = useState('original')
  const showFolds = mode === 'folds'
  const caption = showFolds
    ? t('development', { images: validation.size.toLocaleString(language) })
    : t('test', { images: report.sizes.test, format: t(mode) })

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
        <div className="tb-toggle" role="group" aria-label={t('evaluation')}>
          {['original', 'compressed', 'folds'].map(option => (
            <button type="button" key={option} aria-pressed={mode === option}
              onClick={() => setMode(option)}>
              {t(option)}
            </button>
          ))}
        </div>
        <p className="prose">{t('explanation.' + mode)}</p>
        <table>
          <caption aria-live="polite">{caption}</caption>
          <thead>
            <tr>
              <th scope="col">{t(showFolds ? 'f1' : 'metric')}</th>
              <th scope="col">{t('base')}</th>
              <th scope="col">Fine-tuning</th>
            </tr>
          </thead>
          <tbody>
            {showFolds ? <FoldRows /> : <TestRows compressed={mode === 'compressed'} />}
          </tbody>
        </table>
        {showFolds && (
          <p className="prose tb-outcome">
            {t('foldOutcome', {
              before: pooledBefore.fp + pooledBefore.fn,
              after: pooledAfter.fp + pooledAfter.fn,
              missed: pooledAfter.fn,
              positive: pooledAfter.tp + pooledAfter.fn,
            })}
          </p>
        )}
        <p className="prose">{t('limitations', { accuracy: percent.format(report.control.accuracy) })}</p>
        <a href={dataset} target="_blank" rel="noopener noreferrer">
          TB Chest Radiography Database <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}


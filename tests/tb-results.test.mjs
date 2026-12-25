import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = name => JSON.parse(readFileSync(new URL('../src/assets/projects/' + name, import.meta.url), 'utf8'))
const report = read('tb-results.json')
const models = ['Frozen', 'Fine-tuned']
const counts = ['tn', 'fp', 'fn', 'tp']

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} differs from ${expected}`)
}

function checkMetrics(m, size) {
  const { tn, fp, fn, tp } = m
  for (const key of counts) assert.ok(Number.isInteger(m[key]) && m[key] >= 0)
  assert.equal(tn + fp + fn + tp, size)
  close(m.accuracy, (tn + tp) / size)
  close(m.f1, (2 * tp) / Math.max(1, 2 * tp + fp + fn))
  close(m.precision, tp / Math.max(1, tp + fp))
  close(m.recall, tp / (tp + fn))
  close(m.specificity, tn / (tn + fp))
  close(m.balanced, (m.recall + m.specificity) / 2)
}

test('Main, JPEG and source-only results use the same class totals', () => {
  const { test: size } = report.sizes
  const { tp, fn } = report.results.Frozen.test
  const runs = models.flatMap(k => [report.results[k].test, report.jpeg_q85[k]])
  for (const m of [...runs, report.control]) {
    checkMetrics(m, size)
    assert.equal(m.tp + m.fn, tp + fn)
  }
})

test('Fold sizes, pooled confusion counts and mean F1 agree', () => {
  const { folds, size, summary } = report.cross_validation
  assert.deepEqual(folds.map(row => row.fold), [1, 2, 3, 4, 5])
  assert.equal(size, report.sizes.train + report.sizes.validation)
  assert.equal(size, folds.reduce((n, row) => n + row.size, 0))
  for (const key of models) {
    for (const row of folds) checkMetrics(row[key], row.size)
    const combined = summary[key]
    checkMetrics(combined.pooled, size)
    for (const field of counts) {
      assert.equal(combined.pooled[field], folds.reduce((n, row) => n + row[key][field], 0))
    }
    const mean = folds.reduce((n, row) => n + row[key].f1, 0) / folds.length
    close(combined.mean_f1, mean)
    const variance = folds.reduce((sum, row) => sum + (row[key].f1 - mean) ** 2, 0) / (folds.length - 1)
    close(combined.sd_f1, Math.sqrt(variance))
  }
})

test('Published notebook contains matching executed test and validation outputs', () => {
  const code = read('AiResnet50.ipynb').cells.filter(cell => cell.cell_type === 'code')
  code.forEach((cell, i) => {
    assert.equal(cell.execution_count, i + 1)
    assert.ok(cell.outputs.every(output => output.output_type !== 'error'))
  })
  const stdout = id => code.find(cell => cell.id === id).outputs
    .filter(out => out.name === 'stdout').flatMap(out => out.text).join('')
  const holdout = stdout('07-test').split('NLM')[0].split('\n')
  const validation = stdout('08-cross-validation')
  for (const key of models) {
    const row = holdout.find(line => line.startsWith(key))
    const testMetrics = report.results[key].test
    assert.deepEqual(row.trim().split(/\s+/).slice(-4).map(Number), counts.map(field => testMetrics[field]))
    const mean = report.cross_validation.summary[key].mean_f1
    assert.ok(validation.includes(key.padEnd(12) + ' | mean F1 ' + (mean * 100).toFixed(2) + '%'))
  }
})


// Compare saved, public-safe coverage aggregates. Never load student-level data.
import { readFileSync, writeFileSync, realpathSync } from 'node:fs';
import { resolve, relative, isAbsolute, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const metricNames = ['monthlyUniqueVisitors', 'cumulativePageViews', 'returningStudents', 'studyEngagement', 'paidConversion'];

export function progressReport(current, previous = null, measurements = {}) {
  for (const key of Object.keys(measurements)) if (!metricNames.includes(key)) throw new Error('Only named aggregate metrics are accepted');
  const audience = Object.fromEntries(metricNames.map(name => {
    const metric = measurements[name];
    if (!metric) return [name, { status: 'unavailable', value: null, denominator: null }];
    const allowed = ['value', 'denominator', 'periodStart', 'periodEnd', 'source', 'method', 'coverage', 'limitation'];
    if (Object.keys(metric).some(k => !allowed.includes(k)) || !Number.isFinite(metric.value) || metric.value < 0 ||
        !metric.periodStart || !metric.periodEnd || !metric.source || !metric.method ||
        !metric.coverage || !metric.limitation || (metric.denominator !== null && (!Number.isFinite(metric.denominator) || metric.denominator < 0)))
      throw new Error('Each measurement needs its scope, method, coverage, limitation and denominator (or null)');
    return [name, { status: 'observed-aggregate', ...metric }];
  }));
  const subjects = current.subjects.map(s => {
    const prior = previous?.subjects.find(p => p.id === s.id);
    const changed = prior ? s.mappedLessonIds.filter(id => {
      const before = previous.lessons.find(l => l.id === id), after = current.lessons.find(l => l.id === id);
      return before?.contentSha256 && after?.contentSha256 && before.contentSha256 !== after.contentSha256;
    }) : null;
    return { id: s.id, mappedLessons: s.mappedLessons, coverage: s.coverage,
      addedLessonIds: prior ? s.mappedLessonIds.filter(id => !prior.mappedLessonIds.includes(id)) : null,
      removedLessonIds: prior ? prior.mappedLessonIds.filter(id => !s.mappedLessonIds.includes(id)) : null,
      changedLessonIds: changed, independentlyReviewedLessons: s.independentlyReviewedLessons };
  });
  return { version: 1, generatedAt: new Date().toISOString(), currentAsOf: current.generatedAt,
    previousAsOf: previous?.generatedAt ?? null, comparison: previous ? 'saved-snapshot-comparison' : 'baseline-no-comparable-prior-snapshot',
    subjects, audience, requiredSeparateReleaseEvidence: ['branch/head', 'PR', 'CI', 'preview', 'owner-release-decision', 'production-alias-and-sha'],
    limitations: ['Resource growth is not learning improvement or academic approval.',
      'Unique visitors cannot be summed over days or months to create a unique-student count.',
      'Page views are not students; self-ratings are not scored attempts; paid conversion remains inactive until separately authorised.'] };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const flags = process.argv.slice(2), arg = name => flags[flags.indexOf(name) + 1];
  if (!flags.includes('--current') || !flags.includes('--output')) throw new Error('Supply --current and an external --output');
  const load = name => JSON.parse(readFileSync(arg(name), 'utf8'));
  const output = resolve(arg('--output')), parent = realpathSync(dirname(output));
  const rel = relative(realpathSync(fileURLToPath(new URL('../', import.meta.url))), parent);
  if ((!rel.startsWith('../') && !isAbsolute(rel)) || !rel) throw new Error('Keep progress reports outside the checkout');
  const report = progressReport(load('--current'), flags.includes('--previous') ? load('--previous') : null, flags.includes('--metrics') ? load('--metrics') : {});
  writeFileSync(resolve(parent, output.split('/').pop()), JSON.stringify(report, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  console.log(JSON.stringify({ comparison: report.comparison, subjects: report.subjects.length, availableMetrics: Object.values(report.audience).filter(m => m.status === 'observed-aggregate').length }));
}

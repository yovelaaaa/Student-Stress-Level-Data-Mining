import React, { useState } from 'react'
import { ChartNoAxesColumn, Users, ListFilter, Sigma } from 'lucide-react'
import testCSV from '../../results/model_comparison.csv?raw'
import cvCSV from '../../results/cv_results.csv?raw'

const rows = (csv) =>
  csv
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(','))
const tests = rows(testCSV).sort((a, b) => b[4] - a[4])
const cv = rows(cvCSV)
const importance = [
  ['Screen time', 0.3625],
  ['Assignment load', 0.2986],
  ['Exam frequency', 0.2839],
  ['Family support', 0.2784],
  ['Anxiety level', 0.2601],
  ['Social media use', 0.2546],
  ['Sleep duration', 0.1729],
  ['Physical exercise', 0.101],
]

export default function Experiment() {
  const [validation, setValidation] = useState(false)
  return (
    <div className="study">
      <section className="card">
        <div className="heading">
          <h2>
            <ChartNoAxesColumn />
            Model comparison
          </h2>
          <div className="switch">
            {['Test set', 'Cross-validation'].map((label, i) => (
              <button
                key={label}
                aria-pressed={validation === !!i}
                onClick={() => setValidation(!!i)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <p>
          {validation
            ? 'Each model used the same five training folds. The table shows mean macro F1 before and after tuning.'
            : 'The linear SVM classified all 600 test rows correctly, including all 65 high-stress cases. XGBoost ranked second by macro F1.'}
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                {validation ? (
                  <>
                    <th>Baseline F1</th>
                    <th>Tuned F1</th>
                    <th>Fold SD</th>
                  </>
                ) : (
                  <>
                    <th>Macro F1</th>
                    <th>Accuracy</th>
                    <th>High recall</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {tests.map(([name, accuracy, , , f1, , recall]) => {
                const [base, tuned] = cv.filter((row) => row[0] === name)
                const metrics = validation
                  ? [base[2], tuned[2], tuned[3]]
                  : [f1, accuracy, recall]
                return (
                  <tr key={name}>
                    <th>{name}</th>
                    {metrics.map((n, i) => (
                      <td key={i}>
                        {i === Number(validation) && (
                          <span className="track">
                            <b style={{ width: n * 100 + '%' }} />
                          </span>
                        )}
                        {Number(n).toFixed(4)}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p>
          Macro F1 gives each stress level equal weight. High recall measures
          the share of high-stress cases the model caught. Gaussian Naive Bayes
          caught 62 of 65, five more than XGBoost.
        </p>
        <small>
          The table uses the notebook's saved results. On the same test set, the
          app's refitted Decision Tree scored 0.6900 and XGBoost scored 0.8970
          in macro F1.
        </small>
      </section>
      <div className="panels">
        <section className="card">
          <h2>
            <ListFilter />
            Which inputs mattered?
          </h2>
          <p>
            The notebook shuffled one input at a time on the test set. Each bar
            shows the average drop in SVM macro F1 over 30 shuffles.
          </p>
          {importance.map(([name, n]) => (
            <div className="rank" key={name}>
              {name}
              <span className="track">
                <b style={{ width: n * 250 + '%' }} />
              </span>
              {n.toFixed(4)}
            </div>
          ))}
        </section>
        <section className="card">
          <h2>
            <Users />
            Survey data
          </h2>
          <p>
            The experiment used 3,000 responses from university students in
            Bangladesh. A stratified split kept similar class proportions in the
            2,400 training rows and 600 test rows.
          </p>
          <div className="distribution">
            <i className="Low" />
            <i className="Medium" />
            <i className="High" />
          </div>
          {[
            ['Low', '1,243', '41.4%'],
            ['Medium', '1,431', '47.7%'],
            ['High', '326', '10.9%'],
          ].map(([label, n, p]) => (
            <div className="count" key={label}>
              <i className={label} />
              {label}
              <span>{n}</span>
              {p}
            </div>
          ))}
          <p>
            Only 10.9% of responses fell in the high group. The team tracked
            high recall separately because accuracy alone can hide missed cases.
          </p>
        </section>
      </div>
      <section className="card">
        <h2>
          <Sigma />
          Why the SVM scored 100%
        </h2>
        <p>
          The team removed the timestamp and stress score before training. Each
          fold standardized numeric inputs and encoded categories using its
          training rows. A grid search selected the linear SVM with C = 10 by
          macro F1.
        </p>
        <p>
          Linear regression recovered the survey score exactly. Add exam
          frequency, assignment load, social media hours, screen hours and
          anxiety. Subtract sleep hours and family support. Subtract two more
          points for exercise.
        </p>
        <p>
          Scores of 10 or less mean low stress, 11 to 20 mean medium, and 21 or
          more mean high. These cutoffs form straight boundaries that the SVM
          learned. The exact match suggests rule-generated labels. The
          experiment does not establish how well the model predicts stress in
          real students.
        </p>
        <details>
          <summary>How the predictor handles the other eight inputs</summary>
          <p>
            Shuffling each remaining input left the SVM's macro F1 unchanged.
            The app uses training medians for age (21), daily study hours (4),
            attendance (69%) and peer pressure (5). It uses the most common
            categories for gender (female), tuition (no), family income (medium)
            and university type (public). These choices can affect the other
            models.
          </p>
        </details>
      </section>
    </div>
  )
}

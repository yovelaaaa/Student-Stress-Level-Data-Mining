import React, { useRef } from 'react'
import {
  Activity,
  SlidersHorizontal,
  RotateCcw,
  CalendarDays,
  ClipboardList,
  Moon,
  Monitor,
  Smartphone,
  HeartHandshake,
  Brain,
  Dumbbell,
  ChevronDown,
  GitCompareArrows,
  X,
  Info,
  Check,
  Cpu,
} from 'lucide-react'
import { predict } from './predict'

const fields = [
  ['Screen_Time', 'Screen time', Monitor, 1, 11, 7, 'h/day'],
  ['Social_Media_Use', 'Social media use', Smartphone, 0, 7, 4, 'h/day'],
  ['Exam_Frequency', 'Exam frequency', CalendarDays, 1, 9, 5, '/ term'],
  ['Assignment_Load', 'Assignment load', ClipboardList, 1, 9, 6],
  ['Sleep_Hours', 'Sleep duration', Moon, 4, 9, 7, 'h/day'],
  ['Family_Support', 'Family support', HeartHandshake, 1, 9, 6],
  ['Anxiety_Level', 'Anxiety level', Brain, 1, 9, 5],
  ['Physical_Exercise', 'Physical exercise', Dumbbell, 0, 1, 'Yes'],
]
const initial = Object.fromEntries(
  fields.map(([key, , , , , value]) => [key, value]),
)
const names = {
  SVM: 'Support Vector Machine',
  'Naive Bayes': 'Gaussian Naive Bayes',
}
const modelName = (name) =>
  name === 'SVM' ? 'Support Vector Machine (SVM)' : names[name] || name

function Inputs({ profile, setProfile, model, level, example }) {
  return (
    <section className="card inputs">
      <div className="heading">
        <h2>
          <SlidersHorizontal />
          {example?.title || 'Student profile'}
        </h2>
        <button
          className="reset"
          onClick={() => setProfile({ ...initial, ...example?.changes })}
        >
          <RotateCcw />
          Reset
        </button>
      </div>
      <button
        className="mobile-result"
        onClick={() =>
          document
            .querySelector('.prediction')
            .scrollIntoView({ block: 'center' })
        }
      >
        <i className={level} />
        {level} stress · {model}
        <ChevronDown />
      </button>
      <div className="grid">
        {fields.map(([key, label, Icon, min, max, , unit]) => {
          const value = profile[key]
          const change = (v) => setProfile({ ...profile, [key]: v })
          const binary = key === 'Physical_Exercise'
          return (
            <div key={key} className="field">
              <div className="line">
                <label id={key + '-label'} htmlFor={binary ? undefined : key}>
                  <Icon />
                  {label}
                </label>
                {!binary && (
                  <output htmlFor={key}>
                    {value} {unit || '/ 9'}
                  </output>
                )}
              </div>
              {binary ? (
                <div
                  className="switch"
                  role="group"
                  aria-labelledby={key + '-label'}
                >
                  {['Yes', 'No'].map((v) => (
                    <button
                      key={v}
                      aria-pressed={value === v}
                      onClick={() => change(v)}
                    >
                      {value === v && <Check />}
                      {v}
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  <input
                    type="range"
                    id={key}
                    min={min}
                    max={max}
                    value={value}
                    aria-valuetext={value + ' ' + (unit || 'out of 9')}
                    style={{
                      '--fill': ((value - min) / (max - min)) * 100 + '%',
                    }}
                    onChange={(e) => change(+e.target.value)}
                  />
                  <div className="limits">
                    <span>
                      {min}
                      {!unit && ' · Low'}
                    </span>
                    <span>
                      {!unit && 'High · '}
                      {max}
                    </span>
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

const levels = ['Low', 'Medium', 'High']
function polar(degrees, r = 80) {
  const a = (degrees * Math.PI) / 180
  return [100 + r * Math.cos(a), 100 - r * Math.sin(a)]
}
function Gauge({ level }) {
  return (
    <div className="gauge">
      <svg
        viewBox="0 0 200 111"
        role="img"
        aria-label={'Predicted stress level is ' + level}
      >
        {levels.map((name, i) => (
          <path
            key={name}
            d={`M${polar(173 - i * 60)} A80 80 0 0 1 ${polar(127 - i * 60)}`}
            fill="none"
            stroke={['#46bf99', '#ffba4a', '#f57976'][i]}
            strokeWidth="17"
            strokeLinecap="round"
          />
        ))}
        {Array.from({ length: 31 }, (_, i) => {
          const [x, y] = polar(180 - i * 6, 65),
            [u, v] = polar(180 - i * 6, i % 5 ? 62 : 59)
          return <line key={i} x1={x} y1={y} x2={u} y2={v} stroke="#c0c3d2" />
        })}
        <path
          className="needle"
          style={{
            transform: 'rotate(' + (levels.indexOf(level) - 1) * 60 + 'deg)',
          }}
          d="M96 100 L99 46 Q100 42 101 46 L104 100Z"
        />
        <circle cx="100" cy="100" r="7" />
        <circle cx="100" cy="100" r="2.6" fill="white" />
      </svg>
      <div className="legend">
        {levels.map((name) => (
          <span key={name}>
            <i className={name} />
            {name}
          </span>
        ))}
      </div>
    </div>
  )
}

function Prediction({ results, model, setModel }) {
  const modal = useRef(null)
  return (
    <section className="card prediction">
      <div className="heading">
        <h2>
          <Activity />
          Prediction
        </h2>
        <span className="live">
          <i />
          Live
        </span>
      </div>
      <div className="result">
        <label htmlFor="model">Prediction model</label>
        <div className="select">
          <Cpu />
          <select
            id="model"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          >
            {Object.keys(results).map((name) => (
              <option key={name} value={name}>
                {modelName(name)}
              </option>
            ))}
          </select>
          <ChevronDown />
        </div>
        <Gauge level={results[model]} />
        <h3 aria-live="polite">{results[model]} stress</h3>
        <p>Predicted by {model}</p>
        <button className="compare" onClick={() => modal.current.showModal()}>
          <GitCompareArrows />
          Compare models
        </button>
      </div>
      <dialog
        ref={modal}
        aria-labelledby="compare-title"
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close()
        }}
      >
        <div className="modal">
          <div className="heading">
            <h2 id="compare-title">Model predictions</h2>
            <button aria-label="Close" onClick={() => modal.current.close()}>
              <X />
            </button>
          </div>
          <p>Choose a model to use with this student profile.</p>
          {Object.entries(results).map(([name, level]) => (
            <button
              className="choice"
              key={name}
              aria-pressed={name === model}
              onClick={() => {
                setModel(name)
                modal.current.close()
              }}
            >
              {modelName(name)}
              <span>
                <i className={level} />
                {level}
              </span>
            </button>
          ))}
        </div>
      </dialog>
    </section>
  )
}

export default function Predictor({
  values,
  setProfile,
  model,
  setModel,
  example,
}) {
  const profile = { ...initial, ...values }
  const results = predict(profile)
  return (
    <>
      <div className="panels">
        <Inputs
          {...{ profile, setProfile, model, example }}
          level={results[model]}
        />
        <Prediction results={results} {...{ model, setModel }} />
      </div>
      <p className="note">
        <Info />
        These predictions reflect a survey scoring rule. They cannot assess your
        health. <a href="#experiment">See how it works</a>
      </p>
    </>
  )
}

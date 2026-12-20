import React from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import study from './study.svg'

export const examples = [
  {
    id: 'weekend',
    title: 'A quiet weekend',
    summary: '9 hours of sleep, light workload',
    icon: 'sun',
    changes: {
      Sleep_Hours: 9,
      Assignment_Load: 2,
      Exam_Frequency: 2,
      Screen_Time: 4,
      Social_Media_Use: 2,
      Anxiety_Level: 2,
    },
  },
  {
    id: 'study-night',
    title: 'A late study night',
    summary: '5 hours of sleep, 9 hours on screen',
    icon: 'moon',
    changes: {
      Sleep_Hours: 5,
      Screen_Time: 9,
      Social_Media_Use: 3,
      Assignment_Load: 7,
    },
  },
  {
    id: 'exam-week',
    title: 'Exam week',
    summary: 'Frequent exams, heavy workload',
    icon: 'papers',
    changes: {
      Exam_Frequency: 9,
      Assignment_Load: 8,
      Anxiety_Level: 8,
      Sleep_Hours: 6,
      Physical_Exercise: 'No',
    },
  },
]

export function Sketch({ icon }) {
  return (
    <svg
      viewBox="0 0 72 72"
      className="sketch"
      stroke="#302b4b"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
      aria-hidden="true"
    >
      {icon === 'sun' ? (
        <>
          <g transform="rotate(-12 36 36)">
            {Array.from({ length: 10 }, (_, i) => (
              <path
                key={i}
                d="M36 5V12"
                transform={`rotate(${i * 36} 36 36)`}
              />
            ))}
            <circle cx="36" cy="36" r="18.5" fill="#ffcf60" />
            <path d="M30 32v3m12-3v3m-10 6q4 5 8 0" />
          </g>
        </>
      ) : icon === 'moon' ? (
        <>
          <path
            d="M38 11C5 11 3 58 35 61Q54 63 62 43C33 53 23 25 38 11Z"
            fill="#baa8ff"
          />
          <path
            d="M51 8Q52 19 61 20Q52 21 51 31Q50 21 41 20Q50 19 51 8Z"
            fill="#ffd668"
          />
          <path d="M23 39q3 4 6 0m3 7q3 3 6 0M59 31v6m-3-3h6" />
        </>
      ) : (
        <g transform="rotate(10 36 36)">
          <rect
            x="14"
            y="14"
            width="36"
            height="47"
            rx="5"
            fill="#ff967e"
            transform="rotate(-22 32 38)"
          />
          <rect x="21" y="10" width="36" height="48" rx="5" fill="#fffdf5" />
          <path d="M29 21h18M29 29h12M29 37h9M29 45h11" />
          <path fill="#ffc750" d="M40 49L42 39L58 19Q62 15 66 21L50 44Z" />
          <path d="M42 39l8 5M56 22l7 5" />
        </g>
      )}
    </svg>
  )
}

export default function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="welcome">
          <h1>
            What shapes
            <br />
            student{' '}
            <span>
              stress?
              <svg viewBox="0 0 240 20" aria-hidden="true">
                <path d="M4 16Q82 -3 235 11Q100 7 4 16Z" />
              </svg>
            </span>
          </h1>
          <p>
            Adjust sleep, screen time and six other factors to compare stress
            predictions across five models.
          </p>
          <div className="actions">
            <a className="primary" href="#predictor/new">
              Try the predictor <ArrowRight />
            </a>
            <a className="secondary" href="#experiment">
              View experiment <ArrowUpRight />
            </a>
          </div>
        </div>
        <img
          src={study}
          alt="A student wearing headphones studies beside a cat asleep on a stack of books."
          width="610"
          height="460"
        />
      </section>
      <section className="examples">
        <h2>Start with a sample profile</h2>
        <div className="profiles">
          {examples.map(({ id, title, summary, icon }) => (
            <a key={id} className={'profile ' + icon} href={'#predictor/' + id}>
              <Sketch icon={icon} />
              <div>
                <strong>{title}</strong>
                <span>{summary}</span>
              </div>
              <ArrowUpRight />
            </a>
          ))}
        </div>
      </section>
      <footer>
        <span>Based on 3,000 student survey responses.</span>{' '}
        <a href="#experiment">
          Explore the findings <ArrowRight />
        </a>
      </footer>
    </div>
  )
}

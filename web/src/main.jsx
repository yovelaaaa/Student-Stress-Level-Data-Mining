import React, { lazy, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, BookOpen, ArrowUpRight } from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/manrope/index.css'
import Experiment from './Experiment'
import Home, { Sketch, examples } from './Home'
import './style.css'
import './home.css'

const Predictor = lazy(() => import('./Predictor'))

function Header({ page, example }) {
  const experiment = page === 'experiment'
  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="logo" href="#home">
            <span>
              <Activity size={24} strokeWidth={2.5} />
            </span>
            StressLab
          </a>
          <nav>
            {[
              ['home', 'Home'],
              ['predictor', 'Predictor'],
              ['experiment', 'Experiment'],
            ].map(([id, label]) => (
              <a
                key={id}
                href={'#' + id}
                aria-current={page === id ? 'page' : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          <a
            className="source"
            href="https://github.com/yovelaaaa/Student-Stress-Level-Data-Mining/blob/HEAD/student_stress_kdd.ipynb"
            target="_blank"
            rel="noreferrer"
          >
            <BookOpen /> View notebook <ArrowUpRight />
          </a>
        </div>
      </header>
      {page !== 'home' && (
        <div className="intro wrap">
          <div className="margin-art">
            <Sketch icon={experiment ? 'papers' : example?.icon || 'sun'} />
          </div>
          <h1>
            {experiment ? 'Experiment results' : 'Student stress predictor'}
          </h1>
          <p>
            {experiment
              ? 'How five models classified stress in 3,000 student survey responses.'
              : 'Change any factor to see the prediction update.'}
          </p>
        </div>
      )}
    </>
  )
}

function readRoute() {
  const [key, id] = location.hash.slice(1).split('/')
  const page = ['predictor', 'experiment'].includes(key) ? key : 'home'
  const example =
    page === 'predictor' ? examples.find((item) => item.id === id) : undefined
  return { page, example, fresh: page === 'predictor' && id === 'new' }
}

function App() {
  const [page, setPage] = useState(() => readRoute().page)
  const [example, setExample] = useState(() => readRoute().example)
  const [values, setProfile] = useState(() => example?.changes || {})
  const [model, setModel] = useState('SVM')
  useEffect(() => {
    const navigate = () => {
      const route = readRoute()
      if (route.example || route.fresh) {
        setExample(route.example)
        setProfile(route.example?.changes || {})
        setModel('SVM')
      }
      setPage(route.page)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    document.title =
      'StressLab | ' +
      {
        home: 'Explore student stress',
        predictor: 'Student stress predictor',
        experiment: 'Experiment results',
      }[page]
  }, [page])
  return (
    <>
      <Header page={page} example={example} />
      <main className="wrap">
        {page === 'home' ? (
          <Home />
        ) : page === 'experiment' ? (
          <Experiment />
        ) : (
          <Suspense fallback={<p role="status">Loading the five models…</p>}>
            <Predictor {...{ values, setProfile, model, setModel, example }} />
          </Suspense>
        )}
      </main>
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)

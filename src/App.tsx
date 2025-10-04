import React from 'react'
import { QuizProvider, useQuiz } from './context/QuizContext'
import TopicSelect from './components/TopicSelect'
import QuizScreen from './components/QuizScreen'
import ResultScreen from './components/ResultScreen'

function InnerApp() {
  const { phase } = useQuiz()
  return (
    <div className="app">
      {phase === 'topic' && <TopicSelect />}
      {phase === 'quiz' && <QuizScreen />}
      {phase === 'result' && <ResultScreen />}
    </div>
  )
}

export default function App() {
  return (
    <QuizProvider>
      <InnerApp />
    </QuizProvider>
  )
}

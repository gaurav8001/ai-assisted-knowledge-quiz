import React from 'react'
import { useQuiz } from '../context/QuizContext'
import ProgressBar from './ProgressBar'
import QuestionCard from './QuestionCard'
import Loader from './Loader'
import ErrorMessage from './ErrorMessage'

export default function QuizScreen() {
  const { questions, currentIndex, answers, select, next, prev, finish, reset, loading, error } = useQuiz()
  const q = questions?.[currentIndex]
  const total = questions?.length ?? 0
  const pct = total > 0 ? Math.round(((currentIndex) / total) * 100) : 0

  return (
    <div className="vstack">
      <div className="card vstack">
        <div className="hstack quiz-header">
          <div className="hstack title-section">
            <h1>Quiz</h1>
            <button 
              className="ghost" 
              onClick={() => {
                if (window.confirm('Are you sure you want to reset the quiz? All progress will be lost.')) {
                  reset();
                }
              }}
            >
              Reset Quiz
            </button>
          </div>
          <div className="meta">Question {currentIndex + 1} / {total}</div>
        </div>
        <ProgressBar value={pct} />
        <ErrorMessage message={error} />
        {loading ? (
          <Loader />
        ) : (
          <QuestionCard q={q} selected={answers[currentIndex]} onSelect={select} />
        )}
        <div className="footer">
          <button className="ghost" onClick={prev} disabled={currentIndex === 0}>Previous</button>
          <div className="hstack quiz-actions">
            {currentIndex < total - 1 ? (
              <button className="primary" onClick={next} disabled={answers[currentIndex] === -1}>Next</button>
            ) : (
              <button className="primary" onClick={finish} disabled={answers[currentIndex] === -1}>Finish</button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

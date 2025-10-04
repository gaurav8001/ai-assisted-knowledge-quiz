import React, { ErrorInfo } from 'react'
import type { MCQ } from '../types'
import ErrorMessage from './ErrorMessage'

const chr = (i: number) => String.fromCharCode(65 + i)

interface Props {
  q: MCQ
  selected: number
  onSelect: (idx: number) => void
  reveal?: boolean
  disabled?: boolean
  loading?: boolean
  onRetry?: () => void
}

interface State {
  hasError: boolean
  error: Error | null
}

class QuestionErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Question render error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card error">
          <ErrorMessage
            message="Failed to display question"
            retry={() => this.setState({ hasError: false, error: null })}
          />
        </div>
      )
    }
    return this.props.children
  }
}

export default function QuestionCard({ q, selected, onSelect, reveal, disabled, loading, onRetry }: Props) {
  if (!q) {
    return (
      <div className="card error">
        <ErrorMessage
          message="Question data is missing"
          retry={onRetry}
        />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="card loading">
        <div className="loader" />
      </div>
    )
  }

  return (
    <QuestionErrorBoundary>
      <div className="card vstack">
        {q.difficulty && (
          <div className="meta small">
            Difficulty: <span className={`badge ${q.difficulty}`}>{q.difficulty}</span>
          </div>
        )}
        <h2>{q.id}. {q.question}</h2>
      <div className="vstack">
        {q?.options?.map((opt, idx) => {
          const isSelected = selected === idx
          const isCorrect = reveal && idx === q?.answerIndex
          const isWrong = reveal && isSelected && idx !== q?.answerIndex
          const classes = [
            'option',
            isSelected ? 'selected' : '',
            isCorrect ? 'correct' : '',
            isWrong ? 'incorrect' : '',
            disabled ? 'disabled' : ''
          ].join(' ').trim()
          return (
            <div 
              key={idx} 
              className={classes} 
              onClick={() => !disabled && onSelect(idx)} 
              role="button"
              aria-disabled={disabled ? 'true' : 'false'}
            >
              <strong>{chr(idx)}.</strong> {opt}
            </div>
          )
        })}
      </div>
      {reveal && q?.explanation && (
        <div className="meta explanation">
          <strong>Explanation:</strong> {q.explanation}
        </div>
      )}
    </div>
    </QuestionErrorBoundary>
  )
}

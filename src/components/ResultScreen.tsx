import React, { useMemo, useState } from 'react'
import { useQuiz } from '../context/QuizContext'
import QuestionCard from './QuestionCard'

export default function ResultScreen() {
  const { questions, answers, score, feedback, reset, topic } = useQuiz()
  const [reveal, setReveal] = useState(false)
  const total = questions.length
  const percent = Math.round((score / total) * 100)

  const stats = useMemo(() => {
    let correct = 0, wrong = 0, unanswered = 0;
    answers.forEach((ans, idx) => {
      if (ans === -1) unanswered++;
      else if (ans === questions[idx].answerIndex) correct++;
      else wrong++;
    });
    return { correct, wrong, unanswered };
  }, [questions, answers]);

  const performanceLabel = useMemo(() => {
    if (percent === 100) return "Perfect Score! 🏆";
    if (percent >= 80) return "Excellent! 🌟";
    if (percent >= 60) return "Good Work! 👍";
    return "Keep Learning! 💪";
  }, [percent]);

  return (
    <div className="vstack result-screen">
      <div className="card vstack">
        <div className="result-header">
          <h1>Quiz Complete!</h1>
        </div>
        
        <div className="score-display">
          <div className="score-badge">{performanceLabel}</div>
          <h2>{percent}%</h2>
          <div className="meta">
            Final Score: <strong>{score}</strong> out of {total}
          </div>
        </div>

        <div className="performance-summary">
          <div className="stat-card">
            <div className="value">{stats.correct}</div>
            <div className="label">Correct</div>
          </div>
          <div className="stat-card">
            <div className="value">{stats.wrong}</div>
            <div className="label">Incorrect</div>
          </div>
          <div className="stat-card">
            <div className="value">{Math.round((stats.correct / total) * 100)}%</div>
            <div className="label">Accuracy</div>
          </div>
        </div>

        <div className="feedback-card">
          <h3>AI Feedback</h3>
          {feedback ?? `Great attempt on the ${topic} quiz! Keep practicing to improve your score.`}
        </div>

        <div className="result-actions">
          <button 
            className="ghost" 
            onClick={() => setReveal(v => !v)}
          >
            {reveal ? 'Hide Solutions' : 'Review Answers'}
          </button>
          <button 
            className="primary hover-lift" 
            onClick={reset}
          >
            Try Another Topic
          </button>
        </div>
      </div>

      {reveal && (
        <div className="solutions-section">
          <div className="section-header">
            <h2>Detailed Review</h2>
            <p className="meta">Review your answers and learn from the explanations</p>
          </div>
          <div className="vstack">
            {questions.map((q, i) => (
              <div key={q.id} className="solution-card">
                <QuestionCard
                  q={q}
                  selected={answers[i]}
                  onSelect={() => {}}
                  reveal
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

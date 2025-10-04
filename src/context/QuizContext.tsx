import React, { createContext, useContext, useMemo, useState, useEffect } from 'react'
import type { MCQ } from '../types'
import { generateQuiz, generateFeedback } from '../services/aiService'
import { saveProgress, getProgress, clearProgress } from '../utils/storageUtils'

type Phase = 'topic' | 'quiz' | 'result'

interface QuizState {
  phase: Phase
  topic: string | null
  loading: boolean
  questions: MCQ[]
  currentIndex: number
  answers: number[] // -1 if not answered
  start: (topic: string) => Promise<void>
  select: (choice: number) => void
  next: () => void
  prev: () => void
  finish: () => void
  reset: () => void
  score: number
  feedback: string | null
  error: string | null
}

const QuizCtx = createContext<QuizState | null>(null)

export function QuizProvider({ children }: { children: React.ReactNode }) {
  // Initialize state from stored progress
  const savedProgress = getProgress()
  
  // Only restore if we have valid saved progress with questions
  const hasValidProgress = savedProgress && 
    savedProgress.questions && 
    savedProgress.questions.length > 0 &&
    savedProgress.currentQuestion < savedProgress.questions.length
  
  const [phase, setPhase] = useState<Phase>(hasValidProgress ? 'quiz' : 'topic')
  const [topic, setTopic] = useState<string | null>(savedProgress?.topic || null)
  const [loading, setLoading] = useState(false)
  const [questions, setQuestions] = useState<MCQ[]>(savedProgress?.questions || [])
  const [currentIndex, setCurrentIndex] = useState(savedProgress?.currentQuestion || 0)
  const [answers, setAnswers] = useState<number[]>(savedProgress?.answers || [])

  // Load questions if we have saved progress
  useEffect(() => {
    if (savedProgress?.topic && phase === 'quiz' && !questions.length) {
      start(savedProgress.topic)
    }
  }, [])
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Save progress whenever quiz state changes
  useEffect(() => {
    if (phase === 'quiz' && topic) {
      saveProgress({
        currentQuestion: currentIndex,
        answers,
        topic,
        questions,
        timestamp: Date.now()
      })
    }
  }, [phase, currentIndex, answers, topic, questions])

  const start = async (t: string) => {
    // If we're restoring from saved progress, don't reset the state
    if (savedProgress?.topic === t && savedProgress.questions.length > 0) {
      setTopic(t)
      setPhase('quiz')
      setQuestions(savedProgress.questions)
      setAnswers(savedProgress.answers)
      setCurrentIndex(savedProgress.currentQuestion)
      setError(null)
      return
    }

    setLoading(true)
    setTopic(t)
    setPhase('quiz')
    try {
      const payload = await generateQuiz(t)
      setQuestions(payload.questions)
      setAnswers(new Array(payload.questions.length).fill(-1))
      setCurrentIndex(0)
      setError(null)
    } catch (e) {
      console.error(e)
      setError('Could not fetch quiz from AI. Using sample questions.')
      // generateQuiz already falls back to mock; if it throws, keep error visible
    } finally {
      setLoading(false)
    }
  }

  const select = (choice: number) => {
    setAnswers(prev => {
      const copy = [...prev]
      copy[currentIndex] = choice
      return copy
    })
  }

  const next = () => setCurrentIndex(i => Math.min(i + 1, questions.length - 1))
  const prev = () => setCurrentIndex(i => Math.max(i - 1, 0))

  const score = useMemo(() => {
    return questions.reduce((acc, q, i) => acc + (answers[i] === q.answerIndex ? 1 : 0), 0)
  }, [answers, questions])

  const finish = async () => {
    clearProgress() // Clear progress when finishing quiz
    const msg = await generateFeedback(score, questions.length, topic ?? 'your topic')
    setFeedback(msg)
    setPhase('result')
  }

  const reset = () => {
    clearProgress() // Clear progress when resetting
    setPhase('topic')
    setTopic(null)
    setQuestions([])
    setAnswers([])
    setCurrentIndex(0)
    setFeedback(null)
  }

  const value: QuizState = {
    phase, topic, loading, questions, currentIndex, answers, start, select, next, prev, finish, reset, score, feedback, error
  }

  return <QuizCtx.Provider value={value}>{children}</QuizCtx.Provider>
}

export function useQuiz() {
  const v = useContext(QuizCtx)
  if (!v) throw new Error('useQuiz must be used inside QuizProvider')
  return v
}

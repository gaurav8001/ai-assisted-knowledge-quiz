import React, { useState } from 'react'
import { useQuiz } from '../context/QuizContext'

type CategoryType = 'Technology' | 'Health' | 'Business' | 'Science' | 'Arts & Culture';
type TopicsMap = Record<CategoryType, string[]>;

const TOPICS: TopicsMap = {
  'Technology': [
    'Web Development',
    'AI & Machine Learning',
    'Cybersecurity',
    'Cloud Computing',
    'Tech Trends'
  ],
  'Health': [
    'Mental Health',
    'Nutrition',
    'Fitness',
    'Medical Science',
    'Wellness'
  ],
  'Business': [
    'Finance Basics',
    'Marketing',
    'Entrepreneurship',
    'Management',
    'Economics'
  ],
  'Science': [
    'Physics',
    'Biology',
    'Chemistry',
    'Environmental Science',
    'Astronomy'
  ],
  'Arts & Culture': [
    'World History',
    'Literature',
    'Visual Arts',
    'Music Theory',
    'Film Studies'
  ]
}

const getCategoryIcon = (category: CategoryType): string => {
  const icons: Record<CategoryType, string> = {
    'Technology': '💻',
    'Health': '🏥',
    'Business': '💼',
    'Science': '🔬',
    'Arts & Culture': '🎨'
  }
  return icons[category]
}

const getDifficulty = (topic: string): number => {
  // Simulated difficulty levels (1-3) for topics
  const difficulties: Record<string, number> = {
    'Web Development': 2,
    'AI & Machine Learning': 3,
    'Cybersecurity': 3,
    'Cloud Computing': 2,
    'Tech Trends': 1,
    'Mental Health': 2,
    'Nutrition': 1,
    'Fitness': 1,
    'Medical Science': 3,
    'Wellness': 1,
    'Finance Basics': 2,
    'Marketing': 2,
    'Entrepreneurship': 2,
    'Management': 2,
    'Economics': 3
  }
  return difficulties[topic] || 2
}

export default function TopicSelect() {
  const [selectedTopic, setSelectedTopic] = useState<string>('')
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('Technology')
  const { start, loading } = useQuiz()

  return (
    <div className="welcome-screen">
      <div className="intro-section">
        <h1 className="welcome-title">AI-Assisted Knowledge Quiz</h1>
        <p className="welcome-subtitle">Challenge yourself with AI-powered questions!</p>
      </div>

      <div className="categories-grid">
        {(Object.entries(TOPICS) as [CategoryType, string[]][]).map(([category, topics]) => (
          <div 
            key={category} 
            className={`category-card ${selectedCategory === category ? 'selected' : ''}`}
            onClick={() => {
              setSelectedCategory(category)
              setSelectedTopic('')
            }}
          >
            <div className="category-icon">{getCategoryIcon(category)}</div>
            <h3>{category}</h3>
            <p className="meta">{topics.length} topics</p>
          </div>
        ))}
      </div>

      {selectedCategory && (
        <div className="topics-section fade-in">
          <h2>Select a Topic in {selectedCategory}</h2>
          <div className="topics-grid">
            {TOPICS[selectedCategory].map((topic: string) => (
              <div
                key={topic}
                className={`topic-card ${selectedTopic === topic ? 'selected' : ''}`}
                onClick={() => setSelectedTopic(topic)}
              >
                <h4>{topic}</h4>
                <div className="difficulty-indicator">
                  {Array(getDifficulty(topic)).fill('●').join(' ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="start-section">
        {selectedTopic ? (
          <button 
            className="start-button primary pulsing" 
            onClick={() => start(selectedTopic)} 
            disabled={loading || !selectedTopic}
          >
            {loading ? (
              <span className="loading-text">
                <div className="loader-small"></div>
                Preparing Your Quiz...
              </span>
            ) : (
              <span className="start-text">
                Start Quiz: {selectedTopic}
              </span>
            )}
          </button>
        ) : (
          <p className="selection-prompt">
            {selectedCategory ? 'Select a topic to begin' : 'Choose a category above'}
          </p>
        )}
      </div>
    </div>
  )
}

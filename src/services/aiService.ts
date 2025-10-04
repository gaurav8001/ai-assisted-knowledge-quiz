import { z } from 'zod'
import type { QuizPayload } from '../types'

const QuestionSchema = z.object({
  id: z.number(),
  question: z.string().min(5),
  options: z.array(z.string()).length(4),
  answerIndex: z.number().int().min(0).max(3),
  explanation: z.string().optional(),
  difficulty: z.enum(['easy','medium','hard']).optional()
})

const QuizSchema = z.object({
  questions: z.array(QuestionSchema).length(5)
})

const SYSTEM_PROMPT = `You are a quiz generator. Always output ONLY JSON with this TypeScript type:
type Payload = { questions: { id: number; question: string; options: [string,string,string,string]; answerIndex: 0|1|2|3; explanation?: string; difficulty?: 'easy'|'medium'|'hard'; }[] };
No markdown fences. No prose. Exactly 5 questions.`

function buildUserPrompt(topic: string) {
  return `Create 5 multiple-choice questions on: "${topic}". Keep wording clear and non-controversial.
Return ONLY valid minified JSON for Payload. Explanations <= 25 words.`
}

function extractJson(text: string): string | null {
  // Try direct parse first
  try { JSON.parse(text); return text } catch {}

  // Remove any common prefixes/suffixes that might interfere
  text = text.replace(/^[\s\S]*?({[\s\S]*})[\s\S]*$/, '$1')
                .replace(/```json\s*|```\s*$/g, '')

  try { JSON.parse(text); return text } catch {}

  // Extract the largest {...} block as last resort
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start !== -1 && end !== -1 && end > start) {
    const slice = text.slice(start, end + 1)
    try { JSON.parse(slice); return slice } catch {}
  }
  return null
}

async function callConfiguredAI(topic: string): Promise<QuizPayload | null> {
  const endpoint = import.meta.env.VITE_AI_ENDPOINT
  const key = import.meta.env.VITE_AI_KEY
  if (!endpoint || !key) return null

  const body = {
    model: 'json-model',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildUserPrompt(topic) }
    ],
    temperature: 0.7
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`
    },
    body: JSON.stringify(body)
  })

  const text = await res.text()
  const maybe = extractJson(text) ?? text // last attempt
  try {
    const parsed = JSON.parse(maybe)
    const validated = QuizSchema.parse(parsed)
    return validated
  } catch (e) {
    console.warn('AI output invalid, falling back. Raw:', text)
    return null
  }
}

function pick<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)]
}

// Generate dynamic questions based on topic
function generateDynamicQuestions(topic: string): Array<{ q: string; options: [string,string,string,string]; a: number; ex: string }> {
  // Basic templates for different question types
  const templates = [
    { q: 'What is the main focus of %s?', options: ['Research','Application','Theory','History'] },
    { q: 'Which best describes %s?', options: ['Process','Concept','Tool','Method'] },
    { q: 'What is most important in %s?', options: ['Planning','Execution','Analysis','Review'] },
    { q: 'How does %s impact daily life?', options: ['Directly','Indirectly','Minimally','Significantly'] },
    { q: 'What is a key principle of %s?', options: ['Innovation','Structure','Balance','Efficiency'] },
    { q: 'Which field is most related to %s?', options: ['Science','Technology','Business','Arts'] },
    { q: 'What is the future of %s?', options: ['Growth','Decline','Stability','Change'] }
  ];

  return templates.map(template => ({
    q: template.q.replace('%s', topic),
    options: template.options as [string, string, string, string],
    a: Math.floor(Math.random() * 4),
    ex: `Key aspect of ${topic.toLowerCase()}.`
  }));
}

function buildMock(topic: string): QuizPayload {
  const bank: Record<string, Array<{ q: string; options: [string,string,string,string]; a: number; ex: string }>> = {
    'Web Development': [
      { q: 'What does CSS stand for?', options: ['Computer Style System','Cascading Style Sheets','Creative Style Solution','Complete Style Syntax'], a: 1, ex: 'CSS defines how HTML elements are displayed.' },
      { q: 'Which JavaScript method adds an element to the end of an array?', options: ['unshift()','pop()','push()','shift()'], a: 2, ex: 'push() adds to the end of array.' },
      { q: 'What is the purpose of React useEffect?', options: ['State management','Side effects handling','Data storage','Error handling'], a: 1, ex: 'Handles side effects in components.' },
      { q: 'What is the box model in CSS?', options: ['Grid system','Flex layout','Margin-padding-border-content','Color scheme'], a: 2, ex: 'Describes element spacing.' },
      { q: 'What is Next.js primarily used for?', options: ['Backend only','Frontend only','Full-stack React apps','Database management'], a: 2, ex: 'Framework for React applications.' },
    ],
    'AI & Machine Learning': [
      { q: 'What is a neural network?', options: ['Database system','Computing model inspired by brain','File system','Programming language'], a: 1, ex: 'Mimics biological neural connections.' },
      { q: 'What type of learning needs labeled data?', options: ['Unsupervised','Reinforcement','Supervised','Transfer'], a: 2, ex: 'Supervised learning requires labels.' },
      { q: 'What is an epoch in ML?', options: ['Error type','Complete dataset pass','Single prediction','Model type'], a: 1, ex: 'One full training data pass.' },
      { q: 'What is gradient descent?', options: ['Optimization algorithm','Data structure','Neural layer','Loss function'], a: 0, ex: 'Minimizes error by adjusting weights.' },
      { q: 'What is tokenization in NLP?', options: ['Text to smaller units','Encryption','Data compression','File format'], a: 0, ex: 'Breaks text into processable units.' },
    ],
    'General Knowledge': [
      { q: 'Which planet is known as the Red Planet?', options: ['Venus','Jupiter','Mars','Saturn'], a: 2, ex: 'Mars appears reddish due to iron oxide.' },
      { q: 'Who painted the Mona Lisa?', options: ['Van Gogh','Da Vinci','Picasso','Michelangelo'], a: 1, ex: 'Leonardo da Vinci painted it c. 1503-1519.' },
      { q: 'What is the largest ocean?', options: ['Atlantic','Indian','Arctic','Pacific'], a: 3, ex: 'Pacific covers about 63 million sq miles.' },
      { q: 'What is the chemical symbol for gold?', options: ['Ag','Fe','Au','Cu'], a: 2, ex: 'Au comes from Latin "aurum".' },
      { q: 'Which country invented paper?', options: ['Japan','India','Egypt','China'], a: 3, ex: 'Invented in China around 105 CE.' },
    ],
    'Finance Basics': [
      { q: 'What is compound interest?', options: ['Interest on principal','Interest on interest+principal','Fixed interest','Simple interest'], a: 1, ex: 'Earns returns on previous interest.' },
      { q: 'What is a stock?', options: ['Company ownership share','Bank loan','Physical asset','Currency'], a: 0, ex: 'Represents partial company ownership.' },
      { q: 'What is diversification?', options: ['Single investment','Risk spreading','Market timing','Day trading'], a: 1, ex: 'Reduces risk through variety.' },
      { q: 'What is a bear market?', options: ['Rising prices','Falling prices','Stable prices','New market'], a: 1, ex: 'Extended period of price decline.' },
      { q: 'What is inflation?', options: ['Price increase','Price decrease','Stable prices','Market crash'], a: 0, ex: 'General rise in price levels.' },
    ],
    'Environmental Science': [
      { q: 'What causes the greenhouse effect?', options: ['Trapped heat gases','Ocean currents','Wind patterns','Solar flares'], a: 0, ex: 'Gases trap heat in atmosphere.' },
      { q: 'What is biodiversity?', options: ['Chemical process','Species variety','Weather pattern','Rock formation'], a: 1, ex: 'Variety of life in ecosystem.' },
      { q: 'What is renewable energy?', options: ['Coal power','Nuclear power','Solar power','Oil power'], a: 2, ex: 'Naturally replenished resource.' },
      { q: 'What is an ecosystem?', options: ['Living community','Single species','Weather system','Rock layer'], a: 0, ex: 'Community and environment interaction.' },
      { q: 'What causes acid rain?', options: ['Sun rays','Polluting emissions','Natural rain','Clean air'], a: 1, ex: 'Sulfur and nitrogen oxides react.' },
    ]
  }

  // Get questions for the topic or create dynamic ones
  let chosen = bank[topic];
  
  // If no predefined questions, generate dynamic ones based on topic
  if (!chosen) {
    chosen = generateDynamicQuestions(topic);
  }
  
  // Shuffle questions and take 5
  const shuffled = [...chosen].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, 5);
  
  return {
    questions: selected.map((item, idx) => ({
      id: idx + 1,
      question: item.q,
      options: item.options,
      answerIndex: item.a,
      explanation: item.ex,
      difficulty: (idx < 2 ? 'easy' : idx < 4 ? 'medium' : 'hard')
    }))
  }
}

export async function generateQuiz(topic: string): Promise<QuizPayload> {
  const maxRetries = 3
  const backoffMs = 500

  for (let i = 0; i < maxRetries; i++) {
    try {
      const ai = await callConfiguredAI(topic)
      if (ai) return ai
    } catch (error) {
      console.warn(`Attempt ${i + 1}/${maxRetries} failed:`, error)
      // Exponential backoff
      if (i < maxRetries - 1) {
        await new Promise(res => setTimeout(res, backoffMs * Math.pow(2, i)))
      }
    }
  }

  console.info('Falling back to mock generator')
  return buildMock(topic)
}

export async function generateFeedback(score: number, total: number, topic: string) : Promise<string> {
  const pct = Math.round((score / total) * 100)
  let tone = ''
  if (pct === 100) tone = 'Perfect! Stellar grasp—consider tackling harder questions next.'
  else if (pct >= 80) tone = "Great job! A bit more practice and you'll ace it."
  else if (pct >= 60) tone = 'Nice effort. Review the misses and try again.'
  else tone = 'Good start! Revisit the basics and retake when ready.'
  return `${tone} You scored ${score}/${total} (${pct}%) on ${topic}.`
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface MCQ {
  id: number;
  question: string;
  options: string[]; // length 4
  answerIndex: number; // 0..3
  explanation?: string;
  difficulty?: Difficulty;
}

export interface QuizPayload {
  questions: MCQ[]; // length 5
}

export type OperationType = 'addition' | 'subtraction' | 'multiplication';

export type SessionLength = 'short' | 'medium' | 'full';

export interface Question {
  id: number;
  num1: number;
  num2: number;
  operation: OperationType;
  correctAnswer: number;
  displayText: string;
}

export interface QuestionAttempt {
  questionId: number;
  userAnswer: number | null;
  isCorrect: boolean;
  attempts: number;
  timeSpent: number; // in seconds
  wasTimeout: boolean;
}

export interface SessionConfig {
  level: number; // 1-10
  sessionLength: SessionLength;
  totalQuestions: number;
  timePerQuestion: number; // in seconds
  maxAttempts: number;
}

export interface SessionResults {
  config: SessionConfig;
  questions: Question[];
  attempts: QuestionAttempt[];
  totalCorrect: number;
  totalMistakes: number;
  belowTimeoutCount: number;
  completedAt: Date;
}

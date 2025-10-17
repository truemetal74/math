import { create } from 'zustand';
import type { Question, QuestionAttempt, SessionConfig, SessionResults } from '../types';

interface SessionState {
  // Configuration
  config: SessionConfig | null;
  questions: Question[];
  currentQuestionIndex: number;

  // Current question state
  currentAttempts: number;
  currentTimeSpent: number;
  userAnswer: string;

  // Session tracking
  attempts: QuestionAttempt[];
  isSessionActive: boolean;
  isSessionComplete: boolean;
  results: SessionResults | null;

  // Actions
  startSession: (config: SessionConfig, questions: Question[]) => void;
  setUserAnswer: (answer: string) => void;
  submitAnswer: () => boolean; // Returns true if correct
  skipQuestion: () => void;
  nextQuestion: () => void;
  updateTimeSpent: (seconds: number) => void;
  completeSession: () => void;
  resetSession: () => void;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  // Initial state
  config: null,
  questions: [],
  currentQuestionIndex: 0,
  currentAttempts: 0,
  currentTimeSpent: 0,
  userAnswer: '',
  attempts: [],
  isSessionActive: false,
  isSessionComplete: false,
  results: null,

  startSession: (config, questions) => {
    set({
      config,
      questions,
      currentQuestionIndex: 0,
      currentAttempts: 0,
      currentTimeSpent: 0,
      userAnswer: '',
      attempts: [],
      isSessionActive: true,
      isSessionComplete: false,
      results: null,
    });
  },

  setUserAnswer: (answer) => {
    set({ userAnswer: answer });
  },

  submitAnswer: () => {
    const state = get();
    const currentQuestion = state.questions[state.currentQuestionIndex];
    const userAnswerNum = parseInt(state.userAnswer, 10);

    if (isNaN(userAnswerNum)) return false;

    const isCorrect = userAnswerNum === currentQuestion.correctAnswer;
    const newAttempts = state.currentAttempts + 1;

    set({ currentAttempts: newAttempts });

    if (isCorrect) {
      // Record successful attempt
      const attempt: QuestionAttempt = {
        questionId: currentQuestion.id,
        userAnswer: userAnswerNum,
        isCorrect: true,
        attempts: newAttempts,
        timeSpent: state.currentTimeSpent,
        wasTimeout: false,
      };

      set({
        attempts: [...state.attempts, attempt],
      });

      return true;
    }

    // Check if max attempts reached
    const maxAttempts = state.config?.maxAttempts || 0;
    if (maxAttempts > 0 && newAttempts >= maxAttempts) {
      // Record failed attempt
      const attempt: QuestionAttempt = {
        questionId: currentQuestion.id,
        userAnswer: userAnswerNum,
        isCorrect: false,
        attempts: newAttempts,
        timeSpent: state.currentTimeSpent,
        wasTimeout: false,
      };

      set({
        attempts: [...state.attempts, attempt],
      });
    }

    return false;
  },

  skipQuestion: () => {
    const state = get();
    const currentQuestion = state.questions[state.currentQuestionIndex];

    // Record as timeout/skipped
    const attempt: QuestionAttempt = {
      questionId: currentQuestion.id,
      userAnswer: null,
      isCorrect: false,
      attempts: state.currentAttempts || 0,
      timeSpent: state.currentTimeSpent,
      wasTimeout: true,
    };

    set({
      attempts: [...state.attempts, attempt],
    });
  },

  nextQuestion: () => {
    const state = get();
    const nextIndex = state.currentQuestionIndex + 1;

    if (nextIndex >= state.questions.length) {
      // Session complete
      get().completeSession();
    } else {
      set({
        currentQuestionIndex: nextIndex,
        currentAttempts: 0,
        currentTimeSpent: 0,
        userAnswer: '',
      });
    }
  },

  updateTimeSpent: (seconds) => {
    set({ currentTimeSpent: seconds });
  },

  completeSession: () => {
    const state = get();
    if (!state.config) return;

    const totalCorrect = state.attempts.filter((a) => a.isCorrect).length;
    const totalMistakes = state.attempts.filter((a) => !a.isCorrect).length;
    const belowTimeoutCount = state.attempts.filter(
      (a) => a.isCorrect && a.timeSpent < (state.config?.timePerQuestion || 0) * 0.7
    ).length;

    const results: SessionResults = {
      config: state.config,
      questions: state.questions,
      attempts: state.attempts,
      totalCorrect,
      totalMistakes,
      belowTimeoutCount,
      completedAt: new Date(),
    };

    set({
      isSessionActive: false,
      isSessionComplete: true,
      results,
    });
  },

  resetSession: () => {
    set({
      config: null,
      questions: [],
      currentQuestionIndex: 0,
      currentAttempts: 0,
      currentTimeSpent: 0,
      userAnswer: '',
      attempts: [],
      isSessionActive: false,
      isSessionComplete: false,
      results: null,
    });
  },
}));

import type { Question, OperationType } from '../types';

/**
 * Generate number ranges and available operations based on level
 */
export function getLevelConfig(level: number): {
  operations: OperationType[];
  num1Range: { min: number; max: number };
  num2Range: { min: number; max: number };
  timePerQuestion: number;
  maxAttempts: number;
} {
  // Level 1: Addition only with small numbers
  if (level === 1) {
    return {
      operations: ['addition'],
      num1Range: { min: 1, max: 9 },
      num2Range: { min: 1, max: 9 },
      timePerQuestion: 30,
      maxAttempts: 5,
    };
  }

  // Level 2: Addition and Subtraction
  if (level === 2) {
    return {
      operations: ['addition', 'subtraction'],
      num1Range: { min: 1, max: 20 },
      num2Range: { min: 1, max: 9 },
      timePerQuestion: 25,
      maxAttempts: 4,
    };
  }

  // Levels 3-7: Addition, Subtraction, and Multiplication
  if (level >= 3 && level <= 7) {
    return {
      operations: ['addition', 'subtraction', 'multiplication'],
      num1Range: { min: 2, max: 9 },
      num2Range: { min: 2, max: 9 },
      timePerQuestion: 20 - level,
      maxAttempts: 8 - level,
    };
  }

  // Levels 8-9: Addition, Subtraction, and harder Multiplication
  if (level === 8 || level === 9) {
    return {
      operations: ['addition', 'subtraction', 'multiplication'],
      num1Range: { min: 2, max: 12 },
      num2Range: { min: 2, max: 12 },
      timePerQuestion: 20 - level,
      maxAttempts: 8 - level,
    };
  }

  // Level 10: Addition and Subtraction with large numbers
  return {
    operations: ['addition', 'subtraction'],
    num1Range: { min: 1, max: 90 },
    num2Range: { min: 1, max: 90 },
    timePerQuestion: 10,
    maxAttempts: 0,
  };
}

/**
 * Generate a random number within a range (inclusive)
 */
function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Calculate the answer based on operation
 */
function calculateAnswer(num1: number, num2: number, operation: OperationType): number {
  switch (operation) {
    case 'addition':
      return num1 + num2;
    case 'subtraction':
      return num1 - num2;
    case 'multiplication':
      return num1 * num2;
  }
}

/**
 * Get operation symbol
 */
function getOperationSymbol(operation: OperationType): string {
  switch (operation) {
    case 'addition':
      return '+';
    case 'subtraction':
      return '−';
    case 'multiplication':
      return '×';
  }
}

/**
 * Generate a single question
 */
export function generateQuestion(id: number, level: number): Question {
  const config = getLevelConfig(level);

  // Randomly select an operation from available operations
  const operation = config.operations[randomInRange(0, config.operations.length - 1)];

  let num1 = randomInRange(config.num1Range.min, config.num1Range.max);
  let num2 = randomInRange(config.num2Range.min, config.num2Range.max);

  // For subtraction, ensure num1 >= num2 to avoid negative results
  if (operation === 'subtraction' && num1 < num2) {
    [num1, num2] = [num2, num1];
  }

  const correctAnswer = calculateAnswer(num1, num2, operation);
  const symbol = getOperationSymbol(operation);

  return {
    id,
    num1,
    num2,
    operation,
    correctAnswer,
    displayText: `${num1} ${symbol} ${num2}`,
  };
}

/**
 * Generate all questions for a session
 */
export function generateQuestions(count: number, level: number): Question[] {
  const questions: Question[] = [];
  for (let i = 0; i < count; i++) {
    questions.push(generateQuestion(i + 1, level));
  }
  return questions;
}

/**
 * Get number of questions based on session length
 */
export function getQuestionCount(sessionLength: 'short' | 'medium' | 'full'): number {
  switch (sessionLength) {
    case 'short':
      return 15;
    case 'medium':
      return 30;
    case 'full':
      return 50;
  }
}

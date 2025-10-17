import { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSessionStore } from '../store/sessionStore';
import { generateQuestions, getQuestionCount, getLevelConfig } from '../utils/questionGenerator';
import { Timer } from '../components/Timer';
import type { SessionConfig, SessionLength } from '../types';

export function PracticePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
  const [isTimedOut, setIsTimedOut] = useState(false);

  const {
    config,
    questions,
    currentQuestionIndex,
    currentAttempts,
    userAnswer,
    isSessionActive,
    isSessionComplete,
    startSession,
    setUserAnswer,
    submitAnswer,
    skipQuestion,
    nextQuestion,
    updateTimeSpent,
  } = useSessionStore();

  // Initialize session
  useEffect(() => {
    const state = location.state as { level: number; sessionLength: SessionLength } | null;
    if (!state) {
      navigate('/');
      return;
    }

    const { level, sessionLength } = state;
    const levelConfig = getLevelConfig(level);
    const questionCount = getQuestionCount(sessionLength);

    const sessionConfig: SessionConfig = {
      level,
      sessionLength,
      totalQuestions: questionCount,
      timePerQuestion: levelConfig.timePerQuestion,
      maxAttempts: levelConfig.maxAttempts,
    };

    const generatedQuestions = generateQuestions(questionCount, level);
    startSession(sessionConfig, generatedQuestions);
  }, [location.state, navigate, startSession]);

  // Redirect to results when session is complete
  useEffect(() => {
    if (isSessionComplete) {
      navigate('/results');
    }
  }, [isSessionComplete, navigate]);

  // Focus input on mount and when question changes
  useEffect(() => {
    inputRef.current?.focus();
    setShowCorrectAnswer(false);
    setIsTimedOut(false);
  }, [currentQuestionIndex]);

  if (!isSessionActive || !config || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-blue to-primary-purple flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / config.totalQuestions) * 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (showCorrectAnswer) {
      // Move to next question
      setUserAnswer('');
      nextQuestion();
      return;
    }

    const isCorrect = submitAnswer();

    if (isCorrect) {
      // Correct answer - move to next
      setUserAnswer('');
      nextQuestion();
    } else {
      // Wrong answer
      if (config.maxAttempts === 0 || currentAttempts >= config.maxAttempts) {
        // Show correct answer
        setShowCorrectAnswer(true);
      } else {
        // Clear and try again
        setUserAnswer('');
        inputRef.current?.focus();
      }
    }
  };

  const handleTimeout = () => {
    setIsTimedOut(true);
    skipQuestion();
    setShowCorrectAnswer(true);
  };

  const handleProceed = () => {
    setUserAnswer('');
    setShowCorrectAnswer(false);
    setIsTimedOut(false);
    nextQuestion();
  };

  const attemptsRemaining = config.maxAttempts - currentAttempts;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-blue to-primary-purple flex items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-white rounded-3xl shadow-2xl p-8 md:p-12">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-gray-600">
              Question {currentQuestionIndex + 1} of {config.totalQuestions}
            </span>
            <span className="text-sm font-semibold text-gray-600">
              Level {config.level}
            </span>
          </div>
          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-blue to-primary-purple transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Timer */}
        <div className="mb-8">
          <Timer
            maxTime={config.timePerQuestion}
            onTimeout={handleTimeout}
            onTick={updateTimeSpent}
            isActive={!showCorrectAnswer}
          />
        </div>

        {/* Question */}
        <div className="text-center mb-8">
          <div className="text-7xl md:text-8xl font-bold text-neutral-dark mb-8">
            {currentQuestion.displayText}
          </div>

          {!showCorrectAnswer && config.maxAttempts > 0 && (
            <div className="text-lg text-gray-600">
              {attemptsRemaining > 0 ? (
                <span>
                  Attempts remaining: <span className="font-bold text-primary-blue">{attemptsRemaining}</span>
                </span>
              ) : (
                <span className="text-primary-red font-bold">Last attempt!</span>
              )}
            </div>
          )}

          {showCorrectAnswer && (
            <div className="space-y-4">
              <div className="text-xl text-primary-red font-semibold">
                {isTimedOut ? "⏱️ Time's up!" : '❌ Incorrect!'}
              </div>
              <div className="text-3xl font-bold text-primary-green">
                Correct answer: {currentQuestion.correctAnswer}
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {!showCorrectAnswer ? (
            <>
              <input
                ref={inputRef}
                type="number"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                className="w-full text-5xl font-bold text-center border-4 border-primary-blue rounded-2xl py-6 focus:outline-none focus:ring-4 focus:ring-primary-blue/50"
                placeholder="?"
                disabled={showCorrectAnswer}
                autoComplete="off"
              />
              <button
                type="submit"
                className="w-full bg-primary-green text-white font-bold text-2xl py-5 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                disabled={!userAnswer.trim()}
              >
                Submit Answer
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleProceed}
              className="w-full bg-primary-blue text-white font-bold text-2xl py-5 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
            >
              Proceed →
            </button>
          )}
        </form>

        {/* Quit Button */}
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to quit? Your progress will be lost.')) {
              navigate('/');
            }
          }}
          className="mt-6 w-full text-gray-500 hover:text-gray-700 font-semibold py-2"
        >
          Quit Session
        </button>
      </div>
    </div>
  );
}

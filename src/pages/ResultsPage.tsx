import { useNavigate } from 'react-router-dom';
import { useSessionStore } from '../store/sessionStore';
import { useState } from 'react';

export function ResultsPage() {
  const navigate = useNavigate();
  const { results, resetSession } = useSessionStore();
  const [showQuestions, setShowQuestions] = useState(false);

  if (!results) {
    navigate('/');
    return null;
  }

  const { config, questions, attempts, totalCorrect, totalMistakes, belowTimeoutCount } = results;
  const totalQuestions = config.totalQuestions;
  const accuracy = Math.round((totalCorrect / totalQuestions) * 100);
  const speedScore = Math.round((belowTimeoutCount / totalCorrect) * 100) || 0;

  const getGrade = () => {
    if (accuracy >= 90) return { grade: 'A+', color: 'text-primary-green', emoji: '🌟' };
    if (accuracy >= 80) return { grade: 'A', color: 'text-primary-green', emoji: '✨' };
    if (accuracy >= 70) return { grade: 'B', color: 'text-primary-blue', emoji: '👍' };
    if (accuracy >= 60) return { grade: 'C', color: 'text-primary-yellow', emoji: '📚' };
    return { grade: 'D', color: 'text-primary-red', emoji: '💪' };
  };

  const gradeInfo = getGrade();

  const handleTryAgain = () => {
    resetSession();
    navigate('/', { state: { level: config.level, sessionLength: config.sessionLength } });
  };

  const handleHome = () => {
    resetSession();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-purple to-primary-blue flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl p-8 md:p-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="text-8xl mb-4">{gradeInfo.emoji}</div>
          <h1 className="text-5xl md:text-6xl font-bold font-display text-neutral-dark mb-4">
            Session Complete!
          </h1>
          <div className={`text-7xl font-bold ${gradeInfo.color} mb-2`}>
            {gradeInfo.grade}
          </div>
          <p className="text-xl text-gray-600">
            Level {config.level} • {config.sessionLength.charAt(0).toUpperCase() + config.sessionLength.slice(1)} Session
          </p>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Accuracy */}
          <div className="bg-gradient-to-br from-primary-green to-green-400 rounded-2xl p-6 text-white">
            <div className="text-5xl font-bold mb-2">{accuracy}%</div>
            <div className="text-lg opacity-90">Accuracy</div>
            <div className="mt-2 text-sm opacity-75">
              {totalCorrect} / {totalQuestions} correct
            </div>
          </div>

          {/* Mistakes */}
          <div className="bg-gradient-to-br from-primary-red to-red-400 rounded-2xl p-6 text-white">
            <div className="text-5xl font-bold mb-2">{totalMistakes}</div>
            <div className="text-lg opacity-90">Mistakes</div>
            <div className="mt-2 text-sm opacity-75">
              {totalQuestions - totalCorrect} questions
            </div>
          </div>

          {/* Speed */}
          <div className="bg-gradient-to-br from-primary-yellow to-yellow-400 rounded-2xl p-6 text-white">
            <div className="text-5xl font-bold mb-2">{belowTimeoutCount}</div>
            <div className="text-lg opacity-90">Quick Answers</div>
            <div className="mt-2 text-sm opacity-75">
              Answered in good time
            </div>
          </div>
        </div>

        {/* Performance Breakdown */}
        <div className="bg-neutral-light rounded-2xl p-6 mb-8">
          <h3 className="text-2xl font-bold text-neutral-dark mb-4">Performance Breakdown</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold">Correct Answers</span>
                <span className="text-primary-green font-bold">{totalCorrect}</span>
              </div>
              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-green"
                  style={{ width: `${accuracy}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold">Quick Responses ({`<70% of time`})</span>
                <span className="text-primary-yellow font-bold">{belowTimeoutCount}</span>
              </div>
              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-yellow"
                  style={{ width: `${speedScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Encouragement Message */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 mb-8">
          <h3 className="font-bold text-lg text-neutral-dark mb-2">
            {accuracy >= 80 ? '🎉 Excellent Work!' : accuracy >= 60 ? '👏 Good Job!' : '💪 Keep Practicing!'}
          </h3>
          <p className="text-gray-700">
            {accuracy >= 90 && "Outstanding performance! You've mastered this level!"}
            {accuracy >= 70 && accuracy < 90 && "Great job! Keep practicing to reach perfect scores!"}
            {accuracy >= 50 && accuracy < 70 && "Good effort! Try again to improve your score!"}
            {accuracy < 50 && "Don't give up! Practice makes perfect. Try again!"}
          </p>
        </div>

        {/* Review Questions Button */}
        <div className="mb-8">
          <button
            onClick={() => setShowQuestions(!showQuestions)}
            className="w-full bg-gradient-to-r from-primary-purple to-primary-blue text-white font-bold text-lg py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
          >
            {showQuestions ? '▲ Hide Questions' : '▼ Review All Questions'}
          </button>
        </div>

        {/* Questions Review Section */}
        {showQuestions && (
          <div className="bg-neutral-light rounded-2xl p-6 mb-8 max-h-96 overflow-y-auto">
            <h3 className="text-2xl font-bold text-neutral-dark mb-4 sticky top-0 bg-neutral-light pb-2">
              Question Review
            </h3>
            <div className="space-y-3">
              {questions.map((question, index) => {
                const attempt = attempts[index];
                const isCorrect = attempt?.isCorrect || false;
                const userAnswer = attempt?.userAnswer;
                const wasTimeout = attempt?.wasTimeout || false;

                return (
                  <div
                    key={question.id}
                    className={`p-4 rounded-xl border-2 ${
                      isCorrect
                        ? 'bg-green-50 border-green-300'
                        : 'bg-red-50 border-red-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-semibold text-gray-500">
                            Q{index + 1}
                          </span>
                          <span className="text-2xl font-bold text-neutral-dark">
                            {question.displayText} = ?
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Correct Answer: </span>
                            <span className="font-bold text-primary-green">
                              {question.correctAnswer}
                            </span>
                          </div>
                          {userAnswer !== null && (
                            <div>
                              <span className="text-gray-600">Your Answer: </span>
                              <span
                                className={`font-bold ${
                                  isCorrect ? 'text-primary-green' : 'text-primary-red'
                                }`}
                              >
                                {userAnswer}
                              </span>
                            </div>
                          )}
                          {wasTimeout && (
                            <span className="text-primary-red font-semibold">
                              ⏱️ Timeout
                            </span>
                          )}
                        </div>
                        {attempt && (
                          <div className="mt-2 text-xs text-gray-500">
                            Time: {attempt.timeSpent}s
                            {attempt.attempts > 1 && ` • Attempts: ${attempt.attempts}`}
                          </div>
                        )}
                      </div>
                      <div className="ml-4">
                        <span className="text-3xl">
                          {isCorrect ? '✅' : '❌'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={handleTryAgain}
            className="bg-gradient-to-r from-primary-blue to-primary-purple text-white font-bold text-xl py-5 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
          >
            Try Again 🔄
          </button>
          <button
            onClick={handleHome}
            className="bg-gradient-to-r from-primary-green to-green-400 text-white font-bold text-xl py-5 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
          >
            Back to Home 🏠
          </button>
        </div>
      </div>
    </div>
  );
}

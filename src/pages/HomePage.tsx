import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { SessionLength } from '../types';

export function HomePage() {
  const [level, setLevel] = useState(1);
  const [sessionLength, setSessionLength] = useState<SessionLength>('short');
  const navigate = useNavigate();

  const handleStart = () => {
    navigate('/practice', {
      state: { level, sessionLength },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-blue to-primary-purple flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl p-8 md:p-12">
        <div className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-bold font-display text-neutral-dark mb-4">
            Math Practice
          </h1>
          <p className="text-lg text-gray-600 font-body">
            Master your math skills with fun, interactive exercises!
          </p>
        </div>

        <div className="space-y-8">
          {/* Level Selection */}
          <div>
            <label className="block text-xl font-semibold text-neutral-dark mb-4">
              Choose Your Level (1-10)
            </label>
            <div className="grid grid-cols-5 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLevel(lvl)}
                  className={`
                    h-14 rounded-xl font-bold text-lg transition-all duration-200
                    ${
                      level === lvl
                        ? 'bg-primary-blue text-white shadow-lg scale-110'
                        : 'bg-neutral-light text-neutral-dark hover:bg-gray-300'
                    }
                  `}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-gray-500">
              {level === 1 && 'Addition only (1-9)'}
              {level === 2 && 'Addition & Subtraction (1-20)'}
              {level >= 3 && level <= 7 && 'Addition, Subtraction & Multiplication (2-9)'}
              {(level === 8 || level === 9) && 'Addition, Subtraction & Multiplication (2-12)'}
              {level === 10 && 'Addition & Subtraction with large numbers (1-90)'}
            </p>
          </div>

          {/* Session Length */}
          <div>
            <label className="block text-xl font-semibold text-neutral-dark mb-4">
              Session Length
            </label>
            <div className="grid grid-cols-3 gap-4">
              {[
                { value: 'short' as const, label: 'Short', questions: 15 },
                { value: 'medium' as const, label: 'Medium', questions: 30 },
                { value: 'full' as const, label: 'Full', questions: 50 },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setSessionLength(option.value)}
                  className={`
                    p-4 rounded-xl font-semibold transition-all duration-200
                    ${
                      sessionLength === option.value
                        ? 'bg-primary-green text-white shadow-lg scale-105'
                        : 'bg-neutral-light text-neutral-dark hover:bg-gray-300'
                    }
                  `}
                >
                  <div className="text-lg">{option.label}</div>
                  <div className="text-sm opacity-80">{option.questions} questions</div>
                </button>
              ))}
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={handleStart}
            className="w-full bg-gradient-to-r from-primary-yellow to-primary-red text-white font-bold text-2xl py-5 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
          >
            Start Practice! 🚀
          </button>
        </div>

        {/* Info Box */}
        <div className="mt-8 p-4 bg-blue-50 rounded-xl border-2 border-blue-200">
          <h3 className="font-semibold text-neutral-dark mb-2">💡 How it works:</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• Answer questions as quickly as you can</li>
            <li>• Watch the timer change from green to red</li>
            <li>• Get multiple attempts on easier levels</li>
            <li>• See your results at the end!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

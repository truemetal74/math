import { useEffect, useState } from 'react';

interface TimerProps {
  maxTime: number; // in seconds
  onTimeout: () => void;
  onTick: (elapsed: number) => void;
  isActive: boolean;
}

export function Timer({ maxTime, onTimeout, onTick, isActive }: TimerProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isActive) {
      setElapsed(0);
      return;
    }

    const startTime = Date.now();
    const interval = setInterval(() => {
      const newElapsed = Math.floor((Date.now() - startTime) / 1000);
      setElapsed(newElapsed);
      onTick(newElapsed);

      if (newElapsed >= maxTime) {
        clearInterval(interval);
        onTimeout();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isActive, maxTime, onTimeout, onTick]);

  // Calculate color based on time remaining
  const percentage = (elapsed / maxTime) * 100;
  const getColor = () => {
    if (percentage < 50) return 'bg-primary-green';
    if (percentage < 75) return 'bg-primary-yellow';
    return 'bg-primary-red';
  };

  const timeRemaining = Math.max(0, maxTime - elapsed);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-semibold text-gray-600">Time:</span>
        <span className={`text-2xl font-bold ${getColor().replace('bg-', 'text-')}`}>
          {timeRemaining}s
        </span>
      </div>
      <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${getColor()}`}
          style={{ width: `${Math.min(100, percentage)}%` }}
        />
      </div>
    </div>
  );
}

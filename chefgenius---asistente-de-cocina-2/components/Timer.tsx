import React, { useEffect } from 'react';
import { Play, Pause, X, RotateCcw, Timer as TimerIcon } from 'lucide-react';
import { TimerState } from '../types';

interface TimerProps {
  timer: TimerState;
  setTimer: React.Dispatch<React.SetStateAction<TimerState>>;
}

export const Timer: React.FC<TimerProps> = ({ timer, setTimer }) => {
  useEffect(() => {
    let interval: any;
    if (timer.isActive && timer.timeLeft > 0) {
      interval = setInterval(() => {
        setTimer((prev) => ({ ...prev, timeLeft: prev.timeLeft - 1 }));
      }, 1000);
    } else if (timer.timeLeft === 0 && timer.isActive) {
      // Timer finished
      setTimer((prev) => ({ ...prev, isActive: false }));
      const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
      audio.play().catch(e => console.error("Audio play failed", e));
      alert("¡El tiempo ha terminado!");
    }
    return () => clearInterval(interval);
  }, [timer.isActive, timer.timeLeft, setTimer]);

  const toggleTimer = () => {
    setTimer((prev) => ({ ...prev, isActive: !prev.isActive }));
  };

  const resetTimer = () => {
    setTimer((prev) => ({ ...prev, isActive: false, timeLeft: prev.initialTime }));
  };

  const closeTimer = () => {
    setTimer((prev) => ({ ...prev, isActive: false, timeLeft: 0, initialTime: 0 }));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (timer.initialTime === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-slate-900 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-4 w-auto animate-fade-in-up border border-slate-700">
      <div className="bg-orange-500 p-2 rounded-full">
        <TimerIcon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{timer.label || 'Temporizador'}</p>
        <p className="text-2xl font-mono font-bold leading-none">{formatTime(timer.timeLeft)}</p>
      </div>
      
      <div className="flex items-center gap-2 ml-2">
        <button 
          onClick={toggleTimer}
          className="p-2 hover:bg-slate-700 rounded-full transition-colors"
        >
          {timer.isActive ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button 
          onClick={resetTimer}
          className="p-2 hover:bg-slate-700 rounded-full transition-colors"
        >
          <RotateCcw size={18} />
        </button>
        <button 
          onClick={closeTimer}
          className="p-2 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};
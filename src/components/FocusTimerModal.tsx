import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Clock,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { Task } from '../types';

interface FocusTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task | null;
  initialMinutes?: number;
  onCompleteTask: (taskId: string) => void;
}

export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({
  isOpen,
  onClose,
  task,
  initialMinutes = 25,
  onCompleteTask,
}) => {
  const [totalSeconds, setTotalSeconds] = useState(initialMinutes * 60);
  const [remainingSeconds, setRemainingSeconds] = useState(initialMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [hasFinished, setHasFinished] = useState(false);

  const intervalRef = useRef<number | null>(null);

  // Native Web Audio chime sound
  const playChime = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5

      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.8);
    } catch {
      // AudioContext unavailable or blocked by autoplay policy
    }
  };

  useEffect(() => {
    if (isOpen) {
      const sec = (initialMinutes || 25) * 60;
      setTotalSeconds(sec);
      setRemainingSeconds(sec);
      setIsRunning(false);
      setHasFinished(false);
    }
  }, [isOpen, initialMinutes, task]);

  useEffect(() => {
    if (isRunning && remainingSeconds > 0) {
      intervalRef.current = window.setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setIsRunning(false);
            setHasFinished(true);
            playChime();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, remainingSeconds]);

  if (!isOpen) return null;

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formattedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
  const formattedSeconds = seconds < 10 ? `0${seconds}` : `${seconds}`;

  const progressPercent =
    totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;

  const handleSetPreset = (min: number) => {
    const sec = min * 60;
    setTotalSeconds(sec);
    setRemainingSeconds(sec);
    setIsRunning(false);
    setHasFinished(false);
  };

  const handleAddMinutes = (min: number) => {
    const additionalSec = min * 60;
    setTotalSeconds((prev) => prev + additionalSec);
    setRemainingSeconds((prev) => prev + additionalSec);
  };

  const handleReset = () => {
    setIsRunning(false);
    setRemainingSeconds(totalSeconds);
    setHasFinished(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
              <Clock className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">
              Focus Study Session
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 text-center space-y-6">
          {/* Active Task Info */}
          <div>
            {task ? (
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                  {task.subject}
                </span>
                <h2 className="text-base font-bold text-slate-900 line-clamp-2 mt-1">
                  {task.title}
                </h2>
              </div>
            ) : (
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                  General Study
                </span>
                <h2 className="text-base font-bold text-slate-900 mt-1">
                  Deep Focus Interval
                </h2>
              </div>
            )}
          </div>

          {/* Large Countdown Display */}
          <div className="relative flex flex-col items-center justify-center py-4">
            <div className="text-6xl font-black tracking-tight text-slate-900 font-mono">
              {formattedMinutes}:{formattedSeconds}
            </div>

            {hasFinished && (
              <div className="mt-2 flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full animate-bounce">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Session Finished! Time for a rest break.</span>
              </div>
            )}

            {/* Progress bar */}
            <div className="mt-4 w-4/5 bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center justify-center gap-1.5">
            {[15, 25, 45, 60].map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => handleSetPreset(min)}
                className={`px-3 py-1 text-xs rounded-lg font-semibold border transition-colors ${
                  totalSeconds === min * 60
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {min}m
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleAddMinutes(5)}
              className="px-2.5 py-1 text-xs rounded-lg font-semibold bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100"
              title="Add 5 minutes"
            >
              +5m
            </button>
          </div>

          {/* Main Controls */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="p-3 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-colors"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsRunning(!isRunning)}
              className="px-8 py-3.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-2xl shadow-md shadow-indigo-200 transition-all flex items-center gap-2"
            >
              {isRunning ? (
                <>
                  <Pause className="w-5 h-5 fill-white" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-white stroke-none" />
                  <span>{remainingSeconds < totalSeconds ? 'Resume' : 'Start Focus'}</span>
                </>
              )}
            </button>
          </div>

          {/* Mark Task Complete Button if task exists */}
          {task && !task.completed && (
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  onCompleteTask(task.id);
                  onClose();
                }}
                className="w-full py-2.5 px-4 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Finished Task? Mark as Complete</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

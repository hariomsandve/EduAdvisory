import { ReactNode } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
  ChevronLeft,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { motion } from 'framer-motion';

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface GameIntroScreenProps {
  icon: ReactNode;
  iconBgClass: string;
  title: string;
  description: string;
  buttonClass: string;
  buttonLabel: string;
  onStart: () => void;
  children?: ReactNode;
}

/**
 * Matches the existing Mind Gym intro/ready screen (MathGame & PatternGame).
 */
export function GameIntroScreen({
  icon,
  iconBgClass,
  title,
  description,
  buttonClass,
  buttonLabel,
  onStart,
  children,
}: GameIntroScreenProps) {
  return (
    <div className="text-center space-y-6 w-full max-w-xl mx-auto">
      <div
        className={`w-24 h-24 ${iconBgClass} rounded-full flex items-center justify-center mx-auto`}
      >
        {icon}
      </div>
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
        <p className="text-gray-500">{description}</p>
      </div>
      {children}
      <button
        type="button"
        onClick={onStart}
        className={`px-12 py-4 ${buttonClass} text-white rounded-2xl font-bold text-xl shadow-lg transition-all cursor-pointer`}
      >
        {buttonLabel}
      </button>
    </div>
  );
}

interface GameResultScreenProps {
  title: string;
  subtitle?: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  xpEarned: number;
  accentBgClass: string;
  accentTextClass: string;
  buttonClass: string;
  extraStat?: { label: string; value: string };
  onRestart: () => void;
  onExit: () => void;
}

/**
 * Result screen styled with the exact Mind Gym palette, typography, and radii.
 */
export function GameResultScreen({
  title,
  subtitle,
  score,
  correctCount,
  totalQuestions,
  xpEarned,
  accentBgClass,
  accentTextClass,
  buttonClass,
  extraStat,
  onRestart,
  onExit,
}: GameResultScreenProps) {
  const accuracy =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-xl mx-auto text-center space-y-8"
    >
      <div
        className={`w-24 h-24 ${accentBgClass} ${accentTextClass} rounded-full flex items-center justify-center mx-auto`}
      >
        <Trophy size={48} />
      </div>

      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
        <p className="text-gray-500">
          {subtitle ??
            (accuracy >= 80
              ? 'Outstanding work! Keep that streak going.'
              : accuracy >= 50
              ? 'Solid effort! Review the explanations and try again.'
              : 'Good practice! Every round sharpens your skills.')}
        </p>
      </div>

      <div
        className={`grid ${
          extraStat ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'
        } gap-4`}
      >
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-3 sm:p-4">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
            Score
          </p>
          <p className="text-xl sm:text-2xl font-black text-gray-900">{score}</p>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-3 sm:p-4">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
            Accuracy
          </p>
          <p className="text-xl sm:text-2xl font-black text-indigo-600">{accuracy}%</p>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-3 sm:p-4">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
            XP Earned
          </p>
          <p className="text-xl sm:text-2xl font-black text-orange-500 flex items-center justify-center gap-1">
            <Flame size={18} fill="currentColor" />+{xpEarned}
          </p>
        </div>
        {extraStat && (
          <div className="bg-gray-50 border border-gray-100 rounded-2xl p-3 sm:p-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
              {extraStat.label}
            </p>
            <p className="text-xl sm:text-2xl font-black text-gray-900">
              {extraStat.value}
            </p>
          </div>
        )}
      </div>

      <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">
        {correctCount} of {totalQuestions} Correct
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
          type="button"
          onClick={onRestart}
          className={`w-full sm:w-auto px-8 py-4 ${buttonClass} text-white rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer`}
        >
          <RotateCcw size={18} />
          Play Again
        </button>
        <button
          type="button"
          onClick={onExit}
          className="w-full sm:w-auto px-8 py-4 bg-gray-50 hover:bg-gray-100 text-gray-900 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <ChevronLeft size={18} />
          Back to Gym
        </button>
      </div>
    </motion.div>
  );
}

interface ExplanationBannerProps {
  isCorrect: boolean;
  title?: string;
  explanation: string;
}

export function ExplanationBanner({
  isCorrect,
  title,
  explanation,
}: ExplanationBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-4 border text-left flex items-start gap-3 ${
        isCorrect
          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
          : 'bg-rose-50 border-rose-200 text-rose-900'
      }`}
    >
      {isCorrect ? (
        <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5" />
      ) : (
        <XCircle size={20} className="text-rose-600 shrink-0 mt-0.5" />
      )}
      <div className="space-y-1 text-sm">
        <p className="font-bold">
          {title ?? (isCorrect ? 'Correct!' : 'Not quite right')}
        </p>
        <p className="leading-relaxed opacity-90">{explanation}</p>
      </div>
    </motion.div>
  );
}

interface NextButtonProps {
  isLast: boolean;
  buttonClass: string;
  onClick: () => void;
}

export function NextQuestionButton({
  isLast,
  buttonClass,
  onClick,
}: NextButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full sm:w-auto px-8 py-3.5 ${buttonClass} text-white rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer`}
    >
      {isLast ? 'See Results' : 'Next Question'}
      <ArrowRight size={18} />
    </button>
  );
}

interface CodeSnippetBlockProps {
  lines: string[];
  language?: string;
  interactive?: boolean;
  selectedLine?: number | null;
  correctLine?: number | null;
  revealLine?: boolean;
  onSelectLine?: (lineNumber: number) => void;
}

/**
 * Clean monospace code viewer matching the Mind Gym rounded aesthetic.
 * Supports clickable lines when interactive=true (used by Debugging Detective).
 */
export function CodeSnippetBlock({
  lines,
  language,
  interactive = false,
  selectedLine = null,
  correctLine = null,
  revealLine = false,
  onSelectLine,
}: CodeSnippetBlockProps) {
  return (
    <div className="bg-gray-900 text-gray-100 rounded-2xl overflow-hidden border border-gray-800 text-left shadow-sm">
      {language && (
        <div className="flex items-center justify-between px-4 py-2 bg-gray-800/80 border-b border-gray-800">
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-300">
            {language}
          </span>
          {interactive && (
            <span className="text-[10px] font-bold uppercase tracking-widest text-rose-300">
              Click the buggy line
            </span>
          )}
        </div>
      )}
      <div className="py-3 font-mono text-xs sm:text-sm overflow-x-auto">
        {lines.map((line, idx) => {
          const lineNum = idx + 1;
          const isSelected = selectedLine === lineNum;
          const isCorrectLine = revealLine && correctLine === lineNum;
          const isWrongSelected =
            revealLine && isSelected && correctLine !== lineNum;

          let rowStyle = 'hover:bg-white/5';
          if (!revealLine && isSelected) {
            rowStyle = 'bg-rose-500/20 text-rose-100';
          } else if (isCorrectLine) {
            rowStyle = 'bg-emerald-500/20 text-emerald-100';
          } else if (isWrongSelected) {
            rowStyle = 'bg-rose-500/25 text-rose-100';
          }

          return interactive ? (
            <button
              key={lineNum}
              type="button"
              onClick={() => onSelectLine?.(lineNum)}
              disabled={revealLine}
              className={`w-full flex items-center gap-4 px-4 py-1.5 text-left transition-colors ${
                revealLine ? 'cursor-default' : 'cursor-pointer'
              } ${rowStyle}`}
            >
              <span className="w-6 text-right select-none text-gray-500 shrink-0">
                {lineNum}
              </span>
              <code className="whitespace-pre">{line}</code>
            </button>
          ) : (
            <div key={lineNum} className="flex items-center gap-4 px-4 py-1">
              <span className="w-6 text-right select-none text-gray-500 shrink-0">
                {lineNum}
              </span>
              <code className="whitespace-pre">{line}</code>
            </div>
          );
        })}
      </div>
    </div>
  );
}

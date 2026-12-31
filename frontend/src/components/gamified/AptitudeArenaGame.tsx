import { useState, useEffect, useRef } from 'react';
import { Timer, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { APTITUDE_QUESTIONS } from './questionBanks';
import { AptitudeCategory, AptitudeQuestion } from './types';
import {
  ExplanationBanner,
  GameIntroScreen,
  GameResultScreen,
  NextQuestionButton,
  shuffleArray,
} from './GameUI';

const QUESTIONS_PER_ROUND = 5;
const TOTAL_TIME_SECONDS = 90;
const POINTS_PER_CORRECT = 20;

const CATEGORIES: ('All' | AptitudeCategory)[] = [
  'All',
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Verbal Ability',
  'Number Series',
  'Percentage & Probability',
];

interface AptitudeArenaGameProps {
  onScoreChange: (score: number) => void;
  onEnd: (score: number, xpEarned: number) => void;
  onExit: () => void;
}

export default function AptitudeArenaGame({
  onScoreChange,
  onEnd,
  onExit,
}: AptitudeArenaGameProps) {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'result'>('intro');
  const [category, setCategory] = useState<'All' | AptitudeCategory>('All');
  const [questions, setQuestions] = useState<AptitudeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME_SECONDS);
  const [roundId, setRoundId] = useState(0);
  const rewardGrantedRef = useRef(false);
  const latestScoreRef = useRef(0);

  useEffect(() => {
    latestScoreRef.current = score;
  }, [score]);

  const finishRound = (finalScore: number, remainingTime: number) => {
    if (!rewardGrantedRef.current) {
      rewardGrantedRef.current = true;
      const timeBonus = finalScore > 0 ? Math.floor(remainingTime / 10) * 5 : 0;
      const xpEarned = Math.max(finalScore + timeBonus, 10);
      onEnd(finalScore, xpEarned);
    }
    setPhase('result');
  };

  useEffect(() => {
    if (phase !== 'playing') return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, roundId]);

  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0) {
      finishRound(latestScoreRef.current, 0);
    }
  }, [timeLeft, phase]);

  const buildRound = (selectedCategory: 'All' | AptitudeCategory) => {
    if (selectedCategory === 'All') {
      // Pick 1 random question from each of the 5 categories so every Mixed Arena
      // round covers Quantitative, Logical, Verbal, Number Series, and Probability.
      const distinctCategories = CATEGORIES.filter(
        (cat): cat is AptitudeCategory => cat !== 'All'
      );
      const picked = distinctCategories.map((cat) => {
        const catQuestions = shuffleArray(
          APTITUDE_QUESTIONS.filter((q) => q.category === cat)
        );
        return catQuestions[0];
      });
      return shuffleArray(picked);
    }

    const exactMatch = shuffleArray(
      APTITUDE_QUESTIONS.filter((q) => q.category === selectedCategory)
    );
    const others = shuffleArray(
      APTITUDE_QUESTIONS.filter((q) => q.category !== selectedCategory)
    );
    const combined = [...exactMatch, ...others].slice(0, QUESTIONS_PER_ROUND);
    return shuffleArray(combined);
  };

  const startGame = () => {
    const round = buildRound(category);
    setQuestions(round);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCorrectCount(0);
    setTimeLeft(TOTAL_TIME_SECONDS);
    setRoundId((id) => id + 1);
    rewardGrantedRef.current = false;
    latestScoreRef.current = 0;
    onScoreChange(0);
    setPhase('playing');
  };

  const handleSelectOption = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);

    const current = questions[currentIndex];
    if (index === current.correctIndex) {
      const updatedScore = score + POINTS_PER_CORRECT;
      setScore(updatedScore);
      setCorrectCount((c) => c + 1);
      onScoreChange(updatedScore);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      finishRound(score, timeLeft);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    }
  };

  if (phase === 'intro') {
    return (
      <GameIntroScreen
        icon={<Timer size={48} />}
        iconBgClass="bg-indigo-100 text-indigo-600"
        title="Aptitude Arena"
        description="Answer 5 quantitative, logical, verbal, series, and probability questions in 90 seconds."
        buttonClass="bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100"
        buttonLabel="Start Arena"
        onStart={startGame}
      >
        <div className="space-y-2 pt-2">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            Focus Area
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  category === cat
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {cat === 'All' ? 'Mixed Arena' : cat}
              </button>
            ))}
          </div>
        </div>
      </GameIntroScreen>
    );
  }

  if (phase === 'result') {
    const timeBonus = score > 0 ? Math.floor(timeLeft / 10) * 5 : 0;
    const xpEarned = Math.max(score + timeBonus, 10);
    return (
      <GameResultScreen
        title={timeLeft === 0 ? "Time's Up!" : 'Arena Complete!'}
        score={score}
        correctCount={correctCount}
        totalQuestions={questions.length}
        xpEarned={xpEarned}
        accentBgClass="bg-indigo-100"
        accentTextClass="text-indigo-600"
        buttonClass="bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100"
        extraStat={{ label: 'Time Left', value: `${timeLeft}s` }}
        onRestart={startGame}
        onExit={onExit}
      />
    );
  }

  const current = questions[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === current.correctIndex;
  const isLowTime = timeLeft <= 15;

  return (
    <motion.div
      key={current.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto space-y-6"
    >
      {/* Timer & Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className={`flex items-center gap-2 font-bold text-xl px-4 py-1.5 rounded-xl ${
            isLowTime
              ? 'bg-rose-50 text-rose-600'
              : 'bg-indigo-50 text-indigo-600'
          }`}
        >
          <Timer size={20} />
          {timeLeft}s
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-gray-50 text-gray-600 rounded-lg text-[10px] font-bold uppercase tracking-widest">
            {current.category}
          </span>
          <span className="text-sm font-bold text-gray-500">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-indigo-500"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Prompt */}
      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug">
        {current.prompt}
      </h3>

      {/* Options */}
      <div className="grid grid-cols-1 gap-3">
        {current.options.map((option, idx) => {
          const isSelected = selectedOption === idx;
          const isRightOption = idx === current.correctIndex;

          let optionClass =
            'bg-gray-50 border-gray-100 text-gray-800 hover:border-indigo-400 hover:bg-indigo-50/40';
          if (isAnswered) {
            if (isRightOption) {
              optionClass = 'bg-emerald-50 border-emerald-500 text-emerald-900';
            } else if (isSelected) {
              optionClass = 'bg-rose-50 border-rose-500 text-rose-900';
            } else {
              optionClass = 'bg-gray-50 border-gray-100 text-gray-400';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelectOption(idx)}
              className={`p-4 rounded-2xl border-2 text-left font-semibold transition-all flex items-center gap-3 ${
                isAnswered ? 'cursor-default' : 'cursor-pointer'
              } ${optionClass}`}
            >
              <span className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                {String.fromCharCode(65 + idx)}
              </span>
              <span className="text-sm sm:text-base">{option}</span>
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {isAnswered && (
        <ExplanationBanner isCorrect={isCorrect} explanation={current.explanation} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={startGame}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-900 font-bold text-sm cursor-pointer"
        >
          <RotateCcw size={16} />
          Restart
        </button>

        {isAnswered && (
          <NextQuestionButton
            isLast={currentIndex + 1 >= questions.length}
            buttonClass="bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100"
            onClick={handleNext}
          />
        )}
      </div>
    </motion.div>
  );
}

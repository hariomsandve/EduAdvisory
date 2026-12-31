import { useState, useRef } from 'react';
import { Code2, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { CODING_QUESTIONS } from './questionBanks';
import { CodingQuestion, Difficulty, ProgrammingLanguage } from './types';
import {
  CodeSnippetBlock,
  ExplanationBanner,
  GameIntroScreen,
  GameResultScreen,
  NextQuestionButton,
  shuffleArray,
} from './GameUI';

const QUESTIONS_PER_ROUND = 5;
const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];
const LANGUAGES: ('All' | ProgrammingLanguage)[] = ['All', 'Python', 'Java', 'C++'];

const POINTS_BY_DIFFICULTY: Record<Difficulty, number> = {
  Beginner: 20,
  Intermediate: 30,
  Advanced: 40,
};

interface CodingChallengeGameProps {
  onScoreChange: (score: number) => void;
  onEnd: (score: number, xpEarned: number) => void;
  onExit: () => void;
}

export default function CodingChallengeGame({
  onScoreChange,
  onEnd,
  onExit,
}: CodingChallengeGameProps) {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'result'>('intro');
  const [difficulty, setDifficulty] = useState<Difficulty>('Beginner');
  const [language, setLanguage] = useState<'All' | ProgrammingLanguage>('All');
  const [questions, setQuestions] = useState<CodingQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const rewardGrantedRef = useRef(false);

  const buildRound = (diff: Difficulty, lang: 'All' | ProgrammingLanguage) => {
    const exactMatch = CODING_QUESTIONS.filter(
      (q) => q.difficulty === diff && (lang === 'All' || q.language === lang)
    );
    // If a single language has fewer than 5 questions at one difficulty, top up cleanly
    // from the same language across other difficulties so every round has 5 questions.
    let pool = [...exactMatch];
    if (pool.length < QUESTIONS_PER_ROUND && lang !== 'All') {
      const sameLangRest = CODING_QUESTIONS.filter(
        (q) => q.language === lang && q.difficulty !== diff
      );
      pool = [...pool, ...shuffleArray(sameLangRest)];
    }
    return shuffleArray(pool.slice(0, QUESTIONS_PER_ROUND));
  };

  const startGame = () => {
    const round = buildRound(difficulty, language);
    setQuestions(round);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCorrectCount(0);
    rewardGrantedRef.current = false;
    onScoreChange(0);
    setPhase('playing');
  };

  const handleSelectOption = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);

    const current = questions[currentIndex];
    if (index === current.correctIndex) {
      const updatedScore = score + POINTS_BY_DIFFICULTY[current.difficulty];
      setScore(updatedScore);
      setCorrectCount((c) => c + 1);
      onScoreChange(updatedScore);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      if (!rewardGrantedRef.current) {
        rewardGrantedRef.current = true;
        onEnd(score, score > 0 ? Math.max(score, 20) : 10);
      }
      setPhase('result');
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    }
  };

  if (phase === 'intro') {
    return (
      <GameIntroScreen
        icon={<Code2 size={48} />}
        iconBgClass="bg-emerald-100 text-emerald-600"
        title="Coding Challenge"
        description="Predict outputs and tackle Python, Java, and C++ MCQs across 5 questions."
        buttonClass="bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100"
        buttonLabel="Start Challenge"
        onStart={startGame}
      >
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              Difficulty
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {DIFFICULTIES.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                    difficulty === level
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              Language
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                    language === lang
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {lang === 'All' ? 'All Languages' : lang}
                </button>
              ))}
            </div>
          </div>
        </div>
      </GameIntroScreen>
    );
  }

  if (phase === 'result') {
    const xpEarned = score > 0 ? Math.max(score, 20) : 10;
    return (
      <GameResultScreen
        title="Challenge Complete!"
        score={score}
        correctCount={correctCount}
        totalQuestions={questions.length}
        xpEarned={xpEarned}
        accentBgClass="bg-emerald-100"
        accentTextClass="text-emerald-600"
        buttonClass="bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100"
        onRestart={startGame}
        onExit={onExit}
      />
    );
  }

  const current = questions[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === current.correctIndex;

  return (
    <motion.div
      key={current.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto space-y-6"
    >
      {/* Progress & Meta */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-[10px] font-bold uppercase tracking-widest">
            {current.language}
          </span>
          <span className="px-3 py-1 bg-gray-50 text-gray-500 rounded-lg text-[10px] font-bold uppercase tracking-widest">
            {current.type === 'output' ? 'Predict Output' : 'MCQ'}
          </span>
          <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-bold uppercase tracking-widest">
            {current.difficulty}
          </span>
        </div>
        <span className="text-sm font-bold text-gray-500">
          Question {currentIndex + 1} / {questions.length}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-emerald-500"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Prompt */}
      <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
        {current.prompt}
      </h3>

      {/* Optional Code Block */}
      {current.code && (
        <CodeSnippetBlock
          lines={current.code.split('\n')}
          language={current.language}
        />
      )}

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {current.options.map((option, idx) => {
          const isSelected = selectedOption === idx;
          const isRightOption = idx === current.correctIndex;

          let optionClass =
            'bg-gray-50 border-gray-100 text-gray-800 hover:border-emerald-400 hover:bg-emerald-50/40';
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

      {/* Explanation & Actions */}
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
            buttonClass="bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100"
            onClick={handleNext}
          />
        )}
      </div>
    </motion.div>
  );
}

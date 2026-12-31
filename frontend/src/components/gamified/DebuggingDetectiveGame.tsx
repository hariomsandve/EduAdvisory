import { useState, useRef } from 'react';
import { Bug, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { DEBUG_CHALLENGES } from './questionBanks';
import { DebugChallenge, Difficulty, ProgrammingLanguage } from './types';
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

const POINTS_FOR_LINE: Record<Difficulty, number> = {
  Beginner: 10,
  Intermediate: 15,
  Advanced: 20,
};

const POINTS_FOR_FIX: Record<Difficulty, number> = {
  Beginner: 20,
  Intermediate: 25,
  Advanced: 30,
};

interface DebuggingDetectiveGameProps {
  onScoreChange: (score: number) => void;
  onEnd: (score: number, xpEarned: number) => void;
  onExit: () => void;
}

export default function DebuggingDetectiveGame({
  onScoreChange,
  onEnd,
  onExit,
}: DebuggingDetectiveGameProps) {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'result'>('intro');
  const [difficulty, setDifficulty] = useState<Difficulty>('Beginner');
  const [language, setLanguage] = useState<'All' | ProgrammingLanguage>('All');
  const [challenges, setChallenges] = useState<DebugChallenge[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [selectedFix, setSelectedFix] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [linesFoundCount, setLinesFoundCount] = useState(0);
  const rewardGrantedRef = useRef(false);

  const buildRound = (diff: Difficulty, lang: 'All' | ProgrammingLanguage) => {
    const exactMatch = DEBUG_CHALLENGES.filter(
      (c) => c.difficulty === diff && (lang === 'All' || c.language === lang)
    );
    let pool = [...exactMatch];
    if (pool.length < QUESTIONS_PER_ROUND && lang !== 'All') {
      const sameLangRest = DEBUG_CHALLENGES.filter(
        (c) => c.language === lang && c.difficulty !== diff
      );
      pool = [...pool, ...shuffleArray(sameLangRest)];
    }
    return shuffleArray(pool.slice(0, QUESTIONS_PER_ROUND));
  };

  const startGame = () => {
    const round = buildRound(difficulty, language);
    setChallenges(round);
    setCurrentIndex(0);
    setSelectedLine(null);
    setSelectedFix(null);
    setScore(0);
    setSolvedCount(0);
    setLinesFoundCount(0);
    rewardGrantedRef.current = false;
    onScoreChange(0);
    setPhase('playing');
  };

  const handleSelectLine = (lineNumber: number) => {
    if (selectedFix !== null) return;
    setSelectedLine(lineNumber);
  };

  const handleSelectFix = (optionIndex: number) => {
    if (selectedFix !== null || selectedLine === null) return;
    setSelectedFix(optionIndex);

    const current = challenges[currentIndex];
    let earned = 0;
    const foundLine = selectedLine === current.buggyLineNumber;
    const foundFix = optionIndex === current.correctOptionIndex;

    if (foundLine) {
      earned += POINTS_FOR_LINE[current.difficulty];
      setLinesFoundCount((c) => c + 1);
    }
    if (foundFix) {
      earned += POINTS_FOR_FIX[current.difficulty];
    }
    if (foundLine && foundFix) {
      setSolvedCount((c) => c + 1);
    }

    if (earned > 0) {
      const updatedScore = score + earned;
      setScore(updatedScore);
      onScoreChange(updatedScore);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= challenges.length) {
      if (!rewardGrantedRef.current) {
        rewardGrantedRef.current = true;
        onEnd(score, score > 0 ? Math.max(score, 30) : 15);
      }
      setPhase('result');
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedLine(null);
      setSelectedFix(null);
    }
  };

  if (phase === 'intro') {
    return (
      <GameIntroScreen
        icon={<Bug size={48} />}
        iconBgClass="bg-rose-100 text-rose-600"
        title="Debugging Detective"
        description="Spot the buggy line of code and select the right fix across Python, Java, and C++."
        buttonClass="bg-rose-600 hover:bg-rose-700 shadow-rose-100"
        buttonLabel="Start Investigation"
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
                      ? 'bg-rose-600 text-white shadow-sm'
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
    const xpEarned = score > 0 ? Math.max(score, 30) : 15;
    return (
      <GameResultScreen
        title="Case Closed!"
        score={score}
        correctCount={solvedCount}
        totalQuestions={challenges.length}
        xpEarned={xpEarned}
        accentBgClass="bg-rose-100"
        accentTextClass="text-rose-600"
        buttonClass="bg-rose-600 hover:bg-rose-700 shadow-rose-100"
        extraStat={{
          label: 'Lines Spotted',
          value: `${linesFoundCount}/${challenges.length}`,
        }}
        onRestart={startGame}
        onExit={onExit}
      />
    );
  }

  const current = challenges[currentIndex];
  const isRevealed = selectedFix !== null;
  const lineCorrect = selectedLine === current.buggyLineNumber;
  const fixCorrect = selectedFix === current.correctOptionIndex;

  return (
    <motion.div
      key={current.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto space-y-6"
    >
      {/* Badges & Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-rose-50 text-rose-700 rounded-lg text-[10px] font-bold uppercase tracking-widest">
            {current.language}
          </span>
          <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-bold uppercase tracking-widest">
            {current.difficulty}
          </span>
          {isRevealed && (
            <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-bold uppercase tracking-widest">
              {current.errorType}
            </span>
          )}
        </div>
        <span className="text-sm font-bold text-gray-500">
          Case {currentIndex + 1} / {challenges.length}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-rose-500"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex + 1) / challenges.length) * 100}%` }}
        />
      </div>

      {/* Prompt */}
      <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
        {current.prompt}
      </h3>

      {/* Interactive Code Snippet */}
      <CodeSnippetBlock
        lines={current.code}
        language={current.language}
        interactive
        selectedLine={selectedLine}
        correctLine={current.buggyLineNumber}
        revealLine={isRevealed}
        onSelectLine={handleSelectLine}
      />

      {/* Step Instruction */}
      {selectedLine === null ? (
        <p className="text-center text-xs font-bold text-gray-400 uppercase tracking-widest">
          Step 1: Click the line containing the bug above
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            Step 2: Choose the correct fix (Line {selectedLine} selected)
          </p>
          <div className="grid grid-cols-1 gap-3">
            {current.options.map((option, idx) => {
              const isSelected = selectedFix === idx;
              const isRightOption = idx === current.correctOptionIndex;

              let optionClass =
                'bg-gray-50 border-gray-100 text-gray-800 hover:border-rose-400 hover:bg-rose-50/40';
              if (isRevealed) {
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
                  disabled={isRevealed}
                  onClick={() => handleSelectFix(idx)}
                  className={`p-4 rounded-2xl border-2 text-left font-semibold transition-all flex items-center gap-3 ${
                    isRevealed ? 'cursor-default' : 'cursor-pointer'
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
        </div>
      )}

      {/* Explanation */}
      {isRevealed && (
        <ExplanationBanner
          isCorrect={lineCorrect && fixCorrect}
          title={
            lineCorrect && fixCorrect
              ? `Bug Caught! (Line ${current.buggyLineNumber} — ${current.errorType})`
              : !lineCorrect && fixCorrect
              ? `Right fix, wrong line (bug was on Line ${current.buggyLineNumber})`
              : lineCorrect && !fixCorrect
              ? `Right line (${current.buggyLineNumber}), wrong fix`
              : `Bug was on Line ${current.buggyLineNumber} (${current.errorType})`
          }
          explanation={current.explanation}
        />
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

        {isRevealed && (
          <NextQuestionButton
            isLast={currentIndex + 1 >= challenges.length}
            buttonClass="bg-rose-600 hover:bg-rose-700 shadow-rose-100"
            onClick={handleNext}
          />
        )}
      </div>
    </motion.div>
  );
}

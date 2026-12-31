export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type ProgrammingLanguage = 'Python' | 'Java' | 'C++';

export type CodingQuestionType = 'output' | 'mcq';

export interface CodingQuestion {
  id: string;
  language: ProgrammingLanguage;
  difficulty: Difficulty;
  type: CodingQuestionType;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type AptitudeCategory =
  | 'Quantitative Aptitude'
  | 'Logical Reasoning'
  | 'Verbal Ability'
  | 'Number Series'
  | 'Percentage & Probability';

export interface AptitudeQuestion {
  id: string;
  category: AptitudeCategory;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DebugChallenge {
  id: string;
  language: ProgrammingLanguage;
  difficulty: Difficulty;
  errorType: string;
  prompt: string;
  code: string[];
  buggyLineNumber: number; // 1-indexed line number
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type CategoryId =
  | 'fundamentals'
  | 'math'
  | 'physics'
  | 'ai'
  | 'graphics'
  | 'procedural'
  | 'systems'
  | 'performance';

export type CodeLanguage = 'javascript' | 'typescript' | 'cpp' | 'c' | 'csharp' | 'python' | 'gdscript';

export type SimulationKey =
  | 'game-loop'
  | 'delta-time'
  | 'vectors'
  | 'lerp'
  | 'collision'
  | 'physics'
  | 'pathfinding'
  | 'state-machine'
  | 'ecs'
  | 'raycasting'
  | 'particles'
  | 'terrain'
  | 'rendering-pipeline'
  | 'spatial-partitioning';

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  accent: string;
  icon: string;
}

export interface FormulaItem {
  label: string;
  latex: string;
  explanation: string;
}

export interface LessonStep {
  title: string;
  description: string;
  keyTakeaway: string;
}

export interface CodeExample {
  language: CodeLanguage;
  label: string;
  filename: string;
  code: string;
  highlights: { lines: string; note: string }[];
}

export interface LessonChallenge {
  title: string;
  description: string;
  goal: string;
  hints: string[];
  successCriteria: string;
}

export interface Lesson {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  categoryId: CategoryId;
  difficulty: Difficulty;
  durationMin: number;
  simulationKey: SimulationKey;
  keywords: string[];
  mathConcepts: string[];
  objectives: string[];
  intro: {
    what: string;
    why: string;
    how: string;
  };
  steps: LessonStep[];
  formulas: FormulaItem[];
  codeExamples: CodeExample[];
  jsPlaygroundCode: string;
  commonMistakes: { mistake: string; fix: string }[];
  challenge: LessonChallenge;
  realWorldExamples: string[];
}

export interface QuizQuestion {
  id: string;
  lessonId: string;
  type: 'multiple-choice' | 'predict-result';
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  estimatedHours: number;
  accent: string;
  prerequisites: string[];
  lessonIds: string[];
}

export interface RoadmapTopic {
  title: string;
  categoryId: CategoryId;
  difficulty: Difficulty;
}

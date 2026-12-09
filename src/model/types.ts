export type Level = 'beginner' | 'intermediate' | 'advanced';

export type Category = 'neck' | 'shoulder' | 'lowBack' | 'nerve' | 'breath';

export type Cue = 'stretch' | 'control' | 'breath';

export type Dose =
  | {
      kind: 'hold';
      seconds: number;
      sets: number;
      sides: 'both' | 'none' | 'affected';
      positions?: string[];
    }
  | {
      kind: 'reps';
      seconds: number;
      reps: number;
      sets: number;
      sides: 'both' | 'none' | 'affected';
      phases?: string[];
    };

export type Cadence = 'daily' | 'semidaily';

export type DayTrack = 'a' | 'b';

export type Exercise = {
  id: string;
  title: string;
  category: Category;
  level: Level;
  family?: string;
  instruction: string;
  dose: Dose;
  pose: string;
  cue: Cue;
  source: 'flyer' | 'added';
  /** How often the care-plan sheet wants this move. Defaults to daily. */
  frequency?: Cadence;
  /** For semi-daily moves: which alternating day owns it. */
  track?: DayTrack;
  /**
   * Exclusive shoulder-load ladder from the impingement sheet:
   * beginner scap squeeze → intermediate bands → advanced prone
   * (wall angels / plank protraction come from the wall & scap families).
   */
  progression?: 'impingement';
  daily?: 'exclude';
};

export type Step = {
  exerciseId: string;
  title: string;
  instruction: string;
  form: string;
  detail: string;
  seconds: number;
  pose: string;
  rest?: boolean;
};

export type MovementPhase = 'breath' | 'stretch' | 'mobility' | 'strength' | 'nerve';

export type Rating = 1 | 2 | 3 | 4 | 5;

export type Completion = {
  date: string;
  rating?: Rating;
  level: Level;
};

export type OrthoticUse = {
  date: string;
  minutes: number;
};

export type ProgressState = {
  completions: Completion[];
  activeLevel: Level;
  sessionsSinceAsk: number;
  askThreshold: number;
  orthoticUses: OrthoticUse[];
  lowerBackDate?: string;
  neckCareDate?: string;
  autoAdvance: boolean;
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
};

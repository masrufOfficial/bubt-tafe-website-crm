export interface Candidate {
  id: string; // e.g. BUBT-26-8K4M9X (cryptographically random unguessable token)
  serialNumber?: number; // Sequential integer serial in DB (1, 2, 3...)
  name: string;
  email: string;
  mobile: string;
  university: string;
  department?: string;
  address: string;
  targetBand?: number;
  testType?: 'academic' | 'general';
  preferredExamDate?: string;
  registeredAt: string;
  googleId?: string;
  avatarUrl?: string;
}

export interface ExamSessionState {
  candidateId: string;
  candidateName?: string;
  candidateEmail?: string;
  testId: string;
  testTitle?: string;
  testType?: 'academic' | 'general';
  currentModule: 'listening' | 'reading' | 'writing' | 'speaking';
  completedModules: Array<'listening' | 'reading' | 'writing' | 'speaking'>;
  listeningAnswers: Record<string, string>;
  readingAnswers: Record<string, string>;
  task1Text: string;
  task2Text: string;
  speakingRecordings?: {
    part1AudioUrl?: string;
    part2AudioUrl?: string;
    part3AudioUrl?: string;
    part1?: string;
    part2?: string;
    part3?: string;
  };
  speakingActivePart?: 'part1' | 'part2' | 'part3';
  listeningPart?: number;
  listeningPlayedParts?: Record<number, boolean>;
  tabViolations?: number;
  universalSecondsLeft: number;
  moduleSecondsLeft: number | {
    listening?: number;
    reading?: number;
    writing?: number;
    speaking?: number;
  };
  hasStarted: boolean;
  lastHeartbeat?: string;
  lastUpdatedIso?: string;
}

export interface ModuleScores {
  listening: {
    rawScore: number; // 0-40
    bandScore: number; // 0-9.0
    answers: Record<string, string>;
    completedAt: string;
  };
  reading: {
    rawScore: number; // 0-40
    bandScore: number; // 0-9.0
    answers: Record<string, string>;
    completedAt: string;
  };
  writing: {
    task1Response: string;
    task2Response: string;
    task1WordCount: number;
    task2WordCount: number;
    bandScore: number;
    task1Band?: number;
    task2Band?: number;
    feedback?: string;
    completedAt: string;
  };
  speaking: {
    mode: 'audio_record' | 'examiner_interview';
    recordings?: {
      part1AudioUrl?: string;
      part2AudioUrl?: string;
      part3AudioUrl?: string;
      part1?: string;
      part2?: string;
      part3?: string;
    };
    fcScore?: number; // Fluency & Coherence
    lrScore?: number; // Lexical Resource
    graScore?: number; // Grammatical Range
    prScore?: number; // Pronunciation
    bandScore: number;
    feedback?: string;
    completedAt: string;
  };
}

export interface TestAttempt {
  id: string;
  candidateId: string;
  candidateName?: string;
  candidateEmail?: string;
  testId: string;
  testTitle: string;
  testType: 'academic' | 'general';
  startedAt: string;
  completedAt?: string;
  scores: ModuleScores;
  overallBandScore: number;
  cefrLevel: string; // e.g. C2, C1, B2, B1
  status: 'in_progress' | 'completed' | 'evaluated' | 'pending';
  isLockedMock?: boolean;
  requiresPhysicalTRF?: boolean;
}

export interface QuestionItem {
  id: string;
  questionNumber: number;
  type: string;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface ReadingPassage {
  id?: string;
  passageNumber: number;
  title: string;
  introduction?: string;
  content: string;
  questions: QuestionItem[];
}

export interface WritingTasks {
  task1: {
    title: string;
    instructions: string;
    prompt?: string;
    chartDescription?: string;
    chartType?: string;
    minimumWords: number;
    timeMinutes: number;
  };
  task2: {
    title: string;
    topic?: string;
    prompt?: string;
    instructions: string;
    minimumWords: number;
    timeMinutes: number;
  };
}

export interface SpeakingSections {
  part1: {
    title: string;
    description: string;
    questions: string[];
  };
  part2: {
    title: string;
    prepTimeSeconds: number;
    speakingTimeSeconds: number;
    cueCard: {
      topic: string;
      bulletPoints: string[];
    };
  };
  part3: {
    title: string;
    description: string;
    questions: string[];
  };
}

export interface MockTest {
  id: string;
  title: string;
  badge: string;
  duration: string;
  sectionsCount: number;
  type: 'academic' | 'general';
  description: string;
  createdAt?: string;
  isLocked?: boolean;
  tier?: 'free' | 'locked';
  // Full question bank for tests:
  listeningQuestions?: QuestionItem[];
  listeningAudioScripts?: Record<number, string>;
  listeningAudioUrls?: Record<number, string>;
  readingPassages?: ReadingPassage[];
  writingTasks?: WritingTasks;
  speakingSections?: SpeakingSections;
}

"use client";

import { create } from "zustand";

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
export type Choice = { _id: string; text: string; correct: boolean };
export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string; // HTML from the WYSIWYG editor
  choices: Choice[];
  correctAnswer?: boolean;
  answers: string[];
  caseInsensitive: boolean;
};
export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: "GRADED_QUIZ" | "PRACTICE_QUIZ" | "GRADED_SURVEY" | "UNGRADED_SURVEY";
  assignmentGroup: "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: "IMMEDIATELY" | "AFTER_DUE_DATE" | "NEVER";
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string; // ISO timestamps, "" when not set
  availableDate: string;
  untilDate: string;
  published: boolean;
  questions: Question[];
};
export type AttemptAnswer = {
  questionId: string;
  answer: string;
  correct: boolean;
  pointsEarned: number;
};
export type Attempt = {
  _id?: string;
  quiz?: string;
  attemptNumber?: number;
  answers: AttemptAnswer[];
  score: number;
  totalPoints: number;
  submittedAt: string;
  answerKey?: Record<string, string> | null;
};
export type LatestAttemptSummary = {
  quiz: string;
  score: number;
  totalPoints: number;
  attemptNumber: number;
  submittedAt: string;
};

// The server is the source of truth; this store is a client cache.
type QuizzesStore = {
  quizzes: Quiz[];
  setQuizzes: (quizzes: Quiz[]) => void;
  addQuiz: (quiz: Quiz) => void;
  updateQuiz: (quiz: Quiz) => void;
  deleteQuiz: (quizId: string) => void;
};

export const useQuizzesStore = create<QuizzesStore>((set) => ({
  quizzes: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: (quiz) => set((state) => ({ quizzes: [...state.quizzes, quiz] })),
  updateQuiz: (quiz) =>
    set((state) => ({ quizzes: state.quizzes.map((q) => (q._id === quiz._id ? quiz : q)) })),
  deleteQuiz: (quizId) =>
    set((state) => ({ quizzes: state.quizzes.filter((q) => q._id !== quizId) })),
}));

import axios from "axios";
import type { Attempt, LatestAttemptSummary, Quiz } from "../../../store/quizzesStore";

// Quiz routes check the signed-in user's role, so every call sends the session cookie.
const api = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

export const findQuizzesForCourse = async (courseId: string): Promise<Quiz[]> => {
  const { data } = await api.get(`${COURSES_API}/${courseId}/quizzes`);
  return data;
};
export const createQuizForCourse = async (
  courseId: string,
  quiz: Partial<Quiz> = {},
): Promise<Quiz> => {
  const { data } = await api.post(`${COURSES_API}/${courseId}/quizzes`, quiz);
  return data;
};
export const findQuizById = async (quizId: string): Promise<Quiz> => {
  const { data } = await api.get(`${QUIZZES_API}/${quizId}`);
  return data;
};
export const updateQuiz = async (quiz: Quiz): Promise<Quiz> => {
  const { data } = await api.put(`${QUIZZES_API}/${quiz._id}`, quiz);
  return data;
};
export const deleteQuiz = async (quizId: string) => {
  const { data } = await api.delete(`${QUIZZES_API}/${quizId}`);
  return data;
};

// Answers map questionId -> answer (choice id, "true"/"false", or typed text).
export const previewQuiz = async (
  quizId: string,
  answers: Record<string, string>,
): Promise<Attempt> => {
  const { data } = await api.post(`${QUIZZES_API}/${quizId}/preview`, { answers });
  return data;
};
export const submitAttempt = async (
  quizId: string,
  answers: Record<string, string>,
  accessCode: string,
): Promise<Attempt> => {
  const { data } = await api.post(`${QUIZZES_API}/${quizId}/attempts`, { answers, accessCode });
  return data;
};
export const checkAccessCode = async (quizId: string, accessCode: string) => {
  const { data } = await api.post(`${QUIZZES_API}/${quizId}/access`, { accessCode });
  return data;
};
export const findMyAttempts = async (
  quizId: string,
): Promise<{
  attemptsUsed: number;
  attemptsAllowed: number;
  latest: Attempt | null;
  answerKey: Record<string, string> | null;
}> => {
  const { data } = await api.get(`${QUIZZES_API}/${quizId}/attempts/current`);
  return data;
};
export type QuizResult = {
  user: { _id: string; username: string; firstName: string; lastName: string };
  attemptsUsed: number;
  score: number;
  totalPoints: number;
  submittedAt: string;
};
// Faculty only: each student's last attempt on a quiz.
export const findResultsForQuiz = async (quizId: string): Promise<QuizResult[]> => {
  const { data } = await api.get(`${QUIZZES_API}/${quizId}/results`);
  return data;
};
export const findMyLatestAttemptsForCourse = async (
  courseId: string,
): Promise<LatestAttemptSummary[]> => {
  const { data } = await api.get(`${COURSES_API}/${courseId}/quizzes/attempts/current`);
  return data;
};

export const errorMessage = (e: unknown, fallback: string) =>
  axios.isAxiosError(e) ? (e.response?.data?.message ?? fallback) : fallback;

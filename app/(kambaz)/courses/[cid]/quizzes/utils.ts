import type { Question, Quiz } from "../../../store/quizzesStore";

export const EDITOR_ROLES = ["FACULTY", "ADMIN", "TA"];
export const canEditQuizzes = (role: string | undefined) => !!role && EDITOR_ROLES.includes(role);

export const QUIZ_TYPES: Record<Quiz["quizType"], string> = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};
export const ASSIGNMENT_GROUPS: Record<Quiz["assignmentGroup"], string> = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};
export const SHOW_CORRECT_ANSWERS: Record<Quiz["showCorrectAnswers"], string> = {
  IMMEDIATELY: "Immediately after submitting",
  AFTER_DUE_DATE: "After the due date",
  NEVER: "Never",
};
export const QUESTION_TYPES: Record<Question["type"], string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};

export const quizPoints = (quiz: Pick<Quiz, "questions">) =>
  quiz.questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);

export const yesNo = (value: boolean) => (value ? "Yes" : "No");

export const attemptsAllowed = (quiz: Quiz) =>
  quiz.multipleAttempts ? Math.max(1, Number(quiz.howManyAttempts) || 1) : 1;

export type Availability = "AVAILABLE" | "CLOSED" | "NOT_AVAILABLE_YET";
export function availability(quiz: Quiz, now = new Date()): Availability {
  if (quiz.availableDate && now < new Date(quiz.availableDate)) return "NOT_AVAILABLE_YET";
  if (quiz.untilDate && now > new Date(quiz.untilDate)) return "CLOSED";
  return "AVAILABLE";
}

export function formatDate(iso: string | undefined) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function availabilityText(quiz: Quiz, now = new Date()) {
  switch (availability(quiz, now)) {
    case "CLOSED":
      return "Closed";
    case "NOT_AVAILABLE_YET":
      return `Not available until ${formatDate(quiz.availableDate)}`;
    default:
      return "Available";
  }
}

// <input type="datetime-local"> works in local time; the server stores ISO (UTC) timestamps.
export function toLocalInput(iso: string | undefined) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
export function fromLocalInput(value: string) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

export const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;

export function newQuestion(): Question {
  return {
    _id: newId(),
    type: "MULTIPLE_CHOICE",
    title: "New Question",
    points: 1,
    question: "",
    choices: [
      { _id: newId(), text: "", correct: true },
      { _id: newId(), text: "", correct: false },
    ],
    correctAnswer: true,
    answers: [""],
    caseInsensitive: true,
  };
}

// Plain text of an HTML snippet, for short previews.
export const stripHtml = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export function shuffled<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

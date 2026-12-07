"use client";

import "@/app/labs/lab2/tailwind/utilities.css";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import { useAccountContext } from "../../../../account/AccountContext";
import type { Attempt, Quiz } from "../../../../store/quizzesStore";
import * as client from "../client";
import useQuiz from "../useQuiz";
import AttemptResults from "../AttemptResults";
import { RichTextView } from "../RichText";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  attemptsAllowed,
  availability,
  availabilityText,
  canEditQuizzes,
  formatDate,
  quizPoints,
  yesNo,
} from "../utils";

function FacultySummary({ quiz }: { quiz: Quiz }) {
  const rows: [string, string][] = [
    ["Quiz Type", QUIZ_TYPES[quiz.quizType]],
    ["Points", String(quizPoints(quiz))],
    ["Assignment Group", ASSIGNMENT_GROUPS[quiz.assignmentGroup]],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", quiz.timeLimit > 0 ? `${quiz.timeLimit} Minutes` : "No time limit"],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ...(quiz.multipleAttempts
      ? ([["How Many Attempts", String(attemptsAllowed(quiz))]] as [string, string][])
      : []),
    ["Show Correct Answers", SHOW_CORRECT_ANSWERS[quiz.showCorrectAnswers]],
    ["Access Code", quiz.accessCode || "None"],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ];
  return (
    <>
      <dl id="wd-quiz-summary" className="mb-6 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-[16rem_1fr]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="font-semibold sm:text-right">{label}</dt>
            <dd className="m-0">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="overflow-x-auto">
        <table id="wd-quiz-dates" className="w-full min-w-[480px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-neutral-300 text-left">
              <th className="p-2 font-semibold">Due</th>
              <th className="p-2 font-semibold">For</th>
              <th className="p-2 font-semibold">Available from</th>
              <th className="p-2 font-semibold">Until</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-neutral-300">
              <td className="p-2">{formatDate(quiz.dueDate)}</td>
              <td className="p-2">Everyone</td>
              <td className="p-2">{formatDate(quiz.availableDate)}</td>
              <td className="p-2">{formatDate(quiz.untilDate)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <StudentResults quiz={quiz} />
    </>
  );
}

function StudentResults({ quiz }: { quiz: Quiz }) {
  const [results, setResults] = useState<client.QuizResult[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    client
      .findResultsForQuiz(quiz._id)
      .then(setResults)
      .catch((e) => setError(client.errorMessage(e, "Unable to load results")));
  }, [quiz._id]);
  const allowed = attemptsAllowed(quiz);
  const average =
    results && results.length
      ? results.reduce((sum, r) => sum + (r.totalPoints ? r.score / r.totalPoints : 0), 0) / results.length
      : null;
  return (
    <section aria-labelledby="wd-quiz-results-title" className="mt-8">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="wd-quiz-results-title" className="m-0 text-xl font-semibold">
          Student Results
        </h2>
        {average !== null && (
          <span className="text-sm text-neutral-600">
            {results!.length} student{results!.length === 1 ? "" : "s"} · average{" "}
            {Math.round(average * 100)}%
          </span>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {results === null && !error && <p className="text-sm text-neutral-600">Loading results…</p>}
      {results?.length === 0 && (
        <p className="text-sm text-neutral-600">No students have taken this quiz yet.</p>
      )}
      {results && results.length > 0 && (
        <div className="overflow-x-auto">
          <table id="wd-quiz-results" className="w-full min-w-[520px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-300 text-left">
                <th className="p-2 font-semibold">Student</th>
                <th className="p-2 font-semibold">Username</th>
                <th className="p-2 text-right font-semibold">Attempts</th>
                <th className="p-2 text-right font-semibold">Last score</th>
                <th className="p-2 font-semibold">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.user._id} className="border-b border-neutral-200 odd:bg-neutral-50">
                  <td className="p-2">
                    {`${r.user.firstName} ${r.user.lastName}`.trim() || r.user.username}
                  </td>
                  <td className="p-2 text-neutral-600">{r.user.username}</td>
                  <td className="p-2 text-right">
                    {r.attemptsUsed} / {allowed}
                  </td>
                  <td className="p-2 text-right font-semibold">
                    {r.score} / {r.totalPoints}
                  </td>
                  <td className="p-2">{formatDate(r.submittedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

type MyAttempts = Awaited<ReturnType<typeof client.findMyAttempts>>;

function StudentView({ quiz, courseId }: { quiz: Quiz; courseId: string }) {
  const router = useRouter();
  const [mine, setMine] = useState<MyAttempts | null>(null);
  useEffect(() => {
    client.findMyAttempts(quiz._id).then(setMine).catch(() => setMine(null));
  }, [quiz._id]);
  const status = availability(quiz);
  const used = mine?.attemptsUsed ?? 0;
  const allowed = mine?.attemptsAllowed ?? attemptsAllowed(quiz);
  const left = Math.max(0, allowed - used);
  const canStart = mine !== null && status === "AVAILABLE" && left > 0 && quiz.questions.length > 0;
  let reason = "";
  if (status === "CLOSED") reason = "This quiz is closed.";
  else if (status === "NOT_AVAILABLE_YET") reason = `${availabilityText(quiz)}.`;
  else if (mine && left === 0) reason = "You have used all of your attempts.";
  else if (quiz.questions.length === 0) reason = "This quiz has no questions yet.";
  const latest: Attempt | null = mine?.latest ? { ...mine.latest, answerKey: mine.answerKey } : null;

  return (
    <>
      <ul className="mb-4 flex list-none flex-wrap gap-x-6 gap-y-1 p-0 text-sm">
        <li><strong>Due</strong> {formatDate(quiz.dueDate)}</li>
        <li><strong>Points</strong> {quizPoints(quiz)}</li>
        <li><strong>Questions</strong> {quiz.questions.length}</li>
        <li><strong>Time Limit</strong> {quiz.timeLimit > 0 ? `${quiz.timeLimit} Minutes` : "None"}</li>
        <li><strong>Allowed Attempts</strong> {allowed}</li>
        <li><strong>Available</strong> {formatDate(quiz.availableDate)} – {formatDate(quiz.untilDate)}</li>
      </ul>
      <RichTextView html={quiz.description} className="mb-4" />
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <button
          id="wd-start-quiz"
          type="button"
          disabled={!canStart}
          onClick={() => router.push(`/courses/${courseId}/quizzes/${quiz._id}/take`)}
          className="rounded border border-red-600 bg-red-600 px-5 py-2 text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:border-neutral-300 disabled:bg-neutral-300 disabled:text-neutral-600"
        >
          {used > 0 ? "Retake the Quiz" : "Start the Quiz"}
        </button>
        <span className="text-sm text-neutral-600">
          {used} of {allowed} attempt{allowed === 1 ? "" : "s"} used
        </span>
      </div>
      {reason && <p className="text-sm text-neutral-700">{reason}</p>}
      {latest && <AttemptResults quiz={quiz} attempt={latest} heading="Your last attempt" />}
    </>
  );
}

export default function QuizDetails() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const canEdit = canEditQuizzes(currentUser?.role);
  const { quiz, error } = useQuiz(quizId);

  if (error && !quiz) {
    return (
      <div id="wd-quiz-details">
        <p role="alert" className="text-red-700">{error}</p>
        <Link href={`/courses/${courseId}/quizzes`} className="text-blue-600">Back to Quizzes</Link>
      </div>
    );
  }
  if (!quiz) return <p className="text-neutral-600">Loading quiz…</p>;

  return (
    <div id="wd-quiz-details" className="max-w-4xl">
      <Link href={`/courses/${courseId}/quizzes`} className="mb-3 inline-block text-sm text-blue-600">
        ← Back to Quizzes
      </Link>
      {canEdit && (
        <div className="mb-4 flex flex-wrap justify-center gap-2 border-b border-neutral-300 pb-4">
          <button
            id="wd-quiz-preview"
            type="button"
            onClick={() => router.push(`/courses/${courseId}/quizzes/${quizId}/preview`)}
            className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm hover:bg-neutral-200"
          >
            Preview
          </button>
          <button
            id="wd-quiz-edit"
            type="button"
            onClick={() => router.push(`/courses/${courseId}/quizzes/${quizId}/edit`)}
            className="inline-flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm hover:bg-neutral-200"
          >
            <FaPencilAlt /> Edit
          </button>
        </div>
      )}
      <h1 id="wd-quiz-title" className="mb-4 text-2xl font-semibold">
        {quiz.title}
        {canEdit && (
          <span className="ms-3 align-middle text-sm font-normal text-neutral-600">
            {quiz.published ? "✅ Published" : "🚫 Unpublished"}
          </span>
        )}
      </h1>
      {canEdit ? <FacultySummary quiz={quiz} /> : <StudentView quiz={quiz} courseId={courseId} />}
    </div>
  );
}

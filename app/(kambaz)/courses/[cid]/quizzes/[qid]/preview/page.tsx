"use client";

import "@/app/labs/lab2/tailwind/utilities.css";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import { useAccountContext } from "../../../../../account/AccountContext";
import type { Attempt } from "../../../../../store/quizzesStore";
import * as client from "../../client";
import useQuiz from "../../useQuiz";
import QuizTaker from "../../QuizTaker";
import AttemptResults from "../../AttemptResults";
import { canEditQuizzes } from "../../utils";

// Faculty take the quiz as a student would; the server grades it but stores nothing.
export default function QuizPreview() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const canEdit = canEditQuizzes(currentUser?.role);
  const { quiz, error: loadError } = useQuiz(quizId);
  const [result, setResult] = useState<Attempt | null>(null);
  const [round, setRound] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (currentUser && !canEdit) router.replace(`/courses/${courseId}/quizzes/${quizId}`);
  }, [currentUser, canEdit, router, courseId, quizId]);

  const submit = async (answers: Record<string, string>) => {
    setSubmitting(true);
    setError("");
    try {
      setResult(await client.previewQuiz(quizId, answers));
    } catch (e) {
      setError(client.errorMessage(e, "Unable to grade the preview"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError && !quiz) return <p role="alert" className="text-red-700">{loadError}</p>;
  if (!quiz || !canEdit) return <p className="text-neutral-600">Loading quiz…</p>;

  return (
    <div id="wd-quiz-preview" className="max-w-5xl">
      <h1 className="mb-2 text-2xl font-semibold">{quiz.title}</h1>
      <p
        role="note"
        className="mb-4 rounded border border-yellow-300 bg-yellow-50 px-3 py-2 text-sm text-yellow-900"
      >
        This is a preview of the published version of the quiz. Your answers are not saved.
      </p>
      {error && (
        <p role="alert" className="mb-4 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      {result ? (
        <>
          <AttemptResults quiz={quiz} attempt={result} heading="Preview results" />
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setRound(round + 1);
              }}
              className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm hover:bg-neutral-200"
            >
              Preview again
            </button>
          </div>
        </>
      ) : quiz.questions.length === 0 ? (
        <p className="text-sm text-neutral-600">This quiz has no questions yet.</p>
      ) : (
        <QuizTaker key={round} quiz={quiz} onSubmit={submit} submitting={submitting} />
      )}
      <hr className="my-6 border-neutral-300" />
      <button
        id="wd-preview-edit-quiz"
        type="button"
        onClick={() => router.push(`/courses/${courseId}/quizzes/${quizId}/edit?tab=questions`)}
        className="inline-flex w-full items-center justify-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm hover:bg-neutral-200"
      >
        <FaPencilAlt /> Keep Editing This Quiz
      </button>
    </div>
  );
}

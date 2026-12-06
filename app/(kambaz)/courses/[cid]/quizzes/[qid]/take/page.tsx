"use client";

import "@/app/labs/lab2/tailwind/utilities.css";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as client from "../../client";
import useQuiz from "../../useQuiz";
import QuizTaker from "../../QuizTaker";
import { availability, availabilityText } from "../../utils";

// A student's real attempt: graded and stored on the server.
export default function TakeQuiz() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { quiz, error: loadError } = useQuiz(quizId);
  const [codeInput, setCodeInput] = useState("");
  const [accessCode, setAccessCode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const detailsUrl = `/courses/${courseId}/quizzes/${quizId}`;

  const submit = async (answers: Record<string, string>) => {
    setSubmitting(true);
    setError("");
    try {
      await client.submitAttempt(quizId, answers, accessCode ?? "");
      router.push(detailsUrl); // the details screen shows the stored attempt
    } catch (e) {
      setError(client.errorMessage(e, "Unable to submit the quiz"));
      setSubmitting(false);
    }
  };

  if (loadError && !quiz) return <p role="alert" className="text-red-700">{loadError}</p>;
  if (!quiz) return <p className="text-neutral-600">Loading quiz…</p>;

  const status = availability(quiz);
  if (status !== "AVAILABLE") {
    return (
      <div id="wd-take-quiz">
        <h1 className="mb-2 text-2xl font-semibold">{quiz.title}</h1>
        <p>{availabilityText(quiz)}</p>
        <Link href={detailsUrl} className="text-blue-600">Back to the quiz</Link>
      </div>
    );
  }

  const needsCode = !!quiz.accessCode && accessCode === null;
  return (
    <div id="wd-take-quiz" className="max-w-5xl">
      <h1 className="mb-2 text-2xl font-semibold">{quiz.title}</h1>
      {quiz.webcamRequired && (
        <p className="mb-3 rounded border border-yellow-300 bg-yellow-50 px-3 py-2 text-sm text-yellow-900">
          Your instructor requires a webcam for this quiz.
        </p>
      )}
      {error && (
        <p role="alert" className="mb-4 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}{" "}
          <Link href={detailsUrl} className="underline">
            Back to the quiz
          </Link>
        </p>
      )}
      {needsCode ? (
        <form
          className="max-w-sm"
          onSubmit={async (e) => {
            e.preventDefault();
            const code = codeInput.trim();
            if (!code) {
              setError("Enter the access code.");
              return;
            }
            try {
              await client.checkAccessCode(quizId, code);
              setError("");
              setAccessCode(code);
            } catch (err) {
              setError(client.errorMessage(err, "Incorrect access code"));
            }
          }}
        >
          <label htmlFor="wd-access-code" className="mb-1 block text-sm font-medium">
            This quiz requires an access code
          </label>
          <input
            id="wd-access-code"
            placeholder="Access code"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            className="mb-2 w-full rounded border border-neutral-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded border border-red-600 bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700"
          >
            Begin
          </button>
        </form>
      ) : (
        <QuizTaker quiz={quiz} onSubmit={submit} submitting={submitting} />
      )}
    </div>
  );
}

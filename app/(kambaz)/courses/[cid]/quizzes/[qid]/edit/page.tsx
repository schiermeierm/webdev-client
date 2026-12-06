"use client";

import "@/app/labs/lab2/tailwind/utilities.css";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import { useQuizzesStore, type Quiz } from "../../../../../store/quizzesStore";
import * as client from "../../client";
import useQuiz from "../../useQuiz";
import { canEditQuizzes, quizPoints } from "../../utils";
import DetailsEditor from "./DetailsEditor";
import QuestionsEditor from "./QuestionsEditor";

type Tab = "details" | "questions";

function QuizEditor() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser } = useAccountContext();
  const canEdit = canEditQuizzes(currentUser?.role);
  const updateQuizInStore = useQuizzesStore((state) => state.updateQuiz);
  const { quiz: saved, error: loadError } = useQuiz(quizId);
  // A local draft: nothing reaches the server until Save.
  const [draft, setDraft] = useState<Quiz | null>(null);
  const [tab, setTab] = useState<Tab>(
    searchParams.get("tab") === "questions" ? "questions" : "details",
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const quiz = draft ?? saved;

  useEffect(() => {
    if (currentUser && !canEdit) router.replace(`/courses/${courseId}/quizzes/${quizId}`);
  }, [currentUser, canEdit, router, courseId, quizId]);

  const listUrl = `/courses/${courseId}/quizzes`;
  const save = async (publish: boolean) => {
    if (!quiz) return;
    if (!quiz.title.trim()) {
      setTab("details");
      setError("The quiz needs a title.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const result = await client.updateQuiz(publish ? { ...quiz, published: true } : quiz);
      updateQuizInStore(result);
      router.push(publish ? listUrl : `${listUrl}/${quizId}`);
    } catch (e) {
      setError(client.errorMessage(e, "Unable to save the quiz"));
      setSaving(false);
    }
  };

  if (loadError && !quiz) return <p role="alert" className="text-red-700">{loadError}</p>;
  if (!quiz || !canEdit) return <p className="text-neutral-600">Loading quiz…</p>;

  const tabClass = (t: Tab) =>
    `-mb-px rounded-t border px-4 py-2 text-sm ${
      tab === t
        ? "border-neutral-300 border-b-white bg-white font-semibold text-neutral-900"
        : "border-transparent text-red-600 hover:bg-neutral-100"
    }`;

  return (
    <div id="wd-quiz-editor" className="max-w-4xl">
      <div className="mb-3 flex flex-wrap items-center justify-end gap-4 text-sm">
        <span>
          Points <strong>{quizPoints(quiz)}</strong>
        </span>
        <span>{quiz.published ? "✅ Published" : "🚫 Not Published"}</span>
      </div>
      <div role="tablist" aria-label="Quiz editor" className="mb-4 flex gap-1 border-b border-neutral-300">
        <button
          type="button"
          role="tab"
          id="wd-quiz-details-tab"
          aria-selected={tab === "details"}
          onClick={() => setTab("details")}
          className={tabClass("details")}
        >
          Details
        </button>
        <button
          type="button"
          role="tab"
          id="wd-quiz-questions-tab"
          aria-selected={tab === "questions"}
          onClick={() => setTab("questions")}
          className={tabClass("questions")}
        >
          Questions
        </button>
      </div>

      {tab === "details" ? (
        <DetailsEditor quiz={quiz} setQuiz={setDraft} />
      ) : (
        <QuestionsEditor quiz={quiz} setQuiz={setDraft} />
      )}

      {error && (
        <p role="alert" className="mt-4 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      <hr className="my-4 border-neutral-300" />
      <div className="flex flex-wrap justify-end gap-2">
        <button
          id="wd-quiz-cancel"
          type="button"
          onClick={() => router.push(listUrl)}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm hover:bg-neutral-200"
        >
          Cancel
        </button>
        <button
          id="wd-quiz-save-publish"
          type="button"
          disabled={saving}
          onClick={() => save(true)}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm hover:bg-neutral-200 disabled:opacity-60"
        >
          Save &amp; Publish
        </button>
        <button
          id="wd-quiz-save"
          type="button"
          disabled={saving}
          onClick={() => save(false)}
          className="rounded border border-red-600 bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700 disabled:opacity-60"
        >
          Save
        </button>
      </div>
    </div>
  );
}

export default function QuizEditorPage() {
  return (
    <Suspense fallback={<p className="text-neutral-600">Loading quiz…</p>}>
      <QuizEditor />
    </Suspense>
  );
}

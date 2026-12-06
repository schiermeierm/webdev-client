"use client";

import "@/app/labs/lab2/tailwind/utilities.css";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaPlus, FaCaretDown } from "react-icons/fa";
import { IoEllipsisVertical, IoRocketOutline } from "react-icons/io5";
import { useAccountContext } from "../../../account/AccountContext";
import {
  useQuizzesStore,
  type LatestAttemptSummary,
  type Quiz,
} from "../../../store/quizzesStore";
import * as client from "./client";
import { availabilityText, canEditQuizzes, formatDate, quizPoints } from "./utils";

type SortKey = "name" | "dueDate" | "availableDate";
const SORT_LABELS: Record<SortKey, string> = {
  name: "Name",
  dueDate: "Due date",
  availableDate: "Available date",
};

function sortQuizzes(quizzes: Quiz[], key: SortKey | null) {
  if (!key) return quizzes;
  return [...quizzes].sort((a, b) => {
    if (key === "name") return a.title.localeCompare(b.title, undefined, { numeric: true });
    // Quizzes without a date go last.
    const av = a[key] ? new Date(a[key]).getTime() : Infinity;
    const bv = b[key] ? new Date(b[key]).getTime() : Infinity;
    return av - bv;
  });
}

function QuizContextMenu({
  quiz,
  onEdit,
  onDelete,
  onTogglePublish,
  onSort,
}: {
  quiz: Quiz;
  onEdit: () => void;
  onDelete: () => void;
  onTogglePublish: () => void;
  onSort: (key: SortKey) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const item = "block w-full px-4 py-2 text-left text-sm hover:bg-neutral-100";
  const pick = (action: () => void) => () => {
    setOpen(false);
    action();
  };
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="wd-quiz-context-menu-btn rounded p-1 hover:bg-neutral-200"
        aria-label={`Actions for ${quiz.title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <IoEllipsisVertical className="text-xl" />
      </button>
      {open && (
        <div
          role="menu"
          className="wd-quiz-context-menu absolute right-0 z-10 mt-1 w-52 rounded border border-neutral-300 bg-white py-1 shadow-lg"
        >
          <button type="button" role="menuitem" className={item} onClick={pick(onEdit)}>
            Edit
          </button>
          <button
            type="button"
            role="menuitem"
            className={`${item} text-red-600`}
            onClick={pick(onDelete)}
          >
            Delete
          </button>
          <button type="button" role="menuitem" className={item} onClick={pick(onTogglePublish)}>
            {quiz.published ? "Unpublish" : "Publish"}
          </button>
          <div className="mt-1 border-t border-neutral-200 px-4 pt-2 pb-1 text-xs font-semibold text-neutral-500 uppercase">
            Sort quizzes by
          </div>
          {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
            <button
              key={key}
              type="button"
              role="menuitem"
              className={`${item} ps-6`}
              onClick={pick(() => onSort(key))}
            >
              {SORT_LABELS[key]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Quizzes() {
  const { cid } = useParams();
  const courseId = String(cid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const canEdit = canEditQuizzes(currentUser?.role);
  const allQuizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const addQuizToStore = useQuizzesStore((state) => state.addQuiz);
  const updateQuizInStore = useQuizzesStore((state) => state.updateQuiz);
  const deleteQuizInStore = useQuizzesStore((state) => state.deleteQuiz);
  const [scores, setScores] = useState<LatestAttemptSummary[]>([]);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    client
      .findQuizzesForCourse(courseId)
      .then(setQuizzes)
      .catch(() => setQuizzes([]))
      .finally(() => setLoaded(true));
  }, [courseId, setQuizzes]);
  // Students see the score of their last attempt on each quiz.
  useEffect(() => {
    if (!currentUser || canEdit) return;
    client.findMyLatestAttemptsForCourse(courseId).then(setScores).catch(() => setScores([]));
  }, [courseId, currentUser, canEdit]);

  const quizzes = useMemo(
    () => sortQuizzes(allQuizzes.filter((q) => q.course === courseId), sortKey),
    [allQuizzes, courseId, sortKey],
  );

  const addQuiz = async () => {
    setError("");
    try {
      const quiz = await client.createQuizForCourse(courseId);
      addQuizToStore(quiz);
      router.push(`/courses/${courseId}/quizzes/${quiz._id}/edit`);
    } catch (e) {
      setError(client.errorMessage(e, "Unable to create a quiz"));
    }
  };
  const togglePublish = async (quiz: Quiz) => {
    setError("");
    try {
      updateQuizInStore(await client.updateQuiz({ ...quiz, published: !quiz.published }));
    } catch (e) {
      setError(client.errorMessage(e, "Unable to change the quiz"));
    }
  };
  const removeQuiz = async (quiz: Quiz) => {
    if (!window.confirm(`Delete the quiz "${quiz.title}"? Student attempts are deleted too.`)) return;
    setError("");
    try {
      await client.deleteQuiz(quiz._id);
      deleteQuizInStore(quiz._id);
    } catch (e) {
      setError(client.errorMessage(e, "Unable to delete the quiz"));
    }
  };

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 text-2xl font-semibold">Quizzes</h1>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="wd-quiz-sort" className="text-sm text-neutral-600">
            Sort by
          </label>
          <select
            id="wd-quiz-sort"
            value={sortKey ?? ""}
            onChange={(e) => setSortKey((e.target.value || null) as SortKey | null)}
            className="rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          >
            <option value="">Created order</option>
            {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {SORT_LABELS[key]}
              </option>
            ))}
          </select>
          {canEdit && (
            <button
              id="wd-add-quiz"
              type="button"
              onClick={addQuiz}
              className="inline-flex items-center gap-1 rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
            >
              <FaPlus /> Quiz
            </button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className="mb-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      <div className="border border-neutral-300">
        <h2 className="m-0 flex items-center gap-2 bg-neutral-200 p-3 text-base font-semibold">
          <FaCaretDown /> Assignment Quizzes
        </h2>
        {loaded && quizzes.length === 0 ? (
          <p id="wd-quizzes-empty" className="m-0 p-6 text-center text-sm text-neutral-600">
            {canEdit ? (
              <>
                No quizzes yet. Click <strong>+ Quiz</strong> to add the first quiz to this course.
              </>
            ) : (
              "No quizzes are available in this course yet."
            )}
          </p>
        ) : (
          <ul id="wd-quiz-list" className="m-0 list-none p-0">
            {quizzes.map((quiz) => {
              const score = scores.find((s) => s.quiz === quiz._id);
              return (
                <li
                  key={quiz._id}
                  className={`wd-quiz-list-item flex items-center gap-3 border-b border-l-[3px] border-neutral-300 p-3 ps-2 ${
                    quiz.published ? "border-l-green-600" : "border-l-neutral-300"
                  }`}
                >
                  <IoRocketOutline
                    className={`shrink-0 text-xl ${quiz.published ? "text-green-700" : "text-neutral-400"}`}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/courses/${courseId}/quizzes/${quiz._id}`}
                      className="wd-quiz-link font-semibold text-neutral-900 no-underline hover:underline"
                    >
                      {quiz.title}
                    </Link>
                    <div className="mt-1 text-sm text-neutral-600">
                      <span className="font-semibold">{availabilityText(quiz)}</span>
                      {" | "}
                      <span className="font-semibold">Due</span> {formatDate(quiz.dueDate)}
                      {" | "}
                      {quizPoints(quiz)} pts
                      {" | "}
                      {quiz.questions.length} Question{quiz.questions.length === 1 ? "" : "s"}
                      {!canEdit && (
                        <>
                          {" | "}
                          <span className="wd-quiz-score font-semibold text-neutral-900">
                            {score ? `Score: ${score.score} / ${score.totalPoints}` : "Not taken"}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  {canEdit && (
                    <>
                      <button
                        type="button"
                        className="wd-quiz-publish shrink-0 text-lg"
                        title={quiz.published ? "Published — click to unpublish" : "Unpublished — click to publish"}
                        aria-label={quiz.published ? `Unpublish ${quiz.title}` : `Publish ${quiz.title}`}
                        onClick={() => togglePublish(quiz)}
                      >
                        {quiz.published ? "✅" : "🚫"}
                      </button>
                      <QuizContextMenu
                        quiz={quiz}
                        onEdit={() => router.push(`/courses/${courseId}/quizzes/${quiz._id}`)}
                        onDelete={() => removeQuiz(quiz)}
                        onTogglePublish={() => togglePublish(quiz)}
                        onSort={setSortKey}
                      />
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

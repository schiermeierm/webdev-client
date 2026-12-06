"use client";

import { useState } from "react";
import { FaPencilAlt, FaPlus, FaTrash } from "react-icons/fa";
import type { Question, Quiz } from "../../../../../store/quizzesStore";
import { RichTextView } from "../../RichText";
import { QUESTION_TYPES, newQuestion, quizPoints } from "../../utils";
import QuestionEditor from "./QuestionEditor";

function QuestionPreview({ question }: { question: Question }) {
  return (
    <div className="px-4 py-3 text-sm">
      <RichTextView html={question.question} className="mb-2" />
      {question.type === "MULTIPLE_CHOICE" && (
        <ul className="m-0 list-none p-0">
          {question.choices.map((c) => (
            <li key={c._id} className={c.correct ? "font-semibold text-green-700" : ""}>
              {c.correct ? "✓ " : "○ "}
              {c.text}
            </li>
          ))}
        </ul>
      )}
      {question.type === "TRUE_FALSE" && (
        <p className="m-0 font-semibold text-green-700">✓ {question.correctAnswer ? "True" : "False"}</p>
      )}
      {question.type === "FILL_IN_BLANK" && (
        <p className="m-0">
          Accepted answers:{" "}
          <span className="font-semibold text-green-700">{question.answers.join(", ") || "—"}</span>
          {question.caseInsensitive ? " (case insensitive)" : " (case sensitive)"}
        </p>
      )}
    </div>
  );
}

export default function QuestionsEditor({
  quiz,
  setQuiz,
}: {
  quiz: Quiz;
  setQuiz: (quiz: Quiz) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const addQuestion = () => {
    // New questions are added at the bottom, shown in preview mode.
    setQuiz({ ...quiz, questions: [...quiz.questions, newQuestion()] });
  };
  const saveQuestion = (question: Question) => {
    setQuiz({
      ...quiz,
      questions: quiz.questions.map((q) => (q._id === question._id ? question : q)),
    });
    setEditingId(null);
  };
  const removeQuestion = (questionId: string) => {
    setQuiz({ ...quiz, questions: quiz.questions.filter((q) => q._id !== questionId) });
    if (editingId === questionId) setEditingId(null);
  };

  return (
    <div id="wd-quiz-questions-editor">
      <p className="mb-4 text-right text-sm">
        Points <strong id="wd-quiz-questions-points">{quizPoints(quiz)}</strong>
      </p>
      {quiz.questions.length === 0 && (
        <p className="rounded border border-dashed border-neutral-400 p-6 text-center text-sm text-neutral-600">
          This quiz has no questions yet. Click <strong>+ New Question</strong> to add one.
        </p>
      )}
      <ol className="m-0 list-none space-y-4 p-0">
        {quiz.questions.map((question, index) => (
          <li key={question._id}>
            {editingId === question._id ? (
              <QuestionEditor
                question={question}
                number={index + 1}
                onSave={saveQuestion}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div className="wd-question-preview rounded border border-neutral-300">
                <div className="flex flex-wrap items-center gap-2 bg-neutral-100 px-4 py-2">
                  <span className="font-semibold">
                    Question {index + 1}: {question.title}
                  </span>
                  <span className="text-xs text-neutral-600">{QUESTION_TYPES[question.type]}</span>
                  <span className="ms-auto text-sm">{question.points} pts</span>
                  <button
                    type="button"
                    onClick={() => setEditingId(question._id)}
                    aria-label={`Edit question ${index + 1}`}
                    className="wd-edit-question inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-2 py-1 text-xs hover:bg-neutral-200"
                  >
                    <FaPencilAlt /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeQuestion(question._id)}
                    aria-label={`Delete question ${index + 1}`}
                    className="rounded border border-neutral-300 bg-white px-2 py-1 text-xs text-red-600 hover:bg-neutral-200"
                  >
                    <FaTrash />
                  </button>
                </div>
                <QuestionPreview question={question} />
              </div>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex justify-center">
        <button
          id="wd-new-question"
          type="button"
          onClick={addQuestion}
          className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm hover:bg-neutral-200"
        >
          <FaPlus /> New Question
        </button>
      </div>
    </div>
  );
}

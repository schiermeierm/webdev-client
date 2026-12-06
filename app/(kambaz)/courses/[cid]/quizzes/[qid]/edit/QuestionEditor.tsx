"use client";

import { useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import type { Question, QuestionType } from "../../../../../store/quizzesStore";
import { RichTextEditor } from "../../RichText";
import { QUESTION_TYPES, newId } from "../../utils";

const input = "w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm";

// Things that would make a question impossible to answer correctly.
export function questionProblems(q: Question): string[] {
  const problems: string[] = [];
  if (q.type === "MULTIPLE_CHOICE") {
    const filled = q.choices.filter((c) => c.text.trim());
    if (filled.length < 2) problems.push("Add at least two choices.");
    if (!q.choices.some((c) => c.correct && c.text.trim())) problems.push("Mark one filled-in choice as correct.");
  }
  if (q.type === "FILL_IN_BLANK" && !q.answers.some((a) => a.trim())) {
    problems.push("Add at least one possible correct answer.");
  }
  return problems;
}

// Edit mode for one question; changes stay local until "Update Question".
export default function QuestionEditor({
  question,
  number,
  onSave,
  onCancel,
}: {
  question: Question;
  number: number;
  onSave: (question: Question) => void;
  onCancel: () => void;
}) {
  const [q, setQ] = useState<Question>(question);
  const [problems, setProblems] = useState<string[]>([]);
  const prefix = `wd-question-${number}`;

  const setType = (type: QuestionType) => {
    const next = { ...q, type };
    if (type === "MULTIPLE_CHOICE" && next.choices.length === 0) {
      next.choices = [
        { _id: newId(), text: "", correct: true },
        { _id: newId(), text: "", correct: false },
      ];
    }
    if (type === "TRUE_FALSE" && next.correctAnswer === undefined) next.correctAnswer = true;
    if (type === "FILL_IN_BLANK" && next.answers.length === 0) next.answers = [""];
    setQ(next);
  };
  const save = () => {
    const cleaned: Question = {
      ...q,
      title: q.title.trim() || "Question",
      choices: q.choices.filter((c) => c.text.trim()),
      answers: q.answers.filter((a) => a.trim()),
    };
    const found = questionProblems(q);
    setProblems(found);
    if (found.length === 0) onSave(cleaned);
  };

  return (
    <div className="wd-question-editor rounded border border-neutral-400 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-300 bg-neutral-50 p-3">
        <label htmlFor={`${prefix}-title`} className="sr-only">
          Question title
        </label>
        <input
          id={`${prefix}-title`}
          placeholder="Question title"
          value={q.title}
          onChange={(e) => setQ({ ...q, title: e.target.value })}
          className="min-w-0 flex-1 rounded border border-neutral-300 px-3 py-1.5 text-sm"
        />
        <label htmlFor={`${prefix}-type`} className="sr-only">
          Question type
        </label>
        <select
          id={`${prefix}-type`}
          value={q.type}
          onChange={(e) => setType(e.target.value as QuestionType)}
          className="rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm"
        >
          {Object.entries(QUESTION_TYPES).map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
        <label htmlFor={`${prefix}-points`} className="ms-auto text-sm">
          pts:
        </label>
        <input
          id={`${prefix}-points`}
          type="number"
          min={0}
          value={q.points}
          onChange={(e) => setQ({ ...q, points: Math.max(0, parseInt(e.target.value) || 0) })}
          className="w-20 rounded border border-neutral-300 px-2 py-1.5 text-right text-sm"
        />
      </div>

      <div className="p-4">
        <p className="m-0 mb-3 text-sm text-neutral-600">
          {q.type === "MULTIPLE_CHOICE" &&
            "Enter your question and multiple answers, then select the one correct answer."}
          {q.type === "TRUE_FALSE" &&
            "Enter your question text, then select if True or False is the correct answer."}
          {q.type === "FILL_IN_BLANK" &&
            "Enter your question text, then define all possible correct answers for the blank."}
        </p>
        <span className="mb-1 block text-sm font-semibold">Question:</span>
        <div className="mb-4">
          <RichTextEditor
            id={`${prefix}-text`}
            ariaLabel="Question text"
            value={q.question}
            onChange={(html) => setQ({ ...q, question: html })}
          />
        </div>

        <span className="mb-2 block text-sm font-semibold">Answers:</span>
        {q.type === "MULTIPLE_CHOICE" && (
          <fieldset className="m-0 border-0 p-0">
            <legend className="sr-only">Choices; select the correct one</legend>
            {q.choices.map((choice, i) => (
              <div key={choice._id} className="mb-2 flex items-center gap-2">
                <input
                  type="radio"
                  id={`${prefix}-correct-${i}`}
                  name={`${prefix}-correct`}
                  checked={choice.correct}
                  onChange={() =>
                    setQ({
                      ...q,
                      choices: q.choices.map((c) => ({ ...c, correct: c._id === choice._id })),
                    })
                  }
                  className="h-4 w-4"
                />
                <label
                  htmlFor={`${prefix}-correct-${i}`}
                  className={`w-36 shrink-0 text-sm ${choice.correct ? "font-semibold text-green-700" : ""}`}
                >
                  {choice.correct ? "Correct Answer" : "Possible Answer"}
                </label>
                <textarea
                  aria-label={`Choice ${i + 1}`}
                  placeholder={`Choice ${i + 1}`}
                  rows={1}
                  value={choice.text}
                  onChange={(e) =>
                    setQ({
                      ...q,
                      choices: q.choices.map((c) =>
                        c._id === choice._id ? { ...c, text: e.target.value } : c,
                      ),
                    })
                  }
                  className={`${input} ${choice.correct ? "border-green-600" : ""}`}
                />
                <button
                  type="button"
                  aria-label={`Remove choice ${i + 1}`}
                  title="Remove choice"
                  onClick={() => {
                    const rest = q.choices.filter((c) => c._id !== choice._id);
                    if (choice.correct && rest.length) rest[0] = { ...rest[0], correct: true };
                    setQ({ ...q, choices: rest });
                  }}
                  className="p-2 text-red-600 hover:text-red-800"
                >
                  <FaTrash />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setQ({
                  ...q,
                  choices: [
                    ...q.choices,
                    { _id: newId(), text: "", correct: q.choices.length === 0 },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-sm text-red-600 hover:underline"
            >
              <FaPlus /> Add Another Answer
            </button>
          </fieldset>
        )}

        {q.type === "TRUE_FALSE" && (
          <fieldset className="m-0 border-0 p-0">
            <legend className="sr-only">Correct answer</legend>
            {[true, false].map((value) => (
              <div key={String(value)} className="mb-2 flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  id={`${prefix}-tf-${value}`}
                  name={`${prefix}-tf`}
                  checked={q.correctAnswer === value}
                  onChange={() => setQ({ ...q, correctAnswer: value })}
                  className="h-4 w-4"
                />
                <label
                  htmlFor={`${prefix}-tf-${value}`}
                  className={q.correctAnswer === value ? "font-semibold text-green-700" : ""}
                >
                  {value ? "True" : "False"}
                </label>
              </div>
            ))}
          </fieldset>
        )}

        {q.type === "FILL_IN_BLANK" && (
          <div>
            {q.answers.map((answer, i) => (
              <div key={i} className="mb-2 flex items-center gap-2">
                <label htmlFor={`${prefix}-blank-${i}`} className="w-36 shrink-0 text-sm">
                  Possible Answer
                </label>
                <input
                  id={`${prefix}-blank-${i}`}
                  placeholder="A correct answer"
                  value={answer}
                  onChange={(e) =>
                    setQ({
                      ...q,
                      answers: q.answers.map((a, j) => (j === i ? e.target.value : a)),
                    })
                  }
                  className={input}
                />
                <button
                  type="button"
                  aria-label={`Remove possible answer ${i + 1}`}
                  title="Remove answer"
                  onClick={() => setQ({ ...q, answers: q.answers.filter((_, j) => j !== i) })}
                  className="p-2 text-red-600 hover:text-red-800"
                >
                  <FaTrash />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setQ({ ...q, answers: [...q.answers, ""] })}
              className="mb-3 inline-flex items-center gap-1 text-sm text-red-600 hover:underline"
            >
              <FaPlus /> Add Another Answer
            </button>
            <div className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                id={`${prefix}-case`}
                checked={q.caseInsensitive}
                onChange={(e) => setQ({ ...q, caseInsensitive: e.target.checked })}
                className="h-4 w-4"
              />
              <label htmlFor={`${prefix}-case`}>Case insensitive (ignore upper/lower case)</label>
            </div>
          </div>
        )}

        {problems.length > 0 && (
          <ul role="alert" className="mt-3 mb-0 rounded bg-red-100 px-6 py-2 text-sm text-red-800">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex justify-end gap-2 border-t border-neutral-300 p-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm hover:bg-neutral-200"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          className="wd-update-question rounded border border-red-600 bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700"
        >
          Update Question
        </button>
      </div>
    </div>
  );
}

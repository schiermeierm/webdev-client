"use client";

import { FaCheck, FaTimes } from "react-icons/fa";
import type { Attempt, Question, Quiz } from "../../../store/quizzesStore";
import { RichTextView } from "./RichText";
import { formatDate } from "./utils";

function answerText(question: Question, answer: string) {
  if (!answer) return "(no answer)";
  if (question.type === "MULTIPLE_CHOICE") {
    return question.choices.find((c) => c._id === answer)?.text ?? "(no answer)";
  }
  if (question.type === "TRUE_FALSE") return answer === "true" ? "True" : "False";
  return answer;
}

// One attempt's answers, each marked correct (green ✓) or incorrect (red ✗). Read only.
export default function AttemptResults({
  quiz,
  attempt,
  heading,
}: {
  quiz: Quiz;
  attempt: Attempt;
  heading: string;
}) {
  const key = attempt.answerKey ?? null;
  return (
    <section id="wd-attempt-results" aria-labelledby="wd-attempt-results-title" className="mt-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-neutral-300 pb-2">
        <h2 id="wd-attempt-results-title" className="m-0 text-xl font-semibold">
          {heading}
        </h2>
        <div className="text-sm text-neutral-600">
          {attempt.attemptNumber ? `Attempt ${attempt.attemptNumber} · ` : ""}
          Submitted {formatDate(attempt.submittedAt)}
        </div>
      </div>
      <p id="wd-attempt-score" className="mb-4 text-lg">
        Score:{" "}
        <strong>
          {attempt.score} / {attempt.totalPoints}
        </strong>
      </p>
      <ol className="m-0 list-none space-y-4 p-0">
        {quiz.questions.map((question, index) => {
          const given = attempt.answers.find((a) => a.questionId === question._id);
          const correct = !!given?.correct;
          return (
            <li
              key={question._id}
              className={`wd-attempt-question rounded border-l-4 border border-neutral-300 ${
                correct ? "border-l-green-600" : "border-l-red-600"
              }`}
            >
              <div className="flex items-center justify-between gap-2 bg-neutral-100 px-4 py-2">
                <span className="font-semibold">
                  Question {index + 1}
                  {question.title ? `: ${question.title}` : ""}
                </span>
                <span className="text-sm">
                  {given?.pointsEarned ?? 0} / {question.points} pts
                </span>
              </div>
              <div className="px-4 py-3">
                <RichTextView html={question.question} className="mb-3" />
                <p
                  className={`m-0 flex items-center gap-2 text-sm font-medium ${
                    correct ? "text-green-700" : "text-red-700"
                  }`}
                >
                  {correct ? <FaCheck aria-hidden /> : <FaTimes aria-hidden />}
                  <span className="sr-only">{correct ? "Correct." : "Incorrect."}</span>
                  Your answer: {answerText(question, given?.answer ?? "")}
                </p>
                {!correct && key?.[question._id] !== undefined && (
                  <p className="m-0 mt-1 text-sm text-neutral-700">
                    Correct answer: <strong>{key[question._id]}</strong>
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

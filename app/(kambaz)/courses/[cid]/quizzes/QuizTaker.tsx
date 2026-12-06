"use client";

import { useEffect, useRef, useState } from "react";
import type { Question, Quiz } from "../../../store/quizzesStore";
import { RichTextView } from "./RichText";
import { quizPoints, shuffled } from "./utils";

type Answers = Record<string, string>;

function QuestionCard({
  question,
  number,
  answer,
  onAnswer,
  choiceOrder,
}: {
  question: Question;
  number: number;
  answer: string;
  onAnswer: (value: string) => void;
  choiceOrder: string[];
}) {
  const name = `wd-take-q${number}`;
  const choices = choiceOrder
    .map((id) => question.choices.find((c) => c._id === id))
    .filter((c): c is Question["choices"][number] => !!c);
  return (
    <div className="wd-take-question rounded border border-neutral-300">
      <div className="flex items-center justify-between bg-neutral-100 px-4 py-2">
        <h3 className="m-0 text-base font-semibold">
          Question {number}
          {question.title ? `: ${question.title}` : ""}
        </h3>
        <span className="text-sm">{question.points} pts</span>
      </div>
      <div className="px-4 py-3">
        <RichTextView html={question.question} className="mb-3" />
        {question.type === "MULTIPLE_CHOICE" && (
          <fieldset className="m-0 border-0 p-0">
            <legend className="sr-only">Choose one answer</legend>
            {choices.map((choice) => (
              <div key={choice._id} className="border-t border-neutral-200 py-2">
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="radio"
                    name={name}
                    value={choice._id}
                    checked={answer === choice._id}
                    onChange={() => onAnswer(choice._id)}
                    className="h-4 w-4"
                  />
                  {choice.text}
                </label>
              </div>
            ))}
          </fieldset>
        )}
        {question.type === "TRUE_FALSE" && (
          <fieldset className="m-0 border-0 p-0">
            <legend className="sr-only">True or false</legend>
            {["true", "false"].map((value) => (
              <div key={value} className="border-t border-neutral-200 py-2">
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="radio"
                    name={name}
                    value={value}
                    checked={answer === value}
                    onChange={() => onAnswer(value)}
                    className="h-4 w-4"
                  />
                  {value === "true" ? "True" : "False"}
                </label>
              </div>
            ))}
          </fieldset>
        )}
        {question.type === "FILL_IN_BLANK" && (
          <div>
            <label htmlFor={`${name}-blank`} className="mb-1 block text-sm font-medium">
              Your answer
            </label>
            <input
              id={`${name}-blank`}
              placeholder="Type your answer"
              value={answer}
              onChange={(e) => onAnswer(e.target.value)}
              className="w-full max-w-md rounded border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        )}
      </div>
    </div>
  );
}

const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// Shows a quiz for answering. Used by students (stored attempt) and by faculty preview.
export default function QuizTaker({
  quiz,
  onSubmit,
  submitting,
}: {
  quiz: Quiz;
  onSubmit: (answers: Answers) => void;
  submitting: boolean;
}) {
  const [answers, setAnswers] = useState<Answers>({});
  const [current, setCurrent] = useState(0);
  // With Lock Questions After Answering, questions already left behind cannot be revisited.
  const [lockedBefore, setLockedBefore] = useState(0);
  const [choiceOrders] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(
      quiz.questions.map((q) => {
        const ids = q.choices.map((c) => c._id);
        return [q._id, quiz.shuffleAnswers ? shuffled(ids) : ids];
      }),
    ),
  );
  const [startedAt] = useState(() => Date.now());
  const limitSeconds = quiz.timeLimit > 0 ? quiz.timeLimit * 60 : 0;
  const [remaining, setRemaining] = useState(limitSeconds);

  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  const submittedRef = useRef(false);
  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    onSubmit(answersRef.current);
  };
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  });
  useEffect(() => {
    if (!submitting) submittedRef.current = false;
  }, [submitting]);

  // Time limit: count down and submit automatically when time is up.
  useEffect(() => {
    if (!limitSeconds) return;
    const timer = setInterval(() => {
      const left = Math.max(0, limitSeconds - Math.floor((Date.now() - startedAt) / 1000));
      setRemaining(left);
      if (left === 0) {
        clearInterval(timer);
        submitRef.current();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [limitSeconds, startedAt]);

  const questions = quiz.questions;
  const oneAtATime = quiz.oneQuestionAtATime;
  const lock = quiz.lockQuestionsAfterAnswering;
  const answeredCount = questions.filter((q) => answers[q._id]?.trim()).length;
  const goTo = (index: number) => {
    if (lock && index < lockedBefore) return;
    if (lock && index > current) setLockedBefore(index);
    setCurrent(index);
  };
  const setAnswer = (questionId: string, value: string) =>
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  const confirmSubmit = () => {
    const unanswered = questions.length - answeredCount;
    if (
      unanswered > 0 &&
      !window.confirm(`${unanswered} question${unanswered === 1 ? " is" : "s are"} unanswered. Submit anyway?`)
    ) {
      return;
    }
    submit();
  };

  const visible = oneAtATime ? [current] : questions.map((_, i) => i);

  return (
    <div id="wd-quiz-taker" className="flex flex-col gap-6 lg:flex-row">
      <div className="min-w-0 flex-1">
        <p className="mb-4 text-sm text-neutral-600">
          {questions.length} questions · {quizPoints(quiz)} points
          {lock && oneAtATime && " · Questions lock once you move on"}
        </p>
        <div className="space-y-4">
          {visible.map((i) => (
            <QuestionCard
              key={questions[i]._id}
              question={questions[i]}
              number={i + 1}
              answer={answers[questions[i]._id] ?? ""}
              onAnswer={(value) => setAnswer(questions[i]._id, value)}
              choiceOrder={choiceOrders[questions[i]._id] ?? []}
            />
          ))}
        </div>
        {oneAtATime && (
          <div className="mt-4 flex justify-between">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              disabled={current === 0 || (lock && current - 1 < lockedBefore)}
              className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm hover:bg-neutral-200 disabled:invisible"
            >
              ◀ Previous
            </button>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              disabled={current >= questions.length - 1}
              className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm hover:bg-neutral-200 disabled:invisible"
            >
              Next ▶
            </button>
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 rounded border border-neutral-300 p-3">
          <span className="text-sm text-neutral-600">
            {answeredCount} of {questions.length} answered
          </span>
          <button
            id="wd-submit-quiz"
            type="button"
            disabled={submitting}
            onClick={confirmSubmit}
            className="rounded border border-red-600 bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700 disabled:opacity-60"
          >
            {submitting ? "Submitting…" : "Submit Quiz"}
          </button>
        </div>
      </div>
      <aside className="w-full shrink-0 lg:w-56" aria-label="Quiz progress">
        {limitSeconds > 0 && (
          <p
            role="timer"
            aria-live="off"
            className={`mb-4 rounded border px-3 py-2 text-sm ${
              remaining <= 60 ? "border-red-600 text-red-700" : "border-neutral-300"
            }`}
          >
            Time remaining: <strong>{formatClock(remaining)}</strong>
          </p>
        )}
        <h2 className="mb-2 text-sm font-semibold">Questions</h2>
        <ol className="m-0 list-none space-y-1 p-0 text-sm">
          {questions.map((q, i) => {
            const isLocked = oneAtATime && lock && i < lockedBefore;
            return (
              <li key={q._id}>
                <button
                  type="button"
                  disabled={!oneAtATime || isLocked}
                  onClick={() => goTo(i)}
                  className={`w-full rounded px-2 py-1 text-left ${
                    oneAtATime && i === current ? "bg-neutral-200 font-semibold" : ""
                  } ${oneAtATime && !isLocked ? "text-red-600 hover:bg-neutral-100" : "text-neutral-600"}`}
                >
                  {answers[q._id]?.trim() ? "● " : "○ "}Question {i + 1}
                  {isLocked ? " 🔒" : ""}
                </button>
              </li>
            );
          })}
        </ol>
      </aside>
    </div>
  );
}

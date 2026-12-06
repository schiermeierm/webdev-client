"use client";

import type { Quiz } from "../../../../../store/quizzesStore";
import { RichTextEditor } from "../../RichText";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  fromLocalInput,
  quizPoints,
  toLocalInput,
} from "../../utils";

const input = "w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm";
const label = "text-sm font-medium md:pt-2 md:text-right";
const row = "mb-4 grid grid-cols-1 items-start gap-2 md:grid-cols-12 md:gap-4";

function Toggle({
  id,
  text,
  checked,
  onChange,
}: {
  id: string;
  text: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="mb-2 flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4"
      />
      <label htmlFor={id} className="cursor-pointer">
        {text}
      </label>
    </div>
  );
}

export default function DetailsEditor({
  quiz,
  setQuiz,
}: {
  quiz: Quiz;
  setQuiz: (quiz: Quiz) => void;
}) {
  const set = <K extends keyof Quiz>(key: K, value: Quiz[K]) => setQuiz({ ...quiz, [key]: value });
  return (
    <div id="wd-quiz-details-editor">
      <label htmlFor="wd-quiz-title-input" className="mb-1 block text-sm font-medium">
        Title
      </label>
      <input
        id="wd-quiz-title-input"
        placeholder="Quiz title"
        value={quiz.title}
        onChange={(e) => set("title", e.target.value)}
        className={`${input} mb-4`}
      />

      <span className="mb-1 block text-sm font-medium">Quiz Instructions</span>
      <div className="mb-6">
        <RichTextEditor
          id="wd-quiz-description"
          ariaLabel="Quiz instructions"
          value={quiz.description}
          onChange={(html) => set("description", html)}
        />
      </div>

      <div className={row}>
        <label htmlFor="wd-quiz-type" className={`${label} md:col-span-3`}>
          Quiz Type
        </label>
        <div className="md:col-span-6">
          <select
            id="wd-quiz-type"
            value={quiz.quizType}
            onChange={(e) => set("quizType", e.target.value as Quiz["quizType"])}
            className={input}
          >
            {Object.entries(QUIZ_TYPES).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={row}>
        <label htmlFor="wd-quiz-points" className={`${label} md:col-span-3`}>
          Points
        </label>
        <div className="md:col-span-6">
          <input
            id="wd-quiz-points"
            value={quizPoints(quiz)}
            readOnly
            aria-describedby="wd-quiz-points-help"
            className={`${input} bg-neutral-100 text-right`}
          />
          <p id="wd-quiz-points-help" className="m-0 mt-1 text-xs text-neutral-600">
            The sum of the question points. Change it on the Questions tab.
          </p>
        </div>
      </div>

      <div className={row}>
        <label htmlFor="wd-quiz-group" className={`${label} md:col-span-3`}>
          Assignment Group
        </label>
        <div className="md:col-span-6">
          <select
            id="wd-quiz-group"
            value={quiz.assignmentGroup}
            onChange={(e) => set("assignmentGroup", e.target.value as Quiz["assignmentGroup"])}
            className={input}
          >
            {Object.entries(ASSIGNMENT_GROUPS).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={row}>
        <span className={`${label} md:col-span-3`}>Options</span>
        <div className="md:col-span-9">
          <Toggle
            id="wd-quiz-shuffle"
            text="Shuffle Answers"
            checked={quiz.shuffleAnswers}
            onChange={(v) => set("shuffleAnswers", v)}
          />
          <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
            <input
              type="checkbox"
              id="wd-quiz-has-time-limit"
              checked={quiz.timeLimit > 0}
              onChange={(e) => set("timeLimit", e.target.checked ? 20 : 0)}
              className="h-4 w-4"
            />
            <label htmlFor="wd-quiz-has-time-limit" className="cursor-pointer">
              Time Limit
            </label>
            {quiz.timeLimit > 0 && (
              <>
                <input
                  id="wd-quiz-time-limit"
                  type="number"
                  min={1}
                  aria-label="Time limit in minutes"
                  value={quiz.timeLimit}
                  onChange={(e) => set("timeLimit", Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 rounded border border-neutral-300 px-2 py-1 text-right"
                />
                <span>Minutes</span>
              </>
            )}
          </div>
          <div className="rounded border border-neutral-300 p-3">
            <Toggle
              id="wd-quiz-multiple-attempts"
              text="Allow Multiple Attempts"
              checked={quiz.multipleAttempts}
              onChange={(v) =>
                setQuiz({
                  ...quiz,
                  multipleAttempts: v,
                  howManyAttempts: v ? Math.max(2, quiz.howManyAttempts) : 1,
                })
              }
            />
            {quiz.multipleAttempts && (
              <div className="flex items-center gap-2 ps-6 text-sm">
                <label htmlFor="wd-quiz-attempts">How Many Attempts</label>
                <input
                  id="wd-quiz-attempts"
                  type="number"
                  min={1}
                  value={quiz.howManyAttempts}
                  onChange={(e) =>
                    set("howManyAttempts", Math.max(1, parseInt(e.target.value) || 1))
                  }
                  className="w-20 rounded border border-neutral-300 px-2 py-1 text-right"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={row}>
        <label htmlFor="wd-quiz-show-correct" className={`${label} md:col-span-3`}>
          Show Correct Answers
        </label>
        <div className="md:col-span-6">
          <select
            id="wd-quiz-show-correct"
            value={quiz.showCorrectAnswers}
            onChange={(e) =>
              set("showCorrectAnswers", e.target.value as Quiz["showCorrectAnswers"])
            }
            className={input}
          >
            {Object.entries(SHOW_CORRECT_ANSWERS).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={row}>
        <label htmlFor="wd-quiz-access-code" className={`${label} md:col-span-3`}>
          Access Code
        </label>
        <div className="md:col-span-6">
          <input
            id="wd-quiz-access-code"
            placeholder="Leave blank for no access code"
            value={quiz.accessCode}
            onChange={(e) => set("accessCode", e.target.value)}
            className={input}
          />
        </div>
      </div>

      <div className={row}>
        <span className={`${label} md:col-span-3`}>Quiz Behavior</span>
        <div className="md:col-span-9">
          <Toggle
            id="wd-quiz-one-at-a-time"
            text="One Question at a Time"
            checked={quiz.oneQuestionAtATime}
            onChange={(v) => set("oneQuestionAtATime", v)}
          />
          <Toggle
            id="wd-quiz-webcam"
            text="Webcam Required"
            checked={quiz.webcamRequired}
            onChange={(v) => set("webcamRequired", v)}
          />
          <Toggle
            id="wd-quiz-lock"
            text="Lock Questions After Answering"
            checked={quiz.lockQuestionsAfterAnswering}
            onChange={(v) => set("lockQuestionsAfterAnswering", v)}
          />
        </div>
      </div>

      <div className={row}>
        <span className={`${label} md:col-span-3`}>Assign</span>
        <div className="rounded border border-neutral-300 p-4 md:col-span-9">
          <p className="m-0 mb-3 text-sm">
            <span className="font-semibold">Assign to</span> Everyone
          </p>
          <label htmlFor="wd-quiz-due" className="mb-1 block text-sm font-semibold">
            Due
          </label>
          <input
            id="wd-quiz-due"
            type="datetime-local"
            value={toLocalInput(quiz.dueDate)}
            onChange={(e) => set("dueDate", fromLocalInput(e.target.value))}
            className={`${input} mb-4`}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wd-quiz-available" className="mb-1 block text-sm font-semibold">
                Available from
              </label>
              <input
                id="wd-quiz-available"
                type="datetime-local"
                value={toLocalInput(quiz.availableDate)}
                onChange={(e) => set("availableDate", fromLocalInput(e.target.value))}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="wd-quiz-until" className="mb-1 block text-sm font-semibold">
                Until
              </label>
              <input
                id="wd-quiz-until"
                type="datetime-local"
                value={toLocalInput(quiz.untilDate)}
                onChange={(e) => set("untilDate", fromLocalInput(e.target.value))}
                className={input}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

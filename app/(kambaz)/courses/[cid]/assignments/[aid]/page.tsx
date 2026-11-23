"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import "@/app/labs/lab2/tailwind/utilities.css";
import {
  emptyAssignment,
  useAssignmentsStore,
  type Assignment,
} from "../../../../store/assignmentsStore";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../../../client";

const input = "w-full font-sans rounded border border-neutral-300 px-3 py-2 text-sm";
const label = "text-sm md:pt-2 md:text-right";
const row = "mb-5 grid grid-cols-1 items-start gap-2 md:grid-cols-12 md:gap-4";

export default function AssignmentEditor() {
  const { cid, aid } = useParams();
  const courseId = String(cid);
  const assignmentId = String(aid);
  const router = useRouter();
  const isNew = assignmentId === "new";
  const cached = useAssignmentsStore((state) =>
    state.assignments.find((a) => a._id === assignmentId),
  );
  const setAssignments = useAssignmentsStore((state) => state.setAssignments);
  const addAssignment = useAssignmentsStore((state) => state.addAssignment);
  const updateAssignment = useAssignmentsStore((state) => state.updateAssignment);
  const { currentUser } = useAccountContext();
  const canEdit = currentUser?.role !== "STUDENT";
  // Local draft: edits only reach the server when Save is clicked.
  const [assignment, setAssignment] = useState<Assignment>(() =>
    isNew ? { ...emptyAssignment, course: courseId } : (cached ?? { ...emptyAssignment, course: courseId }),
  );
  // Opened directly by URL: the cache is empty, so read this course's assignments from the server.
  const needsFetch = !isNew && !cached;
  useEffect(() => {
    if (!needsFetch) return;
    client
      .findAssignmentsForCourse(courseId)
      .then((assignments) => {
        setAssignments(assignments);
        const found = assignments.find((a) => a._id === assignmentId);
        if (found) setAssignment(found);
      })
      .catch(() => {});
  }, [needsFetch, courseId, assignmentId, setAssignments]);
  const backToList = () => router.push(`/courses/${courseId}/assignments`);
  const save = async () => {
    if (isNew) {
      addAssignment(await client.createAssignmentForCourse(courseId, assignment));
    } else {
      updateAssignment(await client.updateAssignment(assignment));
    }
    backToList();
  };
  return (
    <div id="wd-assignments-editor" className="max-w-3xl">
      <label htmlFor="wd-name" className="mb-1 block text-sm">
        Assignment Name
      </label>
      <input
        id="wd-name"
        value={assignment.title}
        onChange={(e) => setAssignment({ ...assignment, title: e.target.value })}
        className={`${input} mb-2`}
      />
      {/* With AI */}
      <p id="wd-assignment-id" className="mb-5 text-sm text-neutral-600">
        Assignment id: {isNew ? "(new)" : assignmentId}
      </p>

      <textarea
        id="wd-description"
        rows={8}
        className={`${input} mb-6`}
        value={assignment.description}
        onChange={(e) => setAssignment({ ...assignment, description: e.target.value })}
      />

      <div className={row}>
        <label htmlFor="wd-points" className={`${label} md:col-span-3`}>
          Points
        </label>
        <div className="md:col-span-9">
          <input
            id="wd-points"
            type="number"
            value={assignment.points}
            onChange={(e) =>
              setAssignment({ ...assignment, points: parseInt(e.target.value) || 0 })
            }
            className={input}
          />
        </div>
      </div>

      <div className={row}>
        <label htmlFor="wd-group" className={`${label} md:col-span-3`}>
          Assignment Group
        </label>
        <div className="md:col-span-9">
          <select id="wd-group" defaultValue="ASSIGNMENTS" className={`${input} bg-white`}>
            <option value="ASSIGNMENTS">ASSIGNMENTS</option>
            <option value="QUIZZES">QUIZZES</option>
            <option value="EXAMS">EXAMS</option>
            <option value="PROJECT">PROJECT</option>
          </select>
        </div>
      </div>

      <div className={row}>
        <label htmlFor="wd-display-grade-as" className={`${label} md:col-span-3`}>
          Display Grade as
        </label>
        <div className="md:col-span-9">
          <select id="wd-display-grade-as" defaultValue="PERCENTAGE" className={`${input} bg-white`}>
            <option value="PERCENTAGE">Percentage</option>
            <option value="POINTS">Points</option>
            <option value="LETTER">Letter Grade</option>
            <option value="COMPLETE">Complete/Incomplete</option>
          </select>
        </div>
      </div>

      <div className={row}>
        <label htmlFor="wd-submission-type" className={`${label} md:col-span-3`}>
          Submission Type
        </label>
        <div className="rounded border border-neutral-300 p-4 md:col-span-9">
          <select id="wd-submission-type" defaultValue="ONLINE" className={`${input} mb-4 bg-white`}>
            <option value="ONLINE">Online</option>
            <option value="PAPER">On Paper</option>
            <option value="NONE">No Submission</option>
          </select>
          <div className="mb-2 text-sm font-semibold">Online Entry Options</div>
          {[
            { id: "wd-text-entry", text: "Text Entry", checked: false },
            { id: "wd-website-url", text: "Website URL", checked: true },
            { id: "wd-media-recordings", text: "Media Recordings", checked: false },
            { id: "wd-student-annotation", text: "Student Annotation", checked: false },
            { id: "wd-file-upload", text: "File Uploads", checked: false },
          ].map(({ id, text, checked }) => (
            <div key={id} className="mb-2 flex items-center gap-2 text-sm">
              <input type="checkbox" id={id} defaultChecked={checked} className="h-4 w-4" />
              <label htmlFor={id}>{text}</label>
            </div>
          ))}
        </div>
      </div>

      <div className={row}>
        <span className={`${label} md:col-span-3`}>Assign</span>
        <div className="rounded border border-neutral-300 p-4 md:col-span-9">
          <label htmlFor="wd-assign-to" className="mb-1 block text-sm font-semibold">
            Assign to
          </label>
          <input id="wd-assign-to" defaultValue="Everyone" className={`${input} mb-4`} />

          <label htmlFor="wd-due-date" className="mb-1 block text-sm font-semibold">
            Due
          </label>
          <input
            type="date"
            id="wd-due-date"
            value={assignment.due}
            onChange={(e) => setAssignment({ ...assignment, due: e.target.value })}
            className={`${input} mb-4`}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wd-available-from" className="mb-1 block text-sm font-semibold">
                Available from
              </label>
              <input
                type="date"
                id="wd-available-from"
                value={assignment.available}
                onChange={(e) => setAssignment({ ...assignment, available: e.target.value })}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="wd-available-until" className="mb-1 block text-sm font-semibold">
                Until
              </label>
              <input
                type="date"
                id="wd-available-until"
                value={assignment.until ?? ""}
                onChange={(e) => setAssignment({ ...assignment, until: e.target.value })}
                className={input}
              />
            </div>
          </div>
        </div>
      </div>

      {/* With AI: sample field */}
      <label htmlFor="wd-ai-editor-notes" className="mb-1 block text-sm">
        Sample notes
      </label>
      <textarea id="wd-ai-editor-notes" rows={3} className={`${input} mb-5`} />

      <hr className="mb-4 border-neutral-300" />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={backToList}
          id="wd-cancel"
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 hover:bg-neutral-200"
        >
          Cancel
        </button>
        {canEdit && (
          <button
            type="button"
            onClick={save}
            id="wd-save"
            className="rounded border border-red-600 bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700"
          >
            Save
          </button>
        )}
      </div>
    </div>
  );
}

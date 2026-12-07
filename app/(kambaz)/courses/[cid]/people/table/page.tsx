"use client";

import "@/app/labs/lab2/tailwind/utilities.css";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FaUserCircle } from "react-icons/fa";
import { emptyUser, useAccountContext, type User } from "../../../../account/AccountContext";
import * as client from "../../../client";

const field = "rounded border border-neutral-300 px-2 py-1 text-sm";

export default function PeopleTable() {
  const { cid } = useParams();
  const courseId = String(cid);
  const [enrolled, setEnrolled] = useState<User[]>([]);
  const [person, setPerson] = useState<User>(emptyUser);
  const { currentUser } = useAccountContext();
  // Students can see who is in the course but cannot add or remove people.
  const canEdit = currentUser?.role !== "STUDENT";

  const loadPeople = useCallback(async () => {
    try {
      setEnrolled(await client.findUsersForCourse(courseId));
    } catch {
      setEnrolled([]);
    }
  }, [courseId]);
  useEffect(() => {
    const load = async () => {
      try {
        setEnrolled(await client.findUsersForCourse(courseId));
      } catch {
        setEnrolled([]);
      }
    };
    load();
  }, [courseId]);

  const addPerson = async () => {
    if (person.firstName.trim() === "" && person.lastName.trim() === "") return;
    const user = await client.createUser(person);
    await client.enrollIntoCourse(user._id, courseId);
    setPerson(emptyUser);
    loadPeople();
  };
  const removePerson = async (userId: string) => {
    await client.unenrollFromCourse(userId, courseId);
    loadPeople();
  };

  return (
    <div id="wd-people-table" className="overflow-x-auto">
      {canEdit && (
      <div id="wd-add-person" className="mb-4 flex flex-wrap items-center gap-2">
        <input
          id="wd-person-first-name"
          placeholder="First name"
          className={field}
          value={person.firstName}
          onChange={(e) => setPerson({ ...person, firstName: e.target.value })}
        />
        <input
          id="wd-person-last-name"
          placeholder="Last name"
          className={field}
          value={person.lastName}
          onChange={(e) => setPerson({ ...person, lastName: e.target.value })}
        />
        <select
          id="wd-person-role"
          className={`${field} bg-white`}
          value={person.role}
          onChange={(e) => setPerson({ ...person, role: e.target.value })}
        >
          <option value="STUDENT">Student</option>
          <option value="TA">TA</option>
          <option value="FACULTY">Faculty</option>
        </select>
        <button
          type="button"
          id="wd-add-person-click"
          onClick={addPerson}
          className="rounded bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
        >
          + People
        </button>
      </div>
      )}
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b-2 border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Login ID</th>
            <th className="p-2">Section</th>
            <th className="p-2">Role</th>
            <th className="p-2">Last Activity</th>
            <th className="p-2">Total Activity</th>
            <th className="p-2"></th>
          </tr>
        </thead>
        <tbody>
          {enrolled.map((user) => (
            <tr key={user._id} className="border-b border-neutral-200 odd:bg-neutral-50">
              <td className="wd-full-name p-2 text-nowrap">
                <span className="flex items-center">
                  <FaUserCircle className="me-2 shrink-0 text-4xl text-neutral-500" />
                  <span className="text-red-600">
                    <span className="wd-first-name">{user.firstName}</span>{" "}
                    <span className="wd-last-name">{user.lastName}</span>
                  </span>
                </span>
              </td>
              <td className="wd-login-id p-2">{user.loginId}</td>
              <td className="wd-section p-2">{user.section}</td>
              <td className="wd-role p-2">{user.role}</td>
              <td className="wd-last-activity p-2">{user.lastActivity}</td>
              <td className="wd-total-activity p-2">{user.totalActivity}</td>
              <td className="p-2">
                {canEdit && (
                <button
                  type="button"
                  className="wd-unenroll-person rounded bg-red-600 px-2 py-0.5 text-xs text-white"
                  onClick={() => removePerson(user._id)}
                >
                  Remove
                </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

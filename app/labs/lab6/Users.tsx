"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function Users() {
  const [users, setUsers] = useState<client.User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const load = async (filters: { role?: string; name?: string }) => {
    setError("");
    try {
      setUsers(await client.findUsers(filters));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  useEffect(() => {
    client.findUsers({}).then(setUsers).catch((e) => setError(String(e)));
  }, []);

  const filterByRole = (value: string) => {
    setRole(value);
    setName("");
    load({ role: value });
  };
  const filterByName = (value: string) => {
    setName(value);
    setRole("");
    load({ name: value });
  };
  const addUser = async () => {
    const suffix = Date.now();
    await client.createUser({
      username: `lab6-user-${suffix}`,
      password: "password123",
      firstName: "New",
      lastName: `User ${suffix}`,
      role: "STUDENT",
    });
    load({ role, name });
  };
  const removeUser = async (userId: string) => {
    await client.deleteUser(userId);
    setUsers(users.filter((u) => u._id !== userId));
  };

  return (
    <div id="wd-lab6-users">
      <h3>Users</h3>
      <div className="mb-2 flex flex-wrap gap-2">
        <button id="wd-lab6-add-user" className="rounded bg-red-600 px-3 py-1 text-white" onClick={addUser}>
          + Users
        </button>
        <input
          id="wd-lab6-search-users"
          className="rounded border px-2"
          placeholder="Search people"
          value={name}
          onChange={(e) => filterByName(e.target.value)}
        />
        <select
          id="wd-lab6-role-filter"
          className="rounded border px-2"
          value={role}
          onChange={(e) => filterByRole(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>
      <table id="wd-lab6-users-table" className="w-full text-left">
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>Email</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="border-t">
              <td>
                {user.firstName} {user.lastName}
              </td>
              <td>{user.role}</td>
              <td>{user.email}</td>
              <td>
                {user.username.startsWith("lab6-user-") && (
                  <button className="rounded bg-gray-200 px-2" onClick={() => removeUser(user._id)}>
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {error && <p className="mt-2 text-red-600">{error}</p>}
    </div>
  );
}

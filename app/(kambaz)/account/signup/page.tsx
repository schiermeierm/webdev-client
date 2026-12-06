"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import * as client from "../client";
import { emptyUser, useAccountContext } from "../AccountContext";

const input = "mb-2 w-full rounded border border-neutral-300 px-3 py-2";

export default function Signup() {
  const [user, setUser] = useState({ username: "", password: "", role: "STUDENT" });
  const [error, setError] = useState("");
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signup = async () => {
    if (!user.username || !user.password) return;
    try {
      const current = await client.signup({ ...emptyUser, ...user });
      setCurrentUser(current);
      router.push("/account/profile");
    } catch (e) {
      setError(
        axios.isAxiosError(e) ? (e.response?.data?.message ?? "Unable to sign up") : "Unable to sign up",
      );
    }
  };

  return (
    <div id="wd-signup-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign up</h1>
      {error && (
        <p id="wd-signup-error" className="mb-2 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      <input
        id="wd-username"
        placeholder="username"
        className={`wd-username ${input}`}
        value={user.username}
        onChange={(e) => setUser({ ...user, username: e.target.value })}
      />
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        className={`wd-password ${input}`}
        value={user.password}
        onChange={(e) => setUser({ ...user, password: e.target.value })}
      />
      <label htmlFor="wd-signup-role" className="mb-1 block text-sm">
        I am a
      </label>
      <select
        id="wd-signup-role"
        className={`${input} bg-white`}
        value={user.role}
        onChange={(e) => setUser({ ...user, role: e.target.value })}
      >
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      <button
        type="button"
        id="wd-signup-btn"
        onClick={signup}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white hover:bg-blue-700"
      >
        Sign up
      </button>
      <Link id="wd-signin-link" href="/account/signin" className="text-blue-600">
        Sign in
      </Link>
    </div>
  );
}

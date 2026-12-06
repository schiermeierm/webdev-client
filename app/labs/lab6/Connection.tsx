"use client";

import { useState } from "react";
import * as client from "./client";

export default function Connection() {
  const [status, setStatus] = useState<client.ConnectionStatus | null>(null);
  const [error, setError] = useState("");
  const readStatus = async () => {
    setError("");
    try {
      setStatus(await client.fetchStatus());
    } catch (e) {
      setStatus(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  return (
    <div id="wd-lab6-connection">
      <h3>MongoDB connection</h3>
      <p>
        Server: <code>{process.env.NEXT_PUBLIC_HTTP_SERVER}</code>{" "}
        <a
          id="wd-lab6-status-link"
          className="text-blue-700 underline"
          href={`${process.env.NEXT_PUBLIC_HTTP_SERVER}/lab6/status`}
          target="_blank"
          rel="noreferrer"
        >
          /lab6/status
        </a>
      </p>
      <button id="wd-lab6-read-status" className="rounded bg-blue-600 px-3 py-1 text-white" onClick={readStatus}>
        Read connection status
      </button>
      {status && (
        <ul className="mt-2">
          <li>
            Mongoose: <strong>{status.mongo ? "connected" : status.state}</strong>
          </li>
          <li>Database: {status.database ?? "—"}</li>
          <li>{status.note}</li>
        </ul>
      )}
      {error && <p className="mt-2 text-red-600">Could not reach the server: {error}</p>}
      <hr className="my-4" />
    </div>
  );
}

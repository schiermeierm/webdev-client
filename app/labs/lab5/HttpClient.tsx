"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function HttpClient() {
  const [welcomeOnClick, setWelcomeOnClick] = useState("");
  const [welcomeOnLoad, setWelcomeOnLoad] = useState("");
  const fetchWelcomeOnClick = async () => {
    const message = await client.fetchWelcomeMessage();
    setWelcomeOnClick(message);
  };
  useEffect(() => {
    const fetchWelcomeOnLoad = async () => {
      try {
        setWelcomeOnLoad(await client.fetchWelcomeMessage());
      } catch {
        setWelcomeOnLoad("(server not reachable)");
      }
    };
    fetchWelcomeOnLoad();
  }, []);
  return (
    <div id="wd-http-client">
      <h3>HTTP Client</h3>
      <h4>Requesting on Click</h4>
      <button
        type="button"
        id="wd-fetch-welcome"
        onClick={fetchWelcomeOnClick}
        className="mb-2 rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
      >
        Fetch Welcome
      </button>
      <p>
        Response from server: <b id="wd-welcome-on-click">{welcomeOnClick}</b>
      </p>
      <h4>Requesting on Load</h4>
      <p>
        Response from server: <b id="wd-welcome-on-load">{welcomeOnLoad}</b>
      </p>
      <hr className="my-4" />
    </div>
  );
}

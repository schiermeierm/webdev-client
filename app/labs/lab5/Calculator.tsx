"use client";

import { useState } from "react";

const SYMBOLS: Record<string, string> = { add: "+", subtract: "-", multiply: "×", divide: "÷" };
const field = "rounded border border-neutral-300 px-2 py-1";

export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("3");
  const [b, setB] = useState("5");
  const [operation, setOperation] = useState("add");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const calculate = async (op = operation) => {
    const params = new URLSearchParams({ a, b, operation: op });
    const response = await fetch(`/api/lab5/calculator?${params.toString()}`);
    const data = await response.json();
    if (!response.ok) {
      setError(data.error);
      setResult("");
      return;
    }
    setError("");
    setResult(`${data.a} ${SYMBOLS[data.operation]} ${data.b} = ${data.result}`);
  };

  return (
    <div id="wd-calculator-next">
      <h3>Calculator (Next.js Web API)</h3>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <label>
          A: <input id="wd-calc-a" type="number" className={field} value={a} onChange={(e) => setA(e.target.value)} />
        </label>
        <label>
          B: <input id="wd-calc-b" type="number" className={field} value={b} onChange={(e) => setB(e.target.value)} />
        </label>
        <label>
          Operation:{" "}
          <select
            id="wd-calc-operation"
            className={`${field} bg-white`}
            value={operation}
            onChange={(e) => {
              setOperation(e.target.value);
              calculate(e.target.value);
            }}
          >
            <option value="add">+</option>
            <option value="subtract">-</option>
            <option value="multiply">×</option>
            <option value="divide">÷</option>
          </select>
        </label>
        <button
          type="button"
          id="wd-calc-button"
          onClick={() => calculate()}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
        >
          Calculate
        </button>
      </div>
      <input id="wd-calc-result" readOnly className={`${field} w-64 bg-neutral-50`} value={result} />
      {error && (
        <p id="wd-calc-error" className="mt-2 rounded bg-red-100 px-3 py-2 text-red-800">
          {error}
        </p>
      )}
      <hr className="my-4" />
    </div>
  );
}

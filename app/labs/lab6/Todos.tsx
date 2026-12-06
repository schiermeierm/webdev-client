"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function Todos() {
  const [todos, setTodos] = useState<client.Todo[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  const run = async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  const findAll = () => run(async () => setTodos(await client.findTodos()));
  const findCompleted = () => run(async () => setTodos(await client.findTodos(true)));
  const create = () =>
    run(async () => {
      const todo = await client.createTodo({ title: title || "New Todo", completed: false });
      setTodos([...todos, todo]);
      setTitle("");
    });
  const toggle = (todo: client.Todo) =>
    run(async () => {
      const updated = await client.updateTodo({ ...todo, completed: !todo.completed });
      setTodos(todos.map((t) => (t._id === updated._id ? updated : t)));
    });
  const remove = (todoId: string) =>
    run(async () => {
      await client.deleteTodo(todoId);
      setTodos(todos.filter((t) => t._id !== todoId));
    });

  useEffect(() => {
    client.findTodos().then(setTodos).catch(() => setTodos([]));
  }, []);

  return (
    <div id="wd-lab6-todos">
      <h3>Lab 6 todos (Mongoose CRUD)</h3>
      <div className="mb-2 flex flex-wrap gap-2">
        <button id="wd-lab6-find-all" className="rounded bg-gray-200 px-3 py-1" onClick={findAll}>
          Find all
        </button>
        <button id="wd-lab6-find-completed" className="rounded bg-gray-200 px-3 py-1" onClick={findCompleted}>
          Find completed
        </button>
        <input
          id="wd-lab6-todo-title"
          className="rounded border px-2"
          placeholder="Todo title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button id="wd-lab6-create-todo" className="rounded bg-green-600 px-3 py-1 text-white" onClick={create}>
          Create
        </button>
      </div>
      <ul>
        {todos.map((todo) => (
          <li key={todo._id} className="flex items-center gap-2 border-b py-1">
            <input type="checkbox" checked={todo.completed} onChange={() => toggle(todo)} />
            <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
            <button className="ml-auto rounded bg-red-600 px-2 text-white" onClick={() => remove(todo._id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {error && <p className="mt-2 text-red-600">{error}</p>}
      <hr className="my-4" />
    </div>
  );
}

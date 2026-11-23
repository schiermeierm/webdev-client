"use client";

import { useEffect, useState } from "react";
import { FaPencilAlt, FaPlusCircle, FaTrash } from "react-icons/fa";
import { TiDelete } from "react-icons/ti";
import axios from "axios";
import * as client from "./client";
import type { Todo } from "./client";

function errorMessageOf(error: unknown) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? error.message;
  }
  return String(error);
}

export default function WorkingWithRemoteArraysAsynchronously() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setTodos(await client.fetchTodos());
      } catch (error) {
        setErrorMessage(errorMessageOf(error));
      }
    };
    fetchTodos();
  }, []);

  const removeTodo = async (todo: Todo) => {
    setTodos(await client.removeTodo(todo));
  };
  const createNewTodo = async () => {
    setTodos(await client.createNewTodo());
  };
  const postNewTodo = async () => {
    const newTodo = await client.postNewTodo({ title: "New Posted Todo", completed: false });
    setTodos([...todos, newTodo]);
  };
  const deleteTodo = async (todo: Todo) => {
    try {
      await client.deleteTodo(todo);
      setTodos(todos.filter((t) => t.id !== todo.id));
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(errorMessageOf(error));
    }
  };
  const editTodo = (todo: Todo) => {
    setTodos(todos.map((t) => (t.id === todo.id ? { ...todo, editing: true } : t)));
  };
  const updateTodo = async (todo: Todo) => {
    try {
      await client.updateTodo(todo);
      setTodos(todos.map((t) => (t.id === todo.id ? todo : t)));
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(errorMessageOf(error));
    }
  };

  return (
    <div id="wd-asynchronous-arrays">
      <h3>Working with Arrays Asynchronously</h3>
      {errorMessage && (
        <p id="wd-todo-error-message" className="mb-2 rounded bg-red-100 px-3 py-2 text-red-800">
          {errorMessage}
        </p>
      )}
      <h4 className="flex items-center gap-2">
        Todos
        <FaPlusCircle onClick={createNewTodo} id="wd-create-todo-async" className="cursor-pointer text-green-600" />
        <FaPlusCircle onClick={postNewTodo} id="wd-post-todo" className="cursor-pointer text-blue-600" />
      </h4>
      <ul className="m-0 max-w-lg list-none p-0">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="wd-async-todo mb-1 flex items-center justify-between rounded border border-neutral-300 px-3 py-1.5"
          >
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={(e) => updateTodo({ ...todo, completed: e.target.checked })}
              />
              {todo.editing ? (
                <input
                  className="rounded border border-neutral-300 px-2 py-0.5"
                  defaultValue={todo.title}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      updateTodo({ ...todo, title: e.currentTarget.value, editing: false });
                    }
                  }}
                />
              ) : (
                <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
              )}
            </span>
            <span className="flex items-center gap-2">
              <FaPencilAlt onClick={() => editTodo(todo)} className="wd-edit-todo cursor-pointer text-blue-600" />
              <FaTrash onClick={() => removeTodo(todo)} className="wd-remove-todo cursor-pointer text-red-600" />
              <TiDelete onClick={() => deleteTodo(todo)} className="wd-delete-todo cursor-pointer text-2xl text-red-600" />
            </span>
          </li>
        ))}
      </ul>
      <hr className="my-4" />
    </div>
  );
}

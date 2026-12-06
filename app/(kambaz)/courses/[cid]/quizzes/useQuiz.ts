"use client";

import { useEffect, useState } from "react";
import { useQuizzesStore, type Quiz } from "../../../store/quizzesStore";
import * as client from "./client";

// Reads one quiz from the server (the store copy shows first when there is one).
export default function useQuiz(quizId: string) {
  const cached = useQuizzesStore((state) => state.quizzes.find((q) => q._id === quizId));
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const [quiz, setQuiz] = useState<Quiz | undefined>(cached);
  const [error, setError] = useState("");
  useEffect(() => {
    client
      .findQuizById(quizId)
      .then((fresh) => {
        setQuiz(fresh);
        updateQuiz(fresh);
      })
      .catch((e) => setError(client.errorMessage(e, "Quiz not found")));
  }, [quizId, updateQuiz]);
  return { quiz, setQuiz, error };
}

"use client";

import { create } from "zustand";

export type Enrollment = { _id: string; user: string; course: string };

// Cache of the signed-in user's enrollments, loaded from the server.
type EnrollmentsStore = {
  enrollments: Enrollment[];
  loaded: boolean;
  setEnrollments: (enrollments: Enrollment[]) => void;
};

export const useEnrollmentsStore = create<EnrollmentsStore>((set) => ({
  enrollments: [],
  loaded: false,
  setEnrollments: (enrollments) => set({ enrollments, loaded: true }),
}));

export function isEnrolled(
  enrollments: Enrollment[],
  userId: string,
  courseId: string,
) {
  return enrollments.some((e) => e.user === userId && e.course === courseId);
}

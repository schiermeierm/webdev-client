"use client";

import { usePathname } from "next/navigation";

export default function Breadcrumb({
  course,
}: {
  course: { name: string } | undefined;
}) {
  const pathname = usePathname() ?? "";
  const parts = pathname.split("/");
  // Inside a course section (e.g. /courses/:cid/quizzes/:qid/edit) name the section itself.
  const section = parts[3] ?? parts.at(-1) ?? "";
  // With AI: people/table reads as People
  const label =
    section === "table"
      ? "People"
      : section.charAt(0).toUpperCase() + section.slice(1);
  return (
    <span>
      {course?.name} &gt; {label}
    </span>
  );
}

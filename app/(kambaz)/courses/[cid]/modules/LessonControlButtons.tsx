"use client";

import { IoEllipsisVertical } from "react-icons/io5";
import GreenCheckmark from "./GreenCheckmark";
import { useAccountContext } from "../../../account/AccountContext";

export default function LessonControlButtons() {
  const { currentUser } = useAccountContext();
  const canEdit = currentUser?.role !== "STUDENT";
  return (
    <span className="flex items-center gap-2 text-neutral-700">
      <GreenCheckmark />
      {canEdit && <IoEllipsisVertical className="text-lg" />}
    </span>
  );
}

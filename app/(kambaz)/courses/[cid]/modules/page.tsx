"use client";

import "@/app/labs/lab2/tailwind/utilities.css";
import { useEffect } from "react";
import { useParams } from "next/navigation";
import Module from "./Module";
import ModulesControls from "./ModulesControls";
import { useModulesStore } from "../../../store/modulesStore";
import * as client from "../../client";

export default function Modules() {
  const { cid } = useParams();
  const courseId = String(cid);
  const allModules = useModulesStore((state) => state.modules);
  const setModules = useModulesStore((state) => state.setModules);
  // The server already filters by course; the filter keeps a stale cache from flashing.
  const modules = allModules.filter((module) => module.course === courseId);

  useEffect(() => {
    const load = async () => {
      try {
        setModules(await client.findModulesForCourse(courseId));
      } catch {
        setModules([]);
      }
    };
    load();
  }, [courseId, setModules]);
  return (
    <div id="wd-modules-screen">
      <ModulesControls />
      <ul id="wd-modules" className="m-0 p-0">
        {modules.map((module) => (
          <Module key={module._id} module={module} />
        ))}
      </ul>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { TASKS } from "@/lib/crm-data";

export default function Tasks() {
  const [tasks, setTasks] = useState(TASKS);
  const handled = useRef(0);
  const open = tasks.filter((t) => !t.done).length;
  const clearDone = () => setTasks((all) => all.filter((t) => !t.done));

  // The palette action can run on any page, so read the log as well as the event.
  useEffect(() => {
    const apply = () => {
      try {
        const log = JSON.parse(localStorage.getItem("pointery-actions") ?? "[]") as { name: string; at: number }[];
        const latest = Math.max(0, ...log.filter((e) => e.name === "clear-completed-tasks").map((e) => e.at));
        if (latest > handled.current) {
          handled.current = latest;
          setTasks((all) => all.filter((t) => !t.done));
        }
      } catch { /* storage unavailable */ }
    };
    apply();
    window.addEventListener("pointery:action", apply);
    return () => window.removeEventListener("pointery:action", apply);
  }, []);

  return (
    <div className="demo-card p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Tasks <span className="ml-1 text-sm font-normal text-muted-foreground">{open} open</span></h2>
        <div className="flex gap-2">
          <button data-pointery="clear-completed-button" className="demo-btn" onClick={clearDone} disabled={tasks.length === open}>Clear completed</button>
          <button
            data-pointery="add-task-button"
            className="demo-btn demo-btn-primary"
            onClick={() => setTasks((all) => [...all, { id: `new-${all.length}-${Date.now()}`, title: "Follow up with a new lead", due: "Next week", done: false }])}
          >
            + Add task
          </button>
        </div>
      </div>
      <ul data-pointery="tasks-list" className="divide-y divide-border text-sm">
        {tasks.length === 0 && <li className="py-6 text-center text-muted-foreground">Nothing to do. Add a task to get started.</li>}
        {tasks.map((t) => (
          <li key={t.id} className="flex items-center gap-3 py-2.5">
            <input
              type="checkbox"
              aria-label={t.title}
              checked={t.done}
              onChange={() => setTasks((all) => all.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
              className="h-4 w-4 accent-primary"
            />
            <span className={`min-w-0 flex-1 ${t.done ? "text-muted-foreground line-through" : "font-medium"}`}>{t.title}</span>
            <span className={`text-xs ${t.overdue && !t.done ? "font-semibold text-secondary" : "text-muted-foreground"}`}>{t.done ? "Done" : t.due}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

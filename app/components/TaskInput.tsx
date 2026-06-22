"use client";

import { useState } from "react";

export interface TaskInputProps {
  onSubmit: (task: string, maxIterations: number) => void;
  disabled: boolean;
}

const DEFAULT_MAX_ITERATIONS = 5;

export function TaskInput({ onSubmit, disabled }: TaskInputProps) {
  const [task, setTask] = useState("");
  const [maxIterations, setMaxIterations] = useState(DEFAULT_MAX_ITERATIONS);

  const canSubmit = !disabled && task.trim().length > 0;

  function handleSubmit() {
    if (!canSubmit) return;
    onSubmit(task.trim(), maxIterations);
  }

  return (
    <div className="neu p-4 flex flex-col gap-3">
      <label htmlFor="task-input" className="text-sm font-medium text-slate-600">
        Task
      </label>
      <textarea
        id="task-input"
        className="neu-inset w-full rounded-xl p-3 text-sm outline-none bg-neu-base"
        rows={4}
        placeholder="Describe what you want researched and written..."
        value={task}
        onChange={(e) => setTask(e.target.value)}
      />

      <label htmlFor="max-iterations" className="text-sm font-medium text-slate-600">
        Max iterations
      </label>
      <input
        id="max-iterations"
        type="number"
        min={1}
        max={10}
        className="neu-inset w-24 rounded-xl p-2 text-sm outline-none bg-neu-base"
        value={maxIterations}
        onChange={(e) => setMaxIterations(Number(e.target.value))}
      />

      <button
        type="button"
        className="neu-sm self-start px-5 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed active:shadow-neu-inset"
        disabled={!canSubmit}
        onClick={handleSubmit}
      >
        Run
      </button>
    </div>
  );
}

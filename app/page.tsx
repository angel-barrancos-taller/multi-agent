"use client";

import { TaskInput } from "./components/TaskInput";
import { ActivityFeed } from "./components/ActivityFeed";
import { ConversationHistory } from "./components/ConversationHistory";
import { FinalOutput } from "./components/FinalOutput";
import { useAgentRun } from "@/lib/useAgentRun";

export default function Home() {
  const { events, isRunning, error, run } = useAgentRun();

  const finalEvent = events.find((event) => event.type === "final");
  const output = finalEvent && finalEvent.type === "final" ? finalEvent.output : null;
  const forced = finalEvent && finalEvent.type === "final" ? finalEvent.forced : false;

  return (
    <main className="min-h-screen bg-neu-base p-4 md:p-8">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        <header className="neu p-6">
          <h1 className="text-2xl font-bold text-slate-700">
            Multi-Agent Research Assistant
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Supervisor pattern: Researcher → Writer → Reviewer
          </p>
        </header>

        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="min-w-0 flex flex-col gap-6">
              <TaskInput onSubmit={run} disabled={isRunning} />
              {error && (
                <div className="neu p-4 text-sm text-red-600 break-words">{error}</div>
              )}
            </div>
            <div className="min-w-0">
              <ActivityFeed events={events} />
            </div>
          </div>

          <div className="min-w-0">
            <ConversationHistory events={events} />
          </div>

          <div className="min-w-0">
            <FinalOutput output={output} forced={forced} />
          </div>
        </div>
      </div>
    </main>
  );
}

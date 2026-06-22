import { AgentEvent } from "@/lib/types";
import { MarkdownContent } from "./MarkdownContent";

export interface ActivityFeedProps {
  events: AgentEvent[];
}

function describeEvent(event: AgentEvent): string {
  switch (event.type) {
    case "iteration":
      return `Iteration ${event.n}/${event.max}`;
    case "supervisor_thinking":
      return "Supervisor is deciding the next step...";
    case "supervisor_decision":
      return `Supervisor delegated to ${event.worker}`;
    case "worker_start":
      return `${capitalize(event.worker)} is working...`;
    case "worker_result":
      return `${capitalize(event.worker)} finished`;
    case "final":
      return event.forced ? "Final answer ready (forced)" : "Final answer ready";
    case "error":
      return `Error: ${event.message}`;
  }
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function ActivityFeed({ events }: ActivityFeedProps) {
  if (events.length === 0) {
    return <div className="neu p-4 text-sm text-slate-500">Waiting for a task to run...</div>;
  }

  return (
    <ul className="neu p-4 flex flex-col gap-2 min-w-0">
      {events.map((event, index) => (
        <li
          key={index}
          data-testid="activity-item"
          data-current={index === events.length - 1}
          className={
            index === events.length - 1
              ? "neu-sm p-2 text-sm font-semibold text-slate-700 break-words [overflow-wrap:anywhere]"
              : "p-2 text-sm text-slate-500 break-words [overflow-wrap:anywhere]"
          }
        >
          <MarkdownContent content={describeEvent(event)} className="[&>p]:m-0" />
        </li>
      ))}
    </ul>
  );
}

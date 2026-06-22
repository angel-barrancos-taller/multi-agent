import { AgentEvent } from "@/lib/types";
import { MarkdownContent } from "./MarkdownContent";

export interface ConversationHistoryProps {
  events: AgentEvent[];
}

export function ConversationHistory({ events }: ConversationHistoryProps) {
  const entries = events.filter(
    (event) => event.type === "supervisor_decision" || event.type === "worker_result",
  );

  if (entries.length === 0) {
    return <div className="neu p-4 text-sm text-slate-500">No activity yet.</div>;
  }

  return (
    <div className="neu p-4 flex flex-col gap-3 min-w-0">
      {entries.map((event, index) => (
        <div
          key={index}
          data-testid="history-entry"
          className="neu-sm p-3 text-sm min-w-0"
        >
          {event.type === "supervisor_decision" ? (
            <>
              <span className="font-semibold text-slate-700">
                Supervisor → {event.worker}
              </span>
              <MarkdownContent content={event.task} className="text-slate-600 mt-1" />
            </>
          ) : (
            <>
              <span className="font-semibold text-slate-700">
                {capitalize(event.worker)} result
              </span>
              <MarkdownContent content={event.result} className="text-slate-600 mt-1" />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

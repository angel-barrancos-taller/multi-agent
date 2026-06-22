import { MarkdownContent } from "./MarkdownContent";

export interface FinalOutputProps {
  output: string | null;
  forced: boolean;
}

export function FinalOutput({ output, forced }: FinalOutputProps) {
  if (output === null) {
    return <div className="neu p-4 text-sm text-slate-500">No final answer yet.</div>;
  }

  return (
    <div className="neu p-4 flex flex-col gap-2 min-w-0">
      {forced && (
        <span className="self-start text-xs font-semibold uppercase tracking-wide text-amber-600">
          Forced completion
        </span>
      )}
      <MarkdownContent content={output} className="text-slate-700" />
    </div>
  );
}

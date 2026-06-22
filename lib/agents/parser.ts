import { SupervisorDecision, WORKER_ROLES, WorkerRole } from "../types";

const DELEGATE_RE = /^delegate:\s*([^\r\n]+)\r?\n\s*task:\s*([\s\S]+)$/i;
const FINAL_RE = /^final:\s*([\s\S]+)$/i;

export function parseSupervisorResponse(raw: string): SupervisorDecision {
  const trimmed = raw.trim();

  const finalMatch = trimmed.match(FINAL_RE);
  if (finalMatch) {
    return { kind: "final", output: finalMatch[1].trim() };
  }

  const delegateMatch = trimmed.match(DELEGATE_RE);
  if (delegateMatch) {
    const workerCandidate = delegateMatch[1].trim().toLowerCase();
    const task = delegateMatch[2].trim();
    if (isWorkerRole(workerCandidate) && task.length > 0) {
      return { kind: "delegate", worker: workerCandidate, task };
    }
  }

  return { kind: "invalid", raw };
}

function isWorkerRole(value: string): value is WorkerRole {
  return (WORKER_ROLES as string[]).includes(value);
}

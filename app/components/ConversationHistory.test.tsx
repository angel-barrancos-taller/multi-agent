import { render, screen } from "@testing-library/react";
import { ConversationHistory } from "./ConversationHistory";
import { AgentEvent } from "@/lib/types";

describe("ConversationHistory", () => {
  it("renders a placeholder when there are no decisions or results yet", () => {
    render(<ConversationHistory events={[]} />);
    expect(screen.getByText(/no activity yet/i)).toBeInTheDocument();
  });

  it("renders supervisor decisions and worker results in order", () => {
    const events: AgentEvent[] = [
      { type: "iteration", n: 1, max: 5 },
      { type: "supervisor_decision", worker: "researcher", task: "Research owls" },
      { type: "worker_result", worker: "researcher", result: "Owls are nocturnal." },
      { type: "supervisor_decision", worker: "writer", task: "Write about owls" },
      { type: "worker_result", worker: "writer", result: "Owls are fascinating." },
    ];

    render(<ConversationHistory events={events} />);

    const entries = screen.getAllByTestId("history-entry");
    expect(entries).toHaveLength(4);
    expect(entries[0]).toHaveTextContent(/researcher/i);
    expect(entries[0]).toHaveTextContent(/Research owls/);
    expect(entries[1]).toHaveTextContent(/Owls are nocturnal\./);
    expect(entries[2]).toHaveTextContent(/writer/i);
    expect(entries[3]).toHaveTextContent(/Owls are fascinating\./);
  });

  it("renders markdown in worker results", () => {
    const events: AgentEvent[] = [
      { type: "worker_result", worker: "writer", result: "**Owls** are *nocturnal*." },
    ];

    const { container } = render(<ConversationHistory events={events} />);
    expect(container.querySelector("strong")).toHaveTextContent("Owls");
    expect(container.querySelector("em")).toHaveTextContent("nocturnal");
  });
});

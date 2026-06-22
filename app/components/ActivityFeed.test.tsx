import { render, screen } from "@testing-library/react";
import { ActivityFeed } from "./ActivityFeed";
import { AgentEvent } from "@/lib/types";

describe("ActivityFeed", () => {
  it("renders nothing notable when there are no events", () => {
    render(<ActivityFeed events={[]} />);
    expect(screen.getByText(/waiting/i)).toBeInTheDocument();
  });

  it("renders a line per event describing agent activity", () => {
    const events: AgentEvent[] = [
      { type: "iteration", n: 1, max: 5 },
      { type: "supervisor_thinking" },
      { type: "supervisor_decision", worker: "researcher", task: "Research owls" },
      { type: "worker_start", worker: "researcher" },
      { type: "worker_result", worker: "researcher", result: "Owls are nocturnal." },
    ];

    render(<ActivityFeed events={events} />);

    expect(screen.getByText(/iteration 1\/5/i)).toBeInTheDocument();
    expect(screen.getByText(/supervisor is deciding/i)).toBeInTheDocument();
    expect(screen.getByText(/delegated to researcher/i)).toBeInTheDocument();
    expect(screen.getByText(/researcher is working/i)).toBeInTheDocument();
    expect(screen.getByText(/researcher finished/i)).toBeInTheDocument();
  });

  it("marks the most recent event as current", () => {
    const events: AgentEvent[] = [
      { type: "iteration", n: 1, max: 5 },
      { type: "worker_start", worker: "writer" },
    ];

    render(<ActivityFeed events={events} />);
    const items = screen.getAllByTestId("activity-item");
    expect(items[items.length - 1]).toHaveAttribute("data-current", "true");
    expect(items[0]).toHaveAttribute("data-current", "false");
  });

  it("renders markdown within an event description", () => {
    const events: AgentEvent[] = [
      { type: "error", message: "Request failed: **timeout**" },
    ];

    const { container } = render(<ActivityFeed events={events} />);
    expect(container.querySelector("strong")).toHaveTextContent("timeout");
  });
});

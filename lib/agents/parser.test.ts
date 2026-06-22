import { parseSupervisorResponse } from "./parser";

describe("parseSupervisorResponse", () => {
  it("parses a DELEGATE/TASK block", () => {
    const raw = "DELEGATE: researcher\nTASK: Find facts about octopuses";
    const result = parseSupervisorResponse(raw);
    expect(result).toEqual({
      kind: "delegate",
      worker: "researcher",
      task: "Find facts about octopuses",
    });
  });

  it("is case- and whitespace-tolerant", () => {
    const raw = "  delegate:   Writer  \n  task:   Draft a paragraph  ";
    const result = parseSupervisorResponse(raw);
    expect(result).toEqual({
      kind: "delegate",
      worker: "writer",
      task: "Draft a paragraph",
    });
  });

  it("parses a FINAL block", () => {
    const raw = "FINAL: The answer is 42.";
    const result = parseSupervisorResponse(raw);
    expect(result).toEqual({ kind: "final", output: "The answer is 42." });
  });

  it("trims surrounding whitespace/newlines on FINAL", () => {
    const raw = "\n\n  FINAL:   Multi line\nanswer here.  \n";
    const result = parseSupervisorResponse(raw);
    expect(result).toEqual({
      kind: "final",
      output: "Multi line\nanswer here.",
    });
  });

  it("supports multi-line TASK content up to end of string", () => {
    const raw = "DELEGATE: reviewer\nTASK: Line one\nLine two\nLine three";
    const result = parseSupervisorResponse(raw);
    expect(result).toEqual({
      kind: "delegate",
      worker: "reviewer",
      task: "Line one\nLine two\nLine three",
    });
  });

  it("returns invalid for an unknown worker", () => {
    const raw = "DELEGATE: astronaut\nTASK: Go to space";
    const result = parseSupervisorResponse(raw);
    expect(result).toEqual({ kind: "invalid", raw });
  });

  it("returns invalid for malformed text with neither DELEGATE nor FINAL", () => {
    const raw = "I think we should look into this further.";
    const result = parseSupervisorResponse(raw);
    expect(result).toEqual({ kind: "invalid", raw });
  });

  it("returns invalid when DELEGATE has no TASK line", () => {
    const raw = "DELEGATE: researcher";
    const result = parseSupervisorResponse(raw);
    expect(result).toEqual({ kind: "invalid", raw });
  });

  it("returns invalid for empty string", () => {
    const result = parseSupervisorResponse("");
    expect(result).toEqual({ kind: "invalid", raw: "" });
  });
});

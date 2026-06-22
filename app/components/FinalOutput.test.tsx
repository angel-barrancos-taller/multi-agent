import { render, screen } from "@testing-library/react";
import { FinalOutput } from "./FinalOutput";

describe("FinalOutput", () => {
  it("shows a placeholder when there is no output yet", () => {
    render(<FinalOutput output={null} forced={false} />);
    expect(screen.getByText(/no final answer yet/i)).toBeInTheDocument();
  });

  it("renders the final output text", () => {
    render(<FinalOutput output="The answer is 42." forced={false} />);
    expect(screen.getByText("The answer is 42.")).toBeInTheDocument();
    expect(screen.queryByText(/forced/i)).not.toBeInTheDocument();
  });

  it("shows a forced badge when completion was forced", () => {
    render(<FinalOutput output="Best effort answer." forced={true} />);
    expect(screen.getByText("Best effort answer.")).toBeInTheDocument();
    expect(screen.getByText(/forced/i)).toBeInTheDocument();
  });

  it("renders markdown in the output", () => {
    const { container } = render(
      <FinalOutput output={"**Important** finding"} forced={false} />,
    );
    expect(container.querySelector("strong")).toHaveTextContent("Important");
  });
});

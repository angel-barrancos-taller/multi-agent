import { render, screen, fireEvent } from "@testing-library/react";
import { TaskInput } from "./TaskInput";

describe("TaskInput", () => {
  it("renders a task textarea and iterations input", () => {
    render(<TaskInput onSubmit={jest.fn()} disabled={false} />);
    expect(screen.getByLabelText(/task/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/max iterations/i)).toBeInTheDocument();
  });

  it("disables submit when the task is empty", () => {
    render(<TaskInput onSubmit={jest.fn()} disabled={false} />);
    expect(screen.getByRole("button", { name: /run/i })).toBeDisabled();
  });

  it("enables submit once a task is typed and calls onSubmit with task + iterations", () => {
    const onSubmit = jest.fn();
    render(<TaskInput onSubmit={onSubmit} disabled={false} />);

    fireEvent.change(screen.getByLabelText(/task/i), {
      target: { value: "Research owls" },
    });
    fireEvent.change(screen.getByLabelText(/max iterations/i), {
      target: { value: "3" },
    });

    const button = screen.getByRole("button", { name: /run/i });
    expect(button).not.toBeDisabled();

    fireEvent.click(button);
    expect(onSubmit).toHaveBeenCalledWith("Research owls", 3);
  });

  it("disables the submit button when disabled prop is true", () => {
    render(<TaskInput onSubmit={jest.fn()} disabled={true} />);
    fireEvent.change(screen.getByLabelText(/task/i), {
      target: { value: "Something" },
    });
    expect(screen.getByRole("button", { name: /run/i })).toBeDisabled();
  });
});

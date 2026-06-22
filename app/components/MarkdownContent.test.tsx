import { render } from "@testing-library/react";
import { MarkdownContent } from "./MarkdownContent";

describe("MarkdownContent", () => {
  it("renders bold and italic markdown as real elements", () => {
    const { container } = render(<MarkdownContent content="**bold** and *italic*" />);
    expect(container.querySelector("strong")).toHaveTextContent("bold");
    expect(container.querySelector("em")).toHaveTextContent("italic");
  });

  it("renders headings and lists", () => {
    const { container } = render(
      <MarkdownContent content={"## Heading\n\n- one\n- two"} />,
    );
    expect(container.querySelector("h2")).toHaveTextContent("Heading");
    expect(container.querySelectorAll("li")).toHaveLength(2);
  });

  it("renders fenced code blocks", () => {
    const { container } = render(
      <MarkdownContent content={"```\nconst x = 1;\n```"} />,
    );
    expect(container.querySelector("pre code")).toHaveTextContent("const x = 1;");
  });

  it("renders GFM tables", () => {
    const { container } = render(
      <MarkdownContent content={"| A | B |\n| - | - |\n| 1 | 2 |"} />,
    );
    expect(container.querySelector("table")).toBeInTheDocument();
    expect(container.querySelectorAll("td")).toHaveLength(2);
  });

  it("converts single newlines into line breaks", () => {
    const { container } = render(<MarkdownContent content={"line one\nline two"} />);
    expect(container.querySelector("br")).toBeInTheDocument();
  });

  it("sanitizes dangerous raw HTML instead of rendering it", () => {
    const { container } = render(
      <MarkdownContent content={'<img src="x" onerror="window.__pwned = true" />'} />,
    );
    const img = container.querySelector("img");
    expect(img?.getAttribute("onerror")).toBeNull();
    expect((window as unknown as { __pwned?: boolean }).__pwned).toBeUndefined();
  });

  it("does not render script tags", () => {
    const { container } = render(
      <MarkdownContent content={'<script>window.__hacked = true</script>'} />,
    );
    expect(container.querySelector("script")).not.toBeInTheDocument();
  });
});

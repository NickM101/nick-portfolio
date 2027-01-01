import { describe, expect, it } from "vitest";
import { extractHeadings } from "@/lib/article-toc";

describe("extractHeadings", () => {
  it("collects h2 and h3 headings with github-slugger ids", () => {
    const headings = extractHeadings(
      [
        "# Page title",
        "",
        "## Make state **visible**",
        "",
        "Body text.",
        "",
        "### What’s next?",
        "",
        "## Make state visible",
      ].join("\n"),
    );

    expect(headings).toEqual([
      { id: "make-state-visible", text: "Make state visible", level: 2 },
      { id: "whats-next", text: "What’s next?", level: 3 },
      { id: "make-state-visible-1", text: "Make state visible", level: 2 },
    ]);
  });

  it("ignores headings inside fenced code blocks", () => {
    const headings = extractHeadings(
      ["## Real heading", "", "```md", "## Not a heading", "```", "", "## Another real one"].join("\n"),
    );

    expect(headings.map((heading) => heading.text)).toEqual(["Real heading", "Another real one"]);
  });

  it("keeps links as plain text", () => {
    const headings = extractHeadings("## Read [the docs](https://example.com) and `code`");
    expect(headings[0]).toEqual({ id: "read-the-docs-and-code", text: "Read the docs and code", level: 2 });
  });
});

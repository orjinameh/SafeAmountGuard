import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ExtraChecksControl } from "../components/ExtraChecksControl";
import { fixtures } from "../domain/fixtures";
import { readFlags, toggleFlagInSearch, updateFlagState } from "../flags";

describe("in-app extra checks control", () => {
  it("renders three visible labelled toggles on a plain visit", () => {
    const html = renderToStaticMarkup(
      <ExtraChecksControl flags={readFlags("")} onToggle={() => {}} />,
    );
    expect(html).toContain("Extra checks");
    expect(html).toContain("Count guard");
    expect(html).toContain("Adjustments");
    expect(html).toContain("Fingerprint");
    expect(html.match(/type="checkbox"/g)?.length).toBe(3);
    expect(html).not.toContain("checked");
  });

  it("reflects toggled state immediately and exposes the matching fixtures", () => {
    let flags = readFlags("");
    flags = updateFlagState(flags, "lc");
    flags = updateFlagState(flags, "adj");
    flags = updateFlagState(flags, "fp");
    expect(flags).toMatchObject({ lineCount: true, adjustments: true, fingerprint: true });

    const html = renderToStaticMarkup(<ExtraChecksControl flags={flags} onToggle={() => {}} />);
    expect(html.match(/checked/g)?.length).toBe(3);

    const visible = fixtures.filter((fixture) => !fixture.flag || flags[fixture.flag]);
    expect(visible.map((fixture) => fixture.id)).toEqual(
      expect.arrayContaining(["count-mismatch", "tax-fix", "already-paid", "malformed-adjustment"]),
    );

    const afterOff = updateFlagState(flags, "adj");
    expect(afterOff.adjustments).toBe(false);
    expect(fixtures.filter((fixture) => !fixture.flag || afterOff[fixture.flag]).map((fixture) => fixture.id))
      .not.toContain("tax-fix");
  });

  it("keeps the URL query string in sync with toggles", () => {
    const withCount = toggleFlagInSearch("", "lc");
    expect(withCount).toBe("?lc=1");
    expect(readFlags(withCount).lineCount).toBe(true);
    expect(toggleFlagInSearch(withCount, "adj")).toBe("?lc=1&adj=1");
    expect(toggleFlagInSearch("?lc=1&adj=1", "lc")).toBe("?adj=1");
    expect(toggleFlagInSearch("?lc=1", "lc")).toBe("");
  });
});

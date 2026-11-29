import { fixtures } from "../domain/fixtures";
import type { Flags } from "../types";

interface Props {
  activeFixture: string | null;
  flags: Flags;
  onLoad: (id: string) => void;
}

export function FixtureBar({ activeFixture, flags, onLoad }: Props) {
  const visible = fixtures.filter((fixture) => !fixture.flag || flags[fixture.flag]);
  return (
    <nav className="fixture-bar" aria-label="Demo fixtures">
      <span className="fixture-label">Try a bill</span>
      <div className="fixture-buttons">
        {visible.map((fixture) => (
          <button
            key={fixture.id}
            type="button"
            data-demo={`fixture-${fixture.id}`}
            className={`fixture-button${fixture.id === "mismatch" ? " fixture-danger" : ""}${activeFixture === fixture.id ? " is-active" : ""}`}
            onClick={() => onLoad(fixture.id)}
            title={fixture.hint}
            aria-pressed={activeFixture === fixture.id}
          >
            {fixture.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

import type { ExtraCheckKey, FlagState } from "../flags";

interface Props {
  flags: FlagState;
  onToggle: (key: ExtraCheckKey) => void;
}

const controls: Array<{ key: ExtraCheckKey; field: keyof FlagState; label: string }> = [
  { key: "lc", field: "lineCount", label: "Count guard" },
  { key: "adj", field: "adjustments", label: "Adjustments" },
  { key: "fp", field: "fingerprint", label: "Fingerprint" },
];

export function ExtraChecksControl({ flags, onToggle }: Props) {
  return (
    <fieldset className="extra-checks-control">
      <legend>Extra checks</legend>
      <div className="extra-checks-toggles">
        {controls.map((control) => (
          <label key={control.key} className="extra-checks-toggle">
            <input
              type="checkbox"
              checked={Boolean(flags[control.field])}
              onChange={() => onToggle(control.key)}
              aria-describedby="extra-checks-hint"
            />
            <span>{control.label}</span>
          </label>
        ))}
      </div>
      <p id="extra-checks-hint" className="extra-checks-hint">Optional checks; the same controls are available as URL flags.</p>
    </fieldset>
  );
}

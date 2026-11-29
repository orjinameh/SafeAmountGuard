import type { AmplifierKey, FlagState } from "../flags";

interface Props {
  flags: FlagState;
  onToggle: (key: AmplifierKey) => void;
}

const controls: Array<{ key: AmplifierKey; field: keyof FlagState; label: string }> = [
  { key: "lc", field: "lineCount", label: "Count guard" },
  { key: "adj", field: "adjustments", label: "Adjustments" },
  { key: "fp", field: "fingerprint", label: "Fingerprint" },
];

export function AmplifierControl({ flags, onToggle }: Props) {
  return (
    <fieldset className="amplifier-control">
      <legend>Extra checks</legend>
      <div className="amplifier-toggles">
        {controls.map((control) => (
          <label key={control.key} className="amplifier-toggle">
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
      <p id="extra-checks-hint" className="amplifier-hint">Optional checks; the same controls are available as URL flags.</p>
    </fieldset>
  );
}

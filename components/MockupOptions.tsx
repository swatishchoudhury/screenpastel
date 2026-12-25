import { useId } from "react";
import { DEFAULT_HINGE, setLaptopTilt } from "../lib/laptopGeometry";
import type { EditorState } from "../lib/types";
import Slider from "./Slider";

type Props = {
  state: EditorState;
  setState: React.Dispatch<React.SetStateAction<EditorState>>;
  commit: (update: (s: EditorState) => EditorState) => void;
};

const framingOptions = [
  { value: "fit", label: "Fit", title: "Show the entire screenshot" },
  { value: "fill", label: "Fill", title: "Fill the screen and crop excess" },
  { value: "stretch", label: "Stretch", title: "Match the screen proportions" },
] as const;

const tiltOptions = [
  { value: "lid", label: "Lid", title: "Tilt the lid with the keyboard fixed" },
  {
    value: "keyboard",
    label: "Keyboard",
    title: "Tilt the keyboard with the lid fixed",
  },
] as const;

const actionClass =
  "-my-1.5 -mr-1.5 rounded px-1.5 py-1.5 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50";

function Segments<T extends string>({
  label,
  options,
  value,
  onChange,
  action,
}: {
  label: string;
  options: readonly { value: T; label: string; title: string }[];
  value: T;
  onChange: (value: T) => void;
  action?: React.ReactNode;
}) {
  const name = useId();
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span id={name} className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        {action}
      </div>
      <div
        role="radiogroup"
        aria-labelledby={name}
        className="flex rounded-lg bg-muted p-0.5"
      >
        {options.map((option) => (
          <label
            key={option.value}
            data-tooltip={option.title}
            className="flex-1 cursor-pointer"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              aria-description={option.title}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-8 items-center justify-center rounded-md text-xs font-medium text-muted-foreground transition-colors hover:text-foreground peer-checked:bg-background peer-checked:text-foreground peer-checked:shadow-sm peer-checked:ring-1 peer-checked:ring-border/70 peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function MockupOptions({ state, setState, commit }: Props) {
  const { framing, laptopScreenTilt, laptopLidRotation } = state;
  const fill = framing.fit === "fill";
  const updateZoom = (zoom: number) => (prev: EditorState) =>
    prev.framing.zoom === zoom
      ? prev
      : { ...prev, framing: { ...prev.framing, zoom } };

  return (
    <>
      {state.frame.type === "device-watch" && (
        <Segments
          label="Watch band"
          options={[
            { value: "open", label: "Open", title: "Show the full strap" },
            {
              value: "closed",
              label: "Closed",
              title: "Show the fastened band",
            },
          ]}
          value={state.watchBand}
          onChange={(watchBand) => commit((prev) => ({ ...prev, watchBand }))}
        />
      )}
      <div className="space-y-3">
        <Segments
          label="Screenshot framing"
          options={framingOptions}
          value={framing.fit}
          onChange={(fit) =>
            commit((prev) => ({ ...prev, framing: { ...prev.framing, fit } }))
          }
          action={
            fill && (
              <button
                type="button"
                aria-label="Center screenshot"
                disabled={framing.x === 50 && framing.y === 50}
                onClick={() =>
                  commit((prev) => ({
                    ...prev,
                    framing: { ...prev.framing, x: 50, y: 50 },
                  }))
                }
                className={actionClass}
              >
                Center
              </button>
            )
          }
        />
        {fill && (
          <Slider
            label="Screenshot zoom"
            min={100}
            max={250}
            value={framing.zoom}
            unit="%"
            onChange={(zoom) => setState(updateZoom(zoom))}
            onCommit={(zoom) => commit(updateZoom(zoom))}
          />
        )}
      </div>
      {state.frame.type === "device-macbook" && (
        <div className="space-y-3 border-t border-border/60 pt-4">
          <Segments
            label="Tilt"
            options={tiltOptions}
            value={state.laptopTiltTarget}
            onChange={(laptopTiltTarget) =>
              commit((prev) => ({ ...prev, laptopTiltTarget }))
            }
            action={
              <button
                type="button"
                aria-label="Reset hinge"
                disabled={
                  laptopScreenTilt === DEFAULT_HINGE.laptopScreenTilt &&
                  laptopLidRotation === DEFAULT_HINGE.laptopLidRotation
                }
                onClick={() =>
                  commit((prev) => ({ ...prev, ...DEFAULT_HINGE }))
                }
                className={actionClass}
              >
                Reset
              </button>
            }
          />
          <Slider
            label="Opening angle"
            value={laptopScreenTilt}
            min={75}
            max={130}
            unit="°"
            onChange={(v) => setState((prev) => setLaptopTilt(prev, v))}
            onCommit={(v) => commit((prev) => setLaptopTilt(prev, v))}
          />
          <div className="grid grid-cols-4 gap-1.5">
            {[85, DEFAULT_HINGE.laptopScreenTilt, 105, 120].map((angle) => (
              <button
                key={angle}
                type="button"
                aria-pressed={laptopScreenTilt === angle}
                onClick={() => commit((prev) => setLaptopTilt(prev, angle))}
                className="min-h-7 rounded-md bg-muted/70 text-xs tabular-nums text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-accent aria-pressed:text-foreground aria-pressed:ring-1 aria-pressed:ring-primary/40"
              >
                {angle}°
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

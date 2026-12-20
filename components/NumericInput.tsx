"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  id?: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  className: string;
  onPreview?: (value: number) => void;
  onCommit: (value: number) => void;
};

export function NumericInput({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  className,
  onPreview,
  onCommit,
}: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const original = useRef(value);
  const precision = String(step).split(".")[1]?.length ?? 0;
  const parsed = draft === null ? value : Number.parseFloat(draft);
  const valid = parsed >= min && parsed <= max;

  const adjust = useCallback(
    (direction: number, large: boolean) => {
      const base = valid ? parsed : value;
      const next = base + direction * step * (large ? 10 : 1);
      const rounded = Number(
        Math.min(max, Math.max(min, next)).toFixed(precision),
      );
      setDraft(null);
      if (rounded !== value || draft !== null) onCommit(rounded);
    },
    [draft, max, min, onCommit, parsed, precision, step, valid, value],
  );

  useEffect(() => {
    const field = input.current;
    if (!field) return;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || !event.deltaY) return;
      event.preventDefault();
      adjust(-Math.sign(event.deltaY), event.shiftKey);
    };
    // A native listener lets the field consume the wheel without scrolling the panel.
    field.addEventListener("wheel", wheel, { passive: false });
    return () => field.removeEventListener("wheel", wheel);
  }, [adjust]);

  return (
    <input
      id={id}
      ref={input}
      type="text"
      role="spinbutton"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={valid ? parsed : value}
      aria-invalid={!valid}
      inputMode={precision || min < 0 ? "decimal" : "numeric"}
      autoComplete="off"
      spellCheck={false}
      title={`${label} (${min}–${max}) · Scroll or press ↑/↓ · Hold Shift for 10 steps`}
      className={className}
      value={draft ?? value}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => {
        const raw = event.target.value;
        if (
          !/^-?\d*\.?\d*$/.test(raw) ||
          (min >= 0 && raw.startsWith("-")) ||
          (!precision && raw.includes("."))
        )
          return;
        if (draft === null) original.current = value;
        setDraft(raw);
        const next = Number.parseFloat(raw);
        if (next >= min && next <= max)
          onPreview?.(Number(next.toFixed(precision)));
      }}
      onBlur={() => {
        if (draft === null) return;
        if (valid) onCommit(Number(parsed.toFixed(precision)));
        else if (onPreview && Number.isFinite(parsed))
          onCommit(Math.min(max, Math.max(min, parsed)));
        else onPreview?.(original.current);
        setDraft(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          event.preventDefault();
          adjust(event.key === "ArrowUp" ? 1 : -1, event.shiftKey);
        } else if (event.key === "Enter") {
          event.currentTarget.blur();
        } else if (event.key === "Escape" && draft !== null) {
          event.preventDefault();
          onPreview?.(original.current);
          setDraft(null);
        }
      }}
    />
  );
}

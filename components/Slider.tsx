"use client";
import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider as UI_Slider } from "@/components/ui/slider";
import { NumericControl, NumericInput, NumericScrubArea } from "./NumericInput";

function applySnap(
  value: number,
  snapPoints?: number[],
  snapThreshold = 2,
): number {
  if (!snapPoints || snapPoints.length === 0) return value;
  for (const snap of snapPoints) {
    if (Math.abs(value - snap) <= snapThreshold) return snap;
  }
  return value;
}

const Slider = ({
  label,
  value,
  onChange,
  onCommit,
  onDragStart,
  min,
  max,
  inputMin = min,
  inputMax = max,
  step = 1,
  unit = "",
  snapPoints,
  snapThreshold = 2,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  onDragStart?: () => void;
  onCommit?: (v: number) => void;
  min: number;
  max: number;
  inputMin?: number;
  inputMax?: number;
  step?: number;
  unit?: string;
  snapPoints?: number[];
  snapThreshold?: number;
}) => {
  const [dragRange, setDragRange] = useState<[number, number] | null>(null);
  const isDragging = dragRange !== null;
  const [trackMin, trackMax] =
    dragRange ??
    (value < min || value > max ? [inputMin, inputMax] : [min, max]);

  useEffect(() => {
    if (isDragging) {
      const handlePointerUp = () => {
        setDragRange(null);
        document.body.classList.remove("slider-dragging");
      };
      document.addEventListener("pointerup", handlePointerUp);
      document.addEventListener("pointercancel", handlePointerUp);
      return () => {
        document.removeEventListener("pointerup", handlePointerUp);
        document.removeEventListener("pointercancel", handlePointerUp);
      };
    }
  }, [isDragging]);

  const snappedOnChange = (v: number) => {
    onChange(applySnap(v, snapPoints, snapThreshold));
  };

  return (
    <div
      className={`space-y-2 slider-container ${isDragging ? "slider-active" : ""}`}
    >
      <NumericControl
        value={value}
        min={inputMin}
        max={inputMax}
        step={step}
        onPreview={onChange}
        onCommit={onCommit ?? onChange}
      >
        <div className="flex justify-between items-center text-xs">
          <NumericScrubArea asChild>
            <Label className="text-muted-foreground">{label}</Label>
          </NumericScrubArea>
          <div className="flex items-center gap-0 bg-secondary/50 border border-border/50 rounded-md overflow-hidden focus-within:border-primary/50 transition-colors">
            <NumericInput
              label={label}
              hint={
                inputMin < min
                  ? `Type ${inputMin} to ${inputMax} ${unit}`
                  : inputMax > max
                    ? `Type up to ${inputMax} ${unit}`
                    : undefined
              }
              className="w-12 bg-transparent text-xs font-mono text-right px-1 py-1 outline-none text-foreground"
            />
            {unit && (
              <span className="text-xs text-muted-foreground pr-1.5 select-none font-mono">
                {unit}
              </span>
            )}
          </div>
        </div>
      </NumericControl>
      <UI_Slider
        aria-label={label}
        value={[value]}
        onValueChange={(v) => snappedOnChange(v[0])}
        onValueCommit={(v) =>
          onCommit?.(applySnap(v[0], snapPoints, snapThreshold))
        }
        min={trackMin}
        max={trackMax}
        step={step}
        className="w-full"
        onPointerDown={() => {
          onDragStart?.();
          setDragRange([trackMin, trackMax]);
          document.body.classList.add("slider-dragging");
        }}
      />
    </div>
  );
};

export default Slider;

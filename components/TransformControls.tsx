"use client";
import { Crop, FlipHorizontal, FlipVertical } from "lucide-react";
import type React from "react";
import { Button } from "@/components/ui/button";
import { MAX_ARTWORK_SCALE, MIN_ARTWORK_SCALE } from "../lib/canvas";
import type { EditorState } from "../lib/types";
import { CanvasSizeControls } from "./CanvasSizeControls";
import type { AngleReadout } from "./FloatingToolbar";
import Slider from "./Slider";

const PRESETS = [
  {
    name: "Default",
    values: { perspective: 1000, rotateX: 0, rotateY: 0, rotateZ: 0 },
  },
  {
    name: "Subtle Left",
    values: { perspective: 1000, rotateX: 3, rotateY: -10, rotateZ: 0 },
  },
  {
    name: "Subtle Right",
    values: { perspective: 1000, rotateX: -3, rotateY: 10, rotateZ: 0 },
  },
  {
    name: "Dramatic Left",
    values: { perspective: 1000, rotateX: 5, rotateY: -20, rotateZ: 0 },
  },
  {
    name: "Dramatic Right",
    values: { perspective: 1000, rotateX: -5, rotateY: 20, rotateZ: 0 },
  },
  {
    name: "Top Left",
    values: { perspective: 1200, rotateX: 25, rotateY: -10, rotateZ: -15 },
  },
  {
    name: "Top Right",
    values: { perspective: 1200, rotateX: 25, rotateY: 10, rotateZ: 15 },
  },
  {
    name: "Front Depth",
    values: { perspective: 1000, rotateX: 15, rotateY: 0, rotateZ: 0 },
  },
  {
    name: "Side Depth",
    values: { perspective: 1000, rotateX: 0, rotateY: -15, rotateZ: 0 },
  },
];

const LAPTOP_PRESETS = PRESETS.map(({ name, values }) => ({
  name,
  values: { ...values, rotateX: -Math.abs(values.rotateX) },
}));

export default function TransformControls({
  state,
  setState,
  commit,
  onCropClick,
  onAngleStart,
  isCropDisabled,
}: {
  state: EditorState;
  setState: React.Dispatch<React.SetStateAction<EditorState>>;
  commit: (update: EditorState | ((prev: EditorState) => EditorState)) => void;
  onCropClick: () => void;
  onAngleStart: (angle: AngleReadout) => void;
  isCropDisabled: boolean;
}) {
  const presets =
    state.frame.type === "device-macbook" ? LAPTOP_PRESETS : PRESETS;
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-foreground/80 border-b border-border/50 pb-1">
          Transform
        </h3>
        <div className="grid grid-cols-1 gap-4 pt-2">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onCropClick}
              disabled={isCropDisabled}
              className="flex-1 justify-center gap-2 bg-secondary/50 backdrop-blur-sm border-border/50 hover:bg-accent/80 text-xs"
            >
              <Crop className="w-3.5 h-3.5" />
              Crop Image
            </Button>
            <Button
              variant="outline"
              size="sm"
              className={`w-9 flex-shrink-0 bg-secondary/50 backdrop-blur-sm border-border/50 hover:bg-accent/80 transition-colors ${state.flipX ? "bg-accent text-accent-foreground border-primary/50" : ""}`}
              aria-label="Flip horizontal"
              data-tooltip=""
              onClick={() =>
                commit((prev) => ({ ...prev, flipX: !prev.flipX }))
              }
            >
              <FlipHorizontal className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className={`w-9 flex-shrink-0 bg-secondary/50 backdrop-blur-sm border-border/50 hover:bg-accent/80 transition-colors ${state.flipY ? "bg-accent text-accent-foreground border-primary/50" : ""}`}
              aria-label="Flip vertical"
              data-tooltip=""
              onClick={() =>
                commit((prev) => ({ ...prev, flipY: !prev.flipY }))
              }
            >
              <FlipVertical className="w-3.5 h-3.5" />
            </Button>
          </div>
          <CanvasSizeControls
            size={state.canvasSize}
            onPreview={(canvasSize) =>
              setState((prev) => ({ ...prev, canvasSize }))
            }
            onChange={(canvasSize) =>
              commit((prev) => ({ ...prev, canvasSize }))
            }
          />
          <Slider
            label="Scale"
            value={Number(state.scale.toFixed(2))}
            onChange={(v: number) =>
              setState((prev) => ({ ...prev, scale: v }))
            }
            onCommit={(v: number) => commit((prev) => ({ ...prev, scale: v }))}
            min={MIN_ARTWORK_SCALE}
            max={MAX_ARTWORK_SCALE}
            step={0.01}
            snapPoints={[0.5, 0.75, 1, 1.25, 1.5]}
            snapThreshold={0.015}
          />
          <Slider
            label="Padding"
            value={state.padding}
            onChange={(v: number) =>
              setState((prev) => ({ ...prev, padding: v }))
            }
            onCommit={(v: number) =>
              commit((prev) => ({ ...prev, padding: v }))
            }
            min={0}
            max={200}
            inputMax={384}
            unit="px"
            snapPoints={[0, 10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 200]}
            snapThreshold={2}
          />
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-foreground/80 border-b border-border/50 pb-1">
          Positioning
        </h3>
        <div className="grid grid-cols-1 gap-4 pt-2">
          <Slider
            label="Position X"
            value={Math.round(state.positionX)}
            onChange={(v: number) =>
              setState((prev) => ({ ...prev, positionX: v }))
            }
            onCommit={(v: number) =>
              commit((prev) => ({ ...prev, positionX: v }))
            }
            min={-1000}
            max={1000}
            unit="px"
            snapPoints={[0]}
            snapThreshold={8}
          />
          <Slider
            label="Position Y"
            value={Math.round(state.positionY)}
            onChange={(v: number) =>
              setState((prev) => ({ ...prev, positionY: v }))
            }
            onCommit={(v: number) =>
              commit((prev) => ({ ...prev, positionY: v }))
            }
            min={-1000}
            max={1000}
            unit="px"
            snapPoints={[0]}
            snapThreshold={8}
          />
          <Slider
            label="Rotation"
            onDragStart={() => onAngleStart("rotation")}
            value={state.rotation}
            onChange={(v: number) =>
              setState((prev) => ({ ...prev, rotation: v }))
            }
            onCommit={(v: number) =>
              commit((prev) => ({ ...prev, rotation: v }))
            }
            min={-360}
            max={360}
            unit="°"
            snapPoints={[
              0, 45, 90, 135, 180, 270, 360, -45, -90, -135, -180, -270, -360,
            ]}
            snapThreshold={3}
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-border/50 pb-1">
          <h3 className="text-sm font-medium text-foreground/80">
            3D Transform
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              commit((prev) => ({
                ...prev,
                perspective: 1000,
                rotateX: 0,
                rotateY: 0,
                rotateZ: 0,
              }))
            }
            className="h-6 px-2 text-[10px] text-muted-foreground hover:text-foreground transition-colors"
          >
            Reset
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 pt-1">
          {presets.map((preset) => (
            <button
              key={preset.name}
              type="button"
              aria-pressed={
                state.rotateX === preset.values.rotateX &&
                state.rotateY === preset.values.rotateY &&
                state.rotateZ === preset.values.rotateZ
              }
              onClick={() => commit((prev) => ({ ...prev, ...preset.values }))}
              className="group relative flex flex-col items-center p-1.5 rounded-lg border border-border/50 transition-colors bg-secondary/30 hover:bg-accent/50 hover:border-border aria-pressed:bg-accent aria-pressed:border-primary/50 aria-pressed:ring-1 aria-pressed:ring-primary/20"
              aria-label={preset.name}
              data-tooltip=""
            >
              <div
                className="w-full aspect-square bg-foreground/5 rounded-sm shadow-inner transition-transform group-hover:scale-105 overflow-hidden flex items-center justify-center"
                style={{
                  perspective: "80px",
                  transformStyle: "preserve-3d",
                }}
              >
                <div
                  className="w-1/2 h-1/2 bg-foreground/20 rounded-[2px] shadow-sm"
                  style={{
                    transform: `rotateX(${preset.values.rotateX}deg) rotateY(${preset.values.rotateY}deg) rotateZ(${preset.values.rotateZ}deg)`,
                    transformStyle: "preserve-3d",
                  }}
                />
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 pt-2">
          <Slider
            label="Rotate X"
            onDragStart={() => onAngleStart("tilt")}
            value={Math.round(state.rotateX)}
            onChange={(v: number) =>
              setState((prev) => ({ ...prev, rotateX: v }))
            }
            onCommit={(v: number) =>
              commit((prev) => ({ ...prev, rotateX: v }))
            }
            min={-90}
            max={90}
            unit="°"
            snapPoints={[0]}
            snapThreshold={3}
          />
          <Slider
            label="Rotate Y"
            onDragStart={() => onAngleStart("tilt")}
            value={Math.round(state.rotateY)}
            onChange={(v: number) =>
              setState((prev) => ({ ...prev, rotateY: v }))
            }
            onCommit={(v: number) =>
              commit((prev) => ({ ...prev, rotateY: v }))
            }
            min={-90}
            max={90}
            unit="°"
            snapPoints={[0]}
            snapThreshold={3}
          />
          <Slider
            label="Rotate Z"
            onDragStart={() => onAngleStart("roll")}
            value={Math.round(state.rotateZ)}
            onChange={(v: number) =>
              setState((prev) => ({ ...prev, rotateZ: v }))
            }
            onCommit={(v: number) =>
              commit((prev) => ({ ...prev, rotateZ: v }))
            }
            min={-90}
            max={90}
            unit="°"
            snapPoints={[0]}
            snapThreshold={3}
          />
        </div>
      </div>
    </div>
  );
}

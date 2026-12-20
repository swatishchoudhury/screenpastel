import { ArrowLeftRight, ChevronDown } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  type CanvasSize,
  DEFAULT_CANVAS,
  MAX_CANVAS_EDGE,
} from "../lib/canvas";
import { NumericInput } from "./NumericInput";

const presets = [
  { name: "Classic", ratio: "4:3", ...DEFAULT_CANVAS },
  { name: "Square", ratio: "1:1", width: 1080, height: 1080 },
  { name: "Portrait", ratio: "4:5", width: 1080, height: 1350 },
  { name: "Widescreen", ratio: "16:9", width: 1920, height: 1080 },
  { name: "Vertical", ratio: "9:16", width: 1080, height: 1920 },
  { name: "4K", ratio: "16:9", width: 3840, height: 2160 },
];

function Dimension({
  label,
  value,
  onCommit,
}: {
  label: string;
  value: number;
  onCommit: (value: number) => void;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="flex h-9 min-w-0 flex-1 items-center gap-1 rounded-md border border-border/60 bg-secondary/50 px-2 text-xs text-muted-foreground focus-within:ring-1 focus-within:ring-primary"
    >
      <span aria-hidden="true">{label[0]}</span>
      <NumericInput
        id={id}
        label={`Canvas ${label.toLowerCase()} in pixels`}
        value={value}
        min={1}
        max={MAX_CANVAS_EDGE}
        onCommit={onCommit}
        className="min-w-0 flex-1 bg-transparent text-center text-sm tabular-nums text-foreground outline-none aria-invalid:text-destructive"
      />
      <span aria-hidden="true">px</span>
    </label>
  );
}

export function CanvasSizeControls({
  size,
  onChange,
}: {
  size: CanvasSize;
  onChange: (size: CanvasSize) => void;
}) {
  const { width, height } = size;
  const active = presets.find((p) => p.width === width && p.height === height);
  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="text-xs text-muted-foreground">Canvas size</legend>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            aria-label="Canvas size presets"
            className="w-full justify-between bg-secondary/50 border-border/50"
          >
            {active ? `${active.name} · ${active.ratio}` : "Custom"}
            <ChevronDown className="size-4 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[var(--radix-dropdown-menu-trigger-width)]">
          {presets.map((preset) => (
            <DropdownMenuItem
              key={preset.name}
              className="justify-between"
              onSelect={() => {
                if (active !== preset)
                  onChange({ width: preset.width, height: preset.height });
              }}
            >
              {preset.name} · {preset.ratio}
              <span className="text-xs tabular-nums text-muted-foreground">
                {preset.width} × {preset.height}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="flex items-center gap-1">
        <Dimension
          label="Width"
          value={width}
          onCommit={(value) => onChange({ width: value, height })}
        />
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 text-muted-foreground"
          title="Swap width and height"
          aria-label="Swap width and height"
          disabled={width === height}
          onClick={() => onChange({ width: height, height: width })}
        >
          <ArrowLeftRight className="size-4" />
        </Button>
        <Dimension
          label="Height"
          value={height}
          onCommit={(value) => onChange({ width, height: value })}
        />
      </div>
    </fieldset>
  );
}

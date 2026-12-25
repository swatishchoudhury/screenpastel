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
import { NumericControl, NumericInput, NumericScrubArea } from "./NumericInput";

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
  onPreview,
  onCommit,
}: {
  label: string;
  value: number;
  onPreview?: (value: number) => void;
  onCommit: (value: number) => void;
}) {
  const id = useId();
  return (
    <NumericControl
      value={value}
      min={1}
      max={MAX_CANVAS_EDGE}
      onPreview={onPreview}
      onCommit={onCommit}
    >
      <label
        htmlFor={id}
        className="flex h-9 min-w-0 flex-1 items-center gap-1 rounded-md border border-border/60 bg-secondary/50 px-2 text-xs text-muted-foreground focus-within:ring-1 focus-within:ring-primary"
      >
        <NumericScrubArea asChild>
          <span aria-hidden="true" className="-mx-0.5 px-0.5 py-1">
            {label[0]}
          </span>
        </NumericScrubArea>
        <NumericInput
          id={id}
          label={`Canvas ${label.toLowerCase()} in pixels`}
          wrapperClassName="min-w-0 flex-1"
          className="w-full min-w-0 bg-transparent text-center text-sm tabular-nums text-foreground outline-none aria-invalid:text-destructive"
        />
        <span aria-hidden="true">px</span>
      </label>
    </NumericControl>
  );
}

export function CanvasSizeControls({
  size,
  onChange,
  onPreview,
}: {
  size: CanvasSize;
  onChange: (size: CanvasSize) => void;
  onPreview?: (size: CanvasSize) => void;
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
          onPreview={
            onPreview
              ? (value) => onPreview({ width: value, height })
              : undefined
          }
          onCommit={(value) => onChange({ width: value, height })}
        />
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 text-muted-foreground"
          data-tooltip=""
          aria-label="Swap width and height"
          disabled={width === height}
          onClick={() => onChange({ width: height, height: width })}
        >
          <ArrowLeftRight className="size-4" />
        </Button>
        <Dimension
          label="Height"
          value={height}
          onPreview={
            onPreview
              ? (value) => onPreview({ width, height: value })
              : undefined
          }
          onCommit={(value) => onChange({ width, height: value })}
        />
      </div>
    </fieldset>
  );
}

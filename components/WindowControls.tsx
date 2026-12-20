"use client";

import { ChevronDown } from "lucide-react";
import type React from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { DEVICE_FINISH_OPTIONS, FRAMES, isDeviceFrame } from "../lib/data";
import type { EditorState, WindowFrame } from "../lib/types";
import { MockupOptions } from "./MockupOptions";
import Slider from "./Slider";

const renderFramePreview = (type: WindowFrame["type"]) => {
  switch (type) {
    case "none":
      return (
        <div className="w-9 h-6 rounded border border-dashed border-foreground/35 bg-foreground/5" />
      );
    case "macos":
      return (
        <div className="w-9 h-6 rounded border border-foreground/25 bg-foreground/10 overflow-hidden flex flex-col">
          <div className="flex items-center gap-px px-[2px] py-px bg-foreground/15">
            <span className="size-[2px] rounded-full bg-[#ff5f57]" />
            <span className="size-[2px] rounded-full bg-[#febc2e]" />
            <span className="size-[2px] rounded-full bg-[#28c840]" />
          </div>
        </div>
      );
    case "macos-unified":
      return (
        <div className="w-9 h-6 rounded border border-foreground/25 bg-foreground/10 overflow-hidden flex flex-col">
          <div className="flex items-center gap-px px-[2px] py-px bg-foreground/15">
            <span className="size-[2px] rounded-full bg-foreground/40" />
            <span className="size-[2px] rounded-full bg-foreground/40" />
            <span className="size-[2px] rounded-full bg-foreground/40" />
          </div>
        </div>
      );
    case "windows":
      return (
        <div className="w-9 h-6 rounded border border-foreground/25 bg-foreground/10 overflow-hidden flex flex-col">
          <div className="flex items-center justify-end gap-[2px] px-[2px] py-px bg-foreground/15">
            <span className="w-[2px] h-px bg-foreground/50" />
            <span className="size-[2.5px] border-[0.75px] border-foreground/50" />
            <span className="size-[3px] text-[4px] leading-none text-foreground/60">
              ×
            </span>
          </div>
        </div>
      );
    case "browser":
      return (
        <div className="w-9 h-6 rounded border border-foreground/25 bg-foreground/10 overflow-hidden flex flex-col">
          <div className="flex items-center gap-[2px] px-[2px] py-px bg-foreground/15">
            <div className="flex gap-px">
              <span className="size-[2px] rounded-full bg-[#ff5f57]" />
              <span className="size-[2px] rounded-full bg-[#febc2e]" />
              <span className="size-[2px] rounded-full bg-[#28c840]" />
            </div>
            <span className="flex-1 h-[2px] rounded-full bg-background/60" />
          </div>
        </div>
      );
    case "device-iphone":
    case "device-pixel": {
      const iphone = type === "device-iphone";
      return (
        <div
          aria-hidden="true"
          className={`relative h-[31px] w-[15px] border border-foreground/60 bg-foreground/5 ${iphone ? "rounded-[3.5px]" : "rounded-[3px]"}`}
        >
          <span
            className={`absolute left-1/2 top-px -translate-x-1/2 rounded-full bg-foreground/70 ${iphone ? "h-[1.25px] w-[3.5px]" : "size-[1.25px]"}`}
          />
          <span className="absolute -right-[1.5px] top-[8px] h-[3px] w-px rounded-full bg-foreground/50" />
        </div>
      );
    }
    case "device-ipad":
      return (
        <div
          aria-hidden="true"
          className="relative h-[29px] w-[21px] rounded-[2.5px] border border-foreground/60 bg-foreground/5"
        >
          <span className="absolute left-1/2 top-[0.5px] size-px -translate-x-1/2 rounded-full bg-foreground/60" />
        </div>
      );
    case "device-macbook":
      return (
        <div aria-hidden="true" className="flex flex-col items-center">
          <div className="h-[21px] w-8 rounded-t-[2px] border border-foreground/60 bg-foreground/5" />
          <div className="h-[2px] w-9 rounded-b-[2px] bg-foreground/55" />
        </div>
      );
    case "device-imac":
      return (
        <div aria-hidden="true" className="flex flex-col items-center">
          <div className="flex h-[21px] w-8 flex-col justify-end overflow-hidden rounded-[2px] border border-foreground/60 bg-foreground/5">
            <div className="h-[2.5px] bg-foreground/25" />
          </div>
          <div className="h-[3px] w-[4px] bg-foreground/40" />
          <div className="h-[1.5px] w-[9px] rounded-full bg-foreground/55" />
        </div>
      );
    case "device-watch":
      return (
        <div aria-hidden="true" className="flex flex-col items-center">
          <div className="h-[4px] w-[8px] rounded-t-[1.5px] bg-foreground/30" />
          <div className="relative h-[19px] w-[16px] rounded-[4.5px] border border-foreground/60 bg-foreground/5">
            <span className="absolute -right-[2px] top-[4px] h-[3px] w-[1.25px] rounded-r-full bg-foreground/60" />
          </div>
          <div className="h-[4px] w-[8px] rounded-b-[1.5px] bg-foreground/30" />
        </div>
      );
  }
};

export default function WindowControls({
  state,
  setState,
  commit,
}: {
  state: EditorState;
  setState: React.Dispatch<React.SetStateAction<EditorState>>;
  commit: (update: EditorState | ((prev: EditorState) => EditorState)) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-foreground/80 border-b border-border/50 pb-1">
          Mockup
        </h3>
        <div className="grid grid-cols-1 gap-4 pt-2">
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Mockup Type</Label>
            <div className="grid grid-cols-3 gap-2">
              {FRAMES.map((frame) => {
                const active = state.frame.id === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      commit((prev) => {
                        const options = isDeviceFrame(frame.type)
                          ? DEVICE_FINISH_OPTIONS[frame.type]
                          : undefined;
                        const hasCurrent = options?.some(
                          (o) => o.value === prev.deviceFinish,
                        );
                        return {
                          ...prev,
                          frame,
                          artworkFitSize:
                            active || !prev.artworkFitSize
                              ? prev.artworkFitSize
                              : prev.canvasSize,
                          deviceFinish:
                            options && !hasCurrent
                              ? options[0].value
                              : prev.deviceFinish,
                        };
                      })
                    }
                    className={`group relative flex flex-col items-center p-1.5 rounded-lg border transition-all hover:bg-accent/50 ${
                      active
                        ? "bg-accent border-primary/50 ring-1 ring-primary/20"
                        : "bg-secondary/30 border-border/50 hover:border-border"
                    }`}
                  >
                    <div className="w-full h-9 flex items-center justify-center">
                      {renderFramePreview(frame.type)}
                    </div>
                    <span className="mt-1 text-[9px] leading-tight text-muted-foreground text-center">
                      {frame.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          {state.frame.type === "browser" && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Address</Label>
              <input
                type="text"
                value={state.address}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, address: e.target.value }))
                }
                onBlur={(e) =>
                  commit((prev) => ({ ...prev, address: e.target.value }))
                }
                className="w-full px-3 py-2 bg-secondary border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          )}
          {state.frame.type.startsWith("device-") && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Finish</Label>
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    (isDeviceFrame(state.frame.type)
                      ? DEVICE_FINISH_OPTIONS[state.frame.type]
                      : undefined) ?? DEVICE_FINISH_OPTIONS["device-iphone"]
                  ).map((finish) => {
                    const active = state.deviceFinish === finish.value;
                    return (
                      <button
                        key={finish.value}
                        type="button"
                        title={finish.label}
                        aria-label={finish.label}
                        aria-pressed={active}
                        onClick={() =>
                          commit((prev) => ({
                            ...prev,
                            deviceFinish: finish.value,
                          }))
                        }
                        className={`w-7 h-7 rounded-full border transition-all ${
                          active
                            ? "ring-2 ring-primary ring-offset-2 ring-offset-background border-white/60 scale-105"
                            : "border-border/70 hover:scale-105"
                        }`}
                        style={{ backgroundColor: finish.swatch }}
                      />
                    );
                  })}
                </div>
              </div>

              {(state.frame.type === "device-iphone" ||
                state.frame.type === "device-pixel" ||
                state.frame.type === "device-ipad") && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    Orientation
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { value: "portrait", label: "Portrait" },
                        { value: "landscape", label: "Landscape" },
                      ] as const
                    ).map((option) => {
                      const active = state.deviceOrientation === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            commit((prev) => ({
                              ...prev,
                              deviceOrientation: option.value,
                            }))
                          }
                          className={`group relative flex flex-col items-center p-1.5 rounded-lg border transition-all hover:bg-accent/50 ${
                            active
                              ? "bg-accent border-primary/50 ring-1 ring-primary/20"
                              : "bg-secondary/30 border-border/50 hover:border-border"
                          }`}
                        >
                          <div className="w-full h-9 flex items-center justify-center">
                            <div
                              className={
                                option.value === "landscape"
                                  ? "-rotate-90"
                                  : undefined
                              }
                            >
                              {renderFramePreview(state.frame.type)}
                            </div>
                          </div>
                          <span className="mt-1 text-[9px] leading-tight text-muted-foreground text-center">
                            {option.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <MockupOptions
                state={state}
                setState={setState}
                commit={commit}
              />
              <Slider
                label="Glass reflection"
                value={state.reflectionStrength}
                min={0}
                max={100}
                unit="%"
                onChange={(v) =>
                  setState((prev) => ({ ...prev, reflectionStrength: v }))
                }
                onCommit={(v) =>
                  commit((prev) => ({ ...prev, reflectionStrength: v }))
                }
              />
              {state.reflectionStrength > 0 && (
                <>
                  <Slider
                    label="Reflection angle"
                    value={state.reflectionAngle}
                    min={0}
                    max={360}
                    unit="°"
                    onChange={(v) =>
                      setState((prev) => ({ ...prev, reflectionAngle: v }))
                    }
                    onCommit={(v) =>
                      commit((prev) => ({ ...prev, reflectionAngle: v }))
                    }
                  />
                  <Slider
                    label="Reflection position"
                    value={state.reflectionPosition}
                    min={10}
                    max={85}
                    unit="%"
                    onChange={(v) =>
                      setState((prev) => ({ ...prev, reflectionPosition: v }))
                    }
                    onCommit={(v) =>
                      commit((prev) => ({ ...prev, reflectionPosition: v }))
                    }
                  />
                </>
              )}
            </div>
          )}
          {state.frame.type !== "none" &&
            !state.frame.type.startsWith("device-") && (
              <div className="flex items-center space-x-3">
                <Switch
                  id="frame-dark-mode"
                  checked={state.frameDarkMode}
                  onCheckedChange={(checked) =>
                    commit((prev) => ({ ...prev, frameDarkMode: checked }))
                  }
                />
                <Label
                  htmlFor="frame-dark-mode"
                  className="text-sm text-foreground"
                >
                  Dark Mode
                </Label>
              </div>
            )}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-foreground/80 border-b border-border/50 pb-1">
          Mockup Stacking
        </h3>
        <div className="grid grid-cols-1 gap-4 pt-2">
          <div className="flex items-center space-x-3">
            <Switch
              id="stack-enabled"
              checked={state.stack.enabled}
              onCheckedChange={(checked) =>
                commit((prev) => ({
                  ...prev,
                  stack: { ...prev.stack, enabled: checked },
                }))
              }
            />
            <Label htmlFor="stack-enabled" className="text-sm text-foreground">
              Enable Stacking
            </Label>
          </div>
          {state.stack.enabled && (
            <>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Effect Type
                </Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-between bg-secondary/50 backdrop-blur-sm border-border/50 hover:bg-accent/80"
                    >
                      {state.stack.effect === "default"
                        ? "Default"
                        : "Silhouette"}
                      <ChevronDown className="w-4 h-4 ml-auto opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-[140px]">
                    <DropdownMenuItem
                      onClick={() =>
                        commit((prev) => ({
                          ...prev,
                          stack: { ...prev.stack, effect: "default" },
                        }))
                      }
                    >
                      Default
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        commit((prev) => ({
                          ...prev,
                          stack: { ...prev.stack, effect: "silhouette" },
                        }))
                      }
                    >
                      Silhouette
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <Slider
                label="Stack Count"
                value={state.stack.count}
                onChange={(v: number) =>
                  setState((prev) => ({
                    ...prev,
                    stack: { ...prev.stack, count: v },
                  }))
                }
                onCommit={(v: number) =>
                  commit((prev) => ({
                    ...prev,
                    stack: { ...prev.stack, count: v },
                  }))
                }
                min={2}
                max={5}
              />
              <Slider
                label="Stack Scale"
                value={state.stack.scale}
                onChange={(v: number) =>
                  setState((prev) => ({
                    ...prev,
                    stack: { ...prev.stack, scale: v },
                  }))
                }
                onCommit={(v: number) =>
                  commit((prev) => ({
                    ...prev,
                    stack: { ...prev.stack, scale: v },
                  }))
                }
                min={0.85}
                max={0.99}
                step={0.01}
              />
              <Slider
                label="Offset X"
                value={state.stack.offsetX}
                onChange={(v: number) =>
                  setState((prev) => ({
                    ...prev,
                    stack: { ...prev.stack, offsetX: v },
                  }))
                }
                onCommit={(v: number) =>
                  commit((prev) => ({
                    ...prev,
                    stack: { ...prev.stack, offsetX: v },
                  }))
                }
                min={-30}
                max={30}
                unit="px"
              />
              <Slider
                label="Offset Y"
                value={state.stack.offsetY}
                onChange={(v: number) =>
                  setState((prev) => ({
                    ...prev,
                    stack: { ...prev.stack, offsetY: v },
                  }))
                }
                onCommit={(v: number) =>
                  commit((prev) => ({
                    ...prev,
                    stack: { ...prev.stack, offsetY: v },
                  }))
                }
                min={-15}
                max={30}
                unit="px"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

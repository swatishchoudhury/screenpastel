"use client";

import { Slot } from "@radix-ui/react-slot";
import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

const WHEEL_COMMIT_DELAY = 250;
const EDGE_SPEED_START = 240;
const EDGE_SPEED_MAX = 1200;
const EDGE_RAMP_MS = 1200;

const ROLL_STRIP = Array.from({ length: 80 }, (_, index) => index % 10).join(
  "\n",
);
const ROLL_INITIAL_POS = 30;
const ROLL_MIN_POS = 10;
const ROLL_MAX_POS = 69;
const ROLL_RESET_DISTANCE = 30;

type ScrubModifiers = {
  shiftKey?: boolean;
  altKey?: boolean;
};

type NumericConfig = {
  value: number;
  min: number;
  max: number;
  step?: number;
  precision?: number;
  onPreview?: (value: number) => void;
  onCommit: (value: number) => void;
};

type WheelSession = {
  startValue: number;
  finalValue: number;
  timer: number | null;
};

type DragSession = {
  pointerId: number;
  startX: number;
  startValue: number;
  lastValue: number;
  active: boolean;
  lastClientX: number;
  extraDelta: number;
  edgeDirection: -1 | 0 | 1;
  edgeStartedAt: number;
  edgeLastTime: number;
  edgeFrame: number | null;
  modifiers: ScrubModifiers;
};

function getPrecision(step: number) {
  if (!Number.isFinite(step) || step === 0) return 0;
  const [mantissa, exponent] = String(step).split("e-");
  const fraction = mantissa.split(".")[1]?.length ?? 0;
  return exponent ? Math.min(20, fraction + Number(exponent)) : fraction;
}

function roundTo(value: number, precision: number) {
  if (!Number.isFinite(value)) return value;
  const rounded = Number(value.toFixed(Math.min(20, Math.max(0, precision))));
  return Object.is(rounded, -0) ? 0 : rounded;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function useNumericController({
  value,
  min,
  max,
  step = 1,
  precision,
  onPreview,
  onCommit,
}: NumericConfig) {
  const resolvedPrecision = precision ?? getPrecision(step);
  const configRef = useRef({
    value,
    min,
    max,
    step,
    precision: resolvedPrecision,
    onPreview,
    onCommit,
  });
  configRef.current = {
    value,
    min,
    max,
    step,
    precision: resolvedPrecision,
    onPreview,
    onCommit,
  };

  const valueRef = useRef(value);
  valueRef.current = value;
  const originalRef = useRef(value);
  const draftRef = useRef<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const wheelRef = useRef<WheelSession | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  const setDraftValue = useCallback((next: string | null) => {
    draftRef.current = next;
    setDraft(next);
  }, []);

  const getBaseValue = useCallback(() => {
    const raw = draftRef.current;
    if (raw !== null) {
      const parsed = Number.parseFloat(raw);
      const { min: lo, max: hi } = configRef.current;
      if (Number.isFinite(parsed) && parsed >= lo && parsed <= hi)
        return parsed;
    }
    return valueRef.current;
  }, []);

  const computeNext = useCallback(
    (base: number, delta: number, modifiers: ScrubModifiers = {}) => {
      const cfg = configRef.current;
      const fine = Boolean(modifiers.altKey) && cfg.precision > 0;
      const factor = modifiers.shiftKey ? 10 : fine ? 0.1 : 1;
      const step = cfg.step * factor;
      const outPrecision = fine ? cfg.precision + 1 : cfg.precision;
      const raw = base + delta * step;
      const rounded = roundTo(clamp(raw, cfg.min, cfg.max), outPrecision);
      return clamp(rounded, cfg.min, cfg.max);
    },
    [],
  );

  const applyPreview = useCallback((next: number) => {
    valueRef.current = next;
    configRef.current.onPreview?.(next);
  }, []);

  const flushWheel = useCallback(() => {
    const session = wheelRef.current;
    if (!session) return;
    wheelRef.current = null;
    if (session.timer !== null) window.clearTimeout(session.timer);
    if (session.finalValue !== session.startValue)
      configRef.current.onCommit(session.finalValue);
  }, []);

  const onWheel = useCallback(
    (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || !event.deltaY) return;

      const direction = -Math.sign(event.deltaY);
      const hadDraft = draftRef.current !== null;
      const session = wheelRef.current;
      // Ignore a draft while a wheel session is active so previews accumulate cleanly.
      const base =
        !session && hadDraft
          ? getBaseValue()
          : (session?.finalValue ?? valueRef.current);
      const next = computeNext(base, direction, event);
      // At a limit there is nothing to adjust; let the panel scroll instead.
      if (next === base && !hadDraft && !session) return;
      event.preventDefault();
      if (hadDraft) setDraftValue(null);

      let activeSession = session;
      if (!activeSession) {
        if (next === valueRef.current && !hadDraft) return;
        activeSession = {
          startValue: hadDraft ? originalRef.current : valueRef.current,
          finalValue: valueRef.current,
          timer: null,
        };
        wheelRef.current = activeSession;
      }

      if (next !== valueRef.current) applyPreview(next);
      activeSession.finalValue = valueRef.current;
      if (activeSession.timer !== null)
        window.clearTimeout(activeSession.timer);
      activeSession.timer = window.setTimeout(flushWheel, WHEEL_COMMIT_DELAY);
    },
    [applyPreview, computeNext, flushWheel, getBaseValue, setDraftValue],
  );

  const handleInputChange = useCallback(
    (raw: string) => {
      flushWheel();
      const cfg = configRef.current;
      if (
        !/^-?\d*\.?\d*$/.test(raw) ||
        (cfg.min >= 0 && raw.startsWith("-")) ||
        (!cfg.precision && raw.includes("."))
      )
        return;
      if (draftRef.current === null) originalRef.current = valueRef.current;
      draftRef.current = raw;
      setDraft(raw);
      const next = Number.parseFloat(raw);
      if (Number.isFinite(next) && next >= cfg.min && next <= cfg.max) {
        const rounded = clamp(roundTo(next, cfg.precision), cfg.min, cfg.max);
        if (rounded !== valueRef.current) {
          valueRef.current = rounded;
          cfg.onPreview?.(rounded);
        }
      }
    },
    [flushWheel],
  );

  const commitDraft = useCallback(() => {
    const raw = draftRef.current;
    if (raw === null) return;
    const cfg = configRef.current;
    const parsed = Number.parseFloat(raw);
    const valid =
      Number.isFinite(parsed) && parsed >= cfg.min && parsed <= cfg.max;
    setDraftValue(null);
    if (valid) {
      const next = clamp(roundTo(parsed, cfg.precision), cfg.min, cfg.max);
      valueRef.current = next;
      cfg.onCommit(next);
    } else if (cfg.onPreview && Number.isFinite(parsed)) {
      const next = clamp(roundTo(parsed, cfg.precision), cfg.min, cfg.max);
      valueRef.current = next;
      cfg.onCommit(next);
    } else {
      const back = clamp(
        roundTo(originalRef.current, cfg.precision),
        cfg.min,
        cfg.max,
      );
      valueRef.current = back;
      cfg.onPreview?.(back);
    }
  }, [setDraftValue]);

  const cancelDraft = useCallback(() => {
    if (draftRef.current === null) return;
    const cfg = configRef.current;
    const back = clamp(
      roundTo(originalRef.current, cfg.precision),
      cfg.min,
      cfg.max,
    );
    setDraftValue(null);
    valueRef.current = back;
    cfg.onPreview?.(back);
  }, [setDraftValue]);

  const adjustByStep = useCallback(
    (direction: number, modifiers: ScrubModifiers = {}) => {
      flushWheel();
      const cfg = configRef.current;
      const raw = draftRef.current;
      const parsed = raw !== null ? Number.parseFloat(raw) : Number.NaN;
      const valid =
        raw !== null &&
        Number.isFinite(parsed) &&
        parsed >= cfg.min &&
        parsed <= cfg.max;
      const base = valid ? parsed : valueRef.current;
      const next = computeNext(base, direction, modifiers);
      const hadDraft = raw !== null;
      if (hadDraft) setDraftValue(null);
      if (next !== valueRef.current || hadDraft) {
        valueRef.current = next;
        cfg.onCommit(next);
      }
    },
    [computeNext, flushWheel, setDraftValue],
  );

  const startScrub = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0 || !event.isPrimary || dragRef.current) return;
      event.preventDefault();
      flushWheel();
      commitDraft();
      if (document.activeElement instanceof HTMLInputElement)
        document.activeElement.blur();

      const target = event.currentTarget;
      try {
        target.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture can fail for synthetic events; window listeners still track the drag.
      }

      const startValue = valueRef.current;
      const session: DragSession = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startValue,
        lastValue: startValue,
        active: false,
        lastClientX: event.clientX,
        extraDelta: 0,
        edgeDirection: 0,
        edgeStartedAt: 0,
        edgeLastTime: 0,
        edgeFrame: null,
        modifiers: { shiftKey: event.shiftKey, altKey: event.altKey },
      };
      dragRef.current = session;
      document.body.classList.add("numeric-scrubbing");

      function stopEdge() {
        if (session.edgeFrame !== null) cancelAnimationFrame(session.edgeFrame);
        session.edgeFrame = null;
        session.edgeDirection = 0;
      }

      function applyDelta(delta: number, modifiers: ScrubModifiers) {
        if (dragRef.current !== session) return;
        const next = computeNext(session.startValue, delta, modifiers);
        if (next !== session.lastValue) {
          session.lastValue = next;
          applyPreview(next);
        }
      }

      function tickEdge(now: number) {
        if (dragRef.current !== session || session.edgeDirection === 0) return;
        if (session.edgeLastTime === 0) session.edgeLastTime = now;
        const elapsed = Math.min(50, Math.max(0, now - session.edgeLastTime));
        session.edgeLastTime = now;
        const ramp = Math.min(
          1,
          Math.max(0, (now - session.edgeStartedAt) / EDGE_RAMP_MS),
        );
        const speed =
          EDGE_SPEED_START + (EDGE_SPEED_MAX - EDGE_SPEED_START) * ramp;
        session.extraDelta += session.edgeDirection * speed * (elapsed / 1000);
        applyDelta(
          session.lastClientX - session.startX + session.extraDelta,
          session.modifiers,
        );
        session.edgeFrame = requestAnimationFrame(tickEdge);
      }

      function startEdge(direction: -1 | 1) {
        if (session.edgeDirection === direction) return;
        stopEdge();
        session.edgeDirection = direction;
        const now = performance.now();
        session.edgeStartedAt = now;
        session.edgeLastTime = now;
        session.edgeFrame = requestAnimationFrame(tickEdge);
      }

      function cleanup() {
        stopEdge();
        window.removeEventListener("pointermove", handleMove);
        window.removeEventListener("pointerup", handleUp);
        window.removeEventListener("pointercancel", handleCancel);
        window.removeEventListener("blur", handleWindowBlur);
        document.body.classList.remove("numeric-scrubbing");
        try {
          if (target.hasPointerCapture(session.pointerId))
            target.releasePointerCapture(session.pointerId);
        } catch {
          // Ignore capture release failures during teardown.
        }
      }

      function finish(cancelled: boolean) {
        const current = dragRef.current;
        if (!current || current.pointerId !== session.pointerId) return;
        dragRef.current = null;
        dragCleanupRef.current = null;
        cleanup();
        if (!current.active) return;
        if (cancelled) {
          valueRef.current = current.startValue;
          configRef.current.onPreview?.(current.startValue);
        } else if (current.lastValue !== current.startValue) {
          valueRef.current = current.lastValue;
          configRef.current.onCommit(current.lastValue);
        }
      }

      function handleMove(moveEvent: PointerEvent) {
        const current = dragRef.current;
        if (!current || moveEvent.pointerId !== current.pointerId) return;
        const deltaX = moveEvent.clientX - current.startX;
        if (!current.active) {
          if (deltaX === 0) return;
          current.active = true;
        }
        current.lastClientX = moveEvent.clientX;
        current.modifiers = {
          shiftKey: moveEvent.shiftKey,
          altKey: moveEvent.altKey,
        };
        if (moveEvent.clientX <= 0) startEdge(-1);
        else if (moveEvent.clientX >= window.innerWidth - 1) startEdge(1);
        else stopEdge();
        moveEvent.preventDefault();
        applyDelta(deltaX + current.extraDelta, current.modifiers);
      }

      function handleUp(upEvent: PointerEvent) {
        if (upEvent.pointerId === session.pointerId) finish(false);
      }

      function handleCancel(cancelEvent: PointerEvent) {
        if (cancelEvent.pointerId === session.pointerId) finish(true);
      }

      function handleWindowBlur() {
        finish(false);
      }

      window.addEventListener("pointermove", handleMove, { passive: false });
      window.addEventListener("pointerup", handleUp);
      window.addEventListener("pointercancel", handleCancel);
      window.addEventListener("blur", handleWindowBlur);
      dragCleanupRef.current = () => finish(false);
    },
    [applyPreview, commitDraft, computeNext, flushWheel],
  );

  useEffect(() => {
    const flush = () => flushWheel();
    window.addEventListener("pointerdown", flush, true);
    window.addEventListener("blur", flush);
    return () => {
      window.removeEventListener("pointerdown", flush, true);
      window.removeEventListener("blur", flush);
    };
  }, [flushWheel]);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
      dragRef.current = null;
      flushWheel();
    };
  }, [flushWheel]);

  const parsed = draft === null ? value : Number.parseFloat(draft);
  const valid = Number.isFinite(parsed) && parsed >= min && parsed <= max;

  return {
    value,
    min,
    max,
    step,
    precision: resolvedPrecision,
    draft,
    parsed,
    valid,
    flushWheel,
    onWheel,
    handleInputChange,
    commitDraft,
    cancelDraft,
    adjustByStep,
    startScrub,
  };
}

type NumericController = ReturnType<typeof useNumericController>;

const NumericControlContext = createContext<NumericController | null>(null);

export function NumericControl({
  children,
  ...config
}: NumericConfig & { children: React.ReactNode }) {
  const control = useNumericController(config);
  return (
    <NumericControlContext.Provider value={control}>
      {children}
    </NumericControlContext.Provider>
  );
}

type InputProps = {
  id?: string;
  label: string;
  hint?: string;
  className: string;
  wrapperClassName?: string;
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  onPreview?: (value: number) => void;
  onCommit?: (value: number) => void;
};

type RollDirection = -1 | 0 | 1;

type RollToken =
  | { type: "digit"; key: string; digit: number }
  | { type: "char"; key: string; char: string };

function tokenizeRollValue(text: string): RollToken[] {
  const tokens: RollToken[] = [];
  const dot = text.indexOf(".");
  const integerEnd = dot === -1 ? text.length : dot;
  let start = 0;
  if (text.startsWith("-")) {
    tokens.push({ type: "char", key: "sign", char: "-" });
    start = 1;
  }
  for (let index = start; index < integerEnd; index++) {
    const char = text[index];
    if (char >= "0" && char <= "9") {
      tokens.push({
        type: "digit",
        key: `i${integerEnd - 1 - index}`,
        digit: Number(char),
      });
    } else {
      tokens.push({ type: "char", key: `c${index}`, char });
    }
  }
  if (dot !== -1) {
    tokens.push({ type: "char", key: "dot", char: "." });
    for (let index = dot + 1; index < text.length; index++) {
      const char = text[index];
      if (char >= "0" && char <= "9") {
        tokens.push({
          type: "digit",
          key: `f${index - dot}`,
          digit: Number(char),
        });
      } else {
        tokens.push({ type: "char", key: `c${index}`, char });
      }
    }
  }
  return tokens;
}

function DigitColumn({
  digit,
  direction,
  enter,
}: {
  digit: number;
  direction: RollDirection;
  enter: RollDirection;
}) {
  const [reel, setReel] = useState(() => ({
    digit,
    pos: ROLL_INITIAL_POS + digit,
    animate: true,
  }));

  useLayoutEffect(() => {
    if (reel.digit === digit) return;
    const dir = direction === 0 ? 1 : direction;
    const delta =
      dir > 0
        ? (digit - reel.digit + 10) % 10
        : -((reel.digit - digit + 10) % 10);
    let pos = reel.pos + delta;
    let animate = true;
    if (pos > ROLL_MAX_POS) {
      pos -= ROLL_RESET_DISTANCE;
      animate = false;
    } else if (pos < ROLL_MIN_POS) {
      pos += ROLL_RESET_DISTANCE;
      animate = false;
    }
    setReel({ digit, pos, animate });
  }, [digit, direction, reel]);

  return (
    <span
      className={cn(
        "numeric-roll-slot",
        enter === 1 && "numeric-roll-enter-up",
        enter === -1 && "numeric-roll-enter-down",
      )}
    >
      <span
        className="numeric-roll-strip"
        style={{
          transform: `translateY(-${reel.pos}lh)`,
          transition: reel.animate ? undefined : "none",
        }}
      >
        {ROLL_STRIP}
      </span>
    </span>
  );
}

function RollingNumber({ value }: { value: number }) {
  const tokens = tokenizeRollValue(String(value));
  const keys = tokens.map((token) => token.key).join("|");
  const prevValueRef = useRef(value);
  const lastDirectionRef = useRef<-1 | 1>(1);
  const prevKeysRef = useRef<Set<string> | null>(null);

  const prevMagnitude = Math.abs(prevValueRef.current);
  const magnitude = Math.abs(value);
  const direction: RollDirection =
    magnitude > prevMagnitude ? 1 : magnitude < prevMagnitude ? -1 : 0;
  if (direction !== 0) lastDirectionRef.current = direction;
  const enterDirection = lastDirectionRef.current;
  const prevKeys = prevKeysRef.current;

  useLayoutEffect(() => {
    prevValueRef.current = value;
    prevKeysRef.current = new Set(keys.split("|"));
  }, [value, keys]);

  return (
    <>
      {tokens.map((token) =>
        token.type === "digit" ? (
          <DigitColumn
            key={token.key}
            digit={token.digit}
            direction={direction}
            enter={
              prevKeys !== null && !prevKeys.has(token.key) ? enterDirection : 0
            }
          />
        ) : (
          <span key={token.key} className="numeric-roll-char">
            {token.char}
          </span>
        ),
      )}
    </>
  );
}

function NumericInputField({
  id,
  label,
  hint = "Shift + ↑/↓ for larger steps",
  className,
  wrapperClassName,
  control,
}: InputProps & { control: NumericController }) {
  const input = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const rolling = !focused && control.draft === null;

  useEffect(() => {
    const field = input.current;
    if (!field) return;
    const wheel = (event: WheelEvent) => control.onWheel(event);
    // Keep a non-passive listener so scrolling over the field adjusts its value
    // instead of scrolling the inspector behind it.
    field.addEventListener("wheel", wheel, { passive: false });
    return () => field.removeEventListener("wheel", wheel);
  }, [control.onWheel]);

  return (
    <span className={cn("relative inline-flex", wrapperClassName)}>
      <input
        id={id}
        ref={input}
        type="text"
        role="spinbutton"
        aria-label={label}
        aria-valuemin={control.min}
        aria-valuemax={control.max}
        aria-valuenow={control.valid ? control.parsed : control.value}
        aria-invalid={!control.valid}
        inputMode={
          control.precision > 0 || control.min < 0 ? "decimal" : "numeric"
        }
        autoComplete="off"
        spellCheck={false}
        data-tooltip={hint}
        aria-description="Use the arrow keys to adjust. Hold Shift for ten steps or Alt for finer steps."
        className={className}
        style={rolling ? { color: "transparent" } : undefined}
        value={control.draft ?? control.value}
        onFocus={(event) => {
          setFocused(true);
          event.currentTarget.select();
        }}
        onChange={(event) => control.handleInputChange(event.target.value)}
        onBlur={() => {
          control.commitDraft();
          control.flushWheel();
          setFocused(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            control.adjustByStep(event.key === "ArrowUp" ? 1 : -1, event);
          } else if (event.key === "Enter") {
            event.currentTarget.blur();
          } else if (event.key === "Escape" && control.draft !== null) {
            event.preventDefault();
            control.cancelDraft();
          }
        }}
      />
      {rolling ? (
        <span
          aria-hidden="true"
          className={cn(className, "numeric-roll-overlay")}
        >
          <RollingNumber value={control.value} />
        </span>
      ) : null}
    </span>
  );
}

function StandaloneNumericInput({
  value,
  min,
  max,
  step,
  precision,
  onPreview,
  onCommit,
  ...rest
}: InputProps & {
  value: number;
  min: number;
  max: number;
  onCommit: (value: number) => void;
}) {
  const control = useNumericController({
    value,
    min,
    max,
    step,
    precision,
    onPreview,
    onCommit,
  });
  return <NumericInputField {...rest} control={control} />;
}

export function NumericInput(props: InputProps) {
  const context = useContext(NumericControlContext);
  if (context) return <NumericInputField {...props} control={context} />;

  if (
    props.value === undefined ||
    props.min === undefined ||
    props.max === undefined ||
    !props.onCommit
  ) {
    throw new Error(
      "NumericInput requires value, min, max and onCommit unless it is rendered inside NumericControl.",
    );
  }

  return (
    <StandaloneNumericInput
      value={props.value}
      min={props.min}
      max={props.max}
      step={props.step}
      precision={props.precision}
      onPreview={props.onPreview}
      onCommit={props.onCommit}
      id={props.id}
      label={props.label}
      hint={props.hint}
      className={props.className}
      wrapperClassName={props.wrapperClassName}
    />
  );
}

export function NumericScrubArea({
  asChild = false,
  className,
  children,
}: {
  asChild?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const control = useContext(NumericControlContext);
  if (!control) {
    throw new Error("NumericScrubArea must be rendered inside NumericControl.");
  }
  const Comp = asChild ? Slot : "span";
  return (
    <Comp
      data-slot="numeric-scrub-area"
      className={cn("cursor-ew-resize touch-none select-none", className)}
      onPointerDown={control.startScrub}
      onClick={(event: React.MouseEvent<HTMLElement>) => event.preventDefault()}
    >
      {children}
    </Comp>
  );
}

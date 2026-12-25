"use client";

import { useEffect, useRef } from "react";

export default function EditorTooltip() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tip = ref.current;
    if (!tip) return;
    let active: HTMLElement | null = null;
    let timer: number;
    let keyboard = true;

    const hide = () => {
      window.clearTimeout(timer);
      active = null;
      tip.style.opacity = "0";
      tip.style.visibility = "hidden";
    };

    const show = (event: PointerEvent | FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const hover = event instanceof PointerEvent;
      if (hover && (event.pointerType !== "mouse" || event.buttons)) return;
      if (!hover && (!keyboard || !event.target.matches(":focus-visible")))
        return;
      const target = event.target.closest<HTMLElement>("[data-tooltip]");
      if (!target || target === active || target.matches(":disabled")) return;
      hide();
      active = target;
      timer = window.setTimeout(
        () => {
          if (!target.isConnected || !target.getClientRects().length) return;
          const label =
            target.dataset.tooltip || target.getAttribute("aria-label");
          if (!label) return;
          const shortcut = target.dataset.shortcut;
          tip.textContent = label;
          if (shortcut) {
            const keys = document.createElement("kbd");
            keys.className = "ml-2 font-sans text-white/60";
            keys.textContent = /Mac|iPhone|iPad/.test(navigator.platform)
              ? shortcut.replace("Ctrl+", "⌘").replace("Shift+", "⇧")
              : shortcut;
            tip.append(keys);
          }
          const rect = target.getBoundingClientRect();
          const left = rect.left + (rect.width - tip.offsetWidth) / 2;
          const top = rect.top - tip.offsetHeight - 8;
          tip.style.left = `${Math.max(8, Math.min(left, window.innerWidth - tip.offsetWidth - 8))}px`;
          tip.style.top = `${top >= 8 ? top : rect.bottom + 8}px`;
          tip.style.visibility = "visible";
          tip.style.opacity = "1";
        },
        hover ? 400 : 0,
      );
    };
    const leave = (event: PointerEvent | FocusEvent) => {
      if (
        event.relatedTarget instanceof Node &&
        active?.contains(event.relatedTarget)
      )
        return;
      hide();
    };
    const down = () => {
      keyboard = false;
      hide();
    };
    const keys = (event: KeyboardEvent) => {
      keyboard = true;
      if (
        event.key === "Escape" ||
        event.key === "Enter" ||
        event.key === " " ||
        event.target instanceof HTMLInputElement
      )
        hide();
    };
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("pointerover", show, { signal });
    document.addEventListener("pointerout", leave, { signal });
    document.addEventListener("focusin", show, { signal });
    document.addEventListener("focusout", leave, { signal });
    document.addEventListener("pointerdown", down, { signal, capture: true });
    document.addEventListener("keydown", keys, { signal });
    document.addEventListener("scroll", hide, { signal, capture: true });
    window.addEventListener("resize", hide, { signal });
    window.addEventListener("blur", hide, { signal });
    return () => {
      hide();
      controller.abort();
    };
  }, []);

  return (
    <div
      ref={ref}
      role="tooltip"
      className="pointer-events-none invisible fixed top-0 left-0 z-[100] w-max max-w-[min(16rem,calc(100vw-16px))] rounded-md bg-[#27272a] px-2.5 py-1.5 text-center text-xs leading-4 font-medium text-white opacity-0 shadow-md motion-safe:transition-[opacity,visibility] motion-safe:duration-[120ms]"
    />
  );
}

import { useIsRouting } from "@solidjs/router";
import { createEffect, onCleanup } from "solid-js";

const BAR_ID = "app-route-progress";

function ensureBar(): HTMLElement {
  const existing = document.getElementById(BAR_ID);
  if (existing) return existing;

  const bar = document.createElement("div");
  bar.id = BAR_ID;
  Object.assign(bar.style, {
    position: "fixed",
    top: "0",
    left: "0",
    right: "0",
    height: "2px",
    width: "100vw",
    opacity: "0",
    zIndex: "99999",
    pointerEvents: "none",
    background: "linear-gradient(90deg, #2563eb, #06b6d4)",
    boxShadow: "0 0 8px rgba(37, 99, 235, 0.5)",
    transformOrigin: "left center",
    transform: "scaleX(0)",
    transition: "transform 0.25s ease, opacity 0.2s ease"
  } as CSSStyleDeclaration);
  document.body.appendChild(bar);
  return bar;
}

export function RouteProgress() {
  if (typeof window === "undefined") return null;
  const routing = useIsRouting();
  const bar = ensureBar();
  let trickleTimer: number | null = null;
  let finishTimer: number | null = null;
  let active = false;

  const clearTimers = () => {
    if (trickleTimer !== null) {
      window.clearInterval(trickleTimer);
      trickleTimer = null;
    }
    if (finishTimer !== null) {
      window.clearTimeout(finishTimer);
      finishTimer = null;
    }
  };
  const start = () => {
    if (active) return;
    active = true;
    clearTimers();
    bar.style.opacity = "1";
    bar.dataset.progress = "0.18";
    bar.style.transform = "scaleX(0.18)";
    trickleTimer = window.setInterval(() => {
      const current = Number.parseFloat(bar.dataset.progress || "0.18");
      if (current >= 0.85) return;
      const next = Math.min(current + Math.random() * 0.09, 0.85);
      bar.dataset.progress = String(next);
      bar.style.transform = `scaleX(${next})`;
    }, 180);
  };
  const done = () => {
    if (!active) return;
    active = false;
    clearTimers();
    bar.dataset.progress = "1";
    bar.style.transform = "scaleX(1)";
    finishTimer = window.setTimeout(() => {
      bar.style.opacity = "0";
      bar.style.transform = "scaleX(0)";
      bar.dataset.progress = "0";
    }, 220);
  };

  createEffect(
    () => routing(),
    (isRouting) => {
      if (isRouting) start();
      else done();
    }
  );

  onCleanup(() => {
    clearTimers();
  });

  return null;
}

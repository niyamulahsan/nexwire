import { useEffect, useRef } from "preact/hooks";
import { useLocation } from "preact-iso";

const BAR_ID = "app-route-progress";

function ensureBar(): HTMLElement {
  const existing = document.getElementById(BAR_ID);
  if (existing) return existing;

  const bar = document.createElement("div");
  bar.id = BAR_ID;
  bar.style.position = "fixed";
  bar.style.top = "0";
  bar.style.left = "0";
  bar.style.right = "0";
  bar.style.height = "2px";
  bar.style.width = "100vw";
  bar.style.opacity = "0";
  bar.style.zIndex = "99999";
  bar.style.pointerEvents = "none";
  bar.style.background = "linear-gradient(90deg, #2563eb, #06b6d4)";
  bar.style.boxShadow = "0 0 8px rgba(37, 99, 235, 0.5)";
  bar.style.transformOrigin = "left center";
  bar.style.transform = "scaleX(0)";
  bar.style.transition = "transform 0.25s ease, opacity 0.2s ease";
  document.body.appendChild(bar);
  return bar;
}

export function RouteProgress() {
  const { url } = useLocation();
  const first = useRef(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const bar = ensureBar();

    if (first.current) {
      first.current = false;
      return;
    }

    bar.style.opacity = "1";
    bar.dataset.progress = "0.85";
    bar.style.transform = "scaleX(0.85)";
    const t1 = window.setTimeout(() => {
      bar.dataset.progress = "1";
      bar.style.transform = "scaleX(1)";
    }, 80);
    const t2 = window.setTimeout(() => {
      bar.style.opacity = "0";
      bar.style.transform = "scaleX(0)";
      bar.dataset.progress = "0";
    }, 280);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [url]);

  return null;
}

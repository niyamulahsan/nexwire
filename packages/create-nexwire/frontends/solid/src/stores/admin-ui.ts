import { Offcanvas } from "bootstrap";
import { createSignal } from "solid-js";

const THEME_KEY = "bs-theme";
const SIDEBAR_COLLAPSE_KEY = "sidebar-open-collapses";
const SIDEBAR_SCROLL_KEY = "sidebar-scroll-top";
type ThemeMode = "light" | "dark";

let sidebarAccordionEl: HTMLElement | null = null;
let sidebarScrollListener: (() => void) | null = null;
const [sidebarOpenCollapseIds, setSidebarOpenCollapseIds] = createSignal<string[]>([]);

export const [themeMode, setThemeMode] = createSignal<ThemeMode>("dark");
export const [sidebarCollapsed, setSidebarCollapsed] = createSignal(false);
export const [sidebarScrollTop, setSidebarScrollTop] = createSignal(0);

function applyThemeDom(mode: ThemeMode) {
  document.documentElement.setAttribute("data-bs-theme", mode);
  localStorage.setItem(THEME_KEY, mode);
}

function setSidebarCollapseOpen(id: string, open: boolean) {
  const ids = new Set(sidebarOpenCollapseIds());
  if (open) ids.add(id);
  else ids.delete(id);
  const next = Array.from(ids);
  setSidebarOpenCollapseIds(next);
  localStorage.setItem(SIDEBAR_COLLAPSE_KEY, JSON.stringify(next));
}

export const themeIcon = () => (themeMode() === "dark" ? "bi bi-sun" : "bi bi-moon-stars");

let themeInitialized = false;
export function initTheme() {
  if (themeInitialized) return;
  themeInitialized = true;
  const saved = localStorage.getItem(THEME_KEY);
  const mode: ThemeMode =
    saved === "light" || saved === "dark" ? saved : document.documentElement.getAttribute("data-bs-theme") === "light" ? "light" : "dark";
  applyThemeDom(mode);
  setThemeMode(mode);
}

export function toggleTheme() {
  const next: ThemeMode = themeMode() === "dark" ? "light" : "dark";
  setThemeMode(next);
  applyThemeDom(next);
}

export function toggleSidebar() {
  const isMobile = window.innerWidth < 992;
  const sidebarEl = document.getElementById("appSidebar");
  if (isMobile) {
    if (!sidebarEl) return;
    Offcanvas.getOrCreateInstance(sidebarEl).toggle();
    return;
  }
  setSidebarCollapsed((v) => !v);
}

export function closeSidebar() {
  const isMobile = window.innerWidth < 992;
  if (isMobile) {
    const sidebarEl = document.getElementById("appSidebar");
    if (sidebarEl) Offcanvas.getOrCreateInstance(sidebarEl).hide();
    return;
  }
  setSidebarCollapsed(true);
}

export function initSidebarCollapsePersistence() {
  let ids: string[] = [];
  try {
    const raw = localStorage.getItem(SIDEBAR_COLLAPSE_KEY);
    ids = raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    ids = [];
  }
  setTimeout(() => setSidebarOpenCollapseIds(ids), 0);

  ids.forEach((id) => {
    const collapse = document.getElementById(id);
    if (!collapse) return;
    collapse.classList.add("show");
    const trigger = document.querySelector(`[data-bs-target="#${id}"]`);
    if (trigger instanceof HTMLElement) {
      trigger.classList.remove("collapsed");
      trigger.setAttribute("aria-expanded", "true");
    }
  });

  const sidebarAccordion = (document.querySelector("#accordion-sidebar") ??
    document.querySelector(".sidebar .accordion")) as HTMLElement | null;
  if (sidebarAccordion) {
    const storedTop = Number(localStorage.getItem(SIDEBAR_SCROLL_KEY) || "0");
    const top = Number.isFinite(storedTop) ? storedTop : 0;
    setSidebarScrollTop(top);
    sidebarAccordion.scrollTop = top;
    sidebarAccordionEl = sidebarAccordion;
    sidebarScrollListener = () => {
      const v = sidebarAccordion.scrollTop;
      setSidebarScrollTop(v);
      localStorage.setItem(SIDEBAR_SCROLL_KEY, String(v));
    };
    sidebarAccordion.addEventListener("scroll", sidebarScrollListener, { passive: true });
  }

  document.addEventListener("shown.bs.collapse", (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (target?.id) setSidebarCollapseOpen(target.id, true);
  });
  document.addEventListener("hidden.bs.collapse", (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (target?.id) setSidebarCollapseOpen(target.id, false);
  });
}

export function cleanupSidebarCollapsePersistence() {
  if (sidebarAccordionEl && sidebarScrollListener) {
    sidebarAccordionEl.removeEventListener("scroll", sidebarScrollListener);
  }
  sidebarAccordionEl = null;
  sidebarScrollListener = null;
}

// init at module load (outside component ownership)
if (typeof document !== "undefined") {
  initTheme();
}

export const useAdminUiStore = () => ({
  get themeMode() {
    return themeMode();
  },
  get sidebarCollapsed() {
    return sidebarCollapsed();
  },
  get sidebarOpenCollapseIds() {
    return sidebarOpenCollapseIds();
  },
  get sidebarScrollTop() {
    return sidebarScrollTop();
  },
  themeIcon,
  initTheme,
  toggleTheme,
  toggleSidebar,
  closeSidebar,
  initSidebarCollapsePersistence,
  cleanupSidebarCollapsePersistence
});

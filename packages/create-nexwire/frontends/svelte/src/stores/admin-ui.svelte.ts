import { Offcanvas } from "bootstrap";

const THEME_KEY = "bs-theme";
const SIDEBAR_COLLAPSE_KEY = "sidebar-open-collapses";
const SIDEBAR_SCROLL_KEY = "sidebar-scroll-top";
type ThemeMode = "light" | "dark";

let sidebarAccordionEl: HTMLElement | null = null;
let sidebarScrollListener: (() => void) | null = null;
let _sidebarOpenCollapseIds = $state<string[]>([]);
let _themeMode = $state<ThemeMode>("dark");
let _sidebarCollapsed = $state(false);
let _sidebarScrollTop = $state(0);

function applyThemeDom(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-bs-theme", mode);
  localStorage.setItem(THEME_KEY, mode);
}

function setSidebarCollapseOpen(id: string, open: boolean) {
  const ids = new Set(_sidebarOpenCollapseIds);
  if (open) ids.add(id);
  else ids.delete(id);
  const next = Array.from(ids);
  _sidebarOpenCollapseIds = next;
  localStorage.setItem(SIDEBAR_COLLAPSE_KEY, JSON.stringify(next));
}

export function themeMode() {
  return _themeMode;
}
export function sidebarCollapsed() {
  return _sidebarCollapsed;
}
export function sidebarOpenCollapseIds() {
  return _sidebarOpenCollapseIds;
}
export function sidebarScrollTop() {
  return _sidebarScrollTop;
}
export function themeIcon() {
  return _themeMode === "dark" ? "bi bi-sun" : "bi bi-moon-stars";
}

let themeInitialized = false;
export function initTheme() {
  if (themeInitialized || typeof document === "undefined") return;
  themeInitialized = true;
  const saved = localStorage.getItem(THEME_KEY);
  const mode: ThemeMode =
    saved === "light" || saved === "dark" ? saved : document.documentElement.getAttribute("data-bs-theme") === "light" ? "light" : "dark";
  applyThemeDom(mode);
  _themeMode = mode;
}

export function toggleTheme() {
  const next: ThemeMode = _themeMode === "dark" ? "light" : "dark";
  _themeMode = next;
  applyThemeDom(next);
}

export function toggleSidebar() {
  if (typeof window === "undefined") return;
  const isMobile = window.innerWidth < 992;
  const sidebarEl = document.getElementById("appSidebar");
  if (isMobile) {
    if (!sidebarEl) return;
    Offcanvas.getOrCreateInstance(sidebarEl).toggle();
    return;
  }
  _sidebarCollapsed = !_sidebarCollapsed;
}

export function closeSidebar() {
  if (typeof window === "undefined") return;
  const isMobile = window.innerWidth < 992;
  if (isMobile) {
    const sidebarEl = document.getElementById("appSidebar");
    if (sidebarEl) Offcanvas.getOrCreateInstance(sidebarEl).hide();
    return;
  }
  _sidebarCollapsed = true;
}

export function initSidebarCollapsePersistence() {
  if (typeof document === "undefined") return;
  let ids: string[] = [];
  try {
    const raw = localStorage.getItem(SIDEBAR_COLLAPSE_KEY);
    ids = raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    ids = [];
  }
  _sidebarOpenCollapseIds = ids;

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
    _sidebarScrollTop = top;
    sidebarAccordion.scrollTop = top;
    sidebarAccordionEl = sidebarAccordion;
    sidebarScrollListener = () => {
      const v = sidebarAccordion.scrollTop;
      _sidebarScrollTop = v;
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

if (typeof document !== "undefined") {
  initTheme();
}

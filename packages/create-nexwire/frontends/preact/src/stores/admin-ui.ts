import { computed, signal } from "@preact/signals";
import { Offcanvas } from "bootstrap";

const THEME_KEY = "bs-theme";
const SIDEBAR_COLLAPSE_KEY = "sidebar-open-collapses";
const SIDEBAR_SCROLL_KEY = "sidebar-scroll-top";
type ThemeMode = "light" | "dark";

let sidebarAccordionEl: HTMLElement | null = null;
let sidebarScrollListener: (() => void) | null = null;
let collapseBound = false;

function applyThemeDom(mode: ThemeMode) {
  document.documentElement.setAttribute("data-bs-theme", mode);
  localStorage.setItem(THEME_KEY, mode);
}

export const themeMode = signal<ThemeMode>("dark");
export const sidebarCollapsed = signal(false);
export const sidebarOpenCollapseIds = signal<string[]>([]);
export const sidebarScrollTop = signal(0);
export const themeIcon = computed(() => (themeMode.value === "dark" ? "bi bi-sun" : "bi bi-moon-stars"));

function setSidebarCollapseOpen(id: string, open: boolean) {
  const ids = new Set(sidebarOpenCollapseIds.value);
  if (open) ids.add(id);
  else ids.delete(id);
  const next = Array.from(ids);
  sidebarOpenCollapseIds.value = next;
  localStorage.setItem(SIDEBAR_COLLAPSE_KEY, JSON.stringify(next));
}

export function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const mode: ThemeMode =
    saved === "light" || saved === "dark" ? saved : document.documentElement.getAttribute("data-bs-theme") === "light" ? "light" : "dark";
  themeMode.value = mode;
  applyThemeDom(mode);
}

export function toggleTheme() {
  const next: ThemeMode = themeMode.value === "dark" ? "light" : "dark";
  themeMode.value = next;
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
  sidebarCollapsed.value = !sidebarCollapsed.value;
}

export function closeSidebar() {
  const isMobile = window.innerWidth < 992;
  if (isMobile) {
    const sidebarEl = document.getElementById("appSidebar");
    if (sidebarEl) Offcanvas.getOrCreateInstance(sidebarEl).hide();
    return;
  }
  sidebarCollapsed.value = true;
}

export function initSidebarCollapsePersistence() {
  try {
    const raw = localStorage.getItem(SIDEBAR_COLLAPSE_KEY);
    sidebarOpenCollapseIds.value = raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    sidebarOpenCollapseIds.value = [];
  }

  sidebarOpenCollapseIds.value.forEach((id) => {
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
    sidebarScrollTop.value = top;
    sidebarAccordion.scrollTop = top;
    sidebarAccordionEl = sidebarAccordion;
    sidebarScrollListener = () => {
      const v = sidebarAccordion.scrollTop;
      sidebarScrollTop.value = v;
      localStorage.setItem(SIDEBAR_SCROLL_KEY, String(v));
    };
    sidebarAccordion.addEventListener("scroll", sidebarScrollListener, { passive: true });
  }

  if (!collapseBound) {
    document.addEventListener("shown.bs.collapse", (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.id) setSidebarCollapseOpen(target.id, true);
    });
    document.addEventListener("hidden.bs.collapse", (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.id) setSidebarCollapseOpen(target.id, false);
    });
    collapseBound = true;
  }
}

export function cleanupSidebarCollapsePersistence() {
  if (sidebarAccordionEl && sidebarScrollListener) {
    sidebarAccordionEl.removeEventListener("scroll", sidebarScrollListener);
  }
  sidebarAccordionEl = null;
  sidebarScrollListener = null;
}

// Compat shim for migrated components (native Preact signals underneath).
export function useAdminUiStore() {
  return {
    get themeMode() {
      return themeMode.value;
    },
    get sidebarCollapsed() {
      return sidebarCollapsed.value;
    },
    get sidebarOpenCollapseIds() {
      return sidebarOpenCollapseIds.value;
    },
    get sidebarScrollTop() {
      return sidebarScrollTop.value;
    },
    themeIcon: () => themeIcon.value,
    initTheme,
    toggleTheme,
    toggleSidebar,
    closeSidebar,
    initSidebarCollapsePersistence,
    cleanupSidebarCollapsePersistence
  };
}

// ./src/stores/admin-ui.ts

import { Offcanvas } from "bootstrap";
import { create } from "zustand";

const THEME_KEY = "bs-theme";
const SIDEBAR_COLLAPSE_KEY = "sidebar-open-collapses";
const SIDEBAR_SCROLL_KEY = "sidebar-scroll-top";
type ThemeMode = "light" | "dark";

let sidebarAccordionEl: HTMLElement | null = null;
let sidebarScrollListener: (() => void) | null = null;

function applyThemeDom(mode: ThemeMode) {
  document.documentElement.setAttribute("data-bs-theme", mode);
  localStorage.setItem(THEME_KEY, mode);
}

type AdminUiState = {
  themeMode: ThemeMode;
  sidebarCollapsed: boolean;
  sidebarOpenCollapseIds: string[];
  sidebarScrollTop: number;
  themeIcon: () => string;
  initTheme: () => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  closeSidebar: () => void;
  initSidebarCollapsePersistence: () => void;
  cleanupSidebarCollapsePersistence: () => void;
};

export const useAdminUiStore = create<AdminUiState>((set, get) => {
  const setSidebarCollapseOpen = (id: string, open: boolean) => {
    const ids = new Set(get().sidebarOpenCollapseIds);
    if (open) ids.add(id);
    else ids.delete(id);
    const next = Array.from(ids);
    set({ sidebarOpenCollapseIds: next });
    localStorage.setItem(SIDEBAR_COLLAPSE_KEY, JSON.stringify(next));
  };

  return {
    themeMode: "dark",
    sidebarCollapsed: false,
    sidebarOpenCollapseIds: [],
    sidebarScrollTop: 0,

    themeIcon: () => (get().themeMode === "dark" ? "bi bi-sun" : "bi bi-moon-stars"),

    initTheme: () => {
      const saved = localStorage.getItem(THEME_KEY);
      const mode: ThemeMode =
        saved === "light" || saved === "dark"
          ? saved
          : document.documentElement.getAttribute("data-bs-theme") === "light"
            ? "light"
            : "dark";
      set({ themeMode: mode });
      applyThemeDom(mode);
    },

    toggleTheme: () => {
      const next: ThemeMode = get().themeMode === "dark" ? "light" : "dark";
      set({ themeMode: next });
      applyThemeDom(next);
    },

    toggleSidebar: () => {
      const isMobile = window.innerWidth < 992;
      const sidebarEl = document.getElementById("appSidebar");
      if (isMobile) {
        if (!sidebarEl) return;
        Offcanvas.getOrCreateInstance(sidebarEl).toggle();
        return;
      }
      set({ sidebarCollapsed: !get().sidebarCollapsed });
    },

    closeSidebar: () => {
      const isMobile = window.innerWidth < 992;
      if (isMobile) {
        const sidebarEl = document.getElementById("appSidebar");
        if (sidebarEl) Offcanvas.getOrCreateInstance(sidebarEl).hide();
        return;
      }
      set({ sidebarCollapsed: true });
    },

    initSidebarCollapsePersistence: () => {
      try {
        const raw = localStorage.getItem(SIDEBAR_COLLAPSE_KEY);
        set({ sidebarOpenCollapseIds: raw ? (JSON.parse(raw) as string[]) : [] });
      } catch {
        set({ sidebarOpenCollapseIds: [] });
      }

      get().sidebarOpenCollapseIds.forEach((id) => {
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
        set({ sidebarScrollTop: top });
        sidebarAccordion.scrollTop = top;
        sidebarAccordionEl = sidebarAccordion;
        sidebarScrollListener = () => {
          const v = sidebarAccordion.scrollTop;
          set({ sidebarScrollTop: v });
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
    },

    cleanupSidebarCollapsePersistence: () => {
      if (sidebarAccordionEl && sidebarScrollListener) {
        sidebarAccordionEl.removeEventListener("scroll", sidebarScrollListener);
      }
      sidebarAccordionEl = null;
      sidebarScrollListener = null;
    }
  };
});

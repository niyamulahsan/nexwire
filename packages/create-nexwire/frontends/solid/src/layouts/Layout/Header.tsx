import { authUserSignal } from "@/stores/auth";

type Props = {
  themeMode: "light" | "dark";
  sidebarCollapsed: boolean;
  onLogout: () => void | Promise<void>;
  onToggleSidebar: () => void;
  onToggleTheme: () => void;
};

export default function Header(props: Props) {
  const user = () => authUserSignal() as any;
  const themeIconClass = () => (props.themeMode === "dark" ? "bi bi-sun" : "bi bi-moon-stars");

  return (
    <header>
      <nav class="navbar navbar-expand flex-wrap">
        <div class="container-fluid d-flex align-items-center">
          <span id="pagebar" class="navbar-brand order-last order-md-0 me-md-auto me-0 col-12 col-md-auto"></span>

          <button
            class="btn btn-outline-secondary me-2 order-first"
            id="sidebarToggle"
            type="button"
            aria-label="Toggle sidebar"
            aria-controls="appSidebar"
            aria-expanded={!props.sidebarCollapsed ? "true" : "false"}
            onClick={props.onToggleSidebar}
          >
            <i class={props.sidebarCollapsed ? "bi bi-layout-sidebar-inset" : "bi bi-layout-sidebar-inset-reverse"}></i>
          </button>

          <ul class="navbar-nav flex-row flex-wrap gap-1">
            <li class="nav-item">
              <a class="nav-link" href="/">
                Home
              </a>
            </li>
            <li class="nav-item">
              <div class="d-flex align-items-center gap-1">
                <div id="refresh"></div>
                <div class="dropdown">
                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    data-bs-toggle="dropdown"
                    data-bs-display="static"
                    aria-expanded="false"
                  >
                    <i class="bi bi-person-circle"></i>
                  </button>
                  <ul class="dropdown-menu dropdown-menu-end">
                    <li>
                      <div class="dropdown-item-text">
                        <div class="d-flex align-items-center">
                          <div class="flex-shrink-0 me-2">
                            <i class="bi bi-person-circle fs-3"></i>
                          </div>
                          <div class="flex-grow-1">
                            <h6 class="mb-0">{user()?.name || "User"}</h6>
                            <small class="text-body-secondary">{user()?.role?.name || ""}</small>
                          </div>
                        </div>
                      </div>
                    </li>
                    <li>
                      <hr class="dropdown-divider my-1" />
                    </li>
                    <li>
                      <a class="dropdown-item" href="#">
                        <i class="bi bi-person-check me-2"></i>My Profile
                      </a>
                    </li>
                    <li>
                      <button type="button" class="dropdown-item" onClick={props.onLogout}>
                        <i class="bi bi-power me-2"></i>Log Out
                      </button>
                    </li>
                  </ul>
                </div>
                <button
                  class="btn btn-outline-secondary"
                  id="themeToggle"
                  type="button"
                  aria-label="Toggle theme"
                  onClick={props.onToggleTheme}
                >
                  <i class={themeIconClass()} id="themeToggleIcon"></i>
                </button>
              </div>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}

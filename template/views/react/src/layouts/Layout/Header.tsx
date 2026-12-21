import { useAuthStore } from "@/stores/auth";

type Props = {
  themeMode: "light" | "dark";
  sidebarCollapsed: boolean;
  onLogout: () => void | Promise<void>;
  onToggleSidebar: () => void;
  onToggleTheme: () => void;
};

export default function Header(props: Props) {
  const user = useAuthStore((s) => s.user) as any;
  const themeIconClass = props.themeMode === "dark" ? "bi bi-sun" : "bi bi-moon-stars";

  return (
    <header>
      <nav className="navbar navbar-expand flex-wrap">
        <div className="container-fluid d-flex align-items-center">
          <span id="pagebar" className="navbar-brand order-last order-md-0 me-md-auto me-0 col-12 col-md-auto"></span>

          <button
            className="btn btn-outline-secondary me-2 order-first"
            id="sidebarToggle"
            type="button"
            aria-label="Toggle sidebar"
            aria-controls="appSidebar"
            aria-expanded={!props.sidebarCollapsed}
            onClick={props.onToggleSidebar}
          >
            <i className={props.sidebarCollapsed ? "bi bi-layout-sidebar-inset" : "bi bi-layout-sidebar-inset-reverse"}></i>
          </button>

          <ul className="navbar-nav flex-row flex-wrap gap-1">
            <li className="nav-item">
              <a className="nav-link" href="/">
                Home
              </a>
            </li>
            <li className="nav-item">
              <div className="d-flex align-items-center gap-1">
                <div id="refresh"></div>
                <div className="dropdown">
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    data-bs-toggle="dropdown"
                    data-bs-display="static"
                    aria-expanded="false"
                  >
                    <i className="bi bi-person-circle"></i>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <div className="dropdown-item-text">
                        <div className="d-flex align-items-center">
                          <div className="flex-shrink-0 me-2">
                            <i className="bi bi-person-circle fs-3"></i>
                          </div>
                          <div className="flex-grow-1">
                            <h6 className="mb-0">{user?.name || "User"}</h6>
                            <small className="text-body-secondary">{user?.role?.name || ""}</small>
                          </div>
                        </div>
                      </div>
                    </li>
                    <li>
                      <hr className="dropdown-divider my-1" />
                    </li>
                    <li>
                      <a className="dropdown-item" href="#">
                        <i className="bi bi-person-check me-2"></i>My Profile
                      </a>
                    </li>
                    <li>
                      <button type="button" className="dropdown-item" onClick={props.onLogout}>
                        <i className="bi bi-power me-2"></i>Log Out
                      </button>
                    </li>
                  </ul>
                </div>
                <button
                  className="btn btn-outline-secondary"
                  id="themeToggle"
                  type="button"
                  aria-label="Toggle theme"
                  onClick={props.onToggleTheme}
                >
                  <i className={themeIconClass} id="themeToggleIcon"></i>
                </button>
              </div>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}

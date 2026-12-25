import { useEffect } from "preact/hooks";
import { useLocation } from "preact-iso";
import logo from "@/assets/images/logo.png";
import { cleanupSidebarCollapsePersistence, initSidebarCollapsePersistence } from "@/stores/admin-ui";

type Props = { onToggleSidebar: () => void };

export default function Sidebar(_props: Props) {
  const { path } = useLocation();

  useEffect(() => {
    initSidebarCollapsePersistence();
    return () => cleanupSidebarCollapsePersistence();
  }, []);

  const isActive = (target: string) => path === target;

  return (
    <aside className="offcanvas-lg offcanvas-start" id="appSidebar" tabIndex={-1} aria-labelledby="sidebarLabel">
      <button
        type="button"
        className="sidebar-toggle card card-body rounded-circle position-absolute top-0 end-0 d-lg-none"
        data-bs-dismiss="offcanvas"
        data-bs-target="#appSidebar"
        aria-label="Close sidebar"
      >
        <i className="bi bi-chevron-left fw-bold"></i>
      </button>

      <div className="offcanvas-header app-sidebar-brand">
        <a className="text-decoration-none fw-semibold" id="sidebarLabel" href="/">
          <img src={logo} className="img-fluid" width={180} alt="logo" />
        </a>
      </div>
      <div className="offcanvas-body p-0">
        <nav className="app-sidebar-nav w-100">
          <div id="accordion-sidebar" className="accordion accordion-flush">
            <ul className="list-group px-3">
              <li className="split-label">
                <span className="text-uppercase">Home</span>
              </li>
              <li className={`list-group-item ${isActive("/") ? "active" : ""}`}>
                <a href="/">
                  <div className="menu-icon">
                    <i className="bi bi-house"></i>
                  </div>
                  <span>Dashboard</span>
                </a>
              </li>

              <li className="split-label">
                <span className="text-uppercase">Pages</span>
              </li>
              <li className="list-group-item accordion-item">
                <a
                  className="collapsed"
                  data-bs-toggle="collapse"
                  data-bs-target="#menu-auth"
                  aria-expanded="false"
                  href="#menu-auth"
                  role="button"
                >
                  <div className="menu-icon">
                    <i className="bi bi-shield-check"></i>
                  </div>
                  <span>Content</span>
                </a>
                <ul id="menu-auth" className="accordion-collapse collapse" data-bs-parent="#accordion-sidebar">
                  <li className="list-group-item">
                    <a href="#">
                      <span>Posts</span>
                    </a>
                  </li>
                  <li className="list-group-item">
                    <a href="#">
                      <span>Pages</span>
                    </a>
                  </li>
                  <li className="list-group-item accordion-item">
                    <a
                      className="collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#menu-media"
                      aria-expanded="false"
                      href="#menu-media"
                      role="button"
                    >
                      <span>Media</span>
                    </a>
                    <ul id="menu-media" className="accordion-collapse collapse">
                      <li className="list-group-item">
                        <a href="#">
                          <span>Images</span>
                        </a>
                      </li>
                      <li className="list-group-item">
                        <a href="#">
                          <span>Audios</span>
                        </a>
                      </li>
                      <li className="list-group-item accordion-item">
                        <a
                          className="collapsed"
                          data-bs-toggle="collapse"
                          data-bs-target="#menu-settings"
                          aria-expanded="false"
                          href="#menu-settings"
                          role="button"
                        >
                          <span>Settings</span>
                        </a>
                        <ul id="menu-settings" className="accordion-collapse collapse">
                          <li className="list-group-item">
                            <a href="#">
                              <span>Users</span>
                            </a>
                          </li>
                          <li className="list-group-item">
                            <a href="#">
                              <span>Role</span>
                            </a>
                          </li>
                        </ul>
                      </li>
                    </ul>
                  </li>
                </ul>
              </li>
              <li className="list-group-item">
                <a href="#">
                  <div className="menu-icon">
                    <i className="bi bi-chat"></i>
                  </div>
                  <span>Comments</span>
                </a>
              </li>
              <li className="list-group-item">
                <a href="#">
                  <div className="menu-icon">
                    <i className="bi bi-gear"></i>
                  </div>
                  <span>Tools</span>
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>
    </aside>
  );
}

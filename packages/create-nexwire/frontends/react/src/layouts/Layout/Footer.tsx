export default function Footer() {
  const startYear = 2026;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="container-fluid">
      <div className="row">
        <div className="col-12 col-sm-6 text-center text-sm-start order-last order-sm-first">
          Ac nexwire {startYear} - {currentYear} ©{" "}
          <a href="https://github.com/niyamulahsan" target="_blank" className="text-decoration-none" rel="noreferrer">
            niYam
          </a>
        </div>
        <div className="col-12 col-sm-6 order-first order-sm-last">
          <ul className="navbar-nav flex-row flex-wrap justify-content-center justify-content-sm-end gap-2">
            <li className="nav-item">
              <a href="#" target="_blank" className="nav nav-link p-0 active" aria-current="page" rel="noreferrer">
                About
              </a>
            </li>
            <li className="nav-item">
              <a href="#" target="_blank" className="nav nav-link p-0" rel="noreferrer">
                Support
              </a>
            </li>
            <li className="nav-item">
              <a href="#" target="_blank" className="nav nav-link p-0" rel="noreferrer">
                Contact Us
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

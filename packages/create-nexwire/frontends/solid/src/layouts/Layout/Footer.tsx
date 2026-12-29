export default function Footer() {
  const startYear = 2026;
  const currentYear = new Date().getFullYear();
  return (
    <footer class="container-fluid">
      <div class="row">
        <div class="col-12 col-sm-6 text-center text-sm-start order-last order-sm-first">
          © nexwire {startYear} - {currentYear} ❤️
          <a href="https://github.com/niyamulahsan" target="_blank" class="text-decoration-none" rel="noreferrer">
            niYam
          </a>
        </div>
        <div class="col-12 col-sm-6 order-first order-sm-last">
          <ul class="navbar-nav flex-row flex-wrap justify-content-center justify-content-sm-end gap-2">
            <li class="nav-item">
              <a href="#" target="_blank" class="nav nav-link p-0 active" aria-current="page" rel="noreferrer">
                About
              </a>
            </li>
            <li class="nav-item">
              <a href="#" target="_blank" class="nav nav-link p-0" rel="noreferrer">
                Support
              </a>
            </li>
            <li class="nav-item">
              <a href="#" target="_blank" class="nav nav-link p-0" rel="noreferrer">
                Contact Us
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

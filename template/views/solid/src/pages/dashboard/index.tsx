import Pagebar from "@/components/Pagebar";
import "./index.scss";

export default function Dashboard() {
  document.title = "Dashboard | nexwire";

  return (
    <>
      <Pagebar title="Dashboard" />

      <div class="container-fluid p-0">
        <div class="row g-2 mb-2">
          <div class="col-12 col-md-4">
            <div class="placeholder-card shadow-sm"></div>
          </div>
          <div class="col-12 col-md-4">
            <div class="placeholder-card shadow-sm"></div>
          </div>
          <div class="col-12 col-md-4">
            <div class="placeholder-card shadow-sm"></div>
          </div>
          <div class="col-12">
            <div class="placeholder-panel shadow-sm"></div>
          </div>
        </div>
      </div>
    </>
  );
}

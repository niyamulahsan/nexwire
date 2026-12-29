import { useEffect } from "preact/hooks";
import Pagebar from "@/components/Pagebar";
import "./index.scss";

export default function Dashboard() {
  useEffect(() => {
    document.title = "Dashboard | nexwire";
  }, []);

  return (
    <>
      <Pagebar title="Dashboard" />

      <div className="container-fluid p-0">
        <div className="row g-2 mb-2">
          <div className="col-12 col-md-4">
            <div className="placeholder-card shadow-sm"></div>
          </div>
          <div className="col-12 col-md-4">
            <div className="placeholder-card shadow-sm"></div>
          </div>
          <div className="col-12 col-md-4">
            <div className="placeholder-card shadow-sm"></div>
          </div>
          <div className="col-12">
            <div className="placeholder-panel shadow-sm"></div>
          </div>
        </div>
      </div>
    </>
  );
}

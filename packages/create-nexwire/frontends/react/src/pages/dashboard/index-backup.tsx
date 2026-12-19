import { useEffect } from "react";

export default function Dashboard() {
  useEffect(() => { document.title = "Dashboard | nexwire"; }, []);
  return (
    <div className="container-fluid p-0">
      <div className="row g-2 mb-2">
        <div className="col-12 col-md-4"><div className="placeholder-card shadow-sm"></div></div>
        <div className="col-12 col-md-4"><div className="placeholder-card shadow-sm"></div></div>
        <div className="col-12 col-md-4"><div className="placeholder-card shadow-sm"></div></div>
      </div>
      <div className="placeholder-panel shadow-sm"></div>
      <style>{`
        .placeholder-card,.placeholder-panel{border-radius:var(--bs-border-radius);background-color:var(--app-surface);border:1px dashed var(--app-border);}
        .placeholder-card{min-height:145px;}
        .placeholder-panel{min-height:520px;}
      `}</style>
    </div>
  );
}

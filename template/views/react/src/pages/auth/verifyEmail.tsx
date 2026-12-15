import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuthStore, type VerifyEmailPayload } from "@/stores/auth";
import logo from "@/assets/images/logo.png";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const verifyEmail = useAuthStore((s) => s.verifyEmail);
  const [message, setMessage] = useState("Verifying...");
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try { setMessage(await verifyEmail({ email: params.get("email") || "", token: params.get("token") || "" } as VerifyEmailPayload)); }
      catch (err: any) { setError(err?.message || "Verification failed"); setMessage(""); }
    })();
  }, []);

  return (
    <main className="container-fluid d-flex justify-content-center align-items-center vh-100" style={{ width: "24rem" }}>
      <div className="row"><div className="col-12"><div className="card card-body border-0 bg-transparent text-center">
        <img src={logo} alt="logo" style={{ maxHeight: 50 }} className="mx-auto mb-2" />
        <h5 className="text-uppercase mt-2">Verify Email</h5>
        {message ? <p className="alert alert-success py-1">{message}</p> : null}
        {error ? <p className="alert alert-danger py-1">{error}</p> : null}
        <Link to="/login" className="text-decoration-none">Back to login</Link>
      </div></div></div>
    </main>
  );
}

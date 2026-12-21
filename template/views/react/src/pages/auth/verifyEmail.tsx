import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import logo from "@/assets/images/logo.png";
import { useGum } from "@/plugins/gum";
import { useAuthStore } from "@/stores/auth";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const auth = useAuthStore();
  const gum = useGum();

  const email = String(params.get("email") || "").trim();
  const token = String(params.get("token") || "").trim();
  const [message, setMessage] = useState("Verifying your email...");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    void (async () => {
      if (!email || !token) {
        setIsError(true);
        setMessage("Invalid verification link. Request a new one.");
        return;
      }
      await (gum as any).postWith({
        fetcher: () => auth.verifyEmail({ email, token }),
        onSuccess: (res: any) => {
          setIsError(false);
          setMessage(typeof res === "string" ? res : String(res?.data || "Email verified successfully. You can now login."));
        },
        onError: (_errors: any, error: any) => {
          setIsError(true);
          setMessage(error instanceof Error ? error.message : "Failed to verify email");
        }
      });
    })();
  }, []);

  return (
    <main className="container-fluid d-flex justify-content-center align-items-center vh-100">
      <div className="row">
        <div className="col-12">
          <div className="card card-body border-0 bg-transparent">
            <div className="text-center mb-2">
              <img src={logo} alt="nexwire" style={{ maxHeight: 50 }} />
              <h5 className="text-center text-uppercase mt-2">Email Verification</h5>
            </div>
            {message ? (
              <p className={`text-center alert py-1 mb-2 ${isError ? "alert-danger text-danger" : "alert-success text-success"}`}>
                {message}
              </p>
            ) : null}
            <div className="text-center">
              <Link to="/login" className="nav nav-link p-0">
                <i className="bi bi-chevron-left"></i>
                <span className="text-decoration-none">Back to login</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

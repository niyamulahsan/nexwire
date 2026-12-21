import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "@/assets/images/logo.png";
import Button from "@/components/Button";
import Input from "@/components/Input";
import { useGum } from "@/plugins/gum";
import { type ForgotPayload, useAuthStore } from "@/stores/auth";

export default function ForgetPassword() {
  const auth = useAuthStore();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const gum = useGum({ email: "" });
  const form = (gum as any).form;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);
    await form.postWith({
      fetcher: (body: any) => auth.forgotPassword(body as ForgotPayload),
      transform: (data: any) => ({ email: String(data.email || "").trim() }),
      onSuccess: async (res: any) => {
        setIsError(false);
        setMessage(typeof res === "string" ? res : String(res?.data || "If this email exists, a reset link has been sent"));
        form.reset();
      },
      onError: (_errors: any, error: any) => {
        setIsError(true);
        setMessage(error instanceof Error ? error.message : "Failed to process request");
      }
    });
  };

  return (
    <main className="container-fluid d-flex justify-content-center align-items-center vh-100" style={{ width: "24rem" }}>
      <div className="row">
        <div className="col-12">
          <div className="card card-body border-0 bg-transparent">
            <div className="text-center mb-2">
              <img src={logo} alt="nexwire" style={{ maxHeight: 50 }} />
              <h5 className="text-uppercase mt-2">Forget Password</h5>
            </div>
            {message ? (
              <p className={`text-center alert py-1 mb-2 ${isError ? "alert-danger text-danger" : "alert-success text-success"}`}>
                {message}
              </p>
            ) : null}
            <form id="formAuthentication" onSubmit={onSubmit}>
              <div className="d-flex mb-2">
                <Input
                  type="email"
                  id="email"
                  value={form.data.email}
                  onChange={(e: any) => form.set("email", e.target.value)}
                  placeholder="Enter your email..."
                  focus
                />
                <Button
                  type="submit"
                  label="Link"
                  className="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2"
                  icon="bi bi-send"
                  disabled={form.processing}
                />
              </div>
            </form>
            <div className="text-start">
              <Link to="/login" className="text-decoration-none">
                <i className="bi bi-chevron-left"></i>
                <span>Back to login</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

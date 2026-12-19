import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "@/components/Button";
import Input from "@/components/Input";
import { useAuthStore, type ForgotPayload } from "@/stores/auth";
import logo from "@/assets/images/logo.png";

export default function ForgetPassword() {
  const forgotPassword = useAuthStore((s) => s.forgotPassword);
  const processing = useAuthStore((s) => s.processing);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErrorMessage(""); setMessage("");
    try { setMessage(await forgotPassword({ email: email.trim() } as ForgotPayload)); }
    catch (err: any) { setErrorMessage(err?.message || "Unable to process request"); }
  };

  return (
    <main className="container-fluid d-flex justify-content-center align-items-center vh-100" style={{ width: "24rem" }}>
      <div className="row"><div className="col-12"><div className="card card-body border-0 bg-transparent">
        <div className="text-center mb-2"><img src={logo} alt="logo" style={{ maxHeight: 50 }} /><h5 className="text-uppercase mt-2">Forget Password</h5></div>
        {message ? <p className="text-center alert alert-success py-1 mb-2">{message}</p> : null}
        {errorMessage ? <p className="text-center alert alert-danger text-danger py-1 mb-2">{errorMessage}</p> : null}
        <form onSubmit={onSubmit}>
          <div className="mb-2"><Input type="email" placeholder="Enter your email..." value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <Button type="submit" className="btn btn-primary w-100" label="Send reset link" disabled={processing} />
        </form>
        <div className="mt-2 text-center"><Link to="/login" className="text-decoration-none">Back to login</Link></div>
      </div></div></div>
    </main>
  );
}
